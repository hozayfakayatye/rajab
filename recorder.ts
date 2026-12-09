import { createAudio, playAppear, playNotify } from "./sounds";
import { DURATION, NOTIF_AT, WIDGET_AT, type Scene } from "./scene";

export function pickMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}

export function canRecord() {
  return (
    typeof MediaRecorder !== "undefined" &&
    typeof HTMLCanvasElement !== "undefined" &&
    "captureStream" in HTMLCanvasElement.prototype
  );
}

type RunOpts = {
  canvas: HTMLCanvasElement;
  scene: Scene;
  record: boolean;
  onProgress: (p: number) => void;
  signal: AbortSignal;
};

export type RunResult = { blob: Blob; mime: string; ext: "mp4" | "webm" } | null;

/** يشغّل المشهد بالوقت الحقيقي مع الصوت، ويسجّله اختياريًا */
export async function runScene({ canvas, scene, record, onProgress, signal }: RunOpts): Promise<RunResult> {
  const ctx = canvas.getContext("2d")!;
  const audio = createAudio();
  await audio.ac.resume();

  const lead = 0.3;
  const t0 = audio.ac.currentTime + lead;
  playAppear(audio.ac, audio.out, t0 + WIDGET_AT);
  NOTIF_AT.forEach((n) => playNotify(audio.ac, audio.out, t0 + n + 0.05));

  let rec: MediaRecorder | null = null;
  const chunks: Blob[] = [];
  let mime = "";
  let stopped: Promise<void> | null = null;

  if (record) {
    const stream = canvas.captureStream(30);
    audio.dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    const chosen = pickMime();
    rec = new MediaRecorder(
      stream,
      chosen
        ? { mimeType: chosen, videoBitsPerSecond: 12_000_000, audioBitsPerSecond: 192_000 }
        : undefined
    );
    mime = rec.mimeType || chosen || "video/webm";
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    stopped = new Promise<void>((res) => {
      rec!.onstop = () => res();
    });
    rec.start(250);
  }

  const startPerf = performance.now() + lead * 1000;

  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - startPerf) / 1000;
      scene.draw(ctx, Math.max(0, t));
      onProgress(Math.min(1, Math.max(0, t / DURATION)));
      if (signal.aborted || t >= DURATION + 0.5) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  let result: RunResult = null;
  if (rec && stopped) {
    if (rec.state !== "inactive") rec.stop();
    await stopped;
    if (!signal.aborted && chunks.length) {
      const base = mime.split(";")[0] || "video/webm";
      result = {
        blob: new Blob(chunks, { type: base }),
        mime: base,
        ext: base.includes("mp4") ? "mp4" : "webm",
      };
    }
  }

  setTimeout(() => audio.ac.close().catch(() => undefined), signal.aborted ? 0 : 400);
  return result;
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
