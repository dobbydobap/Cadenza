"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Headphones, Pause, Play } from "lucide-react";

/**
 * Voice-Brief player: HTML5 audio + animated waveform bars.
 * Bars get tall and lively while playing, flatten when paused.
 */
export function VoiceBriefPlayer({
  audioHref,
  durationHint = "~90s",
}: {
  audioHref: string;
  durationHint?: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => {
      if (a.duration > 0) setProgress(a.currentTime / a.duration);
    };
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
    };
    const onLoaded = () => setLoaded(true);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    a.addEventListener("loadedmetadata", onLoaded);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("loadedmetadata", onLoaded);
    };
  }, []);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.play().catch(() => {});
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="glass relative overflow-hidden rounded-xl p-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause voice brief" : "Play voice brief"}
          className="bg-gradient-brand relative grid h-12 w-12 shrink-0 place-items-center rounded-full text-white shadow-glow transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--color-ring)]"
        >
          {playing ? (
            <Pause className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
          )}
          {playing && (
            <span
              className="absolute inset-0 rounded-full pulse-halo"
              aria-hidden="true"
            />
          )}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <Headphones className="h-3.5 w-3.5 text-[color:var(--color-muted-foreground)]" aria-hidden="true" />
            <span className="text-sm font-medium">Voice Brief</span>
            <span className="text-xs text-[color:var(--color-muted-foreground)]">
              {playing ? "Listening…" : `Listen on the way · ${durationHint}`}
            </span>
          </div>
          <Waveform playing={playing} progress={progress} />
        </div>
      </div>

      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={audioHref}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {!loaded && (
        <span className="sr-only">Loading audio…</span>
      )}
    </div>
  );
}

const BARS = 48;

function Waveform({ playing, progress }: { playing: boolean; progress: number }) {
  // Pseudo-random heights, but stable across renders so the waveform doesn't jitter.
  const heights = Array.from({ length: BARS }, (_, i) => {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    const r = x - Math.floor(x);
    return 0.35 + r * 0.65;
  });
  const playedBar = Math.floor(progress * BARS);

  return (
    <div
      className="flex h-7 items-end gap-[2px]"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      {heights.map((h, i) => {
        const played = i <= playedBar;
        return (
          <motion.span
            key={i}
            initial={{ height: `${h * 100}%` }}
            animate={
              playing
                ? {
                    height: [
                      `${h * 60}%`,
                      `${h * 100}%`,
                      `${h * 70}%`,
                      `${h * 95}%`,
                      `${h * 60}%`,
                    ],
                  }
                : { height: `${h * 60}%` }
            }
            transition={{
              duration: 0.9 + (i % 5) * 0.1,
              repeat: playing ? Infinity : 0,
              ease: "easeInOut",
              delay: (i % 8) * 0.04,
            }}
            className={`block w-[3px] rounded-full ${
              played ? "bg-gradient-brand" : "bg-[color:var(--color-border)]"
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
