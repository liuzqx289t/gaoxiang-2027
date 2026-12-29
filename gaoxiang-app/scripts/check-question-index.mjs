import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

// P3-04C：轻量索引、共享到期规则与静态题目搜索索引的契约检查。
// 依赖 precheck 已生成的 src/data/questionIndex.ts、src/catalog.ts 与 public/generated-course/quiz-search-*.json。
const result = await build({
  stdin: {
    contents: `
      export { QUIZ_QUESTIONS } from './src/data/questions';
      export { QUESTION_INDEX } from './src/data/questionIndex';
      export { dueIds, searchIndex } from './src/study';
      export { files } from './src/catalog';
    `,
    resolveDir: process.cwd(),
  },
  platform: 'node',
  bundle: true,
  write: false,
  format: 'cjs',
});
const mod = { exports: {} };
new Function('module', 'exports', result.outputFiles[0].text)(mod, mod.exports);
const { QUIZ_QUESTIONS, QUESTION_INDEX, dueIds, searchIndex, files } = mod.exports;

// 1. 2705 个作答项：数量、ID、顺序、章节、大节、真题标记逐项一致
assert.equal(QUIZ_QUESTIONS.length, 2705, 'QUIZ_QUESTIONS 应为 2705 项');
assert.equal(QUESTION_INDEX.length, QUIZ_QUESTIONS.length, '轻量索引数量应与完整题库一致');
for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
  const q = QUIZ_QUESTIONS[i], idx = QUESTION_INDEX[i];
  assert.equal(idx.id, q.id, `第 ${i} 项 id 顺序不一致`);
  assert.equal(idx.chapterId, q.chapterId, `${q.id} chapterId 不一致`);
  assert.equal(idx.section, q.section, `${q.id} section 不一致`);
  assert.equal(idx.real, q.source ? 1 : 0, `${q.id} 真题标记不一致`);
}

// 2. 双空两空分别存在且归属一致（如英语 w2799 的 73/74 空）
const blanks = QUIZ_QUESTIONS.filter((q) => q.blank);
assert.ok(blanks.length >= 2, '题库应包含双空作答项');
for (const q of blanks) {
  const hit = QUESTION_INDEX.find((x) => x.id === q.id);
  assert.ok(hit && hit.chapterId === q.chapterId && hit.section === q.section, `双空项 ${q.id} 索引缺失或归属错误`);
}

// 3. 首页与刷题共用 dueIds 与原 due() 规则在大量样本下（含孤立 ID、到期/未到期、错题无 due）结果与顺序完全一致
let seed = 20261229;
const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const origDueIds = (p) => QUIZ_QUESTIONS.filter(q => {
  const a = p.answeredQuestions[q.id];
  return a?.due ? a.due <= Date.now() : p.wrongQuestionIds.includes(q.id);
}).sort((a, b) => (p.answeredQuestions[a.id]?.due || 0) - (p.answeredQuestions[b.id]?.due || 0)).map(q => q.id);
const now = Date.now();
for (let round = 0; round < 40; round++) {
  const answeredQuestions = {};
  for (let j = 0; j < 120; j++) {
    const q = QUIZ_QUESTIONS[Math.floor(rand() * QUIZ_QUESTIONS.length)];
    // due 样本固定在距当前时间 ≥1 小时的过去或未来区间，避免随机值恰好落在两次 Date.now() 的毫秒间隔上造成跨期抖动
    answeredQuestions[q.id] = { selected: 0, correct: rand() > 0.4, due: rand() > 0.3 ? (rand() > 0.5 ? now - 3600000 - Math.floor(rand() * 3600000) : now + 3600000 + Math.floor(rand() * 3600000)) : undefined, attempts: 1 };
  }
  if (round === 0) answeredQuestions['w-removed-orphan'] = { selected: 0, correct: false, due: now - 5000, attempts: 1 };
  const wrongQuestionIds = Array.from({ length: 60 }, () => QUIZ_QUESTIONS[Math.floor(rand() * QUIZ_QUESTIONS.length)].id);
  if (round === 0) wrongQuestionIds.push('w-removed-orphan');
  const p = { answeredQuestions, wrongQuestionIds };
  assert.deepEqual(dueIds(p), origDueIds(p), `第 ${round} 组样本 dueIds 与原 due 规则不一致`);
}

// 4. 静态题目搜索索引：条目字段、关键词 body、顺序、item: 跳转与原 searchIndex 题库段完全一致
assert.ok(files['quiz-search'] && files['quiz-search'].startsWith('./generated-course/quiz-search-'), 'catalog 应包含 quiz-search 静态索引路径');
const quizJson = JSON.parse(readFileSync('public/' + files['quiz-search'].slice(2), 'utf8'));
const expectedQuiz = QUIZ_QUESTIONS.map(q => ['练习 · ' + q.stem, q.explanation, q.id]);
assert.deepEqual(quizJson, expectedQuiz, '静态题目搜索索引（紧凑元组 title/body/id）与题库原条目不一致');

// 5. 课程搜索索引只含课程条目且数量正确（不与题库源混杂）
const courseEntries = searchIndex({});
assert.ok(courseEntries.length > 100 && courseEntries.every((x) => x.tab === 'chapters'), '课程搜索索引应仅含课程正文与章节条目');

console.log('Question index passed: 2705 order/id/chapter/section/real, blanks, shared due rule, static quiz-search JSON, course-only search index');
