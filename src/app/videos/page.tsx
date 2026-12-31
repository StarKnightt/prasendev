import Reveal from "@/components/motion/reveal";
import { VideosList } from "@/components/videos-list";
import { fetchYouTubeVideos } from "@/lib/youtube";
import { DATA } from "@/data/resume";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { PagePrompt } from "@/components/page-prompt";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Videos",
  description: "Videos by Prasenjit Nayak: coding tutorials, dev workflows, and honest tech takes from a creative engineer building with Next.js and React.",
  alternates: {
    canonical: `${DATA.url}/videos`,
  },
  openGraph: {
    title: "Videos | Prasenjit Nayak",
    description: "Videos by Prasenjit Nayak: coding tutorials, dev workflows, and honest tech takes from a creative engineer building with Next.js and React.",
    url: `${DATA.url}/videos`,
    images: [{ url: `${DATA.url}/api/og?title=Videos&type=page`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Videos | Prasenjit Nayak",
    description: "Videos by Prasenjit Nayak: coding tutorials, dev workflows, and honest tech takes from a creative engineer building with Next.js and React.",
    images: [`${DATA.url}/api/og?title=Videos&type=page`],
  },
};

const REVEAL_DELAY = 0.04;

export default async function VideosPage() {
  const videos = await fetchYouTubeVideos();

  return (
    <div className="flex flex-col min-h-[100dvh] space-y-10">
      <BreadcrumbJsonLd items={[{ name: "Videos", href: "/videos" }]} />
      <section id="videos">
        <Reveal delay={REVEAL_DELAY}>
          <h1 className="text-4xl sm:text-5xl">Videos</h1>
          <p className="mb-10 mt-3 text-muted-foreground">
            Videos about software development and technology.
          </p>
        </Reveal>

        <VideosList videos={videos} />
      </section>
      <Reveal delay={REVEAL_DELAY}>
        <PagePrompt to="blog" />
      </Reveal>
    </div>
  );
}
