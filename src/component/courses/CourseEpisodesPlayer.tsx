"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

interface Episode {
  id: string;
  title: string;
  videoUrl: string;
}

interface CourseEpisodesPlayerProps {
  courseSlugOrId: string;
  episodes: Episode[];
}

export default function CourseEpisodesPlayer({
  courseSlugOrId,
  episodes,
}: CourseEpisodesPlayerProps) {
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const courseUrl = `/courses/${encodeURIComponent(courseSlugOrId)}`;

  if (activeEpisode) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveEpisode(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-bold text-gray-700 hover:text-blue-600 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            بازگشت به قسمت‌های دوره
          </button>
          <Link
            href={courseUrl}
            className="text-xs text-gray-500 hover:underline"
          >
            لینک ثابت دوره
          </Link>
        </div>

        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-gray-200/60 shadow-md">
          <iframe
            src={activeEpisode.videoUrl}
            title={activeEpisode.title}
            className="w-full h-full border-0"
            allowFullScreen
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {episodes.map((ep) => (
        <button
          key={ep.id}
          type="button"
          onClick={() => setActiveEpisode(ep)}
          className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-gray-200 hover:border-blue-400 text-right transition-colors"
        >
          <span className="font-bold text-gray-800">{ep.title}</span>
          <Play className="w-4 h-4 text-blue-600" />
        </button>
      ))}
    </div>
  );
}