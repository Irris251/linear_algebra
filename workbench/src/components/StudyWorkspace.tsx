import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Flame,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  Zap,
} from 'lucide-react';
import {
  AttemptRecord,
  ChapterBundle,
  ChapterStatus,
  CurriculumItem,
  DATA_CACHE_VERSION,
  FullChapterPayload,
  ReadingMode,
} from '../types';
import { renderInlineMathHtml } from '../lib/markdown';
import { ExerciseCard } from './ExerciseCard';
import { MathMarkdown } from './MathMarkdown';
import { VideoGuideCard } from './VideoGuideCard';

interface StudyWorkspaceProps {
  curriculum: CurriculumItem[];
  activeChapterId: string;
  bundle: ChapterBundle | null;
  loading: boolean;
  loadError: string;
  chapterStatus: Record<string, ChapterStatus>;
  attempts: Record<string, AttemptRecord>;
  watchedVideos: Record<string, boolean>;
  theme: 'light' | 'dark';
  readingMode: ReadingMode;
  sidebarOpen: boolean;
  practiceOpen: boolean;
  practiceWidth: number;
  focusExerciseId: string | null;
  onToggleSidebar: () => void;
  onTogglePractice: () => void;
  onResizePractice: (nextWidth: number) => void;
  onChangeReadingMode: (mode: ReadingMode) => void;
  onSelectChapter: (sectionId: string) => void;
  onToggleChapterDone: (sectionId: string) => void;
  onToggleVideoWatched: (videoId: string) => void;
  onUpdateAttempt: (exerciseId: string, updater: (prev: AttemptRecord) => AttemptRecord) => void;
  onClearFocusExercise: () => void;
}

type PracticeTab = 'all' | 'direct' | 'synthesis' | 'wrong';
type MobileTab = 'read' | 'practice';

