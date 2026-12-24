"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { DESK_TRANSFORM, SCREEN_PLACEMENTS } from "./studioConfig";
import { StudioTextureSet } from "./proceduralTextures";

interface StudioDeskAndPropsProps {
  textures: StudioTextureSet;
  isLowTier: boolean;
}

function StudioSpeaker({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: StudioTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Acoustic isolation foam wedge */}
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.175, 0.03, 0.21]} />
        <meshStandardMaterial color="#101116" roughness={0.95} />
      </mesh>
      {/* Warm walnut wood speaker cabinet */}
      <RoundedBox
        args={[0.17, 0.28, 0.2]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.17, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={textures.walnutMap}
          bumpMap={textures.walnutBump}
          bumpScale={0.01}
          roughness={0.52}
          metalness={0.08}
        />
      </RoundedBox>
      {/* Dark matte front acoustic baffle */}
      <mesh position={[0, 0.17, 0.095]}>
        <boxGeometry args={[0.15, 0.255, 0.014]} />
        <meshStandardMaterial color="#12141a" roughness={0.75} />
      </mesh>
      {/* Woofer recess ring */}
      <mesh position={[0, 0.135, 0.098]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.056, 0.056, 0.012, 24]} />
        <meshStandardMaterial color="#0b0c10" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Copper-anodized woofer cone */}
      <mesh position={[0, 0.135, 0.101]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.018, 0.012, 24]} />
        <meshStandardMaterial color="#8a5434" roughness={0.35} metalness={0.75} />
      </mesh>
      {/* Tweeter dome */}
      <mesh position={[0, 0.24, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.025, 0.008, 20]} />
        <meshStandardMaterial color="#1f232c" roughness={0.25} metalness={0.85} />
      </mesh>
      {/* Subtle power indicator LED */}
      <mesh position={[0, 0.055, 0.102]}>
        <sphereGeometry args={[0.004, 8, 8]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
}

function MechanicalKeyboard({
  position,
  textures,
}: {
  position: [number, number, number];
  textures: StudioTextureSet;
}) {
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const keyPositions = useMemo(() => {
    const coords: Array<{ x: number; z: number; sx: number }> = [];
    const rows = 5;
    const cols = 15;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Leave spacebar gap on bottom row
        if (r === 4 && c >= 4 && c <= 9) {
          if (c === 6) {
            coords.push({ x: (6.5 - 7) * 0.021, z: (r - 2) * 0.021, sx: 5.4 });
          }
          continue;
        }
        coords.push({
          x: (c - 7) * 0.021,
          z: (r - 2) * 0.021,
          sx: 1,
        });
      }
    }
    return coords;
  }, []);

  useEffect(() => {
    if (!keysRef.current) return;
    const dummy = new THREE.Object3D();
    keyPositions.forEach((k, idx) => {
      dummy.position.set(k.x, 0.022, k.z);
      dummy.scale.set(k.sx, 1, 1);
      dummy.updateMatrix();
      keysRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    keysRef.current.instanceMatrix.needsUpdate = true;
  }, [keyPositions]);

  return (
    <group position={position} rotation={[0.06, 0, 0]}>
      {/* Aluminum 75% keyboard chassis */}
      <RoundedBox
        args={[0.34, 0.022, 0.135]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.011, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#1e2028"
          roughness={0.32}
          metalness={0.85}
          roughnessMap={textures.brushedMetalRoughness}
        />
      </RoundedBox>
      {/* Warm tactile backlit keyboard glow */}
      <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.315, 0.108]} />
        <meshBasicMaterial color="#ffb067" transparent opacity={0.24} />
      </mesh>
      {/* Instanced mechanical keycaps */}
      <instancedMesh
        ref={keysRef}
        args={[undefined, undefined, keyPositions.length]}
        castShadow
      >
        <boxGeometry args={[0.017, 0.012, 0.017]} />
        <meshStandardMaterial color="#12141a" roughness={0.62} metalness={0.1} />
      </instancedMesh>
      {/* Coiled braided USB cable + brushed steel GX16 aviator connector */}
      <group position={[-0.08, 0.008, -0.095]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.15, 14]} />
          <meshStandardMaterial color="#2a2d38" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.007, 0.007, 0.045, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0.16, 0, -0.075]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.16, 8]} />
          <meshStandardMaterial color="#1a1c22" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}

