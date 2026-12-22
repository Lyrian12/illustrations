import { toSvgPoint } from "@/components/figures/useSvgDrag";

/**
 * The bead of the 404 page: a small state machine advanced once per frame.
 *
 *   walk  → along the path, until it runs out
 *   edge  → stops, looks down, looks at you, trembles
 *   fall  → thrown off with a little hop; gravity, bounces on the baseline, rolls into the 4
 *   dizzy → its eyes go round
 *   hop   → one arc back to the start of the path
 *
 * The path can change under it: it walks on as soon as there is more of it, waits at the edge while
 * someone holds the end, and once the path is closed it never reaches an edge again.
 *
 * It also runs the baby, whose demonstration has to fit between two falls: while the bead walks, the
 * baby pulls a green thread from the loose end to the join, the gesture that mends the 0.
 *
 * It writes straight to the DOM: 60 updates a second have no business going through React.
 */
type Phase = "walk" | "edge" | "fall" | "dizzy" | "hop";
type Pt = { x: number; y: number };

const R = 9; // the bead's radius
const FLOOR = 172 - R; // resting on the baseline guide
const WALL = 408 - R - 1; // against the last 4's stem
const START: Pt = { x: 288, y: 104 };
const SPEED = 78; // units per second along the path
const GRAVITY = 620;
const BABY_HOME: Pt = { x: 306, y: 18 }; // clear of the bead's fall and of its hop back
const INTRO = 1.9; // seconds: the drawing finishes first

