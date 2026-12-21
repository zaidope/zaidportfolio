"use client";

import { useEffect } from "react";

interface IntroSequenceProps {
  onComplete: () => void;
  onLightingReveal: () => void;
}

// Instant non-blocking entrance reveal: triggers 3D studio lighting and typography immediately
export default function IntroSequence({
  onComplete,
  onLightingReveal,
}: IntroSequenceProps) {
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      onLightingReveal();
      onComplete();
    });
    return () => cancelAnimationFrame(raf);
  }, [onComplete, onLightingReveal]);

  return null;
}
