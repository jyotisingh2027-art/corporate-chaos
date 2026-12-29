import { useEffect, useRef, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import {
  AWAY_INFO,
  CEO_LOOK,
  CEO_SEAT,
  MAP_H,
  MAP_W,
  NPCS,
  OBSTACLES,
  ROLES,
  ROLE_LOOK,
  WALLS,
  WALL_DECOR,
  ZONES,
  npcById,
  type Floor,
  type Look,
  type Rect,
  type RoleId,
} from "@/lib/level3/content";
import type { Snapshot } from "@/lib/level3/sim";

// Pixel-art office. The world is drawn at 16px per tile on a small canvas, then scaled up
// without smoothing; names, bubbles and highlights are drawn crisp on top.
const T = 16;
const K = 48; // on-screen pixels per tile (3x)
const LW = MAP_W * T;
const LH = MAP_H * T;

export type Mover = { x: number; y: number; target: { x: number; y: number } | null };
export type OtherPlayer = { id: string; name: string; role: RoleId; x: number; y: number; seen: number };

type Ctx = CanvasRenderingContext2D;
const r = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

const SKINS = ["#f1c7a0", "#e0ac7e", "#c98d66", "#a8724d", "#8a5a3b"];
const HAIRS = ["#1d1d1d", "#3b2a1a", "#6b3e1f", "#d9a441", "#b5462a", "#2a1a12"];
function hash(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function playerLook(role: RoleId, seed: string): Look {
  const h = hash(seed || "x");
  return { hair: HAIRS[h % HAIRS.length], skin: SKINS[(h >> 3) % SKINS.length], ...ROLE_LOOK[role] };
}

const DOORS: [number, number][] = [[4, 6], [13, 6], [23, 6], [4, 12], [13, 12], [21, 12], [26, 12]];

export function OfficeCanvas({
  snapRef,
  meRef,
  myName,
  myRole,
  othersRef,
  highlightRef,
  onFrame,
}: {
  snapRef: MutableRefObject<Snapshot | null>;
  meRef: MutableRefObject<Mover>;
  myName: string;
  myRole: RoleId;
  othersRef: MutableRefObject<Map<string, OtherPlayer>>;
  highlightRef: MutableRefObject<{ x: number; y: number } | null>;
  onFrame: (dt: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(onFrame);
  frameRef.current = onFrame;
  const propsRef = useRef({ myName, myRole });
  propsRef.current = { myName, myRole };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return startOfficeRenderer(canvas, { snapRef, meRef, othersRef, highlightRef, frameRef, propsRef });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointer = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const y = ((e.clientY - rect.top) / rect.height) * MAP_H;
    meRef.current.target = { x, y };
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointer}
      className="block h-auto w-full touch-none select-none rounded-lg border-4 border-[#2b2f3a] bg-[#2b2f3a] shadow-sticker"
      style={{ aspectRatio: `${MAP_W} / ${MAP_H}`, imageRendering: "pixelated" }}
      aria-label="Top-down pixel-art office. Use arrow keys or WASD to move, or tap where you want to go."
    />
  );
}


type RendererRefs = {
  snapRef: { current: Snapshot | null };
  meRef: { current: Mover };
  othersRef: { current: Map<string, OtherPlayer> };
  highlightRef: { current: { x: number; y: number } | null };
  frameRef: { current: (dt: number) => void };
  propsRef: { current: { myName: string; myRole: RoleId } };
};

/** Plain (non-React) render loop; returns a stop function. */
export function startOfficeRenderer(canvas: HTMLCanvasElement, refs: RendererRefs) {
  const { snapRef, meRef, othersRef, highlightRef, frameRef, propsRef } = refs;
  canvas.width = MAP_W * K;
  canvas.height = MAP_H * K;
  const main = canvas.getContext("2d");
  const loC = document.createElement("canvas");
  loC.width = LW;
  loC.height = LH;
  const lo = loC.getContext("2d");
  const bgC = document.createElement("canvas");
  bgC.width = LW;
  bgC.height = LH;
  const bg = bgC.getContext("2d");
  if (!main || !lo || !bg) return;
  drawStatic(bg);

  const lastPos = new Map<string, { x: number; y: number; moving: number }>();
  const moving = (id: string, x: number, y: number, now: number) => {
    const p = lastPos.get(id);
    if (!p) {
      lastPos.set(id, { x, y, moving: 0 });
      return false;
    }
    if (Math.abs(p.x - x) + Math.abs(p.y - y) > 0.001) p.moving = now;
    p.x = x;
    p.y = y;
    return now - p.moving < 180;
  };
  const seats = [
    ...NPCS.filter((n) => n.id !== "ishaan").map((n) => n.desk),
    ...ROLES.filter((x) => x.desk).map((x) => x.desk!),
  ];

  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frameRef.current(dt);
    const time = now / 1000;
    const snap = snapRef.current;
    const me = meRef.current;
    const { myName: nm, myRole: rl } = propsRef.current;

    // ---- low-res world, depth-sorted ----
    lo.drawImage(bgC, 0, 0);
    const list: { y: number; draw: () => void }[] = [];
    for (const o of OBSTACLES) list.push({ y: o.y + o.h, draw: () => drawFurniture(lo, o, time) });
    for (const s of seats) list.push({ y: s.y - 0.05, draw: () => drawChair(lo, s.x * T, s.y * T) });
    list.push({ y: CEO_SEAT.y - 0.3, draw: () => drawChair(lo, CEO_SEAT.x * T, CEO_SEAT.y * T, true) });
    list.push({ y: CEO_SEAT.y, draw: () => drawPerson(lo, CEO_SEAT.x * T, CEO_SEAT.y * T, CEO_LOOK, false, false, time) });
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def) continue;
        const walk = n.status === "walking";
        const asleep = n.away === "sleeping";
        list.push({ y: n.y, draw: () => drawPerson(lo, n.x * T, n.y * T, def.look, walk, asleep, time) });
      }
    }
    const others = [...othersRef.current.values()].filter((o) => performance.now() - o.seen < 8000);
    for (const o of others) {
      const walk = moving(o.id, o.x, o.y, now);
      list.push({ y: o.y, draw: () => drawPerson(lo, o.x * T, o.y * T, playerLook(o.role, o.id), walk, false, time) });
    }
    const meWalk = moving("__me", me.x, me.y, now);
    list.push({ y: me.y, draw: () => drawPerson(lo, me.x * T, me.y * T, playerLook(rl, "me" + nm), meWalk, false, time) });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.draw();

    // ---- upscale ----
    main.imageSmoothingEnabled = false;
    main.drawImage(loC, 0, 0, LW, LH, 0, 0, MAP_W * K, MAP_H * K);

    // ---- crisp overlays ----
    for (const z of ZONES) if (z.label) sign(main, z.label, (z.x + 0.15) * K, (z.y + 0.12) * K);

    const hl = highlightRef.current;
    if (hl) {
      main.strokeStyle = "rgba(242,211,107,0.95)";
      main.lineWidth = 3;
      main.setLineDash([8, 6]);
      main.beginPath();
      main.ellipse(hl.x * K, hl.y * K - 6, 30 + Math.sin(time * 6) * 3, 22 + Math.sin(time * 6) * 2, 0, 0, Math.PI * 2);
      main.stroke();
      main.setLineDash([]);
    }
    if (me.target) {
      main.strokeStyle = "rgba(123,216,143,0.85)";
      main.lineWidth = 3;
      main.beginPath();
      main.arc(me.target.x * K, me.target.y * K, 8, 0, Math.PI * 2);
      main.stroke();
    }

    tag(main, "CEO", CEO_SEAT.x * K, CEO_SEAT.y * K - 96, "#f2d36b");
    // Name tags: push down any tag that would overlap one already placed
    const labels: { text: string; x: number; y: number; color: string }[] = [];
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def) continue;
        const signed = def.section && snap.sections[def.section];
        labels.push({ text: def.name + (signed ? " ✓" : ""), x: n.x * K, y: n.y * K + 6, color: signed ? "#7bd88f" : "#ffffff" });
        if (n.away) bubble(main, AWAY_INFO[n.away].bubble, n.x * K + 22, n.y * K - 78 + Math.sin(time * 3) * 2);
      }
    }
    for (const o of others) labels.push({ text: o.name, x: o.x * K, y: o.y * K + 6, color: "#b7f0c2" });
    labels.push({ text: `${nm || "You"} (you)`, x: me.x * K, y: me.y * K + 6, color: "#f2d36b" });
    main.font = "bold 12px 'JetBrains Mono', monospace";
    const placed: { x: number; y: number; w: number }[] = [];
    labels.sort((a, b) => a.y - b.y);
    for (const l of labels) {
      const w = main.measureText(l.text).width + 12;
      let y = l.y;
      for (let guard = 0; guard < 6; guard++) {
        const hit = placed.find((p) => Math.abs(p.x - l.x) < (p.w + w) / 2 && Math.abs(p.y - y) < 19);
        if (!hit) break;
        y = hit.y + 20;
      }
      placed.push({ x: l.x, y, w });
      tag(main, l.text, l.x, y, l.color);
    }
    main.fillStyle = "#f2d36b";
    const ay = me.y * K - 82 + Math.sin(time * 5) * 3;
    main.beginPath();
    main.moveTo(me.x * K - 7, ay);
    main.lineTo(me.x * K + 7, ay);
    main.lineTo(me.x * K, ay + 9);
    main.fill();

    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

