# Illustrations

The best explanations hide their process. Interactive essays show the finished figure, and the
decisions that made it clear are buried in minified code. I read the real SVG, take it apart, and
write every step down in plain words.

This is the source of **[illustrationsgallery.vercel.app](https://illustrationsgallery.vercel.app)**:
twenty-one lessons and a catalog, in English and in French. Every figure is plain SVG, CSS or canvas.

```bash
bun install
bun run dev        # http://localhost:3000
```

The film of the 404 page (`public/films/`) is rendered from the running site; lesson 21 explains how.
It needs Google Chrome and ffmpeg:

```bash
bun run film -- --lang fr
```

The introduction film goes from the home page to the lessons. I cut it on its own music, and both are
written in beats: the picture in `scripts/intro/storyboard.ts`, the music in `scripts/intro/sound.ts`.
The band is the [TimGM6mb](https://timbrechbill.com/saxguru/Timidity.php) sound bank (`SOUNDFONT=file`),
the shouts are cut out of the voices of alsa-utils (`VOICES=folder`):

```bash
bun run intro -- --lang fr
```

## Lessons

| # | Lesson | File |
|---|---|---|
| 1 | How MDX files are built | `content/lessons/en/01-how-mdx-works.mdx` |
| 2 | Anatomy of a figure | `content/lessons/en/02-anatomy-of-a-figure.mdx` |
| 3 | Paywall and Free, step by step | `content/lessons/en/03-paywall-and-free.mdx` |
| 4 | Copies Spreading, step by step | `content/lessons/en/04-copies-spreading.mdx` |
| 5 | Wallet States, step by step | `content/lessons/en/05-wallet-states.mdx` |
| 6 | Extracting from a live site | `content/lessons/en/06-extracting-from-a-live-site.mdx` |
| 7 | Round Robin — curved routes, `<animateMotion>`, one shared clock (after Sam Rose) | `content/lessons/en/07-round-robin.mdx` |
| 8 | Hash Buckets — a data-driven grid, slider, two hash functions (after Sam Rose) | `content/lessons/en/08-hash-buckets.mdx` |
| 9 | Bloom Filter — bits, seeded hashes, live input, checking against theory (after Sam Rose) | `content/lessons/en/09-bloom-filter.mdx` |
| 10 | Line on a Grid — dragging in SVG, hit areas, keyboard (after Amit Patel) | `content/lessons/en/10-line-on-a-grid.mdx` |
| 11 | Gears — polar coordinates, meshing, rotation in ratio (after Bartosz Ciechanowski) | `content/lessons/en/11-gears.mdx` |
| 12 | Shuffle Bias — matrices, seeded randomness, diverging colour (after Mike Bostock) | `content/lessons/en/12-shuffle-bias.mdx` |
| 13 | Reservoir Sampling — step-through simulation, 10,000-run histogram (after Sam Rose) | `content/lessons/en/13-reservoir-sampling.mdx` |
| 14 | Segregation — residents who move, metric over time (after Vi Hart & Nicky Case) | `content/lessons/en/14-segregation.mdx` |
| 15 | Compositing — canvas, devicePixelRatio, offscreen canvases (after Bartosz Ciechanowski) | `content/lessons/en/15-compositing.mdx` |
| 16 | Image Kernels — convolution, linked hover views (after Victor Powell) | `content/lessons/en/16-image-kernels.mdx` |
| 17 | Epicycles — requestAnimationFrame, computed traces, pause off-screen (after Ciechanowski & Jack Schaedler) | `content/lessons/en/17-epicycles.mdx` |
| 18 | 2D Visibility — ray casting, polygons from sorted angles, moving gradients (after Amit Patel) | `content/lessons/en/18-visibility.mdx` |

Lessons 7–18 build each figure from an empty viewBox to the finished illustration, one `step`
at a time. Each figure is my own drawing of the technique, credited to the work that inspired it.

## Catalog: how 112 illustrations were built

`/catalog` breaks down explanatory illustrations by design and software engineers (Josh W. Comeau,
Bartosz Ciechanowski, Sam Rose, Amit Patel, Maxime Heckel, Emil Kowalski, Rauno Freiberg, Nicky Case,
Mike Bostock, Bret Victor, Distill, Codrops authors, and the GitHub, Stripe, Shopify, Linear and Vercel
teams). Each entry has what the illustration teaches, what it's built with, 4–6 build steps, and
references to the original article, source code and demos.

- Data: `data/catalog/*.json`, one file per source group; loaded and validated by `lib/catalog.ts`.
- Every entry was read from the original page. Steps the author doesn't spell out are flagged
  `"inferred": true` and shown with an *inferred* badge.
- Breakdowns are summaries in my own words. Credit belongs to the original authors; read the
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
lib/mdx/                 the two build plugins:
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
