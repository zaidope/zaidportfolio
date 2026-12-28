"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Html, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PROJECTS, ProjectItem } from "@/data/portfolio";
import {
  SCREEN_PLACEMENTS,
  PROJECTOR_UNIT_POSITION,
  StudioScrollChapters,
} from "./studioConfig";
import { StudioTextureSet } from "./proceduralTextures";
import {
  drawMonitorCanvas,
  drawProjectorCanvas,
  drawTvCanvas,
  drawUltrawideCanvas,
} from "./mobileScreenTextures";
import TvScreenContent from "./screens/TvScreenContent";
import ProjectorWallContent from "./screens/ProjectorWallContent";
import StandardMonitorContent from "./screens/StandardMonitorContent";
import UltrawideMonitorContent from "./screens/UltrawideMonitorContent";

export interface MobileScreenOverrides {
  expIdx: number | null;
  projectIdx: number | null;
  monitorMode: "architecture" | "skills" | null;
  monitorIdx: number | null;
  timelineIdx: number | null;
}

interface StudioScreensProps {
  textures: StudioTextureSet;
  isLowTier: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  introDone: boolean;
  chapters: StudioScrollChapters;
  mobileOverrides: MobileScreenOverrides;
  portalRef: React.RefObject<HTMLDivElement | null>;
  onOpenProject: (project: ProjectItem) => void;
  onJumpToStation: (stationIdx: number) => void;
}

function ScreenFocusTarget({
  isWideOverview,
  label,
  accent,
  onFocus,
  children,
}: {
  isWideOverview: boolean;
  label: string;
  accent: string;
  onFocus: () => void;
  children: React.ReactNode;
}) {
  if (!isWideOverview) return <>{children}</>;

  return (
    <div
      role="button"
      tabIndex={0}
      data-cursor="FOCUS"
      aria-label={`Focus on ${label}`}
      onClickCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onFocus();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onFocus();
        }
      }}
      className="relative group cursor-pointer"
    >
      {children}
      <div className="pointer-events-none absolute inset-0 border-2 border-transparent group-hover:border-white/80 transition-all duration-200 flex items-center justify-center bg-black/0 group-hover:bg-black/40">
        <span
          className="opacity-0 group-hover:opacity-100 transition-opacity px-5 py-2.5 bg-black/90 border font-mono text-sm tracking-[0.22em] text-white uppercase shadow-2xl"
          style={{ borderColor: accent }}
        >
          {`ENTER // ${label}`}
        </span>
      </div>
    </div>
  );
}

const beamVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const beamFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float along = smoothstep(0.0, 0.96, vUv.y);
    float edgeFade = pow(along, 1.15) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
    float shimmer = 0.9 + 0.1 * sin(uTime * 1.4 + vUv.x * 18.0);
    vec3 beamColor = mix(vec3(0.18, 0.78, 1.0), vec3(0.88, 0.95, 1.0), along);
    gl_FragColor = vec4(beamColor, edgeFade * 0.082 * shimmer);
  }
