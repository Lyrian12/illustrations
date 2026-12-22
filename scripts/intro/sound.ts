import { RATE, soundfont } from "./soundfont";
import { clamp, compress, crunch, curve, drive, duck, fade, filter, hz, lay, limit, narrow, random, room, track, wow, type Track } from "./studio";
import { BEATS, DRUMS, KICK, seconds } from "./tempo";
import { shout, take, type Take } from "./voice";

/**
 * The music of the introduction. It is written to sound like a record found in a crate: a boogaloo
 * band (piano, upright bass, congas, bell, hand claps, brass, people shouting) played first, then
 * treated as a sample: a turntable that sways, an old 12-bit sampler, and a modern bass drum on top.
 *
 * Everything is original: the riff, the words, the arrangement. The band is a bank of recorded
 * instruments (SOUNDFONT), the shouts are cut out of spoken recordings (VOICES).
 *
 * Positions are in beats; inside a phrase, in eighths of a bar (2 per beat).
 */
const SOUNDFONT = process.env.SOUNDFONT ?? "/usr/share/sounds/sf2/TimGM6mb.sf2";
const VOICES = process.env.VOICES ?? "/usr/share/sounds/alsa";

// ── the score ────────────────────────────────────────────────────────
type Hit = [eighth: number, notes: number[], length: number];

/** Four bars: Gm, its top note sliding down one step at a time (G F# F E), then Eb7 and D7 to turn round. */
const MONTUNO: Hit[] = [
  [0, [67, 79], 1.6], [2, [70, 74], 0.8], [3, [67, 79], 1.6], [5, [70, 74], 0.9], [7, [66, 78], 1.7],
  [9, [70, 74], 0.9], [11, [65, 77], 1.7], [13, [70, 74], 0.9], [15, [64, 76], 0.9],
  [16, [67, 79], 1.6], [18, [70, 74], 0.8], [19, [67, 79], 1.6], [21, [70, 74], 0.9], [23, [66, 78], 1.7],
  [25, [70, 74], 0.9], [27, [63, 75], 0.9], [29, [66, 72], 0.9], [31, [62, 66, 74], 0.9],
];
/** The upright bass: three hits a bar (3 + 3 + 2). It takes the same steps down as the piano. */
const BASS: [number, number, number][] = [
  [0, 43, 2.6], [3, 38, 2.4], [6, 43, 1.8], [8, 41, 2.6], [11, 36, 2.4], [14, 40, 1.8],
  [16, 43, 2.6], [19, 38, 2.4], [22, 43, 1.8], [24, 39, 2.6], [27, 38, 2.4], [30, 33, 1.8],
];
/** The riff, for four brass players. The voice sings its top line an octave lower. */
const RIFF: Hit[] = [
  [1, [74, 70, 67, 62], 0.8], [2, [77, 74, 70, 65], 0.8], [3, [79, 74, 70, 67], 2.5], [6, [77, 74, 70, 65], 0.7], [7, [74, 70, 66, 62], 0.8],
  [9, [72, 69, 65, 60], 0.8], [10, [74, 70, 65, 62], 1.9], [13, [70, 67, 64, 60], 0.8], [14, [72, 70, 64, 60], 1.4],
  [17, [74, 70, 67, 62], 0.8], [18, [77, 74, 70, 65], 0.8], [19, [79, 74, 70, 67], 2.4], [22, [82, 79, 74, 70], 0.7], [23, [79, 74, 70, 66], 0.8],
  [25, [77, 73, 67, 63], 0.8], [26, [75, 73, 67, 63], 1.8], [28, [74, 72, 66, 62], 0.8], [29, [72, 69, 66, 62], 0.7], [30, [77, 72, 66, 62], 1.5],
];
/** The last two bars climb, a chord at a time. */
const CLIMB: Hit[] = [
  [0, [79, 74, 70, 67], 1.6], [3, [81, 75, 72, 67], 1.6], [6, [82, 77, 74, 70], 1.4], [8, [84, 79, 76, 70], 1.6], [11, [84, 78, 74, 69], 1.6], [14, [86, 81, 78, 72], 1.8],
];
// one bar in eighths, 0–127: how hard each hand hits
const CONGA: [key: number, vel: number][] = [[64, 44], [62, 34], [62, 104], [62, 34], [64, 50], [62, 38], [63, 98], [63, 88]];
const BELL = [104, 0, 84, 40, 100, 0, 86, 46];
const CLAPS = [0, 0, 112, 0, 0, 0, 112, 78]; // 2, 4, and once more
const GUIRO: [key: number, vel: number][] = [[74, 84], [0, 0], [73, 70], [73, 58], [74, 84], [0, 0], [73, 70], [73, 58]];
const MARACAS = [92, 34, 58, 40, 84, 34, 62, 44, 92, 34, 58, 40, 84, 38, 66, 54]; // in sixteenths
const CLAVE = [[2, 4], [0, 3, 6]]; // two beats, then three

