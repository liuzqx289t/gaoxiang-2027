import type { QuizQuestion, StudyProgressState } from './types';

// P2-K04 智能推题纯选题模块。
// 约束：① 按“到期、薄弱、已学小节未答题”优先级分配，最多 max（默认 25）项，题源不足时可用其它未答题补足并说明；
//       ② 不读取也不生成“高频真题/高频标签”（H-04 边界，全部 difficulty 视为无差别）；
//       ③ 纯函数、零副作用、不修改入参 progress/pool，不影响模考；
//       ④ 不依赖 ./study 或 ./catalog（因为 CI 的 npm run check 在 prebuild 生成 catalog.ts 之前执行）。
// 到期判定口径与 src/study.ts 的 due() 保持一致：有 due 看 due <= now，无 due 看是否在错题本，排序键为 (due || 0)。

export type SmartSource = 'due' | 'weak' | 'learned-unanswered' | 'unanswered-fill';

export interface SmartPracticeSummary {
  due: number;
  weak: number;
  learnedUnanswered: number;
  unansweredFill: number;
  total: number;
  max: number;
  capped: boolean;
}

export interface SmartPracticePlan {
  items: QuizQuestion[];
  summary: SmartPracticeSummary;
  sourceById: Record<string, SmartSource>;
  reasonById: Record<string, string>;
  note: string;
}

export interface SmartPracticeOptions {
  max?: number;
  now?: number;
}

// 已学小节判断：小节 lesson.id 为 ch{chapterId}-s{section}（与 learningStats.ts sections 键一致）；
// 整章被标记完成（completedChapterIds 含该章）时，该章下各小节一并视为已学；英语 chapterId=25 无中文小节进度不参与此来源。
export function isLearnedSection(q: QuizQuestion, progress: StudyProgressState): boolean {
  if (q.chapterId < 1 || q.chapterId > 24 || !(q.section >= 1)) return false;
  const lessonId = 'ch' + q.chapterId + '-s' + q.section;
  const doneLessons = progress.completedLessonIds || [];
  const doneChapters = progress.completedChapterIds || [];
  return doneLessons.includes(lessonId) || doneChapters.includes(q.chapterId);
}

// 稳定地把同一双空材料（同 image 且带 blank）的多个已入选作答项聚拢相邻，不改变选中集合与总数，也不强拉未入选的另一空。
export function groupDualBlanksStable(items: QuizQuestion[]): QuizQuestion[] {
  const perImage = new Map<string, QuizQuestion[]>();
  for (const q of items) {
    if (!q.blank) continue;
    const arr = perImage.get(q.image) || [];
    arr.push(q);
    perImage.set(q.image, arr);
  }
  const emitted = new Set<string>();
  const out: QuizQuestion[] = [];
  for (const q of items) {
    if (!q.blank) {
      out.push(q);
      continue;
    }
    const group = perImage.get(q.image) || [];
    if (group.length <= 1) {
      out.push(q);
      continue;
    }
    if (emitted.has(q.image)) continue;
    emitted.add(q.image);
    for (const member of group) out.push(member);
  }
  return out;
}

