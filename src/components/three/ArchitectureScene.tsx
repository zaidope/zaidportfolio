"use client";

import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import WebGLErrorBoundary from "./ErrorBoundary";
import { ARCHITECTURE_NODES, ArchitectureNode } from "@/data/portfolio";

interface ArchitectureSceneProps {
  selectedId: string;
  onSelect: (node: ArchitectureNode) => void;
}

const NODE_COLORS: Record<string, string> = {
  ai: "#ef4444",
  retrieval: "#38bdf8",
  ml: "#f59e0b",
  cv: "#fb923c",
  backend: "#22d3ee",
  automation: "#a855f7",
  geospatial: "#10b981",
  product: "#fb7185",
};

function ConnectionEdge({
  start,
  end,
  highlighted,
  color,
}: {
  start: [number, number, number];
  end: [number, number, number];
  highlighted: boolean;
  color: string;
}) {
  const { midpoint, length, quaternion } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const mid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { midpoint: mid, length: len, quaternion: quat };
  }, [start, end]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry
        args={[highlighted ? 0.016 : 0.007, highlighted ? 0.016 : 0.007, length, 6]}
      />
      <meshBasicMaterial
        color={highlighted ? color : "#27272a"}
        transparent
        opacity={highlighted ? 0.9 : 0.55}
      />
    </mesh>
  );
}

function DataPulse({
  start,
  end,
  speed,
  offset,
  color,
}: {
  start: [number, number, number];
  end: [number, number, number];
  speed: number;
  offset: number;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const vStart = useMemo(() => new THREE.Vector3(...start), [start]);
  const vEnd = useMemo(() => new THREE.Vector3(...end), [end]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.getElapsedTime() * speed + offset) % 1;
    ref.current.position.lerpVectors(vStart, vEnd, t);
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.055, 0]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function EcosystemGraph({ selectedId, onSelect }: ArchitectureSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId = hoveredId ?? selectedId;
  const activeNode = useMemo(
    () =>
      ARCHITECTURE_NODES.find((n) => n.id === activeId) ??
      ARCHITECTURE_NODES[0],
    [activeId]
  );

  const edges = useMemo(() => {
    const pairs: Array<{
      from: ArchitectureNode;
      to: ArchitectureNode;
      key: string;
    }> = [];
    const seen = new Set<string>();
    ARCHITECTURE_NODES.forEach((node) => {
      node.connections.forEach((targetId) => {
        const key = [node.id, targetId].sort().join("--");
        if (!seen.has(key)) {
          seen.add(key);
          const target = ARCHITECTURE_NODES.find((n) => n.id === targetId);
          if (target) pairs.push({ from: node, to: target, key });
        }
      });
    });
    return pairs;
  }, []);

  const targetCamPosRef = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.06;
    }

    targetCamPosRef.set(
      activeNode.position[0] * 0.3,
      activeNode.position[1] * 0.3,
      6.5
    );
    state.camera.position.lerp(targetCamPosRef, 0.035);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef}>
      {edges.map(({ from, to, key }, idx) => {
        const isHighlighted =
          from.id === activeNode.id || to.id === activeNode.id;
        const edgeColor = NODE_COLORS[activeNode.id] ?? "#ef4444";
        return (
          <group key={key}>
            <ConnectionEdge
              start={from.position}
              end={to.position}
              highlighted={isHighlighted}
              color={edgeColor}
            />
            {isHighlighted && (
              <DataPulse
                start={from.position}
                end={to.position}
                speed={0.55}
                offset={idx * 0.23}
                color={edgeColor}
              />
            )}
          </group>
        );
      })}

      {ARCHITECTURE_NODES.map((node) => {
        const isSelected = node.id === selectedId;
        const isHovered = node.id === hoveredId;
        const isConnected = activeNode.connections.includes(node.id);
        const active = isSelected || isHovered;
        const nodeColor = NODE_COLORS[node.id] ?? "#ef4444";

        return (
          <group key={node.id} position={node.position}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelect(node);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(node.id);
              }}
              onPointerOut={() => {
                setHoveredId(null);
              }}
              scale={active ? 1.42 : isConnected ? 1.14 : 1}
            >
              <octahedronGeometry args={[0.26, 1]} />
              <meshStandardMaterial
                color={active ? nodeColor : isConnected ? "#e4e4e7" : "#3f3f46"}
                emissive={
                  active ? nodeColor : isConnected ? nodeColor : "#000000"
                }
                emissiveIntensity={active ? 1.65 : isConnected ? 0.35 : 0}
                metalness={0.88}
                roughness={0.18}
              />
            </mesh>

            {active && (
              <>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.38, 0.42, 36]} />
                  <meshBasicMaterial
                    color={nodeColor}
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.9}
                  />
                </mesh>
                <mesh rotation={[0, Math.PI / 4, 0]}>
                  <ringGeometry args={[0.46, 0.48, 36]} />
                  <meshBasicMaterial
                    color="#ffffff"
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.35}
                  />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function ArchitectureScene({
  selectedId,
  onSelect,
}: ArchitectureSceneProps) {
  const activeNode =
    ARCHITECTURE_NODES.find((n) => n.id === selectedId) ?? ARCHITECTURE_NODES[0];

  const fallback = (
    <div className="w-full h-[320px] sm:h-[420px] md:h-[520px] border border-zinc-800/90 bg-[#050508] flex items-center justify-center font-mono text-xs text-zinc-500 p-4 text-center">
      INTERACTIVE NODE MAP (USE DOMAIN BUTTONS TO INSPECT)
    </div>
  );

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div
        data-cursor="DRAG 3D"
        className="w-full h-[320px] sm:h-[420px] md:h-[520px] relative border border-zinc-800/90 bg-[#050508] touch-pan-y"
      >
        <Canvas
          camera={{ position: [0, 0, 6.5], fov: 44 }}
          dpr={[1, 1.4]}
          gl={{ powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#050508"]} />
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 5, 5]} intensity={1.8} />
          <pointLight position={[-4, -3, 2]} intensity={2.6} color="#dc2626" />
          <EcosystemGraph selectedId={selectedId} onSelect={onSelect} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 1.5}
            minPolarAngle={Math.PI / 3}
          />
        </Canvas>

        {/* Clean non-WebGL HUD overlay badge (zero React 19 <Html> errors) */}
        <div className="absolute top-3 left-4 flex items-center gap-2 px-2.5 py-1 bg-black/75 border border-red-500/40 font-mono text-[10px] tracking-widest text-white uppercase pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          {activeNode.shortLabel}
        </div>

        <div className="absolute bottom-3 left-4 flex items-center gap-3 text-[10px] font-mono tracking-widest text-zinc-500 uppercase pointer-events-none">
          {"DRAG TO ORBIT // CLICK NODES TO TRACE LINKS"}
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
