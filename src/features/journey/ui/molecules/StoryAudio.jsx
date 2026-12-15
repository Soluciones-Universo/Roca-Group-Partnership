import { useStore } from "zustand";
import { useRef, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { journeyStore } from "../../application/journey";
export function StoryAudio({ name, src }) {
  const audio = useRef(null);
  const playing = useStore(journeyStore, (state) => state.activeAudio === name);
  const play = useStore(journeyStore, (state) => state.play);
  const stop = useStore(journeyStore, (state) => state.stop);
  useEffect(() => {
    if (!playing) audio.current?.pause();
  }, [playing]);
  async function toggle() {
    if (playing) {
      audio.current.pause();
    } else {
      try {
        await audio.current.play();
      } catch {
        stop(name);
      }
    }
  }
  return (
    <>
      <button
        className={`story-play story-play--${name.toLowerCase()}`}
        type="button"
        aria-label={`${playing ? "Pausar" : "Reproducir"} audio de ${name}`}
        onClick={toggle}
      >
        {playing ? (
          <Pause size={14} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" />
        )}
      </button>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => play(name)}
        onPause={() => stop(name)}
        onEnded={() => stop(name)}
      />
    </>
  );
}
