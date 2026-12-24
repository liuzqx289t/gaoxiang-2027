import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Search,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  XCircle,
  Briefcase,
  EyeOff,
  Eye,
  PenLine,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Star,
  Flame
} from 'lucide-react';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../data/lessons';
import { SECTION_IMPORTANCE, SECTION_STAR_LEGEND, renderStars } from '../data/sectionImportance';
import { QUIZ_QUESTIONS } from '../data/questions';
import { ChapterDiagram } from './ChapterDiagram';
import { NeuralAudioPlayer } from './NeuralAudioPlayer';
import type { AppTab, ChapterLessonSection, LessonMiniQuiz, StudyProgressState } from '../types';

interface ChaptersViewProps {
  progress: StudyProgressState;
  initialFilter?: string;
  onToggleChapter: (chapterId: number) => void;
  onToggleLesson: (lessonId: string) => void;
  onSaveLessonNote: (lessonId: string, note: string) => void;
  onNavigate: (tab: AppTab, filter?: string) => void;
}

const OPT_LABELS = ['A', 'B', 'C', 'D'];

const RECALL_REGEX =
  /(【[^】]{1,22}】|\b(?:EVM|CPM|PERT|WBS|CCB|PMO|DCMM|CMMI|ITSS|RPO|RTO|SMART|RACI|SWOT|EMV|NPV|TCPI|FFP|FPIF|CPFF|CPIF|T&M|FCA|PCA|BSC|BPR|BPI|SECI|IaaS|PaaS|SaaS|OSI|TCP|UDP|RAG|CIA|PV|EV|AC|CV|SV|CPI|SPI|BAC|EAC|ETC)\b|\d+(?:\.\d+)?(?:日内|日前|日|天|年|%|‰|小时|万元|个工作日|人以上|\/3)|±\d+σ)/g;

const HIGHLIGHT_SPLIT_REGEX =
  /(【[^】]{1,28}】|“[^”]{2,18}”|\b(?:EVM|CPM|PERT|WBS|CCB|PMO|DCMM|CMMI|ITSS|RPO|RTO|SMART|RACI|SWOT|EMV|NPV|IRR|TCPI|FFP|FPIF|CPFF|CPIF|T&M|FCA|PCA|BSC|BPR|BPI|SECI|IaaS|PaaS|SaaS|OSI|TCP|UDP|RAG|CIA|COQ|RTM|SOW|RFP|RFQ|RFI|OPM|PDM|ES|EF|LS|LF|TF|FF|PTA|PV|EV|AC|CV|SV|CPI|SPI|BAC|EAC|ETC|VAC)\b|\d+(?:\.\d+)?(?:日内|日前|日|天|年|%|‰|小时|万元|个工作日|人以上|\/3)|±\d+σ)/g;

const TRAP_KEYWORDS = /(严禁|禁止|不得|不能|绝不能|切忌|易错|陷阱|雷区|红线|错误|不妥|混淆|区别于|不同于|≠|不是“|千万别|千万不要)/;
const MUST_KEYWORDS = /(必背|必考|高频|核心|口诀|记忆|公式|黄金|铁律|原则|标准|唯一|龙头|根本保障|稳健级|已定义级|【)/;

