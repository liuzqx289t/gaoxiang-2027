import {useSync} from "./components/Sync";
import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  BookOpen,
  ListChecks,
  FileEdit,
  Moon,
  Sun,
  UserRound, GraduationCap
} from 'lucide-react';
import { startup, recover } from "./progressStorage";
import { loadCourse } from './course';
import { DEFAULT_PROGRESS, useStudyProgress } from './hooks/useStudyProgress';
import { TodayView } from './components/TodayView';
import { MemoryView } from './components/MemoryView';

import { FLASHCARDS } from './data/flashcards';
import type { AppTab } from './types';

import {Start,Profile,Project} from './components/StudyTools';

// 章节页与刷题页按需加载异步 chunk；完整题库不再进入首屏主包。
const ChaptersView = React.lazy(() => import('./components/ChaptersView').then(m => ({ default: m.ChaptersView })));
const QuizView = React.lazy(() => import('./components/QuizView').then(m => ({ default: m.QuizView })));
type PrimarySection = 'mine' | 'today' | 'learn' | 'practice' | 'subjective';

const MAIN_NAV: { id: PrimarySection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: '首页', icon: CalendarCheck },
  { id: 'learn', label: '学习', icon: BookOpen },
  { id: 'practice', label: '刷题', icon: ListChecks },
  { id: 'subjective', label: '素材', icon: FileEdit },
  { id:'mine',label:'我的',icon:UserRound }
];

export default function App() {
  const [state] = useState(() => startup(DEFAULT_PROGRESS));
  const [error, setError] = useState(false);
  if (state.kind === 'ready') return <Workspace initial={state.initial}/>;
  const button = 'min-h-11 rounded-lg bg-blue-800 text-white px-4 py-2';
  return <main className="max-w-xl mx-auto p-6 space-y-4 text-slate-900 bg-white">
    <h1 className="text-xl font-bold">学习进度暂时无法读取</h1>
    {state.kind === 'blocked' ? <p>请允许浏览器使用本地存储后重试。</p> : <>
      <p>已暂停写入。{state.candidate
        ? '可从本机副本恢复学习进度，副本可能缺少最近的修改。'
        : '未找到有效副本。可以重新开始，再从“我的”导入备份。'}书签、素材和自评保持原样。</p>
      <button className={button} onClick={()=>{
        const action = state.candidate ? '从本机副本恢复' : '重新开始';
        if (!window.confirm('将保留异常数据并'+action+'，确认继续？')) return;
        try { recover(state,DEFAULT_PROGRESS); window.location.reload(); }
        catch { setError(true); }
      }}>{state.candidate ? '从本机副本恢复' : '保留异常数据并重新开始'}</button>
      <button className={button} onClick={()=>{
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify({raw:state.raw,copy:state.copy})],{type:'application/json'}));
        a.download='学习进度异常数据.json';
        a.click();
        URL.revokeObjectURL(a.href);
      }}>下载原始数据供排查</button>
    </>}
    <button className={button} onClick={()=>window.location.reload()}>刷新重试</button>
    {error && <p role="alert">恢复失败，请检查存储空间并刷新重试。</p>}
  </main>;
}

