import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DATA, type Project } from "@/data/resume";

const PROJECTS: readonly Project[] = DATA.projects;
const LAB = PROJECTS.filter((p) => p.group === "lab");
const GAMES = LAB.filter((p) => !p.film && !p.art).length; // same count the Lab page shows
const VIDEOS = LAB.filter((p) => p.film || p.art).length;
const APPS = PROJECTS.filter((p) => (p.group ?? "products") === "products").length;

const covers = (...titles: string[]) => titles.flatMap((title) => LAB.filter((p) => p.title === title).map((p) => p.image));

const PLACES = {
  lab: {
    href: "/lab",
    title: "Looking for the games and films?",
    text: `They live in the Lab: ${GAMES} games and 3D worlds to play in your browser, and ${VIDEOS} videos made in code.`,
    action: "Open the Lab",
    photos: covers("The Golden Line", "Zoo Tape, 1995", "PRESS START"),
  },
  projects: {
    href: "/projects",
    title: "Looking for the apps?",
    text: `${APPS} things people pay for or use every day, like a Windows app on the Microsoft Store and a leaderboard with 27 paid placements.`,
    action: "See the projects",
    photos: ["/projects/dateup-small.webp", "/projects/wallpaperz-small.webp", "/projects/screentime-small.webp"],
  },
  blog: {
    href: "/blog",
    title: "Rather read than watch?",
    text: "How the games and films are made, which AI tools I use, and what broke along the way.",
    action: "Open the blog",
    photos: ["/projects/clawd-wonder.webp", "/blog/toss-demo.webp", "/blog/concept-nocturne.webp"],
  },
} as const;

const TILT = ["-rotate-6 group-hover:-rotate-12", "z-10 rotate-1 group-hover:-translate-y-1", "rotate-6 group-hover:rotate-12"];

interface Props {
  to: keyof typeof PLACES;
  /** Replaces the usual question, to fit the page it is on. */
  title?: string;
  /** For narrow columns: the button goes under the text. */
  narrow?: boolean;
}

/** Points people to another page of the site, so no page is a dead end. */
export function PagePrompt({ to, title, narrow }: Props) {
  const place = PLACES[to];
  const action = (
    <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-sm font-medium text-background">
      {place.action}
      <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
    </span>
  );
  return (
    <Link
      href={place.href}
      className="paper-card group flex flex-col gap-5 rounded-xl p-5 sm:flex-row sm:items-center sm:gap-6"
    >
      <span aria-hidden className="flex shrink-0 -space-x-5 pl-1">
        {place.photos.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={192}
            height={108}
            className={`relative h-[4.5rem] w-24 rounded-[3px] border-[3px] border-white object-cover shadow-md transition-transform duration-300 ${TILT[i]}`}
          />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-medium leading-snug">{title ?? place.title}</span>
        <span className="mt-1 block text-pretty text-sm text-muted-foreground">{place.text}</span>
        {narrow && <span className="mt-4 block">{action}</span>}
      </span>
      {!narrow && action}
    </Link>
  );
}
