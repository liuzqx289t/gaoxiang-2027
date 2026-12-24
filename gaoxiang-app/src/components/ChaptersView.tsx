import { MANAGEMENT_PROCESSES, PERFORMANCE_DOMAINS } from '../data/processesAndDomains';
import { Applications } from './Applications';
import { LessonPractice, exercisesFor } from './LessonPractice';
import { pages, exercises } from '../data/pages';
import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
  Star,
} from 'lucide-react';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../data/lessons';
import { SECTION_IMPORTANCE, SECTION_STAR_LEGEND, renderStars } from '../data/sectionImportance';
import { QUIZ_QUESTIONS } from '../data/questions';
import { ChapterDiagram } from './ChapterDiagram';
import type { AppTab, StudyProgressState } from '../types';

interface ChaptersViewProps {
  progress: StudyProgressState;
  initialFilter?: string;
  onToggleChapter: (chapterId: number) => void;
  onToggleLesson: (lessonId: string) => void;
  onSaveLessonNote: (lessonId: string, note: string) => void;
  onNavigate: (tab: AppTab, filter?: string) => void;
}

const TRAP_KEYWORDS =
  /(严禁|禁止|不得|不能|绝不能|切忌|易错|陷阱|雷区|红线|错误|不妥|混淆|区别于|不同于|≠|不是“|千万别|千万不要)/;
function getStarBadgeStyle(stars: number): string {
  if (stars >= 5)
    return 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  if (stars === 4)
    return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  if (stars === 3)
    return 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
  return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
}

