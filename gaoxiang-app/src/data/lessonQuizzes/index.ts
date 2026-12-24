import type { LessonMiniQuiz } from '../../types';
import { EXTRA_LESSON_QUIZZES_PART_1 } from './part1';
import { EXTRA_LESSON_QUIZZES_PART_2 } from './part2';
import { EXTRA_LESSON_QUIZZES_PART_3 } from './part3';
import { EXTRA_LESSON_QUIZZES_PART_4 } from './part4';

// 全24章 85小节的扩展随堂练习题库（与原有每节1道随堂自测合并，覆盖每节全部核心考点）
export const EXTRA_LESSON_QUIZZES: Record<string, LessonMiniQuiz[]> = {
  ...EXTRA_LESSON_QUIZZES_PART_1,
  ...EXTRA_LESSON_QUIZZES_PART_2,
  ...EXTRA_LESSON_QUIZZES_PART_3,
  ...EXTRA_LESSON_QUIZZES_PART_4
};
