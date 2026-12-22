import { RATE, type Sound } from "./soundfont";

/** The machines of the studio: tracks to record on, filters, an echo chamber, a worn-out record player. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** The same "random" numbers every time, so that the film can be rendered twice and be the same film. */
export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Track = Sound;
export const track = (length: number): Track => ({ L: new Float32Array(length), R: new Float32Array(length) });

/** Lays a sound on a track. `pan`: -1 left, 1 right. A mono sound is a plain array. */
export function lay(to: Track, sound: Sound | Float32Array, at: number, gain = 1, pan = 0) {
  const [l, r] = sound instanceof Float32Array ? [sound, sound] : [sound.L, sound.R];
  const [gl, gr] = [gain * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, gain * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2];
  const from = Math.round(at * RATE);
  for (let i = Math.max(0, -from); i < l.length && from + i < to.L.length; i++) {
    to.L[from + i] += l[i] * gl;
    to.R[from + i] += r[i] * gr;
  }
}

/** Follows a list of [time, value] keys, on a logarithmic scale (right for frequencies). */
export function curve(keys: [number, number][]) {
  return (t: number) => {
    const i = keys.findIndex(([at]) => at > t);
    if (i === 0) return keys[0][1];
    if (i < 0) return keys[keys.length - 1][1];
    const [[t0, a], [t1, b]] = [keys[i - 1], keys[i]];
    return a * (b / a) ** ((t - t0) / (t1 - t0));
  };
}

/** A state-variable filter whose frequency may move while it plays. */
export function filter(t: Track, kind: "low" | "high" | "band", freq: number | ((s: number) => number), q = 0.707) {
  for (const x of [t.L, t.R]) {
    let [s1, s2, g, a] = [0, 0, 0, 0];
    const k = 1 / q;
    for (let i = 0; i < x.length; i++) {
      if (i % 32 === 0) {
        g = Math.tan((Math.PI * Math.min(RATE * 0.45, typeof freq === "number" ? freq : freq(i / RATE))) / RATE);
        a = 1 / (1 + g * (g + k));
      }
      const v1 = a * (s1 + g * (x[i] + 1e-18 - s2));
      const v2 = s2 + g * v1;
      s1 = 2 * v1 - s1;
      s2 = 2 * v2 - s2;
      x[i] = kind === "low" ? v2 : kind === "band" ? v1 * k : x[i] - k * v1 - v2;
    }
  }
  return t;
}

/** Overdrive: loud waves are rounded, which adds overtones and holds the peaks. */
export function drive(t: Track, amount: number) {
  for (const x of [t.L, t.R]) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * amount);
  return t;
}

/** A hand on the volume: `f(seconds)`, read 1500 times a second. */
export function fade(t: Track, f: (s: number) => number) {
  let [g, to] = [f(0), 0];
  for (let i = 0; i < t.L.length; i++) {
    if (i % 32 === 0) to = (f((i + 32) / RATE) - g) / 32;
    t.L[i] *= g;
    t.R[i] *= g;
    g += to;
  }
  return t;
}

/** Brings left and right together: 0 is mono, 1 changes nothing. */
export function narrow(t: Track, width: number) {
  for (let i = 0; i < t.L.length; i++) {
    const [m, s] = [(t.L[i] + t.R[i]) / 2, ((t.L[i] - t.R[i]) / 2) * width];
    t.L[i] = m + s;
    t.R[i] = m - s;
  }
  return t;
}

/** A turntable that doesn't turn quite round: the pitch sways by `cents`, once per turn, and trembles. */
export function wow(t: Track, cents: number) {
  const depth = ((2 ** (cents / 1200) - 1) * RATE) / (2 * Math.PI * 0.555); // 33 turns a minute
  const [l, r] = [t.L.slice(), t.R.slice()];
  for (let i = 0; i < l.length; i++) {
    const s = i / RATE;
    const at = i - depth * (1.05 + Math.sin(2 * Math.PI * 0.555 * s)) - 3 * (1 + Math.sin(2 * Math.PI * 6.3 * s));
    const k = Math.floor(at);
    t.L[i] = k < 0 ? 0 : l[k] + (l[k + 1] - l[k]) * (at - k);
    t.R[i] = k < 0 ? 0 : r[k] + (r[k + 1] - r[k]) * (at - k);
  }
  return t;
}

/** An old sampler: 12 bits, 26 kHz. The steps it leaves are the "grain" of the records made with it. */
export function crunch(t: Track, amount: number) {
  const every = RATE / 26040;
  for (const x of [t.L, t.R]) {
    let [next, held] = [0, 0];
    for (let i = 0; i < x.length; i++) {
      if (i >= next) { held = Math.round(clamp(x[i], -1, 1) * 2048) / 2048; next += every; }
      x[i] += (held - x[i]) * amount;
    }
  }
  return t;
}

