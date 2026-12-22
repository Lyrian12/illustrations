import { OPENING, FPS, SCENE_END, SHOTS, SPEED, type Shot } from "./storyboard";

/** Pure maths shared by the renderer, the soundtrack and the lesson's figure. No DOM in here. */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => u * u * (3 - 2 * u);

export const EASE: Record<NonNullable<Shot["ease"]>, (u: number) => number> = {
  soft: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2), // slow, fast, slow
  drift: (u) => u, // constant: the camera is never quite still
  whip: (u) => (u < 0.5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2), // almost all of the move in the middle
  punch: (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, // goes a little too far, comes back
};

/** Scene seconds per film second at scene time `t`. */
export function speedAt(t: number) {
  const i = SPEED.findIndex(([at]) => at > t);
  if (i < 0) return SPEED[SPEED.length - 1][1];
  const [a, b] = [SPEED[i - 1], SPEED[i]];
  return a[1] + (b[1] - a[1]) * smooth((t - a[0]) / (b[0] - a[0]));
}

/** The scene time of every frame of the film; frames of the opening are at 0. */
export function timeline() {
  const frames: number[] = [];
  let scene = 0;
  for (let i = 0; scene < SCENE_END; i++) {
    if (i / FPS >= OPENING) scene += speedAt(scene) / FPS;
    frames.push(scene);
  }
  return frames;
}

export type Frame = { x: number; y: number; w: number };

/**
 * What the camera frames at scene time `t`, given where the bead is. Zoom is interpolated on its
 * logarithm: going from 500 to 250 must feel like going from 250 to 125.
 */
export function cameraAt(t: number, bead: { x: number; y: number }): Frame {
  const place = (s: Shot): Frame => {
    const f = s.follow ?? 0;
    return { x: s.x + bead.x * f, y: s.y + bead.y * f, w: s.w };
  };
  let frame = place(SHOTS[0]);
  for (const s of SHOTS.slice(1)) {
    const start = s.at - s.move;
    if (t <= start) break;
    const u = EASE[s.ease ?? "soft"](clamp((t - start) / s.move));
    const to = place(s);
    frame = {
      x: frame.x + (to.x - frame.x) * u,
      y: frame.y + (to.y - frame.y) * u,
      w: Math.exp(Math.log(frame.w) + (Math.log(to.w) - Math.log(frame.w)) * u),
    };
  }
  return frame;
}

export { clamp, smooth };
