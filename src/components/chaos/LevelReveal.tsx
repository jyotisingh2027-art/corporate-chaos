import { useEffect, useState } from "react";

// "Chaos Corp Map" — a blank parchment that draws itself in ink when you tap your badge,
// then reveals the level's name. Shown the first time a level unlocks; replayable.

export type RevealLevel = 1 | 2 | 3;

const LEVELS: Record<
  RevealLevel,
  { name: string; sub: string; variant: "jungle" | "drive" | "office"; steps: { x: number; y: number; label: string }[] }
> = {
  1: {
    name: "Survive the Jungle",
    sub: "10 office dilemmas. 4 terrible options each.",
    variant: "jungle",
    steps: [
      { x: 150, y: 360, label: "You (new joiner, still hopeful)" },
      { x: 330, y: 250, label: "The 7 PM meeting swamp" },
      { x: 560, y: 160, label: "Inbox: 347 unread" },
    ],
  },
  2: {
    name: "The Jungle Drive",
    sub: "Pick your ride. Dodge the chaos. Reach the office.",
    variant: "drive",
    steps: [
      { x: 140, y: 380, label: "Parking lot (no spots, obviously)" },
      { x: 380, y: 270, label: "Mud pit of missed deadlines" },
      { x: 600, y: 130, label: "Office — late again?" },
    ],
  },
  3: {
    name: "The Deliverable",
    sub: "Ship the Q4 deck to the CEO by 6:00 PM.",
    variant: "office",
    steps: [
      { x: 200, y: 140, label: "Dev Dave → washroom (3rd time)" },
      { x: 640, y: 360, label: "Intern Ishaan, asleep since 9:04" },
      { x: 420, y: 250, label: "You are here. Unfortunately." },
    ],
  },
};

const seenKey = (l: RevealLevel) => `cc-level-reveal-${l}`;

export function hasSeenReveal(level: RevealLevel) {
  try {
    return localStorage.getItem(seenKey(level)) === "1";
  } catch {
    return true;
  }
}

/** Shows the reveal automatically the first time; returns [open, setOpen] for a replay button. */
export function useLevelReveal(level: RevealLevel) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!hasSeenReveal(level)) setOpen(true);
  }, [level]);
  return [open, setOpen] as const;
}

