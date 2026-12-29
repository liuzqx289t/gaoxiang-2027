import {store as localStorage} from '../account/store';
import {planStart,estimatedExamStart} from '../dailyPlan';
import { useState, useEffect, useCallback } from 'react';
import type { StudyProgressState, MockExamRecord } from '../types';
import { STORAGE_KEY, persist, migrateCards } from "../progressStorage";

import {commitImport} from '../storageSafety';
import {snapshot,validate,keys,validExtra} from '../study';
import {QUESTION_INDEX} from '../data/questionIndex';
const live=new Set(QUESTION_INDEX.map(q=>q.id));
function currentBank(p:StudyProgressState):StudyProgressState{
  return {...p,darkMode:false,answeredQuestions:Object.fromEntries(Object.entries(p.answeredQuestions).filter(([id])=>live.has(id))),
    wrongQuestionIds:p.wrongQuestionIds.filter(id=>live.has(id)),favoriteQuestionIds:p.favoriteQuestionIds.filter(id=>live.has(id)),
    completedCaseIds:p.completedCaseIds,completedCalcIds:p.completedCalcIds};
}

const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const DEFAULT_PROGRESS: StudyProgressState = {
  startDate: planStart,
  examDate: estimatedExamStart,
  completedTaskIds: [],
  completedChapterIds: [],
  completedLessonIds: [],
  lessonNotes: {},
  answeredQuestions: {},
  wrongQuestionIds: [],
  favoriteQuestionIds: [],
  flashcardMastery: {},
  flashcardSrs: {},
  completedCalcIds: [],
  completedCaseIds: [],
  essayDrafts: {},
  mockRecords: [],
  studyMinutesLog: {},
  darkMode: false
};

