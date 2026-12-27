import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

// P2-K05 本单测试脚本：验证错题按“到期、仍答错、已答对待巩固”互斥分组、复用到期口径与跨日迁移、
// 重答与手动移出、空列表、英语无正文、返回点一次性消费与过期清理，以及复习间隔代码未改动（CI 纯 Node 运行）。
const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheDir, { recursive: true });
const tmpCjs = path.join(cacheDir, `k05-wrong-check-${process.pid}.cjs`);
let m;
try {
  const bundle = await build({
    stdin: {
      contents: `
        export * as React from 'react';
        export { renderToStaticMarkup } from 'react-dom/server';
        export {
          groupWrongQuestions, filterWrongByGroup, findQuestionIndex, resolveWrongReturnTarget,
          canReviewLesson, lessonFilterFor, WRONG_RETURN_KEY,
          saveWrongReturnPoint, consumeWrongReturnPoint
        } from './src/wrongReview';
        export { WrongReviewPanel } from './src/components/WrongReviewPanel';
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

const h = m.React.createElement;
const Q = m.QUIZ_QUESTIONS;
const DAY = 86400000;
const NOW = 1800000000000;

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
const ans = (selected, correct, due, streak = correct ? 1 : 0, attempts = 1) => ({ selected, correct, due, streak, attempts });

// 1. 三组互斥且不超不漏、全部视图保持原题库顺序、到期组与现有 due() 口径一致
{
  const a = Q[10], b = Q[20], c = Q[30], d = Q[40], e = Q[50]; // 5 道不同题
  const p = baseProgress({
    wrongQuestionIds: [e.id, c.id, a.id, d.id, b.id], // 乱序传入，all 应保持题库顺序 a,b,c,d,e
    answeredQuestions: {
      [a.id]: ans(0, false, NOW - 2 * DAY, 0, 2),      // 到期（due 最早）
      [b.id]: ans(1, true, NOW - DAY, 2, 3),           // 到期（due 次早，虽已答对但仍到期）
      // c 无 answeredQuestions 记录但在 wrongQuestionIds → 与 study.ts due() 一致算到期且排序键 0 排最前！
      [d.id]: ans(0, false, NOW + 2 * DAY, 0, 3),      // 未到期 + 最近答错 → 仍答错
      [e.id]: ans(2, true, NOW + 5 * DAY, 1, 2),       // 未到期 + 最近答对 → 已答对待巩固
    },
  });
  // 给 c 加一个无 due 的作答记录以测试“无 due 但在错题本”边界？c 无记录即可代表无 due 边界（错题本含无 due 项）
  const g = m.groupWrongQuestions(Q, p, NOW);
  assert.equal(g.all.length, 5);
  assert.deepEqual(g.all.map(q => q.id), [a.id, b.id, c.id, d.id, e.id], 'all 组应保持题库顺序而非 wrongQuestionIds 数组顺序');
  assert.equal(g.due.length, 3);
  assert.deepEqual(g.due.map(q => q.id), [c.id, a.id, b.id], '到期组应按 (due||0) 升序：无 due 的 c 排最前，再按到期时间 a、b');
  assert.equal(g.stillWrong.length, 1);
  assert.equal(g.stillWrong[0].id, d.id);
  assert.equal(g.answeredPending.length, 1);
  assert.equal(g.answeredPending[0].id, e.id);
  assert.equal(g.due.length + g.stillWrong.length + g.answeredPending.length, g.all.length, '三组数量之和等于全部错题数');
  const unionIds = new Set([...g.due, ...g.stillWrong, ...g.answeredPending].map(q => q.id));
  assert.equal(unionIds.size, 5, '三组并集 ID 不重不漏');

  // filterWrongByGroup 映射正确
  assert.equal(m.filterWrongByGroup(g, 'due'), g.due);
  assert.equal(m.filterWrongByGroup(g, 'stillWrong'), g.stillWrong);
  assert.equal(m.filterWrongByGroup(g, 'answeredPending'), g.answeredPending);
  assert.equal(m.filterWrongByGroup(g, 'all'), g.all);
}

// 2. 跨日迁移测试：昨天答错安排明天到期（在“仍答错”），时间推进过 due 后自动进入“到期”组
{
  const q = Q[100];
  const dueAt = NOW + DAY; // 明天此刻到期
  const p = baseProgress({
    wrongQuestionIds: [q.id],
    answeredQuestions: { [q.id]: ans(0, false, dueAt, 0, 1) },
  });
  const day1 = m.groupWrongQuestions(Q, p, NOW); // 今天
  assert.equal(day1.due.length, 0);
  assert.equal(day1.stillWrong.length, 1, '今天未到期且答错应在“仍答错”组');
  assert.equal(day1.answeredPending.length, 0);

  const day2 = m.groupWrongQuestions(Q, p, dueAt + 1000); // 跨日过了到期点
  assert.equal(day2.due.length, 1, '跨日过到期点后应自动进入“到期”组');
  assert.equal(day2.stillWrong.length, 0);
  assert.equal(day2.answeredPending.length, 0);

  // 到期后若重答答对（模拟 useStudyProgress 现有间隔推进结果：streak 0→1，due 变为 now+1天）→ 在新时刻归入“已答对待巩固”
  const reanswered = baseProgress({
    wrongQuestionIds: [q.id], // H-04：答对不自动移出
    answeredQuestions: { [q.id]: ans(q.answer, true, dueAt + 1000 + DAY, 1, 2) }, // attempts 1→2，streak 0→1，due 未来
  });
  const g3 = m.groupWrongQuestions(Q, reanswered, dueAt + 2000);
  assert.equal(g3.due.length, 0, '重答后新 due 在未来，不再属于到期组');
  assert.equal(g3.stillWrong.length, 0);
  assert.equal(g3.answeredPending.length, 1, '重答答对且未到期应进入“已答对待巩固”且仍保留在错题本');
  assert.equal(g3.all.length, 1);

  // 手动移出后错题池为空
  const removed = baseProgress({ wrongQuestionIds: [], answeredQuestions: reanswered.answeredQuestions });
  const g4 = m.groupWrongQuestions(Q, removed, dueAt + 2000);
  assert.equal(g4.all.length + g4.due.length + g4.stillWrong.length + g4.answeredPending.length, 0, '手动移出后各组均为空');
}

// 3. 下标查找与空列表边界
{
  const items = Q.slice(5, 10);
  assert.equal(m.findQuestionIndex(items, items[3].id), 3);
  assert.equal(m.findQuestionIndex(items, 'not-in-list'), 0, '目标题已被移出时回退第 1 项下标');
  assert.equal(m.findQuestionIndex(items, undefined), 0);
  assert.equal(m.findQuestionIndex([], 'any-id'), 0, '空列表安全返回 0 不越界');
}

// 3b. 返回目标解析：原分组命中、跨组迁移找回原题、全错题本已移除时回退原分组第 1 项
{
  const qA = Q[0], qB = Q[1];
  // qA 在 answeredPending 组，qB 在 stillWrong 组
  const p = baseProgress({
    wrongQuestionIds: [qA.id, qB.id],
    answeredQuestions: {
      [qA.id]: ans(qA.answer, true, NOW + DAY, 1, 2),
      [qB.id]: ans(0, false, NOW + DAY, 0, 1),
    },
  });
  const g = m.groupWrongQuestions(Q, p, NOW);
  assert.deepEqual(m.resolveWrongReturnTarget(g, { questionId: qB.id, group: 'stillWrong' }), { group: 'stillWrong', index: 0 }, '原分组仍在原位置时直接命中');
  assert.deepEqual(m.resolveWrongReturnTarget(g, { questionId: qA.id, group: 'stillWrong' }), { group: 'answeredPending', index: 0 }, 'qA 重答后从 stillWrong 迁入 answeredPending，返回应自动找到新分组并定位');
  assert.deepEqual(m.resolveWrongReturnTarget(g, { questionId: 'removed-id', group: 'stillWrong' }), { group: 'stillWrong', index: 0 }, '已不在错题本时回退原分组第 1 项');
}

// 4. 英语无正文精讲：w2799 与英语分类全部不可精讲跳转；中文题可跳转且参数与原逻辑一致
{
  const w73 = Q.find(q => q.id === 'w2799-73');
  const engAll = Q.filter(q => q.chapterId === 25);
  assert.ok(engAll.length > 0);
  assert.ok(engAll.every(q => !m.canReviewLesson(q)), '所有专业英语题均无中文正文精讲');
  assert.equal(m.canReviewLesson(w73), false);
  const cnQ = Q.find(q => q.chapterId === 9 && q.section === 6);
  assert.equal(m.canReviewLesson(cnQ), true);
  assert.equal(m.lessonFilterFor(cnQ), '9:5', '9.6 小节精讲跳转参数应为 9:5（0 起始下标）');
}

// 5. 返回点存取：一次性消费、分组保留、过期与损坏数据安全清理
{
  const mem = new Map();
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
  };
  m.saveWrongReturnPoint(storage, { questionId: 'w990', group: 'stillWrong', savedAt: NOW });
  const first = m.consumeWrongReturnPoint(storage, 3600000, NOW + 1000);
  assert.deepEqual(first, { questionId: 'w990', group: 'stillWrong', savedAt: NOW });
  assert.equal(m.consumeWrongReturnPoint(storage, 3600000, NOW + 2000), null, '第二次读取应为 null（一次性消费）');
  assert.equal(storage.getItem(m.WRONG_RETURN_KEY), null);

  // 过期标记
  m.saveWrongReturnPoint(storage, { questionId: 'w991', group: 'due', savedAt: NOW });
  assert.equal(m.consumeWrongReturnPoint(storage, 60000, NOW + 120000), null, '超期标记应拒绝');
  assert.equal(storage.getItem(m.WRONG_RETURN_KEY), null, '超期标记应被清除');

  // 损坏 JSON 与非法 group
  storage.setItem(m.WRONG_RETURN_KEY, '{broken-json');
  assert.equal(m.consumeWrongReturnPoint(storage), null);
  m.saveWrongReturnPoint(storage, { questionId: 'w990', group: 'bad-group', savedAt: Date.now() });
  assert.equal(m.consumeWrongReturnPoint(storage), null);

  // storage 抛错不炸流程
  const badStorage = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); }, removeItem: () => {} };
  m.saveWrongReturnPoint(badStorage, { questionId: 'x', group: 'all', savedAt: Date.now() });
  assert.equal(m.consumeWrongReturnPoint(badStorage), null);
}

// 6. WrongReviewPanel SSR 渲染契约（含空列表计数全 0 与分组按钮可访问名）
{
  const emptyG = m.groupWrongQuestions(Q, baseProgress(), NOW);
  const htmlEmpty = m.renderToStaticMarkup(h(m.WrongReviewPanel, { groups: emptyG, group: 'due', onSelectGroup: () => {}, onRefresh: () => {} }));
  assert.ok(htmlEmpty.includes('aria-label="错题与间隔复习分组"'));
  for (const label of ['到期 (0)', '仍答错 (0)', '已答对待巩固 (0)', '全部错题 (0)']) {
    assert.ok(htmlEmpty.includes('>' + label + '<'), `SSR 缺少分组按钮 ${label}`);
  }
  assert.ok(htmlEmpty.includes('当前错题本为空'), '空错题本应显示明确提示');

  const g = m.groupWrongQuestions(Q, baseProgress({
    wrongQuestionIds: [Q[0].id],
    answeredQuestions: { [Q[0].id]: ans(0, true, NOW + DAY, 1, 1) },
  }), NOW);
  const htmlP = m.renderToStaticMarkup(h(m.WrongReviewPanel, { groups: g, group: 'answeredPending', onSelectGroup: () => {}, onRefresh: () => {} }));
  assert.ok(htmlP.includes('已答对待巩固 (1)'));
  assert.ok(htmlP.includes('刷新分组列表'));
}

// 7. 纯函数不可变 + 复习间隔与自动移出边界源码契约
{
  const q = Q[0];
  const p = baseProgress({ wrongQuestionIds: [q.id], answeredQuestions: { [q.id]: ans(0, true, NOW + DAY, 1, 1) } });
  Object.freeze(p.answeredQuestions[q.id]);
  Object.freeze(p.answeredQuestions);
  Object.freeze(p.wrongQuestionIds);
  Object.freeze(p);
  const g = m.groupWrongQuestions(Object.freeze(Q.slice(0, 5).map(x => Object.freeze({ ...x }))), p, NOW);
  assert.equal(g.answeredPending.length, 1);
  assert.equal(p.wrongQuestionIds.length, 1, '分组不得从错题本移除题目');

  const wSrc = readFileSync('src/wrongReview.ts', 'utf8');
  assert.ok(!/from\s+['"]\.\/study['"]/.test(wSrc) && !/from\s+['"]\.\/catalog['"]/.test(wSrc), 'wrongReview.ts 不得依赖 ./study 或 ./catalog');
  assert.ok(!wSrc.includes('1,1,3,7,14,30'), '错题辅助模块不得重定义复习间隔表（复用 useStudyProgress）');
  assert.ok(!wSrc.includes('localStorage.setItem'), '错题辅助模块不得自行写错题进度存储');

  const qvSrc = readFileSync('src/components/QuizView.tsx', 'utf8');
  assert.ok(qvSrc.includes('WrongReviewPanel'), 'QuizView 错题模式应挂载 WrongReviewPanel');
  assert.ok(qvSrc.includes('consumeWrongReturnPoint'), 'QuizView 应消费精讲返回点恢复位置');
  assert.ok(qvSrc.includes('saveWrongReturnPoint'), 'QuizView 回看精讲前应先保存错题返回点');
  assert.ok(qvSrc.includes('canReviewLesson'), 'QuizView 应使用 canReviewLesson 控制英语精讲入口');

  // 复习间隔与错题自动移出主逻辑文件 useStudyProgress.ts 保持原公式
  const hookSrc = readFileSync('src/hooks/useStudyProgress.ts', 'utf8');
  assert.ok(hookSrc.includes('86400000*[1,1,3,7,14,30][streak]'), 'useStudyProgress 复习间隔表必须保持原样未改');
  assert.ok(!hookSrc.includes('wrongSet.delete(questionId)') && !hookSrc.includes('wrongSet.delete('), 'useStudyProgress 不得新增答对自动移出错题逻辑');
}

console.log('Checked K05 wrong review grouping, cross-day migration, intervals untouched, English guard, return path and empty state');