export function LevelReveal({ level, onDone }: { level: RevealLevel; onDone: () => void }) {
  const cfg = LEVELS[level];
  const [stage, setStage] = useState<"blank" | "ink" | "done">("blank");

  const finish = () => {
    try {
      localStorage.setItem(seenKey(level), "1");
    } catch {
      /* private mode */
    }
    onDone();
  };

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStage("done");
      return;
    }
    // If nobody taps the badge, the map reveals itself anyway.
    const auto = setTimeout(() => setStage((s) => (s === "blank" ? "ink" : s)), 4500);
    return () => clearTimeout(auto);
  }, []);

  useEffect(() => {
    if (stage !== "ink") return;
    const t = setTimeout(() => setStage("done"), 6200);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if ((e.key === "Enter" || e.key === " ") && stage === "blank") {
        e.preventDefault();
        setStage("ink");
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const drawn = stage !== "blank";
  const instant = stage === "done";

  return (
    <div
      className="cc-reveal fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Level ${level}: ${cfg.name}`}
    >
      <style>{CSS}</style>
      <button
        type="button"
        onClick={finish}
        className="absolute top-4 right-4 rounded-lg border-2 border-[#e9dcc0]/40 px-3 py-1.5 font-label text-label-sm uppercase text-[#e9dcc0] hover:border-[#e9dcc0]"
      >
        Skip ›
      </button>

      <div className={`cc-parchment relative w-full max-w-4xl ${drawn ? "cc-unfold" : ""}`}>
        <svg viewBox="0 0 800 500" className="block h-auto w-full" role="img" aria-hidden={!drawn}>
          <defs>
            <radialGradient id="cc-blot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5b3a1e" stopOpacity="0.28" />
              <stop offset="70%" stopColor="#5b3a1e" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#5b3a1e" stopOpacity="0" />
            </radialGradient>
            <filter id="cc-rough">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
              <feDisplacementMap in="SourceGraphic" scale="2.2" />
            </filter>
          </defs>

          {/* Header that is always there, faintly */}
          <text x="400" y="38" textAnchor="middle" className="cc-ink-faint" fontSize="13" letterSpacing="4">
            PROPERTY OF CHAOS CORP · CONFIDENTIAL · DO NOT FORWARD
          </text>

          {drawn && (
            <g className={instant ? "cc-instant" : ""}>
              <circle cx="400" cy="250" r="380" fill="url(#cc-blot)" className="cc-blot" />
              <g filter="url(#cc-rough)" fill="none" stroke="#3b2414" strokeLinecap="round" strokeLinejoin="round">
                <MapArt variant={cfg.variant} />
              </g>

              {/* Footsteps */}
              {cfg.steps.map((s, i) => (
                <g key={i} className="cc-step" style={{ animationDelay: `${2.4 + i * 0.7}s` }}>
                  <Footprints x={s.x} y={s.y} />
                  <text x={s.x + 26} y={s.y + 4} fontSize="12" className="cc-hand">
                    {s.label}
                  </text>
                </g>
              ))}

              {/* Title */}
              <g className="cc-title">
                <rect x="210" y="402" width="380" height="74" rx="6" fill="#efe3c8" stroke="#3b2414" strokeWidth="1.5" />
                <text x="400" y="426" textAnchor="middle" fontSize="13" letterSpacing="6" className="cc-hand-bold">
                  LEVEL {level}
                </text>
                <text x="400" y="458" textAnchor="middle" fontSize="28" className="cc-title-text">
                  {cfg.name.toUpperCase()}
                </text>
              </g>
            </g>
          )}
        </svg>

        {/* Blank-state prompt */}
        {!drawn && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="cc-hand max-w-sm text-base text-[#5b3a1e]/70 sm:text-lg">
              This map only opens for current employees.
            </p>
            <button
              type="button"
              onClick={() => setStage("ink")}
              className="cc-badge flex items-center gap-3 rounded-xl border-2 border-[#3b2414] bg-[#f5ecd8] px-5 py-3 text-[#3b2414] shadow-[4px_4px_0_0_#3b2414] transition-transform active:translate-y-1"
            >
              <span className="text-2xl" aria-hidden>🪪</span>
              <span className="text-left">
                <span className="cc-hand-bold block text-sm uppercase tracking-widest">Tap your badge</span>
                <span className="cc-hand block text-xs opacity-70">to reveal the map</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Subtitle + enter */}
      <div
        className={`absolute bottom-4 left-0 right-0 flex flex-col items-center gap-3 px-4 transition-opacity duration-700 sm:bottom-8 ${
          instant ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <p className="text-center font-body text-body-md text-[#e9dcc0]">{cfg.sub}</p>
        <button
          type="button"
          onClick={finish}
          className="btn-tactical rounded-lg border-b-4 border-primary bg-primary-container px-8 py-3 font-display text-headline-sm uppercase text-on-primary-container shadow-sticker active:translate-y-1"
        >
          Enter Level {level} →
        </button>
      </div>
    </div>
  );
}

function Footprints({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#3b2414" opacity="0.85">
      <ellipse cx={x - 6} cy={y + 2} rx="3.2" ry="5.5" transform={`rotate(-12 ${x - 6} ${y + 2})`} />
      <ellipse cx={x + 6} cy={y - 6} rx="3.2" ry="5.5" transform={`rotate(12 ${x + 6} ${y - 6})`} />
      <ellipse cx={x - 18} cy={y + 12} rx="3.2" ry="5.5" opacity="0.5" />
      <ellipse cx={x - 7} cy={y + 18} rx="3.2" ry="5.5" opacity="0.35" />
    </g>
  );
}

/** Each path draws itself (pathLength=1 + dash animation) with a stagger. */
function P({ d, delay, w = 2.2, dash }: { d: string; delay: number; w?: number; dash?: boolean }) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeWidth={w}
      className={dash ? "cc-draw cc-dashed" : "cc-draw"}
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

function Tree({ x, y, delay }: { x: number; y: number; delay: number }) {
  return <P d={`M${x} ${y} l-10 18 h20 z M${x} ${y + 8} l-13 20 h26 z M${x} ${y + 28} v8`} delay={delay} w={1.6} />;
}

function MapArt({ variant }: { variant: "jungle" | "drive" | "office" }) {
  if (variant === "office") {
    const rooms: [number, number, number, number, string][] = [
      [70, 70, 200, 110, "ENGINEERING"],
      [290, 70, 200, 110, "MARKETING"],
      [510, 70, 220, 110, "CEO CABIN"],
      [70, 200, 200, 110, "SALES"],
      [290, 200, 200, 110, "QUICK SYNC ROOM"],
      [510, 200, 220, 110, "FINANCE"],
      [70, 330, 200, 60, "HR"],
      [290, 330, 200, 60, "PANTRY"],
      [510, 330, 100, 60, "WASHROOM"],
      [620, 330, 110, 60, "INTERNS"],
    ];
    return (
      <>
        <P d="M50 55 H750 V405 H50 Z" delay={0} w={3} />
        {rooms.map(([x, y, w, h], i) => (
          <P key={i} d={`M${x} ${y} h${w} v${h} h${-w} z`} delay={0.3 + i * 0.12} />
        ))}
        <P d="M60 190 H740 M60 320 H740 M280 60 V400 M500 60 V400" delay={1.4} w={1.4} dash />
        <P d="M605 120 l12 -12 l12 12 l-12 12 z" delay={1.8} w={2} />
        {rooms.map(([x, y, , , label], i) => (
          <text key={`t${i}`} x={x + 10} y={y + 22} fontSize="12" stroke="none" fill="#3b2414" className="cc-label" style={{ animationDelay: `${1.2 + i * 0.08}s` }}>
            {label}
          </text>
        ))}
      </>
    );
  }
  if (variant === "drive") {
    return (
      <>
        <P d="M60 420 C 200 400, 160 300, 300 300 S 460 360, 520 260 S 620 140, 690 110" delay={0} w={10} />
        <P d="M60 420 C 200 400, 160 300, 300 300 S 460 360, 520 260 S 620 140, 690 110" delay={0.2} w={1.2} dash />
        <P d="M40 200 C 160 230, 220 170, 330 190 S 520 210, 600 300 S 720 380, 770 360" delay={0.6} w={2} />
        <P d="M650 70 h80 v60 h-80 z M665 70 v-15 h50 v15 M672 92 h12 v12 h-12 z M700 92 h12 v12 h-12 z" delay={1.2} />
        <P d="M360 255 c 20 -12, 40 -12, 60 0 c -20 12, -40 12, -60 0 z" delay={1.4} w={1.6} />
        {[[110, 120], [200, 90], [450, 90], [520, 420], [620, 430], [700, 260], [90, 290]].map(([x, y], i) => (
          <Tree key={i} x={x} y={y} delay={0.9 + i * 0.12} />
        ))}
        <P d="M690 150 l-10 -10 m10 10 l10 -10" delay={2} w={3} />
      </>
    );
  }
  return (
    <>
      <P d="M80 420 C 160 360, 240 380, 300 300 S 420 220, 470 230 S 560 180, 620 120" delay={0} w={2.4} dash />
      <P d="M30 160 C 140 190, 200 140, 300 170 S 470 230, 560 330 S 700 420, 780 400" delay={0.4} w={2} />
      <P d="M560 60 l40 -30 l40 30 M600 30 v-8 M590 90 l30 -22 l30 22" delay={0.8} w={1.8} />
      {[[120, 110], [230, 80], [420, 110], [470, 380], [640, 300], [700, 200], [90, 260], [360, 400]].map(([x, y], i) => (
        <Tree key={i} x={x} y={y} delay={0.7 + i * 0.12} />
      ))}
      <P d="M610 110 l20 20 m0 -20 l-20 20" delay={1.9} w={3.2} />
    </>
  );
}

const CSS = `
.cc-parchment{
  background:
    radial-gradient(ellipse at 20% 15%, rgba(255,255,255,.35), transparent 45%),
    radial-gradient(ellipse at 80% 85%, rgba(120,80,30,.25), transparent 55%),
    radial-gradient(ellipse at 50% 50%, #efe3c8 0%, #e3d2ac 70%, #cdb685 100%);
  border-radius: 10px;
  box-shadow: inset 0 0 60px rgba(91,58,30,.45), 0 25px 60px rgba(0,0,0,.6);
  transform: rotate(-0.6deg) scale(.96);
  transition: transform .9s cubic-bezier(.2,.8,.2,1);
}
.cc-parchment.cc-unfold{ transform: rotate(0deg) scale(1); }
.cc-ink-faint{ fill:#5b3a1e; opacity:.35; font-family:"IM Fell English","Georgia",serif; }
.cc-hand{ fill:#3b2414; font-family:"IM Fell English","Georgia",serif; font-style:italic; }
.cc-hand-bold{ fill:#3b2414; font-family:"IM Fell English SC","IM Fell English","Georgia",serif; font-weight:700; }
.cc-title-text{ fill:#2a160a; font-family:"IM Fell English SC","Georgia",serif; letter-spacing:.06em; }
.cc-draw{ stroke-dasharray:1; stroke-dashoffset:1; animation: cc-draw 1.6s ease-in-out forwards; }
.cc-dashed{ stroke-dasharray: .012 .01; stroke-dashoffset: 0; opacity:0; animation: cc-fade .8s ease forwards; }
.cc-blot{ transform-origin: 400px 250px; transform: scale(0); animation: cc-blot 2.2s ease-out forwards; }
.cc-label{ opacity:0; animation: cc-fade .9s ease forwards; font-family:"IM Fell English SC","Georgia",serif; letter-spacing:.08em; }
.cc-step{ opacity:0; animation: cc-step .7s ease forwards; }
.cc-title{ opacity:0; filter: blur(6px); animation: cc-ink 1.6s ease forwards; animation-delay: 4.6s; }
.cc-badge{ animation: cc-pulse 1.6s ease-in-out infinite; }
.cc-instant .cc-draw,.cc-instant .cc-dashed,.cc-instant .cc-blot,.cc-instant .cc-label,.cc-instant .cc-step,.cc-instant .cc-title{ animation-duration: 0s !important; animation-delay: 0s !important; }
@keyframes cc-draw{ to{ stroke-dashoffset:0; } }
@keyframes cc-fade{ to{ opacity:1; } }
@keyframes cc-blot{ 0%{ transform:scale(0); opacity:.9 } 100%{ transform:scale(1); opacity:1 } }
@keyframes cc-step{ from{ opacity:0; transform: translateY(4px) } to{ opacity:1; transform:none } }
@keyframes cc-ink{ 0%{ opacity:0; filter: blur(6px) } 60%{ opacity:.8; filter: blur(1.5px) } 100%{ opacity:1; filter: blur(0) } }
@keyframes cc-pulse{ 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-3px) } }
@media (prefers-reduced-motion: reduce){ .cc-reveal *{ animation-duration:0s !important; animation-delay:0s !important; transition:none !important; } }
`;
