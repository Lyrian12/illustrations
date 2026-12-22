import { timeline } from "./camera";
import { CUES, ENTER_AT, FPS, OPENING, TYPING, type Cue, type FilmLang } from "./storyboard";

/**
 * The soundtrack, computed like the picture: no samples, only sines, noise and envelopes, placed
 * on the storyboard's cues. Everything is tuned to one pentatonic scale, so any two sounds that
 * happen to overlap still agree. Returns a 16-bit stereo WAV file.
 */
const RATE = 48000;
const SCALE = [0, 2, 4, 7, 9]; // C major pentatonic, in semitones
const note = (n: number) => 261.63 * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

export function soundtrack(lang: FilmLang): Uint8Array {
  const frames = timeline();
  const length = Math.ceil((frames.length / FPS) * RATE);
  const [L, R] = [new Float32Array(length), new Float32Array(length)];
  /** scene time → film time, so a cue stays on its image through the slow motion */
  const film = (scene: number) => (scene <= 0 ? OPENING : frames.findIndex((t) => t >= scene) / FPS);

  let seed = 404; // a fixed seed: the same film sounds the same twice
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

  /** Adds a voice: `f(t, u)` gives the sample `t` seconds in, `u` = 0…1 of its duration. */
  function voice(at: number, duration: number, gain: number, pan: number, f: (t: number, u: number) => number) {
    const start = Math.round(at * RATE);
    const n = Math.round(duration * RATE);
    const [gl, gr] = [Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)];
    for (let i = 0; i < n && start + i < length; i++) {
      // 3 ms in, 10 ms out: a sound that starts or stops at once is a click
      const edge = Math.min(1, i / 144, (n - i) / 480);
      const v = f(i / RATE, i / n) * gain * edge;
      L[start + i] += v * gl;
      R[start + i] += v * gr;
    }
  }

  /** A marimba-like note: a sine, its fourth harmonic that dies faster, a fast decay. */
  const pluck = (at: number, hz: number, gain: number, pan = 0, decay = 7) =>
    voice(at, 5 / decay, gain, pan, (t) => (Math.sin(2 * Math.PI * hz * t) + 0.28 * Math.sin(8 * Math.PI * hz * t) * Math.exp(-t * 28)) * Math.exp(-t * decay));

  /** A tone that slides from one pitch to another. Phase is accumulated, or it would chirp. */
  function slide(at: number, duration: number, from: number, to: number, gain: number, wobble = 0) {
    let phase = 0;
    voice(at, duration, gain, 0, (t, u) => {
      phase += (2 * Math.PI * (from * (to / from) ** u + wobble * Math.sin(2 * Math.PI * 7 * t))) / RATE;
      return Math.sin(phase) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.6;
    });
  }

  /** Filtered noise that swells and dies: air. */
  function air(at: number, duration: number, gain: number, pan = 0) {
    let low = 0;
    voice(at, duration, gain, pan, (_, u) => {
      const open = Math.sin(Math.PI * u);
      low += (noise() - low) * (0.02 + 0.16 * open);
      return low * open ** 2;
    });
  }

  const play: Record<Cue["sound"], (at: number, pitch: number) => void> = {
    tick: (at, p) => { pluck(at, note(10 + (p % 3)), 0.07, -0.1 + 0.04 * p, 38); },
    enter: (at) => { pluck(at, note(0), 0.3, 0, 12); pluck(at + 0.03, note(5), 0.16, 0, 14); },
    draw: (at) => { air(at, 1.4, 0.2); },
    pop: (at, p) => { slide(at, 0.07, 300 + p * 40, 700 + p * 70, 0.2); pluck(at + 0.03, note(5 + p), 0.13, -0.6 + p * 0.2, 14); },
    gulp: (at) => { slide(at, 0.16, 420, 210, 0.16); slide(at + 1.45, 0.45, 520, 540, 0.05, 40); },
    fall: (at) => { slide(at, film(8.49) - at, 1150, 210, 0.13, 6); },
    thud: (at, p) => { slide(at, 0.16, 150, 55, p ? 0.28 : 0.5); air(at, 0.08, 0.3); },
    bonk: (at) => { pluck(at, note(-2), 0.4, 0.4, 9); pluck(at, note(-2) * 2.76, 0.14, 0.4, 13); },
    hop: (at) => { slide(at, 0.35, 260, 820, 0.12); pluck(at + 0.8, note(5), 0.14, 0, 12); },
    whoosh: (at) => { air(at, 0.5, 0.42); },
    plop: (at) => { slide(at, 0.12, 220, 900, 0.2); pluck(at + 0.65, note(3), 0.16, 0.4, 8); pluck(at + 0.85, note(1), 0.16, 0.4, 6); },
    thread: (at) => { for (let i = 0; i < 9; i++) pluck(at + i * 0.18, note(5 + i), 0.09, -0.3 + i * 0.07, 9); },
    stretch: (at) => { slide(at, 0.8, 180, 520, 0.1, 5); },
    snap: (at) => {
      pluck(at, note(-5), 0.4, 0, 4);
      [5, 7, 9, 10, 12, 15].forEach((n, i) => pluck(at + i * 0.045, note(n), 0.17, -0.5 + i * 0.2, 4));
      air(at, 0.35, 0.5);
    },
    wipe: (at) => { air(at, 1.1, 0.5); [0, 5, 7, 9, 10].forEach((n, i) => pluck(at + 0.75 + i * 0.03, note(n), 0.17, -0.4 + i * 0.2, 1.8)); },
  };

  // the keyboard and the return key, on film time: the scene hasn't started
  Array.from(`/${lang}/nope`).forEach((_, i) => play.tick(TYPING.from + i * TYPING.every, i));
  play.enter(ENTER_AT, 0);
  for (const c of CUES) play[c.sound](film(c.at), c.pitch ?? 0);

  // the music: a slow music-box line under the story, and a dance once the 0 is mended
  const beat = 60 / 104;
  const line = [0, 4, 7, 5, 2, 4, 9, 7];
  const quiet: [number, number] = [film(11.6), film(24.8)]; // the family: one little phrase per shot
  for (let i = 0; quiet[0] + i * beat < quiet[1]; i++) {
    pluck(quiet[0] + i * beat, note(line[i % 8]), 0.1, i % 2 ? 0.35 : -0.35, 5);
    if (i % 4 === 0) pluck(quiet[0] + i * beat, note(line[i % 8] % 5 - 5), 0.16, 0, 3.5);
  }
  // the walk: small steps, climbing with the bead, that stop when it stops
  for (let i = 0, t = 2.15; t < 5.7; i++, t += 0.29) pluck(film(t), note([0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6][i % 13]), 0.12, i % 2 ? 0.25 : -0.25, 11);
  const party: [number, number] = [film(26.2), film(29.3)];
  const step = beat / 2;
  for (let i = 0; party[0] + i * step < party[1]; i++) {
    pluck(party[0] + i * step, note(5 + line[(i * 3) % 8]), 0.13, i % 2 ? 0.4 : -0.4, 8);
    if (i % 2 === 0) slide(party[0] + i * step, 0.12, 130, 50, 0.4);
    if (i % 4 === 0) pluck(party[0] + i * step, note([-5, -3, -1, -2][(i / 4) % 4]), 0.24, 0, 4);
  }

  // a soft limiter (tanh), then 16-bit little-endian PCM behind a 44-byte WAV header
  const data = new Uint8Array(44 + length * 4);
  const view = new DataView(data.buffer);
  const text = (at: number, s: string) => Array.from(s).forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + length * 4, true); text(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  text(36, "data"); view.setUint32(40, length * 4, true);
  const fade = RATE * 0.6;
  for (let i = 0; i < length; i++) {
    const out = Math.min(1, (length - i) / fade);
    view.setInt16(44 + i * 4, Math.tanh(L[i] * 1.3) * out * 32000, true);
    view.setInt16(46 + i * 4, Math.tanh(R[i] * 1.3) * out * 32000, true);
  }
  return data;
}
