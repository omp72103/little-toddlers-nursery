import React from "react";

/** Little Toddlers mark: a smiling sun-face block with two "bear ears". */
export function Logo({ className = "h-12 w-12" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="Little Toddlers Nursery logo">
      <defs>
        <linearGradient id="ltn-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB547" />
          <stop offset="1" stopColor="#FF6B8B" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="14" r="8" fill="#FFE07A" />
      <circle cx="48" cy="14" r="8" fill="#FFE07A" />
      <rect x="4" y="10" width="56" height="50" rx="18" fill="url(#ltn-g)" />
      <circle cx="23" cy="32" r="4.2" fill="#fff" />
      <circle cx="41" cy="32" r="4.2" fill="#fff" />
      <circle cx="23.8" cy="32.6" r="2" fill="#2e1f47" />
      <circle cx="41.8" cy="32.6" r="2" fill="#2e1f47" />
      <circle cx="16" cy="41" r="3.2" fill="#fff" opacity=".35" />
      <circle cx="48" cy="41" r="3.2" fill="#fff" opacity=".35" />
      <path d="M23 43c5 6 13 6 18 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ dark = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo className="h-11 w-11 drop-shadow-sm" />
      <span className="leading-none">
        <span className={`block font-kid text-[22px] font-extrabold ${dark ? "text-white" : "text-[#2e1f47]"}`}>Little Toddlers</span>
        <span className={`block font-round text-[11px] font-extrabold uppercase tracking-[0.2em] ${dark ? "text-amber-200" : "text-[#ff6b8b]"}`}>Nursery · Mapusa</span>
      </span>
    </span>
  );
}
