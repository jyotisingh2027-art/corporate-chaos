// Level 3 — "The Deliverable". Static content: map, roles, coworkers, dialogs, events.
// Everything is in tile units. The office is MAP_W x MAP_H tiles; walls are whole tiles.

export const MAP_W = 30;
export const MAP_H = 18;

export type RoleId = "manager" | "engineer" | "marketing" | "sales" | "finance" | "hr";
export type SectionId = "tech" | "campaign" | "revenue" | "budget" | "people";
export type Floor = "plank" | "wood" | "carpet" | "lilac" | "checker" | "tile" | "stone" | "rug";
export type Zone = { id: string; label: string; x: number; y: number; w: number; h: number; floor: Floor };
export type Kind =
  | "desk"
  | "bigdesk"
  | "table"
  | "plant"
  | "cooler"
  | "vending"
  | "rack"
  | "printer"
  | "cabinet"
  | "shelf"
  | "counter"
  | "fridge"
  | "roundtable"
  | "toilet"
  | "sink"
  | "sofa"
  | "armchair"
  | "beanbag";
export type Rect = { x: number; y: number; w: number; h: number; kind: Kind };
export type WallDeco = { x: number; y: number; kind: "window" | "whiteboard" | "moodboard" | "tv" | "clock" | "ac" | "poster" | "exit" | "mirror" };
export type Spot = { x: number; y: number };

// Floors (drawn first; the middle band doubles as the corridor)
export const ZONES: Zone[] = [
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
  { id: "nap", label: "INTERN LOUNGE", x: 25, y: 13, w: 4, h: 4, floor: "wood" },
];

// Walls are full tiles. Gaps in the two horizontal walls are the doors.
export const WALLS: { x: number; y: number; w: number; h: number }[] = [
  { x: 0, y: 0, w: 30, h: 1 },
  { x: 0, y: 17, w: 30, h: 1 },
  { x: 0, y: 0, w: 1, h: 18 },
  { x: 29, y: 0, w: 1, h: 18 },
  // top rooms / open floor (doors at x4-5, 13-14, 23-24)
  { x: 1, y: 6, w: 3, h: 1 },
  { x: 6, y: 6, w: 7, h: 1 },
  { x: 15, y: 6, w: 8, h: 1 },
  { x: 25, y: 6, w: 4, h: 1 },
  // open floor / bottom rooms (doors at x4-5, 13-14, 21-22, 26-27)
  { x: 1, y: 12, w: 3, h: 1 },
  { x: 6, y: 12, w: 7, h: 1 },
  { x: 15, y: 12, w: 6, h: 1 },
  { x: 23, y: 12, w: 3, h: 1 },
  { x: 28, y: 12, w: 1, h: 1 },
  // room dividers
  { x: 9, y: 1, w: 1, h: 5 },
  { x: 19, y: 1, w: 1, h: 5 },
  { x: 9, y: 13, w: 1, h: 4 },
  { x: 19, y: 13, w: 1, h: 4 },
  { x: 24, y: 13, w: 1, h: 4 },
];

export const WALL_DECOR: WallDeco[] = [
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
  { x: 21, y: 12, kind: "mirror" },
];

