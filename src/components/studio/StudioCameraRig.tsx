"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  DirectJumpRequest,
  INTRO_DURATION_SEC,
  STUDIO_STATIONS,
  evaluateIntroAnimation,
  evaluateStationLandingPose,
  evaluateStudioCamera,
  StudioScrollChapters,
} from "./studioConfig";

interface StudioCameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  directJumpRef: React.MutableRefObject<DirectJumpRequest | null>;
  initialStationIdx: number;
  introDone: boolean;
  reducedMotion: boolean;
  isPortrait: boolean;
  gateOpenRef: React.MutableRefObject<number>;
  onIntroComplete: () => void;
  onChaptersChange: (chapters: StudioScrollChapters) => void;
}

export default function StudioCameraRig({
  scrollProgressRef,
  directJumpRef,
  initialStationIdx,
  introDone,
  reducedMotion,
  isPortrait,
  gateOpenRef,
  onIntroComplete,
  onChaptersChange,
}: StudioCameraRigProps) {
  const initialScroll = STUDIO_STATIONS[initialStationIdx]?.scrollCenter ?? 0;
  const introElapsedRef = useRef(0);
  const introWarmedRef = useRef(false);
  const introFinishedRef = useRef(introDone);
  const smoothedScrollRef = useRef(initialScroll);
  const lastChapterKeyRef = useRef("");
  const lastJumpNonceRef = useRef(0);

  const activeTargetRef = useRef(new THREE.Vector3(-0.35, 1.46, -1.45));
  const directFlightRef = useRef({
    active: false,
    elapsed: 0,
    duration: 0.85,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    startFov: 44,
    endPos: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    endFov: 41,
    destScroll: 0,
  });

  const basePos = useRef(new THREE.Vector3());
  const baseTarget = useRef(new THREE.Vector3());
  const finalPos = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const lookDir = useRef(new THREE.Vector3());
  const upVec = useRef(new THREE.Vector3(0, 1, 0));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const cam = state.camera;

    // Consume explicit click-to-focus / station-jump requests before evaluating rail
    const req = directJumpRef.current;
    if (req && req.nonce !== lastJumpNonceRef.current) {
      lastJumpNonceRef.current = req.nonce;
      introFinishedRef.current = true;
      gateOpenRef.current = 1;

      const f = directFlightRef.current;
      f.startPos.copy(cam.position);
      f.startTarget.copy(activeTargetRef.current);
      f.startFov = cam instanceof THREE.PerspectiveCamera ? cam.fov : 44;

      const dest = evaluateStationLandingPose(
        req.stationIdx,
        f.endPos,
        f.endTarget,
        isPortrait
      );
      f.endFov = dest.fov;
      f.destScroll = dest.scroll;

      const travelDist = f.startPos.distanceTo(f.endPos);
      f.duration = reducedMotion
        ? 0.08
        : THREE.MathUtils.clamp(0.65 + travelDist * 0.055, 0.72, 1.05);
      f.elapsed = 0;
      f.active = true;

      smoothedScrollRef.current = dest.scroll;
      lastChapterKeyRef.current = `${dest.chapters.stationIdx}-${dest.chapters.tvStep}-${dest.chapters.projectorStep}-${dest.chapters.monitorStep}-${dest.chapters.ultrawideStep}`;
      onChaptersChange(dest.chapters);
    }

    // 1. Opening Drop-In + Studio Gate Reveal Sequence
    if (!introDone && !introFinishedRef.current) {
      if (reducedMotion || scrollProgressRef.current > 0.01) {
        introFinishedRef.current = true;
        gateOpenRef.current = 1;
        onIntroComplete();
      } else {
        // Hold first frame at t=0 so heavy WebGL shader compilation never skips Act 1
        if (introWarmedRef.current) {
          introElapsedRef.current += Math.min(delta, 0.12);
        } else {
          introWarmedRef.current = true;
        }
        const p = Math.min(1, introElapsedRef.current / INTRO_DURATION_SEC);
        const { fov, gateOpenAmount } = evaluateIntroAnimation(
          p,
          basePos.current,
          baseTarget.current,
          isPortrait
        );
        gateOpenRef.current = gateOpenAmount;
        activeTargetRef.current.copy(baseTarget.current);

        cam.position.copy(basePos.current);
        cam.lookAt(baseTarget.current);
        if (cam instanceof THREE.PerspectiveCamera) {
          cam.fov = fov;
          cam.updateProjectionMatrix();
        }
        cam.updateMatrixWorld();

        if (p >= 1) {
          introFinishedRef.current = true;
          onIntroComplete();
        }
        return;
      }
    }

    // Keep studio gate open once intro is complete
    gateOpenRef.current = 1;

    // 2. Direct Point-to-Point Camera Flight on Screen / Pill Click (zero speed-scroll)
    const f = directFlightRef.current;
    if (f.active) {
      const userScrolledAway =
        f.elapsed > 0.18 &&
        Math.abs(scrollProgressRef.current - f.destScroll) >
          (isPortrait ? 0.032 : 0.018);
      if (userScrolledAway) {
        f.active = false;
      } else {
        f.elapsed += Math.min(delta, 0.08);
        const rawU = Math.min(1, f.elapsed / Math.max(0.01, f.duration));
        const u = rawU * rawU * (3 - 2 * rawU);

        basePos.current.lerpVectors(f.startPos, f.endPos, u);
        if (f.startPos.distanceTo(f.endPos) > 1.8) {
          basePos.current.y += Math.sin(u * Math.PI) * 0.14;
        }
        baseTarget.current.lerpVectors(f.startTarget, f.endTarget, u);
        activeTargetRef.current.copy(baseTarget.current);

        const flightParallax = reducedMotion || isPortrait ? 0 : 0.035;
        lookDir.current.subVectors(baseTarget.current, basePos.current).normalize();
        rightVec.current.crossVectors(lookDir.current, upVec.current).normalize();
        finalPos.current
          .copy(basePos.current)
          .addScaledVector(rightVec.current, state.pointer.x * flightParallax);
        finalPos.current.y += state.pointer.y * (flightParallax * 0.6);

        cam.position.copy(finalPos.current);
        cam.lookAt(baseTarget.current);

        if (cam instanceof THREE.PerspectiveCamera) {
          cam.fov = THREE.MathUtils.lerp(f.startFov, f.endFov, u);
          cam.updateProjectionMatrix();
        }
        cam.updateMatrixWorld();

        if (rawU >= 1) {
          f.active = false;
          smoothedScrollRef.current = f.destScroll;
        }
        return;
      }
    }

    // 3. Scroll-Driven 5-Station Camera Rail
    const targetScroll = scrollProgressRef.current;
    const dampSpeed = reducedMotion ? 18 : 8.0;
    smoothedScrollRef.current = THREE.MathUtils.damp(
      smoothedScrollRef.current,
      targetScroll,
      dampSpeed,
      dt
    );

    const { fov, chapters } = evaluateStudioCamera(
      smoothedScrollRef.current,
      basePos.current,
      baseTarget.current,
      isPortrait
    );
    activeTargetRef.current.copy(baseTarget.current);

    const key = `${chapters.stationIdx}-${chapters.tvStep}-${chapters.projectorStep}-${chapters.monitorStep}-${chapters.ultrawideStep}`;
    if (key !== lastChapterKeyRef.current) {
      lastChapterKeyRef.current = key;
      onChaptersChange(chapters);
    }

    const parallaxScale =
      reducedMotion || isPortrait
        ? 0
        : chapters.stationIdx === 0
        ? 0.14
        : 0.035;
    lookDir.current.subVectors(baseTarget.current, basePos.current).normalize();
    rightVec.current.crossVectors(lookDir.current, upVec.current).normalize();

    finalPos.current
      .copy(basePos.current)
      .addScaledVector(rightVec.current, state.pointer.x * parallaxScale);
    finalPos.current.y += state.pointer.y * (parallaxScale * 0.6);

    cam.position.copy(finalPos.current);
    cam.lookAt(baseTarget.current);

    if (cam instanceof THREE.PerspectiveCamera) {
      if (Math.abs(cam.fov - fov) > 0.02) {
        cam.fov = THREE.MathUtils.damp(cam.fov, fov, 7.5, dt);
        cam.updateProjectionMatrix();
      }
    }
    cam.updateMatrixWorld();
  });

  return null;
}