/* ============================ static layer ============================ */

function isWall(tx: number, ty: number) {
  return WALLS.some((w) => tx >= w.x && tx < w.x + w.w && ty >= w.y && ty < w.y + w.h);
}

function drawStatic(c: Ctx) {
  for (let ty = 0; ty < MAP_H; ty++) for (let tx = 0; tx < MAP_W; tx++) floorTile(c, tx, ty, "tile");
  for (const z of ZONES) {
    if (z.floor === "rug") continue;
    for (let ty = z.y; ty < z.y + z.h; ty++) for (let tx = z.x; tx < z.x + z.w; tx++) floorTile(c, tx, ty, z.floor);
  }
  const rug = ZONES.find((z) => z.floor === "rug");
  if (rug) {
    const x = rug.x * T + 2;
    const y = rug.y * T + 2;
    const w = rug.w * T - 4;
    const h = rug.h * T - 4;
    r(c, x, y, w, h, "#7f2f35");
    r(c, x + 2, y + 2, w - 4, h - 4, "#a3434a");
    r(c, x + 4, y + 4, w - 8, h - 8, "#7f2f35");
    for (let i = x + 8; i < x + w - 8; i += 8) r(c, i, y + h / 2 - 1, 4, 2, "#d9a441");
  }
  for (const [dx, dy] of DOORS) {
    r(c, dx * T + 2, dy * T + 4, 2 * T - 4, T - 8, "#5a4636");
    r(c, dx * T + 4, dy * T + 6, 2 * T - 8, T - 12, "#6e5644");
  }
  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      if (!isWall(tx, ty)) continue;
      const x = tx * T;
      const y = ty * T;
      const face = ty + 1 < MAP_H && !isWall(tx, ty + 1);
      if (face) {
        r(c, x, y, T, 5, "#3a3f4c");
        r(c, x, y, T, 1, "#555b6e");
        r(c, x, y + 5, T, 11, "#ece4d2");
        r(c, x, y + 5, T, 1, "#d6cab0");
        r(c, x, y + 14, T, 2, "#8a7458");
      } else {
        r(c, x, y, T, T, "#3a3f4c");
        r(c, x + 1, y + 1, T - 2, T - 2, "#42485a");
      }
    }
  }
  for (const [dx, dy] of DOORS) {
    r(c, dx * T - 2, dy * T, 2, T, "#6b5236");
    r(c, (dx + 2) * T, dy * T, 2, T, "#6b5236");
  }
  for (const d of WALL_DECOR) wallDeco(c, d.x * T, d.y * T, d.kind);
}

