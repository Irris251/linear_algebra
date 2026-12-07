import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';
import { VideoGuideItem } from '../types';

interface VideoGuideCardProps {
  guides: VideoGuideItem[];
  watchedVideos: Record<string, boolean>;
  onToggleWatched: (videoId: string) => void;
}

export const VideoGuideCard: React.FC<VideoGuideCardProps> = ({
  guides,
  watchedVideos,
  onToggleWatched,
}) => {
  const allWatched = guides.length > 0 && guides.every((g) => Boolean(watchedVideos[g.id]));
  const [collapsed, setCollapsed] = useState<boolean>(false);

  if (guides.length === 0) return null;

  const watchedCount = guides.filter((g) => watchedVideos[g.id]).length;

  return (
    <section
      aria-label="视频直觉导学批注"
      className="mb-6 rounded-lg border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-surface)] px-4 sm:px-5 py-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-2 text-left cursor-pointer group"
        >
          <PlayCircle className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span className="fs-ui font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] ui-transition">
            视频直觉导学批注（建议先看动画再读推导）
          </span>
          <span className="fs-ui text-[var(--text-muted)] tabular-nums">
            {watchedCount}/{guides.length} 已看
          </span>
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
          )}
        </button>

        {allWatched && collapsed && (
          <span className="fs-ui font-medium text-[var(--success)]">本讲导学视频已全部观看</span>
        )}
      </div>

      {!collapsed && (
        <div className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {guides.map((g) => {
            const watched = Boolean(watchedVideos[g.id]);
            const is3b1b = g.platform === '3Blue1Brown';
            return (
              <div key={g.id} className="py-3 first:pt-3 last:pb-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 fs-ui">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          is3b1b
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'bg-[var(--ta-purple-bg)] text-[var(--synth)]'
                        }`}
                      >
                        {g.platform} · {g.episode}
                      </span>
                      <span className="text-[var(--text-muted)] tabular-nums">{g.duration}</span>
                      <span className="font-medium text-[var(--warn)]">{g.whenToWatch}</span>
                    </div>

                    <div className="fs-body font-semibold text-[var(--text-primary)]">{g.title}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleWatched(g.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md fs-ui font-medium ui-transition cursor-pointer ${
                      watched
                        ? 'bg-[var(--success-soft)] text-[var(--success)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {watched ? '已看完' : '标记已看'}
                  </button>
                </div>

                <p className="fs-ui text-[var(--text-secondary)] m-0 leading-relaxed">
                  <strong className="text-[var(--text-primary)]">为什么看：</strong>
                  {g.whyWatch}
                </p>

                {g.watchPrompts.length > 0 && (
                  <ul className="m-0 pl-4 space-y-0.5 fs-ui text-[var(--text-secondary)] list-disc">
                    {g.watchPrompts.map((q, i) => (
                      <li key={i}>带着问题看：{q}</li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {g.bilibiliUrl && (
                    <a
                      href={g.bilibiliUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white fs-ui font-medium no-underline ui-transition"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      B站中字分P直达
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>
                  )}
                  <a
                    href={g.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] fs-ui font-medium no-underline ui-transition"
                  >
                    {is3b1b ? 'YouTube 官方播放列表' : 'MIT OCW 官方课程页'}
                    <ExternalLink className="w-3 h-3 opacity-75" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
