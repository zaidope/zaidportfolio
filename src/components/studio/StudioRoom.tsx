"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { ROOM_DIMENSIONS } from "./studioConfig";
import { StudioTextureSet } from "./proceduralTextures";

interface StudioRoomProps {
  textures: StudioTextureSet;
  isLowTier: boolean;
  reducedMotion: boolean;
}

/**
 * Instanced 3D QRD Acoustic Diffuser Grid Panel mounted on studio walls.
 */
function AcousticQrdPanel({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: StudioTextureSet;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const blocks = useMemo(() => {
    const items: Array<{ x: number; y: number; depth: number }> = [];
    const cols = 10;
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const q = ((c * c + r * 3) % 7) / 6;
        items.push({
          x: (c - (cols - 1) / 2) * 0.115,
          y: (r - (rows - 1) / 2) * 0.155,
          depth: 0.028 + q * 0.065,
        });
      }
    }
    return items;
  }, []);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    blocks.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.depth / 2);
      dummy.scale.set(1, 1, b.depth);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [blocks]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.01]} receiveShadow>
        <boxGeometry args={[1.24, 1.0, 0.02]} />
        <meshStandardMaterial color="#14161c" roughness={0.8} />
      </mesh>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, blocks.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.105, 0.142, 1]} />
        <meshStandardMaterial
          map={textures.honeyOakMap}
          bumpMap={textures.honeyOakBump}
          bumpScale={0.014}
          roughness={0.58}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Architectural Gallery Print Frame with Brass Picture Light.
 */
function FramedStudioPrint({
  position,
  rotationY,
  accentColor,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  accentColor: string;
  textures: StudioTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Warm Walnut Outer Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.88, 0.036]} />
        <meshStandardMaterial
          map={textures.walnutMap}
          bumpMap={textures.walnutBump}
          bumpScale={0.01}
          roughness={0.55}
        />
      </mesh>
      {/* Off-white museum passe-partout mat */}
      <mesh position={[0, 0, 0.019]}>
        <planeGeometry args={[0.6, 0.8]} />
        <meshStandardMaterial color="#d4cfc7" roughness={0.9} />
      </mesh>
      {/* Minimal geometric architectural artwork */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.42, 0.58]} />
        <meshStandardMaterial color="#12151e" roughness={0.75} />
      </mesh>
      <mesh position={[-0.04, 0.06, 0.022]}>
        <circleGeometry args={[0.11, 28]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} />
      </mesh>
      <mesh position={[0.06, -0.05, 0.023]}>
        <ringGeometry args={[0.065, 0.09, 28]} />
        <meshStandardMaterial color="#d4b483" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, -0.18, 0.023]}>
        <planeGeometry args={[0.26, 0.024]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.5} />
      </mesh>
      {/* Brass Picture Light Hood above frame */}
      <mesh position={[0, 0.5, 0.09]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.34, 12]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.48, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.08, 8]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.9} />
      </mesh>
    </group>
  );
}

