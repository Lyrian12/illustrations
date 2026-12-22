/**
 * Takes the time over from the scripts of the page: it only moves when we say so, and only goes
 * forward. Bundled first, so that it runs before any of them.
 */
export let now = 0; // ms
let nextId = 1;
let queue = new Map<number, FrameRequestCallback>();
const timers = new Map<number, { at: number; every: number; run: () => void }>();
/** The real timer. */
export const later = window.setTimeout.bind(window);
const forget = window.clearTimeout.bind(window);

performance.now = () => now;
window.requestAnimationFrame = (cb) => { queue.set(nextId, cb); return nextId++; };
window.cancelAnimationFrame = (id) => { queue.delete(id); };
// a timer of a frame or two is plumbing (React, the router): it stays real. The others are part of a drawing.
window.setTimeout = ((run: () => void, ms = 0, ...rest: []) => {
  if (ms < 40) return later(run, ms, ...rest);
  timers.set(-nextId, { at: now + ms, every: 0, run });
  return -nextId++;
}) as typeof window.setTimeout;
window.setInterval = ((run: () => void, ms = 0) => {
  const every = Math.max(ms, 4);
  timers.set(-nextId, { at: now + every, every, run });
  return -nextId++;
}) as typeof window.setInterval;
window.clearTimeout = window.clearInterval = (id) => { if (typeof id === "number" && id < 0) timers.delete(id); else forget(id); };
// the browser says what comes in sight when it finds the time, which is never the same: here the drawings
// don't wait to be looked at
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } } as unknown as typeof IntersectionObserver;
// the page remembers the lessons that were read; the browser has filmed some of them, its reader hasn't
if (location.protocol.startsWith("http")) localStorage.clear();
// our pointer is made of events, not of a device: there is nothing to capture
Element.prototype.setPointerCapture = () => {};
// the pulses of the landing page take their turnings at random: always the same ones, in every browser
let seed = 20;
Math.random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

/** Everything the scripts of the page would have done until then. */
export function forward(ms: number) {
  if (ms <= now) return;
  now = ms;
  for (const [id, t] of [...timers]) {
    while (t.at <= now && timers.has(id)) {
      if (t.every) t.at += t.every; else timers.delete(id);
      t.run();
    }
  }
  const callbacks = queue;
  queue = new Map(); // what they ask for now is for the next picture
  callbacks.forEach((cb) => cb(now));
}

/** Let React commit what the picture changed (it schedules work on real macrotasks). */
export const settle = () => new Promise<void>((done) => { later(() => later(done)); });
