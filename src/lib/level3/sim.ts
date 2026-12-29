// Level 3 simulation. Runs on the host only (the solo player, or the friend who created the room).
// Everyone else just renders the snapshots the host sends.
import {
  AWAY_INFO,
  CEO,
  CEO_SPOT,
  COFFEE_MACHINE,
  DAY_END_MIN,
  DAY_START_MIN,
  EVENTS,
  GAME_MIN_PER_SEC,
  MAP_H,
  MAP_W,
  NPCS,
  PLACES,
  isBlocked,
  SECTIONS,
  npcById,
  resultTitle,
  roleById,
  type Away,
  type RoleId,
  type SectionId,
} from "./content";

export type NpcSnap = {
  id: string;
  x: number;
  y: number;
  status: "desk" | "walking" | "away";
  away: Away | null;
};

export type PlayerSnap = { coffee: boolean; work: number; escalateAt: number };

export type LogEntry = { n: number; text: string; to: string | null; tone: "info" | "good" | "bad" };

export type Snapshot = {
  t: number;
  clock: number;
  npcs: NpcSnap[];
  sections: Record<SectionId, string | null>;
  event: { id: string; title: string; text: string; until: number } | null;
  log: LogEntry[];
  players: Record<string, PlayerSnap>;
  dialogs: Record<string, { npc: string; idx: number }>;
  result: null | { win: boolean; clock: number; title: string; text: string };
};

export type Action =
  | { type: "talk"; npc: string }
  | { type: "answer"; npc: string; choice: number }
  | { type: "cancel" }
  | { type: "coffee" }
  | { type: "work" }
  | { type: "escalate"; npc: string }
  | { type: "present" };

export type SimPlayer = { id: string; name: string; role: RoleId; x: number; y: number };

type NpcRuntime = NpcSnap & {
  tx: number;
  ty: number;
  until: number;
  next: "away" | "desk" | null;
  pendingAway: Away | null;
  eventHold: boolean;
  path: { x: number; y: number }[];
};

// ---- Grid path-finding so coworkers use doors instead of walking through walls ----
let GRID: boolean[][] | null = null;
function grid() {
  if (GRID) return GRID;
  GRID = [];
  for (let y = 0; y < MAP_H; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < MAP_W; x++) row.push(!isBlocked(x + 0.5, y + 0.5, 0.3));
    GRID.push(row);
  }
  return GRID;
}

function nearestOpen(cx: number, cy: number) {
  const g = grid();
  if (g[cy]?.[cx]) return { cx, cy };
  for (let r = 1; r < 4; r++) {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) if (g[cy + dy]?.[cx + dx]) return { cx: cx + dx, cy: cy + dy };
  }
  return { cx, cy };
}

export function findPath(fx: number, fy: number, tx: number, ty: number) {
  const g = grid();
  const s = nearestOpen(Math.floor(fx), Math.floor(fy));
  const t = nearestOpen(Math.floor(tx), Math.floor(ty));
  const key = (x: number, y: number) => y * MAP_W + x;
  const prev = new Map<number, number>();
  const q: [number, number][] = [[s.cx, s.cy]];
  prev.set(key(s.cx, s.cy), -1);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (q.length) {
    const [x, y] = q.shift()!;
    if (x === t.cx && y === t.cy) break;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (!g[ny]?.[nx] || prev.has(key(nx, ny))) continue;
      if (dx && dy && (!g[y][nx] || !g[ny][x])) continue; // no corner cutting
      prev.set(key(nx, ny), key(x, y));
      q.push([nx, ny]);
    }
  }
  if (!prev.has(key(t.cx, t.cy))) return [{ x: tx, y: ty }];
  const cells: { x: number; y: number }[] = [];
  let k = key(t.cx, t.cy);
  while (k !== -1) {
    cells.unshift({ x: (k % MAP_W) + 0.5, y: Math.floor(k / MAP_W) + 0.5 });
    k = prev.get(k)!;
  }
  cells.shift(); // drop the start cell
  // Drop collinear points for smoother walking
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < cells.length; i++) {
    const a = out[out.length - 1];
    const b = cells[i];
    const c = cells[i + 1];
    if (a && c && Math.sign(b.x - a.x) === Math.sign(c.x - b.x) && Math.sign(b.y - a.y) === Math.sign(c.y - b.y)) continue;
    out.push(b);
  }
  out.push({ x: tx, y: ty });
  return out;
}

function pathLength(x: number, y: number, p: { x: number; y: number }[]) {
  let d = 0;
  for (const q of p) {
    d += Math.hypot(q.x - x, q.y - y);
    x = q.x;
    y = q.y;
  }
  return d;
}

