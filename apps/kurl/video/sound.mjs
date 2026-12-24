// node sound.mjs out.wav : the whole soundtrack, made from scratch (no samples, so nothing to license).
// 120 BPM. Times are film seconds: start 0, log 4, rest 7, progress 10, plan 13, themes 17, done 20, logo 24, end 28.
import { writeFileSync } from 'node:fs';

const SR = 48000,
  LEN = 28,
  N = SR * LEN,
  bus = () => [new Float32Array(N), new Float32Array(N)],
  music = bus(),
  drums = bus(),
  fx = bus(),
  TAU = Math.PI * 2;
let seed = 7;
const noise = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;

// add a sound: fn(t) gives the sample at t seconds in, pan -1..1
const add = (b, at, dur, gain, fn, pan = 0) => {
  const s = Math.round(at * SR),
    l = gain * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414,
    r = gain * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414;
  for (let i = 0; i < dur * SR && s + i < N; i++) {
    if (s + i < 0) continue;
    const v = fn(i / SR) * Math.min(1, (dur - i / SR) * 200);
    b[0][s + i] += v * l;
    b[1][s + i] += v * r;
  }
};
// one-pole filters, with their own memory
const low = (hz) => {
    let y = 0;
    return (x, f = hz) => (y += (1 - Math.exp((-TAU * f) / SR)) * (x - y));
  },
  high = (hz) => {
    const l = low(hz);
    return (x) => x - l(x);
  };