function ArchitectDeskLamp({
  position,
  isLowTier,
}: {
  position: [number, number, number];
  isLowTier: boolean;
}) {
  return (
    <group position={position} rotation={[0, -0.58, 0]}>
      {/* Weighted base */}
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.024, 24]} />
        <meshStandardMaterial color="#15171d" roughness={0.35} metalness={0.8} />
      </mesh>
      {/* Tall lower arm rising cleanly beside monitor */}
      <mesh position={[-0.03, 0.28, 0]} rotation={[0, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.009, 0.009, 0.56, 10]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Brass articulated joint */}
      <mesh position={[-0.06, 0.56, 0]}>
        <sphereGeometry args={[0.016, 12, 12]} />
        <meshStandardMaterial color="#b47b44" roughness={0.25} metalness={0.9} />
      </mesh>
      {/* Upper arm arching above monitor top bezel */}
      <mesh position={[0.08, 0.72, 0]} rotation={[0, 0, -0.68]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.42, 10]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Matte black conical shade hovering cleanly above top-left of desk */}
      <group position={[0.23, 0.81, 0]} rotation={[0, 0, 0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.032, 0.078, 0.11, 20]} />
          <meshStandardMaterial color="#14161c" roughness={0.45} metalness={0.65} />
        </mesh>
        {/* Glowing warm tungsten bulb */}
        <mesh position={[0, -0.045, 0]}>
          <sphereGeometry args={[0.026, 14, 14]} />
          <meshStandardMaterial
            color="#ffcb8e"
            emissive="#ff9b42"
            emissiveIntensity={3.2}
          />
        </mesh>
        {/* Warm tungsten desk pool light */}
        <pointLight
          position={[0, -0.1, 0.05]}
          intensity={isLowTier ? 2.1 : 2.8}
          distance={3.1}
          decay={2}
          color="#ff9d4a"
        />
      </group>
    </group>
  );
}

