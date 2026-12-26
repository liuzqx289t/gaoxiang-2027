import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  BookMarked,
  Eye,
  Search,
  Award
} from 'lucide-react';
import { CASE_DRILLS, ERROR_SPOTTING_TEMPLATES } from '../data/calculationsAndCases';
import type { StudyProgressState } from '../types';

interface CasesViewProps {
  progress: StudyProgressState;
  initialFilter?: string;
  onToggleCaseDone: (caseId: string) => void;
}

import {useSaved} from '../study';
export const CasesView: React.FC<CasesViewProps> = ({
  progress,
  initialFilter,
  onToggleCaseDone
}) => {
  const [subTab, setSubTab] = useState<'drills' | 'templates'>('drills');
  const [activeId, setActiveId] = useState<string>(CASE_DRILLS[0].id);
  const [answers, setAnswers] = useSaved<Record<string,string>>('gx-cases',{});
  const [revealed, setRevealed] = useState<boolean>(false);
  const [checkedKeywords, setCheckedKeywords] = useSaved<Record<string,boolean>>('gx-checks',{});
  const [tplSearch, setTplSearch] = useState('');

  useEffect(() => {
    if (!initialFilter) return;
    if (initialFilter === 'templates') {
      setSubTab('templates');
    } else if (CASE_DRILLS.some((c) => c.id === initialFilter)) {
      setSubTab('drills');
      setActiveId(initialFilter);
      setRevealed(false);
    }
  }, [initialFilter]);

  const activeCase = CASE_DRILLS.find((c) => c.id === activeId) || CASE_DRILLS[0];
  const isDone = progress.completedCaseIds.includes(activeCase.id);
  const dk = progress.darkMode;

  // Estimate score from self-checked keywords
  const estimatedScore = activeCase.questions.reduce((total, q, qIdx) => {
    const hitCount = q.keywords.filter((_, kIdx) => checkedKeywords[`${activeCase.id}-${qIdx}-${kIdx}`]).length;
    const ratio = q.keywords.length > 0 ? hitCount / q.keywords.length : 0;
    return total + Math.round(q.points * ratio);
  }, 0);

  const maxPoints = activeCase.questions.reduce((s, q) => s + q.points, 0);

  const toggleKw = (key: string) => {
    setCheckedKeywords((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <button
          onClick={() => setSubTab('drills')}
          className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
            subTab === 'drills' ? 'bg-indigo-600 text-white' : dk ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          案例训练 ({progress.completedCaseIds.length}/{CASE_DRILLS.length})
        </button>
        <button
          onClick={() => setSubTab('templates')}
          className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
            subTab === 'templates' ? 'bg-indigo-600 text-white' : dk ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookMarked className="w-4 h-4" />
          三段式答题法 & 找错万金油话术库
        </button>
      </div>

      {subTab === 'drills' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Case Selector */}
          <div className={`lg:col-span-4 rounded-2xl border p-3 space-y-1.5 max-h-[420px] lg:max-h-[calc(100vh-200px)] overflow-y-auto ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            {CASE_DRILLS.map((c) => {
              const done = progress.completedCaseIds.includes(c.id);
              const active = c.id === activeCase.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveId(c.id);
                    setRevealed(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : dk
                      ? 'bg-slate-900 border-slate-700 hover:border-indigo-500'
                      : 'bg-slate-50 border-slate-200 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${active ? 'bg-white/20' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'}`}>
                      {c.topic}
                    </span>
                    {done && <CheckCircle2 className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-emerald-500'}`} />}
                  </div>
                  <div className="text-xs sm:text-sm font-bold mt-1.5">{c.title}</div>
                  <div className={`text-[11px] mt-1 font-medium ${active ? 'text-indigo-100' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    案例练习 · 题源待核
                  </div>
                </button>
              );
            })}
          </div>

          {/* Case Workspace */}
          <div className={`lg:col-span-8 rounded-2xl border p-5 sm:p-6 space-y-5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                    {activeCase.topic}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    案例练习 · 题源待核
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold mt-1.5">{activeCase.title}</h2>
              </div>
              <button
                onClick={() => onToggleCaseDone(activeCase.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isDone ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'
                }`}
              >
                {isDone ? '✓ 已练透本案例' : '打卡：本案例已掌握'}
              </button>
            </div>

            <div className={`p-4 rounded-xl border text-sm leading-relaxed ${dk ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1.5">【背景材料】</div>
              {activeCase.scenario}
            </div>

            {activeCase.questions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2.5">
                <div className="font-bold text-sm flex items-center justify-between gap-2">
                  <span>{q.q}</span>
                  <span className="shrink-0 text-xs px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                    {q.points} 分
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={answers[`${activeCase.id}-${qIdx}`] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [`${activeCase.id}-${qIdx}`]: e.target.value }))
                  }
                  placeholder="模拟机考分条打字作答：① ... ② ... ③ ...（先自己写关键词再核对，记忆力翻倍！）"
                  className={`w-full rounded-xl border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    dk ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                  }`}
                />

                {revealed && (
                  <div className="space-y-3 pt-1">
                    <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-900 border-indigo-700' : 'bg-indigo-50/60 border-indigo-200'}`}>
                      <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-2">
                        🎯 点击勾选你刚才写到的踩分关键词（自动估算得分）：
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {q.keywords.map((kw, kIdx) => {
                          const key = `${activeCase.id}-${qIdx}-${kIdx}`;
                          const hit = !!checkedKeywords[key];
                          return (
                            <button
                              key={key}
                              onClick={() => toggleKw(key)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                hit
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : dk
                                  ? 'bg-slate-800 border-slate-600 text-slate-300'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              {hit ? '✓ ' : '+ '}
                              {kw}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className={`p-4 rounded-xl border text-xs sm:text-sm whitespace-pre-line leading-relaxed ${dk ? 'bg-emerald-950/30 border-emerald-800' : 'bg-emerald-50/70 border-emerald-200'}`}>
                      <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">标杆满分参考答案：</div>
                      {q.referenceAnswer}
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setRevealed((v) => !v)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                {revealed ? '收起参考答案' : '核对满分答案 & 关键词自评估分'}
              </button>

              {revealed && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-200">
                  <Award className="w-4 h-4" />
                  本题自评估分：{estimatedScore} / {maxPoints} 分
                  {estimatedScore >= Math.round(maxPoints * 0.6) ? '（达标！）' : '（继续补强关键词）'}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Templates & Universal Error-Spotting Library */
        <div className="space-y-4">
          <div className="rounded-2xl p-5 bg-gradient-to-r from-indigo-600 to-blue-700 text-white space-y-2">
            <h2 className="text-lg font-bold">案例找错“三段式”万能高分模板</h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              阅卷老师是按关键词给分的！回答“指出不妥之处并说明原因/正确做法”时，务必分条使用：①②③序号，每条严格采用：
              <strong className="text-amber-300">【1. 明确判断（不妥） + 2. 摘录原文错误做法 + 3. 写出标准项目管理流程/正确做法】</strong>。
            </p>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={tplSearch}
              onChange={(e) => setTplSearch(e.target.value)}
              placeholder="搜索常见错误场景（如：变更、WBS、质量、管理储备）..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${
                dk ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'
              }`}
            />
          </div>

          <div className="space-y-4">
            {ERROR_SPOTTING_TEMPLATES.map((grp) => {
              const items = grp.items.filter(
                (it) =>
                  !tplSearch.trim() ||
                  it.trap.toLowerCase().includes(tplSearch.toLowerCase()) ||
                  it.standardAnswer.toLowerCase().includes(tplSearch.toLowerCase())
              );
              if (items.length === 0) return null;
              return (
                <div
                  key={grp.domain}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
                >
                  <h3 className="font-bold text-sm sm:text-base text-indigo-600 dark:text-indigo-400">{grp.domain}</h3>
                  <div className="space-y-2.5">
                    {items.map((it, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-3 text-xs sm:text-sm ${
                          dk ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="md:col-span-4 font-bold text-rose-600 dark:text-rose-400">
                          ❌ 题干常见槽点：{it.trap}
                        </div>
                        <div className="md:col-span-8 text-slate-700 dark:text-slate-200 leading-relaxed">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">✅ 考场踩分话术：</span>
                          {it.standardAnswer}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
