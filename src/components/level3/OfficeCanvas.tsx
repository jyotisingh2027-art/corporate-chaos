import { useEffect, useRef, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import {
  AWAY_INFO,
  CEO,
  CEO_SPOT,
  COFFEE_MACHINE,
  MAP_H,
  MAP_W,
  OBSTACLES,
  ZONES,
  npcById,
  roleById,
  type RoleId,
} from "@/lib/level3/content";
import type { Snapshot } from "@/lib/level3/sim";

const T = 32; // pixels per tile (internal resolution)

export type Mover = { x: number; y: number; target: { x: number; y: number } | null };
export type OtherPlayer = { id: string; name: string; role: RoleId; x: number; y: number; seen: number };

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = MAP_W * T * dpr;
    canvas.height = MAP_H * T * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frameRef.current(dt);
      draw(ctx, now / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = (ctx: CanvasRenderingContext2D, time: number) => {
    const snap = snapRef.current;
    ctx.clearRect(0, 0, MAP_W * T, MAP_H * T);

    // Base floor + outer wall
    ctx.fillStyle = "#121d15";
    ctx.fillRect(0, 0, MAP_W * T, MAP_H * T);
    ctx.fillStyle = "#18261b";
    for (let x = 1; x < MAP_W - 1; x++) {
      for (let y = 1; y < MAP_H - 1; y++) if ((x + y) % 2 === 0) ctx.fillRect(x * T, y * T, T, T);
    }
    ctx.strokeStyle = "#7bd88f";
    ctx.lineWidth = 4;
    ctx.strokeRect(T - 2, T - 2, (MAP_W - 2) * T + 4, (MAP_H - 2) * T + 4);

    // Zones
    for (const z of ZONES) {
      ctx.fillStyle = z.floor;
      ctx.fillRect(z.x * T, z.y * T, z.w * T, z.h * T);
      ctx.strokeStyle = "rgba(123,216,143,0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(z.x * T + 1, z.y * T + 1, z.w * T - 2, z.h * T - 2);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(220,240,200,0.55)";
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(z.label, z.x * T + 6, z.y * T + 5);
    }

    // Furniture
    for (const o of OBSTACLES) {
      const x = o.x * T;
      const y = o.y * T;
      const w = o.w * T;
      const h = o.h * T;
      if (o.kind === "desk" || o.kind === "table") {
        ctx.fillStyle = o.kind === "desk" ? "#6b4a2e" : "#4a5a66";
        roundRect(ctx, x + 2, y + 4, w - 4, h - 6, 4);
        ctx.fill();
        if (o.kind === "desk") {
          ctx.fillStyle = "#1c2733";
          ctx.fillRect(x + w / 2 - 8, y + 6, 16, 10);
          ctx.fillStyle = "#7bd88f";
          ctx.fillRect(x + w / 2 - 6, y + 8, 12, 6);
        }
      } else {
        const em = o.kind === "plant" ? "🪴" : o.kind === "machine" ? "☕" : o.kind === "stall" ? "🚪" : "🛋️";
        emoji(ctx, em, x + w / 2, y + h / 2, 24);
      }
    }

    // CEO
    emoji(ctx, CEO.emoji, CEO_SPOT.x * T, 1.7 * T, 28);
    tag(ctx, "CEO", CEO_SPOT.x * T, 2.15 * T, "#f2d36b");

    // Highlight
    const hl = highlightRef.current;
    if (hl) {
      ctx.strokeStyle = "rgba(242,211,107,0.9)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(hl.x * T, hl.y * T, 18 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Coffee machine sparkle
    emoji(ctx, "✨", COFFEE_MACHINE.x * T + 12, COFFEE_MACHINE.y * T - 22 + Math.sin(time * 3) * 2, 12);

    // NPCs
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def) continue;
        const bob = n.status === "walking" ? Math.sin(time * 12) * 2 : 0;
        const cx = n.x * T;
        const cy = n.y * T + bob;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(cx, n.y * T + 12, 11, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        emoji(ctx, def.emoji, cx, cy - 2, 24);
        const signed = def.section && snap.sections[def.section];
        tag(ctx, def.name + (signed ? " ✓" : ""), cx, cy + 14, signed ? "#7bd88f" : "#e8efe0");
        if (n.away) {
          const b = AWAY_INFO[n.away].bubble;
          ctx.fillStyle = "#f5f1e6";
          roundRect(ctx, cx + 6, cy - 34, 22, 20, 6);
          ctx.fill();
          emoji(ctx, b, cx + 17, cy - 24, 13);
        }
      }
    }

    // Other players
    const now = performance.now();
    for (const o of othersRef.current.values()) {
      if (now - o.seen > 8000) continue;
      drawPlayer(ctx, o.x, o.y, o.name, o.role, false, time);
    }

    // Me
    const me = meRef.current;
    if (me.target) {
      ctx.strokeStyle = "rgba(123,216,143,0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(me.target.x * T, me.target.y * T, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawPlayer(ctx, me.x, me.y, myName || "You", myRole, true, time);
  };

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
      className="block h-auto w-full touch-none select-none rounded-lg border-4 border-surface-variant bg-surface-container-lowest shadow-sticker"
      style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
      aria-label="Top-down office map. Use arrow keys or WASD to move, or tap where you want to go."
    />
  );
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  role: RoleId,
  me: boolean,
  time: number,
) {
  const cx = x * T;
  const cy = y * T;
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = me ? "#f2d36b" : "#7bd88f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 15 + (me ? Math.sin(time * 4) : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = me ? "rgba(242,211,107,0.18)" : "rgba(123,216,143,0.15)";
  ctx.fill();
  emoji(ctx, roleById(role).emoji, cx, cy - 2, 20);
  tag(ctx, me ? `${name} (you)` : name, cx, cy + 16, me ? "#f2d36b" : "#b7f0c2");
}

function emoji(ctx: CanvasRenderingContext2D, e: string, x: number, y: number, size: number) {
  ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(e, x, y);
}

function tag(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.font = "bold 9px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const w = ctx.measureText(text).width + 8;
  ctx.fillStyle = "rgba(10,18,12,0.8)";
  roundRect(ctx, x - w / 2, y, w, 13, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 2);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
