# Illustrations

A small course in two parts: how MDX files are compiled, and how to build quiet, animated
SVG figures step by step. The figures are inspired by the "Paywall and Free",
"Copies Spreading" and "Wallet States" figures on raphaelsalaja.com.

```bash
bun install
bun run dev        # http://localhost:3000
```

The film of the 404 page (`public/films/`) is rendered from the running site; lesson 21 explains how.
It needs Google Chrome and ffmpeg:

```bash
bun run film -- --lang fr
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
| 7 | Round Robin — curved routes, `<animateMotion>`, one shared clock (after Sam Rose) | `app/lessons/07-round-robin/page.mdx` |
| 8 | Hash Buckets — a data-driven grid, slider, two hash functions (after Sam Rose) | `app/lessons/08-hash-buckets/page.mdx` |
| 9 | Bloom Filter — bits, seeded hashes, live input, checking against theory (after Sam Rose) | `app/lessons/09-bloom-filter/page.mdx` |
| 10 | Line on a Grid — dragging in SVG, hit areas, keyboard (after Amit Patel) | `app/lessons/10-line-on-a-grid/page.mdx` |
| 11 | Gears — polar coordinates, meshing, rotation in ratio (after Bartosz Ciechanowski) | `app/lessons/11-gears/page.mdx` |
| 12 | Shuffle Bias — matrices, seeded randomness, diverging colour (after Mike Bostock) | `app/lessons/12-shuffle-bias/page.mdx` |
| 13 | Reservoir Sampling — step-through simulation, 10,000-run histogram (after Sam Rose) | `app/lessons/13-reservoir-sampling/page.mdx` |
| 14 | Segregation — agent-based simulation, metric over time (after Vi Hart & Nicky Case) | `app/lessons/14-segregation/page.mdx` |
| 15 | Compositing — canvas, devicePixelRatio, offscreen canvases (after Bartosz Ciechanowski) | `app/lessons/15-compositing/page.mdx` |
| 16 | Image Kernels — convolution, linked hover views (after Victor Powell) | `app/lessons/16-image-kernels/page.mdx` |
| 17 | Epicycles — requestAnimationFrame, computed traces, pause off-screen (after Ciechanowski & Jack Schaedler) | `app/lessons/17-epicycles/page.mdx` |
| 18 | 2D Visibility — ray casting, polygons from sorted angles, moving gradients (after Amit Patel) | `app/lessons/18-visibility/page.mdx` |

Lessons 7–18 build each figure from an empty viewBox to the finished illustration, one `step`
at a time. Each figure is our own drawing of the technique, credited to the work that inspired it.

## Catalog: how 112 illustrations were built

`/catalog` breaks down explanatory illustrations by design and software engineers (Josh W. Comeau,
Bartosz Ciechanowski, Sam Rose, Amit Patel, Maxime Heckel, Emil Kowalski, Rauno Freiberg, Nicky Case,
Mike Bostock, Bret Victor, Distill, Codrops authors, and the GitHub, Stripe, Shopify, Linear and Vercel
teams). Each entry has what the illustration teaches, what it's built with, 4–6 build steps, and
references to the original article, source code and demos.

- Data: `data/catalog/*.json`, one file per source group; loaded and validated by `lib/catalog.ts`.
- Every entry was read from the original page. Steps the author doesn't spell out are flagged
  `"inferred": true` and shown with an *inferred* badge.
- Breakdowns are summaries in our own words. Credit belongs to the original authors; read the
  originals for the full explanation.

## See the MDX compiler at work

```bash
bun run inspect content/example.mdx          # every stage: mdast → hast → JavaScript
bun run inspect content/example.mdx js       # just the compiled module
bun run inspect content/lessons/en/03-paywall-and-free.mdx mdast
```

## Layout

```
next.config.mjs          @next/mdx: .mdx files become modules; the remark and rehype plugins
mdx-components.tsx       overrides for markdown elements + global components (<Note>)
content/lessons/{en,fr}/ one .mdx file per lesson and per language
lib/mdx/                 our two build plugins:
  remark-prettier.mjs      formats the code blocks
  rehype-lesson.mjs        groups a lesson into bands (a step beside its figure), finds its plan
lib/lessons.ts           the lessons in order, and the parts of the course
app/[lang]/              the pages: landing, lessons, catalog
app/lessons.css          the look of the lessons and of their list
components/lesson/       opening, plan, code blocks, end of a lesson, reading progress
components/figures/      Figure frame, Grid overlay, one component per figure (each takes a `step` prop)
  figure.module.css        every style and keyframe
scripts/inspect-mdx.mjs  prints the MDX pipeline stages for any file
```

A lesson is plain markdown: a title, an introduction, then one `##` section per step with its figure.
Nothing in the text says how it is laid out: a section that holds exactly one figure gets it on the
side, where it stays in sight while the text goes by.
