"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import s from "./video-player.module.css";
import type { Lang } from "@/lib/i18n";

export type VideoSource = {
  src: string;
  poster?: string;
  /** WebVTT file, drawn by the player instead of the browser's own caption box. */
  captions?: string;
  captionsLang?: string;
  title: string;
  width: number;
  height: number;
};

const LABELS = {
  en: {
    play: "Play",
    pause: "Pause",
    mute: "Mute",
    unmute: "Unmute",
    seek: "Seek",
    of: "of",
    captions: "Captions",
    fullscreen: "Full screen",
  },
  fr: {
    play: "Lire",
    pause: "Pause",
    mute: "Couper le son",
    unmute: "Rétablir le son",
    seek: "Position",
    of: "sur",
    captions: "Sous-titres",
    fullscreen: "Plein écran",
  },
} as const;

/** Controls fade out after this long without pointer movement while playing. */
const IDLE_MS = 2200;
const SEEK_STEP = 5;

function formatTime(seconds: number) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const minutes = Math.floor(safe / 60);
  return `${minutes}:${String(Math.floor(safe % 60)).padStart(2, "0")}`;
}

const icon = { width: 20, height: 20, viewBox: "0 0 24 24", "aria-hidden": true } as const;
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const PlayIcon = () => (
  <svg {...icon}>
    <path
      d="M7.5 4.8v14.4a.8.8 0 0 0 1.2.7l11.3-7.2a.8.8 0 0 0 0-1.4L8.7 4.1a.8.8 0 0 0-1.2.7Z"
      fill="currentColor"
    />
  </svg>
);
const PauseIcon = () => (
  <svg {...icon}>
    <rect x="6.5" y="5" width="3.6" height="14" rx="1" fill="currentColor" />
    <rect x="13.9" y="5" width="3.6" height="14" rx="1" fill="currentColor" />
  </svg>
);
const SoundIcon = ({ muted }: { muted: boolean }) => (
  <svg {...icon}>
    <path d="M4 9.6h3.3l4.4-3.9v12.6l-4.4-3.9H4Z" fill="currentColor" />
    {muted ? (
      <path d="m15.5 9.5 5 5m0-5-5 5" {...stroke} />
    ) : (
      <path d="M15.3 9.2a4 4 0 0 1 0 5.6M17.9 6.6a7.6 7.6 0 0 1 0 10.8" {...stroke} />
    )}
  </svg>
);
const CaptionsIcon = () => (
  <svg {...icon}>
    <rect x="3.5" y="5.75" width="17" height="12.5" rx="2.5" {...stroke} />
    <path d="M10.6 10.3a2.1 2.1 0 1 0 0 3.4M16.4 10.3a2.1 2.1 0 1 0 0 3.4" {...stroke} />
  </svg>
);
const FullscreenIcon = () => (
  <svg {...icon}>
    <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" {...stroke} />
  </svg>
);

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type PlayerProps = VideoSource & { lang?: Lang };

/**
 * A <video> with our own controls: play, sound, a scrubber, captions, full screen.
 * Keys, when the player has the focus: space or K, M, F, C, and the arrows (5 seconds).
 * It comes from the author's blog (github.com/Lyrian12/Me).
 */
