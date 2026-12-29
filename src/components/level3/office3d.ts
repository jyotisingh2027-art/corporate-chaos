// 3D isometric "dollhouse" office for Level 3, built from simple shapes with three.js.
// Plain module (no React) so it can be started from a component or a test page.
/* eslint-disable @typescript-eslint/no-explicit-any */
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
  type Look,
  type Rect,
  type RoleId,
} from "@/lib/level3/content";
import type { Snapshot } from "@/lib/level3/sim";

export const CAM_YAW = (40 * Math.PI) / 180;
const CAM_PITCH = (34 * Math.PI) / 180;

export type Mover3D = { x: number; y: number; target: { x: number; y: number } | null };
export type Other3D = { id: string; name: string; role: RoleId; x: number; y: number; seen: number };

export type Office3DRefs = {
  snapRef: { current: Snapshot | null };
  meRef: { current: Mover3D };
  othersRef: { current: Map<string, Other3D> };
  highlightRef: { current: { x: number; y: number } | null };
  frameRef: { current: (dt: number) => void };
  propsRef: { current: { myName: string; myRole: RoleId; zoomOut: boolean } };
};

const SKINS = ["#f1c7a0", "#e0ac7e", "#c98d66", "#a8724d", "#8a5a3b"];
const HAIRS = ["#1d1d1d", "#3b2a1a", "#6b3e1f", "#d9a441", "#b5462a", "#2a1a12"];
function hash(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
export function lookFor(role: RoleId, seed: string): Look {
  const h = hash(seed || "x");
  return { hair: HAIRS[h % HAIRS.length], skin: SKINS[(h >> 3) % SKINS.length], ...ROLE_LOOK[role] };
}

const FLOOR_COLORS: Record<string, [string, string]> = {
  plank: ["#dfe8f3", "#cfdbe9"],
  wood: ["#e8d6bd", "#dbc6a8"],
  carpet: ["#c9d8cf", "#bccdc3"],
  lilac: ["#ddd3ea", "#d0c4e2"],
  checker: ["#f5f5f5", "#e3e6ea"],
  stone: ["#d4dde6", "#c4cfda"],
  tile: ["#eef1f5", "#e1e6ec"],
};

/** Starts the 3D office in `host`. Returns a stop function. */
export function startOffice3D(
  host: HTMLElement,
  THREE: any,
  mergeGeometries: (g: any[], groups?: boolean) => any,
  refs: Office3DRefs,
) {
  const { snapRef, meRef, othersRef, highlightRef, frameRef, propsRef } = refs;

  // ---------- renderer, overlay, camera ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.touchAction = "none";
  host.appendChild(renderer.domElement);

  const overlay = document.createElement("canvas");
  Object.assign(overlay.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  host.appendChild(overlay);
  const oc = overlay.getContext("2d")!;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e9eef4");
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);

  scene.add(new THREE.HemisphereLight("#ffffff", "#b9c6d6", 1.6));
  const sun = new THREE.DirectionalLight("#fff6e8", 2.2);
  sun.position.set(MAP_W / 2 + 10, 22, MAP_H / 2 + 14);
  sun.target.position.set(MAP_W / 2, 0, MAP_H / 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -22;
  sc.right = 22;
  sc.top = 16;
  sc.bottom = -16;
  sc.near = 1;
  sc.far = 70;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  // ---------- materials + static geometry (merged by material) ----------
  const mats = new Map<string, any>();
  const mat = (color: string, opts: { emissive?: string; opacity?: number } = {}) => {
    const key = `${color}|${opts.emissive ?? ""}|${opts.opacity ?? 1}`;
    let m = mats.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0,
        emissive: opts.emissive ?? "#000000",
        emissiveIntensity: opts.emissive ? 0.9 : 0,
        transparent: (opts.opacity ?? 1) < 1,
        opacity: opts.opacity ?? 1,
        depthWrite: (opts.opacity ?? 1) >= 1,
      });
      mats.set(key, m);
    }
    return m;
  };
  const staticGroup = new THREE.Group();
  const geoBox = new THREE.BoxGeometry(1, 1, 1);
  // box with bottom at y (min corner x,z + size)
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, opts: any = {}, parent = staticGroup) => {
    const m = new THREE.Mesh(geoBox, mat(color, opts));
    m.scale.set(w, h, d);
    m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = !opts.noShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const cyl = (cx: number, y: number, cz: number, rt: number, rb: number, h: number, color: string, seg = 12, parent = staticGroup, opts: any = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
    m.position.set(cx, y + h / 2, cz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const ball = (cx: number, cy: number, cz: number, r: number, color: string, sx = 1, sy = 1, sz = 1, parent = staticGroup) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(color));
    m.position.set(cx, cy, cz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // ---------- floors ----------
  const floorTex = (a: string, b: string, checker: boolean) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = a;
    g.fillRect(0, 0, 64, 64);
    if (checker) {
      g.fillStyle = b;
      g.fillRect(0, 0, 32, 32);
      g.fillRect(32, 32, 32, 32);
    } else {
      g.strokeStyle = b;
      g.lineWidth = 2;
      g.strokeRect(1, 1, 62, 62);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const addFloor = (x: number, z: number, w: number, d: number, kind: string, y = 0) => {
    const [a, b] = FLOOR_COLORS[kind] ?? FLOOR_COLORS.tile;
    const t = floorTex(a, b, kind === "checker");
    t.repeat.set(w, d);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x + w / 2, y, z + d / 2);
    m.receiveShadow = true;
    scene.add(m);
  };
  // base slab under everything
  box(-0.2, -0.4, -0.2, MAP_W + 0.4, 0.4, MAP_H + 0.4, "#9fb3c8", { noShadow: true });
  addFloor(0, 0, MAP_W, MAP_H, "tile", 0.001);
  for (const z of ZONES) {
    if (z.floor === "rug") continue;
    addFloor(z.x, z.y, z.w, z.h, z.floor, 0.003);
  }
  const rug = ZONES.find((z) => z.floor === "rug");
  if (rug) {
    box(rug.x + 0.1, 0, rug.y + 0.1, rug.w - 0.2, 0.02, rug.h - 0.2, "#c9573f", { noShadow: true });
    box(rug.x + 0.3, 0.005, rug.y + 0.3, rug.w - 0.6, 0.02, rug.h - 0.6, "#e07a55", { noShadow: true });
  }

  // ---------- walls ----------
  const WALL = "#b8d0e6";
  const TRIM = "#f4f7fb";
  for (const w of WALLS) {
    const north = w.y === 0 && w.h === 1;
    const west = w.x === 0 && w.w === 1;
    const south = w.y === MAP_H - 1 && w.h === 1;
    const east = w.x === MAP_W - 1 && w.w === 1;
    if (north || west) {
      box(w.x + (west ? 0.55 : 0), 0, w.y + (north ? 0.55 : 0), west ? 0.45 : w.w, 2.6, north ? 0.45 : w.h, WALL);
      box(w.x + (west ? 0.5 : 0), 2.6, w.y + (north ? 0.5 : 0), west ? 0.5 : w.w, 0.08, north ? 0.5 : w.h, TRIM);
      // skirting
      box(w.x + (west ? 0.98 : 0), 0, w.y + (north ? 0.98 : 0), west ? 0.04 : w.w, 0.12, north ? 0.04 : w.h, "#ffffff", { noShadow: true });
    } else if (south || east) {
      box(w.x + (east ? 0 : 0), 0, w.y, east ? 0.45 : w.w, 0.35, south ? 0.45 : w.h, WALL);
      box(w.x, 0.35, w.y, east ? 0.45 : w.w, 0.05, south ? 0.45 : w.h, TRIM);
    } else {
      // interior: low base + glass + thin top rail
      const horiz = w.w >= w.h;
      const bx = horiz ? w.x : w.x + 0.42;
      const bz = horiz ? w.y + 0.42 : w.y;
      const bw = horiz ? w.w : 0.16;
      const bd = horiz ? 0.16 : w.h;
      box(bx, 0, bz, bw, 0.45, bd, "#9fbad3");
      box(bx + (horiz ? 0 : 0.05), 0.45, bz + (horiz ? 0.05 : 0), horiz ? bw : 0.06, 1.25, horiz ? 0.06 : bd, "#cfe8ff", { opacity: 0.28, noShadow: true });
      box(bx, 1.7, bz, bw, 0.06, bd, TRIM);
      // mullions
      const len = horiz ? w.w : w.h;
      for (let i = 0; i <= len; i += 1) {
        box(horiz ? bx + Math.min(i, len - 0.05) : bx + 0.04, 0.45, horiz ? bz + 0.04 : bz + Math.min(i, len - 0.05), 0.05, 1.25, 0.05, "#e9eef4");
      }
    }
  }
  // door frames on the glass walls
  for (const [dx, dz] of [[4, 6], [13, 6], [23, 6], [4, 12], [13, 12], [21, 12], [26, 12]]) {
    box(dx - 0.05, 0, dz + 0.4, 0.1, 1.76, 0.2, "#ffffff");
    box(dx + 2 - 0.05, 0, dz + 0.4, 0.1, 1.76, 0.2, "#ffffff");
    box(dx, 1.7, dz + 0.42, 2, 0.08, 0.16, "#ffffff");
  }

  // wall decor on the back (north) wall
  const ZW = 1.0; // inner face of north wall
  for (const d of WALL_DECOR) {
    if (d.y !== 0) continue;
    const x = d.x;
    switch (d.kind) {
      case "window":
        box(x - 0.3, 1.0, ZW - 0.02, 1.9, 1.25, 0.04, "#ffffff");
        box(x - 0.22, 1.08, ZW, 0.82, 1.09, 0.03, "#a9d6f5", { emissive: "#6fb7e8" });
        box(x + 0.68, 1.08, ZW, 0.82, 1.09, 0.03, "#a9d6f5", { emissive: "#6fb7e8" });
        break;
      case "whiteboard":
        box(x - 0.6, 1.0, ZW - 0.02, 2.2, 1.1, 0.05, "#cfd5dc");
        box(x - 0.55, 1.05, ZW, 2.1, 1.0, 0.03, "#ffffff");
        for (const [i, h, col] of [[0, 0.3, "#e0673a"], [1, 0.5, "#3d6fd6"], [2, 0.7, "#5aa36b"], [3, 0.45, "#f2b33a"]] as [number, number, string][])
          box(x - 0.35 + i * 0.3, 1.15, ZW + 0.02, 0.18, h, 0.02, col, { noShadow: true });
        break;
      case "moodboard":
        box(x - 0.4, 1.1, ZW - 0.02, 1.8, 1.0, 0.05, "#e8d9bd");
        for (let i = 0; i < 6; i++)
          box(x - 0.3 + (i % 3) * 0.55, 1.2 + Math.floor(i / 3) * 0.42, ZW + 0.02, 0.38, 0.3, 0.02, ["#9cc8ef", "#f6d36b", "#f3a9a0", "#ffffff", "#b6e0c0", "#e0673a"][i], { noShadow: true });
        break;
      case "clock":
        cyl(x + 0.5, 1.85, ZW + 0.03, 0.26, 0.26, 0.05, "#2b2f3a", 20).rotation.x = Math.PI / 2;
        cyl(x + 0.5, 1.85, ZW + 0.06, 0.22, 0.22, 0.04, "#ffffff", 20).rotation.x = Math.PI / 2;
        break;
      case "ac":
        box(x + 0.05, 2.05, ZW, 0.9, 0.3, 0.22, "#ffffff");
        break;
      case "poster":
        box(x + 0.15, 1.1, ZW, 0.7, 0.9, 0.03, "#f2b33a");
        break;
    }
  }
  // a chart poster and pinboard on the west wall
  box(1.0, 1.1, 2.2, 0.03, 0.9, 1.2, "#f4efe4");
  box(1.02, 1.25, 2.35, 0.02, 0.5, 0.25, "#e0673a", { noShadow: true });
  box(1.02, 1.25, 2.75, 0.02, 0.35, 0.25, "#3d6fd6", { noShadow: true });
  box(1.02, 1.25, 3.1, 0.02, 0.6, 0.18, "#5aa36b", { noShadow: true });
  box(1.0, 1.1, 8.0, 0.03, 0.9, 2.0, "#e8d9bd");
  box(1.0, 1.1, 14.0, 0.03, 0.8, 1.4, "#cfe3f5");

  // ---------- furniture ----------
  const CHAIR = "#e0673a";
  const LEG = "#4a4f5c";
  const DESK = "#f3eee4";
  const officeChair = (cx: number, cz: number, faceNorth = true, color = CHAIR, big = false) => {
    const s = big ? 1.2 : 1;
    const g = new THREE.Group();
    // base star
    box(-0.26 * s, 0.02, -0.03, 0.52 * s, 0.04, 0.06, LEG, {}, g);
    box(-0.03, 0.02, -0.26 * s, 0.06, 0.04, 0.52 * s, LEG, {}, g);
    box(-0.03, 0.04, -0.03, 0.06, 0.36, 0.06, LEG, {}, g);
    box(-0.24 * s, 0.4, -0.22 * s, 0.48 * s, 0.09, 0.44 * s, color, {}, g);
    box(-0.22 * s, 0.49, 0.18 * s, 0.44 * s, 0.5 * s, 0.07, color, {}, g);
    g.position.set(cx, 0, cz);
    if (!faceNorth) g.rotation.y = Math.PI;
    staticGroup.add(g);
  };
  const monitor = (cx: number, cz: number, y: number, screen = "#5fb6f0") => {
    box(cx - 0.06, y, cz - 0.06, 0.12, 0.18, 0.08, LEG);
    box(cx - 0.36, y + 0.16, cz - 0.05, 0.72, 0.44, 0.05, "#2b2f3a");
    box(cx - 0.32, y + 0.2, cz + 0.002, 0.64, 0.36, 0.01, screen, { emissive: screen, noShadow: true });
  };
  const desk = (o: Rect, top = DESK, legs = LEG) => {
    const x = o.x + 0.06;
    const z = o.y + 0.08;
    const w = o.w - 0.12;
    const d = o.h - 0.16;
    box(x, 0.72, z, w, 0.06, d, top);
    for (const [lx, lz] of [[x + 0.05, z + 0.05], [x + w - 0.1, z + 0.05], [x + 0.05, z + d - 0.1], [x + w - 0.1, z + d - 0.1]]) box(lx, 0, lz, 0.05, 0.72, 0.05, legs);
    box(x + 0.05, 0.4, z + 0.05, w - 0.1, 0.04, 0.04, legs);
  };
  for (const o of OBSTACLES) {
    const cx = o.x + o.w / 2;
    const cz = o.y + o.h / 2;
    switch (o.kind) {
      case "desk": {
        desk(o);
        monitor(cx + 0.1, o.y + 0.35, 0.78);
        box(cx - 0.15, 0.78, o.y + 0.55, 0.5, 0.02, 0.16, "#ffffff");
        box(o.x + 0.25, 0.78, o.y + 0.5, 0.1, 0.12, 0.1, "#e0673a");
        box(o.x + o.w - 0.55, 0.78, o.y + 0.3, 0.32, 0.05, 0.4, "#2b2f3a");
        box(o.x + o.w - 0.53, 0.83, o.y + 0.32, 0.28, 0.02, 0.36, "#ffffff");
        // desk lamp
        cyl(o.x + 0.3, 0.78, o.y + 0.25, 0.07, 0.09, 0.03, "#2b2f3a");
        box(o.x + 0.28, 0.8, o.y + 0.24, 0.03, 0.3, 0.03, "#2b2f3a");
        ball(o.x + 0.33, 1.1, o.y + 0.28, 0.07, "#e0673a", 1.2, 0.7, 1);
        break;
      }
      case "bigdesk":
        desk(o, "#8a5a3a", "#5a3a22");
        box(o.x + 0.1, 0, o.y + 0.7, o.w - 0.2, 0.72, 0.08, "#7a4a2a");
        monitor(o.x + 0.9, o.y + 0.3, 0.78, "#7bd88f");
        monitor(o.x + o.w - 0.9, o.y + 0.3, 0.78, "#5fb6f0");
        box(cx - 0.3, 0.78, o.y + 0.7, 0.6, 0.12, 0.06, "#d9a441");
        break;
      case "table":
        box(o.x + 0.05, 0.72, o.y + 0.05, o.w - 0.1, 0.06, o.h - 0.1, "#efe6d6");
        box(cx - 0.1, 0, cz - 0.1, 0.2, 0.72, 0.2, LEG);
        box(o.x + 0.3, 0, cz - 0.06, 0.12, 0.72, 0.12, LEG);
        box(o.x + o.w - 0.42, 0, cz - 0.06, 0.12, 0.72, 0.12, LEG);
        for (let i = 0; i < o.w; i++) {
          officeChair(o.x + i + 0.5, o.y - 0.25, false, "#3d6fd6");
          officeChair(o.x + i + 0.5, o.y + o.h + 0.25, true, "#3d6fd6");
        }
        box(o.x + 0.6, 0.78, cz - 0.15, 0.4, 0.03, 0.3, "#ffffff");
        box(cx - 0.3, 0.78, cz - 0.15, 0.55, 0.03, 0.35, "#2b2f3a");
        // TV on a stand facing the table
        box(cx - 0.05, 0, o.y - 1.3, 0.1, 1.1, 0.1, LEG);
        box(cx - 0.9, 1.0, o.y - 1.35, 1.8, 0.95, 0.08, "#1b1d24");
        box(cx - 0.82, 1.06, o.y - 1.26, 1.64, 0.83, 0.01, "#244a7a", { emissive: "#2f6fb0", noShadow: true });
        break;
      case "plant": {
        cyl(cx, 0, cz, 0.22, 0.16, 0.38, "#e0673a");
        cyl(cx, 0.38, cz, 0.24, 0.24, 0.04, "#c8552b");
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const leaf = ball(cx + Math.cos(a) * 0.14, 0.75, cz + Math.sin(a) * 0.14, 0.12, i % 2 ? "#3fa34d" : "#5bbf63", 0.6, 3, 0.6);
          leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
        }
        break;
      }
      case "cooler":
        box(cx - 0.22, 0, cz - 0.2, 0.44, 0.95, 0.4, "#f4f7fb");
        cyl(cx, 0.95, cz, 0.18, 0.18, 0.5, "#8cc8f5", 14, staticGroup, { opacity: 0.75 });
        box(cx - 0.05, 0.6, cz + 0.2, 0.1, 0.08, 0.04, "#3d6fd6");
        break;
      case "vending":
        box(o.x + 0.1, 0, o.y + 0.1, 0.8, 1.9, 0.7, "#e05a4f");
        box(o.x + 0.18, 0.55, o.y + 0.8, 0.45, 1.2, 0.02, "#22303f", { emissive: "#1a2a3a" });
        for (let r = 0; r < 4; r++)
          for (let c = 0; c < 3; c++)
            box(o.x + 0.22 + c * 0.14, 0.65 + r * 0.28, o.y + 0.82, 0.09, 0.12, 0.02, ["#f6d36b", "#7bd88f", "#8cc8f5", "#f3a9a0"][(r + c) % 4], { noShadow: true });
        box(o.x + 0.68, 1.1, o.y + 0.8, 0.14, 0.4, 0.02, "#f4f7fb");
        break;
      case "rack":
        box(o.x + 0.12, 0, o.y + 0.1, 0.76, 2.0, 0.75, "#2b2f3a");
        for (let i = 0; i < 6; i++) box(o.x + 0.18, 0.2 + i * 0.3, o.y + 0.86, 0.64, 0.2, 0.01, "#3a4050", { noShadow: true });
        break;
      case "printer":
        box(o.x + 0.1, 0, o.y + 0.12, 0.8, 0.55, 0.7, "#ece6da");
        for (let i = 0; i < 3; i++) box(o.x + 0.15, 0.08 + i * 0.15, o.y + 0.83, 0.7, 0.01, 0.01, "#b9b2a3", { noShadow: true });
        box(o.x + 0.1, 0.55, o.y + 0.12, 0.8, 0.35, 0.7, "#f4efe4");
        box(o.x + 0.15, 0.9, o.y + 0.15, 0.7, 0.05, 0.6, "#cfc6b4");
        box(o.x + 0.55, 0.95, o.y + 0.65, 0.3, 0.08, 0.18, "#2b2f3a");
        box(o.x + 0.9, 0.5, o.y + 0.3, 0.2, 0.02, 0.35, "#ffffff");
        break;
      case "cabinet":
        box(o.x + 0.15, 0, o.y + 0.15, 0.7, 1.3, 0.7, "#c5ccd6");
        for (let i = 0; i < 3; i++) box(o.x + 0.42, 0.25 + i * 0.4, o.y + 0.86, 0.16, 0.04, 0.02, "#4a4f5c", { noShadow: true });
        break;
      case "shelf":
        box(o.x + 0.05, 0, o.y + 0.1, o.w - 0.1, 2.1, 0.5, "#f4efe4");
        for (let s = 0; s < 3; s++) {
          box(o.x + 0.1, 0.25 + s * 0.65, o.y + 0.12, o.w - 0.2, 0.04, 0.46, "#e2dbcb");
          for (let b = 0; b < 8; b++)
            box(o.x + 0.18 + b * 0.2, 0.29 + s * 0.65, o.y + 0.18, 0.14, 0.45, 0.38, b % 4 === 3 ? "#e0673a" : b % 3 === 0 ? "#6b7280" : "#1f2328");
        }
        break;
      case "counter":
        box(o.x, 0, o.y + 0.05, o.w, 0.85, 0.85, "#ece6da");
        box(o.x - 0.02, 0.85, o.y + 0.02, o.w + 0.04, 0.06, 0.9, "#ffffff");
        for (let i = 0; i < o.w * 2; i++) box(o.x + 0.06 + i * 0.5, 0.12, o.y + 0.9, 0.42, 0.62, 0.01, "#ddd5c5", { noShadow: true });
        // coffee machine
        box(o.x + 1.15, 0.91, o.y + 0.15, 0.45, 0.6, 0.45, "#1f2328");
        box(o.x + 1.2, 1.12, o.y + 0.6, 0.35, 0.18, 0.02, "#3a4050", { noShadow: true });
        cyl(o.x + 1.37, 0.91, o.y + 0.48, 0.07, 0.06, 0.12, "#ffffff");
        box(o.x + 1.47, 1.35, o.y + 0.6, 0.05, 0.05, 0.02, "#e05a4f", { emissive: "#e05a4f", noShadow: true });
        // cups + kettle + sink
        cyl(o.x + 2.3, 0.91, o.y + 0.5, 0.06, 0.05, 0.1, "#e0673a");
        cyl(o.x + 2.5, 0.91, o.y + 0.4, 0.06, 0.05, 0.1, "#3d6fd6");
        box(o.x + 0.25, 0.9, o.y + 0.25, 0.6, 0.02, 0.45, "#a9bccb");
        break;
      case "fridge":
        box(o.x + 0.1, 0, o.y + 0.1, 0.8, 1.95, 0.75, "#f4f7fb");
        box(o.x + 0.1, 1.2, o.y + 0.86, 0.8, 0.02, 0.01, "#c5ccd6", { noShadow: true });
        box(o.x + 0.75, 0.6, o.y + 0.86, 0.04, 0.45, 0.03, "#9aa3b0");
        box(o.x + 0.75, 1.35, o.y + 0.86, 0.04, 0.35, 0.03, "#9aa3b0");
        box(o.x + 0.25, 1.5, o.y + 0.86, 0.18, 0.15, 0.01, "#f6d36b", { noShadow: true });
        break;
      case "roundtable":
        cyl(cx, 0.72, cz, 0.7, 0.7, 0.05, "#f3eee4", 24);
        cyl(cx, 0, cz, 0.06, 0.25, 0.72, LEG, 12);
        for (const [sx, sz] of [[-0.95, 0], [0.95, 0], [0, -0.75], [0, 0.75]]) {
          cyl(cx + sx, 0, cz + sz, 0.04, 0.04, 0.42, LEG);
          cyl(cx + sx, 0.42, cz + sz, 0.2, 0.2, 0.06, CHAIR);
        }
        cyl(cx + 0.2, 0.77, cz, 0.06, 0.05, 0.1, "#ffffff");
        box(cx - 0.4, 0.77, cz - 0.2, 0.3, 0.02, 0.22, "#ffffff");
        break;
      case "toilet":
        box(o.x, 0, o.y, 0.05, 1.4, 1.0, "#c5ccd6");
        box(o.x + 0.95, 0, o.y, 0.05, 1.4, 1.0, "#c5ccd6");
        box(o.x + 0.3, 0, o.y + 0.08, 0.4, 0.75, 0.18, "#ffffff");
        cyl(o.x + 0.5, 0, o.y + 0.5, 0.2, 0.15, 0.42, "#ffffff", 14);
        cyl(o.x + 0.5, 0.42, o.y + 0.5, 0.22, 0.22, 0.03, "#e9eef4", 14);
        break;
      case "sink":
        box(o.x + 0.1, 0, o.y + 0.2, 0.8, 0.85, 0.6, "#f4f7fb");
        box(o.x + 0.25, 0.86, o.y + 0.3, 0.5, 0.02, 0.4, "#a9bccb");
        box(o.x + 0.47, 0.86, o.y + 0.22, 0.06, 0.2, 0.06, "#9aa3b0");
        break;
      case "sofa":
        box(o.x + 0.05, 0, o.y + 0.15, o.w - 0.1, 0.42, 0.75, "#e05a4f");
        box(o.x + 0.05, 0.42, o.y + 0.75, o.w - 0.1, 0.45, 0.18, "#c94b42");
        box(o.x + 0.05, 0.42, o.y + 0.15, 0.15, 0.25, 0.75, "#c94b42");
        box(o.x + o.w - 0.2, 0.42, o.y + 0.15, 0.15, 0.25, 0.75, "#c94b42");
        break;
      case "armchair":
        box(o.x + 0.12, 0, o.y + 0.15, 0.76, 0.42, 0.7, "#5b8fd6");
        box(o.x + 0.12, 0.42, o.y + 0.12, 0.76, 0.45, 0.16, "#4a7bc0");
        break;
      case "beanbag":
        ball(cx, 0.28, cz, 0.45, "#f2a33a", 1, 0.65, 1);
        break;
    }
  }
  // chairs at every seat
  for (const s of [...NPCS.filter((n) => n.id !== "ishaan").map((n) => n.desk), ...ROLES.filter((x) => x.desk).map((x) => x.desk!)]) {
    officeChair(s.x, s.y + 0.4, true);
  }
  officeChair(CEO_SEAT.x, CEO_SEAT.y - 0.45, false, "#1f2328", true);

  // merge static meshes by material → few draw calls
  staticGroup.updateMatrixWorld(true);
  const buckets = new Map<any, any[]>();
  staticGroup.traverse((o: any) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    const list = buckets.get(o.material) ?? [];
    list.push(g);
    buckets.set(o.material, list);
  });
  for (const [m, list] of buckets) {
    const merged = mergeGeometries(list, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, m);
    mesh.castShadow = !m.transparent;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    list.forEach((g) => g.dispose());
  }

  // blinking server LEDs + rotating screen glow (small dynamic bits)
  const leds: any[] = [];
  const rack = OBSTACLES.find((o) => o.kind === "rack");
  if (rack) {
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(geoBox, new THREE.MeshStandardMaterial({ color: "#7bd88f", emissive: "#7bd88f", emissiveIntensity: 1 }));
      m.scale.set(0.06, 0.06, 0.02);
      m.position.set(rack.x + 0.28, 0.3 + i * 0.3, rack.y + 0.88);
      scene.add(m);
      leds.push(m);
    }
  }

  // ---------- characters ----------
  type Person = { g: any; legL: any; legR: any; armL: any; armR: any; head: any; lastX: number; lastZ: number; face: number; moving: number };
  const makePerson = (L: Look): Person => {
    const g = new THREE.Group();
    const part = (w: number, h: number, d: number, color: string, x: number, y: number, z: number, parent: any = g) => {
      const m = new THREE.Mesh(geoBox, mat(color));
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const pivot = (x: number, y: number) => {
      const p = new THREE.Group();
      p.position.set(x, y, 0);
      g.add(p);
      return p;
    };
    const legL = pivot(-0.1, 0.55);
    const legR = pivot(0.1, 0.55);
    part(0.15, 0.5, 0.17, L.pants, 0, -0.25, 0, legL);
    part(0.15, 0.5, 0.17, L.pants, 0, -0.25, 0, legR);
    part(0.16, 0.07, 0.24, "#1f2328", 0, -0.52, 0.03, legL);
    part(0.16, 0.07, 0.24, "#1f2328", 0, -0.52, 0.03, legR);
    part(0.42, 0.5, 0.25, L.shirt, 0, 0.8, 0);
    if (L.extra === "tie") part(0.06, 0.34, 0.02, "#c0392b", 0, 0.82, 0.135);
    const armL = pivot(-0.27, 1.02);
    const armR = pivot(0.27, 1.02);
    part(0.12, 0.42, 0.14, L.shirt, 0, -0.18, 0, armL);
    part(0.12, 0.42, 0.14, L.shirt, 0, -0.18, 0, armR);
    part(0.1, 0.09, 0.11, L.skin, 0, -0.43, 0, armL);
    part(0.1, 0.09, 0.11, L.skin, 0, -0.43, 0, armR);
    const head = new THREE.Group();
    head.position.set(0, 1.25, 0);
    g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), mat(L.skin));
    skull.castShadow = true;
    head.add(skull);
    if (L.extra !== "bald") {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), mat(L.hair));
      hair.rotation.x = -0.25;
      hair.position.set(0, 0.02, -0.02);
      head.add(hair);
    }
    if (L.extra === "bun") {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat(L.hair));
      bun.position.set(0, 0.2, -0.12);
      head.add(bun);
    }
    if (L.extra === "cap") {
      const capT = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mat("#d33b3b"));
      capT.position.y = 0.03;
      head.add(capT);
      const brim = new THREE.Mesh(geoBox, mat("#b22a2a"));
      brim.scale.set(0.28, 0.03, 0.18);
      brim.position.set(0, 0.04, 0.2);
      head.add(brim);
    }
    // eyes
    for (const ex of [-0.07, 0.07]) {
      const e = new THREE.Mesh(geoBox, mat("#1a1a1a"));
      e.scale.set(0.04, 0.05, 0.02);
      e.position.set(ex, 0.01, 0.19);
      head.add(e);
    }
    if (L.extra === "glasses") {
      for (const ex of [-0.075, 0.075]) {
        const gl = new THREE.Mesh(geoBox, mat("#1a1a1a"));
        gl.scale.set(0.11, 0.08, 0.015);
        gl.position.set(ex, 0.01, 0.205);
        head.add(gl);
      }
    }
    if (L.extra === "headphones") {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 16, Math.PI), mat("#1f2328"));
      band.position.y = 0.02;
      head.add(band);
      for (const ex of [-0.21, 0.21]) {
        const cup = new THREE.Mesh(geoBox, mat("#1f2328"));
        cup.scale.set(0.06, 0.12, 0.1);
        cup.position.set(ex, 0, 0);
        head.add(cup);
      }
    }
    g.scale.setScalar(0.95);
    scene.add(g);
    return { g, legL, legR, armL, armR, head, lastX: NaN, lastZ: NaN, face: 0, moving: 0 };
  };

  const people = new Map<string, Person>();
  const getPerson = (id: string, L: Look) => {
    let p = people.get(id);
    if (!p) {
      p = makePerson(L);
      people.set(id, p);
    }
    return p;
  };
  const ceo = makePerson(CEO_LOOK);
  ceo.g.position.set(CEO_SEAT.x, 0, CEO_SEAT.y - 0.35);

  const poseAt = (p: Person, x: number, z: number, t: number, opts: { asleep?: boolean; faceDesk?: boolean; walking?: boolean } = {}) => {
    const dx = isNaN(p.lastX) ? 0 : x - p.lastX;
    const dz = isNaN(p.lastZ) ? 0 : z - p.lastZ;
    const moved = Math.hypot(dx, dz) > 0.002;
    if (moved) {
      p.face = Math.atan2(dx, dz);
      p.moving = t;
    } else if (opts.faceDesk) p.face = Math.PI;
    const walking = opts.walking ?? t - p.moving < 0.15;
    p.lastX = x;
    p.lastZ = z;
    p.g.position.set(x, walking ? Math.abs(Math.sin(t * 10)) * 0.04 : 0, z);
    // smooth turn
    let dr = p.face - p.g.rotation.y;
    while (dr > Math.PI) dr -= Math.PI * 2;
    while (dr < -Math.PI) dr += Math.PI * 2;
    p.g.rotation.y += dr * 0.25;
    const sw = walking ? Math.sin(t * 10) * 0.6 : 0;
    p.legL.rotation.x = sw;
    p.legR.rotation.x = -sw;
    p.armL.rotation.x = -sw * 0.8;
    p.armR.rotation.x = sw * 0.8;
    p.head.rotation.x = opts.asleep ? 0.5 + Math.sin(t * 1.5) * 0.05 : 0;
    p.head.rotation.z = opts.asleep ? 0.25 : 0;
  };

  // highlight + target rings
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 32), new THREE.MeshBasicMaterial({ color: "#f2b33a", transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const tgt = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 24), new THREE.MeshBasicMaterial({ color: "#3fa34d", side: THREE.DoubleSide }));
  tgt.rotation.x = -Math.PI / 2;
  scene.add(tgt);

  // ---------- sizing ----------
  let W = 1;
  let H = 1;
  const resize = () => {
    W = Math.max(1, host.clientWidth);
    H = Math.max(1, host.clientHeight);
    renderer.setSize(W, H, false);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    overlay.width = Math.round(W * dpr);
    overlay.height = Math.round(H * dpr);
    oc.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // ---------- camera follow ----------
  const focus = new THREE.Vector3(meRef.current.x, 0, meRef.current.y);
  const camOffset = new THREE.Vector3(Math.sin(CAM_YAW) * Math.cos(CAM_PITCH), Math.sin(CAM_PITCH), Math.cos(CAM_YAW) * Math.cos(CAM_PITCH)).multiplyScalar(60);
  let viewH = 11;
  const placeCamera = (dt: number) => {
    const zoomOut = propsRef.current.zoomOut;
    const wantH = zoomOut ? 23 : 11.5;
    viewH += (wantH - viewH) * Math.min(1, dt * 5);
    const me = meRef.current;
    const want = zoomOut ? new THREE.Vector3(MAP_W / 2, 0, MAP_H / 2 + 0.5) : new THREE.Vector3(me.x, 0, me.y);
    focus.lerp(want, Math.min(1, dt * 4));
    const aspect = W / H;
    camera.left = (-viewH * aspect) / 2;
    camera.right = (viewH * aspect) / 2;
    camera.top = viewH / 2;
    camera.bottom = -viewH / 2;
    camera.position.copy(focus).add(camOffset);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
  };

  // ---------- input: tap to walk ----------
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const onDown = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera({ x: nx, y: ny }, camera);
    if (ray.ray.intersectPlane(plane, hit)) meRef.current.target = { x: hit.x, y: hit.z };
  };
  renderer.domElement.addEventListener("pointerdown", onDown);

  // ---------- overlays ----------
  const proj = new THREE.Vector3();
  const toScreen = (x: number, y: number, z: number) => {
    proj.set(x, y, z).project(camera);
    return { x: ((proj.x + 1) / 2) * W, y: ((1 - proj.y) / 2) * H };
  };
  const roundRect = (x: number, y: number, w: number, h: number, rad: number) => {
    oc.beginPath();
    oc.moveTo(x + rad, y);
    oc.arcTo(x + w, y, x + w, y + h, rad);
    oc.arcTo(x + w, y + h, x, y + h, rad);
    oc.arcTo(x, y + h, x, y, rad);
    oc.arcTo(x, y, x + w, y, rad);
    oc.closePath();
  };
  const tag = (text: string, x: number, y: number, color: string, bg = "rgba(20,24,32,0.82)") => {
    oc.font = "600 12px 'JetBrains Mono', ui-monospace, monospace";
    oc.textAlign = "center";
    oc.textBaseline = "middle";
    const w = oc.measureText(text).width + 14;
    oc.fillStyle = bg;
    roundRect(x - w / 2, y - 10, w, 20, 10);
    oc.fill();
    oc.fillStyle = color;
    oc.fillText(text, x, y + 0.5);
    return w;
  };
  const bubble = (emoji: string, x: number, y: number) => {
    oc.fillStyle = "#ffffff";
    oc.strokeStyle = "rgba(20,24,32,0.85)";
    oc.lineWidth = 2;
    roundRect(x - 17, y - 15, 34, 28, 12);
    oc.fill();
    oc.stroke();
    oc.beginPath();
    oc.moveTo(x - 6, y + 12);
    oc.lineTo(x - 12, y + 22);
    oc.lineTo(x + 3, y + 12);
    oc.fill();
    oc.font = `17px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    oc.textAlign = "center";
    oc.textBaseline = "middle";
    oc.fillText(emoji, x, y);
  };

  // ---------- loop ----------
  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    frameRef.current(dt);
    const snap = snapRef.current;
    const me = meRef.current;
    const { myName, myRole } = propsRef.current;
    placeCamera(dt);

    const seen = new Set<string>(["__me"]);
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def) continue;
        const p = getPerson("npc:" + n.id, def.look);
        seen.add("npc:" + n.id);
        const atDesk = n.status === "desk" || (n.away === "call" || n.away === "sleeping");
        poseAt(p, n.x, n.y, t, { asleep: n.away === "sleeping", faceDesk: atDesk && n.id !== "ishaan", walking: n.status === "walking" });
      }
    }
    const others = [...othersRef.current.values()].filter((o) => performance.now() - o.seen < 8000);
    for (const o of others) {
      const id = `p:${o.id}:${o.role}`;
      seen.add(id);
      poseAt(getPerson(id, lookFor(o.role, o.id)), o.x, o.y, t);
    }
    const myId = `me:${myRole}:${myName}`;
    seen.add(myId);
    poseAt(getPerson(myId, lookFor(myRole, "me" + myName)), me.x, me.y, t);
    for (const [id, p] of people) {
      if (!seen.has(id)) {
        scene.remove(p.g);
        people.delete(id);
      }
    }
    poseAt(ceo, CEO_SEAT.x, CEO_SEAT.y - 0.35, t);
    ceo.g.rotation.y = 0;

    const hl = highlightRef.current;
    ring.visible = !!hl;
    if (hl) {
      ring.position.set(hl.x, 0.03, hl.y);
      ring.scale.setScalar(1 + Math.sin(t * 6) * 0.08);
    }
    tgt.visible = !!me.target;
    if (me.target) tgt.position.set(me.target.x, 0.03, me.target.y);
    leds.forEach((m, i) => (m.visible = Math.sin(t * (3 + i) + i) > -0.2));

    renderer.render(scene, camera);

    // overlays
    oc.clearRect(0, 0, W, H);
    for (const z of ZONES) {
      if (!z.label) continue;
      const s = toScreen(z.x + 0.6, 0, z.y + 0.5);
      if (s.x < -50 || s.x > W + 50 || s.y < -20 || s.y > H + 20) continue;
      oc.font = "700 11px 'JetBrains Mono', ui-monospace, monospace";
      oc.textAlign = "left";
      oc.textBaseline = "middle";
      const w = oc.measureText(z.label).width + 14;
      oc.fillStyle = "rgba(255,255,255,0.88)";
      roundRect(s.x, s.y - 10, w, 20, 6);
      oc.fill();
      oc.fillStyle = "#3a4152";
      oc.fillText(z.label, s.x + 7, s.y);
    }
    const labels: { text: string; x: number; y: number; color: string }[] = [];
    const cs = toScreen(CEO_SEAT.x, 1.65, CEO_SEAT.y - 0.35);
    labels.push({ text: "CEO", x: cs.x, y: cs.y, color: "#f2d36b" });
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def) continue;
        const s = toScreen(n.x, 1.6, n.y);
        const signed = def.section && snap.sections[def.section];
        labels.push({ text: def.name + (signed ? " ✓" : ""), x: s.x, y: s.y, color: signed ? "#9be7ab" : "#ffffff" });
        if (n.away) {
          const b = toScreen(n.x, 2.1, n.y);
          bubble(AWAY_INFO[n.away].bubble, b.x + 16, b.y - 8 + Math.sin(t * 3) * 2);
        }
      }
    }
    for (const o of others) {
      const s = toScreen(o.x, 1.6, o.y);
      labels.push({ text: o.name, x: s.x, y: s.y, color: "#b7f0c2" });
    }
    const ms = toScreen(me.x, 1.6, me.y);
    labels.push({ text: `${myName || "You"} (you)`, x: ms.x, y: ms.y, color: "#f2d36b" });
    oc.font = "600 12px 'JetBrains Mono', ui-monospace, monospace";
    const placed: { x: number; y: number; w: number }[] = [];
    labels.sort((a, b) => b.y - a.y);
    for (const l of labels) {
      const w = oc.measureText(l.text).width + 14;
      let y = l.y;
      for (let guard = 0; guard < 6; guard++) {
        const h = placed.find((p) => Math.abs(p.x - l.x) < (p.w + w) / 2 && Math.abs(p.y - y) < 21);
        if (!h) break;
        y = h.y - 22;
      }
      placed.push({ x: l.x, y, w });
      tag(l.text, l.x, y, l.color);
    }
    // arrow over me
    const ar = toScreen(me.x, 2.15, me.y);
    oc.fillStyle = "#f2b33a";
    oc.beginPath();
    const ay = ar.y - 8 + Math.sin(t * 5) * 3;
    oc.moveTo(ar.x - 8, ay - 10);
    oc.lineTo(ar.x + 8, ay - 10);
    oc.lineTo(ar.x, ay);
    oc.fill();

    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    renderer.domElement.removeEventListener("pointerdown", onDown);
    renderer.dispose();
    host.removeChild(renderer.domElement);
    host.removeChild(overlay);
  };
}
