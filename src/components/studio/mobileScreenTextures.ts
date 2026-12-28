import {
  ARCHITECTURE_NODES,
  EXPERIENCE,
  PROJECTS,
  SITE_CONFIG,
  SKILL_GROUPS,
  TIMELINE_ENTRIES,
} from "@/data/portfolio";

const FONT_DISPLAY = "'Syne', 'Space Grotesk', system-ui, sans-serif";
const FONT_SANS = "'Space Grotesk', system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focalX = 0.5,
  focalY = 0.5
) {
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
  const tr = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (ir > tr) {
    sw = img.naturalHeight * tr;
    sx = (img.naturalWidth - sw) * focalX;
  } else {
    sh = img.naturalWidth / tr;
    sy = (img.naturalHeight - sh) * focalY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  return lines;
}

/**
 * Draws the Hero Projection Wall (1024x576) natively for WebGL CanvasTexture on mobile.
 * Zero CSS matrix3d / iOS WebKit Html portal bugs — physically locked to the 3D screen mesh.
 */
export function drawProjectorCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  expIdx: number,
  portrait: HTMLImageElement | null
) {
  const idx = Math.max(0, Math.min(EXPERIENCE.length - 1, expIdx));
  const exp = EXPERIENCE[idx] ?? EXPERIENCE[0];
  const accents = ["#38bdf8", "#f59e0b", "#10b981"];
  const accent = accents[idx % accents.length];

  ctx.fillStyle = "#070a11";
  ctx.fillRect(0, 0, w, h);

  // Soft accent radial glow
  const glow = ctx.createRadialGradient(w * 0.25, h * 0.45, 10, w * 0.25, h * 0.45, w * 0.55);
  glow.addColorStop(0, `${accent}3d`);
  glow.addColorStop(1, "rgba(7,10,17,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Border
  ctx.strokeStyle = "#272b36";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Header
  ctx.font = `600 21px ${FONT_MONO}`;
  ctx.fillStyle = accent;
  ctx.fillText("02 // HERO PROFILE", 56, 62);
  ctx.fillStyle = "#34d399";
  const badge = "ACTIVE @ CAPGEMINI";
  const bw = ctx.measureText(badge).width;
  ctx.fillText(badge, w - 56 - bw, 62);

  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 84);
  ctx.lineTo(w - 56, 84);
  ctx.stroke();

  // Portrait frame
  const px = 58;
  const py = 148;
  const ps = 258;
  ctx.save();
  drawRoundRect(ctx, px, py, ps, ps, 4);
  ctx.clip();
  ctx.fillStyle = "#11131a";
  ctx.fillRect(px, py, ps, ps);
  if (portrait && portrait.complete && portrait.naturalWidth > 0) {
    drawCoverImage(ctx, portrait, px, py, ps, ps, 0.16, 0.08);
  }
  ctx.restore();
  ctx.strokeStyle = "#52525b";
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, ps, ps);

  // Right Identity & Experience
  const rx = 356;
  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("SOFTWARE ENGINEER // AI SYSTEMS", rx, 194);

  ctx.font = `800 58px ${FONT_DISPLAY}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Zaid", rx, 258);
  ctx.fillText("Azeemulla", rx, 316);

  // Divider + active experience
  ctx.strokeStyle = `${accent}70`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx, 344);
  ctx.lineTo(w - 56, 344);
  ctx.stroke();

  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillStyle = accent;
  ctx.fillText(`${exp.period} // ${exp.organization.toUpperCase()}`, rx, 382);

  ctx.font = `700 30px ${FONT_DISPLAY}`;
  ctx.fillStyle = "#f4f4f5";
  const roleLines = wrapLines(ctx, exp.role, w - rx - 56, 2);
  roleLines.forEach((ln, i) => ctx.fillText(ln, rx, 422 + i * 34));

  ctx.font = `500 19px ${FONT_MONO}`;
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(exp.impactMetric.toUpperCase(), rx, 422 + roleLines.length * 34 + 6);

  // Footer
  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, h - 72);
  ctx.lineTo(w - 56, h - 72);
  ctx.stroke();

  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("IEEE ICONAT 2026", 56, h - 34);
  const stepTxt = `0${idx + 1} / 0${EXPERIENCE.length}`;
  ctx.fillText(stepTxt, w - 56 - ctx.measureText(stepTxt).width, h - 34);
}

/**
 * Draws the OLED Projects TV (1024x576) natively for WebGL CanvasTexture on mobile.
 */