`;

function usePreloadedImage(src: string | null): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.onload = () => {
      if (alive) setImg(el);
    };
    el.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  return img;
}

function SupersampledHtmlScreen({
  width,
  height,
  scale = 1.5,
  children,
}: {
  width: number;
  height: number;
  scale?: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      {children}
    </div>
  );
}

function MobileCanvasScreen({
  width,
  height,
  z,
  canvasWidth,
  canvasHeight,
  scale = 1.5,
  onDraw,
  onClick,
}: {
  width: number;
  height: number;
  z: number;
  canvasWidth: number;
  canvasHeight: number;
  scale?: number;
  onDraw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  onClick?: () => void;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(canvasWidth * scale);
    canvas.height = Math.round(canvasHeight * scale);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    return tex;
  }, [canvasWidth, canvasHeight, scale]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useEffect(() => {
    const paint = () => {
      const map = matRef.current?.map;
      if (!map) return;
      const canvas = map.image as HTMLCanvasElement;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      onDraw(ctx, canvasWidth, canvasHeight);
      ctx.restore();
      map.needsUpdate = true;
    };
    paint();
    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) paint();
      });
    }
    return () => {
      active = false;
    };
  }, [texture, onDraw, scale, canvasWidth, canvasHeight]);

  return (
    <mesh
      position={[0, 0, z]}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial ref={matRef} map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function StudioScreens({
  textures,
  isLowTier,
  isMobile,
  reducedMotion,
  introDone,
  chapters,
  mobileOverrides,
  portalRef,
  onOpenProject,
  onJumpToStation,
}: StudioScreensProps) {
  const { television, projector, monitor, ultrawide } = SCREEN_PLACEMENTS;
  const beamMatRef = useRef<THREE.ShaderMaterial>(null);
  const isWideOverview = introDone && chapters.stationIdx === 0;

  const activeExpIdx =
    mobileOverrides.expIdx !== null ? mobileOverrides.expIdx : chapters.projectorStep;
  const activeProjIdx =
    mobileOverrides.projectIdx !== null ? mobileOverrides.projectIdx : chapters.tvStep;
  const activeMonMode = mobileOverrides.monitorMode ?? "architecture";
  const activeMonIdx = mobileOverrides.monitorIdx ?? chapters.monitorStep;
  const activeTimeIdx =
    mobileOverrides.timelineIdx !== null ? mobileOverrides.timelineIdx : chapters.ultrawideStep;

  const portraitImg = usePreloadedImage(isMobile ? "/zaid-portrait.webp" : null);
  const activeProjectSrc = isMobile
    ? PROJECTS[activeProjIdx % PROJECTS.length]?.imageSrc ?? null
    : null;
  const projectImg = usePreloadedImage(activeProjectSrc);

  const drawProjector = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawProjectorCanvas(ctx, w, h, activeExpIdx, portraitImg),
    [activeExpIdx, portraitImg]
  );
  const drawTv = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawTvCanvas(ctx, w, h, activeProjIdx, projectImg),
    [activeProjIdx, projectImg]
  );
  const drawMonitor = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawMonitorCanvas(ctx, w, h, activeMonMode, activeMonIdx),
    [activeMonMode, activeMonIdx]
  );
  const drawUltrawide = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawUltrawideCanvas(ctx, w, h, activeTimeIdx),
    [activeTimeIdx]
  );

  const beamUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  const { beamPosition, beamQuat, beamLength } = useMemo(() => {
    const lens = new THREE.Vector3(
      PROJECTOR_UNIT_POSITION[0],
      PROJECTOR_UNIT_POSITION[1] - 0.01,
      PROJECTOR_UNIT_POSITION[2] - 0.2
    );
    const wall = new THREE.Vector3(
      projector.position[0],
      projector.position[1],
      projector.position[2] + 0.04
    );
    const dir = new THREE.Vector3().subVectors(wall, lens);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(lens, wall).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().negate().normalize()
    );
    return { beamPosition: mid, beamQuat: quat, beamLength: len };
  }, [projector.position]);

  useFrame((state) => {
    if (beamMatRef.current) {
      beamMatRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. SATIN-WHITE OLED TELEVISION + RGB BIAS + SCROLL-DRIVEN PROFILE     */}
      {/* ===================================================================== */}
      <group
        position={television.position}
        rotation={[0, television.rotationY, 0]}
      >
        {/* Crisp studio-white outer chassis */}
        <RoundedBox
          args={[television.width + 0.085, television.height + 0.085, 0.048]}
          radius={0.014}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#e9edf5"
            roughness={0.26}
            metalness={0.18}
            clearcoat={0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>

        {/* Hairline dark inner shadow-gap frame */}
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[television.width + 0.028, television.height + 0.028]} />
          <meshStandardMaterial color="#0b0d13" roughness={0.5} />
        </mesh>

        {/* Glossy OLED glass plane */}
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[television.width + 0.01, television.height + 0.01]} />
          <meshPhysicalMaterial
            color="#070a10"
            emissive="#1e3a5f"
            emissiveIntensity={0.28}
            roughness={0.08}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.06}
            reflectivity={0.95}
          />
        </mesh>

        {/* Dual-tone Cyan + Magenta RGB bias halo behind TV */}
        <mesh position={[-television.width * 0.22, 0, -0.028]}>
          <planeGeometry args={[television.width * 0.48, television.height * 0.88]} />
          <meshBasicMaterial color="#00d4ff" transparent opacity={0.55} />
        </mesh>
        <mesh position={[television.width * 0.22, 0, -0.028]}>
          <planeGeometry args={[television.width * 0.48, television.height * 0.88]} />
          <meshBasicMaterial color="#d946ef" transparent opacity={0.5} />
        </mesh>

        {isMobile ? (
          <MobileCanvasScreen
            width={television.width}
            height={television.height}
            z={0.03}
            canvasWidth={1024}
            canvasHeight={576}
            scale={1.6}
            onDraw={drawTv}
            onClick={isWideOverview ? () => onJumpToStation(2) : undefined}
          />
        ) : (
          <Html
            transform
            occlude="blending"
            portal={portalRef as React.RefObject<HTMLElement>}
            position={[0, 0, 0.032]}
            distanceFactor={television.distanceFactor / 1.5}
            zIndexRange={[30, 5]}
            style={{
              width: `${television.panelWidthPx * 1.5}px`,
              height: `${television.panelHeightPx * 1.5}px`,
              backfaceVisibility: "hidden",
            }}
          >
            <SupersampledHtmlScreen
              width={television.panelWidthPx}
              height={television.panelHeightPx}
              scale={1.5}
            >
              <ScreenFocusTarget
                isWideOverview={isWideOverview}
                label="TELEVISION (PROJECTS)"
                accent="#ef4444"
                onFocus={() => onJumpToStation(2)}
              >
                <TvScreenContent
                  scrollStep={chapters.tvStep}
                  onOpenProject={onOpenProject}
                  reducedMotion={reducedMotion}
                />
              </ScreenFocusTarget>
            </SupersampledHtmlScreen>
          </Html>
        )}
      </group>

      {/* ===================================================================== */}
      {/* 2. PROJECTOR + VOLUMETRIC LIGHT CONE + SILVER-TRIM PROJECTION WALL    */}
      {/* ===================================================================== */}
      <group
        position={projector.position}
        rotation={[0, projector.rotationY, 0]}
      >
        {/* Brushed silver outer perimeter trim */}
        <RoundedBox
          args={[projector.width + 0.2, projector.height + 0.2, 0.044]}
          radius={0.012}
          smoothness={2}
          receiveShadow
        >
          <meshStandardMaterial
            color="#d8dee9"
            roughness={0.28}
            metalness={0.75}
            roughnessMap={textures.brushedMetalRoughness}
          />
        </RoundedBox>

        {/* Dark velvet inner acoustic border */}
        <RoundedBox
          args={[projector.width + 0.12, projector.height + 0.12, 0.05]}
          radius={0.008}
          smoothness={2}
          receiveShadow
        >
          <meshStandardMaterial color="#0d0f15" roughness={0.85} />
        </RoundedBox>

        {/* Woven matte projection screen backing */}
        <mesh position={[0, 0, 0.026]} receiveShadow>
          <planeGeometry args={[projector.width, projector.height]} />
          <meshStandardMaterial
            map={textures.projectionFabricMap}
            color="#111520"
            emissive="#1a2234"
            emissiveIntensity={0.28}
            roughness={0.88}
          />
        </mesh>

        {isMobile ? (
          <MobileCanvasScreen
            width={projector.width}
            height={projector.height}
            z={0.03}
            canvasWidth={1024}
            canvasHeight={576}
            scale={1.6}
            onDraw={drawProjector}
            onClick={isWideOverview ? () => onJumpToStation(1) : undefined}
          />
        ) : (
          <Html
            transform
            occlude="blending"
            portal={portalRef as React.RefObject<HTMLElement>}
            position={[0, 0, 0.032]}
            distanceFactor={projector.distanceFactor / 1.5}
            zIndexRange={[30, 5]}
            style={{
              width: `${projector.panelWidthPx * 1.5}px`,
              height: `${projector.panelHeightPx * 1.5}px`,
              backfaceVisibility: "hidden",
            }}
          >
            <SupersampledHtmlScreen
              width={projector.panelWidthPx}
              height={projector.panelHeightPx}
              scale={1.5}
            >
              <ScreenFocusTarget
                isWideOverview={isWideOverview}
                label="PROJECTION WALL (HERO PROFILE)"
                accent="#38bdf8"
                onFocus={() => onJumpToStation(1)}
              >
                <ProjectorWallContent
                  scrollStep={chapters.projectorStep}
                  reducedMotion={reducedMotion}
                />
              </ScreenFocusTarget>
            </SupersampledHtmlScreen>
          </Html>
        )}
      </group>

      {/* Ceiling-Mounted Studio-White Projector Hardware */}
      <group position={PROJECTOR_UNIT_POSITION}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.72, 12]} />
          <meshStandardMaterial color="#cfd6e2" metalness={0.82} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.025, 18]} />
          <meshStandardMaterial color="#cfd6e2" metalness={0.8} roughness={0.3} />
        </mesh>

        <RoundedBox args={[0.44, 0.15, 0.36]} radius={0.018} smoothness={3} castShadow>
          <meshPhysicalMaterial
            color="#eaedf4"
            metalness={0.22}
            roughness={0.26}
            clearcoat={0.45}
          />
        </RoundedBox>

        <mesh position={[0, -0.01, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.056, 0.068, 0.085, 22]} />
          <meshStandardMaterial color="#181b22" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.01, -0.244]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.044, 0.044, 0.012, 22]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#7dd3fc"
            emissiveIntensity={3.0}
            roughness={0.05}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0.14, 0.02, 0.182]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>

      {/* Volumetric Projector Light Cone */}
      {!isLowTier && (
        <mesh position={beamPosition} quaternion={beamQuat}>
          <coneGeometry args={[1.42, beamLength, 28, 1, true]} />
          <shaderMaterial
            ref={beamMatRef}
            vertexShader={beamVertexShader}
            fragmentShader={beamFragmentShader}
            uniforms={beamUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* ===================================================================== */}
      {/* 3. SATIN-WHITE DESKTOP MONITOR + BRUSHED SILVER VESA ARM              */}
      {/* ===================================================================== */}
      <group position={monitor.position} rotation={[0, monitor.rotationY, 0]}>
        <mesh position={[0, -0.21, -0.05]} castShadow>
          <cylinderGeometry args={[0.018, 0.02, 0.48, 12]} />
          <meshStandardMaterial color="#d2d8e3" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, -0.03]} castShadow>
          <boxGeometry args={[0.09, 0.09, 0.03]} />
          <meshStandardMaterial color="#cfd5e0" metalness={0.82} roughness={0.26} />
        </mesh>

        {/* Satin studio-white outer monitor housing */}
        <RoundedBox
          args={[monitor.width + 0.044, monitor.height + 0.046, 0.032]}
          radius={0.009}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#eef1f7"
            roughness={0.24}
            metalness={0.18}
            clearcoat={0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>

        {/* Hairline dark inner lip */}
        <mesh position={[0, 0, 0.0165]}>
          <planeGeometry args={[monitor.width + 0.014, monitor.height + 0.014]} />
          <meshStandardMaterial color="#0b0d13" roughness={0.5} />
        </mesh>

        {/* Glossy screen glass */}
        <mesh position={[0, 0, 0.0175]}>
          <planeGeometry args={[monitor.width, monitor.height]} />
          <meshPhysicalMaterial
            color="#070a10"
            emissive="#402b10"
            emissiveIntensity={0.24}
            roughness={0.09}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {isMobile ? (
          <MobileCanvasScreen
            width={monitor.width}
            height={monitor.height}
            z={0.021}
            canvasWidth={768}
            canvasHeight={480}
            scale={1.6}
            onDraw={drawMonitor}
            onClick={isWideOverview ? () => onJumpToStation(3) : undefined}
          />
        ) : (
          <Html
            transform
            occlude="blending"
            portal={portalRef as React.RefObject<HTMLElement>}
            position={[0, 0, 0.022]}
            distanceFactor={monitor.distanceFactor / 1.5}
            zIndexRange={[30, 5]}
            style={{
              width: `${monitor.panelWidthPx * 1.5}px`,
              height: `${monitor.panelHeightPx * 1.5}px`,
              backfaceVisibility: "hidden",
            }}
          >
            <SupersampledHtmlScreen
              width={monitor.panelWidthPx}
              height={monitor.panelHeightPx}
              scale={1.5}
            >
              <ScreenFocusTarget
                isWideOverview={isWideOverview}
                label="DESKTOP MONITOR (STACK)"
                accent="#f59e0b"
                onFocus={() => onJumpToStation(3)}
              >
                <StandardMonitorContent
                  scrollStep={chapters.monitorStep}
                  reducedMotion={reducedMotion}
                />
              </ScreenFocusTarget>
            </SupersampledHtmlScreen>
          </Html>
        )}
      </group>

      {/* ===================================================================== */}
      {/* 4. SATIN-WHITE ULTRAWIDE MONITOR + SILVER STAND + LIGHTBAR            */}
      {/* ===================================================================== */}
      <group position={ultrawide.position} rotation={[0, ultrawide.rotationY, 0]}>
        <mesh position={[0, -0.26, -0.055]} castShadow>
          <boxGeometry args={[0.065, 0.42, 0.045]} />
          <meshStandardMaterial color="#d2d8e3" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.465, -0.01]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.014, 0.22]} />
          <meshStandardMaterial color="#cfd5e0" metalness={0.85} roughness={0.24} />
        </mesh>

        {/* Satin studio-white 21:9 outer chassis */}
        <RoundedBox
          args={[ultrawide.width + 0.052, ultrawide.height + 0.052, 0.036]}
          radius={0.011}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#eef1f7"
            roughness={0.24}
            metalness={0.18}
            clearcoat={0.5}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>

        {/* Hairline dark inner lip */}
        <mesh position={[0, 0, 0.0185]}>
          <planeGeometry args={[ultrawide.width + 0.014, ultrawide.height + 0.014]} />
          <meshStandardMaterial color="#0b0d13" roughness={0.5} />
        </mesh>

        {/* Brushed silver-white top Monitor Lightbar */}
        <group position={[0, ultrawide.height / 2 + 0.04, 0.025]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.52, 14]} />
            <meshStandardMaterial color="#d8dee9" metalness={0.8} roughness={0.24} />
          </mesh>
          <mesh position={[0, -0.011, 0]}>
            <boxGeometry args={[0.48, 0.005, 0.01]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>
        </group>

        {/* Glossy OLED screen surface */}
        <mesh position={[0, 0, 0.0195]}>
          <planeGeometry args={[ultrawide.width, ultrawide.height]} />
          <meshPhysicalMaterial
            color="#070b10"
            emissive="#10362a"
            emissiveIntensity={0.24}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {isMobile ? (
          <MobileCanvasScreen
            width={ultrawide.width}
            height={ultrawide.height}
            z={0.023}
            canvasWidth={1024}
            canvasHeight={432}
            scale={1.6}
            onDraw={drawUltrawide}
            onClick={isWideOverview ? () => onJumpToStation(4) : undefined}
          />
        ) : (
          <Html
            transform
            occlude="blending"
            portal={portalRef as React.RefObject<HTMLElement>}
            position={[0, 0, 0.024]}
            distanceFactor={ultrawide.distanceFactor / 1.5}
            zIndexRange={[30, 5]}
            style={{
              width: `${ultrawide.panelWidthPx * 1.5}px`,
              height: `${ultrawide.panelHeightPx * 1.5}px`,
              backfaceVisibility: "hidden",
            }}
          >
            <SupersampledHtmlScreen
              width={ultrawide.panelWidthPx}
              height={ultrawide.panelHeightPx}
              scale={1.5}
            >
              <ScreenFocusTarget
                isWideOverview={isWideOverview}
                label="ULTRAWIDE (TIMELINE & CONTACT)"
                accent="#10b981"
                onFocus={() => onJumpToStation(4)}
              >
                <UltrawideMonitorContent
                  scrollStep={chapters.ultrawideStep}
                  reducedMotion={reducedMotion}
                />
              </ScreenFocusTarget>
            </SupersampledHtmlScreen>
          </Html>
        )}
      </group>
    </group>
  );
}
