import { forward, now, settle } from "./time"; // first: it runs before the page does
import { ACTS, type Act } from "./acts";
import { clamp, smooth, through, viewAt, type Stop, type View } from "./camera";
import { css, project, spot } from "./page";
import { SIZE } from "./size";
import { SHOTS, type Cue, type Lang, type Shot } from "./storyboard";
import { BEAT, DRUMS, FPS, KICK, seconds } from "./tempo";

/**
 * The film set. Runs inside the pages of the site, before any of their own scripts (render.ts
 * injects it), and in the pages these pages hold.
 *
 *   1  takes over time (time.ts), pauses every animation and places it by hand
 *   2  puts the page in front of a camera, which can also lean over it
 *   3  lets each shot add what it needs (acts.ts): words that rise, a hand, a wall of lessons
 *
 * A picture is asked for by its beat, not by its number: between two images there are others, and
 * averaging a few of them is what gives the fast moves their blur.
 */

// ── 1 · the drawings ─────────────────────────────────────────────────
// The scripts of the page have their clock (time.ts). The drawings have the storyboard's, which says
// what time it is for each of them, and can go backwards.
let clocks: { el: Element; at: (beat: number) => number }[] = [];
const played = new Map<Animation, { clock?: (beat: number) => number; born: number }>();
let smil: { svg: SVGSVGElement; clock?: (beat: number) => number }[] = [];
const clockOf = (el: Element | null) => clocks.findLast((c) => c.el.contains(el))?.at;

function placeAnimations(beat: number) {
  for (const a of document.getAnimations()) {
    if (played.has(a) || a.timeline !== document.timeline) continue; // tied to the scroll: nobody scrolls here
    played.set(a, { clock: clockOf((a.effect as KeyframeEffect).target), born: now });
    a.pause();
  }
  for (const [a, { clock, born }] of played) {
    if (a.playState === "idle") played.delete(a); // the page took it back
    else a.currentTime = Math.max(0, clock ? clock(beat) * 1000 : now - born);
  }
  for (const { svg, clock } of smil) svg.setCurrentTime(Math.max(0, clock ? clock(beat) : now / 1000));
}

// ── 2 · the camera ───────────────────────────────────────────────────
const { width: W, height: H } = SIZE;
const LENS = 1500; // how far the eye is from the page, in screen pixels: under 1000 is a wide angle
let shot: Shot;
let act: Act;
let world: HTMLElement;
let stops: Stop[] = [];

const placed = (c: Cue): Stop => {
  const at = spot(c.on);
  const [rx, ry, rz] = c.tilt ?? [0, 0, 0];
  return {
    x: at.x + (c.dx ?? 0), y: at.y + (c.dy ?? 0), w: c.w, rx, ry, rz, lens: c.lens ?? LENS,
    at: c.at, move: c.move ?? 0, ease: c.ease ?? "soft", push: c.push ?? 0, pan: c.pan ?? [0, 0],
  };
};

/** From the page to the screen. */
function matrix(v: View) {
  const m = new DOMMatrix().translate(W / 2, H / 2);
  const eye = new DOMMatrix();
  eye.m34 = -1 / v.lens;
  m.multiplySelf(eye).rotateAxisAngleSelf(1, 0, 0, v.rx).rotateAxisAngleSelf(0, 1, 0, v.ry).rotateAxisAngleSelf(0, 0, 1, v.rz);
  const zoom = W / v.w;
  return m.scaleSelf(zoom, zoom, 1).translateSelf(-v.x, -v.y);
}
const kicks = DRUMS.flatMap(([from, to]) => Array.from({ length: to - from }, (_, i) => from + i).flatMap((bar) => KICK[bar % 2].map((k) => bar * 4 + k)));
/** The whole frame nods with the bass drum. */
function nod(beat: number) {
  const last = kicks.findLast((k) => k <= beat);
  return last === undefined ? 1 : 1 - 0.022 * Math.exp(-(beat - last) * 5.5);
}

function view(beat: number): View {
  const v = act.camera?.(beat, stops) ?? viewAt(stops, beat);
  const shown = shot.steps?.findLast((s) => s.at <= beat) ?? shot.steps?.[0]; // from step to step, the same framing
  const on = shown ? spot(`figure ${shown.step}`) : { x: 0, y: 0 };
  return { ...v, x: v.x + on.x, y: v.y + on.y, w: v.w * nod(beat) };
}

/** How far the picture slides between two images, in pixels, where it slides most. */
function speed(beat: number) {
  const [a, b] = [view(beat), view(beat + 1 / BEAT)];
  const [from, to] = [matrix(a), matrix(b)];
  let most = 0;
  for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
    const [x, y] = [a.x + u * a.w, a.y + (v * a.w * H) / W];
    const [p, q] = [project(from, x, y), project(to, x, y)];
    if (p.w > 0.2 && q.w > 0.2) most = Math.max(most, Math.hypot(p.x - q.x, p.y - q.y));
  }
  return { slide: most, leaning: Math.abs(a.rx) + Math.abs(a.ry) > 0.05 };
}

