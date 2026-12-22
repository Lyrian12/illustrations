"use client";

import { useLayoutEffect } from "react";

/** Applies a saved theme. It must be tiny and must never throw (storage can be blocked). */
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * For <head>: runs *before* the first paint, so a reader who chose dark never sees a white flash.
 * Only the browser reading the HTML runs it. A script that React adds later never does: there it is
 * marked as plain text, and the switch below does the job.
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}

/** The theme in effect right now: the reader's choice if they made one, else the system's. */
function current(): "light" | "dark" {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * One icon button: a sun in light mode, a moon in dark mode; a click switches to the other.
 * Until the reader clicks, the theme follows the system. Both icons are always rendered and CSS
 * shows the right one (see "Icon buttons" in globals.css), so the server never has to guess the
 * theme and there is no hydration mismatch.
 */
export default function ThemeSwitch({ label }: { label: string }) {
  // Changing language changes the root layout: React takes <html> back with only the attributes it
  // knows, and ThemeScript doesn't run again. The reader's choice is put back before the paint.
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
    } catch {
      /* storage blocked: nothing was saved */
    }
  }, []);

  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = current() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {
          /* storage blocked: the choice still applies to this page */
        }
      }}
    >
      <svg className="icon icon-sun" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3" />
        <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.06 1.06M11.54 11.54l1.06 1.06M3.4 12.6l1.06-1.06M11.54 4.46l1.06-1.06" />
      </svg>
      <svg className="icon icon-moon" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M13.5 9.6A5.6 5.6 0 0 1 6.4 2.5a5.6 5.6 0 1 0 7.1 7.1Z" />
      </svg>
    </button>
  );
}
