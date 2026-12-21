"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function PixelPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [openReal, setOpenReal] = useState(false);

  const drawPixels = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.naturalWidth) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 440;
    const height = 540;
    canvas.width = width;
    canvas.height = height;

    // Crisp 68x84 vibrant mosaic directly from the clean transparent-background cutout
    const cols = 68;
    const rows = 84;

    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d");
    if (!octx) return;

    octx.clearRect(0, 0, cols, rows);
    octx.drawImage(img, 0, 0, cols, rows);

    // Crisp 68x84 mosaic graded in the website's crimson, electric cyan & warm amber studio palette
    const frame = octx.getImageData(0, 0, cols, rows);
    const d = frame.data;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        if (d[i + 3] < 20) {
          d[i + 3] = 0;
          continue;
        }
        const R = d[i];
        const G = d[i + 1];
        const B = d[i + 2];
        const luma = (0.299 * R + 0.587 * G + 0.114 * B) / 255;

        // Smooth horizontal sweep: Crimson (#ef4444) -> subtle warm neutral -> Electric Cyan (#38bdf8) with zero seam
        const u = c / cols;
        const mixCyan = smoothstep(0.12, 0.88, u);
        const edgeBoost = 0.22 + 0.78 * Math.min(1, Math.abs(u - 0.5) * 2.2);
        const rimR = 239 * (1 - mixCyan) + 56 * mixCyan;
        const rimG = 68 * (1 - mixCyan) + 189 * mixCyan;
        const rimB = 68 * (1 - mixCyan) + 248 * mixCyan;

        // Preserve natural face likeness with gentle side-lit site-palette rim glow
        const contrastLuma = Math.max(0.08, Math.min(1, (luma - 0.46) * 1.14 + 0.5));
        const tintStrength = 0.28 * edgeBoost;
        const baseWeight = 1 - tintStrength;

        d[i] = Math.min(255, Math.round(R * baseWeight + rimR * contrastLuma * tintStrength * 1.2));
        d[i + 1] = Math.min(255, Math.round(G * baseWeight + rimG * contrastLuma * tintStrength * 1.15));
        d[i + 2] = Math.min(255, Math.round(B * baseWeight + rimB * contrastLuma * tintStrength * 1.2));
      }
    }
    octx.putImageData(frame, 0, 0);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(off, 0, 0, width, height);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      drawPixels();
    }
  }, [drawPixels]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenReal(false);
    };
    if (openReal) {
      window.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openReal]);

  return (
    <>
      {/* Clean transparent cutout source */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src="/zaid-cutout.png"
        alt=""
        aria-hidden="true"
        onLoad={drawPixels}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => setOpenReal(true)}
        data-cursor="REVEAL"
        aria-label="Reveal original photo of Zaid Azeemulla"
        className="group relative flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
      >
        <div className="relative w-[260px] h-[319px] lg:w-[340px] lg:h-[418px] overflow-hidden">
          {/* Soft crimson + cyan ambient rim light glowing directly behind Zaid's silhouette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-10 bottom-4 rounded-full bg-gradient-to-tr from-red-600/20 via-sky-500/14 to-violet-500/12 blur-3xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"
          />

          <canvas
            ref={canvasRef}
            className="relative z-10 block w-full h-full origin-bottom opacity-95 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-500"
          />
        </div>

        {/* Clean razor-thin grounding baseline so portrait sits intentionally in mid-right space */}
        <div
          aria-hidden="true"
          className="w-full h-px bg-gradient-to-r from-transparent via-red-500/70 to-sky-400/70 opacity-75 group-hover:opacity-100 transition-opacity"
        />

        <div className="w-full flex items-center justify-between pt-2 font-mono text-[9px] tracking-widest uppercase">
          <span className="inline-flex items-center gap-1.5 text-zinc-400 group-hover:text-zinc-200 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ZAID.SYS
          </span>
          <span className="text-sky-400/80 group-hover:text-white transition-colors">
            CLICK FOR HD
          </span>
        </div>
      </button>

      {/* Smooth real photo reveal on click */}
      <AnimatePresence>
        {openReal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={() => setOpenReal(false)}
            className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.9, filter: "blur(16px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, filter: "blur(12px)" }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-[#07070b] border border-zinc-800 overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800/80">
                <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-widest uppercase text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>ZAID AZEEMULLA</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenReal(false)}
                  aria-label="Close portrait"
                  className="p-1.5 border border-zinc-800 text-zinc-400 hover:text-white hover:border-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full aspect-[4/3] bg-black">
                <Image
                  src="/zaid-full-clean.webp"
                  alt="Zaid Azeemulla"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-cover object-left"
                />
              </div>

              <div className="px-5 py-3 border-t border-zinc-800/80 flex items-center justify-between font-mono text-[10px] tracking-widest text-zinc-500 uppercase">
                <span>BENGALURU, INDIA</span>
                <span>ESC OR CLICK OUTSIDE TO CLOSE</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
