// أصوات مُولَّدة برمجيًا بـ WebAudio (بدون ملفات خارجية)

export type AudioGraph = {
  ac: AudioContext;
  out: GainNode;
  dest: MediaStreamAudioDestinationNode;
};

export function createAudio(): AudioGraph {
  const AC: typeof AudioContext =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ac = new AC();
  const out = ac.createGain();
  out.gain.value = 0.9;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 6;
  out.connect(comp);
  const dest = ac.createMediaStreamDestination();
  comp.connect(dest);
  comp.connect(ac.destination);
  return { ac, out, dest };
}

function tone(
  ac: AudioContext,
  out: AudioNode,
  type: OscillatorType,
  freq: number,
  t: number,
  peak: number,
  decay: number,
  attack = 0.006,
  freqEnd?: number
) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + attack + decay * 0.5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

/** صوت ظهور الويدجت: whoosh صاعد + pop + نغمات لامعة */
export function playAppear(ac: AudioContext, out: AudioNode, t: number) {
  const len = Math.floor(ac.sampleRate * 0.9);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.3;
  bp.frequency.setValueAtTime(250, t);
  bp.frequency.exponentialRampToValueAtTime(3400, t + 0.5);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.4, t + 0.24);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
  src.connect(bp);
  bp.connect(g);
  g.connect(out);
  src.start(t);
  src.stop(t + 0.85);

  // pop
  tone(ac, out, "sine", 170, t + 0.22, 0.55, 0.28, 0.004, 560);

  // نغمات لامعة
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
    const tt = t + 0.3 + i * 0.09;
    tone(ac, out, "sine", f, tt, 0.16, 0.9);
    tone(ac, out, "triangle", f * 2, tt, 0.04, 0.5);
  });
}

/** صوت الإشعار: نقرة خفيفة + نغمتان (ding-ding) */
export function playNotify(ac: AudioContext, out: AudioNode, t: number) {
  tone(ac, out, "sine", 160, t, 0.3, 0.09, 0.003, 90);
  tone(ac, out, "sine", 1567.98, t + 0.02, 0.34, 1.0);
  tone(ac, out, "sine", 3135.96, t + 0.02, 0.08, 0.5);
  tone(ac, out, "sine", 2093, t + 0.16, 0.32, 1.25);
  tone(ac, out, "sine", 4186, t + 0.16, 0.06, 0.6);
}
