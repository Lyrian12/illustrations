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
const FINISHED: Record<string, (lang: Lang) => ReactNode> = {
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
  "19-landing-illustrations": (lang) => <LandingFigure name="clock" lang={lang} />,
  "20-landing-structure": (lang) => <FrameFigure lang={lang} />,
  "21-motion-video": (lang) => <FilmFigure lang={lang} />,
};

/** A figure to play with: the one given, or else the finished figure of the lesson. */
export default function LessonFigure({ slug, lang, children }: { slug: string; lang: Lang; children?: ReactNode }) {
  return <div className="stage">{children ?? FINISHED[slug]?.(lang)}</div>;
}
