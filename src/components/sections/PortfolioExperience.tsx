"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Mail,
} from "lucide-react";

import {
  SITE_CONFIG,
  EXPERIENCE,
  ARCHITECTURE_NODES,
  SKILL_GROUPS,
  TIMELINE_ENTRIES,
  ProjectItem,
  ArchitectureNode,
  SkillItem,
} from "@/data/portfolio";
import IntroSequence from "./IntroSequence";
import ProjectFilmstrip from "./ProjectFilmstrip";
import FloatingNav from "@/components/ui/FloatingNav";
import CustomCursor from "@/components/ui/CustomCursor";
import MagneticButton from "@/components/ui/MagneticButton";
import ProjectModal from "@/components/ui/ProjectModal";
import PixelPortrait from "@/components/ui/PixelPortrait";
import PortalTransitionCurtain from "@/components/ui/PortalTransitionCurtain";
import {
  consumePendingArrival,
  markStudioIntroSeen,
  setPendingArrival,
} from "@/components/studio/studioTransition";

const MasterScene = dynamic(() => import("@/components/three/MasterScene"), {
  ssr: false,
});

const ArchitectureScene = dynamic(
  () => import("@/components/three/ArchitectureScene"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[420px] md:h-[520px] border border-zinc-800 bg-[#050508] flex items-center justify-center font-mono text-xs text-zinc-500">
        INITIALIZING 3D ECOSYSTEM...
      </div>
    ),
  }
);

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_ITEMS = [
  "IEEE ICONAT 2026",
  "QUANTIZED LLM INFERENCE",
  "CAPGEMINI BUDDY BOT",
  "LANGGRAPH & AGENTIC AI",
  "GEOSPATIAL VISION",
  "PLAYWRIGHT AUTOMATION",
  "FAISS & RAG PIPELINES",
  "NEXT.JS + THREE.JS + GLSL",
];

