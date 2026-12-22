import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import BloomFilterFigure from "@/components/figures/BloomFilterFigure";
import CompositingFigure from "@/components/figures/CompositingFigure";
import CopiesFigure from "@/components/figures/CopiesFigure";
import EpicyclesFigure from "@/components/figures/EpicyclesFigure";
import ExtractFigure from "@/components/figures/ExtractFigure";
import FilmFigure from "@/components/figures/FilmFigure";
import FrameFigure from "@/components/figures/FrameFigure";
import GearsFigure from "@/components/figures/GearsFigure";
import GridLineFigure from "@/components/figures/GridLineFigure";
import HashBucketsFigure from "@/components/figures/HashBucketsFigure";
import KernelFigure from "@/components/figures/KernelFigure";
import LandingFigure from "@/components/figures/LandingFigure";
import PaywallFigure from "@/components/figures/PaywallFigure";
import PipelineFigure from "@/components/figures/PipelineFigure";
import ReservoirFigure from "@/components/figures/ReservoirFigure";
import RoundRobinFigure from "@/components/figures/RoundRobinFigure";
import SegregationFigure from "@/components/figures/SegregationFigure";
import ShuffleBiasFigure from "@/components/figures/ShuffleBiasFigure";
import VisibilityFigure from "@/components/figures/VisibilityFigure";
import WalletStatesFigure from "@/components/figures/WalletStatesFigure";

/** The drawing that stands for each lesson: the finished figure it teaches, wherever there is one. */
const FINISHED: Record<string, (lang: Lang, still: boolean) => ReactNode> = {
  "01-how-mdx-works": (lang) => <PipelineFigure lang={lang} />,
  "02-anatomy-of-a-figure": (lang) => <PaywallFigure step={1} lang={lang} />,
  "03-paywall-and-free": (lang) => <PaywallFigure lang={lang} />,
  "04-copies-spreading": (lang) => <CopiesFigure lang={lang} />,
  "05-wallet-states": (lang) => <WalletStatesFigure lang={lang} />,
  "06-extracting-from-a-live-site": (lang) => <ExtractFigure lang={lang} />,
  "07-round-robin": (lang) => <RoundRobinFigure lang={lang} />,
  "08-hash-buckets": (lang) => <HashBucketsFigure lang={lang} />,
  "09-bloom-filter": (lang) => <BloomFilterFigure lang={lang} />,
  "10-line-on-a-grid": (lang) => <GridLineFigure lang={lang} />,
  "11-gears": (lang) => <GearsFigure lang={lang} />,
  "12-shuffle-bias": (lang) => <ShuffleBiasFigure lang={lang} />,
  "13-reservoir-sampling": (lang) => <ReservoirFigure lang={lang} />,
  "14-segregation": (lang) => <SegregationFigure lang={lang} />,
  "15-compositing": (lang) => <CompositingFigure lang={lang} />,
  "16-image-kernels": (lang) => <KernelFigure lang={lang} />,
  "17-epicycles": (lang) => <EpicyclesFigure lang={lang} />,
  "18-visibility": (lang) => <VisibilityFigure lang={lang} />,
  "19-landing-illustrations": (lang, still) => <LandingFigure name="clock" at={still ? 9 : undefined} lang={lang} />,
  "20-landing-structure": (lang) => <FrameFigure lang={lang} />,
  // a still of the film rather than the player: the list has no use for a second set of controls
  "21-motion-video": (lang, still) =>
    still ? <img src={`/films/404-${lang}.jpg`} alt="" width={1920} height={1080} loading="lazy" /> : <FilmFigure lang={lang} />,
};

/** A figure to play with: the one given, or else the finished figure of the lesson. */
export default function LessonFigure({ slug, lang, children }: { slug: string; lang: Lang; children?: ReactNode }) {
  return <div className="stage">{children ?? FINISHED[slug]?.(lang, false)}</div>;
}

/**
 * The same drawing as a picture of the lesson, on the lessons list and at the end of the lesson
 * before it: no title, no controls, out of the reading and tab order, and at rest until the
 * [data-wakes] block around it is pointed at (see "As a picture" in figure.module.css).
 */
export function LessonPicture({ slug, lang }: { slug: string; lang: Lang }) {
  return (
    <div className="picture" data-picture aria-hidden="true" inert>
      {FINISHED[slug]?.(lang, true)}
    </div>
  );
}