export function drawTvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  projIdx: number,
  projectImg: HTMLImageElement | null
) {
  const idx = Math.max(0, Math.min(PROJECTS.length - 1, projIdx));
  const proj = PROJECTS[idx] ?? PROJECTS[0];

  ctx.fillStyle = "#080a10";
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.28, h * 0.42, 10, w * 0.28, h * 0.42, w * 0.55);
  glow.addColorStop(0, `${proj.accentColor}40`);
  glow.addColorStop(1, "rgba(8,10,16,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#272b36";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Header
  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillStyle = proj.accentColor;
  ctx.fillText(`03 // ${proj.category}`, 48, 56);
  ctx.fillStyle = "#e4e4e7";
  const countTxt = `0${idx + 1} / 0${PROJECTS.length}`;
  ctx.fillText(countTxt, w - 48 - ctx.measureText(countTxt).width, 56);

  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 76);
  ctx.lineTo(w - 48, 76);
  ctx.stroke();

  // Left Project Photo
  const ix = 48;
  const iy = 114;
  const iw = 446;
  const ih = 354;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();
  ctx.fillStyle = "#050608";
  ctx.fillRect(ix, iy, iw, ih);
  if (projectImg && projectImg.complete && projectImg.naturalWidth > 0) {
    drawCoverImage(ctx, projectImg, ix, iy, iw, ih, 0.5, 0.5);
  }
  const vig = ctx.createLinearGradient(0, iy + ih * 0.5, 0, iy + ih);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.65)");
  ctx.fillStyle = vig;
  ctx.fillRect(ix, iy, iw, ih);
  ctx.restore();
  ctx.strokeStyle = "#3f3f46";
  ctx.lineWidth = 2;
  ctx.strokeRect(ix, iy, iw, ih);

  // Right Project Title & Stack (sizes cleanly for wide Syne glyphs)
  const rx = 528;
  const maxW = w - rx - 48;
  ctx.font = `800 36px ${FONT_DISPLAY}`;
  ctx.fillStyle = "#ffffff";
  const titleLines = wrapLines(ctx, proj.title.replace(/-/g, "- "), maxW, 3).map((l) =>
    l.replace(/- /g, "-").trim()
  );
  titleLines.forEach((ln, i) => ctx.fillText(ln, rx, 162 + i * 42));

  const afterTitle = 162 + titleLines.length * 42 + 4;
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillStyle = proj.accentColor;
  const subLines = wrapLines(ctx, proj.subtitle.toUpperCase(), maxW, 2);
  subLines.forEach((ln, i) => ctx.fillText(ln, rx, afterTitle + i * 26));

  // Stack pills
  let pillX = rx;
  let pillY = afterTitle + subLines.length * 26 + 26;
  ctx.font = `500 17px ${FONT_MONO}`;
  for (const tag of proj.stack.slice(0, 5)) {
    const tw = ctx.measureText(tag).width + 26;
    if (pillX + tw > w - 48) {
      pillX = rx;
      pillY += 42;
    }
    ctx.fillStyle = "#18181b";
    ctx.fillRect(pillX, pillY, tw, 32);
    ctx.strokeStyle = "#3f3f46";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pillX, pillY, tw, 32);
    ctx.fillStyle = "#e4e4e7";
    ctx.fillText(tag, pillX + 13, pillY + 22);
    pillX += tw + 10;
  }

  // Footer
  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, h - 66);
  ctx.lineTo(w - 48, h - 66);
  ctx.stroke();

  ctx.font = `500 17px ${FONT_MONO}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(proj.tagline.slice(0, 56).toUpperCase(), 48, h - 30);
}

/**
 * Draws the 32" Reference Monitor (768x480) natively for WebGL CanvasTexture on mobile.
 */
export function drawMonitorCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: "architecture" | "skills",
  idx: number
) {
  const isArch = mode === "architecture";
  ctx.fillStyle = "#06080d";
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.8, h * 0.2, 10, w * 0.8, h * 0.2, w * 0.65);
  glow.addColorStop(0, isArch ? "rgba(245,158,11,0.22)" : "rgba(56,189,248,0.22)");
  glow.addColorStop(1, "rgba(6,8,13,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#272b36";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.fillStyle = isArch ? "#fbbf24" : "#38bdf8";
  ctx.fillText(isArch ? "04 // AI ARCHITECTURE" : "04 // TECHNICAL DEPTH", 44, 54);

  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 74);
  ctx.lineTo(w - 44, 74);
  ctx.stroke();

  if (isArch) {
    const node = ARCHITECTURE_NODES[idx % ARCHITECTURE_NODES.length] ?? ARCHITECTURE_NODES[0];
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(node.pipelineRole.slice(0, 44).toUpperCase(), 44, 148);

    ctx.font = `800 44px ${FONT_DISPLAY}`;
    ctx.fillStyle = "#ffffff";
    const lines = wrapLines(ctx, node.label, w - 88, 3);
    lines.forEach((ln, i) => ctx.fillText(ln, 44, 210 + i * 50));

    let px = 44;
    let py = 210 + lines.length * 50 + 18;
    ctx.font = `500 17px ${FONT_MONO}`;
    for (const tag of node.technologies.slice(0, 4)) {
      const tw = ctx.measureText(tag).width + 24;
      if (px + tw > w - 44) {
        px = 44;
        py += 40;
      }
      ctx.fillStyle = "#18181b";
      ctx.fillRect(px, py, tw, 32);
      ctx.strokeStyle = "#3f3f46";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, tw, 32);
      ctx.fillStyle = "#e4e4e7";
      ctx.fillText(tag, px + 12, py + 22);
      px += tw + 10;
    }
  } else {
    const grp = SKILL_GROUPS[idx % SKILL_GROUPS.length] ?? SKILL_GROUPS[0];
    ctx.font = `500 18px ${FONT_MONO}`;
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(grp.code.toUpperCase(), 44, 148);

    ctx.font = `800 44px ${FONT_DISPLAY}`;
    ctx.fillStyle = "#ffffff";
    const lines = wrapLines(ctx, grp.category, w - 88, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, 44, 210 + i * 50));

    let py = 210 + lines.length * 50 + 24;
    ctx.font = `600 20px ${FONT_SANS}`;
    for (const item of grp.items.slice(0, 3)) {
      ctx.fillStyle = "#e4e4e7";
      ctx.fillText(`• ${item.name}`, 44, py);
      py += 34;
    }
  }

  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, h - 62);
  ctx.lineTo(w - 44, h - 62);
  ctx.stroke();

  ctx.font = `500 17px ${FONT_MONO}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText('32" REFERENCE DISPLAY', 44, h - 28);
}

