"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import WebGLErrorBoundary from "@/components/three/ErrorBoundary";
import { ProjectItem } from "@/data/portfolio";
import { DirectJumpRequest, StudioScrollChapters } from "./studioConfig";
import { createStudioTextures } from "./proceduralTextures";
import StudioRoom from "./StudioRoom";
import StudioScreens from "./StudioScreens";
import StudioDeskAndProps from "./StudioDeskAndProps";
import StudioGateAndExterior from "./StudioGateAndExterior";
import StudioCameraRig from "./StudioCameraRig";

interface StudioSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  directJumpRef: React.MutableRefObject<DirectJumpRequest | null>;
  introDone: boolean;
  reducedMotion: boolean;
  isLowTier: boolean;
  chapters: StudioScrollChapters;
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
  introDone,
  reducedMotion,
  isLowTier,
  chapters,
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
        introDone={introDone}
        reducedMotion={reducedMotion}
        gateOpenRef={gateOpenRef}
        onIntroComplete={onIntroComplete}
        onChaptersChange={onChaptersChange}
      />
      <StudioRoom
        textures={textures}
        isLowTier={isLowTier}
        reducedMotion={reducedMotion}
      />
      <StudioGateAndExterior
        textures={textures}
        gateOpenRef={gateOpenRef}
        isLowTier={isLowTier}
      />
      <StudioDeskAndProps textures={textures} isLowTier={isLowTier} />
      <StudioScreens
        textures={textures}
        isLowTier={isLowTier}
        reducedMotion={reducedMotion}
        introDone={introDone}
        chapters={chapters}
        portalRef={portalRef}
        onOpenProject={onOpenProject}
        onJumpToStation={onJumpToStation}
      />
      {!reducedMotion && <StudioDustMotes reducedMotion={reducedMotion} />}
    </>
  );
}

export default function StudioScene({
  scrollProgressRef,
  directJumpRef,
  introDone,
  reducedMotion,
  isLowTier,
  chapters,
  onIntroComplete,
  onChaptersChange,
  onOpenProject,
  onJumpToStation,
  fallback,
}: StudioSceneProps) {
  const portalRef = useRef<HTMLDivElement | null>(null);

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div ref={portalRef} className="fixed inset-0 z-10">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={isLowTier ? [1, 1.25] : [1, 1.75]}
          camera={{
            position: introDone ? [0.25, 2.34, 5.75] : [-3.6, 11.8, 25.5],
            fov: introDone ? 44 : 52,
            near: 0.1,
            far: 72,
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={["#06070a"]} />
          <fog attach="fog" args={["#06070a", 18.0, 50]} />

          <ambientLight intensity={0.38} color="#b4ccf0" />
          <hemisphereLight args={["#7ec8ff", "#1c130e", 0.4]} />

          <directionalLight
            position={[2.4, 4.35, 3.2]}
            intensity={1.45}
            color="#e2eeff"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-near={0.5}
            shadow-camera-far={18}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={5}
            shadow-camera-bottom={-5}
            shadow-bias={-0.0004}
          />

          <pointLight
            position={[-1.0, 3.6, 1.6]}
            intensity={3.0}
            distance={10}
            decay={2}
            color="#38bdf8"
          />

          <pointLight
            position={[4.2, 2.4, 0.2]}
            intensity={2.6}
            distance={7.5}
            decay={2}
            color="#fb923c"
          />

          <Suspense fallback={null}>
            <StudioInterior
              scrollProgressRef={scrollProgressRef}
              directJumpRef={directJumpRef}
              introDone={introDone}
              reducedMotion={reducedMotion}
              isLowTier={isLowTier}
              chapters={chapters}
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
}