function Workspace({initial}:{initial:typeof DEFAULT_PROGRESS}) {
  const {
    progress, saveStatus, retrySave,
    toggleTask,
    toggleChapter,
    toggleLesson,
    recordAnswer,
    removeWrongQuestion,
    toggleFavoriteQuestion,
    setFlashcardStatus,
    toggleCalcDone,
    toggleCaseDone,
    saveEssayDraft,
    addMockRecord,
    addStudyMinutes,
    toggleDarkMode,
    setExamDate,
    exportBackup,
    importBackup
  } = useStudyProgress(initial);
  useSync(importBackup);

  // Primary top navigation + focused sub-tab inside each bucket
  const [section, setSection] = useState<PrimarySection>('today');
  const [learnSub, setLearnSub] = useState<'chapters' | 'memory-core'>('chapters');
  const [practiceSub, setPracticeSub] = useState<'quiz' | 'flashcards'>('quiz');
  const [deepFilter, setDeepFilter] = useState<string | undefined>(undefined);

  // 明确导航进入章节学习时，与懒加载 ChaptersView chunk 并行拉取本章讲义 JSON（course.ts 模块缓存 Promise 自动去重；不在首页预取）。
  useEffect(() => {
    if (section !== 'learn' || learnSub !== 'chapters') return;
    const chapterId = Number(deepFilter?.split(':')[0]) || 1;
    if (chapterId >= 1 && chapterId <= 24) loadCourse(chapterId).catch(() => {});
  }, [section, learnSub, deepFilter]);

  // Unified router that keeps all 161-day study plan deep links working seamlessly!
  const navigate = (tab: AppTab | PrimarySection, filter?: string) => {
    setDeepFilter(filter);
    if (tab === 'dashboard') {
      setSection('today');
    } else if (tab === 'mine') {
      setSection('mine');
    } else if (tab === 'chapters') {
      setSection('learn');
      setLearnSub('chapters');
    } else if (tab === 'memory') {
      if (filter === 'flashcards' || filter === 'due-cards') {
        setSection('practice');
        setPracticeSub('flashcards');
      } else {
        setSection('learn');
        setLearnSub('memory-core');
      }
    } else if (tab === 'quiz') {
      setSection('practice');
      setPracticeSub('quiz');
    } else if (tab === 'calc') {
      setSection('subjective');

    } else if (tab === 'cases') {
      setSection('subjective');

    } else if (tab === 'essay') {
      setSection('subjective');

    }
    window.scrollTo(0,0);
  };

  const dk = progress.darkMode;

  useEffect(() => {
    document.body.className = dk
      ? 'bg-slate-950 text-slate-100 antialiased selection:bg-indigo-900 selection:text-indigo-100'
      : 'bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900';
  }, [dk]);

  const dueFlashcardsCount = FLASHCARDS.filter((c) => {
    const rec = (progress.flashcardSrs || {})[c.id];
    return rec && rec.nextReviewAt <= Date.now();
  }).length;
  const practiceBadge = progress.wrongQuestionIds.length + dueFlashcardsCount;

  return (
    <div className={dk ? 'dark bg-slate-950 text-slate-100 min-h-screen' : 'bg-slate-50 text-slate-900 min-h-screen'}>
      {/* Clean Single Top Navigation Bar (works identically on Desktop & Mobile!) */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          dk ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm tracking-tight leading-none">高项通关宝</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">2027 · 信息系统项目管理师</div>
            </div>
          </button>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-xl">
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSection(item.id); window.scrollTo(0,0);
                    setDeepFilter(undefined);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 min-h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'practice' && practiceBadge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-rose-700 text-white text-[10px] font-extrabold">
                      {practiceBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quiet Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className={`p-2 min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl border transition cursor-pointer ${
              dk ? 'border-slate-700 text-amber-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title={dk ? '切换浅色模式' : '切换夜间模式'}
          >
            {dk ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Area with generous breathing room */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 md:pb-12">
        {saveStatus !== 'saved' && <div role="alert" className="mb-4 p-3 rounded-lg bg-amber-100 text-amber-950">
          {saveStatus==='partial' ? '进度已保存，本机副本未更新。' :
            saveStatus==='invalid' ? '进度格式异常，已暂停保存。' : '最新进度未保存，请检查存储空间。'}
          请先导出备份，避免刷新后丢失记录。
          <button className="min-h-11 px-3 underline" onClick={exportBackup}>立即导出</button>
          <button className="min-h-11 px-3 underline" onClick={retrySave}>重试保存</button>
        </div>}
        {section==='mine' && <Profile progress={progress} navigate={navigate} backup={exportBackup} restore={importBackup}/>}
        {section==='today' && <Start progress={progress} navigate={navigate}/>}
        {section === 'today' && (
          <TodayView
            progress={progress}
            onToggleTask={toggleTask}
            onNavigate={navigate}
            onAddStudyMinutes={addStudyMinutes}
            onSetExamDate={setExamDate}
            onExportBackup={exportBackup}
            onImportBackup={importBackup}
          />
        )}

        {section === 'learn' && (
          <div className="space-y-5">
            <div className="flex items-center justify-center">
              <div className={`inline-flex p-1 rounded-xl border ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {[
                  { id: 'chapters', label: '章节学习（24章）' },
                  { id: 'memory-core', label: '49过程矩阵 · 八大绩效域 · 12原则' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setLearnSub(t.id as typeof learnSub)}
                    className={`px-4 py-1.5 min-h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                      learnSub === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {learnSub === 'chapters' ? (
              <React.Suspense fallback={<div className="py-10 text-center text-sm text-slate-500 dark:text-slate-300" role="status">加载中…</div>}>
              <ChaptersView onRecordAnswer={recordAnswer}
                progress={progress}
                initialFilter={deepFilter}
                onToggleChapter={toggleChapter}
                onToggleLesson={toggleLesson}
                onNavigate={navigate}
              />
              </React.Suspense>
            ) : (
              <MemoryView
                progress={progress}
                initialSubTab={deepFilter && deepFilter !== 'flashcards' ? deepFilter : 'matrix'}
                hideFlashcardsTab={true}
                onSetFlashcardStatus={setFlashcardStatus}
                onNavigate={navigate}
              />
            )}
          </div>
        )}

        {section === 'practice' && (
          <div className="space-y-5">
            <div className="flex items-center justify-center">
              <div className={`inline-flex flex-wrap justify-center p-1 rounded-xl border ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {[
                  { id: 'quiz', label: `刷题 / 模考${progress.wrongQuestionIds.length > 0 ? ` (错${progress.wrongQuestionIds.length})` : ''}` },
                  { id: 'flashcards', label: '高频记忆闪卡' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {setDeepFilter(undefined);setPracticeSub(t.id as typeof practiceSub)}}
                    className={`px-4 py-1.5 min-h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                      practiceSub === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {practiceSub === 'quiz' && (
              <React.Suspense fallback={<div className="py-10 text-center text-sm text-slate-500 dark:text-slate-300" role="status">加载中…</div>}>
              <QuizView
                progress={progress}
                initialFilter={deepFilter}
                onRecordAnswer={recordAnswer}
                onRemoveWrong={removeWrongQuestion}
                onToggleFavorite={toggleFavoriteQuestion}
                onAddMockRecord={addMockRecord}
                onNavigate={navigate}
              />
              </React.Suspense>
            )}
            {practiceSub === 'flashcards' && (
              <MemoryView
                progress={progress}
                initialSubTab={deepFilter==='due-cards'?'due-cards':'flashcards'}
                flashcardsOnly={true}
                onSetFlashcardStatus={setFlashcardStatus}
                onNavigate={navigate}
              />
            )}
          </div>
        )}

        {section === 'subjective' && <div className="max-w-3xl mx-auto"><Project/>
          {Object.values(progress.essayDrafts).map(d=><details className="my-4" key={d.topicId}>
            <summary>{d.title || '我的草稿'}</summary><p className="whitespace-pre-wrap">{d.content}</p></details>)}
        </div>}
      </main>

      {/* Clean Mobile Bottom Bar (Exact same 4 tabs!) */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-1.5 grid grid-cols-5 backdrop-blur ${
          dk ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        {MAIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSection(item.id); window.scrollTo(0,0);
                setDeepFilter(undefined);
              }}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                active ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
              {item.id === 'practice' && practiceBadge > 0 && (
                <span className="absolute top-0.5 right-4 w-2 h-2 rounded-full bg-rose-700" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
