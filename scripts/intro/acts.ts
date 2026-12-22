import { type Stop, type View } from "./camera";
import { type Lang } from "./storyboard";

/** What each shot does that a camera alone can't. */
export type Act = {
  set?(stage: { lang: Lang; world: HTMLElement; over: HTMLElement }): void | Promise<void>;
  play?(beat: number, view: View): void | Promise<void>;
  /** The beat shown on this beat, when they are not the same. */
  tape?(beat: number): number;
  camera?(beat: number, stops: Stop[]): View;
};

export const ACTS: Record<string, Act> = {};
