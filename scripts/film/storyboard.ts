/**
 * The film of the 404 page, written down: what the camera frames, what is said, when.
 *
 * There are two clocks.
 *   scene time  the page's own time: its bead, its CSS loops. Every cue below is in scene time,
 *               because that is where things happen (the bead falls at 7.67, whatever the edit does)
 *   film time   what the viewer's stopwatch says. SPEED turns one into the other, which is all a
 *               slow motion is. The scene only starts after the opening, OPENING seconds in.
 */
export type FilmLang = "fr" | "en";

export const FPS = 60;
export const SIZE = { width: 1920, height: 1080 };
export const OPENING = 2.6; // film seconds: the address is typed before the scene exists
export const SCENE_END = 33.4;

/** Scene seconds per film second. Between two keys the speed changes smoothly. */
export const SPEED: [at: number, speed: number][] = [
  [0, 1], [2.4, 1], [3, 1.3], [5, 1.3], [5.6, 1], // the walk, a little faster than life
  [7.6, 1], [7.85, 0.32], [8.1, 0.32], [8.35, 1], // the fall: slow at the top, where it matters
  [9.3, 1], [9.6, 1.35], [10.3, 1.35], [10.6, 1],
];

/** A camera key: the point framed and the width of the frame, in the drawing's units (480 wide). */
export type Shot = {
  at: number; // scene time at which the camera has arrived
  x: number;
  y: number;
  w: number;
  move: number; // seconds the move takes, ending at `at`
  follow?: number; // 0–1: how much the camera sticks to the bead instead of x,y
  ease?: "soft" | "whip" | "punch" | "drift";
};

export const SHOTS: Shot[] = [
  { at: 0, x: 240, y: 92, w: 660, move: 0 },
  { at: 2.3, x: 240, y: 92, w: 560, move: 2.3, ease: "drift" }, // the drawing draws itself
  { at: 3.7, x: 0, y: 0, w: 230, move: 1.4, follow: 1, ease: "soft" }, // on the bead's shoulder
  { at: 6.7, x: 8, y: 4, w: 112, move: 1.3, follow: 1, ease: "soft" }, // the edge, close
  { at: 8.4, x: 6, y: 0, w: 250, move: 0.75, follow: 1, ease: "soft" }, // the fall: pull back
  { at: 9.3, x: 322, y: 132, w: 330, move: 0.9, ease: "soft" }, // the bump, room for the words
  { at: 11.9, x: 146, y: 18, w: 150, move: 0.5, ease: "whip" }, // Father
  { at: 13.7, x: 150, y: 18, w: 144, move: 1.8, ease: "drift" },
  { at: 14.15, x: 128, y: 112, w: 128, move: 0.45, ease: "whip" }, // Mother
  { at: 16.2, x: 130, y: 112, w: 122, move: 2, ease: "drift" },
  { at: 16.65, x: 166, y: 171, w: 124, move: 0.45, ease: "whip" }, // the Twins
  { at: 18.2, x: 163, y: 171, w: 118, move: 1.5, ease: "drift" },
  { at: 18.75, x: 470, y: 124, w: 142, move: 0.55, ease: "whip" }, // Grandfather
  { at: 20.8, x: 471, y: 122, w: 134, move: 2, ease: "drift" },
  { at: 21.4, x: 322, y: 66, w: 200, move: 0.6, ease: "whip" }, // Baby
  { at: 24.2, x: 312, y: 74, w: 214, move: 2.4, ease: "drift" },
  { at: 25.5, x: 300, y: 82, w: 186, move: 1.2, ease: "soft" }, // the repair
  { at: 26.3, x: 240, y: 122, w: 520, move: 0.55, ease: "punch" }, // everybody
  { at: 29.4, x: 240, y: 122, w: 490, move: 3, ease: "drift" },
];

