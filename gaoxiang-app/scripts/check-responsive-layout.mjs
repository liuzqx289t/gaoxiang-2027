import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

// P2-K09 本单测试脚本（CI 纯 Node 可跑）：
// ① 正文排版规则红线：教材图组件无放大按钮/弹窗/“点击放大”字样、正文自然段保留 indent-[2em]、公式居中不缩进、CSS 不写 text-indent 覆盖；
// ② K09 已释放组件的暗色/对比/触控修复契约存在；
// ③ 不破坏 K08 模考隐藏答案、K04 智能推题与 K05 错题分组接入契约；
// ④ SSR 渲染组件冒烟验证改类名后正常输出。
const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheDir, { recursive: true });
const tmpCjs = path.join(cacheDir, `k09-layout-check-${process.pid}.cjs`);
let m;
try {
  const bundle = await build({
    stdin: {
      contents: `
        export * as React from 'react';
        export { renderToStaticMarkup } from 'react-dom/server';
        export { LessonPractice } from './src/components/LessonPractice';
        export { WrongReviewPanel } from './src/components/WrongReviewPanel';
        export { groupWrongQuestions } from './src/wrongReview';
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

// 1. 正文排版红线
{
  const bf = readFileSync('src/components/BookFigures.tsx', 'utf8');
  assert.ok(!bf.includes('<button') && !bf.includes('点击放大') && !bf.includes('dialog'), '教材图组件不得加放大按钮/弹窗/提示文字');
  assert.ok(bf.includes('max-w-full h-auto'), '教材图保持 max-w-full h-auto 适应宽度');

  const cd = readFileSync('src/components/ChapterDiagram.tsx', 'utf8');
  assert.ok(!cd.includes('点击放大'), '公式图示组件不得新增“点击放大”提示');

  const gp = readFileSync('src/components/GuidePoints.tsx', 'utf8');
  assert.ok(gp.includes('indent-[2em]'), '正文自然段必须保留 indent-[2em] 首行缩进');
  assert.ok(gp.includes('text-center'), '公式段落保持居中展示');
  assert.ok(gp.includes('scroll-mt-'), '考点锚点目标保留 scroll-mt 防吸顶遮挡');
  assert.ok(gp.includes('dark:text-slate-200'), '自评下拉框具备暗色文字对比适配');

  const css = readFileSync('src/index.css', 'utf8');
  assert.ok(!/text-indent\s*:/.test(css), '全局 CSS 不得写 text-indent 覆盖正文缩进类');
  assert.ok(css.includes('scroll-padding-top'), 'html 设置 scroll-padding-top 防吸顶遮挡');
}

// 2. LessonPractice 暗色与对比修复契约
{
  const lp = readFileSync('src/components/LessonPractice.tsx', 'utf8');
  assert.ok(lp.includes('dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100'), 'LessonPractice 卡片具备暗色背景与文字色防白底白字');
  assert.ok(lp.includes('text-slate-600 dark:text-slate-300'), '题图/解析提示文字升级为高对比配色');
  assert.ok(!lp.includes('bg-emerald-600 text-white'), '答对实心绿按钮不使用低对比 bg-emerald-600 白字');

  const html = m.renderToStaticMarkup(m.React.createElement(m.LessonPractice, {
    items: [m.QUIZ_QUESTIONS.find(q => q.id === 'w990')],
    record: () => {}, chapter: 9, open: true,
  }));
  assert.ok(html.includes('dark:bg-slate-800'), 'SSR 输出包含暗色卡片类');
  assert.ok(html.includes('跳至习题'), 'SSR 保留跳至习题下拉框');
}

// 3. QuizView 对比修复与既有功能契约共存
{
  const qv = readFileSync('src/components/QuizView.tsx', 'utf8');
  assert.ok(qv.includes('text-slate-600 dark:text-slate-300'), '答题提示与答题卡计数采用高对比配色');
  assert.ok(qv.includes('bg-emerald-700 hover:bg-emerald-800'), '交卷/移出等绿实心按钮升级为 emerald-700 保证白字对比');
  assert.ok(qv.includes('mode === \'mock\' ? mockSubmitted : chosen !== null'), '模考交卷前隐藏答案契约保持');
  assert.ok(qv.includes('if (e.ctrlKey || e.metaKey || e.altKey) return;'), 'K08 Ctrl/Meta 防护保持');
  assert.ok(qv.includes('WrongReviewPanel') && qv.includes('pickSmartPractice'), 'K05 错题分组与 K04 智能推题接入保持');
  // 答题卡模考交卷后 pill 类名保持不变（既有测试契约）
  assert.ok(qv.includes('bg-emerald-500 text-white border-emerald-500'), '模考交卷后答题卡 pill 配色契约未改');
}

// 4. ChaptersView / MemoryView / ReviewHub 修复契约
{
  const cv = readFileSync('src/components/ChaptersView.tsx', 'utf8');
  assert.ok(!cv.includes('text-amber-500'), 'ChaptersView 星标不再使用低对比 text-amber-500');
  assert.ok(!cv.includes('text-slate-400 hover:text-slate-600'), '目录优先级未激活按钮不再用低对比 slate-400');
  assert.ok(cv.includes('text-slate-200'), '目录折叠按钮文字有暗色高对比');

  const mv = readFileSync('src/components/MemoryView.tsx', 'utf8');
  assert.ok(!mv.includes('text-emerald-100'), '闪卡秒会副文案不再用低对比 text-emerald-100');
  assert.ok(mv.includes('bg-emerald-700'), '闪卡秒会按钮升级为 emerald-700');

  const rh = readFileSync('src/components/ReviewHub.tsx', 'utf8');
  assert.ok(rh.includes('min-h-0'), '专项复习弹层滚动区具备 min-h-0 flex 收缩');
  assert.ok(rh.includes('p-0'), 'dialog 外层去除默认内边距改由内部控制');
}
// 错题面板 SSR 冒烟
{
  const groups = m.groupWrongQuestions(m.QUIZ_QUESTIONS, { wrongQuestionIds: [], answeredQuestions: {} });
  const html = m.renderToStaticMarkup(m.React.createElement(m.WrongReviewPanel, {
    groups, group: 'due', onSelectGroup: () => {}, onRefresh: () => {}, darkMode: false,
  }));
  assert.ok(html.includes('错题与间隔复习'), '错题面板 SSR 正常');
}

console.log('Checked K09 released-file layout rules, dark contrast classes, text typography red lines and prior modules');
