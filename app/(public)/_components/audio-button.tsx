"use client";

import { Pause, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicText } from "@/lib/i18n/sr/public";
import { cn } from "@/lib/utils";

/** Dugme za izgovor reči (audio fajl). Audio se učitava tek na klik. */
export function AudioButton({ src, word, className }: { src: string; word: string; className?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audioRef.current?.pause(), []);

  function toggle() {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(src);
      audio.addEventListener("ended", () => setPlaying(false));
      audio.addEventListener("pause", () => setPlaying(false));
      audio.addEventListener("error", () => setPlaying(false));
      audioRef.current = audio;
    }
    if (playing) {
      audio.pause();
      return;
    }
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }

  const label = playing ? publicText.word.stop : `${publicText.word.listen}: ${word}`;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={playing}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background/70 text-fjord transition-[transform,background-color] duration-200 ease-(--ease-nordic) hover:bg-muted active:scale-95",
        className,
      )}
    >
      {playing ? <Pause className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
    </button>
  );
}
