"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  FastForward,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  Monitor,
} from "lucide-react";
import {
  ARCHITECTURE_NODES,
  EXPERIENCE,
  PROJECTS,
  SITE_CONFIG,
  SKILL_GROUPS,
  TIMELINE_ENTRIES,
  ProjectItem,
} from "@/data/portfolio";
import PortalTransitionCurtain from "@/components/ui/PortalTransitionCurtain";
import MobileStudioBackdrop from "./MobileStudioBackdrop";

interface MobileStudioExperienceProps {
  initialIntroDone?: boolean;
  arrivingFromClassic?: boolean;
  transitioningToClassic?: boolean;
  startAtEnd?: boolean;
  onIntroComplete?: () => void;
  onNavigateClassic?: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

const MOBILE_STATIONS = [
  { id: "room", index: "01", label: "STUDIO", accent: "#ef4444" },
  { id: "hero", index: "02", label: "HERO", accent: "#38bdf8" },
  { id: "projects", index: "03", label: "WORK", accent: "#ef4444" },
  { id: "stack", index: "04", label: "STACK", accent: "#f59e0b" },
  { id: "terminal", index: "05", label: "MORE", accent: "#10b981" },
] as const;

const WOOD_SLATS = [0, 1, 2, 3, 4, 5, 6, 7];

export default function MobileStudioExperience({
  initialIntroDone = false,
  arrivingFromClassic = false,
  transitioningToClassic = false,
  startAtEnd = false,
  onIntroComplete,
  onNavigateClassic,
  onSelectProject,
}: MobileStudioExperienceProps) {
  const [introOpen, setIntroOpen] = useState(false);
  const [introDone, setIntroDone] = useState(initialIntroDone);
  const [activeStation, setActiveStation] = useState(startAtEnd ? 4 : 0);
  const [activeExpIdx, setActiveExpIdx] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [monitorMode, setMonitorMode] = useState<"arch" | "skills">("arch");
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const [activeSkillGroupIdx, setActiveSkillGroupIdx] = useState(0);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Sync incoming initialIntroDone change once session check completes
  useEffect(() => {
    if (initialIntroDone) {
      const raf = requestAnimationFrame(() => setIntroDone(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [initialIntroDone]);

  // Architectural glass-door opening animation on fresh load / refresh
  useEffect(() => {
    if (introDone) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = requestAnimationFrame(() => {
        setIntroDone(true);
        onIntroComplete?.();
      });
      return () => cancelAnimationFrame(raf);
    }
    const openTimer = window.setTimeout(() => setIntroOpen(true), 240);
    const doneTimer = window.setTimeout(() => {
      setIntroDone(true);
      onIntroComplete?.();
    }, 1950);
    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
    };
  }, [introDone, onIntroComplete]);

  // Scroll cleanly to Ultrawide section when returning upward from /classic
  useEffect(() => {
    if (!startAtEnd) return;
    const timer = window.setTimeout(() => {
      sectionRefs.current.terminal?.scrollIntoView({ behavior: "auto", block: "center" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [startAtEnd]);

  // Highlight active bottom station pill as visitor scrolls
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = MOBILE_STATIONS.findIndex((s) => s.id === entry.target.id);
            if (idx >= 0) setActiveStation(idx);
          }
        }
      },
      { threshold: 0.35 }
    );

    MOBILE_STATIONS.forEach((s) => {
      const el = sectionRefs.current[s.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const jumpTo = useCallback((id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleSkipIntro = () => {
    setIntroOpen(true);
    setIntroDone(true);
    onIntroComplete?.();
  };

  const activeExp = EXPERIENCE[activeExpIdx] ?? EXPERIENCE[0];
  const expAccents = ["#38bdf8", "#f59e0b", "#10b981"];
  const expAccent = expAccents[activeExpIdx % expAccents.length];
  const selectedProject = PROJECTS[activeProjectIdx] ?? PROJECTS[0];
  const selectedNode = ARCHITECTURE_NODES[activeNodeIdx] ?? ARCHITECTURE_NODES[0];
  const selectedSkillGroup = SKILL_GROUPS[activeSkillGroupIdx] ?? SKILL_GROUPS[0];
  const selectedTimeline = TIMELINE_ENTRIES[activeTimelineIdx] ?? TIMELINE_ENTRIES[0];

  return (
    <div className="relative min-h-screen text-zinc-100 overflow-x-clip pb-24">
      <MobileStudioBackdrop />

      {/* Mobile Smoked-Glass & Honey-Oak Sliding Entrance Gate (plays on entry & refresh) */}
      <AnimatePresence>
        {!introDone && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[110] flex overflow-hidden bg-[#07080d]"
          >
            {/* Warm Canopy Header Strip */}
            <div
              className="absolute top-0 inset-x-0 h-16 z-20 flex flex-col items-center justify-end pb-2.5 border-b border-amber-500/20"
              style={{
                background:
                  "linear-gradient(180deg, #0b0d14 0%, #1c140e 72%, #593a24 100%)",
                boxShadow: "0 12px 45px rgba(255, 174, 99, 0.22)",
              }}
            >
              <span className="font-mono text-[9px] tracking-[0.34em] text-amber-200/90 uppercase">
                ZAID.LAB // DARK STUDIO
              </span>
            </div>

            {/* Warm Center Reveal Glow behind parting doors */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
              style={{
                background:
                  "radial-gradient(circle at 50% 44%, rgba(56,189,248,0.22) 0%, rgba(217,140,70,0.16) 40%, #06070c 78%)",
              }}
            >
              <span className="font-mono text-[10px] tracking-[0.28em] text-sky-300 uppercase">
                ENTERING STUDIO
              </span>
              <div className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white">
                ZAID<span className="text-red-500">.</span>
              </div>
            </div>

            {/* Left Sliding Smoked-Glass Door */}
            <motion.div
              animate={{ x: introOpen ? "-102%" : "0%" }}
              transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-1/2 h-full border-r-2 border-zinc-900 overflow-hidden"
              style={{
                background:
                  "repeating-linear-gradient(90deg, rgba(16,22,32,0.88) 0px, rgba(16,22,32,0.88) 12px, rgba(28,38,52,0.72) 12px, rgba(28,38,52,0.72) 15px)",
              }}
            >
              {/* Honey-Oak Side Panel Accent */}
              <div
                className="absolute inset-y-0 left-0 w-7 border-r border-black/60"
                style={{
                  background:
                    "linear-gradient(180deg, #5e3b22 0%, #8c5a35 45%, #3d2616 100%)",
                }}
              />
              {/* Steel Horizontal Muntins */}
              <div className="absolute inset-x-0 top-1/3 h-1 bg-zinc-950/90" />
              <div className="absolute inset-x-0 top-2/3 h-1 bg-zinc-950/90" />
              {/* Tall Brushed-Brass Pull Handle */}
              <div
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-1.5 h-28 rounded-full"
                style={{
                  background: "linear-gradient(180deg, #d7b27d, #8d6435, #c99d66)",
                  boxShadow: "0 0 12px rgba(215,178,125,0.45)",
                }}
              />
            </motion.div>

            {/* Right Sliding Smoked-Glass Door */}
            <motion.div
              animate={{ x: introOpen ? "102%" : "0%" }}
              transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-1/2 h-full border-l-2 border-zinc-900 overflow-hidden"
              style={{
                background:
                  "repeating-linear-gradient(90deg, rgba(16,22,32,0.88) 0px, rgba(16,22,32,0.88) 12px, rgba(28,38,52,0.72) 12px, rgba(28,38,52,0.72) 15px)",
              }}
            >
              <div
                className="absolute inset-y-0 right-0 w-7 border-l border-black/60"
                style={{
                  background:
                    "linear-gradient(180deg, #5e3b22 0%, #8c5a35 45%, #3d2616 100%)",
                }}
              />
              <div className="absolute inset-x-0 top-1/3 h-1 bg-zinc-950/90" />
              <div className="absolute inset-x-0 top-2/3 h-1 bg-zinc-950/90" />
              <div
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-1.5 h-28 rounded-full"
                style={{
                  background: "linear-gradient(180deg, #d7b27d, #8d6435, #c99d66)",
                  boxShadow: "0 0 12px rgba(215,178,125,0.45)",
                }}
              />
            </motion.div>

            <button
              type="button"
              onClick={handleSkipIntro}
              className="absolute bottom-6 right-5 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-700 bg-black/80 font-mono text-[10px] tracking-widest uppercase text-zinc-200 cursor-pointer"
            >
              SKIP
              <FastForward className="w-3 h-3 text-sky-400" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smooth Iris Portal Curtain */}
      <PortalTransitionCurtain
        active={transitioningToClassic || arrivingFromClassic}
        tone={transitioningToClassic ? "to-classic" : "to-studio"}
      />

      {/* Sticky Glass Top Bar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#06070ce6] backdrop-blur-sm px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: MOBILE_STATIONS[activeStation]?.accent ?? "#38bdf8" }}
          />
          <span className="text-white font-semibold">ZAID.LAB // STUDIO</span>
        </div>

        <button
          type="button"
          onClick={onNavigateClassic}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-zinc-700/90 bg-zinc-950/90 font-mono text-[10px] uppercase tracking-wider text-zinc-200 cursor-pointer"
        >
          <Monitor className="w-3 h-3 text-sky-400" />
          Classic
        </button>
      </header>

      <main className="relative z-10 px-4 pt-5 space-y-8">
        {/* === 01 // INTERACTIVE MINIATURE STUDIO STAGE === */}
        <section
          id="room"
          ref={(el) => {
            sectionRefs.current.room = el;
          }}
          className="scroll-mt-20 space-y-4"
        >
          <div className="space-y-1">
            <span className="font-mono text-[10px] tracking-[0.26em] text-sky-400 uppercase">
              INTERACTIVE ENGINEERING STUDIO
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white leading-tight">
              ZAID AZEEMULLA<span className="text-red-500">.</span>
            </h1>
            <p className="text-xs text-zinc-400">
              Tap any studio screen below to focus directly, or scroll to tour.
            </p>
          </div>

          {/* Architectural Miniature Studio Wall (walnut slats + beam + 4 clickable displays) */}
          <div className="relative border border-zinc-800/90 bg-[#090b12] rounded-sm overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            {/* Walnut Acoustic Slat Back Walls */}
            <div className="absolute inset-x-0 top-0 bottom-12 flex justify-between px-1.5 pointer-events-none opacity-65">
              <div className="flex gap-1.5">
                {WOOD_SLATS.slice(0, 4).map((i) => (
                  <div
                    key={i}
                    className="w-2.5 h-full"
                    style={{
                      background:
                        "linear-gradient(180deg, #3c2618 0%, #865634 48%, #261810 100%)",
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                {WOOD_SLATS.slice(4).map((i) => (
                  <div
                    key={i}
                    className="w-2.5 h-full"
                    style={{
                      background:
                        "linear-gradient(180deg, #3c2618 0%, #865634 48%, #261810 100%)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Volumetric Projector Beam Cone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-48 h-28 opacity-45"
              style={{
                background:
                  "linear-gradient(180deg, rgba(125,211,252,0.55) 0%, rgba(56,189,248,0.08) 70%, transparent 100%)",
                clipPath: "polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)",
              }}
            />

            {/* Ceiling Projector Node */}
            <div className="relative z-10 flex justify-center pt-2.5">
              <div className="w-10 h-2.5 rounded-sm bg-zinc-200 shadow-[0_0_14px_rgba(125,211,252,0.65)]" />
            </div>

            {/* 4 Tappable Studio Screens inside the Room */}
            <div className="relative z-10 px-3 pt-4 pb-5 space-y-3">
              {/* Center Hero Projection Wall */}
              <button
                type="button"
                onClick={() => jumpTo("hero")}
                className="w-full p-2 border-2 border-zinc-200/80 bg-[#070a12]/95 shadow-[0_0_24px_rgba(56,189,248,0.28)] flex items-center gap-3 text-left cursor-pointer active:scale-[0.98] transition-transform"
              >
                <div className="w-11 h-11 shrink-0 border border-zinc-700 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/zaid-portrait.webp"
                    alt="Zaid Azeemulla"
                    className="w-full h-full object-cover object-[16%_8%]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[8.5px] tracking-widest text-sky-400 uppercase">
                    02 // PROJECTOR HERO
                  </span>
                  <span className="block font-display text-sm font-bold text-white truncate">
                    Zaid Azeemulla
                  </span>
                  <span className="block font-mono text-[9px] text-zinc-400 truncate">
                    SWE @ Capgemini · IEEE 2026
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-sky-400 shrink-0" />
              </button>

              {/* Lower Studio Row: OLED TV + Dual Desk Monitors */}
              <div className="grid grid-cols-12 gap-2">
                <button
                  type="button"
                  onClick={() => jumpTo("projects")}
                  className="col-span-5 p-2 border border-zinc-200/75 bg-[#090c14]/95 shadow-[0_0_16px_rgba(239,68,68,0.28)] text-left cursor-pointer active:scale-[0.97] transition-transform"
                >
                  <span className="block font-mono text-[8px] text-red-400 uppercase">
                    03 // OLED TV
                  </span>
                  <span className="block font-display text-[11px] font-bold text-white mt-0.5 truncate">
                    Projects
                  </span>
                  <span className="block font-mono text-[8px] text-zinc-400 mt-0.5">
                    6 Cases →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => jumpTo("stack")}
                  className="col-span-3 p-2 border border-zinc-200/75 bg-[#090c14]/95 shadow-[0_0_14px_rgba(245,158,11,0.25)] text-left cursor-pointer active:scale-[0.97] transition-transform"
                >
                  <span className="block font-mono text-[7.5px] text-amber-400 uppercase">
                    04 //
                  </span>
                  <span className="block font-display text-[10.5px] font-bold text-white mt-0.5 truncate">
                    Stack
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => jumpTo("terminal")}
                  className="col-span-4 p-2 border border-zinc-200/75 bg-[#090c14]/95 shadow-[0_0_14px_rgba(16,185,129,0.25)] text-left cursor-pointer active:scale-[0.97] transition-transform"
                >
                  <span className="block font-mono text-[7.5px] text-emerald-400 uppercase">
                    05 // 21:9
                  </span>
                  <span className="block font-display text-[10.5px] font-bold text-white mt-0.5 truncate">
                    Contact
                  </span>
                </button>
              </div>
            </div>

            {/* Warm Walnut Studio Floor Shelf Edge */}
            <div
              className="h-3 border-t border-amber-500/25"
              style={{
                background:
                  "linear-gradient(90deg, #1b1410 0%, #5c3a22 35%, #2b1f19 65%, #161820 100%)",
              }}
            />
          </div>
        </section>

        {/* === 02 // PROJECTION WALL BEZEL — HERO PROFILE & EXPERIENCE === */}
        <section
          id="hero"
          ref={(el) => {
            sectionRefs.current.hero = el;
          }}
          className="scroll-mt-20"
        >
          <div className="relative p-1.5 rounded-sm bg-gradient-to-br from-zinc-200/80 via-zinc-400/40 to-zinc-600/70 shadow-[0_0_40px_rgba(56,189,248,0.16)]">
            <div className="bg-[#070a11] p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 font-mono text-[9.5px] tracking-widest uppercase">
                <span className="text-sky-400">02 // PROJECTION WALL</span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <MapPin className="w-3 h-3 text-red-400" />
                  {SITE_CONFIG.location}
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 border border-zinc-700 bg-zinc-950 overflow-hidden shadow-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/zaid-portrait.webp"
                    alt="Zaid Azeemulla"
                    className="w-full h-full object-cover object-[16%_8%]"
                  />
                </div>
                <span className="mt-2.5 font-mono text-[9.5px] tracking-[0.22em] text-sky-400 uppercase">
                  SOFTWARE ENGINEER // AI SYSTEMS
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                  {SITE_CONFIG.fullName}
                </h2>
                <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                  {SITE_CONFIG.aboutBio}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-1.5 border-y border-zinc-800/80 py-2.5 font-mono text-[10px] text-zinc-300">
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>Accepted IEEE Paper — ICONAT 2026</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{`${SITE_CONFIG.education.degree} (2022–2026)`}</span>
                </div>
              </div>

              {/* Experience Switcher */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {EXPERIENCE.map((exp, idx) => {
                    const selected = idx === activeExpIdx;
                    const col = expAccents[idx % expAccents.length];
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => setActiveExpIdx(idx)}
                        style={
                          selected
                            ? { borderColor: col, backgroundColor: `${col}20` }
                            : undefined
                        }
                        className={`px-2 py-2 border text-left cursor-pointer ${
                          selected
                            ? "text-white"
                            : "border-zinc-800 bg-zinc-950/70 text-zinc-400"
                        }`}
                      >
                        <span className="block font-display text-[11px] font-bold truncate">
                          {exp.organization}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <motion.div
                  key={activeExp.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border border-zinc-800 bg-[#0b0f18] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[9.5px]">
                    <span style={{ color: expAccent }}>{activeExp.period}</span>
                    <span className="text-amber-400 truncate">{activeExp.impactMetric}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    {`${activeExp.role} — ${activeExp.organization}`}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {activeExp.summary}
                  </p>
                </motion.div>
              </div>

              <a
                href={SITE_CONFIG.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-black font-mono text-[10.5px] font-semibold tracking-widest uppercase"
              >
                <FileText className="w-3.5 h-3.5" />
                OPEN RESUME (PDF)
              </a>
            </div>
          </div>
        </section>

        {/* === 03 // OLED TV BEZEL — PROJECTS & RESEARCH === */}
        <section
          id="projects"
          ref={(el) => {
            sectionRefs.current.projects = el;
          }}
          className="scroll-mt-20"
        >
          <div className="relative p-1.5 rounded-sm bg-gradient-to-br from-zinc-100/85 via-zinc-300/45 to-zinc-500/75 shadow-[0_0_38px_rgba(239,68,68,0.16)]">
            <div className="bg-[#080a10] p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 font-mono text-[9.5px] tracking-widest uppercase">
                <span className="text-red-400">03 // OLED TELEVISION</span>
                <span className="text-zinc-400">
                  {`0${activeProjectIdx + 1} / 0${PROJECTS.length}`}
                </span>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {PROJECTS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProjectIdx(idx)}
                    style={
                      idx === activeProjectIdx
                        ? {
                            borderColor: p.accentColor,
                            backgroundColor: `${p.accentColor}22`,
                          }
                        : undefined
                    }
                    className={`px-2.5 py-1 border font-mono text-[9.5px] uppercase shrink-0 cursor-pointer ${
                      idx === activeProjectIdx
                        ? "text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    {`${p.index} ${p.title.split(" ")[0]}`}
                  </button>
                ))}
              </div>

              <motion.div
                key={selectedProject.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.28 }}
                className="border border-zinc-800 bg-black overflow-hidden"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProject.imageSrc}
                    alt={selectedProject.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <span
                    className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-black/85 border font-mono text-[9px] uppercase"
                    style={{
                      borderColor: selectedProject.accentColor,
                      color: selectedProject.accentColor,
                    }}
                  >
                    {selectedProject.category}
                  </span>
                </div>

                <div className="p-3.5 space-y-2.5">
                  <h3 className="font-display text-xl font-bold text-white">
                    {selectedProject.title}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {selectedProject.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.stack.slice(0, 5).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 font-mono text-[9.5px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectProject(selectedProject)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 border font-mono text-[10px] uppercase tracking-widest text-white cursor-pointer"
                      style={{
                        borderColor: selectedProject.accentColor,
                        backgroundColor: `${selectedProject.accentColor}26`,
                      }}
                    >
                      FULL DOSSIER <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() =>
                        setActiveProjectIdx(
                          (activeProjectIdx - 1 + PROJECTS.length) % PROJECTS.length
                        )
                      }
                      className="p-2 border border-zinc-800 text-zinc-200 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() =>
                        setActiveProjectIdx((activeProjectIdx + 1) % PROJECTS.length)
                      }
                      className="p-2 border border-zinc-800 text-zinc-200 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          {/* Tiny Credenza Walnut Accent Bar under TV */}
          <div
            className="mx-auto w-[88%] h-2 rounded-b-sm"
            style={{
              background: "linear-gradient(90deg, #2d1b11, #6b4428, #2d1b11)",
            }}
          />
        </section>

        {/* === 04 // REFERENCE MONITOR BEZEL — AI ARCHITECTURE & STACK === */}
        <section
          id="stack"
          ref={(el) => {
            sectionRefs.current.stack = el;
          }}
          className="scroll-mt-20"
        >
          <div className="p-1.5 rounded-sm bg-gradient-to-br from-zinc-200/80 via-zinc-400/35 to-zinc-600/70 shadow-[0_0_32px_rgba(245,158,11,0.14)]">
            <div className="bg-[#080a10] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 gap-2">
                <span className="font-mono text-[9.5px] tracking-widest text-amber-400 uppercase">
                  04 // DESK MONITOR
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setMonitorMode("arch")}
                    className={`px-2 py-1 border font-mono text-[9px] uppercase cursor-pointer ${
                      monitorMode === "arch"
                        ? "border-amber-400 bg-amber-500/20 text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    ARCH
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonitorMode("skills")}
                    className={`px-2 py-1 border font-mono text-[9px] uppercase cursor-pointer ${
                      monitorMode === "skills"
                        ? "border-sky-400 bg-sky-500/20 text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    DEPTH
                  </button>
                </div>
              </div>

              {monitorMode === "arch" ? (
                <div className="space-y-3">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {ARCHITECTURE_NODES.map((n, i) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setActiveNodeIdx(i)}
                        className={`px-2.5 py-1 border font-mono text-[9.5px] uppercase shrink-0 cursor-pointer ${
                          i === activeNodeIdx
                            ? "border-amber-400 bg-amber-500/20 text-white"
                            : "border-zinc-800 text-zinc-400"
                        }`}
                      >
                        {n.label}
                      </button>
                    ))}
                  </div>
                  <div className="border border-zinc-800 bg-[#0b0e16] p-3.5 space-y-2">
                    <div className="flex items-center gap-2 font-mono text-[9.5px] text-amber-400 uppercase">
                      <Layers className="w-3.5 h-3.5" />
                      {selectedNode.pipelineRole}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {selectedNode.label}
                    </h3>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {selectedNode.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedNode.technologies.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 font-mono text-[9.5px] text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {SKILL_GROUPS.map((g, i) => (
                      <button
                        key={g.category}
                        type="button"
                        onClick={() => setActiveSkillGroupIdx(i)}
                        className={`px-2.5 py-1 border font-mono text-[9.5px] uppercase shrink-0 cursor-pointer ${
                          i === activeSkillGroupIdx
                            ? "border-sky-400 bg-sky-500/20 text-white"
                            : "border-zinc-800 text-zinc-400"
                        }`}
                      >
                        {g.category}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {selectedSkillGroup.items.map((item) => (
                      <div
                        key={item.name}
                        className="border border-zinc-800 bg-[#0b0e16] p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono">
                          <span className="text-xs text-white font-semibold">
                            {item.name}
                          </span>
                          <span className="text-[9px] text-amber-400 uppercase">
                            {item.depthTag}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Monitor Stand Stem */}
          <div className="mx-auto w-6 h-3 bg-zinc-300/75" />
          <div className="mx-auto w-24 h-1.5 bg-zinc-400/80 rounded-b-sm" />
        </section>

        {/* === 05 // ULTRAWIDE BEZEL — TIMELINE & CONTACT + CLASSIC PORTAL === */}
        <section
          id="terminal"
          ref={(el) => {
            sectionRefs.current.terminal = el;
          }}
          className="scroll-mt-20 space-y-4"
        >
          <div className="p-1.5 rounded-sm bg-gradient-to-br from-zinc-200/80 via-zinc-400/35 to-zinc-600/70 shadow-[0_0_32px_rgba(16,185,129,0.14)]">
            <div className="bg-[#070a0f] p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 font-mono text-[9.5px] tracking-widest uppercase">
                <span className="text-emerald-400">05 // ULTRAWIDE 21:9</span>
                <span className="text-zinc-400">
                  {`0${activeTimelineIdx + 1} / 0${TIMELINE_ENTRIES.length}`}
                </span>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {TIMELINE_ENTRIES.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTimelineIdx(i)}
                    className={`px-2 py-1 border font-mono text-[9px] uppercase shrink-0 cursor-pointer ${
                      i === activeTimelineIdx
                        ? "border-emerald-400 bg-emerald-500/20 text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    {t.period}
                  </button>
                ))}
              </div>

              <div className="border border-zinc-800 bg-[#0b1016] p-3.5 space-y-1.5">
                <span className="font-mono text-[9px] text-emerald-400 uppercase">
                  {`${selectedTimeline.period} // ${selectedTimeline.type}`}
                </span>
                <h3 className="font-display text-base font-bold text-white">
                  {selectedTimeline.title}
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {selectedTimeline.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={SITE_CONFIG.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 border border-zinc-700 bg-zinc-950 font-mono text-[10px] uppercase text-center text-white"
                >
                  GitHub
                </a>
                <a
                  href={SITE_CONFIG.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 border border-zinc-700 bg-zinc-950 font-mono text-[10px] uppercase text-center text-white"
                >
                  LinkedIn
                </a>
                <a
                  href={SITE_CONFIG.links.email}
                  className="px-3 py-2.5 border border-zinc-700 bg-zinc-950 font-mono text-[10px] uppercase text-center text-white"
                >
                  Email
                </a>
                <a
                  href={SITE_CONFIG.links.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 bg-white text-black font-mono text-[10px] uppercase font-semibold text-center"
                >
                  Resume PDF
                </a>
              </div>
            </div>
          </div>

          {/* Seamless Portal Card to Classic Portfolio */}
          <button
            type="button"
            onClick={onNavigateClassic}
            className="w-full p-4 border border-emerald-500/40 bg-[#080d10]/90 flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div>
              <span className="block font-mono text-[9.5px] tracking-widest text-emerald-400 uppercase">
                CONTINUE EXPERIENCE
              </span>
              <span className="block font-display text-base font-bold text-white mt-0.5">
                Enter Classic Neural Portfolio
              </span>
            </div>
            <ArrowDown className="w-5 h-5 text-emerald-400 shrink-0" />
          </button>
        </section>
      </main>

      {/* Bottom Sticky Glass Station Rail */}
      <nav
        aria-label="Mobile Studio Stations"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-md border border-zinc-800/90 bg-[#06070ce6] backdrop-blur-sm px-2 py-2 flex items-center justify-between gap-1 shadow-2xl"
      >
        {MOBILE_STATIONS.map((st, idx) => {
          const active = idx === activeStation;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => jumpTo(st.id)}
              style={
                active
                  ? { borderColor: st.accent, backgroundColor: `${st.accent}22` }
                  : undefined
              }
              className={`flex-1 py-1.5 border font-mono text-[9px] tracking-wider uppercase cursor-pointer transition-colors ${
                active ? "text-white" : "border-transparent text-zinc-400"
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
