"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const [active, setActive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const coordRef = useRef<HTMLSpanElement>(null);

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);

  // Outer trailing ring (fluid spring)
  const ringX = useSpring(rawX, { damping: 22, stiffness: 260, mass: 0.45 });
  const ringY = useSpring(rawY, { damping: 22, stiffness: 260, mass: 0.45 });

  // Soft ambient pointer spotlight
  const glowX = useSpring(rawX, { damping: 32, stiffness: 130, mass: 0.9 });
  const glowY = useSpring(rawY, { damping: 32, stiffness: 130, mass: 0.9 });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (coordRef.current) {
        coordRef.current.textContent = `${String(Math.round(e.clientX)).padStart(4, "0")}.${String(Math.round(e.clientY)).padStart(4, "0")}`;
      }
      setActive((prev) => (prev ? prev : true));
    };

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const labeled = target.closest("[data-cursor]") as HTMLElement | null;
      if (labeled) {
        setCursorLabel(labeled.getAttribute("data-cursor"));
        return;
      }
      const interactive = target.closest("a, button, [role='button']");
      if (interactive) {
        setCursorLabel("OPEN");
        return;
      }
      setCursorLabel(null);
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setActive(false);

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseover", handleOver);
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseover", handleOver);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [rawX, rawY]);

  if (!active) return null;

  const isExpanded = Boolean(cursorLabel);

  return (
    <>
      {/* Ambient crimson + cyan dual pointer spotlight */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-10 hidden md:block"
        style={{
          x: glowX,
          y: glowY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <div className="w-80 h-80 rounded-full bg-gradient-to-tr from-red-600/15 via-sky-500/10 to-violet-500/10 blur-[85px]" />
      </motion.div>

      {/* Precision inner crosshair + live coordinate tag */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:block"
        style={{
          x: rawX,
          y: rawY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <div className="relative flex items-center justify-center">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-transform duration-150 ${
              isPressed ? "scale-150 bg-white" : "bg-red-500"
            }`}
          />
          {!isExpanded && (
            <span
              ref={coordRef}
              className="absolute left-5 top-3 font-mono text-[8px] tracking-widest text-zinc-500 whitespace-nowrap"
            >
              0000.0000
            </span>
          )}
        </div>
      </motion.div>

      {/* Trailing architectural ring + contextual action label */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998] hidden md:flex items-center justify-center"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          animate={{
            width: isExpanded ? 82 : 34,
            height: isExpanded ? 82 : 34,
            scale: isPressed ? 0.84 : 1,
            rotate: isExpanded ? 45 : 0,
            borderColor: isExpanded
              ? "rgba(56, 189, 248, 0.9)"
              : "rgba(255, 255, 255, 0.34)",
            backgroundColor: isExpanded
              ? "rgba(14, 165, 233, 0.14)"
              : "rgba(0, 0, 0, 0)",
          }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="rounded-full border flex items-center justify-center backdrop-blur-[1px]"
        >
          {cursorLabel && (
            <span
              className="font-mono text-[9px] font-semibold tracking-widest text-white uppercase -rotate-45"
            >
              {cursorLabel}
            </span>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}
