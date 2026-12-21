"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight, Layers, Cpu } from "lucide-react";
import { ProjectItem } from "@/data/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (project) {
      window.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#09090d] border border-zinc-800 p-5 sm:p-6 md:p-10 max-h-[88vh] overflow-y-auto overscroll-contain"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800/80 pb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-xs text-zinc-500">
                    {project.index}
                  </span>
                  <span
                    className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border"
                    style={{
                      borderColor: project.accentColor,
                      color: project.accentColor,
                    }}
                  >
                    {project.category}
                  </span>
                </div>
                <h3 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">
                  {project.title}
                </h3>
                <p className="text-zinc-400 text-sm md:text-base mt-1">
                  {project.subtitle}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 border border-zinc-800 text-zinc-400 hover:text-white hover:border-red-500 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Hero Project Visual */}
            <div className="relative w-full h-56 md:h-72 mt-6 border border-zinc-800 overflow-hidden bg-black">
              <Image
                src={project.imageSrc}
                alt={project.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 font-mono text-[10px] tracking-widest text-zinc-300 uppercase">
                {project.demoLabel}
              </div>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-widest text-red-500 mb-2">
                    {"01 // PROBLEM STATEMENT"}
                  </h4>
                  <p className="text-zinc-300 text-sm leading-relaxed">
                    {project.problemStatement}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-widest text-red-500 mb-2">
                    {"02 // TECHNICAL APPROACH"}
                  </h4>
                  <p className="text-zinc-300 text-sm leading-relaxed">
                    {project.technicalApproach}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-widest text-red-500 mb-2">
                    {"03 // KEY CAPABILITIES"}
                  </h4>
                  <ul className="space-y-1.5">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="text-xs font-mono text-zinc-300 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 bg-red-500 inline-block" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-6">
                {/* System Architecture Flow */}
                <div className="border border-zinc-800 bg-zinc-950/80 p-5">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-3">
                    <Layers className="w-3.5 h-3.5 text-red-500" />
                    ARCHITECTURE PIPELINE
                  </div>
                  <div className="space-y-2 border-l-2 border-red-600 pl-3">
                    {project.architectureSummary.split(" -> ").map((step, i) => (
                      <div key={step} className="font-mono text-xs text-zinc-300">
                        <span className="text-red-500 mr-2">{`0${i + 1}`}</span>
                        {step}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stack */}
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-3">
                    <Cpu className="w-3.5 h-3.5 text-red-500" />
                    TECHNOLOGY STACK
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-zinc-800/80 pt-6 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[11px] text-zinc-500 uppercase">
                {`CLASSIFICATION: ${project.category}`}
              </span>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-mono text-xs uppercase tracking-wider hover:bg-red-600 hover:text-white transition-colors"
              >
                VIEW SOURCE ON GITHUB
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
