import { useEffect, useState } from "react";
import { AWAY_INFO, NPCS, roleById, type Away, type RoleId } from "@/lib/level3/content";

const TICKER = [
  "BREAKING: Board meeting moved to TODAY 6:00 PM",
  "Intern Ishaan asleep since 9:04 AM",
  "Marketing rebranding the font. Again.",
  "Finance: 'Is this in the budget?' (it is not)",
  "Sales promised the client 3 features that don't exist",
  "Engineering: '90% done' since March",
  "HR asks everyone to rate their panic from 1 to 10",
  "Coffee machine is the only one working at full capacity",
];

const ROLE_COLORS: Record<RoleId, { band: string; ink: string }> = {
  manager: { band: "#f2d36b", ink: "#3a2c00" },
  engineer: { band: "#6bb6f2", ink: "#08263d" },
  marketing: { band: "#f28fc4", ink: "#3d0a26" },
  sales: { band: "#f2a46b", ink: "#3d1c05" },
  finance: { band: "#7bd88f", ink: "#0a2e14" },
  hr: { band: "#b99af2", ink: "#1f0d3d" },
};

export function CrisisHero({ inviteRoom, onMap }: { inviteRoom: string | null; onMap: () => void }) {
  const [tick, setTick] = useState(0);
  const [left, setLeft] = useState(9 * 3600);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 1800);
    const c = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => {
      clearInterval(t);
      clearInterval(c);
    };
  }, []);
  const hh = String(Math.floor(left / 3600)).padStart(2, "0");
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const staff = NPCS.filter((n) => n.section);

  return (
    <section className="cc-alarm relative overflow-hidden rounded-xl border-4 border-error shadow-sticker-danger">
      <style>{CSS}</style>
      {/* Hazard tape */}
      <div className="cc-hazard h-3 w-full" aria-hidden />
      <div className="cc-strobe pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 rounded border-2 border-error bg-error px-3 py-1 font-label text-label-sm font-bold uppercase tracking-widest text-on-error">
            <span className="cc-siren" aria-hidden>🚨</span> Emergency broadcast · all staff
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded border border-tertiary px-2 py-1 font-label text-[11px] uppercase text-tertiary">Level 3 · Beta</span>
            <button
              type="button"
              onClick={onMap}
              className="rounded-lg border-2 border-outline-variant px-3 py-1.5 font-label text-label-sm uppercase text-on-surface-variant hover:border-primary hover:text-primary"
            >
              🗺️ Map
            </button>
          </div>
        </div>

        <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="font-label text-label-sm uppercase tracking-[0.3em] text-error">Incident #Q4-6PM · Severity: career-ending</p>
            <h1 className="cc-glitch mt-2 font-display text-[44px] leading-none text-error uppercase md:text-[72px]" data-text="Code Red">
              Code Red
            </h1>
            <h2 className="mt-2 font-display text-headline-sm text-primary uppercase md:text-headline-lg">The Deliverable</h2>
            <p className="mt-4 max-w-xl font-body text-body-md text-on-surface">
              You stumble in from the jungle, still covered in mud, and the fire alarm is going off.
              Not a fire. Worse: <b className="text-error">the CEO moved the board meeting to today.</b> The{" "}
              <b className="text-tertiary">Q4 Strategy Deck</b> is due at <b className="text-error">6:00 PM</b>. It's 9:00 AM.
              Nobody has started. Everyone is suddenly "on a break".
            </p>
          </div>

          {/* Countdown + whereabouts */}
          <div className="flex flex-col gap-3">
            <div className="rounded-lg border-2 border-error bg-black/40 p-4 text-center">
              <p className="font-label text-[11px] uppercase tracking-widest text-on-surface-variant">Time until the CEO sees the deck</p>
              <p className="cc-clock mt-1 font-label text-[40px] font-bold leading-none text-error">{hh}:{mm}:{ss}</p>
              <p className="mt-1 font-label text-[11px] uppercase text-tertiary">Deck progress: 0% · Panic: 100%</p>
            </div>
            <div className="rounded-lg border-2 border-outline-variant bg-surface-container-low p-3">
              <p className="mb-2 font-label text-[11px] uppercase tracking-widest text-on-surface-variant">Last seen — people you need</p>
              <ul className="flex flex-col gap-1.5">
                {staff.map((n, i) => {
                  const habit: Away = n.habits[(tick + i) % n.habits.length].away;
                  const info = AWAY_INFO[habit];
                  return (
                    <li key={n.id} className="flex items-center gap-2 font-body text-[13px]">
                      <span className="text-lg" aria-hidden>{n.emoji}</span>
                      <span className="font-semibold text-on-surface">{n.name}</span>
                      <span key={tick} className="cc-pop ml-auto truncate text-on-surface-variant">
                        {info.bubble} {info.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {inviteRoom && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border-2 border-dashed border-tertiary bg-tertiary-container/30 px-4 py-3 font-label text-label-sm uppercase text-tertiary">
            📨 Your coworker needs backup — you've been called into office room {inviteRoom}
          </div>
        )}
      </div>

      {/* Ticker */}
      <div className="relative overflow-hidden border-t-2 border-error bg-error py-2" aria-hidden>
        <div className="cc-marquee flex w-max gap-10 whitespace-nowrap font-label text-label-sm font-bold uppercase text-on-error">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>⚠ {t}</span>
          ))}
        </div>
      </div>
      <div className="cc-hazard h-3 w-full" aria-hidden />
    </section>
  );
}

