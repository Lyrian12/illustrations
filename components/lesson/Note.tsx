import type { ReactNode } from "react";
import { unbroken } from "@/lib/i18n";

/** A callout. Registered globally in mdx-components.tsx, so lessons use <Note> without importing it. */
export default function Note({ children, title = "Note" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="note">
      <strong>{unbroken(title)}</strong>
      <div>{children}</div>
    </aside>
  );
}
