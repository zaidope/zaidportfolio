"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Award, Briefcase, FileText, GraduationCap, MapPin } from "lucide-react";
import { EXPERIENCE, SITE_CONFIG } from "@/data/portfolio";

interface ProjectorWallContentProps {
  scrollStep: number;
  reducedMotion?: boolean;
  compactMobile?: boolean;
  externalIdx?: number | null;
}

const EQ_BARS = [0.45, 0.85, 0.6, 0.95, 0.55, 0.78, 0.4];

export default function ProjectorWallContent({
  scrollStep,
  reducedMotion = false,
  compactMobile = false,
  externalIdx = null,
}: ProjectorWallContentProps) {
  const [override, setOverride] = useState<{
    forScrollStep: number;
    idx: number;
  } | null>(null);

  const clampedScrollStep = Math.max(
    0,
    Math.min(EXPERIENCE.length - 1, scrollStep)
  );
  const activeExpIdx =
    externalIdx !== null && externalIdx >= 0
      ? Math.min(EXPERIENCE.length - 1, externalIdx)
      : override && override.forScrollStep === clampedScrollStep
      ? override.idx
      : clampedScrollStep;
  const activeExp = EXPERIENCE[activeExpIdx] ?? EXPERIENCE[0];

  const accentPalette = ["#38bdf8", "#f59e0b", "#10b981"];
  const activeAccent = accentPalette[activeExpIdx % accentPalette.length];

  if (compactMobile) {
    return (
      <div className="relative w-[1080px] h-[608px] bg-[#070a10] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-10 border-2 border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(circle at 26% 45%, ${activeAccent}35, transparent 60%)`,
          }}
        />
        <div className="relative z-10 flex items-center justify-between font-mono text-xl tracking-widest uppercase border-b border-zinc-800 pb-4">
          <span style={{ color: activeAccent }}>02 // HERO PROFILE</span>
          <span className="text-emerald-300">ACTIVE @ CAPGEMINI</span>
        </div>
        <div className="relative z-10 grid grid-cols-12 gap-10 items-center my-auto">
          <div className="col-span-4 flex flex-col items-center">
            <div className="w-60 h-60 border-2 border-zinc-600 bg-zinc-950 overflow-hidden shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/zaid-portrait.webp"
                alt="Zaid Azeemulla"
                className="w-full h-full object-cover object-[16%_8%]"
              />
            </div>
          </div>
          <div className="col-span-8 space-y-4">
            <span className="font-mono text-xl tracking-[0.2em] text-sky-400 uppercase block">
              SOFTWARE ENGINEER // AI SYSTEMS
            </span>
            <h2 className="font-display text-6xl font-extrabold tracking-tight text-white leading-[0.98]">
              {SITE_CONFIG.fullName}
            </h2>
            <div
              className="mt-4 pt-4 border-t border-zinc-800/90 space-y-2"
              style={{ borderColor: `${activeAccent}66` }}
            >
              <span className="font-mono text-lg uppercase tracking-wider" style={{ color: activeAccent }}>
                {`${activeExp.period} // ${activeExp.organization}`}
              </span>
              <div className="font-display text-3xl font-bold text-zinc-100">
                {activeExp.role}
              </div>
              <div className="font-mono text-xl text-amber-400 uppercase">
                {activeExp.impactMetric}
              </div>
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-lg text-zinc-400 uppercase border-t border-zinc-800 pt-4">
          <span>IEEE ICONAT 2026</span>
          <span>{`0${activeExpIdx + 1} / 0${EXPERIENCE.length}`}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-[1080px] h-[608px] bg-[#070a10] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-8 border border-zinc-800/80">
      {/* Subtle architectural glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        animate={{
          background: `radial-gradient(circle at 24% 38%, ${activeAccent}2a, transparent 58%)`,
        }}
        transition={{ duration: 0.5 }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.035] via-transparent to-black/35"
      />

      {/* Top Projection Telemetry Strip */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/90 pb-4">
        <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-widest uppercase">
          <span
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{ backgroundColor: activeAccent }}
          />
          <span style={{ color: activeAccent }}>02 // PROJECTION WALL</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200">ENGINEER PROFILE &amp; EXPERIENCE</span>
        </div>

        <div className="flex items-center gap-4 font-mono text-[11px] tracking-widest uppercase text-zinc-400">
          <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
            {EQ_BARS.map((h, i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full"
                style={{ backgroundColor: activeAccent }}
                animate={
                  reducedMotion
                    ? { height: `${h * 12}px` }
                    : { height: [`${h * 6}px`, `${h * 14}px`, `${h * 5}px`] }
                }
                transition={{
                  duration: 0.9 + i * 0.12,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-red-400" />
            {SITE_CONFIG.location}
          </span>
          <span className="px-2.5 py-0.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[10px]">
            ACTIVE @ CAPGEMINI
          </span>
        </div>
      </div>

      {/* Main Monumental Two-Column Hero Stage */}
      <div className="relative z-10 grid grid-cols-12 gap-7 my-auto py-3">
        {/* Left Hero Identity Column */}
        <div className="col-span-5 flex flex-col justify-between border-r border-zinc-800/80 pr-6">
          <div>
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 shrink-0 border border-zinc-700/80 bg-zinc-950 overflow-hidden shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/zaid-portrait.webp"
                  alt="Zaid Azeemulla"
                  className="w-full h-full object-cover object-[16%_8%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>

              <span className="mt-3 block font-mono text-[10px] tracking-[0.22em] text-sky-400 uppercase">
                SOFTWARE ENGINEER // AI SYSTEMS
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white leading-[1.02]">
                {SITE_CONFIG.fullName}
              </h2>
              <p className="mt-1.5 font-mono text-[11px] text-zinc-400 leading-snug max-w-[300px]">
                AI Tooling, Agentic Workflows &amp; Full-Stack Systems
              </p>
            </div>

            <p className="mt-4 text-xs text-zinc-300 leading-relaxed text-center">
              {SITE_CONFIG.aboutBio}
            </p>
          </div>

          <div className="mt-4 space-y-2 border-t border-zinc-800/80 pt-3">
            <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-300">
              <Award className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Accepted IEEE Paper — ICONAT 2026</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-300">
              <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{`${SITE_CONFIG.education.degree} (2022–2026)`}</span>
            </div>
          </div>
        </div>

        {/* Right Scroll-Driven + Clickable Experience Column */}
        <div className="col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase inline-flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-sky-400" />
                EXPERIENCE TRACKS
              </span>
              <span className="font-mono text-[10px] text-zinc-400 uppercase">
                {`SCROLL CHAPTER 0${activeExpIdx + 1} / 0${EXPERIENCE.length}`}
              </span>
            </div>

            {/* Role Selector Tabs */}
            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {EXPERIENCE.map((exp, idx) => {
                const selected = idx === activeExpIdx;
                const tabColor = accentPalette[idx % accentPalette.length];
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() =>
                      setOverride({ forScrollStep: clampedScrollStep, idx })
                    }
                    style={
                      selected
                        ? {
                            borderColor: tabColor,
                            backgroundColor: `${tabColor}1c`,
                          }
                        : undefined
                    }
                    className={`relative text-left px-3.5 py-2.5 border transition-colors cursor-pointer ${
                      selected
                        ? "text-white"
                        : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                    }`}
                  >
                    <span
                      className="block font-mono text-[9px] tracking-widest uppercase"
                      style={{ color: selected ? tabColor : "#71717a" }}
                    >
                      {exp.code.split("//")[0]}
                    </span>
                    <span className="block font-display text-sm font-bold truncate mt-0.5">
                      {exp.organization}
                    </span>
                    {selected && (
                      <motion.span
                        layoutId="projector-hero-bar"
                        className="absolute bottom-0 left-0 right-0 h-[2px]"
                        style={{ backgroundColor: tabColor }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Animated Experience Card */}
            <div className="border border-zinc-800/90 bg-[#0b0e16] p-5 min-h-[215px] flex flex-col justify-between overflow-hidden">
              <motion.div
                key={activeExp.id}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span
                      className="font-mono text-[10px] tracking-widest uppercase"
                      style={{ color: activeAccent }}
                    >
                      {activeExp.code}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                      {`${activeExp.role} — ${activeExp.organization}`}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] tracking-widest text-zinc-300 border border-zinc-800 px-2.5 py-1 shrink-0">
                    {activeExp.period}
                  </span>
                </div>

                <p className="mt-3 text-[13px] text-zinc-300 leading-relaxed">
                  {activeExp.summary}
                </p>

                <div className="mt-4 pt-3.5 border-t border-zinc-800/70 flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] text-amber-400 uppercase">
                    {activeExp.impactMetric}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeExp.stack.map((tech, idx) => (
                      <motion.span
                        key={tech}
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.04, duration: 0.2 }}
                        className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-300"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between pt-1">
            <span className="font-mono text-[10px] text-zinc-500 uppercase">
              {SITE_CONFIG.education.institution}
            </span>
            <a
              href={SITE_CONFIG.links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black hover:bg-sky-400 font-mono text-[11px] tracking-widest uppercase font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              OPEN RESUME (PDF)
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Projection Progress Rail */}
      <div className="relative z-10 flex items-center justify-between gap-6 border-t border-zinc-800/80 pt-3 font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
        <span>HERO LASER PROJECTION // 16:9 CENTER WALL</span>
        <div className="flex-1 max-w-xs h-[2px] bg-zinc-800 overflow-hidden">
          <motion.div
            className="h-full"
            style={{ backgroundColor: activeAccent }}
            animate={{
              width: `${((activeExpIdx + 1) / EXPERIENCE.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span>KEEP SCROLLING FOR TELEVISION</span>
      </div>
    </div>
  );
}
