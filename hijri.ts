import type { WidgetData } from "./widget";

function makeFormatter() {
  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  };
  try {
    return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", opts);
  } catch {
    return new Intl.DateTimeFormat("en-u-ca-islamic-nu-latn", opts);
  }
}

const fmt = makeFormatter();

function hijri(d: Date) {
  const parts = fmt.formatToParts(d);
  const get = (t: string) =>
    parseInt(parts.find((p) => p.type === t)?.value ?? "0", 10);
  const y = get("year") || get("relatedYear");
  return { d: get("day"), m: get("month"), y };
}

const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

export function getRajabData(now: Date): WidgetData {
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const h = hijri(base);

  if (h.m === 7) {
    let len = h.d;
    for (let i = 1; i <= 31; i++) {
      const x = hijri(addDays(base, i));
      if (x.m !== 7) break;
      len = x.d;
    }
    return { mode: "in", year: h.y, day: h.d, total: Math.max(29, len), daysLeft: 0 };
  }

  for (let i = 1; i <= 400; i++) {
    const x = hijri(addDays(base, i));
    if (x.m === 7 && x.d === 1) {
      return { mode: "before", year: x.y, day: 1, total: 30, daysLeft: i };
    }
  }
  return { mode: "in", year: h.y || 1447, day: 1, total: 30, daysLeft: 0 };
}
