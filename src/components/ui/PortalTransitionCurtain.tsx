"use client";

import React from "react";

interface PortalTransitionCurtainProps {
  active: boolean;
  tone?: "to-classic" | "to-studio";
}

/**
 * Shared silky obsidian-and-glow portal overlay used for bidirectional
 * Studio (/) <-> Classic (/classic) transitions so neither side flashes harshly.
 */
export default function PortalTransitionCurtain({
  active,
  tone = "to-classic",
}: PortalTransitionCurtainProps) {
  const accentGlow =
    tone === "to-classic"
      ? "radial-gradient(circle at 50% 50%, rgba(16,185,129,0.22) 0%, rgba(56,189,248,0.08) 38%, rgba(4,4,6,0.96) 76%)"
      : "radial-gradient(circle at 50% 50%, rgba(56,189,248,0.22) 0%, rgba(239,68,68,0.08) 38%, rgba(4,4,6,0.96) 76%)";

  const label =
    tone === "to-classic"
      ? "ENTERING CLASSIC PORTFOLIO"
      : "RETURNING TO 3D STUDIO";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] pointer-events-none flex items-center justify-center bg-[#040406] transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        active ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          active ? "scale-100" : "scale-110"
        }`}
        style={{ background: accentGlow }}
      />
      <div
        className={`relative flex flex-col items-center gap-3 transition-all duration-500 ${
          active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full animate-pulse ${
            tone === "to-classic" ? "bg-emerald-400" : "bg-sky-400"
          }`}
        />
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-zinc-200">
          {label}
        </span>
      </div>
    </div>
  );
}