const WALK = 2.4;
const NEAR = 1.9;
const ESCALATE_COOLDOWN = 60;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

function pickAway(id: string): Away {
  const def = npcById(id)!;
  const total = def.habits.reduce((s, h) => s + h.weight, 0);
  let r = Math.random() * total;
  for (const h of def.habits) {
    r -= h.weight;
    if (r <= 0) return h.away;
  }
  return def.habits[0].away;
}

export class OfficeSim {
  t = 0;
  penalty = 0;
  npcs: NpcRuntime[];
  sections: Record<SectionId, string | null> = { tech: null, campaign: null, revenue: null, budget: null, people: null };
  event: Snapshot["event"] = null;
  nextEvent = rand(40, 60);
  log: LogEntry[] = [];
  logN = 0;
  players = new Map<string, SimPlayer>();
  pstate = new Map<string, PlayerSnap>();
  dialogs: Record<string, { npc: string; idx: number }> = {};
  result: Snapshot["result"] = null;

  constructor() {
    this.npcs = NPCS.map((n) => {
      const sleepy = n.id === "ishaan";
      return {
        id: n.id,
        x: n.desk.x,
        y: n.desk.y,
        status: sleepy ? "away" : "desk",
        away: sleepy ? "sleeping" : null,
        tx: n.desk.x,
        ty: n.desk.y,
        until: sleepy ? 1e9 : rand(6, 18),
        next: sleepy ? null : "away",
        pendingAway: null,
        eventHold: false,
        path: [],
      } satisfies NpcRuntime;
    });
    this.say("☀️ 9:00 AM. The Q4 Strategy Deck is due to the CEO at 6:00 PM.", null, "info");
  }

  get clock() {
    return DAY_START_MIN + this.t * GAME_MIN_PER_SEC + this.penalty;
  }

  upsertPlayer(p: SimPlayer) {
    const isNew = !this.players.has(p.id);
    this.players.set(p.id, p);
    if (!this.pstate.has(p.id)) this.pstate.set(p.id, { coffee: false, work: 0, escalateAt: 0 });
    if (isNew) this.say(`${p.name} (${roleById(p.role).title}) clocked in.`, null, "info");
  }

  removePlayer(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    this.players.delete(id);
    delete this.dialogs[id];
    this.say(`${p.name} left the building. Probably "working from home".`, null, "info");
  }

  movePlayer(id: string, x: number, y: number) {
    const p = this.players.get(id);
    if (p) {
      p.x = x;
      p.y = y;
    }
  }

  say(text: string, to: string | null, tone: LogEntry["tone"] = "info") {
    this.log.push({ n: ++this.logN, text, to, tone });
    if (this.log.length > 40) this.log.splice(0, this.log.length - 40);
  }

  private walkTo(n: NpcRuntime, tx: number, ty: number) {
    n.tx = tx;
    n.ty = ty;
    n.path = findPath(n.x, n.y, tx, ty);
    return pathLength(n.x, n.y, n.path);
  }

  private sendAway(n: NpcRuntime, away: Away, seconds: number) {
    const info = AWAY_INFO[away];
    n.away = away;
    n.status = info.place === "here" ? "away" : "walking";
    n.pendingAway = away;
    const def = npcById(n.id)!;
    const target = info.place === "here" ? def.desk : PLACES[info.place];
    let walk = 0;
    if (n.status === "walking") {
      let tx = target.x + rand(-0.8, 0.8);
      let ty = target.y + rand(-0.4, 0.4);
      if (isBlocked(tx, ty, 0.25)) {
        tx = target.x;
        ty = target.y;
      }
      walk = this.walkTo(n, tx, ty) / WALK;
    } else {
      n.tx = def.desk.x;
      n.ty = def.desk.y;
      n.path = [];
    }
    n.until = this.t + seconds + walk;
    n.next = "desk";
  }

  private sendHome(n: NpcRuntime) {
    const def = npcById(n.id)!;
    n.away = null;
    n.pendingAway = null;
    const close = dist(n.x, n.y, def.desk.x, def.desk.y) < 0.05;
    const walk = close ? 0 : this.walkTo(n, def.desk.x, def.desk.y) / WALK;
    if (close) {
      n.tx = def.desk.x;
      n.ty = def.desk.y;
      n.path = [];
    }
    n.status = close ? "desk" : "walking";
    n.until = this.t + rand(16, 30) + walk;
    n.next = "away";
  }

