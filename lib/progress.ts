/**
 * What this browser remembers of the course: the lessons read to the end, and the last one opened.
 * It stays on the reader's machine, next to the theme, and like the theme it must never throw:
 * storage can be blocked, and what it holds can be anything.
 */
export type Progress = { read: string[]; last?: string };

const KEY = "lessons";
const CHANGED = "lessons-progress"; // the "storage" event only reaches the *other* tabs

export const NOTHING: Progress = { read: [] };
let cache: { raw: string | null; progress: Progress } = { raw: null, progress: NOTHING };

/** The same object until something changes, as useSyncExternalStore requires. */
export function progress(): Progress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage blocked: nothing is remembered */
  }
  if (raw !== cache.raw) cache = { raw, progress: parse(raw) };
  return cache.progress;
}

function parse(raw: string | null): Progress {
  try {
    const { read, last } = JSON.parse(raw ?? "{}");
    return { read: Array.isArray(read) ? read : [], last };
  } catch {
    return NOTHING;
  }
}

export function remember(change: (was: Progress) => Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(change(progress())));
    dispatchEvent(new Event(CHANGED));
  } catch {
    /* storage blocked */
  }
}

export function onProgress(tell: () => void) {
  addEventListener("storage", tell);
  addEventListener(CHANGED, tell);
  return () => {
    removeEventListener("storage", tell);
    removeEventListener(CHANGED, tell);
  };
}

/**
 * Where to pick the course up: the last lesson opened if it wasn't finished, or else the next one
 * still to read. Nothing for a new reader, nor once everything has been read.
 */
export function resumeAt(slugs: string[], { read, last }: Progress): number | undefined {
  const from = slugs.indexOf(last ?? "");
  if (from < 0) return undefined;
  const order = [...slugs.keys()].map((i) => (from + i) % slugs.length);
  return order.find((i) => !read.includes(slugs[i]));
}
