"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ROOM_DIMENSIONS } from "./studioConfig";
import { StudioTextureSet } from "./proceduralTextures";

interface StudioGateAndExteriorProps {
  textures: StudioTextureSet;
  gateOpenRef: React.MutableRefObject<number>;
  isLowTier: boolean;
}

const PATH_BOLLARDS = [2.6, 6.2, 9.8, 13.4];

function EntrancePlanter({
  position,
  textures,
}: {
  position: [number, number, number];
  textures: StudioTextureSet;
}) {
  const branches = [
    { h: 0.72, ang: 0.25, len: 0.19, leaf: 0.068, col: "#3c4d2e" },
    { h: 0.8, ang: 1.35, len: 0.22, leaf: 0.072, col: "#485a35" },
    { h: 0.86, ang: 2.45, len: 0.2, leaf: 0.064, col: "#344427" },
    { h: 0.94, ang: 3.55, len: 0.18, leaf: 0.07, col: "#4d6139" },
    { h: 1.0, ang: 4.65, len: 0.19, leaf: 0.062, col: "#3a4b2c" },
    { h: 1.08, ang: 5.55, len: 0.16, leaf: 0.066, col: "#455833" },
    { h: 1.15, ang: 0.85, len: 0.14, leaf: 0.06, col: "#52663d" },
    { h: 1.21, ang: 3.1, len: 0.12, leaf: 0.056, col: "#425331" },
  ];

  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.56, 0.58]} />
        <meshStandardMaterial
          map={textures.concreteMap}
          bumpMap={textures.concreteBump}
          bumpScale={0.012}
          color="#1b1f27"
          roughness={0.76}
        />
      </mesh>
      {/* Walnut & Bronze Trim Collar */}
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.6]} />
        <meshStandardMaterial color="#8b6b4b" roughness={0.34} metalness={0.78} />
      </mesh>
      {/* Dark Soil Bed */}
      <mesh position={[0, 0.575, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, 0.5]} />
        <meshStandardMaterial color="#16110d" roughness={0.95} />
      </mesh>
      {/* Natural Woody Trunk & Multi-Stem Crown */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.038, 0.68, 12]} />
        <meshStandardMaterial color="#3b2c1e" roughness={0.88} />
      </mesh>
      {branches.map((b, i) => (
        <group key={i} position={[0, b.h, 0]} rotation={[0, b.ang, 0]}>
          <mesh position={[b.len * 0.45, 0.07, 0]} rotation={[0, 0, -0.78]} castShadow>
            <cylinderGeometry args={[0.008, 0.013, b.len, 8]} />
            <meshStandardMaterial color="#3f2f20" roughness={0.86} />
          </mesh>
          <mesh position={[b.len * 0.88, 0.14, 0]} scale={[1.15, 0.82, 1.05]} castShadow>
            <dodecahedronGeometry args={[b.leaf, 1]} />
            <meshStandardMaterial color={b.col} roughness={0.78} />
          </mesh>
          <mesh position={[b.len * 0.62, 0.17, 0.045]} scale={[0.95, 0.78, 0.9]} castShadow>
            <dodecahedronGeometry args={[b.leaf * 0.78, 1]} />
            <meshStandardMaterial color="#4e6239" roughness={0.76} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlassSlidingDoor({
  isLeft,
  textures,
  doorRef,
}: {
  isLeft: boolean;
  textures: StudioTextureSet;
  doorRef: React.RefObject<THREE.Group | null>;
}) {
  const doorW = 2.66;
  const doorH = 3.58;
  const frameColor = "#14171f";
  const handleX = isLeft ? 1.1 : -1.1;

  return (
    <group ref={doorRef} position={[isLeft ? -1.34 : 1.34, 1.81, 0]}>
      {/* Overhead sliding track carriage & dual brushed-steel rollers */}
      <group position={[0, doorH / 2 + 0.08, 0.08]}>
        <mesh position={[-0.75, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
          <meshStandardMaterial
            map={textures.brushedMetalMap}
            color="#cbd5e1"
            metalness={0.9}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0.75, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
          <meshStandardMaterial
            map={textures.brushedMetalMap}
            color="#cbd5e1"
            metalness={0.9}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[-0.75, -0.06, -0.04]}>
          <boxGeometry args={[0.035, 0.14, 0.03]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0.75, -0.06, -0.04]}>
          <boxGeometry args={[0.035, 0.14, 0.03]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>

      {/* Smoked & Fluted Semi-Transparent Architectural Glass Pane */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[doorW - 0.12, doorH - 0.12]} />
        <meshPhysicalMaterial
          color="#131924"
          bumpMap={textures.flutedGlassBump}
          bumpScale={0.008}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={0.95}
          transparent
          opacity={0.58}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Perimeter Steel Stiles & Rails */}
      <mesh position={[-doorW / 2 + 0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.08, doorH, 0.075]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[doorW / 2 - 0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.08, doorH, 0.075]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, doorH / 2 - 0.04, 0]} castShadow>
        <boxGeometry args={[doorW, 0.08, 0.075]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, -doorH / 2 + 0.05, 0]} castShadow>
        <boxGeometry args={[doorW, 0.1, 0.075]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Slender Architectural Steel Grid Muntins (Crittall style) */}
      {[-0.88, 0, 0.88].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[doorW - 0.08, 0.035, 0.055]} />
          <meshStandardMaterial color={frameColor} roughness={0.38} metalness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.035, doorH - 0.1, 0.055]} />
        <meshStandardMaterial color={frameColor} roughness={0.38} metalness={0.78} />
      </mesh>

      {/* Brushed Brass Architectural Vertical Door Pull Handle (exterior & interior) */}
      {[0.075, -0.075].map((zOff, i) => (
        <group key={i} position={[handleX, -0.1, zOff]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.92, 12]} />
            <meshStandardMaterial color="#b4834b" roughness={0.26} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.34, zOff > 0 ? -0.03 : 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.06, 10]} />
            <meshStandardMaterial color="#b4834b" roughness={0.26} metalness={0.9} />
          </mesh>
          <mesh position={[0, -0.34, zOff > 0 ? -0.03 : 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.06, 10]} />
            <meshStandardMaterial color="#b4834b" roughness={0.26} metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Architectural Studio Entrance:
 * Slate-stone courtyard walkway, warm brushed-bronze bollards, timber-cladded facade,
 * timber-soffit entrance canopy, potted foliage, and twin smoked-glass sliding doors.
 */
export default function StudioGateAndExterior({
  textures,
  gateOpenRef,
  isLowTier,
}: StudioGateAndExteriorProps) {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const lockIndicatorMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { width, frontGateZ } = ROOM_DIMENSIONS;

  useFrame(() => {
    const open = gateOpenRef.current;
    const offset = THREE.MathUtils.lerp(1.34, 4.02, open);
    if (leftDoorRef.current) leftDoorRef.current.position.x = -offset;
    if (rightDoorRef.current) rightDoorRef.current.position.x = offset;

    if (lockIndicatorMatRef.current) {
      lockIndicatorMatRef.current.color.set(open > 0.08 ? "#10b981" : "#f59e0b");
    }
  });

  return (
    <group>
      {/* === EXTERIOR SLATE STONE COURTYARD WALKWAY === */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, frontGateZ + 11.2]}
        receiveShadow
      >
        <planeGeometry args={[24.0, 22.6]} />
        <meshStandardMaterial
          map={textures.stonePaverMap}
          bumpMap={textures.stonePaverBump}
          bumpScale={0.022}
          color="#1a1d24"
          roughness={0.68}
          metalness={0.18}
        />
      </mesh>

      {/* Elevated architectural stone threshold slab with floating bronze-trimmed step nosing */}
      <mesh position={[0, 0.025, frontGateZ + 0.64]} receiveShadow>
        <boxGeometry args={[6.2, 0.05, 1.28]} />
        <meshStandardMaterial
          map={textures.concreteMap}
          bumpMap={textures.concreteBump}
          bumpScale={0.01}
          color="#21252f"
          roughness={0.58}
        />
      </mesh>
      <mesh position={[0, 0.044, frontGateZ + 1.3]} receiveShadow>
        <boxGeometry args={[6.22, 0.016, 0.08]} />
        <meshStandardMaterial color="#2b241d" roughness={0.45} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.01, frontGateZ + 1.27]}>
        <boxGeometry args={[5.8, 0.014, 0.02]} />
        <meshBasicMaterial color="#ffba70" />
      </mesh>

      {/* Low Architectural Slate Courtyard Perimeter Wing Walls with Bronze Coping */}
      {[-6.8, 6.8].map((wx, side) => (
        <group key={side} position={[wx, 0, frontGateZ + 7.2]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.72, 14.4]} />
            <meshStandardMaterial
              map={textures.exteriorPanelMap}
              bumpMap={textures.exteriorPanelBump}
              bumpScale={0.018}
              color="#191d26"
              roughness={0.74}
            />
          </mesh>
          <mesh position={[0, 0.735, 0]}>
            <boxGeometry args={[0.42, 0.03, 14.45]} />
            <meshStandardMaterial color="#8b6b4b" roughness={0.35} metalness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Warm Brushed-Bronze Courtyard Path Bollards */}
      {PATH_BOLLARDS.map((zOffset, idx) => (
        <group key={idx}>
          {[-3.15, 3.15].map((x, side) => (
            <group key={side} position={[x, 0, frontGateZ + zOffset]}>
              {/* Bronze bollard housing */}
              <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.055, 0.065, 0.72, 14]} />
                <meshStandardMaterial color="#3c2f23" roughness={0.38} metalness={0.78} />
              </mesh>
              {/* Warm frosted diffuser ring */}
              <mesh position={[0, 0.62, 0]}>
                <cylinderGeometry args={[0.058, 0.058, 0.09, 14]} />
                <meshStandardMaterial
                  color="#ffd6a3"
                  emissive="#ffaa5c"
                  emissiveIntensity={2.0}
                />
              </mesh>
              {/* Cap */}
              <mesh position={[0, 0.7, 0]}>
                <cylinderGeometry args={[0.062, 0.062, 0.04, 14]} />
                <meshStandardMaterial color="#251d16" roughness={0.4} metalness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Motivated Exterior Architectural Lighting (Cool Dusk Key + Warm Entrance Glow) */}
      <directionalLight
        position={[-7, 12, frontGateZ + 12]}
        intensity={0.95}
        color="#93c5fd"
      />
      <pointLight
        position={[0, 6.2, frontGateZ + 9.2]}
        intensity={4.8}
        distance={26}
        decay={2}
        color="#7dd3fc"
      />
      <pointLight
        position={[-4.2, 2.5, frontGateZ + 3.2]}
        intensity={3.6}
        distance={14}
        decay={2}
        color="#ffb169"
      />
      <pointLight
        position={[4.2, 2.5, frontGateZ + 3.2]}
        intensity={3.6}
        distance={14}
        decay={2}
        color="#ffb169"
      />

      {/* Flanking Entrance Planters */}
      <EntrancePlanter position={[-3.35, 0, frontGateZ + 0.8]} textures={textures} />
      <EntrancePlanter position={[3.35, 0, frontGateZ + 0.8]} textures={textures} />

      {/* === MONUMENTAL STUDIO BUILDING FACADE (Z = frontGateZ) === */}
      <group position={[0, 0, frontGateZ]}>
        {/* Brutalist Architectural Concrete Side Piers */}
        <mesh position={[-5.95, 2.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 5.5, 0.36]} />
          <meshStandardMaterial
            map={textures.exteriorPanelMap}
            bumpMap={textures.exteriorPanelBump}
            bumpScale={0.024}
            color="#1b1e26"
            roughness={0.72}
            metalness={0.22}
          />
        </mesh>
        <mesh position={[5.95, 2.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 5.5, 0.36]} />
          <meshStandardMaterial
            map={textures.exteriorPanelMap}
            bumpMap={textures.exteriorPanelBump}
            bumpScale={0.024}
            color="#1b1e26"
            roughness={0.72}
            metalness={0.22}
          />
        </mesh>

        {/* Warm Honey-Oak Cedar Timber Cladding Panels flanking the Glass Entrance */}
        {[-4.2, 4.2].map((px, side) => (
          <group key={side} position={[px, 2.25, 0.21]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.55, 4.1, 0.06]} />
              <meshStandardMaterial
                map={textures.honeyOakMap}
                bumpMap={textures.honeyOakBump}
                bumpScale={0.018}
                roughness={0.62}
              />
            </mesh>
            {/* Vertical cedar architectural battens */}
            {[-1.0, -0.6, -0.2, 0.2, 0.6, 1.0].map((bx, i) => (
              <mesh key={i} position={[bx, 0, 0.04]} castShadow>
                <boxGeometry args={[0.06, 4.05, 0.04]} />
                <meshStandardMaterial
                  map={textures.walnutMap}
                  bumpMap={textures.walnutBump}
                  bumpScale={0.012}
                  roughness={0.58}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Rooftop Concrete Parapet & Warm Bronze Architectural Cornice */}
        <mesh position={[0, 4.68, 0]} castShadow receiveShadow>
          <boxGeometry args={[width + 6.4, 1.85, 0.4]} />
          <meshStandardMaterial
            map={textures.exteriorPanelMap}
            bumpMap={textures.exteriorPanelBump}
            bumpScale={0.02}
            color="#171a22"
            roughness={0.74}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0, 5.56, 0.22]}>
          <boxGeometry args={[width + 6.2, 0.08, 0.06]} />
          <meshStandardMaterial color="#8b6b4b" roughness={0.35} metalness={0.8} />
        </mesh>

        {/* Cantilevered Timber-Soffit Architectural Entrance Canopy */}
        <group position={[0, 3.88, 1.1]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[6.6, 0.22, 2.3]} />
            <meshStandardMaterial color="#181b22" roughness={0.42} metalness={0.72} />
          </mesh>
          {/* Warm Honey-Oak Timber Underside Soffit */}
          <mesh position={[0, -0.115, 0]}>
            <boxGeometry args={[6.4, 0.02, 2.15]} />
            <meshStandardMaterial
              map={textures.honeyOakMap}
              bumpMap={textures.honeyOakBump}
              bumpScale={0.014}
              roughness={0.58}
            />
          </mesh>
          {/* Recessed Architectural Canopy Downlight Pucks */}
          {[-2.0, 0, 2.0].map((lx, i) => (
            <mesh key={i} position={[lx, -0.128, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.075, 16]} />
              <meshBasicMaterial color="#ffd7a8" />
            </mesh>
          ))}
          {!isLowTier && (
            <pointLight
              position={[0, -0.45, 0.45]}
              intensity={4.2}
              distance={8.5}
              decay={2}
              color="#ffae63"
            />
          )}
        </group>

        {/* Brushed Steel Overhead Sliding Barn/Pocket Track Rail */}
        <mesh position={[0, 3.7, 0.14]} castShadow>
          <boxGeometry args={[10.8, 0.07, 0.09]} />
          <meshStandardMaterial
            map={textures.brushedMetalMap}
            roughnessMap={textures.brushedMetalRoughness}
            color="#cbd5e1"
            roughness={0.25}
            metalness={0.88}
          />
        </mesh>

        {/* Dark Steel & Brass Entrance Portal Casing */}
        <mesh position={[0, 3.65, 0.1]}>
          <boxGeometry args={[5.5, 0.08, 0.16]} />
          <meshStandardMaterial color="#13161d" roughness={0.4} metalness={0.78} />
        </mesh>
        {[-2.72, 2.72].map((x, idx) => (
          <mesh key={idx} position={[x, 1.82, 0.1]}>
            <boxGeometry args={[0.08, 3.68, 0.16]} />
            <meshStandardMaterial color="#13161d" roughness={0.4} metalness={0.78} />
          </mesh>
        ))}

        {/* Small Architectural Lock Status Light above Door Frame */}
        <mesh position={[0, 3.65, 0.19]}>
          <boxGeometry args={[0.24, 0.025, 0.02]} />
          <meshBasicMaterial ref={lockIndicatorMatRef} color="#f59e0b" />
        </mesh>

        {/* === TWIN ARCHITECTURAL SMOKED-GLASS SLIDING DOORS === */}
        <GlassSlidingDoor isLeft={true} textures={textures} doorRef={leftDoorRef} />
        <GlassSlidingDoor isLeft={false} textures={textures} doorRef={rightDoorRef} />
      </group>
    </group>
  );
}
