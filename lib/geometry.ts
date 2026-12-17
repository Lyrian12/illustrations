/**
 * Tiny geometry helpers for figures. Everything works in viewBox units.
 * Used to measure paths (so things can move at a constant speed) and to
 * find where a point is at a given distance along a path.
 */
export type Pt = { x: number; y: number };

export type Seg =
  | { type: "L"; to: Pt }
  | { type: "C"; c1: Pt; c2: Pt; to: Pt };

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const round = (n: number, digits = 3) => +n.toFixed(digits);

/** Point on a cubic Bézier at t ∈ [0, 1]. */
export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
}

/** Point at angle `a` (radians) on a circle of radius `r` around the origin. SVG's y points down, so angles grow clockwise. */
export const polar = (r: number, a: number): Pt => ({ x: r * Math.cos(a), y: r * Math.sin(a) });

/**
 * Flatten a path (start point + segments) into a polyline, then measure it.
 * Returns the total length and `at(distance)` → point at that distance along the path.
 * 64 samples per curve is far more precision than a figure needs.
 */
export function measure(start: Pt, segs: Seg[], samplesPerCurve = 64) {
  const pts: Pt[] = [start];
  let cur = start;
  for (const s of segs) {
    if (s.type === "L") pts.push(s.to);
    else for (let i = 1; i <= samplesPerCurve; i++) pts.push(cubic(cur, s.c1, s.c2, s.to, i / samplesPerCurve));
    cur = s.to;
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const length = cum[cum.length - 1];

  const at = (d: number): Pt => {
    const dist = clamp(d, 0, length);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dist) i++;
    const t = (dist - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return { x: lerp(pts[i - 1].x, pts[i].x, t), y: lerp(pts[i - 1].y, pts[i].y, t) };
  };
  return { length, at };
}