// ── 3 · one picture ──────────────────────────────────────────────────
const CSS = `
  html, body { overflow: hidden !important; }
  *, ::before, ::after { transition: none !important; }
  #world { position: absolute; left: 0; top: 0; width: ${W}px; transform-origin: 0 0; }
  #over { position: fixed; inset: 0; z-index: 50; pointer-events: none; overflow: hidden; font-family: var(--font-allo), sans-serif; color: var(--text-primary); }
  nextjs-portal { display: none !important; }
  /* a blurred glass is a blur of 300 pixels once enlarged twenty times */
  .site-header { background: var(--background-primary) !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
  .hand { position: absolute; left: 0; top: 0; transform-origin: 23px 12px; }
  .word { display: inline-block; overflow: hidden; vertical-align: top; margin-block: -0.12em -0.2em; padding-block: 0.12em 0.2em; }
  .word > i { display: inline-block; font-style: normal; }
`;
let over: HTMLElement;
let hand: HTMLElement | null = null;

const ready = () => document.readyState === "complete" && document.fonts.status === "loaded" && !!document.querySelector("main");

async function build(name: string, lang: Lang) {
  shot = SHOTS.find((s) => s.name === name)!;
  act = ACTS[name] ?? {};
  css(CSS);
  world = document.createElement("div");
  world.id = "world";
  world.append(...document.body.childNodes); // moved, not copied: React keeps its nodes and its handlers
  over = document.createElement("div");
  over.id = "over";
  document.body.append(world, over);

  await act.set?.({ lang, world, over });
  await settle();
  stops = shot.camera.map(placed);
  shot.hand?.forEach((c) => spot(c.on));
  const written = [{ on: ".site-header .logo", keys: [[0, 10]] as [number, number][] }]; // the logo writes itself on every page: once is enough
  clocks = [...written, ...(shot.clocks ?? [])].flatMap((c: NonNullable<Shot["clocks"]>[number]) => {
    const [last] = c.keys[c.keys.length - 1]; // from there on, at the speed of the page
    const at = (beat: number) => through(c.keys, beat) + (c.hold ? 0 : Math.max(0, seconds(beat - last)));
    return [...document.querySelectorAll(c.on)].map((el) => ({ el, at }));
  });
  smil = [...document.querySelectorAll<SVGSVGElement>("svg")].filter((svg) => svg.querySelector("animate, animateMotion, animateTransform, set")).map((svg) => ({ svg, clock: clockOf(svg) }));
  for (const { svg } of smil) svg.pauseAnimations();
  if (shot.hand) {
    hand = document.createElement("div");
    hand.className = "hand";
    hand.innerHTML = `<svg width="112" height="112" viewBox="0 0 24 24"><path d="M5 2.5L19 13.2L12.4 14.1L9 20.2Z" fill="#080808" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    over.append(hand);
  }
  for (let t = 0; t < (shot.age ?? 0); t += 0.05) { forward(t * 1000); await settle(); }
}

/** The hand goes from cue to cue on the screen, whatever the page does under it. */
function point(beat: number, m: DOMMatrix) {
  const cues = shot.hand!;
  const i = cues.findIndex((c) => c.at > beat);
  const [a, b] = [cues[Math.max(0, i < 0 ? cues.length - 1 : i - 1)], cues[i < 0 ? cues.length - 1 : i]];
  const u = a === b ? 1 : smooth((beat - a.at) / (b.at - a.at));
  const [p, q] = [a, b].map((c) => { const s = spot(c.on); const at = project(m, s.x, s.y); return { x: at.x + (c.dx ?? 0), y: at.y + (c.dy ?? 0) }; });
  const at = { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
  hand!.style.opacity = String(beat < cues[0].at ? 0 : a.out ? 1 - clamp((beat - a.at) / 0.25) : 1);
  hand!.style.transform = `translate(${(at.x - 23).toFixed(2)}px, ${(at.y - 12).toFixed(2)}px) scale(${a.down ? 0.86 : 1})`;
}

/** Everything as it is on `beat`. `shake` moves the frame by less than a pixel (see render.ts). */
async function show(beat: number, shake: [number, number] = [0, 0]) {
  forward(((shot.age ?? 0) + Math.max(0, seconds(beat - shot.from))) * 1000);
  const v = view(beat);
  const m = matrix(v);
  world.style.transform = new DOMMatrix().translate(...shake).multiply(m).toString();
  await act.play?.(beat, v);
  if (hand) point(beat, m);
  await settle();
  placeAnimations(act.tape?.(beat) ?? beat); // after React, so that what it just added starts now
}

export type Film = { ready: () => boolean; build: typeof build; show: typeof show; speed: typeof speed; fps: number };
Object.assign(window, { film: { ready, build, show, speed, fps: FPS } satisfies Film });
