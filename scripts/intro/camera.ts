import { clamp, EASE as MOVES, smooth } from "../film/camera";

/** Pure maths: where the camera is on a given beat. No DOM in here. */

export const EASE = {
  ...MOVES, // soft, drift, whip, punch: the first film's
  land: (u: number) => 1 - (1 - u) ** 4, // already there, almost
  leave: (u: number) => u ** 3, // hesitates, then goes
  dive: (u: number) => 0.12 * u + 0.88 * u ** 2.6, // faster and faster
};
export type Ease = keyof typeof EASE;

/** The camera looks straight at the page point (x, y); `w` page pixels fill the frame's width. */
export type View = { x: number; y: number; w: number; rx: number; ry: number; rz: number; lens: number };

/** A stop of the camera: it is there on beat `at`, after a move of `move` beats. */
export type Stop = View & {
  at: number;
  move: number;
  ease: Ease;
  push: number; // once there, goes on closing in: 0.02 is 2 % a beat
  pan: [number, number]; // and sliding, in page pixels a beat
};

/**
 * Between two views. The zoom is interpolated on its logarithm, so that it feels even, and the place
 * keeps its position on the screen rather than on the page: seen from the wide view, the target
 * of a zoom goes straight to the middle of the frame instead of leaving it on the way.
 */
export function mix(a: View, b: View, u: number): View {
  const w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * u);
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const place = b.w < a.w
    ? { x: b.x - (dx / a.w) * (1 - u) * w, y: b.y - (dy / a.w) * (1 - u) * w }
    : { x: a.x + (dx / b.w) * u * w, y: a.y + (dy / b.w) * u * w };
  const to = (p: number, q: number) => p + (q - p) * u;
  return { ...place, w, rx: to(a.rx, b.rx), ry: to(a.ry, b.ry), rz: to(a.rz, b.rz), lens: 1 / to(1 / a.lens, 1 / b.lens) };
}

/** What the camera sees on `beat`. */
export function viewAt(stops: Stop[], beat: number): View {
  const drift = (s: Stop): View => {
    const since = Math.max(0, beat - s.at);
    return { ...s, x: s.x + s.pan[0] * since, y: s.y + s.pan[1] * since, w: s.w * Math.exp(-s.push * since) };
  };
  let view = drift(stops[0]);
  for (const s of stops.slice(1)) {
    const start = s.at - s.move;
    if (beat <= start) break;
    view = mix(view, drift(s), EASE[s.ease](clamp((beat - start) / s.move)));
  }
  return view;
}

/** A value that goes through [beat, value] points, in straight lines. */
export function through(points: [number, number][], beat: number) {
  const i = points.findIndex(([at]) => at > beat);
  if (i < 0) return points[points.length - 1][1];
  if (i === 0) return points[0][1];
  const [[a, p], [b, q]] = [points[i - 1], points[i]];
  return p + ((q - p) * (beat - a)) / (b - a);
}

/** A smooth way through points, each at its beat. */
export function way(points: [number, number, number][], beat: number) {
  const next = points.findIndex(([at]) => at > beat);
  const i = clamp((next < 0 ? points.length : next) - 1, 0, points.length - 2);
  const [p, q] = [points[i], points[i + 1]];
  const [before, after] = [points[i - 1] ?? p, points[i + 2] ?? q];
  const u = clamp((beat - p[0]) / (q[0] - p[0]));
  const along = (k: 1 | 2) => {
    const [m, n] = [(q[k] - before[k]) / 2, (after[k] - p[k]) / 2];
    return (2 * u ** 3 - 3 * u ** 2 + 1) * p[k] + (u ** 3 - 2 * u ** 2 + u) * m + (3 * u ** 2 - 2 * u ** 3) * q[k] + (u ** 3 - u ** 2) * n;
  };
  return { x: along(1), y: along(2) };
}

export { clamp, smooth };