export const StudyWorkspace: React.FC<StudyWorkspaceProps> = ({
  curriculum,
  activeChapterId,
  bundle,
  loading,
  loadError,
  chapterStatus,
  attempts,
  watchedVideos,
  theme,
  readingMode,
  sidebarOpen,
  practiceOpen,
  practiceWidth,
  focusExerciseId,
  onToggleSidebar,
  onTogglePractice,
  onResizePractice,
  onChangeReadingMode,
  onSelectChapter,
  onToggleChapterDone,
  onToggleVideoWatched,
  onUpdateAttempt,
  onClearFocusExercise,
}) => {
  const readerScrollRef = useRef<HTMLDivElement>(null);
  const fullCacheRef = useRef<Record<string, FullChapterPayload>>({});
  const draggingRef = useRef<boolean>(false);

  const [practiceTab, setPracticeTab] = useState<PracticeTab>('all');
  const [mobileTab, setMobileTab] = useState<MobileTab>('read');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [tocOpen, setTocOpen] = useState<boolean>(true);
  const [zeroExOpen, setZeroExOpen] = useState<boolean>(false);
  const [unlocksExpanded, setUnlocksExpanded] = useState<boolean>(false);
  const [readerScrolled, setReaderScrolled] = useState<boolean>(false);

  const [fullPayload, setFullPayload] = useState<FullChapterPayload | null>(null);
  const [fullLoading, setFullLoading] = useState<boolean>(false);
  const [fullError, setFullError] = useState<string>('');

  const sectionTitles = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of curriculum) m[c.id] = c.title;
    return m;
  }, [curriculum]);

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

  // Auto-open zero-exercise drawer if user explicitly navigates to a 0-exercise chapter
  useEffect(() => {
    if (zeroExItems.some((z) => z.id === activeChapterId)) {
      setZeroExOpen(true);
    }
  }, [activeChapterId, zeroExItems]);

  useEffect(() => {
    setPracticeTab('all');
    if (!focusExerciseId) {
      setMobileTab('read');
    }
    setUnlocksExpanded(false);
    setReaderScrolled(false);
    setFullError('');
    setFullPayload(fullCacheRef.current[activeChapterId] ?? null);
    readerScrollRef.current?.scrollTo({ top: 0 });
  }, [activeChapterId, focusExerciseId]);

  // Lazy-load full layered textbook only when readingMode === 'full'
  useEffect(() => {
    if (readingMode !== 'full' || !activeChapterId) return;
    const cached = fullCacheRef.current[activeChapterId];
    if (cached) {
      setFullPayload(cached);
      return;
    }
    let alive = true;
    setFullLoading(true);
    setFullError('');
    fetch(`./data/chapters_full/${encodeURIComponent(activeChapterId)}.json?v=${DATA_CACHE_VERSION}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<FullChapterPayload>;
      })
      .then((data) => {
        if (!alive) return;
        fullCacheRef.current[activeChapterId] = data;
        setFullPayload(data);
        setFullLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setFullError(String(err));
        setFullLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [readingMode, activeChapterId]);

  // Auto-locate highlighted exercise from global search
  useEffect(() => {
    if (!focusExerciseId || loading || !bundle) return;
    setPracticeTab('all');
    setMobileTab('practice');
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`exercise-${focusExerciseId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    const timer = window.setTimeout(() => {
      onClearFocusExercise();
    }, 2600);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [focusExerciseId, loading, bundle, onClearFocusExercise]);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const w = Math.max(360, Math.min(680, window.innerWidth - e.clientX));
      onResizePractice(w);
    };
    const handleUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [onResizePractice]);

  const startResize = () => {
    draggingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const exercises = bundle?.exercises ?? [];
  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      if (practiceTab === 'direct') return !ex.is_synthesis;
      if (practiceTab === 'synthesis') return ex.is_synthesis;
      if (practiceTab === 'wrong') {
        const r = attempts[ex.id];
        return Boolean(r?.inWrongBook && !r.masteredAfterWrong);
      }
      return true;
    });
  }, [exercises, practiceTab, attempts]);

  const exerciseStats = useMemo(() => {
    let done = 0;
    let synth = 0;
    let wrong = 0;
    for (const ex of exercises) {
      const r = attempts[ex.id];
      if (r?.status === 'correct') done++;
      if (ex.is_synthesis) synth++;
      if (r?.inWrongBook && !r.masteredAfterWrong) wrong++;
    }
    return { total: exercises.length, done, synth, direct: exercises.length - synth, wrong };
  }, [exercises, attempts]);

  const showingFull =
    readingMode === 'full' && fullPayload !== null && fullPayload.id === activeChapterId;
  const activeToc = showingFull ? fullPayload.toc : bundle?.toc ?? [];
  const activeMarkdown = showingFull ? fullPayload.markdown : bundle?.markdown ?? '';

  const scrollToHeading = (tocIdx: number) => {
    setMobileDrawerOpen(false);
    setMobileTab('read');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`heading-sec-${tocIdx}`);
      if (!el) return;
      let parent: HTMLElement | null = el.parentElement;
      while (parent) {
        if (parent.tagName === 'DETAILS') {
          (parent as HTMLDetailsElement).open = true;
        }
        parent = parent.parentElement;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const prevInfo = bundle?.prevId ? curriculum.find((c) => c.id === bundle.prevId) : null;
  const nextInfo = bundle?.nextId ? curriculum.find((c) => c.id === bundle.nextId) : null;
  const isDone = chapterStatus[activeChapterId] === 'done';

  const renderSidebarItem = (item: CurriculumItem) => {
    const active = item.id === activeChapterId;
    const st = chapterStatus[item.id] || 'unread';
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectChapter(item.id);
          setMobileDrawerOpen(false);
        }}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left fs-ui border-l-2 ui-transition cursor-pointer ${
          active
            ? 'border-l-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
            : item.isOptional || !item.hasExercises
            ? 'border-l-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            : 'border-l-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              st === 'done'
                ? 'text-[var(--success)]'
                : active
                ? 'text-[var(--accent)]'
                : 'text-[var(--border-strong)]'
            }`}
          />
          <span className="truncate">{item.title}</span>
        </span>
        <span className="shrink-0 flex items-center gap-1 tabular-nums fs-ui text-[var(--text-muted)]">
          {item.isHighFreq && (
            <Flame className="w-3.5 h-3.5 text-[var(--warn)]" aria-label="高频真题" />
          )}
          {item.videoCount > 0 && (
            <PlayCircle className="w-3.5 h-3.5 text-[var(--accent)]" aria-label="含视频导学" />
          )}
          {item.totalCount > 0 && <span className="font-medium">{item.totalCount}</span>}
        </span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[var(--bg-surface)]">
      {/* Current Section TOC */}
      {bundle && activeToc.length > 0 && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70">
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between fs-ui font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <List className="w-4 h-4 text-[var(--accent)]" />
              本讲大纲
              <span className="tabular-nums text-[var(--text-muted)] font-normal">
                {activeToc.length}
              </span>
            </span>
            {tocOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          {tocOpen && (
            <div className="max-h-52 overflow-y-auto px-2.5 pb-2.5 space-y-0.5">
              {activeToc.map((item, idx) => (
                <button
                  key={`${item.text}-${idx}`}
                  type="button"
                  onClick={() => scrollToHeading(idx)}
                  className={`w-full text-left rounded py-1 px-2 fs-ui text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--bg-surface)] truncate cursor-pointer ui-transition ${
                    item.level === 3 ? 'pl-5 text-[var(--text-muted)]' : 'font-medium'
                  }`}
                  title={item.text}
                  dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(item.text) }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Exam-First Sidebar: 20 Mainline Chapters + Collapsible 12 Zero-Exercise Chapters */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        <div className="px-2 flex items-center justify-between fs-ui font-semibold text-[var(--text-primary)]">
          <span>🔥 高分主线（{curriculum.length - zeroExItems.length} 讲）</span>
          <span className="text-[var(--text-muted)] font-normal">353 题</span>
        </div>

        {mainlineGroups.map((grp) => (
          <div key={grp.name}>
            <div className="px-2 pb-1 fs-ui font-semibold text-[var(--text-muted)]">
              {grp.name}
            </div>
            <div className="space-y-0.5">{grp.items.map(renderSidebarItem)}</div>
          </div>
        ))}

        {zeroExItems.length > 0 && (
          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setZeroExOpen((v) => !v)}
              className="w-full px-2 py-1.5 flex items-center justify-between fs-ui font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span>📦 零真题概念速览（{zeroExItems.length} 讲）</span>
              {zeroExOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
            {zeroExOpen && (
              <div className="mt-1 space-y-0.5">{zeroExItems.map(renderSidebarItem)}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const practicePanelContent = (
    <div className="h-full flex flex-col bg-[var(--bg-surface)]">
      {/* Clean Underline Header + Practice Filter Tabs */}
      <div className="px-5 pt-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between gap-2 pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <span className="fs-section font-bold text-[var(--text-primary)]">随堂真题</span>
            <span className="fs-ui text-[var(--text-muted)] tabular-nums">
              已掌握 {exerciseStats.done} / {exerciseStats.total}
            </span>
          </div>
          <button
            type="button"
            onClick={onTogglePractice}
            className="hidden lg:inline-flex items-center p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            title="收起右侧练习区"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>

        {exerciseStats.total > 0 && (
          <div role="tablist" aria-label="本讲习题分组" className="flex items-center gap-5 -mb-px">
            {(
              [
                ['all', `全部 ${exerciseStats.total}`],
                ['direct', `直达 ${exerciseStats.direct}`],
                ['synthesis', `综合 ${exerciseStats.synth}`],
                ['wrong', `错题 ${exerciseStats.wrong}`],
              ] as [PracticeTab, string][]
            )
              .filter(([k]) => (k === 'synthesis' ? exerciseStats.synth > 0 : true))
              .map(([key, label]) => {
                const active = practiceTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPracticeTab(key)}
                    className={`py-2 fs-ui font-medium border-b-2 tabular-nums ui-transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Hairline-Separated Exercise Ledger */}
      <div className="flex-1 overflow-y-auto px-5">
        {loading ? (
          <div className="py-12 text-center fs-ui text-[var(--text-muted)]">正在加载随堂真题...</div>
        ) : filteredExercises.length > 0 ? (
          <div>
            {filteredExercises.map((ex, i) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                attempt={attempts[ex.id]}
                sectionTitles={sectionTitles}
                theme={theme}
                indexLabel={`#${i + 1}`}
                highlighted={focusExerciseId === ex.id}
                onUpdateAttempt={onUpdateAttempt}
                onJumpSection={onSelectChapter}
              />
            ))}
          </div>
        ) : exerciseStats.total > 0 ? (
          <div className="py-10 text-center fs-ui text-[var(--text-secondary)]">
            当前分组暂无待处理题目。
          </div>
        ) : (
          <div className="py-8 space-y-4">
            <div className="fs-section font-semibold text-[var(--text-primary)]">
              零真题概念底座 · 建议速扫速查表后直奔后续真题
            </div>
            <p className="fs-body text-[var(--text-secondary)] m-0">
              本讲不直接出期末大题，涉及其前置知识的真题已全部汇总在下方对应高分章节：
            </p>
            {bundle && bundle.futureUnlocks.length > 0 && (
              <div className="pt-3 border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {bundle.futureUnlocks.slice(0, 10).map((u) => (
                  <button
                    key={`${u.id}-${u.target_section}`}
                    type="button"
                    onClick={() => onSelectChapter(u.target_section)}
                    className="w-full flex items-center justify-between gap-2 py-2.5 text-left fs-ui hover:text-[var(--accent)] cursor-pointer ui-transition"
                  >
                    <span className="truncate text-[var(--text-primary)]">
                      <span className="font-semibold tabular-nums mr-2">{u.id}</span>
                      {u.main_l_name}
                    </span>
                    <span className="shrink-0 text-[var(--accent)] font-medium tabular-nums">
                      前往 {u.target_section}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100dvh-var(--header-h))] overflow-hidden">
      {/* Mobile secondary bar (< lg) */}
      <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[var(--text-primary)] bg-[var(--bg-subtle)] fs-ui font-medium cursor-pointer"
        >
          <List className="w-4 h-4" />
          目录大纲
        </button>

        <div
          role="tablist"
          aria-label="阅读或练习切换"
          className="inline-flex rounded-lg bg-[var(--bg-subtle)] p-0.5 border border-[var(--border-subtle)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'read'}
            onClick={() => setMobileTab('read')}
            className={`px-3 py-1.5 rounded-md fs-ui font-medium cursor-pointer ${
              mobileTab === 'read'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            高分速查
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'practice'}
            onClick={() => setMobileTab('practice')}
            className={`px-3 py-1.5 rounded-md fs-ui font-medium tabular-nums cursor-pointer ${
              mobileTab === 'practice'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            随堂练习 ({exerciseStats.total})
          </button>
        </div>
      </div>

      {/* Main 3-Pane Split */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {sidebarOpen && (
          <aside className="hidden lg:block w-[276px] shrink-0 border-r border-[var(--border-subtle)] h-full overflow-hidden">
            {sidebarContent}
          </aside>
        )}

        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="w-[84vw] max-w-[320px] h-full shadow-2xl border-r border-[var(--border-subtle)]">
              {sidebarContent}
            </div>
            <button
              type="button"
              aria-label="关闭目录"
              onClick={() => setMobileDrawerOpen(false)}
              className="flex-1 bg-black/45"
            />
          </div>
        )}

        {/* Center Editorial Reading Desk */}
        <main
          ref={readerScrollRef}
          onScroll={(e) => setReaderScrolled((e.currentTarget as HTMLDivElement).scrollTop > 10)}
          className={`flex-1 min-w-0 h-full overflow-y-auto bg-[var(--bg-canvas)] ${
            mobileTab === 'practice' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Quiet Utility Bar */}
          <div
            className={`sticky top-0 z-20 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 ui-transition ${
              readerScrolled
                ? 'bg-[var(--bg-canvas)]/95 backdrop-blur border-b border-[var(--border-subtle)]'
                : 'bg-[var(--bg-canvas)] border-b border-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleSidebar}
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md fs-ui text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer ui-transition"
                title={sidebarOpen ? '收起目录侧栏' : '展开目录侧栏'}
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <PanelLeftOpen className="w-4 h-4" />
                )}
                <span>目录</span>
              </button>

              {bundle && (
                <span className="hidden sm:inline-flex items-center gap-1.5 fs-ui text-[var(--text-muted)] tabular-nums px-2">
                  <span>
                    {showingFull
                      ? `完整教材约 ${bundle.fullReadMinutes ?? bundle.readMinutes} 分钟`
                      : `速查约 ${bundle.examReadMinutes ?? bundle.coreReadMinutes ?? bundle.readMinutes} 分钟`}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Mode Switch: Exam-First Lite vs Lazy-Loaded Full Textbook */}
              <div
                role="radiogroup"
                aria-label="内容视图切换"
                className="inline-flex items-center rounded-md bg-[var(--bg-subtle)] p-0.5 border border-[var(--border-subtle)]"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={readingMode === 'lite'}
                  onClick={() => onChangeReadingMode('lite')}
                  title="仅展示速查一张表、考场起手式与必避易错坑"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded fs-ui font-medium ui-transition cursor-pointer ${
                    readingMode === 'lite'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>⚡ 高分极简</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={readingMode === 'full'}
                  onClick={() => onChangeReadingMode('full')}
                  title="按需懒加载完整 Strang × 北邮讲义推导与教材课后题"
                  className={`px-2.5 py-1 rounded fs-ui font-medium ui-transition cursor-pointer ${
                    readingMode === 'full'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  📖 完整教材
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleChapterDone(activeChapterId)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md fs-ui font-medium ui-transition tactile-press cursor-pointer ${
                  isDone
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isDone ? '本讲已通关' : '标记通关'}
              </button>

              {!practiceOpen && (
                <button
                  type="button"
                  onClick={onTogglePractice}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white fs-ui font-medium ui-transition tactile-press cursor-pointer"
                >
                  <PanelRightOpen className="w-4 h-4" />
                  随堂练习 ({exerciseStats.total})
                </button>
              )}
            </div>
          </div>

          <div className="max-w-[740px] mx-auto px-5 sm:px-10 pt-4 pb-16">
            {loading ? (
              <div className="py-16 text-center fs-body text-[var(--text-muted)]">
                正在加载高分速查卡...
              </div>
            ) : loadError ? (
              <div className="border-l-2 border-[var(--danger)] bg-[var(--danger-soft)] p-4 fs-body text-[var(--danger)]">
                加载失败：{loadError}
              </div>
            ) : bundle ? (
              <>
                <VideoGuideCard
                  guides={bundle.videoGuides || []}
                  watchedVideos={watchedVideos}
                  onToggleWatched={onToggleVideoWatched}
                />

                {readingMode === 'full' && fullLoading ? (
                  <div className="py-12 text-center fs-body text-[var(--text-muted)]">
                    正在按需加载完整教材正文与课后习题...
                  </div>
                ) : readingMode === 'full' && fullError ? (
                  <div className="border-l-2 border-[var(--danger)] bg-[var(--danger-soft)] p-4 fs-body text-[var(--danger)]">
                    加载完整教材失败：{fullError}
                  </div>
                ) : (
                  <MathMarkdown
                    markdown={activeMarkdown}
                    theme={theme}
                    onNavigateChapter={onSelectChapter}
                  />
                )}

                {readingMode === 'lite' && bundle.hasFullBundle && bundle.id !== '3.0.2' && (
                  <div className="mt-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="fs-ui text-[var(--text-secondary)]">
                      当前为<strong className="text-[var(--text-primary)]">高分极简速查卡</strong>
                      （约 {bundle.examReadMinutes ?? bundle.coreReadMinutes ?? bundle.readMinutes} 分钟）。做题遇到定理不会推或想看教材例题时，可按需展开完整教材（约 {bundle.fullReadMinutes ?? bundle.readMinutes} 分钟）。
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeReadingMode('full')}
                      className="shrink-0 px-3.5 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] fs-ui font-medium text-[var(--text-primary)] ui-transition cursor-pointer"
                    >
                      📖 按需加载完整教材
                    </button>
                  </div>
                )}

                {/* Quiet Metadata Footer + Downstream Unlock Preview */}
                <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 fs-ui text-[var(--text-muted)] tabular-nums">
                    <span>
                      {bundle.group}
                      {bundle.isSupplement ? ' / 增补讲义' : ''}
                    </span>
                    <span>
                      高分速查 {bundle.examReadMinutes ?? bundle.coreReadMinutes ?? bundle.readMinutes} 分钟 / 完整教材 {bundle.fullReadMinutes ?? bundle.readMinutes} 分钟
                    </span>
                  </div>

                  {bundle.futureUnlocks.length > 0 && (
                    <div className="bg-[var(--bg-subtle)] rounded-md px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setUnlocksExpanded((v) => !v)}
                        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 fs-ui font-semibold text-[var(--text-primary)]">
                          <Compass className="w-4 h-4 text-[var(--accent)]" />
                          本讲参与解锁的后续综合真题（{bundle.futureUnlocks.length} 题）
                        </span>
                        {unlocksExpanded ? (
                          <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                        )}
                      </button>

                      {unlocksExpanded && (
                        <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                          {bundle.futureUnlocks.map((u) => (
                            <button
                              key={`${u.id}-${u.target_section}`}
                              type="button"
                              onClick={() => onSelectChapter(u.target_section)}
                              className="flex items-center justify-between gap-2 py-1.5 text-left fs-ui hover:text-[var(--accent)] cursor-pointer"
                            >
                              <span className="truncate text-[var(--text-primary)]">
                                <span className="font-semibold tabular-nums mr-1.5">{u.id}</span>
                                {u.main_l_name}
                              </span>
                              <span className="shrink-0 text-[var(--accent)] font-medium tabular-nums">
                                {u.target_section}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Mobile Single Primary Action CTA */}
                {exerciseStats.total > 0 && (
                  <div className="lg:hidden mt-8">
                    <button
                      type="button"
                      onClick={() => setMobileTab('practice')}
                      className="w-full py-3 rounded-lg bg-[var(--accent)] text-white font-medium fs-body flex items-center justify-center gap-2 tactile-press cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      进入本讲随堂真题（{exerciseStats.total} 题）
                    </button>
                  </div>
                )}

                {/* Prev / Next Editorial Navigation */}
                <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {prevInfo ? (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(prevInfo.id)}
                      className="flex items-center gap-2.5 text-left text-[var(--text-secondary)] hover:text-[var(--accent)] ui-transition cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="fs-ui text-[var(--text-muted)]">上一讲</div>
                        <div className="fs-body font-medium text-[var(--text-primary)]">
                          {prevInfo.title}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextInfo && (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(nextInfo.id)}
                      className="flex items-center justify-end gap-2.5 text-right text-[var(--text-secondary)] hover:text-[var(--accent)] ui-transition cursor-pointer"
                    >
                      <div>
                        <div className="fs-ui text-[var(--text-muted)]">下一讲</div>
                        <div className="fs-body font-medium text-[var(--text-primary)]">
                          {nextInfo.title}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </main>

        {/* Desktop Drag Resize Hairline */}
        {practiceOpen && (
          <div
            onMouseDown={startResize}
            title="左右拖动调整随堂练习区宽度"
            className="hidden lg:block w-1 shrink-0 cursor-col-resize bg-[var(--border-subtle)] hover:bg-[var(--accent)] ui-transition"
          />
        )}

        {/* Single Unified Practice Drawer */}
        <aside
          style={{ '--practice-w': `${practiceWidth}px` } as React.CSSProperties}
          className={`${mobileTab === 'practice' ? 'block w-full' : 'hidden'} ${
            practiceOpen ? 'lg:block lg:w-[var(--practice-w)]' : 'lg:hidden'
          } shrink-0 h-full overflow-hidden`}
        >
          {practicePanelContent}
        </aside>
      </div>
    </div>
  );
};
