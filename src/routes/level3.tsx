import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { Icon } from "@/components/chaos/Icon";
import { TopAppBar } from "@/components/chaos/TopAppBar";
import { SideNavBar } from "@/components/chaos/SideNavBar";
import { ReportToHRModal } from "@/components/chaos/ReportToHRModal";
import { LevelReveal, useLevelReveal } from "@/components/chaos/LevelReveal";
import { OfficeCanvas, type Mover, type OtherPlayer } from "@/components/level3/OfficeCanvas";
import {
  AWAY_INFO,
  CEO_SPOT,
  COFFEE_MACHINE,
  DAY_END_MIN,
  NPCS,
  PLAYER_START,
  ROLES,
  SECTIONS,
  formatClock,
  isBlocked,
  npcById,
  roleById,
  type RoleId,
} from "@/lib/level3/content";
import { OfficeSim, type Action, type Snapshot } from "@/lib/level3/sim";
import { RoomChannel, makeId, makeRoomCode } from "@/lib/level3/realtime";

const TITLE = "Level 3: The Deliverable — Corporate Chaos";
const DESC =
  "You made it to the office. Now ship the Q4 Strategy Deck by 6 PM — solo, or with friends over WhatsApp.";

export const Route = createFileRoute("/level3")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Level3Page,
});

type Phase = "lobby" | "waiting" | "playing";
type RosterEntry = { id: string; name: string; role: RoleId; host: boolean; seen: number };
type Nearby =
  | { kind: "npc"; id: string; x: number; y: number }
  | { kind: "coffee"; x: number; y: number }
  | { kind: "work"; x: number; y: number }
  | { kind: "present"; x: number; y: number };

const SPEED = 3.6;
const MAX_PLAYERS = 6;

function readProfileName() {
  try {
    const raw = sessionStorage.getItem("chaos-profile");
    return raw ? (JSON.parse(raw).name as string) || "" : "";
  } catch {
    return "";
  }
}

function startSpot(i: number) {
  return { x: PLAYER_START.x + ((i % 5) - 2) * 0.9, y: PLAYER_START.y };
}