function floorTile(c: Ctx, tx: number, ty: number, f: Floor) {
  const x = tx * T;
  const y = ty * T;
  switch (f) {
    case "plank":
      r(c, x, y, T, T, "#5d93d9");
      r(c, x, y, T, 1, "#73a6e6");
      r(c, x, y + 7, T, 1, "#4d7fc2");
      r(c, x, y + 15, T, 1, "#4d7fc2");
      r(c, x + (ty % 2 ? 4 : 11), y, 1, 7, "#4d7fc2");
      r(c, x + (ty % 2 ? 12 : 3), y + 8, 1, 7, "#4d7fc2");
      break;
    case "wood":
      r(c, x, y, T, T, "#b88654");
      r(c, x, y + 4, T, 1, "#9c6e43");
      r(c, x, y + 9, T, 1, "#9c6e43");
      r(c, x, y + 14, T, 1, "#9c6e43");
      r(c, x + ((tx + ty) % 3) * 5, y, 1, 4, "#9c6e43");
      r(c, x + 2, y + 1, 4, 1, "#c99566");
      break;
    case "carpet":
      r(c, x, y, T, T, "#3f5c55");
      for (let i = 1; i < T; i += 4) for (let j = 1; j < T; j += 4) r(c, x + i, y + j, 1, 1, "#4f6f66");
      break;
    case "lilac":
      r(c, x, y, T, T, "#8d7bb0");
      for (let i = 2; i < T; i += 5) for (let j = 2; j < T; j += 5) r(c, x + i, y + j, 1, 1, "#a091c0");
      break;
    case "checker":
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) r(c, x + i * 8, y + j * 8, 8, 8, (i + j) % 2 ? "#dcdcdc" : "#f1f1f1");
      r(c, x + 7, y + 7, 2, 2, "#3a3f4c");
      break;
    case "stone":
      r(c, x, y, T, T, "#9aa7b3");
      r(c, x, y, T, 1, "#8794a0");
      r(c, x, y + 8, T, 1, "#8794a0");
      r(c, x, y, 1, T, "#8794a0");
      r(c, x + 8, y, 1, T, "#8794a0");
      break;
    default:
      r(c, x, y, T, T, "#c7ccd3");
      r(c, x, y, T, 1, "#b3b9c2");
      r(c, x, y, 1, T, "#b3b9c2");
      r(c, x + 3, y + 3, 1, 1, "#d6dae0");
  }
}