export default function PortfolioExperience() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineTrackRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef<HTMLSpanElement>(null);
  const scrollProgressRef = useRef(0);
  const pullBackRef = useRef(0);
  const returnTriggeredRef = useRef(false);
  const returnTimerRef = useRef<number | null>(null);

  const [introLighting, setIntroLighting] = useState(true);
  const [introDone, setIntroDone] = useState(true);
  const [arrivingFromStudio, setArrivingFromStudio] = useState(false);
  const [returningToStudio, setReturningToStudio] = useState(false);
  const [pullBackPct, setPullBackPct] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeNode, setActiveNode] = useState<ArchitectureNode>(ARCHITECTURE_NODES[0]);
  const [activeExpIndex, setActiveExpIndex] = useState(0);
  const [activeSkillGroup, setActiveSkillGroup] = useState<string>("ALL");
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(SKILL_GROUPS[0].items[0]);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);

  const triggerReturnToStudio = useCallback(
    (mode: "to-studio-end" | "to-studio-wide") => {
      if (returnTriggeredRef.current) return;
      returnTriggeredRef.current = true;
      markStudioIntroSeen();
      setPendingArrival(mode);
      setReturningToStudio(true);
      returnTimerRef.current = window.setTimeout(() => {
        router.push("/");
      }, 420);
    },
    [router]
  );

  useEffect(() => {
    router.prefetch("/");
    const arrival = consumePendingArrival();
    let arriveTimer: number | null = null;

    if (arrival === "to-classic") {
      const raf = requestAnimationFrame(() => {
        setArrivingFromStudio(true);
        arriveTimer = window.setTimeout(() => {
          setArrivingFromStudio(false);
        }, 90);
      });
      return () => {
        cancelAnimationFrame(raf);
        if (arriveTimer !== null) window.clearTimeout(arriveTimer);
      };
    }
  }, [router]);

  useEffect(() => {
    const mountTime = performance.now();
    const WHEEL_THRESHOLD = 280;
    const TOUCH_THRESHOLD = 140;
    let decayTimer: number | null = null;
    let touchStartY = 0;

    const resetDecay = () => {
      if (decayTimer !== null) window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        if (!returnTriggeredRef.current) {
          pullBackRef.current = 0;
          setPullBackPct(0);
        }
      }, 650);
    };

    const addPullEnergy = (amount: number, threshold: number) => {
      if (returnTriggeredRef.current) return;
      pullBackRef.current = Math.min(threshold, pullBackRef.current + amount);
      setPullBackPct(Math.round((pullBackRef.current / threshold) * 100));
      if (pullBackRef.current >= threshold) {
        triggerReturnToStudio("to-studio-end");
      } else {
        resetDecay();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (performance.now() - mountTime < 850) return;
      if (window.scrollY <= 3 && e.deltaY < 0) {
        addPullEnergy(Math.abs(e.deltaY), WHEEL_THRESHOLD);
      } else if (e.deltaY > 10 && pullBackRef.current > 0) {
        pullBackRef.current = 0;
        setPullBackPct(0);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (performance.now() - mountTime < 850) return;
      const curY = e.touches[0]?.clientY ?? 0;
      const dy = curY - touchStartY;
      if (window.scrollY <= 3 && dy > 24) {
        addPullEnergy(dy * 0.65, TOUCH_THRESHOLD);
        touchStartY = curY;
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      if (decayTimer !== null) window.clearTimeout(decayTimer);
      if (returnTimerRef.current !== null) window.clearTimeout(returnTimerRef.current);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [triggerReturnToStudio]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      duration: reduced ? 0.1 : 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduced,
    });

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      scrollProgressRef.current = progress;
      if (depthRef.current) {
        depthRef.current.textContent = `DEPTH: ${String(Math.round(progress * 100)).padStart(3, "0")}%`;
      }
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const stepTimeline = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(TIMELINE_ENTRIES.length - 1, nextIdx));
    setActiveTimelineIdx(clamped);
    if (timelineTrackRef.current) {
      const child = timelineTrackRef.current.children[clamped] as HTMLElement | undefined;
      child?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  };

  const visibleSkillGroups =
    activeSkillGroup === "ALL"
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.category === activeSkillGroup);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-[#040406] text-zinc-100">
      <IntroSequence
        onLightingReveal={() => setIntroLighting(true)}
        onComplete={() => setIntroDone(true)}
      />

      <MasterScene scrollProgressRef={scrollProgressRef} introReady={introLighting} />

      <div className="cinematic-vignette" />
      <div className="film-grain" />

      <CustomCursor />
      <FloatingNav
        visible={introDone}
        onOpenStudio={() => triggerReturnToStudio("to-studio-wide")}
      />

      {/* Scroll-Up Portal Banner to Return to 3D Studio */}
      {pullBackPct > 0 && !returningToStudio && (
        <div className="fixed inset-x-0 top-20 z-[60] flex justify-center px-4 pointer-events-none">
          <div className="border border-sky-500/60 bg-[#06070aeb] px-5 py-2.5 flex items-center gap-3.5 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-widest text-sky-300 uppercase">
                {`↑ RETURNING TO 3D STUDIO (${pullBackPct}%)`}
              </div>
              <div className="w-48 h-[2px] bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-[width] duration-75"
                  style={{ width: `${pullBackPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smooth Iris Portal Curtain (arriving <- Studio or returning -> Studio) */}
      <PortalTransitionCurtain
        active={arrivingFromStudio || returningToStudio}
        tone={returningToStudio ? "to-studio" : "to-classic"}
      />

      {/* Persistent Corner Telemetry (top-right avoids bottom HUD overlap) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: introDone ? 1 : 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-6 right-6 z-40 hidden lg:flex flex-col items-end text-right gap-1 font-mono text-[10px] tracking-widest text-zinc-500 uppercase pointer-events-none"
      >
        <div className="flex items-center gap-2">
          <span className="text-zinc-300">{"ZAID.LAB // ACTIVE"}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <span ref={depthRef}>DEPTH: 000%</span>
        <span className="text-[9px] text-sky-400/70">{"↑ SCROLL UP AT TOP: STUDIO"}</span>
      </motion.div>

      <main className="relative z-20">
        {/* SECTION 01 — CINEMATIC INTRODUCTION */}
        <section
          id="home"
          className="relative min-h-[100dvh] flex flex-col justify-between px-4 sm:px-6 md:px-14 lg:px-20 pt-20 sm:pt-28 pb-8 md:pb-10"
        >
          <div className="flex justify-between items-center font-mono text-[10px] sm:text-[11px] tracking-widest text-zinc-500 uppercase">
            <span>{"01 // SYSTEM ENTRY"}</span>
            <span className="hidden sm:inline lg:hidden text-zinc-400">
              {"BENGALURU // AI & SYSTEMS"}
            </span>
          </div>

          <div className="relative max-w-7xl w-full mx-auto my-auto flex items-center justify-between gap-8 lg:gap-12">
            <div className="max-w-3xl relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 28, clipPath: "inset(0 0 100% 0)" }}
                animate={
                  introDone
                    ? { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }
                    : {}
                }
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="font-display text-6xl sm:text-8xl md:text-[9.5rem] font-extrabold tracking-tighter text-white leading-[0.88] drop-shadow-[0_0_45px_rgba(220,38,38,0.18)]">
                  ZAID<span className="text-red-600">.</span>
                </h1>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={introDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 sm:mt-6 font-display text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-zinc-100 max-w-3xl leading-[1.08]"
              >
                {SITE_CONFIG.headline}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={introDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.85, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3 sm:mt-5 font-mono text-[11px] sm:text-sm tracking-wider text-zinc-400 uppercase"
              >
                {SITE_CONFIG.subheadline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={introDone ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.85, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4"
              >
                <MagneticButton href="#projects" className="w-full sm:w-auto">
                  <span
                    data-cursor="EXPLORE"
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-3 px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white font-mono text-xs tracking-widest uppercase transition-colors shadow-[0_0_30px_rgba(220,38,38,0.35)]"
                  >
                    EXPLORE MY WORK
                    <ArrowDown className="w-4 h-4" />
                  </span>
                </MagneticButton>

                <MagneticButton href="#contact" className="w-full sm:w-auto">
                  <span
                    data-cursor="CONNECT"
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-3 px-6 py-3.5 border border-zinc-700 hover:border-white bg-black/55 backdrop-blur-sm text-zinc-200 hover:text-white font-mono text-xs tracking-widest uppercase transition-colors"
                  >
                    INITIATE CONTACT
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </MagneticButton>
              </motion.div>

              {/* Recruiter High-Signal Snapshot Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={introDone ? { opacity: 1 } : {}}
                transition={{ duration: 0.8, delay: 0.45 }}
                className="mt-10 pt-5 border-t border-zinc-800/70 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[10px] tracking-widest uppercase max-w-3xl"
              >
                <div>
                  <span className="text-red-400 block">CURRENT ROLE</span>
                  <span className="text-zinc-200">SWE @ CAPGEMINI</span>
                </div>
                <div>
                  <span className="text-sky-400 block">CONFERENCE PAPER</span>
                  <span className="text-zinc-200">ICONAT 2026 (ACCEPTED)</span>
                </div>
                <div>
                  <span className="text-amber-400 block">EDUCATION</span>
                  <span className="text-zinc-200">B.E. CSE // NMIT</span>
                </div>
                <div>
                  <span className="text-emerald-400 block">FOCUS</span>
                  <span className="text-zinc-200">AI TOOLING &amp; FULL-STACK</span>
                </div>
              </motion.div>
            </div>

            {/* Portrait vertically centered right beside Hero typography */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={introDone ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.35 }}
              className="hidden md:flex items-center justify-end shrink-0 relative z-10"
            >
              <PixelPortrait />
            </motion.div>
          </div>

          <div className="relative z-20 flex items-center justify-between font-mono text-[9px] sm:text-[10px] tracking-widest text-zinc-500 uppercase">
            <span className="hidden sm:inline">MOVE CURSOR TO DISTORT FIELD</span>
            <span className="sm:hidden">TOUCH &amp; SCROLL TO EXPLORE</span>
            <span className="flex items-center gap-2 text-zinc-400">
              SCROLL TO DIVE <ArrowDown className="w-3 h-3 animate-bounce" />
            </span>
          </div>
        </section>

        {/* SECTION 02 — THE IMMERSIVE TRANSITION */}
        <section className="relative h-[44vh] md:h-[75vh] flex items-center justify-center px-6 pointer-events-none">
          <div className="gsap-reveal text-center max-w-3xl">
            <span className="font-mono text-[11px] tracking-[0.32em] text-red-500 uppercase">
              {"02 // APERTURE TRANSITION"}
            </span>
            <p className="mt-4 font-display text-3xl sm:text-5xl font-medium tracking-tight text-white/90 leading-[1.1]">
              From quantized inference research to autonomous production tooling.
            </p>
          </div>
        </section>

        {/* KINETIC VELOCITY MARQUEE */}
        <div className="relative z-20 border-y border-zinc-800/80 bg-black/75 backdrop-blur-md py-3.5 overflow-hidden">
          <div className="kinetic-track flex items-center gap-10 font-mono text-[11px] tracking-[0.22em] text-zinc-400 uppercase">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => {
              const colors = ["text-zinc-100", "text-sky-400", "text-red-400", "text-amber-400"];
              return (
                <span key={`${item}-${i}`} className="flex items-center gap-10 whitespace-nowrap">
                  <span className={colors[i % colors.length]}>
                    {item}
                  </span>
                  <span className="text-zinc-700">/</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* SECTION 03 — ABOUT / BORDERLESS EDITORIAL SPREAD */}
        <section
          id="about"
          className="relative py-20 md:min-h-screen md:py-24 flex items-center px-4 sm:px-6 md:px-14 lg:px-20 bg-gradient-to-r from-[#040406]/95 via-[#040406]/82 to-transparent"
        >
          <div className="max-w-2xl gsap-reveal">
            <span className="font-mono text-[11px] tracking-[0.25em] text-sky-400 uppercase">
              {"03 // ENGINEER PROFILE"}
            </span>

            <h2 className="mt-4 font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[0.95]">
              {SITE_CONFIG.aboutHeadline}
            </h2>

            <p className="mt-6 text-zinc-300 text-base sm:text-lg leading-relaxed max-w-xl">
              Working at the intersection of enterprise AI tooling, resilient automation backends, and empirical LLM research—turning complex architectures into crisp, fault-tolerant software.
            </p>

            {/* Minimal Typographic Track Accordion */}
            <div className="mt-10 border-t border-zinc-800/80 divide-y divide-zinc-800/70">
              {EXPERIENCE.map((item, idx) => {
                const isOpen = activeExpIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-cursor="EXPAND"
                    onClick={() => setActiveExpIndex(idx)}
                    className="w-full text-left py-4 group cursor-pointer focus:outline-none"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            isOpen ? "bg-sky-400" : "bg-zinc-700 group-hover:bg-zinc-400"
                          }`}
                        />
                        <span
                          className={`font-display text-lg sm:text-xl font-bold transition-colors ${
                            isOpen ? "text-white" : "text-zinc-400 group-hover:text-zinc-200"
                          }`}
                        >
                          {item.organization}
                        </span>
                        <span className="font-mono text-[11px] text-red-400 uppercase">
                          {item.role}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] tracking-widest text-zinc-500">
                        {item.period}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-3 pl-4 border-l border-sky-400/70 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                            {item.summary}
                          </p>
                          <div className="mt-3 pl-4 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] tracking-widest text-amber-400 uppercase">
                              {item.impactMetric}
                            </span>
                            {item.stack.map((tech) => (
                              <span
                                key={tech}
                                className="px-2 py-0.5 bg-zinc-950/90 border border-zinc-800 font-mono text-[10px] text-zinc-400"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 04 — HORIZONTAL SCROLL-DRIVEN PARALLAX FILMSTRIP */}
        <ProjectFilmstrip onSelectProject={setSelectedProject} />

        {/* SECTION 05 — INTERACTIVE 3D ARCHITECTURE */}
        <section
          id="architecture"
          className="relative px-6 md:px-14 lg:px-20 py-28 bg-[#040406]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="gsap-reveal mb-12">
              <span className="font-mono text-[11px] tracking-widest text-sky-400 uppercase">
                {"05 // INTERACTIVE 3D ARCHITECTURE"}
              </span>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
                AI &amp; ENGINEERING ECOSYSTEM.
              </h2>
              <p className="mt-2 font-mono text-xs text-zinc-400 uppercase tracking-wider">
                Click any node to trace LLM orchestration, quantization, deep learning, vision, and backend pipelines.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7">
                <ArchitectureScene
                  selectedId={activeNode.id}
                  onSelect={(node) => setActiveNode(node)}
                />
              </div>

              <div className="lg:col-span-5 border border-zinc-800/90 bg-[#08080c] p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-zinc-500 uppercase mb-4">
                    <span>ACTIVE DOMAIN NODE</span>
                    <span className="text-sky-400">{activeNode.shortLabel}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {activeNode.label}
                  </h3>
                  <p className="mt-3 text-zinc-300 text-sm leading-relaxed">
                    {activeNode.description}
                  </p>

                  {/* Pipeline Stage Readout */}
                  <div className="mt-5 border-l-2 border-red-500 pl-3 py-1 bg-zinc-950/60">
                    <span className="font-mono text-[9px] tracking-widest text-zinc-500 uppercase block">
                      PIPELINE ARCHITECTURE
                    </span>
                    <span className="font-mono text-[11px] text-zinc-200">
                      {activeNode.pipelineRole}
                    </span>
                  </div>

                  <div className="mt-6">
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase block mb-2.5">
                      AI TOOLS &amp; CORE STACK
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeNode.technologies.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-zinc-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase block mb-2.5">
                      APPLIED IN
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeNode.relatedProjects.map((p) => (
                        <span
                          key={p}
                          className="px-2.5 py-1 border border-red-500/40 bg-red-500/10 font-mono text-[11px] text-red-300"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-800/80">
                  <span className="font-mono text-[10px] text-zinc-500 uppercase block mb-3">
                    NODE MATRIX
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ARCHITECTURE_NODES.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        data-cursor="NODE"
                        onClick={() => setActiveNode(n)}
                        className={`px-2.5 py-1 font-mono text-[10px] uppercase border transition-colors cursor-pointer ${
                          activeNode.id === n.id
                            ? "border-red-500 bg-red-600 text-white"
                            : "border-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {n.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 06 — INTERACTIVE SKILL DEPTH & PROOF-OF-WORK INSPECTOR */}
        <section
          id="skills"
          className="relative px-4 sm:px-6 md:px-14 lg:px-20 py-20 md:py-28 bg-[#040406]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="gsap-reveal mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <span className="font-mono text-[11px] tracking-widest text-red-500 uppercase">
                  {"06 // PROOF-OF-WORK MATRIX"}
                </span>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
                  TECHNICAL DEPTH.
                </h2>
                <p className="mt-2 font-mono text-xs text-zinc-400 uppercase tracking-wider">
                  Tap or hover any capability to inspect where it shipped in production or research.
                </p>
              </div>

              {/* Filter Deck */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSkillGroup("ALL")}
                  className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest border transition-colors cursor-pointer ${
                    activeSkillGroup === "ALL"
                      ? "border-red-500 bg-red-600 text-white"
                      : "border-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  ALL DOMAINS
                </button>
                {SKILL_GROUPS.map((g) => (
                  <button
                    key={g.category}
                    type="button"
                    onClick={() => setActiveSkillGroup(g.category)}
                    className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest border transition-colors cursor-pointer ${
                      activeSkillGroup === g.category
                        ? "border-red-500 bg-red-600 text-white"
                        : "border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {g.category}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Skill Proof-of-Work Spotlight Banner */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedSkill.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mb-8 border border-sky-500/40 bg-gradient-to-r from-[#090d14] via-[#0b0910] to-[#08080c] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                    <span className="font-mono text-[10px] tracking-widest text-sky-400 uppercase">
                      {selectedSkill.depthTag}
                    </span>
                    <span className="text-zinc-700">/</span>
                    <span className="font-mono text-[10px] tracking-widest text-amber-400 uppercase">
                      {`PROVEN IN: ${selectedSkill.appliedIn}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {selectedSkill.name}
                  </h3>
                  <p className="text-sm text-zinc-300 max-w-3xl leading-relaxed">
                    {selectedSkill.detail}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleSkillGroups.map((group, gIdx) => {
                const domainAccents = [
                  { text: "text-red-400", border: "border-red-500", bg: "bg-red-500/15" },
                  { text: "text-sky-400", border: "border-sky-400", bg: "bg-sky-500/15" },
                  { text: "text-amber-400", border: "border-amber-400", bg: "bg-amber-500/15" },
                  { text: "text-violet-400", border: "border-violet-400", bg: "bg-violet-500/15" },
                ];
                const accent = domainAccents[gIdx % domainAccents.length];
                return (
                <motion.div
                  layout
                  key={group.category}
                  className="border border-zinc-800/90 bg-[#08080c] p-6 sm:p-7 hover:border-zinc-700 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-[10px] tracking-widest ${accent.text}`}>
                        {group.code}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {`${group.items.length} SPECIALTIES`}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-white">
                      {group.category}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2">
                    {group.items.map((item) => {
                      const active = selectedSkill.name === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onMouseEnter={() => setSelectedSkill(item)}
                          onClick={() => setSelectedSkill(item)}
                          data-cursor="INSPECT"
                          className={`w-full text-left px-3.5 py-2.5 border transition-all cursor-pointer ${
                            active
                              ? `${accent.border} ${accent.bg} text-white`
                              : "border-zinc-800/90 bg-zinc-950/80 text-zinc-300 hover:border-zinc-600"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <span className="font-mono text-xs font-medium block">
                                {item.name}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-500">
                                {item.appliedIn}
                              </span>
                            </div>
                            <span
                              className={`font-mono text-[9px] tracking-widest uppercase px-2 py-0.5 border shrink-0 ${
                                active
                                  ? `${accent.border} ${accent.text}`
                                  : "border-zinc-800 text-zinc-500"
                              }`}
                            >
                              {item.depthTag}
                            </span>
                          </div>
                          {/* Inline proof-of-work summary directly below tapped item on mobile */}
                          {active && (
                            <p className="md:hidden mt-2 pt-2 border-t border-zinc-800/70 text-[11px] text-zinc-300 leading-relaxed">
                              {item.detail}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 07 — SPATIAL FLIGHT-RECORDER TIMELINE */}
        <section
          id="research"
          className="relative px-4 sm:px-6 md:px-14 lg:px-20 py-20 md:py-28 bg-[#040406]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="gsap-reveal mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <span className="font-mono text-[11px] tracking-widest text-red-500 uppercase">
                  {"07 // FLIGHT RECORDER"}
                </span>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
                  RESEARCH &amp; ENGINEERING TIMELINE.
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Previous timeline milestone"
                  onClick={() => stepTimeline(activeTimelineIdx - 1)}
                  disabled={activeTimelineIdx === 0}
                  className="p-2.5 border border-zinc-800 hover:border-red-500 disabled:opacity-30 text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs text-zinc-400">
                  {`0${activeTimelineIdx + 1} / 0${TIMELINE_ENTRIES.length}`}
                </span>
                <button
                  type="button"
                  aria-label="Next timeline milestone"
                  onClick={() => stepTimeline(activeTimelineIdx + 1)}
                  disabled={activeTimelineIdx === TIMELINE_ENTRIES.length - 1}
                  className="p-2.5 border border-zinc-800 hover:border-red-500 disabled:opacity-30 text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Progress Rail */}
            <div className="relative h-px w-full bg-zinc-800 mb-8">
              <motion.div
                className="absolute top-0 left-0 h-[2px] bg-red-500"
                animate={{
                  width: `${((activeTimelineIdx + 1) / TIMELINE_ENTRIES.length) * 100}%`,
                }}
                transition={{ duration: 0.35 }}
              />
            </div>

            {/* Horizontal Spatial Scroll Track */}
            <div
              ref={timelineTrackRef}
              data-lenis-prevent
              className="flex gap-4 sm:gap-5 overflow-x-auto pb-6 snap-x snap-mandatory overscroll-x-contain"
            >
              {TIMELINE_ENTRIES.map((entry, idx) => {
                const isSelected = idx === activeTimelineIdx;
                return (
                  <div
                    key={entry.id}
                    onClick={() => stepTimeline(idx)}
                    data-cursor="SELECT"
                    className={`min-w-[84vw] sm:min-w-[340px] snap-center border p-5 sm:p-6 flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "border-red-500 bg-[#0c090c]"
                        : "border-zinc-800/90 bg-[#08080c] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 mb-3">
                        <span>{`0${idx + 1}`}</span>
                        <span className="text-red-400">{entry.type}</span>
                      </div>
                      <span className="font-mono text-[10px] tracking-wider text-zinc-400 block">
                        {entry.period}
                      </span>
                      <h3 className="mt-2 font-display text-xl font-bold text-white">
                        {entry.title}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] text-zinc-500">
                        {entry.subtitle}
                      </p>
                      <p className="mt-3 text-xs text-zinc-300 leading-relaxed">
                        {entry.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-zinc-800/70 flex flex-wrap gap-1.5">
                      {entry.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[10px] text-zinc-400 bg-zinc-950 px-2 py-0.5 border border-zinc-800"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 08 — CONTACT / FINAL SCENE */}
        <section
          id="contact"
          className="relative min-h-[85vh] flex flex-col justify-between px-4 sm:px-6 md:px-14 lg:px-20 pt-24 pb-12"
        >
          <div className="font-mono text-[11px] tracking-widest text-red-500 uppercase">
            {"08 // INITIATE CONNECTION"}
          </div>

          <div className="max-w-4xl my-auto gsap-reveal">
            <h2 className="font-display text-4xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-white leading-[0.98] break-words">
              {SITE_CONFIG.contactHeadline}
            </h2>
            <p className="mt-6 font-mono text-xs sm:text-sm text-zinc-400 uppercase tracking-wider max-w-xl">
              {`${SITE_CONFIG.fullName} — ${SITE_CONFIG.location}. Available for AI systems architecture, research collaboration, and product builds.`}
            </p>

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
              <MagneticButton
                href={SITE_CONFIG.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <span className="w-full sm:w-auto justify-center inline-flex items-center gap-2.5 px-5 py-3 border border-zinc-700 hover:border-red-500 bg-black/75 backdrop-blur-sm font-mono text-xs uppercase tracking-widest text-white transition-colors">
                  <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  GITHUB (@ZAIDOPE)
                </span>
              </MagneticButton>

              <MagneticButton
                href={SITE_CONFIG.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <span className="w-full sm:w-auto justify-center inline-flex items-center gap-2.5 px-5 py-3 border border-zinc-700 hover:border-red-500 bg-black/75 backdrop-blur-sm font-mono text-xs uppercase tracking-widest text-white transition-colors">
                  <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  LINKEDIN
                </span>
              </MagneticButton>

              <MagneticButton href={SITE_CONFIG.links.email} className="w-full sm:w-auto">
                <span className="w-full sm:w-auto justify-center inline-flex items-center gap-2.5 px-5 py-3 border border-zinc-700 hover:border-red-500 bg-black/75 backdrop-blur-sm font-mono text-xs uppercase tracking-widest text-white transition-colors">
                  <Mail className="w-4 h-4 text-red-500" />
                  EMAIL
                </span>
              </MagneticButton>

              <MagneticButton
                href={SITE_CONFIG.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <span className="w-full sm:w-auto justify-center inline-flex items-center gap-2.5 px-5 py-3 bg-white text-black hover:bg-red-600 hover:text-white font-mono text-xs uppercase tracking-widest transition-colors">
                  <FileText className="w-4 h-4" />
                  RESUME (PDF)
                </span>
              </MagneticButton>
            </div>
          </div>

          <footer className="border-t border-zinc-800/80 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
            <span>{"ZAID AZEEMULLA // ENGINEERING LAB"}</span>
            <span>{"NEXT.JS + THREE.JS + GLSL + GSAP + LENIS"}</span>
          </footer>
        </section>
      </main>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
