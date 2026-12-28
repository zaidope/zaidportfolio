"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { SCREEN_PLACEMENTS } from "./studioConfig";
import { StudioTextureSet } from "./proceduralTextures";

interface StudioDecorProps {
  textures: StudioTextureSet;
}

const BOOK_PALETTE = [
  "#7c2d12", // terracotta
  "#1e3a5f", // slate navy
  "#365314", // olive
  "#d6cfc7", // warm linen
  "#27272a", // charcoal
  "#9a6b32", // ochre
  "#4c1d24", // burgundy
  "#334155", // steel blue
];

function FloorTowerSpeaker({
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
      {/* Blackened steel stabilizer plinth */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[0.3, 0.04, 0.34]} />
        <meshStandardMaterial color="#101217" roughness={0.45} metalness={0.78} />
      </mesh>
      {/* Brass isolation feet */}
      {[
        [-0.12, -0.13],
        [0.12, -0.13],
        [-0.12, 0.13],
        [0.12, 0.13],
      ].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, 0.045, fz]}>
          <cylinderGeometry args={[0.014, 0.018, 0.016, 10]} />
          <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
        </mesh>
      ))}
      {/* Tall walnut tower enclosure */}
      <RoundedBox
        args={[0.25, 0.96, 0.28]}
        radius={0.014}
        smoothness={2}
        position={[0, 0.53, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={textures.walnutMap}
          bumpMap={textures.walnutBump}
          bumpScale={0.012}
          roughness={0.5}
        />
      </RoundedBox>
      {/* Dark acoustic baffle face */}
      <mesh position={[0, 0.53, 0.136]}>
        <boxGeometry args={[0.21, 0.88, 0.014]} />
        <meshStandardMaterial color="#101218" roughness={0.78} />
      </mesh>
      {/* Dual copper-anodized mid/bass woofers */}
      {[0.34, 0.58].map((wy, i) => (
        <group key={i} position={[0, wy, 0.144]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.01, 22]} />
            <meshStandardMaterial color="#0b0c10" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.003]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.024, 0.01, 22]} />
            <meshStandardMaterial color="#9a5c38" roughness={0.32} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Silk dome tweeter */}
      <mesh position={[0, 0.81, 0.145]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.008, 18]} />
        <meshStandardMaterial color="#1f232c" roughness={0.22} metalness={0.88} />
      </mesh>
      {/* Brushed brass trim collar */}
      <mesh position={[0, 0.92, 0.145]}>
        <boxGeometry args={[0.14, 0.012, 0.006]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.9} />
      </mesh>
    </group>
  );
}