function wallDeco(c: Ctx, x: number, y: number, kind: string) {
  switch (kind) {
    case "window":
      r(c, x - 4, y + 5, 26, 9, "#2b3245");
      r(c, x - 3, y + 6, 11, 7, "#7cc4ff");
      r(c, x + 10, y + 6, 11, 7, "#7cc4ff");
      r(c, x - 2, y + 7, 3, 1, "#d4efff");
      r(c, x + 11, y + 7, 3, 1, "#d4efff");
      break;
    case "whiteboard":
      r(c, x - 6, y + 5, 30, 9, "#9aa0aa");
      r(c, x - 5, y + 6, 28, 7, "#ffffff");
      r(c, x - 3, y + 11, 3, 1, "#e14b4b");
      r(c, x + 1, y + 9, 3, 3, "#3d6fd6");
      r(c, x + 5, y + 8, 3, 4, "#5aa36b");
      for (let i = 0; i < 8; i++) r(c, x + 10 + i * 1.5, y + 11 - (i % 4), 1, 1, "#e14b4b");
      break;
    case "moodboard":
      r(c, x - 4, y + 5, 26, 9, "#a8784a");
      r(c, x - 3, y + 6, 24, 7, "#c79a5b");
      for (const [i, col] of [[0, "#f28fc4"], [5, "#f2d36b"], [10, "#6bb6f2"], [15, "#7bd88f"]] as [number, string][])
        r(c, x - 1 + i, y + 7, 4, 4, col);
      break;
    case "tv":
      r(c, x - 6, y + 5, 28, 10, "#1b1d24");
      r(c, x - 5, y + 6, 26, 8, "#244a7a");
      r(c, x - 2, y + 11, 3, 2, "#7bd88f");
      r(c, x + 2, y + 9, 3, 4, "#f2d36b");
      r(c, x + 6, y + 8, 3, 5, "#e14b4b");
      r(c, x + 11, y + 8, 8, 1, "#ffffff");
      break;
    case "clock":
      r(c, x + 4, y + 6, 8, 8, "#2b2f3a");
      r(c, x + 5, y + 7, 6, 6, "#ffffff");
      r(c, x + 8, y + 8, 1, 3, "#2b2f3a");
      r(c, x + 8, y + 10, 2, 1, "#e14b4b");
      break;
    case "ac":
      r(c, x, y + 5, 16, 5, "#f4f6f8");
      r(c, x + 1, y + 8, 14, 1, "#b8bec8");
      break;
    case "poster":
      r(c, x + 3, y + 5, 10, 9, "#2b2f3a");
      r(c, x + 4, y + 6, 8, 7, "#f2a33a");
      r(c, x + 6, y + 7, 4, 3, "#5d93d9");
      r(c, x + 5, y + 11, 6, 1, "#ffffff");
      break;
    case "exit":
      r(c, x + 3, y + 6, 10, 5, "#1f8a3b");
      r(c, x + 4, y + 8, 8, 1, "#d9ffe3");
      break;
    case "mirror":
      r(c, x + 2, y + 5, 12, 9, "#8a95a1");
      r(c, x + 3, y + 6, 10, 7, "#cfe8f5");
      r(c, x + 4, y + 7, 2, 4, "#ffffff");
      break;
  }
}

