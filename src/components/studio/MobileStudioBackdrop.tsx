"use client";

import React, { useEffect, useRef } from "react";

/**
 * Lightweight 60fps Canvas2D neural constellation + drifting studio motes
 * behind the mobile Studio frames. Instant frame-0 paint with zero WebGL overhead.
 */
export default function MobileStudioBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const nodeCount = 26;
    const palette = ["#38bdf8", "#ef4444", "#f59e0b", "#10b981"];
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: ((Math.sin(i * 12.9898 + 1.1) * 43758.5453) % 1 + 1) % 1 * width,
      y: ((Math.sin(i * 78.233 + 2.3) * 43758.5453) % 1 + 1) % 1 * height,
      vx: (((Math.sin(i * 39.4) * 43758.5453) % 1 + 1) % 1 - 0.5) * 0.28,
      vy: (((Math.sin(i * 51.7) * 43758.5453) % 1 + 1) % 1 - 0.5) * 0.24,
      r: 1.3 + (i % 3) * 0.65,
      color: palette[i % palette.length],
    }));

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const scrollShift = (window.scrollY * 0.08) % Math.max(1, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -10) a.x = width + 10;
          if (a.x > width + 10) a.x = -10;
          if (a.y < -10) a.y = height + 10;
          if (a.y > height + 10) a.y = -10;
        }
        const ay = (a.y - scrollShift + height) % height;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = (b.y - scrollShift + height) % height;
          const dx = a.x - b.x;
          const dy = ay - by;
          const dist = Math.hypot(dx, dy);
          if (dist < 118) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - dist / 118) * 0.14})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(a.x, ay);
            ctx.lineTo(b.x, by);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.color;
        ctx.globalAlpha = 0.58;
        ctx.beginPath();
        ctx.arc(a.x, ay, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        backgroundColor: "#06070c",
        backgroundImage:
          "radial-gradient(circle at 20% 10%, rgba(192,132,87,0.18), transparent 44%), radial-gradient(circle at 86% 24%, rgba(56,189,248,0.16), transparent 46%), radial-gradient(circle at 50% 82%, rgba(239,68,68,0.11), transparent 50%)",
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full opacity-90" />
    </div>
  );
}
