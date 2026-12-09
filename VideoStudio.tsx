import { useEffect, useMemo, useRef, useState } from "react";
import { renderWidgetCanvas, dims, type WidgetOpts } from "../lib/widget";
import { DURATION, NOTIF_AT, SCENE_H, SCENE_W, createScene } from "../lib/scene";
import { canRecord, pickMime, runScene, saveBlob, type RunResult } from "../lib/recorder";
import { Field } from "./WidgetStudio";
import { cn } from "../utils/cn";

type Props = { opts: WidgetOpts; fontsReady: boolean };

const input =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-gold/60";

export default function VideoStudio({ opts, fontsReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [notifs, setNotifs] = useState([
    "حان وقت ورد رجب: أكثر من الاستغفار 🌙",
    "اللهم بارك لنا في رجب وشعبان وبلغنا رمضان",
    "رجب من الأشهر الحُرُم، فاغتنم أيامه بالطاعة",
  ]);
  const [caption, setCaption] = useState("رجب مبارك عليكم");
  const [mode, setMode] = useState<"idle" | "preview" | "recording">("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<(NonNullable<RunResult> & { url: string }) | null>(null);
  const [error, setError] = useState("");

  const recordable = useMemo(() => canRecord() && !!pickMime(), []);
  const busy = mode !== "idle";

  const buildScene = () => {
    const { w, h } = dims(opts.size);
    return createScene({
      theme: opts.theme,
      widget: renderWidgetCanvas(opts, 3),
      widgetW: w,
      widgetH: h,
      notifs,
      caption,
      data: opts.data,
    });
  };

  // لقطة ثابتة للمعاينة عند التعديل
  useEffect(() => {
    if (busy) return;
    const c = canvasRef.current;
    if (!c) return;
    buildScene().draw(c.getContext("2d")!, DURATION - 0.05);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts, notifs, caption, fontsReady, busy]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    []
  );

  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result]
  );

  const run = async (record: boolean) => {
    const c = canvasRef.current;
    if (!c || busy) return;
    setError("");
    setProgress(0);
    if (record) setResult(null);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setMode(record ? "recording" : "preview");
    try {
      const r = await runScene({
        canvas: c,
        scene: buildScene(),
        record,
        signal: ctrl.signal,
        onProgress: setProgress,
      });
      if (r) setResult({ ...r, url: URL.createObjectURL(r.blob) });
    } catch (e) {
      console.error(e);
      setError("تعذّر تشغيل الفيديو أو الصوت في هذا المتصفح. جرّب Google Chrome على الكمبيوتر.");
    } finally {
      setMode("idle");
      setProgress(0);
    }
  };

  const stop = () => abortRef.current?.abort();

  return (
    <section id="video" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="rounded-full bg-gold/10 px-4 py-1 text-sm font-bold text-gold">الخطوة ٢</span>
        <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl">فيديو أنيميشن الويدجت والإشعارات</h2>
        <p className="mt-3 leading-8 text-slate-400">
          فيديو عمودي 1080×1920 مدته {DURATION.toFixed(0)} ثوانٍ: يظهر الويدجت بصوت مميز، ثم تتوالى {NOTIF_AT.length} إشعارات
          بصوت تنبيه. مناسب للستوريز والريلز وتيك توك.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-5">
        {/* الهاتف */}
        <div className="flex flex-col items-center gap-5 lg:col-span-2">
          <div className="relative w-[270px] rounded-[2.6rem] border-[7px] border-slate-700 bg-black shadow-2xl shadow-black/60 sm:w-[300px]">
            <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
            <canvas
              ref={canvasRef}
              width={SCENE_W}
              height={SCENE_H}
              className="block h-auto w-full rounded-[2.1rem]"
            />
          </div>

          {busy && (
            <div className="w-full max-w-xs">
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-300 to-gold transition-[width] duration-100"
                  style={{ width: `${progress * 100}%`, marginInlineStart: 0 }}
                />
              </div>
              <p className="mt-2 text-center text-xs text-slate-400">
                {mode === "recording"
                  ? "جارٍ التسجيل… أبقِ هذه الصفحة ظاهرة ولا تنتقل لتبويب آخر"
                  : "معاينة بالصوت…"}
              </p>
            </div>
          )}
        </div>

        {/* الخيارات */}
        <div className="space-y-6 lg:col-span-3">
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="font-extrabold text-white">نصوص الإشعارات</h3>
            {notifs.map((n, i) => (
              <Field key={i} label={`الإشعار ${i + 1}`}>
                <input
                  value={n}
                  maxLength={80}
                  onChange={(e) => setNotifs((a) => a.map((x, k) => (k === i ? e.target.value : x)))}
                  className={input}
                />
              </Field>
            ))}
            <Field label="العبارة الختامية">
              <input
                value={caption}
                maxLength={40}
                onChange={(e) => setCaption(e.target.value)}
                className={input}
              />
            </Field>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => run(false)}
                className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 font-bold text-white transition hover:bg-white/10 disabled:opacity-40"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                معاينة بالصوت
              </button>
              <button
                type="button"
                disabled={busy || !recordable}
                onClick={() => run(true)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-amber-300 to-gold px-6 py-3 font-black text-slate-900 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
              >
                <span className="h-3 w-3 rounded-full bg-rose-600" />
                إنشاء الفيديو وتحميله
              </button>
              {busy && (
                <button
                  type="button"
                  onClick={stop}
                  className="rounded-xl bg-rose-500/15 px-5 py-3 font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  إيقاف
                </button>
              )}
            </div>

            {!recordable && (
              <p className="mt-4 text-sm text-amber-300">
                متصفحك لا يدعم تسجيل الفيديو. استخدم Google Chrome أو Edge على الكمبيوتر.
              </p>
            )}
            {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
            <p className="mt-4 text-xs leading-6 text-slate-400">
              يُسجَّل الفيديو بالوقت الحقيقي مع الصوت، فيستغرق {DURATION.toFixed(0)} ثوانٍ تقريبًا. ارفع صوت الجهاز لتسمع المعاينة.
            </p>
          </div>

          {result && (
            <div className={cn("grid gap-5 rounded-3xl border border-gold/30 bg-gold/[0.06] p-6 sm:grid-cols-[160px_1fr]")}>
              <video
                src={result.url}
                controls
                playsInline
                className="mx-auto aspect-[9/16] w-40 rounded-2xl bg-black object-cover"
              />
              <div className="flex flex-col justify-center gap-3">
                <h3 className="text-lg font-extrabold text-white">الفيديو جاهز 🎉</h3>
                <p className="text-sm text-slate-300">
                  الصيغة: {result.ext.toUpperCase()} • الحجم: {(result.blob.size / 1024 / 1024).toFixed(1)} ميجا
                </p>
                <button
                  type="button"
                  onClick={() => saveBlob(result.blob, `rajab-widget-video.${result.ext}`)}
                  className="w-fit rounded-xl bg-gold px-6 py-3 font-black text-slate-900 transition hover:-translate-y-0.5"
                >
                  تحميل الفيديو
                </button>
                {result.ext === "webm" && (
                  <p className="text-xs leading-6 text-slate-400">
                    متصفحك سجّل بصيغة WebM. للنشر على إنستغرام أو تيك توك قد تحتاج تحويله إلى MP4 (Chrome الحديث يسجّل MP4 مباشرة).
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
