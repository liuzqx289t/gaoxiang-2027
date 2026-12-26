import type { ChapterLessonSection, LessonMiniQuiz } from '../../types';
import { LESSONS_PART_1 } from './part1';
import { LESSONS_PART_2 } from './part2';
import { LESSONS_PART_3 } from './part3';
import { LESSONS_PART_4 } from './part4';


const RAW_LESSONS: Record<number, ChapterLessonSection[]> = {
  ...LESSONS_PART_1,
  ...LESSONS_PART_2,
  ...LESSONS_PART_3,
  ...LESSONS_PART_4
};

function mergeSectionQuizzes(section: ChapterLessonSection): ChapterLessonSection {
  return {...section,miniQuizzes:[]};
}

export const CHAPTER_LESSONS: Record<number, ChapterLessonSection[]> = Object.fromEntries(
  Object.entries(RAW_LESSONS).map(([chId, sections]) => [
    Number(chId),
    sections.map(mergeSectionQuizzes)
  ])
);

export const TOTAL_LESSON_COUNT = Object.values(CHAPTER_LESSONS).reduce(
  (sum, list) => sum + list.length,
  0
);

export const TOTAL_LESSON_QUIZ_COUNT = Object.values(CHAPTER_LESSONS).reduce(
  (sum, list) => sum + list.reduce((s, les) => s + (les.miniQuizzes?.length || 0), 0),
  0
);
