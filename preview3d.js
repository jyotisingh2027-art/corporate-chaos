// ../../../tmp/l3test/preview3d.ts
import * as THREE from "https://esm.sh/three@0.170.0";
import { mergeGeometries } from "https://esm.sh/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js";

// src/lib/level3/content.ts
var MAP_W = 30;
var MAP_H = 18;
var ZONES = [
  { id: "eng", label: "ENGINEERING", x: 1, y: 1, w: 8, h: 5, floor: "plank" },
  { id: "mkt", label: "MARKETING", x: 10, y: 1, w: 9, h: 5, floor: "wood" },
  { id: "ceo", label: "CEO CABIN", x: 20, y: 1, w: 9, h: 5, floor: "carpet" },
  { id: "mid", label: "", x: 1, y: 7, w: 28, h: 5, floor: "tile" },
  { id: "sales", label: "SALES FLOOR", x: 1, y: 7, w: 8, h: 5, floor: "plank" },
  { id: "sync", label: "QUICK SYNC ZONE", x: 11, y: 8, w: 7, h: 3, floor: "rug" },
  { id: "fin", label: "FINANCE", x: 20, y: 7, w: 9, h: 5, floor: "plank" },
  { id: "hr", label: "HR", x: 1, y: 13, w: 8, h: 4, floor: "lilac" },
  { id: "pantry", label: "PANTRY", x: 10, y: 13, w: 9, h: 4, floor: "checker" },
  { id: "wc", label: "WASHROOM", x: 20, y: 13, w: 4, h: 4, floor: "stone" },
  { id: "nap", label: "INTERN LOUNGE", x: 25, y: 13, w: 4, h: 4, floor: "wood" }
];
var WALLS = [
  { x: 0, y: 0, w: 30, h: 1 },
  { x: 0, y: 17, w: 30, h: 1 },
  { x: 0, y: 0, w: 1, h: 18 },
  { x: 29, y: 0, w: 1, h: 18 },
  { x: 1, y: 6, w: 3, h: 1 },
  { x: 6, y: 6, w: 7, h: 1 },
  { x: 15, y: 6, w: 8, h: 1 },
  { x: 25, y: 6, w: 4, h: 1 },
  { x: 1, y: 12, w: 3, h: 1 },
  { x: 6, y: 12, w: 7, h: 1 },
  { x: 15, y: 12, w: 6, h: 1 },
  { x: 23, y: 12, w: 3, h: 1 },
  { x: 28, y: 12, w: 1, h: 1 },
  { x: 9, y: 1, w: 1, h: 5 },
  { x: 19, y: 1, w: 1, h: 5 },
  { x: 9, y: 13, w: 1, h: 4 },
  { x: 19, y: 13, w: 1, h: 4 },
  { x: 24, y: 13, w: 1, h: 4 }
];
var WALL_DECOR = [
  { x: 2, y: 0, kind: "window" },
  { x: 5, y: 0, kind: "window" },
  { x: 7, y: 0, kind: "ac" },
  { x: 11, y: 0, kind: "moodboard" },
  { x: 14, y: 0, kind: "window" },
  { x: 17, y: 0, kind: "clock" },
  { x: 22, y: 0, kind: "whiteboard" },
  { x: 26, y: 0, kind: "window" },
  { x: 2, y: 6, kind: "poster" },
  { x: 14, y: 6, kind: "tv" },
  { x: 27, y: 6, kind: "exit" },
  { x: 2, y: 12, kind: "poster" },
  { x: 16, y: 12, kind: "clock" },
  { x: 21, y: 12, kind: "mirror" }
];
var OBSTACLES = [
  { x: 2, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 6, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 8, y: 1, w: 1, h: 1, kind: "rack" },
  { x: 1, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 1, y: 5, w: 1, h: 1, kind: "cooler" },
  { x: 11, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 15, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 18, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 18, y: 4, w: 1, h: 2, kind: "beanbag" },
  { x: 23, y: 2, w: 3, h: 1, kind: "bigdesk" },
  { x: 20, y: 1, w: 2, h: 1, kind: "shelf" },
  { x: 28, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 20, y: 4, w: 1, h: 1, kind: "armchair" },
  { x: 21, y: 4, w: 1, h: 1, kind: "armchair" },
  { x: 28, y: 5, w: 1, h: 1, kind: "plant" },
  { x: 2, y: 8, w: 2, h: 1, kind: "desk" },
  { x: 5, y: 8, w: 2, h: 1, kind: "desk" },
  { x: 1, y: 11, w: 1, h: 1, kind: "printer" },
  { x: 10, y: 7, w: 1, h: 1, kind: "vending" },
  { x: 18, y: 7, w: 1, h: 1, kind: "cooler" },
  { x: 12, y: 9, w: 5, h: 1, kind: "table" },
  { x: 21, y: 8, w: 2, h: 1, kind: "desk" },
  { x: 25, y: 8, w: 2, h: 1, kind: "desk" },
  { x: 28, y: 7, w: 1, h: 1, kind: "cabinet" },
  { x: 28, y: 11, w: 1, h: 1, kind: "plant" },
  { x: 2, y: 14, w: 2, h: 1, kind: "desk" },
  { x: 6, y: 14, w: 2, h: 1, kind: "desk" },
  { x: 1, y: 16, w: 2, h: 1, kind: "sofa" },
  { x: 8, y: 16, w: 1, h: 1, kind: "plant" },
  { x: 10, y: 13, w: 3, h: 1, kind: "counter" },
  { x: 17, y: 13, w: 1, h: 1, kind: "fridge" },
  { x: 18, y: 13, w: 1, h: 1, kind: "vending" },
  { x: 14, y: 15, w: 2, h: 1, kind: "roundtable" },
  { x: 20, y: 13, w: 1, h: 1, kind: "toilet" },
  { x: 23, y: 13, w: 1, h: 1, kind: "toilet" },
  { x: 20, y: 16, w: 1, h: 1, kind: "sink" },
  { x: 25, y: 16, w: 2, h: 1, kind: "sofa" },
  { x: 28, y: 13, w: 1, h: 1, kind: "plant" }
];
var COFFEE_MACHINE = { x: 11.5, y: 14.4 };
var CEO_SPOT = { x: 24.5, y: 3.6 };
var CEO_SEAT = { x: 24.5, y: 1.9 };
var PLACES = {
  pantry: { x: 15, y: 14.3 },
  wc: { x: 21.5, y: 14.8 },
  conf: { x: 14.5, y: 8.3 },
  nap: { x: 26.5, y: 14.8 },
  smoke: { x: 9.5, y: 10.5 }
};
var SECTIONS = [
  { id: "tech", label: "Tech Roadmap", icon: "\uD83D\uDCBB" },
  { id: "campaign", label: "Launch Campaign", icon: "\uD83C\uDFA8" },
  { id: "revenue", label: "Revenue Forecast", icon: "\uD83D\uDCC8" },
  { id: "budget", label: "Budget Approval", icon: "\uD83D\uDCB0" },
  { id: "people", label: "Hiring Plan", icon: "\uD83E\uDDD1‍\uD83E\uDD1D‍\uD83E\uDDD1" }
];
var ROLES = [
  {
    id: "manager",
    title: "Manager",
    emoji: "\uD83D\uDC54",
    section: null,
    desk: null,
    perk: "ESCALATE: drag any coworker back to their desk (every 60s).",
    tagline: "Owns the deadline. Owns no slides."
  },
  {
    id: "engineer",
    title: "Engineer",
    emoji: "\uD83D\uDCBB",
    section: "tech",
    desk: { x: 3, y: 3.5 },
    perk: "Do the Tech Roadmap yourself at the Engineering desk.",
    tagline: "It works on my machine."
  },
  {
    id: "marketing",
    title: "Marketing",
    emoji: "\uD83C\uDFA8",
    section: "campaign",
    desk: { x: 12, y: 3.5 },
    perk: "Do the Launch Campaign yourself at the Marketing desk.",
    tagline: "Can we make the logo bigger?"
  },
  {
    id: "sales",
    title: "Sales",
    emoji: "\uD83D\uDCDE",
    section: "revenue",
    desk: { x: 3, y: 9.5 },
    perk: "Do the Revenue Forecast yourself on the Sales floor.",
    tagline: "Already promised it to the client."
  },
  {
    id: "finance",
    title: "Finance",
    emoji: "\uD83D\uDCB0",
    section: "budget",
    desk: { x: 22, y: 9.5 },
    perk: "Approve the Budget yourself at the Finance desk.",
    tagline: "Is this in the budget? No."
  },
  {
    id: "hr",
    title: "HR",
    emoji: "\uD83E\uDDFE",
    section: "people",
    desk: { x: 3, y: 15.5 },
    perk: "Do the Hiring Plan yourself at the HR desk.",
    tagline: "Please fill the feedback form first."
  }
];
var roleById = (id) => ROLES.find((r) => r.id === id) ?? ROLES[0];
var AWAY_INFO = {
  coffee: { bubble: "☕", text: "on coffee break #7", place: "pantry" },
  washroom: { bubble: "\uD83D\uDEBD", text: "in the washroom. Again.", place: "wc" },
  sleeping: { bubble: "\uD83D\uDCA4", text: "power-napping. Loudly.", place: "here" },
  meeting: { bubble: "\uD83D\uDCC5", text: "in a meeting about meetings", place: "conf" },
  call: { bubble: "\uD83D\uDCDE", text: "on a 'quick' client call", place: "here" },
  lunch: { bubble: "\uD83C\uDF71", text: "at lunch (it's 11:00 AM)", place: "pantry" },
  smoke: { bubble: "\uD83C\uDF2C️", text: "taking 'fresh air' by the window", place: "smoke" }
};
var ROLE_LOOK = {
  manager: { shirt: "#f4f4f4", pants: "#2b2f3a", extra: "tie" },
  engineer: { shirt: "#2f3b52", pants: "#1f2633", extra: "headphones" },
  marketing: { shirt: "#e86fa9", pants: "#3a2a4a" },
  sales: { shirt: "#3d6fd6", pants: "#1f2a44", extra: "tie" },
  finance: { shirt: "#5aa36b", pants: "#2f3a33", extra: "glasses" },
  hr: { shirt: "#8a62c9", pants: "#2c2c3c" }
};
var CEO_LOOK = { hair: "#000", skin: "#e8b58f", shirt: "#1e1e24", pants: "#141418", extra: "bald" };
var NPCS = [
  {
    id: "dave",
    look: { hair: "#3b2a1a", skin: "#e0ac7e", shirt: "#3f4a5c", pants: "#26313f", extra: "headphones" },
    name: "Dev Dave",
    emoji: "\uD83E\uDDD1‍\uD83D\uDCBB",
    section: "tech",
    desk: { x: 7, y: 3.5 },
    habits: [
      { away: "washroom", weight: 5 },
      { away: "coffee", weight: 2 },
      { away: "sleeping", weight: 1 }
    ],
    wakeLine: "Huh? I was compiling. With my eyes closed.",
    dialogs: [
      {
        ask: "Tech Roadmap? It's 90% done. Has been since March.",
        choices: [
          { text: "Ship the 90%. Nobody reads slide 14.", outcome: "win", reply: "Pushed to prod. Ready. Don't look at it." },
          { text: "Can you add AI to it?", outcome: "delay", reply: "Sure. That's a 6-sprint epic. Starting… now." },
          { text: "Let's rewrite it in a new framework.", outcome: "fail", reply: "Brilliant. See you next quarter. *runs to washroom*" }
        ]
      },
      {
        ask: "I'll need the requirements in writing before I touch the roadmap.",
        choices: [
          { text: "Here, on this coffee napkin.", outcome: "win", reply: "Legally binding. Roadmap done." },
          { text: "Let's set up a requirements sync.", outcome: "delay", reply: "Calendar invite sent. For 4 PM." },
          { text: "Just use your intuition.", outcome: "fail", reply: "My intuition says: washroom break." }
        ]
      }
    ]
  },
  {
    id: "bianca",
    look: { hair: "#d9573b", skin: "#f1c7a0", shirt: "#e86fa9", pants: "#3a2a4a", extra: "glasses" },
    name: "Brand Bianca",
    emoji: "\uD83D\uDC69‍\uD83C\uDFA8",
    section: "campaign",
    desk: { x: 16, y: 3.5 },
    habits: [
      { away: "coffee", weight: 4 },
      { away: "meeting", weight: 2 },
      { away: "smoke", weight: 2 }
    ],
    wakeLine: "Oat latte? You understand my brand.",
    dialogs: [
      {
        ask: "The Launch Campaign is ready, but I'm rebranding the font. Again.",
        choices: [
          { text: "Comic Sans. Final answer.", outcome: "fail", reply: "I need to lie down. Coffee break. Indefinitely." },
          { text: "It's perfect. Ship it before you change it.", outcome: "win", reply: "Fine. Locked. I'm sad but it's shipped." },
          { text: "Can we see 12 more options?", outcome: "delay", reply: "Love that energy! Back at 3 PM with 40." }
        ]
      },
      {
        ask: "Before I sign off, what's our brand's *vibe*?",
        choices: [
          { text: "Synergy, but make it jungle.", outcome: "win", reply: "Chills. Campaign approved." },
          { text: "Profitable?", outcome: "fail", reply: "Ew. Fresh air break, bye." },
          { text: "Let's workshop it as a team.", outcome: "delay", reply: "Booking the Quick Sync Room for a 3-hour vibe check." }
        ]
      }
    ]
  },
  {
    id: "chad",
    look: { hair: "#e8c45a", skin: "#f0c09a", shirt: "#f4f4f4", pants: "#2a3550", extra: "tie" },
    name: "Closer Chad",
    emoji: "\uD83D\uDD74️",
    section: "revenue",
    desk: { x: 6, y: 9.5 },
    habits: [
      { away: "call", weight: 4 },
      { away: "lunch", weight: 2 },
      { away: "coffee", weight: 1 }
    ],
    wakeLine: "Coffee? Bro. You're my top performer now.",
    dialogs: [
      {
        ask: "Revenue Forecast? I promised the client 3 features we don't have. Forecast is \uD83D\uDCAF.",
        choices: [
          { text: "Put it in. Engineering will figure it out.", outcome: "win", reply: "That's the spirit. Forecast locked. \uD83D\uDE80" },
          { text: "Which features exactly?", outcome: "delay", reply: "Let me check with the client… *45 min call*" },
          { text: "Please un-promise them.", outcome: "fail", reply: "Can't hear you, I'm on a call. *walks off*" }
        ]
      },
      {
        ask: "I'll sign off if you like my LinkedIn post about grinding.",
        choices: [
          { text: "Liked. Commented 'Insightful'.", outcome: "win", reply: "Real one. Forecast done." },
          { text: "I don't use LinkedIn.", outcome: "fail", reply: "…Lunch break. Need to process this." },
          { text: "Can we discuss after Q-end?", outcome: "delay", reply: "Circle back. Love it. 4 PM?" }
        ]
      }
    ]
  },
  {
    id: "nikhil",
    look: { hair: "#1d1d1d", skin: "#b9805a", shirt: "#5aa36b", pants: "#3b3b3b", extra: "glasses" },
    name: "No-Budget Nikhil",
    emoji: "\uD83E\uDDEE",
    section: "budget",
    desk: { x: 26, y: 9.5 },
    habits: [
      { away: "lunch", weight: 3 },
      { away: "meeting", weight: 2 },
      { away: "washroom", weight: 2 }
    ],
    wakeLine: "Free coffee? Now *that's* within budget.",
    dialogs: [
      {
        ask: "Budget approval? Is it in the budget? (It's never in the budget.)",
        choices: [
          { text: "It's cost-neutral. Synergies.", outcome: "win", reply: "Synergies are tax-deductible. Approved." },
          { text: "It's only a small overspend.", outcome: "fail", reply: "I need a moment. Washroom. Long one." },
          { text: "Can you build a new model?", outcome: "delay", reply: "Love models. 47 tabs. Back at 5." }
        ]
      },
      {
        ask: "Please submit the expense report in triplicate. In Excel 2007.",
        choices: [
          { text: "Already done. Pivot tables included.", outcome: "win", reply: "A pivot table? Approved. Marry me." },
          { text: "Can it be a Google Sheet?", outcome: "fail", reply: "*gasps* Lunch. Emotional lunch." },
          { text: "Let's set a finance review.", outcome: "delay", reply: "Earliest slot: after my 3 meetings." }
        ]
      }
    ]
  },
  {
    id: "hema",
    look: { hair: "#2a1a12", skin: "#c98d66", shirt: "#8a62c9", pants: "#2c2c3c", extra: "bun" },
    name: "HR Hema",
    emoji: "\uD83D\uDC69‍\uD83D\uDCBC",
    section: "people",
    desk: { x: 7, y: 15.5 },
    habits: [
      { away: "meeting", weight: 3 },
      { away: "coffee", weight: 2 },
      { away: "smoke", weight: 1 }
    ],
    wakeLine: "Thank you for the coffee. I've logged it as a wellness initiative.",
    dialogs: [
      {
        ask: "Hiring Plan? First, rate your happiness from 1 to 10.",
        choices: [
          { text: "11. Living the dream.", outcome: "win", reply: "Wonderful engagement! Plan approved." },
          { text: "Honestly? A 4.", outcome: "delay", reply: "Let's schedule a 1:1 about that. 40 min." },
          { text: "Can I skip the survey?", outcome: "fail", reply: "Skipping is a culture flag. Meeting time." }
        ]
      },
      {
        ask: "Did you complete the mandatory 'Fun at Work' training?",
        choices: [
          { text: "Yes, I had mandatory fun.", outcome: "win", reply: "Love it. Hiring Plan signed." },
          { text: "What training?", outcome: "fail", reply: "I'll book you a session. I'm booking myself too." },
          { text: "I'll do it after the deadline.", outcome: "delay", reply: "Hmm. Let me check the policy…" }
        ]
      }
    ]
  },
  {
    id: "ishaan",
    look: { hair: "#14100c", skin: "#a8724d", shirt: "#f2a33a", pants: "#3f5a7a", extra: "cap" },
    name: "Intern Ishaan",
    emoji: "\uD83E\uDDD1‍\uD83C\uDF93",
    section: null,
    desk: { x: 27.5, y: 14.6 },
    habits: [{ away: "sleeping", weight: 10 }],
    wakeLine: "I'M UP! I've been learning. Here's a tip: coffee bribes skip the small talk.",
    dialogs: [
      {
        ask: "Hi! I don't have access to anything yet. It's my 4th month.",
        choices: [
          { text: "Take notes and nod.", outcome: "win", reply: "Tip: coffee bribes skip the small talk with anyone." },
          { text: "Make the slides pretty?", outcome: "win", reply: "Added 14 transitions. You're welcome." },
          { text: "Go back to sleep.", outcome: "fail", reply: "Yes, boss. \uD83D\uDCA4" }
        ]
      }
    ]
  }
];
var npcById = (id) => NPCS.find((n) => n.id === id);
var CEO = { name: "The CEO", emoji: "\uD83D\uDC54" };
var EVENTS = [
  { id: "cake", title: "\uD83C\uDF82 BIRTHDAY CAKE IN PANTRY", text: "Everyone abandons their desks for cake.", seconds: 14 },
  { id: "allhands", title: "\uD83D\uDCE2 SURPRISE ALL-HANDS", text: "Everyone to the Quick Sync Room. -15 min of your life.", seconds: 14 },
  { id: "wifi", title: "\uD83D\uDCF6 WI-FI DOWN", text: "Nobody can open the deck. It's on SharePoint.", seconds: 10 }
];
var DAY_START_MIN = 9 * 60;
var DAY_END_MIN = 18 * 60;
var GAME_MIN_PER_SEC = 1.5;
var RESULT_TITLES = [
  { minLeft: 180, title: "Synergy Overlord", text: "Shipped before lunch. HR is investigating how." },
  { minLeft: 90, title: "Deadline Whisperer", text: "Delivered with time for one more coffee break." },
  { minLeft: 0, title: "Last-Minute Legend", text: "Hit send at 5:59 PM. Classic." }
];
function resultTitle(minLeft) {
  return RESULT_TITLES.find((r) => minLeft >= r.minLeft) ?? RESULT_TITLES[RESULT_TITLES.length - 1];
}
function isBlocked(x, y, r = 0.32) {
  if (x - r < 1 || y - r < 1 || x + r > MAP_W - 1 || y + r > MAP_H - 1)
    return true;
  for (const o of OBSTACLES) {
    if (x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h)
      return true;
  }
  for (const o of WALLS) {
    if (x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h)
      return true;
  }
  return false;
}