// ---- instruments ----
const kick = (at, g = 0.9) =>
  add(
    drums,
    at,
    0.4,
    g,
    (t) => Math.sin(TAU * (46 * t + 5.5 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 9) + 0.25 * noise() * Math.exp(-t * 400),
  );
const hat = (at, g = 0.1, d = 50) => {
  const h = high(8000);
  add(drums, at, 0.15, g, (t) => h(noise()) * Math.exp(-t * d), 0.25);
};
const clap = (at, g = 0.32) => {
  const h = high(1100),
    l = low(7000);
  add(
    drums,
    at,
    0.3,
    g,
    (t) =>
      l(h(noise())) *
      (Math.exp(-t * 22) + 0.7 * Math.exp(-(((t - 0.012) * 400) ** 2)) + 0.6 * Math.exp(-(((t - 0.025) * 400) ** 2))),
    -0.08,
  );
};
// iron plates touching: a few uneven ringing tones over a knock
const clank = (at, g = 0.3, f = 420, pan = 0, ring = 7) => {
  const h = high(500);
  add(
    fx,
    at,
    1.3,
    g,
    (t) =>
      [1, 1.52, 2.27, 2.94, 4.16, 5.43].reduce(
        (a, k, i) => a + (Math.sin(TAU * f * k * t + i) / (i + 1.6)) * Math.exp(-t * (ring + i * 4)),
        0,
      ) +
      0.8 * h(noise()) * Math.exp(-t * 90),
    pan,
  );
};
const boom = (at, g = 0.9, d = 2.2) =>
  add(fx, at, 1.8, g, (t) => Math.sin(TAU * (38 * t + 3 * (1 - Math.exp(-t * 14)))) * Math.exp(-t * d));
const tap = (at, g = 0.3, f = 1500) =>
  add(fx, at, 0.08, g, (t) => Math.sin(TAU * f * t) * Math.exp(-t * 90) + 0.5 * noise() * Math.exp(-t * 500), 0.2);
// air: noise through a filter that opens and closes
const whoosh = (at, dur, g = 0.3, a = 300, b = 3500, peak = 0.6, pan = 0) => {
  const l = low(500),
    l2 = low(500),
    h = high(180);
  add(
    fx,
    at,
    dur,
    g,
    (t) => {
      const p = t / dur,
        env = p < peak ? (p / peak) ** 2 : ((1 - p) / (1 - peak)) ** 1.5,
        f = a + (b - a) * env;
      return h(l2(l(noise(), f), f)) * env * 1.4;
    },
    pan,
  );
};
const riser = (at, dur, g, f0, f1) => {
  let ph = 0;
  add(fx, at, dur, g, (t) => {
    const p = t / dur;
    ph += (f0 * (f1 / f0) ** p) / SR;
    return (Math.sin(TAU * ph) + 0.35 * Math.sin(TAU * 2 * ph) + 0.12 * noise()) * p ** 1.4;
  });
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12),
  saw = (p) => 2 * (p - Math.floor(p + 0.5));
const bass = (at, m, dur, g = 0.34) => {
  const l = low(400);
  add(
    music,
    at,
    dur,
    g,
    (t) =>
      l(saw(hz(m) * t) * 0.7 + Math.sin(TAU * hz(m) * t), 180 + 900 * Math.exp(-t * 12)) *
      Math.min(1, t * 200) *
      Math.exp(-t * 1.6),
  );
};
const chord = (at, notes, dur, g = 0.1, bright = 2600, decay = 5) =>
  notes.forEach((m, i) => {
    for (const [det, pan] of [
      [-0.07, -0.7],
      [0.07, 0.7],
    ]) {
      const l = low(1000),
        l2 = low(1000);
      add(
        music,
        at,
        dur,
        g,
        (t) => {
          const f = 350 + bright * Math.exp(-t * decay);
          return l2(l(saw(hz(m + det) * t + i * 0.31), f), f) * Math.min(1, t * 300) * Math.exp(-t * decay * 0.45);
        },
        pan,
      );
    }
  });

// ---- music ----
const Am = [57, 60, 64, 67],
  F = [53, 57, 60, 64],
  C = [55, 60, 64, 67],
  G = [55, 59, 62, 67],
  bars = [
    [Am, 33],
    [F, 29],
    [C, 36],
    [G, 31],
  ];
const groove = (from, to, full) => {
  for (let b = 0; from + b * 0.5 < to - 1e-6; b++) {
    const t = from + b * 0.5,
      [ch, root] = bars[Math.floor(b / 4) % 4];
    kick(t);
    hat(t + 0.25, 0.13, 28);
    if (full) (hat(t + 0.125, 0.05), hat(t + 0.375, 0.06));
    if (b % 2) clap(t);
    bass(t, root, 0.2);
    bass(t + 0.25, root + (b % 4 === 3 ? 7 : 12), 0.22, 0.26);
    if (b % 4 === 0) chord(t, ch, 0.9, full ? 0.1 : 0.07);
    if (b % 4 === 1) chord(t + 0.25, ch, 0.6, full ? 0.085 : 0.05);
    if (full && b % 4 === 3)
      chord(
        t,
        ch.map((n) => n + 12),
        0.4,
        0.05,
      );
  }
};

// start: the plate settles, camera pulls out, the hold winds up, the plate rolls away
boom(0, 0.55);
clank(0.02, 0.22, 300, 0, 5);
whoosh(0, 0.9, 0.16, 200, 900, 0.25);
chord(0, [45, 52, 57], 2.2, 0.09, 500, 1.2);
whoosh(0.75, 0.75, 0.4, 300, 4200, 0.35);
(kick(1), kick(1.5), kick(2), kick(2.5), hat(1.25), hat(1.75));
tap(2.1, 0.3, 900);
riser(2.1, 0.88, 0.16, 110, 440);
clank(2.98, 0.4, 420);
boom(2.98, 0.6, 5);
whoosh(3.1, 0.75, 0.32, 250, 2400, 0.55, 0.4);
whoosh(3.55, 0.45, 0.25, 800, 7000, 0.95);

// log a set
groove(4, 6, false);
(tap(4.62), tap(5.12, 0.3, 1250), tap(5.37, 0.3, 1100), tap(6, 0.35, 900));
clank(6.12, 0.34, 520);
boom(6.12, 0.5, 4);

// rest: the music stops, the clock runs faster and faster, then nothing
whoosh(6.85, 0.6, 0.45, 250, 3800, 0.3);
boom(7, 0.9);
chord(7, [33, 45, 52], 2.5, 0.11, 700, 0.8);
{
  let last = 90;
  for (let t = 0; t < 2.5; t += 1 / 480) {
    const p = t / 2.5,
      s = Math.ceil((1 - (0.015 * p + 0.985 * p ** 2.6)) * 90);
    if (s < last && (last - s >= 3 || p < 0.6)) (tap(7 + t, 0.1 + 0.08 * p, 1700 + 900 * p), (last = s));
  }
}
riser(7.8, 1.7, 0.13, 82, 660);
boom(9.5, 1, 3);
clank(9.5, 0.3, 260, 0, 5);
whoosh(9.65, 0.35, 0.22, 900, 8000, 0.95);

// progress, plan, themes: the full groove
groove(10, 20, true);
boom(10, 0.5, 4);
[0, 0.25, 0.5, 0.75].forEach(
  (d, i) => (whoosh(10 + d, 0.3, 0.2, 400, 3000, 0.4, i % 2 ? 0.5 : -0.3), tap(10.2 + d, 0.18, 600 + 150 * i)),
);
(tap(14), tap(14.12, 0.14, 2000), tap(16), clank(16.13, 0.2, 620));
whoosh(16.75, 0.6, 0.32, 300, 4000, 0.4);
whoosh(18.2, 0.8, 0.5, 300, 7500, 0.35, 0.2);
chord(18.35, [69, 72, 76, 79], 1.6, 0.05, 5000, 1.6);
whoosh(19.6, 0.4, 0.28, 800, 8000, 0.95);

// done: the plate rolls in and lands, then confetti
boom(20, 0.8);
chord(20, [41, 53, 57, 60, 64], 3, 0.085, 1200, 0.8);
whoosh(20.35, 0.5, 0.3, 200, 1800, 0.6, -0.4);
clank(20.85, 0.4, 380);
kick(20.85);
whoosh(21.4, 0.7, 0.35, 300, 4200, 0.35);
[72, 76, 79, 84, 88, 91].forEach((m, i) =>
  add(fx, 21.6 + i * 0.0625, 1.2, 0.07, (t) => Math.sin(TAU * hz(m) * t) * Math.exp(-t * 4), i % 2 ? 0.6 : -0.6),
);
chord(22, [43, 55, 59, 62, 67], 2, 0.085, 1500, 1);
[22, 22.5, 23, 23.5].forEach((t) => (kick(t, 0.7), hat(t + 0.25)));
whoosh(23.5, 0.5, 0.25, 600, 7000, 0.95);

// logo: a plate for every block, then the red one with the last chord
[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].forEach((d, i) => {
  clank(24.06 + d, 0.17 + 0.012 * i, 300 + 45 * i, (i / 7) * 1.2 - 0.6, 11);
  i % 2 || kick(24.06 + d, 0.6);
});
whoosh(24.95, 0.6, 0.3, 300, 5000, 0.85);
boom(25.5, 1, 1.8);
kick(25.5);
clank(25.5, 0.26, 440, 0, 4);
chord(25.5, [33, 45, 52, 57, 60, 64, 71], 2.5, 0.1, 3200, 1);

// ---- mix: echo on the effects, everything ducks under the kick-heavy moments, soft limit, fade ----
for (const c of [0, 1]) {
  const d = Math.round(0.1875 * SR),
    l = low(2600);
  for (let i = d; i < N; i++) fx[c][i] += 0.24 * l(fx[1 - c][i - d]);
}
let duck = 0;
const out = Buffer.alloc(44 + N * 4);
(out.write('RIFF', 0),
  out.writeUInt32LE(36 + N * 4, 4),
  out.write('WAVEfmt ', 8),
  out.writeUInt32LE(16, 16),
  out.writeUInt16LE(1, 20),
  out.writeUInt16LE(2, 22));
(out.writeUInt32LE(SR, 24),
  out.writeUInt32LE(SR * 4, 28),
  out.writeUInt16LE(4, 32),
  out.writeUInt16LE(16, 34),
  out.write('data', 36),
  out.writeUInt32LE(N * 4, 40));
for (let i = 0; i < N; i++) {
  duck = Math.max(Math.min(1, Math.abs(drums[0][i]) * 1.6), duck * 0.99985);
  const fade = Math.min(1, (N - i) / (SR * 0.7));
  for (const c of [0, 1]) {
    const v = music[c][i] * (1 - 0.6 * duck) + drums[c][i] * 0.75 + fx[c][i] * 0.8;
    out.writeInt16LE(Math.round(Math.tanh(v * 1.15) * 0.89 * fade * 32767), 44 + i * 4 + c * 2);
  }
}
writeFileSync(process.argv[2], out);
