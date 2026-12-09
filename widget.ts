// محرك رسم ويدجت رجب على Canvas — يُستخدم للمعاينة والصورة والفيديو

export type Theme = {
  id: string;
  name: string;
  bg: [string, string];
  scene: [string, string];
  titleGrad: [string, string];
  text: string;
  sub: string;
  accent: string;
  accent2: string;
  glass: string;
  glassBorder: string;
  track: string;
  glowRGB: string;
  patternRGB: string;
  patternAlpha: number;
};

export const THEMES: Theme[] = [
  {
    id: "night",
    name: "ليلي",
    bg: ["#071433", "#1d3b8b"],
    scene: ["#050b1f", "#14297a"],
    titleGrad: ["#ffffff", "#f6d37a"],
    text: "#ffffff",
    sub: "rgba(255,255,255,0.72)",
    accent: "#f6d37a",
    accent2: "#ffb347",
    glass: "rgba(255,255,255,0.12)",
    glassBorder: "rgba(255,255,255,0.2)",
    track: "rgba(255,255,255,0.16)",
    glowRGB: "120,160,255",
    patternRGB: "255,255,255",
    patternAlpha: 0.07,
  },
  {
    id: "emerald",
    name: "زمردي",
    bg: ["#03281f", "#10806a"],
    scene: ["#021a14", "#0b5545"],
    titleGrad: ["#ffffff", "#fde68a"],
    text: "#ffffff",
    sub: "rgba(255,255,255,0.74)",
    accent: "#fde68a",
    accent2: "#f5b942",
    glass: "rgba(255,255,255,0.12)",
    glassBorder: "rgba(255,255,255,0.22)",
    track: "rgba(255,255,255,0.16)",
    glowRGB: "80,230,190",
    patternRGB: "255,255,255",
    patternAlpha: 0.07,
  },
  {
    id: "violet",
    name: "بنفسجي",
    bg: ["#2a0956", "#7c3aed"],
    scene: ["#150433", "#5b21b6"],
    titleGrad: ["#ffffff", "#fbcfe8"],
    text: "#ffffff",
    sub: "rgba(255,255,255,0.74)",
    accent: "#fbcfe8",
    accent2: "#f0abfc",
    glass: "rgba(255,255,255,0.13)",
    glassBorder: "rgba(255,255,255,0.22)",
    track: "rgba(255,255,255,0.18)",
    glowRGB: "230,150,255",
    patternRGB: "255,255,255",
    patternAlpha: 0.07,
  },
  {
    id: "cream",
    name: "ذهبي فاتح",
    bg: ["#fff8e3", "#f0d596"],
    scene: ["#2a1a05", "#7a5410"],
    titleGrad: ["#6b4a00", "#b8860b"],
    text: "#1f3d2e",
    sub: "rgba(31,61,46,0.75)",
    accent: "#8a5d00",
    accent2: "#c9921a",
    glass: "rgba(255,255,255,0.6)",
    glassBorder: "rgba(138,93,0,0.25)",
    track: "rgba(31,61,46,0.13)",
    glowRGB: "255,255,255",
    patternRGB: "138,93,0",
    patternAlpha: 0.1,
  },
];

export type WidgetSize = "square" | "wide";

export type WidgetData = {
  mode: "in" | "before";
  year: number;
  day: number;
  total: number;
  daysLeft: number;
};

export type WidgetOpts = {
  theme: Theme;
  size: WidgetSize;
  dua: string;
  data: WidgetData;
};

export const FONT_TITLE = '"Aref Ruqaa", "Cairo", serif';
export const FONT_UI = '"Cairo", "Segoe UI", Tahoma, sans-serif';

export const toAr = (n: number) =>
  n.toLocaleString("ar-EG", { useGrouping: false });

