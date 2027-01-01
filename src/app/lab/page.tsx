import Link from "next/link";
import { InkDoodle } from "@/components/motion/ink-doodle";
import Reveal from "@/components/motion/reveal";
import { DATA, type Project } from "@/data/resume";
import { LabTile } from "@/components/lab-tile";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { PagePrompt } from "@/components/page-prompt";
import { ProjectSortGrid, ProjectSortProvider, ProjectSortSelect } from "@/components/project-sort";
import { MORE_BUILDS } from "@/data/more-builds";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const PAGE_DESCRIPTION =
  "The Lab by Prasenjit Nayak: short videos made entirely in code, plus browser games and 3D worlds built with Claude, including Clawd: Wonder, PRESS START, Jungle Trail and Night Street.";

const OG_IMAGE = `${DATA.url}/api/og?title=Lab&type=page`;

export const metadata: Metadata = {
  title: "Lab",
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${DATA.url}/lab`,
  },
  openGraph: {
    title: "Lab | Prasenjit Nayak",
    description: PAGE_DESCRIPTION,
    url: `${DATA.url}/lab`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "The Lab by Prasenjit Nayak: videos, browser games and 3D worlds built with AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lab | Prasenjit Nayak",
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const REVEAL_DELAY = 0.04;

const LAB: readonly Project[] = DATA.projects.filter((p) => p.group === "lab");
const toSortItems = (list: readonly Project[]) => list.map((p) => ({ key: p.title, title: p.title, dates: p.dates }));

/** The first year with its own heading. Older builds share one "Before" heading. */
const FIRST_YEAR = 2026;
const yearOf = (p: Project) => Number(p.dates.match(/\d{4}/)?.[0]);

/** Newest year first. A build dated 2027 opens a new "2027" above 2026 by itself. */
const YEARS = [...new Set(LAB.map((p) => Math.max(yearOf(p), FIRST_YEAR - 1)))]
  .sort((a, b) => b - a)
  .map((year) => {
    const builds = LAB.filter((p) => Math.max(yearOf(p), FIRST_YEAR - 1) === year);
    const more = MORE_BUILDS.filter((b) => b.year === year);
    return {
      year,
      title: year < FIRST_YEAR ? `Before ${FIRST_YEAR}` : String(year),
      total: builds.length + more.length,
      worlds: builds.filter((p) => !p.film && !p.art),
      art: builds.filter((p) => p.art),
      films: builds.filter((p) => p.film),
      more,
    };
  });

export default function LabPage() {
  return (
    <section>
      <BreadcrumbJsonLd items={[{ name: "Lab", href: "/lab" }]} />
      <ProjectSortProvider>
        <div id="lab">
          <Reveal delay={REVEAL_DELAY}>
            <div className="flex items-center justify-between gap-4">
              <h1 className="relative w-fit text-4xl sm:text-5xl">
                Lab
                <InkDoodle kind="sparkles" delay={300} className="absolute left-full top-1/2 ml-2 h-10 w-12 -translate-y-1/2" />
              </h1>
              <ProjectSortSelect label="Sort the Lab" />
            </div>
            <p className="mb-10 mt-3 max-w-2xl text-muted-foreground">
              Browser games and 3D worlds, art and videos I directed AI to build and shared on X. Almost everything
              in them is made in code. For things people pay for or use every day, see{" "}
              <Link href="/projects" className="underline underline-offset-4 hover:text-foreground">
                projects
              </Link>
              .
            </p>
          </Reveal>

          {YEARS.map(({ year, title, total, worlds, art, films, more }, y) => (
            <section key={year} aria-labelledby={`y${year}`} className="mt-16 first-of-type:mt-0">
              <Reveal delay={REVEAL_DELAY * 2}>
                <div className="mb-8 flex items-baseline gap-4">
                  <h2 id={`y${year}`} className="text-3xl leading-none sm:text-4xl">
                    {title}
                  </h2>
                  <span aria-hidden className="h-px flex-1 bg-border" />
                  <span className="font-type text-sm text-muted-foreground">
                    {total} {total === 1 ? "build" : "builds"}
                  </span>
                </div>
              </Reveal>
              <div className="space-y-14">
                {worlds.length > 0 && (
                  <LabSection
                    id={y === 0 ? "games" : undefined}
                    bare={total === worlds.length && total < 3}
                    title="Games, worlds and toys"
                    count={worlds.length}
                    text="Playable in the browser, no install needed."
                  >
                    <ProjectSortGrid items={toSortItems(worlds)} limit={4} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
                      {tiles(worlds)}
                    </ProjectSortGrid>
                  </LabSection>
                )}
                {art.length > 0 && (
                  <LabSection
                    id={y === 0 ? "art" : undefined}
                    title="Art"
                    count={art.length}
                    text="Animations painted in code, stroke by stroke, with the music made from scratch. Hover to preview."
                  >
                    <ProjectSortGrid items={toSortItems(art)} className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6">
                      {tiles(art)}
                    </ProjectSortGrid>
                  </LabSection>
                )}
                {films.length > 0 && (
                  <LabSection
                    id={y === 0 ? "videos" : undefined}
                    title="Videos"
                    count={films.length}
                    text="Short videos made with code. No camera and no AI video model. Hover to preview."
                  >
                    <ProjectSortGrid items={toSortItems(films)} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
                      {tiles(films)}
                    </ProjectSortGrid>
                  </LabSection>
                )}
                {more.length > 0 && (
                  <LabSection title={`Also made in ${title}`} count={more.length} text="Smaller ones. They all open in the browser.">
                    <ul className="border-t border-border">
                      {more.map((build) => (
                        <li key={build.title} className="border-b border-border">
                          <Link
                            href={build.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-baseline gap-4 py-2.5 text-sm"
                          >
                            <span className="min-w-0 flex-1 text-pretty text-muted-foreground">
                              <span className="mr-2 font-medium text-foreground underline-offset-4 group-hover:underline">
                                {build.title}
                              </span>
                              {build.text}
                            </span>
                            <span className="shrink-0 font-type text-xs text-muted-foreground">{build.month}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </LabSection>
                )}
              </div>
            </section>
          ))}
        </div>
      </ProjectSortProvider>

      <Reveal delay={REVEAL_DELAY} className="mt-16">
        <PagePrompt to="projects" />
      </Reveal>
    </section>
  );
}

const tiles = (list: readonly Project[]) =>
  list.map((project, i) => (
    <Reveal key={project.title} delay={REVEAL_DELAY * 3 + Math.min(i + 1, 8) * 0.05}>
      <LabTile {...project} />
    </Reveal>
  ));

interface LabSectionProps {
  id?: string;
  title: string;
  count: number;
  text: string;
  /** Leaves the heading out, for a year with next to nothing in it. */
  bare?: boolean;
  children: ReactNode;
}

function LabSection({ id, title, count, text, bare, children }: LabSectionProps) {
  if (bare) return children;
  return (
    <section id={id}>
      <Reveal delay={REVEAL_DELAY * 3}>
        <h3 className="mb-1 text-2xl">
          {title} <span className="ml-1 font-type text-sm text-muted-foreground">{count}</span>
        </h3>
        <p className="mb-5 text-sm text-muted-foreground">{text}</p>
      </Reveal>
      {children}
    </section>
  );
}
