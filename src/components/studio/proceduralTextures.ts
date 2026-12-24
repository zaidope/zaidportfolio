import * as THREE from "three";

export interface StudioTextureSet {
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  exteriorPanelMap: THREE.CanvasTexture;
  exteriorPanelBump: THREE.CanvasTexture;
  stonePaverMap: THREE.CanvasTexture;
  stonePaverBump: THREE.CanvasTexture;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
  walnutRoughness: THREE.CanvasTexture;
  honeyOakMap: THREE.CanvasTexture;
  honeyOakBump: THREE.CanvasTexture;
  cognacLeatherMap: THREE.CanvasTexture;
  cognacLeatherBump: THREE.CanvasTexture;
  flutedGlassBump: THREE.CanvasTexture;
  acousticMap: THREE.CanvasTexture;
  boucleMap: THREE.CanvasTexture;
  boucleBump: THREE.CanvasTexture;
  carbonMap: THREE.CanvasTexture;
  terrazzoMap: THREE.CanvasTexture;
  brushedMetalMap: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  projectionFabricMap: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeCanvas(
  width: number,
  height: number
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context for procedural texture.");
  }
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  srgb: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates rich local procedural PBR textures (albedo, bump, & roughness maps) via Canvas2D.
 * Zero external assets or network requests.
 */
export function createStudioTextures(): StudioTextureSet {
  // 1. Poured dark architectural concrete (albedo + bump + roughness)
  const [cFloor, ctxFloor] = makeCanvas(512, 512);
  ctxFloor.fillStyle = "#171920";
  ctxFloor.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const x = seededRand(i * 3 + 1) * 512;
    const y = seededRand(i * 3 + 2) * 512;
    const r = 1 + seededRand(i * 3 + 3) * 5.5;
    const shade = 16 + Math.floor(seededRand(i * 5) * 18);
    ctxFloor.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 6}, 0.24)`;
    ctxFloor.beginPath();
    ctxFloor.arc(x, y, r, 0, Math.PI * 2);
    ctxFloor.fill();
  }
  ctxFloor.strokeStyle = "rgba(6, 7, 10, 0.7)";
  ctxFloor.lineWidth = 2.5;
  ctxFloor.strokeRect(1, 1, 254, 254);
  ctxFloor.strokeRect(257, 1, 254, 254);
  ctxFloor.strokeRect(1, 257, 254, 254);
  ctxFloor.strokeRect(257, 257, 254, 254);

  const [cFloorB, ctxFloorB] = makeCanvas(512, 512);
  ctxFloorB.fillStyle = "#888888";
  ctxFloorB.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) {
    const x = seededRand(i * 11 + 1) * 512;
    const y = seededRand(i * 11 + 2) * 512;
    const r = 0.8 + seededRand(i * 11 + 3) * 2.5;
    const v = 95 + Math.floor(seededRand(i * 13) * 70);
    ctxFloorB.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctxFloorB.fillRect(x, y, r, r);
  }
  ctxFloorB.strokeStyle = "#222222";
  ctxFloorB.lineWidth = 3;
  ctxFloorB.strokeRect(1, 1, 254, 254);
  ctxFloorB.strokeRect(257, 1, 254, 254);
  ctxFloorB.strokeRect(1, 257, 254, 254);
  ctxFloorB.strokeRect(257, 257, 254, 254);

  const [cFloorR, ctxFloorR] = makeCanvas(512, 512);
  ctxFloorR.fillStyle = "#9c9c9c";
  ctxFloorR.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3800; i++) {
    const x = seededRand(i * 7 + 1) * 512;
    const y = seededRand(i * 7 + 2) * 512;
    const sz = 3 + seededRand(i * 7 + 3) * 12;
    const v = 120 + Math.floor(seededRand(i * 9) * 85);
    ctxFloorR.fillStyle = `rgba(${v},${v},${v},0.22)`;
    ctxFloorR.fillRect(x, y, sz, sz);
  }

  // 2. Architectural Dark Cladding Panels
  const [cExt, ctxExt] = makeCanvas(512, 512);
  ctxExt.fillStyle = "#151820";
  ctxExt.fillRect(0, 0, 512, 512);
  const [cExtB, ctxExtB] = makeCanvas(512, 512);
  ctxExtB.fillStyle = "#909090";
  ctxExtB.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const px = col * 128;
      const py = row * 128;
      const shade = 18 + ((row + col) % 2) * 5;
      ctxExt.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 7})`;
      ctxExt.fillRect(px + 2, py + 2, 124, 124);
      ctxExt.strokeStyle = "#08090d";
      ctxExt.lineWidth = 3;
      ctxExt.strokeRect(px + 1, py + 1, 126, 126);
      ctxExtB.strokeStyle = "#202020";
      ctxExtB.lineWidth = 4;
      ctxExtB.strokeRect(px + 1, py + 1, 126, 126);
    }
  }

  // 3. Exterior Slate Stone Pavers (albedo + bump)
  const [cPaver, ctxPaver] = makeCanvas(512, 512);
  const [cPaverB, ctxPaverB] = makeCanvas(512, 512);
  ctxPaver.fillStyle = "#14161c";
  ctxPaver.fillRect(0, 0, 512, 512);
  ctxPaverB.fillStyle = "#7c7c7c";
  ctxPaverB.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const rowOffset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + rowOffset;
      const y = row * 128;
      const v = 22 + Math.floor(seededRand(row * 17 + col * 31) * 11);
      ctxPaver.fillStyle = `rgb(${v}, ${v + 2}, ${v + 6})`;
      ctxPaver.fillRect(x + 3, y + 3, 250, 122);
      ctxPaver.strokeStyle = "#090a0e";
      ctxPaver.lineWidth = 4;
      ctxPaver.strokeRect(x + 2, y + 2, 252, 124);
      ctxPaverB.fillStyle = `rgb(${120 + (v - 22) * 4}, ${120 + (v - 22) * 4}, ${120 + (v - 22) * 4})`;
      ctxPaverB.fillRect(x + 4, y + 4, 248, 120);
      ctxPaverB.strokeStyle = "#1d1d1d";
      ctxPaverB.lineWidth = 5;
      ctxPaverB.strokeRect(x + 2, y + 2, 252, 124);
    }
  }

  // 4. Warm Rich Brown Walnut Wood Grain (albedo + bump + roughness)
  const [cWalnut, ctxWalnut] = makeCanvas(512, 512);
  const [cWalnutB, ctxWalnutB] = makeCanvas(512, 512);
  ctxWalnut.fillStyle = "#482c1b";
  ctxWalnut.fillRect(0, 0, 512, 512);
  ctxWalnutB.fillStyle = "#888888";
  ctxWalnutB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.042) * 7 + Math.cos(y * 0.019) * 5;
    const t = Math.sin(y * 0.085 + wave * 0.22) * 0.5 + 0.5;
    const r = Math.floor(54 + t * 34);
    const g = Math.floor(33 + t * 22);
    const b = Math.floor(20 + t * 14);
    ctxWalnut.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctxWalnut.fillRect(0, y, 512, 2);
    const bv = 110 + Math.floor(t * 48);
    ctxWalnutB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxWalnutB.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 320; i++) {
    const y = seededRand(i * 11) * 512;
    const h = 1 + seededRand(i * 13) * 2.5;
    ctxWalnut.fillStyle = "rgba(22, 12, 6, 0.35)";
    ctxWalnut.fillRect(0, y, 512, h);
    ctxWalnutB.fillStyle = "rgba(42, 42, 42, 0.45)";
    ctxWalnutB.fillRect(0, y, 512, h);
  }

  const [cWalnutR, ctxWalnutR] = makeCanvas(512, 512);
  ctxWalnutR.fillStyle = "#828282";
  ctxWalnutR.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    const v = 104 + Math.floor(seededRand(y * 3) * 48);
    ctxWalnutR.fillStyle = `rgb(${v},${v},${v})`;
    ctxWalnutR.fillRect(0, y, 512, 2);
  }

  // 5. Warm Honey Oak / Cedar Wood Accent Panels (warm amber-brown architectural timber)
  const [cOak, ctxOak] = makeCanvas(512, 512);
  const [cOakB, ctxOakB] = makeCanvas(512, 512);
  ctxOak.fillStyle = "#74492b";
  ctxOak.fillRect(0, 0, 512, 512);
  ctxOakB.fillStyle = "#888888";
  ctxOakB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.05) * 8 + Math.cos(y * 0.022) * 4;
    const t = Math.sin(y * 0.095 + wave * 0.18) * 0.5 + 0.5;
    const r = Math.floor(96 + t * 44);
    const g = Math.floor(60 + t * 30);
    const b = Math.floor(34 + t * 18);
    ctxOak.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctxOak.fillRect(0, y, 512, 2);
    const bv = 112 + Math.floor(t * 44);
    ctxOakB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxOakB.fillRect(0, y, 512, 2);
  }
  // Subtle wood plank seams
  for (let p = 0; p < 512; p += 128) {
    ctxOak.fillStyle = "rgba(28, 16, 8, 0.55)";
    ctxOak.fillRect(0, p, 512, 2);
    ctxOakB.fillStyle = "#222222";
    ctxOakB.fillRect(0, p, 512, 3);
  }

  // 6. Cognac Saddle Leather (pebbled grain + bump for desk pad)
  const [cLeather, ctxLeather] = makeCanvas(256, 256);
  const [cLeatherB, ctxLeatherB] = makeCanvas(256, 256);
  ctxLeather.fillStyle = "#3c2316";
  ctxLeather.fillRect(0, 0, 256, 256);
  ctxLeatherB.fillStyle = "#808080";
  ctxLeatherB.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4800; i++) {
    const x = seededRand(i * 7 + 1) * 256;
    const y = seededRand(i * 7 + 2) * 256;
    const r = 0.8 + seededRand(i * 7 + 3) * 1.6;
    const t = seededRand(i * 9);
    ctxLeather.fillStyle = `rgba(${50 + Math.floor(t * 26)}, ${28 + Math.floor(t * 16)}, ${16 + Math.floor(t * 10)}, 0.45)`;
    ctxLeather.beginPath();
    ctxLeather.arc(x, y, r, 0, Math.PI * 2);
    ctxLeather.fill();
    const bv = 95 + Math.floor(t * 85);
    ctxLeatherB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxLeatherB.fillRect(x, y, 2, 2);
  }
  // Subtle stitched edge border
  ctxLeather.setLineDash([5, 4]);
  ctxLeather.strokeStyle = "rgba(180, 128, 86, 0.45)";
  ctxLeather.lineWidth = 1.5;
  ctxLeather.strokeRect(8, 8, 240, 240);
  ctxLeather.setLineDash([]);

  // 7. Vertical Fluted Architectural Glass Bump
  const [cFlute, ctxFlute] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const ridge = Math.sin((x / 256) * Math.PI * 24) * 0.5 + 0.5;
    const v = Math.floor(80 + ridge * 130);
    ctxFlute.fillStyle = `rgb(${v},${v},${v})`;
    ctxFlute.fillRect(x, 0, 1, 256);
  }

  // 8. Acoustic wall felt texture
  const [cAcoustic, ctxAcoustic] = makeCanvas(256, 256);
  ctxAcoustic.fillStyle = "#12141a";
  ctxAcoustic.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const x = seededRand(i * 4 + 1) * 256;
    const y = seededRand(i * 4 + 2) * 256;
    const v = 15 + Math.floor(seededRand(i * 4 + 3) * 20);
    ctxAcoustic.fillStyle = `rgba(${v}, ${v + 2}, ${v + 6}, 0.36)`;
    ctxAcoustic.fillRect(x, y, 2, 2);
  }

  // 9. Tactile woven charcoal boucle upholstery (albedo + bump)
  const [cBoucle, ctxBoucle] = makeCanvas(256, 256);
  const [cBoucleB, ctxBoucleB] = makeCanvas(256, 256);
  ctxBoucle.fillStyle = "#1d2029";
  ctxBoucle.fillRect(0, 0, 256, 256);
  ctxBoucleB.fillStyle = "#808080";
  ctxBoucleB.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const n = seededRand(x * 17 + y * 31);
      const tone = 24 + Math.floor(n * 22);
      ctxBoucle.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 6})`;
      ctxBoucle.fillRect(x, y, 3, 3);
      const bv = 95 + Math.floor(n * 110);
      ctxBoucleB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxBoucleB.fillRect(x, y, 3, 3);
    }
  }

  // 10. Carbon twill weave texture
  const [cCarbon, ctxCarbon] = makeCanvas(128, 128);
  ctxCarbon.fillStyle = "#111318";
  ctxCarbon.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const diag = ((x + y) / 4) % 2 === 0;
      ctxCarbon.fillStyle = diag ? "#1c202a" : "#0e1015";
      ctxCarbon.fillRect(x, y, 4, 4);
    }
  }

  // 11. Dark Obsidian Terrazzo / Smoked Stone Slab
  const [cTerr, ctxTerr] = makeCanvas(256, 256);
  ctxTerr.fillStyle = "#161820";
  ctxTerr.fillRect(0, 0, 256, 256);
  const flecks = ["#323846", "#64748b", "#9a5d3b", "#c08457", "#475569"];
  for (let i = 0; i < 520; i++) {
    const x = seededRand(i * 5 + 1) * 256;
    const y = seededRand(i * 5 + 2) * 256;
    const sz = 1.5 + seededRand(i * 5 + 3) * 4.5;
    ctxTerr.fillStyle = flecks[i % flecks.length];
    ctxTerr.globalAlpha = 0.55;
    ctxTerr.fillRect(x, y, sz, sz * 0.75);
  }
  ctxTerr.globalAlpha = 1;

  // 12. Brushed anodized metal (albedo + roughness)
  const [cMetalCol, ctxMetalCol] = makeCanvas(256, 256);
  ctxMetalCol.fillStyle = "#bfc7d4";
  ctxMetalCol.fillRect(0, 0, 256, 256);
  const [cMetal, ctxMetal] = makeCanvas(256, 256);
  ctxMetal.fillStyle = "#686868";
  ctxMetal.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 80 + Math.floor(seededRand(y * 19) * 60);
    ctxMetal.fillStyle = `rgb(${v},${v},${v})`;
    ctxMetal.fillRect(0, y, 256, 1);
    const mc = 185 + Math.floor(seededRand(y * 23) * 30);
    ctxMetalCol.fillStyle = `rgb(${mc},${mc + 3},${mc + 8})`;
    ctxMetalCol.fillRect(0, y, 256, 1);
  }

  // 13. Matte projection screen woven micro-texture
  const [cProj, ctxProj] = makeCanvas(256, 256);
  ctxProj.fillStyle = "#181c26";
  ctxProj.fillRect(0, 0, 256, 256);
  ctxProj.strokeStyle = "rgba(255,255,255,0.03)";
  ctxProj.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ctxProj.beginPath();
    ctxProj.moveTo(i, 0);
    ctxProj.lineTo(i, 256);
    ctxProj.stroke();
    ctxProj.beginPath();
    ctxProj.moveTo(0, i);
    ctxProj.lineTo(256, i);
    ctxProj.stroke();
  }

  // 14. Warm Woven Architectural Studio Rug (charcoal + warm ochre/sand & slate trim)
  const [cRug, ctxRug] = makeCanvas(512, 512);
  const [cRugB, ctxRugB] = makeCanvas(512, 512);
  ctxRug.fillStyle = "#1b1d24";
  ctxRug.fillRect(0, 0, 512, 512);
  ctxRugB.fillStyle = "#787878";
  ctxRugB.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    for (let x = 0; x < 512; x += 3) {
      const n = seededRand(x * 13 + y * 29);
      const tone = 24 + Math.floor(n * 18);
      ctxRug.fillStyle = `rgb(${tone + 2}, ${tone + 2}, ${tone + 5})`;
      ctxRug.fillRect(x, y, 2, 2);
      const bv = 90 + Math.floor(n * 95);
      ctxRugB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxRugB.fillRect(x, y, 2, 2);
    }
  }
  ctxRug.strokeStyle = "rgba(194, 134, 82, 0.35)";
  ctxRug.lineWidth = 4;
  ctxRug.strokeRect(18, 18, 476, 476);
  ctxRug.strokeStyle = "rgba(125, 211, 252, 0.22)";
  ctxRug.lineWidth = 2;
  ctxRug.strokeRect(34, 34, 444, 444);

  const concreteMap = toTexture(cFloor, 6, 6, true);
  const concreteBump = toTexture(cFloorB, 6, 6, false);
  const concreteRoughness = toTexture(cFloorR, 6, 6, false);
  const exteriorPanelMap = toTexture(cExt, 4, 2, true);
  const exteriorPanelBump = toTexture(cExtB, 4, 2, false);
  const stonePaverMap = toTexture(cPaver, 5, 5, true);
  const stonePaverBump = toTexture(cPaverB, 5, 5, false);
  const walnutMap = toTexture(cWalnut, 2, 1, true);
  const walnutBump = toTexture(cWalnutB, 2, 1, false);
  const walnutRoughness = toTexture(cWalnutR, 2, 1, false);
  const honeyOakMap = toTexture(cOak, 2, 2, true);
  const honeyOakBump = toTexture(cOakB, 2, 2, false);
  const cognacLeatherMap = toTexture(cLeather, 1, 1, true);
  const cognacLeatherBump = toTexture(cLeatherB, 1, 1, false);
  const flutedGlassBump = toTexture(cFlute, 2, 1, false);
  const acousticMap = toTexture(cAcoustic, 6, 3, true);
  const boucleMap = toTexture(cBoucle, 3, 3, true);
  const boucleBump = toTexture(cBoucleB, 3, 3, false);
  const carbonMap = toTexture(cCarbon, 6, 6, true);
  const terrazzoMap = toTexture(cTerr, 2, 2, true);
  const brushedMetalMap = toTexture(cMetalCol, 2, 2, true);
  const brushedMetalRoughness = toTexture(cMetal, 2, 2, false);
  const projectionFabricMap = toTexture(cProj, 4, 2, true);
  const rugMap = toTexture(cRug, 1, 1, true);
  const rugBump = toTexture(cRugB, 1, 1, false);

  return {
    concreteMap,
    concreteBump,
    concreteRoughness,
    exteriorPanelMap,
    exteriorPanelBump,
    stonePaverMap,
    stonePaverBump,
    walnutMap,
    walnutBump,
    walnutRoughness,
    honeyOakMap,
    honeyOakBump,
    cognacLeatherMap,
    cognacLeatherBump,
    flutedGlassBump,
    acousticMap,
    boucleMap,
    boucleBump,
    carbonMap,
    terrazzoMap,
    brushedMetalMap,
    brushedMetalRoughness,
    projectionFabricMap,
    rugMap,
    rugBump,
    dispose: () => {
      concreteMap.dispose();
      concreteBump.dispose();
      concreteRoughness.dispose();
      exteriorPanelMap.dispose();
      exteriorPanelBump.dispose();
      stonePaverMap.dispose();
      stonePaverBump.dispose();
      walnutMap.dispose();
      walnutBump.dispose();
      walnutRoughness.dispose();
      honeyOakMap.dispose();
      honeyOakBump.dispose();
      cognacLeatherMap.dispose();
      cognacLeatherBump.dispose();
      flutedGlassBump.dispose();
      acousticMap.dispose();
      boucleMap.dispose();
      boucleBump.dispose();
      carbonMap.dispose();
      terrazzoMap.dispose();
      brushedMetalMap.dispose();
      brushedMetalRoughness.dispose();
      projectionFabricMap.dispose();
      rugMap.dispose();
      rugBump.dispose();
    },
  };
}