export function dims(size: WidgetSize) {
  return size === "square" ? { w: 400, h: 400 } : { w: 400, h: 190 };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** معامل تكبير الـ transform الحالي (للظلال التي لا تتأثر بالتحويل) */
export const kOf = (ctx: CanvasRenderingContext2D) => ctx.getTransform().a;

export function rr(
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

export function drawPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rgb: string,
  alpha: number
) {
  const s = 44;
  const a = s * 0.52;
  ctx.save();
  ctx.strokeStyle = `rgba(${rgb},${alpha})`;
  ctx.fillStyle = `rgba(${rgb},${alpha})`;
  ctx.lineWidth = 1;
  for (let y = 0; y < h + s; y += s) {
    for (let x = 0; x < w + s; x += s) {
      const cx = x + s / 2;
      const cy = y + s / 2;
      for (const rot of [0, Math.PI / 4]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.strokeRect(-a / 2, -a / 2, a, a);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? R : R * 0.42;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCrescent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  const k = kOf(ctx);
  const box = r * 2.2;
  const tmp = document.createElement("canvas");
  tmp.width = Math.max(2, Math.ceil(box * k));
  tmp.height = tmp.width;
  const t = tmp.getContext("2d")!;
  t.scale(k, k);
  const c = box / 2;
  t.fillStyle = color;
  t.beginPath();
  t.arc(c, c, r, 0, Math.PI * 2);
  t.fill();
  t.globalCompositeOperation = "destination-out";
  t.beginPath();
  t.arc(c + r * 0.42, c - r * 0.12, r * 0.84, 0, Math.PI * 2);
  t.fill();
  ctx.drawImage(tmp, cx - c, cy - c, box, box);
}

export function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width <= maxW || !cur) cur = test;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** يختار أكبر خط يجعل النص في عدد أسطر محدد */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxLines: number,
  sizes: number[],
  weight = 600
) {
  let lines: string[] = [];
  let size = sizes[sizes.length - 1];
  for (const s of sizes) {
    ctx.font = `${weight} ${s}px ${FONT_UI}`;
    const l = wrapLines(ctx, text, maxW);
    if (l.length <= maxLines) {
      lines = l;
      size = s;
      break;
    }
  }
  if (!lines.length) {
    ctx.font = `${weight} ${size}px ${FONT_UI}`;
    lines = wrapLines(ctx, text, maxW);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + "…").width > maxW)
        last = last.slice(0, -1);
      lines[maxLines - 1] = last + "…";
    }
  }
  return { lines, size };
}

function progressOf(d: WidgetData) {
  return d.mode === "in"
    ? clamp(d.day / d.total)
    : clamp(1 - d.daysLeft / 354);
}

