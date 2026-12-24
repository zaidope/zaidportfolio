"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Lenis from "lenis";
import { ProjectItem } from "@/data/portfolio";
import CustomCursor from "@/components/ui/CustomCursor";
import ProjectModal from "@/components/ui/ProjectModal";
import {
  DirectJumpRequest,
  STATION_SCROLL_RANGES,
  STUDIO_STATIONS,
  StudioScrollChapters,
  getStudioScrollChapters,
} from "./studioConfig";
import StudioHUD from "./StudioHUD";

const PortfolioExperience = dynamic(
  () => import("@/components/sections/PortfolioExperience"),
  { ssr: false }
);

const INTRO_SEEN_KEY = "zaid_studio_intro_seen";

const StudioScene = dynamic(() => import("./StudioScene"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-[#06070a] flex flex-col items-center justify-center gap-3 font-mono text-xs tracking-widest text-zinc-400 uppercase">
      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
      <span>LOADING 3D STUDIO ENVIRONMENT...</span>
    </div>
  ),
});

export default function StudioExperience() {
  const router = useRouter();
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const navTriggeredRef = useRef(false);
  const directJumpRef = useRef<DirectJumpRequest | null>(null);
  const jumpNonceRef = useRef(0);

  const [sessionChecked, setSessionChecked] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [transitioningToClassic, setTransitioningToClassic] = useState(false);
  const [chapters, setChapters] = useState<StudioScrollChapters>({
    stationIdx: 0,
    tvStep: 0,
    projectorStep: 0,
    monitorStep: 0,
    ultrawideStep: 0,
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLowTier, setIsLowTier] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  useEffect(() => {
    const checkViewportAndCaps = () => {
      setIsMobile(window.innerWidth < 768);
    };

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    window.scrollTo(0, 0);
    scrollProgressRef.current = 0;

    const raf = requestAnimationFrame(() => {
      checkViewportAndCaps();
      setReducedMotion(mq.matches);
      if (mq.matches || alreadySeen) {
        setIntroDone(true);
      }
      setSessionChecked(true);
      const cores = navigator.hardwareConcurrency ?? 8;
      setIsLowTier(cores <= 4 || mq.matches);

      try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2") || c.getContext("webgl");
        if (!gl) setWebglSupported(false);
      } catch {
        setWebglSupported(false);
      }
    });

    window.addEventListener("resize", checkViewportAndCaps);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", checkViewportAndCaps);
    };
  }, []);

  useEffect(() => {
    if (isMobile || !webglSupported) return;

    let portalTimer: number | null = null;

    const lenis = new Lenis({
      duration: reducedMotion ? 0.1 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      const p = Math.max(0, Math.min(1, progress || 0));
      scrollProgressRef.current = p;
      setScrollProgress(p);

      // Scrolling past the final Ultrawide portal smoothly transitions into Classic View
      if (
        p >= STATION_SCROLL_RANGES.classicPortalTrigger &&
        !navTriggeredRef.current
      ) {
        navTriggeredRef.current = true;
        setTransitioningToClassic(true);
        portalTimer = window.setTimeout(() => {
          router.push("/classic");
        }, 320);
      }
    });

    let animId = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      if (portalTimer !== null) window.clearTimeout(portalTimer);
      cancelAnimationFrame(animId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMobile, webglSupported, reducedMotion, router]);

  const markIntroSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    markIntroSeen();
    setIntroDone(true);
  }, [markIntroSeen]);

  const handleJumpToStation = useCallback(
    (stationIdx: number) => {
      const st = STUDIO_STATIONS[stationIdx];
      if (!st) return;
      markIntroSeen();
      setIntroDone(true);

      jumpNonceRef.current += 1;
      directJumpRef.current = {
        stationIdx,
        nonce: jumpNonceRef.current,
      };

      const targetScroll = st.scrollCenter;
      scrollProgressRef.current = targetScroll;
      setScrollProgress(targetScroll);
      setChapters(getStudioScrollChapters(targetScroll));

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = targetScroll * maxScroll;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
      } else {
        window.scrollTo({ top: targetY, behavior: "auto" });
      }
    },
    [markIntroSeen]
  );

  if (isMobile || !webglSupported) {
    return <PortfolioExperience />;
  }

  return (
    <div className="relative bg-[#06070a] text-zinc-100">
      <CustomCursor />

      {sessionChecked && (
        <StudioScene
          scrollProgressRef={scrollProgressRef}
          directJumpRef={directJumpRef}
          introDone={introDone}
          reducedMotion={reducedMotion}
          isLowTier={isLowTier}
          chapters={chapters}
          onIntroComplete={handleIntroComplete}
          onChaptersChange={setChapters}
          onOpenProject={setSelectedProject}
          onJumpToStation={handleJumpToStation}
          fallback={<PortfolioExperience />}
        />
      )}

      <StudioHUD
        introDone={introDone}
        chapters={chapters}
        scrollProgress={scrollProgress}
        transitioningToClassic={transitioningToClassic}
        onSkipIntro={handleIntroComplete}
        onJumpToStation={handleJumpToStation}
      />

      {/* Scroll track covering intro handoff -> 5 studio stations -> Classic View portal */}
      <div
        aria-hidden="true"
        className="relative z-0 h-[900vh] pointer-events-none"
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
