import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

// P2-K04 本单测试脚本：验证智能推题按“到期、薄弱、已学小节未答题”分配、最多 25 项、推荐理由完整，
// 以及零进度、题量不足、全部答过、双空、去重、不擅定高频标签、不影响模考等约束（CI 纯 Node 运行，无浏览器依赖）。
// 打包为 CJS 临时文件以避免 data: URL 的 require 限制，用后删除；不依赖 catalog.ts（可在 prebuild check 阶段直接运行）。
const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheDir, { recursive: true });
const tmpCjs = path.join(cacheDir, `k04-smart-check-${process.pid}.cjs`);
let m;
try {
  const bundle = await build({
    stdin: {
      contents: `
        export { pickSmartPractice, isLearnedSection, groupDualBlanksStable } from './src/smartPractice';
        export { QUIZ_QUESTIONS } from './src/data/questions';
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    write: false,
  });
  writeFileSync(tmpCjs, bundle.outputFiles[0].contents);
  const req = createRequire(path.join(process.cwd(), 'package.json'));
  m = req(tmpCjs);
} finally {
  try { unlinkSync(tmpCjs); } catch {}
}

const Q = m.QUIZ_QUESTIONS;
assert.equal(Q.length, 2705, '题库总量应为 2705 未变');

const NOW = 1700000000000; // 固定时间戳保证测试完全确定性
const DAY = 86400000;

function baseProgress(over = {}) {
  return {
    startDate: '2026-12-09', examDate: '2027-05-22',
    completedTaskIds: [], completedChapterIds: [], completedLessonIds: [],
    lessonNotes: {}, answeredQuestions: {}, wrongQuestionIds: [], favoriteQuestionIds: [],
    flashcardMastery: {}, flashcardSrs: {}, completedCalcIds: [], completedCaseIds: [],
    essayDrafts: {}, mockRecords: [], studyMinutesLog: {}, darkMode: false,
    ...over,
  };
}
function ans(q, selected, correct, due, streak = correct ? 1 : 0, attempts = 1) {
  return { selected, correct, due, streak, attempts };
}
function assertCommonInvariants(plan, pool) {
  assert.ok(Array.isArray(plan.items), 'items 必须为数组');
  assert.ok(plan.items.length <= plan.summary.max, '返回数不得超过 max');
  assert.equal(plan.summary.total, plan.items.length, 'summary.total 必须等于 items.length');
  const sum = plan.summary.due + plan.summary.weak + plan.summary.learnedUnanswered + plan.summary.unansweredFill;
  assert.equal(sum, plan.items.length, 'summary 各来源计数之和必须等于实际推荐数');
  const ids = plan.items.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length, '推荐结果按题目 id 严格去重');
  const poolIds = new Set(pool.map(q => q.id));
  for (const id of ids) assert.ok(poolIds.has(id), '推荐题必须来自传入题库池: ' + id);
  for (const q of plan.items) {
    assert.ok(typeof plan.reasonById[q.id] === 'string' && plan.reasonById[q.id].length >= 4, '每题必须有非空具体推荐理由: ' + q.id);
    assert.ok(!plan.reasonById[q.id].includes('高频'), '推荐理由不得包含高频标签字样: ' + q.id);
    assert.ok(['due', 'weak', 'learned-unanswered', 'unanswered-fill'].includes(plan.sourceById[q.id]), '来源分类必须合法: ' + q.id);
  }
  assert.equal(Object.keys(plan.reasonById).length, plan.items.length, 'reasonById 键数应与推荐项一一对应');
  assert.ok(typeof plan.note === 'string' && plan.note.length >= 8, 'plan.note 必须给出整体说明');
  assert.ok(!plan.note.includes('高频'), '整体说明不得出现高频标签字样');
}

// 1. 零进度
{
  const p = baseProgress();
  const before = JSON.stringify(p);
  const plan = m.pickSmartPractice(Q, p, { now: NOW });
  assertCommonInvariants(plan, Q);
  assert.equal(plan.items.length, 25, '零进度应通过未答补充给出 25 项可练题');
  assert.equal(plan.summary.unansweredFill, 25);
  assert.equal(plan.summary.due + plan.summary.weak + plan.summary.learnedUnanswered, 0);
  assert.deepEqual(plan.items.map(q => q.id), Q.slice(0, 25).map(q => q.id));
  assert.ok(plan.note.includes('未作答题'), '零进度说明应解释来自未答补充');
  assert.equal(JSON.stringify(p), before, '调用不得修改入参 progress');
}

// 2. 上限 25 与自定义 max、capped 精确性
{
  const batch = Q.slice(0, 80);
  const answeredQuestions = {};
  for (const q of batch) answeredQuestions[q.id] = ans(q, 0, true, NOW - 1000, 1);
  const plan = m.pickSmartPractice(Q, baseProgress({ answeredQuestions }), { now: NOW });
  assertCommonInvariants(plan, Q);
  assert.equal(plan.items.length, 25);
  assert.equal(plan.summary.due, 25);
  assert.equal(plan.summary.capped, true, '80 道到期题取 25 应标记 capped=true');
  const p10 = m.pickSmartPractice(Q, baseProgress({ answeredQuestions }), { max: 10, now: NOW });
  assert.equal(p10.items.length, 10);
  assert.equal(p10.summary.capped, true);
  const smallCap = m.pickSmartPractice(Q.slice(0, 12), baseProgress({ answeredQuestions }), { max: 25, now: NOW });
  assert.equal(smallCap.items.length, 12);
  assert.equal(smallCap.summary.capped, false, '候选未超 max 时 capped=false');
  const zeroCap = m.pickSmartPractice(Q, baseProgress(), { max: 0, now: NOW });
  assert.equal(zeroCap.items.length, 0);
}

// 3. 优先级：到期 > 薄弱 > 已学小节未答 > 未答补充；跨类只入一次
{
  const q0 = Q[0];
  const q1 = Q[1];
  const q2 = Q[2];
  const p = baseProgress({
    answeredQuestions: {
      [q0.id]: ans(q0, 0, false, NOW - 5000, 0, 2), // 同时满足到期 + 薄弱 + 错题本
      [q1.id]: ans(q1, 0, false, NOW + DAY, 0, 1),  // 未来到期，但最近答错 → 薄弱
    },
    wrongQuestionIds: [q0.id, q1.id],
    completedLessonIds: ['ch' + q2.chapterId + '-s' + q2.section], // q2 所在小节已学且 q2 未答 → 已学小节未答
  });
  const plan = m.pickSmartPractice(Q, p, { max: 3, now: NOW });
  assertCommonInvariants(plan, Q);
  assert.equal(plan.items[0].id, q0.id, '第 1 项应为到期题 q0（多重身份取最高优先级）');
  assert.equal(plan.sourceById[q0.id], 'due');
  assert.equal(plan.sourceById[q1.id], 'weak');
  assert.ok(plan.sourceById[q1.id] === 'weak', '未来到期的答错项应归为薄弱');
  assert.equal(plan.items.length, 3);
  assert.ok(['learned-unanswered', 'unanswered-fill'].includes(plan.sourceById[plan.items[2].id]));
}

// 4. 已学小节未答题（含整章已完成口径、已答排除、英语无小节进度）
{
  const secItems = Q.filter(q => q.chapterId === 9 && q.section === 6);
  assert.equal(secItems.length, 21, '9.6 小节题目数预期为 21');
  const firstSec = secItems[0];
  const restSec = secItems.slice(1); // 20 道未答
  const answeredQuestions = { [firstSec.id]: ans(firstSec, firstSec.answer, true, NOW + DAY, 2, 1) };
  const plan = m.pickSmartPractice(Q, baseProgress({ completedLessonIds: ['ch9-s6'], answeredQuestions }), { now: NOW });
  assertCommonInvariants(plan, Q);
  assert.equal(plan.items.length, 25);
  assert.equal(plan.summary.learnedUnanswered, 20, '已学小节 21 题中 1 题已答，剩 20 道未答应全部分配');
  assert.equal(plan.summary.unansweredFill, 5, '剩余 5 项由其它未答题补足至 25');
  assert.ok(plan.items.every(q => !q.id || q.id !== firstSec.id || plan.sourceById[q.id] !== 'learned-unanswered'), '已答项不得标为已学小节未练');
  for (const q of restSec) assert.equal(plan.sourceById[q.id], 'learned-unanswered');

  const chDone = baseProgress({ completedChapterIds: [9] });
  assert.equal(m.isLearnedSection(secItems[0], chDone), true, '整章标记完成时该章小节视为已学');
  assert.equal(m.isLearnedSection(Q.find(q => q.chapterId === 10), chDone), false);
  const w73 = Q.find(q => q.id === 'w2799-73');
  assert.equal(m.isLearnedSection(w73, baseProgress({ completedLessonIds: ['ch25-s0'] })), false, '英语不参与中文小节进度归类');
}

// 5. 题量不足（池子小于 25 时按实际池大小返回且不重复）
{
  const smallPool = Q.slice(0, 5);
  const plan = m.pickSmartPractice(smallPool, baseProgress(), { now: NOW });
  assertCommonInvariants(plan, smallPool);
  assert.equal(plan.items.length, 5, '池子只有 5 题时返回 5 题');
  assert.equal(plan.summary.capped, false);
}

// 6. 全部答过（无到期无薄弱时返回 0 项并说明，不硬凑；有到期则仅推到期）
{
  const pool30 = Q.slice(0, 30);
  const answeredAll = {};
  for (const q of pool30) answeredAll[q.id] = ans(q, q.answer, true, NOW + 5 * DAY, 3, 1);
  const noneLeft = m.pickSmartPractice(pool30, baseProgress({ answeredQuestions: answeredAll }), { now: NOW });
  assertCommonInvariants(noneLeft, pool30);
  assert.equal(noneLeft.items.length, 0, '全部答过且无到期/薄弱/未答时应返回 0 项而非硬凑');
  assert.ok(noneLeft.note.includes('已答过'), '0 项时说明应解释已全部答过');

  // 其中 3 题已到期
  for (const q of pool30.slice(0, 3)) answeredAll[q.id] = { ...answeredAll[q.id], due: NOW - 10 };
  const someDue = m.pickSmartPractice(pool30, baseProgress({ answeredQuestions: answeredAll }), { now: NOW });
  assertCommonInvariants(someDue, pool30);
  assert.equal(someDue.items.length, 3);
  assert.equal(someDue.summary.due, 3);
  assert.ok(someDue.items.every(q => someDue.sourceById[q.id] === 'due'));
}

// 7. 双空题 w2799（73空/74空）：同时入选聚拢相邻；不强拉未入选的另一空；跨池去重
{
  const dual73 = Q.find(q => q.id === 'w2799-73');
  const dual74 = Q.find(q => q.id === 'w2799-74');
  assert.ok(dual73 && dual74 && dual73.answer === 3 && dual74.answer === 0, 'w2799 基准 D/A 校验');

  // 7a. 74 空到期时间早于 73 空 → 到期池内 74 在 73 前；同时二者均入选后组内保持稳定聚拢且集合/总数不变
  const pBoth = baseProgress({
    answeredQuestions: {
      [dual73.id]: ans(dual73, 0, false, NOW - 1000, 0, 1),
      [dual74.id]: ans(dual74, 2, false, NOW - 9000, 0, 1),
    },
    wrongQuestionIds: [dual73.id, dual74.id],
  });
  const bothPlan = m.pickSmartPractice(Q, pBoth, { now: NOW });
  assertCommonInvariants(bothPlan, Q);
  const idx73 = bothPlan.items.findIndex(q => q.id === dual73.id);
  const idx74 = bothPlan.items.findIndex(q => q.id === dual74.id);
  assert.ok(idx73 >= 0 && idx74 >= 0, '两个空作答项都可独立入选');
  assert.ok(Math.abs(idx73 - idx74) === 1, `同材料双空同时入选时应相邻展示（实测索引 ${idx73}, ${idx74}）`);
  assert.equal(bothPlan.items.length, 25, '双空各计一个作答项，总数仍为 25 上限内');

  // 7b. 只有 73 空进入高优先候选，74 空排在补充满额之后 → 不强拉 74 空
  const fillers = Q.filter(q => q.chapterId === 2 && !q.blank).slice(0, 10);
  const poolB = [dual73, ...fillers, dual74];
  const pOnly73 = baseProgress({
    answeredQuestions: { [dual73.id]: ans(dual73, 1, false, NOW - 1000, 0, 1) },
    wrongQuestionIds: [dual73.id],
  });
  const only73 = m.pickSmartPractice(poolB, pOnly73, { max: 10, now: NOW });
  assertCommonInvariants(only73, poolB);
  assert.ok(only73.items.some(q => q.id === dual73.id));
  assert.ok(!only73.items.some(q => q.id === dual74.id), '74 空不在候选名额内时不得为凑双空强行拉入');
  assert.equal(only73.items.length, 10);
}

// 8. 去重专项：大量题同时满足三类条件时仅出现一次
{
  const pool40 = Q.slice(0, 40);
  const answeredQuestions = {};
  for (const q of pool40) answeredQuestions[q.id] = ans(q, 0, false, NOW - 1000, 0, 3);
  const p = baseProgress({
    answeredQuestions,
    wrongQuestionIds: pool40.map(q => q.id),
    completedLessonIds: Array.from(new Set(pool40.map(q => 'ch' + q.chapterId + '-s' + q.section))),
  });
  const plan = m.pickSmartPractice(pool40, p, { now: NOW });
  assertCommonInvariants(plan, pool40);
  assert.equal(plan.items.length, 25);
  assert.equal(plan.summary.due, 25, '重叠候选应全部归入最高优先级的到期类且不重复');
  assert.equal(plan.summary.weak + plan.summary.learnedUnanswered, 0);
}

// 9. 不擅定高频标签：difficulty 字段怎么改都不影响选题与推荐理由
{
  const p = baseProgress({
    answeredQuestions: { [Q[3].id]: ans(Q[3], 0, false, NOW + DAY, 0, 1) },
    wrongQuestionIds: [Q[3].id],
    completedLessonIds: ['ch5-s1'],
  });
  const poolA = Q.map(q => ({ ...q, difficulty: '基础' }));
  const poolB = Q.map((q, i) => ({ ...q, difficulty: i % 3 === 0 ? '高频真题' : i % 3 === 1 ? '难题' : '基础' }));
  const a = m.pickSmartPractice(poolA, p, { now: NOW });
  const b = m.pickSmartPractice(poolB, p, { now: NOW });
  assert.deepEqual(a.items.map(q => q.id), b.items.map(q => q.id), '选题结果不得依赖 difficulty/高频字段');
  assert.deepEqual(a.reasonById, b.reasonById, '推荐理由不得依赖 difficulty/高频字段');
}

// 10. 纯函数：深冻结入参后不修改任何字段
{
  const p = baseProgress({
    answeredQuestions: { [Q[0].id]: ans(Q[0], 1, false, NOW - 1000, 0, 1) },
    wrongQuestionIds: [Q[0].id],
    completedLessonIds: ['ch9-s6'],
  });
  Object.freeze(p.answeredQuestions[Q[0].id]);
  Object.freeze(p.answeredQuestions);
  Object.freeze(p.wrongQuestionIds);
  Object.freeze(p.completedLessonIds);
  Object.freeze(p);
  const poolFrozen = Object.freeze(Q.slice(0, 60).map(q => Object.freeze({ ...q })));
  const plan = m.pickSmartPractice(poolFrozen, p, { now: NOW });
  assertCommonInvariants(plan, poolFrozen);
}

// 11. 源码与 QuizView 集成契约（不影响模考、静态无难度字段依赖、接入说明与测试脚本）
{
  const smartSrc = readFileSync('src/smartPractice.ts', 'utf8');
  assert.ok(!/\.\s*difficulty\b/.test(smartSrc), 'smartPractice.ts 代码不得读取 difficulty 字段');
  assert.ok(!/from\s+['"]\.\/study['"]/.test(smartSrc), 'smartPractice.ts 不得 import ./study（避免 prebuild check 依赖未生成的 catalog.ts）');
  assert.ok(!/from\s+['"]\.\/catalog['"]/.test(smartSrc), 'smartPractice.ts 不得 import ./catalog');

  const qvSrc = readFileSync('src/components/QuizView.tsx', 'utf8');
  assert.ok(qvSrc.includes("../smartPractice"), 'QuizView 应从 ../smartPractice 引入选题函数');
  assert.ok(qvSrc.includes('pickSmartPractice('), 'QuizView 应调用 pickSmartPractice');
  assert.ok(qvSrc.includes('推荐理由'), 'QuizView 应展示每题推荐原因');
  assert.ok(qvSrc.includes('smartPlan.note'), 'QuizView 应展示整体推荐说明');

  const mockStart = qvSrc.indexOf('const startMock75 = () => {');
  const mockEnd = qvSrc.indexOf('const finishMock = () => {');
  assert.ok(mockStart >= 0 && mockEnd > mockStart, '应能定位 startMock75 函数块');
  const mockBlock = qvSrc.slice(mockStart, mockEnd);
  assert.ok(!mockBlock.includes('smartPractice') && !mockBlock.includes('smartPlan') && !mockBlock.includes('buildSmart'), 'startMock75 组卷逻辑不得受智能推题改动影响');
}

console.log('Checked K04 smart practice allocation, caps, edge cases, dual blanks, dedupe, no-highfreq and mock isolation');
