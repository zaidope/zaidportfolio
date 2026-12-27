"use client";

import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Monitor, FastForward } from "lucide-react";
import { EXPERIENCE, PROJECTS, TIMELINE_ENTRIES } from "@/data/portfolio";
import PortalTransitionCurtain from "@/components/ui/PortalTransitionCurtain";
import {
  STATION_SCROLL_RANGES,
  STUDIO_STATIONS,
  StudioScrollChapters,
} from "./studioConfig";

interface StudioHUDProps {
  introDone: boolean;
  chapters: StudioScrollChapters;
  scrollProgress: number;
  transitioningToClassic: boolean;
  arrivingFromClassic: boolean;
  onSkipIntro: () => void;
  onJumpToStation: (stationIdx: number) => void;
  onNavigateClassic: () => void;
}

export default function StudioHUD({
  introDone,
  chapters,
  scrollProgress,
  transitioningToClassic,
  arrivingFromClassic,
  onSkipIntro,
  onJumpToStation,
  onNavigateClassic,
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

  let chapterTag = "";
  if (activeStationIdx === 1) {
    chapterTag = ` — ${EXPERIENCE[chapters.projectorStep]?.organization ?? ""}`;
  } else if (activeStationIdx === 2) {
    chapterTag = ` — ${PROJECTS[chapters.tvStep]?.title ?? ""}`;
  } else if (activeStationIdx === 4) {
    chapterTag = ` — ${TIMELINE_ENTRIES[chapters.ultrawideStep]?.title ?? ""}`;
  }

  return (
    <>
      {/* Opening Gate Drop-In Skip Pill */}
      {!introDone && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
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
        className={`fixed top-4 left-4 right-4 z-40 flex items-center justify-between gap-4 pointer-events-none transition-all duration-500 ${
          introDone
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-3 invisible"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-2 border border-zinc-800/90 bg-[#06070ad9] backdrop-blur-sm">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: station.accent }}
          />
          <div className="font-mono text-[10px] tracking-widest uppercase">
            <span className="text-zinc-400">{`${station.index} / 0${STUDIO_STATIONS.length} // `}</span>
            <span className="text-white font-semibold">{`${station.title}${chapterTag}`}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateClassic}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-800 hover:border-zinc-500 bg-[#06070ad9] backdrop-blur-sm font-mono text-[10px] tracking-widest uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            <Monitor className="w-3.5 h-3.5 text-sky-400" />
            <span>CLASSIC VIEW</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* Wide-Shot Establishing Overlay (fades out cleanly on scroll) */}
      <div
        className={`fixed inset-x-0 bottom-24 z-30 flex flex-col items-center text-center px-6 pointer-events-none transition-all duration-500 ${
          isWide ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <span className="font-mono text-[10px] tracking-[0.3em] text-sky-400 uppercase mb-2">
          INTERACTIVE 3D ENGINEERING STUDIO
        </span>
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)]">
          ZAID AZEEMULLA<span className="text-red-500">.</span>
        </h1>
        <p className="mt-2 font-mono text-xs text-zinc-300 tracking-wider uppercase max-w-xl">
          Click any screen in the studio to focus directly, or scroll to tour every chapter.
        </p>
      </div>

      {/* Scroll-End Portal Banner into Classic View */}
      {inClassicPortal && (
        <div className="fixed inset-x-0 top-20 z-40 flex justify-center px-4 pointer-events-none">
          <div className="border border-emerald-500/60 bg-[#06070aeb] px-5 py-3 flex items-center gap-4 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-widest text-emerald-300 uppercase">
                {`CONTINUING TO CLASSIC PORTFOLIO VIEW (${portalPct}%)`}
              </div>
              <div className="w-56 h-[2px] bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-[width] duration-100"
                  style={{ width: `${portalPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smooth Iris Glow Portal Curtain (leaving -> Classic or arriving <- Classic) */}
      <PortalTransitionCurtain
        active={transitioningToClassic || arrivingFromClassic}
        tone={transitioningToClassic ? "to-classic" : "to-studio"}
      />

      {/* Bottom Camera Station Selector Rail */}
      <nav
        aria-label="Studio Camera Stations"
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-3xl border border-zinc-800/90 bg-[#06070ae0] backdrop-blur-sm px-3 py-2.5 transition-all duration-500 ${
          introDone
            ? "opacity-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 translate-y-4 pointer-events-none invisible"
        }`}
      >
        <div className="h-[2px] w-full bg-zinc-800 mb-2 overflow-hidden">
          <div
            className="h-full transition-[width,background-color] duration-150"
            style={{
              width: `${Math.max(4, scrollProgress * 100)}%`,
              backgroundColor: station.accent,
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Previous studio station"
            onClick={() => onJumpToStation(Math.max(0, activeStationIdx - 1))}
            disabled={activeStationIdx === 0}
            className="p-1.5 border border-zinc-800 hover:border-white disabled:opacity-30 text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {STUDIO_STATIONS.map((st, idx) => {
              const active = idx === activeStationIdx;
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
                  className={`px-2.5 py-1 border font-mono text-[10px] tracking-widest uppercase whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "border-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  {`${st.index} // ${st.shortLabel}`}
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
            className="p-1.5 border border-zinc-800 hover:border-white disabled:opacity-30 text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>
    </>
  );
}
