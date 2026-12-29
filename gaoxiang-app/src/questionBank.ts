import type {QuizQuestion} from './types';

let bankPromise: Promise<QuizQuestion[]> | null = null;

// 按需加载完整题库（刷题页、搜索深链或接近/明确加载本节习题时调用）。
// 并发调用共享同一 Promise；失败时清空缓存，后续点击重试可重新拉取，不做首页闲时/定时预取。
export function loadQuestionBank(): Promise<QuizQuestion[]> {
  if (!bankPromise) {
    bankPromise = import('./data/questions')
      .then((m) => m.QUIZ_QUESTIONS)
      .catch((err) => {
        bankPromise = null;
        throw err;
      });
  }
  return bankPromise;
}
