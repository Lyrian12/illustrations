import { readFileSync } from "node:fs";

/**
 * A small SoundFont 2 player: enough to make a bank of recorded instruments play notes.
 *
 * A bank is a list of recordings plus, for each instrument, zones that say "between these keys and
 * these strengths, play that recording, this fast, this loud, through this envelope". A preset's
 * settings are added to its instrument's. Times are stored in "timecents" (2^(x/1200) seconds) and
 * levels in centibels.
 */
export const RATE = 48000;

type Zone = { gen: Map<number, number>; key: [number, number]; vel: [number, number] };
type Rec = { start: number; end: number; loopStart: number; loopEnd: number; rate: number; pitch: number; cents: number };
export type Sound = { L: Float32Array; R: Float32Array };

const G = {
  start: 0, end: 1, loopStart: 2, loopEnd: 3, startK: 4, vibToPitch: 6, envToPitch: 7, cutoff: 8, q: 9, envToCutoff: 11, endK: 12,
  pan: 17, vibDelay: 23, vibFreq: 24, mAttack: 26, mHold: 27, mDecay: 28, mSustain: 29, mRelease: 30,
  delay: 33, attack: 34, hold: 35, decay: 36, sustain: 37, release: 38, keyHold: 39, keyDecay: 40,
  instrument: 41, keyRange: 43, velRange: 44, loopStartK: 45, attenuation: 48, loopEndK: 50, coarse: 51, fine: 52, sample: 53, loop: 54, scale: 56, root: 58,
};
const DEFAULTS: Record<number, number> = {
  [G.cutoff]: 13500, [G.vibDelay]: -12000, [G.mAttack]: -12000, [G.mHold]: -12000, [G.mDecay]: -12000, [G.mRelease]: -12000,
  [G.delay]: -12000, [G.attack]: -12000, [G.hold]: -12000, [G.decay]: -12000, [G.release]: -12000, [G.scale]: 100, [G.root]: -1,
};
const time = (cents: number) => (cents <= -12000 ? 0 : 2 ** (cents / 1200));

