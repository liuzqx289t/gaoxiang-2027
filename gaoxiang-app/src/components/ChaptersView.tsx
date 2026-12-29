import {store as localStorage} from '../account/store';
import { ReadingTools } from "./ReadingTools";
import {useReadingPosition} from '../hooks/useReadingPosition';
import {read} from '../study';
import {loadCourse} from '../course';
import { GuidePoints } from './GuidePoints';
import { ReviewHub } from './ReviewHub';
import { guidePriority } from '../data/reviewStars';
import { BookFigures } from './BookFigures';
import { ConceptTable } from './ConceptTable';
import { MANAGEMENT_PROCESSES, PERFORMANCE_DOMAINS } from '../data/processesAndDomains';
const LazyLessonPractice = React.lazy(() => import('./LessonPractice').then((m) => ({ default: m.LessonPractice })));
import { exercises } from '../data/pages';
import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Circle,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Star,
} from 'lucide-react';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../catalog';
import { SECTION_IMPORTANCE, SECTION_STAR_LEGEND, renderStars } from '../data/sectionImportance';
import { QUESTION_INDEX } from '../data/questionIndex';
import { studyFocus } from '../data/reviewTopics';
import { loadQuestionBank } from '../questionBank';
import { ChapterDiagram } from './ChapterDiagram';
import type { AppTab, StudyProgressState, QuizQuestion } from '../types';

interface ChaptersViewProps {
  onRecordAnswer:(id:string,selected:number,correct:boolean)=>void;
  progress: StudyProgressState;
  initialFilter?: string;
  onToggleChapter: (chapterId: number) => void;
  onToggleLesson: (lessonId: string) => void;
  onNavigate: (tab: AppTab, filter?: string) => void;
}