export function useStudyProgress(initial: StudyProgressState) {
  const [progress, setProgress] = useState(() => currentBank(initial));
  const [saveStatus, setSaveStatus] = useState<ReturnType<typeof persist>>('saved');
  const retrySave = useCallback(() => setSaveStatus(persist(progress)), [progress]);
  useEffect(retrySave, [retrySave]);

  useEffect(()=>{
    const apply=(event:Event)=>setProgress(currentBank((event as CustomEvent).detail));
    window.addEventListener('gx-account-update',apply);
    return ()=>window.removeEventListener('gx-account-update',apply);
  },[]);

  const toggleTask = useCallback((taskId: string, minutes = 30) => {
    const today = getTodayStr();
    setProgress((prev) => {
      const exists = prev.completedTaskIds.includes(taskId);
      const completedTaskIds = exists
        ? prev.completedTaskIds.filter((id) => id !== taskId)
        : [...prev.completedTaskIds, taskId];
      const prevMin = prev.studyMinutesLog[today] || 0;
      const nextMin = Math.max(0, prevMin + (exists ? -minutes : minutes));
      return {
        ...prev,
        completedTaskIds,
        studyMinutesLog: { ...prev.studyMinutesLog, [today]: nextMin }
      };
    });
  }, []);

  const toggleChapter = useCallback((chapterId: number) => {
    setProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chapterId);
      return {
        ...prev,
        completedChapterIds: exists
          ? prev.completedChapterIds.filter((id) => id !== chapterId)
          : [...prev.completedChapterIds, chapterId]
      };
    });
  }, []);

  const toggleLesson = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const list = prev.completedLessonIds || [];
      const exists = list.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? list.filter((id) => id !== lessonId)
          : [...list, lessonId]
      };
    });
  }, []);

  const recordAnswer = useCallback((questionId: string, selected: number, correct: boolean) => {
    setProgress((prev) => {
      const old=prev.answeredQuestions[questionId];
      const streak=correct?Math.min(5,(old?.streak||0)+1):0;
      const due=Date.now()+86400000*[1,1,3,7,14,30][streak];
      const wrongSet = new Set(prev.wrongQuestionIds);
      if (!correct) {
        wrongSet.add(questionId);
      }
      return {
        ...prev,
        answeredQuestions: {
          ...prev.answeredQuestions,
          [questionId]: { selected, correct, due, streak, attempts:(old?.attempts||0)+1 }
        },
        wrongQuestionIds: Array.from(wrongSet)
      };
    });
  }, []);

  const removeWrongQuestion = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId)
    }));
  }, []);

  const toggleFavoriteQuestion = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.favoriteQuestionIds.includes(questionId);
      return {
        ...prev,
        favoriteQuestionIds: exists
          ? prev.favoriteQuestionIds.filter((id) => id !== questionId)
          : [...prev.favoriteQuestionIds, questionId]
      };
    });
  }, []);

  const setFlashcardStatus = useCallback((cardId: string, status: 'mastered' | 'fuzzy' | 'hard') => {
    const now = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;
    setProgress((prev) => {
      const existing = (prev.flashcardSrs || {})[cardId] || {
        nextReviewAt: now,
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        lastStatus: 'hard' as const
      };
      let nextIntervalDays = 1;
      let nextEase = existing.ease;
      let nextReps = existing.reps;
      let nextReviewAt = now;

      if (status === 'hard') {
        nextReps = 0;
        nextIntervalDays = 0;
        nextEase = Math.max(1.3, existing.ease - 0.2);
        nextReviewAt = now + 10 * 60 * 1000; // 10分钟后立即复现
      } else if (status === 'fuzzy') {
        nextReps = Math.max(1, existing.reps);
        nextIntervalDays = 1;
        nextEase = Math.max(1.3, existing.ease - 0.08);
        nextReviewAt = now + 1 * DAY_MS; // 1天后复现
      } else {
        // SM-2 经典艾宾浩斯递增序列: 1天 → 3天 → 7天 → 15天 → 30天+
        nextReps = existing.reps + 1;
        if (nextReps === 1) nextIntervalDays = 1;
        else if (nextReps === 2) nextIntervalDays = 3;
        else if (nextReps === 3) nextIntervalDays = 7;
        else nextIntervalDays = Math.min(45, Math.round(existing.intervalDays * nextEase));
        nextEase = Math.min(3.0, existing.ease + 0.1);
        nextReviewAt = now + nextIntervalDays * DAY_MS;
      }

      return {
        ...prev,
        flashcardMastery: { ...prev.flashcardMastery, [cardId]: status },
        flashcardSrs: {
          ...(prev.flashcardSrs || {}),
          [cardId]: {
            nextReviewAt,
            intervalDays: nextIntervalDays,
            ease: Number(nextEase.toFixed(2)),
            reps: nextReps,
            lastStatus: status
          }
        }
      };
    });
  }, []);

  const toggleCalcDone = useCallback((calcId: string) => {
    setProgress((prev) => {
      const exists = prev.completedCalcIds.includes(calcId);
      return {
        ...prev,
        completedCalcIds: exists
          ? prev.completedCalcIds.filter((id) => id !== calcId)
          : [...prev.completedCalcIds, calcId]
      };
    });
  }, []);

  const toggleCaseDone = useCallback((caseId: string) => {
    setProgress((prev) => {
      const exists = prev.completedCaseIds.includes(caseId);
      return {
        ...prev,
        completedCaseIds: exists
          ? prev.completedCaseIds.filter((id) => id !== caseId)
          : [...prev.completedCaseIds, caseId]
      };
    });
  }, []);

  const saveEssayDraft = useCallback((topicId: string, title: string, content: string) => {
    const cleanLen = content.replace(/\s+/g, '').length;
    setProgress((prev) => ({
      ...prev,
      essayDrafts: {
        ...prev.essayDrafts,
        [topicId]: {
          topicId,
          title,
          content,
          updatedAt: new Date().toLocaleString('zh-CN'),
          wordCount: cleanLen
        }
      }
    }));
  }, []);

  const addMockRecord = useCallback((record: MockExamRecord) => {
    setProgress((prev) => ({
      ...prev,
      mockRecords: [record, ...prev.mockRecords].slice(0, 30)
    }));
  }, []);

  const addStudyMinutes = useCallback((minutes: number) => {
    const today = getTodayStr();
    setProgress((prev) => ({
      ...prev,
      studyMinutesLog: {
        ...prev.studyMinutesLog,
        [today]: (prev.studyMinutesLog[today] || 0) + minutes
      }
    }));
  }, []);

  const setExamDate = useCallback((examDate: string) => {
    setProgress((prev) => ({ ...prev, examDate }));
  }, []);

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(snapshot(progress), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `高项通关宝-学习进度备份-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [progress]);

  const importBackup = useCallback((jsonText: string): boolean => {
    try {
      const parsed = migrateCards(JSON.parse(jsonText));
      if (!validate(parsed) || (parsed.version!==undefined && parsed.version!==2)) return false;
      const {extras,version,...rest}=parsed;
      if(version===2 && (!extras || !keys.every(k=>Object.hasOwn(extras,k) && validExtra(k,extras[k])))) return false;
      if(!window.confirm('将覆盖本机学习记录。恢复前会保留一份本机快照，是否继续？'))return false;
      const before=snapshot(progress);
      const next=currentBank(rest);
      const raw=JSON.stringify(next);
      commitImport(()=>{
        localStorage.setItem(STORAGE_KEY+'_previous',JSON.stringify(before));
        if(version===2) for(const key of keys) {
          if(extras[key]===null) localStorage.removeItem(key);
          else localStorage.setItem(key,JSON.stringify(extras[key]));
        }
        localStorage.setItem(STORAGE_KEY,raw);
        localStorage.setItem(STORAGE_KEY+'_mirror',raw);
      });
      setProgress(next);
      return true;
    } catch {
      return false;
    }
  }, [progress]);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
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
    setExamDate,
    exportBackup,
    importBackup,
    resetProgress
  };
}
