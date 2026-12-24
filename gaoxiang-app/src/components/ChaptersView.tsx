import React, { useState, useEffect } from 'react';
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
  HelpCircle,
  XCircle,
  Briefcase,
  EyeOff,
  Eye,
  PenLine,
  LayoutGrid,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw
} from 'lucide-react';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../data/lessons';
import { QUIZ_QUESTIONS } from '../data/questions';
import { ChapterDiagram } from './ChapterDiagram';
import { NeuralAudioPlayer } from './NeuralAudioPlayer';
import type { AppTab, LessonMiniQuiz, StudyProgressState } from '../types';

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
  const [activeQuizIdx, setActiveQuizIdx] = useState<number>(0);
  const [quizChoices, setQuizChoices] = useState<Record<string, number>>({});
  const [expandAllQuiz, setExpandAllQuiz] = useState<boolean>(false);

  // Clean on-demand toggles (prevent cluttering screen!)
  const [showCatalog, setShowCatalog] = useState<boolean>(true);
  const [showDiagram, setShowDiagram] = useState<boolean>(false);
  const [cramMode, setCramMode] = useState<boolean>(false);
  const [recallMode, setRecallMode] = useState<boolean>(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'P0' | 'P1' | 'P2'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (initialFilter) {
      const parsed = Number(initialFilter);
      if (!Number.isNaN(parsed) && CHAPTER_GUIDES.some((c) => c.id === parsed)) {
        setSelectedId(parsed);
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
      return c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q) || c.mnemonic.toLowerCase().includes(q);
    }
    return true;
  });

  const activeChapter = CHAPTER_GUIDES.find((c) => c.id === selectedId) || CHAPTER_GUIDES[0];
  const chapterLessons = CHAPTER_LESSONS[activeChapter.id] || [];
  const safeSectionIdx = Math.min(sectionIdx, Math.max(0, chapterLessons.length - 1));
  const activeLesson = chapterLessons[safeSectionIdx];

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

  const selectChapter = (id: number) => {
    setSelectedId(id);
    const lessons = CHAPTER_LESSONS[id] || [];
    const firstUnlearnedIdx = lessons.findIndex((l) => !completedLessons.includes(l.id));
    setSectionIdx(firstUnlearnedIdx >= 0 ? firstUnlearnedIdx : 0);
    setActiveQuizIdx(0);
    setRevealedKeys({});
  };

  const selectSection = (idx: number) => {
    setSectionIdx(idx);
    setActiveQuizIdx(0);
    setRevealedKeys({});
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
      selectSection(safeSectionIdx + 1);
    } else if (!isChapterDone) {
      onToggleChapter(activeChapter.id);
    }
  };

  const renderTextWithRecall = (text: string, prefixKey: string) => {
    if (!recallMode) return text;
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
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Collapsible Clean Chapter Catalog */}
      {showCatalog && (
        <aside
          className={`w-full lg:w-72 shrink-0 lg:sticky lg:top-4 rounded-2xl border p-3 space-y-2.5 ${
            dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-500">
              目录 · 已学 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节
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
              placeholder="搜章节或关键词..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                dk ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div className="max-h-[260px] lg:max-h-[calc(100vh-210px)] overflow-y-auto space-y-1 pr-0.5">
            {filtered.map((ch) => {
              const active = ch.id === activeChapter.id;
              const lessons = CHAPTER_LESSONS[ch.id] || [];
              const lDone = lessons.filter((l) => completedLessons.includes(l.id)).length;
              const allDone = lDone === lessons.length && lessons.length > 0;
              return (
                <button
                  key={ch.id}
                  onClick={() => selectChapter(ch.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white font-bold'
                      : dk
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    {allDone ? (
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-500'}`} />
                    ) : (
                      <Circle className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-indigo-200' : 'text-slate-300'}`} />
                    )}
                    <span className="truncate">{ch.title}</span>
                  </span>
                  <span className={`shrink-0 text-[10px] ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                    {lDone}/{lessons.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Clean Focused Reader Column */}
      <div className="flex-1 min-w-0 max-w-3xl mx-auto w-full space-y-5">
        {/* Clean Minimal Lesson Header */}
        <div className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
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
                <span className="text-xs text-slate-400">
                  · 第 {activeLesson.sectionNo}/{chapterLessons.length} 节 · 本章随堂练 {chapterQuizTotal} 题
                </span>
              )}
            </div>

            {/* Quiet On-Demand Tool Chips (Diagram / Recall / Cram) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setShowDiagram((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  showDiagram
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : dk
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> 互动图解
              </button>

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
              {/* Clean Lesson Title & Compact Section Dots */}
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">{activeLesson.title}</h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {activeLesson.learningGoal}
                </p>
              </div>

              {/* Compact Section Switcher Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {chapterLessons.map((les, idx) => {
                  const done = completedLessons.includes(les.id);
                  const isCurr = idx === safeSectionIdx;
                  return (
                    <button
                      key={les.id}
                      onClick={() => selectSection(idx)}
                      className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        isCurr
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : done
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                          : dk
                          ? 'bg-slate-800 border-slate-700 text-slate-300'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {done ? '✓ ' : `${les.sectionNo}. `}{les.title}
                    </button>
                  );
                })}
              </div>

              {/* Ultra-Slim 1-Row Xiaoxiao Audio Strip */}
              <NeuralAudioPlayer chapter={activeChapter} lesson={activeLesson} darkMode={dk} />
            </>
          )}
        </div>

        {/* On-Demand Interactive Diagram (only visible when user clicks 互动图解!) */}
        {showDiagram && <ChapterDiagram chapterId={activeChapter.id} darkMode={dk} />}

        {/* Clean Reading Body */}
        {!cramMode && activeLesson ? (
          <div className={`rounded-2xl border p-5 sm:p-7 space-y-6 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            {activeLesson.paragraphs.map((para, pIdx) => (
              <section key={pIdx} className="space-y-3">
                <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-indigo-600 inline-block" />
                  {para.heading}
                </h2>
                <p className="text-sm sm:text-[15px] leading-8 whitespace-pre-line text-slate-700 dark:text-slate-200">
                  {renderTextWithRecall(para.body, `p-${pIdx}`)}
                </p>
                {para.bullets && para.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1">
                    {para.bullets.map((b, bIdx) => (
                      <li
                        key={bIdx}
                        className={`text-sm px-3.5 py-2.5 rounded-xl flex items-start gap-2.5 leading-relaxed ${
                          dk ? 'bg-slate-800/70 text-slate-200' : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="text-indigo-500 font-bold">•</span>
                        <span>{renderTextWithRecall(b, `b-${pIdx}-${bIdx}`)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Clean Comparison Table */}
            {activeLesson.table && (
              <div className={`rounded-xl border overflow-hidden ${dk ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className={`px-4 py-2.5 font-bold text-xs sm:text-sm border-b ${dk ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  {activeLesson.table.title}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className={dk ? 'bg-slate-800/50 text-slate-300' : 'bg-slate-50/70 text-slate-600'}>
                        {activeLesson.table.headers.map((h, i) => (
                          <th key={i} className="p-3 text-left font-bold border-b border-slate-200 dark:border-slate-800">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeLesson.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`p-3 align-top leading-relaxed ${
                                cIdx === 0 ? 'font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap' : ''
                              }`}
                            >
                              {cIdx === 0 ? cell : renderTextWithRecall(cell, `t-${rIdx}-${cIdx}`)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Story Case */}
            {activeLesson.storyCase && (
              <div className={`rounded-xl p-4 sm:p-5 border space-y-2 ${dk ? 'bg-slate-800/60 border-slate-700' : 'bg-amber-50/60 border-amber-200/80'}`}>
                <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300">
                  <Briefcase className="w-4 h-4" />
                  场景故事：{activeLesson.storyCase.title}
                </div>
                <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{activeLesson.storyCase.scenario}</p>
                <div className="text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200 pt-2 border-t border-amber-200/60 dark:border-slate-700">
                  💡 考点提炼：{renderTextWithRecall(activeLesson.storyCase.takeaway, 'story')}
                </div>
              </div>
            )}

            {/* Multi-Question Section Practice (随堂练习) */}
            {sectionQuizzes.length > 0 && (
              <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${dk ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50/80 border-slate-200'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sm text-indigo-600 dark:text-indigo-400">
                      <HelpCircle className="w-4 h-4" />
                      本节随堂练习（共 {sectionQuizzes.length} 题 · 覆盖核心考点）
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

                {/* Render Active Question OR All Questions */}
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
                          {/* Source & Knowledge Point Metadata Row */}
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

                {/* Next/Prev Question Controls in Single-Focus Mode */}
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

            {/* Clean Bottom Pagination (ONE Primary Button) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => selectSection(safeSectionIdx - 1)}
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
          /* One-Page Cram Sheet Mode */
          <div className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="rounded-xl p-4 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300 mb-1">
                <Lightbulb className="w-4 h-4" /> 大白话类比
              </div>
              <p className="text-sm leading-relaxed">{activeChapter.analogy}</p>
            </div>

            <div className="space-y-3">
              {activeChapter.keyPoints.map((kp, i) => (
                <div key={i} className={`p-4 rounded-xl border ${dk ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="font-bold text-sm text-indigo-700 dark:text-indigo-400">{i + 1}. {kp.title}</div>
                  <p className="text-sm mt-1 leading-relaxed text-slate-700 dark:text-slate-200">{kp.content}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl p-4 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center gap-2 font-bold text-sm text-indigo-800 dark:text-indigo-300 mb-1">
                <Sparkles className="w-4 h-4" /> 速记口诀
              </div>
              <p className="text-sm font-semibold">{activeChapter.mnemonic}</p>
            </div>

            <div className="rounded-xl p-4 bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60">
              <div className="flex items-center gap-2 font-bold text-sm text-rose-800 dark:text-rose-300 mb-1.5">
                <AlertTriangle className="w-4 h-4" /> 避坑红线
              </div>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {activeChapter.pitfalls.map((p, idx) => <li key={idx}>{p}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