export function soundtrack() {
  const length = Math.round(seconds(BEATS) * RATE);
  const [band, shaken, vox, kit, sub, kick, fx, far] = Array.from({ length: 8 }, () => track(length));
  const play = soundfont(SOUNDFONT);
  const rand = random(7);
  const human = () => (rand() - 0.5) * 0.009; // nobody is exactly on time
  const E = seconds(0.5); // an eighth

  const phrase = <T extends [number, ...unknown[]]>(notes: T[], from: number, to: number, each: (at: number, note: T) => void) => {
    for (let start = from; start < to; start += 16) for (const n of notes) if (start + n[0] / 2 < to) each(seconds(start + n[0] / 2), n);
  };
  const bars = (from: number, to: number, each: (bar: number, start: number) => void) => { for (let b = from; b < to; b++) each(b, b * 4); };

  // ── the band ──
  const piano = (from: number, to: number, force = 1) => phrase(MONTUNO, from, to, (at, [n, notes, len]) => {
    const vel = (n % 8 === 0 ? 112 : notes.length === 2 && notes[1] - notes[0] === 12 ? 106 : 90) * force;
    for (const k of notes) for (const [low, v] of [[0, 1], [-12, 0.8]]) lay(band, play("0:0", k + low, Math.round((vel * v) / 4 + rand()) * 4, len * E), at + human(), 0.5, k > 72 ? 0.3 : -0.3);
  });
  const bass = (from: number, to: number, gain = 0.62) => phrase(BASS, from, to, (at, [, k, len]) => lay(band, play("0:32", k, 112, len * E), at + human() * 0.5, gain));
  const congas = (from: number, to: number, gain = 0.4) => bars(from, to, (b, start) => CONGA.forEach(([k, v], i) => {
    const more = b % 2 && i === 3 ? 30 : 0;
    lay(band, play("128:0", k, Math.min(127, v + more + Math.floor(rand() * 3) * 4), 0.3), seconds(start + i / 2) + human(), gain, k === 64 ? 0.35 : 0.1);
  }));
  const bell = (from: number, to: number, gain = 0.2) => bars(from, to, (_, start) => BELL.forEach((v, i) => { if (v) lay(band, play("128:0", 56, v, 0.2), seconds(start + i / 2) + human() * 0.6, gain, -0.35); }));
  const guiro = (from: number, to: number, gain = 0.15) => bars(from, to, (_, start) => GUIRO.forEach(([k, v], i) => { if (v) lay(band, play("128:0", k, v, 0.3), seconds(start + i / 2) + human(), gain, -0.55); }));
  const hands = (from: number, to: number, gain = 0.3) => bars(from, to, (_, start) => CLAPS.forEach((v, i) => {
    if (!v) return;
    for (let k = 0; k < 4; k++) lay(band, play("128:0", 39, v - k * 9, 0.2), seconds(start + i / 2) + human() * 2.4 + k * 0.006, gain * 0.5, -0.6 + k * 0.4); // four people
    lay(far, play("128:0", 39, v, 0.2), seconds(start + i / 2), gain * 0.5);
  }));
  const maracas = (from: number, to: number, gain = 1) => bars(from, to, (_, start) => MARACAS.forEach((v, i) => lay(shaken, play("128:0", i % 4 ? 70 : 69, v, 0.12), seconds(start + i / 4 + (i % 2 ? 0.02 : 0)) + human() * 0.5, gain, 0.55)));
  const clave = (from: number, to: number) => bars(from, to, (b, start) => CLAVE[b % 2].forEach((i) => { lay(band, play("128:0", 75, 104, 0.2), seconds(start + i / 2) + human() * 0.5, 0.2, 0.5); }));
  const brass = (at: number, notes: number[], len: number, vel = 112, gain = 1) => notes.forEach((k, i) => {
    const late = 0.004 * i + human() * 0.4;
    lay(band, play("0:61", k, vel, len * E * 0.92), at + late, 0.36 * gain, -0.4 + i * 0.27);
    if (i === 0) lay(band, play("0:56", k, vel, len * E * 0.92), at + late, 0.34 * gain, 0.15);
    if (i === 3) lay(band, play("0:57", k - 12, vel, len * E * 0.92), at + late, 0.4 * gain, -0.2);
    lay(far, play("0:61", k, vel, len * E * 0.9), at + late, 0.16 * gain);
  });
  /** Brass, piano and bass together. */
  const chord = (beat: number, notes: number[], len: number) => {
    brass(seconds(beat), notes, len, 118);
    for (const k of notes) for (const low of [0, -12]) lay(band, play("0:0", k + low, 108, len * E), seconds(beat) + human() * 0.5, 0.42, k > 74 ? 0.3 : -0.3);
  };
  /** Timbales: a roll that gets louder and lands on the next bar. */
  const fill = (beat: number, beats = 1) => {
    const n = Math.round(beats * 4);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      lay(band, play("128:0", i % 4 === 3 || u > 0.7 ? 66 : 65, Math.round(62 + 62 * u), 0.25), seconds(beat + i / 4) + human() * 0.5, 0.3 + 0.12 * u, 0.4);
      if (u >= 0.5) lay(band, play("128:0", 65, 70, 0.2), seconds(beat + i / 4 + 0.125), 0.2, 0.4);
    }
  };

  // ── the voices ──
  const word = {
    ay: [take(`${VOICES}/Front_Right.wav`, 0.89, 1.09), take(`${VOICES}/Rear_Right.wav`, 0.94, 1.12), take(`${VOICES}/Side_Right.wav`, 0.17, 0.4)],
    yeah: [take(`${VOICES}/Rear_Left.wav`, 0.1, 0.36), take(`${VOICES}/Rear_Right.wav`, 0.15, 0.42), take(`${VOICES}/Rear_Center.wav`, 0.12, 0.38)],
  };
  const inside = { ay: (u: number) => 0.06 + 0.9 * u, yeah: (u: number) => 0.1 + 0.86 * u ** 0.8 };
  /** The attack of a shout, its body, and how it lets go. */
  const mouthed = (x: Float32Array, len: number, open = 0.012, close = 0.09) => x.map((v, i) => {
    const s = i / RATE;
    return Math.tanh(v * 2.1) * clamp(s / open) * clamp((len - s) / close) ** 0.8;
  });
  const people = { ay: [] as Float32Array[], yeah: [] as Float32Array[] };
  for (const w of ["ay", "yeah"] as const) for (let i = 0; i < 9; i++) {
    const t: Take = word[w][i % 3];
    const [top, mouth, len] = [[69, 62, 72, 57, 67, 65, 70, 60, 74][i] + rand() - 0.5, [1.12, 0.86, 1.22, 0.76, 1.05, 0.95, 1.18, 0.82, 1.28][i], 0.36 + rand() * 0.16];
    people[w].push(mouthed(shout(t, len, (u) => top + 1.5 * Math.min(1, u * 6) - (w === "ay" ? 6 : 7) * u ** 1.7, mouth, inside[w]), len));
  }
  /** Everybody at once, more or less. */
  const crowd = (beat: number, w: "ay" | "yeah", gain = 1) => people[w].forEach((x, i) => {
    const at = seconds(beat) + (i === 0 ? 0 : rand() * 0.045);
    lay(vox, x, at, (i === 0 ? 0.17 : 0.1) * gain, i === 0 ? 0 : -0.85 + (i / 8) * 1.7);
    lay(far, x, at, 0.06 * gain, i % 2 ? 0.6 : -0.6);
  });
  /** One voice, singing "ay" on a note, sliding into it. */
  const sing = (beat: number, k: number, eighths: number, gain = 1, mouth = 1.1, to: Track = vox) => {
    const len = Math.max(0.12, eighths * E * 0.94);
    const x = mouthed(shout(word.ay[Math.floor(beat * 2) % 3], len, (u) => k - 1.4 * Math.exp(-u * len * 38) + (u * len > 0.2 ? 0.22 * Math.sin(2 * Math.PI * 5.4 * u * len) : 0), mouth, inside.ay), len, 0.008, 0.05);
    lay(to, x, seconds(beat), 0.24 * gain, 0.12);
    lay(to, shout(word.ay[1], len, () => k - 12.08, mouth * 0.92, inside.ay).map((v, i) => v * clamp((len - i / RATE) / 0.05)), seconds(beat) + 0.011, 0.1 * gain, -0.3); // its shadow, an octave under
    lay(far, x, seconds(beat), 0.09 * gain);
  };
  const melody = (from: number, to: number, gain = 1) => phrase(RIFF, from, to, (at, [, notes, len]) => sing((at / seconds(1)), notes[0] - 12, len, gain));

  // ── what a sampler from 1967 doesn't have ──
  const thump = (beat: number, gain = 1) => {
    const x = new Float32Array(Math.round(0.42 * RATE));
    let phase = 0;
    for (let i = 0; i < x.length; i++) {
      const s = i / RATE;
      phase += (2 * Math.PI * (46 + 120 * Math.exp(-s / 0.016) + 34 * Math.exp(-s / 0.07))) / RATE;
      x[i] = Math.tanh(1.9 * Math.sin(phase) * Math.exp(-s / 0.17)) * clamp((0.42 - s) / 0.05) + (s < 0.004 ? (rand() - 0.5) * 0.7 * (1 - s / 0.004) : 0);
    }
    lay(kick, x, seconds(beat), 0.72 * gain);
  };
  const boom = (beat: number, k: number, eighths: number, gain = 1) => {
    const len = eighths * E;
    const x = new Float32Array(Math.round(len * RATE));
    let phase = 0;
    for (let i = 0; i < x.length; i++) {
      const s = i / RATE;
      phase += (2 * Math.PI * hz(k) * (1 + 0.5 * Math.exp(-s / 0.02))) / RATE;
      x[i] = Math.tanh(1.5 * Math.sin(phase) + 0.25 * Math.sin(2 * phase)) * Math.exp(-s / 0.75) * clamp(s / 0.004) * clamp((len - s) / 0.03);
    }
    lay(sub, x, seconds(beat), 0.4 * gain);
  };
  const snap = (beat: number, gain = 1) => { lay(kit, play("128:25", 39, 118, 0.3), seconds(beat), 0.42 * gain); lay(kit, play("128:0", 39, 110, 0.3), seconds(beat) + 0.004, 0.3 * gain, 0.2); lay(far, play("128:25", 39, 118, 0.3), seconds(beat), 0.22 * gain); };
  const hat = (beat: number, vel: number, open = false) => { if (open) lay(kit, play("128:0", 46, vel, 0.12), seconds(beat), 0.7, 0.3); else lay(kit, play("128:0", 42, vel, 0.05), seconds(beat), 0.4, 0.25); };
  const cymbal = (beat: number, gain = 1) => { lay(kit, play("128:0", 49, 118, 2), seconds(beat), 0.55 * gain, -0.3); lay(kit, play("128:0", 57, 110, 2), seconds(beat), 0.4 * gain, 0.35); };
  const beatbox = (from: number, to: number) => bars(from, to, (b, start) => {
    for (const at of KICK[b % 2]) thump(start + at, at === 0 ? 1 : 0.86);
    snap(start + 1); snap(start + 3);
    for (let i = 0; i < 16; i++) {
      const swing = i % 2 ? 0.018 : 0;
      const roll = b % 2 === 1 && i >= 14;
      if (roll) for (let k = 0; k < 2; k++) hat(start + i / 4 + k / 8, 74 + (i - 14) * 20 + k * 8);
      else hat(start + i / 4 + swing, i % 4 === 2 ? 104 : i % 2 ? 46 : 74);
    }
    hat(start + 2.5, 92, true);
  });
  const low = (from: number, to: number) => phrase(BASS, from, to, (at, [n, k, len]) => { if (n % 8 !== 3) boom(at / seconds(1), k - 12, n % 8 === 0 ? len + 0.4 : len); else boom(at / seconds(1), k, 1.2, 0.6); });

  // ── noises ──
  const breath = (beat: number, beats: number, from: number, to: number, gain: number, peak = 0.6, pan: [number, number] = [0, 0]) => {
    const n = Math.round(seconds(beats) * RATE);
    const x = track(n);
    for (let i = 0; i < n; i++) { x.L[i] = rand() * 2 - 1; x.R[i] = rand() * 2 - 1; }
    const len = n / RATE;
    filter(x, "band", (s) => from * (to / from) ** (s / len), 1.1);
    const side = (u: number) => pan[0] + (pan[1] - pan[0]) * u;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const g = u < peak ? (u / peak) ** 2.2 : ((1 - u) / (1 - peak)) ** 1.6;
      x.L[i] *= g * Math.cos(((side(u) + 1) * Math.PI) / 4); x.R[i] *= g * Math.sin(((side(u) + 1) * Math.PI) / 4);
    }
    lay(fx, x, seconds(beat), gain);
  };
  const click = (beat: number, gain: number, high = 1) => { // a mouse button
    const x = Float32Array.from({ length: 1400 }, (_, i) => {
      const s = i / RATE;
      return (Math.sin(2 * Math.PI * 2300 * high * s) * Math.exp(-s / 0.0016) + (rand() - 0.5) * Math.exp(-s / 0.0011) + 0.6 * Math.sin(2 * Math.PI * 410 * high * s) * Math.exp(-s / 0.005)) * 0.7;
    });
    lay(fx, x, seconds(beat), gain);
    lay(far, x, seconds(beat), gain * 0.35);
  };
  const impact = (beat: number, gain = 1) => {
    const n = Math.round(1.7 * RATE);
    const x = track(n);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const s = i / RATE;
      phase += (2 * Math.PI * (31 + 62 * Math.exp(-s / 0.09))) / RATE;
      const body = Math.sin(phase) * Math.exp(-s / 0.42);
      x.L[i] = body + (rand() - 0.5) * 0.5 * Math.exp(-s / 0.05); x.R[i] = body + (rand() - 0.5) * 0.5 * Math.exp(-s / 0.05);
    }
    lay(fx, filter(x, "low", 2400), seconds(beat), 0.5 * gain);
  };

  // ── the arrangement ──────────────────────────────────────────────────
  // 0 · the needle on the record: a piano behind a wall
  piano(0, 28); piano(32, 38); piano(40, 52); piano(56, 88);
  clave(0, 4); guiro(1, 7); hands(1, 4, 0.24); congas(2, 4, 0.3); fill(15);
  // 16 · the band comes in
  maracas(4, 7); bass(16, 28); congas(4, 7); bell(4, 7); hands(4, 7, 0.34); crowd(16, "yeah", 0.8);
  brass(seconds(19.5), [74, 70, 66, 62], 0.8, 100, 0.8); brass(seconds(20), [79, 74, 70, 67], 1.6, 108, 0.8);
  brass(seconds(25.5), [74, 70, 67, 62], 0.8, 100, 0.8); brass(seconds(26), [77, 74, 70, 65], 1.8, 108, 0.8);
  crowd(22, "ay"); crowd(27, "ay", 0.7);
  for (let i = 0; i < 14; i++) lay(fx, play("0:112", i % 2 ? 91 : 86, 96, 0.05), seconds(19) + i * 0.034, 0.16, i % 2 ? 0.4 : -0.2); // the alarm clock rings
  // 28 · the record is spun back (see below), 30 · hands only
  hands(7, 8, 0.36); crowd(30.5, "ay", 0.8); sing(31, 62, 0.8); sing(31.5, 65, 0.8);
  // 32 · the long zoom: the band behind the wall again, coming nearer; everything speeds up
  bass(32, 38, 0.5); congas(8, 9); bell(8, 9);
  for (let i = 0; i < 12; i++) lay(band, play("128:0", i % 8 === 6 ? 63 : 62, 74 + i * 4, 0.3), seconds(36 + i / 4 * 0.5) + human(), 0.36, 0.1);
  for (const [from, to, every] of [[32, 34, 1], [34, 36, 0.5], [36, 37, 0.25], [37, 38, 0.125]]) for (let b = from; b < to; b += every) lay(kit, play("128:25", 39, Math.round(70 + ((b - 32) / 6) * 56), 0.2), seconds(b), 0.12 + ((b - 32) / 6) * 0.2, 0.1);
  [[32.5, 62], [33.5, 62], [34.5, 65], [35, 62], [35.5, 66], [36, 67], [36.25, 67], [36.5, 67], [36.75, 67], [37, 70], [37.25, 70], [37.5, 70], [37.75, 74]].forEach(([b, k]) => sing(b, k, b < 36 ? 0.8 : 0.45, 0.6 + (b - 32) * 0.07, 1.15));
  breath(33, 5, 260, 7800, 0.34, 0.97);
  lay(fx, play("0:119", 60, 110, 2), seconds(38) - 1.6, 0.3);
  // 38 · click. Nothing. Someone shouts.
  click(38, 0.9); click(38.28, 0.5, 1.25);
  crowd(39, "yeah", 1.25);
  breath(38.5, 1.5, 5200, 180, 0.62, 0.92);
  // 40 · there
  impact(40); cymbal(40); brass(seconds(40), [79, 74, 70, 67], 0.7, 122); crowd(40, "ay", 1.1);
  bass(40, 52, 0.44); congas(10, 14); bell(10, 14); guiro(10, 14); hands(10, 14); maracas(10, 14); beatbox(...DRUMS[0]); low(40, 52);
  phrase(RIFF, 40, 52, (at, [, notes, len]) => brass(at, notes, len, 112, 0.88));
  crowd(43, "yeah", 0.7); crowd(47.5, "ay", 0.9); sing(46.5, 62, 0.8); sing(47, 64, 0.8); crowd(51, "yeah", 0.8);
  // 52 · four lessons, four hits
  [[79, 74, 70, 67], [82, 77, 74, 70], [84, 79, 76, 70], [86, 81, 78, 72]].forEach((notes, i) => { chord(52 + i, notes, 1.1); thump(52 + i); snap(52 + i, 0.8); boom(52 + i, [31, 34, 36, 38][i], 1.4); sing(52 + i + 0.5, notes[0] - 12, 0.7, 0.9); });
  fill(55);
  // 56 · the wide angle: the ground disappears for a bar, the voice stays
  cymbal(56, 0.8); hands(14, 15, 0.36); melody(56, 72); guiro(14, 18); crowd(59.5, "ay", 0.8);
  breath(56, 3.6, 300, 1500, 0.2, 0.55, [-0.7, 0.7]);
  // 60 · step by step
  impact(60, 0.7); maracas(15, 24); beatbox(...DRUMS[1]); low(60, 72); bass(60, 72, 0.44); congas(15, 18); bell(15, 18);
  for (const [b, w] of [[62, "ay"], [66, "yeah"], [70, "ay"]] as const) crowd(b + 1, w, 0.55);
  brass(seconds(63.5), [74, 70, 64, 60], 0.8); brass(seconds(67.5), [79, 74, 70, 66], 0.8); fill(71);
  // 72 · faster: a step on every beat, everybody plays
  cymbal(72); impact(72, 0.6); beatbox(...DRUMS[2]); low(72, 88); bass(72, 88, 0.44); congas(18, 24); bell(18, 24); guiro(18, 24); hands(18, 24);
  phrase(RIFF, 72, 88, (at, [, notes, len]) => brass(at, notes, len, 108, 0.86));
  melody(72, 88, 0.8);
  for (const b of [75, 79, 83]) crowd(b, b === 79 ? "yeah" : "ay", 0.8);
  fill(87);
  // 88 · the whole wall
  cymbal(88); impact(88, 0.8); crowd(88, "yeah"); crowd(91, "ay", 0.8); crowd(94, "ay"); crowd(95, "ay", 1.1);
  for (const [n, notes, len] of CLIMB) { chord(88 + n / 2, notes, len); sing(88 + n / 2, notes[0] - 12, len, 0.8); }
  [31, 33, 34, 36, 38, 26].forEach((k, i) => {
    const at = 88 + [0, 1.5, 3, 4, 5.5, 7][i];
    boom(at, k, i === 5 ? 1.8 : 1.6);
    lay(band, play("0:32", i === 5 ? 38 : k + 12, 112, 1.6 * E), seconds(at), 0.46);
  });
  for (let i = 0; i < 8; i++) lay(kit, play("128:25", 39, 90 + i * 4, 0.2), seconds(94 + i / 4), 0.16 + i * 0.02);
  breath(92, 4, 400, 9000, 0.26, 0.97); fill(94, 2);
  // 96 · the last chord, then the piano again, far behind its wall
  impact(96, 1.1); cymbal(96, 1.1); thump(96); boom(96, 31, 5, 1.1); brass(seconds(96), [81, 76, 74, 70], 1.2, 124, 1.1); crowd(96, "yeah", 1.2);
  for (const k of [43, 55, 62, 67, 70, 74, 76, 81]) lay(band, play("0:0", k, 116, 2.4), seconds(96), 0.5);
  piano(98, 102.5, 0.86); click(101, 0.5); click(101.28, 0.3, 1.25); sing(101.5, 62, 2, 0.5, 1.1, far);

  // ── the record ───────────────────────────────────────────────────────
  filter(band, "high", curve([[0, 190], [seconds(15.5), 150], [seconds(16), 62], [seconds(39), 62], [seconds(40), 105]]));
  drive(band, 1.5);
  // the wall between us and the band: it opens, closes, opens
  const wall = curve([[0, 420], [seconds(8), 1100], [seconds(14), 2600], [seconds(16) - 0.01, 3400], [seconds(16), 7600], [seconds(28), 7600], [seconds(32), 380], [seconds(35), 900], [seconds(38), 9000], [seconds(56) - 0.01, 9000], [seconds(56), 1300], [seconds(60) - 0.05, 5200], [seconds(60), 9000], [seconds(96.9), 9000], [seconds(98), 620], [seconds(BEATS), 420]]);
  filter(band, "low", wall, 0.9);
  narrow(band, 0.55); wow(band, 7); crunch(band, 0.75); compress(band, 0.34, 2.6);
  // spun back: what was just played, in reverse, fast then slower
  const spin = track(Math.round(seconds(1.75) * RATE));
  const heard = [band.L.slice(0, Math.round(seconds(28) * RATE)), band.R.slice(0, Math.round(seconds(28) * RATE))];
  let head = heard[0].length - 2;
  for (let i = 0; i < spin.L.length; i++) {
    const u = i / spin.L.length;
    head -= 0.6 + 5.6 * Math.sin(Math.PI * u ** 0.6) ** 1.5;
    const k = Math.max(1, Math.floor(head));
    spin.L[i] = heard[0][k] * (1 - u ** 6); spin.R[i] = heard[1][k] * (1 - u ** 6);
  }
  lay(band, spin, seconds(28), 1.05);
  // dust
  const dust = track(length);
  for (let i = 0; i < length; i++) { const h = (rand() - 0.5) * 0.02; dust.L[i] = h; dust.R[i] = (rand() - 0.5) * 0.02 * 0.5 + h * 0.5; }
  for (let s = 0; s < seconds(BEATS); s += -Math.log(1 - rand()) / 16) {
    const [g, pan, n] = [0.05 + 0.3 * rand() ** 5, rand() * 1.6 - 0.8, 8 + Math.floor(rand() * 50)];
    lay(dust, Float32Array.from({ length: n }, (_, i) => (rand() - 0.5) * 2 * (1 - i / n)), s, g, pan);
  }
  lay(dust, Float32Array.from({ length: 5000 }, (_, i) => Math.sin(2 * Math.PI * 62 * (i / RATE)) * Math.exp(-i / 900) + (rand() - 0.5) * 0.4 * Math.exp(-i / 160)), 0.05, 0.5); // the needle lands
  filter(filter(dust, "high", 700), "low", 6500);
  const near = curve([[0, 1], [seconds(14), 0.75], [seconds(16), 0.32], [seconds(28), 0.32], [seconds(32), 0.6], [seconds(38), 0.35], [seconds(39.9), 0.9], [seconds(40), 0.16], [seconds(96), 0.16], [seconds(98), 0.8], [seconds(BEATS), 0.9]]);
  fade(dust, near);

  // ── the desk ─────────────────────────────────────────────────────────
  filter(vox, "high", 230); compress(vox, 0.3, 3); crunch(vox, 0.5); filter(vox, "low", 8200);
  filter(far, "high", 320);
  const hall = filter(room(far, 1.5), "low", 5200);
  // the band's own top: the overtones of what is above 2.5 kHz, a little of them
  const top = track(length);
  lay(top, band, 0);
  filter(drive(filter(top, "high", 2500), 9), "high", 5200);
  filter(shaken, "high", 900);
  filter(kit, "high", 180); compress(kit, 0.5, 2);
  duck(band, kick, 0.42); duck(sub, kick, 0.6, 0.07); duck(vox, kick, 0.14); duck(hall, kick, 0.3);
  const out = track(length);
  for (const [t, gain] of [[band, 1.36], [top, 0.028], [shaken, 1.1], [vox, 1.25], [kit, 1.3], [sub, 1], [kick, 0.7], [fx, 0.8], [hall, 1.6], [dust, 0.6]] as const) lay(out, t, 0, gain);
  filter(out, "high", 27);
  compress(out, 0.55, 2, 0.02, 0.2);
  fade(drive(out, 1.12), (s) => LOUDER * clamp(s / 0.02) * clamp((seconds(BEATS) - s) / 0.9) ** 1.5);
  return { mix: limit(out, 0.85), stems: { band, top, shaken, vox, kit, sub, kick, fx, hall, dust } };
}
/** Set so that the whole track measures about -14 LUFS, what video sites play at. */
const LOUDER = 0.62;
