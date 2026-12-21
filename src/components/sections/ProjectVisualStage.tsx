"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ProjectItem } from "@/data/portfolio";

export default function ProjectVisualStage({
  project,
  className = "h-44 sm:h-56 lg:h-[265px] border-b border-zinc-800/80",
}: {
  project: ProjectItem;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || window.matchMedia("(pointer: coarse)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 8 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      style={{ transformStyle: "preserve-3d" }}
      data-cursor="INSPECT"
      className={`relative w-full overflow-hidden bg-[#060609] transition-colors ${className}`}
    >
      {/* Bespoke High-Resolution Project Artwork */}
      <Image
        src={project.imageSrc}
        alt={`${project.title} — ${project.subtitle}`}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 brightness-95 group-hover:brightness-105"
      />

      {/* Cinematic Atmospheric Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#040406]/90 via-[#040406]/20 to-transparent" />
      <div className="scanline-sweep pointer-events-none" />
      <div
        className="absolute inset-0 opacity-20 mix-blend-screen pointer-events-none"
        style={{
          background: `radial-gradient(circle at 80% 20%, ${project.accentColor}, transparent 60%)`,
        }}
      />

      {/* Top HUD Telemetry Bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 font-mono text-[10px] tracking-widest uppercase">
        <span className="px-2 py-0.5 bg-black/75 border border-zinc-800 text-zinc-300 backdrop-blur-sm truncate">
          {project.demoLabel}
        </span>
        <span
          className="px-2 py-0.5 bg-black/80 border backdrop-blur-sm shrink-0"
          style={{ borderColor: project.accentColor, color: project.accentColor }}
        >
          {project.category}
        </span>
      </div>

      {/* Bottom Framing Strip */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 font-mono text-[10px] tracking-widest text-zinc-300 uppercase">
        <span className="truncate">{project.highlights[0]}</span>
        <span className="text-white/85 group-hover:text-sky-400 transition-colors shrink-0">
          {`${project.index} // INSPECT`} &rarr;
        </span>
      </div>
    </motion.div>
  );
}
