"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import WebGLErrorBoundary from "@/components/three/ErrorBoundary";
import { ProjectItem } from "@/data/portfolio";
import {
  DirectJumpRequest,
  StudioScrollChapters,
  evaluateStationLandingPose,
} from "./studioConfig";
import { createStudioTextures } from "./proceduralTextures";
import StudioRoom from "./StudioRoom";
import StudioScreens, { MobileScreenOverrides } from "./StudioScreens";
import StudioDeskAndProps from "./StudioDeskAndProps";
import StudioDecor from "./StudioDecor";
import StudioGateAndExterior from "./StudioGateAndExterior";
import StudioCameraRig from "./StudioCameraRig";

interface StudioSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  directJumpRef: React.MutableRefObject<DirectJumpRequest | null>;
  initialStationIdx: number;
  introDone: boolean;
  reducedMotion: boolean;
  isLowTier: boolean;
  isMobile: boolean;
  chapters: StudioScrollChapters;
  mobileOverrides: MobileScreenOverrides;
  onIntroComplete: () => void;
  onChaptersChange: (chapters: StudioScrollChapters) => void;
  onOpenProject: (project: ProjectItem) => void;
  onJumpToStation: (stationIdx: number) => void;
  fallback: React.ReactNode;
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 78.233 + 19.19) * 43758.5453;
  return x - Math.floor(x);
}