/** The paper changes colour from one portrait to the next, during the camera's move. */
export const PAPER: { at: number; over: number; color: [number, number, number] }[] = [
  { at: 0, over: 0, color: [255, 255, 255] },
  { at: 11.65, over: 0.2, color: [222, 243, 231] }, // Father
  { at: 13.92, over: 0.2, color: [214, 239, 243] }, // Mother
  { at: 16.42, over: 0.2, color: [234, 245, 208] }, // the Twins
  { at: 18.47, over: 0.2, color: [229, 234, 231] }, // Grandfather
  { at: 21.1, over: 0.2, color: [255, 255, 255] }, // Baby: back to the page
];

/** Words on screen: from → to in scene time, x and y in % of the frame. */
export type Caption = { from: number; to: number; x: number; y: number; size: number; align?: "center"; text: Record<FilmLang, string> };

export const CAPTIONS: Caption[] = [
  { from: 9.0, to: 11.3, x: 50, y: 85, size: 122, align: "center", text: { fr: "Ce tracé ne mène nulle part.", en: "This path leads nowhere." } },
  { from: 11.9, to: 13.55, x: 48, y: 46, size: 164, text: { fr: "On cherche.", en: "We search." } },
  { from: 14.2, to: 16.05, x: 44, y: 32, size: 164, text: { fr: "On se perd.", en: "We get lost." } },
  { from: 16.7, to: 18.1, x: 50, y: 76, size: 164, align: "center", text: { fr: "On transporte.", en: "We carry on." } },
  { from: 18.9, to: 20.7, x: 56, y: 40, size: 164, text: { fr: "On pêche.", en: "We fish." } },
  { from: 21.4, to: 23.4, x: 52, y: 10.5, size: 132, text: { fr: "Ou alors…", en: "Or…" } },
  { from: 23.7, to: 25.65, x: 52, y: 10.5, size: 132, text: { fr: "…on répare.", en: "…we mend it." } },
  { from: 26.1, to: 29.0, x: 50, y: 85, size: 176, align: "center", text: { fr: "Comme neuf !", en: "Good as new!" } },
];

/** The hand that mends the 0: where the pointer is, in the drawing's units. */
export const POINTER: { at: number; x: number; y: number; down?: boolean }[] = [
  { at: 23.5, x: 440, y: 190 },
  { at: 24.55, x: 264, y: 45.1 },
  { at: 24.8, x: 264, y: 45.1, down: true },
  { at: 25.25, x: 283, y: 66, down: true },
  { at: 25.75, x: 288, y: 103, down: true },
  { at: 26.0, x: 288, y: 104 },
  { at: 26.9, x: 400, y: 260 },
];

/** The last image: the bead's green fills the frame. */
export const ENDING = {
  wipe: 29.3,
  text: { fr: "Une page 404 où il fait bon se perdre.", en: "A 404 page worth getting lost for." } as Record<FilmLang, string>,
};
export const HOST = "illustrationsgallery.vercel.app";

/** Sounds, in scene time (negative: film seconds before the scene starts). Synthesised in sound.ts. */
export type Cue = { at: number; sound: "tick" | "enter" | "draw" | "pop" | "gulp" | "fall" | "thud" | "bonk" | "hop" | "whoosh" | "plop" | "thread" | "stretch" | "snap" | "wipe"; pitch?: number };

export const TYPING = { from: 0.45, every: 0.115 }; // film seconds
export const ENTER_AT = 1.75;

export const CUES: Cue[] = [
  { at: 0.1, sound: "draw" },
  ...[1.2, 1.35, 1.4, 1.5, 1.6, 1.75, 1.8].map((at, i): Cue => ({ at, sound: "pop", pitch: i })),
  { at: 5.9, sound: "gulp" },
  { at: 7.67, sound: "fall" },
  { at: 8.49, sound: "thud", pitch: 0 },
  { at: 9.03, sound: "thud", pitch: 1 },
  { at: 9.19, sound: "bonk" },
  { at: 10.47, sound: "hop" },
  ...[11.45, 13.72, 16.22, 18.22, 20.82].map((at): Cue => ({ at, sound: "whoosh" })),
  { at: 19.55, sound: "plop" },
  { at: 21.54, sound: "thread" },
  { at: 24.8, sound: "stretch" },
  { at: 25.62, sound: "snap" },
  { at: 29.3, sound: "wipe" },
];
