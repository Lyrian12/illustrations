/**
 * For the figures a script animates. Used as a picture of its lesson (see "As a picture" in
 * figure.module.css), a figure rests until the [data-wakes] block around it is pointed at or holds
 * the focus: `tell` gets true, then false. Returns the cleanup, or undefined if the figure is not a
 * picture, in which case nothing is listened to.
 */
export function onWake(figure: Element | null, tell: (awake: boolean) => void): (() => void) | undefined {
  const host = figure?.closest("[data-picture]")?.closest("[data-wakes]");
  if (!host) return;
  const stop = new AbortController();
  const on = (event: string, awake: boolean) => host.addEventListener(event, () => tell(awake), { signal: stop.signal });
  on("pointerenter", true);
  on("focusin", true);
  on("pointerleave", false);
  on("focusout", false);
  return () => stop.abort();
}
