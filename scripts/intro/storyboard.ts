import type { Ease } from "./camera";

/** The film, shot by shot. Every time is a beat (tempo.ts), every place is something on the page. */

export type Lang = "fr" | "en";

/** A stop of the camera. `at` is the beat it arrives on, `w` how many page pixels fill the frame's width. */
export type Cue = {
  at: number;
  on: string;
  w: number;
  dx?: number; // beside it, in page pixels
  dy?: number;
  move?: number; // the beats the move takes
  ease?: Ease;
  push?: number; // and then it goes on: closing in by so much a beat…
  pan?: [number, number]; // …or sliding, in page pixels a beat
  tilt?: [number, number, number]; // leaning: around the horizontal, the vertical, the line of sight
  lens?: number; // under 1000, a wide angle
};

export type Shot = {
  name: string;
  from: number;
  to: number;
  page: string;
  camera: Cue[];
  /** What time it is for a drawing, in its own seconds, on some beats. After the last one it goes on, or holds. */
  clocks?: { on: string; keys: [number, number][]; hold?: boolean }[];
  /** `dx`, `dy`: beside it on the screen, however large it has become. */
  hand?: { at: number; on: string; dx?: number; dy?: number; down?: boolean; out?: boolean }[];
  age?: number; // seconds the page has already lived
  /** The beats the steps of the lesson come on, and which ones. "figure" is then the drawing of the one shown. */
  steps?: { at: number; step: number }[];
};

export const SHOTS: Shot[] = [];
