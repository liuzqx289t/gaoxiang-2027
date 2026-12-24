import type { QuizQuestion } from '../types';
import { QUESTIONS_2025_2026 } from './questions/real2025_2026';
import { QUESTIONS_2023_11_2024 } from './questions/real2023_11_2024';
import { QUESTIONS_2023_05 } from './questions/real2023_05';
import { QUESTIONS_CLASSIC_21_22 } from './questions/realClassic2021_2022';
import { QUESTIONS_CORE_HIGH_FREQ } from './questions/coreHighFreq';

const SESSION_ORDER: Record<string, number> = {
  '2026上': 1,
  '2025上': 2,
  '2024上': 3,
  '2023下': 4,
  '2023上': 5,
  '2021-2022': 6,
  '高频同源': 7
};

const ALL_RAW: QuizQuestion[] = [
  ...QUESTIONS_2025_2026,
  ...QUESTIONS_2023_11_2024,
  ...QUESTIONS_2023_05,
  ...QUESTIONS_CLASSIC_21_22,
  ...QUESTIONS_CORE_HIGH_FREQ
];

// 按最新真题优先排序：2026上 → 2025上 → 2024上 → 2023下 → 2023上 → 2021-2022经典真题 → 高频真题同源
export const QUIZ_QUESTIONS: QuizQuestion[] = [...ALL_RAW].sort(
  (a, b) => (SESSION_ORDER[a.examSession || '高频同源'] ?? 99) - (SESSION_ORDER[b.examSession || '高频同源'] ?? 99)
);
