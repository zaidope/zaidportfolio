"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Monitor,
  FastForward,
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
import {
  STATION_SCROLL_RANGES,
  STUDIO_STATIONS,
  StudioScrollChapters,
} from "./studioConfig";
import { MobileScreenOverrides } from "./StudioScreens";

interface StudioHUDProps {
  introDone: boolean;
  isMobile: boolean;
  chapters: StudioScrollChapters;
  mobileOverrides: MobileScreenOverrides;
  scrollProgress: number;
  transitioningToClassic: boolean;
  arrivingFromClassic: boolean;
  onSkipIntro: () => void;
  onJumpToStation: (stationIdx: number) => void;
  onNavigateClassic: () => void;
  onUpdateMobileOverrides: (patch: Partial<MobileScreenOverrides>) => void;
  onOpenProject: (project: ProjectItem) => void;
}

export default function StudioHUD({
  introDone,
  isMobile,
  chapters,
  mobileOverrides,
  scrollProgress,
  transitioningToClassic,
  arrivingFromClassic,
  onSkipIntro,
  onJumpToStation,
  onNavigateClassic,
  onUpdateMobileOverrides,
  onOpenProject,
}: StudioHUDProps) {
  const activeStationIdx = chapters.stationIdx;
  const station = STUDIO_STATIONS[activeStationIdx] ?? STUDIO_STATIONS[0];
  const isWide = introDone && scrollProgress < 0.05;

  const portalStart = STATION_SCROLL_RANGES.classicPortalStart;
  const portalEnd = STATION_SCROLL_RANGES.classicPortalTrigger;
  const inClassicPortal = introDone && scrollProgress >= portalStart;
  const portalPct = inClassicPortal
    ? Math.min(100, Math.round(((scrollProgress - portalStart) / (portalEnd - portalStart)) * 100))
    : 0;

  const expIdx =
    mobileOverrides.expIdx !== null ? mobileOverrides.expIdx : chapters.projectorStep;
  const projIdx =
    mobileOverrides.projectIdx !== null ? mobileOverrides.projectIdx : chapters.tvStep;
  const monMode = mobileOverrides.monitorMode ?? "architecture";
  const monIdx = mobileOverrides.monitorIdx ?? 0;
  const timeIdx =
    mobileOverrides.timelineIdx !== null ? mobileOverrides.timelineIdx : chapters.ultrawideStep;

  const activeExp = EXPERIENCE[expIdx] ?? EXPERIENCE[0];
  const activeProj = PROJECTS[projIdx] ?? PROJECTS[0];
  const activeNode = ARCHITECTURE_NODES[monIdx % ARCHITECTURE_NODES.length] ?? ARCHITECTURE_NODES[0];
  const activeSkillGroup = SKILL_GROUPS[monIdx % SKILL_GROUPS.length] ?? SKILL_GROUPS[0];
  const activeTimeline = TIMELINE_ENTRIES[timeIdx] ?? TIMELINE_ENTRIES[0];

  let chapterTag = "";
  if (activeStationIdx === 1) {
    chapterTag = ` — ${activeExp?.organization ?? ""}`;
  } else if (activeStationIdx === 2) {
    chapterTag = ` — ${activeProj?.title ?? ""}`;
  } else if (activeStationIdx === 4) {
    chapterTag = ` — ${activeTimeline?.title ?? ""}`;
  }

  return (
    <>
      {/* Opening Gate Drop-In Skip Pill */}
      {!introDone && (
        <div className="fixed bottom-6 right-5 sm:right-6 z-50 flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.26em] text-sky-400 uppercase hidden sm:inline animate-pulse">
            ENTERING ZAID.LAB...
          </span>
          <button
            type="button"
            onClick={onSkipIntro}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-700 hover:border-sky-400 bg-[#06070ae0] backdrop-blur-sm font-mono text-[10px] tracking-widest uppercase text-zinc-200 hover:text-white cursor-pointer transition-colors"
          >
            <span>SKIP INTRO</span>
            <FastForward className="w-3.5 h-3.5 text-sky-400" />
          </button>
        </div>
      )}

      {/* Top Studio Header Bar */}
      <header
        className={`fixed top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 z-40 flex items-center justify-between gap-2 sm:gap-4 pointer-events-none transition-all duration-500 ${
          introDone
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-3 invisible"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 sm:px-3.5 sm:py-2 border border-zinc-800/90 bg-[#06070ad9] backdrop-blur-sm min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0 animate-pulse"
            style={{ backgroundColor: station.accent }}
          />
          <div className="font-mono text-[9.5px] sm:text-[10px] tracking-widest uppercase truncate">
            <span className="text-zinc-400">{`${station.index} / 0${STUDIO_STATIONS.length} // `}</span>
            <span className="text-white font-semibold">
              {isMobile ? station.shortLabel : `${station.title}${chapterTag}`}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNavigateClassic}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 border border-zinc-800 hover:border-zinc-500 bg-[#06070ad9] backdrop-blur-sm font-mono text-[9.5px] sm:text-[10px] tracking-widest uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            <Monitor className="w-3.5 h-3.5 text-sky-400" />
            <span>{isMobile ? "CLASSIC" : "CLASSIC VIEW"}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* Wide-Shot Establishing Overlay (fades out cleanly on scroll) */}
      <div
        className={`fixed inset-x-0 bottom-20 sm:bottom-24 z-30 flex flex-col items-center text-center px-5 pointer-events-none transition-all duration-500 ${
          isWide ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.28em] text-sky-400 uppercase mb-1.5">
          INTERACTIVE 3D ENGINEERING STUDIO
        </span>
        <h1 className="font-display text-3xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)] leading-tight">
          ZAID AZEEMULLA<span className="text-red-500">.</span>
        </h1>
        <p className="mt-1.5 font-mono text-[10px] sm:text-xs text-zinc-300 tracking-wider uppercase max-w-xl">
          {isMobile
            ? "Scroll to tour the 3D studio or tap a screen."
            : "Click any screen in the studio to focus directly, or scroll to tour every chapter."}
        </p>
      </div>

      {/* Mobile Synced Thumb Console (keeps live 3D screen fully visible right above!) */}
      {isMobile && introDone && activeStationIdx >= 1 && !inClassicPortal && (
        <div className="md:hidden fixed inset-x-3 bottom-[calc(4.15rem+env(safe-area-inset-bottom))] z-40 border border-zinc-800/90 bg-[#06070ce8] backdrop-blur-sm p-3 shadow-2xl">
          {activeStationIdx === 1 && (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1.5">
                {EXPERIENCE.map((exp, idx) => {
                  const active = idx === expIdx;
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => onUpdateMobileOverrides({ expIdx: idx })}
                      className={`px-2 py-1.5 border font-mono text-[9.5px] truncate cursor-pointer ${
                        active
                          ? "border-sky-400 bg-sky-500/20 text-white"
                          : "border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {exp.organization}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-zinc-300 leading-snug line-clamp-2">
                {activeExp.summary}
              </p>
              <a
                href={SITE_CONFIG.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 bg-white text-black font-mono text-[10px] font-semibold uppercase tracking-wider"
              >
                <FileText className="w-3.5 h-3.5" />
                OPEN RESUME (PDF)
              </a>
            </div>
          )}

          {activeStationIdx === 2 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() =>
                    onUpdateMobileOverrides({
                      projectIdx: (projIdx - 1 + PROJECTS.length) % PROJECTS.length,
                    })
                  }
                  className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <div className="text-center min-w-0 flex-1">
                  <div className="font-display text-sm font-bold text-white truncate">
                    {activeProj.title}
                  </div>
                  <div className="font-mono text-[9px] text-zinc-400 uppercase">
                    {`0${projIdx + 1} / 0${PROJECTS.length} · ${activeProj.category}`}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() =>
                    onUpdateMobileOverrides({
                      projectIdx: (projIdx + 1) % PROJECTS.length,
                    })
                  }
                  className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProject(activeProj)}
                  className="flex-1 py-1.5 border font-mono text-[10px] uppercase tracking-wider text-white cursor-pointer"
                  style={{
                    borderColor: activeProj.accentColor,
                    backgroundColor: `${activeProj.accentColor}26`,
                  }}
                >
                  FULL DOSSIER
                </button>
                <a
                  href={activeProj.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 border border-zinc-700 font-mono text-[10px] uppercase text-zinc-200"
                >
                  GITHUB
                </a>
              </div>
            </div>
          )}

          {activeStationIdx === 3 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMobileOverrides({ monitorMode: "architecture", monitorIdx: 0 })
                    }
                    className={`px-2.5 py-1 border font-mono text-[9.5px] uppercase cursor-pointer ${
                      monMode === "architecture"
                        ? "border-amber-400 bg-amber-500/20 text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    ARCH
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMobileOverrides({ monitorMode: "skills", monitorIdx: 0 })
                    }
                    className={`px-2.5 py-1 border font-mono text-[9.5px] uppercase cursor-pointer ${
                      monMode === "skills"
                        ? "border-sky-400 bg-sky-500/20 text-white"
                        : "border-zinc-800 text-zinc-400"
                    }`}
                  >
                    DEPTH
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous item"
                    onClick={() => {
                      const len =
                        monMode === "architecture"
                          ? ARCHITECTURE_NODES.length
                          : SKILL_GROUPS.length;
                      onUpdateMobileOverrides({ monitorIdx: (monIdx - 1 + len) % len });
                    }}
                    className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next item"
                    onClick={() => {
                      const len =
                        monMode === "architecture"
                          ? ARCHITECTURE_NODES.length
                          : SKILL_GROUPS.length;
                      onUpdateMobileOverrides({ monitorIdx: (monIdx + 1) % len });
                    }}
                    className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-300 leading-snug line-clamp-2">
                {monMode === "architecture"
                  ? activeNode.description
                  : activeSkillGroup.description}
              </p>
            </div>
          )}

          {activeStationIdx === 4 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous milestone"
                  onClick={() =>
                    onUpdateMobileOverrides({
                      timelineIdx: (timeIdx - 1 + TIMELINE_ENTRIES.length) % TIMELINE_ENTRIES.length,
                    })
                  }
                  className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-[9.5px] text-emerald-300 uppercase truncate">
                  {activeTimeline.title}
                </span>
                <button
                  type="button"
                  aria-label="Next milestone"
                  onClick={() =>
                    onUpdateMobileOverrides({
                      timelineIdx: (timeIdx + 1) % TIMELINE_ENTRIES.length,
                    })
                  }
                  className="p-1.5 border border-zinc-800 text-zinc-200 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px] uppercase text-center">
                <a
                  href={SITE_CONFIG.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 border border-zinc-700 text-white"
                >
                  GH
                </a>
                <a
                  href={SITE_CONFIG.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 border border-zinc-700 text-white"
                >
                  IN
                </a>
                <a href={SITE_CONFIG.links.email} className="py-1.5 border border-zinc-700 text-white">
                  MAIL
                </a>
                <a
                  href={SITE_CONFIG.links.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 bg-white text-black font-semibold"
                >
                  CV
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scroll-End Portal Banner into Classic View */}
      {inClassicPortal && (
        <div className="fixed inset-x-0 top-16 sm:top-20 z-40 flex justify-center px-4 pointer-events-none">
          <div className="border border-emerald-500/60 bg-[#06070aeb] px-4 py-2.5 sm:px-5 sm:py-3 flex items-center gap-3 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-widest text-emerald-300 uppercase">
                {`CLASSIC PORTFOLIO (${portalPct}%)`}
              </div>
              <div className="w-44 sm:w-56 h-[2px] bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-[width] duration-100"
                  style={{ width: `${portalPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smooth Iris Glow Portal Curtain */}
      <PortalTransitionCurtain
        active={transitioningToClassic || arrivingFromClassic}
        tone={transitioningToClassic ? "to-classic" : "to-studio"}
      />

      {/* Bottom Camera Station Selector Rail */}
      <nav
        aria-label="Studio Camera Stations"
        className={`fixed bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-3xl border border-zinc-800/90 bg-[#06070ae0] backdrop-blur-sm px-2 sm:px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:py-2.5 transition-all duration-500 ${
          introDone
            ? "opacity-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 translate-y-4 pointer-events-none invisible"
        }`}
      >
        <div className="h-[2px] w-full bg-zinc-800 mb-1.5 sm:mb-2 overflow-hidden">
          <div
            className="h-full transition-[width,background-color] duration-150"
            style={{
              width: `${Math.max(4, scrollProgress * 100)}%`,
              backgroundColor: station.accent,
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label="Previous studio station"
            onClick={() => onJumpToStation(Math.max(0, activeStationIdx - 1))}
            disabled={activeStationIdx === 0}
            className="hidden sm:inline-flex p-1.5 border border-zinc-800 hover:border-white disabled:opacity-30 text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center justify-between sm:justify-center gap-1 sm:gap-1.5 w-full sm:w-auto overflow-x-auto">
            {STUDIO_STATIONS.map((st, idx) => {
              const active = idx === activeStationIdx;
              const shortMobile = ["STUDIO", "HERO", "TV", "STACK", "21:9"][idx] ?? st.shortLabel;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onJumpToStation(idx)}
                  style={
                    active
                      ? {
                          borderColor: st.accent,
                          backgroundColor: `${st.accent}24`,
                        }
                      : undefined
                  }
                  className={`flex-1 sm:flex-none px-1.5 sm:px-2.5 py-1 border font-mono text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest uppercase whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "border-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  {isMobile ? shortMobile : `${st.index} // ${st.shortLabel}`}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next studio station"
            onClick={() =>
              onJumpToStation(
                Math.min(STUDIO_STATIONS.length - 1, activeStationIdx + 1)
              )
            }
            disabled={activeStationIdx === STUDIO_STATIONS.length - 1}
            className="hidden sm:inline-flex p-1.5 border border-zinc-800 hover:border-white disabled:opacity-30 text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>
    </>
  );
}
