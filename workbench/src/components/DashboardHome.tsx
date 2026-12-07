import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, PlayCircle } from 'lucide-react';
import { AttemptRecord, ChapterStatus, CurriculumItem, ExerciseItem } from '../types';

interface DashboardHomeProps {
  curriculum: CurriculumItem[];
  exercises: ExerciseItem[];
  chapterStatus: Record<string, ChapterStatus>;
  attempts: Record<string, AttemptRecord>;
  watchedVideos: Record<string, boolean>;
  lastChapterId: string;
  onSelectChapter: (sectionId: string) => void;
  onOpenWrongBook: () => void;
  onOpenBank: () => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  curriculum,
  exercises,
  chapterStatus,
  attempts,
  watchedVideos,
  lastChapterId,
  onSelectChapter,
  onOpenWrongBook,
  onOpenBank,
}) => {
  const stats = useMemo(() => {
    const coreChaps = curriculum.filter((c) => !c.isOptional);
    const coreDone = coreChaps.filter((c) => chapterStatus[c.id] === 'done').length;
    const correctCount = exercises.filter((e) => attempts[e.id]?.status === 'correct').length;
    const activeWrongCount = exercises.filter((e) => {
      const r = attempts[e.id];
      return r?.inWrongBook && !r.masteredAfterWrong;
    }).length;
    const synthesisTotal = exercises.filter((e) => e.is_synthesis).length;
    const totalVideos = curriculum.reduce((s, c) => s + c.videoCount, 0);
    const watchedCount = Object.values(watchedVideos).filter(Boolean).length;
    const videoSections = curriculum.filter((c) => c.videoCount > 0).length;
    return {
      coreTotal: coreChaps.length,
      coreDone,
      correctCount,
      activeWrongCount,
      synthesisTotal,
      totalVideos,
      watchedCount,
      videoSections,
    };
  }, [curriculum, exercises, chapterStatus, attempts, watchedVideos]);

  const grouped = useMemo(() => {
    const groups: { name: string; items: CurriculumItem[] }[] = [];
    for (const item of curriculum) {
      let g = groups.find((x) => x.name === item.group);
      if (!g) {
        g = { name: item.group, items: [] };
        groups.push(g);
      }
      g.items.push(item);
    }
    return groups;
  }, [curriculum]);

  const resumeItem = curriculum.find((c) => c.id === lastChapterId) ?? curriculum[0];
  const readPct = stats.coreTotal ? Math.round((stats.coreDone / stats.coreTotal) * 100) : 0;
  const exPct = exercises.length ? Math.round((stats.correctCount / exercises.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Columns: Structured Syllabus Ledger */}
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h1
              style={{ fontSize: 'var(--fs-display)', letterSpacing: '-0.025em' }}
              className="font-bold text-[var(--text-primary)] m-0 leading-tight"
            >
              精简直觉学习地图（3b1b 视频 × 主干精讲 × 真题）
            </h1>
            <p className="fs-body text-[var(--text-secondary)] mt-2 mb-0 max-w-[60ch]">
              专为「知道概念但不够熟悉」设计：默认折叠冗长算例推导与教材习题，主干直奔核心直觉；标记播放图标的章节自带 3Blue1Brown / MIT 18.06 动画导学批注。
            </p>
          </div>

          <div className="space-y-8">
            {grouped.map((grp) => (
              <section key={grp.name}>
                <div className="pb-2 border-b-2 border-[var(--text-primary)]/85 flex items-baseline justify-between gap-2">
                  <h2 className="fs-section font-bold text-[var(--text-primary)] m-0">
                    {grp.name}
                  </h2>
                  <span className="fs-ui text-[var(--text-muted)] tabular-nums">
                    {grp.items.length} 讲 / {grp.items.reduce((s, i) => s + i.totalCount, 0)} 题
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
                  {grp.items.map((item) => {
                    const st = chapterStatus[item.id] || 'unread';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectChapter(item.id)}
                        className="w-full py-3 flex flex-wrap items-center justify-between gap-3 text-left hover:text-[var(--accent)] ui-transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              st === 'done'
                                ? 'text-[var(--success)]'
                                : st === 'reading'
                                ? 'text-[var(--accent)]'
                                : 'text-[var(--border-strong)]'
                            }`}
                          />
                          <span className="fs-body font-medium text-[var(--text-primary)] truncate">
                            {item.title}
                          </span>
                          {item.videoCount > 0 && (
                            <span className="inline-flex items-center gap-1 fs-ui font-medium text-[var(--accent)] shrink-0">
                              <PlayCircle className="w-3.5 h-3.5" />
                              {item.videoCount} 视频
                            </span>
                          )}
                          {item.isSupplement && (
                            <span className="fs-ui font-medium text-[var(--synth)] shrink-0">
                              增补讲义
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-5 fs-ui text-[var(--text-muted)] tabular-nums shrink-0">
                          <span>主干 {item.coreReadMinutes} 分钟</span>
                          <span className="text-[var(--text-primary)] font-medium min-w-[112px] text-right">
                            {item.totalCount > 0
                              ? `${item.totalCount} 题${item.synthesisCount > 0 ? ` (${item.synthesisCount}综)` : ''}`
                              : item.futureUnlockCount > 0
                              ? `解锁后续 ${item.futureUnlockCount} 题`
                              : '随讲附教材原题'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* 3Blue1Brown & MIT 18.06 Video Quick Reference */}
          <section className="space-y-3 pt-2">
            <div className="pb-2 border-b-2 border-[var(--text-primary)]/85 flex items-baseline justify-between gap-2">
              <h2 className="fs-section font-bold text-[var(--text-primary)] m-0">
                🎬 3Blue1Brown &amp; MIT 18.06 视频导学 × 章节速查
              </h2>
              <span className="fs-ui text-[var(--text-muted)] tabular-nums">
                覆盖 {stats.videoSections} 讲 / {stats.totalVideos} 节
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 rounded-lg">
              {curriculum
                .filter((c) => c.videos && c.videos.length > 0)
                .map((c) => (
                  <div key={`vid-${c.id}`} className="py-3 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectChapter(c.id)}
                      className="fs-ui font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {c.title}
                    </button>
                    <div className="flex flex-wrap gap-2">
                      {c.videos!.map((v) => {
                        const watched = Boolean(watchedVideos[v.id]);
                        return (
                          <a
                            key={v.id}
                            href={v.bilibiliUrl || v.youtubeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border fs-ui no-underline ui-transition ${
                              watched
                                ? 'border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                            }`}
                          >
                            <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {v.platform} {v.episode}（{v.duration}）
                            </span>
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Sticky Continuity & Mastery Ledger */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[82px] bg-[var(--bg-surface)] p-6 rounded-lg border-t-2 border-t-[var(--accent)] space-y-6">
          <div className="space-y-2">
            <h2 className="fs-section font-bold text-[var(--text-primary)] m-0">
              恢复最近学习节奏
            </h2>
            <p className="fs-ui text-[var(--text-secondary)] m-0">
              {resumeItem ? `上次停留：${resumeItem.title}` : '准备开始 1.1'}
            </p>
          </div>

          {resumeItem && (
            <button
              type="button"
              onClick={() => onSelectChapter(resumeItem.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white fs-body font-medium ui-transition tactile-press cursor-pointer"
            >
              <span>继续精读与随堂练习</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Typographic Progress Ledger */}
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-4 fs-ui">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">主线讲义进度</span>
                <span className="font-bold tabular-nums text-[var(--text-primary)]">
                  {stats.coreDone} / {stats.coreTotal}（{readPct}%）
                </span>
              </div>
              <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] ui-transition"
                  style={{ width: `${readPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">真题已掌握</span>
                <span className="font-bold tabular-nums text-[var(--success)]">
                  {stats.correctCount} / {exercises.length}（{exPct}%）
                </span>
              </div>
              <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--success)] ui-transition"
                  style={{ width: `${exPct}%` }}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">
                  视频导学打卡（覆盖 {stats.videoSections} 讲）
                </span>
                <span className="font-bold tabular-nums text-[var(--accent)]">
                  {stats.watchedCount} / {stats.totalVideos} 节
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenWrongBook}
                className="w-full py-2.5 flex items-center justify-between hover:text-[var(--accent)] cursor-pointer"
              >
                <span className="text-[var(--text-secondary)]">当前待攻克错题</span>
                <span className="font-bold tabular-nums text-[var(--danger)]">
                  {stats.activeWrongCount} 题
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenBank}
                className="w-full py-2.5 flex items-center justify-between hover:text-[var(--accent)] cursor-pointer"
              >
                <span className="text-[var(--text-secondary)]">后置跨章综合题</span>
                <span className="font-bold tabular-nums text-[var(--synth)]">
                  {stats.synthesisTotal} 题
                </span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Discreet Open-Source Attribution Footer */}
      <footer className="mt-12 pt-6 border-t border-[var(--border-subtle)] fs-ui text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-3">
        <div>
          基于{' '}
          <a
            href="https://github.com/Lingfengalg/linear-algebra-workbench"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            linear-algebra-workbench
          </a>
          、
          <a
            href="https://github.com/AuroraRubbish/BuptStudyRoom/tree/main/bupt-classified"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            大邮分类集
          </a>{' '}
          与{' '}
          <a
            href="https://github.com/ArtveFlinaInBupt/bump-archive"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            大邮数学集
          </a>{' '}
          精简重构，汇编内容遵循{' '}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            CC BY-NC-SA 4.0
          </a>
          ；视频导学链接至{' '}
          <a
            href="https://www.3blue1brown.com/topics/linear-algebra"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            3Blue1Brown
          </a>{' '}
          与{' '}
          <a
            href="https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            MIT 18.06
          </a>
          。
        </div>
        <div>原试题、教材与视频版权归各自权利人所有，仅作非商业学习研读。</div>
      </footer>
    </div>
  );
};
