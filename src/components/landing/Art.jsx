import React from "react";
import { motion } from "framer-motion";

/** Decorative illustrations for the landing page (pure SVG, no image hosting). */

export function Cloud({ className = "", style }) {
  return (
    <svg viewBox="0 0 120 60" className={className} style={style} aria-hidden>
      <path d="M30 50h62a18 18 0 0 0 0-36 26 26 0 0 0-49-4A20 20 0 0 0 30 50Z" fill="#fff" />
    </svg>
  );
}

export function Star({ className = "", color = "#FFD34D" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill={color} />
    </svg>
  );
}

export function Wave({ fill = "#fff", flip = false, className = "" }) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`block h-[60px] w-full sm:h-[90px] ${flip ? "rotate-180" : ""} ${className}`} aria-hidden>
      <path d="M0 40c120 30 240 45 360 30S600 10 720 20s240 50 360 50 240-30 360-40v60H0Z" fill={fill} />
    </svg>
  );
}

export function Balloon({ color = "#FF6B8B", className = "", delay = 0 }) {
  return (
    <motion.svg
      viewBox="0 0 40 90"
      className={className}
      aria-hidden
      animate={{ y: [0, -16, 0], rotate: [-3, 3, -3] }}
      transition={{ duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <ellipse cx="20" cy="22" rx="16" ry="20" fill={color} />
      <ellipse cx="14" cy="15" rx="4" ry="6" fill="#fff" opacity=".35" />
      <path d="M17 42h6l-3 4z" fill={color} />
      <path d="M20 46c-4 10 4 18 0 28s4 14 0 16" stroke="#9b8bb0" strokeWidth="1.2" fill="none" />
    </motion.svg>
  );
}

/** Hero scene: rainbow, sun, ABC blocks, a little house and kids' toys. */
export function HeroScene() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* sun */}
      <div className="absolute right-6 top-2 h-24 w-24 sm:h-28 sm:w-28">
        <motion.svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="47" y="2" width="6" height="16" rx="3" fill="#FFC93C" transform={`rotate(${i * 30} 50 50)`} />
          ))}
        </motion.svg>
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="50" cy="50" r="27" fill="#FFD34D" />
          <circle cx="42" cy="47" r="3" fill="#7a4b12" />
          <circle cx="58" cy="47" r="3" fill="#7a4b12" />
          <path d="M41 58c5 5 13 5 18 0" stroke="#7a4b12" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </div>

      {/* rainbow */}
      <svg viewBox="0 0 400 220" className="absolute inset-x-0 top-[18%] w-full" aria-hidden>
        {["#FF6B8B", "#FFB547", "#FFE07A", "#5BD3A0", "#4AA8FF", "#9B6BFF"].map((c, i) => (
          <motion.path
            key={c}
            d={`M${30 + i * 16} 210a${170 - i * 16} ${170 - i * 16} 0 0 1 ${340 - i * 32} 0`}
            stroke={c}
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.2 + i * 0.12, ease: "easeOut" }}
          />
        ))}
      </svg>

      {/* grass */}
      <div className="absolute inset-x-[2%] bottom-[6%] h-[8%] rounded-full bg-gradient-to-r from-[#7ee0a8] via-[#5BD3A0] to-[#7ee0a8] shadow-inner" />

      {/* school house */}
      <div className="absolute bottom-[12%] left-[27%] w-[46%]">
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, type: "spring", stiffness: 120 }}>
        <svg viewBox="0 0 200 180" className="w-full drop-shadow-xl" aria-hidden>
          <path d="M100 8 188 78H12Z" fill="#FF6B8B" />
          <path d="M100 8 188 78h-20L100 26 32 78H12Z" fill="#ff8aa3" />
          <rect x="28" y="76" width="144" height="98" rx="10" fill="#FFF6E5" />
          <rect x="82" y="112" width="36" height="62" rx="18" fill="#4AA8FF" />
          <circle cx="110" cy="145" r="3" fill="#fff" />
          <rect x="42" y="96" width="30" height="28" rx="8" fill="#9BE1FF" stroke="#fff" strokeWidth="4" />
          <rect x="128" y="96" width="30" height="28" rx="8" fill="#9BE1FF" stroke="#fff" strokeWidth="4" />
          <circle cx="100" cy="56" r="13" fill="#FFE07A" stroke="#fff" strokeWidth="4" />
          <path d="M100 49v7l5 3" stroke="#7a4b12" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      </motion.div>
      </div>

      {/* ABC blocks */}
      {[
        { l: "A", c: "#FF6B8B", x: "4%", b: "11%", d: 0.9, r: -8 },
        { l: "B", c: "#4AA8FF", x: "17%", b: "11%", d: 1.0, r: 6 },
        { l: "C", c: "#5BD3A0", x: "10%", b: "24%", d: 1.1, r: -3 },
        { l: "1", c: "#FFB547", x: "76%", b: "11%", d: 1.2, r: 8 },
        { l: "2", c: "#9B6BFF", x: "86%", b: "24%", d: 1.3, r: -6 },
      ].map((b) => (
        <motion.div
          key={b.l}
          className="absolute grid h-14 w-14 place-items-center rounded-2xl border-4 border-white font-kid text-3xl font-extrabold text-white shadow-lg sm:h-16 sm:w-16"
          style={{ left: b.x, bottom: b.b, background: b.c, rotate: b.r }}
          initial={{ y: -200, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: b.d, type: "spring", stiffness: 140, damping: 11 }}
          whileHover={{ scale: 1.15, rotate: 0 }}
        >
          {b.l}
        </motion.div>
      ))}

      <Balloon color="#FF6B8B" className="absolute left-[2%] top-[6%] h-24 w-12" />
      <Balloon color="#4AA8FF" className="absolute left-[13%] top-[0%] h-20 w-10" delay={0.8} />
      <Star className="absolute left-[40%] top-[4%] h-7 w-7 animate-wiggle" />
      <Star className="absolute right-[2%] top-[42%] h-5 w-5 animate-wiggle" color="#FF9ACB" />
    </div>
  );
}

/** Illustrated gallery tile (stands in for real photos until the school adds them). */
export function GalleryTile({ title, emoji, from, to, rotate = 0 }) {
  return (
    <motion.div
      whileHover={{ y: -6, rotate: 0, scale: 1.03 }}
      style={{ rotate }}
      className="group relative overflow-hidden rounded-[26px] border-[6px] border-white shadow-[0_18px_40px_-12px_rgba(76,40,120,0.35)]"
    >
      <div className="relative grid aspect-[4/3] place-items-center" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
        <div className="bg-dots absolute inset-0 opacity-40" />
        <span className="relative text-6xl drop-shadow-md transition-transform duration-500 group-hover:scale-125 sm:text-7xl">{emoji}</span>
      </div>
      <div className="bg-white px-4 py-2.5 text-center font-kid text-lg font-bold text-[#2e1f47]">{title}</div>
    </motion.div>
  );
}
