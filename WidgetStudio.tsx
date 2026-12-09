import { useEffect, useRef } from "react";
import {
  THEMES,
  dims,
  renderWidgetCanvas,
  type WidgetData,
  type WidgetOpts,
  type WidgetSize,
} from "../lib/widget";
import { saveBlob } from "../lib/recorder";
import { cn } from "../utils/cn";

export type StudioState = {
  themeId: string;
  size: WidgetSize;
  dua: string;
  dateMode: "auto" | "manual";
  manualDay: number;
  quality: number;
};

type Props = {
  state: StudioState;
  setState: (patch: Partial<StudioState>) => void;
  auto: WidgetData;
  opts: WidgetOpts;
  fontsReady: boolean;
};

const QUALITIES = [
  { v: 2, label: "عادية", note: "2×" },
  { v: 4, label: "عالية", note: "4×" },
  { v: 8, label: "فائقة", note: "8×" },
];

function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; label: string; sub?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-1 rounded-xl bg-white/5 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          onClick={() => onChange(o.v)}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-bold transition",
            value === o.v ? "bg-gold text-slate-900 shadow" : "text-slate-300 hover:bg-white/10"
          )}
        >
          {o.label}
          {o.sub && <span className="ms-1 text-xs opacity-70">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-300">{label}</label>
      {children}
    </div>
  );
}

export default function WidgetStudio({ state, setState, auto, opts, fontsReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const { w, h } = dims(state.size);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const c = renderWidgetCanvas(opts, 3);
    c.className = "block h-auto w-full drop-shadow-[0_30px_50px_rgba(0,0,0,0.55)]";
    el.replaceChildren(c);
  }, [opts, fontsReady]);

  const download = () => {
    const c = renderWidgetCanvas(opts, state.quality);
    c.toBlob((b) => {
      if (b) saveBlob(b, `rajab-widget-${c.width}x${c.height}.png`);
    }, "image/png");
  };

  return (
    <section id="widget" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="rounded-full bg-gold/10 px-4 py-1 text-sm font-bold text-gold">الخطوة ١</span>
        <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl">صمّم الويدجت وحمّله كصورة</h2>
        <p className="mt-3 leading-8 text-slate-400">
          اختر اللون والحجم وعدّل نص الدعاء، ثم حمّل صورة PNG بخلفية شفافة وزوايا دائرية بدقة عالية.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* التحكم */}
        <div className="space-y-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6 lg:col-span-2">
          <Field label="الحجم">
            <Seg
              value={state.size}
              onChange={(v) => setState({ size: v })}
              options={[
                { v: "square", label: "مربع", sub: "1:1" },
                { v: "wide", label: "مستطيل", sub: "2:1" },
              ]}
            />
          </Field>

          <Field label="اللون">
            <div className="grid grid-cols-4 gap-3">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setState({ themeId: t.id })}
                  className={cn(
                    "group rounded-xl p-2 text-center transition",
                    state.themeId === t.id ? "bg-white/10 ring-2 ring-gold" : "hover:bg-white/5"
                  )}
                >
                  <span
                    className="mx-auto block h-11 w-11 rounded-full ring-1 ring-white/20"
                    style={{ background: `linear-gradient(135deg, ${t.bg[0]}, ${t.bg[1]})` }}
                  />
                  <span className="mt-1.5 block text-xs font-bold text-slate-300">{t.name}</span>
                </button>
              ))}
            </div>
          </Field>

          <Field label="التاريخ">
            <Seg
              value={state.dateMode}
              onChange={(v) => setState({ dateMode: v })}
              options={[
                { v: "auto", label: "تلقائي" },
                { v: "manual", label: "يدوي" },
              ]}
            />
            {state.dateMode === "auto" ? (
              <p className="mt-2 text-xs leading-6 text-slate-400">
                {auto.mode === "in"
                  ? `نحن في اليوم ${auto.day} من رجب ${auto.year} هـ.`
                  : `نحن خارج رجب حاليًا، فيعرض الويدجت عدًّا تنازليًا (${auto.daysLeft} يوم). اختر «يدوي» لتحديد يوم من رجب.`}
              </p>
            ) : (
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={state.manualDay}
                  onChange={(e) => setState({ manualDay: Number(e.target.value) })}
                  className="flex-1"
                />
                <span className="w-24 text-sm font-bold text-gold">اليوم {state.manualDay} من ٣٠</span>
              </div>
            )}
          </Field>

          <Field label="نص الدعاء">
            <textarea
              rows={2}
              maxLength={90}
              value={state.dua}
              onChange={(e) => setState({ dua: e.target.value })}
              className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-7 text-white outline-none focus:border-gold/60"
            />
          </Field>

          <Field label="جودة الصورة">
            <Seg
              value={state.quality}
              onChange={(v) => setState({ quality: v })}
              options={QUALITIES.map((q) => ({ v: q.v, label: q.label, sub: q.note }))}
            />
            <p className="mt-2 text-xs text-slate-400" dir="ltr" style={{ textAlign: "right" }}>
              {w * state.quality} × {h * state.quality} px
            </p>
          </Field>

          <button
            type="button"
            onClick={download}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-amber-300 to-gold py-3.5 text-base font-black text-slate-900 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12" />
              <path d="m7 11 5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
            تحميل الصورة PNG
          </button>
        </div>

        {/* المعاينة */}
        <div className="checker flex items-center justify-center rounded-3xl border border-white/10 p-8 sm:p-14 lg:col-span-3">
          <div
            ref={host}
            className="w-full transition-all duration-300"
            style={{ maxWidth: state.size === "square" ? 440 : 560 }}
          />
        </div>
      </div>
    </section>
  );
}
