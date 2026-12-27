import * as THREE from "three";

export type StudioStationId =
  | "wide"
  | "television"
  | "projector"
  | "monitor"
  | "ultrawide";

export interface StudioStationMeta {
  id: StudioStationId;
  index: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  /** Scroll progress [0..1] where jumping lands at start of this station */
  scrollCenter: number;
  /** Accent hex used in minimal HUD indicator */
  accent: string;
}

export interface ScreenPlacement {
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  panelWidthPx: number;
  panelHeightPx: number;
  distanceFactor: number;
}

export interface StudioScrollChapters {
  stationIdx: number;
  tvStep: number;
  projectorStep: number;
  monitorStep: number;
  ultrawideStep: number;
}

export interface DirectJumpRequest {
  stationIdx: number;
  nonce: number;
}

// Shared room bounds (meters)
export const ROOM_DIMENSIONS = {
  width: 12.6,
  depth: 10.8,
  height: 4.6,
  floorY: 0,
  backWallZ: -4.35,
  frontGateZ: 6.45,
  leftWallX: -5.85,
  rightWallX: 5.85,
} as const;

export const INTRO_DURATION_SEC = 6.2;

// Studio Desk world placement
export const DESK_TRANSFORM = {
  position: [2.32, 0, -0.45] as [number, number, number],
  rotationY: -0.36,
};

function deskLocalToWorld(
  localPos: [number, number, number],
  localRotY = 0
): { position: [number, number, number]; rotationY: number } {
  const v = new THREE.Vector3(...localPos);
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), DESK_TRANSFORM.rotationY);
  return {
    position: [
      DESK_TRANSFORM.position[0] + v.x,
      DESK_TRANSFORM.position[1] + v.y,
      DESK_TRANSFORM.position[2] + v.z,
    ],
    rotationY: DESK_TRANSFORM.rotationY + localRotY,
  };
}

function forwardNormal(rotationY: number): THREE.Vector3 {
  return new THREE.Vector3(Math.sin(rotationY), 0, Math.cos(rotationY)).normalize();
}

function computeScreenFocusPose(
  placement: ScreenPlacement,
  distance: number,
  cameraYOffset = 0.02,
  targetYOffset = 0
): { position: THREE.Vector3; target: THREE.Vector3 } {
  const center = new THREE.Vector3(...placement.position);
  const normal = forwardNormal(placement.rotationY);
  const camPos = center.clone().addScaledVector(normal, distance);
  camPos.y += cameraYOffset;
  const target = center.clone();
  target.y += targetYOffset;
  return { position: camPos, target };
}

// Compute exact world transforms for all 4 physical screens
const standardMonitorWorld = deskLocalToWorld([-0.74, 1.22, -0.22], 0.22);
const ultrawideMonitorWorld = deskLocalToWorld([0.38, 1.23, -0.26], -0.04);

export const SCREEN_PLACEMENTS: Record<
  Exclude<StudioStationId, "wide">,
  ScreenPlacement
> = {
  television: {
    position: [-3.92, 1.56, -1.28],
    rotationY: 0.58,
    width: 2.08,
    height: 1.17,
    panelWidthPx: 920,
    panelHeightPx: 518,
    distanceFactor: (2.08 * 400) / 920,
  },
  projector: {
    position: [-0.42, 2.22, -4.16],
    rotationY: 0,
    width: 3.4,
    height: 1.914,
    panelWidthPx: 1080,
    panelHeightPx: 608,
    distanceFactor: (3.4 * 400) / 1080,
  },
  monitor: {
    position: standardMonitorWorld.position,
    rotationY: standardMonitorWorld.rotationY,
    width: 0.72,
    height: 0.45,
    panelWidthPx: 720,
    panelHeightPx: 450,
    distanceFactor: (0.72 * 400) / 720,
  },
  ultrawide: {
    position: ultrawideMonitorWorld.position,
    rotationY: ultrawideMonitorWorld.rotationY,
    width: 1.28,
    height: 0.54,
    panelWidthPx: 1024,
    panelHeightPx: 432,
    distanceFactor: (1.28 * 400) / 1024,
  },
};

export const PROJECTOR_UNIT_POSITION: [number, number, number] = [-0.42, 3.82, 0.35];