export default function StudioRoom({
  textures,
  isLowTier,
}: StudioRoomProps) {
  const { width, depth, height, backWallZ, leftWallX, rightWallX } =
    ROOM_DIMENSIONS;

  return (
    <group>
      {/* 100% Procedural Local Studio Reflections (Cool Slate + Warm Honey Tungsten) */}
      <Environment frames={1} resolution={256}>
        <color attach="background" args={["#07090f"]} />
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#7dd3fc"
          scale={[6.5, 2.2, 1]}
          position={[0, 4.4, -0.5]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffb169"
          scale={[4.8, 1.8, 1]}
          position={[5.0, 2.2, 0.2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#60a5fa"
          scale={[4.5, 1.8, 1]}
          position={[-5.2, 2.1, -1.2]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#c08457"
          scale={[4.0, 1.2, 1]}
          position={[0, 1.2, 5.2]}
          rotation={[0, Math.PI, 0]}
        />
      </Environment>

      {/* Poured Concrete Studio Floor with Bump & Subtle Reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.05]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        {isLowTier ? (
          <meshStandardMaterial
            map={textures.concreteMap}
            bumpMap={textures.concreteBump}
            bumpScale={0.012}
            roughnessMap={textures.concreteRoughness}
            color="#15171d"
            roughness={0.58}
            metalness={0.22}
          />
        ) : (
          <MeshReflectorMaterial
            blur={[180, 60]}
            resolution={256}
            mixBlur={1}
            mixStrength={16}
            roughness={0.78}
            depthScale={0.9}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#13151b"
            metalness={0.44}
            map={textures.concreteMap}
            roughnessMap={textures.concreteRoughness}
          />
        )}
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, height / 2, backWallZ]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={textures.acousticMap}
          color="#14161e"
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      {/* Warm Honey-Oak & Walnut Wood Panel Backing Wings Flanking Projection Wall */}
      {[-4.05, 3.8].map((px, idx) => (
        <mesh key={idx} position={[px, 2.25, backWallZ + 0.018]} receiveShadow>
          <boxGeometry args={[3.4, 4.2, 0.025]} />
          <meshStandardMaterial
            map={textures.honeyOakMap}
            bumpMap={textures.honeyOakBump}
            bumpScale={0.016}
            roughness={0.62}
          />
        </mesh>
      ))}

      {/* Vertical Walnut Acoustic Slats over Warm Oak Wings */}
      {[-5.5, -5.2, -4.9, -4.6, -4.3, -4.0, -3.7, -3.4, -3.1, -2.8, 2.0, 2.3, 2.6, 2.9, 3.2, 3.5, 3.8, 4.1, 4.4, 4.7, 5.0, 5.3].map(
        (x, i) => (
          <mesh key={i} position={[x, height / 2, backWallZ + 0.042]} castShadow receiveShadow>
            <boxGeometry args={[0.078, height - 0.12, 0.052]} />
            <meshStandardMaterial
              map={textures.walnutMap}
              bumpMap={textures.walnutBump}
              bumpScale={0.014}
              roughness={0.56}
            />
          </mesh>
        )
      )}

      {/* Subtle Recessed Architectural Grazing Light Coves Flanking Projection Wall */}
      <mesh position={[-2.46, 2.22, backWallZ + 0.035]}>
        <boxGeometry args={[0.024, 2.3, 0.02]} />
        <meshBasicMaterial color="#7dd3fc" />
      </mesh>
      <mesh position={[1.64, 2.22, backWallZ + 0.035]}>
        <boxGeometry args={[0.024, 2.3, 0.02]} />
        <meshBasicMaterial color="#ffb067" />
      </mesh>
      {!isLowTier && (
        <>
          <pointLight
            position={[-2.45, 2.22, backWallZ + 0.55]}
            intensity={2.4}
            distance={6.0}
            decay={2}
            color="#38bdf8"
          />
          <pointLight
            position={[1.65, 2.22, backWallZ + 0.55]}
            intensity={2.6}
            distance={6.2}
            decay={2}
            color="#ff9f50"
          />
        </>
      )}

      {/* Left & Right Studio Walls */}
      <mesh
        position={[leftWallX, height / 2, 1.05]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          map={textures.acousticMap}
          color="#13151c"
          roughness={0.88}
          metalness={0.05}
        />
      </mesh>

      <mesh
        position={[rightWallX, height / 2, 1.05]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          map={textures.acousticMap}
          color="#13151c"
          roughness={0.88}
          metalness={0.05}
        />
      </mesh>

      {/* Warm Honey-Oak Architectural Wainscoting Bands on Left & Right Walls */}
      <mesh
        position={[leftWallX + 0.022, 0.72, 1.05]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[depth - 0.3, 1.15, 0.032]} />
        <meshStandardMaterial
          map={textures.honeyOakMap}
          bumpMap={textures.honeyOakBump}
          bumpScale={0.016}
          roughness={0.6}
        />
      </mesh>
      <mesh
        position={[rightWallX - 0.022, 0.72, 1.05]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[depth - 0.3, 1.15, 0.032]} />
        <meshStandardMaterial
          map={textures.honeyOakMap}
          bumpMap={textures.honeyOakBump}
          bumpScale={0.016}
          roughness={0.6}
        />
      </mesh>

      {/* Architectural Walnut & Bronze Baseboard Skirting along Walls */}
      <mesh position={[0, 0.075, backWallZ + 0.025]}>
        <boxGeometry args={[width, 0.15, 0.04]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.55} />
      </mesh>
      <mesh position={[leftWallX + 0.025, 0.075, 1.05]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[depth, 0.15, 0.04]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.55} />
      </mesh>
      <mesh position={[rightWallX - 0.025, 0.075, 1.05]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[depth, 0.15, 0.04]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.55} />
      </mesh>

      {/* 3D Honey-Oak Acoustic QRD Diffuser Panels */}
      <AcousticQrdPanel
        position={[leftWallX + 0.04, 2.2, 1.2]}
        rotationY={Math.PI / 2}
        textures={textures}
      />
      <AcousticQrdPanel
        position={[rightWallX - 0.04, 2.25, -0.5]}
        rotationY={-Math.PI / 2}
        textures={textures}
      />

      {/* Framed Architectural Art Prints on Side Walls */}
      <FramedStudioPrint
        position={[leftWallX + 0.04, 2.25, 2.9]}
        rotationY={Math.PI / 2}
        accentColor="#38bdf8"
        textures={textures}
      />
      <FramedStudioPrint
        position={[rightWallX - 0.04, 2.25, 1.35]}
        rotationY={-Math.PI / 2}
        accentColor="#f59e0b"
        textures={textures}
      />
      <FramedStudioPrint
        position={[rightWallX - 0.04, 2.25, 2.4]}
        rotationY={-Math.PI / 2}
        accentColor="#10b981"
        textures={textures}
      />

      {/* Architectural Walnut Valance Cove Moldings with Concealed Warm/Cool Wash */}
      <mesh position={[leftWallX + 0.06, 3.68, 0.6]} castShadow>
        <boxGeometry args={[0.12, 0.075, depth - 0.8]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.54} />
      </mesh>
      <mesh position={[rightWallX - 0.06, 3.68, 0.6]} castShadow>
        <boxGeometry args={[0.12, 0.075, depth - 0.8]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.54} />
      </mesh>
      <mesh position={[0, height - 0.12, backWallZ + 0.06]} castShadow>
        <boxGeometry args={[width - 0.8, 0.075, 0.12]} />
        <meshStandardMaterial map={textures.walnutMap} roughness={0.54} />
      </mesh>
      {!isLowTier && (
        <>
          <pointLight
            position={[leftWallX + 0.45, 3.3, 1.9]}
            intensity={1.6}
            distance={4.8}
            decay={2}
            color="#93c5fd"
          />
          <pointLight
            position={[rightWallX - 0.45, 3.3, 1.4]}
            intensity={1.8}
            distance={5.0}
            decay={2}
            color="#ffba7a"
          />
        </>
      )}

      {/* Solid Ceiling & Exterior Roof Slab */}
      <mesh position={[0, height + 0.09, 1.05]} receiveShadow>
        <boxGeometry args={[width + 0.4, 0.18, depth + 0.4]} />
        <meshStandardMaterial
          map={textures.exteriorPanelMap}
          bumpMap={textures.exteriorPanelBump}
          bumpScale={0.02}
          color="#0f1118"
          roughness={0.85}
          metalness={0.2}
        />
      </mesh>

      {/* Warm Timber Ceiling Baffles Running Front-to-Back */}
      {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((bx, i) => (
        <mesh key={i} position={[bx, height - 0.14, 0.8]} castShadow>
          <boxGeometry args={[0.065, 0.16, depth - 1.2]} />
          <meshStandardMaterial
            map={textures.honeyOakMap}
            bumpMap={textures.honeyOakBump}
            bumpScale={0.012}
            roughness={0.6}
          />
        </mesh>
      ))}

      {/* Structural Ceiling Steel Beams + Brass & Matte Track Spotlights */}
      {[-2.4, -0.2, 2.0, 4.4].map((z, i) => (
        <group key={i} position={[0, height - 0.08, z]}>
          <mesh>
            <boxGeometry args={[width, 0.14, 0.14]} />
            <meshStandardMaterial color="#0e1015" roughness={0.65} metalness={0.35} />
          </mesh>
          {[-3.2, 0, 3.2].map((sx, j) => (
            <group key={j} position={[sx, -0.14, 0]} rotation={[0.25, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.04, 0.045, 0.12, 12]} />
                <meshStandardMaterial color="#191c24" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.046, 0.046, 0.018, 12]} />
                <meshStandardMaterial color="#b4834b" metalness={0.88} roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.032, 12]} />
                <meshBasicMaterial color={j === 1 ? "#dbeafe" : "#ffd6a3"} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