export function RoleBadge({
  roleId,
  on,
  name,
  onPick,
}: {
  roleId: RoleId;
  on: boolean;
  name: string;
  onPick: () => void;
}) {
  const r = roleById(roleId);
  const c = ROLE_COLORS[roleId];
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={on}
      className={`cc-badge-card group relative flex flex-col overflow-hidden rounded-xl border-2 bg-[#f4f1e8] text-left transition-all ${
        on ? "border-primary shadow-sticker -rotate-1 scale-[1.02]" : "border-transparent opacity-90 hover:-rotate-1 hover:opacity-100"
      }`}
    >
      {/* lanyard slot */}
      <span className="absolute top-2 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full bg-black/25" aria-hidden />
      <div className="px-3 pt-6 pb-2" style={{ background: c.band, color: c.ink }}>
        <p className="font-label text-[10px] font-bold uppercase tracking-widest">Chaos Corp · Staff ID</p>
        <p className="font-display text-lg uppercase leading-tight">{r.title}</p>
      </div>
      <div className="flex items-center gap-3 px-3 py-3 text-[#1b1b1b]">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border-2 border-black/15 bg-white text-3xl" aria-hidden>
          {r.emoji}
        </span>
        <div className="min-w-0">
          <p className="truncate font-label text-[11px] font-bold uppercase">{name.trim() || "Your Name"}</p>
          <p className="font-body text-[12px] italic leading-snug text-black/70">"{r.tagline}"</p>
        </div>
      </div>
      <p className="border-t border-dashed border-black/20 px-3 py-2 font-label text-[10px] uppercase leading-snug text-black/70">
        {r.perk}
      </p>
      {/* barcode */}
      <div className="cc-barcode mx-3 mb-3 h-5" aria-hidden />
      {on && (
        <span className="cc-stamp absolute right-2 bottom-8 rotate-[-14deg] rounded border-2 border-[#1f8a3b] px-2 py-0.5 font-label text-[11px] font-bold uppercase text-[#1f8a3b]">
          Access granted
        </span>
      )}
    </button>
  );
}

const CSS = `
.cc-hazard{ background: repeating-linear-gradient(-45deg,#f2d36b 0 14px,#111 14px 28px); }
.cc-alarm{ background: radial-gradient(circle at 80% 0%, rgba(255,80,80,.18), transparent 55%), var(--surface-container-high); }
.cc-strobe{ background: radial-gradient(circle at 50% 0%, rgba(255,40,40,.35), transparent 60%); animation: cc-strobe 1.2s steps(2) infinite; mix-blend-mode: screen; }
.cc-siren{ display:inline-block; animation: cc-wobble .6s ease-in-out infinite; }
.cc-glitch{ position:relative; text-shadow: 3px 0 #f2d36b, -3px 0 #6bb6f2; animation: cc-shake 2.6s infinite; }
.cc-clock{ animation: cc-blink 1s steps(2) infinite; }
.cc-pop{ animation: cc-pop .35s ease; }
.cc-marquee{ animation: cc-marquee 28s linear infinite; }
.cc-barcode{ background: repeating-linear-gradient(90deg,#222 0 2px,transparent 2px 4px,#222 4px 5px,transparent 5px 8px,#222 8px 11px,transparent 11px 12px); opacity:.7; }
.cc-stamp{ animation: cc-stamp .35s cubic-bezier(.2,1.6,.4,1); background: rgba(244,241,232,.85); }
@keyframes cc-strobe{ 0%{opacity:.15} 50%{opacity:.6} }
@keyframes cc-wobble{ 0%,100%{transform:rotate(-12deg)} 50%{transform:rotate(12deg)} }
@keyframes cc-shake{ 0%,92%,100%{transform:none} 93%{transform:translate(-3px,1px) skewX(-6deg)} 95%{transform:translate(3px,-1px)} 97%{transform:translate(-1px,2px) skewX(4deg)} }
@keyframes cc-blink{ 50%{opacity:.45} }
@keyframes cc-pop{ from{opacity:0; transform:translateY(4px)} to{opacity:1; transform:none} }
@keyframes cc-marquee{ from{transform:translateX(0)} to{transform:translateX(-50%)} }
@keyframes cc-stamp{ from{transform:rotate(-14deg) scale(2); opacity:0} to{transform:rotate(-14deg) scale(1); opacity:1} }
@media (prefers-reduced-motion: reduce){ .cc-alarm *, .cc-badge-card *{ animation:none !important; } .cc-strobe{display:none} }
`;
