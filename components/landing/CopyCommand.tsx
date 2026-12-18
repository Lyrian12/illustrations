"use client";

import { useEffect, useRef, useState } from "react";

export type Runner = { id: string; label: string; command: string };

/**
 * A shell command in a container, with a switch for the package runner (npm → npx, bun → bunx)
 * and a button that copies the command shown. The copy icon turns into a check for a moment once
 * the command is on the clipboard; the label tells screen readers the same.
 */
export default function CopyCommand({ runners, group, label, done }: { runners: Runner[]; group: string; label: string; done: string }) {
  const [runner, setRunner] = useState(runners[0].id);
  const command = (runners.find((r) => r.id === runner) ?? runners[0]).command;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      return; // no clipboard access (insecure context, permission refused): the command stays selectable
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="command">
      <div className="segmented command-runner" role="radiogroup" aria-label={group}>
        {runners.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={r.id === runner}
            onClick={() => {
              setRunner(r.id);
              setCopied(false);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
      <code className="command-text">
        <span className="command-prompt" aria-hidden="true">$</span>
        {command}
      </code>
      <button type="button" className="icon-button command-copy" data-copied={copied || undefined} onClick={copy} aria-label={copied ? done : label} title={copied ? done : label}>
        <svg className="icon icon--copy" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" />
        </svg>
        <svg className="icon icon--check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </button>
      <span className="visually-hidden" aria-live="polite">{copied ? done : ""}</span>
    </div>
  );
}