function StudioDustMotes({ reducedMotion }: { reducedMotion: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const count = 85;
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (seededNoise(i * 3 + 1) - 0.5) * 9.5;
      pos[i * 3 + 1] = 0.35 + seededNoise(i * 3 + 2) * 3.6;
      pos[i * 3 + 2] = -3.8 + seededNoise(i * 3 + 3) * 9.0;
      phase[i] = seededNoise(i * 7) * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
      },
    };
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value =
        state.clock.getElapsedTime() * (reducedMotion ? 0.1 : 1);
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          uniform float uTime;
          attribute float aPhase;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.25 + aPhase) * 0.08;
            p.x += cos(uTime * 0.18 + aPhase) * 0.06;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(16.0 / -mv.z, 1.5, 4.0);
            vAlpha = 0.16 + 0.12 * sin(uTime * 0.8 + aPhase);
          }
        `}
        fragmentShader={/* glsl */ `
          varying float vAlpha;
          void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float soft = pow(1.0 - d * 2.0, 2.0);
            gl_FragColor = vec4(0.75, 0.86, 1.0, soft * vAlpha);
          }
        `}
      />
    </points>
  );
}

function StudioInterior({
  scrollProgressRef,
  directJumpRef,
  initialStationIdx,
  introDone,
  reducedMotion,
  isLowTier,
  isMobile,
  chapters,
  mobileOverrides,
  portalRef,
  onIntroComplete,
  onChaptersChange,
  onOpenProject,
  onJumpToStation,
}: Omit<StudioSceneProps, "fallback"> & {
  portalRef: React.RefObject<HTMLDivElement | null>;
}) {
  const textures = useMemo(() => createStudioTextures(), []);
  const gateOpenRef = useRef(introDone ? 1 : 0);

  useEffect(() => {
    return () => textures.dispose();
  }, [textures]);

  return (
    <>
      <StudioCameraRig
        scrollProgressRef={scrollProgressRef}
        directJumpRef={directJumpRef}
        initialStationIdx={initialStationIdx}
        introDone={introDone}
        reducedMotion={reducedMotion}
        isPortrait={isMobile}
        gateOpenRef={gateOpenRef}
        onIntroComplete={onIntroComplete}
        onChaptersChange={onChaptersChange}
      />
      <StudioRoom
        textures={textures}
        isLowTier={isLowTier}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
      <StudioGateAndExterior
        textures={textures}
        gateOpenRef={gateOpenRef}
        isLowTier={isLowTier || isMobile}
      />
      <StudioDeskAndProps textures={textures} isLowTier={isLowTier || isMobile} />
      <StudioDecor textures={textures} />
      <StudioScreens
        textures={textures}
        isLowTier={isLowTier}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        introDone={introDone}
        chapters={chapters}
        mobileOverrides={mobileOverrides}
        portalRef={portalRef}
        onOpenProject={onOpenProject}
        onJumpToStation={onJumpToStation}
      />
      {!reducedMotion && !isMobile && <StudioDustMotes reducedMotion={reducedMotion} />}
    </>
  );
}

const StudioScene = React.memo(function StudioScene({
  scrollProgressRef,
  directJumpRef,
  initialStationIdx,
  introDone,
  reducedMotion,
  isLowTier,
  isMobile,
  chapters,
  mobileOverrides,
  onIntroComplete,
  onChaptersChange,
  onOpenProject,
  onJumpToStation,
  fallback,
}: StudioSceneProps) {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const [dpr, setDpr] = useState<number>(isLowTier || isMobile ? 1 : 1.5);

  const initialCamera = useMemo(() => {
    if (!introDone) {
      return {
        position: (isMobile ? [-2.4, 11.4, 26.8] : [-3.6, 11.8, 25.5]) as [
          number,
          number,
          number,
        ],
        fov: isMobile ? 66 : 52,
      };
    }
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const { fov } = evaluateStationLandingPose(
      initialStationIdx,
      pos,
      tgt,
      isMobile
    );
    return {
      position: [pos.x, pos.y, pos.z] as [number, number, number],
      fov,
    };
  }, [introDone, initialStationIdx, isMobile]);

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div ref={portalRef} className="fixed inset-0 z-10 h-[100dvh] w-full touch-pan-y">
        <Canvas
          shadows={isMobile ? false : { type: THREE.PCFShadowMap }}
          dpr={isMobile ? [1, 2] : dpr}
          camera={{
            position: initialCamera.position,
            fov: initialCamera.fov,
            near: 0.1,
            far: 72,
          }}
          gl={{
            antialias: isMobile ? true : !isLowTier,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: isMobile ? 1.24 : 1.18,
          }}
        >
          {!isMobile && (
            <PerformanceMonitor
              onDecline={() => setDpr(1)}
              onIncline={() =>
                setDpr(isLowTier ? 1 : Math.min(1.6, window.devicePixelRatio || 1))
              }
            />
          )}
          <color attach="background" args={["#06070a"]} />
          <fog attach="fog" args={["#06070a", 18.0, 50]} />

          <ambientLight intensity={isMobile ? 0.65 : 0.48} color="#c2d6f4" />
          <hemisphereLight args={["#8fd3ff", "#2e2017", isMobile ? 0.68 : 0.56]} />

          <directionalLight
            position={[2.4, 4.35, 3.2]}
            intensity={1.6}
            color="#eef4ff"
            castShadow={!isMobile}
            shadow-mapSize={isLowTier ? [512, 512] : [1024, 1024]}
            shadow-camera-near={0.5}
            shadow-camera-far={18}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={5}
            shadow-camera-bottom={-5}
            shadow-bias={-0.0004}
          />

          <pointLight
            position={[-1.9, 3.25, 0.8]}
            intensity={5.4}
            distance={12.5}
            decay={2}
            color="#7dd3fc"
          />

          <pointLight
            position={[3.6, 2.55, -0.25]}
            intensity={5.6}
            distance={11.5}
            decay={2}
            color="#ffae63"
          />

          <Suspense fallback={null}>
            <StudioInterior
              scrollProgressRef={scrollProgressRef}
              directJumpRef={directJumpRef}
              initialStationIdx={initialStationIdx}
              introDone={introDone}
              reducedMotion={reducedMotion}
              isLowTier={isLowTier}
              isMobile={isMobile}
              chapters={chapters}
              mobileOverrides={mobileOverrides}
              portalRef={portalRef}
              onIntroComplete={onIntroComplete}
              onChaptersChange={onChaptersChange}
              onOpenProject={onOpenProject}
              onJumpToStation={onJumpToStation}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
});

export default StudioScene;
