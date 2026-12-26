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
import { useStudyProgress } from './hooks/useStudyProgress';
import { TodayView } from './components/TodayView';
import { ChaptersView } from './components/ChaptersView';
import { MemoryView } from './components/MemoryView';
import { QuizView } from './components/QuizView';
import { CalcLabView } from './components/CalcLabView';
import { CasesView } from './components/CasesView';
import { EssayView } from './components/EssayView';
import { FLASHCARDS } from './data/flashcards';
import type { AppTab } from './types';

import {Start,Profile,Project} from './components/StudyTools';
type PrimarySection = 'mine' | 'today' | 'learn' | 'practice' | 'subjective';

const MAIN_NAV: { id: PrimarySection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: '首页', icon: CalendarCheck },
  { id: 'learn', label: '学习', icon: BookOpen },
  { id: 'practice', label: '刷题', icon: ListChecks },
  { id: 'subjective', label: '实战', icon: FileEdit },
  { id:'mine',label:'我的',icon:UserRound }
];

export default function App() {
  const {
    progress,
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
  } = useStudyProgress();
  useSync(importBackup);

  // Primary top navigation + focused sub-tab inside each bucket
  const [section, setSection] = useState<PrimarySection>('today');
  const [learnSub, setLearnSub] = useState<'chapters' | 'memory-core'>('chapters');
  const [practiceSub, setPracticeSub] = useState<'quiz' | 'flashcards'>('quiz');
  const [subjectiveSub, setSubjectiveSub] = useState<'project' | 'calc' | 'cases' | 'essay'>('calc');
  const [deepFilter, setDeepFilter] = useState<string | undefined>(undefined);

  // Unified router that keeps all 161-day study plan deep links working seamlessly!
  const navigate = (tab: AppTab, filter?: string) => {
    setDeepFilter(filter);
    if (tab === 'dashboard') {
      setSection('today');
    } else if (tab === 'chapters') {
      setSection('learn');
      setLearnSub('chapters');
    } else if (tab === 'memory') {
      if (filter === 'flashcards') {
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
      setSubjectiveSub('calc');
    } else if (tab === 'cases') {
      setSection('subjective');
      setSubjectiveSub('cases');
    } else if (tab === 'essay') {
      setSection('subjective');
      setSubjectiveSub('essay');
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
            onClick={() => setSection('today')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm tracking-tight leading-none">高项通关宝</div>
              <div className="text-[10px] text-slate-400 mt-0.5">2027 · 零基础每日2小时</div>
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
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'practice' && practiceBadge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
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
            className={`p-2 rounded-xl border transition cursor-pointer ${
              dk ? 'border-slate-700 text-amber-300 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
            title={dk ? '切换浅色模式' : '切换夜间模式'}
          >
            {dk ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Area with generous breathing room */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 md:pb-12">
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
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      learnSub === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {learnSub === 'chapters' ? (
              <ChaptersView
                progress={progress}
                initialFilter={deepFilter}
                onToggleChapter={toggleChapter}
                onToggleLesson={toggleLesson}
                onNavigate={navigate}
              />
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
                    onClick={() => setPracticeSub(t.id as typeof practiceSub)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      practiceSub === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {practiceSub === 'quiz' && (
              <QuizView
                progress={progress}
                initialFilter={deepFilter}
                onRecordAnswer={recordAnswer}
                onRemoveWrong={removeWrongQuestion}
                onToggleFavorite={toggleFavoriteQuestion}
                onAddMockRecord={addMockRecord}
                onNavigate={navigate}
              />
            )}
            {practiceSub === 'flashcards' && (
              <MemoryView
                progress={progress}
                initialSubTab="flashcards"
                flashcardsOnly={true}
                onSetFlashcardStatus={setFlashcardStatus}
                onNavigate={navigate}
              />
            )}
          </div>
        )}

        {section === 'subjective' && (
          <div className="space-y-5">
            <div className="flex items-center justify-center">
              <div className={`inline-flex flex-wrap justify-center p-1 rounded-xl border ${dk ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {[
                  { id: 'calc', label: '计算训练' },
                  { id: 'cases', label: '案例训练' },
                  { id: 'essay', label: '论文写作' },{id:'project',label:'项目素材'}
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSubjectiveSub(t.id as typeof subjectiveSub)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      subjectiveSub === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {subjectiveSub === 'project' && <Project/>}
            {subjectiveSub === 'calc' && (
              <CalcLabView
                progress={progress}
                initialSubTab={deepFilter}
                onToggleCalcDone={toggleCalcDone}
              />
            )}
            {subjectiveSub === 'cases' && (
              <CasesView
                progress={progress}
                initialFilter={deepFilter}
                onToggleCaseDone={toggleCaseDone}
              />
            )}
            {subjectiveSub === 'essay' && (
              <EssayView
                progress={progress}
                initialSubTab={deepFilter}
                onSaveDraft={saveEssayDraft}
              />
            )}
          </div>
        )}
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
                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
              {item.id === 'practice' && practiceBadge > 0 && (
                <span className="absolute top-0.5 right-4 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
