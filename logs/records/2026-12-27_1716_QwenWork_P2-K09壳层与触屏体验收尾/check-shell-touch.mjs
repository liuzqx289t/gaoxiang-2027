import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// P2-K09 剩余壳层与触屏体验复核 本单测试脚本（纯 Node fs 断言，不依赖浏览器、不依赖 prebuild 生成的 catalog.ts）：
// ① 原 7 项交接清单壳层/首页对比度配色契约不回退；
// ② 本轮去重后“影响操作”的小触控目标热区提升类与抽屉日期无障碍标签存在；
// ③ K06/K07 动态计划、专注计时、任务勾选不累加预估时间、每日目标本机设置、错题间隔与手动移出等逻辑契约未被改动；
// ④ 正文排版红线保持（教材图无放大控件/提示、自然段 indent-[2em]、CSS 不写 text-indent）。

const read = (p) => readFileSync(p, 'utf8');

// 1. 原 7 项壳层与首页对比度契约（Codex K07/K09 修复成果不回退）
{
  const app = read('src/App.tsx');
  assert.ok(app.includes("'text-slate-600 dark:text-slate-300'"), 'App.tsx 底栏未激活标签保持高对比配色');
  assert.ok(app.includes('bg-rose-700 text-white'), 'App.tsx 顶栏刷题角标保持 rose-700 高对比底色');
  assert.ok(app.includes('MAIN_NAV.map'), 'App.tsx 顶/底栏共用 MAIN_NAV 五标签同源渲染');
  assert.ok(app.includes('pb-24 md:pb-12'), 'App.tsx main 保留底部安全留白防底栏遮挡');

  const today = read('src/components/TodayView.tsx');
  assert.ok(!today.includes('text-slate-400'), 'TodayView.tsx 不再含低对比 text-slate-400');
  assert.ok(today.includes("const quiet='text-xs leading-5 text-slate-600 dark:text-slate-300'"), 'TodayView quiet 文本保持 text-slate-600 dark:text-slate-300');
}

// 2. 本轮去重后影响操作的小触控目标热区类与抽屉 aria
{
  const app = read('src/App.tsx');
  assert.ok(app.includes('px-4 py-1.5 min-h-9 rounded-lg text-xs font-bold'), '顶部桌面导航按钮 min-h-9 热区保持');
  assert.ok(app.includes('min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl border transition cursor-pointer'), '主题切换按钮 min-h-10 min-w-10 热区保持');

  const today = read('src/components/TodayView.tsx');
  assert.ok(today.includes('aria-label="目标考期"') && today.includes('min-h-10 rounded-lg border text-xs'), '抽屉目标考期 date 输入框有 aria-label 与 min-h-10 热区');
  assert.ok(today.includes('px-3 py-1.5 min-h-10 rounded-lg border font-semibold'), '抽屉导出/导入按钮 min-h-10 热区保持');
  assert.ok(today.includes('p-3 min-h-11 min-w-11 inline-flex items-center justify-center'), '专注钟重置按钮 min-h-11 min-w-11 热区保持');

  const tools = read('src/components/StudyTools.tsx');
  assert.ok(tools.includes('text-indigo-700 dark:text-indigo-300 hover:underline py-2 min-h-9'), '我的-自评小节跳转按钮 min-h-9 热区保持');
  assert.ok(tools.includes('block text-left mt-1 py-1.5 hover:underline'), '我的-考点证据按钮 py-1.5 热区保持');
  assert.ok(tools.includes('cursor-pointer py-1.5 font-semibold text-indigo-700 dark:text-indigo-300'), '正文考点自评 summary py-1.5 热区保持');

  const rh = read('src/components/ReviewHub.tsx');
  assert.ok(rh.includes("const link = 'text-indigo-700 dark:text-indigo-300 font-medium py-1.5 hover:underline cursor-pointer'"), '专项复习 link 跳转按钮 py-1.5 热区保持');

  const cv = read('src/components/ChaptersView.tsx');
  assert.ok(cv.includes('px-2 py-0.5 min-h-8 rounded text-[11px] font-bold cursor-pointer'), '目录优先级筛选按钮 min-h-8 热区保持');
  assert.ok(cv.includes('px-2.5 py-1.5 min-h-9 rounded-lg cursor-pointer bg-indigo-600 text-white'), '专项复习按钮 min-h-9 热区保持');
  assert.ok(cv.includes('text-xs px-2 py-1.5 min-h-9 rounded-lg border border-slate-300'), '收藏按钮 min-h-9 热区保持');

  const mv = read('src/components/MemoryView.tsx');
  assert.ok(mv.includes('inline-flex items-center gap-1 min-h-8 font-bold text-indigo-700 dark:text-indigo-300'), '闪卡“去学第1章”按钮 min-h-8 热区保持');
  assert.ok(mv.includes('inline-flex items-center min-h-8 font-bold text-emerald-700 dark:text-emerald-300'), '闪卡“查看全部”按钮 min-h-8 热区保持');
  assert.ok(mv.includes('px-3 py-1.5 min-h-9 rounded-xl text-xs font-semibold transition cursor-pointer'), '闪卡分类筛选按钮 min-h-9 热区保持');

  const qv = read('src/components/QuizView.tsx');
  assert.ok(qv.includes('inline-flex items-center gap-2 py-1.5 text-xs font-semibold cursor-pointer select-none'), '自动秒切复选框 label 触控热区保持');
  assert.ok((qv.match(/min-h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-/g) || []).length >= 2, '精讲回看按钮 min-h-9 热区保持（错题与解析两处）');
  assert.ok(qv.includes('min-h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer'), '移出错题本按钮 min-h-9 热区保持');

  const lp = read('src/components/LessonPractice.tsx');
  assert.ok(lp.includes('px-2.5 py-1 min-h-8 font-semibold text-indigo-700 dark:text-indigo-200'), '题图放大阅读按钮 min-h-8 热区保持');
  assert.ok(lp.includes("aria-label={large?'恢复大小':'放大阅读'}"), '题图放大按钮 aria-label 契约未改');

  const css = read('src/index.css');
  assert.ok(css.includes('touch-action: manipulation;'), '交互控件设置 touch-action: manipulation 消除双击延迟');
  assert.ok(!/text-indent\s*:/.test(css), '全局 CSS 不写 text-indent');
}