export const OBSTACLES: Rect[] = [
  // Engineering
  { x: 2, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 6, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 8, y: 1, w: 1, h: 1, kind: "rack" },
  { x: 1, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 1, y: 5, w: 1, h: 1, kind: "cooler" },
  // Marketing
  { x: 11, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 15, y: 2, w: 2, h: 1, kind: "desk" },
  { x: 18, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 18, y: 4, w: 1, h: 2, kind: "beanbag" },
  // CEO cabin
  { x: 23, y: 2, w: 3, h: 1, kind: "bigdesk" },
  { x: 20, y: 1, w: 2, h: 1, kind: "shelf" },
  { x: 28, y: 1, w: 1, h: 1, kind: "plant" },
  { x: 20, y: 4, w: 1, h: 1, kind: "armchair" },
  { x: 21, y: 4, w: 1, h: 1, kind: "armchair" },
  { x: 28, y: 5, w: 1, h: 1, kind: "plant" },
  // Open floor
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
  // HR
  { x: 2, y: 14, w: 2, h: 1, kind: "desk" },
  { x: 6, y: 14, w: 2, h: 1, kind: "desk" },
  { x: 1, y: 16, w: 2, h: 1, kind: "sofa" },
  { x: 8, y: 16, w: 1, h: 1, kind: "plant" },
  // Pantry
  { x: 10, y: 13, w: 3, h: 1, kind: "counter" },
  { x: 17, y: 13, w: 1, h: 1, kind: "fridge" },
  { x: 18, y: 13, w: 1, h: 1, kind: "vending" },
  { x: 14, y: 15, w: 2, h: 1, kind: "roundtable" },
  // Washroom
  { x: 20, y: 13, w: 1, h: 1, kind: "toilet" },
  { x: 23, y: 13, w: 1, h: 1, kind: "toilet" },
  { x: 20, y: 16, w: 1, h: 1, kind: "sink" },
  // Intern lounge
  { x: 25, y: 16, w: 2, h: 1, kind: "sofa" },
  { x: 28, y: 13, w: 1, h: 1, kind: "plant" },
];

export const COFFEE_MACHINE: Spot = { x: 11.5, y: 14.4 };
export const CEO_SPOT: Spot = { x: 24.5, y: 3.6 };
export const CEO_SEAT: Spot = { x: 24.5, y: 1.9 };
export const PLAYER_START: Spot = { x: 14.5, y: 10.9 };

export const PLACES: Record<string, Spot> = {
  pantry: { x: 15, y: 14.3 },
  wc: { x: 21.5, y: 14.8 },
  conf: { x: 14.5, y: 8.3 },
  nap: { x: 26.5, y: 14.8 },
  smoke: { x: 9.5, y: 10.5 },
};

export const SECTIONS: { id: SectionId; label: string; icon: string }[] = [
  { id: "tech", label: "Tech Roadmap", icon: "💻" },
  { id: "campaign", label: "Launch Campaign", icon: "🎨" },
  { id: "revenue", label: "Revenue Forecast", icon: "📈" },
  { id: "budget", label: "Budget Approval", icon: "💰" },
  { id: "people", label: "Hiring Plan", icon: "🧑‍🤝‍🧑" },
];

export type RoleDef = {
  id: RoleId;
  title: string;
  emoji: string;
  section: SectionId | null;
  desk: Spot | null;
  perk: string;
  tagline: string;
};

export const ROLES: RoleDef[] = [
  {
    id: "manager",
    title: "Manager",
    emoji: "👔",
    section: null,
    desk: null,
    perk: "ESCALATE: drag any coworker back to their desk (every 60s).",
    tagline: "Owns the deadline. Owns no slides.",
  },
  {
    id: "engineer",
    title: "Engineer",
    emoji: "💻",
    section: "tech",
    desk: { x: 3, y: 3.5 },
    perk: "Do the Tech Roadmap yourself at the Engineering desk.",
    tagline: "It works on my machine.",
  },
  {
    id: "marketing",
    title: "Marketing",
    emoji: "🎨",
    section: "campaign",
    desk: { x: 12, y: 3.5 },
    perk: "Do the Launch Campaign yourself at the Marketing desk.",
    tagline: "Can we make the logo bigger?",
  },
  {
    id: "sales",
    title: "Sales",
    emoji: "📞",
    section: "revenue",
    desk: { x: 3, y: 9.5 },
    perk: "Do the Revenue Forecast yourself on the Sales floor.",
    tagline: "Already promised it to the client.",
  },
  {
    id: "finance",
    title: "Finance",
    emoji: "💰",
    section: "budget",
    desk: { x: 22, y: 9.5 },
    perk: "Approve the Budget yourself at the Finance desk.",
    tagline: "Is this in the budget? No.",
  },
  {
    id: "hr",
    title: "HR",
    emoji: "🧾",
    section: "people",
    desk: { x: 3, y: 15.5 },
    perk: "Do the Hiring Plan yourself at the HR desk.",
    tagline: "Please fill the feedback form first.",
  },
];

export const roleById = (id: RoleId) => ROLES.find((r) => r.id === id) ?? ROLES[0];