/* ============================== furniture ============================== */

function drawFurniture(c: Ctx, o: Rect, time: number) {
  const x = o.x * T;
  const y = o.y * T;
  const W = o.w * T;
  switch (o.kind) {
    case "desk": {
      r(c, x + 1, y + 13, W - 2, 3, "rgba(0,0,0,0.18)");
      r(c, x, y + 3, W, 8, "#c98f4f");
      r(c, x, y + 3, W, 1, "#dba468");
      r(c, x, y + 11, W, 3, "#8f5f2e");
      r(c, x + 1, y + 14, 2, 2, "#5e3d1f");
      r(c, x + W - 3, y + 14, 2, 2, "#5e3d1f");
      const mx = x + W / 2 - 5;
      r(c, mx, y - 4, 10, 7, "#2b2f3a");
      r(c, mx + 1, y - 3, 8, 5, "#6fd3ff");
      r(c, mx + 1, y - 3, 3, 1, "#c8f1ff");
      r(c, mx + 2, y - 1, 4 + Math.floor((time * 2 + x) % 3), 1, "#2b6f9a");
      r(c, mx + 4, y + 3, 2, 1, "#2b2f3a");
      r(c, mx + 1, y + 6, 8, 2, "#e5e5e5");
      r(c, x + 3, y + 4, 2, 3, "#e94f4f");
      r(c, x + W - 7, y + 4, 4, 3, "#ffffff");
      r(c, x + W - 6, y + 5, 2, 1, "#9aa0aa");
      break;
    }
    case "bigdesk": {
      r(c, x + 1, y + 13, W - 2, 3, "rgba(0,0,0,0.2)");
      r(c, x, y + 2, W, 10, "#6b3f22");
      r(c, x, y + 2, W, 1, "#8a5530");
      r(c, x, y + 12, W, 3, "#4a2a15");
      for (const mx of [x + 8, x + W - 18]) {
        r(c, mx, y - 5, 10, 7, "#1b1d24");
        r(c, mx + 1, y - 4, 8, 5, "#7bd88f");
      }
      r(c, x + W / 2 - 5, y + 6, 10, 3, "#d9a441");
      r(c, x + 3, y + 4, 3, 4, "#3fa34d");
      break;
    }
    case "table": {
      for (let i = 0; i < o.w; i++) {
        r(c, x + i * T + 5, y - 3, 6, 4, "#4a5160");
        r(c, x + i * T + 5, y + 13, 6, 4, "#4a5160");
      }
      r(c, x, y + 2, W, 10, "#9a7b5c");
      r(c, x, y + 2, W, 1, "#b39272");
      r(c, x, y + 12, W, 2, "#6e5640");
      r(c, x + 6, y + 5, 5, 4, "#ffffff");
      r(c, x + W - 14, y + 5, 3, 3, "#e94f4f");
      r(c, x + W / 2 - 4, y + 4, 8, 5, "#2b2f3a");
      r(c, x + W / 2 - 3, y + 5, 6, 3, "#6fd3ff");
      break;
    }
    case "plant":
      r(c, x + 4, y + 13, 8, 2, "rgba(0,0,0,0.2)");
      r(c, x + 5, y + 9, 6, 5, "#c0603a");
      r(c, x + 4, y + 8, 8, 2, "#d9774d");
      r(c, x + 3, y + 1, 10, 8, "#3fa34d");
      r(c, x + 5, y - 2, 6, 4, "#4fbd5e");
      r(c, x + 2, y + 4, 3, 3, "#2d7d39");
      r(c, x + 11, y + 3, 3, 3, "#2d7d39");
      r(c, x + 7, y + 2, 2, 2, "#6fd37d");
      break;
    case "cooler":
      r(c, x + 4, y + 14, 8, 2, "rgba(0,0,0,0.2)");
      r(c, x + 4, y + 5, 8, 10, "#e9eef5");
      r(c, x + 4, y + 5, 8, 1, "#ffffff");
      r(c, x + 5, y - 3, 6, 8, "#6ab7ff");
      r(c, x + 6, y - 2, 1, 5, "#b9ddff");
      r(c, x + 7, y + 8, 2, 2, "#e14b4b");
      break;
    case "vending": {
      r(c, x + 1, y + 14, 14, 2, "rgba(0,0,0,0.25)");
      r(c, x + 1, y - 10, 14, 25, "#c93b3b");
      r(c, x + 2, y - 8, 9, 16, "#1d2b3a");
      const cols = ["#f2d36b", "#7bd88f", "#6bb6f2", "#f28fc4"];
      for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) r(c, x + 3 + col * 3, y - 7 + row * 4, 2, 2, cols[(row + col) % 4]);
      r(c, x + 12, y - 8, 2, 8, "#eeeeee");
      r(c, x + 3, y + 10, 7, 3, "#151515");
      break;
    }
    case "rack":
      r(c, x + 2, y - 8, 12, 24, "#1e2129");
      for (let i = 0; i < 5; i++) {
        r(c, x + 3, y - 6 + i * 4, 10, 3, "#2b2f3a");
        r(c, x + 4, y - 5 + i * 4, 1, 1, Math.sin(time * 5 + i * 1.7) > 0 ? "#7bd88f" : "#2f5a3a");
        r(c, x + 6, y - 5 + i * 4, 1, 1, Math.sin(time * 3 + i) > 0.6 ? "#f2d36b" : "#4a4a2a");
      }
      break;
    case "printer":
      r(c, x + 1, y + 4, 14, 10, "#d7d9de");
      r(c, x + 2, y + 2, 12, 3, "#9aa0aa");
      r(c, x + 4, y - 1, 8, 4, "#ffffff");
      r(c, x + 3, y + 9, 10, 2, "#2b2f3a");
      r(c, x + 12, y + 5, 1, 1, "#7bd88f");
      break;
    case "cabinet":
      r(c, x + 2, y - 4, 12, 20, "#8f97a3");
      for (let i = 0; i < 3; i++) {
        r(c, x + 3, y - 3 + i * 6, 10, 5, "#a3abb6");
        r(c, x + 7, y - 1 + i * 6, 2, 1, "#2b2f3a");
      }
      break;
    case "shelf": {
      r(c, x, y - 8, W, 24, "#6b4a2e");
      const books = ["#e14b4b", "#3d6fd6", "#f2d36b", "#5aa36b", "#8a62c9", "#f2a33a"];
      for (let row = 0; row < 3; row++) {
        r(c, x + 1, y - 7 + row * 8, W - 2, 6, "#4a3220");
        for (let b = 0; b < (W - 4) / 3; b++) r(c, x + 2 + b * 3, y - 6 + row * 8 + (b % 2), 2, 5 - (b % 2), books[(b + row) % books.length]);
      }
      break;
    }
    case "counter":
      r(c, x, y, W, 16, "#c9ced6");
      r(c, x, y, W, 5, "#f2f4f7");
      for (let i = 0; i < o.w * 2; i++) r(c, x + i * 8 + 1, y + 7, 6, 7, "#b3b9c2");
      r(c, x + 19, y - 7, 10, 11, "#2a2a2a");
      r(c, x + 20, y - 6, 8, 3, "#444444");
      r(c, x + 21, y - 1, 2, 1, Math.sin(time * 4) > 0 ? "#e14b4b" : "#5a1f1f");
      r(c, x + 22, y + 1, 4, 3, "#ffffff");
      r(c, x + 23, y - 9 - Math.floor((time * 6) % 3), 1, 1, "#d6dae0");
      r(c, x + 4, y + 1, 8, 3, "#9fb3c2");
      r(c, x + 36, y - 3, 6, 6, "#e14b4b");
      break;
    case "fridge":
      r(c, x + 1, y - 12, 14, 28, "#f1f3f6");
      r(c, x + 1, y - 2, 14, 1, "#b8bec8");
      r(c, x + 12, y - 9, 1, 5, "#8f97a3");
      r(c, x + 12, y + 2, 1, 6, "#8f97a3");
      r(c, x + 4, y - 9, 3, 3, "#f2d36b");
      break;
    case "roundtable":
      r(c, x + 2, y - 2, 5, 4, "#c93b3b");
      r(c, x + W - 7, y - 2, 5, 4, "#c93b3b");
      r(c, x + 2, y + 13, 5, 4, "#c93b3b");
      r(c, x + W - 7, y + 13, 5, 4, "#c93b3b");
      r(c, x + 3, y + 2, W - 6, 10, "#2b2f3a");
      r(c, x + 5, y + 3, W - 10, 1, "#444b5c");
      r(c, x + 8, y + 5, 4, 3, "#ffffff");
      r(c, x + W - 12, y + 6, 3, 3, "#f2a33a");
      break;
    case "toilet":
      r(c, x, y - 2, 1, 18, "#8f97a3");
      r(c, x + 15, y - 2, 1, 18, "#8f97a3");
      r(c, x + 4, y + 1, 8, 4, "#f4f6f8");
      r(c, x + 3, y + 5, 10, 8, "#ffffff");
      r(c, x + 5, y + 6, 6, 5, "#cfe3ef");
      r(c, x + 9, y + 2, 2, 1, "#b8bec8");
      break;
    case "sink":
      r(c, x + 1, y + 3, 14, 9, "#e9eef2");
      r(c, x + 4, y + 5, 8, 5, "#bcd3e0");
      r(c, x + 7, y + 2, 2, 3, "#8f97a3");
      break;
    case "sofa":
      r(c, x, y + 13, W, 3, "rgba(0,0,0,0.2)");
      r(c, x, y, W, 6, "#a23131");
      r(c, x, y + 6, W, 8, "#d14d4d");
      r(c, x, y + 2, 3, 12, "#8c2929");
      r(c, x + W - 3, y + 2, 3, 12, "#8c2929");
      r(c, x + W / 2, y + 7, 1, 6, "#a23131");
      break;
    case "armchair":
      r(c, x + 1, y, 14, 6, "#2e5a99");
      r(c, x + 1, y + 6, 14, 8, "#3a6fb8");
      r(c, x + 1, y + 2, 3, 12, "#254a80");
      r(c, x + 12, y + 2, 3, 12, "#254a80");
      break;
    case "beanbag":
      r(c, x + 1, y + 10, 14, 10, "#d98a2a");
      r(c, x + 2, y + 8, 12, 8, "#f2a33a");
      r(c, x + 4, y + 9, 4, 2, "#f7c171");
      break;
  }
}

