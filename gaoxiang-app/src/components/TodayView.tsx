import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  ArrowRight,
  Clock,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  Calendar
} from 'lucide-react';
import { STUDY_PLAN_WEEKS, planBlockAction } from '../data/studyPlan';
import { CHAPTER_GUIDES } from '../data/chapters';
import { TOTAL_LESSON_COUNT } from '../catalog';
import { dailyPlan, days, localDate } from '../dailyPlan';
import { dueIds, useSaved } from '../study';
import { FLASHCARDS } from '../data/flashcards';

import type { AppTab, StudyProgressState } from '../types';

interface TodayViewProps {
  progress: StudyProgressState;
  onToggleTask: (taskId: string, minutes: number) => void;
  onNavigate: (tab: AppTab | 'mine', filter?: string) => void;
  onAddStudyMinutes: (minutes: number) => void;
  onSetExamDate: (date: string) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
}

export const TodayView: React.FC<TodayViewProps> = ({
  progress,
  onToggleTask,
  onNavigate,
  onAddStudyMinutes,
  onSetExamDate,
  onExportBackup,
  onImportBackup
}) => {
  const [clock, setClock] = useState(Date.now);
  const [preview,setPreview] = useState<number|null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const [exportTaskId, setExportTaskId] = useState<string|null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [budget,setBudget]=useSaved('gx-daily-budget',120);
  const [manual,setManual]=useState('');
  const today=localDate(new Date(clock));
  const spent=progress.studyMinutesLog[today]||0;
  const dueCount=dueIds(progress).length;
  const dueCards=FLASHCARDS.filter(c=>progress.flashcardSrs[c.id]?.nextReviewAt<=clock).length;
  const plan=dailyPlan(progress,today,budget,dueCount,dueCards);
  const active=preview??(plan.index<0?days.length-1:plan.index);
  const dayObj=days[active];
  const selectedWeek=dayObj.week;
  const selectedDay=dayObj.dayOffset;
  const weekObj=STUDY_PLAN_WEEKS[selectedWeek-1];
  const completedLessons=progress.completedLessonIds;
  const [paused,setPaused]=useState(()=>Number(sessionStorage.getItem('gx-focus-left'))||1500);
  const [deadline,setDeadline]=useState(()=>Number(sessionStorage.getItem('gx-focus-end'))||0);
  const left=deadline?Math.max(0,Math.ceil((deadline-clock)/1000)):paused;
  useEffect(()=>{
    const tick=()=>setClock(Date.now());
    const id=window.setInterval(tick,deadline?1000:30000);
    window.addEventListener('focus',tick);
    return ()=>{window.clearInterval(id);window.removeEventListener('focus',tick)};
  },[deadline]);
  useEffect(()=>{
    if(deadline && clock>=deadline){
      if(sessionStorage.getItem('gx-focus-end')===String(deadline)){
        sessionStorage.removeItem('gx-focus-end');
        onAddStudyMinutes(25);
      }
      setDeadline(0);
      setPaused(1500);
    }
  },[clock,deadline,onAddStudyMinutes]);
  function timer(reset=false){
    if(deadline||reset){
      if(reset) sessionStorage.removeItem('gx-focus-left');
      else sessionStorage.setItem('gx-focus-left',String(left));
      setPaused(reset?1500:left);
      sessionStorage.removeItem('gx-focus-end');
      setDeadline(0);
    }else{
      const now=Date.now();
      const end=now+paused*1000;
      sessionStorage.removeItem('gx-focus-left');
      sessionStorage.setItem('gx-focus-end',String(end));
      setClock(now);
      setDeadline(end);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      if(ok) {setPreview(null);timer(true);}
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
  const next=plan.tasks[0]?.block.id;
  const pending=dayObj.blocks.filter(b=>!progress.completedTaskIds.includes(b.id));
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <section className={`rounded-2xl border p-4 sm:p-6 space-y-4 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">今日安排</h1>
          <span className={quiet}>{plan.exam<0?'计划考期已过，请更新考试日期':plan.exam===0?'今天是计划考试日':'距计划考试日 '+plan.exam+' 天'}</span>
        </div>
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <label className="text-sm">每日目标
            <select aria-label="每日目标" className="ml-2 rounded-lg border border-slate-400 bg-white dark:bg-slate-800 p-2 font-semibold" value={budget} onChange={e=>setBudget(Number(e.target.value))}>
              {[30,60,90,120,150,180].map(n=><option key={n} value={n}>{n} 分钟</option>)}
            </select>
          </label>
          <strong className="text-sm" aria-live="polite">已记 {spent} 分钟 · {plan.remaining?'还剩 '+plan.remaining+' 分钟':'今日目标已达成'}</strong>
        </div>
        <div role="progressbar" aria-label="今日学习时长" aria-valuenow={Math.min(spent,budget)} aria-valuemin={0} aria-valuemax={budget} className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full bg-indigo-600 dark:bg-indigo-300" style={{width:Math.min(100,spent/budget*100)+'%'}}/>
        </div>
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-1">
            <Clock size={16}/><span className="tabular-nums font-semibold">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</span>
            <button className={link} onClick={()=>timer()}>{deadline?'暂停':paused===1500?'开始专注':'继续计时'}</button>
            <button aria-label="重置专注钟" className="p-3 min-h-11 min-w-11 inline-flex items-center justify-center" onClick={()=>timer(true)}><RotateCcw size={16}/></button>
          </div>
          <form className="flex items-center gap-2" onSubmit={e=>{e.preventDefault();onAddStudyMinutes(Number(manual));setManual('')}}>
            <input aria-label="补记分钟数" type="number" inputMode="numeric" required min="1" max="1440" value={manual} onChange={e=>setManual(e.target.value)} placeholder="分钟" className="w-20 p-2 text-sm border border-slate-400 rounded-lg bg-transparent placeholder:text-slate-600 dark:placeholder:text-slate-300"/>
            <button className={link}>补记时长</button>
          </form>
        </div>
        <p className={quiet}>专注满 25 分钟，回到首页自动记时。勾选任务只标记完成。</p>
        {(dueCount>0||dueCards>0)&&<div className="flex flex-wrap gap-2 border-t border-slate-200 dark:border-slate-700 pt-3">
          {dueCount>0&&<button className={link} onClick={()=>onNavigate('quiz','due')}>到期复习 {dueCount}{plan.quizMinutes>0?' · 建议 '+plan.quizMinutes+' 分钟':''}</button>}
          {dueCards>0&&<button className={link} onClick={()=>onNavigate('memory','due-cards')}>到期闪卡 {dueCards}{plan.flashMinutes>0?' · 建议 '+plan.flashMinutes+' 分钟':''}</button>}
        </div>}
      </section>

      <section className={`rounded-2xl border p-4 sm:p-6 space-y-4 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-indigo-800 dark:text-indigo-200">{recommended?'接续计划':'查看计划'} · 第 {selectedWeek} 周 · 第 {selectedDay} 天</span>
          {!recommended&&<button className={link} onClick={()=>setPreview(null)}>回到今日安排</button>}
        </div>
        <h2 className="font-bold text-lg">{recommended&&plan.index<0?'23 周计划已完成':dayObj.focus}</h2>
        {recommended&&<p className={quiet}>
          {plan.backlog>0&&progress.completedTaskIds.length>0?'从上次未完成的任务接着学，不用一天补齐。':''}
          {!plan.remaining?'今天已达标，以下内容可留到明天。':plan.index<0?'可以复习错题或回顾薄弱章节。':plan.free>0?'完成本组后还可自由复习 '+plan.free+' 分钟。':'按剩余时间安排，未完成的部分下次继续。'}
        </p>}
        {dayObj.blocks.map(block=>{
          const done=progress.completedTaskIds.includes(block.id);
          const minutes=recommended?plan.tasks.find(t=>t.block.id===block.id)?.minutes:undefined;
          const primary=recommended&&next===block.id;
          const action=planBlockAction(block);
          return <article key={block.id} data-task-id={block.id} className="border-t border-slate-200 dark:border-slate-700 pt-4 flex gap-2 items-start">
            <button className="p-2 -ml-2 text-indigo-700 dark:text-indigo-300" aria-label={(done?'取消完成':'标记完成')+' · '+block.title} aria-pressed={done}
              onClick={()=>onToggleTask(block.id,0)}>
              {done?<CheckCircle2/>:<Circle/>}
            </button>
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className={quiet}>{done?'已完成':minutes?'本次建议 '+minutes+' 分钟':recommended?'稍后继续':'计划任务'} · 全程约 {block.minutes} 分钟</div>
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
      {/* 3. Subtle Collapsible Drawer for Full 23-Week Plan & Settings (Hidden by default!) */}
      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <button
          onClick={() => setShowDrawer((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            查看 23 周总计划 · 考期设置 · 进度备份
          </span>
          {showDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDrawer && (
          <div className="px-5 pb-5 pt-2 space-y-4 border-t border-slate-100 dark:border-slate-800">
            {/* Week & Day Switcher */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>选择周次（共 23 周，W9 为春节轻学周）</span>
                <span>课程进度 {completedLessons.length}/{TOTAL_LESSON_COUNT} 节 · {progress.completedChapterIds.length}/{CHAPTER_GUIDES.length} 章</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {STUDY_PLAN_WEEKS.map((w) => (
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
                    W{w.week}{w.isHoliday ? '春节' : ''}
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
                    第{d.dayOffset}天
                  </button>
                ))}
              </div>
            </div>

            {/* Settings & Backup */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 dark:text-slate-300">目标考期</span>
                <input
                  type="date"
                  aria-label="目标考期"
                  value={progress.examDate}
                  onChange={(e) => e.target.value && onSetExamDate(e.target.value)}
                  className={`px-2 py-1 min-h-10 rounded-lg border text-xs ${dk ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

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
