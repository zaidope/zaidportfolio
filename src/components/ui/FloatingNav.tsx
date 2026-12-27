"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Work", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export default function FloatingNav({
  visible,
  onOpenStudio,
}: {
  visible: boolean;
  onOpenStudio?: () => void;
}) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -20 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Primary Navigation"
      className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-20px)] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-zinc-800/90 bg-black/75 backdrop-blur-sm flex items-center gap-1 sm:gap-2 shadow-lg"
    >
      <span className="font-display font-bold text-xs tracking-widest text-white px-2 hidden sm:inline">
        ZAID<span className="text-red-500">.</span>
      </span>
      <div className="h-3 w-px bg-zinc-800 hidden sm:block" />
      <ul className="flex items-center gap-0.5 sm:gap-1.5">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-white/5 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-500 whitespace-nowrap"
            >
              {item.label}
            </a>
          </li>
        ))}
        <li>
          {onOpenStudio ? (
            <button
              type="button"
              onClick={onOpenStudio}
              data-cursor="3D LAB"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-sky-300 hover:text-white border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 transition-colors rounded-full whitespace-nowrap cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              Studio
            </button>
          ) : (
            <Link
              href="/"
              data-cursor="3D LAB"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-sky-300 hover:text-white border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 transition-colors rounded-full whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              Studio
            </Link>
          )}
        </li>
      </ul>
    </motion.nav>
  );
}
