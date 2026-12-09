import { useEffect, useMemo, useState } from "react";
import WidgetStudio, { type StudioState } from "./components/WidgetStudio";
import VideoStudio from "./components/VideoStudio";
import { THEMES, loadFonts, type WidgetData, type WidgetOpts } from "./lib/widget";
import { getRajabData } from "./lib/hijri";

export default function App() {
  const auto = useMemo(() => getRajabData(new Date()), []);
  const [fontsReady, setFontsReady] = useState(false);
  const [state, setFull] = useState<StudioState>({
    themeId: "night",
    size: "square",
    dua: "اللهم بارك لنا في رجب وشعبان وبلغنا رمضان",
    dateMode: "auto",
    manualDay: auto.mode === "in" ? auto.day : 1,
    quality: 4,
  });
  const setState = (patch: Partial<StudioState>) => setFull((s) => ({ ...s, ...patch }));

  useEffect(() => {
    loadFonts().then(() => setFontsReady(true));
  }, []);

  const opts: WidgetOpts = useMemo(() => {
    const theme = THEMES.find((t) => t.id === state.themeId) ?? THEMES[0];
    const data: WidgetData =
      state.dateMode === "auto"
        ? auto
        : { mode: "in", year: auto.year, day: state.manualDay, total: 30, daysLeft: 0 };
    return { theme, size: state.size, dua: state.dua, data };
  }, [state, auto]);

  return (
    <div className="star-bg min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-amber-500 text-slate-900">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
            </svg>
          </span>
          <span className="text-xl font-extrabold text-white">ويدجت رجب</span>
        </a>
        <nav className="flex items-center gap-2 text-sm font-bold">
          <a href="#widget" className="rounded-lg px-4 py-2 text-slate-300 hover:bg-white/10">الصورة</a>
          <a href="#video" className="rounded-lg px-4 py-2 text-slate-300 hover:bg-white/10">الفيديو</a>
        </nav>
      </header>

      <main id="top">
        <div className="mx-auto max-w-4xl px-5 pb-6 pt-12 text-center sm:px-8 sm:pt-16">
          <span className="inline-block rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-sm font-bold text-gold">
            شهر رجب • من الأشهر الحُرُم
          </span>
          <h1 className="mt-6 text-4xl font-black leading-tight text-white sm:text-6xl">
            ويدجت <span className="bg-gradient-to-l from-amber-200 to-gold bg-clip-text text-transparent">رجب</span> بجودة عالية
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-400">
            صمّم ويدجت أنيقًا لشهر رجب، حمّله كصورة PNG بدقة فائقة، وأنشئ فيديو أنيميشن لظهوره مع إشعارات
            وأصوات جاهزة للنشر.
          </p>
        </div>

        <WidgetStudio state={state} setState={setState} auto={auto} opts={opts} fontsReady={fontsReady} />
        <VideoStudio opts={opts} fontsReady={fontsReady} />
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        رجب مبارك • اللهم بارك لنا في رجب وشعبان وبلغنا رمضان
      </footer>
    </div>
  );
}
