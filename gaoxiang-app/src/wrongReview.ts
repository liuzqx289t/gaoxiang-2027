import type { QuizQuestion, StudyProgressState } from './types';

// P2-K05 错题与间隔复习纯辅助模块。
// 约束：① 复用现有错题本 wrongQuestionIds 与 study.ts due() 的到期口径、useStudyProgress 的复习间隔表（本模块绝不改写间隔或移出错题）；
//       ② 按“到期、仍答错、已答对待巩固”三组互斥划分，另提供 all 全部视图；三组不重不漏且计数闭合；
//       ③ 纯函数零副作用、不 import ./study 或 ./catalog（保证 prebuild 的 npm run check 在无 catalog.ts 时可独立运行）。

export type WrongGroupKey = 'due' | 'stillWrong' | 'answeredPending' | 'all';

export interface WrongGroups {
  due: QuizQuestion[];
  stillWrong: QuizQuestion[];
  answeredPending: QuizQuestion[];
  all: QuizQuestion[];
}

function stableSortByDue(items: QuizQuestion[], answered: Record<string, { due?: number }>): QuizQuestion[] {
  return items
    .map((q, i) => ({ q, i, d: answered[q.id]?.due || 0 }))
    .sort((x, y) => (x.d !== y.d ? x.d - y.d : x.i - y.i))
    .map((x) => x.q);
}

export function groupWrongQuestions(
  pool: readonly QuizQuestion[],
  progress: StudyProgressState,
  now: number = Date.now()
): WrongGroups {
  const wrongSet = new Set(progress.wrongQuestionIds || []);
  const answered = (progress.answeredQuestions || {}) as Record<string, { due?: number; correct?: boolean }>;

  // 全部错题保持题库原顺序（与原 QuizView 错题筛选一致）
  const all = pool.filter((q) => wrongSet.has(q.id));

  // 到期口径与 src/study.ts due() 对错题集合完全一致：有 due 看 due <= now，无 due 但在错题本中也算到期（排序键 0 最前）
  const dueItems = all.filter((q) => {
    const d = answered[q.id]?.due;
    return d ? d <= now : true;
  });
  const due = stableSortByDue(dueItems, answered);

  // 剩余未到期错题（a.due > now 必存在 a 记录）：最近答对 correct===true 归“已答对待巩固”，其余归“仍答错”，保证互补无遗漏
  const dueIdSet = new Set(due.map((q) => q.id));
  const rest = all.filter((q) => !dueIdSet.has(q.id));
  const stillWrong = stableSortByDue(rest.filter((q) => !(answered[q.id]?.correct === true)), answered);
  const answeredPending = stableSortByDue(rest.filter((q) => answered[q.id]?.correct === true), answered);

  return { due, stillWrong, answeredPending, all };
}

export function filterWrongByGroup(groups: WrongGroups, key: WrongGroupKey): QuizQuestion[] {
  if (key === 'due') return groups.due;
  if (key === 'stillWrong') return groups.stillWrong;
  if (key === 'answeredPending') return groups.answeredPending;
  return groups.all;
}

// 查找目标题下标：找不到（如已被手动移出）或非列表空时回退 0；空列表也安全返回 0
export function findQuestionIndex(items: readonly QuizQuestion[], preferId?: string): number {
  if (!items.length) return 0;
  if (!preferId) return 0;
  const idx = items.findIndex((q) => q.id === preferId);
  return idx >= 0 ? idx : 0;
}

export interface WrongReturnTarget {
  group: WrongGroupKey;
  index: number;
}

// 返回目标解析：优先回原分组定位原题；若该题因重答后跨组迁移不在原分组，自动在其它分组找到它并定位；
// 仅当整个错题本都不含该题（如已手动移出）时才回退到原分组第 1 题。
export function resolveWrongReturnTarget(
  groups: WrongGroups,
  point: { questionId: string; group: WrongGroupKey }
): WrongReturnTarget {
  const origList = filterWrongByGroup(groups, point.group);
  const origIdx = origList.findIndex((q) => q.id === point.questionId);
  if (origIdx >= 0) return { group: point.group, index: origIdx };
  for (const g of ['due', 'stillWrong', 'answeredPending'] as WrongGroupKey[]) {
    if (g === point.group) continue;
    const l = filterWrongByGroup(groups, g);
    const idx = l.findIndex((q) => q.id === point.questionId);
    if (idx >= 0) return { group: g, index: idx };
  }
  return { group: point.group, index: 0 };
}

// 是否可回看对应中文正文精讲：仅第 1–24 章有中文精讲；第 25 章专业英语无正文精讲（返回 false，不生成跳转）
export function canReviewLesson(q: QuizQuestion): boolean {
  return q.chapterId >= 1 && q.chapterId <= 24;
}

// 与 QuizView 原有精讲跳转参数一致：'<chapterId>:<section-1 的数组下标>'
export function lessonFilterFor(q: QuizQuestion): string {
  return q.chapterId + ':' + Math.max(0, (q.section || 1) - 1);
}

export const WRONG_RETURN_KEY = 'gx-wrong-return';

export interface WrongReturnPoint {
  questionId: string;
  group: WrongGroupKey;
  savedAt: number;
}

export function isWrongGroupKey(v: unknown): v is WrongGroupKey {
  return v === 'due' || v === 'stillWrong' || v === 'answeredPending' || v === 'all';
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function saveWrongReturnPoint(storage: StorageLike, point: WrongReturnPoint): void {
  try {
    storage.setItem(WRONG_RETURN_KEY, JSON.stringify(point));
  } catch {
    // 隐私模式或配额异常时静默降级（精讲跳转本身仍正常执行）
  }
}

// 一次性消费返回点：读取后立即删除；损坏 JSON、非法分组或超过 maxAgeMs（默认 2 小时）均返回 null 并清理
export function consumeWrongReturnPoint(
  storage: StorageLike,
  maxAgeMs: number = 2 * 60 * 60 * 1000,
  now: number = Date.now()
): WrongReturnPoint | null {
  try {
    const raw = storage.getItem(WRONG_RETURN_KEY);
    if (!raw) return null;
    storage.removeItem(WRONG_RETURN_KEY);
    const p = JSON.parse(raw) as Partial<WrongReturnPoint> | null;
    if (!p || typeof p.questionId !== 'string' || !p.questionId) return null;
    if (!isWrongGroupKey(p.group)) return null;
    if (typeof p.savedAt !== 'number' || !Number.isFinite(p.savedAt)) return null;
    if (now - p.savedAt > maxAgeMs || now - p.savedAt < -60000) return null;
    return { questionId: p.questionId, group: p.group, savedAt: p.savedAt };
  } catch {
    try { storage.removeItem(WRONG_RETURN_KEY); } catch {}
    return null;
  }
}
