import type { Ease } from "./camera";

/** The film, shot by shot. Every time is a beat (tempo.ts), every place is something on the page. */

export type Lang = "fr" | "en";
export const HOST = "illustrationsgallery.vercel.app";
/** The beat whose picture is shown before the film plays. */
export const POSTER = 103;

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

const slot = (n: number) => `.hero-slot[data-slot="${n}"]`;
const step = (n: number) => `.step:nth-of-type(${n})`;
const system = (n: number) => `.system[data-step="${n}"]`;

const EXPLORE = ".site-header a.button--primary";

/** The lessons that share the frame, one more on each hit. */
export const FOUR = [14, 12, 18, 11];

/** The record is spun back: what was shown from `back` to `from` goes by in reverse. */
export const REWIND = { from: 28, to: 29.75, back: 13.5 };

export const SHOTS: Shot[] = [
  {
    name: "landing", from: 0, to: 40, page: "",
    camera: [
      { at: 0, on: slot(1), w: 250, push: -0.12 },
      { at: 2, on: slot(2), w: 470, move: 0.5, ease: "whip", push: 0.03 },
      { at: 4, on: slot(3), w: 470, move: 0.5, ease: "whip", push: 0.03 },
      { at: 6, on: slot(4), w: 470, move: 0.5, ease: "whip", push: 0.03 },
      { at: 8.75, on: ".hero", dy: -32, w: 1440, move: 1.75, push: 0.008 },
      { at: 16, on: step(1), w: 1200, move: 0.8, ease: "whip", push: 0.03 },
      { at: 19, on: system(1), w: 660, move: 0.7, ease: "punch" },
      { at: 20, on: step(2), w: 1200, move: 0.5, ease: "whip", push: 0.03 },
      { at: 22.5, on: system(2), w: 760, move: 1.2, push: 0.02 },
      { at: 24, on: step(3), w: 1200, move: 0.5, ease: "whip", push: 0.03 },
      { at: 27, on: system(3), w: 760, move: 1.5, push: 0.03 },
      // after the rewind
      { at: 38, on: EXPLORE, w: 80, move: 6, ease: "soft" },
      { at: 40, on: "o", w: 0.9, move: 1.72, ease: "dive" },
    ],
    clocks: [
      { on: slot(1), keys: [[0, 0.35], [2, 1.65]] },
      { on: slot(2), keys: [[1.8, 0.6], [4, 3]] },
      { on: slot(3), keys: [[3.8, 0.7], [6, 3]] },
      { on: slot(4), keys: [[5.8, 8.1], [8, 9.9], [8.6, 10.2], [8.61, 4.4]] }, // before it leaves, back to where it is at rest
      { on: ".site-header .logo", keys: [[8, 0]] },
      { on: system(1), keys: [[16, 2.4], [18.5, 6.4], [19, 8.4]] },
      { on: system(2), keys: [[20, 0.9], [23, 3.2]] },
      { on: system(3), keys: [[24, 1.2], [28, 6.5]] },
    ],
    hand: [
      { at: 30.25, on: EXPLORE, dx: -340, dy: 900 },
      { at: 33, on: EXPLORE, dx: -300, dy: 420 },
      { at: 37.4, on: EXPLORE, dx: 170, dy: 90 },
      { at: 38, on: EXPLORE, dx: 170, dy: 90, down: true },
      { at: 38.28, on: EXPLORE, dx: 170, dy: 90, out: true },
    ],
  },
  {
    name: "lessons", from: 40, to: 52, page: "/lessons",
    camera: [
      { at: 40, on: "opening", w: 1440, push: 0.02 },
      { at: 44, on: "part 1", w: 1360, move: 0.6, ease: "whip", tilt: [28, 0, -5], pan: [0, 90] },
      { at: 46, on: "part 2", w: 1360, move: 0.6, ease: "whip", tilt: [28, 0, 5], pan: [0, 90] },
      { at: 48, on: "part 3", w: 1360, move: 0.6, ease: "whip", tilt: [28, 0, -5], pan: [0, 90] },
      { at: 50, on: "part 4", w: 1360, move: 0.6, ease: "whip", tilt: [20, 0, 0], pan: [0, 40] },
    ],
  },
  {
    name: "four", from: 52, to: 56, page: "/lessons", age: 4,
    camera: [
      { at: 52, on: "frame", w: 1920 },
      { at: 56, on: "panel 4", w: 1061, move: 0.6, ease: "leave" }, // the wheels where the next shot finds them
    ],
    clocks: [{ on: ".panel:nth-child(4) svg", keys: [[52, 0]] }],
  },
  {
    name: "flight", from: 56, to: 60, page: "/lessons/11-gears",
    clocks: [{ on: ".band--opening svg", keys: [[52, 0]] }],
    camera: [
      { at: 56, on: "opening figure", w: 700 },
      { at: 57.4, on: "opening", w: 1720, move: 1.4, tilt: [-46, 0, 0], lens: 900 },
      { at: 60, on: "last figure", dx: -330, w: 1720, move: 2.6, ease: "leave", tilt: [-46, 0, 0], lens: 900 },
    ],
  },
  {
    name: "gears", from: 60, to: 72, page: "/lessons/11-gears",
    steps: [60, 62, 64, 66, 68, 70].map((at, i) => ({ at, step: i + 1 })),
    camera: [
      { at: 60, on: "figure", dx: -330, dy: 70, w: 1440, push: 0.016 },
      { at: 66, on: "figure", w: 800, move: 0.5, ease: "whip", push: 0.03 },
    ],
  },
  {
    name: "copies", from: 72, to: 76, page: "/lessons/04-copies-spreading",
    steps: [1, 2, 3, 5].map((step, i) => ({ at: 72 + i, step })),
    camera: [
      { at: 72, on: "figure", w: 860, tilt: [8, -32, 0], lens: 900 },
      { at: 76, on: "figure", w: 720, move: 4, ease: "drift", tilt: [2, -12, 0], lens: 900 },
    ],
    clocks: [{ on: 'svg[data-step="5"]', keys: [[75, 0.4], [75.95, 3.1]] }],
  },
  {
    name: "epicycles", from: 76, to: 82, page: "/lessons/17-epicycles",
    steps: [1, 2, 3, 4, 5, 6].map((step, i) => ({ at: 76 + i, step })),
    camera: [
      { at: 76, on: "figure", dx: -100, w: 620, tilt: [6, 36, 0], lens: 900 },
      { at: 82, on: "figure", dx: -30, dy: 24, w: 800, move: 6, ease: "drift", tilt: [4, 14, 0], lens: 900 },
    ],
  },
  {
    name: "visibility", from: 82, to: 88, page: "/lessons/18-visibility",
    steps: [82, 83, 84, 85, 85.5, 86].map((at, i) => ({ at, step: i + 1 })),
    camera: [
      { at: 82, on: "figure", w: 760, tilt: [38, 0, -8], lens: 900 },
      { at: 86, on: "figure", w: 700, move: 4, ease: "drift", tilt: [20, 0, 4], lens: 900 },
      { at: 88, on: "figure", w: 660, move: 2, ease: "drift" },
    ],
    hand: [
      { at: 85.8, on: "light", dx: 420, dy: 420 },
      { at: 86.45, on: "light", down: true },
      { at: 88, on: "light", down: true },
    ],
  },
  {
    name: "wall", from: 88, to: 96, page: "/lessons", age: 6,
    camera: [
      { at: 88, on: "cell 11", w: 620, push: -0.02 },
      { at: 89.5, on: "cell 11", w: 1000, move: 0.5, ease: "punch", push: -0.02 },
      { at: 91, on: "cell 11", w: 1450, move: 0.5, ease: "punch", push: -0.02 },
      { at: 92, on: "cell 11", w: 1900, move: 0.5, ease: "punch", push: -0.02 },
      { at: 93.5, on: "cell 11", w: 2500, move: 0.5, ease: "punch", push: -0.02 },
      { at: 95, on: "cell 11", w: 3150, move: 0.5, ease: "punch", push: -0.012 },
    ],
  },
  {
    name: "end", from: 96, to: 104, page: "", camera: [{ at: 96, on: "frame", w: 1920 }],
    clocks: [
      { on: ".end .logo-nib", keys: [[96, 1.2]] }, // already traced: it is the last hit
      { on: ".end .logo-drop", keys: [[96.4, 1], [97, 1.5]] },
      { on: ".end .logo-word", keys: [[97.4, 1.35], [99.3, 2.6]] },
    ],
    hand: [
      { at: 99.7, on: "link", dx: 520, dy: 260 },
      { at: 100.8, on: "link", dx: 222, dy: 14 }, // at the edge: the address stays readable
      { at: 101, on: "link", dx: 222, dy: 14, down: true },
      { at: 101.28, on: "link", dx: 222, dy: 14 },
    ],
  },
];