export function startBead(el: { svg: SVGSVGElement; path: SVGPathElement; bead: SVGGElement; wall: SVGGElement; baby: SVGGElement; gap: SVGPathElement }) {
  const body = el.bead.querySelector<SVGGElement>('[data-part="body"]')!;
  const eyes = el.bead.querySelector<SVGGElement>('[data-part="eyes"]')!;
  const pupils = el.bead.querySelectorAll<SVGCircleElement>('[data-part="pupil"]');

  let phase: Phase = "walk";
  let t = 0; // seconds in this phase
  let d = 0; // distance walked along the path
  let p: Pt = { ...START };
  let v: Pt = { x: 0, y: 0 };
  let from: Pt = p;
  let angle = 0; // rolling, in degrees
  let squash = 0; // 1 = flattened, springs back to 0
  let look: Pt = { x: 0, y: 0 };
  let closed = false; // the path is a loop
  let held = false; // someone is holding its end
  let pointer: (Pt & { until: number }) | null = null;

  const enter = (next: Phase) => { phase = next; t = 0; };

  /** Where the eyes want to look, as a vector no longer than 1. */
  function gaze(now: number): Pt {
    if (phase === "dizzy") return { x: Math.cos(t * 11), y: Math.sin(t * 11) };
    if (phase === "fall") return { x: 0.2, y: v.y > 0 ? 0.9 : -0.5 };
    if (phase === "edge") return t < 0.25 ? { x: 1, y: 0.2 } : t < 0.95 ? { x: 0.4, y: 1 } : { x: 0, y: -0.1 };
    if (pointer && now < pointer.until) {
      const l = Math.hypot(pointer.x - p.x, pointer.y - p.y) || 1;
      return { x: (pointer.x - p.x) / l, y: (pointer.y - p.y) / l };
    }
    if (phase === "hop") return { x: -0.8, y: t < 0.3 ? -0.6 : 0.6 };
    const ahead = el.path.getPointAtLength(d + 6);
    const l = Math.hypot(ahead.x - p.x, ahead.y - p.y);
    return l > 0.1 ? { x: (ahead.x - p.x) / l, y: (ahead.y - p.y) / l } : look;
  }

  function step(dt: number) {
    t += dt;
    const total = el.path.getTotalLength();
    if (phase === "walk") {
      d += SPEED * (closed ? 1.7 : 1) * dt; // relieved, it runs
      if (closed) d %= total;
      else if (d >= total) { d = total; enter("edge"); }
      p = el.path.getPointAtLength(d);
    } else if (phase === "edge") {
      if (closed || total > d + 1) enter("walk"); // there is more path
      d = Math.min(d, total);
      p = el.path.getPointAtLength(d);
      if (held) t = Math.min(t, 1); // it waits and watches
      if (t > 1.35) p = { x: p.x + Math.sin(t * 70) * 0.7, y: p.y }; // trembling
      if (t > 1.9) { v = { x: 88, y: -110 }; enter("fall"); }
    } else if (phase === "fall") {
      v.y += GRAVITY * dt;
      p = { x: p.x + v.x * dt, y: p.y + v.y * dt };
      if (p.y > FLOOR) {
        p.y = FLOOR;
        if (v.y > 60) squash = Math.min(1, v.y / 380);
        v.y = v.y > 60 ? -v.y * 0.42 : 0;
      }
      if (v.x > 0) angle += ((v.x * dt) / R) * 57.3;
      if (p.x > WALL) {
        p.x = WALL;
        v.x = 0;
        angle %= 360;
        squash = 0.5;
        el.wall.animate(
          [0, 3.5, -2.2, 1.2, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
          { duration: 520, easing: "ease-out" },
        );
      }
      if (v.x === 0 && v.y === 0 && p.y === FLOOR) enter("dizzy");
    } else if (phase === "dizzy") {
      angle += (360 * Math.round(angle / 360) - angle) * Math.min(1, dt * 7); // back on its feet
      if (t > 1.2) { angle = 0; squash = 0.7; from = p; enter("hop"); }
    } else {
      const u = Math.min(1, t / 0.8);
      p = { x: from.x + (START.x - from.x) * u, y: from.y + (START.y - from.y) * u - 4 * 62 * u * (1 - u) };
      if (u === 1) { d = 0; squash = 0.6; enter("walk"); }
    }
    squash *= Math.exp(-dt * 9);
  }

  function draw(now: number, dt: number) {
    const g = gaze(now);
    const ease = Math.min(1, dt * 14);
    look = { x: look.x + (g.x - look.x) * ease, y: look.y + (g.y - look.y) * ease };
    // squashed against whatever is under it: flatter, wider, feet in place
    el.bead.setAttribute("transform", `translate(${p.x.toFixed(2)} ${(p.y + squash * R * 0.35).toFixed(2)}) scale(${1 + squash * 0.3} ${1 - squash * 0.35})`);
    body.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    const blink = now % 3.4 < 0.11 && phase !== "fall" ? 0.1 : 1;
    const wide = phase === "fall" ? 1.25 : 1;
    eyes.setAttribute("transform", `scale(${wide} ${wide * blink})`);
    for (const pupil of pupils) {
      pupil.setAttribute("cx", (look.x * 1.3).toFixed(2));
      pupil.setAttribute("cy", (look.y * 1.3).toFixed(2));
    }
  }

  /**
   * The baby, `u` of the way through pulling the thread (0 → 1), or at home when u is null.
   * It floats 17 units outside the curve and moves there smoothly.
   */
  let baby: Pt = { ...BABY_HOME };
  const gapLength = el.gap.getTotalLength();
  function drawBaby(u: number | null, now: number, ease: number) {
    let goal = { x: BABY_HOME.x, y: BABY_HOME.y + Math.sin(now * 1.7) * 2.5 };
    if (u !== null) {
      const at = el.gap.getPointAtLength(u * gapLength);
      const n = { x: (at.x - 240) / 48 ** 2, y: (at.y - 104) / 68 ** 2 }; // the ellipse's normal
      const l = Math.hypot(n.x, n.y);
      goal = { x: at.x + (n.x / l) * 17, y: at.y + (n.y / l) * 17 };
    }
    baby = { x: baby.x + (goal.x - baby.x) * ease, y: baby.y + (goal.y - baby.y) * ease };
    el.baby.setAttribute("transform", `translate(${baby.x.toFixed(2)} ${baby.y.toFixed(2)})`);
    el.gap.setAttribute("stroke-dasharray", `${((u ?? 0) * gapLength).toFixed(2)} 200`);
    el.gap.style.opacity = u ? "1" : "0";
  }

  /** Fly to the loose end, pull for 1.6 s, stay a moment at the join, let go. */
  function demonstration(): number | null {
    if (phase !== "walk" || closed || held || t < 0.3 || t > 3.3) return null;
    const u = Math.min(1, Math.max(0, (t - 0.9) / 1.6));
    return u * u * (3 - 2 * u);
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const sit = () => {
      p = el.path.getPointAtLength(el.path.getTotalLength());
      look = { x: closed ? 0 : 0.4, y: closed ? 0 : 1 };
      phase = "edge";
      draw(1, 0);
      drawBaby(closed ? null : 1, 0, 1); // the end of the gesture, held
    };
    sit();
    return { stop() {}, hold() {}, pathChanged: sit, close(is: boolean) { closed = is; sit(); } };
  }

  const onPointer = (e: PointerEvent) => {
    const at = toSvgPoint(el.svg, e);
    if (at) pointer = { ...at, until: performance.now() / 1000 + 1.5 };
  };
  addEventListener("pointermove", onPointer);

  let raf = 0;
  let last = performance.now() / 1000;
  const begin = last + INTRO;
  const frame = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.04, now - last); // a tab coming back must not jump ahead
    last = now;
    if (now > begin) step(dt);
    draw(now, dt);
    drawBaby(demonstration(), now, Math.min(1, dt * 9));
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onPointer);
    },
    /** Someone took hold of the loose end, or let go of it. */
    hold(is: boolean) { held = is; },
    /** The path was closed into a loop, or broken again. */
    close(is: boolean) { closed = is; squash = is ? 0.8 : squash; },
    pathChanged() {}, // measured every frame anyway
  };
}