// 3. K06/K07 与进度/复习核心逻辑未被样式改动波及
{
  const today = read('src/components/TodayView.tsx');
  assert.ok(today.includes('onToggleTask(block.id,0)'), '勾选任务仍传 0 分钟（不累加预估时间）');
  assert.ok(today.includes('onAddStudyMinutes(25)'), '专注满 25 分钟入账逻辑保持');
  assert.ok(today.includes("useSaved('gx-daily-budget',120)"), '每日目标仍为本机 useSaved 设置（不随备份同步）');
  assert.ok(today.includes('dailyPlan(progress,today,budget,dueCount,dueCards)'), '首页仍调用 K06 dailyPlan');
  assert.ok(today.includes("onNavigate('memory','due-cards')"), '到期闪卡入口导航保持');
  assert.ok(today.includes("onNavigate('quiz','due')"), '到期复习入口导航保持');

  const hook = read('src/hooks/useStudyProgress.ts');
  assert.ok(hook.includes('86400000*[1,1,3,7,14,30][streak]') || hook.includes('[1,1,3,7,14,30]'), '复习间隔表保持不变');
  assert.ok(hook.includes("localStorage.setItem(STORAGE_KEY+'_previous'"), '备份导入前保留本机快照逻辑保持');

  const study = read('src/study.ts');
  assert.ok(study.includes("const keys=['gx-bookmarks','gx-path','gx-project','gx-cases','gx-checks','gx-mastery']"), '备份 extras keys 未改（gx-daily-budget 不随备份导出）');

  const bf = read('src/components/BookFigures.tsx');
  assert.ok(!bf.includes('<button') && !bf.includes('点击放大'), '教材配图保持静态无放大按钮/提示');
  const gp = read('src/components/GuidePoints.tsx');
  assert.ok(gp.includes('indent-[2em]'), '正文自然段保留 indent-[2em] 首行缩进');
}


// 5. 第 2 轮补充实测小热区提升（矩阵过程按钮、壳层二级标签、闪卡翻页、模考标记/交卷/收藏、错题刷新）
{
  const app = read('src/App.tsx');
  assert.ok((app.match(/className=\{`px-4 py-1\.5 min-h-9 rounded-lg text-xs font-bold transition cursor-pointer/g) || []).length === 2, '学习与刷题二级子标签按钮 min-h-9 保持');
  const mv = read('src/components/MemoryView.tsx');
  assert.ok(mv.includes('w-full text-left px-2 py-1.5 min-h-8 rounded-lg text-[11px]'), '49过程矩阵过程按钮 min-h-8 保持');
  assert.ok((mv.match(/px-3 py-1\.5 min-h-9 rounded-lg border text-xs font-semibold/g) || []).length === 2, '闪卡上一张/下一张 min-h-9 保持');
  const wr = read('src/components/WrongReviewPanel.tsx');
  assert.ok(wr.includes('px-3 py-1.5 min-h-8 text-xs font-semibold text-amber-800'), '错题刷新分组列表 min-h-8 保持');
  const qv = read('src/components/QuizView.tsx');
  assert.ok(qv.includes('px-2.5 py-1 min-h-8 rounded-lg text-xs font-semibold border cursor-pointer'), '模考标记按钮 min-h-8 保持');
  assert.ok(qv.includes('px-3.5 py-1.5 min-h-9 rounded-lg bg-emerald-700 hover:bg-emerald-800'), '模考交卷评分按钮 min-h-9 保持');
  assert.ok(qv.includes('px-2.5 py-1.5 min-h-8 rounded-xl text-xs font-medium border'), '章节选择按钮 min-h-8 保持');
  assert.ok(qv.includes('p-1.5 min-h-8 min-w-8 inline-flex items-center justify-center rounded-lg border cursor-pointer'), '收藏本题图标按钮 min-h-8 min-w-8 保持');
}

console.log('Checked K09 shell contrast handoff, deduplicated touch-target classes, K06/K07 timer and plan contracts and typography red lines');