export const ChaptersView: React.FC<ChaptersViewProps> = ({
  progress,
  initialFilter,
  onToggleChapter,
  onToggleLesson,
  onSaveLessonNote,
  onNavigate,
}) => {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [sectionIdx, setSectionIdx] = useState<number>(0);
  const [expandedChapters, setExpandedChapters] = useState<number[]>([1]);
  // Clean on-demand toggles
  const [showCatalog, setShowCatalog] = useState(() => window.innerWidth >= 1024);
  const [cramMode, setCramMode] = useState<boolean>(false);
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

      setCramMode(false);
      if (!isExpanded) {
        setExpandedChapters((prev) => [...prev, chId]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setExpandedChapters((prev) => (prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]));
  };

  const selectChapterAndSection = (chId: number, idx: number) => {
    setSelectedId(chId);
    if (window.innerWidth < 1024) setShowCatalog(false);
    setSectionIdx(idx);
    setExpandedChapters((prev) => (prev.includes(chId) ? prev : [...prev, chId]));

    setCramMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completeAndNext = () => {
    if (activeLesson && !completedLessons.includes(activeLesson.id)) {
      onToggleLesson(activeLesson.id);
    }
    if (safeSectionIdx < chapterLessons.length - 1) {
      selectChapterAndSection(activeChapter.id, safeSectionIdx + 1);
    } else if (
      !isChapterDone &&
      chapterLessons.every((l) => l === activeLesson || completedLessons.includes(l.id))
    ) {
      onToggleChapter(activeChapter.id);
    }
  };

  const ref = activeChapter.id + '.' + activeLesson.sectionNo;
  const [saved, setSaved] = useState<string[]>(() => JSON.parse(localStorage.getItem('gx-bookmarks') || '[]'));
  function bookmark() {
    const next = saved.includes(activeLesson.id)
      ? saved.filter((id) => id !== activeLesson.id)
      : [...saved, activeLesson.id];
    localStorage.setItem('gx-bookmarks', JSON.stringify(next));
    setSaved(next);
  }
  const renderRichText = (line: string, id: string) =>
    line.split(/【([^】]+)】/g).map((v, i) => (i % 2 ? <strong key={id + i}>{v}</strong> : v));
  const review = () => document.getElementById('lesson-body')?.scrollIntoView({ behavior: 'smooth' });
  const test = QUIZ_QUESTIONS.filter((q) => q.chapterId === activeChapter.id)
    .slice(0, 12)
    .map((q) => ({ ...q, question: q.stem }));
  const process = MANAGEMENT_PROCESSES.find((p) => p.name === activeLesson.title.replace(/ /g, ''));
  const domain = PERFORMANCE_DOMAINS.find((p) => p.name === activeLesson.title);
  const sectionItems = exercisesFor(activeLesson);
  function openSummary(id: number) {
    const lessons = CHAPTER_LESSONS[id];
    selectChapterAndSection(id, lessons.length - 1);
    setCramMode(true);
  }
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {showCatalog && (
        <aside
          className={`w-full lg:w-80 shrink-0 lg:sticky lg:top-16 rounded-2xl border p-3 space-y-2.5 ${
            dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-500">
              第4版目录 · 已学 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节
            </span>
            <div className="flex gap-1">
              {(['ALL', 'P0'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                    priorityFilter === p ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'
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
                        <Circle
                          className={`w-3.5 h-3.5 shrink-0 ${isActiveCh ? 'text-indigo-400' : 'text-slate-300'}`}
                        />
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
                              <span
                                className={`shrink-0 font-mono font-bold ${isActiveSec ? 'text-indigo-200' : 'text-slate-400'}`}
                              >
                                {done ? '✓' : `${ch.id}.${les.sectionNo}`}
                              </span>
                              <span className="leading-snug line-clamp-2 flex-1">
                                {saved.includes(les.id) ? '★ ' : ''}
                                {les.title}
                              </span>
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
                      <button
                        type="button"
                        className="w-full text-left text-xs px-2 py-2 text-indigo-600 dark:text-indigo-300"
                        onClick={() => openSummary(ch.id)}
                      >
                        {exercises[ch.id]} 本章练习 · 第 {pages[exercises[ch.id]]} 页
                        <span className="block text-[11px]">本章总结与综合测试 →</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className={`pt-2 border-t text-[10px] space-y-1 ${dk ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}
          >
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

      <div className="flex-1 min-w-0 max-w-3xl mx-auto w-full space-y-5">
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowCatalog((v) => !v)}
                className={`inline-flex items-center gap-1 p-1.5 rounded-lg border text-slate-500 cursor-pointer ${dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
                title={showCatalog ? '隐藏目录专注阅读' : '展开章节目录'}
              >
                {showCatalog ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                <span className="text-xs">目录</span>
              </button>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{activeChapter.title}</span>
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
                      <span className="text-amber-500 tracking-tighter">
                        {renderStars(activeImportance.stars)}
                      </span>
                      <span>{activeImportance.label}</span>
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-2 items-center">
              {!cramMode && (
                <button className="text-xs px-2 py-1.5 rounded-lg border border-slate-300" onClick={bookmark}>
                  {saved.includes(activeLesson.id) ? '★ 已收藏' : '☆ 收藏'}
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
                <Zap className="w-3.5 h-3.5" /> {cramMode ? '返回精讲' : '章末速背与测试'}
              </button>
            </div>
          </div>

          {!cramMode && activeLesson && (
            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                {activeChapter.id}.{activeLesson.sectionNo} {activeLesson.title}
                <small className="ml-2 text-xs font-medium text-indigo-500">
                  教材第 {pages[activeChapter.id + '.' + activeLesson.sectionNo]} 页起
                </small>
              </h1>
              {activeImportance && (
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex flex-wrap items-center gap-2 pt-0.5">
                  <span>考频：{activeImportance.freqNote}</span>

                  <span>
                    约 {activeLesson.readMinutes} 分钟 · 本节 {sectionItems.length} 题
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {!cramMode && activeLesson ? (
          <div
            key={ref}
            className={`rounded-2xl border p-5 sm:p-7 space-y-6 [overflow-wrap:anywhere] ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}
          >
            <section className="space-y-2">
              <h2 className="font-bold text-lg text-indigo-700 dark:text-indigo-300">本节核心</h2>
              <p className="leading-7">{renderRichText(activeLesson.learningGoal, 'goal')}</p>
              {process && (
                <p className="text-sm leading-7">
                  <strong>{process.group}过程组 · </strong>
                  {process.plainMeaning}
                </p>
              )}
              {domain && (
                <p className="text-sm leading-7">
                  <strong>预期结果 · </strong>
                  {domain.expectedOutcomes.join('、')}
                </p>
              )}
              <details className="text-sm leading-7">
                <summary className="cursor-pointer text-indigo-600 dark:text-indigo-300">本章口诀</summary>
                {activeChapter.mnemonic}
              </details>
            </section>
            <section id="lesson-body" className="scroll-mt-24 space-y-6 border-t border-slate-200 pt-5">
              <h2 className="font-bold text-lg text-indigo-700 dark:text-indigo-300">正文精讲</h2>
              {activeLesson.paragraphs.map((para, i) => (
                <section key={para.heading} className="space-y-3">
                  <h3 className="font-bold text-base">
                    {para.heading}
                    <small className="ml-2 font-normal text-slate-500">
                      {pages[para.heading.split(' ')[0]] && 'P' + pages[para.heading.split(' ')[0]]}
                    </small>
                  </h3>
                  <p className="text-[15px] leading-8 whitespace-pre-line">{renderRichText(para.body, 'body')}</p>
                  {para.bullets?.length ? (
                    <ul className="space-y-2 text-sm leading-7">
                      {para.bullets.map((b, j) => (
                        <li
                          key={j}
                          className={
                            TRAP_KEYWORDS.test(b)
                              ? 'border-l-2 border-amber-500 bg-amber-50 dark:bg-amber-950/50 py-2 px-3'
                              : 'list-disc ml-5 marker:text-indigo-400'
                          }
                        >
                          {TRAP_KEYWORDS.test(b) && (
                            <b className="text-amber-700 dark:text-amber-300">易错提醒 · </b>
                          )}
                          {renderRichText(b, 'bullet')}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <ChapterDiagram
                    chapterId={activeChapter.id}
                    sectionRef={ref}
                    paragraph={i + 1}
                    last={i === activeLesson.paragraphs.length - 1}
                    darkMode={dk}
                  />
                </section>
              ))}
              {activeLesson.table && (
                <div
                  className={`rounded-xl border overflow-hidden ${dk ? 'border-slate-700' : 'border-indigo-200/90'}`}
                >
                  <div
                    className={`px-4 py-2.5 font-extrabold text-xs sm:text-sm border-b flex items-center justify-between gap-2 ${dk ? 'bg-indigo-950/50 border-slate-700 text-indigo-200' : 'bg-indigo-50/80 border-indigo-200 text-indigo-900'}`}
                  >
                    <span>{activeLesson.table.title}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[480px] text-sm border-collapse">
                      <thead>
                        <tr className={dk ? 'bg-slate-800/80 text-slate-200' : 'bg-slate-50 text-slate-700'}>
                          {activeLesson.table.headers.map((h, i) => (
                            <th
                              key={i}
                              className="p-3 text-left font-bold border-b border-slate-200 dark:border-slate-700"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeLesson.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                          >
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

              {activeLesson.storyCase && (
                <aside className="space-y-2 text-sm leading-7 border-l-2 border-indigo-400 pl-4">
                  <b>{activeLesson.storyCase.title}</b>
                  <p>{activeLesson.storyCase.scenario}</p>
                  <p>
                    <strong>辨析 · </strong>
                    {renderRichText(activeLesson.storyCase.takeaway, 'story')}
                  </p>
                </aside>
              )}
              <Applications section={ref} title={activeLesson.title} />
              <details>
                <summary className="text-sm cursor-pointer mb-2">
                  我的速记{lessonNotes[activeLesson.id] ? ' · 已保存' : ''}
                </summary>
                <input
                  value={lessonNotes[activeLesson.id] || ''}
                  onChange={(e) => onSaveLessonNote(activeLesson.id, e.target.value)}
                  placeholder="用自己的话记下本节最容易忘的 1 个点..."
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                    dk ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />
              </details>
            </section>
            <LessonPractice key={ref} items={sectionItems} review={review} />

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

                    setCramMode(true);
                    window.scrollTo(0, 0);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer shadow-xs"
                >
                  <span>本章总结与综合测试</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <section
            key={activeChapter.id}
            className="space-y-6 [overflow-wrap:anywhere] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
          >
            <h2 id="lesson-body" className="scroll-mt-24 text-xl font-bold">
              本章知识总结
            </h2>
            <p>{activeChapter.summary}</p>
            <p className="font-semibold text-indigo-700 dark:text-indigo-300">
              本章速记口诀 · {activeChapter.mnemonic}
            </p>
            <h3 className="font-bold">易错易混</h3>
            <ul className="list-disc pl-5 space-y-2 text-sm">
              {activeChapter.pitfalls.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <details>
              <summary className="font-semibold cursor-pointer">核心知识与类比</summary>
              {activeChapter.keyPoints.map((k) => (
                <p className="my-3 text-sm leading-7" key={k.title}>
                  <b>{k.title} · </b>
                  {k.content}
                </p>
              ))}
              <p>{activeChapter.analogy}</p>
            </details>
            <ChapterDiagram chapterId={activeChapter.id} darkMode={dk} />
            <LessonPractice
              title="本章综合测试"
              items={test.length ? test : chapterLessons.flatMap((l) => l.miniQuizzes || [])}
              review={review}
            />
            <div className="flex justify-between gap-3 text-sm text-indigo-600 dark:text-indigo-300">
              <button onClick={() => onNavigate('quiz', 'chapter:' + activeChapter.id)}>更多章节练习</button>
              {activeChapter.id < 24 && (
                <button onClick={() => selectChapterAndSection(activeChapter.id + 1, 0)}>进入下一章 →</button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
