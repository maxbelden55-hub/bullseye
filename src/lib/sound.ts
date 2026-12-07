let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.2, endFreq?: number) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, gain = 0.25, cutoff = 1800) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + start;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = cutoff;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  /** Call from a click so browsers allow audio later. */
  unlock: () => void ac(),
  whoosh: () => noise(0, 0.35, 0.08, 900),
  thud: () => {
    noise(0, 0.12, 0.35, 1400);
    tone(140, 0, 0.18, "sine", 0.35, 60);
  },
  miss: () => {
    noise(0, 0.1, 0.2, 700);
    tone(110, 0.02, 0.25, "triangle", 0.15, 70);
  },
  bullseye: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.05 + i * 0.09, 0.35, "triangle", 0.16));
    tone(1568, 0.45, 0.6, "sine", 0.08);
  },
  tick: () => tone(880, 0, 0.06, "square", 0.04),
};