/**
 * Draws the 21:9 Ultrawide Terminal (1024x432) natively for WebGL CanvasTexture on mobile.
 */
export function drawUltrawideCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timelineIdx: number
) {
  const idx = Math.max(0, Math.min(TIMELINE_ENTRIES.length - 1, timelineIdx));
  const entry = TIMELINE_ENTRIES[idx] ?? TIMELINE_ENTRIES[0];

  ctx.fillStyle = "#06090f";
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.2, h * 0.72, 10, w * 0.2, h * 0.72, w * 0.55);
  glow.addColorStop(0, "rgba(16,185,129,0.28)");
  glow.addColorStop(1, "rgba(6,9,15,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#272b36";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.fillStyle = "#34d399";
  ctx.fillText("05 // ULTRAWIDE TERMINAL", 48, 52);
  ctx.fillStyle = "#e4e4e7";
  const countTxt = `0${idx + 1} / 0${TIMELINE_ENTRIES.length}`;
  ctx.fillText(countTxt, w - 48 - ctx.measureText(countTxt).width, 52);

  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 72);
  ctx.lineTo(w - 48, 72);
  ctx.stroke();

  // Left timeline column
  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(585, 110);
  ctx.lineTo(585, h - 82);
  ctx.stroke();

  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.fillStyle = "#34d399";
  ctx.fillText(entry.period.toUpperCase(), 48, 148);

  ctx.font = `800 30px ${FONT_DISPLAY}`;
  ctx.fillStyle = "#ffffff";
  const lines = wrapLines(ctx, entry.title, 505, 3);
  lines.forEach((ln, i) => ctx.fillText(ln, 48, 196 + i * 38));

  ctx.font = `500 20px ${FONT_SANS}`;
  ctx.fillStyle = "#a1a1aa";
  ctx.fillText(entry.subtitle.slice(0, 42), 48, 196 + lines.length * 38 + 10);

  // Right CTA
  const cx = 805;
  ctx.textAlign = "center";
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.fillStyle = "#34d399";
  ctx.fillText("INITIATE CONNECTION", cx, 178);
  ctx.font = `800 54px ${FONT_DISPLAY}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("LET'S", cx, 238);
  ctx.fillText("BUILD.", cx, 294);
  ctx.textAlign = "left";

  // Footer
  ctx.strokeStyle = "#202532";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, h - 62);
  ctx.lineTo(w - 48, h - 62);
  ctx.stroke();

  ctx.font = `500 17px ${FONT_MONO}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`21:9 STUDIO // ${SITE_CONFIG.location.toUpperCase()}`, 48, h - 28);
  const footRight = "SCROLL DOWN FOR CLASSIC";
  ctx.fillText(footRight, w - 48 - ctx.measureText(footRight).width, h - 28);
}
