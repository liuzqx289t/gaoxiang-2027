import { build } from 'esbuild';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Pure Node check: bundle studyPlan.ts standalone (no catalog.ts / prebuild dependency)
const result = await build({
  entryPoints: ['src/data/studyPlan.ts'],
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'));
const { STUDY_PLAN_WEEKS, planBlockAction } = mod;

assert.equal(STUDY_PLAN_WEEKS.length, 23, '保留 23 周计划');

const blocks = [];
for (const w of STUDY_PLAN_WEEKS) {
  w.dailyTemplate.forEach((d, idx) => {
    assert.equal(d.blocks.length, 3, `每周 ${w.week} 每天保持 3 个任务块`);
    d.blocks.forEach((b, bi) => {
      const expectedId = `w${w.week}-d${idx + 1}-b${bi + 1}`;
      assert.equal(b.id, expectedId, `任务位置 ID 不变: ${expectedId}`);
      const expectedMinutes = w.isHoliday ? [25, 20, 15][bi] : [50, 45, 25][bi];
      assert.equal(b.minutes, expectedMinutes, `任务分钟未改: ${b.id}`);
      assert.equal(typeof b.title, 'string');
      assert.ok(b.title.trim().length > 0);
      blocks.push(b);
    });
  });
}
assert.equal(blocks.length, 483, '总任务块保持 483');
assert.equal(new Set(blocks.map((b) => b.id)).size, 483, '483 个任务 ID 全唯一');

// Cross-check with Codex's committed baseline manifest (计划任务入口.json)
const manifestUrl = new URL('../../logs/records/2026-12-28_1640_Codex_入口审查与本机进度保护/计划任务入口.json', import.meta.url);
assert.ok(fs.existsSync(manifestUrl), 'Codex 入口基准清单文件存在');
const manifest = JSON.parse(fs.readFileSync(manifestUrl, 'utf8'));
assert.equal(manifest.total, 483);
assert.equal(manifest.reminders.length, 19, '基准 19 个原 dashboard 提醒');
assert.equal(manifest.redirects.length, 175, '基准 175 个替代映射');

// 175 materialPending: target & chapter destination preserved 1:1 with baseline redirects
const redirectMap = new Map(manifest.redirects.map((r) => [r.id, r]));
const pending = blocks.filter((b) => b.materialPending);
assert.equal(pending.length, 175, '175 个资料筹备中替代任务数量不变');
for (const b of pending) {
  assert.equal(b.targetTab, 'chapters', `替代任务仍跳章节精讲: ${b.id}`);
  const ref = redirectMap.get(b.id);
  assert.ok(ref, `替代任务 ID 在基准清单中: ${b.id}`);
  assert.equal(b.targetFilter, ref.path, `章节目的地 targetFilter 与基准一致: ${b.id}`);
  assert.ok(!b.title.startsWith('先学对应精讲'), `标题不再用操作话术覆盖原任务本意: ${b.id}`);
  assert.ok(!b.detail.includes('现先学习对应精讲打基础'), `详情不再叠加重复筹备话术: ${b.id}`);
}
// Titles remain distinguishable for different original tasks mapping to same lesson
const pendingTitles = new Set(pending.map((b) => b.title));
assert.ok(pendingTitles.size >= 120, `175 个替代任务保留原题后标题多样（实际 ${pendingTitles.size} 种），不再被统一前缀压成少量重名`);

// 19 original dashboard items: exact per-item classification via planBlockAction
const byId = new Map(blocks.map((b) => [b.id, b]));
const counts = { navigate: 0, export: 0, checkOnly: 0 };
const navTargets = {};
for (const r of manifest.reminders) {
  const b = byId.get(r.id);
  assert.ok(b, `原提醒任务存在: ${r.id}`);
  const a = planBlockAction(b);
  if (a.kind === 'navigate') {
    counts.navigate++;
    navTargets[a.tab] = (navTargets[a.tab] || 0) + 1;
    assert.notEqual(a.tab, 'dashboard');
    assert.notEqual(a.tab, 'today');
  } else if (a.kind === 'export') {
    counts.export++;
  } else if (a.kind === 'check-only') {
    counts.checkOnly++;
    assert.ok(!`${b.title}${b.detail}`.includes('论文库就绪'), `去未开放承诺: ${b.id}`);
    assert.ok(!`${b.title}`.includes('10大案例二刷'), `去未开放承诺标题: ${b.id}`);
  }
}
assert.deepEqual(counts, { navigate: 4, export: 1, checkOnly: 14 }, '19 条原 dashboard 精确分为 4 数据回顾 + 1 导出 + 14 线下勾选');
assert.equal(byId.get('w20-d6-b3') && planBlockAction(byId.get('w20-d6-b3')).kind, 'export', '导出备份任务直达导出');
assert.deepEqual(
  { 'w10-d6-b3': planBlockAction(byId.get('w10-d6-b3')), 'w12-d7-b1': planBlockAction(byId.get('w12-d7-b1')), 'w21-d7-b1': planBlockAction(byId.get('w21-d7-b1')) },
  {
    'w10-d6-b3': { kind: 'navigate', tab: 'quiz', filter: 'mock', label: '查看模考成绩' },
    'w12-d7-b1': { kind: 'navigate', tab: 'quiz', filter: 'wrong', label: '回顾错题本' },
    'w21-d7-b1': { kind: 'navigate', tab: 'mine', label: '查看学习统计' },
  },
  '关键数据回顾任务直达目标精确'
);

// Calendar-specific reminders no longer assume a holiday or a confirmed exam day.
assert.equal(byId.get('w20-d7-b1').title,'梳理最后阶段冲刺安排');
assert.equal(byId.get('w23-d7-b3').title,'核对准考证、身份证和出行安排');
const changedTitleIds = new Set(['w20-d7-b1','w23-d7-b3','w19-d7-b1', 'w16-d7-b2']);
for (const r of manifest.reminders) {
  const b = byId.get(r.id);
  if (!changedTitleIds.has(r.id)) assert.equal(b.title, r.title, `无需改标题的提醒标题保持原文: ${r.id}`);
}

// All 483 blocks: zero self-jumps; exact global action distribution
let allNav = 0, allExp = 0, allCheckOnly = 0;
const allNavTargets = {};
for (const b of blocks) {
  const a = planBlockAction(b);
  if (a.kind === 'navigate') {
    allNav++;
    assert.notEqual(a.tab, 'dashboard', `禁止跳回 dashboard 自跳转: ${b.id}`);
    assert.ok(['chapters', 'quiz', 'memory', 'mine'].includes(a.tab), `合法目标标签: ${b.id} -> ${a.tab}`);
    allNavTargets[a.tab] = (allNavTargets[a.tab] || 0) + 1;
  } else if (a.kind === 'export') {
    allExp++;
  } else {
    allCheckOnly++;
    assert.equal(b.targetTab, 'dashboard', 'check-only 仅用于线下提醒项');
  }
}
assert.deepEqual([allNav, allExp, allCheckOnly], [468, 1, 14], '全 483 项动作分布 468 导航 + 1 导出 + 14 线下勾选');
assert.deepEqual(allNavTargets, { chapters: 230, quiz: 125, memory: 112, mine: 1 }, '导航目的地分布精确且 0 原地跳转');

// UI & source contract checks
const todaySrc = fs.readFileSync('src/components/TodayView.tsx', 'utf8').replace(/\r\n/g, '\n');
const appSrc = fs.readFileSync('src/App.tsx', 'utf8').replace(/\r\n/g, '\n');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

assert.ok(todaySrc.includes('planBlockAction(block)'), 'TodayView 使用统一动作决策函数');
assert.ok(/onToggleTask\(block\.id,\s*0\)/.test(todaySrc), '勾选任务传 0 分钟（不与计时重复累计）');
assert.ok(todaySrc.includes("action.kind==='check-only'"), '线下提醒 check-only 分支存在');
assert.ok(todaySrc.includes('线下提醒 · 完成后勾选即可'), '线下提醒标识文案存在');
assert.ok(todaySrc.includes('handlePlanExport(block.id)'), '导出按钮调用已有导出');
assert.ok(todaySrc.includes('onExportBackup()'), '调用已有 onExportBackup');
const pendingHint = '专项资料未开放 · 暂以对应精讲替代';
assert.equal(todaySrc.split(pendingHint).length - 1, 1, '资料未开放提示在 TodayView 中仅定义一次且只渲染一处');
assert.ok(!todaySrc.includes('资料筹备中 · 待补充资料（可先学对应精讲）'), '旧重复提示行已移除');
assert.ok(!todaySrc.includes('onNavigate(block.targetTab'), '不再直接盲跳 block.targetTab（防止 dashboard 原地跳）');
assert.ok(todaySrc.includes("onNavigate('memory','due-cards')"), '到期闪卡入口保持');
assert.ok(todaySrc.includes("onNavigate('quiz','due')"), '到期复习入口保持');
for (const keep of ['回到今日安排', '预览下一天任务', 'setPreview(null)', 'setPreview((selectedWeek-1)*7+d.dayOffset-1)']) {
  assert.ok(todaySrc.includes(keep), `预览与切换逻辑保留: ${keep}`);
}
assert.ok(todaySrc.includes('min-h-10') && todaySrc.includes('min-h-11'), 'K09 触控热区样式保留');

assert.ok(appSrc.includes("else if (tab === 'mine')") && appSrc.includes("setSection('mine')"), 'App navigate 支持直达我的学习数据');
for (const navLabel of ['首页', '学习', '刷题', '我的']) {
  assert.ok(new RegExp(`label:\\s*'${navLabel}'`).test(appSrc), `四个主导航保留: ${navLabel}`);
}
assert.ok(!appSrc.includes("label: '素材'") && appSrc.includes('grid-cols-4'), '素材入口暂停，手机四列');

const requiredChecks = [
  'check-guide01.mjs', 'check-guides.mjs', 'check-bank.mjs', 'check-learning.mjs', 'check-question-ui.mjs',
  'check-smart-practice.mjs', 'check-wrong-review.mjs', 'check-responsive-layout.mjs', 'check-daily-plan.mjs',
  'check-shell-touch.mjs', 'check-progress-storage.mjs', 'check-plan-entries.mjs',
];
for (const c of requiredChecks) assert.ok(pkg.scripts.check.includes(c), `package.json check 保留检查脚本: ${c}`);

console.log('Plan entries passed: 483 IDs/minutes preserved, 175 chapter redirects & single pending notice verified, 19 dashboard items resolved (1 export, 4 review, 14 check-only), 468 navigations with 0 self-jumps');
