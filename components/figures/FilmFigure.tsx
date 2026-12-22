"use client";

import { useMemo, useRef, useState } from "react";
import Figure from "./Figure";
import s from "./figure.module.css";
import VideoPlayer from "@/components/video/VideoPlayer";
import type { Lang } from "@/lib/i18n";
import { cameraAt, timeline } from "@/scripts/film/camera";
import { FPS, OPENING, SCENE_END } from "@/scripts/film/storyboard";

/*
 * Lesson 21. The film of the 404 page and how it is made. The figures read the film's own
 * storyboard and camera (scripts/film), so they can't drift away from what was rendered.
 *
 *   <FilmFigure />                 the film
 *   <FilmFigure view="clocks" />   scene time against film time
 *   <FilmFigure view="camera" />   the frame moving over the drawing, next to the film at that instant
 */
type View = "film" | "clocks" | "camera";

const FOUR = "M112 36L40 128H144M112 36V172";
const ZERO = "M288 104C288 141.6 266.5 172 240 172C213.5 172 192 141.6 192 104C192 66.4 213.5 36 240 36C248.4 36 256.8 39.1 264 45.1";
const START = 1.9; // the bead sets off
const EDGE = 5.77;
const FALL = 7.67;

/** Where the bead is during the shots that follow it (the real one is simulated in bead.ts). */
function beadAt(t: number) {
  if (t < FALL) {
    const a = (Math.min(1, Math.max(0, (t - START) / (EDGE - START))) * 300 * Math.PI) / 180;
    return { x: 240 + 48 * Math.cos(a), y: 104 + 68 * Math.sin(a) };
  }
  const f = t - FALL;
  return { x: Math.min(398, 264 + 88 * f), y: Math.min(163, 45 - 110 * f + 310 * f * f) };
}

export default function FilmFigure({ view = "film", lang = "en" }: { view?: View; step?: number; lang?: Lang }) {
  const tr = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const num = (n: number, d = 1) => n.toFixed(d).replace(".", tr(".", ","));
  const src = `/films/404-${lang}`;
  const frames = useMemo(timeline, []);
  const seconds = frames.length / FPS;
  const [film, setFilm] = useState(9.6);
  const video = useRef<HTMLVideoElement>(null);
  const scene = frames[Math.min(frames.length - 1, Math.round(film * FPS))];

  if (view === "film") {
    const title = tr("The film of the 404 page", "Le film de la page 404");
    return (
      <Figure title={title} label={title}>
        <VideoPlayer src={`${src}.mp4`} poster={`${src}.jpg`} title={title} width={1920} height={1080} lang={lang} />
      </Figure>
    );
  }

  const slider = (
    <div className={s.controls}>
      <input
        type="range" min={0} max={seconds - 0.05} step={0.05} value={film}
        aria-label={tr("Time in the film", "Temps dans le film")}
        onChange={(e) => {
          setFilm(+e.target.value);
          if (video.current) video.current.currentTime = +e.target.value;
        }}
      />
      <span style={{ fontVariantNumeric: "tabular-nums", minWidth: "24ch", textAlign: "right" }}>
        film {num(film)} s · {tr("scene", "scène")} {num(scene)} s
      </span>
    </div>
  );

  if (view === "clocks") {
    const title = tr("Two clocks", "Deux horloges");
    const X = (f: number) => 40 + (f / seconds) * 420;
    const Y = (t: number) => 190 - (t / SCENE_END) * 170;
    const line = frames.filter((_, i) => i % 6 === 0).map((t, i) => `${X((i * 6) / FPS).toFixed(1)} ${Y(t).toFixed(1)}`).join("L");
    return (
      <Figure title={title} label={title}>
        <svg className={s.svg} viewBox="0 0 480 220" aria-hidden="true">
          <path className={s.line} d="M40 14V190H466" />
          <path className={s.guide} d={`M${X(OPENING)} 190L${X(seconds)} ${Y(seconds - OPENING)}`} />
          <path className={s.line} style={{ stroke: "var(--green)", strokeWidth: 2 }} d={`M${line}`} />
          <path className={s.guide} d={`M${X(film)} 190V${Y(scene)}H40`} />
          <circle cx={X(film)} cy={Y(scene)} r="4.5" fill="var(--green)" />
          <text className={s.small} x="44" y="12">{tr("scene time", "temps de la scène")}</text>
          <text className={s.small} x="466" y="204" textAnchor="end">{tr("film time", "temps du film")}</text>
          <text className={s.small} x={X(0) + 2} y="204">{tr("opening", "ouverture")}</text>
        </svg>
        {slider}
      </Figure>
    );
  }

  const title = tr("What the camera sees", "Ce que voit la caméra");
  const bead = beadAt(scene);
  const f = cameraAt(scene, bead);
  const h = (f.w * 9) / 16;
  return (
    <Figure title={title} label={title}>
      <svg className={s.svg} viewBox="-100 -100 680 384" aria-hidden="true">
        <path className={s.guide} d="M8 36H472M8 172H472" />
        <path className={s.line} style={{ strokeWidth: 1.8 }} d={`${FOUR}${ZERO}`} />
        <path className={s.line} style={{ strokeWidth: 1.8 }} transform="translate(296 0)" d={FOUR} />
        {scene < 9.3 && <circle cx={bead.x} cy={bead.y} r="9" fill="var(--green)" />}
        <rect x={f.x - f.w / 2} y={f.y - h / 2} width={f.w} height={h} rx="2" fill="color-mix(in oklab, var(--blue) 10%, transparent)" stroke="var(--blue)" strokeWidth="2" />
        <path d={`M${f.x - 6} ${f.y}H${f.x + 6}M${f.x} ${f.y - 6}V${f.y + 6}`} stroke="var(--blue)" strokeWidth="1.5" />
      </svg>
      <video
        ref={video} className={s.film} src={`${src}.mp4`} width={1920} height={1080} muted playsInline preload="metadata" aria-hidden="true"
        onLoadedMetadata={(e) => { e.currentTarget.currentTime = film; }}
      />
      {slider}
    </Figure>
  );
}
