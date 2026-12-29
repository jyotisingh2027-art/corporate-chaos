// src/components/level3/OfficeCanvas.tsx
import { useEffect, useRef } from "https://esm.sh/react@19.2.0";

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

// src/components/level3/OfficeCanvas.tsx
var T = 16;
var K = 48;
var LW = MAP_W * T;
var LH = MAP_H * T;
var r = (c, x, y, w, h, col) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
var SKINS = ["#f1c7a0", "#e0ac7e", "#c98d66", "#a8724d", "#8a5a3b"];
var HAIRS = ["#1d1d1d", "#3b2a1a", "#6b3e1f", "#d9a441", "#b5462a", "#2a1a12"];
function hash(s) {
  let h = 7;
  for (let i = 0;i < s.length; i++)
    h = h * 31 + s.charCodeAt(i) >>> 0;
  return h;
}
function playerLook(role, seed) {
  const h = hash(seed || "x");
  return { hair: HAIRS[h % HAIRS.length], skin: SKINS[(h >> 3) % SKINS.length], ...ROLE_LOOK[role] };
}
var DOORS = [[4, 6], [13, 6], [23, 6], [4, 12], [13, 12], [21, 12], [26, 12]];
function startOfficeRenderer(canvas, refs) {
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
  if (!main || !lo || !bg)
    return;
  drawStatic(bg);
  const lastPos = new Map;
  const moving = (id, x, y, now) => {
    const p = lastPos.get(id);
    if (!p) {
      lastPos.set(id, { x, y, moving: 0 });
      return false;
    }
    if (Math.abs(p.x - x) + Math.abs(p.y - y) > 0.001)
      p.moving = now;
    p.x = x;
    p.y = y;
    return now - p.moving < 180;
  };
  const seats = [
    ...NPCS.filter((n) => n.id !== "ishaan").map((n) => n.desk),
    ...ROLES.filter((x) => x.desk).map((x) => x.desk)
  ];
  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frameRef.current(dt);
    const time = now / 1000;
    const snap = snapRef.current;
    const me = meRef.current;
    const { myName: nm, myRole: rl } = propsRef.current;
    lo.drawImage(bgC, 0, 0);
    const list = [];
    for (const o of OBSTACLES)
      list.push({ y: o.y + o.h, draw: () => drawFurniture(lo, o, time) });
    for (const s of seats)
      list.push({ y: s.y - 0.05, draw: () => drawChair(lo, s.x * T, s.y * T) });
    list.push({ y: CEO_SEAT.y - 0.3, draw: () => drawChair(lo, CEO_SEAT.x * T, CEO_SEAT.y * T, true) });
    list.push({ y: CEO_SEAT.y, draw: () => drawPerson(lo, CEO_SEAT.x * T, CEO_SEAT.y * T, CEO_LOOK, false, false, time) });
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def)
          continue;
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
    for (const d of list)
      d.draw();
    main.imageSmoothingEnabled = false;
    main.drawImage(loC, 0, 0, LW, LH, 0, 0, MAP_W * K, MAP_H * K);
    for (const z of ZONES)
      if (z.label)
        sign(main, z.label, (z.x + 0.15) * K, (z.y + 0.12) * K);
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
    const labels = [];
    if (snap) {
      for (const n of snap.npcs) {
        const def = npcById(n.id);
        if (!def)
          continue;
        const signed = def.section && snap.sections[def.section];
        labels.push({ text: def.name + (signed ? " ✓" : ""), x: n.x * K, y: n.y * K + 6, color: signed ? "#7bd88f" : "#ffffff" });
        if (n.away)
          bubble(main, AWAY_INFO[n.away].bubble, n.x * K + 22, n.y * K - 78 + Math.sin(time * 3) * 2);
      }
    }
    for (const o of others)
      labels.push({ text: o.name, x: o.x * K, y: o.y * K + 6, color: "#b7f0c2" });
    labels.push({ text: `${nm || "You"} (you)`, x: me.x * K, y: me.y * K + 6, color: "#f2d36b" });
    main.font = "bold 12px 'JetBrains Mono', monospace";
    const placed = [];
    labels.sort((a, b) => a.y - b.y);
    for (const l of labels) {
      const w = main.measureText(l.text).width + 12;
      let y = l.y;
      for (let guard = 0;guard < 6; guard++) {
        const hit = placed.find((p) => Math.abs(p.x - l.x) < (p.w + w) / 2 && Math.abs(p.y - y) < 19);
        if (!hit)
          break;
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
function isWall(tx, ty) {
  return WALLS.some((w) => tx >= w.x && tx < w.x + w.w && ty >= w.y && ty < w.y + w.h);
}
function drawStatic(c) {
  for (let ty = 0;ty < MAP_H; ty++)
    for (let tx = 0;tx < MAP_W; tx++)
      floorTile(c, tx, ty, "tile");
  for (const z of ZONES) {
    if (z.floor === "rug")
      continue;
    for (let ty = z.y;ty < z.y + z.h; ty++)
      for (let tx = z.x;tx < z.x + z.w; tx++)
        floorTile(c, tx, ty, z.floor);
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
    for (let i = x + 8;i < x + w - 8; i += 8)
      r(c, i, y + h / 2 - 1, 4, 2, "#d9a441");
  }
  for (const [dx, dy] of DOORS) {
    r(c, dx * T + 2, dy * T + 4, 2 * T - 4, T - 8, "#5a4636");
    r(c, dx * T + 4, dy * T + 6, 2 * T - 8, T - 12, "#6e5644");
  }
  for (let ty = 0;ty < MAP_H; ty++) {
    for (let tx = 0;tx < MAP_W; tx++) {
      if (!isWall(tx, ty))
        continue;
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
  for (const d of WALL_DECOR)
    wallDeco(c, d.x * T, d.y * T, d.kind);
}
function floorTile(c, tx, ty, f) {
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
      r(c, x + (tx + ty) % 3 * 5, y, 1, 4, "#9c6e43");
      r(c, x + 2, y + 1, 4, 1, "#c99566");
      break;
    case "carpet":
      r(c, x, y, T, T, "#3f5c55");
      for (let i = 1;i < T; i += 4)
        for (let j = 1;j < T; j += 4)
          r(c, x + i, y + j, 1, 1, "#4f6f66");
      break;
    case "lilac":
      r(c, x, y, T, T, "#8d7bb0");
      for (let i = 2;i < T; i += 5)
        for (let j = 2;j < T; j += 5)
          r(c, x + i, y + j, 1, 1, "#a091c0");
      break;
    case "checker":
      for (let i = 0;i < 2; i++)
        for (let j = 0;j < 2; j++)
          r(c, x + i * 8, y + j * 8, 8, 8, (i + j) % 2 ? "#dcdcdc" : "#f1f1f1");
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
function wallDeco(c, x, y, kind) {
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
      for (let i = 0;i < 8; i++)
        r(c, x + 10 + i * 1.5, y + 11 - i % 4, 1, 1, "#e14b4b");
      break;
    case "moodboard":
      r(c, x - 4, y + 5, 26, 9, "#a8784a");
      r(c, x - 3, y + 6, 24, 7, "#c79a5b");
      for (const [i, col] of [[0, "#f28fc4"], [5, "#f2d36b"], [10, "#6bb6f2"], [15, "#7bd88f"]])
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
function drawFurniture(c, o, time) {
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
      for (let i = 0;i < o.w; i++) {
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
      for (let row = 0;row < 4; row++)
        for (let col = 0;col < 3; col++)
          r(c, x + 3 + col * 3, y - 7 + row * 4, 2, 2, cols[(row + col) % 4]);
      r(c, x + 12, y - 8, 2, 8, "#eeeeee");
      r(c, x + 3, y + 10, 7, 3, "#151515");
      break;
    }
    case "rack":
      r(c, x + 2, y - 8, 12, 24, "#1e2129");
      for (let i = 0;i < 5; i++) {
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
      for (let i = 0;i < 3; i++) {
        r(c, x + 3, y - 3 + i * 6, 10, 5, "#a3abb6");
        r(c, x + 7, y - 1 + i * 6, 2, 1, "#2b2f3a");
      }
      break;
    case "shelf": {
      r(c, x, y - 8, W, 24, "#6b4a2e");
      const books = ["#e14b4b", "#3d6fd6", "#f2d36b", "#5aa36b", "#8a62c9", "#f2a33a"];
      for (let row = 0;row < 3; row++) {
        r(c, x + 1, y - 7 + row * 8, W - 2, 6, "#4a3220");
        for (let b = 0;b < (W - 4) / 3; b++)
          r(c, x + 2 + b * 3, y - 6 + row * 8 + b % 2, 2, 5 - b % 2, books[(b + row) % books.length]);
      }
      break;
    }
    case "counter":
      r(c, x, y, W, 16, "#c9ced6");
      r(c, x, y, W, 5, "#f2f4f7");
      for (let i = 0;i < o.w * 2; i++)
        r(c, x + i * 8 + 1, y + 7, 6, 7, "#b3b9c2");
      r(c, x + 19, y - 7, 10, 11, "#2a2a2a");
      r(c, x + 20, y - 6, 8, 3, "#444444");
      r(c, x + 21, y - 1, 2, 1, Math.sin(time * 4) > 0 ? "#e14b4b" : "#5a1f1f");
      r(c, x + 22, y + 1, 4, 3, "#ffffff");
      r(c, x + 23, y - 9 - Math.floor(time * 6 % 3), 1, 1, "#d6dae0");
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
function drawChair(c, fx, fy, big = false) {
  const w = big ? 12 : 10;
  r(c, fx - w / 2, fy - (big ? 20 : 15), w, big ? 10 : 6, big ? "#1e1e24" : "#4a5160");
  r(c, fx - w / 2, fy - 7, w, 4, big ? "#2b2b33" : "#5a6274");
  r(c, fx - 1, fy - 3, 2, 3, "#2b2f3a");
}
function drawPerson(c, fx, fy, L, walking, asleep, time) {
  fx = Math.round(fx);
  fy = Math.round(fy);
  const f = walking ? Math.floor(time * 8) % 2 : 0;
  const bob = walking && f ? -1 : 0;
  r(c, fx - 5, fy - 1, 10, 2, "rgba(0,0,0,0.28)");
  r(c, fx - 3, fy - 4, 2, f ? 2 : 3, L.pants);
  r(c, fx + 1, fy - 4, 2, f ? 3 : 2, L.pants);
  r(c, fx - 3, fy - (f ? 2 : 1), 2, 1, "#1a1a1a");
  r(c, fx + 1, fy - (f ? 1 : 2), 2, 1, "#1a1a1a");
  const by = fy + bob;
  r(c, fx - 4, by - 9, 8, 5, L.shirt);
  r(c, fx - 4, by - 9, 8, 1, "rgba(255,255,255,0.18)");
  r(c, fx - 5, by - 9 + (f ? 1 : 0), 1, 4, L.skin);
  r(c, fx + 4, by - 9 + (f ? 0 : 1), 1, 4, L.skin);
  if (L.extra === "tie")
    r(c, fx, by - 9, 1, 4, "#c0392b");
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
  if (L.extra === "bun")
    r(c, fx - 2, hy - 4, 4, 3, L.hair);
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
function sign(c, text, x, y) {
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
function bubble(c, e, x, y) {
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
function tag(c, text, x, y, color) {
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
function roundRect(c, x, y, w, h, rad) {
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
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

// ../../../tmp/l3test/preview.ts
function run(canvas) {
  const sim = new OfficeSim;
  sim.upsertPlayer({ id: "me", name: "Jyoti", role: "manager", x: 14.5, y: 10.9 });
  for (let i = 0;i < 250; i++)
    sim.tick(0.1);
  const snapRef = { current: sim.snapshot() };
  setInterval(() => {
    sim.tick(0.1);
    snapRef.current = sim.snapshot();
  }, 100);
  const others = new Map([["f1", { id: "f1", name: "Riya", role: "engineer", x: 6, y: 10.6, seen: performance.now() + 1e9 }]]);
  startOfficeRenderer(canvas, {
    snapRef,
    meRef: { current: { x: 14.5, y: 10.9, target: null } },
    othersRef: { current: others },
    highlightRef: { current: { x: 16, y: 3.5 } },
    frameRef: { current: () => {} },
    propsRef: { current: { myName: "Jyoti", myRole: "manager" } }
  });
}
export {
  run
};