export type Away = "coffee" | "washroom" | "sleeping" | "meeting" | "call" | "lunch" | "smoke";

export const AWAY_INFO: Record<Away, { bubble: string; text: string; place: string }> = {
  coffee: { bubble: "☕", text: "on coffee break #7", place: "pantry" },
  washroom: { bubble: "🚽", text: "in the washroom. Again.", place: "wc" },
  sleeping: { bubble: "💤", text: "power-napping. Loudly.", place: "here" },
  meeting: { bubble: "📅", text: "in a meeting about meetings", place: "conf" },
  call: { bubble: "📞", text: "on a 'quick' client call", place: "here" },
  lunch: { bubble: "🍱", text: "at lunch (it's 11:00 AM)", place: "pantry" },
  smoke: { bubble: "🌬️", text: "taking 'fresh air' by the window", place: "smoke" },
};

export type DialogChoice = { text: string; outcome: "win" | "delay" | "fail"; reply: string };
export type Dialog = { ask: string; choices: DialogChoice[] };

export type NpcDef = {
  id: string;
  name: string;
  emoji: string;
  section: SectionId | null;
  desk: Spot;
  habits: { away: Away; weight: number }[];
  wakeLine: string;
  dialogs: Dialog[];
  look: Look;
};

export type Look = {
  hair: string;
  skin: string;
  shirt: string;
  pants: string;
  extra?: "glasses" | "tie" | "headphones" | "bun" | "cap" | "bald";
};

export const ROLE_LOOK: Record<RoleId, Pick<Look, "shirt" | "pants" | "extra">> = {
  manager: { shirt: "#f4f4f4", pants: "#2b2f3a", extra: "tie" },
  engineer: { shirt: "#2f3b52", pants: "#1f2633", extra: "headphones" },
  marketing: { shirt: "#e86fa9", pants: "#3a2a4a" },
  sales: { shirt: "#3d6fd6", pants: "#1f2a44", extra: "tie" },
  finance: { shirt: "#5aa36b", pants: "#2f3a33", extra: "glasses" },
  hr: { shirt: "#8a62c9", pants: "#2c2c3c" },
};

export const CEO_LOOK: Look = { hair: "#000", skin: "#e8b58f", shirt: "#1e1e24", pants: "#141418", extra: "bald" };

