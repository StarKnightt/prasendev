"use client";

import { useState } from "react";
import Reveal from "@/components/motion/reveal";
import dynamic from "next/dynamic";
import { VideoSkeleton } from "@/components/skeletons/video-skeleton";
import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const VideoCard = dynamic(() => import("@/components/video-card").then(mod => mod.VideoCard), {
  loading: () => <VideoSkeleton />
});

interface Video {
  title: string;
  description: string;
  thumbnail: string;
  url: string;
  date: string;
}

interface VideosListProps {
  videos: readonly Video[] | Video[];
}

const REVEAL_DELAY = 0.04;

export function VideosList({ videos }: VideosListProps) {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const sortedVideos = [...videos].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    
    return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
  });

  if (videos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Videos could not be loaded right now.{" "}
        <a href="https://youtube.com/@prasendev" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
          Watch them on YouTube
        </a>
        .
      </p>
    );
  }

  return (
    <>
      <Reveal delay={REVEAL_DELAY}>
        <div className="flex justify-end mb-6">
          <Select value={sortOrder} onValueChange={(value: "newest" | "oldest") => setSortOrder(value)}>
            <SelectTrigger className="w-[180px]">
              <ArrowUpDown className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Sort by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2">
        {sortedVideos.map((video, idx) => (
          <Reveal key={video.url} delay={REVEAL_DELAY * (idx + 2)}>
            <VideoCard video={video} />
          </Reveal>
        ))}
      </div>
    </>
  );
}