// 与 ChapterFocus.tsx 的 PointPriority 完全一致的本地纯渲染实现，避免引入 ChapterFocus.tsx 顶部的完整题库副作用 import。
function PointPriority({ location, fallback }: { location: string; fallback: number }) {
  const ref = location.slice(0, location.lastIndexOf('.'));
  const own = guidePriority[location];
  const parent = guidePriority[ref];
  const stars = own ?? parent ?? fallback;
  const task =
    stars === 0 ? '选读' : stars <= 2 ? '了解' : stars === 3 ? '理解' : stars === 4 ? '掌握' : '重点掌握';
  return (
    <span
      data-point={location}
      className="ml-2 inline-flex gap-1 items-center text-[11px] font-normal whitespace-nowrap"
    >
      {stars > 0 && <span className="text-amber-700 dark:text-amber-300">{renderStars(stars)}</span>}
      <span className="text-slate-600 dark:text-slate-300">{task}</span>
    </span>
  );
}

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
  onRecordAnswer, onToggleLesson,
  onNavigate,
}) => {
  const [entry] = useState(() => {
    const stored = read<string>('gx-path', '');
    const path = initialFilter || (typeof stored === 'string' ? stored : '');
    const [chapter, section] = path.split('#')[0].split(':').map(Number);
    const id = CHAPTER_GUIDES.some(c => c.id === chapter) ? chapter : 1;
    return {id, index: Number.isInteger(section) && CHAPTER_LESSONS[id]?.[section] ? section : 0};
  });
  const [selectedId, setSelectedId] = useState(entry.id);
  const [sectionIdx, setSectionIdx] = useState(entry.index);
  const [expandedChapters, setExpandedChapters] = useState<number[]>([entry.id]);
  // Clean on-demand toggles
  const [showReview, setShowReview] = useState(false);
  const [showCatalog, setShowCatalog] = useState(() => window.innerWidth >= 1024);
  const [cramMode, setCramMode] = useState<boolean>(false);
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'P0'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (initialFilter) {
      const [parsed,idx]=initialFilter.split('#')[0].split(':').map(Number);
      if (!Number.isNaN(parsed) && CHAPTER_GUIDES.some((c) => c.id === parsed)) {
        setSelectedId(parsed);
        setExpandedChapters((prev) => (prev.includes(parsed) ? prev : [...prev, parsed]));
        const lessons = CHAPTER_LESSONS[parsed] || [];
        const doneList = progress.completedLessonIds || [];
        const firstUnlearnedIdx = lessons.findIndex((l) => !doneList.includes(l.id));
        setSectionIdx(lessons[idx] ? idx : firstUnlearnedIdx >= 0 ? firstUnlearnedIdx : 0);

        setCramMode(false);
      }
    }
  }, [initialFilter]);

  const completedLessons = progress.completedLessonIds || [];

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
  const [loaded,setLoaded]=useState<{id:number,items:typeof CHAPTER_LESSONS[number]}>();
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let live=true;
    setFailed(false);
    const id=activeChapter.id;
    loadCourse(id).then(items=>{if(live)setLoaded({id,items})},()=>{if(live)setFailed(true)});
    return ()=>{live=false};
  },[activeChapter.id,retry]);
  const ready=loaded?.id===activeChapter.id;
  const chapterLessons=ready?loaded.items:CHAPTER_LESSONS[activeChapter.id];
  const safeSectionIdx = Math.min(sectionIdx, Math.max(0, chapterLessons.length - 1));
  const activeLesson = chapterLessons[safeSectionIdx];
  useEffect(()=>{
    // 落点 gx-path 即时随选中章节/小节更新（CHAPTER_LESSONS 内嵌骨架已含准确小节 ID），无需等待完整正文 JSON 下载完成。
    if(activeLesson) {
      try { localStorage.setItem('gx-path',JSON.stringify(activeChapter.id+':'+safeSectionIdx)); }
      catch { alert('阅读位置未保存，请检查存储空间。'); }
    }
  },[activeLesson,activeChapter.id,safeSectionIdx]);
  useEffect(()=>{
    const id=initialFilter?.split('#')[1];
    if(!ready || !id || initialFilter?.split('#')[0]!==activeChapter.id+':'+safeSectionIdx)return;
    const frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());
    return ()=>cancelAnimationFrame(frame);
  },[ready,initialFilter,activeChapter.id,safeSectionIdx]);
  useReadingPosition(activeChapter.id+':'+safeSectionIdx, ready && !cramMode && !!activeLesson,
    !initialFilter || initialFilter.endsWith('#resume'));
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
    } else if (!isChapterDone && chapterLessons.every((l) => l === activeLesson || completedLessons.includes(l.id))) {
      onToggleChapter(activeChapter.id);
    }
  };

  const ref = activeChapter.id + '.' + activeLesson.sectionNo;
  const [saved, setSaved] = useState<string[]>(() => read<string[]>('gx-bookmarks',[]));
  const [bank, setBank] = useState<QuizQuestion[] | null>(null);
  const [bankErr, setBankErr] = useState(false);
  const bankBusyRef = useRef(false);
  const practiceWrapRef = useRef<HTMLDivElement>(null);
  function ensureBank() {
    if (bank || bankBusyRef.current) return;
    bankBusyRef.current = true;
    setBankErr(false);
    loadQuestionBank().then(
      (qs) => { bankBusyRef.current = false; setBank(qs); },
      () => { bankBusyRef.current = false; setBankErr(true); }
    );
  }
  useEffect(() => {
    if (!ready || bank) return;
    // 深链直达具体小节（搜索/计划明确点击进入）或章末测试：与精讲并行加载本节练习数据；
    // 普通导航进入章节：先展示精讲正文，接近本节习题（视口 400px 内）时再拉题库，不做定时或闲时预取。
    if (initialFilter || cramMode) { ensureBank(); return; }
    const el = practiceWrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { ensureBank(); return; }
    const obs = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) { obs.disconnect(); ensureBank(); } },
      { rootMargin: '400px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ready, bank, initialFilter, cramMode, ref]);
  // A saved reading anchor is evidence of a visit, not lesson completion.
  const reading = React.useMemo(() => {
    const paths = new Set<string>();
    if (showCatalog) {
      for (const [chapter, sections] of Object.entries(CHAPTER_LESSONS)) {
        sections.forEach((_, i) => {
          const path = chapter + ':' + i;
          if (read<{point?:string}|null>('gx-reading:' + path, null)?.point) paths.add(path);
        });
      }
    }
    return paths;
  }, [showCatalog, selectedId, safeSectionIdx]);
  if(!ready)return <div className="p-6">{failed?<><button onClick={()=>setRetry(n=>n+1)}>本章未加载，联网后重试</button> · <button onClick={()=>setSelectedId(1)}>返回第一章</button></>:'正在加载第 '+activeChapter.id+' 章…'}</div>;
  function bookmark() {
    const next = saved.includes(activeLesson.id)
      ? saved.filter((id) => id !== activeLesson.id)
      : [...saved, activeLesson.id];
    try { localStorage.setItem('gx-bookmarks', JSON.stringify(next)); setSaved(next); }
    catch { alert('收藏未保存，请检查存储空间。'); }
  }
  const renderRichText = (line: string, id: string) =>
    line.split(/【([^】]+)】/g).map((v, i) => (i % 2 ? <strong key={id + i}>{v}</strong> : v));
  const review = () => document.getElementById('lesson-body')?.scrollIntoView({ behavior: 'smooth' });
  const chapterQCount = QUESTION_INDEX.reduce((n, q) => (q.chapterId === activeChapter.id ? n + 1 : n), 0);
  const chapterRealCount = QUESTION_INDEX.reduce((n, q) => (q.chapterId === activeChapter.id ? n + q.real : n), 0);
  const sectionCount = QUESTION_INDEX.reduce((n, q) => (q.chapterId === activeChapter.id && q.section === activeLesson.sectionNo ? n + 1 : n), 0);
  const test = bank ? bank.filter(q=>q.chapterId===activeChapter.id) : [];
  const process = MANAGEMENT_PROCESSES.find((p) => p.name === activeLesson.title.replace(/ /g, ''));
  const domain = PERFORMANCE_DOMAINS.find((p) => p.name === activeLesson.title);
  const sectionItems = bank ? test.filter(q=>q.section===activeLesson.sectionNo) : [];
  const [focusModes, focusPlan] = studyFocus[activeChapter.id] || ['', ''];
  const renderPractice = (items: QuizQuestion[], keyId: string, withOpen: boolean, count: number) => (
    <div ref={practiceWrapRef}>
      {bank ? (
        <React.Suspense fallback={
          <section aria-label={withOpen ? '本节习题' : '本章习题'} className={`my-6 rounded-2xl border p-5 text-sm space-y-3 ${dk ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
            <b className="text-base">{withOpen ? '本节习题' : '本章习题'} · 共 {count} 题</b>
            <p className="text-xs">本节练习组件加载中…</p>
          </section>
        }>
          {withOpen
            ? <LazyLessonPractice key={keyId} items={items} record={onRecordAnswer} chapter={activeChapter.id} open={()=>onNavigate("quiz","chapter:"+activeChapter.id)}/>
            : <LazyLessonPractice key={keyId} items={items} record={onRecordAnswer} chapter={activeChapter.id} />}
        </React.Suspense>
      ) : (
        <section aria-label={withOpen ? '本节习题' : '本章习题'} className={`my-6 rounded-2xl border p-5 text-sm space-y-3 ${dk ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
          <b className="text-base">{withOpen ? '本节习题' : '本章习题'} · 共 {count} 题</b>
          <p className="text-xs">{bankErr ? '本节练习题库加载失败，精讲正文不受影响，可点击重试或滚动接近时重试。' : '本节练习题库按需加载（滚动接近本节习题自动加载，也可立即手动加载）。'}</p>
          <button type="button" onClick={ensureBank} className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 text-white font-semibold hover:bg-indigo-700">{bankErr ? '重试加载本节练习' : '立即加载本节练习'}</button>
        </section>
      )}
    </div>
  );
  function openSummary(id: number) {
    const lessons = CHAPTER_LESSONS[id];
    selectChapterAndSection(id, lessons.length - 1);
    setCramMode(true);
  }
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {showReview && <ReviewHub close={() => setShowReview(false)} openLesson={selectChapterAndSection} />}
      {showCatalog && (
        <aside
          className={`w-full lg:w-80 shrink-0 lg:sticky lg:top-16 rounded-2xl border p-3 space-y-2.5 ${
            dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className={`text-xs font-bold ${dk ? 'text-slate-300' : 'text-slate-600'}`}>
              已学 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节
            </span>
            <div className="flex gap-1">
              {(['ALL', 'P0'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2 py-0.5 min-h-8 rounded text-[11px] font-bold cursor-pointer ${
                    priorityFilter === p ? 'bg-indigo-600 text-white' : dk ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-indigo-700'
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
              const started = isActiveCh || lDone > 0 || lessons.some((_,i)=>reading.has(ch.id+':'+i));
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
                        className={`text-[10px] tracking-tighter leading-none ${dk ? 'text-amber-300' : 'text-amber-700'}`}
                        title={`本章重要度 ${ch.stars} 星 · ${ch.estimatedScore}`}
                      >
                        {renderStars(ch.stars)}
                      </span>
                      <span className={`text-[10px] font-mono ${dk ? 'text-slate-300' : 'text-slate-600'}`}>
                        <span className={allDone?'text-emerald-700':started?'text-indigo-700':''}>{allDone?'已学':started?'学习中':'未学'}</span> {lDone}/{lessons.length}
                      </span>
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="ml-4 pl-2.5 border-l-2 border-indigo-100 dark:border-slate-700 space-y-0.5 py-0.5">
                      {lessons.map((les, idx) => {
                        const isActiveSec = isActiveCh && idx === safeSectionIdx;
                        const done = completedLessons.includes(les.id);
                        const inProgress = isActiveSec || reading.has(ch.id+':'+idx);
                        const imp = SECTION_IMPORTANCE[les.id];
                        return (
                          <button
                            key={les.id}
                            aria-current={isActiveSec?'location':undefined}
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
                            <div className="flex w-full items-start gap-1.5">
                              <span
                                className={`shrink-0 font-mono font-bold ${isActiveSec ? 'text-white' : dk ? 'text-slate-300' : 'text-slate-600'}`}
                              >
                                {ch.id}.{les.sectionNo}
                              </span>
                              <span className="leading-snug line-clamp-2 flex-1 min-w-0">
                                {saved.includes(les.id) ? '★ ' : ''}
                                {les.title}
                              </span>
                              <span className={`ml-auto shrink-0 text-xs ${isActiveSec?'text-white':done?'text-emerald-700':inProgress?'text-indigo-700':'text-slate-500'}`}>
                                {done?'✓ 已学':inProgress?'学习中':'未学'}
                              </span>
                            </div>
                            {imp && (
                              <div className="flex items-center justify-between gap-1 pl-6 text-[10px]">
                                <span
                                  className={`tracking-tighter leading-none ${
                                    isActiveSec ? 'text-amber-100' : dk ? 'text-amber-300' : 'text-amber-700'
                                  }`}
                                >
                                  {renderStars(imp.stars)}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded font-semibold ${
                                    isActiveSec
                                      ? 'bg-black/20 text-white'
                                      : imp.stars >= 5
                                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                        : imp.stars === 4
                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                          : 'text-slate-600 dark:text-slate-300'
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
                        {exercises[ch.id]} 本章练习
                        <span className="block text-[11px]">本章总结与综合测试 →</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className={`pt-2 border-t text-[10px] space-y-1 ${dk ? 'border-slate-800 text-slate-300' : 'border-slate-100 text-slate-600'}`}
          >
            <div className="font-bold flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-700 dark:text-amber-300" />
              课程星级 · App 复习建议
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              {SECTION_STAR_LEGEND.map((item) => (
                <div key={item.stars} className="flex items-center gap-1 truncate" title={item.desc}>
                  <span className="text-amber-700 dark:text-amber-300 font-semibold tracking-tighter">{item.stars}</span>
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
                className={`inline-flex min-h-9 items-center gap-1 p-1.5 rounded-lg border cursor-pointer ${dk ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'}`}
                title={showCatalog ? '隐藏目录专注阅读' : '展开章节目录'}
              >
                {showCatalog ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                <span className="text-xs">目录</span>
              </button>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{activeChapter.title}</span>
              {!cramMode && activeLesson && (
                <>
                  <span className={`text-xs ${dk ? 'text-slate-300' : 'text-slate-600'}`}>
                    › 第 {activeChapter.id}.{activeLesson.sectionNo} 节
                  </span>
                  {activeImportance && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold ${getStarBadgeStyle(activeImportance.stars)}`}
                      title={activeImportance.freqNote}
                    >
                      <span className="text-current tracking-tighter">{renderStars(activeImportance.stars)}</span>
                      <span>{activeImportance.label}</span>
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <button className="text-xs font-semibold px-2.5 py-1.5 min-h-9 rounded-lg cursor-pointer bg-indigo-600 text-white hover:bg-indigo-700" onClick={() => setShowReview(true)}>
                专项复习
              </button>
              {!cramMode && (
                <button className="text-xs px-2 py-1.5 min-h-9 rounded-lg border border-slate-300" onClick={bookmark}>
                  {saved.includes(activeLesson.id) ? '★ 已收藏' : '☆ 收藏'}
                </button>
              )}
              <button
                onClick={() => setCramMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-9 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  cramMode
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : dk
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" /></svg> {cramMode ? '返回精讲' : '章末速背与测试'}
              </button>
            </div>
          </div>

          {!cramMode && activeLesson && (
            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                {activeChapter.id}.{activeLesson.sectionNo} {activeLesson.title}
              </h1>
              {activeImportance && (
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex flex-wrap items-center gap-2 pt-0.5">
                  <span>考频参考 · {activeImportance.freqNote}</span>

                  <span>
                    约 {activeLesson.readMinutes} 分钟 · 本节 {sectionCount} 题
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {!cramMode && activeLesson ? (
          <div
            key={ref}
            className={`rounded-2xl border p-3 sm:p-7 space-y-6 [overflow-wrap:anywhere] ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}
          >
            <section className="space-y-2">
              <h2 className="font-bold text-lg text-indigo-700 dark:text-indigo-300">本节核心</h2>
              <details className="text-sm leading-6">
                <summary className="cursor-pointer text-indigo-700 dark:text-indigo-300">本章考情与学法 · {focusModes}</summary>
                <p>{focusPlan}</p>
                <p>{chapterQCount ? '配套练习 ' + chapterQCount + ' 题，其中标注真题 ' + chapterRealCount + ' 题。' : '本章暂无配套题。'}</p>
              </details>
              {process && <p className="text-sm font-semibold">{process.group}过程组</p>}
              <p className="leading-7 whitespace-pre-line">{renderRichText(activeLesson.learningGoal, 'goal')}</p>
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
              <ReadingTools headings={activeLesson.paragraphs.map(p => p.heading)} />
              {activeLesson.introduction && <GuidePoints points={activeLesson.introduction} />}
              {activeLesson.paragraphs.map((para, i) => {
                const location = ref + '.' + (i + 1);
                return (
                  <section key={para.heading} data-paragraph={location} className="space-y-3">
                    <h3 className="font-bold text-base">
                      {para.heading}
                      <PointPriority location={location} fallback={activeImportance?.stars ?? 3} />
                    </h3>
                    {para.points ? (
                      <GuidePoints points={para.points} location={location} />
                    ) : (
                      <>
                        {para.body && (
                          <p className="indent-[2em] text-[15px] leading-8 whitespace-pre-line">{renderRichText(para.body, 'body')}</p>
                        )}
                        <BookFigures location={location} afterBullet={0} />
                        {para.bullets?.length ? (
                          <ul className="space-y-2 text-sm leading-7">
                            {para.bullets.map((b, j) => (
                              <li key={j}>
                                <div
                                  className={
                                    /^\s/.test(b)
                                      ? 'ml-5 pl-3 border-l border-slate-300 dark:border-slate-600'
                                      : 'list-item list-disc ml-5 marker:text-indigo-400'
                                  }
                                >
                                  {renderRichText(b.trim(), 'bullet')}
                                </div>
                                <BookFigures location={location} afterBullet={j + 1} />
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <BookFigures location={location} />
                        {para.explanations?.map((text, index) => {
                          // 只有单独占行的标题才分段，保留句内加粗的术语。
                          const heading = /^【([^】]+)】\n/.exec(text);
                          return (
                            <React.Fragment key={index}>
                              {heading && (
                                <h4 className="pt-2 font-semibold text-[15px] text-slate-900 dark:text-slate-100">
                                  {heading[1]}
                                </h4>
                              )}
                              <p className="text-[15px] leading-8">
                                {renderRichText(heading ? text.slice(heading[0].length) : text, 'explanation')}
                              </p>
                            </React.Fragment>
                          );
                        })}
                        <ConceptTable location={location} lesson={activeLesson} />
                      </>
                    )}
                  </section>
                );
              })}
            </section>
            {renderPractice(sectionItems, ref, true, sectionCount)}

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
            className="space-y-6 [overflow-wrap:anywhere] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-5"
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
            {renderPractice(test, String(activeChapter.id), false, chapterQCount)}
            <div className="flex justify-between gap-3 text-sm text-indigo-600 dark:text-indigo-300">
              {!!chapterQCount && <button onClick={() => onNavigate('quiz', 'chapter:' + activeChapter.id)}>进入章节刷题</button>}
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
