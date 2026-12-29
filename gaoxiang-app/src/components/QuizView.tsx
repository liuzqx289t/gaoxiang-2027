import {QuestionImage} from "./LessonPractice";
import { pickSmartPractice } from '../smartPractice';
import type { SmartPracticePlan } from '../smartPractice';
import {
  groupWrongQuestions,
  filterWrongByGroup,
  findQuestionIndex,
  resolveWrongReturnTarget,
  canReviewLesson,
  lessonFilterFor,
  saveWrongReturnPoint,
  consumeWrongReturnPoint
} from '../wrongReview';
import type { WrongGroupKey, WrongGroups } from '../wrongReview';
import { WrongReviewPanel } from './WrongReviewPanel';
import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  Clock,
  Flag,
  RotateCcw,
  Trophy,
  Sparkles,
  Trash2,
  PlayCircle,
  Zap,
  BookOpen
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/questions';
import { CHAPTER_GUIDES } from '../data/chapters';
import type { AppTab, QuizQuestion, StudyProgressState, MockExamRecord } from '../types';

interface QuizViewProps {
  progress: StudyProgressState;
  initialFilter?: string;
  onRecordAnswer: (qId: string, selected: number, correct: boolean) => void;
  onRemoveWrong: (qId: string) => void;
  onToggleFavorite: (qId: string) => void;
  onAddMockRecord: (record: MockExamRecord) => void;
  onNavigate?: (tab: AppTab, filter?: string) => void;
}

const CATEGORIES = [
  '全部题目',
  '信息化与IT技术',
  '治理工程与标准',
  '项目管理基础与整合',
  '范围进度成本',
  '质量资源沟通干系人',
  '风险采购配置高级',
  '八大绩效域与12原则',
  '法律法规与标准',
  '专业英语'
] as const;