export default function VideoPlayer({
  src,
  poster,
  captions,
  captionsLang = "en",
  title,
  width,
  height,
  lang = "en",
}: PlayerProps) {
  const t = LABELS[lang] ?? LABELS.en;
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<WebkitVideo>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | undefined>(undefined);
  const pointerType = useRef("mouse");
  /** Were the controls hidden when this touch started? Then the tap only reveals them. */
  const revealTap = useRef(false);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [idle, setIdle] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [cue, setCue] = useState("");
  const [scrubbing, setScrubbing] = useState(false);

  // Progress is written straight to CSS variables, so the bar moves every
  // frame without re-rendering React every frame.
  const paint = useCallback(() => {
    const video = videoRef.current;
    const root = rootRef.current;
    if (!video || !root) return;
    const total = video.duration || 0;
    let buffered = 0;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= video.currentTime) {
        buffered = Math.max(buffered, video.buffered.end(i));
      }
    }
    root.style.setProperty("--played", total ? String(video.currentTime / total) : "0");
    root.style.setProperty("--buffered", total ? String(buffered / total) : "0");
  }, []);

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  // The <video> is in the server's HTML: it may know its duration before React listens to it.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || video.readyState < HTMLMediaElement.HAVE_METADATA) return;
    setDuration(video.duration);
    setupCaptions(video);
    paint();
  }, [paint]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, paint]);

  // Captions: keep the track loaded but hidden, and draw the active cue ourselves.
  const setupCaptions = (video: HTMLVideoElement) => {
    const track = video.textTracks[0];
    if (!track) return;
    track.mode = "hidden";
    track.oncuechange = () => {
      const active = track.activeCues;
      setCue(active && active.length ? Array.from(active, (c) => (c as VTTCue).text).join("\n") : "");
    };
  };

  const toggle = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      setStarted(true);
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
    wake();
  }, [wake]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) video.muted = !video.muted;
  };

  const toggleFullscreen = () => {
    const root = rootRef.current;
    const video = videoRef.current;
    if (!root || !video) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (root.requestFullscreen) {
      root.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    } else {
      // iPhone Safari only lets the <video> itself go full screen.
      video.webkitEnterFullscreen?.();
    }
  };

  const seekTo = (clientX: number) => {
    const el = trackRef.current;
    const video = videoRef.current;
    if (!el || !video || !video.duration) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    setCurrent(video.currentTime);
    paint();
  };

  const seekBy = (delta: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + delta));
    setCurrent(video.currentTime);
    paint();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    switch (event.key.toLowerCase()) {
      case " ":
        if (target.tagName === "BUTTON") return;
        event.preventDefault();
        toggle();
        break;
      case "k":
        toggle();
        break;
      case "m":
        toggleMute();
        break;
      case "f":
        toggleFullscreen();
        break;
      case "c":
        if (captions) setCaptionsOn((on) => !on);
        break;
      case "arrowleft":
        event.preventDefault();
        seekBy(-SEEK_STEP);
        break;
      case "arrowright":
        event.preventDefault();
        seekBy(SEEK_STEP);
        break;
      default:
        return;
    }
    wake();
  };

  return (
    <section
      ref={rootRef}
      className={s.player}
      aria-label={title}
      style={{ aspectRatio: `${width} / ${height}` }}
      data-started={started || undefined}
      data-playing={playing || undefined}
      data-idle={(playing && idle) || undefined}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType;
        revealTap.current = playing && idle;
        wake();
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") wake();
      }}
      onKeyDown={onKeyDown}
    >
      <video
        ref={videoRef}
        className={s.video}
        src={src}
        poster={poster}
        width={width}
        height={height}
        preload="metadata"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setupCaptions(e.currentTarget);
          paint();
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => {
          setCurrent(e.currentTarget.currentTime);
          paint();
        }}
        onProgress={paint}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      >
        {captions && (
          <track
            kind="captions"
            src={captions}
            srcLang={captionsLang}
            label={captionsLang === "fr" ? "Français" : "English"}
          />
        )}
      </video>

      <button
        type="button"
        className={s.surface}
        aria-label={playing ? t.pause : `${t.play}${lang === "fr" ? " " : ""}: ${title}`}
        tabIndex={started ? -1 : 0}
        onClick={() => {
          if (pointerType.current !== "mouse" && revealTap.current) return;
          toggle();
        }}
      >
        {!started && (
          <span className={s.start}>
            <PlayIcon />
          </span>
        )}
      </button>

      {captions && captionsOn && cue && (
        <div className={s.caption} aria-hidden="true">
          <span>{cue}</span>
        </div>
      )}

      {started && (
        <div className={s.controls}>
          <button
            type="button"
            className={s.button}
            aria-label={`${playing ? t.pause : t.play} (k)`}
            aria-keyshortcuts="k"
            onClick={toggle}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            type="button"
            className={s.button}
            aria-label={`${muted ? t.unmute : t.mute} (m)`}
            aria-keyshortcuts="m"
            onClick={toggleMute}
          >
            <SoundIcon muted={muted} />
          </button>
          <time className={s.time} dateTime={`PT${Math.floor(current)}S`}>
            {formatTime(current)}
          </time>
          <div
            ref={trackRef}
            className={s.track}
            role="slider"
            tabIndex={0}
            aria-label={t.seek}
            aria-valuemin={0}
            aria-valuemax={Math.floor(duration)}
            aria-valuenow={Math.floor(current)}
            aria-valuetext={`${formatTime(current)} ${t.of} ${formatTime(duration)}`}
            data-scrubbing={scrubbing || undefined}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setScrubbing(true);
              seekTo(e.clientX);
            }}
            onPointerMove={(e) => {
              if (scrubbing) seekTo(e.clientX);
            }}
            onPointerUp={() => setScrubbing(false)}
            onPointerCancel={() => setScrubbing(false)}
          >
            <div className={s.rail}>
              <div className={s.buffered} />
              <div className={s.played} />
            </div>
          </div>
          <time className={s.time} dateTime={`PT${Math.max(0, Math.floor(duration - current))}S`}>
            −{formatTime(duration - current)}
          </time>
          {captions && (
            <button
              type="button"
              className={s.button}
              aria-label={`${t.captions} (c)`}
              aria-keyshortcuts="c"
              aria-pressed={captionsOn}
              onClick={() => setCaptionsOn((on) => !on)}
            >
              <CaptionsIcon />
            </button>
          )}
          <button
            type="button"
            className={s.button}
            aria-label={`${t.fullscreen} (f)`}
            aria-keyshortcuts="f"
            onClick={toggleFullscreen}
          >
            <FullscreenIcon />
          </button>
        </div>
      )}
    </section>
  );
}
