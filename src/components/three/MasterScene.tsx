"use client";

import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import WebGLErrorBoundary from "./ErrorBoundary";
import { gridVertexShader, gridFragmentShader } from "./shaders";

interface MasterSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  introReady: boolean;
}

// Deterministic pseudo-random generator for reproducible neural connectome topology
function seeded(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase) * 0.22;
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (18.0 / -mvPosition.z);
    vAlpha = 0.35 + 0.35 * sin(uTime * 1.2 + aPhase);
  }
`;

const particleFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

interface NeuralPath {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  isCrimson: boolean;
}

function mergeGeometriesSimple(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    totalVerts += pos.count;
    totalIndices += g.index ? g.index.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);
  let vOffset = 0;
  let iOffset = 0;

  for (const g of geos) {
    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    positions.set(pos.array as Float32Array, vOffset * 3);
    if (g.index) {
      const idxArr = g.index.array;
      for (let i = 0; i < idxArr.length; i++) {
        indices[iOffset + i] = idxArr[i] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices[iOffset + i] = i + vOffset;
      }
      iOffset += pos.count;
    }
    vOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

function NeuralConnectome({
  scrollProgressRef,
  introReady,
  isMobile,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  introReady: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh>(null);
  const cyanPulseMeshRef = useRef<THREE.InstancedMesh>(null);
  const nodeMeshRef = useRef<THREE.InstancedMesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const introLightRef = useRef<THREE.PointLight>(null);
  const gridMatRef = useRef<THREE.ShaderMaterial>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);

  const { pointer } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  // Build organic 3D neural soma nodes & curved axon pathways (merged into 3 draw calls)
  const { nodes, paths, combinedLineGeo, tubeGeos, particleGeo } = useMemo(() => {
    const nodeCount = isMobile ? 20 : 34;
    const generatedNodes: THREE.Vector3[] = [];

    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const spreadX = (seeded(i * 3 + 1) - 0.35) * 7.8;
      const spreadY = (seeded(i * 3 + 2) - 0.5) * 5.2 + Math.sin(t * Math.PI * 2) * 0.7;
      const spreadZ = (seeded(i * 3 + 3) - 0.5) * 5.8;
      generatedNodes.push(new THREE.Vector3(spreadX, spreadY, spreadZ));
    }

    const generatedPaths: NeuralPath[] = [];
    const linePositions: number[] = [];
    const buckets: [THREE.BufferGeometry[], THREE.BufferGeometry[], THREE.BufferGeometry[]] = [
      [],
      [],
      [],
    ];
    let tractCounter = 0;

    for (let i = 0; i < nodeCount; i++) {
      const neighbors = generatedNodes
        .map((pos, idx) => ({ idx, dist: generatedNodes[i].distanceTo(pos) }))
        .filter((n) => n.idx > i && n.dist < 3.6)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 3);

      neighbors.forEach((n, nIdx) => {
        const start = generatedNodes[i];
        const end = generatedNodes[n.idx];
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

        mid.x += (seeded(i * 11 + nIdx) - 0.5) * 0.9;
        mid.y += (seeded(i * 17 + nIdx) - 0.5) * 0.9;
        mid.z += (seeded(i * 23 + nIdx) - 0.5) * 0.9;

        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const pts = curve.getPoints(14);

        for (let p = 0; p < pts.length - 1; p++) {
          linePositions.push(
            pts[p].x,
            pts[p].y,
            pts[p].z,
            pts[p + 1].x,
            pts[p + 1].y,
            pts[p + 1].z
          );
        }

        if (generatedPaths.length % 3 === 0) {
          buckets[tractCounter % 3].push(
            new THREE.TubeGeometry(curve, 10, 0.011, 5, false)
          );
          tractCounter += 1;
        }

        generatedPaths.push({
          curve,
          speed: 0.22 + seeded(i * 7 + nIdx) * 0.36,
          offset: seeded(i * 13 + nIdx),
          isCrimson: (i + nIdx) % 3 !== 0,
        });
      });
    }

    const combined = new THREE.BufferGeometry();
    combined.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const mergedTubes = buckets.map((arr) =>
      arr.length > 0 ? mergeGeometriesSimple(arr) : null
    );

    const pCount = isMobile ? 65 : 165;
    const pPos = new Float32Array(pCount * 3);
    const pScale = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    const pColor = new Float32Array(pCount * 3);

    const palette = [
      new THREE.Color("#ef4444"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#f59e0b"),
      new THREE.Color("#a855f7"),
    ];

    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (seeded(i * 5 + 1) - 0.5) * 16;
      pPos[i * 3 + 1] = (seeded(i * 5 + 2) - 0.5) * 10;
      pPos[i * 3 + 2] = (seeded(i * 5 + 3) - 0.5) * 12;
      pScale[i] = 0.7 + seeded(i * 5 + 4) * 2.2;
      pPhase[i] = seeded(i * 5 + 5) * Math.PI * 2;
      const c = palette[i % palette.length];
      pColor[i * 3] = c.r;
      pColor[i * 3 + 1] = c.g;
      pColor[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("aScale", new THREE.BufferAttribute(pScale, 1));
    pGeo.setAttribute("aPhase", new THREE.BufferAttribute(pPhase, 1));
    pGeo.setAttribute("aColor", new THREE.BufferAttribute(pColor, 3));

    return {
      nodes: generatedNodes,
      paths: generatedPaths,
      combinedLineGeo: combined,
      tubeGeos: mergedTubes,
      particleGeo: pGeo,
    };
  }, [isMobile]);

  const gridUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.25 },
    }),
    []
  );

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1.35 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      combinedLineGeo.dispose();
      particleGeo.dispose();
      tubeGeos.forEach((g) => g?.dispose());
    };
  }, [combinedLineGeo, particleGeo, tubeGeos]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scroll = scrollProgressRef.current;
    const motion = reducedMotion ? 0.12 : 1;

    if (gridMatRef.current) {
      gridMatRef.current.uniforms.uTime.value = t * motion;
    }
    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uTime.value = t * motion;
    }

    if (introLightRef.current) {
      introLightRef.current.intensity = THREE.MathUtils.lerp(
        introLightRef.current.intensity,
        introReady ? 4.8 : 2.2,
        0.18
      );
    }

    // Cursor-tracked crimson neural spotlight
    if (cursorLightRef.current) {
      cursorLightRef.current.position.x = THREE.MathUtils.lerp(
        cursorLightRef.current.position.x,
        pointer.x * 5.2,
        0.1
      );
      cursorLightRef.current.position.y = THREE.MathUtils.lerp(
        cursorLightRef.current.position.y,
        pointer.y * 3.4,
        0.1
      );
    }

    // Scroll-choreographed fly-through inside the neural connectome
    let camX = 0.2;
    let camY = 0.15;
    let camZ = 6.8;
    let lookX = 0.3;
    const lookY = 0;
    let gridOpacity = 0.22;

    if (scroll < 0.16) {
      const p = scroll / 0.16;
      camX = 0.2 + p * 0.7;
      camY = 0.15 - p * 0.2;
      camZ = 6.8 - p * 3.2;
      lookX = 0.3 - p * 0.3;
      gridOpacity = 0.22 * (1 - p * 0.5);
    } else if (scroll < 0.32) {
      // Frame neural cluster cleanly to the right side during About section
      const p = (scroll - 0.16) / 0.16;
      camX = 0.9 - p * 2.9;
      camY = -0.05 + p * 0.3;
      camZ = 3.6 + p * 3.0;
      lookX = -p * 1.9;
      gridOpacity = 0.1 * (1 - p);
    } else if (scroll < 0.85) {
      const p = (scroll - 0.36) / 0.49;
      camX = -1.6 + Math.sin(p * Math.PI) * 1.8;
      camY = 0.3 + Math.cos(p * Math.PI) * 0.6;
      camZ = 6.2 + Math.sin(p * Math.PI) * 3.2;
      lookX = -1.4 * (1 - p);
      gridOpacity = 0.04;
    } else {
      const p = (scroll - 0.85) / 0.15;
      camX = THREE.MathUtils.lerp(0.2, 0.1, p);
      camY = THREE.MathUtils.lerp(-0.3, 0.05, p);
      camZ = THREE.MathUtils.lerp(6.2, 5.2, p);
      lookX = 0;
      gridOpacity = 0.24 * p;
    }

    if (gridMatRef.current) {
      gridMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        gridMatRef.current.uniforms.uOpacity.value,
        gridOpacity,
        0.06
      );
    }

    const px = reducedMotion ? 0 : pointer.x * 0.65;
    const py = reducedMotion ? 0 : pointer.y * 0.42;

    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, camX + px, 0.05);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, camY + py, 0.05);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, camZ, 0.05);
    cam.lookAt(lookX, lookY, 0);

    // Subtle organic drift of the whole neural constellation
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        scroll * Math.PI * 1.1 + t * 0.04 * motion + (reducedMotion ? 0 : pointer.x * 0.18),
        0.04
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        Math.sin(t * 0.12 * motion) * 0.08 + (reducedMotion ? 0 : -pointer.y * 0.12),
        0.04
      );
    }

    // Update synaptic soma nodes with gentle breathing pulse
    if (nodeMeshRef.current) {
      nodes.forEach((pos, idx) => {
        const pulse = 0.85 + Math.sin(t * 1.8 * motion + idx * 0.7) * 0.28;
        dummy.position.copy(pos);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        nodeMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      nodeMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate crimson + cyan action-potential sparks along curved neural pathways
    const pointerBoost = reducedMotion ? 1 : 1 + (Math.abs(pointer.x) + Math.abs(pointer.y)) * 0.35;
    if (pulseMeshRef.current && cyanPulseMeshRef.current) {
      paths.forEach((path, idx) => {
        const u = (t * path.speed * motion * pointerBoost + path.offset) % 1;
        path.curve.getPointAt(u, tempVec);
        dummy.position.copy(tempVec);
        if (path.isCrimson) {
          dummy.scale.setScalar(1.1);
          dummy.updateMatrix();
          pulseMeshRef.current!.setMatrixAt(idx, dummy.matrix);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          cyanPulseMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        } else {
          dummy.scale.setScalar(1.0);
          dummy.updateMatrix();
          cyanPulseMeshRef.current!.setMatrixAt(idx, dummy.matrix);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          pulseMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        }
      });
      pulseMeshRef.current.instanceMatrix.needsUpdate = true;
      cyanPulseMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={groupRef}>
        {/* Fine Dark-Silver & Crimson Neural Axon Network */}
        <lineSegments geometry={combinedLineGeo}>
          <lineBasicMaterial color="#3f3f46" transparent opacity={0.45} />
        </lineSegments>

        {/* Highlighted Multi-Spectrum Main Axon Tracts (3 merged draw calls) */}
        {tubeGeos.map((geo, idx) => {
          if (!geo) return null;
          const tractColors = ["#ef4444", "#38bdf8", "#a78bfa"];
          return (
            <mesh key={idx} geometry={geo}>
              <meshBasicMaterial
                color={tractColors[idx]}
                transparent
                opacity={0.78}
              />
            </mesh>
          );
        })}

        {/* Instanced Synaptic Soma Nodes (faceted octahedrons, not balls) */}
        <instancedMesh
          key={`nodes-${nodes.length}`}
          ref={nodeMeshRef}
          args={[undefined, undefined, nodes.length]}
        >
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color="#e4e4e7"
            emissive="#38bdf8"
            emissiveIntensity={0.45}
            metalness={0.9}
            roughness={0.2}
          />
        </instancedMesh>

        {/* Instanced Firing Crimson Action Potentials */}
        <instancedMesh
          key={`pulses-${paths.length}`}
          ref={pulseMeshRef}
          args={[undefined, undefined, paths.length]}
        >
          <octahedronGeometry args={[0.044, 0]} />
          <meshBasicMaterial color="#ff4444" />
        </instancedMesh>

        {/* Instanced Firing Cyan Action Potentials */}
        <instancedMesh
          key={`cyan-pulses-${paths.length}`}
          ref={cyanPulseMeshRef}
          args={[undefined, undefined, paths.length]}
        >
          <octahedronGeometry args={[0.044, 0]} />
          <meshBasicMaterial color="#38bdf8" />
        </instancedMesh>
      </group>

      {/* Custom GLSL GPU Atmospheric Embers */}
      <points geometry={particleGeo}>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Subtle Horizon Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
        <planeGeometry args={[46, 46, 1, 1]} />
        <shaderMaterial
          ref={gridMatRef}
          vertexShader={gridVertexShader}
          fragmentShader={gridFragmentShader}
          uniforms={gridUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <pointLight
        ref={introLightRef}
        position={[-3.5, -1.2, 3.5]}
        intensity={4.8}
        color="#dc2626"
      />
      <pointLight
        ref={cursorLightRef}
        position={[0, 0, 3.5]}
        intensity={3.4}
        distance={10}
        color="#ef4444"
      />
    </>
  );
}

export default function MasterScene({
  scrollProgressRef,
  introReady,
}: MasterSceneProps) {
  // Lazy-init synchronously so mobile never builds geometry twice (component is ssr: false)
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [reducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [webglOk] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const c = document.createElement("canvas");
      return Boolean(
        c.getContext("webgl2") ||
          c.getContext("webgl") ||
          c.getContext("experimental-webgl")
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const updateSize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const fallbackBg = (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        backgroundColor: "#040406",
        backgroundImage:
          "radial-gradient(circle at 22% 30%, rgba(220,38,38,0.16), transparent 46%), radial-gradient(circle at 78% 62%, rgba(56,189,248,0.14), transparent 48%), linear-gradient(to right, rgba(39,39,42,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(39,39,42,0.22) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
      }}
    />
  );

  if (!webglOk) return fallbackBg;

  return (
    <WebGLErrorBoundary fallback={fallbackBg}>
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundColor: "#040406",
          backgroundImage:
            "radial-gradient(circle at 22% 30%, rgba(220,38,38,0.14), transparent 46%), radial-gradient(circle at 78% 62%, rgba(56,189,248,0.12), transparent 48%)",
        }}
      >
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.4]}
          camera={{ position: [0.2, 0.15, isMobile ? 8.2 : 6.8], fov: isMobile ? 52 : 44 }}
          gl={{ antialias: !isMobile, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#040406"]} />
          <fog attach="fog" args={["#040406", 6.5, 19]} />

          <ambientLight intensity={0.32} />
          <directionalLight position={[5, 6, 4]} intensity={2.0} color="#ffffff" />
          <directionalLight position={[-5, 2, -4]} intensity={1.1} color="#38bdf8" />

          <NeuralConnectome
            scrollProgressRef={scrollProgressRef}
            introReady={introReady}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