export function drawWidget(ctx: CanvasRenderingContext2D, o: WidgetOpts) {
  const { w, h } = dims(o.size);
  const th = o.theme;
  const d = o.data;
  const k = kOf(ctx);
  const square = o.size === "square";

  ctx.save();
  ctx.direction = "rtl";
  rr(ctx, 0, 0, w, h, square ? 56 : 44);
  ctx.clip();

  // الخلفية
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, th.bg[0]);
  g.addColorStop(1, th.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const rg = ctx.createRadialGradient(w * 0.82, h * 0.08, 0, w * 0.82, h * 0.08, w * 0.75);
  rg.addColorStop(0, `rgba(${th.glowRGB},0.38)`);
  rg.addColorStop(1, `rgba(${th.glowRGB},0)`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  drawPattern(ctx, w, h, th.patternRGB, th.patternAlpha);

  // هلال كبير كعلامة مائية
  ctx.save();
  ctx.globalAlpha = 0.09;
  drawCrescent(ctx, square ? 70 : 60, square ? 96 : 70, square ? 130 : 100, th.accent);
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const pillText = `الشهر السابع • ${toAr(d.year)} هـ`;
  const label =
    d.mode === "in"
      ? `اليوم ${toAr(d.day)} من ${toAr(d.total)}`
      : `باقي ${toAr(d.daysLeft)} يوم على رجب`;
  const p = progressOf(d);

  const drawTitle = (cx: number, baseline: number, size: number, y0: number, y1: number) => {
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 ${size}px ${FONT_TITLE}`;
    const tg = ctx.createLinearGradient(0, y0, 0, y1);
    tg.addColorStop(0, th.titleGrad[0]);
    tg.addColorStop(1, th.titleGrad[1]);
    ctx.shadowColor = `rgba(${th.glowRGB},0.55)`;
    ctx.shadowBlur = 22 * k;
    ctx.fillStyle = tg;
    ctx.fillText("رجب", cx, baseline);
    ctx.restore();
  };

  const drawPill = (cx: number, y: number, hh: number, fs: number) => {
    ctx.font = `700 ${fs}px ${FONT_UI}`;
    const pw = ctx.measureText(pillText).width + hh * 1.2;
    rr(ctx, cx - pw / 2, y, pw, hh, hh / 2);
    ctx.fillStyle = th.glass;
    ctx.fill();
    ctx.strokeStyle = th.glassBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = th.accent;
    ctx.fillText(pillText, cx, y + hh / 2 + 1);
  };

  const drawDua = (x: number, y: number, ww: number, hh: number, maxLines: number, sizes: number[]) => {
    rr(ctx, x, y, ww, hh, hh / 2 > 26 ? 26 : hh / 2);
    ctx.fillStyle = th.glass;
    ctx.fill();
    ctx.strokeStyle = th.glassBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    const text = o.dua.trim() || "رجب مبارك";
    const { lines, size } = fitText(ctx, text, ww - 36, maxLines, sizes, 600);
    ctx.font = `600 ${size}px ${FONT_UI}`;
    ctx.fillStyle = th.text;
    const lh = size * 1.4;
    const startY = y + hh / 2 - ((lines.length - 1) * lh) / 2 + 1;
    lines.forEach((ln, i) => ctx.fillText(ln, x + ww / 2, startY + i * lh));
  };

  if (square) {
    drawPill(w / 2, 32, 32, 15);

    drawCrescent(ctx, w / 2 - 10, 106, 23, th.accent);
    drawStar(ctx, w / 2 + 20, 94, 8, th.accent);

    drawTitle(w / 2, 214, 100, 140, 235);

    ctx.font = `600 15px ${FONT_UI}`;
    ctx.fillStyle = th.sub;
    ctx.fillText("من الأشهر الحُرُم", w / 2, 270);

    ctx.font = `700 15px ${FONT_UI}`;
    ctx.fillStyle = th.text;
    ctx.fillText(label, w / 2, 299);

    // شريط التقدم (يمتلئ من اليمين لليسار)
    const bx = 60, bw = 280, by = 311, bh = 8;
    rr(ctx, bx, by, bw, bh, 4);
    ctx.fillStyle = th.track;
    ctx.fill();
    if (p > 0) {
      const fw = Math.max(bh, bw * p);
      const bgf = ctx.createLinearGradient(bx + bw, 0, bx + bw - fw, 0);
      bgf.addColorStop(0, th.accent2);
      bgf.addColorStop(1, th.accent);
      rr(ctx, bx + bw - fw, by, fw, bh, 4);
      ctx.fillStyle = bgf;
      ctx.fill();
    }

    drawDua(28, 334, 344, 48, 2, [15, 14, 13, 12, 11]);
  } else {
    // الدائرة
    const cx = 92, cy = 84, r = 50;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = th.track;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    if (p > 0) {
      const ag = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      ag.addColorStop(0, th.accent);
      ag.addColorStop(1, th.accent2);
      ctx.strokeStyle = ag;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 - Math.PI * 2 * p, true);
      ctx.stroke();
    }
    ctx.fillStyle = th.text;
    ctx.font = `800 38px ${FONT_UI}`;
    ctx.fillText(toAr(d.mode === "in" ? d.day : d.daysLeft), cx, cy - 3);
    ctx.font = `600 12px ${FONT_UI}`;
    ctx.fillStyle = th.sub;
    ctx.fillText(d.mode === "in" ? `من ${toAr(d.total)}` : "يوم", cx, cy + 24);

    drawPill(268, 20, 28, 13);
    drawStar(ctx, 358, 82, 5, th.accent);
    drawCrescent(ctx, 350, 70, 13, th.accent);
    drawTitle(268, 106, 70, 62, 112);

    drawDua(24, 142, 352, 34, 1, [13, 12, 11, 10, 9]);
  }

  ctx.restore();
}

export function renderWidgetCanvas(o: WidgetOpts, scale: number) {
  const { w, h } = dims(o.size);
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  drawWidget(ctx, o);
  return c;
}

export async function loadFonts() {
  const sample = "رجب الشهر السابع اللهم بارك لنا ٠١٢٣٤٥٦٧٨٩ هـ من الأشهر الحُرُم اليوم";
  const load = Promise.all([
    document.fonts.load(`700 100px "Aref Ruqaa"`, sample),
    document.fonts.load(`400 16px "Cairo"`, sample),
    document.fonts.load(`600 16px "Cairo"`, sample),
    document.fonts.load(`700 16px "Cairo"`, sample),
    document.fonts.load(`800 16px "Cairo"`, sample),
  ]).catch(() => undefined);
  await Promise.race([load, new Promise((r) => setTimeout(r, 5000))]);
}
