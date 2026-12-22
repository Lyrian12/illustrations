import { readFileSync } from "node:fs";
import { RATE } from "./soundfont";

/**
 * Shouts made out of a spoken recording.
 *
 * A voice is a train of pulses: one per opening of the vocal cords, each ringing in the mouth. Cut
 * the recording into grains of two pulses, lay the grains closer together and the pitch goes up
 * while the vowel stays the same; repeat or skip grains and the word gets longer or shorter
 * (PSOLA). Playing each grain faster or slower moves the vowel too: another mouth, another person.
 */
export type Take = { x: Float32Array; marks: number[] };

/** A recording (16-bit mono WAV at 48 kHz), from `from` to `to` seconds, with its pulses found. */
export function take(path: string, from: number, to: number): Take {
  const b = readFileSync(path);
  let p = 12;
  while (b.toString("latin1", p, p + 4) !== "data") p += 8 + b.readUInt32LE(p + 4);
  const x = Float32Array.from({ length: Math.round((to - from) * RATE) }, (_, i) => b.readInt16LE(p + 8 + (Math.round(from * RATE) + i) * 2) / 32768);

  /** How alike the signal is around `a` and around `b`: 1 means the same wave again. */
  const alike = (a: number, c: number, w: number) => {
    let [ab, aa, bb] = [0, 0, 0];
    for (let i = -w; i < w; i++) { const [u, v] = [x[a + i] ?? 0, x[c + i] ?? 0]; ab += u * v; aa += u * u; bb += v * v; }
    return ab / (Math.sqrt(aa * bb) + 1e-9);
  };
  // the first period: the best match between 150 and 330 Hz, then from pulse to pulse
  const best = (a: number, low: number, high: number) => {
    let [lag, score] = [low, -1];
    for (let l = low; l <= high; l++) { const s = alike(a, a + l, 130); if (s > score) [lag, score] = [l, s]; }
    return lag;
  };
  let at = 0;
  for (let i = 0; i < 360; i++) if (Math.abs(x[i]) > Math.abs(x[at])) at = i; // start on a pulse, not between two
  let period = best(at + 200, 145, 320);
  const marks = [at];
  while (at + period * 2 < x.length) {
    period = best(at, Math.round(period * 0.86), Math.round(period * 1.16));
    marks.push((at += period));
  }
  return { x, marks };
}

/**
 * Says the take again, `length` seconds long. `pitch(u)` is the note to sing (MIDI, may be
 * fractional) and `where(u)` the place in the take, both along the shout (u: 0 → 1).
 * `mouth` > 1 is a smaller mouth, < 1 a bigger one.
 */
export function shout(t: Take, length: number, pitch: (u: number) => number, mouth = 1, where = (u: number) => u): Float32Array {
  const out = new Float32Array(Math.ceil((length + 0.05) * RATE));
  const last = t.marks.length - 2;
  for (let s = 0.01 * RATE; s < length * RATE; ) {
    const u = s / (length * RATE);
    const k = Math.max(1, Math.min(last, Math.round(where(u) * last)));
    const wide = (t.marks[k + 1] - t.marks[k - 1]) / 2; // one period of the recording
    const period = RATE / (440 * 2 ** ((pitch(u) - 69) / 12)); // one period of the shout
    const half = Math.min(wide / mouth, period * 2.2);
    const gain = Math.min(1, period / half) ** 0.5;
    for (let i = Math.ceil(-half); i <= half; i++) {
      const from = t.marks[k] + i * mouth;
      const j = Math.floor(from);
      const v = (t.x[j] ?? 0) + ((t.x[j + 1] ?? 0) - (t.x[j] ?? 0)) * (from - j);
      const to = Math.round(s + i);
      if (to >= 0 && to < out.length) out[to] += v * gain * (0.5 + 0.5 * Math.cos((Math.PI * i) / half));
    }
    s += period;
  }
  let peak = 1e-9;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  return out.map((v) => v / peak);
}
