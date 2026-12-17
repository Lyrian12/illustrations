import type { ReactNode } from "react";

/** A callout. Registered globally in mdx-components.tsx, so lessons use <Note> without importing it. */
export default function Note({ children, title = "Note" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="note">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}