export function soundfont(path: string) {
  const b = readFileSync(path);
  const chunk: Record<string, { at: number; size: number }> = {};
  const walk = (from: number, to: number) => {
    for (let p = from; p + 8 <= to; ) {
      const id = b.toString("latin1", p, p + 4);
      const size = b.readUInt32LE(p + 4);
      if (id === "RIFF" || id === "LIST") walk(p + 12, p + 8 + size);
      else chunk[id] = { at: p + 8, size };
      p += 8 + size + (size & 1);
    }
  };
  walk(0, b.length);

  /** The zones of preset or instrument `i`; a first zone without a target holds settings for all the others. */
  function zones(kind: "p" | "i", i: number): Zone[] {
    const [head, size, at] = kind === "p" ? [chunk.phdr, 38, 24] : [chunk.inst, 22, 20];
    const [bag, gen] = [chunk[`${kind}bag`], chunk[`${kind}gen`]];
    const first = b.readUInt16LE(head.at + i * size + at);
    const last = b.readUInt16LE(head.at + (i + 1) * size + at);
    const target = kind === "p" ? G.instrument : G.sample;
    let shared = new Map<number, number>();
    const out: Zone[] = [];
    for (let z = first; z < last; z++) {
      const own = new Map(shared);
      const [from, to] = [b.readUInt16LE(bag.at + z * 4), b.readUInt16LE(bag.at + z * 4 + 4)];
      for (let g = from; g < to; g++) {
        const [op, p] = [b.readUInt16LE(gen.at + g * 4), gen.at + g * 4 + 2];
        own.set(op, op === G.keyRange || op === G.velRange || op === target ? b.readUInt16LE(p) : b.readInt16LE(p));
      }
      if (!own.has(target)) { if (z === first) shared = own; continue; }
      const range = (op: number): [number, number] => { const v = own.get(op) ?? 0x7f00; return [v & 255, v >> 8]; };
      out.push({ gen: own, key: range(G.keyRange), vel: range(G.velRange) });
    }
    return out;
  }

  const presets = new Map<string, number>();
  for (let i = 0; i < chunk.phdr.size / 38 - 1; i++) presets.set(`${b.readUInt16LE(chunk.phdr.at + i * 38 + 22)}:${b.readUInt16LE(chunk.phdr.at + i * 38 + 20)}`, i);
  const rec = (i: number): Rec => {
    const p = chunk.shdr.at + i * 46;
    return { start: b.readUInt32LE(p + 20), end: b.readUInt32LE(p + 24), loopStart: b.readUInt32LE(p + 28), loopEnd: b.readUInt32LE(p + 32), rate: b.readUInt32LE(p + 36), pitch: b[p + 40], cents: b.readInt8(p + 41) };
  };
  const pcm = new Float32Array(chunk.smpl.size / 2);
  for (let i = 0; i < pcm.length; i++) pcm[i] = b.readInt16LE(chunk.smpl.at + i * 2) / 32768;

  function voice(gen: (op: number) => number, key: number, vel: number, held: number): { out: Float32Array; pan: number } {
    const s = rec(gen(G.sample));
    const root = gen(G.root) >= 0 ? gen(G.root) : s.pitch;
    const cents = (key - root) * gen(G.scale) + gen(G.coarse) * 100 + gen(G.fine) + s.cents;
    const from = s.start + gen(G.start) + gen(G.startK) * 32768;
    const to = s.end + gen(G.end) + gen(G.endK) * 32768;
    const loopFrom = s.loopStart + gen(G.loopStart) + gen(G.loopStartK) * 32768;
    const loopTo = s.loopEnd + gen(G.loopEnd) + gen(G.loopEndK) * 32768;
    const looped = (gen(G.loop) & 1) === 1 && loopTo > loopFrom + 1;
    const step = (s.rate / RATE) * 2 ** (cents / 1200);

    const attack = time(gen(G.attack));
    const plateau = attack + time(gen(G.hold)) * 2 ** (((60 - key) * gen(G.keyHold)) / 1200);
    const fall = 100 / Math.max(0.002, time(gen(G.decay)) * 2 ** (((60 - key) * gen(G.keyDecay)) / 1200)); // dB per second
    const floor = Math.min(100, gen(G.sustain) / 10); // dB under the peak
    const release = 100 / Math.max(0.008, time(gen(G.release)));
    const level = 10 ** ((-0.4 * gen(G.attenuation)) / 200) * (vel / 127) ** 2;
    const down = (t: number) => (t < plateau ? 0 : Math.min(floor, (t - plateau) * fall));

    const mod = { a: time(gen(G.mAttack)), h: time(gen(G.mHold)), d: Math.max(0.002, time(gen(G.mDecay))), s: 1 - gen(G.mSustain) / 1000 };
    const envelope = (t: number) => (t < mod.a ? t / mod.a : t < mod.a + mod.h ? 1 : Math.max(mod.s, 1 - (t - mod.a - mod.h) / mod.d));
    const vibrato = { depth: gen(G.vibToPitch), delay: time(gen(G.vibDelay)), hz: 8.176 * 2 ** (gen(G.vibFreq) / 1200) };

    const length = Math.ceil(Math.min(held + 66 / release, looped ? 20 : (to - from) / step / RATE + 0.01) * RATE);
    const out = new Float32Array(length);
    let at = from;
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    let [b0, b1, b2, a1, a2] = [1, 0, 0, 0, 0];
    let speed = step;
    let [gain, slope] = [0, 0];
    const wrap = (j: number) => (looped && j >= loopTo ? j - (loopTo - loopFrom) : j);
    const loud = (t: number) => level * (t < attack ? t / attack : 1) * 10 ** (-(down(Math.min(t, held)) + Math.max(0, t - held) * release) / 20);
    const filtered = gen(G.cutoff) < 13400 || gen(G.envToCutoff) < 0;
    for (let i = 0; i < length; i++) {
      if (i % 32 === 0) {
        const t = i / RATE;
        gain = loud(t);
        slope = (loud(t + 32 / RATE) - gain) / 32;
        const e = envelope(t);
        const wobble = vibrato.depth && t > vibrato.delay ? vibrato.depth * Math.sin(2 * Math.PI * vibrato.hz * (t - vibrato.delay)) : 0;
        speed = step * 2 ** ((gen(G.envToPitch) * e + wobble) / 1200);
        if (filtered) {
          const f = Math.min(18000, 8.176 * 2 ** ((gen(G.cutoff) + gen(G.envToCutoff) * e) / 1200));
          const w = (2 * Math.PI * f) / RATE;
          const alpha = Math.sin(w) / (2 * Math.max(0.6, 10 ** (gen(G.q) / 200)));
          const a0 = 1 + alpha;
          b1 = (1 - Math.cos(w)) / a0; b0 = b2 = b1 / 2;
          a1 = (-2 * Math.cos(w)) / a0; a2 = (1 - alpha) / a0;
        }
      }
      const k = Math.floor(at);
      if (!looped && k >= to - 2) break;
      const f = at - k;
      const p0 = pcm[Math.max(from, k - 1)], p1 = pcm[k], p2 = pcm[wrap(k + 1)], p3 = pcm[wrap(k + 2)];
      let v = p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); // cubic
      if (filtered) { const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; v = y; }
      out[i] = v * gain;
      gain += slope;
      at += speed;
      if (looped) while (at >= loopTo) at -= loopTo - loopFrom;
    }
    return { out, pan: gen(G.pan) / 500 };
  }

  const cache = new Map<string, Sound>();
  /** One note: `held` is how long the key stays down, in seconds. Bank 128 is the percussion. */
  return function note(preset: string, key: number, vel: number, held: number): Sound {
    const id = `${preset}/${key}/${vel}/${held.toFixed(3)}`;
    const known = cache.get(id);
    if (known) return known;
    const p = presets.get(preset);
    if (p === undefined) throw new Error(`no preset ${preset} in ${path}`);
    const inside = (z: Zone) => key >= z.key[0] && key <= z.key[1] && vel >= z.vel[0] && vel <= z.vel[1];
    const voices = zones("p", p).filter(inside).flatMap((pz) =>
      zones("i", pz.gen.get(G.instrument)!).filter(inside).map((iz) => {
        const gen = (op: number) => (iz.gen.get(op) ?? DEFAULTS[op] ?? 0) + (op === G.sample || op === G.loop || op === G.root ? 0 : (pz.gen.get(op) ?? 0));
        return voice(gen, key, vel, held);
      }),
    );
    const length = Math.max(1, ...voices.map((v) => v.out.length));
    const sound = { L: new Float32Array(length), R: new Float32Array(length) };
    for (const { out, pan } of voices) {
      const [l, r] = [Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2];
      for (let i = 0; i < out.length; i++) { sound.L[i] += out[i] * l; sound.R[i] += out[i] * r; }
    }
    cache.set(id, sound);
    return sound;
  };
}
