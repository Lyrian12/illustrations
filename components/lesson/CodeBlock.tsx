import type { ComponentProps } from "react";
import CopyButton from "./CopyButton";
import { UI, type Lang } from "@/lib/i18n";

/**
 * A code block and the button that copies it. The highlighted code stays server-rendered markup.
 * A diagram drawn in text (data-diagram, see lib/mdx/rehype-lesson.mjs) is there to be looked at: no button.
 */
export default function CodeBlock({ lang, ...pre }: ComponentProps<"pre"> & { lang: Lang; "data-diagram"?: string }) {
  const t = UI[lang].lesson;
  if (pre["data-diagram"]) return <div className="diagram"><pre {...pre} /></div>;
  return (
    <div className="code">
      <pre {...pre} />
      <CopyButton label={t.copy} done={t.copied} />
    </div>
  );
}