  tick(dt: number) {
    if (this.result) return;
    this.t += dt;

    // Office events
    if (this.event && this.t >= this.event.until) {
      this.event = null;
      for (const n of this.npcs) if (n.eventHold) {
        n.eventHold = false;
        this.sendHome(n);
      }
    }
    if (!this.event && this.t >= this.nextEvent) {
      const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      this.event = { id: ev.id, title: ev.title, text: ev.text, until: this.t + ev.seconds };
      this.nextEvent = this.t + ev.seconds + rand(45, 70);
      this.say(`${ev.title} — ${ev.text}`, null, "bad");
      if (ev.id === "allhands") this.penalty += 15;
      if (ev.id === "cake" || ev.id === "allhands") {
        const place = ev.id === "cake" ? PLACES.pantry : PLACES.conf;
        for (const n of this.npcs) {
          if (n.id === "ishaan" && n.away === "sleeping") continue;
          n.eventHold = true;
          n.away = ev.id === "cake" ? "lunch" : "meeting";
          n.status = "walking";
          let tx = place.x + rand(-2, 2);
          let ty = place.y + rand(-0.6, 0.6);
          if (isBlocked(tx, ty, 0.25)) {
            tx = place.x;
            ty = place.y;
          }
          this.walkTo(n, tx, ty);
          n.until = this.event.until + 1;
          n.next = "desk";
        }
      }
    }

    // NPC movement + routines
    for (const n of this.npcs) {
      if (n.status === "walking") {
        let step = WALK * dt;
        while (step > 0) {
          const wp = n.path[0] ?? { x: n.tx, y: n.ty };
          const d = dist(n.x, n.y, wp.x, wp.y);
          if (d <= step) {
            n.x = wp.x;
            n.y = wp.y;
            step -= d;
            if (n.path.length) n.path.shift();
            if (!n.path.length) {
              n.status = n.away ? "away" : "desk";
              break;
            }
          } else {
            n.x += ((wp.x - n.x) / d) * step;
            n.y += ((wp.y - n.y) / d) * step;
            step = 0;
          }
        }
      }
      if (n.eventHold) continue;
      if (this.t >= n.until && n.status !== "walking") {
        if (n.next === "away") {
          const away = pickAway(n.id);
          this.sendAway(n, away, away === "washroom" ? rand(9, 15) : rand(12, 22));
        } else if (n.next === "desk") {
          this.sendHome(n);
        }
      }
    }

    // Deadline
    if (this.clock >= DAY_END_MIN) {
      this.result = {
        win: false,
        clock: DAY_END_MIN,
        title: "Pushed to Next Quarter",
        text: "6:00 PM. The CEO left for golf. The deck is now a 'Q1 priority'.",
      };
      this.say("🕕 6:00 PM. Deadline missed. The deck has been 'deprioritised'.", null, "bad");
    }
  }

  private npcRt(id: string) {
    return this.npcs.find((n) => n.id === id);
  }

  private near(pid: string, x: number, y: number, r = NEAR) {
    const p = this.players.get(pid);
    return !!p && dist(p.x, p.y, x, y) <= r;
  }

  private sign(section: SectionId, by: string) {
    if (this.sections[section]) return;
    this.sections[section] = by;
    const s = SECTIONS.find((x) => x.id === section)!;
    this.say(`✅ ${s.icon} ${s.label} signed off by ${by}.`, null, "good");
    if (SECTIONS.every((x) => this.sections[x.id])) {
      this.say("📎 All 5 sections done! Take the deck to the CEO Cabin.", null, "good");
    }
  }

