import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  Flame,
  Zap,
  Target,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { STUDY_PLAN_WEEKS, STUDY_PHASES } from '../data/studyPlan';
import { CHAPTER_GUIDES } from '../data/chapters';
import { CHAPTER_LESSONS, TOTAL_LESSON_COUNT } from '../data/lessons';
import { QUIZ_QUESTIONS } from '../data/questions';
import { FLASHCARDS } from '../data/flashcards';
import type { AppTab, StudyProgressState } from '../types';

interface DashboardViewProps {
  progress: StudyProgressState;
  onToggleTask: (taskId: string, minutes: number) => void;
  onNavigate: (tab: AppTab, filter?: string) => void;
  onAddStudyMinutes: (minutes: number) => void;
  onSetExamDate: (date: string) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onToggleTask,
  onNavigate,
  onAddStudyMinutes,
  onSetExamDate,
  onExportBackup,
  onImportBackup
}) => {
  // Automatically locate the first uncompleted week & day (zero decision friction!)
  const autoPosition = useMemo(() => {
    for (const w of STUDY_PLAN_WEEKS) {
      for (const d of w.dailyTemplate) {
        const allDone = d.blocks.every((b) => progress.completedTaskIds.includes(b.id));
        if (!allDone) return { week: w.week, day: d.dayOffset };
      }
    }
    return { week: STUDY_PLAN_WEEKS.length, day: 7 };
  }, [progress.completedTaskIds]);

  const [selectedWeek, setSelectedWeek] = useState<number>(autoPosition.week);
  const [selectedDay, setSelectedDay] = useState<number>(autoPosition.day);
  const [showAllWeeks, setShowAllWeeks] = useState<boolean>(false);
  const [timerPreset, setTimerPreset] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [importMsg, setImportMsg] = useState<string>('');
  const [editingExamDate, setEditingExamDate] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onAddStudyMinutes(timerPreset);
          return timerPreset * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerPreset, onAddStudyMinutes]);

  const selectPreset = (mins: number) => {
    setTimerRunning(false);
    setTimerPreset(mins);
    setSecondsLeft(mins * 60);
  };

  const today = new Date();
  const examTarget = new Date(`${progress.examDate}T08:30:00`);
  const daysRemaining = Math.max(0, Math.ceil((examTarget.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayMinutes = progress.studyMinutesLog[todayStr] || 0;
  const totalStudyMinutes = Object.values(progress.studyMinutesLog).reduce((a, b) => a + b, 0);

  // Compute SM-2 due flashcards
  const now = Date.now();
  const srsMap = progress.flashcardSrs || {};
  const dueCardsCount = FLASHCARDS.filter((c) => {
    const rec = srsMap[c.id];
    return rec && rec.nextReviewAt <= now;
  }).length;
  const newCardsCount = FLASHCARDS.filter((c) => !srsMap[c.id]).length;
  const reviewQueueTarget = dueCardsCount > 0 ? dueCardsCount : Math.min(12, newCardsCount);

  // Compute real-time 3-subject exam pass readiness scores (out of 75, pass = 45)
  const completedLessons = progress.completedLessonIds || [];
  const totalAnswered = Object.keys(progress.answeredQuestions).length;
  const totalCorrect = Object.values(progress.answeredQuestions).filter((a) => a.correct).length;
  const accuracy = totalAnswered > 0 ? totalCorrect / totalAnswered : 0;

  const estComprehensive = useMemo(() => {
    if (progress.mockRecords.length > 0) {
      return Math.min(75, Math.round(progress.mockRecords[0].score * 0.7 + (completedLessons.length / TOTAL_LESSON_COUNT) * 20));
    }
    const lessonPart = (completedLessons.length / TOTAL_LESSON_COUNT) * 32;
    const quizPart = Math.min(1, totalAnswered / 75) * accuracy * 43;
    return Math.min(75, Math.round(lessonPart + quizPart));
  }, [progress.mockRecords, completedLessons.length, totalAnswered, accuracy]);

  const estCases = useMemo(() => {
    const calcPart = (progress.completedCalcIds.length / 5) * 28; // Calculation is king in Case Analysis!
    const casePart = (progress.completedCaseIds.length / 10) * 37;
    const p0LessonIds = CHAPTER_GUIDES.filter((c) => c.priority === 'P0').flatMap((c) => (CHAPTER_LESSONS[c.id] || []).map((l) => l.id));
    const p0Done = p0LessonIds.filter((id) => completedLessons.includes(id)).length;
    const theoryPart = p0LessonIds.length > 0 ? (p0Done / p0LessonIds.length) * 10 : 0;
    return Math.min(75, Math.round(calcPart + casePart + theoryPart));
  }, [progress.completedCalcIds.length, progress.completedCaseIds.length, completedLessons]);

  const estEssay = useMemo(() => {
    const drafts = Object.values(progress.essayDrafts);
    const fullDrafts = drafts.filter((d) => d.wordCount >= 2000).length;
    const partialDrafts = drafts.filter((d) => d.wordCount >= 400 && d.wordCount < 2000).length;
    const draftScore = Math.min(55, fullDrafts * 14 + partialDrafts * 6);
    const pdLessons = (CHAPTER_LESSONS[18] || []).map((l) => l.id);
    const pdDone = pdLessons.filter((id) => completedLessons.includes(id)).length;
    const domainScore = pdLessons.length > 0 ? (pdDone / pdLessons.length) * 20 : 0;
    return Math.min(75, Math.round(draftScore + domainScore));
  }, [progress.essayDrafts, completedLessons]);

  // Compute Next Highest-ROI Actions (Cognitive Science Priority: Retrieval > Error Fix > High-Weight P0 > Calculation > Essay)
  const nextP0Chapter = useMemo(() => {
    const p0Order = [6, 8, 9, 10, 11, 12, 18, 15, 13, 14, 16, 17, 19, 7];
    for (const chId of p0Order) {
      const lessons = CHAPTER_LESSONS[chId] || [];
      const firstUnlearned = lessons.find((l) => !completedLessons.includes(l.id));
      if (firstUnlearned) {
        const ch = CHAPTER_GUIDES.find((c) => c.id === chId)!;
        return { ch, lesson: firstUnlearned };
      }
    }
    return null;
  }, [completedLessons]);

  const roiActions = useMemo(() => {
    const list: {
      badge: string;
      title: string;
      reason: string;
      minutes: string;
      cta: string;
      tab: AppTab;
      filter?: string;
      tone: 'rose' | 'amber' | 'indigo' | 'emerald';
    }[] = [];

    if (progress.wrongQuestionIds.length > 0) {
      list.push({
        badge: '最高提分 ROI · 错题清零',
        title: `消灭错题本里的 ${progress.wrongQuestionIds.length} 道错题`,
        reason: '研究证明：彻底搞懂 1 道错题的提分效率 = 盲目刷 8 道新题！',
        minutes: '约 10 分钟',
        cta: '立刻清零错题',
        tab: 'quiz',
        filter: 'wrong',
        tone: 'rose'
      });
    }

    if (reviewQueueTarget > 0) {
      list.push({
        badge: dueCardsCount > 0 ? '艾宾浩斯遗忘警报' : '每日15分钟核心记忆',
        title:
          dueCardsCount > 0
            ? `今日有 ${dueCardsCount} 张闪卡到达遗忘临界点`
            : `开启今日 ${reviewQueueTarget} 张高频核心闪卡（英语/口诀/红线）`,
        reason: 'SM-2 间隔重复算法精准锁死记忆曲线，绝不重复背已熟卡片。',
        minutes: '约 10 分钟',
        cta: '马上闪卡巩固',
        tab: 'memory',
        filter: 'flashcards',
        tone: 'amber'
      });
    }

    if (nextP0Chapter) {
      list.push({
        badge: 'P0 必拿分核心课 · 含0秒晓晓音频',
        title: `学懂 ${nextP0Chapter.ch.title} · 第${nextP0Chapter.lesson.sectionNo}节`,
        reason: `《${nextP0Chapter.lesson.title}》属三科高分主干，建议先听晓晓语音+看图解+开“主动回忆挖空”检验！`,
        minutes: `约 ${nextP0Chapter.lesson.readMinutes} 分钟`,
        cta: '直达本节微课',
        tab: 'chapters',
        filter: String(nextP0Chapter.ch.id),
        tone: 'indigo'
      });
    }

    if (progress.completedCalcIds.length < 5) {
      list.push({
        badge: '案例 25 分压舱石',
        title: `攻克 5 大计算母题（当前已掌握 ${progress.completedCalcIds.length}/5）`,
        reason: '案例分析共 75 分，计算题拿满 25 分，剩下问答只需 20 分即稳过 45 分线！',
        minutes: '约 25 分钟',
        cta: '去练计算母题',
        tab: 'calc',
        filter: 'drills',
        tone: 'emerald'
      });
    }

    if (list.length < 3) {
      list.push({
        badge: '极速智能刷题',
        title: '用「智能推题 + 答对秒切」刷 20 道高频真题',
        reason: '只挑薄弱和未做题，全键盘快捷键作答，8分钟完成一轮高强度提取练习。',
        minutes: '约 10 分钟',
        cta: '开始极速刷题',
        tab: 'quiz',
        filter: 'smart',
        tone: 'indigo'
      });
    }

    return list.slice(0, 3);
  }, [progress.wrongQuestionIds.length, reviewQueueTarget, dueCardsCount, nextP0Chapter, progress.completedCalcIds.length]);

  const currentWeekObj = STUDY_PLAN_WEEKS.find((w) => w.week === selectedWeek) || STUDY_PLAN_WEEKS[0];
  const currentDayObj =
    currentWeekObj.dailyTemplate.find((d) => d.dayOffset === selectedDay) || currentWeekObj.dailyTemplate[0];
  const dayCompletedBlocks = currentDayObj.blocks.filter((b) => progress.completedTaskIds.includes(b.id)).length;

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
      setImportMsg(ok ? '进度恢复成功！' : '文件格式无效，请选择备份的 JSON 文件。');
      setTimeout(() => setImportMsg(''), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const dk = progress.darkMode;

  const toneStyle = (tone: 'rose' | 'amber' | 'indigo' | 'emerald') => {
    if (tone === 'rose') return { border: 'border-rose-300 dark:border-rose-800', badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300', btn: 'bg-rose-600 hover:bg-rose-700' };
    if (tone === 'amber') return { border: 'border-amber-300 dark:border-amber-800', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300', btn: 'bg-amber-500 hover:bg-amber-600 text-slate-950' };
    if (tone === 'emerald') return { border: 'border-emerald-300 dark:border-emerald-800', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300', btn: 'bg-emerald-600 hover:bg-emerald-700' };
    return { border: 'border-indigo-300 dark:border-indigo-800', badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300', btn: 'bg-indigo-600 hover:bg-indigo-700' };
  };

  return (
    <div className="space-y-5">
      {/* Top Hero: Countdown + 3-Subject 45-Point Pass Radar + Focus Timer */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white p-5 sm:p-6 shadow-lg space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>效率优先模式 · 间隔重复 + 主动回忆 + 错题制导</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              距 2027 高项考试还有 <span className="text-amber-300">{daysRemaining}</span> 天
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-indigo-100">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                目标：{progress.examDate}
                <button
                  onClick={() => setEditingExamDate((v) => !v)}
                  className="ml-1 text-xs underline text-amber-200 hover:text-white cursor-pointer"
                >
                  {editingExamDate ? '完成' : '改期'}
                </button>
              </span>
              {editingExamDate && (
                <input
                  type="date"
                  value={progress.examDate}
                  onChange={(e) => e.target.value && onSetExamDate(e.target.value)}
                  className="bg-white/20 text-white rounded px-2 py-0.5 text-xs border border-white/30"
                />
              )}
              <span>· 累计专注 {(totalStudyMinutes / 60).toFixed(1)}h</span>
              <span>· 微课 {completedLessons.length}/{TOTAL_LESSON_COUNT}</span>
            </div>
          </div>

          {/* Pomodoro Focus Timer */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3.5 min-w-[260px]">
            <div className="flex items-center justify-between gap-4 text-xs text-indigo-100 mb-1.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                专注计时器
              </span>
              <span className="text-amber-200 font-bold">今日 {todayMinutes}/120 分钟</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="text-3xl font-mono font-bold tracking-wider">{formatTimer(secondsLeft)}</div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTimerRunning((v) => !v)}
                  className="p-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 font-semibold transition cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => selectPreset(timerPreset)}
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-1.5 mt-2.5">
              {[15, 25, 45, 50].map((m) => (
                <button
                  key={m}
                  onClick={() => selectPreset(m)}
                  className={`flex-1 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                    timerPreset === m ? 'bg-white text-indigo-700' : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                  }`}
                >
                  {m}分
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Subject 45-Point Pass Readiness Radar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-white/15">
          {[
            { name: '科目一 · 综合知识', score: estComprehensive, hint: `已刷 ${totalAnswered}/${QUIZ_QUESTIONS.length} 题 · 正确率 ${Math.round(accuracy * 100)}%`, tab: 'quiz' as AppTab },
            { name: '科目二 · 案例分析', score: estCases, hint: `计算 ${progress.completedCalcIds.length}/5 · 案例 ${progress.completedCaseIds.length}/10`, tab: 'calc' as AppTab },
            { name: '科目三 · 机考论文', score: estEssay, hint: `已完成 ${Object.values(progress.essayDrafts).filter((d) => d.wordCount >= 2000).length} 篇2000字+成稿`, tab: 'essay' as AppTab }
          ].map((sub) => {
            const pct = Math.min(100, Math.round((sub.score / 75) * 100));
            const passed = sub.score >= 45;
            return (
              <button
                key={sub.name}
                onClick={() => onNavigate(sub.tab)}
                className="text-left bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl p-3.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold">{sub.name}</span>
                  <span className={`font-extrabold ${passed ? 'text-emerald-300' : 'text-amber-300'}`}>
                    预估 {sub.score} / 75 {passed ? '✓ 达标' : `(距45线差${45 - sub.score}分)`}
                  </span>
                </div>
                <div className="relative w-full h-2.5 bg-slate-900/50 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${passed ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                  {/* 45/75 = 60% pass line indicator */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white/90"
                    style={{ left: '60%' }}
                    title="45分及格红线"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-indigo-100/80 mt-1.5">
                  <span>{sub.hint}</span>
                  <span>白线 = 45分及格线</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: Highest-ROI Smart Next Actions (Zero Decision Friction!) */}
      <div className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-500" />
              现在立刻做什么提分最快？（系统实时诊断 Top 3）
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              不用思考今天学什么——系统按「清零错题 &gt; 艾宾浩斯防忘 &gt; P0核心微课 &gt; 案例计算母题」自动排好最高性价比动作
            </p>
          </div>
          <button
            onClick={() => onNavigate('quiz', 'smart')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:opacity-85 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            直接极速智能刷题
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {roiActions.map((act, i) => {
            const st = toneStyle(act.tone);
            return (
              <div
                key={i}
                className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 transition ${st.border} ${
                  dk ? 'bg-slate-900/60' : 'bg-slate-50/50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.badge}`}>{act.badge}</span>
                    <span className="text-[11px] text-slate-400 font-medium">{act.minutes}</span>
                  </div>
                  <div className="font-extrabold text-sm leading-snug">{act.title}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{act.reason}</p>
                </div>
                <button
                  onClick={() => onNavigate(act.tab, act.filter)}
                  className={`w-full py-2.5 px-3 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${st.btn}`}
                >
                  <span>{act.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Today's Auto-Positioned 2-Hour Study Plan */}
      <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              每日 2 小时科学闭环（已自动定位：第 {currentWeekObj.week} 周 · {currentDayObj.dayName}）
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {currentWeekObj.dateRange} · {currentWeekObj.title}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(selectedWeek !== autoPosition.week || selectedDay !== autoPosition.day) && (
              <button
                onClick={() => {
                  setSelectedWeek(autoPosition.week);
                  setSelectedDay(autoPosition.day);
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
              >
                回到当前进度 (W{autoPosition.week}D{autoPosition.day})
              </button>
            )}
            <button
              onClick={() => setShowAllWeeks((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                dk ? 'border-slate-700 hover:bg-slate-700' : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>{showAllWeeks ? '收起23周总览' : '切换周次/看23周路线'}</span>
              {showAllWeeks ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Collapsible 5-Phase + 23-Week Picker (keeps screen ultra-clean by default!) */}
        {showAllWeeks && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
              {STUDY_PHASES.map((ph) => {
                const isActivePhase = currentWeekObj.phase === ph.phase;
                const firstWeekOfPhase = STUDY_PLAN_WEEKS.find((w) => w.phase === ph.phase)?.week || 1;
                return (
                  <button
                    key={ph.phase}
                    onClick={() => {
                      setSelectedWeek(firstWeekOfPhase);
                      setSelectedDay(1);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      isActivePhase
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50'
                        : dk
                        ? 'border-slate-700 bg-slate-900/50'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{ph.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{ph.weeks}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {STUDY_PLAN_WEEKS.map((w) => (
                <button
                  key={w.week}
                  onClick={() => {
                    setSelectedWeek(w.week);
                    setSelectedDay(1);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    selectedWeek === w.week
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : w.isHoliday
                      ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800'
                      : dk
                      ? 'bg-slate-900 border-slate-700 text-slate-300'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  W{w.week}{w.isHoliday ? '春节' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {currentWeekObj.isMilestone && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{currentWeekObj.isMilestone}</span>
          </div>
        )}

        {/* Day Selector Tabs */}
        <div className="grid grid-cols-7 gap-1.5">
          {currentWeekObj.dailyTemplate.map((day) => {
            const doneCount = day.blocks.filter((b) => progress.completedTaskIds.includes(b.id)).length;
            const isSelected = day.dayOffset === selectedDay;
            return (
              <button
                key={day.dayOffset}
                onClick={() => setSelectedDay(day.dayOffset)}
                className={`py-2 px-1 rounded-xl border text-center transition cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : doneCount === day.blocks.length
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                    : dk
                    ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold">{day.dayName}</div>
                <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                  {doneCount}/{day.blocks.length}
                </div>
              </button>
            );
          })}
        </div>

        {/* Today's 3-Block List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold">
              今日主题：<span className="text-indigo-600 dark:text-indigo-400">{currentDayObj.focus}</span>
            </span>
            <span className="text-slate-500">
              已完成 {dayCompletedBlocks}/{currentDayObj.blocks.length} 项（共 {currentDayObj.blocks.reduce((s, b) => s + b.minutes, 0)} 分钟）
            </span>
          </div>

          {currentDayObj.blocks.map((block, idx) => {
            const isDone = progress.completedTaskIds.includes(block.id);
            return (
              <div
                key={block.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                  isDone
                    ? dk
                      ? 'bg-emerald-950/25 border-emerald-800/70'
                      : 'bg-emerald-50/70 border-emerald-200'
                    : dk
                    ? 'bg-slate-900/60 border-slate-700 hover:border-indigo-500/60'
                    : 'bg-white border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleTask(block.id, block.minutes)}
                    className="mt-0.5 shrink-0 cursor-pointer"
                    title={isDone ? '取消打卡' : '完成打卡'}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 hover:text-indigo-500" />
                    )}
                  </button>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                        第 {idx + 1} 步 · {block.label}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">{block.minutes} 分钟</span>
                    </div>
                    <div className={`font-bold text-sm mt-1 ${isDone ? 'line-through text-slate-400' : ''}`}>
                      {block.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{block.detail}</p>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate(block.targetTab, block.targetFilter)}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer"
                >
                  <span>去执行</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Compact Policy + Backup Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`lg:col-span-2 rounded-2xl border p-4 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className={`p-3 rounded-xl ${dk ? 'bg-slate-900' : 'bg-slate-50'}`}>
            <div className="font-bold text-indigo-600 dark:text-indigo-400">报名入口与属地材料</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300">
              官网 www.ruankao.org.cn（预计2027年3月中–4月中），零学历专业限制，提前备好本地户口/社保/居住证。
            </div>
          </div>
          <div className={`p-3 rounded-xl ${dk ? 'bg-slate-900' : 'bg-slate-50'}`}>
            <div className="font-bold text-indigo-600 dark:text-indigo-400">机考连考与 45 分红线</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300">
              上午综合120分果断交卷把120分全留给案例；下午论文120分单题必答写2500字；三科全≥45一次拿证。
            </div>
          </div>
        </div>

        <div className={`rounded-2xl border p-4 flex flex-col justify-between gap-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="text-xs font-bold">电脑/手机进度同步备份</div>
          <div className="flex gap-2">
            <button
              onClick={onExportBackup}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> 导出
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                dk ? 'border-slate-600 text-slate-200' : 'border-slate-300 text-slate-700'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> 导入
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          </div>
          {importMsg && <div className="text-[11px] text-emerald-600 font-semibold">{importMsg}</div>}
        </div>
      </div>
    </div>
  );
};
