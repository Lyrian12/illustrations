import type { ComponentProps } from "react";

/**
 * A code block. A diagram drawn in text (data-diagram, see lib/mdx/rehype-lesson.mjs) gets a box
 * around it, to be sized by.
 */
export default function CodeBlock(pre: ComponentProps<"pre"> & { "data-diagram"?: string }) {
  if (pre["data-diagram"]) return <div className="diagram"><pre {...pre} /></div>;
  return <pre {...pre} />;
}
