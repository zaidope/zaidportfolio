"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/portfolio";

interface TvScreenContentProps {
  scrollStep: number;
  onOpenProject: (project: ProjectItem) => void;
  reducedMotion?: boolean;
  compactMobile?: boolean;
  externalIdx?: number | null;
}

export default function TvScreenContent({
  scrollStep,
  onOpenProject,
  reducedMotion = false,
  compactMobile = false,
  externalIdx = null,
}: TvScreenContentProps) {
  const [override, setOverride] = useState<{
    forScrollStep: number;
    idx: number;
  } | null>(null);

  const clampedScrollStep = Math.max(0, Math.min(PROJECTS.length - 1, scrollStep));
  const selectedIdx =
    externalIdx !== null && externalIdx >= 0
      ? Math.min(PROJECTS.length - 1, externalIdx)
      : override && override.forScrollStep === clampedScrollStep
      ? override.idx
      : clampedScrollStep;
  const project = PROJECTS[selectedIdx] ?? PROJECTS[0];

  if (compactMobile) {
    return (
      <div className="relative w-[920px] h-[518px] bg-[#080a10] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-8 border-2 border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(circle at 28% 40%, ${project.accentColor}38, transparent 58%)`,
          }}
        />
        <div className="relative z-10 flex items-center justify-between font-mono text-lg tracking-widest uppercase border-b border-zinc-800 pb-3">
          <span style={{ color: project.accentColor }}>{`03 // ${project.category}`}</span>
          <span className="text-zinc-300">{`0${selectedIdx + 1} / 0${PROJECTS.length}`}</span>
        </div>
        <div className="relative z-10 grid grid-cols-12 gap-7 items-center my-auto">
          <div className="col-span-6 h-[310px] border border-zinc-700 overflow-hidden bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.imageSrc}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="col-span-6 space-y-4">
            <h2 className="font-display text-5xl font-extrabold text-white leading-none">
              {project.title}
            </h2>
            <p className="font-mono text-lg uppercase tracking-wider" style={{ color: project.accentColor }}>
              {project.subtitle}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {project.stack.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="px-3 py-1 bg-zinc-900 border border-zinc-700 font-mono text-base text-zinc-200"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between font-mono text-base text-zinc-400 uppercase border-t border-zinc-800 pt-3">
          <span className="truncate">{project.tagline}</span>
        </div>
      </div>
    );
  }

  const selectManual = (idx: number) => {
    setOverride({ forScrollStep: clampedScrollStep, idx });
  };

  return (
    <div className="relative w-[920px] h-[518px] bg-[#080a10] text-zinc-100 overflow-clip select-none flex flex-col justify-between px-6 py-5 border border-zinc-800/80">
      {/* Dynamic OLED glow matching active project accent */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        animate={{
          background: `radial-gradient(circle at 28% 35%, ${project.accentColor}2e, transparent 58%)`,
        }}
        transition={{ duration: 0.5 }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.035] via-transparent to-black/35"
      />

      {/* Top TV Header & 6-Project Selector */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-zinc-800/90 pb-3">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase shrink-0">
          <span
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{ backgroundColor: project.accentColor }}
          />
          <span className="text-red-400">03 // TELEVISION</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200">PROJECTS &amp; RESEARCH</span>
        </div>

        <div className="flex items-center gap-1">
          {PROJECTS.map((item, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectManual(idx)}
                style={
                  active
                    ? {
                        borderColor: item.accentColor,
                        backgroundColor: `${item.accentColor}28`,
                      }
                    : undefined
                }
                className={`relative px-2 py-1 border font-mono text-[9.5px] tracking-wider uppercase transition-colors cursor-pointer ${
                  active
                    ? "text-white"
                    : "border-zinc-800 bg-black/50 text-zinc-400 hover:text-white"
                }`}
              >
                {`${item.index} ${item.title.split(" ")[0]}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Animated OLED Showcase Split Stage */}
      <motion.div
        key={project.id}
        initial={reducedMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 grid grid-cols-12 gap-6 my-auto py-2"
      >
        {/* Left Project Visual Frame */}
        <div className="col-span-6 flex flex-col justify-between border border-zinc-800 bg-black overflow-hidden">
          <div className="relative h-[285px] w-full overflow-hidden">
            <motion.img
              src={project.imageSrc}
              alt={project.title}
              initial={reducedMotion ? false : { scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 3.2, ease: "easeOut" }}
              className="w-full h-full object-cover brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 h-[2px] opacity-60"
                style={{
                  background: `linear-gradient(90deg, transparent, ${project.accentColor}, transparent)`,
                }}
                animate={{ top: ["0%", "100%"] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
              />
            )}

            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between font-mono text-[9.5px] tracking-widest uppercase">
              <span className="px-2 py-0.5 bg-black/80 border border-zinc-700 text-zinc-200">
                {project.demoLabel}
              </span>
              <span
                className="px-2 py-0.5 bg-black/85 border"
                style={{
                  borderColor: project.accentColor,
                  color: project.accentColor,
                }}
              >
                {project.category}
              </span>
            </div>

            <div className="absolute bottom-2.5 left-2.5 right-2.5 font-mono text-[9.5px] tracking-widest text-zinc-300 uppercase">
              {project.tagline}
            </div>
          </div>

          <div className="px-3.5 py-2.5 bg-[#080a0f] border-t border-zinc-800/80 flex items-center gap-2 font-mono text-[10px] text-zinc-400">
            <Layers
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: project.accentColor }}
            />
            <span className="truncate">{project.architectureSummary}</span>
          </div>
        </div>

        {/* Right Editorial Specification */}
        <div className="col-span-6 flex flex-col justify-between py-0.5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
              <span>{`CASE ${project.index} / 0${PROJECTS.length}`}</span>
              <span className="text-zinc-700">{"//"}</span>
              <span style={{ color: project.accentColor }}>
                {project.category}
              </span>
            </div>

            <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white leading-none">
              {project.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] text-zinc-400 uppercase tracking-wider">
              {project.subtitle}
            </p>

            <p className="mt-3 text-xs text-zinc-200 leading-relaxed">
              {project.summary}
            </p>

            <div
              className="mt-3 space-y-1.5 border-l-2 pl-3"
              style={{ borderColor: project.accentColor }}
            >
              {project.highlights.map((hl, i) => (
                <motion.div
                  key={hl}
                  initial={reducedMotion ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.25 }}
                  className="font-mono text-[10.5px] text-zinc-300 leading-snug"
                >
                  {hl}
                </motion.div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-zinc-800/80">
              <button
                type="button"
                onClick={() => onOpenProject(project)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-white border transition-colors cursor-pointer"
                style={{
                  borderColor: project.accentColor,
                  backgroundColor: `${project.accentColor}26`,
                }}
              >
                OPEN FULL DOSSIER
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-700 hover:border-white font-mono text-[11px] uppercase tracking-widest text-zinc-200 hover:text-white transition-colors"
              >
                GITHUB
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom OLED Progress & Stepper */}
      <div className="relative z-10 flex items-center justify-between gap-5 border-t border-zinc-800/80 pt-2.5">
        <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
          OLED DISPLAY // 16:9 STUDIO WALL
        </span>

        <div className="flex-1 max-w-[200px] h-[2px] bg-zinc-800 overflow-hidden">
          <motion.div
            className="h-full"
            style={{ backgroundColor: project.accentColor }}
            animate={{
              width: `${((selectedIdx + 1) / PROJECTS.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous project"
            onClick={() =>
              selectManual((selectedIdx - 1 + PROJECTS.length) % PROJECTS.length)
            }
            className="p-1.5 border border-zinc-800 hover:border-white text-zinc-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] text-zinc-300 px-1">
            {`0${selectedIdx + 1} / 0${PROJECTS.length}`}
          </span>
          <button
            type="button"
            aria-label="Next project"
            onClick={() => selectManual((selectedIdx + 1) % PROJECTS.length)}
            className="p-1.5 border border-zinc-800 hover:border-white text-zinc-200 cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