function drawChair(c: Ctx, fx: number, fy: number, big = false) {
  const w = big ? 12 : 10;
  r(c, fx - w / 2, fy - (big ? 20 : 15), w, big ? 10 : 6, big ? "#1e1e24" : "#4a5160");
  r(c, fx - w / 2, fy - 7, w, 4, big ? "#2b2b33" : "#5a6274");
  r(c, fx - 1, fy - 3, 2, 3, "#2b2f3a");
}

/* ============================== people ============================== */

function drawPerson(c: Ctx, fx: number, fy: number, L: Look, walking: boolean, asleep: boolean, time: number) {
  fx = Math.round(fx);
  fy = Math.round(fy);
  const f = walking ? Math.floor(time * 8) % 2 : 0;
  const bob = walking && f ? -1 : 0;
  r(c, fx - 5, fy - 1, 10, 2, "rgba(0,0,0,0.28)");
  // legs + shoes (alternate when walking)
  r(c, fx - 3, fy - 4, 2, f ? 2 : 3, L.pants);
  r(c, fx + 1, fy - 4, 2, f ? 3 : 2, L.pants);
  r(c, fx - 3, fy - (f ? 2 : 1), 2, 1, "#1a1a1a");
  r(c, fx + 1, fy - (f ? 1 : 2), 2, 1, "#1a1a1a");
  const by = fy + bob;
  r(c, fx - 4, by - 9, 8, 5, L.shirt);
  r(c, fx - 4, by - 9, 8, 1, "rgba(255,255,255,0.18)");
  r(c, fx - 5, by - 9 + (f ? 1 : 0), 1, 4, L.skin);
  r(c, fx + 4, by - 9 + (f ? 0 : 1), 1, 4, L.skin);
  if (L.extra === "tie") r(c, fx, by - 9, 1, 4, "#c0392b");
  const hy = by - 16 + (asleep ? 1 : 0);
  r(c, fx - 4, hy, 8, 7, L.skin);
  if (L.extra !== "bald") {
    r(c, fx - 4, hy - 1, 8, 3, L.hair);
    r(c, fx - 4, hy + 1, 1, 3, L.hair);
    r(c, fx + 3, hy + 1, 1, 3, L.hair);
  } else {
    r(c, fx - 4, hy + 2, 1, 2, "#3a2a20");
    r(c, fx + 3, hy + 2, 1, 2, "#3a2a20");
    r(c, fx - 2, hy, 3, 1, "#f6d1b2");
  }
  if (L.extra === "bun") r(c, fx - 2, hy - 4, 4, 3, L.hair);
  if (L.extra === "cap") {
    r(c, fx - 4, hy - 2, 8, 3, "#d33b3b");
    r(c, fx - 4, hy + 1, 10, 1, "#b22a2a");
  }
  const blink = asleep || Math.sin(time * 1.3 + fx * 0.7) > 0.985;
  if (blink) {
    r(c, fx - 3, hy + 4, 2, 1, "#1a1a1a");
    r(c, fx + 1, hy + 4, 2, 1, "#1a1a1a");
  } else {
    r(c, fx - 2, hy + 3, 1, 2, "#1a1a1a");
    r(c, fx + 1, hy + 3, 1, 2, "#1a1a1a");
  }
  if (L.extra === "glasses") {
    r(c, fx - 3, hy + 3, 2, 2, "rgba(207,232,255,0.7)");
    r(c, fx + 1, hy + 3, 2, 2, "rgba(207,232,255,0.7)");
    r(c, fx - 1, hy + 3, 2, 1, "#1a1a1a");
  }
  if (L.extra === "headphones") {
    r(c, fx - 4, hy - 2, 8, 1, "#1b1d24");
    r(c, fx - 5, hy + 1, 2, 3, "#1b1d24");
    r(c, fx + 3, hy + 1, 2, 3, "#1b1d24");
  }
  r(c, fx - 1, hy + 6, 2, 1, asleep ? "#7a3b2e" : "#a0522d");
}

