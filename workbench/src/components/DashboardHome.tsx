import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Flame,
  PlayCircle,
} from 'lucide-react';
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
  onOpenBank: (yearPreset?: string) => void;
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
  const [showZeroEx, setShowZeroEx] = useState<boolean>(false);

  const stats = useMemo(() => {
    const mainline = curriculum.filter((c) => c.hasExercises);
    const mainlineDone = mainline.filter((c) => chapterStatus[c.id] === 'done').length;
    const mainlineMins = mainline.reduce(
      (s, c) => s + (c.examReadMinutes ?? c.coreReadMinutes ?? c.readMinutes ?? 0),
      0
    );
    const correctCount = exercises.filter((e) => attempts[e.id]?.status === 'correct').length;
    const activeWrongCount = exercises.filter((e) => {
      const r = attempts[e.id];
      return r?.inWrongBook && !r.masteredAfterWrong;
    }).length;
    const recent2YCount = exercises.filter(
      (e) => e.year === '2023-2024' || e.year === '2025-2026'
    ).length;
    const totalVideos = curriculum.reduce((s, c) => s + c.videoCount, 0);
    const watchedCount = Object.values(watchedVideos).filter(Boolean).length;
    const videoSections = curriculum.filter((c) => c.videoCount > 0).length;
    return {
      mainlineTotal: mainline.length,
      mainlineDone,
      mainlineHours: (mainlineMins / 60).toFixed(1),
      mainlineMins,
      correctCount,
      activeWrongCount,
      recent2YCount,
      totalVideos,
      watchedCount,
      videoSections,
    };
  }, [curriculum, exercises, chapterStatus, attempts, watchedVideos]);

  const { mainlineGroups, zeroExItems } = useMemo(() => {
    const groups: { name: string; items: CurriculumItem[] }[] = [];
    const zeros: CurriculumItem[] = [];
    for (const item of curriculum) {
      if (!item.hasExercises) {
        zeros.push(item);
        continue;
      }
      let g = groups.find((x) => x.name === item.group);
      if (!g) {
        g = { name: item.group, items: [] };
        groups.push(g);
      }
      g.items.push(item);
    }
    return { mainlineGroups: groups, zeroExItems: zeros };
  }, [curriculum]);

  const resumeItem =
    curriculum.find((c) => c.id === lastChapterId) ??
    curriculum.find((c) => c.id === '2.5') ??
    curriculum[0];
  const readPct = stats.mainlineTotal
    ? Math.round((stats.mainlineDone / stats.mainlineTotal) * 100)
    : 0;
  const exPct = exercises.length ? Math.round((stats.correctCount / exercises.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Columns: Exam-First High-Score Syllabus */}
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h1
              style={{ fontSize: 'var(--fs-display)', letterSpacing: '-0.025em' }}
              className="font-bold text-[var(--text-primary)] m-0 leading-tight"
            >
              线性代数 · 高分冲刺作战地图
            </h1>
            <p className="fs-body text-[var(--text-secondary)] mt-2 mb-0 max-w-[62ch]">
              仅保留做题拿高分所需的一张表总结、考场起手式与必避易错坑：
              <strong className="text-[var(--text-primary)]">
                {stats.mainlineTotal} 讲主线覆盖 100% 353 真题
              </strong>
              ，主线速查合计仅约 <strong className="text-[var(--text-primary)]">{stats.mainlineHours} 小时</strong>（{stats.mainlineMins} 分钟）；标 <strong className="text-[var(--warn)]">🔥 高频</strong> 的 10 讲即覆盖 83.3% 考题。
            </p>
          </div>

          {/* 20 Exercise-Bearing Mainline Chapters */}
          <div className="space-y-7">
            {mainlineGroups.map((grp) => (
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
                        <div className="flex items-center gap-2.5 min-w-0">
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
                          {item.isHighFreq && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--warn-soft)] text-[var(--warn)] fs-ui font-semibold shrink-0">
                              <Flame className="w-3 h-3" />
                              高频
                            </span>
                          )}
                          {item.videoCount > 0 && (
                            <span className="inline-flex items-center gap-1 fs-ui font-medium text-[var(--accent)] shrink-0">
                              <PlayCircle className="w-3.5 h-3.5" />
                              {item.videoCount}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-5 fs-ui text-[var(--text-muted)] tabular-nums shrink-0">
                          <span>速查 {item.examReadMinutes ?? item.coreReadMinutes ?? item.readMinutes} 分钟</span>
                          <span className="text-[var(--text-primary)] font-semibold min-w-[96px] text-right">
                            {item.totalCount} 题
                            {item.synthesisCount > 0 ? ` (${item.synthesisCount}综)` : ''}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Collapsible 12 Zero-Exercise Concept Chapters */}
          {zeroExItems.length > 0 && (
            <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => setShowZeroEx((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[var(--bg-subtle)] ui-transition"
              >
                <span className="fs-ui font-semibold text-[var(--text-secondary)]">
                  📦 零真题概念速览与选读附录（{zeroExItems.length} 讲，纯冲高分可跳过）
                </span>
                {showZeroEx ? (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                )}
              </button>
              {showZeroEx && (
                <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] px-4">
                  {zeroExItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectChapter(item.id)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-[var(--accent)] ui-transition cursor-pointer"
                    >
                      <span className="fs-ui text-[var(--text-secondary)] truncate">
                        {item.title}
                      </span>
                      <span className="fs-ui text-[var(--text-muted)] tabular-nums shrink-0">
                        速查 {item.examReadMinutes ?? item.coreReadMinutes ?? item.readMinutes} 分钟 · 解锁后续 {item.futureUnlockCount} 题
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 3Blue1Brown & MIT 18.06 Quick Reference */}
          <section className="space-y-3 pt-2">
            <div className="pb-2 border-b-2 border-[var(--text-primary)]/85 flex items-baseline justify-between gap-2">
              <h2 className="fs-section font-bold text-[var(--text-primary)] m-0">
                🎬 3Blue1Brown &amp; MIT 18.06 视频直觉速救（卡壳时再看）
              </h2>
              <span className="fs-ui text-[var(--text-muted)] tabular-nums">
                覆盖 {stats.videoSections} 讲 / {stats.totalVideos} 节
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 rounded-lg">
              {curriculum
                .filter((c) => c.videos && c.videos.length > 0)
                .map((c) => (
                  <div key={`vid-${c.id}`} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectChapter(c.id)}
                      className="fs-ui font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {c.title}
                    </button>
                    <div className="flex flex-wrap gap-1.5">
                      {c.videos!.map((v) => {
                        const watched = Boolean(watchedVideos[v.id]);
                        return (
                          <a
                            key={v.id}
                            href={v.bilibiliUrl || v.youtubeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border fs-ui no-underline ui-transition ${
                              watched
                                ? 'border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                            }`}
                          >
                            <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {v.platform} {v.episode}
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

        {/* Right 4 Columns: Action-First Sprint Console */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[82px] bg-[var(--bg-surface)] p-6 rounded-lg border-t-2 border-t-[var(--accent)] space-y-5">
          <div className="space-y-1.5">
            <h2 className="fs-section font-bold text-[var(--text-primary)] m-0">
              考前极速入口
            </h2>
            <p className="fs-ui text-[var(--text-secondary)] m-0">
              {resumeItem ? `当前定位：${resumeItem.title}` : '从 2.5 逆矩阵开始刷题'}
            </p>
          </div>

          <div className="space-y-2.5">
            {resumeItem && (
              <button
                type="button"
                onClick={() => onSelectChapter(resumeItem.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white fs-body font-medium ui-transition tactile-press cursor-pointer"
              >
                <span>
                  进入刷题（速查 {resumeItem.examReadMinutes ?? resumeItem.coreReadMinutes ?? resumeItem.readMinutes} 分钟）
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenBank('RECENT_2Y')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--warn)]/40 bg-[var(--warn-soft)] hover:bg-[var(--warn)]/15 text-[var(--warn)] fs-ui font-semibold ui-transition tactile-press cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              <span>冲刺近两年真题（2023–2026 · {stats.recent2YCount} 题）</span>
            </button>
          </div>

          {/* Typographic Progress Ledger */}
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-4 fs-ui">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">高分主线（20 讲）</span>
                <span className="font-bold tabular-nums text-[var(--text-primary)]">
                  {stats.mainlineDone} / {stats.mainlineTotal}（{readPct}%）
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
                <span className="text-[var(--text-secondary)]">视频导学打卡</span>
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
                onClick={() => onOpenBank('ALL')}
                className="w-full py-2.5 flex items-center justify-between hover:text-[var(--accent)] cursor-pointer"
              >
                <span className="text-[var(--text-secondary)]">全部真题分类检索</span>
                <span className="font-bold tabular-nums text-[var(--accent)]">
                  {exercises.length} 题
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
          重构，汇编部分遵循{' '}
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            CC BY-NC-SA 4.0
          </a>
          。
        </div>
        <div>原试题、教材与视频版权归各自权利人所有，仅作非商业学习研读。</div>
      </footer>
    </div>
  );
};
