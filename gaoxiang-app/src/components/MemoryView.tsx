import React, { useState, useEffect, useMemo } from 'react';
import {
  RotateCw,
  Check,
  HelpCircle,
  X,
  Grid3X3,
  Layers,
  Compass,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen
} from 'lucide-react';
import {
  MANAGEMENT_PROCESSES,
  PROCESS_MNEMONICS,
  PERFORMANCE_DOMAINS,
  PROJECT_PRINCIPLES
} from '../data/processesAndDomains';
import { FLASHCARDS } from '../data/flashcards';
import type { AppTab, ManagementProcess, ProcessGroup, StudyProgressState, FlashcardItem } from '../types';

interface MemoryViewProps {
  progress: StudyProgressState;
  initialSubTab?: string;
  flashcardsOnly?: boolean;
  hideFlashcardsTab?: boolean;
  onSetFlashcardStatus: (cardId: string, status: 'mastered' | 'fuzzy' | 'hard') => void;
  onNavigate?: (tab: AppTab, filter?: string) => void;
}

const PROCESS_GROUPS: ProcessGroup[] = ['启动', '规划', '执行', '监控', '收尾'];
const AREAS = ['整合', '范围', '进度', '成本', '质量', '资源', '沟通', '风险', '采购', '干系人'];

export const MemoryView: React.FC<MemoryViewProps> = ({
  progress,
  initialSubTab,
  flashcardsOnly = false,
  hideFlashcardsTab = false,
  onSetFlashcardStatus,
  onNavigate
}) => {
  const [subTab, setSubTab] = useState<'matrix' | 'domains' | 'principles' | 'flashcards'>(
    flashcardsOnly ? 'flashcards' : 'matrix'
  );
  const [selectedProcess, setSelectedProcess] = useState<ManagementProcess | null>(MANAGEMENT_PROCESSES[0]);

  // Flashcards state: ALWAYS defaults to learned chapters!
  const [cardCat, setCardCat] = useState<'已学章节' | '全部' | '待巩固' | FlashcardItem['category']>('已学章节');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (flashcardsOnly) {
      setSubTab('flashcards');
      return;
    }
    if (
      initialSubTab === 'matrix' ||
      initialSubTab === 'domains' ||
      initialSubTab === 'principles' ||
      (initialSubTab === 'flashcards' && !hideFlashcardsTab)
    ) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, flashcardsOnly, hideFlashcardsTab]);

  const dk = progress.darkMode;

  // Derive learned chapters from completedChapterIds AND completedLessonIds (e.g. 'ch1-s1' -> 1)
  const learnedChapterIds = useMemo(() => {
    const set = new Set<number>(progress.completedChapterIds || []);
    for (const lesId of progress.completedLessonIds || []) {
      const m = /^ch(\d+)-/.exec(lesId);
      if (m) set.add(Number(m[1]));
    }
    return set;
  }, [progress.completedChapterIds, progress.completedLessonIds]);

  const sortedLearnedList = useMemo(
    () => Array.from(learnedChapterIds).sort((a, b) => a - b),
    [learnedChapterIds]
  );

  // Cards scoped strictly to learned chapters (when none learned yet, preview Chapter 1 so user can start right away)
  const hasLearned = sortedLearnedList.length > 0;
  const learnedCards = useMemo(() => {
    const target = hasLearned ? learnedChapterIds : new Set<number>([1]);
    return FLASHCARDS.filter((c) => c.chapterIds.some((id) => target.has(id)));
  }, [hasLearned, learnedChapterIds]);

  const srsMap = progress.flashcardSrs || {};

  const filteredCards =
    cardCat === '已学章节'
      ? learnedCards
      : FLASHCARDS.filter((c) => {
          if (cardCat === '全部') return true;
          if (cardCat === '待巩固') {
            const st = progress.flashcardMastery[c.id];
            return st !== 'mastered';
          }
          return c.category === cardCat;
        });

  const safeIdx = filteredCards.length > 0 ? Math.min(cardIdx, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIdx];
  const currentSrs = currentCard ? srsMap[currentCard.id] : undefined;
  const nextGoodDays =
    !currentSrs || currentSrs.reps === 0
      ? 1
      : currentSrs.reps === 1
      ? 3
      : currentSrs.reps === 2
      ? 7
      : Math.min(45, Math.round(currentSrs.intervalDays * currentSrs.ease));

  const effectiveTab = flashcardsOnly ? 'flashcards' : subTab;

  // Keyboard shortcuts for lightning-fast flashcard review: Space=flip, 1=hard, 2=fuzzy, 3=mastered
  useEffect(() => {
    if (effectiveTab !== 'flashcards' || !currentCard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === '1') {
        handleMarkCard('hard');
      } else if (e.key === '2') {
        handleMarkCard('fuzzy');
      } else if (e.key === '3') {
        handleMarkCard('mastered');
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setCardIdx((i) => (i + 1) % filteredCards.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setCardIdx((i) => (i > 0 ? i - 1 : filteredCards.length - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [effectiveTab, currentCard?.id, filteredCards.length]);

  const handleMarkCard = (status: 'mastered' | 'fuzzy' | 'hard') => {
    if (!currentCard) return;
    onSetFlashcardStatus(currentCard.id, status);
    setFlipped(false);
    setTimeout(() => {
      if (safeIdx < filteredCards.length - 1) {
        setCardIdx(safeIdx + 1);
      } else {
        setCardIdx(0);
      }
    }, 180);
  };

  const toggleProcessMaskReveal = (p: ManagementProcess) => {
    setSelectedProcess(p);
  };

  const visibleTabs = [
    { id: 'matrix', label: '49过程全景矩阵', icon: Grid3X3 },
    { id: 'domains', label: '八大项目绩效域（第4版王牌）', icon: Layers },
    { id: 'principles', label: '12项项目管理原则', icon: Compass },
    ...(hideFlashcardsTab ? [] : [{ id: 'flashcards', label: `高频记忆闪卡 (${FLASHCARDS.length}张)`, icon: CreditCard }])
  ];

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar (hidden in flashcards-only mode!) */}
      {!flashcardsOnly && (
        <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          {visibleTabs.map((t) => {
            const Icon = t.icon;
            const active = effectiveTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as typeof subTab)}
                className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : dk
                    ? 'text-slate-300 hover:bg-slate-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: 49 Processes Interactive Matrix */}
      {effectiveTab === 'matrix' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <h2 className="font-bold text-base">十大知识领域 × 五大过程组（全 49 个管理过程）</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              启动 2 + 规划 24 + 执行 10 + 监控 12 + 收尾 1 = 49。点击任意过程查看白话含义、关键ITTO与考场陷阱！
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className={`xl:col-span-8 rounded-2xl border p-3 overflow-x-auto ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <table className="w-full min-w-[680px] border-collapse text-xs">
                <thead>
                  <tr className={dk ? 'bg-slate-900 text-slate-300' : 'bg-slate-100 text-slate-700'}>
                    <th className="p-2 text-left rounded-tl-lg w-28">知识领域 / 口诀</th>
                    {PROCESS_GROUPS.map((g) => (
                      <th key={g} className="p-2 text-center font-bold">
                        {g}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {AREAS.map((areaShort) => {
                    const meta = PROCESS_MNEMONICS[areaShort];
                    return (
                      <tr key={areaShort} className="border-t border-slate-200 dark:border-slate-700 align-top">
                        <td className="p-2">
                          <div className="font-bold text-indigo-600 dark:text-indigo-400">
                            {areaShort} ({meta.count})
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{meta.mnemonic}</div>
                        </td>
                        {PROCESS_GROUPS.map((grp) => {
                          const items = MANAGEMENT_PROCESSES.filter(
                            (p) => p.areaShort === areaShort && p.group === grp
                          );
                          return (
                            <td key={grp} className="p-1.5 space-y-1">
                              {items.map((p) => {
                                const isSel = selectedProcess?.id === p.id;
                                return (
                                  <button
                                    key={p.id}
                                    onClick={() => toggleProcessMaskReveal(p)}
                                    className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] font-medium transition cursor-pointer border ${
                                      isSel
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                        : dk
                                        ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500'
                                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-300'
                                    }`}
                                  >
                                    {p.name}
                                  </button>
                                );
                              })}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Process Inspector Card */}
            <div className={`xl:col-span-4 rounded-2xl border p-5 sticky top-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              {selectedProcess ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                        {selectedProcess.area}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                        {selectedProcess.group}过程组
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mt-2">{selectedProcess.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      💡 {selectedProcess.plainMeaning}
                    </p>
                  </div>

                  <div className={`p-3 rounded-xl space-y-2 text-xs ${dk ? 'bg-slate-900' : 'bg-slate-50'}`}>
                    <div>
                      <span className="font-bold text-blue-600 dark:text-blue-400">核心输入：</span>
                      <span className="text-slate-700 dark:text-slate-300">{selectedProcess.keyInputs.join('、')}</span>
                    </div>
                    <div>
                      <span className="font-bold text-purple-600 dark:text-purple-400">标志工具：</span>
                      <span className="text-slate-700 dark:text-slate-300">{selectedProcess.keyTools.join('、')}</span>
                    </div>
                    <div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">核心输出：</span>
                      <span className="text-slate-700 dark:text-slate-300">{selectedProcess.keyOutputs.join('、')}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                    <div className="font-bold mb-1">⚠️ 高频考场陷阱：</div>
                    {selectedProcess.examTrap}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 8 Performance Domains */}
      {effectiveTab === 'domains' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <h2 className="font-bold text-base">第4版王牌：八大项目绩效域（口诀：干团开规，工交度不）</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              2025年真题已连考《交付绩效域》《不确定性绩效域》！每个域的“预期目标+检查方法”都是选择题和论文必背干货。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {PERFORMANCE_DOMAINS.map((pd, i) => (
              <div
                key={pd.id}
                className={`rounded-2xl border p-5 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                      绩效域 {i + 1}/8
                    </span>
                    <h3 className="text-lg font-bold mt-1">{pd.name}</h3>
                    <div className="text-xs text-slate-400">{pd.subtitle}</div>
                  </div>
                </div>

                <div className="text-xs p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200">
                  💡 白话理解：{pd.analogy}
                </div>

                <div>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">预期目标（必背）：</div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {pd.expectedOutcomes.map((o, idx) => (
                      <li key={idx}>{o}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-xs font-bold text-indigo-700 dark:text-indigo-400 mb-1">绩效要点 & 检查方法：</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <div>• 要点：{pd.keyPoints.join('；')}</div>
                    <div>• 检查：{pd.checkMethods.join('；')}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
                  <span className="font-bold text-rose-600 dark:text-rose-400">✍️ 论文高分切入点：</span>
                  <span className="text-slate-600 dark:text-slate-300">{pd.essayAngle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 12 Project Management Principles */}
      {effectiveTab === 'principles' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <h2 className="font-bold text-base">第4版核心思想：12 项项目管理原则</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              原则不分先后权重，选择题常给出一段管理情境让你判断体现了哪一条原则，论文中也适合作为理论高度升华句！
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {PROJECT_PRINCIPLES.map((pr) => (
              <div
                key={pr.id}
                className={`rounded-2xl border p-4 space-y-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {pr.id}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                    {pr.keyword}
                  </span>
                </div>
                <h3 className="font-bold text-sm">{pr.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pr.plainMeaning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Curated High-Frequency Flashcards (Defaults to Learned Chapters!) */}
      {effectiveTab === 'flashcards' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h2 className="font-bold text-base">高频记忆闪卡（精校 {FLASHCARDS.length} 张 · 默认已学章节）</h2>
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                已掌握 {Object.values(progress.flashcardMastery).filter((s) => s === 'mastered').length}/{FLASHCARDS.length}
              </div>
            </div>

            {cardCat === '已学章节' && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 border ${
                  hasLearned
                    ? dk
                      ? 'bg-indigo-950/40 border-indigo-700/70 text-indigo-200'
                      : 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
                    : dk
                    ? 'bg-amber-950/35 border-amber-700/70 text-amber-200'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                <span>
                  {hasLearned
                    ? `📚 当前范围：已学章节（第 ${sortedLearnedList.join('、')} 章）· 共 ${learnedCards.length} 张精华卡片`
                    : '💡 暂未打卡已学章节，当前默认先展示【第 1 章】精选闪卡；在「课程精讲」打卡任意小节后自动解锁对应章节闪卡！'}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {!hasLearned && onNavigate && (
                    <button
                      onClick={() => onNavigate('chapters', '1')}
                      className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> 去学第1章
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setCardCat('全部');
                      setCardIdx(0);
                      setFlipped(false);
                    }}
                    className="font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                  >
                    查看全部 {FLASHCARDS.length} 张 →
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {(
                ['已学章节', '全部', '待巩固', '基础与标准', '核心辨析与ITTO', '49过程口诀', '八大绩效域', '公式与计算', '法律法规红线', '专业英语'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCardCat(cat);
                    setCardIdx(0);
                    setFlipped(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    cardCat === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : dk
                      ? 'bg-slate-900 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat === '已学章节'
                    ? `已学章节 (${learnedCards.length})`
                    : cat === '全部'
                    ? `全部 (${FLASHCARDS.length})`
                    : cat}
                </button>
              ))}
            </div>
          </div>

          {currentCard ? (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                    第{currentCard.chapterIds.join('/')}章
                  </span>
                  <span>
                    分类：<strong>{currentCard.category}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    出处：{currentCard.source}
                  </span>
                </div>
                <span>
                  第 {safeIdx + 1} / {filteredCards.length} 张
                </span>
              </div>

              {/* 3D Flip Card */}
              <div
                onClick={() => setFlipped((v) => !v)}
                className="flashcard-perspective w-full h-72 sm:h-80 cursor-pointer select-none"
              >
                <div className={`flashcard-inner relative w-full h-full ${flipped ? 'is-flipped' : ''}`}>
                  {/* Front */}
                  <div
                    className={`flashcard-face absolute inset-0 rounded-3xl border-2 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-lg ${
                      dk
                        ? 'bg-slate-800 border-indigo-500/40'
                        : 'bg-white border-indigo-100'
                    }`}
                  >
                    <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 text-xs font-bold mb-4">
                      {currentCard.subFront || currentCard.category}
                    </span>
                    <div className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                      {currentCard.front}
                    </div>
                    <div className="mt-4 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      出处：{currentCard.source}
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      点击卡片翻转查看答案与记忆点拨
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    className={`flashcard-face flashcard-back absolute inset-0 rounded-3xl border-2 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-lg overflow-y-auto ${
                      dk
                        ? 'bg-indigo-950 border-indigo-400'
                        : 'bg-gradient-to-br from-indigo-50 to-white border-indigo-300'
                    }`}
                  >
                    <div className="text-base sm:text-lg font-bold whitespace-pre-line leading-relaxed text-indigo-950 dark:text-indigo-50">
                      {currentCard.back}
                    </div>
                    {currentCard.tip && (
                      <div className="mt-4 px-3.5 py-2 rounded-xl bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-medium">
                        💡 {currentCard.tip}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Controls with next review interval preview */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  onClick={() => handleMarkCard('hard')}
                  className="py-3 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1"><X className="w-3.5 h-3.5" /> 不会 [1]</span>
                  <span className="text-[10px] opacity-75">10分钟后重练</span>
                </button>
                <button
                  onClick={() => handleMarkCard('fuzzy')}
                  className="py-3 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> 模糊 [2]</span>
                  <span className="text-[10px] opacity-75">1天后复习</span>
                </button>
                <button
                  onClick={() => handleMarkCard('mastered')}
                  className="py-3 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-sm"
                >
                  <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> 秒会 [3]</span>
                  <span className="text-[10px] text-emerald-100">{nextGoodDays}天后复习</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i > 0 ? i - 1 : filteredCards.length - 1));
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" /> 上一张
                </button>
                <button
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filteredCards.length);
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  下一张 <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className={`rounded-2xl border p-12 text-center ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="text-3xl mb-2">🎉</div>
              <div className="font-bold">太棒了！当前分类下所有闪卡均已掌握！</div>
              <button
                onClick={() => setCardCat('全部')}
                className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                切换到全部闪卡复习
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