function PendantGlobeLight({
  x,
  globeY,
  z,
}: {
  x: number;
  globeY: number;
  z: number;
}) {
  const ceilingY = 4.52;
  const rodLen = Math.max(0.2, ceilingY - (globeY + 0.16));
  const rodCenterY = ceilingY - rodLen / 2;

  return (
    <group position={[x, 0, z]}>
      {/* Ceiling brass canopy */}
      <mesh position={[0, ceilingY, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.03, 18]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Slender brass stem */}
      <mesh position={[0, rodCenterY, 0]}>
        <cylinderGeometry args={[0.008, 0.008, rodLen, 10]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Brass lamp neck collar */}
      <mesh position={[0, globeY + 0.15, 0]}>
        <cylinderGeometry args={[0.024, 0.048, 0.055, 16]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Warm frosted opal glass globe (emissive glow, zero dynamic pointLight cost) */}
      <mesh position={[0, globeY, 0]}>
        <sphereGeometry args={[0.145, 22, 18]} />
        <meshStandardMaterial
          color="#fff1dd"
          emissive="#ffbc75"
          emissiveIntensity={1.5}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function ArchitecturalBookshelf({
  position,
  rotationY,
  textures,
}: {
  position: [number, number, number];
  rotationY: number;
  textures: StudioTextureSet;
}) {
  const shelfHeights = [0.22, 0.72, 1.22, 1.72, 2.22, 2.72];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Blackened steel side uprights */}
      {[-0.84, 0.84].map((ux, i) => (
        <group key={i} position={[ux, 1.38, 0]}>
          <mesh position={[0, 0, -0.17]}>
            <boxGeometry args={[0.028, 2.76, 0.028]} />
            <meshStandardMaterial color="#14171f" roughness={0.38} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0, 0.17]}>
            <boxGeometry args={[0.028, 2.76, 0.028]} />
            <meshStandardMaterial color="#14171f" roughness={0.38} metalness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Warm walnut shelves with subtle concealed under-shelf light strips */}
      {shelfHeights.map((sy, sIdx) => (
        <group key={sIdx} position={[0, sy, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[1.66, 0.036, 0.36]} />
            <meshStandardMaterial
              map={textures.walnutMap}
              bumpMap={textures.walnutBump}
              bumpScale={0.01}
              roughness={0.52}
            />
          </mesh>
          {sIdx > 0 && sIdx < 5 && (
            <mesh position={[0, -0.02, -0.12]}>
              <boxGeometry args={[1.48, 0.008, 0.012]} />
              <meshBasicMaterial color="#ffca85" />
            </mesh>
          )}
        </group>
      ))}

      {/* Curated Book Rows & Sculptural Objects */}
      {/* Shelf 1 (y = 0.24): Large art monographs + matte charcoal vase */}
      {[-0.58, -0.52, -0.46, -0.4, -0.34, -0.28].map((bx, i) => (
        <mesh key={i} position={[bx, 0.38, 0.01]} rotation={[0, 0, i === 5 ? -0.14 : 0]}>
          <boxGeometry args={[0.036, 0.26 + (i % 2) * 0.04, 0.22]} />
          <meshStandardMaterial color={BOOK_PALETTE[i % BOOK_PALETTE.length]} roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[0.42, 0.39, 0]}>
        <cylinderGeometry args={[0.09, 0.072, 0.28, 18]} />
        <meshStandardMaterial color="#c9b8a3" roughness={0.82} />
      </mesh>

      {/* Shelf 2 (y = 0.74): Terracotta vessel + horizontal book stack */}
      <mesh position={[-0.45, 0.89, 0]}>
        <cylinderGeometry args={[0.065, 0.095, 0.26, 18]} />
        <meshStandardMaterial color="#7c3e2a" roughness={0.76} />
      </mesh>
      <mesh position={[0.18, 0.765, 0.02]}>
        <boxGeometry args={[0.32, 0.04, 0.24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0.19, 0.8, 0.01]}>
        <boxGeometry args={[0.27, 0.034, 0.21]} />
        <meshStandardMaterial color="#d6cfc7" roughness={0.8} />
      </mesh>
      <mesh position={[0.56, 0.86, 0]} rotation={[0, 0.25, 0]}>
        <torusGeometry args={[0.09, 0.012, 10, 24]} />
        <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.9} />
      </mesh>

      {/* Shelf 3 (y = 1.24): Balanced book gallery + terrazzo cube */}
      {[0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56].map((bx, i) => (
        <mesh key={i} position={[bx, 1.38, 0]}>
          <boxGeometry args={[0.034, 0.25 + (i % 3) * 0.03, 0.21]} />
          <meshStandardMaterial color={BOOK_PALETTE[(i + 2) % BOOK_PALETTE.length]} roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[-0.36, 1.34, 0.02]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.18, 0.16, 0.14]} />
        <meshStandardMaterial map={textures.terrazzoMap} roughness={0.44} />
      </mesh>

      {/* Shelf 4 (y = 1.74): Cream sculpture + dark books + glowing amber orb */}
      {[-0.56, -0.5, -0.44, -0.38].map((bx, i) => (
        <mesh key={i} position={[bx, 1.88, 0]}>
          <boxGeometry args={[0.038, 0.24 + (i % 2) * 0.04, 0.21]} />
          <meshStandardMaterial color={BOOK_PALETTE[(i + 4) % BOOK_PALETTE.length]} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0.06, 1.86, 0]}>
        <icosahedronGeometry args={[0.095, 0]} />
        <meshStandardMaterial color="#d4cfc7" roughness={0.7} />
      </mesh>
      <mesh position={[0.52, 1.83, 0]}>
        <sphereGeometry args={[0.078, 16, 14]} />
        <meshStandardMaterial
          color="#ffe3b8"
          emissive="#ffaa5c"
          emissiveIntensity={1.25}
          roughness={0.3}
        />
      </mesh>

      {/* Shelf 5 (y = 2.24): Minimal planter + leaning frame */}
      <mesh position={[-0.32, 2.34, 0]}>
        <cylinderGeometry args={[0.075, 0.06, 0.16, 16]} />
        <meshStandardMaterial color="#1f232c" roughness={0.68} />
      </mesh>
      {[0.2, 1.3, 2.5, 3.8, 5.1].map((ang, i) => (
        <mesh
          key={i}
          position={[
            -0.32 + Math.cos(ang) * 0.06,
            2.46 + (i % 2) * 0.04,
            Math.sin(ang) * 0.05,
          ]}
          scale={[1, 0.72, 1]}
        >
          <dodecahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial color="#3c5234" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0.38, 2.39, -0.04]} rotation={[-0.14, -0.18, 0]}>
        <boxGeometry args={[0.28, 0.34, 0.025]} />
        <meshStandardMaterial color="#d4cfc7" roughness={0.82} />
      </mesh>
      <mesh position={[0.38, 2.39, -0.025]} rotation={[-0.14, -0.18, 0]}>
        <planeGeometry args={[0.2, 0.24]} />
        <meshStandardMaterial color="#171923" roughness={0.75} />
      </mesh>
    </group>
  );
}

/**
 * Curated architectural studio decor adding depth, warmth, and editorial craft
 * with zero additional dynamic pointLights.
 */
const StudioDecor = React.memo(function StudioDecor({ textures }: StudioDecorProps) {
  const tvPlacement = SCREEN_PLACEMENTS.television;

  return (
    <group>
      {/* 1. Back-Right Tall Walnut & Steel Open Bookshelf */}
      <ArchitecturalBookshelf
        position={[4.15, 0, -3.72]}
        rotationY={-0.15}
        textures={textures}
      />

      {/* 2. Floor-Standing Walnut & Copper Tower Speakers */}
      <FloorTowerSpeaker
        position={[-3.12, 0, -3.45]}
        rotationY={0.25}
        textures={textures}
      />
      <FloorTowerSpeaker
        position={[2.55, 0, -3.48]}
        rotationY={-0.25}
        textures={textures}
      />

      {/* 3. Suspended Brushed-Brass & Warm Opal Glass Pendant Globes */}
      <PendantGlobeLight x={-2.35} globeY={3.25} z={-0.55} />
      <PendantGlobeLight x={2.95} globeY={3.36} z={-1.55} />

      {/* 4. Round Walnut & Brass Lounge Side Table with Warm Smoked Candle */}
      <group position={[-0.38, 0, -2.02]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.17, 0.19, 0.03, 20]} />
          <meshStandardMaterial color="#161820" roughness={0.38} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.016, 0.018, 0.46, 12]} />
          <meshStandardMaterial color="#b4834b" roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0.49, 0]} receiveShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.028, 26]} />
          <meshStandardMaterial
            map={textures.walnutMap}
            bumpMap={textures.walnutBump}
            bumpScale={0.01}
            roughness={0.48}
          />
        </mesh>
        {/* Smoked-amber scented glass candle */}
        <mesh position={[0.04, 0.545, 0.02]}>
          <cylinderGeometry args={[0.042, 0.038, 0.085, 16]} />
          <meshStandardMaterial color="#3b2214" roughness={0.22} metalness={0.15} />
        </mesh>
        <mesh position={[0.04, 0.588, 0.02]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshBasicMaterial color="#ffbe6b" />
        </mesh>
      </group>

      {/* 5. Warm Cognac-Terracotta Accent Cushion on Lounge Chair */}
      <group position={[-1.25, 0, -1.78]} rotation={[0, -0.62, 0]}>
        <RoundedBox
          args={[0.38, 0.26, 0.095]}
          radius={0.035}
          smoothness={2}
          position={[0.04, 0.48, -0.14]}
          rotation={[-0.3, 0, 0.08]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.cognacLeatherMap}
            bumpMap={textures.cognacLeatherBump}
            bumpScale={0.008}
            color="#8c4b2c"
            roughness={0.78}
          />
        </RoundedBox>
      </group>

      {/* 6. Minimalist Walnut Tripod Art Easel with Framed Abstract Print */}
      <group position={[-5.05, 0, 0.45]} rotation={[0, 0.95, 0]}>
        <mesh position={[-0.2, 0.72, 0.08]} rotation={[0.12, 0, -0.16]}>
          <cylinderGeometry args={[0.016, 0.018, 1.5, 10]} />
          <meshStandardMaterial map={textures.walnutMap} roughness={0.58} />
        </mesh>
        <mesh position={[0.2, 0.72, 0.08]} rotation={[0.12, 0, 0.16]}>
          <cylinderGeometry args={[0.016, 0.018, 1.5, 10]} />
          <meshStandardMaterial map={textures.walnutMap} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.7, -0.22]} rotation={[-0.3, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.018, 1.48, 10]} />
          <meshStandardMaterial map={textures.walnutMap} roughness={0.58} />
        </mesh>
        {/* Resting framed modern gallery canvas */}
        <group position={[0, 1.04, 0.14]} rotation={[-0.14, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.74, 0.036]} />
            <meshStandardMaterial map={textures.walnutMap} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.5, 0.66]} />
            <meshStandardMaterial color="#d8d1c7" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.08, 0.022]}>
            <circleGeometry args={[0.14, 28]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.75} />
          </mesh>
          <mesh position={[0.08, -0.06, 0.024]}>
            <ringGeometry args={[0.065, 0.095, 28]} />
            <meshStandardMaterial color="#c47342" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* 7. Cascading Trailing Botanical Vine on Right End of TV Floating Shelf */}
      <group
        position={[tvPlacement.position[0], 0, tvPlacement.position[2]]}
        rotation={[0, tvPlacement.rotationY, 0]}
      >
        <group position={[0.84, 2.5, 0.04]}>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.068, 0.056, 0.11, 14]} />
            <meshStandardMaterial color="#c9b8a3" roughness={0.82} />
          </mesh>
          {/* Slender organic trailing stems anchoring leaves to the pot */}
          <mesh position={[0.06, -0.105, 0.085]} rotation={[-0.21, 0, 0.18]}>
            <cylinderGeometry args={[0.0055, 0.0035, 0.35, 8]} />
            <meshStandardMaterial color="#2f4228" roughness={0.85} />
          </mesh>
          <mesh position={[-0.038, -0.035, 0.066]} rotation={[-0.21, 0, -0.16]}>
            <cylinderGeometry args={[0.005, 0.003, 0.22, 8]} />
            <meshStandardMaterial color="#2f4228" roughness={0.85} />
          </mesh>
          {[
            [0.03, 0.04, 0.07, 0.042],
            [0.062, -0.05, 0.092, 0.036],
            [0.082, -0.16, 0.106, 0.032],
            [0.088, -0.27, 0.118, 0.028],
            [-0.022, 0.06, 0.056, 0.038],
            [-0.045, -0.04, 0.076, 0.032],
            [-0.056, -0.14, 0.092, 0.028],
            [0.01, 0.12, 0.01, 0.046],
          ].map(([lx, ly, lz, r], i) => (
            <mesh key={i} position={[lx, ly, lz]} scale={[1.2, 0.72, 0.9]}>
              <dodecahedronGeometry args={[r, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#3c5433" : "#4b663f"}
                roughness={0.78}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
});

export default StudioDecor;