export const NPCS: NpcDef[] = [
  {
    id: "dave",
    look: { hair: "#3b2a1a", skin: "#e0ac7e", shirt: "#3f4a5c", pants: "#26313f", extra: "headphones" },
    name: "Dev Dave",
    emoji: "🧑‍💻",
    section: "tech",
    desk: { x: 7, y: 3.5 },
    habits: [
      { away: "washroom", weight: 5 },
      { away: "coffee", weight: 2 },
      { away: "sleeping", weight: 1 },
    ],
    wakeLine: "Huh? I was compiling. With my eyes closed.",
    dialogs: [
      {
        ask: "Tech Roadmap? It's 90% done. Has been since March.",
        choices: [
          { text: "Ship the 90%. Nobody reads slide 14.", outcome: "win", reply: "Pushed to prod. Ready. Don't look at it." },
          { text: "Can you add AI to it?", outcome: "delay", reply: "Sure. That's a 6-sprint epic. Starting… now." },
          { text: "Let's rewrite it in a new framework.", outcome: "fail", reply: "Brilliant. See you next quarter. *runs to washroom*" },
        ],
      },
      {
        ask: "I'll need the requirements in writing before I touch the roadmap.",
        choices: [
          { text: "Here, on this coffee napkin.", outcome: "win", reply: "Legally binding. Roadmap done." },
          { text: "Let's set up a requirements sync.", outcome: "delay", reply: "Calendar invite sent. For 4 PM." },
          { text: "Just use your intuition.", outcome: "fail", reply: "My intuition says: washroom break." },
        ],
      },
    ],
  },
  {
    id: "bianca",
    look: { hair: "#d9573b", skin: "#f1c7a0", shirt: "#e86fa9", pants: "#3a2a4a", extra: "glasses" },
    name: "Brand Bianca",
    emoji: "👩‍🎨",
    section: "campaign",
    desk: { x: 16, y: 3.5 },
    habits: [
      { away: "coffee", weight: 4 },
      { away: "meeting", weight: 2 },
      { away: "smoke", weight: 2 },
    ],
    wakeLine: "Oat latte? You understand my brand.",
    dialogs: [
      {
        ask: "The Launch Campaign is ready, but I'm rebranding the font. Again.",
        choices: [
          { text: "Comic Sans. Final answer.", outcome: "fail", reply: "I need to lie down. Coffee break. Indefinitely." },
          { text: "It's perfect. Ship it before you change it.", outcome: "win", reply: "Fine. Locked. I'm sad but it's shipped." },
          { text: "Can we see 12 more options?", outcome: "delay", reply: "Love that energy! Back at 3 PM with 40." },
        ],
      },
      {
        ask: "Before I sign off, what's our brand's *vibe*?",
        choices: [
          { text: "Synergy, but make it jungle.", outcome: "win", reply: "Chills. Campaign approved." },
          { text: "Profitable?", outcome: "fail", reply: "Ew. Fresh air break, bye." },
          { text: "Let's workshop it as a team.", outcome: "delay", reply: "Booking the Quick Sync Room for a 3-hour vibe check." },
        ],
      },
    ],
  },
  {
    id: "chad",
    look: { hair: "#e8c45a", skin: "#f0c09a", shirt: "#f4f4f4", pants: "#2a3550", extra: "tie" },
    name: "Closer Chad",
    emoji: "🕴️",
    section: "revenue",
    desk: { x: 6, y: 9.5 },
    habits: [
      { away: "call", weight: 4 },
      { away: "lunch", weight: 2 },
      { away: "coffee", weight: 1 },
    ],
    wakeLine: "Coffee? Bro. You're my top performer now.",
    dialogs: [
      {
        ask: "Revenue Forecast? I promised the client 3 features we don't have. Forecast is 💯.",
        choices: [
          { text: "Put it in. Engineering will figure it out.", outcome: "win", reply: "That's the spirit. Forecast locked. 🚀" },
          { text: "Which features exactly?", outcome: "delay", reply: "Let me check with the client… *45 min call*" },
          { text: "Please un-promise them.", outcome: "fail", reply: "Can't hear you, I'm on a call. *walks off*" },
        ],
      },
      {
        ask: "I'll sign off if you like my LinkedIn post about grinding.",
        choices: [
          { text: "Liked. Commented 'Insightful'.", outcome: "win", reply: "Real one. Forecast done." },
          { text: "I don't use LinkedIn.", outcome: "fail", reply: "…Lunch break. Need to process this." },
          { text: "Can we discuss after Q-end?", outcome: "delay", reply: "Circle back. Love it. 4 PM?" },
        ],
      },
    ],
  },
  {
    id: "nikhil",
    look: { hair: "#1d1d1d", skin: "#b9805a", shirt: "#5aa36b", pants: "#3b3b3b", extra: "glasses" },
    name: "No-Budget Nikhil",
    emoji: "🧮",
    section: "budget",
    desk: { x: 26, y: 9.5 },
    habits: [
      { away: "lunch", weight: 3 },
      { away: "meeting", weight: 2 },
      { away: "washroom", weight: 2 },
    ],
    wakeLine: "Free coffee? Now *that's* within budget.",
    dialogs: [
      {
        ask: "Budget approval? Is it in the budget? (It's never in the budget.)",
        choices: [
          { text: "It's cost-neutral. Synergies.", outcome: "win", reply: "Synergies are tax-deductible. Approved." },
          { text: "It's only a small overspend.", outcome: "fail", reply: "I need a moment. Washroom. Long one." },
          { text: "Can you build a new model?", outcome: "delay", reply: "Love models. 47 tabs. Back at 5." },
        ],
      },
      {
        ask: "Please submit the expense report in triplicate. In Excel 2007.",
        choices: [
          { text: "Already done. Pivot tables included.", outcome: "win", reply: "A pivot table? Approved. Marry me." },
          { text: "Can it be a Google Sheet?", outcome: "fail", reply: "*gasps* Lunch. Emotional lunch." },
          { text: "Let's set a finance review.", outcome: "delay", reply: "Earliest slot: after my 3 meetings." },
        ],
      },
    ],
  },
  {
    id: "hema",
    look: { hair: "#2a1a12", skin: "#c98d66", shirt: "#8a62c9", pants: "#2c2c3c", extra: "bun" },
    name: "HR Hema",
    emoji: "👩‍💼",
    section: "people",
    desk: { x: 7, y: 15.5 },
    habits: [
      { away: "meeting", weight: 3 },
      { away: "coffee", weight: 2 },
      { away: "smoke", weight: 1 },
    ],
    wakeLine: "Thank you for the coffee. I've logged it as a wellness initiative.",
    dialogs: [
      {
        ask: "Hiring Plan? First, rate your happiness from 1 to 10.",
        choices: [
          { text: "11. Living the dream.", outcome: "win", reply: "Wonderful engagement! Plan approved." },
          { text: "Honestly? A 4.", outcome: "delay", reply: "Let's schedule a 1:1 about that. 40 min." },
          { text: "Can I skip the survey?", outcome: "fail", reply: "Skipping is a culture flag. Meeting time." },
        ],
      },
      {
        ask: "Did you complete the mandatory 'Fun at Work' training?",
        choices: [
          { text: "Yes, I had mandatory fun.", outcome: "win", reply: "Love it. Hiring Plan signed." },
          { text: "What training?", outcome: "fail", reply: "I'll book you a session. I'm booking myself too." },
          { text: "I'll do it after the deadline.", outcome: "delay", reply: "Hmm. Let me check the policy…" },
        ],
      },
    ],
  },
  {
    id: "ishaan",
    look: { hair: "#14100c", skin: "#a8724d", shirt: "#f2a33a", pants: "#3f5a7a", extra: "cap" },
    name: "Intern Ishaan",
    emoji: "🧑‍🎓",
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
          { text: "Go back to sleep.", outcome: "fail", reply: "Yes, boss. 💤" },
        ],
      },
    ],
  },
];

