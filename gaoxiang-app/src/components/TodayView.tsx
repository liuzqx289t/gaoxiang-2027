import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Clock,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  Check,
  Calendar
} from 'lucide-react';
import { STUDY_PLAN_WEEKS } from '../data/studyPlan';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../data/lessons';
import { QUIZ_QUESTIONS } from '../data/questions';
import { FLASHCARDS } from '../data/flashcards';
import { CALCULATION_DRILLS, CASE_DRILLS } from '../data/calculationsAndCases';
import type { AppTab, StudyProgressState } from '../types';

interface TodayViewProps {
  progress: StudyProgressState;
  onToggleTask: (taskId: string, minutes: number) => void;
  onNavigate: (tab: AppTab, filter?: string) => void;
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
  // Automatically lock onto the exact next uncompleted day in the 23-week plan
  const currentPos = useMemo(() => {
    for (const w of STUDY_PLAN_WEEKS) {
      for (const d of w.dailyTemplate) {
        const allDone = d.blocks.every((b) => progress.completedTaskIds.includes(b.id));
        if (!allDone) return { week: w.week, day: d.dayOffset };
      }
    }
    return { week: STUDY_PLAN_WEEKS.length, day: 7 };
  }, [progress.completedTaskIds]);

  const [selectedWeek, setSelectedWeek] = useState<number>(currentPos.week);
  const [selectedDay, setSelectedDay] = useState<number>(currentPos.day);
  const [showDrawer, setShowDrawer] = useState<boolean>(false);