/** How loud a track is, moment by moment: quick to rise, slow to fall. */
function follow(t: Track, attack: number, release: number) {
  const [up, down] = [Math.exp(-1 / (attack * RATE)), Math.exp(-1 / (release * RATE))];
  const out = new Float32Array(t.L.length);
  let e = 0;
  for (let i = 0; i < out.length; i++) {
    const v = Math.max(Math.abs(t.L[i]), Math.abs(t.R[i]));
    out[i] = e = v + (e - v) * (v > e ? up : down);
  }
  return out;
}

/** Turns down whatever goes over `limit`, by `ratio`. */
export function compress(t: Track, limit: number, ratio: number, attack = 0.008, release = 0.12) {
  const e = follow(t, attack, release);
  for (let i = 0; i < e.length; i++) if (e[i] > limit) { const g = (e[i] / limit) ** (1 / ratio - 1); t.L[i] *= g; t.R[i] *= g; }
  return t;
}

/** Makes room for the kick: the track dips by `depth` each time `by` hits. */
export function duck(t: Track, by: Track, depth: number, release = 0.16) {
  const e = follow(by, 0.002, release);
  for (let i = 0; i < e.length; i++) { const g = 1 - depth * clamp(e[i] * 1.6); t.L[i] *= g; t.R[i] *= g; }
  return t;
}

/** A room: eight echoes per ear that feed themselves, blurred by four diffusers (Schroeder, Moorer). */
export function room(from: Track, seconds: number, damp = 0.35): Track {
  const out = track(from.L.length);
  for (const [side, x, y] of [[0, from.L, out.L], [23, from.R, out.R]] as const) {
    const wet = new Float32Array(x.length);
    for (const ms of [25.3, 26.9, 28.9, 30.7, 32.2, 33.8, 35.3, 36.7]) {
      const line = new Float32Array(Math.round((ms / 1000) * RATE) + side);
      const back = 10 ** ((-3 * line.length) / RATE / seconds);
      let [p, low] = [0, 0];
      for (let i = 0; i < x.length; i++) {
        const v = line[p];
        low = v + (low - v) * damp;
        line[p] = x[i] + low * back + 1e-18; // never quite silent: numbers near zero are very slow
        if (++p === line.length) p = 0;
        wet[i] += v * 0.125;
      }
    }
    for (const ms of [12.6, 10, 7.7, 5.1]) {
      const line = new Float32Array(Math.round((ms / 1000) * RATE) + side);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const v = line[p];
        line[p] = wet[i] + v * 0.5;
        wet[i] = v - wet[i] * 0.5;
        if (++p === line.length) p = 0;
      }
    }
    y.set(wet);
  }
  return out;
}

/** The last machine: nothing leaves louder than `ceiling`, and peaks are turned down before they arrive. */
export function limit(t: Track, ceiling: number) {
  const ahead = Math.round(0.004 * RATE);
  const n = t.L.length;
  const need = new Float32Array(n);
  for (let i = 0; i < n; i++) need[i] = Math.min(1, ceiling / Math.max(1e-9, Math.abs(t.L[i]), Math.abs(t.R[i])));
  const low = need.slice(); // the lowest gain needed in the next 4 ms
  const queue = new Int32Array(n);
  let [first, last] = [0, 0];
  for (let i = n - 1; i >= 0; i--) {
    while (last > first && need[queue[last - 1]] >= need[i]) last--;
    queue[last++] = i;
    if (queue[first] > i + ahead) first++;
    low[i] = need[queue[first]];
  }
  const [fast, slow] = [Math.exp(-1 / (0.0009 * RATE)), Math.exp(-1 / (0.09 * RATE))];
  let g = 1;
  for (let i = 0; i < n; i++) {
    g = low[i] + (g - low[i]) * (low[i] < g ? fast : slow);
    t.L[i] = clamp(t.L[i] * g, -ceiling, ceiling);
    t.R[i] = clamp(t.R[i] * g, -ceiling, ceiling);
  }
  return t;
}

export function wav(t: Track) {
  const n = t.L.length;
  const data = new Uint8Array(44 + n * 4);
  const view = new DataView(data.buffer);
  const text = (at: number, s: string) => Array.from(s).forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  text(36, "data"); view.setUint32(40, n * 4, true);
  const pcm = new Int16Array(data.buffer, 44);
  for (let i = 0; i < n; i++) {
    pcm[i * 2] = clamp(t.L[i], -1, 1) * 32767;
    pcm[i * 2 + 1] = clamp(t.R[i], -1, 1) * 32767;
  }
  return data;
}
