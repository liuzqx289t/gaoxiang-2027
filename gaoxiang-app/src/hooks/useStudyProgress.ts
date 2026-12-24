import { useState, useEffect, useCallback } from 'react';
import type { StudyProgressState, MockExamRecord } from '../types';

const STORAGE_KEY = 'gaoxiang_2027_progress_v1';

const getTodayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const DEFAULT_PROGRESS: StudyProgressState = {
  startDate: '2026-12-09',
  examDate: '2027-05-22',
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

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PROGRESS, ...parsed };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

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
      const wrongSet = new Set(prev.wrongQuestionIds);
      if (!correct) {
        wrongSet.add(questionId);
      }
      return {
        ...prev,
        answeredQuestions: {
          ...prev.answeredQuestions,
          [questionId]: { selected, correct }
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

  const saveLessonNote = useCallback((lessonId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      lessonNotes: { ...(prev.lessonNotes || {}), [lessonId]: note }
    }));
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

  const toggleDarkMode = useCallback(() => {
    setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setExamDate = useCallback((examDate: string) => {
    setProgress((prev) => ({ ...prev, examDate }));
  }, []);

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `高项通关宝-学习进度备份-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [progress]);

  const importBackup = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (typeof parsed !== 'object' || !parsed) return false;
      setProgress({ ...DEFAULT_PROGRESS, ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    toggleTask,
    toggleChapter,
    toggleLesson,
    saveLessonNote,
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
    importBackup,
    resetProgress
  };
}