export const npcById = (id: string) => NPCS.find((n) => n.id === id);

export const CEO = { name: "The CEO", emoji: "👔" };

export type OfficeEvent = { id: string; title: string; text: string; seconds: number };
export const EVENTS: OfficeEvent[] = [
  { id: "cake", title: "🎂 BIRTHDAY CAKE IN PANTRY", text: "Everyone abandons their desks for cake.", seconds: 14 },
  { id: "allhands", title: "📢 SURPRISE ALL-HANDS", text: "Everyone to the Quick Sync Room. -15 min of your life.", seconds: 14 },
  { id: "wifi", title: "📶 WI-FI DOWN", text: "Nobody can open the deck. It's on SharePoint.", seconds: 10 },
];

export const DAY_START_MIN = 9 * 60;
export const DAY_END_MIN = 18 * 60;
export const GAME_MIN_PER_SEC = 1.5; // 9 game hours = 6 real minutes

export function formatClock(min: number) {
  const m = Math.max(DAY_START_MIN, Math.min(DAY_END_MIN, Math.floor(min)));
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = ((h24 + 11) % 12) + 1;
  return `${h12}:${mm.toString().padStart(2, "0")} ${h24 >= 12 ? "PM" : "AM"}`;
}

export const RESULT_TITLES = [
  { minLeft: 180, title: "Synergy Overlord", text: "Shipped before lunch. HR is investigating how." },
  { minLeft: 90, title: "Deadline Whisperer", text: "Delivered with time for one more coffee break." },
  { minLeft: 0, title: "Last-Minute Legend", text: "Hit send at 5:59 PM. Classic." },
];

export function resultTitle(minLeft: number) {
  return RESULT_TITLES.find((r) => minLeft >= r.minLeft) ?? RESULT_TITLES[RESULT_TITLES.length - 1];
}

export function isBlocked(x: number, y: number, r = 0.32) {
  if (x - r < 1 || y - r < 1 || x + r > MAP_W - 1 || y + r > MAP_H - 1) return true;
  for (const o of OBSTACLES) {
    if (x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h) return true;
  }
  for (const o of WALLS) {
    if (x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h) return true;
  }
  return false;
}
