"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, Sparkles } from "lucide-react";
import {
  PROJECTS,
  EXPERIENCE,
  SKILL_GROUPS,
  TIMELINE_ENTRIES,
  SITE_CONFIG,
  ProjectItem,
} from "@/data/portfolio";
import { STUDIO_STATIONS } from "./studioConfig";

interface MobileStudioExperienceProps {
  onSelectProject: (project: ProjectItem) => void;
}

export default function MobileStudioExperience({
  onSelectProject,
}: MobileStudioExperienceProps) {
  const [activeStation, setActiveStation] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [activeSkillGroupIdx, setActiveSkillGroupIdx] = useState(0);

  const selectedProject = PROJECTS[activeProjectIdx] ?? PROJECTS[0];
  const selectedSkillGroup = SKILL_GROUPS[activeSkillGroupIdx] ?? SKILL_GROUPS[0];

  return (
    <div className="min-h-screen bg-[#06070b] text-zinc-100 pb-20">
      {/* Compact Sticky Mobile Studio Bar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-[#06070b]/90 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
          <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
          <span className="text-white font-semibold">ZAID.LAB // MOBILE</span>
        </div>

        <Link
          href="/classic"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-zinc-800 bg-zinc-950 font-mono text-[10px] uppercase tracking-wider text-zinc-300"
        >
          <Monitor className="w-3 h-3 text-sky-400" />
          Classic
        </Link>
      </header>

      {/* Station Pills */}
      <div className="px-4 pt-4 pb-2 flex gap-1.5 overflow-x-auto">
        {STUDIO_STATIONS.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveStation(idx)}
            style={
              activeStation === idx
                ? { borderColor: st.accent, backgroundColor: `${st.accent}22` }
                : undefined
            }
            className={`px-3 py-1.5 border font-mono text-[10px] tracking-widest uppercase shrink-0 transition-colors ${
              activeStation === idx
                ? "text-white"
                : "border-zinc-800 text-zinc-400 bg-zinc-950/70"
            }`}
          >
            {`${st.index} // ${st.shortLabel}`}
          </button>
        ))}
      </div>

      {/* Simplified Responsive Studio Preview Banner */}
      <section className="px-4 pt-3 pb-5">
        <div className="relative border border-zinc-800/90 bg-gradient-to-br from-[#0e121c] via-[#090b12] to-[#130d0b] p-5 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-sky-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-amber-500/15 blur-3xl"
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-sky-400 uppercase">
              <Sparkles className="w-3 h-3" />
              SIMPLIFIED MOBILE STUDIO VIEW
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white">
              ZAID AZEEMULLA<span className="text-red-500">.</span>
            </h1>
            <p className="mt-1.5 font-mono text-[11px] text-zinc-300 uppercase">
              {SITE_CONFIG.subheadline}
            </p>
            <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
              Optimized lightweight mobile layout. Open on desktop for the full interactive 3D dark studio camera walkthrough.
            </p>
          </div>
        </div>
      </section>

      {/* Station Content Sections */}
      <main className="px-4 space-y-6">
        {/* 02 // Projection Wall — Hero Profile & Experience */}
        {(activeStation === 0 || activeStation === 1) && (
          <section className="border border-zinc-800/90 bg-[#080a10] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-sky-400 uppercase">
                02 // PROJECTOR — HERO PROFILE
              </span>
              <span className="font-mono text-[10px] text-zinc-500">16:9</span>
            </div>

            <div className="flex items-center gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/zaid-portrait.webp"
                alt="Zaid Azeemulla"
                className="w-16 h-20 object-cover object-top border border-zinc-700 shrink-0"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {SITE_CONFIG.fullName}
                </h2>
                <p className="font-mono text-[10px] text-zinc-400">
                  {SITE_CONFIG.education.degree}
                </p>
                <p className="font-mono text-[10px] text-emerald-400 mt-0.5">
                  SWE @ Capgemini // IEEE ICONAT 2026
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {SITE_CONFIG.aboutBio}
            </p>

            <div className="space-y-2">
              {EXPERIENCE.map((exp) => (
                <div
                  key={exp.id}
                  className="border border-zinc-800 bg-zinc-950/70 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-white font-semibold">{exp.organization}</span>
                    <span className="text-zinc-500">{exp.period}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    {exp.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 03 // Television — Projects & Research */}
        {(activeStation === 0 || activeStation === 2) && (
          <section className="border border-zinc-800/90 bg-[#080a10] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-red-400 uppercase">
                03 // TELEVISION — PROJECTS &amp; RESEARCH
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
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
                      ? { borderColor: p.accentColor, backgroundColor: `${p.accentColor}20` }
                      : undefined
                  }
                  className={`px-2.5 py-1 border font-mono text-[10px] uppercase shrink-0 ${
                    idx === activeProjectIdx ? "text-white" : "border-zinc-800 text-zinc-400"
                  }`}
                >
                  {`${p.index} ${p.title.split(" ")[0]}`}
                </button>
              ))}
            </div>

            <div className="border border-zinc-800 bg-black overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedProject.imageSrc}
                alt={selectedProject.title}
                className="w-full h-44 object-cover"
              />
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
                      className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProject(selectedProject)}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3 py-2 border font-mono text-[11px] uppercase tracking-widest text-white"
                  style={{
                    borderColor: selectedProject.accentColor,
                    backgroundColor: `${selectedProject.accentColor}24`,
                  }}
                >
                  OPEN FULL DOSSIER <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 04 // Standard Monitor — Technical Depth */}
        {(activeStation === 0 || activeStation === 3) && (
          <section className="border border-zinc-800/90 bg-[#080a10] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-amber-400 uppercase">
                04 // MONITOR — TECHNICAL DEPTH
              </span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {SKILL_GROUPS.map((g, i) => (
                <button
                  key={g.category}
                  type="button"
                  onClick={() => setActiveSkillGroupIdx(i)}
                  className={`px-2.5 py-1 border font-mono text-[10px] uppercase shrink-0 ${
                    i === activeSkillGroupIdx
                      ? "border-amber-400 bg-amber-500/20 text-white"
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
                  className="border border-zinc-800 bg-zinc-950/75 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-white font-semibold">
                      {item.name}
                    </span>
                    <span className="font-mono text-[9px] text-amber-400 uppercase">
                      {item.depthTag}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 05 // Ultrawide Monitor — Timeline & Contact */}
        {(activeStation === 0 || activeStation === 4) && (
          <section className="border border-zinc-800/90 bg-[#080a10] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <span className="font-mono text-[10px] tracking-widest text-emerald-400 uppercase">
                05 // ULTRAWIDE — TIMELINE &amp; CONTACT
              </span>
            </div>

            <div className="space-y-2">
              {TIMELINE_ENTRIES.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="border border-zinc-800 bg-zinc-950/75 p-3"
                >
                  <div className="flex justify-between font-mono text-[9px] text-emerald-400">
                    <span>{entry.period}</span>
                    <span>{entry.type}</span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white mt-0.5">
                    {entry.title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    {entry.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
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
          </section>
        )}
      </main>
    </div>
  );
}
