import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import Note from "@/components/lesson/Note";

/**
 * Required by @next/mdx in the App Router.
 *
 * Every MDX file compiles to a function that calls `useMDXComponents()` and
 * renders `<_components.h2>` instead of a bare `<h2>`. Whatever you return
 * here replaces those defaults, in every .mdx file, without importing.
 *
 * Two kinds of entries:
 *  - HTML element overrides (`a`, `h2`, ...): what markdown syntax turns into.
 *  - Global components (`Note`): usable as <Note> in any MDX without an import.
 */
const components: MDXComponents = {
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} target="_blank" rel="noreferrer" {...props} />,
  Note,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