  // Subtle focus timer
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [importMsg, setImportMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onAddStudyMinutes(25);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onAddStudyMinutes]);

  const today = new Date();
  const examTarget = new Date(`${progress.examDate}T08:30:00`);
  const daysRemaining = Math.max(0, Math.ceil((examTarget.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayMinutes = progress.studyMinutesLog[todayStr] || 0;

  const weekObj = STUDY_PLAN_WEEKS.find((w) => w.week === selectedWeek) || STUDY_PLAN_WEEKS[0];
  const dayObj = weekObj.dailyTemplate.find((d) => d.dayOffset === selectedDay) || weekObj.dailyTemplate[0];

  // Find the FIRST uncompleted step today — that is our ONE Primary Focus!
  const nextStepIdx = dayObj.blocks.findIndex((b) => !progress.completedTaskIds.includes(b.id));
  const allTodayDone = nextStepIdx === -1;

  // Compact 3-subject readiness numbers
  const completedLessons = progress.completedLessonIds || [];
  const totalAnswered = Object.keys(progress.answeredQuestions).length;
  const totalCorrect = Object.values(progress.answeredQuestions).filter((a) => a.correct).length;
  const accuracy = totalAnswered > 0 ? totalCorrect / totalAnswered : 0;

  const estComp =
    progress.mockRecords.length > 0
      ? Math.min(75, Math.round(progress.mockRecords[0].score * 0.7 + (completedLessons.length / TOTAL_LESSON_COUNT) * 20))
      : Math.min(75, Math.round((completedLessons.length / TOTAL_LESSON_COUNT) * 32 + Math.min(1, totalAnswered / 75) * accuracy * 43));

  const estCase = Math.min(
    75,
    Math.round(
      (progress.completedCalcIds.length / Math.max(1, CALCULATION_DRILLS.length)) * 32 +
        (progress.completedCaseIds.length / Math.max(1, CASE_DRILLS.length)) * 43
    )
  );

  const fullEssays = Object.values(progress.essayDrafts).filter((d) => d.wordCount >= 2000).length;
  const estEssay = Math.min(
    75,
    Math.round(
      fullEssays * 15 +
        ((CHAPTER_LESSONS[18] || []).filter((l) => completedLessons.includes(l.id)).length / 5) * 20
    )
  );

  // Check urgent review badge
  const wrongCount = progress.wrongQuestionIds.length;
  const dueCards = FLASHCARDS.filter((c) => {
    const rec = (progress.flashcardSrs || {})[c.id];
    return rec && rec.nextReviewAt <= Date.now();
  }).length;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      setImportMsg(ok ? '进度已恢复' : '备份文件无效');
      setTimeout(() => setImportMsg(''), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const goNextDay = () => {
    if (selectedDay < 7) {
      setSelectedDay(selectedDay + 1);
    } else if (selectedWeek < STUDY_PLAN_WEEKS.length) {
      setSelectedWeek(selectedWeek + 1);
      setSelectedDay(1);
    }
  };

  const dk = progress.darkMode;
  const cardCls = dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90 shadow-xs';

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-1">
      {/* 1. Calm Single-Row Status Strip */}
      <div className={`rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${cardCls}`}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <div>
            <span className="text-slate-400 text-xs">距离 2027 高项</span>
            <div className="font-extrabold text-lg leading-tight">
              {daysRemaining} <span className="text-xs font-normal text-slate-400">天</span>
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <span className="text-slate-400 text-xs">今日学习</span>
            <div className="font-extrabold text-lg leading-tight">
              {todayMinutes} <span className="text-xs font-normal text-slate-400">/ 120 分钟</span>
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <span className="text-slate-400 text-xs">三科通关进度（目标 ≥45）</span>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 flex items-center gap-3">
              <span>综合 <strong className={estComp >= 45 ? 'text-emerald-600' : 'text-indigo-600 dark:text-indigo-400'}>{estComp}</strong></span>
              <span>案例 <strong className={estCase >= 45 ? 'text-emerald-600' : 'text-indigo-600 dark:text-indigo-400'}>{estCase}</strong></span>
              <span>论文 <strong className={estEssay >= 45 ? 'text-emerald-600' : 'text-indigo-600 dark:text-indigo-400'}>{estEssay}</strong></span>
            </div>
          </div>
        </div>

        {/* Minimal inline 25m focus clock */}
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-sm font-bold tabular-nums">{formatTimer(secondsLeft)}</span>
          <button
            onClick={() => setTimerRunning((v) => !v)}
            className="p-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            title={timerRunning ? '暂停专注钟' : '开始25分钟番茄钟'}
          >
            {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(25 * 60);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            title="重置"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Optional single quiet reminder ONLY when wrong questions or due flashcards exist */}
      {(wrongCount > 0 || dueCards > 0) && (
        <div className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs ${dk ? 'bg-slate-900/70 border-slate-800' : 'bg-indigo-50/50 border-indigo-100'}`}>
          <span className="text-slate-600 dark:text-slate-300">
            💡 复习提醒：
            {wrongCount > 0 && <strong className="text-rose-600 dark:text-rose-400 mx-1">{wrongCount} 道错题待清</strong>}
            {dueCards > 0 && <strong className="text-indigo-600 dark:text-indigo-400 mx-1">{dueCards} 张到期闪卡待巩固</strong>}
          </span>
          <div className="flex gap-2">
            {wrongCount > 0 && (
              <button
                onClick={() => onNavigate('quiz', 'wrong')}
                className="font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                去清错题 →
              </button>
            )}
            {dueCards > 0 && (
              <button
                onClick={() => onNavigate('memory', 'flashcards')}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                去刷闪卡 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. THE ONE CLEAR FOCUS: Today's 3-Step Guided Path */}
      <div className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${cardCls}`}>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              第 {weekObj.week} 周 · {dayObj.dayName}（{weekObj.phaseName}）
            </span>
            <span className="text-xs text-slate-400">
              共 {dayObj.blocks.reduce((s, b) => s + b.minutes, 0)} 分钟
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            {allTodayDone ? '🎉 今日 2 小时任务已全部完成！' : `今天只需按顺序做这 3 件事`}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            今日主题：{dayObj.focus}
          </p>
        </div>

        {/* Clean Vertical 3-Step Checklist (ONLY the active step gets the solid indigo CTA button!) */}
        <div className="space-y-3">
          {dayObj.blocks.map((block, idx) => {
            const isDone = progress.completedTaskIds.includes(block.id);
            const isCurrent = idx === nextStepIdx;
            return (
              <div
                key={block.id}
                className={`rounded-2xl border p-4 sm:p-5 transition ${
                  isCurrent
                    ? dk
                      ? 'border-indigo-500 bg-indigo-950/30 ring-1 ring-indigo-500/40'
                      : 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500/20'
                    : isDone
                    ? dk
                      ? 'border-slate-800 bg-slate-900/40 opacity-75'
                      : 'border-slate-200 bg-slate-50/70 opacity-75'
                    : dk
                    ? 'border-slate-800 bg-slate-900/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <button
                      onClick={() => onToggleTask(block.id, block.minutes)}
                      className="mt-0.5 shrink-0 cursor-pointer"
                      title={isDone ? '取消完成' : '标记完成'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      ) : isCurrent ? (
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center">
                          {idx + 1}
                        </div>
                      ) : (
                        <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          第 {idx + 1} 步 · {block.minutes} 分钟
                        </span>
                        {isCurrent && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                            现在开始
                          </span>
                        )}
                      </div>
                      <div className={`text-base font-bold mt-0.5 ${isDone ? 'line-through text-slate-400' : ''}`}>
                        {block.title}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {block.detail}
                      </p>
                    </div>
                  </div>

                  {isCurrent ? (
                    <button
                      onClick={() => onNavigate(block.targetTab, block.targetFilter)}
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition cursor-pointer"
                    >
                      <span>开始学习</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onNavigate(block.targetTab, block.targetFilter)}
                      className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        dk
                          ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{isDone ? '再看一遍' : '提前看'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* All Done Celebration -> Move to Next Day */}
        {allTodayDone && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> 太棒了！你又离 2027 年 5 月拿证近了一步。
            </span>
            <button
              onClick={goNextDay}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
            >
              <span>预览下一天任务</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Subtle Collapsible Drawer for Full 23-Week Plan & Settings (Hidden by default!) */}
      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <button
          onClick={() => setShowDrawer((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            切换日期 / 查看 23 周总计划 · 考期设置 · 进度备份
          </span>
          {showDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDrawer && (
          <div className="px-5 pb-5 pt-2 space-y-4 border-t border-slate-100 dark:border-slate-800">
            {/* Week & Day Switcher */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>选择周次（共 23 周，W9 为春节轻学周）</span>
                <span>微课总进度：{completedLessons.length}/{TOTAL_LESSON_COUNT} 节 · {progress.completedChapterIds.length}/{CHAPTER_GUIDES.length} 章</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {STUDY_PLAN_WEEKS.map((w) => (
                  <button
                    key={w.week}
                    onClick={() => {
                      setSelectedWeek(w.week);
                      setSelectedDay(1);
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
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
              <div className="grid grid-cols-7 gap-1.5">
                {weekObj.dailyTemplate.map((d) => (
                  <button
                    key={d.dayOffset}
                    onClick={() => setSelectedDay(d.dayOffset)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedDay === d.dayOffset
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : dk
                        ? 'bg-slate-800 border-slate-700 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {d.dayName}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings & Backup */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">目标考期：</span>
                <input
                  type="date"
                  value={progress.examDate}
                  onChange={(e) => e.target.value && onSetExamDate(e.target.value)}
                  className={`px-2 py-1 rounded-lg border text-xs ${dk ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onExportBackup}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" /> 导出进度
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                    dk ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> 导入进度
                </button>
                <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
                {importMsg && <span className="text-emerald-600 font-semibold">{importMsg}</span>}
              </div>
            </div>

            <div className="text-[11px] text-slate-400">
              考务备忘：官网 www.ruankao.org.cn（预计2027年3月中–4月中报名）· 零门槛但需属地证明 · 上午连考240分（综合120分交卷）、下午论文120分（2500字），三科均≥45分一次拿证。
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
