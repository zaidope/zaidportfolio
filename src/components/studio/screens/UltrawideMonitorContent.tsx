"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, Mail } from "lucide-react";
import { SITE_CONFIG, TIMELINE_ENTRIES } from "@/data/portfolio";

interface UltrawideMonitorContentProps {
  scrollStep: number;
  reducedMotion?: boolean;
  compactMobile?: boolean;
  externalIdx?: number | null;
}

const WAVE_BARS = [0.3, 0.75, 0.5, 0.9, 0.4, 0.65, 0.85, 0.35];

export default function UltrawideMonitorContent({
  scrollStep,
  reducedMotion = false,
  compactMobile = false,
  externalIdx = null,
}: UltrawideMonitorContentProps) {
  const clampedScrollStep = Math.max(
    0,
    Math.min(TIMELINE_ENTRIES.length - 1, scrollStep)
  );
  const [override, setOverride] = useState<{
    forScrollStep: number;
    idx: number;
  } | null>(null);

  const timelineIdx =
    externalIdx !== null && externalIdx >= 0
      ? Math.min(TIMELINE_ENTRIES.length - 1, externalIdx)
      : override && override.forScrollStep === clampedScrollStep
      ? override.idx
      : clampedScrollStep;
  const entry = TIMELINE_ENTRIES[timelineIdx] ?? TIMELINE_ENTRIES[0];

  if (compactMobile) {
    return (
      <div className="relative w-[1024px] h-[432px] bg-[#06090f] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-9 border-2 border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              "radial-gradient(circle at 20% 70%, rgba(16,185,129,0.35), transparent 55%)",
          }}
        />
        <div className="relative z-10 flex items-center justify-between font-mono text-lg tracking-widest uppercase border-b border-zinc-800 pb-3">
          <span className="text-emerald-400">05 // ULTRAWIDE TERMINAL</span>
          <span className="text-zinc-300">{`0${timelineIdx + 1} / 0${TIMELINE_ENTRIES.length}`}</span>
        </div>
        <div className="relative z-10 grid grid-cols-12 gap-8 items-center my-auto">
          <div className="col-span-7 space-y-3 border-r border-zinc-800 pr-6">
            <span className="font-mono text-lg text-emerald-400 uppercase block">
              {entry.period}
            </span>
            <h2 className="font-display text-4xl font-extrabold text-white leading-tight">
              {entry.title}
            </h2>
            <p className="font-mono text-lg text-zinc-300">{entry.subtitle}</p>
          </div>
          <div className="col-span-5 text-center space-y-2">
            <span className="font-mono text-base text-emerald-400 uppercase tracking-widest block">
              INITIATE CONNECTION
            </span>
            <div className="font-display text-5xl font-extrabold text-white leading-none">
              LET&apos;S BUILD.
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-base text-zinc-400 uppercase border-t border-zinc-800 pt-3">
          <span>21:9 STUDIO DISPLAY</span>
          <span>SCROLL DOWN FOR CLASSIC</span>
        </div>
      </div>
    );
  }

  const selectManual = (idx: number) => {
    setOverride({ forScrollStep: clampedScrollStep, idx });
  };

  return (
    <div className="relative w-[1024px] h-[432px] bg-[#06090f] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-6 border border-zinc-800/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-fuchsia-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.035] via-transparent to-transparent"
      />

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/90 pb-3">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400">05 // ULTRAWIDE WORKSTATION</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200">FLIGHT RECORDER &amp; CONTACT</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-end gap-0.5 h-3" aria-hidden="true">
            {WAVE_BARS.map((h, i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full bg-emerald-400"
                animate={
                  reducedMotion
                    ? { height: `${h * 10}px` }
                    : { height: [`${h * 4}px`, `${h * 12}px`, `${h * 4}px`] }
                }
                transition={{
                  duration: 0.8 + i * 0.1,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            {`${SITE_CONFIG.fullName} // ${SITE_CONFIG.location}`}
          </span>
        </div>
      </div>

      {/* Main 21:9 Split Workspace */}
      <div className="relative z-10 grid grid-cols-12 gap-6 my-auto py-3">
        {/* Left 7 cols: Scroll-Driven Flight Recorder Timeline */}
        <div className="col-span-7 flex flex-col justify-between border-r border-zinc-800/80 pr-6">
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-red-400 uppercase">
                RESEARCH &amp; ENGINEERING TIMELINE
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous milestone"
                  onClick={() => selectManual(Math.max(0, timelineIdx - 1))}
                  disabled={timelineIdx === 0}
                  className="p-1 border border-zinc-800 hover:border-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                </button>
                <span className="font-mono text-[10px] text-zinc-400 px-1">
                  {`0${timelineIdx + 1} / 0${TIMELINE_ENTRIES.length}`}
                </span>
                <button
                  type="button"
                  aria-label="Next milestone"
                  onClick={() =>
                    selectManual(
                      Math.min(TIMELINE_ENTRIES.length - 1, timelineIdx + 1)
                    )
                  }
                  disabled={timelineIdx === TIMELINE_ENTRIES.length - 1}
                  className="p-1 border border-zinc-800 hover:border-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5 mb-3">
              {TIMELINE_ENTRIES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectManual(idx)}
                  className={`py-1.5 px-1 border font-mono text-[9px] uppercase text-center cursor-pointer transition-colors truncate ${
                    idx === timelineIdx
                      ? "border-emerald-400 bg-emerald-500/20 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  {`0${idx + 1} // ${item.title.split(" ")[0]}`}
                </button>
              ))}
            </div>

            <div className="border border-zinc-800 bg-[#0a0e16] p-4 min-h-[155px] overflow-hidden">
              <motion.div
                key={entry.id}
                initial={reducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span className="text-emerald-400">{entry.period}</span>
                    <span className="text-red-400 uppercase">{entry.type}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    {entry.title}
                  </h3>
                  <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                    {entry.subtitle}
                  </p>
                  <p className="mt-2.5 text-xs text-zinc-300 leading-relaxed">
                    {entry.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Contact Terminal */}
        <div className="col-span-5 flex flex-col justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-emerald-400 uppercase">
              INITIATE CONNECTION
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white leading-tight">
              {SITE_CONFIG.contactHeadline}
            </h2>
            <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
              Available for AI systems architecture, agentic workflows, research collaboration, and product engineering.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <a
              href={SITE_CONFIG.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3 py-2.5 border border-zinc-700 hover:border-emerald-400 bg-zinc-950/90 font-mono text-[10px] tracking-widest uppercase text-white transition-colors"
            >
              <span>GITHUB (@ZAIDOPE)</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            </a>

            <a
              href={SITE_CONFIG.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3 py-2.5 border border-zinc-700 hover:border-sky-400 bg-zinc-950/90 font-mono text-[10px] tracking-widest uppercase text-white transition-colors"
            >
              <span>LINKEDIN</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
            </a>

            <a
              href={SITE_CONFIG.links.email}
              className="flex items-center justify-between px-3 py-2.5 border border-zinc-700 hover:border-red-400 bg-zinc-950/90 font-mono text-[10px] tracking-widest uppercase text-white transition-colors"
            >
              <span>EMAIL</span>
              <Mail className="w-3.5 h-3.5 text-red-400" />
            </a>

            <a
              href={SITE_CONFIG.links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3 py-2.5 bg-white text-black hover:bg-emerald-400 font-mono text-[10px] tracking-widest uppercase font-semibold transition-colors"
            >
              <span>RESUME (PDF)</span>
              <FileText className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-zinc-800/80 pt-2 font-mono text-[9px] tracking-widest text-zinc-500 uppercase">
        <span>21:9 ULTRAWIDE STUDIO DISPLAY</span>
        <div className="flex-1 max-w-[160px] h-[2px] bg-zinc-800 overflow-hidden">
          <motion.div
            className="h-full bg-emerald-400"
            animate={{
              width: `${((timelineIdx + 1) / TIMELINE_ENTRIES.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span>SCROLL UP TO REVERSE STUDIO TOUR</span>
      </div>
    </div>
  );
}