function Level3Page() {
  const [showHR, setShowHR] = useState(false);
  const [phase, setPhase] = useState<Phase>("lobby");
  const [name, setName] = useState("");
  const [role, setRole] = useState<RoleId>("manager");
  const [mode, setMode] = useState<"solo" | "multi">("solo");
  const [room, setRoom] = useState<string | null>(null);
  const [inviteRoom, setInviteRoom] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [net, setNet] = useState<"connecting" | "online" | "offline">("offline");
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [nearby, setNearby] = useState<Nearby | null>(null);
  const [hostGone, setHostGone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMap, setShowMap] = useLevelReveal(3);

  const myIdRef = useRef("");
  const simRef = useRef<OfficeSim | null>(null);
  const chanRef = useRef<RoomChannel | null>(null);
  const snapRef = useRef<Snapshot | null>(null);
  const meRef = useRef<Mover>({ ...PLAYER_START, target: null });
  const othersRef = useRef(new Map<string, OtherPlayer>());
  const rosterRef = useRef(new Map<string, RosterEntry>());
  const highlightRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef(new Set<string>());
  const lastStateAt = useRef(0);
  const lastPosSent = useRef(0);
  const nearbyKey = useRef("");
  const nearbyRef = useRef<Nearby | null>(null);
  const phaseRef = useRef<Phase>("lobby");
  phaseRef.current = phase;
  const meta = useRef({ name, role, isHost, mode });
  meta.current = { name, role, isHost, mode };

  // Init: id, saved name, invite link
  useEffect(() => {
    myIdRef.current = makeId();
    const saved = readProfileName();
    if (saved) setName(saved);
    const r = new URLSearchParams(window.location.search).get("room");
    if (r && /^[A-Z0-9]{4,8}$/i.test(r)) {
      setInviteRoom(r.toUpperCase());
      setMode("multi");
    }
  }, []);

  const applySnap = useCallback((s: Snapshot) => {
    snapRef.current = s;
    setSnap(s);
  }, []);

  const refreshRoster = useCallback(() => {
    const now = Date.now();
    for (const [id, r] of rosterRef.current) if (now - r.seen > 7000) rosterRef.current.delete(id);
    setRoster([...rosterRef.current.values()].sort((a, b) => Number(b.host) - Number(a.host)));
  }, []);

  // Multiplayer channel
  useEffect(() => {
    if (!room) return;
    const myId = myIdRef.current;
    const hello = () =>
      chanRef.current?.send("hello", {
        id: myId,
        name: meta.current.name,
        role: meta.current.role,
        host: meta.current.isHost,
      });
    rosterRef.current.set(myId, { id: myId, name, role, host: isHost, seen: Date.now() });
    refreshRoster();

    const chan = new RoomChannel(
      room,
      (event, p) => {
        if (!p) return;
        if (event === "hello") {
          rosterRef.current.set(p.id, { id: p.id, name: String(p.name).slice(0, 24), role: p.role, host: !!p.host, seen: Date.now() });
          refreshRoster();
          const sim = simRef.current;
          if (meta.current.isHost && sim && !sim.players.has(p.id) && sim.players.size < MAX_PLAYERS) {
            const s = startSpot(sim.players.size);
            sim.upsertPlayer({ id: p.id, name: String(p.name).slice(0, 24), role: p.role, x: s.x, y: s.y });
          }
        } else if (event === "bye") {
          rosterRef.current.delete(p.id);
          othersRef.current.delete(p.id);
          simRef.current?.removePlayer(p.id);
          refreshRoster();
        } else if (event === "pos") {
          const r = rosterRef.current.get(p.id);
          othersRef.current.set(p.id, {
            id: p.id,
            name: r?.name ?? "Coworker",
            role: r?.role ?? "manager",
            x: p.x,
            y: p.y,
            seen: performance.now(),
          });
          simRef.current?.movePlayer(p.id, p.x, p.y);
        } else if (event === "act") {
          if (meta.current.isHost) simRef.current?.handle(p.id, p.action as Action);
        } else if (event === "state") {
          if (meta.current.isHost) return;
          lastStateAt.current = Date.now();
          setHostGone(false);
          applySnap(p as Snapshot);
          if (phaseRef.current !== "playing") {
            const idx = [...rosterRef.current.keys()].indexOf(myId);
            const s = startSpot(Math.max(0, idx));
            meRef.current = { x: s.x, y: s.y, target: null };
            setPhase("playing");
          }
        }
      },
      setNet,
    );
    chanRef.current = chan;
    hello();
    const helloTimer = setInterval(() => {
      const me = rosterRef.current.get(myId);
      if (me) me.seen = Date.now();
      hello();
      refreshRoster();
    }, 2000);
    const bye = () => chan.send("bye", { id: myId });
    window.addEventListener("pagehide", bye);
    return () => {
      bye();
      window.removeEventListener("pagehide", bye);
      clearInterval(helloTimer);
      chan.close();
      chanRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room]);

  // Host simulation loop (solo player or room host)
  useEffect(() => {
    if (phase !== "playing" || !(mode === "solo" || isHost)) return;
    let n = 0;
    const timer = setInterval(() => {
      const sim = simRef.current;
      if (!sim) return;
      sim.tick(0.1);
      if (++n % 2 === 0) {
        const s = sim.snapshot();
        applySnap(s);
        if (mode === "multi") chanRef.current?.send("state", s);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase, mode, isHost, applySnap]);

  // Host-left watchdog for friends
  useEffect(() => {
    if (phase !== "playing" || mode !== "multi" || isHost) return;
    const t = setInterval(() => {
      if (Date.now() - lastStateAt.current > 9000) setHostGone(true);
    }, 2000);
    return () => clearInterval(t);
  }, [phase, mode, isHost]);

  const act = useCallback((a: Action) => {
    const myId = myIdRef.current;
    if (meta.current.mode === "solo" || meta.current.isHost) {
      const sim = simRef.current;
      if (!sim) return;
      sim.movePlayer(myId, meRef.current.x, meRef.current.y);
      sim.handle(myId, a);
      applySnap(sim.snapshot());
    } else {
      chanRef.current?.send("pos", { id: myId, x: meRef.current.x, y: meRef.current.y });
      chanRef.current?.send("act", { id: myId, action: a });
    }
  }, [applySnap]);

  const doPrimary = useCallback(() => {
    const nb = nearbyRef.current;
    if (!nb) return;
    if (nb.kind === "npc") act({ type: "talk", npc: nb.id });
    else if (nb.kind === "coffee") act({ type: "coffee" });
    else if (nb.kind === "work") act({ type: "work" });
    else act({ type: "present" });
  }, [act]);

  // Keyboard
  useEffect(() => {
    if (phase !== "playing") return;
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
        keysRef.current.add(k);
        meRef.current.target = null;
        e.preventDefault();
      } else if (k === "e" || k === " " || k === "enter") {
        const d = snapRef.current?.dialogs[myIdRef.current];
        if (!d) {
          e.preventDefault();
          doPrimary();
        }
      } else if (k === "escape") {
        act({ type: "cancel" });
      } else if (["1", "2", "3"].includes(k)) {
        const d = snapRef.current?.dialogs[myIdRef.current];
        if (d) act({ type: "answer", npc: d.npc, choice: Number(k) - 1 });
      }
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const blur = () => keysRef.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [phase, act, doPrimary]);

  // Per-frame: move me, find what's nearby, share position
  const onFrame = useCallback((dt: number) => {
    const me = meRef.current;
    const s = snapRef.current;
    const busy = !!s?.result || !!s?.dialogs[myIdRef.current];
    let dx = 0;
    let dy = 0;
    const k = keysRef.current;
    if (!busy) {
      if (k.has("arrowleft") || k.has("a")) dx -= 1;
      if (k.has("arrowright") || k.has("d")) dx += 1;
      if (k.has("arrowup") || k.has("w")) dy -= 1;
      if (k.has("arrowdown") || k.has("s")) dy += 1;
      if (!dx && !dy && me.target) {
        const tx = me.target.x - me.x;
        const ty = me.target.y - me.y;
        const d = Math.hypot(tx, ty);
        if (d < 0.08) me.target = null;
        else {
          dx = tx / d;
          dy = ty / d;
        }
      }
    }
    let moved = false;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      const step = (SPEED * dt) / len;
      const nx = me.x + dx * step;
      const ny = me.y + dy * step;
      if (!isBlocked(nx, me.y)) {
        me.x = nx;
        moved = true;
      }
      if (!isBlocked(me.x, ny)) {
        me.y = ny;
        moved = true;
      }
      if (!moved) me.target = null;
    }

    // Nearest interactable
    const myRole = roleById(meta.current.role);
    let best: Nearby | null = null;
    let bestD = 99;
    const consider = (n: Nearby, r: number) => {
      const d = Math.hypot(n.x - me.x, n.y - me.y);
      if (d <= r && d < bestD) {
        best = n;
        bestD = d;
      }
    };
    if (s && !s.result) {
      for (const n of s.npcs) consider({ kind: "npc", id: n.id, x: n.x, y: n.y }, 1.75);
      consider({ kind: "coffee", x: COFFEE_MACHINE.x, y: COFFEE_MACHINE.y }, 2.0);
      consider({ kind: "present", x: CEO_SPOT.x, y: CEO_SPOT.y }, 2.2);
      if (myRole.desk && myRole.section && !s.sections[myRole.section]) {
        consider({ kind: "work", x: myRole.desk.x, y: myRole.desk.y }, 1.8);
      }
    }
    nearbyRef.current = best;
    highlightRef.current = best ? { x: (best as Nearby).x, y: (best as Nearby).y } : null;
    const key = best ? `${(best as Nearby).kind}:${"id" in (best as Nearby) ? (best as { id: string }).id : ""}` : "";
    if (key !== nearbyKey.current) {
      nearbyKey.current = key;
      setNearby(best);
    }

    // Share position
    const now = performance.now();
    const myId = myIdRef.current;
    if (meta.current.mode === "solo" || meta.current.isHost) simRef.current?.movePlayer(myId, me.x, me.y);
    if (meta.current.mode === "multi" && now - lastPosSent.current > (moved ? 100 : 1500)) {
      lastPosSent.current = now;
      chanRef.current?.send("pos", { id: myId, x: Math.round(me.x * 100) / 100, y: Math.round(me.y * 100) / 100 });
    }
  }, []);

  // --- Flow controls ---
  const cleanName = () => name.trim().slice(0, 24) || "Anonymous Employee";

  const startSolo = () => {
    setName(cleanName());
    setMode("solo");
    setIsHost(false);
    setRoom(null);
    const sim = new OfficeSim();
    const s = startSpot(2);
    sim.upsertPlayer({ id: myIdRef.current, name: cleanName(), role, x: s.x, y: s.y });
    simRef.current = sim;
    meRef.current = { x: s.x, y: s.y, target: null };
    applySnap(sim.snapshot());
    setPhase("playing");
  };

  const createRoom = () => {
    setName(cleanName());
    setMode("multi");
    setIsHost(true);
    setRoom(makeRoomCode());
    setPhase("waiting");
  };

  const joinRoom = () => {
    if (!inviteRoom) return;
    setName(cleanName());
    setMode("multi");
    setIsHost(false);
    setRoom(inviteRoom);
    setPhase("waiting");
  };

  const hostStart = () => {
    const sim = new OfficeSim();
    const list = [...rosterRef.current.values()].slice(0, MAX_PLAYERS);
    list.forEach((r, i) => {
      const s = startSpot(i);
      sim.upsertPlayer({ id: r.id, name: r.name, role: r.role, x: s.x, y: s.y });
      if (r.id === myIdRef.current) meRef.current = { x: s.x, y: s.y, target: null };
    });
    simRef.current = sim;
    applySnap(sim.snapshot());
    setPhase("playing");
  };

  const backToLobby = () => {
    simRef.current = null;
    snapRef.current = null;
    setSnap(null);
    setRoom(null);
    setIsHost(false);
    setHostGone(false);
    othersRef.current.clear();
    rosterRef.current.clear();
    setRoster([]);
    setPhase("lobby");
  };

  const inviteLink = room ? `${typeof window !== "undefined" ? window.location.origin : ""}/level3?room=${room}` : "";
  const whatsappInvite = () => {
    const text = `🏢 Join my Corporate Chaos office! We have until 6 PM to ship the Q4 Strategy Deck. Pick your role and get in here 👉 ${inviteLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopAppBar showBack onReport={() => setShowHR(true)} />
      {showHR && <ReportToHRModal onClose={() => setShowHR(false)} />}
      {showMap && phase === "lobby" && <LevelReveal level={3} onDone={() => setShowMap(false)} />}
      <div className="flex flex-1 pt-16">
        {phase !== "playing" && <SideNavBar />}
        <main
          className={`flex min-h-[calc(100vh-4rem)] flex-1 flex-col p-margin-mobile ${
            phase !== "playing" ? "lg:ml-64 lg:p-margin-desktop" : "lg:px-6 lg:py-4"
          }`}
        >
          {phase === "lobby" && (
            <Lobby
              name={name}
              setName={setName}
              role={role}
              setRole={setRole}
              inviteRoom={inviteRoom}
              onSolo={startSolo}
              onCreate={createRoom}
              onJoin={joinRoom}
              onMap={() => setShowMap(true)}
            />
          )}
          {phase === "waiting" && room && (
            <WaitingRoom
              room={room}
              isHost={isHost}
              net={net}
              roster={roster}
              myId={myIdRef.current}
              onWhatsApp={whatsappInvite}
              onCopy={copyInvite}
              copied={copied}
              onStart={hostStart}
              onLeave={backToLobby}
            />
          )}
          {phase === "playing" && (
            <Game
              snap={snap}
              myId={myIdRef.current}
              name={name}
              role={role}
              mode={mode}
              room={room}
              net={net}
              roster={roster}
              nearby={nearby}
              hostGone={hostGone}
              snapRef={snapRef}
              meRef={meRef}
              othersRef={othersRef}
              highlightRef={highlightRef}
              onFrame={onFrame}
              act={act}
              doPrimary={doPrimary}
              onWhatsApp={whatsappInvite}
              onExit={backToLobby}
            />
          )}
        </main>
      </div>
    </div>
  );
}

/* ------------------------------- Lobby ------------------------------- */

function Lobby({
  name,
  setName,
  role,
  setRole,
  inviteRoom,
  onSolo,
  onCreate,
  onJoin,
  onMap,
}: {
  name: string;
  setName: (s: string) => void;
  role: RoleId;
  setRole: (r: RoleId) => void;
  inviteRoom: string | null;
  onSolo: () => void;
  onCreate: () => void;
  onJoin: () => void;
  onMap: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-container-max flex-col gap-6 py-6">
      <section className="relative overflow-hidden rounded-xl border-2 border-primary bg-surface-container-high p-6 shadow-sticker md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="w-fit rounded border border-tertiary-fixed bg-tertiary px-3 py-1 font-label text-label-sm font-bold text-on-tertiary uppercase tracking-widest">
            Level 3 · Beta
          </span>
          <button
            type="button"
            onClick={onMap}
            className="rounded-lg border-2 border-outline-variant px-3 py-1.5 font-label text-label-sm uppercase text-on-surface-variant hover:border-primary hover:text-primary"
          >
            🗺️ Map
          </button>
        </div>
        <h1 className="mt-4 font-display text-headline-lg tracking-tight text-primary uppercase md:text-display-lg">
          The Deliverable
        </h1>
        <p className="mt-3 max-w-2xl font-body text-body-md text-on-surface">
          You survived the jungle drive and reached the office. Bad news: the{" "}
          <span className="font-bold text-tertiary">Q4 Strategy Deck</span> is due to the CEO at{" "}
          <span className="font-bold text-error">6:00 PM</span>. You need sign-offs from Engineering,
          Marketing, Sales, Finance and HR. They are all… busy.
        </p>
        {inviteRoom && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border-2 border-dashed border-tertiary bg-tertiary-container/30 px-4 py-3 font-label text-label-sm text-tertiary uppercase">
            <Icon name="mail" filled /> You've been invited to office room {inviteRoom}
          </div>
        )}
      </section>

      <section className="rounded-xl border-2 border-surface-variant bg-surface-container p-6 shadow-sticker">
        <label className="font-label text-label-sm text-tertiary uppercase tracking-widest" htmlFor="l3-name">
          Your name on the badge
        </label>
        <input
          id="l3-name"
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Jyoti from Strategy"
          className="mt-3 w-full rounded-lg border-2 border-outline-variant bg-surface-container-lowest px-4 py-3 font-label text-on-surface outline-none focus:border-primary"
        />

        <p className="mt-6 font-label text-label-sm text-tertiary uppercase tracking-widest">
          Pick your role (any role, every time)
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((r) => {
            const on = r.id === role;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                aria-pressed={on}
                className={`flex flex-col gap-1 rounded-lg border-2 p-4 text-left transition-all ${
                  on
                    ? "border-primary bg-primary-container/40 shadow-sticker"
                    : "border-outline-variant bg-surface-container-low hover:border-primary/60"
                }`}
              >
                <span className="flex items-center gap-2 font-display text-headline-sm text-primary">
                  <span aria-hidden>{r.emoji}</span> {r.title}
                </span>
                <span className="font-body text-sm italic text-on-surface-variant">"{r.tagline}"</span>
                <span className="mt-1 font-label text-[11px] leading-snug text-tertiary uppercase">{r.perk}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {inviteRoom ? (
            <>
              <button
                type="button"
                onClick={onJoin}
                className="btn-tactical flex flex-1 items-center justify-center gap-2 rounded-lg border-b-4 border-primary bg-primary-container px-6 py-4 font-display text-headline-sm text-on-primary-container uppercase shadow-sticker active:translate-y-1"
              >
                <Icon name="login" filled /> Join room {inviteRoom}
              </button>
              <button
                type="button"
                onClick={onSolo}
                className="flex items-center justify-center gap-2 rounded-lg border-2 border-outline-variant px-6 py-4 font-label text-label-sm text-on-surface-variant uppercase hover:border-primary"
              >
                Play solo instead
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onSolo}
                className="btn-tactical flex flex-1 items-center justify-center gap-2 rounded-lg border-b-4 border-primary bg-primary-container px-6 py-4 font-display text-headline-sm text-on-primary-container uppercase shadow-sticker active:translate-y-1"
              >
                <Icon name="person" filled /> Play solo
              </button>
              <button
                type="button"
                onClick={onCreate}
                className="btn-tactical flex flex-1 items-center justify-center gap-2 rounded-lg border-b-4 border-[#128C7E] bg-[#25D366] px-6 py-4 font-display text-headline-sm text-[#0b2e1f] uppercase shadow-sticker active:translate-y-1"
              >
                <Icon name="group_add" filled /> Invite friends
              </button>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-3 rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low p-6 font-body text-sm text-on-surface-variant md:grid-cols-2">
        <p><b className="text-primary">Move:</b> arrow keys / WASD, or tap where you want to walk.</p>
        <p><b className="text-primary">Interact:</b> press E or tap the big yellow button.</p>
        <p><b className="text-primary">☕ Coffee</b> from the Pantry wakes sleepers, lures people back from breaks, and bribes a sign-off.</p>
        <p><b className="text-primary">Win:</b> collect all 5 sign-offs, then present to the CEO before 6:00 PM.</p>
      </section>
    </div>
  );
}

/* ---------------------------- Waiting room ---------------------------- */

function WaitingRoom({
  room,
  isHost,
  net,
  roster,
  myId,
  onWhatsApp,
  onCopy,
  copied,
  onStart,
  onLeave,
}: {
  room: string;
  isHost: boolean;
  net: string;
  roster: RosterEntry[];
  myId: string;
  onWhatsApp: () => void;
  onCopy: () => void;
  copied: boolean;
  onStart: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-6">
      <section className="rounded-xl border-2 border-primary bg-surface-container-high p-6 text-center shadow-sticker">
        <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-widest">Office room code</p>
        <p className="mt-2 font-display text-display-lg tracking-[0.2em] text-tertiary">{room}</p>
        <p className="mt-2 flex items-center justify-center gap-2 font-label text-label-sm uppercase text-on-surface-variant">
          <span className={`h-2 w-2 rounded-full ${net === "online" ? "bg-primary" : "bg-error"}`} />
          {net === "online" ? "Connected to the office network" : "Connecting to office Wi-Fi…"}
        </p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onWhatsApp}
            className="btn-tactical flex items-center justify-center gap-2 rounded-lg border-b-4 border-[#128C7E] bg-[#25D366] px-6 py-3 font-label text-label-sm font-bold text-[#0b2e1f] uppercase shadow-sticker active:translate-y-1"
          >
            <Icon name="share" filled /> Invite on WhatsApp
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-outline-variant px-6 py-3 font-label text-label-sm text-on-surface uppercase hover:border-primary"
          >
            <Icon name={copied ? "check" : "content_copy"} /> {copied ? "Link copied" : "Copy invite link"}
          </button>
        </div>
      </section>

      <section className="rounded-xl border-2 border-surface-variant bg-surface-container p-6 shadow-sticker">
        <h2 className="font-display text-headline-sm text-primary uppercase">
          Team in the lobby ({roster.length}/{MAX_PLAYERS})
        </h2>
        <ul className="mt-4 flex flex-col gap-2">
          {roster.map((r) => (
            <li
              key={r.id}
              className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3"
            >
              <span className="text-2xl" aria-hidden>{roleById(r.role).emoji}</span>
              <span className="font-body font-semibold text-on-surface">
                {r.name}
                {r.id === myId && <span className="text-tertiary"> (you)</span>}
              </span>
              <span className="ml-auto font-label text-label-sm text-on-surface-variant uppercase">
                {roleById(r.role).title}
                {r.host && " · Room owner"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-body text-sm text-on-surface-variant">
          Friends open the link, type their name, pick any role and land here. Late joiners can jump in mid-game.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {isHost ? (
            <button
              type="button"
              onClick={onStart}
              className="btn-tactical flex flex-1 items-center justify-center gap-2 rounded-lg border-b-4 border-primary bg-primary-container px-6 py-4 font-display text-headline-sm text-on-primary-container uppercase shadow-sticker active:translate-y-1"
            >
              <Icon name="play_arrow" filled /> Start the workday
            </button>
          ) : (
            <p className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-outline-variant px-6 py-4 font-label text-label-sm text-on-surface-variant uppercase">
              <Icon name="hourglass_top" /> Waiting for the room owner to start the workday…
            </p>
          )}
          <button
            type="button"
            onClick={onLeave}
            className="rounded-lg border-2 border-outline-variant px-6 py-4 font-label text-label-sm text-on-surface-variant uppercase hover:border-error hover:text-error"
          >
            Leave
          </button>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------- Game -------------------------------- */

function Game({
  snap,
  myId,
  name,
  role,
  mode,
  room,
  net,
  roster,
  nearby,
  hostGone,
  snapRef,
  meRef,
  othersRef,
  highlightRef,
  onFrame,
  act,
  doPrimary,
  onWhatsApp,
  onExit,
}: {
  snap: Snapshot | null;
  myId: string;
  name: string;
  role: RoleId;
  mode: "solo" | "multi";
  room: string | null;
  net: string;
  roster: RosterEntry[];
  nearby: Nearby | null;
  hostGone: boolean;
  snapRef: MutableRefObject<Snapshot | null>;
  meRef: MutableRefObject<Mover>;
  othersRef: MutableRefObject<Map<string, OtherPlayer>>;
  highlightRef: MutableRefObject<{ x: number; y: number } | null>;
  onFrame: (dt: number) => void;
  act: (a: Action) => void;
  doPrimary: () => void;
  onWhatsApp: () => void;
  onExit: () => void;
}) {
  const myRole = roleById(role);
  const mine = snap?.players[myId];
  const dialog = snap?.dialogs[myId];
  const dialogNpc = dialog ? npcById(dialog.npc) : null;
  const dialogContent = dialogNpc && dialog ? dialogNpc.dialogs[dialog.idx] : null;
  const done = snap ? SECTIONS.filter((s) => snap.sections[s.id]).length : 0;
  const minutesLeft = snap ? Math.max(0, DAY_END_MIN - snap.clock) : 540;
  const urgent = minutesLeft < 90;
  const log = (snap?.log ?? []).filter((l) => l.to === null || l.to === myId).slice(-6).reverse();
  const canEscalate = role === "manager" && snap && mine && snap.t >= mine.escalateAt;
  const awayNpcs = snap?.npcs.filter((n) => n.away || n.status === "walking") ?? [];

  const primaryLabel = (() => {
    if (!nearby) return null;
    if (nearby.kind === "npc") {
      const def = npcById(nearby.id);
      const n = snap?.npcs.find((x) => x.id === nearby.id);
      if (n?.away && mine?.coffee && n.away !== "washroom") return `Give ☕ to ${def?.name}`;
      if (n?.away === "washroom") return `Knock on the door`;
      if (def?.section && mine?.coffee && !n?.away && !snap?.sections[def.section]) return `Bribe ${def?.name} with ☕`;
      return `Talk to ${def?.name}`;
    }
    if (nearby.kind === "coffee") return mine?.coffee ? "Already holding ☕" : "Grab a coffee ☕";
    if (nearby.kind === "work") return `Do your part (${Math.round((mine?.work ?? 0) * 100)}%)`;
    return done === SECTIONS.length ? "Present the deck to the CEO 🏆" : "Show the CEO what you have";
  })();

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4">
      {/* Status strip */}
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={`flex items-center gap-2 rounded-lg border-2 px-4 py-2 font-display text-headline-sm ${
            urgent ? "animate-pulse border-error text-error" : "border-primary text-primary"
          }`}
        >
          <Icon name="schedule" filled /> {snap ? formatClock(snap.clock) : "9:00 AM"}
          <span className="font-label text-label-sm text-on-surface-variant">/ 6:00 PM</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border-2 border-outline-variant px-4 py-2 font-label text-label-sm uppercase text-on-surface">
          <span className="text-lg" aria-hidden>{myRole.emoji}</span> {name} · {myRole.title}
        </div>
        {mine?.coffee && (
          <div className="rounded-lg border-2 border-tertiary px-3 py-2 font-label text-label-sm uppercase text-tertiary">☕ Holding coffee</div>
        )}
        {mode === "multi" && room && (
          <button
            type="button"
            onClick={onWhatsApp}
            className="ml-auto flex items-center gap-2 rounded-lg border-2 border-[#25D366] px-3 py-2 font-label text-label-sm uppercase text-[#25D366] hover:bg-[#25D366]/10"
          >
            <span className={`h-2 w-2 rounded-full ${net === "online" ? "bg-[#25D366]" : "bg-error"}`} />
            Room {room} · Invite
          </button>
        )}
      </div>

      {snap?.event && (
        <div className="rounded-lg border-2 border-error bg-error-container/40 px-4 py-3 font-label text-label-sm uppercase text-error shadow-sticker-danger">
          {snap.event.title} — <span className="normal-case">{snap.event.text}</span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-3">
          <OfficeCanvas
            snapRef={snapRef}
            meRef={meRef}
            myName={name}
            myRole={role}
            othersRef={othersRef}
            highlightRef={highlightRef}
            onFrame={onFrame}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!primaryLabel}
              onClick={doPrimary}
              className="btn-tactical flex min-h-14 flex-1 items-center justify-center gap-2 rounded-lg border-b-4 border-tertiary-fixed bg-tertiary px-5 py-3 font-display text-lg text-on-tertiary uppercase shadow-sticker transition-opacity active:translate-y-1 disabled:opacity-40"
            >
              <Icon name="touch_app" filled />
              {primaryLabel ?? "Walk up to someone (or something)"}
              <span className="hidden font-label text-label-sm opacity-70 sm:inline">[E]</span>
            </button>
            {role === "manager" && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  📣 Escalate{canEscalate ? ":" : " (cooling down)"}
                </span>
                {awayNpcs.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    disabled={!canEscalate}
                    onClick={() => act({ type: "escalate", npc: n.id })}
                    className="rounded-md border-2 border-primary px-2 py-1 font-label text-[11px] uppercase text-primary hover:bg-primary-container/40 disabled:opacity-40"
                  >
                    {npcById(n.id)?.name}
                  </button>
                ))}
                {awayNpcs.length === 0 && <span className="font-label text-[11px] text-on-surface-variant">everyone at desk (suspicious)</span>}
              </div>
            )}
          </div>
          <p className="font-label text-[11px] uppercase text-on-surface-variant">
            {myRole.perk} · Move with arrows/WASD or tap the map.
          </p>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-xl border-2 border-primary bg-surface-container-high p-4 shadow-sticker">
            <h2 className="flex items-center justify-between font-display text-lg text-primary uppercase">
              Q4 Strategy Deck <span className="font-label text-label-sm text-tertiary">{done}/5</span>
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {SECTIONS.map((s) => {
                const by = snap?.sections[s.id];
                const owner = NPCS.find((n) => n.section === s.id);
                return (
                  <li key={s.id} className="flex items-start gap-2 font-body text-sm">
                    <span aria-hidden>{by ? "✅" : s.icon}</span>
                    <span className={by ? "text-primary line-through decoration-2" : "text-on-surface"}>
                      {s.label}
                      <span className="block font-label text-[10px] uppercase text-on-surface-variant no-underline">
                        {by ? `by ${by}` : `needs ${owner?.name}`}
                      </span>
                    </span>
                  </li>
                );
              })}
              <li className="mt-1 flex items-center gap-2 border-t border-dashed border-outline-variant pt-2 font-body text-sm text-tertiary">
                🦍 Then present it in the CEO Cabin
              </li>
            </ul>
          </section>

          {mode === "multi" && (
            <section className="rounded-xl border-2 border-surface-variant bg-surface-container p-4">
              <h2 className="font-display text-lg text-primary uppercase">Team</h2>
              <ul className="mt-2 flex flex-col gap-1 font-body text-sm">
                {roster.map((r) => (
                  <li key={r.id} className="flex items-center gap-2">
                    <span aria-hidden>{roleById(r.role).emoji}</span>
                    {r.name}
                    {r.id === myId && <span className="text-tertiary">(you)</span>}
                    <span className="ml-auto font-label text-[10px] uppercase text-on-surface-variant">{roleById(r.role).title}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-xl border-2 border-surface-variant bg-surface-container p-4">
            <h2 className="font-display text-lg text-primary uppercase">Office chatter</h2>
            <ul className="mt-2 flex flex-col gap-2" aria-live="polite">
              {log.map((l) => (
                <li
                  key={l.n}
                  className={`rounded-md border-l-4 px-3 py-2 font-body text-[13px] leading-snug ${
                    l.tone === "good"
                      ? "border-primary bg-primary-container/20 text-on-surface"
                      : l.tone === "bad"
                        ? "border-error bg-error-container/20 text-on-surface"
                        : "border-outline-variant bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  {l.text}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {/* Dialog */}
      {dialogNpc && dialogContent && !snap?.result && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-xl border-2 border-primary bg-surface-container-high p-6 shadow-sticker">
            <div className="flex items-center gap-3">
              <span className="text-4xl" aria-hidden>{dialogNpc.emoji}</span>
              <div>
                <p className="font-display text-headline-sm text-primary">{dialogNpc.name}</p>
                <p className="font-label text-[11px] uppercase text-on-surface-variant">
                  {dialogNpc.section ? `Owns: ${SECTIONS.find((s) => s.id === dialogNpc.section)?.label}` : "Owns: nothing yet"}
                </p>
              </div>
            </div>
            <p className="mt-4 font-body text-body-md text-on-surface">"{dialogContent.ask}"</p>
            <div className="mt-4 flex flex-col gap-2">
              {dialogContent.choices.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => act({ type: "answer", npc: dialogNpc.id, choice: i })}
                  className="flex items-center gap-3 rounded-lg border-2 border-outline-variant bg-surface-container-low px-4 py-3 text-left font-body text-sm text-on-surface transition-colors hover:border-primary hover:bg-primary-container/30"
                >
                  <span className="font-label text-label-sm text-tertiary">{i + 1}</span>
                  {c.text}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => act({ type: "cancel" })}
              className="mt-4 w-full font-label text-label-sm uppercase text-on-surface-variant hover:text-error"
            >
              Walk away slowly (Esc)
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {snap?.result && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div
            className={`w-full max-w-lg rounded-xl border-2 bg-surface-container-high p-8 text-center ${
              snap.result.win ? "border-primary shadow-sticker" : "border-error shadow-sticker-danger"
            }`}
          >
            <p className="text-5xl" aria-hidden>{snap.result.win ? "🏆" : "📉"}</p>
            <p className="mt-3 font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
              {snap.result.win ? `Delivered at ${formatClock(snap.result.clock)}` : "Deadline missed"}
            </p>
            <h2 className={`mt-2 font-display text-headline-lg uppercase ${snap.result.win ? "text-primary" : "text-error"}`}>
              {snap.result.title}
            </h2>
            <p className="mt-3 font-body text-body-md text-on-surface">{snap.result.text}</p>
            <p className="mt-2 font-label text-label-sm uppercase text-tertiary">{done}/5 sections signed off</p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  const text = snap.result!.win
                    ? `🏆 I shipped the Q4 deck at ${formatClock(snap.result!.clock)} and got the title "${snap.result!.title}" in Corporate Chaos. Beat that 👉 ${window.location.origin}/level3`
                    : `📉 I missed the 6 PM deadline in Corporate Chaos. The deck got "deprioritised". Can you do better? 👉 ${window.location.origin}/level3`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
                }}
                className="btn-tactical flex items-center justify-center gap-2 rounded-lg border-b-4 border-[#128C7E] bg-[#25D366] px-6 py-3 font-label text-label-sm font-bold text-[#0b2e1f] uppercase active:translate-y-1"
              >
                <Icon name="share" filled /> Brag on WhatsApp
              </button>
              <button
                type="button"
                onClick={onExit}
                className="btn-tactical rounded-lg border-b-4 border-primary bg-primary-container px-6 py-3 font-label text-label-sm font-bold text-on-primary-container uppercase active:translate-y-1"
              >
                Another workday
              </button>
              <Link to="/" className="font-label text-label-sm uppercase text-on-surface-variant hover:text-primary">
                Back to the jungle
              </Link>
            </div>
          </div>
        </div>
      )}

      {hostGone && !snap?.result && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-xl border-2 border-error bg-surface-container-high p-8 text-center shadow-sticker-danger">
            <p className="text-5xl" aria-hidden>🚪</p>
            <h2 className="mt-3 font-display text-headline-sm uppercase text-error">The room owner left the building</h2>
            <p className="mt-2 font-body text-on-surface">Classic. Start your own office instead.</p>
            <button
              type="button"
              onClick={onExit}
              className="btn-tactical mt-6 w-full rounded-lg border-b-4 border-primary bg-primary-container px-6 py-3 font-label text-label-sm font-bold text-on-primary-container uppercase"
            >
              Back to lobby
            </button>
          </div>
        </div>
      )}

      {/* Away legend */}
      <p className="font-label text-[10px] uppercase text-on-surface-variant">
        Bubbles: {Object.entries(AWAY_INFO).map(([k, v]) => `${v.bubble} ${k}`).join(" · ")}
      </p>
    </div>
  );
}
