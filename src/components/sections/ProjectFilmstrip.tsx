"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/portfolio";
import ProjectVisualStage from "./ProjectVisualStage";

interface ProjectFilmstripProps {
  onSelectProject: (project: ProjectItem) => void;
}

export default function ProjectFilmstrip({
  onSelectProject,
}: ProjectFilmstripProps) {
  const corridorRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const bgWatermarkRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let lastProgress = 0;

    const updateHorizontal = () => {
      const el = corridorRef.current;
      const track = trackRef.current;
      if (!el || !track || window.innerWidth < 768) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(1, rect.height - vh);
      const raw = -rect.top / scrollable;
      const progress = Math.max(0, Math.min(1, raw));

      const velocity = (progress - lastProgress) * 16;
      lastProgress = progress;
      const clampedSkew = Math.max(-1.6, Math.min(1.6, -velocity));

      const maxTranslate = Math.max(0, track.scrollWidth - window.innerWidth + 140);
      track.style.transform = `translate3d(${-progress * maxTranslate}px, 0, 0) skewX(${clampedSkew}deg)`;

      if (bgWatermarkRef.current) {
        bgWatermarkRef.current.style.transform = `translate3d(${-progress * 520}px, 0, 0)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.max(10, progress * 100)}%`;
      }

      const idx = Math.min(
        PROJECTS.length - 1,
        Math.max(0, Math.round(progress * (PROJECTS.length - 1)))
      );
      setActiveIdx((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateHorizontal);
    };

    updateHorizontal();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jumpTo = (idx: number) => {
    const el = corridorRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(PROJECTS.length - 1, idx));
    const rect = el.getBoundingClientRect();
    const absTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = clamped / Math.max(1, PROJECTS.length - 1);
    window.scrollTo({
      top: absTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const focusedIdx = hoveredIdx ?? activeIdx;
  const activeProject = PROJECTS[focusedIdx];

  return (
    <section
      ref={corridorRef}
      id="projects"
      className="relative md:h-[420vh]"
    >
      {/* Desktop: Sticky Scroll-Driven Widescreen Split Gallery */}
      <div className="hidden md:flex sticky top-0 h-screen overflow-hidden flex-col justify-between px-10 lg:px-16 pt-24 pb-8 bg-gradient-to-b from-transparent via-[#04050a]/78 to-transparent">
        {/* Dynamic Multi-Chromatic Parallax Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 right-1/4 w-[580px] h-[380px] rounded-full blur-[140px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: activeProject.accentColor }}
        />

        {/* Giant Parallax Background Watermark */}
        <div
          ref={bgWatermarkRef}
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-1/2 -translate-y-1/2 left-12 font-display text-[13vw] font-extrabold tracking-tighter text-white/[0.025] whitespace-nowrap will-change-transform"
        >
          {"PROJECTS & RESEARCH — FOODMATCH — ICONAT 2026 — CIVIFIX — EDURAH — RUL — RECSYS"}
        </div>

        {/* Clean Backdrop Header */}
        <div className="relative z-20 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-4 bg-[#040406]/75 backdrop-blur-md px-4 pt-3 -mx-4">
          <div>
            <span className="font-mono text-[11px] tracking-widest text-sky-400 uppercase">
              {"04 // PROJECTS & RESEARCH"}
            </span>
            <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight text-white">
              PROJECTS &amp; RESEARCH.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {PROJECTS.map((p, idx) => {
              const isCurrent = focusedIdx === idx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  data-cursor="JUMP"
                  style={
                    isCurrent
                      ? {
                          borderColor: p.accentColor,
                          backgroundColor: `${p.accentColor}28`,
                        }
                      : undefined
                  }
                  className={`px-2.5 py-1.5 font-mono text-[10px] border transition-all cursor-pointer ${
                    isCurrent
                      ? "text-white"
                      : "border-zinc-800 bg-black/75 text-zinc-400 hover:text-white"
                  }`}
                >
                  {`${p.index} // ${p.title.split(" ")[0]}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Widescreen Split Gallery Track */}
        <div className="relative z-10 my-auto">
          <div
            ref={trackRef}
            onMouseLeave={() => setHoveredIdx(null)}
            className="flex items-stretch gap-10 lg:gap-14 will-change-transform pl-2 pr-28"
          >
            {PROJECTS.map((project, idx) => {
              const isFocused = focusedIdx === idx;
              return (
                <article
                  key={project.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => onSelectProject(project)}
                  role="button"
                  tabIndex={0}
                  data-cursor="INSPECT"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  style={
                    isFocused
                      ? {
                          borderColor: `${project.accentColor}99`,
                          boxShadow: `0 0 75px ${project.accentColor}24`,
                        }
                      : undefined
                  }
                  className={`group shrink-0 w-[82vw] lg:w-[68vw] max-w-[940px] border bg-[#07070d]/95 backdrop-blur-md transition-all duration-500 cursor-pointer grid grid-cols-12 overflow-hidden ${
                    isFocused
                      ? "opacity-100 scale-[1.01] z-20"
                      : "opacity-40 scale-[0.965] saturate-[0.65] border-zinc-800/70 hover:opacity-80"
                  }`}
                >
                  {/* Left 52%: Tall Visual Stage */}
                  <div className="col-span-6 relative">
                    <ProjectVisualStage
                      project={project}
                      className="h-full min-h-[340px] lg:min-h-[410px] border-r border-zinc-800/80"
                    />
                  </div>

                  {/* Right 48%: Spacious Editorial Specification */}
                  <div className="col-span-6 p-7 lg:p-9 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs text-zinc-500">
                            {project.index}
                          </span>
                          <span
                            className="px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase border"
                            style={{
                              borderColor: project.accentColor,
                              color: project.accentColor,
                            }}
                          >
                            {project.category}
                          </span>
                        </div>
                        {isFocused && (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-widest text-zinc-200 uppercase">
                            <span
                              className="w-1.5 h-1.5 rounded-full animate-pulse"
                              style={{ backgroundColor: project.accentColor }}
                            />
                            FOCUSED
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[0.98]">
                          {project.title}
                        </h3>
                        <p className="mt-1.5 font-mono text-[11px] text-zinc-400 uppercase tracking-wider">
                          {project.subtitle}
                        </p>
                      </div>

                      <p className="text-sm text-zinc-300 leading-relaxed">
                        {project.summary}
                      </p>

                      <ul className="space-y-1.5 pt-1">
                        {project.highlights.map((h) => (
                          <li
                            key={h}
                            className="font-mono text-[11px] text-zinc-400 flex items-center gap-2"
                          >
                            <span
                              className="w-1 h-1 rounded-full shrink-0"
                              style={{ backgroundColor: project.accentColor }}
                            />
                            <span className="truncate">{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-5 mt-5 border-t border-zinc-800/80 flex items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-400"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-widest shrink-0 transition-colors"
                        style={
                          isFocused
                            ? {
                                borderColor: project.accentColor,
                                color: "#ffffff",
                                backgroundColor: `${project.accentColor}24`,
                              }
                            : { borderColor: "#27272a", color: "#a1a1aa" }
                        }
                      >
                        DOSSIER <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Rail with Prev / Next Stepper */}
        <div className="relative z-20 max-w-7xl w-full mx-auto flex items-center justify-between gap-6 border-t border-zinc-800/80 pt-4">
          <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            SCROLL OR STEP TO EXPLORE PROJECTS &amp; RESEARCH
          </span>

          <div className="flex-1 max-w-md flex flex-col gap-1.5">
            <div className="h-[2px] bg-zinc-800 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full transition-[width,background-color] duration-150"
                style={{ width: "10%", backgroundColor: activeProject.accentColor }}
              />
            </div>
            <div className="flex justify-between font-mono text-[9px] text-zinc-600">
              {PROJECTS.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpTo(i)}
                  className={`cursor-pointer transition-colors ${
                    focusedIdx === i ? "text-white font-semibold" : "hover:text-zinc-300"
                  }`}
                >
                  {p.index}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => jumpTo(activeIdx - 1)}
              disabled={activeIdx === 0}
              className="p-2 border border-zinc-800 hover:border-white disabled:opacity-30 text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-zinc-200 px-1">
              {`0${focusedIdx + 1} / 0${PROJECTS.length}`}
            </span>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => jumpTo(activeIdx + 1)}
              disabled={activeIdx === PROJECTS.length - 1}
              className="p-2 border border-zinc-800 hover:border-white disabled:opacity-30 text-white transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile: Native Touch-Swipe Snap Carousel */}
      <div className="md:hidden px-4 py-16 space-y-5">
        <div className="border-b border-zinc-800/80 pb-4 flex items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-sky-400 uppercase">
              {"04 // PROJECTS & RESEARCH"}
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white">
              PROJECTS &amp; RESEARCH.
            </h2>
          </div>
          <span className="font-mono text-[11px] text-zinc-300 shrink-0">
            {`0${mobileIdx + 1} / 0${PROJECTS.length}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PROJECTS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                const track = mobileTrackRef.current;
                const child = track?.children[idx] as HTMLElement | undefined;
                child?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                setMobileIdx(idx);
              }}
              style={
                mobileIdx === idx
                  ? { borderColor: p.accentColor, backgroundColor: `${p.accentColor}24` }
                  : undefined
              }
              className={`px-2.5 py-1 font-mono text-[10px] border shrink-0 transition-colors ${
                mobileIdx === idx
                  ? "text-white"
                  : "border-zinc-800 text-zinc-500"
              }`}
            >
              {`${p.index} // ${p.title.split(" ")[0]}`}
            </button>
          ))}
        </div>

        <div
          ref={mobileTrackRef}
          data-lenis-prevent
          onScroll={() => {
            const el = mobileTrackRef.current;
            if (!el) return;
            const cardWidth = el.clientWidth * 0.84;
            const next = Math.min(
              PROJECTS.length - 1,
              Math.max(0, Math.round(el.scrollLeft / Math.max(1, cardWidth)))
            );
            setMobileIdx(next);
          }}
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory overscroll-x-contain"
        >
          {PROJECTS.map((project, idx) => {
            const isMobileFocus = mobileIdx === idx;
            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                style={
                  isMobileFocus
                    ? { borderColor: `${project.accentColor}88` }
                    : undefined
                }
                className={`shrink-0 w-[85vw] snap-center border bg-[#07070c]/95 overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                  isMobileFocus
                    ? "opacity-100 scale-100"
                    : "opacity-55 scale-[0.97] border-zinc-800/70"
                }`}
              >
                <ProjectVisualStage project={project} />
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">
                        {project.index}
                      </span>
                      {isMobileFocus && (
                        <span
                          className="w-1.5 h-1.5 rounded-full animate-pulse"
                          style={{ backgroundColor: project.accentColor }}
                        />
                      )}
                    </div>
                    <span
                      className="px-2 py-0.5 font-mono text-[9px] tracking-widest uppercase border"
                      style={{
                        borderColor: project.accentColor,
                        color: project.accentColor,
                      }}
                    >
                      {project.category}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">
                    {project.summary}
                  </p>
                  <div className="pt-2 border-t border-zinc-800/70 flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
                    <span className="truncate pr-2">{project.subtitle}</span>
                    <span
                      className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 border"
                      style={{ borderColor: project.accentColor, color: "#ffffff" }}
                    >
                      DOSSIER <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
