/**
 * The film is cut on its music. At 60 images per second and 112.5 beats per minute a beat lasts
 * exactly 32 images, so a cut written "on beat 40" falls on a whole image and on the kick drum.
 * Both the picture (storyboard.ts) and the music (sound.ts) count in beats.
 */
export const FPS = 60;
export const BEAT = 32; // images
export const BEATS = 104; // 26 bars of 4
export const TOTAL = BEATS * BEAT;

/** Beats → seconds. */
export const seconds = (beat: number) => (beat * BEAT) / FPS;

/** The bass drum: where it falls in even bars and in odd ones, and the bars it plays in. */
export const KICK = [[0, 1.5, 3], [0, 1.5, 2.5, 3]];
export const DRUMS: [number, number][] = [[10, 13], [15, 18], [18, 24]];
