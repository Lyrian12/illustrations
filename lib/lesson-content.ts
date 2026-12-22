/* Generated list of lesson files. Static imports (not template strings) so every bundler can see them. */
import type { MDXContent } from "mdx/types";
import type { Lang } from "./i18n";

/** What lib/mdx/rehype-lesson.mjs found in a lesson: how it is laid out, its sections, how long it takes. */
export type Outline = {
  /** "steps": one figure per section, shown beside it. "essay": everything else. */
  kind: "steps" | "essay";
  sections: { id: string; title: string }[];
  /** steps without the closing recap, or parts */
  count: number;
  minutes: number;
};

export type LessonModule = { default: MDXContent; metadata?: { title?: string }; outline?: Outline };

export const LESSON_CONTENT: Record<Lang, Record<string, () => Promise<LessonModule>>> = {
  en: {
    "01-how-mdx-works": () => import("@/content/lessons/en/01-how-mdx-works.mdx"),
    "02-anatomy-of-a-figure": () => import("@/content/lessons/en/02-anatomy-of-a-figure.mdx"),
    "03-paywall-and-free": () => import("@/content/lessons/en/03-paywall-and-free.mdx"),
    "04-copies-spreading": () => import("@/content/lessons/en/04-copies-spreading.mdx"),
    "05-wallet-states": () => import("@/content/lessons/en/05-wallet-states.mdx"),
    "06-extracting-from-a-live-site": () => import("@/content/lessons/en/06-extracting-from-a-live-site.mdx"),
    "07-round-robin": () => import("@/content/lessons/en/07-round-robin.mdx"),
    "08-hash-buckets": () => import("@/content/lessons/en/08-hash-buckets.mdx"),
    "09-bloom-filter": () => import("@/content/lessons/en/09-bloom-filter.mdx"),
    "10-line-on-a-grid": () => import("@/content/lessons/en/10-line-on-a-grid.mdx"),
    "11-gears": () => import("@/content/lessons/en/11-gears.mdx"),
    "12-shuffle-bias": () => import("@/content/lessons/en/12-shuffle-bias.mdx"),
    "13-reservoir-sampling": () => import("@/content/lessons/en/13-reservoir-sampling.mdx"),
    "14-segregation": () => import("@/content/lessons/en/14-segregation.mdx"),
    "15-compositing": () => import("@/content/lessons/en/15-compositing.mdx"),
    "16-image-kernels": () => import("@/content/lessons/en/16-image-kernels.mdx"),
    "17-epicycles": () => import("@/content/lessons/en/17-epicycles.mdx"),
    "18-visibility": () => import("@/content/lessons/en/18-visibility.mdx"),
    "19-landing-illustrations": () => import("@/content/lessons/en/19-landing-illustrations.mdx"),
    "20-landing-structure": () => import("@/content/lessons/en/20-landing-structure.mdx"),
    "21-motion-video": () => import("@/content/lessons/en/21-motion-video.mdx"),
  },
  fr: {
    "01-how-mdx-works": () => import("@/content/lessons/fr/01-how-mdx-works.mdx"),
    "02-anatomy-of-a-figure": () => import("@/content/lessons/fr/02-anatomy-of-a-figure.mdx"),
    "03-paywall-and-free": () => import("@/content/lessons/fr/03-paywall-and-free.mdx"),
    "04-copies-spreading": () => import("@/content/lessons/fr/04-copies-spreading.mdx"),
    "05-wallet-states": () => import("@/content/lessons/fr/05-wallet-states.mdx"),
    "06-extracting-from-a-live-site": () => import("@/content/lessons/fr/06-extracting-from-a-live-site.mdx"),
    "07-round-robin": () => import("@/content/lessons/fr/07-round-robin.mdx"),
    "08-hash-buckets": () => import("@/content/lessons/fr/08-hash-buckets.mdx"),
    "09-bloom-filter": () => import("@/content/lessons/fr/09-bloom-filter.mdx"),
    "10-line-on-a-grid": () => import("@/content/lessons/fr/10-line-on-a-grid.mdx"),
    "11-gears": () => import("@/content/lessons/fr/11-gears.mdx"),
    "12-shuffle-bias": () => import("@/content/lessons/fr/12-shuffle-bias.mdx"),
    "13-reservoir-sampling": () => import("@/content/lessons/fr/13-reservoir-sampling.mdx"),
    "14-segregation": () => import("@/content/lessons/fr/14-segregation.mdx"),
    "15-compositing": () => import("@/content/lessons/fr/15-compositing.mdx"),
    "16-image-kernels": () => import("@/content/lessons/fr/16-image-kernels.mdx"),
    "17-epicycles": () => import("@/content/lessons/fr/17-epicycles.mdx"),
    "18-visibility": () => import("@/content/lessons/fr/18-visibility.mdx"),
    "19-landing-illustrations": () => import("@/content/lessons/fr/19-landing-illustrations.mdx"),
    "20-landing-structure": () => import("@/content/lessons/fr/20-landing-structure.mdx"),
    "21-motion-video": () => import("@/content/lessons/fr/21-motion-video.mdx"),
  },
};
