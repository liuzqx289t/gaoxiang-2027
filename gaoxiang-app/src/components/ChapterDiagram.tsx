import React from 'react';
import { Calculator } from 'lucide-react';
import { CHAPTER_FORMULAS } from '../data/chapterFormulas';

interface ChapterDiagramProps {
  chapterId: number;
  sectionRef?: string;
  paragraph?: number;
  darkMode: boolean;
}

const formulaParagraph: Record<string, number> = {
  'f-2-raid': 3,
  'f-5-cc': 4,
  'f-5-rel': 2,
  'f-11-budget': 3,
  'book-596': 2,
  'book-638': 7,
  'book-627': 4,
  'book-614': 2,
  'book-613': 2,
  'book-611': 2,
  'f-21-irr': 2,
  'f-21-npv': 2,
  'f-21-decision': 7,
  'f-21-graph': 5,
  'f-23-pce': 4,
  'f-24-bid': 2,
};
export const ChapterDiagram: React.FC<ChapterDiagramProps> = ({ chapterId, sectionRef, paragraph, darkMode: dk }) => {
  const formulas = (CHAPTER_FORMULAS[chapterId] || []).filter((f) => {
    if (!sectionRef) return true;
    const target = formulaParagraph[f.id] ?? (chapterId >= 8 && chapterId <= 15 ? 2 : 1);
    return f.sectionRef === sectionRef && (!paragraph || target === paragraph);
  });
  if (!formulas.length) return null;
  return (
    <div
      className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${
        dk ? 'bg-slate-900/90 border-amber-700/60' : 'bg-amber-50/45 border-amber-200/90'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-800 dark:text-amber-300">
          <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          {sectionRef ? '相关公式' : '本章公式汇总'}（共 {formulas.length} 组）
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
          课程整理
        </span>
      </div>
      <div className="space-y-2.5">
        {formulas.map((f) => {
          return (
            <div
              key={f.id}
              data-formula={f.id}
              className={`rounded-xl border p-3 space-y-1.5 ${
                dk ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-amber-200/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-extrabold text-slate-900 dark:text-slate-100">{f.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      f.priority === '必考'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                        : f.priority === '高频'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {f.priority}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                  关联小节 {f.sectionRef}
                </span>
              </div>
              <div
                className={`px-3 py-2 rounded-lg font-mono text-sm font-extrabold leading-relaxed overflow-x-auto ${
                  dk ? 'bg-slate-950 text-indigo-300' : 'bg-indigo-50/80 text-indigo-900'
                }`}
              >
                {f.formula.split('｜').map((line) => (
                  <div key={line}>{line.trim()}</div>
                ))}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">变量说明：</strong>
                {f.variables}
              </div>
              {f.example && (
                <div className="text-sm text-sky-800 dark:text-sky-300 leading-relaxed">
                  <strong>示例核算：</strong>
                  {f.example}
                </div>
              )}
              {f.examTip && (
                <div className="text-sm text-amber-800 dark:text-rose-300 font-semibold leading-relaxed">
                  ⚠️ 考场提示：{f.examTip}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