/* ============================== overlays ============================== */

function sign(c: Ctx, text: string, x: number, y: number) {
  c.font = "bold 13px 'JetBrains Mono', monospace";
  c.textAlign = "left";
  c.textBaseline = "top";
  const w = c.measureText(text).width + 14;
  c.fillStyle = "rgba(20,24,32,0.82)";
  roundRect(c, x, y, w, 22, 5);
  c.fill();
  c.strokeStyle = "#f2d36b";
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = "#f2d36b";
  c.fillText(text, x + 7, y + 5);
}

function bubble(c: Ctx, e: string, x: number, y: number) {
  c.fillStyle = "#ffffff";
  roundRect(c, x - 18, y - 16, 36, 30, 8);
  c.fill();
  c.strokeStyle = "#1b1d24";
  c.lineWidth = 2;
  c.stroke();
  c.beginPath();
  c.moveTo(x - 6, y + 14);
  c.lineTo(x - 14, y + 24);
  c.lineTo(x + 2, y + 14);
  c.fillStyle = "#ffffff";
  c.fill();
  c.font = `18px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(e, x, y);
}

function tag(c: Ctx, text: string, x: number, y: number, color: string) {
  c.font = "bold 12px 'JetBrains Mono', monospace";
  c.textAlign = "center";
  c.textBaseline = "top";
  const w = c.measureText(text).width + 12;
  c.fillStyle = "rgba(15,18,24,0.85)";
  roundRect(c, x - w / 2, y, w, 18, 5);
  c.fill();
  c.fillStyle = color;
  c.fillText(text, x, y + 3);
}

function roundRect(c: Ctx, x: number, y: number, w: number, h: number, rad: number) {
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}