function getBulletTag(text: string): { label: string; cls: string } | null {
  if (TRAP_KEYWORDS.test(text)) {
    return {
      label: '⚠ 必防陷阱',
      cls: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800'
    };
  }
  if (/口诀|记忆窍门|记忆法|秒记/.test(text)) {
    return {
      label: '✨ 速记口诀',
      cls: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800'
    };
  }
  if (/公式|=|÷|×/.test(text) && /(PV|EV|AC|CPI|SPI|BAC|EAC|ETC|TCPI|TE|σ|EMV|NPV|PTA|n\()/.test(text)) {
    return {
      label: '📐 必考公式',
      cls: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800'
    };
  }
  if (MUST_KEYWORDS.test(text)) {
    return {
      label: '★ 必背重点',
      cls: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800'
    };
  }
  return null;
}

function getStarBadgeStyle(stars: number): string {
  if (stars >= 5) return 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  if (stars === 4) return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  if (stars === 3) return 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
  return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
}

function extractTopCorePoints(lesson: ChapterLessonSection): string[] {
  const candidates: { text: string; score: number }[] = [];

  for (const p of lesson.paragraphs) {
    for (const b of p.bullets || []) {
      let score = 0;
      if (TRAP_KEYWORDS.test(b)) score += 3;
      if (/【[^】]+】/.test(b)) score += 3;
      if (/必考|高频|口诀|铁律|黄金|红线|公式|唯一/.test(b)) score += 3;
      if (/\d+(?:\.\d+)?(?:日|天|年|%|万元|个工作日|\/3)|±\d+σ/.test(b)) score += 2;
      if (b.length <= 130) score += 1;
      candidates.push({ text: b, score });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const picked: string[] = [];
  for (const c of candidates) {
    if (picked.length >= 3) break;
    if (!picked.includes(c.text)) picked.push(c.text);
  }

  if (lesson.storyCase?.takeaway && picked.length < 4) {
    picked.push(lesson.storyCase.takeaway);
  }

  return picked;
}

export const ChaptersView: React.FC<ChaptersViewProps> = ({
  progress,
  initialFilter,
  onToggleChapter,
  onToggleLesson,
  onSaveLessonNote,
  onNavigate
}) => {
  const [selectedId, setSelectedId] = useState<number>(6);
  const [sectionIdx, setSectionIdx] = useState<number>(0);
  const [expandedChapters, setExpandedChapters] = useState<number[]>([6]);
  const [activeQuizIdx, setActiveQuizIdx] = useState<number>(0);
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [expandAllQuiz, setExpandAllQuiz] = useState<boolean>(false);

  // Clean on-demand toggles (no hidden diagram button anymore!)
  const [showCatalog, setShowCatalog] = useState<boolean>(true);
  const [cramMode, setCramMode] = useState<boolean>(false);
  const [recallMode, setRecallMode] = useState<boolean>(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'P0'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (initialFilter) {
      const parsed = Number(initialFilter);
      if (!Number.isNaN(parsed) && CHAPTER_GUIDES.some((c) => c.id === parsed)) {
        setSelectedId(parsed);
        setExpandedChapters((prev) => (prev.includes(parsed) ? prev : [...prev, parsed]));
        const lessons = CHAPTER_LESSONS[parsed] || [];
        const doneList = progress.completedLessonIds || [];
        const firstUnlearnedIdx = lessons.findIndex((l) => !doneList.includes(l.id));
        setSectionIdx(firstUnlearnedIdx >= 0 ? firstUnlearnedIdx : 0);
        setActiveQuizIdx(0);
        setRevealedKeys({});
        setCramMode(false);
      }
    }
  }, [initialFilter]);

  const completedLessons = progress.completedLessonIds || [];
  const lessonNotes = progress.lessonNotes || {};

  const filtered = CHAPTER_GUIDES.filter((c) => {
    if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const chMatch =
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.mnemonic.toLowerCase().includes(q);
      const secMatch = (CHAPTER_LESSONS[c.id] || []).some((l) => l.title.toLowerCase().includes(q));
      return chMatch || secMatch;
    }
    return true;
  });

  const activeChapter = CHAPTER_GUIDES.find((c) => c.id === selectedId) || CHAPTER_GUIDES[0];
  const chapterLessons = CHAPTER_LESSONS[activeChapter.id] || [];
  const safeSectionIdx = Math.min(sectionIdx, Math.max(0, chapterLessons.length - 1));
  const activeLesson = chapterLessons[safeSectionIdx];
  const activeImportance = activeLesson ? SECTION_IMPORTANCE[activeLesson.id] : undefined;

  const topCorePoints = useMemo(
    () => (activeLesson ? extractTopCorePoints(activeLesson) : []),
    [activeLesson?.id]
  );

  const getLessonQuizzes = (les?: { miniQuiz?: LessonMiniQuiz; miniQuizzes?: LessonMiniQuiz[] }): LessonMiniQuiz[] => {
    if (!les) return [];
    if (les.miniQuizzes && les.miniQuizzes.length > 0) return les.miniQuizzes;
    return les.miniQuiz ? [les.miniQuiz] : [];
  };

  const sectionQuizzes = getLessonQuizzes(activeLesson);
  const safeQuizIdx = Math.min(activeQuizIdx, Math.max(0, sectionQuizzes.length - 1));
  const chapterQuizTotal = chapterLessons.reduce((sum, les) => sum + getLessonQuizzes(les).length, 0);
  const chapterBankCount = QUIZ_QUESTIONS.filter((q) => q.chapterId === activeChapter.id).length;

  const sectionAnsweredCount = activeLesson
    ? sectionQuizzes.filter((_, idx) => quizChoices[`${activeLesson.id}-${idx}`] !== undefined).length
    : 0;
  const sectionCorrectCount = activeLesson
    ? sectionQuizzes.filter((q, idx) => quizChoices[`${activeLesson.id}-${idx}`] === q.answer).length
    : 0;

  const isChapterDone = progress.completedChapterIds.includes(activeChapter.id);
  const isLessonDone = activeLesson ? completedLessons.includes(activeLesson.id) : false;

  const dk = progress.darkMode;

  const toggleExpandChapter = (chId: number) => {
    const isExpanded = expandedChapters.includes(chId);
    if (chId !== selectedId) {
      setSelectedId(chId);
      const lessons = CHAPTER_LESSONS[chId] || [];
      const firstUnlearnedIdx = lessons.findIndex((l) => !completedLessons.includes(l.id));
      setSectionIdx(firstUnlearnedIdx >= 0 ? firstUnlearnedIdx : 0);
      setActiveQuizIdx(0);
      setRevealedKeys({});
      setCramMode(false);
      if (!isExpanded) {
        setExpandedChapters((prev) => [...prev, chId]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setExpandedChapters((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]
    );
  };

  const selectChapterAndSection = (chId: number, idx: number) => {
    setSelectedId(chId);
    setSectionIdx(idx);
    setExpandedChapters((prev) => (prev.includes(chId) ? prev : [...prev, chId]));
    setActiveQuizIdx(0);
    setRevealedKeys({});
    setCramMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetSectionQuizzes = () => {
    if (!activeLesson) return;
    setQuizChoices((prev) => {
      const next = { ...prev };
      sectionQuizzes.forEach((_, idx) => {
        delete next[`${activeLesson.id}-${idx}`];
      });
      return next;
    });
    setActiveQuizIdx(0);
  };

  const completeAndNext = () => {
    if (activeLesson && !completedLessons.includes(activeLesson.id)) {
      onToggleLesson(activeLesson.id);
    }
    if (safeSectionIdx < chapterLessons.length - 1) {
      selectChapterAndSection(activeChapter.id, safeSectionIdx + 1);
    } else if (!isChapterDone) {
      onToggleChapter(activeChapter.id);
    }
  };

  // Smart color highlighter for must-master terms, numbers, acronyms, and recall blank mode
  const renderRichText = (text: string, prefixKey: string) => {
    if (recallMode) {
      const parts = text.split(RECALL_REGEX);
      return parts.map((part, idx) => {
        if (idx % 2 === 0) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const k = `${prefixKey}-${idx}`;
        const open = !!revealedKeys[k];
        return (
          <button
            key={k}
            type="button"
            onClick={() => setRevealedKeys((prev) => ({ ...prev, [k]: !prev[k] }))}
            title={open ? '点击隐藏' : '先回忆，点击揭晓'}
            className={`inline-flex items-center mx-0.5 px-1.5 py-0.5 rounded-md font-bold text-xs sm:text-sm transition cursor-pointer align-baseline ${
              open
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                : 'bg-indigo-600 text-indigo-600 hover:bg-indigo-500 select-none'
            }`}
          >
            <span className={open ? '' : 'opacity-0'}>{part}</span>
          </button>
        );
      });
    }

    const parts = text.split(HIGHLIGHT_SPLIT_REGEX);
    return parts.map((part, idx) => {
      if (idx % 2 === 0) return <React.Fragment key={idx}>{part}</React.Fragment>;
      if (part.startsWith('【') && part.endsWith('】')) {
        return (
          <mark
            key={`${prefixKey}-${idx}`}
            className="mx-0.5 px-1.5 py-0.5 rounded font-extrabold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/70 dark:text-indigo-200"
          >
            {part}
          </mark>
        );
      }
      if (/^\d|±/.test(part)) {
        return (
          <mark
            key={`${prefixKey}-${idx}`}
            className="mx-0.5 px-1 py-0.2 rounded font-extrabold bg-rose-100/90 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
          >
            {part}
          </mark>
        );
      }
      if (part.startsWith('“') && part.endsWith('”')) {
        return (
          <span
            key={`${prefixKey}-${idx}`}
            className="font-bold text-amber-800 dark:text-amber-300 underline decoration-amber-400/70 decoration-2 underline-offset-2"
          >
            {part}
          </span>
        );
      }
      return (
        <span
          key={`${prefixKey}-${idx}`}
          className="font-bold text-sky-700 dark:text-sky-300"
        >
          {part}
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Left 2-Level Tree Sidebar: Chapter -> Nested Sections with Exam-Frequency Stars */}
      {showCatalog && (
        <aside
          className={`w-full lg:w-80 shrink-0 lg:sticky lg:top-16 rounded-2xl border p-3 space-y-2.5 ${
            dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-500">
              章节目录 · 已学 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节
            </span>
            <div className="flex gap-1">
              {(['ALL', 'P0'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                    priorityFilter === p
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {p === 'ALL' ? '全24章' : '仅核心P0'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜章节、小节或关键词..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                dk ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div className="max-h-[300px] lg:max-h-[calc(100vh-260px)] overflow-y-auto space-y-1 pr-0.5">
            {filtered.map((ch) => {
              const isActiveCh = ch.id === activeChapter.id;
              const lessons = CHAPTER_LESSONS[ch.id] || [];
              const lDone = lessons.filter((l) => completedLessons.includes(l.id)).length;
              const allDone = lDone === lessons.length && lessons.length > 0;
              const isExpanded = search.trim() ? true : expandedChapters.includes(ch.id);

              return (
                <div key={ch.id} className="space-y-0.5">
                  {/* Level 1: Chapter Header */}
                  <button
                    type="button"
                    onClick={() => toggleExpandChapter(ch.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition flex items-center justify-between gap-1.5 cursor-pointer ${
                      isActiveCh
                        ? dk
                          ? 'bg-indigo-950/70 text-indigo-200 border border-indigo-700/70 font-bold'
                          : 'bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold'
                        : dk
                        ? 'text-slate-200 hover:bg-slate-800 border border-transparent'
                        : 'text-slate-800 hover:bg-slate-100 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0 flex-1">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      )}
                      {allDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className={`w-3.5 h-3.5 shrink-0 ${isActiveCh ? 'text-indigo-400' : 'text-slate-300'}`} />
                      )}
                      <span className="truncate">{ch.title}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="text-[10px] text-amber-500 tracking-tighter leading-none"
                        title={`本章重要度 ${ch.stars} 星 · ${ch.estimatedScore}`}
                      >
                        {renderStars(ch.stars)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {lDone}/{lessons.length}
                      </span>
                    </span>
                  </button>

                  {/* Level 2: Indented Nested Sections */}
                  {isExpanded && (
                    <div className="ml-4 pl-2.5 border-l-2 border-indigo-100 dark:border-slate-700 space-y-0.5 py-0.5">
                      {lessons.map((les, idx) => {
                        const isActiveSec = isActiveCh && idx === safeSectionIdx;
                        const done = completedLessons.includes(les.id);
                        const imp = SECTION_IMPORTANCE[les.id];
                        return (
                          <button
                            key={les.id}
                            type="button"
                            onClick={() => selectChapterAndSection(ch.id, idx)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-[11px] transition flex flex-col gap-0.5 cursor-pointer ${
                              isActiveSec
                                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                                : dk
                                ? 'text-slate-300 hover:bg-slate-800/80'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-start gap-1.5">
                              <span className={`shrink-0 font-mono font-bold ${isActiveSec ? 'text-indigo-200' : 'text-slate-400'}`}>
                                {done ? '✓' : `${ch.id}.${les.sectionNo}`}
                              </span>
                              <span className="leading-snug line-clamp-2 flex-1">{les.title}</span>
                            </div>
                            {imp && (
                              <div className="flex items-center justify-between gap-1 pl-6 text-[10px]">
                                <span
                                  className={`tracking-tighter leading-none ${
                                    isActiveSec ? 'text-amber-300' : 'text-amber-500'
                                  }`}
                                >
                                  {renderStars(imp.stars)}
                                </span>
                                <span
                                  className={`px-1.5 py-0.2 rounded font-semibold ${
                                    isActiveSec
                                      ? 'bg-white/20 text-white'
                                      : imp.stars >= 5
                                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                      : imp.stars === 4
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {imp.label}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quiet Star Rating Legend */}
          <div className={`pt-2 border-t text-[10px] space-y-1 ${dk ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
            <div className="font-bold flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              小节星级说明（按历年真题出题频率）
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              {SECTION_STAR_LEGEND.map((item) => (
                <div key={item.stars} className="flex items-center gap-1 truncate" title={item.desc}>
                  <span className="text-amber-500 tracking-tighter">{item.stars}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* Main Focused Reader Column — Strict Top-Down Importance Order */}
      <div className="flex-1 min-w-0 max-w-3xl mx-auto w-full space-y-5">
        {/* 1. TOP HEADER: Location + Section Importance Stars + Goal + Minimal Audio */}
        <div className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowCatalog((v) => !v)}
                className={`p-1.5 rounded-lg border text-slate-500 cursor-pointer ${dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
                title={showCatalog ? '隐藏目录专注阅读' : '展开章节目录'}
              >
                {showCatalog ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
              </button>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {activeChapter.title}
              </span>
              {!cramMode && activeLesson && (
                <>
                  <span className="text-xs text-slate-400">
                    › 第 {activeChapter.id}.{activeLesson.sectionNo} 节
                  </span>
                  {activeImportance && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold ${getStarBadgeStyle(activeImportance.stars)}`}
                      title={activeImportance.freqNote}
                    >
                      <span className="text-amber-500 tracking-tighter">{renderStars(activeImportance.stars)}</span>
                      <span>{activeImportance.label}</span>
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Quiet Tools Only (No more hidden Diagram button!) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {!cramMode && (
                <button
                  onClick={() => {
                    setRecallMode((v) => !v);
                    setRevealedKeys({});
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    recallMode
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : dk
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {recallMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  挖空背诵
                </button>
              )}

              <button
                onClick={() => setCramMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  cramMode
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : dk
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Zap className="w-3.5 h-3.5" /> {cramMode ? '返回精讲' : '一页速背'}
              </button>
            </div>
          </div>

          {!cramMode && activeLesson && (
            <>
              <div className="space-y-1.5">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                  {activeChapter.id}.{activeLesson.sectionNo} {activeLesson.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {activeLesson.learningGoal}
                </p>
                {activeImportance && (
                  <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex flex-wrap items-center gap-2 pt-0.5">
                    <span>📌 历年考频：{activeImportance.freqNote}</span>
                    <span className="text-slate-400 font-normal">· 本章随堂练 {chapterQuizTotal} 题</span>
                  </div>
                )}
              </div>

              {/* Compact Xiaoxiao Audio Strip */}
              <NeuralAudioPlayer chapter={activeChapter} lesson={activeLesson} darkMode={dk} />
            </>
          )}
        </div>

        {/* Reading Body: Strict Inverted Pyramid (Most Important First!) */}
        {!cramMode && activeLesson ? (
          <div className={`rounded-2xl border p-5 sm:p-7 space-y-6 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}>
            {/* ① FIRST (TOP): Must-Master Key Takeaways Card */}
            {topCorePoints.length > 0 && (
              <div
                className={`rounded-2xl border-l-4 border-l-rose-500 border p-4 sm:p-5 space-y-2.5 ${
                  dk ? 'bg-amber-950/25 border-amber-800/60' : 'bg-amber-50/70 border-amber-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm sm:text-base text-rose-700 dark:text-rose-300">
                    <Flame className="w-4 h-4 text-rose-500" />
                    第 1 步 · 本节最必须掌握的核心（先看这里！）
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300">
                    已标色：靛蓝=必背 · 红=数字/陷阱
                  </span>
                </div>
                <ul className="space-y-2">
                  {topCorePoints.map((pt, i) => (
                    <li
                      key={i}
                      className={`text-xs sm:text-sm p-2.5 rounded-xl flex items-start gap-2 leading-relaxed ${
                        dk ? 'bg-slate-900/70 text-slate-100' : 'bg-white/90 text-slate-800 border border-amber-200/70'
                      }`}
                    >
                      <span className="shrink-0 w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span className="flex-1">{renderRichText(pt, `top-${i}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* ② SECOND: Key Comparison / Quick-Reference Table (Moved ABOVE long paragraphs!) */}
            {activeLesson.table && (
              <div className={`rounded-xl border overflow-hidden ${dk ? 'border-slate-700' : 'border-indigo-200/90'}`}>
                <div className={`px-4 py-2.5 font-extrabold text-xs sm:text-sm border-b flex items-center justify-between gap-2 ${dk ? 'bg-indigo-950/50 border-slate-700 text-indigo-200' : 'bg-indigo-50/80 border-indigo-200 text-indigo-900'}`}>
                  <span>第 2 步 · 速查对比表：{activeLesson.table.title}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/70 text-indigo-600 dark:text-indigo-300">
                    看表格比读文字快3倍
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className={dk ? 'bg-slate-800/80 text-slate-200' : 'bg-slate-50 text-slate-700'}>
                        {activeLesson.table.headers.map((h, i) => (
                          <th key={i} className="p-3 text-left font-bold border-b border-slate-200 dark:border-slate-700">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeLesson.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                          {row.map((cell, cIdx) => {
                            const isLastCol = cIdx === row.length - 1 && row.length >= 3;
                            return (
                              <td
                                key={cIdx}
                                className={`p-3 align-top leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap'
                                    : isLastCol
                                    ? dk
                                      ? 'bg-amber-950/20 text-amber-200'
                                      : 'bg-amber-50/50 text-slate-800'
                                    : ''
                                }`}
                              >
                                {cIdx === 0 ? cell : renderRichText(cell, `t-${rIdx}-${cIdx}`)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ③ THIRD: Zero-Click Flat Visual Diagram (Directly Visible — No Button, No Clicking!) */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-400">
                第 3 步 · 本章重点结构图解（已全部展开，无需点击）
              </div>
              <ChapterDiagram chapterId={activeChapter.id} darkMode={dk} />
            </div>

            {/* ④ FOURTH: Detailed Explanations with Color-Coded Badges & Inline Highlights */}
            <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-400">
                第 4 步 · 分条精讲正文（已用颜色标出必背词、数字红线与陷阱提示）
              </div>
              {activeLesson.paragraphs.map((para, pIdx) => (
                <section key={pIdx} className="space-y-3">
                  <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-indigo-600 inline-block shrink-0" />
                    {para.heading}
                  </h2>
                  {para.bullets && para.bullets.length > 0 && (
                    <ul className="space-y-2">
                      {para.bullets.map((b, bIdx) => {
                        const tag = getBulletTag(b);
                        const isTrap = tag?.label.includes('陷阱');
                        return (
                          <li
                            key={bIdx}
                            className={`text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border-l-4 flex flex-col gap-1 leading-relaxed ${
                              isTrap
                                ? dk
                                  ? 'bg-rose-950/25 border-rose-500 text-rose-100'
                                  : 'bg-rose-50/70 border-rose-500 text-slate-800'
                                : tag
                                ? dk
                                  ? 'bg-indigo-950/25 border-indigo-500 text-slate-100'
                                  : 'bg-indigo-50/45 border-indigo-500 text-slate-800'
                                : dk
                                ? 'bg-slate-800/70 border-slate-600 text-slate-200'
                                : 'bg-slate-50 border-slate-300 text-slate-700'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {tag && (
                                <span className={`shrink-0 px-1.5 py-0.5 rounded border text-[10px] font-bold mt-0.5 ${tag.cls}`}>
                                  {tag.label}
                                </span>
                              )}
                              <span className="flex-1">{renderRichText(b, `b-${pIdx}-${bIdx}`)}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <p className="text-sm sm:text-[15px] leading-8 whitespace-pre-line text-slate-700 dark:text-slate-200">
                    {renderRichText(para.body, `p-${pIdx}`)}
                  </p>
                </section>
              ))}
            </div>

            {/* ⑤ FIFTH: Story Case (Auxiliary Understanding) */}
            {activeLesson.storyCase && (
              <div className={`rounded-xl p-4 sm:p-5 border space-y-2 ${dk ? 'bg-slate-800/60 border-slate-700' : 'bg-amber-50/60 border-amber-200/80'}`}>
                <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300">
                  <Briefcase className="w-4 h-4" />
                  第 5 步 · 辅助理解故事：{activeLesson.storyCase.title}
                </div>
                <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{activeLesson.storyCase.scenario}</p>
                <div className="text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200 pt-2 border-t border-amber-200/60 dark:border-slate-700">
                  💡 考点提炼：{renderRichText(activeLesson.storyCase.takeaway, 'story')}
                </div>
              </div>
            )}

            {/* ⑥ SIXTH: Multi-Question Section Practice (with Source Attribution!) */}
            {sectionQuizzes.length > 0 && (
              <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${dk ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50/80 border-slate-200'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sm text-indigo-600 dark:text-indigo-400">
                      <HelpCircle className="w-4 h-4" />
                      第 6 步 · 本节随堂练习（共 {sectionQuizzes.length} 题 · 覆盖核心考点）
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      已答 {sectionAnsweredCount}/{sectionQuizzes.length} · 答对 {sectionCorrectCount} 题
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {sectionQuizzes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setExpandAllQuiz((v) => !v)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          dk ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {expandAllQuiz ? '切换逐题精练' : '展开全部试题'}
                      </button>
                    )}
                    {sectionAnsweredCount > 0 && (
                      <button
                        type="button"
                        onClick={resetSectionQuizzes}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          dk ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <RotateCcw className="w-3 h-3" /> 重做本节
                      </button>
                    )}
                  </div>
                </div>

                {/* Question Stepper Pills (when in single-focus mode) */}
                {!expandAllQuiz && sectionQuizzes.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sectionQuizzes.map((qItem, qIdx) => {
                      const picked = quizChoices[`${activeLesson.id}-${qIdx}`];
                      const isCurr = qIdx === safeQuizIdx;
                      let pillCls = dk
                        ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-400'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400';
                      if (picked !== undefined) {
                        pillCls =
                          picked === qItem.answer
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-700 dark:text-rose-300';
                      }
                      if (isCurr) {
                        pillCls = 'bg-indigo-600 border-indigo-600 text-white shadow-xs';
                      }
                      return (
                        <button
                          key={qItem.id || qIdx}
                          type="button"
                          onClick={() => setActiveQuizIdx(qIdx)}
                          className={`px-3 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${pillCls}`}
                        >
                          第 {qIdx + 1} 题{picked !== undefined ? (picked === qItem.answer ? ' ✓' : ' ✗') : ''}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-4">
                  {(expandAllQuiz ? sectionQuizzes.map((q, idx) => ({ q, idx })) : [{ q: sectionQuizzes[safeQuizIdx], idx: safeQuizIdx }]).map(
                    ({ q, idx }) => {
                      const qKey = `${activeLesson.id}-${idx}`;
                      const picked = quizChoices[qKey];
                      const answered = picked !== undefined;
                      return (
                        <div
                          key={q.id || idx}
                          className={`space-y-3 ${
                            expandAllQuiz && idx > 0 ? 'pt-4 border-t border-slate-200 dark:border-slate-700' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                              第 {idx + 1}/{sectionQuizzes.length} 题
                            </span>
                            {q.knowledgePoint && (
                              <span className="px-2 py-0.5 rounded bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold">
                                考点：{q.knowledgePoint}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                              出处：{q.source}
                            </span>
                          </div>

                          <div className="text-sm font-semibold leading-relaxed">{q.question}</div>

                          <div className="space-y-2">
                            {q.options.map((opt, oIdx) => {
                              const isSel = picked === oIdx;
                              const isCorrect = oIdx === q.answer;
                              let cls = dk
                                ? 'bg-slate-900 border-slate-700 hover:border-indigo-400'
                                : 'bg-white border-slate-200 hover:border-indigo-400';
                              if (answered) {
                                if (isCorrect) cls = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100';
                                else if (isSel) cls = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-100';
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => {
                                    if (!answered) {
                                      setQuizChoices((prev) => ({ ...prev, [qKey]: oIdx }));
                                    }
                                  }}
                                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-center gap-2.5 transition cursor-pointer ${cls}`}
                                >
                                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-xs flex items-center justify-center shrink-0">
                                    {OPT_LABELS[oIdx]}
                                  </span>
                                  <span className="flex-1">{opt}</span>
                                  {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                                  {answered && isSel && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>

                          {answered && (
                            <div className={`p-3 rounded-lg text-xs sm:text-sm leading-relaxed space-y-1 ${dk ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-700 border border-slate-200'}`}>
                              <div>
                                <strong>解析（正确答案 {OPT_LABELS[q.answer]}）：</strong>
                                {q.explanation}
                              </div>
                              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                                来源出处：{q.source}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }
                  )}
                </div>

                {!expandAllQuiz && sectionQuizzes.length > 1 && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                    <button
                      type="button"
                      onClick={() => setActiveQuizIdx((i) => Math.max(0, i - 1))}
                      disabled={safeQuizIdx === 0}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40 cursor-pointer ${
                        dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 bg-white hover:bg-slate-100'
                      }`}
                    >
                      ← 上一题
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveQuizIdx((i) => Math.min(sectionQuizzes.length - 1, i + 1))}
                      disabled={safeQuizIdx === sectionQuizzes.length - 1}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      下一题 →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Minimal Feynman Note */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-semibold">
                  <PenLine className="w-3.5 h-3.5" /> 本节一句话速记（可选，自动保存）
                </span>
                {lessonNotes[activeLesson.id] && <span className="text-emerald-600">已保存</span>}
              </div>
              <input
                value={lessonNotes[activeLesson.id] || ''}
                onChange={(e) => onSaveLessonNote(activeLesson.id, e.target.value)}
                placeholder="用自己的话记下本节最容易忘的 1 个点..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                  dk ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </div>

            {/* Bottom Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => selectChapterAndSection(activeChapter.id, safeSectionIdx - 1)}
                disabled={safeSectionIdx === 0}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border text-xs font-semibold disabled:opacity-40 cursor-pointer ${
                  dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> 上一节
              </button>

              {safeSectionIdx < chapterLessons.length - 1 ? (
                <button
                  onClick={completeAndNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer shadow-xs"
                >
                  <span>{isLessonDone ? '下一节' : '学完本节，继续下一节'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    completeAndNext();
                    onNavigate('quiz', `chapter:${activeChapter.id}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer shadow-xs"
                >
                  <span>本章完成！去刷第{activeChapter.id}章真题（{chapterBankCount}题）</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* One-Page Cram Sheet Mode (Also Top-Down Highlighted!) */
          <div className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}>
            <div className="rounded-xl p-4 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center gap-2 font-bold text-sm text-indigo-800 dark:text-indigo-300 mb-1">
                <Sparkles className="w-4 h-4" /> 1. 本章速记口诀（最先背！）
              </div>
              <p className="text-sm font-extrabold">{activeChapter.mnemonic}</p>
            </div>

            <div className="rounded-xl p-4 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60">
              <div className="flex items-center gap-2 font-bold text-sm text-rose-800 dark:text-rose-300 mb-1.5">
                <AlertTriangle className="w-4 h-4" /> 2. 必防避坑红线
              </div>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {activeChapter.pitfalls.map((p, idx) => <li key={idx}>{renderRichText(p, `cp-${idx}`)}</li>)}
              </ul>
            </div>

            <ChapterDiagram chapterId={activeChapter.id} darkMode={dk} />

            <div className="space-y-3">
              {activeChapter.keyPoints.map((kp, i) => (
                <div key={i} className={`p-4 rounded-xl border ${dk ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-sm text-indigo-700 dark:text-indigo-400">{i + 1}. {kp.title}</div>
                  <p className="text-sm mt-1 leading-relaxed text-slate-700 dark:text-slate-200">{renderRichText(kp.content, `kp-${i}`)}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl p-4 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300 mb-1">
                <Lightbulb className="w-4 h-4" /> 大白话类比
              </div>
              <p className="text-sm leading-relaxed">{activeChapter.analogy}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
