import type { ComponentType } from "react";
import type { Lang } from "@/lib/i18n";
import PaywallFigure from "./PaywallFigure";
import CopiesFigure from "./CopiesFigure";
import WalletStatesFigure from "./WalletStatesFigure";
import HaloDemo from "./HaloDemo";
import PipelineFigure from "./PipelineFigure";
import RoundRobinFigure from "./RoundRobinFigure";
import HashBucketsFigure from "./HashBucketsFigure";
import BloomFilterFigure from "./BloomFilterFigure";
import GridLineFigure from "./GridLineFigure";
import GearsFigure from "./GearsFigure";
import ShuffleBiasFigure from "./ShuffleBiasFigure";
import ReservoirFigure from "./ReservoirFigure";
import SegregationFigure from "./SegregationFigure";
import CompositingFigure from "./CompositingFigure";
import KernelFigure from "./KernelFigure";
import EpicyclesFigure from "./EpicyclesFigure";
import VisibilityFigure from "./VisibilityFigure";
import LandingFigure from "./LandingFigure";
import FrameFigure from "./FrameFigure";
import FilmFigure from "./FilmFigure";

// a figure may take more props than these (LandingFigure: name, at, scrub; FilmFigure: view); MDX passes them through
type Figure = ComponentType<{ step?: number; lang?: Lang }>;

/** Every figure a lesson can use by name, without importing it. */
export const FIGURES: Record<string, Figure> = {
  PaywallFigure, CopiesFigure, WalletStatesFigure, HaloDemo, PipelineFigure,
  RoundRobinFigure, HashBucketsFigure, BloomFilterFigure, GridLineFigure, GearsFigure, ShuffleBiasFigure,
  ReservoirFigure, SegregationFigure, CompositingFigure, KernelFigure, EpicyclesFigure, VisibilityFigure,
  LandingFigure: LandingFigure as Figure, FrameFigure, FilmFigure: FilmFigure as Figure,
};

/** The same figures with `lang` filled in — passed to MDX as `components`. */
export function figuresIn(lang: Lang) {
  return Object.fromEntries(
    Object.entries(FIGURES).map(([name, F]) => {
      const Bound = (props: { step?: number } & Record<string, unknown>) => <F {...props} lang={lang} />;
      Bound.displayName = name;
      return [name, Bound];
    }),
  );
}
