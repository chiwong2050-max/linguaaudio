'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import type { CuratedVideo } from '@/lib/curatedVideos';
import { formatDuration, videoEmbedSrc, videoPagePath } from '@/lib/videoUtils';

/**
 * Lite click-to-play YouTube embed: only the thumbnail is loaded on page load.
 * The youtube-nocookie iframe is created after the visitor presses play.
 * No outbound YouTube links: the title points to the video's on-site page.
 */
export default function LiteYouTube({
  video,
  showTitle = true,
  showCredit = true,
}: {
  video: CuratedVideo;
  showTitle?: boolean;
  showCredit?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const duration = formatDuration(video.duration_s);
  const embedSrc = videoEmbedSrc(video);

  return (
    <figure className="space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        {playing ? (
          <iframe
            src={embedSrc}
            title={video.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full text-left"
            aria-label={`Play video: ${video.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.thumb}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/35">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-lg">
                <Play size={26} fill="currentColor" aria-hidden />
              </span>
            </span>
            {duration && (
              <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
                {duration}
              </span>
            )}
          </button>
        )}
      </div>
      {(showTitle || showCredit) && (
        <figcaption className="space-y-1">
          {showTitle && (
            <p className="text-sm leading-snug font-medium">
              <Link href={videoPagePath(video)} className="hover:underline">
                {video.title}
              </Link>
            </p>
          )}
          {showCredit && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Credit: {video.channel}
              {duration ? ` · ${duration}` : ''}
            </p>
          )}
        </figcaption>
      )}
    </figure>
  );
}
