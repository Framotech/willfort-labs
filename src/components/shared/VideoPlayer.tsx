'use client';

import { ExternalLink } from 'lucide-react';
import { parseVideoSource } from '@/lib/video';

interface VideoPlayerProps {
  title: string;
  sourceUrl?: string;
  youtubeId?: string;
  thumbnailUrl?: string;
}

export default function VideoPlayer({
  title,
  sourceUrl = '',
  youtubeId = '',
  thumbnailUrl = '',
}: VideoPlayerProps) {
  const source = parseVideoSource(sourceUrl, youtubeId);

  if (source.type === 'youtube' || source.type === 'vimeo' || source.type === 'panopto') {
    return (
      <iframe
        title={title}
        src={source.embedUrl}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="block aspect-video w-full border-0 bg-slate-950"
      />
    );
  }

  if (source.type === 'mp4') {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        poster={thumbnailUrl || undefined}
        className="block aspect-video w-full bg-slate-950"
      >
        <source src={source.playbackUrl} type="video/mp4" />
      </video>
    );
  }

  if (source.type === 'external' && /^https?:\/\//i.test(source.playbackUrl)) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
        <p className="text-sm font-medium text-[var(--ink-primary)]">{title}</p>
        <p className="max-w-md text-xs text-[var(--ink-muted)]">
          This recorded session opens in an external institutional player.
        </p>
        <a
          href={source.playbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-[var(--accent-hover)]"
        >
          <span>Open Lecture Recording</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="grid aspect-video w-full place-items-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--ink-muted)]">
      No playable video attached yet.
    </div>
  );
}
