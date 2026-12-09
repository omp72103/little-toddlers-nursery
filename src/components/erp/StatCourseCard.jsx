import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

// Glassmorphic gradient stat tile: translucent gradient + backdrop blur +
// a soft inner highlight and a shine sweep on hover, so the underlying page
// gradient shows through instead of a flat, opaque color block. Built as a
// fixed-width card so it works as a horizontally swipeable carousel on
// mobile (where it's genuinely the best fit) and wraps into a normal grid
// on wider screens.
const ACCENTS = {
  blue:   { grad: "from-sky-500/85 via-blue-600/80 to-indigo-600/75",     soft: "bg-white/15",   text: "text-blue-50",   ring: "ring-blue-200/40",   bar: "bg-white" },
  green:  { grad: "from-emerald-500/85 via-teal-600/80 to-cyan-600/75",  soft: "bg-white/15",   text: "text-emerald-50",ring: "ring-emerald-200/40",bar: "bg-white" },
  orange: { grad: "from-amber-500/85 via-orange-600/80 to-rose-500/70",  soft: "bg-white/15",   text: "text-amber-50",  ring: "ring-amber-200/40",  bar: "bg-white" },
  violet: { grad: "from-violet-500/85 via-purple-600/80 to-indigo-600/75", soft: "bg-white/15",   text: "text-violet-50", ring: "ring-violet-200/40", bar: "bg-white" },
  red:    { grad: "from-rose-500/85 via-red-600/80 to-orange-500/70",    soft: "bg-white/15",   text: "text-rose-50",   ring: "ring-rose-200/40",   bar: "bg-white" },
};

// Lightweight count-up — animates the number from 0 to its value once,
// without pulling in a whole animation library just for this.
function CountUp({ value, duration = 0.9, delay = 0 }) {
  const [display, setDisplay] = useState(0);
  const numeric = typeof value === "string" ? parseFloat(value) : value;
  const suffix = typeof value === "string" ? value.replace(/[\d.,]/g, "") : "";
  useEffect(() => {
    if (!Number.isFinite(numeric)) { setDisplay(numeric); return; }
    let raf; const start = performance.now() + delay * 1000;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / (duration * 1000)));
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(numeric * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [numeric, duration, delay]);
  if (!Number.isFinite(numeric)) return <>{value}</>;
  return <>{display.toLocaleString()}{suffix}</>;
}

export default function StatCourseCard({
  accent = "blue",
  icon: Icon,
  title,
  value,
  progressPct,
  breakdown = [], // [{label, value}, {label, value}] — small pills instead of avatar stack
  footerText,
  footerIcon: FooterIcon,
  link,
  index = 0,
}) {
  const a = ACCENTS[accent] || ACCENTS.blue;
  const pct = Math.max(0, Math.min(100, progressPct ?? 0));

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      className="group snap-center shrink-0 w-[248px] sm:w-auto"
    >
      <Link to={link || "#"} className="block h-full">
        <div
          className={`relative h-full rounded-[26px] bg-gradient-to-br ${a.grad} backdrop-blur-xl p-5 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.4)] ring-1 ${a.ring} border border-white/25 group-hover:shadow-[0_26px_54px_-10px_rgba(15,23,42,0.5)] group-hover:border-white/40 transition-all duration-500 ease-out overflow-hidden`}
        >
          {/* Glass highlight sweep — the signature glassmorphism cue: a soft
              diagonal light band that appears to slide across on hover. */}
          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="absolute -inset-y-10 -left-1/2 w-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:translate-x-[380%] transition-transform duration-1000 ease-out" />
          </div>
          {/* Top inner glass highlight line */}
          <div className="pointer-events-none absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          {/* Ambient corner glow, matches the card's own hue */}
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />

          <div className="relative flex items-start justify-between mb-5">
            <motion.div
              whileHover={{ scale: 1.12, rotate: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 12 }}
              className={`w-11 h-11 rounded-2xl ${a.soft} border border-white/25 flex items-center justify-center backdrop-blur-md shadow-inner`}
            >
              {Icon && <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />}
            </motion.div>
            <MoreHorizontal className="w-5 h-5 text-white/50" />
          </div>

          <div className="relative">
            <p className={`text-xs font-bold uppercase tracking-wide ${a.text} opacity-80 mb-1`}>{title}</p>
            <h3 className="text-3xl font-black text-white mb-4 tabular-nums">
              <CountUp value={value} delay={index * 0.07 + 0.15} />
            </h3>

            {/* Progress bar — the "course completion" bar, repurposed as this
                stat's completion/approval/pass ratio */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-semibold ${a.text} opacity-70`}>Progress</span>
                <span className="text-[11px] font-bold text-white">{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${a.bar} shadow-[0_0_8px_rgba(255,255,255,0.6)]`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, delay: index * 0.07 + 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>
          </div>

          {/* Footer row — breakdown pills stand in for the reference's
              avatar stack (more meaningful here than random faces), plus a
              countdown-style pill on the right */}
          <div className="relative flex items-center justify-between gap-2 pt-3 border-t border-white/20">
            <div className="flex -space-x-1">
              {breakdown.slice(0, 2).map((b, i) => (
                <div
                  key={i}
                  title={`${b.value} ${b.label}`}
                  className="h-7 min-w-7 px-1.5 rounded-full bg-white/15 border-2 border-white/25 flex items-center justify-center text-[10px] font-extrabold text-white backdrop-blur-md"
                  style={{ zIndex: 2 - i }}
                >
                  {b.value}
                </div>
              ))}
            </div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-white/15 border border-white/25 rounded-full px-2.5 py-1 backdrop-blur-md whitespace-nowrap">
              {FooterIcon && <FooterIcon className="w-3 h-3" />}
              {footerText}
              <ArrowUpRight className="w-3 h-3 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
