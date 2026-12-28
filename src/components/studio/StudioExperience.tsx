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
import {
  consumePendingArrival,
  hasSeenStudioIntro,
  markStudioIntroSeen,
  setPendingArrival,
} from "./studioTransition";
import StudioHUD from "./StudioHUD";
import { MobileScreenOverrides } from "./StudioScreens";
import MobileStudioExperience from "./MobileStudioExperience";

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
  const lastReportedScrollRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const navTriggeredRef = useRef(false);
  const directJumpRef = useRef<DirectJumpRequest | null>(null);
  const jumpNonceRef = useRef(0);
  const portalTimerRef = useRef<number | null>(null);

  const [sessionChecked, setSessionChecked] = useState(false);
  const [initialStationIdx, setInitialStationIdx] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [transitioningToClassic, setTransitioningToClassic] = useState(false);
  const [arrivingFromClassic, setArrivingFromClassic] = useState(false);
  const [chapters, setChapters] = useState<StudioScrollChapters>({
    stationIdx: 0,
    tvStep: 0,
    projectorStep: 0,
    monitorStep: 0,
    ultrawideStep: 0,
  });
  const [mobileOverrides, setMobileOverrides] = useState<MobileScreenOverrides>({
    expIdx: null,
    projectIdx: null,
    monitorMode: null,
    monitorIdx: null,
    timelineIdx: null,
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLowTier, setIsLowTier] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const updateMobileOverrides = useCallback(
    (patch: Partial<MobileScreenOverrides>) => {
      setMobileOverrides((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const triggerClassicTransition = useCallback(() => {
    if (navTriggeredRef.current) return;
    navTriggeredRef.current = true;
    markStudioIntroSeen();
    setPendingArrival("to-classic");
    setTransitioningToClassic(true);
    portalTimerRef.current = window.setTimeout(() => {
      router.push("/classic");
    }, 420);
  }, [router]);

  useEffect(() => {
    router.prefetch("/classic");

    const checkViewportAndCaps = () => {
      setIsMobile(window.innerWidth < 768);
    };

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const arrival = consumePendingArrival();
    const alreadySeen = hasSeenStudioIntro();
    const startAtEnd = arrival === "to-studio-end";
    const startWideSkipIntro = arrival === "to-studio-wide" || alreadySeen;
    const startStation = startAtEnd ? 4 : 0;
    const startScroll = startAtEnd ? STUDIO_STATIONS[4].scrollCenter : 0;

    let arriveTimer: number | null = null;

    const raf = requestAnimationFrame(() => {
      checkViewportAndCaps();
      setReducedMotion(mq.matches);
      setInitialStationIdx(startStation);
      scrollProgressRef.current = startScroll;
      setScrollProgress(startScroll);
      setChapters(getStudioScrollChapters(startScroll));

      if (mq.matches || startAtEnd || startWideSkipIntro) {
        setIntroDone(true);
      }
      if (arrival === "to-studio-end" || arrival === "to-studio-wide") {
        setArrivingFromClassic(true);
        arriveTimer = window.setTimeout(() => {
          setArrivingFromClassic(false);
        }, 90);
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
      if (arriveTimer !== null) window.clearTimeout(arriveTimer);
      if (portalTimerRef.current !== null) window.clearTimeout(portalTimerRef.current);
      window.removeEventListener("resize", checkViewportAndCaps);
    };
  }, [router]);

  useEffect(() => {
    if (!sessionChecked || !webglSupported) return;

    const initialTargetScroll =
      initialStationIdx === 4 ? STUDIO_STATIONS[4].scrollCenter : 0;

    const handleScrollValue = (pRaw: number) => {
      const p = Math.max(0, Math.min(1, pRaw || 0));
      scrollProgressRef.current = p;

      // Throttle React state updates to avoid re-rendering at 120Hz while keeping 3D ref instant
      const prev = lastReportedScrollRef.current;
      const crossedWide = (prev < 0.05) !== (p < 0.05);
      const crossedPortal =
        (prev < STATION_SCROLL_RANGES.classicPortalStart) !==
        (p < STATION_SCROLL_RANGES.classicPortalStart);
      if (
        crossedWide ||
        crossedPortal ||
        p === 0 ||
        p === 1 ||
        Math.abs(p - prev) >= 0.006
      ) {
        lastReportedScrollRef.current = p;
        setScrollProgress(p);
      }

      if (
        p >= STATION_SCROLL_RANGES.classicPortalTrigger &&
        !navTriggeredRef.current
      ) {
        triggerClassicTransition();
      }
    };

    // On touch phones, use native momentum scroll (smooth 60/120Hz iOS/Android feel)
    if (isMobile) {
      const maxInit = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      window.scrollTo({ top: initialTargetScroll * maxInit, behavior: "auto" });
      scrollProgressRef.current = initialTargetScroll;

      const onNativeScroll = () => {
        const max = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        handleScrollValue(window.scrollY / max);
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onNativeScroll);
      };
    }

    const lenis = new Lenis({
      duration: reducedMotion ? 0.1 : 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
    });
    lenisRef.current = lenis;

    const maxScrollInit = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    lenis.scrollTo(initialTargetScroll * maxScrollInit, {
      immediate: true,
      force: true,
    });
    scrollProgressRef.current = initialTargetScroll;

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      handleScrollValue(progress);
    });

    let animId = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [
    sessionChecked,
    isMobile,
    webglSupported,
    reducedMotion,
    initialStationIdx,
    triggerClassicTransition,
  ]);

  const handleIntroComplete = useCallback(() => {
    markStudioIntroSeen();
    setIntroDone(true);
  }, []);

  const handleJumpToStation = useCallback((stationIdx: number) => {
    const st = STUDIO_STATIONS[stationIdx];
    if (!st) return;
    markStudioIntroSeen();
    setIntroDone(true);

    // Clear manual mobile thumb overrides when jumping stations so screen matches destination
    setMobileOverrides({
      expIdx: null,
      projectIdx: null,
      monitorMode: null,
      monitorIdx: null,
      timelineIdx: null,
    });

    jumpNonceRef.current += 1;
    directJumpRef.current = {
      stationIdx,
      nonce: jumpNonceRef.current,
    };

    const targetScroll = st.scrollCenter;
    scrollProgressRef.current = targetScroll;
    lastReportedScrollRef.current = targetScroll;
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
  }, []);

  // Only fall back to 2D if WebGL is genuinely unavailable on the device
  if (!webglSupported) {
    return (
      <>
        <MobileStudioExperience
          initialIntroDone={introDone || !sessionChecked}
          arrivingFromClassic={arrivingFromClassic}
          transitioningToClassic={transitioningToClassic}
          startAtEnd={initialStationIdx === 4}
          onIntroComplete={handleIntroComplete}
          onNavigateClassic={triggerClassicTransition}
          onSelectProject={setSelectedProject}
        />
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </>
    );
  }

  return (
    <div className="relative bg-[#06070a] text-zinc-100">
      {!isMobile && <CustomCursor />}

      {sessionChecked && (
        <StudioScene
          scrollProgressRef={scrollProgressRef}
          directJumpRef={directJumpRef}
          initialStationIdx={initialStationIdx}
          introDone={introDone}
          reducedMotion={reducedMotion}
          isLowTier={isLowTier}
          isMobile={isMobile}
          chapters={chapters}
          mobileOverrides={mobileOverrides}
          onIntroComplete={handleIntroComplete}
          onChaptersChange={setChapters}
          onOpenProject={setSelectedProject}
          onJumpToStation={handleJumpToStation}
          fallback={
            <MobileStudioExperience
              initialIntroDone={true}
              arrivingFromClassic={false}
              transitioningToClassic={transitioningToClassic}
              startAtEnd={false}
              onIntroComplete={handleIntroComplete}
              onNavigateClassic={triggerClassicTransition}
              onSelectProject={setSelectedProject}
            />
          }
        />
      )}

      <StudioHUD
        introDone={introDone}
        isMobile={isMobile}
        chapters={chapters}
        mobileOverrides={mobileOverrides}
        scrollProgress={scrollProgress}
        transitioningToClassic={transitioningToClassic}
        arrivingFromClassic={arrivingFromClassic}
        onSkipIntro={handleIntroComplete}
        onJumpToStation={handleJumpToStation}
        onNavigateClassic={triggerClassicTransition}
        onUpdateMobileOverrides={updateMobileOverrides}
        onOpenProject={setSelectedProject}
      />

      {/* Scroll track covering intro handoff -> 5 studio stations -> Classic View portal */}
      <div
        aria-hidden="true"
        className="relative z-0 h-[640vh] md:h-[900vh] pointer-events-none"
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