export function pickSmartPractice(
  pool: readonly QuizQuestion[],
  progress: StudyProgressState,
  options: SmartPracticeOptions = {}
): SmartPracticePlan {
  const rawMax = options.max === undefined ? 25 : options.max;
  const max = Number.isFinite(rawMax) ? Math.max(0, Math.floor(rawMax)) : 25;
  const now = options.now === undefined ? Date.now() : options.now;

  const answered = progress.answeredQuestions || {};
  const wrongIds = progress.wrongQuestionIds || [];
  const wrongSet = new Set(wrongIds);

  // 1) 到期池：口径同 study.ts due()
  const duePool = pool
    .filter((q) => {
      const a = answered[q.id];
      return a?.due ? a.due <= now : wrongSet.has(q.id);
    })
    .map((q, i) => ({ q, i }))
    .sort((x, y) => {
      const ax = answered[x.q.id];
      const ay = answered[y.q.id];
      const dx = ax?.due || 0;
      const dy = ay?.due || 0;
      return dx !== dy ? dx - dy : x.i - y.i;
    })
    .map((x) => x.q);

  // 2) 薄弱池：错题本收录 或 最近一次作答答错（不读 difficulty、不标高频）
  const isWeak = (q: QuizQuestion) => {
    const a = answered[q.id];
    return wrongSet.has(q.id) || !!(a && !a.correct);
  };
  const weakPool = pool
    .filter(isWeak)
    .map((q, i) => ({ q, i }))
    .sort((x, y) => {
      const xBoth = wrongSet.has(x.q.id) && answered[x.q.id] ? 1 : 0;
      const yBoth = wrongSet.has(y.q.id) && answered[y.q.id] ? 1 : 0;
      if (xBoth !== yBoth) return yBoth - xBoth;
      const xs = answered[x.q.id]?.streak ?? 0;
      const ys = answered[y.q.id]?.streak ?? 0;
      return xs !== ys ? xs - ys : x.i - y.i;
    })
    .map((x) => x.q);

  // 3) 已学小节未答池
  const learnedUnansweredPool = pool.filter((q) => !answered[q.id] && isLearnedSection(q, progress));

  // 4) 未答补充池（题源不足时兜底，不硬凑已答对非薄弱题）
  const unansweredPool = pool.filter((q) => !answered[q.id]);

  const items: QuizQuestion[] = [];
  const sourceById: Record<string, SmartSource> = {};
  const reasonById: Record<string, string> = {};
  const seen = new Set<string>();
  const counts = { due: 0, weak: 0, learnedUnanswered: 0, unansweredFill: 0 };

  const pushFrom = (list: QuizQuestion[], source: SmartSource, makeReason: (q: QuizQuestion) => string) => {
    for (const q of list) {
      if (items.length >= max) break;
      if (seen.has(q.id)) continue; // 严格按作答项 id 去重（跨类别只进最高优先级一次）
      seen.add(q.id);
      items.push(q);
      sourceById[q.id] = source;
      reasonById[q.id] = makeReason(q);
      if (source === 'due') counts.due++;
      else if (source === 'weak') counts.weak++;
      else if (source === 'learned-unanswered') counts.learnedUnanswered++;
      else counts.unansweredFill++;
    }
  };

  pushFrom(duePool, 'due', (q) => {
    const a = answered[q.id];
    if (a?.due) return '到期复习（已到复习时间）';
    return '到期复习（错题本中待复习项）';
  });
  pushFrom(weakPool, 'weak', (q) => {
    const inWrong = wrongSet.has(q.id);
    const lastWrong = !!(answered[q.id] && !answered[q.id].correct);
    if (inWrong && lastWrong) return '薄弱巩固（错题本收录且最近答错）';
    if (inWrong) return '薄弱巩固（在错题本中）';
    return '薄弱巩固（最近作答答错）';
  });
  pushFrom(learnedUnansweredPool, 'learned-unanswered', (q) =>
    `已学小节未练（第 ${q.chapterId}.${q.section} 节已学，本项尚未作答）`
  );
  pushFrom(unansweredPool, 'unanswered-fill', (q) =>
    `未答补充（到期/薄弱/已学小节未答合计不足 ${max} 项，补充其它未作答题）`
  );

  const ordered = groupDualBlanksStable(items);
  const total = ordered.length;

  let note: string;
  if (total === 0) {
    note = '当前无到期、薄弱、已学小节未练或其它未答题可推荐（题目均已答过且暂无复习到期/薄弱项）。可前往错题本、收藏夹或模拟考复盘。';
  } else if (counts.unansweredFill > 0) {
    note = counts.due + counts.weak + counts.learnedUnanswered === 0
      ? '当前暂无到期、薄弱或已学小节未练候选，已按题库顺序补充其它未作答题供练习。'
      : '到期/薄弱/已学小节未答候选不足，已用其它未作答题补足至上限内。';
  } else {
    note = '本次推荐均来自到期复习、薄弱巩固与已学小节未练三类候选。';
  }

  const candidateIds = new Set<string>();
  for (const q of duePool) candidateIds.add(q.id);
  for (const q of weakPool) candidateIds.add(q.id);
  for (const q of unansweredPool) candidateIds.add(q.id);

  return {
    items: ordered,
    summary: {
      due: counts.due,
      weak: counts.weak,
      learnedUnanswered: counts.learnedUnanswered,
      unansweredFill: counts.unansweredFill,
      total,
      max,
      capped: candidateIds.size > total,
    },
    sourceById,
    reasonById,
    note,
  };
}