import {dueIds} from '../study';
const QUIZ_QUESTION_BY_ID=new Map(QUIZ_QUESTIONS.map(q=>[q.id,q]));
// 到期完整题对象复用 study.ts dueIds 的同一到期规则与排序，再按题号取回完整题目。
function dueQuestions(p:StudyProgressState){
  return dueIds(p).map(id=>QUIZ_QUESTION_BY_ID.get(id)).filter((q):q is QuizQuestion=>!!q);
}
const EXAM_SESSIONS = [
 {id:'all-real',label:'全部真题'},
 ...Array.from(new Set(QUIZ_QUESTIONS.map(q=>q.examSession).filter((s):s is string=>!!s))).sort().reverse().map(id=>({id,label:id}))
] as const;

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizView: React.FC<QuizViewProps> = ({
  progress,
  initialFilter,
  onRecordAnswer,
  onRemoveWrong,
  onToggleFavorite,
  onAddMockRecord,
  onNavigate
}) => {
  const [mode, setMode] = useState<'review' | 'smart' | 'session' | 'chapter' | 'practice' | 'random' | 'mock' | 'wrong' | 'fav'>('smart');
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);
  const [category, setCategory] = useState<string>('全部题目');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(6);
  const [examSession, setExamSession] = useState<string>('all-real');
  const [activeList, setActiveList] = useState<QuizQuestion[]>(QUIZ_QUESTIONS);
  const [index, setIndex] = useState<number>(0);

  // Practice immediate feedback state
  const [roundChoices, setRoundChoices] = useState<Record<string, number>>({});
  const [smartPlan, setSmartPlan] = useState<SmartPracticePlan>(() => pickSmartPractice(QUIZ_QUESTIONS, progress, { max: 25 }));
  const [wrongGroup, setWrongGroup] = useState<WrongGroupKey>('all');
  // 直接按当前 progress 与当前时间计算分组计数（不用 useMemo 按 progress 缓存，避免仅时间推进跨日时读到旧时间缓存）
  const wrongGroups: WrongGroups = groupWrongQuestions(QUIZ_QUESTIONS, progress);

  // Mock Exam state
  const [mockStarted, setMockStarted] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockFlags, setMockFlags] = useState<string[]>([]);
  const [mockSecLeft, setMockSecLeft] = useState(120 * 60);

  useEffect(() => {
    if (!initialFilter) return;
    if(initialFilter==='due'||initialFilter.startsWith('item:')){
      setMode('review');
      setActiveList(initialFilter==='due'?dueQuestions(progress):QUIZ_QUESTIONS.filter(q=>q.id===initialFilter.slice(5)));
      setIndex(0);setRoundChoices({});
    }else if(initialFilter==='fav')setMode('fav');
    else if (initialFilter.startsWith('chapter:')) {
      const parsed = Number(initialFilter.slice('chapter:'.length));
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 24) {
        setSelectedChapterId(parsed);
        setMode('chapter');
      }
    } else if (initialFilter === 'wrong') {
      applyWrongGroup('all');
      setMode('wrong');
    } else if (initialFilter === 'smart') {
      startSmartDrill();
    } else if (initialFilter === 'random') {
      startRandom20();
    } else if (initialFilter === 'mock') {
      setMode('mock');
    } else if ((CATEGORIES as readonly string[]).includes(initialFilter)) {
      setMode('practice');
      setCategory(initialFilter);
    }
  }, [initialFilter]);

  // P2-K04：智能推题抽离至 src/smartPractice.ts（按到期、薄弱、已学小节未答分配，最多 25 项，附推荐理由，不依赖难度/高频标签）
  const buildSmartPlan = () => pickSmartPractice(QUIZ_QUESTIONS, progress, { max: 25 });

  const startSmartDrill = () => {
    const plan = buildSmartPlan();
    setMode('smart');
    setActiveList(plan.items);
    setSmartPlan(plan);
    setIndex(0);
    setRoundChoices({});
  };

  // P2-K05：错题分组列表计算与切换（复用现有 wrongQuestionIds、due 口径与复习间隔，不自动移出）。
  // 当前练习队列 activeList 仅在显式动作（进入错题模式、切组、刷新、手动移出当前项、精讲返回）时更新；作答中途不重排不移走当前题。
  const applyWrongGroup = (g: WrongGroupKey, preferId?: string) => {
    const gs = groupWrongQuestions(QUIZ_QUESTIONS, progress);
    setWrongGroup(g);
    const list = filterWrongByGroup(gs, g);
    setActiveList(list);
    setIndex(findQuestionIndex(list, preferId));
    setRoundChoices({});
  };

  useEffect(() => {
    if (mode === 'smart' && !initialFilter) {
      startSmartDrill();
    }
  }, []);

  // Update active question list when mode/category/session/chapter changes (except random/mock and wrong round queue managed explicitly)
  useEffect(() => {
    if (mode === 'session') {
      const list =
        examSession === 'all-real'
          ? QUIZ_QUESTIONS.filter((q) => q.examSession && q.examSession !== '高频同源')
          : QUIZ_QUESTIONS.filter((q) => q.examSession === examSession);
      setActiveList(list);
      setIndex(0);
      setRoundChoices({});
    } else if (mode === 'chapter') {
      const list = QUIZ_QUESTIONS.filter((q) => q.chapterId === selectedChapterId);
      setActiveList(list);
      setIndex(0);
      setRoundChoices({});
    } else if (mode === 'practice') {
      const list =
        category === '全部题目'
          ? QUIZ_QUESTIONS
          : QUIZ_QUESTIONS.filter((q) => q.category === category);
      setActiveList(list);
      setIndex(0);
      setRoundChoices({});
    } else if (mode === 'wrong') {
      // 错题队列由 applyWrongGroup、handleRemoveWrongCurrent 与返回恢复 effect 显式维护，避免重答/移出触发中途重排或误清空队列
    } else if (mode === 'fav') {
      const list = QUIZ_QUESTIONS.filter((q) => progress.favoriteQuestionIds.includes(q.id));
      setActiveList(list);
      setIndex(0);
      setRoundChoices({});
    }
  }, [mode, category, selectedChapterId, examSession, mode==='wrong'?progress.wrongQuestionIds.length:0, mode==='fav'?progress.favoriteQuestionIds.length:0, wrongGroup]);

  // Use a deadline so background tabs cannot stretch the exam.
  useEffect(() => {
    if (mode!=='mock'||!mockStarted || mockSubmitted) return;
    const deadline = Date.now() + 120 * 60 * 1000;
    const id = window.setInterval(() => {
      setMockSecLeft(Math.max(0, Math.ceil((deadline-Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode,mockStarted, mockSubmitted]);

  useEffect(()=>{
    if (mockStarted && !mockSubmitted && mockSecLeft===0) finishMock();
  },[mockStarted,mockSubmitted,mockSecLeft]);

  // P2-K05 返回路径：从错题“回看对应精讲”跳到精讲后，点导航“刷题”返回时恢复到原题所在分组与位置（一次性消费标记）。
  // 声明在所有初始列表 useEffect 之后执行，确保批量状态更新覆盖初始模式/列表初始化。
  useEffect(() => {
    try {
      const point = consumeWrongReturnPoint(sessionStorage);
      if (!point) return;
      const gs = groupWrongQuestions(QUIZ_QUESTIONS, progress);
      const target = resolveWrongReturnTarget(gs, point);
      const list = filterWrongByGroup(gs, target.group);
      setWrongGroup(target.group);
      setMode('wrong');
      setActiveList(list);
      setIndex(target.index);
      setRoundChoices({});
    } catch {}
  }, []);

  // P2-K05 回看对应精讲：英语 chapterId===25 无正文精讲由 canReviewLesson 拦截；错题模式保存一次性返回点
  const handleReviewLesson = () => {
    if (!currentQ || !onNavigate || !canReviewLesson(currentQ)) return;
    if (mode === 'wrong') {
      try {
        saveWrongReturnPoint(sessionStorage, { questionId: currentQ.id, group: wrongGroup, savedAt: Date.now() });
      } catch {}
    }
    onNavigate('chapters', lessonFilterFor(currentQ));
  };

  // P2-K05 手动移出当前错题：仅从当前队列剔除该项，保留其余队列项与本轮作答状态，不触发改组重排
  const handleRemoveWrongCurrent = () => {
    if (!currentQ) return;
    const removeId = currentQ.id;
    const nextList = activeList.filter((q) => q.id !== removeId);
    onRemoveWrong(removeId);
    setActiveList(nextList);
    setIndex(Math.min(index, Math.max(0, nextList.length - 1)));
    setRoundChoices((prev) => {
      if (!(removeId in prev)) return prev;
      const next = { ...prev };
      delete next[removeId];
      return next;
    });
  };

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const startRandom20 = () => {
    setMode('random');
    setActiveList(shuffle(QUIZ_QUESTIONS).slice(0, 20));
    setIndex(0);
    setRoundChoices({});
  };

  const startMock75 = () => {
    // Prefer unattempted real-exam questions first so successive 75-question mocks feel fresh!
    const pickPrioritized = (pool: QuizQuestion[], count: number) => {
      const unattempted = shuffle(pool.filter((q) => !progress.answeredQuestions[q.id]));
      const attempted = shuffle(pool.filter((q) => !!progress.answeredQuestions[q.id]));
      return [...unattempted, ...attempted].slice(0, count);
    };
    const english = pickPrioritized(
      QUIZ_QUESTIONS.filter((q) => q.category === '专业英语'),
      5
    );
    const others = pickPrioritized(
      QUIZ_QUESTIONS.filter((q) => q.category !== '专业英语'),
      70
    );
    const examPaper = [...others, ...english];
    setMode('mock');
    setActiveList(examPaper);
    setMockAnswers({});
    setMockFlags([]);
    setMockSecLeft(120 * 60);
    setMockSubmitted(false);
    setMockStarted(true);
    setIndex(0);
  };

  const finishMock = () => {
    setMockSubmitted(true);
    let score = 0;
    activeList.forEach((q) => {
      const chosen = mockAnswers[q.id];
      const ok = chosen === q.answer;
      if (ok) score += 1;
      if (chosen !== undefined) {
        onRecordAnswer(q.id, chosen, ok);
      }
    });
    const usedSec = 120 * 60 - mockSecLeft;
    onAddMockRecord({
      id: `mock-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN'),
      score,
      total: activeList.length,
      passed: score >= 45,
      durationSec: usedSec
    });
  };

  const currentQ = activeList[index];
  const dk = progress.darkMode;

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ) return;
    if (mode === 'mock') {
      if (mockSubmitted) return;
      setMockAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
      return;
    }
    if (roundChoices[currentQ.id] !== undefined) return;
    const isCorrect = optIdx === currentQ.answer;
    setRoundChoices((prev) => ({ ...prev, [currentQ.id]: optIdx }));
    onRecordAnswer(currentQ.id, optIdx, isCorrect);
    // Speed efficiency: auto-advance smoothly on correct answer so 100% attention stays on mistakes!
    if (isCorrect && autoAdvance && index < activeList.length - 1) {
      setTimeout(() => {
        setIndex((curr) => (curr < activeList.length - 1 ? curr + 1 : curr));
      }, 550);
    }
  };

  const goQuestion = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= activeList.length) return;
    setIndex(nextIdx);
  };

  // Full keyboard shortcuts for high-speed drilling (1-4 / A-D, Enter/Right, Left, F)
  useEffect(() => {
    if ((mode === 'mock' && !mockStarted) || !currentQ) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement || (e.target instanceof HTMLElement && e.target.isContentEditable)) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Enter') {
        // 焦点在按钮上时交给浏览器原生按钮点击，避免“切下一题 + 对复用聚焦按钮误触 click”双重动作
        if (e.target instanceof HTMLButtonElement) return;
        if (index < activeList.length - 1) goQuestion(index + 1);
        return;
      }
      if (k === '1' || k === 'a') handleSelectOption(0);
      else if (k === '2' || k === 'b') handleSelectOption(1);
      else if (k === '3' || k === 'c') handleSelectOption(2);
      else if (k === '4' || k === 'd') handleSelectOption(3);
      else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (index < activeList.length - 1) goQuestion(index + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (index > 0) goQuestion(index - 1);
      } else if (k === 'f') {
        onToggleFavorite(currentQ.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, mockStarted, mockSubmitted, currentQ?.id, index, roundChoices, mockAnswers, autoAdvance, activeList.length]);

  const mockBreakdown = useMemo(() => {
    if (!mockSubmitted) return [];
    const map: Record<string, { total: number; correct: number }> = {};
    activeList.forEach((q) => {
      if (!map[q.category]) map[q.category] = { total: 0, correct: 0 };
      map[q.category].total += 1;
      if (mockAnswers[q.id] === q.answer) map[q.category].correct += 1;
    });
    return Object.entries(map).map(([cat, stat]) => ({
      cat,
      ...stat,
      pct: Math.round((stat.correct / stat.total) * 100)
    }));
  }, [mockSubmitted, activeList, mockAnswers]);

  const mockScore = useMemo(
    () => activeList.reduce((acc, q) => acc + (mockAnswers[q.id] === q.answer ? 1 : 0), 0),
    [activeList, mockAnswers]
  );

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {mode==='review' && <p className="text-sm font-semibold">{initialFilter==='due'?'到期复习':'搜索结果'} · {activeList.length} 题</p>}
      {/* Top Mode Bar */}
      <div className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <fieldset disabled={mode==="mock" && mockStarted && !mockSubmitted} className="flex flex-wrap gap-1.5">
          <button
            onClick={startSmartDrill}
            className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'smart'
                ? 'bg-indigo-600 text-white shadow-xs'
                : dk
                ? 'bg-slate-900 text-indigo-300'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> 智能高效推题 (25题)
          </button>
          <button
            onClick={() => setMode('session')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'session'
                ? 'bg-emerald-700 text-white shadow-xs'
                : dk
                ? 'bg-slate-900 text-emerald-300'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            考期练习 ({QUIZ_QUESTIONS.filter((q) => q.examSession && q.examSession !== '高频同源').length})
          </button>
          <button
            onClick={() => setMode('chapter')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'chapter'
                ? 'bg-indigo-600 text-white shadow-xs'
                : dk
                ? 'bg-slate-900 text-slate-300'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            按章节刷题
          </button>
          <button
            onClick={() => setMode('practice')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'practice'
                ? 'bg-indigo-600 text-white'
                : dk
                ? 'bg-slate-900 text-slate-300'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            按板块刷题 ({QUIZ_QUESTIONS.length})
          </button>
          <button
            onClick={startRandom20}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'random'
                ? 'bg-indigo-600 text-white'
                : dk
                ? 'bg-slate-900 text-slate-300'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            每日20题随机测
          </button>
          <button
            onClick={() => {
              setMode('mock');
              setMockStarted(false); setMockSubmitted(false);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'mock'
                ? 'bg-rose-600 text-white'
                : dk
                ? 'bg-slate-900 text-rose-300'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            75题全真模拟考
          </button>
          <button
            onClick={() => { applyWrongGroup(wrongGroup); setMode('wrong'); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'wrong'
                ? 'bg-amber-500 text-slate-950'
                : dk
                ? 'bg-slate-900 text-amber-300'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            错题本 ({progress.wrongQuestionIds.length})
          </button>
          <button
            onClick={() => setMode('fav')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'fav'
                ? 'bg-emerald-700 text-white'
                : dk
                ? 'bg-slate-900 text-slate-300'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            收藏夹 ({progress.favoriteQuestionIds.length})
          </button>
        </fieldset>

        {mode !== 'mock' && (
          <label className="inline-flex items-center gap-2 py-1.5 text-xs font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="accent-indigo-600 w-3.5 h-3.5"
            />
            <span>⚡ 答对自动秒切下一题<span className="hidden sm:inline">（键盘 1-4 / A-D / Enter）</span></span>
          </label>
        )}

        {mode === 'mock' && mockStarted && !mockSubmitted && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-mono text-xs font-bold">
              <Clock className="w-3.5 h-3.5" /> {formatClock(mockSecLeft)}
            </span>
            <button
              onClick={finishMock}
              className="px-3.5 py-1.5 min-h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              交卷评分 ({Object.keys(mockAnswers).length}/{activeList.length})
            </button>
          </div>
        )}
      </div>

      {/* P2-K04 智能推题推荐说明（仅说明本次列表构成与原因，不影响其它模式） */}
      {mode === 'smart' && (
        <div className={`rounded-2xl border p-3.5 sm:p-4 text-xs space-y-1.5 ${dk ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-indigo-50/60 border-indigo-100 text-slate-700'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-sm font-bold text-indigo-700 dark:text-indigo-300">智能推题推荐说明（最多 {smartPlan.summary.max} 项）</b>
            <span className="font-semibold">
              本次 {smartPlan.summary.total} 项：到期 {smartPlan.summary.due} · 薄弱 {smartPlan.summary.weak} · 已学小节未答 {smartPlan.summary.learnedUnanswered} · 未答补充 {smartPlan.summary.unansweredFill}
            </span>
          </div>
          <p className="leading-5 text-slate-600 dark:text-slate-300">{smartPlan.note}</p>
        </div>
      )}

      {/* P2-K05 错题与间隔复习分组面板 */}
      {mode === 'wrong' && (
        <WrongReviewPanel
          groups={wrongGroups}
          group={wrongGroup}
          onSelectGroup={(g) => applyWrongGroup(g)}
          onRefresh={() => applyWrongGroup(wrongGroup, currentQ?.id)}
          darkMode={dk}
        />
      )}

      {/* Exam Session Filter for Real Past Exams Mode */}
      {mode === 'session' && (
        <div className="flex flex-wrap gap-1.5">
          {EXAM_SESSIONS.map((s) => {
            const cnt =
              s.id === 'all-real'
                ? QUIZ_QUESTIONS.filter((q) => q.examSession && q.examSession !== '高频同源').length
                : QUIZ_QUESTIONS.filter((q) => q.examSession === s.id).length;
            return (
              <button
                key={s.id}
                onClick={() => setExamSession(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  examSession === s.id
                    ? 'bg-emerald-700 text-white border-emerald-600'
                    : dk
                    ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {s.label} ({cnt})
              </button>
            );
          })}
        </div>
      )}

      {/* Chapter Filter for Chapter Mode */}
      {mode === 'chapter' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {CHAPTER_GUIDES.map((ch) => {
            const cnt = QUIZ_QUESTIONS.filter((q) => q.chapterId === ch.id).length;
            return (
              <button
                key={ch.id} disabled={!cnt}
                onClick={() => setSelectedChapterId(ch.id)}
                className={`px-2.5 py-1.5 min-h-8 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  selectedChapterId === ch.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : dk
                    ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                第{ch.id}章 ({cnt||"暂无"})
              </button>
            );
          })}
        </div>
      )}

      {/* Category Filter for Practice Mode */}
      {mode === 'practice' && (
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                category === cat
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : dk
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Mock Exam Landing Screen */}
      {mode === 'mock' && !mockStarted && (
        <div className={`rounded-2xl border p-6 sm:p-8 text-center max-w-2xl mx-auto space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold">2027 软考高项《综合知识》75题全真机考模拟</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            模拟训练随机抽取 <strong>70道中文题 + 5道专业英语题 = 75题（满分75分，45分及格）</strong>。
            本次训练设定 <strong>120分钟</strong> 倒计时，支持题目标记、答题卡跳转与交卷后分板块弱项诊断！
          </p>
          <button
            onClick={startMock75}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md cursor-pointer"
          >
            <PlayCircle className="w-5 h-5" />
            立即开始 75 题全真模考
          </button>

          {progress.mockRecords.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 text-left">
              <div className="text-xs font-bold text-slate-500 mb-2">历史模考成绩曲线</div>
              <div className="space-y-1.5">
                {progress.mockRecords.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between text-xs p-2.5 rounded-lg ${
                      dk ? 'bg-slate-900' : 'bg-slate-50'
                    }`}
                  >
                    <span>{r.date}</span>
                    <span className={`font-bold ${r.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {r.score} / {r.total} 分（{r.passed ? '通过 ≥45' : '未达45分线'}）
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mock Exam Result Report */}
      {mode === 'mock' && mockSubmitted && (
        <div className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
            <div>
              <div className="text-xs font-semibold text-slate-500">全真模拟成绩诊断报告</div>
              <div className="flex items-baseline gap-3 mt-1">
                <span className={`text-4xl font-extrabold ${mockScore >= 45 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {mockScore} <span className="text-base font-normal text-slate-600 dark:text-slate-300">/ {activeList.length} 分</span>
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    mockScore >= 45
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {mockScore >= 55 ? '稳过水平！' : mockScore >= 45 ? '已达45分及格线！' : '未达及格线，快看下方弱项补强'}
                </span>
              </div>
            </div>
            <button
              onClick={startMock75}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> 再考一套新卷
            </button>
          </div>

          <div>
            <div className="text-xs font-bold mb-2.5">各知识板块得分率诊断（低于60%的板块建议回炉刷题）：</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {mockBreakdown.map((b) => (
                <div key={b.cat} className={`p-3 rounded-xl border ${dk ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{b.cat}</span>
                    <span className={b.pct >= 60 ? 'text-emerald-600' : 'text-rose-600'}>
                      {b.correct}/{b.total} ({b.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.pct >= 60 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-xs text-slate-500">
            👇 下方可继续逐题复盘本套模考的解析，所有答错的题目已自动收入【错题本】！
          </div>
        </div>
      )}

      {/* Main Question Workspace */}
      {!(mode === 'mock' && !mockStarted) && currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className={`lg:col-span-8 rounded-2xl border p-3 sm:p-6 space-y-3 sm:space-y-5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            {/* Question header */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                  第 {index + 1} / {activeList.length} 题
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-xs font-medium">
                  {currentQ.category}
                </span>
                {currentQ.source && <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{currentQ.source}</span>}
                <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-medium">
                  {currentQ.chapterId===25?'英语':'第'+currentQ.chapterId+'章'}
                </span>
                {mode === 'smart' && smartPlan.reasonById[currentQ.id] && (
                  <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-semibold">
                    推荐理由：{smartPlan.reasonById[currentQ.id]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {mode === 'mock' && !mockSubmitted && (
                  <button
                    onClick={() =>
                      setMockFlags((prev) =>
                        prev.includes(currentQ.id)
                          ? prev.filter((id) => id !== currentQ.id)
                          : [...prev, currentQ.id]
                      )
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-8 rounded-lg text-xs font-semibold border cursor-pointer ${
                      mockFlags.includes(currentQ.id)
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : dk
                        ? 'border-slate-600 text-slate-300'
                        : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {mockFlags.includes(currentQ.id) ? '已标记复查' : '标记'}
                  </button>
                )}

                {mode === 'wrong' && canReviewLesson(currentQ) && onNavigate && (
                  <button
                    type="button"
                    data-action="wrong-review-lesson"
                    onClick={handleReviewLesson}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> 回看对应精讲 →
                  </button>
                )}

                {mode === 'wrong' && !canReviewLesson(currentQ) && (
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs text-slate-500 dark:text-slate-300">英语无中文正文精讲</span>
                )}

                {mode === 'wrong' && (
                  <button
                    onClick={handleRemoveWrongCurrent}
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> 移出错题本
                  </button>
                )}

                <button
                  onClick={() => onToggleFavorite(currentQ.id)}
                  className={`p-1.5 min-h-8 min-w-8 inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                    progress.favoriteQuestionIds.includes(currentQ.id)
                      ? 'bg-amber-100 border-amber-300 text-amber-600 dark:bg-amber-950/60 dark:border-amber-700'
                      : dk
                      ? 'border-slate-700 text-slate-400'
                      : 'border-slate-300 text-slate-600'
                  }`}
                  title="收藏本题"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>

            <div className="text-base sm:text-lg font-semibold leading-relaxed"><QuestionImage key={currentQ.id} q={currentQ}/></div>

            {/* Options */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="选项作答区">
              {currentQ.options.map((_, idx) => {
                const chosen = mode === 'mock' ? mockAnswers[currentQ.id] : (roundChoices[currentQ.id] ?? null);
                const showResult = mode === 'mock' ? mockSubmitted : chosen !== null;
                const isSelected = chosen === idx;
                const isRight = idx === currentQ.answer;

                let cls = dk
                  ? 'bg-slate-900/60 border-slate-700 hover:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40';

                if (showResult) {
                  if (isRight) {
                    cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-100';
                  } else if (isSelected && !isRight) {
                    cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-100';
                  }
                } else if (isSelected) {
                  cls = 'bg-indigo-600 text-white border-indigo-600 shadow-xs';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    aria-pressed={isSelected}
                    className={`w-full justify-center min-h-12 sm:min-h-14 py-3 px-2 rounded-xl border-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${cls}`}
                  >
                    <span
                      className={`shrink-0 w-8 h-8 rounded-full text-sm font-bold flex items-center justify-center ${
                        showResult && isRight
                          ? 'bg-emerald-700 text-white'
                          : showResult && isSelected && !isRight
                          ? 'bg-rose-700 text-white'
                          : isSelected
                          ? 'bg-white text-indigo-700'
                          : dk
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-white text-slate-700 border border-slate-300'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>

                    {showResult && isRight && <CheckCircle2 aria-hidden className="w-5 h-5 text-emerald-600 shrink-0 hidden sm:block" />}
                    {showResult && isSelected && !isRight && <XCircle aria-hidden className="w-5 h-5 text-rose-600 shrink-0 hidden sm:block" />}
                  </button>
                );
              })}
            </div>
            {mode === "mock" && !mockSubmitted && <p className="sm:hidden text-sm">交卷后统一显示答案与解析。</p>}
            <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-300 leading-5 -mt-2">
              {mode === 'mock' && !mockSubmitted
                ? '模考进行中：答案与解析已隐藏，交卷后统一显示。键盘 1–4 或 A–D 选答，←/→ 或 Enter 切题。'
                : mode !== 'mock' && roundChoices[currentQ.id] !== undefined
                ? '本题本轮已作答（右侧答题卡同步标记），可点击“上一题/下一题”或答题卡题号继续。键盘 ←/→ 切题。'
                : '点击上方选项或按键盘 1–4 / A–D 作答；←/→ 或 Enter 切题，F 收藏本题。'}
            </p>

            {/* Detailed Explanation */}
            {((mode !== 'mock' && roundChoices[currentQ.id] !== undefined) || (mode === 'mock' && mockSubmitted)) && (
              <div className={`rounded-xl p-2 sm:p-4 border space-y-2 ${dk ? 'bg-slate-900 border-slate-700' : 'bg-indigo-50/60 border-indigo-200'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300">
                    正确答案 {OPTION_LETTERS[currentQ.answer]} · 解析
                  </div>
                  {onNavigate && currentQ.chapterId!==25 && (
                    <button
                      onClick={handleReviewLesson}
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      回看第 {currentQ.chapterId} 章精讲补漏 →
                    </button>
                  )}
                </div>
                <QuestionImage q={currentQ} solution/>
                {progress.answeredQuestions[currentQ.id]?.due && <p className="text-xs mt-2">下次复习 {new Date(progress.answeredQuestions[currentQ.id].due!).toLocaleDateString('zh-CN')}</p>}
                {currentQ.memoryHook && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-3 py-1.5 rounded-lg">
                    <Sparkles className="w-3.5 h-3.5" /> 秒杀口诀：{currentQ.memoryHook}
                  </div>
                )}
              </div>
            )}

            {/* Next / Prev controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => goQuestion(index - 1)}
                disabled={index === 0}
                className="px-4 py-2 rounded-xl border text-xs font-bold disabled:opacity-40 cursor-pointer border-slate-300 dark:border-slate-600"
              >
                ← 上一题
              </button>
              <button
                onClick={() => goQuestion(index + 1)}
                disabled={index === activeList.length - 1}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                下一题 →
              </button>
            </div>
          </div>

          {/* Right Answer Sheet Navigator */}
          <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span>机考答题卡（点击题号速跳）</span>
              <span className="text-slate-600 dark:text-slate-300">共 {activeList.length} 题</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-4">
              {mode === 'mock' && !mockSubmitted
                ? '模考未交卷：蓝色为已选答、琥珀色为标记复查，不显示对错颜色'
                : mode === 'mock'
                ? '已交卷：绿色为答对、红色为答错'
                : `本轮作答染色（已答 ${activeList.filter(q => roundChoices[q.id] !== undefined).length} / ${activeList.length}）：绿对红错，切回不丢本轮状态`}
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5 max-h-80 overflow-y-auto pr-1">
              {activeList.map((q, i) => {
                const isCurr = i === index;
                let pillCls = dk ? 'bg-slate-900 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600';

                if (mode === 'mock') {
                  const chosen = mockAnswers[q.id];
                  if (mockSubmitted) {
                    pillCls =
                      chosen === q.answer
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'bg-rose-500 text-white border-rose-500';
                  } else if (mockFlags.includes(q.id)) {
                    pillCls = 'bg-amber-400 text-slate-950 border-amber-400';
                  } else if (chosen !== undefined) {
                    pillCls = 'bg-indigo-600 text-white border-indigo-600';
                  }
                } else {
                  const rc = roundChoices[q.id];
                  if (rc !== undefined) {
                    pillCls = rc === q.answer
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                      : 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700';
                  }
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => goQuestion(i)}
                    className={`h-8 rounded-lg border text-xs font-bold transition cursor-pointer ${pillCls} ${
                      isCurr ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-800' : ''
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Empty Wrong/Fav State */}
      {!(mode === 'mock' && !mockStarted) && !currentQ && (
        <div className={`rounded-2xl border p-12 text-center ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="text-3xl mb-2">✨</div>
          <div className="font-bold">
            {mode === 'chapter' ? '本章暂无配套习题' : mode==='fav'?'暂未收藏习题':mode==='wrong'?(wrongGroups.all.length===0?'暂无错题':'当前分组暂无题目，可切换其他分组'):'暂无可练习题目'}
          </div>
          <button
            onClick={() => setMode('practice')}
            className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            去专项刷题
          </button>
        </div>
      )}
    </div>
  );
};
