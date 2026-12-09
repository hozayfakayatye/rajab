// مشهد الفيديو العمودي 1080×1920: ظهور الويدجت ثم الإشعارات

import {
  FONT_UI,
  clamp,
  drawCrescent,
  drawPattern,
  drawStar,
  fitText,
  kOf,
  rr,
  toAr,
  type Theme,
  type WidgetData,
} from "./widget";

export const SCENE_W = 1080;
export const SCENE_H = 1920;
export const DURATION = 9.2;
export const WIDGET_AT = 0.9;
export const NOTIF_AT = [2.7, 4.3, 5.9];
export const CAPTION_AT = 7.2;

export type SceneInput = {
  theme: Theme;
  widget: HTMLCanvasElement;
  widgetW: number;
  widgetH: number;
  notifs: string[];
  caption: string;
  data: WidgetData;
};

export type Scene = { draw: (ctx: CanvasRenderingContext2D, t: number) => void };

const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createScene(inp: SceneInput): Scene {
  const th = inp.theme;
  const L = { w: SCENE_W / 2, h: SCENE_H / 2 }; // إحداثيات منطقية 540×960

  // خلفية مخزنة مؤقتًا
  const bg = document.createElement("canvas");
  bg.width = SCENE_W;
  bg.height = SCENE_H;
  {
    const c = bg.getContext("2d")!;
    c.scale(2, 2);
    const g = c.createLinearGradient(0, 0, 0, L.h);
    g.addColorStop(0, th.scene[1]);
    g.addColorStop(1, th.scene[0]);
    c.fillStyle = g;
    c.fillRect(0, 0, L.w, L.h);
    const rg = c.createRadialGradient(270, 700, 0, 270, 700, 460);
    rg.addColorStop(0, `rgba(${th.glowRGB === "255,255,255" ? "255,220,150" : th.glowRGB},0.28)`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = rg;
    c.fillRect(0, 0, L.w, L.h);
    drawPattern(c, L.w, L.h, "255,255,255", 0.045);
    c.save();
    c.globalAlpha = 0.08;
    drawCrescent(c, 450, 150, 170, th.accent);
    c.restore();
    const vg = c.createLinearGradient(0, L.h * 0.7, 0, L.h);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.35)");
    c.fillStyle = vg;
    c.fillRect(0, L.h * 0.7, L.w, L.h * 0.3);
  }

  const rnd = mulberry(1447);
  const stars = Array.from({ length: 34 }, () => ({
    x: rnd() * L.w,
    y: rnd() * L.h,
    r: 1.5 + rnd() * 3,
    ph: rnd() * 6.28,
    sp: 1 + rnd() * 2.2,
  }));

  const time = new Date().toLocaleTimeString("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
  const dateLine =
    inp.data.mode === "in"
      ? `${toAr(inp.data.day)} رجب ${toAr(inp.data.year)} هـ`
      : `باقي ${toAr(inp.data.daysLeft)} يوم على رجب`;

  const fs = inp.widgetW === inp.widgetH ? 0.85 : 1.15;
  const CARD = { x: 24, w: 492, h: 96, gap: 12, baseY: 200 };

  const drawNotif = (ctx: CanvasRenderingContext2D, text: string, y: number, alpha: number) => {
    const { x, w, h } = CARD;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 24 * kOf(ctx);
    ctx.shadowOffsetY = 8 * kOf(ctx);
    rr(ctx, x, y, w, h, 26);
    ctx.fillStyle = "rgba(14,18,36,0.72)";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    rr(ctx, x, y, w, h, 26);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.direction = "rtl";
    // أيقونة التطبيق
    const ix = x + w - 16 - 52;
    const iy = y + 22;
    rr(ctx, ix, iy, 52, 52, 14);
    const ig = ctx.createLinearGradient(ix, iy, ix + 52, iy + 52);
    ig.addColorStop(0, th.bg[1]);
    ig.addColorStop(1, th.bg[0]);
    ctx.fillStyle = ig;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.stroke();
    drawCrescent(ctx, ix + 23, iy + 27, 13, th.accent === "#8a5d00" ? "#f6d37a" : th.accent);
    drawStar(ctx, ix + 36, iy + 20, 5, "#ffffff");

    const textRight = ix - 14;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.font = `800 17px ${FONT_UI}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText("رجب", textRight, y + 30);
    ctx.textAlign = "left";
    ctx.font = `600 14px ${FONT_UI}`;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillText("الآن", x + 20, y + 30);

    ctx.textAlign = "right";
    const maxW = textRight - (x + 20);
    const { lines, size } = fitText(ctx, text, maxW, 2, [16, 15, 14, 13], 600);
    ctx.font = `600 ${size}px ${FONT_UI}`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    lines.forEach((ln, i) => ctx.fillText(ln, textRight, y + 56 + i * (size * 1.4)));
    ctx.restore();
  };

  return {
    draw(ctx, t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, SCENE_W, SCENE_H);
      ctx.drawImage(bg, 0, 0);
      ctx.save();
      ctx.scale(2, 2);
      ctx.direction = "rtl";

      // نجوم متلألئة
      for (const s of stars) {
        const a = 0.15 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
        ctx.globalAlpha = a;
        drawStar(ctx, s.x, s.y, s.r, "#ffffff");
      }
      ctx.globalAlpha = 1;

      // الساعة والتاريخ
      const ca = easeOutCubic(clamp((t - 0.1) / 0.8));
      ctx.save();
      ctx.globalAlpha = ca;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 92px ${FONT_UI}`;
      ctx.fillText(time, 270, 84 + (1 - ca) * 16);
      ctx.font = `600 20px ${FONT_UI}`;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText(dateLine, 270, 142 + (1 - ca) * 16);
      ctx.restore();

      // الويدجت
      const tw = t - WIDGET_AT;
      if (tw >= 0) {
        const p = clamp(tw / 0.85);
        const sc = 0.5 + 0.5 * easeOutBack(p);
        const al = clamp(tw / 0.3);
        let pulse = 1;
        for (const T of NOTIF_AT) {
          const x = t - T;
          if (x >= 0 && x < 0.5) pulse += 0.03 * Math.sin((Math.PI * x) / 0.5);
        }
        const dw = inp.widgetW * fs * sc * pulse;
        const dh = inp.widgetH * fs * sc * pulse;
        const cx = 270;
        const cy = 725 + (p >= 1 ? Math.sin(t * 1.6) * 4 : 0);

        if (tw < 1.1) {
          const e = easeOutCubic(tw / 1.1);
          ctx.save();
          ctx.globalAlpha = 0.55 * (1 - e);
          ctx.strokeStyle = th.accent === "#8a5d00" ? "#f6d37a" : th.accent;
          ctx.lineWidth = 3;
          rr(ctx, cx - dw / 2 - e * 46, cy - dh / 2 - e * 46, dw + e * 92, dh + e * 92, 52 + e * 28);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = al;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 50 * 2;
        ctx.shadowOffsetY = 24 * 2;
        ctx.drawImage(inp.widget, cx - dw / 2, cy - dh / 2, dw, dh);
        ctx.restore();
      }

      // الإشعارات (الأحدث في الأعلى)
      const n = Math.min(inp.notifs.length, NOTIF_AT.length);
      for (let i = 0; i < n; i++) {
        const ni = t - NOTIF_AT[i];
        if (ni < 0) continue;
        const text = inp.notifs[i];
        if (!text.trim()) continue;
        let shift = 0;
        for (let j = i + 1; j < n; j++) {
          shift += easeInOut(clamp((t - NOTIF_AT[j]) / 0.6)) * (CARD.h + CARD.gap);
        }
        const p = clamp(ni / 0.8);
        const y = lerp(-CARD.h - 30, CARD.baseY, easeOutBack(p)) + shift;
        drawNotif(ctx, text, y, clamp(ni / 0.25));
      }

      // العبارة الختامية
      const cap = clamp((t - CAPTION_AT) / 0.8);
      if (cap > 0 && inp.caption.trim()) {
        const e = easeOutCubic(cap);
        ctx.save();
        ctx.globalAlpha = e;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `800 28px ${FONT_UI}`;
        ctx.fillStyle = th.accent === "#8a5d00" ? "#f6d37a" : th.accent;
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 12 * 2;
        ctx.fillText(inp.caption, 270, 928 + (1 - e) * 14);
        ctx.restore();
      }

      ctx.restore();
    },
  };
}
