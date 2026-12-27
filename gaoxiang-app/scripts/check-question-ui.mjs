import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

// P2-K08 本单测试脚本：在 Node 中用 SSR 静态渲染验证题图/解析/文字纠错优先级与答题契约（零浏览器依赖，可在 CI check 中直接运行）。
// 打包为 CJS 临时文件加载以支持 react-dom/server 内部 require('util') 等 Node 内置模块，用后删除。
const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheDir, { recursive: true });
const tmpCjs = path.join(cacheDir, `k08-ui-check-${process.pid}.cjs`);
let m;
try {
  const bundle = await build({
    stdin: {
      contents: `
        export * as React from 'react';
        export { renderToStaticMarkup } from 'react-dom/server';
        export { QuestionImage, LessonPractice } from './src/components/LessonPractice';
        export { QUIZ_QUESTIONS } from './src/data/questions';
        export { answerNotes } from './src/data/reviewedAnswers';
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

const noteIds = new Set(Object.keys(m.answerNotes));
const noteQ = m.QUIZ_QUESTIONS.find(q => noteIds.has(q.id));
const plainQ = m.QUIZ_QUESTIONS.find(q => !noteIds.has(q.id) && !q.blank && q.chapterId !== 25);
const dual73 = m.QUIZ_QUESTIONS.find(q => q.id === 'w2799-73');
const dual74 = m.QUIZ_QUESTIONS.find(q => q.id === 'w2799-74');
assert.ok(noteQ && plainQ && dual73 && dual74, '测试样本题必须存在');

// 1. 文字纠错优先：解析模式命中 answerNotes 时输出文字解析且绝不输出解析 <img>
const noteHtml = m.renderToStaticMarkup(h(m.QuestionImage, { q: noteQ, solution: true }));
assert.ok(noteHtml.includes('data-answer-source="notes"'), '纠错解析缺少 data-answer-source="notes" 标识');
assert.ok(!noteHtml.includes('<img'), '有 answerNotes 时不得渲染解析截图 img');
assert.ok(noteHtml.includes('精校文字解析'), '文字解析缺少明确来源徽标');

// 2. 同一道纠错题的题干图仍然展示截图（纠错只覆盖解析，不替换题干图）
const noteStemHtml = m.renderToStaticMarkup(h(m.QuestionImage, { q: noteQ }));
assert.ok(noteStemHtml.includes('<img') && noteStemHtml.includes(`./practice/${noteQ.image}.webp?v=53`), '题干图 URL 或 ?v=53 版本参数异常');
assert.ok(noteStemHtml.includes('放大阅读'), '题干图保留缩放按钮');

// 3. 普通题解析仍展示原解析截图且 URL 版本参数保持 v53
const plainSolHtml = m.renderToStaticMarkup(h(m.QuestionImage, { q: plainQ, solution: true }));
assert.ok(plainSolHtml.includes(`./practice/${plainQ.image}a.webp?v=53`), '普通题解析图 URL 或 ?v=53 异常');

// 4. 双空作答提示与分别空号提示（不转录、不改判分）
const d73Html = m.renderToStaticMarkup(h(m.QuestionImage, { q: dual73 }));
assert.ok(d73Html.includes('请作答第 73 空') && d73Html.includes('分别作答、分别判分'), '双空第73空提示缺失');

// 5. 章节内嵌练习组件初始渲染契约（props 兼容、4 选项字母可访问名不变）
const lessonHtml = m.renderToStaticMarkup(h(m.LessonPractice, { items: [plainQ, noteQ], record: () => {}, chapter: plainQ.chapterId, open: true }));
assert.ok(lessonHtml.includes('aria-label="本节习题"'), 'LessonPractice section aria-label 应保持 本节习题');
assert.ok(lessonHtml.includes('aria-label="跳至习题"'), '保留 跳至习题 下拉框');
assert.ok(lessonHtml.includes('选项作答区'), '保留 选项作答区 group');
for (const letter of ['A', 'B', 'C', 'D']) assert.ok(lessonHtml.includes(`>${letter}</span>`), `缺少选项字母 ${letter}`);

// 6. QuizView 判分、模考隐藏答案与键盘防误触静态契约
const qvSrc = readFileSync('src/components/QuizView.tsx', 'utf8');
assert.ok(qvSrc.includes('if (e.ctrlKey || e.metaKey || e.altKey) return;'), '键盘监听缺少 Ctrl/Meta/Alt 组合键防护');
assert.ok(qvSrc.includes('HTMLSelectElement'), '键盘监听缺少 SELECT 下拉框聚焦防护');
assert.ok(qvSrc.includes('if (e.target instanceof HTMLButtonElement) return;'), '键盘 Enter 在按钮焦点下须交给原生点击，防双重动作');
assert.ok(qvSrc.includes('const showResult = mode === \'mock\' ? mockSubmitted :'), '模考选项结果展示必须受 mockSubmitted 控制');
assert.ok(qvSrc.includes("((mode !== 'mock' && roundChoices[currentQ.id] !== undefined) || (mode === 'mock' && mockSubmitted))"), '解析块在模考未交卷时必须隐藏');
assert.ok(qvSrc.includes('if (mode === \'mock\') {\n      if (mockSubmitted) return;\n      setMockAnswers'), '模考作答仍应只写 mockAnswers 不触发即时判分记录');
assert.ok(qvSrc.includes('onRecordAnswer(currentQ.id, optIdx, isCorrect);'), '非模考首次作答判分上报参数不得改变');

// 7. 判分函数与题量未变（不改判分）
assert.equal(m.QUIZ_QUESTIONS.length, 2705);
console.log('Checked K08 question reading, answerNotes priority, ?v=53, keyboard guard and mock answer hiding');
