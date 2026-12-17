"use client";

import { useEffect, useState } from "react";

type Mode = "system" | "light" | "dark";

/**
 * Inline script for <head>: applies a saved theme *before* the first paint, so a reader who chose
 * dark never sees a white flash. It must be tiny and must never throw (storage can be blocked).
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function apply(mode: Mode) {
  const root = document.documentElement;
  try {
    if (mode === "system") {
      delete root.dataset.theme; // tokens follow prefers-color-scheme again
      localStorage.removeItem("theme");
    } else {
      root.dataset.theme = mode;
      localStorage.setItem("theme", mode);
    }
  } catch {
    /* storage blocked: the choice still applies to this page */
  }
}

/** A three-way segmented control: Auto (follow the system) · Light · Dark. */
export default function ThemeSwitch({ labels }: { labels: { label: string; system: string; light: string; dark: string } }) {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === "light" || t === "dark") setMode(t);
  }, []);

  return (
    <div className="segmented" role="radiogroup" aria-label={labels.label}>
      {(["system", "light", "dark"] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          onClick={() => {
            setMode(m);
            apply(m);
          }}
        >
          {labels[m]}
        </button>
      ))}
    </div>
  );
}