export const STUDIO_STATIONS: StudioStationMeta[] = [
  {
    id: "wide",
    index: "01",
    shortLabel: "STUDIO",
    title: "ZAID.LAB // DARK STUDIO",
    subtitle: "Click Any Screen or Scroll to Tour",
    scrollCenter: 0,
    accent: "#ef4444",
  },
  {
    id: "projector",
    index: "02",
    shortLabel: "PROJECTOR",
    title: "ZAID AZEEMULLA // HERO PROFILE",
    subtitle: "Capgemini // Trifid Media // NMIT Bengaluru",
    scrollCenter: 0.135,
    accent: "#38bdf8",
  },
  {
    id: "television",
    index: "03",
    shortLabel: "TELEVISION",
    title: "PROJECTS & IEEE RESEARCH",
    subtitle: "FoodMatch // RAG vs Long-Context // CiviFix // Edurah",
    scrollCenter: 0.38,
    accent: "#ef4444",
  },
  {
    id: "monitor",
    index: "04",
    shortLabel: "MONITOR",
    title: "AI ARCHITECTURE & DEPTH",
    subtitle: "RAG, Quantized LLMs, FastAPI, PyTorch & Automation",
    scrollCenter: 0.695,
    accent: "#f59e0b",
  },
  {
    id: "ultrawide",
    index: "05",
    shortLabel: "ULTRAWIDE",
    title: "TIMELINE & CONTACT TERMINAL",
    subtitle: "Flight Recorder Milestones // Direct Links & Resume",
    scrollCenter: 0.885,
    accent: "#10b981",
  },
];

// Dwell scroll intervals for scroll-driven inner screen progressions
// Note: 0.955..1.00 is the final scroll-through portal into Classic View (/)
export const STATION_SCROLL_RANGES = {
  projector: [0.115, 0.285] as const,
  tv: [0.36, 0.61] as const,
  monitor: [0.685, 0.81] as const,
  ultrawide: [0.86, 0.955] as const,
  classicPortalStart: 0.955,
  classicPortalTrigger: 0.992,
};

function bucketIndex(
  s: number,
  start: number,
  end: number,
  count: number
): number {
  if (s <= start) return 0;
  if (s >= end) return count - 1;
  const u = (s - start) / Math.max(0.0001, end - start);
  return Math.min(count - 1, Math.max(0, Math.floor(u * count)));
}

export function getStudioScrollChapters(scroll: number): StudioScrollChapters {
  const s = Math.max(0, Math.min(1, scroll));

  let stationIdx = 0;
  if (s >= 0.835) stationIdx = 4;
  else if (s >= 0.65) stationIdx = 3;
  else if (s >= 0.325) stationIdx = 2;
  else if (s >= 0.075) stationIdx = 1;

  return {
    stationIdx,
    projectorStep: bucketIndex(
      s,
      STATION_SCROLL_RANGES.projector[0],
      STATION_SCROLL_RANGES.projector[1],
      3
    ),
    tvStep: bucketIndex(
      s,
      STATION_SCROLL_RANGES.tv[0],
      STATION_SCROLL_RANGES.tv[1],
      6
    ),
    monitorStep: bucketIndex(
      s,
      STATION_SCROLL_RANGES.monitor[0],
      STATION_SCROLL_RANGES.monitor[1],
      4
    ),
    ultrawideStep: bucketIndex(
      s,
      STATION_SCROLL_RANGES.ultrawide[0],
      STATION_SCROLL_RANGES.ultrawide[1],
      4
    ),
  };
}

interface CameraWaypoint {
  scroll: number;
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

const WIDE_SHOT_POS = new THREE.Vector3(0.25, 2.34, 5.75);
const WIDE_SHOT_TARGET = new THREE.Vector3(-0.35, 1.46, -1.45);

// Portrait mobile (390x844, aspect ~0.46) framing — wider vertical FOV + clean distances
const MOBILE_WIDE_SHOT_POS = new THREE.Vector3(0.0, 2.38, 6.2);
const MOBILE_WIDE_SHOT_TARGET = new THREE.Vector3(-0.15, 1.32, -1.5);

const tvFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.television, 2.52, 0.02, 0);
const tvFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.television, 2.38, 0.02, 0);
const mTvFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.television, 4.35, -0.02, -0.36);
const mTvFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.television, 4.15, -0.02, -0.36);

const projectorFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.projector, 3.74, -0.02, 0);
const projectorFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.projector, 3.52, -0.01, 0);
const mProjectorFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.projector, 6.55, -0.05, -0.58);
const mProjectorFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.projector, 6.25, -0.05, -0.58);

const monitorFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.monitor, 0.96, 0.01, 0);
const monitorFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.monitor, 0.91, 0.01, 0);
const mMonitorFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.monitor, 1.96, -0.01, -0.17);
const mMonitorFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.monitor, 1.88, -0.01, -0.17);
const monitorPullAwayLocal = deskLocalToWorld([-0.1, 1.48, 1.28], 0);
const monitorPullAwayTargetLocal = deskLocalToWorld([0.12, 1.08, -0.15], 0);

const ultrawideFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 1.41, 0.03, -0.01);
const ultrawideFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 1.33, 0.03, -0.01);
const mUltrawideFocusStart = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 2.75, 0.0, -0.2);
const mUltrawideFocusEnd = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 2.58, 0.0, -0.2);
const ultrawidePortalDive = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 0.58, 0.02, -0.01);
const mUltrawidePortalDive = computeScreenFocusPose(SCREEN_PLACEMENTS.ultrawide, 0.95, 0.0, 0);

// Grand Intro Drop-In + Promenade Swoop + Gate Reveal curve (p in [0..1])
const INTRO_WAYPOINTS: CameraWaypoint[] = [
  // Act 1: High, sweeping aerial view of the monumental studio building & pylon promenade
  {
    scroll: 0.0,
    position: new THREE.Vector3(-3.6, 11.8, 25.5),
    target: new THREE.Vector3(0.0, 2.6, 6.45),
    fov: 52,
  },
  // Act 2: Sweeping low descent down the illuminated pylon promenade
  {
    scroll: 0.28,
    position: new THREE.Vector3(0.45, 3.1, 14.2),
    target: new THREE.Vector3(0.0, 1.95, 5.6),
    fov: 47,
  },
  // Act 3: Approach right before the monumental twin sliding gate as doors unlock & part
  {
    scroll: 0.56,
    position: new THREE.Vector3(0.08, 2.25, 9.75),
    target: new THREE.Vector3(0.0, 1.75, 1.2),
    fov: 45,
  },
  // Act 4: Glide smoothly through the open portal revealing the vibrant studio interior
  {
    scroll: 0.8,
    position: new THREE.Vector3(0.18, 2.3, 7.6),
    target: new THREE.Vector3(-0.2, 1.56, -0.8),
    fov: 44.5,
  },
  // Settle seamlessly at Station 01 Wide Shot
  {
    scroll: 1.0,
    position: WIDE_SHOT_POS.clone(),
    target: WIDE_SHOT_TARGET.clone(),
    fov: 44,
  },
];

// Main Scroll Camera Rail
const CAMERA_WAYPOINTS: CameraWaypoint[] = [
  // 01. Cinematic Wide Shot (Hero Projection Wall front & center)
  {
    scroll: 0.0,
    position: WIDE_SHOT_POS.clone(),
    target: WIDE_SHOT_TARGET.clone(),
    fov: 44,
  },
  // Straight-in approach toward Hero Projection Wall
  {
    scroll: 0.06,
    position: new THREE.Vector3(-0.08, 2.26, 2.35),
    target: new THREE.Vector3(-0.4, 2.15, -3.9),
    fov: 42.5,
  },
  // 02. Hero Projection Wall Focus Dwell (Zaid Azeemulla Profile & Experience)
  {
    scroll: 0.115,
    position: projectorFocusStart.position.clone(),
    target: projectorFocusStart.target.clone(),
    fov: 41,
  },
  {
    scroll: 0.285,
    position: projectorFocusEnd.position.clone(),
    target: projectorFocusEnd.target.clone(),
    fov: 40.5,
  },
  // Pull back & swing left toward OLED Television
  {
    scroll: 0.325,
    position: new THREE.Vector3(-1.45, 2.02, 1.35),
    target: new THREE.Vector3(-2.65, 1.72, -2.35),
    fov: 43,
  },
  // 03. Television Focus Dwell (Projects & IEEE Research)
  {
    scroll: 0.36,
    position: tvFocusStart.position.clone(),
    target: tvFocusStart.target.clone(),
    fov: 41,
  },
  {
    scroll: 0.61,
    position: tvFocusEnd.position.clone(),
    target: tvFocusEnd.target.clone(),
    fov: 40.5,
  },
  // Pull away cleanly in front of lounge & sweep toward Desk Monitors
  {
    scroll: 0.65,
    position: new THREE.Vector3(-0.45, 2.08, 1.65),
    target: new THREE.Vector3(0.75, 1.48, -1.05),
    fov: 43,
  },
  // 04. Standard Desktop Monitor Focus Dwell
  {
    scroll: 0.685,
    position: monitorFocusStart.position.clone(),
    target: monitorFocusStart.target.clone(),
    fov: 40,
  },
  {
    scroll: 0.81,
    position: monitorFocusEnd.position.clone(),
    target: monitorFocusEnd.target.clone(),
    fov: 39.5,
  },
  // Pull away over Desk Accessories toward Ultrawide
  {
    scroll: 0.835,
    position: new THREE.Vector3(...monitorPullAwayLocal.position),
    target: new THREE.Vector3(...monitorPullAwayTargetLocal.position),
    fov: 42,
  },
  // 05. Ultrawide Monitor Focus Dwell
  {
    scroll: 0.86,
    position: ultrawideFocusStart.position.clone(),
    target: ultrawideFocusStart.target.clone(),
    fov: 41,
  },
  {
    scroll: 0.955,
    position: ultrawideFocusEnd.position.clone(),
    target: ultrawideFocusEnd.target.clone(),
    fov: 40.5,
  },
  // Final Portal Dive into Classic View
  {
    scroll: 1.0,
    position: ultrawidePortalDive.position.clone(),
    target: ultrawidePortalDive.target.clone(),
    fov: 34,
  },
];