// src/components/level3/office3d.ts
var CAM_YAW = 40 * Math.PI / 180;
var CAM_PITCH = 34 * Math.PI / 180;
var SKINS = ["#f1c7a0", "#e0ac7e", "#c98d66", "#a8724d", "#8a5a3b"];
var HAIRS = ["#1d1d1d", "#3b2a1a", "#6b3e1f", "#d9a441", "#b5462a", "#2a1a12"];
function hash(s) {
  let h = 7;
  for (let i = 0;i < s.length; i++)
    h = h * 31 + s.charCodeAt(i) >>> 0;
  return h;
}
function lookFor(role, seed) {
  const h = hash(seed || "x");
  return { hair: HAIRS[h % HAIRS.length], skin: SKINS[(h >> 3) % SKINS.length], ...ROLE_LOOK[role] };
}
var FLOOR_COLORS = {
  plank: ["#dfe8f3", "#cfdbe9"],
  wood: ["#e8d6bd", "#dbc6a8"],
  carpet: ["#c9d8cf", "#bccdc3"],
  lilac: ["#ddd3ea", "#d0c4e2"],
  checker: ["#f5f5f5", "#e3e6ea"],
  stone: ["#d4dde6", "#c4cfda"],
  tile: ["#eef1f5", "#e1e6ec"]
};
function startOffice3D(host, THREE, mergeGeometries, refs) {
  const { snapRef, meRef, othersRef, highlightRef, frameRef, propsRef } = refs;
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
  const oc = overlay.getContext("2d");
  const scene = new THREE.Scene;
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
  const mats = new Map;
  const mat = (color, opts = {}) => {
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
        depthWrite: (opts.opacity ?? 1) >= 1
      });
      mats.set(key, m);
    }
    return m;
  };
  const staticGroup = new THREE.Group;
  const geoBox = new THREE.BoxGeometry(1, 1, 1);
  const box = (x, y, z, w, h, d, color, opts = {}, parent = staticGroup) => {
    const m = new THREE.Mesh(geoBox, mat(color, opts));
    m.scale.set(w, h, d);
    m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = !opts.noShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const cyl = (cx, y, cz, rt, rb, h, color, seg = 12, parent = staticGroup, opts = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
    m.position.set(cx, y + h / 2, cz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const ball = (cx, cy, cz, r, color, sx = 1, sy = 1, sz = 1, parent = staticGroup) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(color));
    m.position.set(cx, cy, cz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const floorTex = (a, b, checker) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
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
  const addFloor = (x, z, w, d, kind, y = 0) => {
    const [a, b] = FLOOR_COLORS[kind] ?? FLOOR_COLORS.tile;
    const t = floorTex(a, b, kind === "checker");
    t.repeat.set(w, d);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x + w / 2, y, z + d / 2);
    m.receiveShadow = true;
    scene.add(m);
  };
  box(-0.2, -0.4, -0.2, MAP_W + 0.4, 0.4, MAP_H + 0.4, "#9fb3c8", { noShadow: true });
  addFloor(0, 0, MAP_W, MAP_H, "tile", 0.001);
  for (const z of ZONES) {
    if (z.floor === "rug")
      continue;
    addFloor(z.x, z.y, z.w, z.h, z.floor, 0.003);
  }
  const rug = ZONES.find((z) => z.floor === "rug");
  if (rug) {
    box(rug.x + 0.1, 0, rug.y + 0.1, rug.w - 0.2, 0.02, rug.h - 0.2, "#c9573f", { noShadow: true });
    box(rug.x + 0.3, 0.005, rug.y + 0.3, rug.w - 0.6, 0.02, rug.h - 0.6, "#e07a55", { noShadow: true });
  }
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
      box(w.x + (west ? 0.98 : 0), 0, w.y + (north ? 0.98 : 0), west ? 0.04 : w.w, 0.12, north ? 0.04 : w.h, "#ffffff", { noShadow: true });
    } else if (south || east) {
      box(w.x + (east ? 0 : 0), 0, w.y, east ? 0.45 : w.w, 0.35, south ? 0.45 : w.h, WALL);
      box(w.x, 0.35, w.y, east ? 0.45 : w.w, 0.05, south ? 0.45 : w.h, TRIM);
    } else {
      const horiz = w.w >= w.h;
      const bx = horiz ? w.x : w.x + 0.42;
      const bz = horiz ? w.y + 0.42 : w.y;
      const bw = horiz ? w.w : 0.16;
      const bd = horiz ? 0.16 : w.h;
      box(bx, 0, bz, bw, 0.45, bd, "#9fbad3");
      box(bx + (horiz ? 0 : 0.05), 0.45, bz + (horiz ? 0.05 : 0), horiz ? bw : 0.06, 1.25, horiz ? 0.06 : bd, "#cfe8ff", { opacity: 0.28, noShadow: true });
      box(bx, 1.7, bz, bw, 0.06, bd, TRIM);
      const len = horiz ? w.w : w.h;
      for (let i = 0;i <= len; i += 1) {
        box(horiz ? bx + Math.min(i, len - 0.05) : bx + 0.04, 0.45, horiz ? bz + 0.04 : bz + Math.min(i, len - 0.05), 0.05, 1.25, 0.05, "#e9eef4");
      }
    }
  }
  for (const [dx, dz] of [[4, 6], [13, 6], [23, 6], [4, 12], [13, 12], [21, 12], [26, 12]]) {
    box(dx - 0.05, 0, dz + 0.4, 0.1, 1.76, 0.2, "#ffffff");
    box(dx + 2 - 0.05, 0, dz + 0.4, 0.1, 1.76, 0.2, "#ffffff");
    box(dx, 1.7, dz + 0.42, 2, 0.08, 0.16, "#ffffff");
  }
  const ZW = 1;
  for (const d of WALL_DECOR) {
    if (d.y !== 0)
      continue;
    const x = d.x;
    switch (d.kind) {
      case "window":
        box(x - 0.3, 1, ZW - 0.02, 1.9, 1.25, 0.04, "#ffffff");
        box(x - 0.22, 1.08, ZW, 0.82, 1.09, 0.03, "#a9d6f5", { emissive: "#6fb7e8" });
        box(x + 0.68, 1.08, ZW, 0.82, 1.09, 0.03, "#a9d6f5", { emissive: "#6fb7e8" });
        break;
      case "whiteboard":
        box(x - 0.6, 1, ZW - 0.02, 2.2, 1.1, 0.05, "#cfd5dc");
        box(x - 0.55, 1.05, ZW, 2.1, 1, 0.03, "#ffffff");
        for (const [i, h, col] of [[0, 0.3, "#e0673a"], [1, 0.5, "#3d6fd6"], [2, 0.7, "#5aa36b"], [3, 0.45, "#f2b33a"]])
          box(x - 0.35 + i * 0.3, 1.15, ZW + 0.02, 0.18, h, 0.02, col, { noShadow: true });
        break;
      case "moodboard":
        box(x - 0.4, 1.1, ZW - 0.02, 1.8, 1, 0.05, "#e8d9bd");
        for (let i = 0;i < 6; i++)
          box(x - 0.3 + i % 3 * 0.55, 1.2 + Math.floor(i / 3) * 0.42, ZW + 0.02, 0.38, 0.3, 0.02, ["#9cc8ef", "#f6d36b", "#f3a9a0", "#ffffff", "#b6e0c0", "#e0673a"][i], { noShadow: true });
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
  box(1, 1.1, 2.2, 0.03, 0.9, 1.2, "#f4efe4");
  box(1.02, 1.25, 2.35, 0.02, 0.5, 0.25, "#e0673a", { noShadow: true });
  box(1.02, 1.25, 2.75, 0.02, 0.35, 0.25, "#3d6fd6", { noShadow: true });
  box(1.02, 1.25, 3.1, 0.02, 0.6, 0.18, "#5aa36b", { noShadow: true });
  box(1, 1.1, 8, 0.03, 0.9, 2, "#e8d9bd");
  box(1, 1.1, 14, 0.03, 0.8, 1.4, "#cfe3f5");
  const CHAIR = "#e0673a";
  const LEG = "#4a4f5c";
  const DESK = "#f3eee4";
  const officeChair = (cx, cz, faceNorth = true, color = CHAIR, big = false) => {
    const s = big ? 1.2 : 1;
    const g = new THREE.Group;
    box(-0.26 * s, 0.02, -0.03, 0.52 * s, 0.04, 0.06, LEG, {}, g);
    box(-0.03, 0.02, -0.26 * s, 0.06, 0.04, 0.52 * s, LEG, {}, g);
    box(-0.03, 0.04, -0.03, 0.06, 0.36, 0.06, LEG, {}, g);
    box(-0.24 * s, 0.4, -0.22 * s, 0.48 * s, 0.09, 0.44 * s, color, {}, g);
    box(-0.22 * s, 0.49, 0.18 * s, 0.44 * s, 0.5 * s, 0.07, color, {}, g);
    g.position.set(cx, 0, cz);
    if (!faceNorth)
      g.rotation.y = Math.PI;
    staticGroup.add(g);
  };
  const monitor = (cx, cz, y, screen = "#5fb6f0") => {
    box(cx - 0.06, y, cz - 0.06, 0.12, 0.18, 0.08, LEG);
    box(cx - 0.36, y + 0.16, cz - 0.05, 0.72, 0.44, 0.05, "#2b2f3a");
    box(cx - 0.32, y + 0.2, cz + 0.002, 0.64, 0.36, 0.01, screen, { emissive: screen, noShadow: true });
  };
  const desk = (o, top = DESK, legs = LEG) => {
    const x = o.x + 0.06;
    const z = o.y + 0.08;
    const w = o.w - 0.12;
    const d = o.h - 0.16;
    box(x, 0.72, z, w, 0.06, d, top);
    for (const [lx, lz] of [[x + 0.05, z + 0.05], [x + w - 0.1, z + 0.05], [x + 0.05, z + d - 0.1], [x + w - 0.1, z + d - 0.1]])
      box(lx, 0, lz, 0.05, 0.72, 0.05, legs);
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
        for (let i = 0;i < o.w; i++) {
          officeChair(o.x + i + 0.5, o.y - 0.25, false, "#3d6fd6");
          officeChair(o.x + i + 0.5, o.y + o.h + 0.25, true, "#3d6fd6");
        }
        box(o.x + 0.6, 0.78, cz - 0.15, 0.4, 0.03, 0.3, "#ffffff");
        box(cx - 0.3, 0.78, cz - 0.15, 0.55, 0.03, 0.35, "#2b2f3a");
        box(cx - 0.05, 0, o.y - 1.3, 0.1, 1.1, 0.1, LEG);
        box(cx - 0.9, 1, o.y - 1.35, 1.8, 0.95, 0.08, "#1b1d24");
        box(cx - 0.82, 1.06, o.y - 1.26, 1.64, 0.83, 0.01, "#244a7a", { emissive: "#2f6fb0", noShadow: true });
        break;
      case "plant": {
        cyl(cx, 0, cz, 0.22, 0.16, 0.38, "#e0673a");
        cyl(cx, 0.38, cz, 0.24, 0.24, 0.04, "#c8552b");
        for (let i = 0;i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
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
        for (let r = 0;r < 4; r++)
          for (let c = 0;c < 3; c++)
            box(o.x + 0.22 + c * 0.14, 0.65 + r * 0.28, o.y + 0.82, 0.09, 0.12, 0.02, ["#f6d36b", "#7bd88f", "#8cc8f5", "#f3a9a0"][(r + c) % 4], { noShadow: true });
        box(o.x + 0.68, 1.1, o.y + 0.8, 0.14, 0.4, 0.02, "#f4f7fb");
        break;
      case "rack":
        box(o.x + 0.12, 0, o.y + 0.1, 0.76, 2, 0.75, "#2b2f3a");
        for (let i = 0;i < 6; i++)
          box(o.x + 0.18, 0.2 + i * 0.3, o.y + 0.86, 0.64, 0.2, 0.01, "#3a4050", { noShadow: true });
        break;
      case "printer":
        box(o.x + 0.1, 0, o.y + 0.12, 0.8, 0.55, 0.7, "#ece6da");
        for (let i = 0;i < 3; i++)
          box(o.x + 0.15, 0.08 + i * 0.15, o.y + 0.83, 0.7, 0.01, 0.01, "#b9b2a3", { noShadow: true });
        box(o.x + 0.1, 0.55, o.y + 0.12, 0.8, 0.35, 0.7, "#f4efe4");
        box(o.x + 0.15, 0.9, o.y + 0.15, 0.7, 0.05, 0.6, "#cfc6b4");
        box(o.x + 0.55, 0.95, o.y + 0.65, 0.3, 0.08, 0.18, "#2b2f3a");
        box(o.x + 0.9, 0.5, o.y + 0.3, 0.2, 0.02, 0.35, "#ffffff");
        break;
      case "cabinet":
        box(o.x + 0.15, 0, o.y + 0.15, 0.7, 1.3, 0.7, "#c5ccd6");
        for (let i = 0;i < 3; i++)
          box(o.x + 0.42, 0.25 + i * 0.4, o.y + 0.86, 0.16, 0.04, 0.02, "#4a4f5c", { noShadow: true });
        break;
      case "shelf":
        box(o.x + 0.05, 0, o.y + 0.1, o.w - 0.1, 2.1, 0.5, "#f4efe4");
        for (let s = 0;s < 3; s++) {
          box(o.x + 0.1, 0.25 + s * 0.65, o.y + 0.12, o.w - 0.2, 0.04, 0.46, "#e2dbcb");
          for (let b = 0;b < 8; b++)
            box(o.x + 0.18 + b * 0.2, 0.29 + s * 0.65, o.y + 0.18, 0.14, 0.45, 0.38, b % 4 === 3 ? "#e0673a" : b % 3 === 0 ? "#6b7280" : "#1f2328");
        }
        break;
      case "counter":
        box(o.x, 0, o.y + 0.05, o.w, 0.85, 0.85, "#ece6da");
        box(o.x - 0.02, 0.85, o.y + 0.02, o.w + 0.04, 0.06, 0.9, "#ffffff");
        for (let i = 0;i < o.w * 2; i++)
          box(o.x + 0.06 + i * 0.5, 0.12, o.y + 0.9, 0.42, 0.62, 0.01, "#ddd5c5", { noShadow: true });
        box(o.x + 1.15, 0.91, o.y + 0.15, 0.45, 0.6, 0.45, "#1f2328");
        box(o.x + 1.2, 1.12, o.y + 0.6, 0.35, 0.18, 0.02, "#3a4050", { noShadow: true });
        cyl(o.x + 1.37, 0.91, o.y + 0.48, 0.07, 0.06, 0.12, "#ffffff");
        box(o.x + 1.47, 1.35, o.y + 0.6, 0.05, 0.05, 0.02, "#e05a4f", { emissive: "#e05a4f", noShadow: true });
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
        box(o.x, 0, o.y, 0.05, 1.4, 1, "#c5ccd6");
        box(o.x + 0.95, 0, o.y, 0.05, 1.4, 1, "#c5ccd6");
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
  for (const s of [...NPCS.filter((n) => n.id !== "ishaan").map((n) => n.desk), ...ROLES.filter((x) => x.desk).map((x) => x.desk)]) {
    officeChair(s.x, s.y + 0.4, true);
  }
  officeChair(CEO_SEAT.x, CEO_SEAT.y - 0.45, false, "#1f2328", true);
  staticGroup.updateMatrixWorld(true);
  const buckets = new Map;
  staticGroup.traverse((o) => {
    if (!o.isMesh)
      return;
    const g = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes))
      if (!["position", "normal", "uv"].includes(k))
        g.deleteAttribute(k);
    const list = buckets.get(o.material) ?? [];
    list.push(g);
    buckets.set(o.material, list);
  });
  for (const [m, list] of buckets) {
    const merged = mergeGeometries(list, false);
    if (!merged)
      continue;
    const mesh = new THREE.Mesh(merged, m);
    mesh.castShadow = !m.transparent;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    list.forEach((g) => g.dispose());
  }
  const leds = [];
  const rack = OBSTACLES.find((o) => o.kind === "rack");
  if (rack) {
    for (let i = 0;i < 6; i++) {
      const m = new THREE.Mesh(geoBox, new THREE.MeshStandardMaterial({ color: "#7bd88f", emissive: "#7bd88f", emissiveIntensity: 1 }));
      m.scale.set(0.06, 0.06, 0.02);
      m.position.set(rack.x + 0.28, 0.3 + i * 0.3, rack.y + 0.88);
      scene.add(m);
      leds.push(m);
    }
  }
  const makePerson = (L) => {
    const g = new THREE.Group;
    const part = (w, h, d, color, x, y, z, parent = g) => {
      const m = new THREE.Mesh(geoBox, mat(color));
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const pivot = (x, y) => {
      const p = new THREE.Group;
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
    if (L.extra === "tie")
      part(0.06, 0.34, 0.02, "#c0392b", 0, 0.82, 0.135);
    const armL = pivot(-0.27, 1.02);
    const armR = pivot(0.27, 1.02);
    part(0.12, 0.42, 0.14, L.shirt, 0, -0.18, 0, armL);
    part(0.12, 0.42, 0.14, L.shirt, 0, -0.18, 0, armR);
    part(0.1, 0.09, 0.11, L.skin, 0, -0.43, 0, armL);
    part(0.1, 0.09, 0.11, L.skin, 0, -0.43, 0, armR);
    const head = new THREE.Group;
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
  const people = new Map;
  const getPerson = (id, L) => {
    let p = people.get(id);
    if (!p) {
      p = makePerson(L);
      people.set(id, p);
    }
    return p;
  };
  const ceo = makePerson(CEO_LOOK);
  ceo.g.position.set(CEO_SEAT.x, 0, CEO_SEAT.y - 0.35);
  const poseAt = (p, x, z, t, opts = {}) => {
    const dx = isNaN(p.lastX) ? 0 : x - p.lastX;
    const dz = isNaN(p.lastZ) ? 0 : z - p.lastZ;
    const moved = Math.hypot(dx, dz) > 0.002;
    if (moved) {
      p.face = Math.atan2(dx, dz);
      p.moving = t;
    } else if (opts.faceDesk)
      p.face = Math.PI;
    const walking = opts.walking ?? t - p.moving < 0.15;
    p.lastX = x;
    p.lastZ = z;
    p.g.position.set(x, walking ? Math.abs(Math.sin(t * 10)) * 0.04 : 0, z);
    let dr = p.face - p.g.rotation.y;
    while (dr > Math.PI)
      dr -= Math.PI * 2;
    while (dr < -Math.PI)
      dr += Math.PI * 2;
    p.g.rotation.y += dr * 0.25;
    const sw = walking ? Math.sin(t * 10) * 0.6 : 0;
    p.legL.rotation.x = sw;
    p.legR.rotation.x = -sw;
    p.armL.rotation.x = -sw * 0.8;
    p.armR.rotation.x = sw * 0.8;
    p.head.rotation.x = opts.asleep ? 0.5 + Math.sin(t * 1.5) * 0.05 : 0;
    p.head.rotation.z = opts.asleep ? 0.25 : 0;
  };
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 32), new THREE.MeshBasicMaterial({ color: "#f2b33a", transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const tgt = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 24), new THREE.MeshBasicMaterial({ color: "#3fa34d", side: THREE.DoubleSide }));
  tgt.rotation.x = -Math.PI / 2;
  scene.add(tgt);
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
  const focus = new THREE.Vector3(meRef.current.x, 0, meRef.current.y);
  const camOffset = new THREE.Vector3(Math.sin(CAM_YAW) * Math.cos(CAM_PITCH), Math.sin(CAM_PITCH), Math.cos(CAM_YAW) * Math.cos(CAM_PITCH)).multiplyScalar(60);
  let viewH = 11;
  const placeCamera = (dt) => {
    const zoomOut = propsRef.current.zoomOut;
    const wantH = zoomOut ? 23 : 11.5;
    viewH += (wantH - viewH) * Math.min(1, dt * 5);
    const me = meRef.current;
    const want = zoomOut ? new THREE.Vector3(MAP_W / 2, 0, MAP_H / 2 + 0.5) : new THREE.Vector3(me.x, 0, me.y);
    focus.lerp(want, Math.min(1, dt * 4));
    const aspect = W / H;
    camera.left = -viewH * aspect / 2;
    camera.right = viewH * aspect / 2;
    camera.top = viewH / 2;
    camera.bottom = -viewH / 2;
    camera.position.copy(focus).add(camOffset);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
  };
  const ray = new THREE.Raycaster;
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3;
  const onDown = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera({ x: nx, y: ny }, camera);
    if (ray.ray.intersectPlane(plane, hit))
      meRef.current.target = { x: hit.x, y: hit.z };
  };
  renderer.domElement.addEventListener("pointerdown", onDown);
  const proj = new THREE.Vector3;
  const toScreen = (x, y, z) => {
    proj.set(x, y, z).project(camera);
    return { x: (proj.x + 1) / 2 * W, y: (1 - proj.y) / 2 * H };
  };
  const roundRect = (x, y, w, h, rad) => {
    oc.beginPath();
    oc.moveTo(x + rad, y);
    oc.arcTo(x + w, y, x + w, y + h, rad);
    oc.arcTo(x + w, y + h, x, y + h, rad);
    oc.arcTo(x, y + h, x, y, rad);
    oc.arcTo(x, y, x + w, y, rad);
    oc.closePath();
  };
  const tag = (text, x, y, color, bg = "rgba(20,24,32,0.82)") => {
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
  const bubble = (emoji, x, y) => {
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
  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    frameRef.current(dt);
    const snap = snapRef.current;
    const me = meRef.current;
    const { myName, myRole } = propsRef.current;
    placeCamera(dt);
    const seen = new Set(["__me"]);
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def)
          continue;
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
    if (me.target)
      tgt.position.set(me.target.x, 0.03, me.target.y);
    leds.forEach((m, i) => m.visible = Math.sin(t * (3 + i) + i) > -0.2);
    renderer.render(scene, camera);
    oc.clearRect(0, 0, W, H);
    for (const z of ZONES) {
      if (!z.label)
        continue;
      const s = toScreen(z.x + 0.6, 0, z.y + 0.5);
      if (s.x < -50 || s.x > W + 50 || s.y < -20 || s.y > H + 20)
        continue;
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
    const labels = [];
    const cs = toScreen(CEO_SEAT.x, 1.65, CEO_SEAT.y - 0.35);
    labels.push({ text: "CEO", x: cs.x, y: cs.y, color: "#f2d36b" });
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def)
          continue;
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
    const placed = [];
    labels.sort((a, b) => b.y - a.y);
    for (const l of labels) {
      const w = oc.measureText(l.text).width + 14;
      let y = l.y;
      for (let guard = 0;guard < 6; guard++) {
        const h = placed.find((p) => Math.abs(p.x - l.x) < (p.w + w) / 2 && Math.abs(p.y - y) < 21);
        if (!h)
          break;
        y = h.y - 22;
      }
      placed.push({ x: l.x, y, w });
      tag(l.text, l.x, y, l.color);
    }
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

// src/lib/level3/sim.ts
var GRID = null;
function grid() {
  if (GRID)
    return GRID;
  GRID = [];
  for (let y = 0;y < MAP_H; y++) {
    const row = [];
    for (let x = 0;x < MAP_W; x++)
      row.push(!isBlocked(x + 0.5, y + 0.5, 0.3));
    GRID.push(row);
  }
  return GRID;
}
function nearestOpen(cx, cy) {
  const g = grid();
  if (g[cy]?.[cx])
    return { cx, cy };
  for (let r = 1;r < 4; r++) {
    for (let dy = -r;dy <= r; dy++)
      for (let dx = -r;dx <= r; dx++)
        if (g[cy + dy]?.[cx + dx])
          return { cx: cx + dx, cy: cy + dy };
  }
  return { cx, cy };
}
function findPath(fx, fy, tx, ty) {
  const g = grid();
  const s = nearestOpen(Math.floor(fx), Math.floor(fy));
  const t = nearestOpen(Math.floor(tx), Math.floor(ty));
  const key = (x, y) => y * MAP_W + x;
  const prev = new Map;
  const q = [[s.cx, s.cy]];
  prev.set(key(s.cx, s.cy), -1);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === t.cx && y === t.cy)
      break;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (!g[ny]?.[nx] || prev.has(key(nx, ny)))
        continue;
      if (dx && dy && (!g[y][nx] || !g[ny][x]))
        continue;
      prev.set(key(nx, ny), key(x, y));
      q.push([nx, ny]);
    }
  }
  if (!prev.has(key(t.cx, t.cy)))
    return [{ x: tx, y: ty }];
  const cells = [];
  let k = key(t.cx, t.cy);
  while (k !== -1) {
    cells.unshift({ x: k % MAP_W + 0.5, y: Math.floor(k / MAP_W) + 0.5 });
    k = prev.get(k);
  }
  cells.shift();
  const out = [];
  for (let i = 0;i < cells.length; i++) {
    const a = out[out.length - 1];
    const b = cells[i];
    const c = cells[i + 1];
    if (a && c && Math.sign(b.x - a.x) === Math.sign(c.x - b.x) && Math.sign(b.y - a.y) === Math.sign(c.y - b.y))
      continue;
    out.push(b);
  }
  out.push({ x: tx, y: ty });
  return out;
}
function pathLength(x, y, p) {
  let d = 0;
  for (const q of p) {
    d += Math.hypot(q.x - x, q.y - y);
    x = q.x;
    y = q.y;
  }
  return d;
}
var WALK = 2.4;
var NEAR = 1.9;
var ESCALATE_COOLDOWN = 60;
var rand = (a, b) => a + Math.random() * (b - a);
var dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function pickAway(id) {
  const def = npcById(id);
  const total = def.habits.reduce((s, h) => s + h.weight, 0);
  let r = Math.random() * total;
  for (const h of def.habits) {
    r -= h.weight;
    if (r <= 0)
      return h.away;
  }
  return def.habits[0].away;
}

class OfficeSim {
  t = 0;
  penalty = 0;
  npcs;
  sections = { tech: null, campaign: null, revenue: null, budget: null, people: null };
  event = null;
  nextEvent = rand(40, 60);
  log = [];
  logN = 0;
  players = new Map;
  pstate = new Map;
  dialogs = {};
  result = null;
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
        path: []
      };
    });
    this.say("☀️ 9:00 AM. The Q4 Strategy Deck is due to the CEO at 6:00 PM.", null, "info");
  }
  get clock() {
    return DAY_START_MIN + this.t * GAME_MIN_PER_SEC + this.penalty;
  }
  upsertPlayer(p) {
    const isNew = !this.players.has(p.id);
    this.players.set(p.id, p);
    if (!this.pstate.has(p.id))
      this.pstate.set(p.id, { coffee: false, work: 0, escalateAt: 0 });
    if (isNew)
      this.say(`${p.name} (${roleById(p.role).title}) clocked in.`, null, "info");
  }
  removePlayer(id) {
    const p = this.players.get(id);
    if (!p)
      return;
    this.players.delete(id);
    delete this.dialogs[id];
    this.say(`${p.name} left the building. Probably "working from home".`, null, "info");
  }
  movePlayer(id, x, y) {
    const p = this.players.get(id);
    if (p) {
      p.x = x;
      p.y = y;
    }
  }
  say(text, to, tone = "info") {
    this.log.push({ n: ++this.logN, text, to, tone });
    if (this.log.length > 40)
      this.log.splice(0, this.log.length - 40);
  }
  walkTo(n, tx, ty) {
    n.tx = tx;
    n.ty = ty;
    n.path = findPath(n.x, n.y, tx, ty);
    return pathLength(n.x, n.y, n.path);
  }
  sendAway(n, away, seconds) {
    const info = AWAY_INFO[away];
    n.away = away;
    n.status = info.place === "here" ? "away" : "walking";
    n.pendingAway = away;
    const def = npcById(n.id);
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
  sendHome(n) {
    const def = npcById(n.id);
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
  tick(dt) {
    if (this.result)
      return;
    this.t += dt;
    if (this.event && this.t >= this.event.until) {
      this.event = null;
      for (const n of this.npcs)
        if (n.eventHold) {
          n.eventHold = false;
          this.sendHome(n);
        }
    }
    if (!this.event && this.t >= this.nextEvent) {
      const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      this.event = { id: ev.id, title: ev.title, text: ev.text, until: this.t + ev.seconds };
      this.nextEvent = this.t + ev.seconds + rand(45, 70);
      this.say(`${ev.title} — ${ev.text}`, null, "bad");
      if (ev.id === "allhands")
        this.penalty += 15;
      if (ev.id === "cake" || ev.id === "allhands") {
        const place = ev.id === "cake" ? PLACES.pantry : PLACES.conf;
        for (const n of this.npcs) {
          if (n.id === "ishaan" && n.away === "sleeping")
            continue;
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
            if (n.path.length)
              n.path.shift();
            if (!n.path.length) {
              n.status = n.away ? "away" : "desk";
              break;
            }
          } else {
            n.x += (wp.x - n.x) / d * step;
            n.y += (wp.y - n.y) / d * step;
            step = 0;
          }
        }
      }
      if (n.eventHold)
        continue;
      if (this.t >= n.until && n.status !== "walking") {
        if (n.next === "away") {
          const away = pickAway(n.id);
          this.sendAway(n, away, away === "washroom" ? rand(9, 15) : rand(12, 22));
        } else if (n.next === "desk") {
          this.sendHome(n);
        }
      }
    }
    if (this.clock >= DAY_END_MIN) {
      this.result = {
        win: false,
        clock: DAY_END_MIN,
        title: "Pushed to Next Quarter",
        text: "6:00 PM. The CEO left for golf. The deck is now a 'Q1 priority'."
      };
      this.say("\uD83D\uDD55 6:00 PM. Deadline missed. The deck has been 'deprioritised'.", null, "bad");
    }
  }
  npcRt(id) {
    return this.npcs.find((n) => n.id === id);
  }
  near(pid, x, y, r = NEAR) {
    const p = this.players.get(pid);
    return !!p && dist(p.x, p.y, x, y) <= r;
  }
  sign(section, by) {
    if (this.sections[section])
      return;
    this.sections[section] = by;
    const s = SECTIONS.find((x) => x.id === section);
    this.say(`✅ ${s.icon} ${s.label} signed off by ${by}.`, null, "good");
    if (SECTIONS.every((x) => this.sections[x.id])) {
      this.say("\uD83D\uDCCE All 5 sections done! Take the deck to the CEO Cabin.", null, "good");
    }
  }
  handle(pid, a) {
    if (this.result)
      return;
    const p = this.players.get(pid);
    const ps = this.pstate.get(pid);
    if (!p || !ps)
      return;
    if (a.type === "cancel") {
      delete this.dialogs[pid];
      return;
    }
    if (a.type === "coffee") {
      if (!this.near(pid, COFFEE_MACHINE.x, COFFEE_MACHINE.y, 2.2))
        return;
      if (ps.coffee)
        return this.say("You're already holding a coffee. Two hands, one career.", pid);
      ps.coffee = true;
      this.say("☕ Coffee acquired. The universal corporate currency.", pid, "good");
      return;
    }
    if (a.type === "work") {
      const role = roleById(p.role);
      if (!role.section || !role.desk)
        return;
      if (!this.near(pid, role.desk.x, role.desk.y, 2))
        return;
      if (this.sections[role.section])
        return this.say("Your part is already done. Look busy anyway.", pid);
      if (this.event?.id === "wifi")
        return this.say("\uD83D\uDCF6 Wi-Fi is down. You stare at a spinning wheel.", pid, "bad");
      ps.work = Math.min(1, ps.work + 0.2);
      if (ps.work >= 1)
        this.sign(role.section, p.name);
      else
        this.say(`⌨️ Typing furiously… ${Math.round(ps.work * 100)}%`, pid);
      return;
    }
    if (a.type === "present") {
      if (!this.near(pid, CEO_SPOT.x, CEO_SPOT.y, 2.4))
        return;
      const missing = SECTIONS.filter((s) => !this.sections[s.id]);
      if (missing.length) {
        return this.say(`${CEO.emoji} CEO: "Where's the ${missing[0].label}? Come back when it's done. Also, bigger logo."`, pid, "bad");
      }
      const left = DAY_END_MIN - this.clock;
      const r = resultTitle(left);
      this.result = { win: true, clock: this.clock, title: r.title, text: r.text };
      this.say(`\uD83C\uDFC6 ${p.name} presented the deck. CEO: "Love it. Can we make the logo bigger?"`, null, "good");
      return;
    }
    const n = this.npcRt(a.npc);
    const def = npcById(a.npc);
    if (!n || !def)
      return;
    if (a.type === "escalate") {
      if (p.role !== "manager")
        return;
      if (this.t < ps.escalateAt)
        return this.say("Escalation on cooldown. Even managers need a breather.", pid);
      ps.escalateAt = this.t + ESCALATE_COOLDOWN;
      n.eventHold = false;
      this.sendHome(n);
      this.say(`\uD83D\uDCE3 ${p.name} escalated: "Per my last email, ${def.name}, please return to your desk."`, null, "info");
      return;
    }
    if (!this.near(pid, n.x, n.y))
      return;
    if (a.type === "talk") {
      if (n.status === "walking") {
        return this.say(`${def.name} is walking somewhere with purpose. Avoid eye contact.`, pid);
      }
      if (n.status === "away" || n.away) {
        const away = n.away ?? "coffee";
        if (away === "washroom") {
          n.until += 3;
          return this.say(`\uD83D\uDEAA Knock knock. "OCCUPIED!" — ${def.name}'s break just got longer.`, pid, "bad");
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
      if (this.event?.id === "wifi")
        return this.say("\uD83D\uDCF6 Wi-Fi is down. Nobody can open the deck.", pid, "bad");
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
      if (!d || d.npc !== def.id)
        return;
      delete this.dialogs[pid];
      const choice = def.dialogs[d.idx]?.choices[a.choice];
      if (!choice)
        return;
      if (choice.outcome === "win") {
        this.say(`${def.name}: "${choice.reply}"`, pid, "good");
        if (def.section)
          this.sign(def.section, def.name);
      } else if (choice.outcome === "delay") {
        this.penalty += 30;
        this.say(`${def.name}: "${choice.reply}" (-30 min)`, pid, "bad");
      } else {
        this.say(`${def.name}: "${choice.reply}"`, pid, "bad");
        this.sendAway(n, pickAway(n.id), rand(15, 22));
      }
    }
  }
  snapshot() {
    const players = {};
    for (const [id, s] of this.pstate)
      if (this.players.has(id))
        players[id] = { ...s };
    return {
      t: this.t,
      clock: this.clock,
      npcs: this.npcs.map(({ id, x, y, status, away }) => ({
        id,
        x: Math.round(x * 100) / 100,
        y: Math.round(y * 100) / 100,
        status,
        away
      })),
      sections: { ...this.sections },
      event: this.event,
      log: this.log.slice(-12),
      players,
      dialogs: { ...this.dialogs },
      result: this.result
    };
  }
}

// ../../../tmp/l3test/preview3d.ts
function run(host, zoomOut = false, mx = 14.5, my = 10.9) {
  const sim = new OfficeSim;
  sim.upsertPlayer({ id: "me", name: "Jyoti", role: "manager", x: mx, y: my });
  for (let i = 0;i < 250; i++)
    sim.tick(0.1);
  const snapRef = { current: sim.snapshot() };
  setInterval(() => {
    sim.tick(0.1);
    snapRef.current = sim.snapshot();
  }, 100);
  const others = new Map([["f1", { id: "f1", name: "Riya", role: "engineer", x: 6, y: 10.6, seen: performance.now() + 1e9 }]]);
  const propsRef = { current: { myName: "Jyoti", myRole: "manager", zoomOut } };
  startOffice3D(host, THREE, mergeGeometries, {
    snapRef,
    meRef: { current: { x: mx, y: my, target: null } },
    othersRef: { current: others },
    highlightRef: { current: { x: 16, y: 3.5 } },
    frameRef: { current: () => {} },
    propsRef
  });
  return propsRef;
}
export {
  run
};