function ErgonomicChair({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: StudioTextureSet;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 5-star aluminum base */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * Math.PI * 2) / 5;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0.16, 0.06, 0]} rotation={[0, 0, -0.14]} castShadow>
              <boxGeometry args={[0.32, 0.024, 0.032]} />
              <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.85} />
            </mesh>
            <mesh position={[0.3, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.026, 12]} />
              <meshStandardMaterial color="#0e0f13" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* Pneumatic cylinder */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.03, 0.36, 14]} />
        <meshStandardMaterial color="#181a20" roughness={0.3} metalness={0.85} />
      </mesh>
      {/* Seat cushion with woven boucle texture */}
      <RoundedBox
        args={[0.5, 0.075, 0.48]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.45, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={textures.boucleMap}
          bumpMap={textures.boucleBump}
          bumpScale={0.012}
          color="#1b1e26"
          roughness={0.88}
        />
      </RoundedBox>
      {/* Armrests */}
      {[-0.27, 0.27].map((x, idx) => (
        <group key={idx} position={[x, 0.56, 0.02]}>
          <mesh position={[0, -0.06, 0]} castShadow>
            <boxGeometry args={[0.025, 0.14, 0.035]} />
            <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.8} />
          </mesh>
          <RoundedBox args={[0.07, 0.025, 0.24]} radius={0.01} smoothness={2} castShadow>
            <meshStandardMaterial color="#111318" roughness={0.75} />
          </RoundedBox>
        </group>
      ))}
      {/* Spine + backrest */}
      <mesh position={[0, 0.68, -0.25]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.46, 0.03]} />
        <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.85} />
      </mesh>
      <RoundedBox
        args={[0.46, 0.56, 0.045]}
        radius={0.02}
        smoothness={3}
        position={[0, 0.78, -0.23]}
        rotation={[-0.1, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#14161c" roughness={0.85} />
      </RoundedBox>
      {/* Headrest */}
      <RoundedBox
        args={[0.26, 0.13, 0.04]}
        radius={0.015}
        smoothness={2}
        position={[0, 1.14, -0.25]}
        rotation={[0.08, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#16181f" roughness={0.82} />
      </RoundedBox>
    </group>
  );
}

function StudioPlant({ position }: { position: [number, number, number] }) {
  const clusters = [
    { h: 0.64, ang: 0.15, len: 0.2, leaf: 0.078, col: "#253e2e" },
    { h: 0.72, ang: 1.25, len: 0.24, leaf: 0.082, col: "#2f4b37" },
    { h: 0.78, ang: 2.35, len: 0.22, leaf: 0.075, col: "#223829" },
    { h: 0.86, ang: 3.45, len: 0.21, leaf: 0.08, col: "#34523c" },
    { h: 0.94, ang: 4.55, len: 0.19, leaf: 0.072, col: "#284130" },
    { h: 1.02, ang: 5.5, len: 0.17, leaf: 0.074, col: "#37563f" },
    { h: 1.1, ang: 0.75, len: 0.15, leaf: 0.068, col: "#3b5d44" },
  ];
  return (
    <group position={position}>
      {/* Matte charcoal fluted planter with subtle bronze rim */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.48, 24]} />
        <meshStandardMaterial color="#181a21" roughness={0.72} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.475, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.218, 0.008, 8, 24]} />
        <meshStandardMaterial color="#8b6b4b" roughness={0.35} metalness={0.82} />
      </mesh>
      {/* Dark soil */}
      <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 20]} />
        <meshStandardMaterial color="#140f0b" roughness={0.95} />
      </mesh>
      {/* Main woody trunk */}
      <mesh position={[0, 0.74, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.028, 0.66, 10]} />
        <meshStandardMaterial color="#36281c" roughness={0.88} />
      </mesh>
      {/* Organic botanical olive foliage clusters */}
      {clusters.map((c, idx) => (
        <group key={idx} position={[0, c.h, 0]} rotation={[0, c.ang, 0]}>
          <mesh position={[c.len * 0.45, 0.075, 0]} rotation={[0, 0, -0.74]} castShadow>
            <cylinderGeometry args={[0.007, 0.012, c.len, 8]} />
            <meshStandardMaterial color="#3b2c1e" roughness={0.85} />
          </mesh>
          <mesh position={[c.len * 0.9, 0.15, 0]} scale={[1.18, 0.84, 1.04]} castShadow>
            <dodecahedronGeometry args={[c.leaf, 1]} />
            <meshStandardMaterial color={c.col} roughness={0.78} />
          </mesh>
          <mesh position={[c.len * 0.65, 0.18, 0.05]} scale={[0.92, 0.76, 0.92]} castShadow>
            <dodecahedronGeometry args={[c.leaf * 0.76, 1]} />
            <meshStandardMaterial color="#3a5741" roughness={0.76} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function StudioDeskAndProps({
  textures,
  isLowTier,
}: StudioDeskAndPropsProps) {
  const tvPlacement = SCREEN_PLACEMENTS.television;

  return (
    <group>
      {/* === 1. EXECUTIVE STUDIO DESK & ACCESSORIES === */}
      <group
        position={DESK_TRANSFORM.position}
        rotation={[0, DESK_TRANSFORM.rotationY, 0]}
      >
        {/* Walnut Sculpted Tabletop (top surface at y = 0.76) */}
        <RoundedBox
          args={[2.62, 0.045, 0.94]}
          radius={0.012}
          smoothness={3}
          position={[0, 0.7375, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            map={textures.walnutMap}
            bumpMap={textures.walnutBump}
            bumpScale={0.012}
            roughnessMap={textures.walnutRoughness}
            roughness={0.42}
            metalness={0.06}
            clearcoat={0.28}
            clearcoatRoughness={0.35}
          />
        </RoundedBox>

        {/* Matte-steel A-frame legs & crossbar */}
        {[-1.16, 1.16].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.36, -0.32]} rotation={[0.12, 0, 0]} castShadow>
              <boxGeometry args={[0.045, 0.74, 0.055]} />
              <meshStandardMaterial color="#14161c" roughness={0.4} metalness={0.82} />
            </mesh>
            <mesh position={[0, 0.36, 0.32]} rotation={[-0.12, 0, 0]} castShadow>
              <boxGeometry args={[0.045, 0.74, 0.055]} />
              <meshStandardMaterial color="#14161c" roughness={0.4} metalness={0.82} />
            </mesh>
            <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.055, 0.035, 0.78]} />
              <meshStandardMaterial color="#14161c" roughness={0.4} metalness={0.82} />
            </mesh>
          </group>
        ))}
        {/* Under-desk cable management tray */}
        <mesh position={[0, 0.64, -0.28]} castShadow>
          <boxGeometry args={[1.95, 0.06, 0.14]} />
          <meshStandardMaterial color="#111217" roughness={0.6} metalness={0.5} />
        </mesh>

        {/* Warm Ambient Rear Desk Grazing Light Strip (natural architectural glow behind monitors) */}
        <mesh position={[0, 0.742, -0.472]}>
          <boxGeometry args={[2.35, 0.016, 0.01]} />
          <meshBasicMaterial color="#ffb067" />
        </mesh>
        {!isLowTier && (
          <>
            <pointLight
              position={[-0.6, 0.96, -0.58]}
              intensity={2.2}
              distance={3.8}
              decay={2}
              color="#ffa95c"
            />
            <pointLight
              position={[0.6, 0.96, -0.58]}
              intensity={2.0}
              distance={3.8}
              decay={2}
              color="#7dd3fc"
            />
          </>
        )}

        {/* Stitched Cognac Saddle-Leather Executive Desk Pad */}
        <RoundedBox
          args={[1.08, 0.006, 0.45]}
          radius={0.003}
          smoothness={2}
          position={[0.24, 0.763, 0.14]}
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.cognacLeatherMap}
            bumpMap={textures.cognacLeatherBump}
            bumpScale={0.008}
            roughness={0.68}
            metalness={0.05}
          />
        </RoundedBox>

        {/* Mechanical Keyboard & Wireless Mouse */}
        <MechanicalKeyboard position={[0.18, 0.766, 0.13]} textures={textures} />
        <RoundedBox
          args={[0.064, 0.032, 0.112]}
          radius={0.015}
          smoothness={3}
          position={[0.56, 0.78, 0.15]}
          rotation={[0, -0.08, 0]}
          castShadow
        >
          <meshStandardMaterial color="#1a1c23" roughness={0.35} metalness={0.3} />
        </RoundedBox>

        {/* Studio Reference Monitor Speakers */}
        <StudioSpeaker position={[-1.16, 0.76, -0.14]} rotationY={0.32} textures={textures} />
        <StudioSpeaker position={[1.14, 0.76, -0.16]} rotationY={-0.32} textures={textures} />

        {/* Audio Interface / DAC */}
        <group position={[-0.28, 0.76, -0.14]} rotation={[0, 0.08, 0]}>
          <RoundedBox args={[0.18, 0.046, 0.12]} radius={0.006} smoothness={2} position={[0, 0.023, 0]} castShadow>
            <meshStandardMaterial color="#181b22" roughness={0.32} metalness={0.85} />
          </RoundedBox>
          <mesh position={[0.04, 0.024, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.016, 18]} />
            <meshStandardMaterial color="#9ca3af" roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[-0.045, 0.024, 0.061]}>
            <boxGeometry args={[0.04, 0.006, 0.004]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>

        {/* Articulated Architect Desk Lamp */}
        <ArchitectDeskLamp position={[-1.22, 0.76, -0.34]} isLowTier={isLowTier} />

        {/* Ceramic Espresso Cup + Matching Saucer + Brass Spoon on Cork Coaster */}
        <group position={[-0.56, 0.76, 0.2]}>
          <mesh position={[0, 0.003, 0]} receiveShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.006, 20]} />
            <meshStandardMaterial color="#5c422c" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.009, 0]} receiveShadow>
            <cylinderGeometry args={[0.054, 0.036, 0.007, 22]} />
            <meshStandardMaterial color="#e2ddd5" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.048, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.03, 0.076, 22]} />
            <meshStandardMaterial color="#e6e1d9" roughness={0.28} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.032, 18]} />
            <meshStandardMaterial color="#24150c" roughness={0.14} />
          </mesh>
          <mesh position={[0.036, 0.015, 0.018]} rotation={[0, 0.6, Math.PI / 2]}>
            <cylinderGeometry args={[0.002, 0.002, 0.065, 8]} />
            <meshStandardMaterial color="#b4834b" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>

        {/* Analog Studio Desk Clock & Brass Pen Tray */}
        <group position={[-0.08, 0.76, -0.22]} rotation={[0, 0.14, 0]}>
          <RoundedBox args={[0.09, 0.09, 0.035]} radius={0.012} smoothness={2} position={[0, 0.045, 0]} castShadow>
            <meshStandardMaterial map={textures.walnutMap} roughness={0.5} />
          </RoundedBox>
          <mesh position={[0, 0.045, 0.018]}>
            <circleGeometry args={[0.034, 20]} />
            <meshStandardMaterial color="#12141a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.045, 0.019]}>
            <ringGeometry args={[0.032, 0.035, 24]} />
            <meshStandardMaterial color="#b4834b" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
        <group position={[-0.72, 0.76, 0.05]} rotation={[0, 0.08, 0]}>
          <RoundedBox args={[0.17, 0.012, 0.045]} radius={0.003} smoothness={2} position={[0, 0.006, 0]} castShadow>
            <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
          </RoundedBox>
          <mesh position={[0, 0.015, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.004, 0.004, 0.135, 10]} />
            <meshStandardMaterial color="#181b22" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>

        {/* Mini Concrete Desk Succulent / Bonsai on Right Desk Corner */}
        <group position={[1.08, 0.76, 0.25]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.038, 0.06, 16]} />
            <meshStandardMaterial map={textures.concreteMap} color="#262a34" roughness={0.8} />
          </mesh>
          {[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.018, 0.072, Math.sin(a) * 0.018]}
              rotation={[0.35, a, 0.2]}
              scale={[1, 0.35, 0.6]}
            >
              <sphereGeometry args={[0.022, 8, 6]} />
              <meshStandardMaterial color="#2a4b38" roughness={0.65} />
            </mesh>
          ))}
        </group>

        {/* Engineering Sketchbook & Stylus Pen */}
        <group position={[-0.86, 0.76, 0.19]} rotation={[0, 0.18, 0]}>
          <RoundedBox args={[0.16, 0.016, 0.22]} radius={0.003} smoothness={2} position={[0, 0.008, 0]} castShadow>
            <meshStandardMaterial color="#18191e" roughness={0.82} />
          </RoundedBox>
          <mesh position={[0.055, 0.008, 0]}>
            <boxGeometry args={[0.008, 0.018, 0.222]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
          <mesh position={[0.11, 0.005, 0.01]} rotation={[Math.PI / 2, 0, 0.14]} castShadow>
            <cylinderGeometry args={[0.0045, 0.0045, 0.15, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>

        {/* Multi-Color Macro Pad on Desk */}
        <group position={[-0.44, 0.76, -0.02]} rotation={[0.08, 0.12, 0]}>
          <RoundedBox args={[0.11, 0.018, 0.085]} radius={0.004} smoothness={2} position={[0, 0.009, 0]} castShadow>
            <meshStandardMaterial map={textures.brushedMetalMap} color="#242834" roughness={0.35} metalness={0.8} />
          </RoundedBox>
          {["#00d4ff", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#e2e8f0"].map((col, idx) => {
            const colIdx = idx % 3;
            const rowIdx = Math.floor(idx / 3);
            return (
              <mesh key={idx} position={[(colIdx - 1) * 0.028, 0.02, (rowIdx - 0.5) * 0.028]}>
                <boxGeometry args={[0.02, 0.008, 0.02]} />
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.65} roughness={0.3} />
              </mesh>
            );
          })}
        </group>

        {/* Studio Reference Headphones on Brushed Aluminum Stand */}
        <group position={[0.92, 0.76, 0.04]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.008, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.06, 0.016, 18]} />
            <meshStandardMaterial map={textures.brushedMetalMap} color="#cbd5e1" roughness={0.25} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.15, -0.02]} castShadow>
            <cylinderGeometry args={[0.008, 0.009, 0.28, 10]} />
            <meshStandardMaterial map={textures.brushedMetalMap} color="#cbd5e1" roughness={0.25} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.27, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.075, 0.012, 10, 22, Math.PI]} />
            <meshStandardMaterial map={textures.boucleMap} color="#1f2430" roughness={0.7} />
          </mesh>
          {[-0.072, 0.072].map((hx, i) => (
            <mesh key={i} position={[hx, 0.21, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.038, 0.038, 0.028, 16]} />
              <meshStandardMaterial map={textures.boucleMap} color="#181b24" roughness={0.75} />
            </mesh>
          ))}
        </group>

        {/* Ergonomic Task Chair angled aside so camera sightlines remain clear */}
        <ErgonomicChair position={[1.18, 0, 0.96]} rotationY={2.48} textures={textures} />
      </group>

      {/* === 2. TELEVISION CREDENZA & MEDIA CONSOLE === */}
      <group
        position={[tvPlacement.position[0], 0, tvPlacement.position[2]]}
        rotation={[0, tvPlacement.rotationY, 0]}
      >
        {/* Credenza legs */}
        {[
          [-1.02, -0.18],
          [1.02, -0.18],
          [-1.02, 0.18],
          [1.02, 0.18],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.09, lz]} castShadow>
            <cylinderGeometry args={[0.016, 0.012, 0.18, 12]} />
            <meshStandardMaterial color="#181a20" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}

        {/* Credenza walnut body */}
        <RoundedBox
          args={[2.28, 0.38, 0.48]}
          radius={0.012}
          smoothness={3}
          position={[0, 0.37, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.walnutMap}
            bumpMap={textures.walnutBump}
            bumpScale={0.012}
            roughnessMap={textures.walnutRoughness}
            roughness={0.48}
            metalness={0.08}
          />
        </RoundedBox>

        {/* Sleek Dark Vinyl Turntable on Credenza */}
        <group position={[0.06, 0.56, 0.01]}>
          <RoundedBox args={[0.42, 0.045, 0.34]} radius={0.006} smoothness={2} position={[0, 0.022, 0]} castShadow>
            <meshStandardMaterial map={textures.terrazzoMap} color="#1a1d26" roughness={0.38} metalness={0.25} />
          </RoundedBox>
          <mesh position={[-0.04, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.125, 0.125, 0.012, 24]} />
            <meshStandardMaterial color="#0b0c10" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[-0.04, 0.058, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.004, 18]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
        </group>

        {/* Floating Illuminated Walnut Wall Shelf above TV */}
        <group position={[0, 2.46, 0]}>
          <RoundedBox args={[1.95, 0.042, 0.28]} radius={0.006} smoothness={2} castShadow>
            <meshStandardMaterial map={textures.walnutMap} bumpMap={textures.walnutBump} bumpScale={0.01} roughness={0.48} />
          </RoundedBox>
          <mesh position={[0, -0.024, 0]}>
            <boxGeometry args={[1.8, 0.006, 0.015]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
          {/* Decorative framed hardware / geometric artifacts on shelf */}
          <mesh position={[-0.55, 0.12, 0]} castShadow>
            <boxGeometry args={[0.24, 0.2, 0.03]} />
            <meshStandardMaterial map={textures.terrazzoMap} color="#282d3a" roughness={0.4} />
          </mesh>
          <mesh position={[0.15, 0.09, 0]} rotation={[0.3, 0.4, 0]} castShadow>
            <icosahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#cbd5e1" emissive="#10b981" emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.62, 0.11, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.18, 16]} />
            <meshStandardMaterial color="#cbd5e1" emissive="#ef4444" emissiveIntensity={0.35} metalness={0.8} roughness={0.25} />
          </mesh>
        </group>

        {/* Fluted front slats */}
        {Array.from({ length: 18 }).map((_, i) => {
          const x = -0.98 + i * 0.115;
          return (
            <mesh key={i} position={[x, 0.37, 0.243]} castShadow>
              <boxGeometry args={[0.025, 0.32, 0.012]} />
              <meshStandardMaterial color="#15110f" roughness={0.65} />
            </mesh>
          );
        })}

        {/* Amplifier / Media Deck on credenza */}
        <RoundedBox args={[0.46, 0.08, 0.28]} radius={0.006} smoothness={2} position={[-0.55, 0.6, 0]} castShadow>
          <meshStandardMaterial color="#12141a" roughness={0.35} metalness={0.75} />
        </RoundedBox>
        <mesh position={[-0.72, 0.6, 0.142]}>
          <sphereGeometry args={[0.005, 8, 8]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Vinyl Record Sleeves Leaning in Brass Rack beside Turntable */}
        <group position={[0.42, 0.56, 0.04]}>
          {[
            { x: -0.04, rot: 0.08, col: "#7c2d12" },
            { x: -0.015, rot: 0.06, col: "#1e3a5f" },
            { x: 0.01, rot: 0.05, col: "#3f3f46" },
            { x: 0.035, rot: 0.03, col: "#365314" },
          ].map((rec, i) => (
            <mesh key={i} position={[rec.x, 0.145, 0]} rotation={[0, 0, rec.rot]} castShadow>
              <boxGeometry args={[0.012, 0.29, 0.29]} />
              <meshStandardMaterial color={rec.col} roughness={0.78} />
            </mesh>
          ))}
        </group>

        {/* Stacked design & ML books */}
        <mesh position={[0.78, 0.585, 0.02]} rotation={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.26, 0.036, 0.2]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
        </mesh>
        <mesh position={[0.79, 0.618, 0.01]} rotation={[0, -0.06, 0]} castShadow>
          <boxGeometry args={[0.23, 0.03, 0.18]} />
          <meshStandardMaterial color="#6b2229" roughness={0.8} />
        </mesh>
      </group>

      {/* === 3. STUDIO CORNER ACCESSORIES === */}
      {/* Tall Warm Brass & Linen Shade Architectural Floor Lamp near TV */}
      <group position={[-5.15, 0, -3.45]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.04, 24]} />
          <meshStandardMaterial map={textures.terrazzoMap} color="#22252e" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.018, 1.8, 12]} />
          <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
        </mesh>
        {/* Warm linen drum shade */}
        <mesh position={[0, 1.78, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 0.34, 24, 1, true]} />
          <meshStandardMaterial
            color="#d6cbb8"
            emissive="#ffaa5c"
            emissiveIntensity={0.65}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#ffe0b8" emissive="#ffb067" emissiveIntensity={3.0} />
        </mesh>
        <pointLight
          position={[0.2, 1.72, 0.2]}
          intensity={3.6}
          distance={7.0}
          decay={2}
          color="#ffaa5e"
        />
      </group>

      {/* Sculptural Studio Plant between Projection Wall & Desk */}
      <StudioPlant position={[1.75, 0, -3.55]} />

      {/* Front-Right Studio Plant balancing Wide Shot foreground */}
      <StudioPlant position={[4.55, 0, 2.25]} />

      {/* === 4. FLOOR ZONE: STUDIO RUG, COFFEE TABLE, LOUNGE CHAIR & AI WORKSTATION === */}
      {/* Woven Dark Charcoal Geometric Studio Rug with Bump */}
      <mesh
        position={[-2.15, 0.005, -0.45]}
        rotation={[-Math.PI / 2, 0, 0.24]}
        receiveShadow
      >
        <planeGeometry args={[3.2, 2.35]} />
        <meshStandardMaterial
          map={textures.rugMap}
          bumpMap={textures.rugBump}
          bumpScale={0.018}
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* Low Dark-Walnut & Smoked-Glass Coffee Table with Terrazzo Shelf */}
      <group position={[-2.25, 0, -0.35]} rotation={[0, 0.24, 0]}>
        {[
          [-0.48, -0.23],
          [0.48, -0.23],
          [-0.48, 0.23],
          [0.48, 0.23],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.16, lz]} castShadow>
            <boxGeometry args={[0.025, 0.32, 0.025]} />
            <meshStandardMaterial color="#181a22" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
        {/* Lower dark terrazzo shelf */}
        <RoundedBox
          args={[1.04, 0.024, 0.52]}
          radius={0.006}
          smoothness={2}
          position={[0, 0.12, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.terrazzoMap}
            roughness={0.42}
            metalness={0.18}
          />
        </RoundedBox>
        {/* Smoked glass tabletop */}
        <RoundedBox
          args={[1.1, 0.02, 0.58]}
          radius={0.005}
          smoothness={2}
          position={[0, 0.33, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#10151f"
            roughness={0.08}
            metalness={0.15}
            clearcoat={1}
            transparent
            opacity={0.88}
          />
        </RoundedBox>
        {/* Stacked AI monographs on coffee table */}
        <mesh position={[-0.24, 0.358, 0.02]} rotation={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.28, 0.032, 0.22]} />
          <meshStandardMaterial color="#1b202c" roughness={0.8} />
        </mesh>
        <mesh position={[-0.23, 0.388, 0.01]} rotation={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.24, 0.026, 0.19]} />
          <meshStandardMaterial color="#2a1619" roughness={0.8} />
        </mesh>
        {/* Sculptural glowing geometric centerpiece */}
        <mesh position={[0.26, 0.41, -0.04]} rotation={[0.4, 0.5, 0.2]} castShadow>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color="#cbd5e1"
            emissive="#38bdf8"
            emissiveIntensity={0.45}
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Modern Low Studio Lounge Armchair */}
      <group position={[-1.25, 0, -1.78]} rotation={[0, -0.62, 0]}>
        {/* Steel sled frame */}
        {[-0.3, 0.3].map((x, idx) => (
          <mesh key={idx} position={[x, 0.14, 0]} castShadow>
            <boxGeometry args={[0.028, 0.28, 0.62]} />
            <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
        {/* Deep charcoal boucle cushion seat */}
        <RoundedBox
          args={[0.64, 0.14, 0.64]}
          radius={0.04}
          smoothness={3}
          position={[0, 0.31, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.boucleMap}
            bumpMap={textures.boucleBump}
            bumpScale={0.015}
            color="#202430"
            roughness={0.9}
          />
        </RoundedBox>
        {/* Angled boucle backrest */}
        <RoundedBox
          args={[0.64, 0.44, 0.12]}
          radius={0.04}
          smoothness={3}
          position={[0, 0.54, -0.26]}
          rotation={[-0.22, 0, 0]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.boucleMap}
            bumpMap={textures.boucleBump}
            bumpScale={0.015}
            color="#202430"
            roughness={0.9}
          />
        </RoundedBox>
      </group>

      {/* Local AI Compute Workstation / Inference Tower beside Desk */}
      <group position={[0.78, 0, -1.95]} rotation={[0, -0.24, 0]}>
        {/* Brushed aluminum plinth */}
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.04, 0.58]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.88} />
        </mesh>
        {/* Carbon-weave GPU chassis */}
        <RoundedBox
          args={[0.26, 0.56, 0.52]}
          radius={0.014}
          smoothness={2}
          position={[0, 0.32, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.carbonMap}
            roughness={0.38}
            metalness={0.55}
          />
        </RoundedBox>
        {/* Front cyan + emerald + amber telemetry LED strips */}
        <mesh position={[-0.08, 0.32, 0.263]}>
          <boxGeometry args={[0.012, 0.44, 0.008]} />
          <meshBasicMaterial color="#00d4ff" />
        </mesh>
        <mesh position={[0, 0.32, 0.263]}>
          <boxGeometry args={[0.012, 0.32, 0.008]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh position={[0.08, 0.32, 0.263]}>
          <boxGeometry args={[0.012, 0.44, 0.008]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
      </group>

      {/* Acoustic Floor Subwoofer / Bass Trap Unit */}
      <group position={[-2.25, 0, -3.55]} rotation={[0, 0.16, 0]}>
        <RoundedBox
          args={[0.42, 0.46, 0.42]}
          radius={0.014}
          smoothness={2}
          position={[0, 0.23, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#13151b" roughness={0.65} metalness={0.22} />
        </RoundedBox>
        <mesh position={[0, 0.23, 0.212]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.012, 24]} />
          <meshStandardMaterial color="#1e222b" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.23, 0.215]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.04, 0.012, 24]} />
          <meshStandardMaterial color="#8a5434" roughness={0.35} metalness={0.78} />
        </mesh>
      </group>

      {/* Floor Aluminum Cable Channel Strip connecting Compute Tower to Desk */}
      <mesh
        position={[1.38, 0.006, -1.25]}
        rotation={[0, -0.58, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.08, 0.012, 1.55]} />
        <meshStandardMaterial color="#272c38" roughness={0.32} metalness={0.8} />
      </mesh>

      {/* Front-Left Studio Softbox Tripod Stand */}
      <group position={[-4.85, 0, 1.95]} rotation={[0, 0.65, 0]}>
        {[0, 2.09, 4.19].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.22, 0.24, Math.sin(ang) * 0.22]}
            rotation={[Math.sin(ang) * 0.55, 0, -Math.cos(ang) * 0.55]}
            castShadow
          >
            <cylinderGeometry args={[0.011, 0.011, 0.56, 8]} />
            <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 1.02, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.018, 1.48, 10]} />
          <meshStandardMaterial color="#1b1d24" roughness={0.35} metalness={0.85} />
        </mesh>
        {/* Studio Softbox Head */}
        <group position={[0, 1.78, 0]} rotation={[0.18, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.28, 0.14]} />
            <meshStandardMaterial color="#14161c" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[0.38, 0.24]} />
            <meshBasicMaterial color="#7dd3fc" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
