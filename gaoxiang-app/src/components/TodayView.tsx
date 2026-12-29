import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  Calendar
} from 'lucide-react';
import { planBlockAction } from '../data/studyPlan';
import { CHAPTER_GUIDES } from '../data/chapters';
import { TOTAL_LESSON_COUNT } from '../catalog';
import { resumeDay, days, calendarWeeks } from "../dailyPlan";
import { dueIds } from '../study';
import { FLASHCARDS } from '../data/flashcards';

import type { AppTab, StudyProgressState } from '../types';

interface TodayViewProps {
  progress: StudyProgressState;
  onToggleTask: (taskId: string, minutes: number) => void;
  onNavigate: (tab: AppTab | 'mine', filter?: string) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
}

export const TodayView: React.FC<TodayViewProps> = ({
  progress,
  onToggleTask,
  onNavigate,
  onExportBackup,
  onImportBackup
}) => {
  const [clock, setClock] = useState(Date.now);
  const [preview,setPreview] = useState<number|null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const [exportTaskId, setExportTaskId] = useState<string|null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dueCount=dueIds(progress).length;
  const dueCards=FLASHCARDS.filter(c=>progress.flashcardSrs[c.id]?.nextReviewAt<=clock).length;
  const index=resumeDay(progress.completedTaskIds);
  const active=preview??(index<0?days.length-1:index);
  const dayObj=days[active];
  const selectedWeek=dayObj.week;
  const selectedDay=dayObj.dayOffset;
  const weekObj=calendarWeeks[selectedWeek-1];
  const completedLessons=progress.completedLessonIds;
  useEffect(()=>{
    const tick=()=>setClock(Date.now());
    const id=window.setInterval(tick,30000);
    window.addEventListener('focus',tick);
    return ()=>{window.clearInterval(id);window.removeEventListener('focus',tick)};
  },[]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      if(ok) {setPreview(null);}
      setImportMsg(ok ? '进度已恢复' : '未恢复，请检查文件或确认操作');
      setTimeout(() => setImportMsg(''), 3000);
    };
    reader.onerror=()=>setImportMsg('文件读取失败，学习记录未更改');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePlanExport = (taskId: string) => {
    onExportBackup();
    setExportTaskId(taskId);
    window.setTimeout(() => setExportTaskId(prev => prev === taskId ? null : prev), 3000);
  };

  const dk=progress.darkMode;
  const cardCls=dk?'bg-slate-900 border-slate-800':'bg-white border-slate-200 shadow-xs';
  const quiet='text-xs leading-5 text-slate-600 dark:text-slate-300';
  const link='inline-flex items-center justify-center rounded-xl px-3 py-2 min-h-10 font-semibold text-sm bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200 hover:underline';
  const primaryCls='inline-flex items-center gap-2 text-sm font-semibold bg-indigo-700 text-white px-4 py-2.5 rounded-xl hover:bg-indigo-800';
  const recommended=preview===null;
  const pending=dayObj.blocks.filter(b=>!progress.completedTaskIds.includes(b.id));
  return (
    <div className="max-w-3xl mx-auto space-y-4">
         <section className={`rounded-2xl border p-4 sm:p-6 space-y-4 ${cardCls}`}>
        {(dueCount>0||dueCards>0)&&<div className="flex flex-wrap gap-2">
          {dueCount>0&&<button className={link} onClick={()=>onNavigate('quiz','due')}>到期复习 {dueCount}</button>}
          {dueCards>0&&<button className={link} onClick={()=>onNavigate('memory','due-cards')}>到期闪卡 {dueCards}</button>}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-indigo-800 dark:text-indigo-200">{recommended?'接续计划':'查看计划'} · 第 {selectedWeek} 周 · {dayObj.label} {dayObj.dayName}</span>
          {!recommended&&<button className={link} onClick={()=>setPreview(null)}>回到今日安排</button>}
        </div>
        <div className="flex items-baseline justify-between gap-2">
        <h1 className="font-bold text-lg">{recommended&&index<0?'备考计划已完成':dayObj.focus}</h1>
        <span className="shrink-0 text-sm tabular-nums text-slate-600 dark:text-slate-300">已完成 {dayObj.blocks.length-pending.length}/{dayObj.blocks.length}</span>
        </div>
        {dayObj.blocks.map(block=>{
          const done=progress.completedTaskIds.includes(block.id);
          const primary=recommended&&pending[0]?.id===block.id;
          const action=planBlockAction(block);
          return <article key={block.id} data-task-id={block.id} className="border-t border-slate-200 dark:border-slate-700 pt-4 flex gap-2 items-start">
            <button className="min-h-11 min-w-11 p-2 -ml-2 text-indigo-700 dark:text-indigo-300" aria-label={(done?'取消完成':'标记完成')+' · '+block.title} aria-pressed={done}
              onClick={()=>onToggleTask(block.id,0)}>
              {done?<CheckCircle2/>:<Circle/>}
            </button>
            <div className="flex-1 min-w-0 space-y-1.5">

              <h3 className={done?'line-through text-slate-600 dark:text-slate-300':'font-semibold'}>{block.title}</h3>
              {!done&&<p className={quiet}>{block.detail}</p>}
              {block.materialPending&&<p className="text-xs text-amber-800 dark:text-amber-300">专项资料未开放 · 暂以对应精讲替代</p>}
              {action.kind==='check-only'&&(
                <p className={quiet} data-entry-kind="check-only">线下提醒 · 完成后勾选即可</p>
              )}
              {action.kind==='export'&&(
                <div className="space-y-1">
                  <button type="button" onClick={()=>handlePlanExport(block.id)} className={link}>{action.label}<Download size={16}/></button>
                  {exportTaskId===block.id&&<p role="status" className={quiet}>已触发备份下载，导出后可勾选本任务</p>}
                </div>
              )}
              {action.kind==='navigate'&&(
                <button type="button" onClick={()=>onNavigate(action.tab,action.filter)}
                  className={primary?primaryCls:link}>
                  {action.label ?? (done?'再看一遍':primary?'开始学习':'查看任务')}<ArrowRight size={16}/>
                </button>
              )}
            </div>
          </article>
        })}
        {!pending.length&&active<days.length-1&&<button className={link} onClick={()=>setPreview(active+1)}>预览下一天任务</button>}
      </section>
      {/* 3. Subtle Collapsible Drawer for Study Plan & Settings (Hidden by default!) */}
      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <button
          onClick={() => setShowDrawer((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            查看备考总计划 · 进度备份
          </span>
          {showDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDrawer && (
          <div className="px-5 pb-5 pt-2 space-y-4 border-t border-slate-100 dark:border-slate-800">
            <p className={quiet}>备考计划 · 2027 年 1 月 1 日至 5 月 22 日<br/>预计考试窗口为 5 月 23 日至 25 日，具体日期以官方通知和准考证为准。</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>20 周 + 2 天</span>
                <span>课程进度 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节 · {progress.completedChapterIds.length}/{CHAPTER_GUIDES.length} 章</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {calendarWeeks.map((w) => (
                  <button
                    key={w.week}
                    onClick={() => {
                      setPreview((w.week-1)*7);
                    }}
                    className={`shrink-0 min-h-10 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedWeek === w.week
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : dk
                        ? 'bg-slate-800 border-slate-700 text-slate-300'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    第{w.week}周
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {weekObj.dailyTemplate.map((d) => (
                  <button
                    key={d.dayOffset}
                    onClick={() => setPreview((selectedWeek-1)*7+d.dayOffset-1)}
                    className={`min-h-10 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedDay === d.dayOffset
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : dk
                        ? 'bg-slate-800 border-slate-700 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {d.label}<br/>{d.dayName}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings & Backup */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={onExportBackup}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-10 rounded-lg border font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" /> 导出进度
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-10 rounded-lg border font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> 导入进度
                </button>
                <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
                {importMsg && <span role="status" className="text-slate-700 dark:text-slate-200 font-semibold">{importMsg}</span>}
              </div>
            </div>

            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              2027 年报名条件、考试日期、时长及合格标准以
              <a href="https://www.ruankao.org.cn/" target="_blank" rel="noreferrer" className="underline">中国计算机技术职业资格网</a>
              和当地考试机构的正式通知为准。

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
