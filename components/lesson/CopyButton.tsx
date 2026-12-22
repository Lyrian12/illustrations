"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Copies the <pre> it sits next to. Same swap as the landing page's command: the copy icon turns
 * into a check for a moment, and screen readers are told.
 */
export default function CopyButton({ label, done }: { label: string; done: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const code = button.current?.parentElement?.querySelector("pre")?.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.trimEnd());
    } catch {
      return; // no clipboard access (insecure context, permission refused): the code stays selectable
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <>
      <button ref={button} type="button" className="icon-button command-copy" data-copied={copied || undefined} onClick={copy} aria-label={copied ? done : label} title={copied ? done : label}>
        <svg className="icon icon--copy" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
        </svg>
        <svg className="icon icon--check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </button>
      <span className="visually-hidden" aria-live="polite">{copied ? done : ""}</span>
    </>
  );
}
