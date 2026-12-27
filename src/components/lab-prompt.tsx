import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DATA, type Project } from "@/data/resume";

const LAB: readonly Project[] = DATA.projects.filter((p) => p.group === "lab");
const GAMES = LAB.filter((p) => !p.film && !p.art).length; // same count the Lab page shows
const VIDEOS = LAB.filter((p) => p.film || p.art).length;

const PHOTOS = ["The Golden Line", "Zoo Tape, 1995", "PRESS START"].flatMap((title) =>
  LAB.filter((p) => p.title === title)
);
const TILT = ["-rotate-6 group-hover:-rotate-12", "z-10 rotate-1 group-hover:-translate-y-1", "rotate-6 group-hover:rotate-12"];

/** Most visitors open All projects first, so the page points them to the Lab before the grid starts. */
export function LabPrompt() {
  return (
    <Link
      href="/lab"
      className="paper-card group flex flex-col gap-5 rounded-xl p-5 sm:flex-row sm:items-center sm:gap-6"
    >
      <span aria-hidden className="flex shrink-0 -space-x-5 pl-1">
        {PHOTOS.map((p, i) => (
          <Image
            key={p.title}
            src={p.image}
            alt=""
            width={192}
            height={108}
            className={`relative h-[4.5rem] w-24 rounded-[3px] border-[3px] border-white object-cover shadow-md transition-transform duration-300 ${TILT[i]}`}
          />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-medium leading-snug">Looking for the games and films?</span>
        <span className="mt-1 block text-pretty text-sm text-muted-foreground">
          They live in the Lab: {GAMES} games and 3D worlds to play in your browser, and {VIDEOS} videos made in code.
        </span>
      </span>
      <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-sm font-medium text-background">
        Open the Lab
        <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
