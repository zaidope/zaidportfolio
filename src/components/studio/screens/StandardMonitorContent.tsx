"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Layers } from "lucide-react";
import { ARCHITECTURE_NODES, SKILL_GROUPS } from "@/data/portfolio";

interface StandardMonitorContentProps {
  scrollStep: number;
  reducedMotion?: boolean;
  compactMobile?: boolean;
  externalMode?: "architecture" | "skills" | null;
  externalIdx?: number | null;
}

interface MonitorChapterPreset {
  mode: "architecture" | "skills";
  nodeIdx: number;
  groupIdx: number;
  skillIdx: number;
}

const SCROLL_CHAPTERS: MonitorChapterPreset[] = [
  { mode: "architecture", nodeIdx: 0, groupIdx: 0, skillIdx: 0 }, // Agentic AI
  { mode: "architecture", nodeIdx: 1, groupIdx: 0, skillIdx: 0 }, // RAG / Quantization
  { mode: "skills", nodeIdx: 0, groupIdx: 0, skillIdx: 1 }, // AI/LLMs Quantized LLMs
  { mode: "skills", nodeIdx: 0, groupIdx: 1, skillIdx: 0 }, // Backend & Automation FastAPI
];

export default function StandardMonitorContent({
  scrollStep,
  reducedMotion = false,
  compactMobile = false,
  externalMode = null,
  externalIdx = null,
}: StandardMonitorContentProps) {
  const clampedStep = Math.max(0, Math.min(SCROLL_CHAPTERS.length - 1, scrollStep));
  const preset = SCROLL_CHAPTERS[clampedStep];

  const [override, setOverride] = useState<{
    forScrollStep: number;
    state: MonitorChapterPreset;
  } | null>(null);

  const baseCurrent =
    override && override.forScrollStep === clampedStep ? override.state : preset;
  const current: MonitorChapterPreset =
    externalMode !== null
      ? {
          mode: externalMode,
          nodeIdx: externalMode === "architecture" && externalIdx !== null ? externalIdx : baseCurrent.nodeIdx,
          groupIdx: externalMode === "skills" && externalIdx !== null ? externalIdx : baseCurrent.groupIdx,
          skillIdx: 0,
        }
      : baseCurrent;

  const activeNode = ARCHITECTURE_NODES[current.nodeIdx] ?? ARCHITECTURE_NODES[0];
  const activeGroup = SKILL_GROUPS[current.groupIdx] ?? SKILL_GROUPS[0];
  const activeSkill = activeGroup.items[current.skillIdx] ?? activeGroup.items[0];

  if (compactMobile) {
    const isArch = current.mode === "architecture";
    return (
      <div className="relative w-[720px] h-[450px] bg-[#06080d] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-8 border-2 border-zinc-800">
        <div className="flex items-center justify-between font-mono text-lg tracking-widest uppercase border-b border-zinc-800 pb-3">
          <span className="text-amber-400">
            {isArch ? "04 // AI ARCHITECTURE" : "04 // TECHNICAL DEPTH"}
          </span>
        </div>
        <div className="my-auto space-y-4">
          <span className="font-mono text-lg text-sky-400 uppercase block">
            {isArch ? activeNode.pipelineRole : activeGroup.code}
          </span>
          <h2 className="font-display text-5xl font-extrabold text-white leading-tight">
            {isArch ? activeNode.label : activeGroup.category}
          </h2>
          <div className="flex flex-wrap gap-2.5 pt-2">
            {(isArch ? activeNode.technologies : activeGroup.items.map((x) => x.name))
              .slice(0, 4)
              .map((tag) => (
                <span
                  key={tag}
                  className="px-3.5 py-1.5 bg-zinc-900 border border-zinc-700 font-mono text-lg text-zinc-100"
                >
                  {tag}
                </span>
              ))}
          </div>
        </div>
        <div className="font-mono text-base text-zinc-400 uppercase border-t border-zinc-800 pt-3">
          32&quot; REFERENCE DISPLAY
        </div>
      </div>
    );
  }

  const updateManual = (patch: Partial<MonitorChapterPreset>) => {
    setOverride({
      forScrollStep: clampedStep,
      state: { ...current, ...patch },
    });
  };

  return (
    <div className="relative w-[720px] h-[450px] bg-[#06080d] text-zinc-100 overflow-clip select-none flex flex-col justify-between p-5 border border-zinc-800/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.025] to-sky-400/[0.06]"
      />

      {/* Top Header & Mode Switch */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/90 pb-3">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-amber-400">04 // DESKTOP MONITOR</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateManual({ mode: "architecture" })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
              current.mode === "architecture"
                ? "border-amber-400 bg-amber-500/15 text-white"
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            <Layers className="w-3 h-3" />
            ARCHITECTURE
          </button>
          <button
            type="button"
            onClick={() => updateManual({ mode: "skills" })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
              current.mode === "skills"
                ? "border-sky-400 bg-sky-500/15 text-white"
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            <Cpu className="w-3 h-3" />
            TECHNICAL DEPTH
          </button>
        </div>
      </div>

      {/* Mode 1: Interactive Architecture Node Inspector */}
      {current.mode === "architecture" ? (
        <div className="relative z-10 flex-1 flex flex-col justify-between py-3">
          <div className="flex flex-wrap gap-1.5">
            {ARCHITECTURE_NODES.map((n, i) => (
              <button
                key={n.id}
                type="button"
                onClick={() => updateManual({ nodeIdx: i })}
                className={`px-2 py-1 border font-mono text-[9px] tracking-wider uppercase cursor-pointer transition-colors ${
                  i === current.nodeIdx
                    ? "border-amber-400 bg-amber-500/20 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white"
                }`}
              >
                {n.shortLabel}
              </button>
            ))}
          </div>

          <div className="border border-zinc-800 bg-[#090c14] p-4 my-auto overflow-hidden">
            <motion.div
              key={activeNode.id}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
                <div className="flex items-center justify-between font-mono text-[9px] tracking-widest text-zinc-500 uppercase">
                  <span>SYSTEM DOMAIN</span>
                  <span className="text-amber-400">{activeNode.shortLabel}</span>
                </div>

                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {activeNode.label}
                </h3>
                <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                  {activeNode.description}
                </p>

                {/* Animated pipeline flow strip */}
                <div className="mt-3 relative border-l-2 border-red-500 pl-2.5 py-1 bg-zinc-950/70 overflow-hidden">
                  {!reducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-amber-400/20 to-transparent"
                      animate={{ left: ["-20%", "120%"] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  <span className="block font-mono text-[8px] tracking-widest text-zinc-500 uppercase">
                    PIPELINE FLOW
                  </span>
                  <span className="font-mono text-[10px] text-zinc-200">
                    {activeNode.pipelineRole}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeNode.technologies.slice(0, 7).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
            <span className="text-zinc-500 uppercase">APPLIED IN:</span>
            <div className="flex flex-wrap gap-1.5">
              {activeNode.relatedProjects.map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 border border-red-500/40 bg-red-500/10 text-red-300"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Interactive Skill Proof-of-Work Matrix */
        <div className="relative z-10 flex-1 flex flex-col justify-between py-3">
          <div className="grid grid-cols-4 gap-1.5">
            {SKILL_GROUPS.map((g, i) => (
              <button
                key={g.category}
                type="button"
                onClick={() => updateManual({ groupIdx: i, skillIdx: 0 })}
                className={`px-2 py-1.5 border font-mono text-[9px] tracking-wider uppercase cursor-pointer transition-colors truncate ${
                  i === current.groupIdx
                    ? "border-sky-400 bg-sky-500/20 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white"
                }`}
              >
                {g.category}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-12 gap-3 my-auto">
            <div className="col-span-5 space-y-1.5">
              {activeGroup.items.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => updateManual({ skillIdx: idx })}
                  className={`w-full text-left px-2.5 py-2 border font-mono text-[10px] cursor-pointer transition-colors ${
                    idx === current.skillIdx
                      ? "border-sky-400 bg-sky-500/15 text-white"
                      : "border-zinc-800 bg-zinc-950/80 text-zinc-400 hover:text-white"
                  }`}
                >
                  <span className="block font-semibold truncate">{item.name}</span>
                  <span className="block text-[9px] text-zinc-500 truncate">
                    {item.depthTag}
                  </span>
                </button>
              ))}
            </div>

            <div className="col-span-7 border border-zinc-800 bg-[#090c14] p-4 flex flex-col justify-between overflow-hidden">
              <motion.div
                key={activeSkill.name}
                initial={reducedMotion ? false : { opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.24 }}
                className="flex flex-col justify-between h-full"
              >
                  <div>
                    <span className="font-mono text-[9px] tracking-widest text-sky-400 uppercase">
                      {activeSkill.depthTag}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {activeSkill.name}
                    </h3>
                    <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
                      {activeSkill.detail}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-zinc-800/70 font-mono text-[10px] text-amber-400 uppercase">
                    {`PROVEN IN: ${activeSkill.appliedIn}`}
                  </div>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-zinc-800/80 pt-2 font-mono text-[9px] tracking-widest text-zinc-500 uppercase">
        <span>32&quot; REFERENCE DISPLAY // 16:10</span>
        <div className="flex-1 max-w-[140px] h-[2px] bg-zinc-800 overflow-hidden">
          <motion.div
            className="h-full bg-amber-400"
            animate={{
              width: `${((clampedStep + 1) / SCROLL_CHAPTERS.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span>SCROLL TO SLIDE TO ULTRAWIDE</span>
      </div>
    </div>
  );
}