  handle(pid: string, a: Action) {
    if (this.result) return;
    const p = this.players.get(pid);
    const ps = this.pstate.get(pid);
    if (!p || !ps) return;

    if (a.type === "cancel") {
      delete this.dialogs[pid];
      return;
    }

    if (a.type === "coffee") {
      if (!this.near(pid, COFFEE_MACHINE.x, COFFEE_MACHINE.y, 2.2)) return;
      if (ps.coffee) return this.say("You're already holding a coffee. Two hands, one career.", pid);
      ps.coffee = true;
      this.say("☕ Coffee acquired. The universal corporate currency.", pid, "good");
      return;
    }

    if (a.type === "work") {
      const role = roleById(p.role);
      if (!role.section || !role.desk) return;
      if (!this.near(pid, role.desk.x, role.desk.y, 2)) return;
      if (this.sections[role.section]) return this.say("Your part is already done. Look busy anyway.", pid);
      if (this.event?.id === "wifi") return this.say("📶 Wi-Fi is down. You stare at a spinning wheel.", pid, "bad");
      ps.work = Math.min(1, ps.work + 0.2);
      if (ps.work >= 1) this.sign(role.section, p.name);
      else this.say(`⌨️ Typing furiously… ${Math.round(ps.work * 100)}%`, pid);
      return;
    }

    if (a.type === "present") {
      if (!this.near(pid, CEO_SPOT.x, CEO_SPOT.y, 2.4)) return;
      const missing = SECTIONS.filter((s) => !this.sections[s.id]);
      if (missing.length) {
        return this.say(
          `${CEO.emoji} CEO: "Where's the ${missing[0].label}? Come back when it's done. Also, bigger logo."`,
          pid,
          "bad",
        );
      }
      const left = DAY_END_MIN - this.clock;
      const r = resultTitle(left);
      this.result = { win: true, clock: this.clock, title: r.title, text: r.text };
      this.say(`🏆 ${p.name} presented the deck. CEO: "Love it. Can we make the logo bigger?"`, null, "good");
      return;
    }

    const n = this.npcRt(a.npc);
    const def = npcById(a.npc);
    if (!n || !def) return;

    if (a.type === "escalate") {
      if (p.role !== "manager") return;
      if (this.t < ps.escalateAt) return this.say("Escalation on cooldown. Even managers need a breather.", pid);
      ps.escalateAt = this.t + ESCALATE_COOLDOWN;
      n.eventHold = false;
      this.sendHome(n);
      this.say(`📣 ${p.name} escalated: "Per my last email, ${def.name}, please return to your desk."`, null, "info");
      return;
    }

    if (!this.near(pid, n.x, n.y)) return;

    if (a.type === "talk") {
      if (n.status === "walking") {
        return this.say(`${def.name} is walking somewhere with purpose. Avoid eye contact.`, pid);
      }
      if (n.status === "away" || n.away) {
        const away = n.away ?? "coffee";
        if (away === "washroom") {
          n.until += 3;
          return this.say(`🚪 Knock knock. "OCCUPIED!" — ${def.name}'s break just got longer.`, pid, "bad");
        }
        if (ps.coffee) {
          ps.coffee = false;
          n.eventHold = false;
          this.sendHome(n);
          n.status = "desk";
          n.path = [];
          n.x = def.desk.x;
          n.y = def.desk.y;
          return this.say(`☕ → ${def.name}: "${def.wakeLine}" (back at desk)`, pid, "good");
        }
        const hint = away === "sleeping" ? " Bring coffee ☕ from the Pantry." : " Wait, bribe with coffee ☕, or get a Manager to escalate.";
        return this.say(`${AWAY_INFO[away].bubble} ${def.name} is ${AWAY_INFO[away].text}.${hint}`, pid);
      }
      if (this.event?.id === "wifi") return this.say("📶 Wi-Fi is down. Nobody can open the deck.", pid, "bad");
      if (def.section && this.sections[def.section]) {
        return this.say(`${def.name}: "Already signed. Stop pinging me."`, pid);
      }
      if (def.section && ps.coffee) {
        ps.coffee = false;
        this.sign(def.section, `${def.name} (coffee bribe ☕)`);
        return;
      }
      this.dialogs[pid] = { npc: def.id, idx: Math.floor(Math.random() * def.dialogs.length) };
      return;
    }

    if (a.type === "answer") {
      const d = this.dialogs[pid];
      if (!d || d.npc !== def.id) return;
      delete this.dialogs[pid];
      const choice = def.dialogs[d.idx]?.choices[a.choice];
      if (!choice) return;
      if (choice.outcome === "win") {
        this.say(`${def.name}: "${choice.reply}"`, pid, "good");
        if (def.section) this.sign(def.section, def.name);
      } else if (choice.outcome === "delay") {
        this.penalty += 30;
        this.say(`${def.name}: "${choice.reply}" (-30 min)`, pid, "bad");
      } else {
        this.say(`${def.name}: "${choice.reply}"`, pid, "bad");
        this.sendAway(n, pickAway(n.id), rand(15, 22));
      }
    }
  }

  snapshot(): Snapshot {
    const players: Record<string, PlayerSnap> = {};
    for (const [id, s] of this.pstate) if (this.players.has(id)) players[id] = { ...s };
    return {
      t: this.t,
      clock: this.clock,
      npcs: this.npcs.map(({ id, x, y, status, away }) => ({
        id,
        x: Math.round(x * 100) / 100,
        y: Math.round(y * 100) / 100,
        status,
        away,
      })),
      sections: { ...this.sections },
      event: this.event,
      log: this.log.slice(-12),
      players,
      dialogs: { ...this.dialogs },
      result: this.result,
    };
  }
}
