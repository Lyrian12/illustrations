# Illustrations

A small course in two parts: how MDX files are compiled, and how to build quiet, animated
SVG figures step by step. The figures are inspired by the "Paywall and Free",
"Copies Spreading" and "Wallet States" figures on raphaelsalaja.com.

```bash
bun install
bun run dev        # http://localhost:3000
```

## Lessons

| # | Lesson | File |
|---|---|---|
| 1 | How MDX files are built | `app/lessons/01-how-mdx-works/page.mdx` |
| 2 | Anatomy of a figure | `app/lessons/02-anatomy-of-a-figure/page.mdx` |
| 3 | Paywall and Free, step by step | `app/lessons/03-paywall-and-free/page.mdx` |
| 4 | Copies Spreading, step by step | `app/lessons/04-copies-spreading/page.mdx` |
| 5 | Wallet States, step by step | `app/lessons/05-wallet-states/page.mdx` |
| 6 | Extracting from a live site | `app/lessons/06-extracting-from-a-live-site/page.mdx` |

## See the MDX compiler at work

```bash
bun run inspect content/example.mdx          # every stage: mdast → hast → JavaScript
bun run inspect content/example.mdx js       # just the compiled module
bun run inspect app/lessons/03-paywall-and-free/page.mdx mdast
```

## Layout

```
next.config.mjs          @next/mdx: .mdx files become routes and modules
mdx-components.tsx       overrides for markdown elements + global components (<Note>)
app/lessons/*/page.mdx   one lesson per folder
components/figures/      Figure frame, Grid overlay, the three figures (each takes a `step` prop)
  figure.module.css      every style and keyframe
scripts/inspect-mdx.mjs  prints the MDX pipeline stages for any file
```