function catmullRomPoint(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  t: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const t2 = t * t;
  const t3 = t2 * t;
  out.set(
    0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    0.5 *
      (2 * p1.z +
        (-p0.z + p2.z) * t +
        (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
        (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)
  );
  return out;
}

function smoothstep01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function evaluateWaypointList(
  waypoints: CameraWaypoint[],
  s: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
  linearSegment = false
): number {
  let idx = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (s >= waypoints[i].scroll && s <= waypoints[i + 1].scroll) {
      idx = i;
      break;
    }
  }

  const w0 = waypoints[Math.max(0, idx - 1)];
  const w1 = waypoints[idx];
  const w2 = waypoints[Math.min(waypoints.length - 1, idx + 1)];
  const w3 = waypoints[Math.min(waypoints.length - 1, idx + 2)];

  const span = Math.max(0.0001, w2.scroll - w1.scroll);
  const rawT = (s - w1.scroll) / span;

  if (linearSegment) {
    outPos.lerpVectors(w1.position, w2.position, rawT);
    outTarget.lerpVectors(w1.target, w2.target, rawT);
  } else {
    const t = smoothstep01(rawT);
    catmullRomPoint(w0.position, w1.position, w2.position, w3.position, t, outPos);
    catmullRomPoint(w0.target, w1.target, w2.target, w3.target, t, outTarget);
  }

  return THREE.MathUtils.lerp(w1.fov, w2.fov, smoothstep01(rawT));
}

const MOBILE_INTRO_WAYPOINTS: CameraWaypoint[] = [
  {
    scroll: 0.0,
    position: new THREE.Vector3(-2.4, 11.4, 26.8),
    target: new THREE.Vector3(0.0, 2.5, 6.45),
    fov: 66,
  },
  {
    scroll: 0.28,
    position: new THREE.Vector3(0.25, 2.95, 14.8),
    target: new THREE.Vector3(0.0, 1.9, 5.6),
    fov: 64,
  },
  {
    scroll: 0.56,
    position: new THREE.Vector3(0.04, 2.15, 10.1),
    target: new THREE.Vector3(0.0, 1.65, 1.2),
    fov: 62,
  },
  {
    scroll: 0.8,
    position: new THREE.Vector3(0.05, 2.25, 7.65),
    target: new THREE.Vector3(-0.1, 1.48, -0.8),
    fov: 64,
  },
  {
    scroll: 1.0,
    position: MOBILE_WIDE_SHOT_POS.clone(),
    target: MOBILE_WIDE_SHOT_TARGET.clone(),
    fov: 68,
  },
];

const MOBILE_CAMERA_WAYPOINTS: CameraWaypoint[] = [
  {
    scroll: 0.0,
    position: MOBILE_WIDE_SHOT_POS.clone(),
    target: MOBILE_WIDE_SHOT_TARGET.clone(),
    fov: 68,
  },
  {
    scroll: 0.06,
    position: new THREE.Vector3(-0.15, 2.26, 4.15),
    target: new THREE.Vector3(-0.4, 1.9, -4.0),
    fov: 64,
  },
  {
    scroll: 0.115,
    position: mProjectorFocusStart.position.clone(),
    target: mProjectorFocusStart.target.clone(),
    fov: 62,
  },
  {
    scroll: 0.285,
    position: mProjectorFocusEnd.position.clone(),
    target: mProjectorFocusEnd.target.clone(),
    fov: 61,
  },
  {
    scroll: 0.325,
    position: new THREE.Vector3(-0.95, 1.95, 2.65),
    target: new THREE.Vector3(-2.65, 1.45, -2.1),
    fov: 62,
  },
  {
    scroll: 0.36,
    position: mTvFocusStart.position.clone(),
    target: mTvFocusStart.target.clone(),
    fov: 60,
  },
  {
    scroll: 0.61,
    position: mTvFocusEnd.position.clone(),
    target: mTvFocusEnd.target.clone(),
    fov: 59,
  },
  {
    scroll: 0.65,
    position: new THREE.Vector3(0.35, 1.95, 2.8),
    target: new THREE.Vector3(0.95, 1.32, -0.8),
    fov: 61,
  },
  {
    scroll: 0.685,
    position: mMonitorFocusStart.position.clone(),
    target: mMonitorFocusStart.target.clone(),
    fov: 58,
  },
  {
    scroll: 0.81,
    position: mMonitorFocusEnd.position.clone(),
    target: mMonitorFocusEnd.target.clone(),
    fov: 57,
  },
  {
    scroll: 0.835,
    position: new THREE.Vector3(...deskLocalToWorld([-0.15, 1.42, 2.25]).position),
    target: new THREE.Vector3(...deskLocalToWorld([0.1, 1.05, -0.2]).position),
    fov: 60,
  },
  {
    scroll: 0.86,
    position: mUltrawideFocusStart.position.clone(),
    target: mUltrawideFocusStart.target.clone(),
    fov: 60,
  },
  {
    scroll: 0.955,
    position: mUltrawideFocusEnd.position.clone(),
    target: mUltrawideFocusEnd.target.clone(),
    fov: 59,
  },
  {
    scroll: 1.0,
    position: mUltrawidePortalDive.position.clone(),
    target: mUltrawidePortalDive.target.clone(),
    fov: 48,
  },
];

export function evaluateIntroAnimation(
  introProgress: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
  isPortrait = false
): { fov: number; gateOpenAmount: number } {
  const p = Math.max(0, Math.min(1, introProgress));
  const list = isPortrait ? MOBILE_INTRO_WAYPOINTS : INTRO_WAYPOINTS;
  const fov = evaluateWaypointList(list, p, outPos, outTarget, false);

  // Twin studio gate doors part smoothly across 0.44 -> 0.80
  const gateOpenAmount = smoothstep01((p - 0.44) / (0.8 - 0.44));
  return { fov, gateOpenAmount };
}

export function evaluateStudioCamera(
  scroll: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
  isPortrait = false
): { fov: number; chapters: StudioScrollChapters } {
  const s = Math.max(0, Math.min(1, scroll));

  const isDwellZone =
    (s >= 0.115 && s <= 0.285) ||
    (s >= 0.36 && s <= 0.61) ||
    (s >= 0.685 && s <= 0.81) ||
    (s >= 0.86 && s <= 0.955);

  const list = isPortrait ? MOBILE_CAMERA_WAYPOINTS : CAMERA_WAYPOINTS;
  const fov = evaluateWaypointList(list, s, outPos, outTarget, isDwellZone);
  const chapters = getStudioScrollChapters(s);

  return { fov, chapters };
}

export function evaluateStationLandingPose(
  stationIdx: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
  isPortrait = false
): { fov: number; scroll: number; chapters: StudioScrollChapters } {
  const idx = Math.max(0, Math.min(STUDIO_STATIONS.length - 1, stationIdx));
  const scroll = STUDIO_STATIONS[idx].scrollCenter;
  if (idx === 0) {
    outPos.copy(isPortrait ? MOBILE_WIDE_SHOT_POS : WIDE_SHOT_POS);
    outTarget.copy(isPortrait ? MOBILE_WIDE_SHOT_TARGET : WIDE_SHOT_TARGET);
    return {
      fov: isPortrait ? 68 : 44,
      scroll,
      chapters: getStudioScrollChapters(0),
    };
  }
  const { fov } = evaluateStudioCamera(scroll, outPos, outTarget, isPortrait);
  return {
    fov,
    scroll,
    chapters: getStudioScrollChapters(scroll),
  };
}
