import React from 'react';
import type { WrongGroupKey, WrongGroups } from '../wrongReview';

// P2-K05 错题与间隔复习分组面板（纯展示组件，便于 SSR 测试与复用）
export interface WrongReviewPanelProps {
  groups: WrongGroups;
  group: WrongGroupKey;
  onSelectGroup: (g: WrongGroupKey) => void;
  onRefresh: () => void;
  darkMode?: boolean;
}

const GROUP_TABS: { key: WrongGroupKey; label: string; desc: string }[] = [
  { key: 'due', label: '到期', desc: '已到复习时间（含未设到期日的错题），按到期时间先后排列' },
  { key: 'stillWrong', label: '仍答错', desc: '尚未到复习日期、且最近一次作答仍答错，需要重点纠正' },
  { key: 'answeredPending', label: '已答对待巩固', desc: '尚未到复习日期、且最近一次已答对，按间隔巩固中（未自动移出）' },
  { key: 'all', label: '全部错题', desc: '错题本中的全部作答项（保持题库顺序）' },
];

export const WrongReviewPanel: React.FC<WrongReviewPanelProps> = ({
  groups,
  group,
  onSelectGroup,
  onRefresh,
  darkMode = false,
}) => {
  const activeTab = GROUP_TABS.find((t) => t.key === group) || GROUP_TABS[3];
  return (
    <section
      aria-label="错题与间隔复习分组"
      className={`rounded-2xl border p-4 space-y-3 ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-amber-200 text-slate-800'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b className="text-sm font-bold">错题与间隔复习</b>
        <button
          type="button"
          data-action="refresh-wrong-group"
          onClick={onRefresh}
          className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 min-h-8 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-200"
        >
          刷新分组列表
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="错题分组切换">
        {GROUP_TABS.map((t) => {
          const active = t.key === group;
          return (
            <button
              key={t.key}
              type="button"
              data-wrong-group={t.key}
              aria-pressed={active}
              onClick={() => onSelectGroup(t.key)}
              className={`min-h-10 rounded-xl border-2 px-2.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-amber-500 bg-amber-500 text-slate-950'
                  : darkMode
                  ? 'border-slate-600 bg-slate-900 text-amber-200 hover:border-amber-400'
                  : 'border-amber-100 bg-amber-50/50 text-slate-700 hover:border-amber-300'
              }`}
            >
              {t.label} ({groups[t.key].length})
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-600 dark:text-slate-300">
        <span><b className="font-semibold">{activeTab.label}：</b>{activeTab.desc}</span>
      </div>
      <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
        复用现有复习间隔：答错后连对清零、1 天后重练；答对按连续答对 1/3/7/14/30 天递进间隔。答对不自动移出，保留“移出错题本”手动按钮。页签计数实时反映最新分组；当前练习队列顺序本轮固定，作答中途不移走当前题，重答结果实时写入进度与下次复习日期；切换分组或点“刷新分组列表”按最新归类生成新队列。回看精讲后点导航“刷题”可返回原题（若重答后跨组迁移则自动定位到新分组中的该题）。
      </p>
      {groups.all.length === 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">当前错题本为空（各分组均为 0 项）。在刷题或模考中答错的题目会自动收录到这里。</p>
      )}
    </section>
  );
};
