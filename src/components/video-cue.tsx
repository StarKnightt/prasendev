import { Play } from "lucide-react";

/**
 * Play mark that sits on every cover with a video. It never hides: people click
 * the picture, and touch screens have no hover to reveal it.
 * Games pass a label, because there the picture plays the clip, not the game.
 */
export function VideoCue({ label }: { label?: string }) {
  return (
    <span aria-hidden className="absolute inset-0 z-10 flex items-center justify-center">
      <span
        className={`flex items-center gap-1.5 rounded-full border border-white/30 bg-black/55 text-white shadow-lg backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-black/75 ${
          label ? "py-1.5 pl-2.5 pr-3.5 text-xs font-medium" : "p-3"
        }`}
      >
        <Play className={`fill-white ${label ? "size-3.5" : "size-5 translate-x-px"}`} />
        {label}
      </span>
    </span>
  );
}
