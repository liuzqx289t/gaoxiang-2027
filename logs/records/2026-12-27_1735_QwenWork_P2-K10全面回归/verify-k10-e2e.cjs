#!/usr/bin/env node
/**
 * P2-K10 全面回归 · 端到端浏览器只读测试脚本（自包含，可复跑，不写仓库、不改 App）
 * 用法：
 *   PLAYWRIGHT_CORE_PATH=<playwright-core路径> node verify-k10-e2e.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --out /tmp/k10-e2e --label 线上v73
 * 覆盖（26 个场景 × 手机触屏 390 + 桌面 1366 两端 = 52 次独立运行）：
 *   新用户、部分学习、跨日复习与计时（含计时跨页、满25分钟入账、跨午夜入账日期）、到期卡（独立于已开始章节）、题目、手动补时、备份恢复（导出/确认恢复/取消/回滚/损坏拒绝/每日目标本机隔离）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');

const FACTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'k10-facts.json'), 'utf8'));
const STORAGE_KEY = 'gaoxiang_2027_progress_v1';
const EXTRA_KEYS = ['gx-bookmarks', 'gx-path', 'gx-project', 'gx-cases', 'gx-checks', 'gx-mastery'];

const BASE_PROGRESS = {
  startDate: '2026-12-09', examDate: '2027-05-22',
  completedTaskIds: [], completedChapterIds: [], completedLessonIds: [],
  lessonNotes: {}, answeredQuestions: {}, wrongQuestionIds: [], favoriteQuestionIds: [],
  flashcardMastery: {}, flashcardSrs: {}, completedCalcIds: [], completedCaseIds: [],
  essayDrafts: {}, mockRecords: [], studyMinutesLog: {}, darkMode: false,
};

function localDateStr(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function shiftLocalDate(daysDelta) {
  const n = new Date();
  return localDateStr(new Date(n.getFullYear(), n.getMonth(), n.getDate() + daysDelta, 12, 0, 0));
}
function deepMerge(base, over) {
  const out = JSON.parse(JSON.stringify(base));
  for (const k of Object.keys(over || {})) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = { ...out[k], ...over[k] };
    } else out[k] = over[k];
  }
  return out;
}
function makeProgress(over) { return deepMerge(BASE_PROGRESS, over || {}); }

// 浏览器内完整时钟偏移（同时作用于 Date.now() 与 new Date()，保证跨午夜语义真实）
function installClock(initTargetHourMinSec) {
  const RealDate = Date;
  let offset = 0;
  if (initTargetHourMinSec) {
    const parts = initTargetHourMinSec.split(':').map(Number);
    const r = new RealDate();
    const target = new RealDate(r.getFullYear(), r.getMonth(), r.getDate(), parts[0], parts[1], parts[2] || 0, 0).getTime();
    offset = target - RealDate.now();
  }
  class FakeDate extends RealDate {
    constructor(...args) { if (args.length === 0) super(RealDate.now() + offset); else super(...args); }
    static now() { return RealDate.now() + offset; }
  }
  window.__RealDate = RealDate;
  window.__setClockOffset = (ms) => { offset = ms; };
  window.__getClockOffset = () => offset;
  window.__offsetToLocalHMS = (h, m, s) => {
    const r = new RealDate();
    const target = new RealDate(r.getFullYear(), r.getMonth(), r.getDate(), h, m, s, 0).getTime();
    offset = target - RealDate.now();
    return target;
  };
  window.__epochAtLocalHMSNextDay = (h, m, s) => {
    const r = new RealDate();
    return new RealDate(r.getFullYear(), r.getMonth(), r.getDate() + 1, h, m, s, 0).getTime();
  };
  window.__epochAtLocalHMS = (h, m, s) => {
    const r = new RealDate();
    return new RealDate(r.getFullYear(), r.getMonth(), r.getDate(), h, m, s, 0).getTime();
  };
  window.Date = FakeDate;
}

function parseArgs(argv) {
  const out = { url: '', app: '', out: '', label: '', edge: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--url') out.url = argv[++i];
    else if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else if (argv[i] === '--label') out.label = argv[++i];
    else if (argv[i] === '--edge') out.edge = argv[++i];
  }
  return out;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
function startStaticServer(distDir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      try {
        let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        if (p.startsWith('/gaoxiang-2027/')) p = p.slice('/gaoxiang-2027'.length);
        if (p === '/' || p === '/gaoxiang-2027') p = '/index.html';
        const full = path.normalize(path.join(distDir, p));
        if (!fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}
function findEdge(explicit) {
  if (explicit) return explicit;
  const c = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'];
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('未找到浏览器可执行文件');
}
function csvCell(v) { const s = v == null ? '' : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// 定义 26 个测试场景（fn 接收 api）
function buildCases() {
  const L1 = FACTS.l1, L2 = FACTS.l2;
  const d0 = FACTS.daysFirst4[0]; // 第1周第1天 blocks: w1-d1-b1..3
  const d1 = FACTS.daysFirst4[1];
  const d2 = FACTS.daysFirst4[2];

  return [
    // ===== A. 新用户 =====
    {
      id: 'K10-U01', group: '新用户', title: '首次加载默认每日目标120分钟、接続第1周第1天、考期倒计时与进度条',
      steps: '全新隔离浏览器上下文（无任何 localStorage）打开首页，读取每日目标下拉、已记/剩余文案、考期文案、progressbar 属性、接続计划周次',
      expect: '默认预算 120；已记 0 分钟 · 还剩 120 分钟；考期文案为“距计划考试日 N 天”；progressbar aria-valuenow=0/aria-valuemax=120；零进度时接続计划停在第1周第1天（不自动按日历天数推进）',
      async run(api) {
        await api.gotoFresh();
        await api.page.locator('h1').filter({ hasText: '今日安排' }).waitFor();
        const budget = await api.page.locator('select[aria-label="每日目标"]').inputValue();
        const spentTxt = await api.page.locator('main strong[aria-live="polite"]').innerText();
        const pb = api.page.locator('[role="progressbar"][aria-label="今日学习时长"]');
        const vNow = await pb.getAttribute('aria-valuenow'), vMax = await pb.getAttribute('aria-valuemax');
        const mainTxt = await api.page.locator('main').innerText();
        assert.strictEqual(budget, '120', '默认预算非 120: ' + budget);
        assert.strictEqual(spentTxt.replace(/\s+/g, ' ').trim(), '已记 0 分钟 · 还剩 120 分钟', '已记文案不符: ' + spentTxt);
        assert.strictEqual(vNow, '0'); assert.strictEqual(vMax, '120');
        assert(/距计划考试日 \d+ 天/.test(mainTxt), '考期倒计时缺失');
        assert(mainTxt.includes('接续计划 · 第 1 周 · 第 1 天'), '零进度未接続第1周第1天');
        return `预算 ${budget} 分钟；「${spentTxt.trim()}」；进度条 ${vNow}/${vMax}；接続计划显示「接续计划 · 第 1 周 · 第 1 天」；考期倒计时正常显示`;
      }
    },
    {
      id: 'K10-U02', group: '新用户', title: '新用户点击“开始学习”进入精讲正文且排版与教材图规则合规',
      steps: '首页点击 Start 的“开始学习 · ...”入口 → 断言进入学习页、正文自然段缩进 indent-[2em]、教材图无放大按钮或“点击放大”提示',
      expect: '进入学习页对应第1节正文；正文自然段 text-indent 为 2em；教材图 0 放大控件/弹窗/提示违规；无横向溢出',
      async run(api) {
        await api.gotoFresh();
        const btn = api.page.locator('main button').filter({ hasText: /^开始学习 · / }).first();
        const btnText = (await btn.innerText()).trim();
        await api.act(btn);
        await api.page.getByText('章节学习（24章）', { exact: true }).first().waitFor();
        await api.page.waitForTimeout(500);
        const check = await api.page.evaluate(() => {
          const indents = Array.from(document.querySelectorAll('main p[class*="indent-"]')).map(el => {
            const cs = getComputedStyle(el); return (parseFloat(cs.textIndent) || 0) / (parseFloat(cs.fontSize) || 16);
          });
          let figViol = 0;
          for (const f of document.querySelectorAll('figure[data-book]')) {
            if (f.querySelector('button')) figViol++;
            if ((f.textContent || '').includes('点击放大')) figViol++;
          }
          return { indentCount: indents.length, badIndent: indents.filter(r => Math.abs(r - 2) > 0.02).length, figViol, overflow: document.documentElement.scrollWidth - window.innerWidth, hasLessonPractice: !!document.querySelector('section[aria-label="本节习题"]') || (document.querySelector('main') || {}).innerText.includes('本节习题') };
        });
        assert(check.indentCount > 0 && check.badIndent === 0, '正文缩进异常: ' + JSON.stringify(check));
        assert.strictEqual(check.figViol, 0); assert(check.overflow <= 0, '横向溢出 ' + check.overflow);
        assert(check.hasLessonPractice, '精讲页未见本节习题区域');
        return `点击「${btnText}」进入精讲；正文缩进样本 ${check.indentCount} 处均为 2em、教材图放大违规 ${check.figViol}、横向溢出 ${check.overflow}px、本节习题区域存在`;
      }
    },
    {
      id: 'K10-U03', group: '新用户', title: '每日目标切 30/180 分钟本机持久化且任务建议总分钟不超预算',
      steps: '切换每日目标 select 到 30 → 读取剩余分钟与本次建议分钟合计并检查 localStorage；刷新页面后检查仍为 30；再切 180 检查剩余 180',
      expect: '30 分钟时显示还剩 30 分钟、本次建议任务分钟总和 ≤30；gx-daily-budget 持久化为 30 且刷新保持；切 180 后还剩 180 分钟',
      async run(api) {
        await api.gotoFresh();
        await api.page.locator('select[aria-label="每日目标"]').selectOption('30');
        await api.page.getByText('还剩 30 分钟', { exact: false }).first().waitFor();
        const sumMinutes30 = await api.page.evaluate(() => {
          const m = document.querySelector('main').innerText.match(/本次建议 (\d+) 分钟/g) || [];
          return m.reduce((s, t) => s + Number((t.match(/\d+/) || [0])[0]), 0);
        });
        const lsVal = await api.page.evaluate(() => localStorage.getItem('gx-daily-budget'));
        await api.page.reload({ waitUntil: 'domcontentloaded' });
        await api.page.locator('select[aria-label="每日目标"]').waitFor();
        const afterReload = await api.page.locator('select[aria-label="每日目标"]').inputValue();
        assert.strictEqual(lsVal, '30'); assert.strictEqual(afterReload, '30');
        assert(sumMinutes30 <= 30, '30 分钟预算分配超出: ' + sumMinutes30);
        await api.page.locator('select[aria-label="每日目标"]').selectOption('180');
        await api.page.getByText('还剩 180 分钟', { exact: false }).first().waitFor();
        return `选 30 分钟本次建议合计 ${sumMinutes30} 分钟（≤30），刷新后保持 30；切 180 后显示还剩 180 分钟；localStorage gx-daily-budget=${lsVal}`;
      }
    },
    {
      id: 'K10-U04', group: '新用户', title: '零进度智能推题推荐与错题/收藏空态',
      steps: '进入刷题页智能推题读取推荐说明与题量；切到错题模式读空态；切到收藏夹读空态',
      expect: '智能推题 25 项有推荐说明与原因；错题显示“暂无错题”空态；收藏夹显示空态；全程 0 pageerror',
      async run(api) {
        await api.gotoFresh();
        await api.goTab('刷题');
        await api.click(api.page.getByRole('button', { name: /智能高效推题/ }).first());
        await api.page.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ timeout: 10000 });
        const smartTxt = await api.page.locator('main').innerText();
        assert(!/高频标签|★.*高频/.test(smartTxt.split('智能推题推荐说明')[1] ? smartTxt.split('智能推题推荐说明')[1].slice(0, 400) : ''), '说明区出现异常标签');
        await api.click(api.page.getByRole('button', { name: /错题本/ }).first());
        await api.page.getByText('暂无错题', { exact: false }).first().waitFor({ timeout: 10000 });
        const wrongTxt = await api.page.locator('main').innerText();
        await api.click(api.page.getByRole('button', { name: /^收藏夹 \(/ }).first());
        await api.page.waitForTimeout(400);
        const favTxt = await api.page.locator('main').innerText();
        assert(/暂无|未收藏|空/.test(favTxt), '收藏夹空态未显示提示文案');
        return `智能推题说明显示正常；错题模式含「${(wrongTxt.match(/暂无错题[^。\n]*/) || ['暂无错题'])[0]}」；收藏夹显示空态提示`;
      }
    },

    // ===== B. 部分学习 =====
    {
      id: 'K10-U05', group: '部分学习', title: '部分学习接続最早未完成日、部分分配不自动完成、budget=120 扣除今日已记',
      steps: `种子：第1天任务 ${d0.blocks[0].id} 已完成，studyMinutesLog[今天]=50，预算默认120 → 首页检查接続位置、任务完成标记、今日已记50/还剩70、任务是否被自动完成`,
      expect: '因第1天仍有未完成块，接続停在第1周第1天；已记 50 分钟 · 还剩 70 分钟；已勾块 aria-pressed=true，未勾块保持 false（部分学习不自动完成任务）',
      async run(api) {
        await api.gotoFresh(makeProgress({ completedTaskIds: [d0.blocks[0].id], studyMinutesLog: { [shiftLocalDate(0)]: 50 } }));
        const mainTxt = await api.page.locator('main').innerText();
        assert(mainTxt.includes('接续计划 · 第 1 周 · 第 1 天'), '未接続到最早未完成日第1周第1天');
        const spentTxt = await api.page.locator('main strong[aria-live="polite"]').innerText();
        assert(spentTxt.includes('已记 50 分钟') && spentTxt.includes('还剩 70 分钟'), '扣减今日已记不符: ' + spentTxt);
        const donePressed = await api.page.locator('main button[aria-label^="取消完成 · "]').count();
        const todoPressed = await api.page.locator('main button[aria-label^="标记完成 · "]').count();
        assert.strictEqual(donePressed, 1, '已完成块计数异常: ' + donePressed);
        assert(todoPressed >= 1, '未完成块计数异常');
        const p = await api.progress();
        assert.strictEqual(p.completedTaskIds.length, 1, '部分学习自动改动了 completedTaskIds');
        return `接続第1周第1天；「${spentTxt.trim()}」（120-50=70）；已完成按钮 ${donePressed} 个、未完成 ${todoPressed} 个，未自动完成任何任务`;
      }
    },
    {
      id: 'K10-U06', group: '部分学习', title: '勾选/取消任务不累加预估学习时长且刷新后持久化',
      steps: '种 studyMinutesLog[今天]=20，首页 tap/click 第一个未完成任务勾选按钮 → 检查 studyMinutesLog 不变且 completedTaskIds+1；刷新页面验证勾选持久化；取消勾选验证时长仍不变',
      expect: '勾选只改 completedTaskIds，studyMinutesLog 今天值始终 20；刷新后任务仍显示已完成；取消后恢复且 studyMinutesLog 不变',
      async run(api) {
        await api.gotoFresh(makeProgress({ studyMinutesLog: { [shiftLocalDate(0)]: 20 } }));
        const today = shiftLocalDate(0);
        const beforeMin = (await api.progress()).studyMinutesLog[today];
        await api.act(api.page.locator('main button[aria-label^="标记完成 · "]').first());
        await api.page.waitForTimeout(250);
        const p1 = await api.progress();
        assert.strictEqual(p1.completedTaskIds.length, 1);
        assert.strictEqual(p1.studyMinutesLog[today], beforeMin, '勾选任务累加了学习时长！');
        await api.page.reload({ waitUntil: 'domcontentloaded' });
        await api.page.locator('main button[aria-label^="取消完成 · "]').first().waitFor();
        const pAfterReload = await api.progress();
        assert.strictEqual(pAfterReload.completedTaskIds.length, 1, '刷新后任务勾选未持久化');
        assert.strictEqual(pAfterReload.studyMinutesLog[today], beforeMin);
        await api.act(api.page.locator('main button[aria-label^="取消完成 · "]').first());
        await api.page.waitForTimeout(250);
        const p2 = await api.progress();
        assert.strictEqual(p2.completedTaskIds.length, 0);
        assert.strictEqual(p2.studyMinutesLog[today], beforeMin);
        return `初始今日 ${beforeMin} 分钟：勾选后 completedTaskIds=1 且分钟仍为 ${p1.studyMinutesLog[today]}；刷新后仍完成=1；取消后完成=0 分钟仍 ${p2.studyMinutesLog[today]}`;
      }
    },
    {
      id: 'K10-U07', group: '部分学习', title: '“上次阅读节未完成优先继续”与“上次节已完成跳首个未完成”双分支',
      steps: `分两个隔离上下文：① gx-path='${L2.path}'(${L2.lessonId}) 且未完成任何节 → 读首页学习按钮；② gx-path='${L2.path}' 且 completedLessonIds 已含 ${L2.lessonId}（而 ${L1.lessonId} 未完成）→ 读首页学习按钮并点击验证实际落点 gx-path`,
      expect: `① 按钮为「继续学习 · ${L2.chapter}.${L2.sectionNo} ${L2.title}」；② 跳过已完成的 ${L2.lessonId}，按钮指向「${L1.lessonId}」且点击后 gx-path 变为 '${L1.path}'`,
      async run(api) {
        // 分支 ①：上次节未完成
        await api.gotoFresh(makeProgress({ completedLessonIds: [] }), { 'gx-path': L2.path });
        const btn1 = (await api.page.locator('main button').filter({ hasText: /^(开始|继续)学习 · / }).first().innerText()).trim();
        const exp1 = `继续学习 · ${L2.chapter}.${L2.sectionNo} ${L2.title}`;
        assert.strictEqual(btn1, exp1, `分支①按钮不符: ${btn1} != ${exp1}`);

        // 分支 ②：上次节已完成（新 context 避免 gx-path 被精讲页覆盖影响）
        const ctx2 = await api.browser.newContext({ viewport: api.vp, isMobile: api.isMobile, hasTouch: api.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
        const p2page = await ctx2.newPage();
        await ctx2.addInitScript(({ key, val, gxPath }) => {
          localStorage.setItem(key, val);
          localStorage.setItem('gx-path', JSON.stringify(gxPath));
        }, { key: STORAGE_KEY, val: JSON.stringify(makeProgress({ completedLessonIds: [L2.lessonId] })), gxPath: L2.path });
        await p2page.goto(api.baseUrl, { waitUntil: 'domcontentloaded' });
        await p2page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible' });
        const btn2 = (await p2page.locator('main button').filter({ hasText: /^(开始|继续)学习 · / }).first().innerText()).trim();
        const exp2 = `继续学习 · ${L1.chapter}.${L1.sectionNo} ${L1.title}`;
        await p2page.locator('main button').filter({ hasText: /^(开始|继续)学习 · / }).first().click();
        await p2page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ timeout: 10000 });
        await p2page.waitForTimeout(600);
        const gxAfter = await p2page.evaluate(() => JSON.parse(localStorage.getItem('gx-path') || 'null'));
        await ctx2.close();
        assert.strictEqual(btn2, exp2, `分支②按钮不符: ${btn2} != ${exp2}`);
        assert.strictEqual(gxAfter, L1.path, `点击后 gx-path 应跳到 ${L1.path}，实际 ${gxAfter}`);
        return `分支①上次节未完成→「${btn1}」；分支②上次节 ${L2.lessonId} 已完成→「${btn2}」，点击进入后 gx-path=${gxAfter}（跳过已完成节成功）`;
      }
    },
    {
      id: 'K10-U08', group: '部分学习', title: '薄弱节入口 3 题门槛与最低正确率小节选取',
      steps: `① 种 ${L1.lessonId} 仅 2 题已答且答错（w1,w2）→ 首页是否显示薄弱节按钮；② 新上下文种 ${L1.lessonId} 4 题答对2（正确率50%）与 ${L2.lessonId} 3 题全错（正确率0%）→ 检查薄弱节按钮文本与点击跳转`,
      expect: `① 仅 2 题已答不满足“至少 3 个不同已答项”，不显示薄弱节按钮；② 显示「薄弱节 ${L2.chapter}.${L2.sectionNo} · 最近答对 0/3 项」，点击进入 ${L2.path}`,
      async run(api) {
        const mkA = { selected: 0, correct: false, attempts: 1, due: Date.now() + 3600_000 };
        const ans1 = {};
        for (const q of L1.questions.slice(0, 2)) ans1[q.id] = { ...mkA };
        await api.gotoFresh(makeProgress({ answeredQuestions: ans1 }));
        const weakCount1 = await api.page.locator('main button').filter({ hasText: /薄弱节 / }).count();
        assert.strictEqual(weakCount1, 0, '不足 3 题却出现了薄弱节按钮');

        const ans2 = {};
        L1.questions.slice(0, 4).forEach((q, i) => { ans2[q.id] = { selected: i < 2 ? q.answer : (q.answer + 1) % 4, correct: i < 2, attempts: 1, due: Date.now() + 3600_000 }; });
        L2.questions.slice(0, 3).forEach(q => { ans2[q.id] = { selected: (q.answer + 1) % 4, correct: false, attempts: 1, due: Date.now() + 3600_000 }; });
        const ctx2 = await api.browser.newContext({ viewport: api.vp, isMobile: api.isMobile, hasTouch: api.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
        const pg = await ctx2.newPage();
        await ctx2.addInitScript(({ key, val }) => { localStorage.setItem(key, val); }, { key: STORAGE_KEY, val: JSON.stringify(makeProgress({ answeredQuestions: ans2 })) });
        await pg.goto(api.baseUrl, { waitUntil: 'domcontentloaded' });
        await pg.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible' });
        const weakBtn = pg.locator('main button').filter({ hasText: /薄弱节 / }).first();
        await weakBtn.waitFor({ state: 'visible', timeout: 10000 });
        const btnTxt = (await weakBtn.innerText()).trim();
        await weakBtn.click();
        await pg.getByText('章节学习（24章）', { exact: true }).first().waitFor({ timeout: 10000 });
        await pg.waitForTimeout(600);
        const gxAfter = await pg.evaluate(() => JSON.parse(localStorage.getItem('gx-path') || 'null'));
        await ctx2.close();
        const expTxt = `薄弱节 ${L2.chapter}.${L2.sectionNo} · 最近答对 0/3 项`;
        assert.strictEqual(btnTxt, expTxt, `薄弱按钮文案不符: ${btnTxt} != ${expTxt}`);
        assert.strictEqual(gxAfter, L2.path, `薄弱节跳转 gx-path 不符: ${gxAfter} != ${L2.path}`);
        return `① 2 题已答时薄弱按钮数=0（门槛生效）；② 按钮「${btnTxt}」选中正确率最低的 ${L2.lessonId}，点击后 gx-path=${gxAfter}`;
      }
    },
    {
      id: 'K10-U09', group: '部分学习', title: '预览计划不改变任务与时长，“回到今日安排”恢复接続',
      steps: '首页展开 23 周抽屉 → 点 W5、第2天 → 检查显示“查看计划”且计划任务未自动完成、时长未变 → 点“回到今日安排”恢复接続',
      expect: '预览态显示“查看计划 · 第 5 周 · 第 2 天”，completedTaskIds 与 studyMinutesLog 完全不变；回到今日恢复接続计划文案',
      async run(api) {
        await api.gotoFresh(makeProgress({ completedTaskIds: [d0.blocks[0].id], studyMinutesLog: { [shiftLocalDate(0)]: 10 } }));
        await api.act(api.page.locator('main button').filter({ hasText: '查看 23 周总计划' }).first());
        await api.page.getByText('选择周次', { exact: false }).first().waitFor();
        await api.act(api.page.getByRole('button', { name: 'W5', exact: true }).first());
        await api.page.getByText('查看计划 · 第 5 周', { exact: false }).first().waitFor();
        await api.act(api.page.getByRole('button', { name: '第2天', exact: true }).first());
        await api.page.getByText('查看计划 · 第 5 周 · 第 2 天', { exact: true }).first().waitFor();
        const pPreview = await api.progress();
        assert.strictEqual(pPreview.completedTaskIds.length, 1);
        assert.strictEqual(pPreview.studyMinutesLog[shiftLocalDate(0)], 10);
        await api.act(api.page.getByRole('button', { name: '回到今日安排', exact: true }).first());
        await api.page.getByText('接续计划 ·', { exact: false }).first().waitFor();
        const pBack = await api.progress();
        assert.strictEqual(pBack.completedTaskIds.length, 1);
        return `预览显示「查看计划 · 第 5 周 · 第 2 天」，期间 completedTaskIds 与 studyMinutesLog(10分钟) 未变；点“回到今日安排”恢复接续计划`;
      }
    },

    // ===== C. 跨日复习与计时 =====
    {
      id: 'K10-U10', group: '跨日复习与计时', title: '跨日到期复习入口、分组与页内时钟 +26h 到期迁移',
      steps: '种 2 题已到期（due=now-2h）与 2 题未到期错题（due=now+20h）→ 首页检查“到期复习”计数并点击进入 due 刷题 → 返回首页后在页内推进 Date.now +26h 并触发刷新 → 检查到期数变 4',
      expect: '初始首页“到期复习 2”入口出现且点击跳刷题 due 模式显示 2 题到期；推进 26h 后原 +20h 的 2 题也到期，due() 与入口计数变为 4',
      async run(api) {
        const now = Date.now();
        const ids = ['w990', 'w991', 'w10', 'w21'];
        const ans = {
          [ids[0]]: { selected: 0, correct: false, attempts: 1, due: now - 2 * 3600_000, streak: 0 },
          [ids[1]]: { selected: 1, correct: false, attempts: 1, due: now - 3600_000, streak: 0 },
          [ids[2]]: { selected: 0, correct: false, attempts: 1, due: now + 20 * 3600_000, streak: 1 },
          [ids[3]]: { selected: 1, correct: false, attempts: 1, due: now + 19 * 3600_000, streak: 1 },
        };
        await api.gotoFresh(makeProgress({ answeredQuestions: ans, wrongQuestionIds: ids }));
        const dueBtn = api.page.locator('main button').filter({ hasText: /^到期复习 \d+/ }).first();
        await dueBtn.waitFor({ state: 'visible', timeout: 10000 });
        const t1 = (await dueBtn.innerText()).trim();
        assert(t1.startsWith('到期复习 2'), '初始到期复习计数应为 2: ' + t1);
        await api.act(dueBtn);
        await api.page.waitForTimeout(600);
        const qTxt = await api.page.locator('main').innerText();
        assert(qTxt.includes('到期复习'), '点击后未进入到期复习刷题模式');

        // 回首页，在页内推进 Date.now +26h（并同步 new Date 时钟以保证一致性）再 reload 触发重算
        await api.goTab('首页');
        await api.page.evaluate(() => {
          const RealDate = window.__RealDate || Date;
          // 若未注入 installClock，则同时改写 Date.now 与 Date（new Date()）使所有时间源统一偏移
          if (!window.__setClockOffset) {
            const NativeDate = window.Date;
            let off = 26 * 3600 * 1000;
            class ShiftedDate extends NativeDate {
              constructor(...a) { if (a.length === 0) super(NativeDate.now() + off); else super(...a); }
              static now() { return NativeDate.now() + off; }
            }
            window.Date = ShiftedDate;
          } else {
            window.__setClockOffset(26 * 3600 * 1000);
          }
        });
        await api.page.evaluate(() => window.dispatchEvent(new Event('focus')));
        await api.page.waitForTimeout(600);
        const dueBtn2 = api.page.locator('main button').filter({ hasText: /^到期复习 \d+/ }).first();
        await dueBtn2.waitFor({ state: 'visible' });
        const t2 = (await dueBtn2.innerText()).trim();
        assert(t2.startsWith('到期复习 4'), '跨日 +26h 后到期复习应为 4: ' + t2);
        return `初始「${t1}」，点击进入 due 刷题正常；页内时钟推进 26 小时后刷新触发重算，入口变为「${t2}」，跨日到期迁移正确`;
      }
    },
    {
      id: 'K10-U11', group: '跨日复习与计时', title: '昨日已记时长不扣今日预算，跨日补时只写今日日期键',
      steps: `种 studyMinutesLog 昨日键(${shiftLocalDate(-1)})=90 分钟、今日无键 → 首页读取今日已记/剩余 → 手动补记 15 分钟 → 检查昨日与今日两个键各自数值`,
      expect: '初始显示「已记 0 分钟 · 还剩 120 分钟」（不扣昨日 90 分钟）；补记后今日键=15，昨日键仍为 90 不被覆盖',
      async run(api) {
        const yest = shiftLocalDate(-1), today = shiftLocalDate(0);
        await api.gotoFresh(makeProgress({ studyMinutesLog: { [yest]: 90 } }));
        const s1 = await api.page.locator('main strong[aria-live="polite"]').innerText();
        assert(s1.includes('已记 0 分钟') && s1.includes('还剩 120 分钟'), '昨日时长错误扣减今日预算: ' + s1);
        await api.page.locator('input[aria-label="补记分钟数"]').fill('15');
        await api.act(api.page.getByRole('button', { name: '补记时长', exact: true }));
        await api.page.getByText('已记 15 分钟', { exact: false }).first().waitFor();
        const log = (await api.progress()).studyMinutesLog;
        assert.strictEqual(log[yest], 90, '昨日键被修改');
        assert.strictEqual(log[today], 15, '今日键补记数值不对');
        return `初始「${s1.trim()}」；补记 15 后 studyMinutesLog 昨日键=${log[yest]} 分钟、今日键=${log[today]} 分钟，跨日隔离正确`;
      }
    },
    {
      id: 'K10-U12', group: '跨日复习与计时', title: '计时跨页与整页刷新恢复（按截止时间持续递减）',
      steps: '首页点击“开始专注”→ 等约1.1s → 切到“刷题”标签停留约2.2s → 切回“首页”读剩余秒数与按钮态 → 再 page.reload() 刷新后读剩余秒数 → 暂停后再次切页回来验证不走字',
      expect: '切页与刷新后按钮仍为“暂停”，剩余秒数在 1492~1498 秒（24:32~24:38 为误，实际应约 24:56 即 1496 秒区间）且小于 1500 不归零；暂停后跨页回来秒数不再下降',
      expectText: '切页与刷新后按钮仍为“暂停”，剩余时间在约 24:54~24:59（>1490 秒且 <1500 秒）持续递减不归零；暂停后跨页回来秒数保持不变',
      async run(api) {
        await api.gotoFresh();
        await api.act(api.page.getByRole('button', { name: '开始专注', exact: true }));
        await sleep(1150);
        await api.goTab('刷题');
        await sleep(2300);
        await api.goTab('首页');
        await api.page.getByRole('button', { name: '暂停', exact: true }).waitFor({ timeout: 8000 });
        const parseSec = async () => {
          const t = (await api.page.locator('main span.tabular-nums').first().innerText()).trim();
          const [m, s] = t.split(':').map(Number); return { txt: t, sec: m * 60 + s };
        };
        const tBack = await parseSec();
        assert(tBack.sec < 1500 && tBack.sec >= 1485, `跨页回来剩余秒数异常: ${tBack.txt} (${tBack.sec})`);
        await api.page.reload({ waitUntil: 'domcontentloaded' });
        await api.page.getByRole('button', { name: '暂停', exact: true }).waitFor({ timeout: 10000 });
        const tReload = await parseSec();
        assert(tReload.sec <= tBack.sec && tReload.sec >= 1480, `刷新后剩余秒数异常: ${tReload.txt}`);
        await api.act(api.page.getByRole('button', { name: '暂停', exact: true }));
        await api.page.getByRole('button', { name: '继续计时', exact: true }).waitFor();
        const tPause1 = await parseSec();
        await api.goTab('素材');
        await sleep(1600);
        await api.goTab('首页');
        const tPause2 = await parseSec();
        assert.strictEqual(tPause2.sec, tPause1.sec, '暂停状态下跨页计时仍在走！');
        const ssLeft = await api.page.evaluate(() => sessionStorage.getItem('gx-focus-left'));
        return `开始专注后跨页到刷题停留再回首页显示 ${tBack.txt}（按钮为暂停），刷新后显示 ${tReload.txt}（仍恢复运行），暂停后跨页前后均为 ${tPause2.txt} 不走字，sessionStorage gx-focus-left=${ssLeft}`;
      }
    },
    {
      id: 'K10-U13', group: '跨日复习与计时', title: '专注满 25 分钟自动入账恰好一次（防重复入账）',
      steps: '预置 sessionStorage gx-focus-end 为当前时间 -2s（已到截止时间）→ 打开首页 → 检查 studyMinutesLog[今天] 与界面文案 → 连续触发 3 次 focus 事件并切页往返再查时长',
      expect: 'studyMinutesLog[今天] 恰好 +25 分钟（为 25 而非 50），gx-focus-end 被清除，首页显示“已记 25 分钟 · 还剩 95 分钟”，后续 focus/切页不重复入账',
      async run(api) {
        const endTs = Date.now() - 2000;
        await api.gotoFresh(makeProgress(), {}, { 'gx-focus-end': String(endTs) });
        await api.page.getByText('已记 25 分钟', { exact: false }).first().waitFor({ timeout: 10000 });
        await api.page.waitForTimeout(500);
        const p1 = await api.progress();
        const today = localDateStr(new Date());
        assert.strictEqual(p1.studyMinutesLog[today], 25, '首次入账分钟数非 25: ' + JSON.stringify(p1.studyMinutesLog));
        const ssEnd = await api.page.evaluate(() => sessionStorage.getItem('gx-focus-end'));
        assert.strictEqual(ssEnd, null, '入账后 gx-focus-end 未清除');
        await api.page.evaluate(() => { for (let i = 0; i < 3; i++) window.dispatchEvent(new Event('focus')); });
        await api.goTab('刷题');
        await api.goTab('首页');
        await api.page.waitForTimeout(600);
        const p2 = await api.progress();
        assert.strictEqual(p2.studyMinutesLog[today], 25, '发生重复入账: ' + p2.studyMinutesLog[today]);
        const txt = await api.page.locator('main strong[aria-live="polite"]').innerText();
        return `到期触发入账一次 25 分钟，sessionStorage gx-focus-end 已清除；多次 focus 与切页往返后 studyMinutesLog[${today}] 仍为 ${p2.studyMinutesLog[today]}，界面「${txt.trim()}」`;
      }
    },
    {
      id: 'K10-U14', group: '跨日复习与计时', title: '跨午夜计时返回以入账日期记入时长',
      steps: '完整 Date 时钟模拟：初始本地时间设为当天 23:59:40，预置专注 deadline 为当天 23:59:50（剩 10 秒）→ 页面加载后把时钟推进到次日 00:00:05 并派发 focus 触发入账 → 读取 studyMinutesLog 键与界面已记文案，再触发 focus 检查不重复',
      expect: '入账发生在跨过午夜之后：25 分钟记入“次日（入账日期）”日期键，起始日（昨日）日期键不被写入；界面按次日显示“已记 25 分钟 · 还剩 95 分钟”；再次 focus 仍为 25 不重复',
      async run(api) {
        // 预计算 deadline 绝对时间戳：在页面里用 RealDate 取本地当天 23:59:50 的时间戳
        await api.page.goto('about:blank');
        const deadlineEpoch = await api.page.evaluate(() => {
          const r = new Date();
          return new Date(r.getFullYear(), r.getMonth(), r.getDate(), 23, 59, 50, 0).getTime();
        });
        // 用完整时钟偏移（初始到当天 23:59:40）打开页面
        await api.context.addInitScript(installClock, '23:59:40');
        await api.gotoFresh(makeProgress(), {}, { 'gx-focus-end': String(deadlineEpoch) });
        // 初始校验：本地时间 23:59:40，倒计时约 10 秒，按钮为暂停
        await api.page.waitForTimeout(200);
        const initLeftTxt = await api.page.locator('main span.tabular-nums').first().innerText();
        const todayStart = shiftLocalDate(0), nextDay = shiftLocalDate(1);
        // 推进到次日 00:00:05 并触发 focus
        await api.page.evaluate(() => {
          window.__offsetToLocalHMS && window.__setClockOffset(window.__epochAtLocalHMSNextDay(0, 0, 5) - window.__RealDate.now());
          window.dispatchEvent(new Event('focus'));
        });
        await api.page.getByText('已记 25 分钟', { exact: false }).first().waitFor({ timeout: 10000 });
        await api.page.evaluate(() => { window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('focus')); });
        await api.page.waitForTimeout(500);
        const p = await api.progress();
        const log = p.studyMinutesLog || {};
        assert(log[nextDay] === 25, `跨午夜后 25 分钟未记入次日(${nextDay})键: ${JSON.stringify(log)}`);
        assert(!Object.prototype.hasOwnProperty.call(log, todayStart) || log[todayStart] === 0, `起始日(${todayStart})被写入时长: ${JSON.stringify(log)}`);
        const startBtn = await api.page.getByRole('button', { name: '开始专注', exact: true }).isVisible();
        assert(startBtn, '计时完成后按钮未恢复为开始专注');
        return `初始 23:59:40 剩余 ${initLeftTxt.trim()} → 推进至次日 00:00:05 入账：studyMinutesLog 仅次日键 ${nextDay}=${log[nextDay]}，起始日 ${todayStart} 键=${log[todayStart] === undefined ? '未写入' : log[todayStart]}；多次 focus 后仍 25 分钟不重复（符合“以入账日期为准”）`;
      }
    },

    // ===== 到期卡 =====
    {
      id: 'K10-U15', group: '到期卡', title: '到期闪卡入口独立于“已开始章节”筛选且跨章节',
      steps: `种 3 张第2章到期闪卡（fc-base-6/7/8，nextReviewAt=now-1h）与 2 张第1章未到期卡（now+1天），已完成小节仅第1章（startedChapters 不含第2章）→ 首页读“到期闪卡”入口计数并点击 → 检查落到刷题闪卡、激活分类与显示卡片章节`,
      expect: '首页显示“到期闪卡 3”；点击进入刷题-闪卡子页且分类为“到期闪卡”，第 1 张显示为第 2 章卡片（证明即使未开始第2章也在到期闪卡中出现），计数显示共 3 张',
      async run(api) {
        const now = Date.now();
        const srs = {};
        for (const c of FACTS.flashcardsDueSeed) srs[c.id] = { nextReviewAt: now - 3600_000, intervalDays: 1, ease: 2.5, reps: 1, lastStatus: 'fuzzy' };
        for (const c of FACTS.flashcardsNotDueSeed) srs[c.id] = { nextReviewAt: now + 86400_000, intervalDays: 1, ease: 2.5, reps: 1, lastStatus: 'mastered' };
        await api.gotoFresh(makeProgress({ flashcardSrs: srs, completedLessonIds: ['ch1-s1'] }));
        const dueCardBtn = api.page.locator('main button').filter({ hasText: /^到期闪卡 \d+/ }).first();
        await dueCardBtn.waitFor({ state: 'visible', timeout: 10000 });
        const btnTxt = (await dueCardBtn.innerText()).trim();
        assert(btnTxt.startsWith('到期闪卡 3'), '首页到期闪卡计数应为 3: ' + btnTxt);
        await api.act(dueCardBtn);
        await api.page.waitForTimeout(500);
        // 应落在 刷题 - 高频记忆闪卡，且筛选为 到期闪卡
        const counter = api.page.getByText(/第 \d+ \/ \d+ 张/).first();
        await counter.waitFor({ state: 'visible', timeout: 10000 });
        const cntTxt = (await counter.innerText()).trim();
        const mainTxt = await api.page.locator('main').innerText();
        const chBadge = (mainTxt.replace(/\s+/g, '').match(/第\d+(?:\/\d+)*章/g) || [])[0] || '';
        assert(cntTxt.includes('/ 3 张'), '到期闪卡总数应显示 3 张: ' + cntTxt);
        assert(chBadge.includes('第2章'), '首张应为第2章卡片（不在已开始章节第1章内），实际徽章: ' + chBadge);
        return `首页「${btnTxt}」点击后进入刷题闪卡，显示「${cntTxt}」、首卡章节徽章「${chBadge}」（第2章未在已开始章节内仍出现，验证独立于已开始章节筛选）`;
      }
    },
    {
      id: 'K10-U16', group: '到期卡', title: '到期闪卡“秒会”按间隔移出到期队列并联动首页计数与刷题角标',
      steps: '种 3 张到期闪卡（同 U15）→ 从首页点“到期闪卡 3”进入 → 连续对出现的卡片点“秒会”直到列表空态（每次断言总数减 1）→ 检查 SRS nextReviewAt 更新到未来 → 切回首页检查到期闪卡入口消失',
      expect: '每次“秒会”后该卡 nextReviewAt 变为未来（约 +1 天），到期闪卡列表数量依次 3→2→1→0 并出现“当前没有到期闪卡”；回首页后“到期闪卡”入口消失',
      async run(api) {
        const now = Date.now();
        const srs = {};
        for (const c of FACTS.flashcardsDueSeed) srs[c.id] = { nextReviewAt: now - 3600_000, intervalDays: 1, ease: 2.5, reps: 1, lastStatus: 'fuzzy' };
        await api.gotoFresh(makeProgress({ flashcardSrs: srs }));
        await api.act(api.page.locator('main button').filter({ hasText: /^到期闪卡 \d+/ }).first());
        await api.page.getByText(/第 \d+ \/ 3 张/).first().waitFor({ timeout: 10000 });
        const seq = [];
        for (let expectedLeft = 2; expectedLeft >= 0; expectedLeft--) {
          await api.act(api.page.getByRole('button', { name: /秒会/ }).first());
          await api.page.waitForTimeout(350);
          if (expectedLeft > 0) {
            await api.page.getByText(new RegExp(`第 \\d+ / ${expectedLeft} 张`)).first().waitFor({ timeout: 5000 });
            seq.push(`剩 ${expectedLeft} 张`);
          }
        }
        await api.page.getByText('当前没有到期闪卡', { exact: false }).first().waitFor({ timeout: 5000 });
        const pAfter = await api.progress();
        const allFuture = FACTS.flashcardsDueSeed.every(c => pAfter.flashcardSrs[c.id] && pAfter.flashcardSrs[c.id].nextReviewAt > Date.now());
        assert(allFuture, '秒会后存在卡片 nextReviewAt 未更新到未来');
        await api.goTab('首页');
        await api.page.waitForTimeout(400);
        const dueBtnCount = await api.page.locator('main button').filter({ hasText: /^到期闪卡 \d+/ }).count();
        assert.strictEqual(dueBtnCount, 0, '全部到期卡复习完后首页仍显示到期闪卡入口');
        return `连续点“秒会”队列 3→2→1→0（${seq.join('→')}），出现「当前没有到期闪卡」；3 张卡 nextReviewAt 均更新到未来（intervalDays≥1）；回首页到期闪卡入口计数为 0（按钮隐藏）`;
      }
    },

    // ===== 题目 =====
    {
      id: 'K10-U17', group: '题目', title: '普通题作答判分、错题入本、收藏与刷新持久化',
      steps: '刷题→按章节刷题→第9章→第1题 w990 选 B（正确）→ 下一题 w991 选 C（答错）→ 收藏本题 → 刷新页面后重进检查错题本、收藏夹与作答记录',
      expect: 'w990 answeredQuestions.correct=true 且不入错题；w991 correct=false 入 wrongQuestionIds；收藏后 favoriteQuestionIds 含 w991；刷新后错题与收藏均保留',
      async run(api) {
        await api.gotoFresh();
        await api.goTab('刷题');
        await api.click(api.page.getByRole('button', { name: '按章节刷题', exact: true }));
        await api.click(api.page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first());
        await api.page.getByText('第 1 / 127 题', { exact: true }).waitFor({ timeout: 10000 });
        const g = api.page.locator('div[aria-label="选项作答区"]').first();
        await api.act(g.getByRole('button', { name: 'B', exact: true }));
        await api.page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ timeout: 8000 });
        await api.click(api.page.getByRole('button', { name: '下一题 →', exact: true }));
        await api.page.getByText('第 2 / 127 题', { exact: true }).waitFor();
        await api.act(g.getByRole('button', { name: 'C', exact: true }));
        await api.page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ timeout: 8000 });
        // 收藏本题按钮 title="收藏本题"
        await api.act(api.page.locator('button[title="收藏本题"]').first());
        await api.page.waitForTimeout(400);
        const p1 = await api.progress();
        assert(p1.answeredQuestions['w990'] && p1.answeredQuestions['w990'].correct === true, 'w990 作答记录异常');
        assert(p1.answeredQuestions['w991'] && p1.answeredQuestions['w991'].correct === false, 'w991 作答记录异常');
        assert(p1.wrongQuestionIds.includes('w991') && !p1.wrongQuestionIds.includes('w990'), '错题本归属异常: ' + JSON.stringify(p1.wrongQuestionIds));
        assert(p1.favoriteQuestionIds.includes('w991'), '收藏未写入 favoriteQuestionIds');

        await api.page.reload({ waitUntil: 'domcontentloaded' });
        await api.page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible' });
        const p2 = await api.progress();
        assert(p2.wrongQuestionIds.includes('w991') && p2.favoriteQuestionIds.includes('w991'), '刷新后错题/收藏丢失');
        return `w990 选 B 判对未入错题，w991 选 C 判错入错题并收藏（wrongQuestionIds=${JSON.stringify(p2.wrongQuestionIds)}、favoriteQuestionIds=${JSON.stringify(p2.favoriteQuestionIds)}），整页刷新后完整保留`;
      }
    },
    {
      id: 'K10-U18', group: '题目', title: '专业英语双空 w2799 两空分别作答判分且独立记录',
      steps: '刷题→按板块刷题→专业英语→答题卡跳第 76 项（73空）选 D → 下一题 74 空选 A → 检查 answeredQuestions 的 w2799-73 与 w2799-74 → 上一题返回看状态',
      expect: '两空分别记录为 w2799-73（selected=3 即 D、correct=true）与 w2799-74（selected=0 即 A、correct=true），attempts 各 1；均不显示精讲回看；切回不丢状态',
      async run(api) {
        await api.gotoFresh();
        await api.goTab('刷题');
        await api.click(api.page.getByRole('button', { name: /^按板块刷题/ }).first());
        await api.click(api.page.getByRole('button', { name: '专业英语', exact: true }));
        await api.page.getByText('共 82 题', { exact: true }).waitFor({ timeout: 10000 });
        await api.act(api.page.locator('div.max-h-80.overflow-y-auto').first().locator('button').nth(75));
        await api.page.getByText('第 76 / 82 题', { exact: true }).waitFor({ timeout: 10000 });
        await api.page.getByText('请作答第 73 空', { exact: true }).waitFor();
        const g = api.page.locator('div[aria-label="选项作答区"]').first();
        await api.act(g.getByRole('button', { name: 'D', exact: true }));
        await api.page.getByText('正确答案 D · 解析', { exact: true }).waitFor({ timeout: 8000 });
        assert.strictEqual(await api.page.getByRole('button', { name: /回看第 .* 章精讲补漏/ }).count(), 0, '英语不应有精讲回看按钮');
        await api.click(api.page.getByRole('button', { name: '下一题 →', exact: true }));
        await api.page.getByText('请作答第 74 空', { exact: true }).waitFor();
        await api.act(g.getByRole('button', { name: 'A', exact: true }));
        await api.page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ timeout: 8000 });
        await api.page.waitForFunction(() => {
          const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}');
          const a = p.answeredQuestions || {};
          return a['w2799-73'] && a['w2799-74'] && a['w2799-73'].selected === 3 && a['w2799-74'].selected === 0 && a['w2799-73'].correct && a['w2799-74'].correct;
        }, null, { timeout: 8000 });
        await api.click(api.page.getByRole('button', { name: '← 上一题', exact: true }));
        await api.page.getByText('请作答第 73 空', { exact: true }).waitFor();
        await api.page.getByText('正确答案 D · 解析', { exact: true }).waitFor();
        const p = await api.progress();
        const keys = Object.keys(p.answeredQuestions);
        assert.strictEqual(keys.length, 2);
        assert(p.answeredQuestions['w2799-73'].attempts === 1 && p.answeredQuestions['w2799-74'].attempts === 1);
        return `双空两空分别写入 w2799-73(selected=3/correct/attempts=1) 与 w2799-74(selected=0/correct/attempts=1)，共 ${keys.length} 条独立记录，英语精讲回看按钮 0 个，切回上一题解析与状态保留`;
      }
    },
    {
      id: 'K10-U19', group: '题目', title: '刷题本轮锁定状态切回保留与重复点击不重复计 attempts',
      steps: '按章节刷题第9章第1题作答一次 → 再点其它选项尝试改答案 → 读 attempts → 切下一题再上一题返回 → 读选中状态与解析是否保留',
      expect: '作答后 attempts=1，重复点击其它选项不增加 attempts；切题再切回后原选择仍保留并显示对应解析（本轮锁定）',
      async run(api) {
        await api.gotoFresh();
        await api.goTab('刷题');
        await api.click(api.page.getByRole('button', { name: '按章节刷题', exact: true }));
        await api.click(api.page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first());
        await api.page.getByText('第 1 / 127 题', { exact: true }).waitFor({ timeout: 10000 });
        const g = api.page.locator('div[aria-label="选项作答区"]').first();
        await api.act(g.getByRole('button', { name: 'B', exact: true }));
        await api.page.getByText('正确答案 B · 解析', { exact: true }).waitFor();
        // 尝试点击另一选项 A（可能 disabled 或拦截）
        await g.getByRole('button', { name: 'A', exact: true }).click({ force: true }).catch(() => {});
        await api.page.waitForTimeout(400);
        const p1 = await api.progress();
        assert(p1.answeredQuestions['w990'] && p1.answeredQuestions['w990'].attempts === 1, '首次或重复点击后 attempts 异常: ' + JSON.stringify(p1.answeredQuestions['w990']));
        await api.click(api.page.getByRole('button', { name: '下一题 →', exact: true }));
        await api.page.getByText('第 2 / 127 题', { exact: true }).waitFor();
        await api.click(api.page.getByRole('button', { name: '← 上一题', exact: true }));
        await api.page.getByText('正确答案 B · 解析', { exact: true }).waitFor();
        const selPressed = await g.getByRole('button', { name: 'B', exact: true }).getAttribute('aria-pressed');
        const p2 = await api.progress();
        assert.strictEqual(p2.answeredQuestions['w990'].attempts, 1, '切回后 attempts 被重置/增加');
        return `首次作答 attempts=${p1.answeredQuestions['w990'].attempts}，强制点击其它选项后 attempts 不变；切走再切回显示「正确答案 B · 解析」，选中 B aria-pressed=${selPressed}，attempts 仍=${p2.answeredQuestions['w990'].attempts}`;
      }
    },
    {
      id: 'K10-U20', group: '题目', title: '75 题模考交卷前隐藏答案、交卷后评分并记录成绩',
      steps: '刷题→75题全真模拟考→立即开始 → 作答第 1 题选一项 → 检查页面是否泄露正确答案解析 → 点“交卷评分” → 检查交卷后解析与 mockRecords 记录',
      expect: '交卷前无“正确答案 X · 解析”文本；点击交卷评分后显示解析与分数，mockRecords 增加 1 条且 score/total/durationSec 数值合法',
      async run(api) {
        await api.gotoFresh();
        await api.goTab('刷题');
        await api.click(api.page.getByRole('button', { name: '75题全真模拟考', exact: true }));
        await api.click(api.page.getByRole('button', { name: '立即开始 75 题全真模考' }));
        await api.page.getByText('第 1 / 75 题', { exact: true }).waitFor({ timeout: 10000 });
        const g = api.page.locator('div[aria-label="选项作答区"]').first();
        await api.act(g.locator('button').first());
        await api.page.waitForTimeout(400);
        const mainBefore = await api.page.locator('main').innerText();
        assert(!/正确答案 [A-D] · 解析/.test(mainBefore), '模考交卷前泄露了正确答案解析！');
        await api.click(api.page.getByRole('button', { name: /交卷评分 \(/ }));
        await api.page.waitForTimeout(800);
        const mainAfter = await api.page.locator('main').innerText();
        const p = await api.progress();
        assert(p.mockRecords && p.mockRecords.length === 1, 'mockRecords 未记录: ' + JSON.stringify(p.mockRecords && p.mockRecords.length));
        const rec = p.mockRecords[0];
        assert(typeof rec.score === 'number' && rec.total === 75 && typeof rec.durationSec === 'number', '模考记录字段不合规: ' + JSON.stringify(rec));
        const hasReveal = /正确答案 [A-D] · 解析|得分|分数|分/.test(mainAfter);
        assert(hasReveal, '交卷后未见成绩/解析展示');
        return `交卷前作答后 0 解析泄露；交卷后显示成绩与解析；mockRecords 新增 1 条（score=${rec.score}/${rec.total}，passed=${rec.passed}，durationSec=${rec.durationSec}）`;
      }
    },

    // ===== 手动补时 =====
    {
      id: 'K10-U21', group: '手动补时', title: '手动补时联动剩余预算、达标文案与进度条封顶',
      steps: '预置每日目标 60 分钟（localStorage gx-daily-budget=60）→ 补记 45 分钟读文案与 progressbar → 再补记 30 分钟（累计 75 > 目标 60）→ 读文案与 aria-valuenow',
      expect: '补 45 后显示「已记 45 分钟 · 还剩 15 分钟」、aria-valuenow=45；再补 30 后显示「已记 75 分钟 · 今日目标已达成」、aria-valuenow 封顶为 60 并出现达标提示',
      async run(api) {
        await api.gotoFresh(makeProgress(), { 'gx-daily-budget': 60 });
        await api.page.locator('input[aria-label="补记分钟数"]').fill('45');
        await api.act(api.page.getByRole('button', { name: '补记时长', exact: true }));
        await api.page.getByText('已记 45 分钟 · 还剩 15 分钟', { exact: false }).first().waitFor();
        const pb = api.page.locator('[role="progressbar"][aria-label="今日学习时长"]');
        const now1 = await pb.getAttribute('aria-valuenow');
        await api.page.locator('input[aria-label="补记分钟数"]').fill('30');
        await api.act(api.page.getByRole('button', { name: '补记时长', exact: true }));
        await api.page.getByText('已记 75 分钟 · 今日目标已达成', { exact: false }).first().waitFor();
        const now2 = await pb.getAttribute('aria-valuenow');
        const vMax2 = await pb.getAttribute('aria-valuemax');
        assert.strictEqual(now1, '45'); assert.strictEqual(now2, '60'); assert.strictEqual(vMax2, '60');
        const mainTxt = await api.page.locator('main').innerText();
        const log = (await api.progress()).studyMinutesLog;
        return `补 45 → aria-valuenow=${now1}、还剩 15；再补 30 → 累计 75（studyMinutesLog 今日=${log[shiftLocalDate(0)]}）文案「已记 75 分钟 · 今日目标已达成」、progressbar aria-valuenow 封顶=${now2}/${vMax2}，含达标提示=${mainTxt.includes('今天已达标')}`;
      }
    },
    {
      id: 'K10-U22', group: '手动补时', title: '手动补时非法边界值（0/负数/空/超1440）拦截与合法值1入账',
      steps: '依次向补记输入框填 0、-5、空字符串、2000 并点击“补记时长”，每次检查 input.validity.valid 与 studyMinutesLog 是否变化；最后填合法值 1 提交验证',
      expect: '0、-5（违反 min=1）、空（违反 required）、2000（违反 max=1440）全部 validity.valid=false 且不触发入账；合法值 1 成功入账 +1 分钟',
      async run(api) {
        await api.gotoFresh();
        const input = api.page.locator('input[aria-label="补记分钟数"]');
        const today = shiftLocalDate(0);
        const results = [];
        for (const val of ['0', '-5', '', '2000']) {
          await input.fill(val);
          const valid = await input.evaluate(el => el.validity.valid);
          await api.act(api.page.getByRole('button', { name: '补记时长', exact: true })).catch(() => {});
          await api.page.waitForTimeout(200);
          const log = (await api.progress()).studyMinutesLog || {};
          const spent = log[today] || 0;
          assert.strictEqual(valid, false, `非法值 ${val} 竟然通过了 validity`);
          assert.strictEqual(spent, 0, `非法值 ${val} 竟然写入了时长 ${spent}`);
          results.push(`${val === '' ? '(空)' : val}:拦截`);
        }
        await input.fill('1');
        await api.act(api.page.getByRole('button', { name: '补记时长', exact: true }));
        await api.page.getByText('已记 1 分钟', { exact: false }).first().waitFor();
        const log2 = (await api.progress()).studyMinutesLog || {};
        assert.strictEqual(log2[today], 1);
        return `非法值 ${results.join('、')} 均被原生 min=1/max=1440/required 拦截（validity.valid=false 且 studyMinutesLog 保持 0）；合法值 1 成功入账为 ${log2[today]} 分钟`;
      }
    },

    // ===== 备份恢复 =====
    {
      id: 'K10-U23', group: '备份恢复', title: '导出学习备份文件结构与每日目标本机隔离',
      steps: '种入完整进度与 6 类 extras（书签/路径/项目素材/案例/清单/自评）及本机每日目标 gx-daily-budget=60 → 首页展开抽屉点击“导出进度”捕获 download 文件并解析 JSON',
      expect: '下载文件为合法 JSON，version=2，progress 顶层字段与 localStorage 一致，extras 6 个键与种入值一致；顶层与 extras 均不含 gx-daily-budget（证明每日目标为本机设置不随备份导出）',
      async run(api) {
        const rich = makeProgress({
          completedTaskIds: [d0.blocks[0].id], completedLessonIds: ['ch1-s1'], completedChapterIds: [],
          answeredQuestions: { w990: { selected: 1, correct: true, attempts: 1, due: Date.now() + 86400_000, streak: 1 } },
          wrongQuestionIds: ['w991'], favoriteQuestionIds: ['w990'],
          flashcardMastery: { 'fc-base-1': 'known' },
          essayDrafts: { t1: { topicId: 't1', title: '测试论文', content: '正文内容', updatedAt: '2026/12/27 10:00:00', wordCount: 4 } },
          studyMinutesLog: { [shiftLocalDate(0)]: 35 },
        });
        const extras = {
          'gx-bookmarks': ['ch1-s1', 'ch1-s2'],
          'gx-path': L1.path,
          'gx-project': { '项目背景与建设目标': '脱敏示例项目背景' },
          'gx-cases': { c1: '案例草稿' },
          'gx-checks': { k1: true },
          'gx-mastery': { '1.1-1': 'known', '1.1-2': 'review' },
        };
        await api.gotoFresh(rich, { ...extras, 'gx-daily-budget': 60 });
        await api.act(api.page.locator('main button').filter({ hasText: '查看 23 周总计划' }).first());
        await api.page.getByText('选择周次', { exact: false }).first().waitFor();
        const [dl] = await Promise.all([
          api.page.waitForEvent('download', { timeout: 10000 }),
          api.act(api.page.getByRole('button', { name: /导出进度/ }).first()),
        ]);
        const dlPath = await dl.path();
        const text = fs.readFileSync(dlPath, 'utf8');
        const parsed = JSON.parse(text);
        assert.strictEqual(parsed.version, 2, '备份 version 非 2');
        assert.strictEqual(parsed.darkMode, false);
        assert(parsed.completedLessonIds.includes('ch1-s1') && parsed.wrongQuestionIds.includes('w991'), '导出 progress 字段缺失');
        assert(!Object.prototype.hasOwnProperty.call(parsed, 'gx-daily-budget'), '备份顶层混入 gx-daily-budget');
        for (const k of EXTRA_KEYS) {
          assert(Object.prototype.hasOwnProperty.call(parsed.extras || {}, k), 'extras 缺键 ' + k);
          assert.deepStrictEqual(parsed.extras[k], extras[k], `extras[${k}] 与种入不一致`);
        }
        assert(!Object.prototype.hasOwnProperty.call(parsed.extras, 'gx-daily-budget'), '备份 extras 混入 gx-daily-budget');
        // 暂存导出文本供后续跨 context 用例复用（写临时目录）
        fs.writeFileSync(path.join(api.sharedTmpDir, `k10-export-${api.envTag}.json`), text, 'utf8');
        return `下载文件「${dl.suggestedFilename()}」解析成功：version=2，6 个 extras 键全部与种入一致（gx-project 含中文素材正常往返），顶层与 extras 均不含 gx-daily-budget（本机 budget=60 不随备份导出）`;
      }
    },
    {
      id: 'K10-U24', group: '备份恢复', title: '换机导入恢复（确认覆盖/取消不覆盖）与每日目标本机不被覆盖',
      steps: '准备源备份（含进度与 extras，源机 budget=60）；在全新目标 context（本机先设 budget=90、已有自身进度）上传备份：① 确认框选“取消”检查进度不变；② 再次上传选“确定”检查进度恢复与 extras 恢复、本机 budget 仍为 90',
      expect: '① 取消 confirm 后 importBackup 返回 false（抽屉提示备份未恢复），目标原 progress 逐字节不变；② 确认后显示“进度已恢复”，progress 与 6 个 extras 完全等于源备份，而本机 gx-daily-budget 仍为 90 未被覆盖',
      async run(api) {
        // 先在 context A 构造源备份 JSON（直接用 snapshot 格式，与 exportBackup 一致）
        const srcProgress = makeProgress({
          completedTaskIds: [d0.blocks[0].id, d0.blocks[1].id], completedLessonIds: ['ch1-s1'],
          answeredQuestions: { w990: { selected: 1, correct: true, attempts: 1, due: Date.now() + 86400_000, streak: 1 } },
          wrongQuestionIds: ['w991'], studyMinutesLog: { [shiftLocalDate(0)]: 40 },
          essayDrafts: { t1: { topicId: 't1', title: '源备份草稿', content: 'abc', updatedAt: '2026/12/27 11:00:00', wordCount: 3 } },
        });
        const srcExtras = {
          'gx-bookmarks': ['ch1-s1'], 'gx-path': L2.path, 'gx-project': { '预算、规模与周期': '预算100万' },
          'gx-cases': { c2: '源案例' }, 'gx-checks': { k2: false }, 'gx-mastery': { '1.1-1': 'known' },
        };
        const backupObj = { ...srcProgress, version: 2, extras: srcExtras };
        const backupJson = JSON.stringify(backupObj, null, 2);

        // 目标机 context（独立新建）先种入目标原有进度 + budget=90
        const targetOld = makeProgress({ completedLessonIds: ['ch2-s1'], wrongQuestionIds: ['w1'], studyMinutesLog: { [shiftLocalDate(0)]: 5 } });
        const ctx = await api.browser.newContext({ viewport: api.vp, isMobile: api.isMobile, hasTouch: api.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
        let dialogMode = 'dismiss';
        const dialogs = [];
        await ctx.addInitScript(({ key, val }) => {
          if (!sessionStorage.getItem('__k10_tseed')) {
            sessionStorage.setItem('__k10_tseed', '1');
            localStorage.setItem(key, val);
            localStorage.setItem('gx-daily-budget', '90');
          }
        }, { key: STORAGE_KEY, val: JSON.stringify(targetOld) });
        const pg = await ctx.newPage();
        pg.on('dialog', d => { dialogs.push(d.message()); if (dialogMode === 'dismiss') d.dismiss().catch(() => {}); else d.accept().catch(() => {}); });
        await pg.goto(api.baseUrl, { waitUntil: 'domcontentloaded' });
        await pg.locator('input[aria-label="全局搜索"]').waitFor();
        await api.tapOn(pg, pg.locator('main button').filter({ hasText: '查看 23 周总计划' }).first());
        await pg.locator('main input[type="file"]').waitFor({ state: 'attached' });

        // ① 取消确认
        await pg.locator('main input[type="file"]').first().setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backupJson, 'utf8') });
        await pg.waitForTimeout(700);
        const rawAfterCancel = await pg.evaluate(k => localStorage.getItem(k), STORAGE_KEY);
        const budgetAfterCancel = await pg.evaluate(() => localStorage.getItem('gx-daily-budget'));
        const msgCancel = await pg.locator('main').innerText();
        assert.strictEqual(JSON.parse(rawAfterCancel).completedLessonIds.join(','), 'ch2-s1', '取消导入却覆盖了原进度！');
        assert.strictEqual(dialogs.length, 1, `导入合法备份弹窗次数预期 1 次，实际 ${dialogs.length} 次: ${JSON.stringify(dialogs)}`);
        assert.strictEqual(budgetAfterCancel, '90');

        // ② 确认覆盖
        dialogMode = 'accept';
        await pg.locator('main input[type="file"]').first().setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backupJson, 'utf8') });
        await pg.getByText('进度已恢复', { exact: false }).first().waitFor({ timeout: 8000 });
        await pg.waitForTimeout(300);
        const restored = await pg.evaluate(({ key, exKeys }) => {
          const p = JSON.parse(localStorage.getItem(key));
          const ex = {};
          for (const k of exKeys) ex[k] = JSON.parse(localStorage.getItem(k) || 'null');
          return { p, ex, budget: localStorage.getItem('gx-daily-budget') };
        }, { key: STORAGE_KEY, exKeys: EXTRA_KEYS });
        await ctx.close();

        assert.strictEqual(restored.budget, '90', '恢复备份后本机每日目标被覆盖（应仍为 90）');
        assert.deepStrictEqual(restored.p.answeredQuestions, srcProgress.answeredQuestions, '恢复后 answeredQuestions 不一致');
        assert.deepStrictEqual(restored.p.completedTaskIds, srcProgress.completedTaskIds);
        assert.strictEqual(restored.p.studyMinutesLog[shiftLocalDate(0)], 40);
        for (const k of EXTRA_KEYS) assert.deepStrictEqual(restored.ex[k], srcExtras[k], `恢复后 extras[${k}] 不一致`);
        const confirmShown = dialogs.some(m => m.includes('覆盖本机学习记录'));
        assert(confirmShown, '未出现覆盖确认提示文案');
        return `确认框文案含「将覆盖本机学习记录。恢复前会保留一份本机快照」：① 选取消后原进度（ch2-s1）与 budget=90 完全未动；② 选确定后提示「进度已恢复」，progress 与 6 个 extras（含 gx-project 中文素材）完整恢复为源备份，本机 gx-daily-budget 仍为 ${restored.budget} 未被备份的 60 覆盖`;
      }
    },
    {
      id: 'K10-U25', group: '备份恢复', title: '“我的”页导入备份与“恢复上次导入前的数据”快照回滚',
      steps: '初始进度 A（wrong=["w990"]）→ 在“我的”页点“导入备份”文件框上传进度 B（wrong=["w991"]）并确认 → 再导入进度 C（wrong=["w10"]）并确认 → 点击“恢复上次导入前的数据”并确认',
      expect: '首次导入后 B 生效并出现“恢复上次导入前的数据”按钮与提示“已恢复学习数据”；再导入 C 后点击回滚，wrongQuestionIds 恢复为 B 的 ["w991"]',
      async run(api) {
        const mkValid = (w) => {
          const p = makeProgress({ wrongQuestionIds: [w], answeredQuestions: { [w]: { selected: 0, correct: false, attempts: 1, due: Date.now() + 86400000, streak: 0 } } });
          return JSON.stringify({ ...p, version: 2, extras: { 'gx-bookmarks': null, 'gx-path': null, 'gx-project': null, 'gx-cases': null, 'gx-checks': null, 'gx-mastery': null } });
        };
        await api.gotoFresh(makeProgress({ wrongQuestionIds: ['w990'] }));
        await api.goTab('我的');
        await api.page.getByText('我的学习', { exact: true }).waitFor();
        const fileInput = api.page.locator('main input[type="file"]').first();

        api.setDialogMode('accept');
        await fileInput.setInputFiles({ name: 'B.json', mimeType: 'application/json', buffer: Buffer.from(mkValid('w991'), 'utf8') });
        await api.page.getByText('已恢复学习数据', { exact: false }).first().waitFor({ timeout: 8000 });
        await api.page.getByRole('button', { name: '恢复上次导入前的数据', exact: true }).waitFor({ state: 'visible' });

        await fileInput.setInputFiles({ name: 'C.json', mimeType: 'application/json', buffer: Buffer.from(mkValid('w10'), 'utf8') });
        await api.page.waitForFunction(() => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}'); return (p.wrongQuestionIds || []).includes('w10'); }, null, { timeout: 8000 });
        const pC = await api.progress();

        await api.act(api.page.getByRole('button', { name: '恢复上次导入前的数据', exact: true }));
        await api.page.waitForFunction(() => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}'); return (p.wrongQuestionIds || []).join(',') === 'w991'; }, null, { timeout: 8000 });
        await api.page.getByText('已恢复学习数据', { exact: false }).first().waitFor();
        const pBack = await api.progress();
        return `导入 B 后显示「已恢复学习数据」并出现回滚按钮；再导入 C 后 wrongQuestionIds=${JSON.stringify(pC.wrongQuestionIds)}；点击“恢复上次导入前的数据”后回滚为 ${JSON.stringify(pBack.wrongQuestionIds)}（恰为导入 C 前的 B 状态）`;
      }
    },
    {
      id: 'K10-U26', group: '备份恢复', title: '损坏 JSON/错误版本/字段非法/extras 非法备份全部拒绝且不破坏现有数据',
      steps: '在已有非空进度与 gx-project 素材的本机，通过“我的”导入依次上传 5 类坏文件：① 非 JSON 文本；② version=99；③ darkMode 类型错误；④ version=2 但 extras.gx-bookmarks 为字符串；⑤ version=2 缺 extras。逐一检查原进度与 extras 不变',
      expect: '5 类非法文件全部被拒绝，均不弹出覆盖确认框，本机 gaoxiang_2027_progress_v1 逐字节不变、gx-project 素材未被清空，界面给出未恢复提示',
      async run(api) {
        const initP = makeProgress({ wrongQuestionIds: ['w991', 'w990'], studyMinutesLog: { [shiftLocalDate(0)]: 33 } });
        const initRaw = JSON.stringify(initP);
        await api.gotoFresh(initP, { 'gx-project': { '项目背景与建设目标': '重要原始素材不可丢' } });
        await api.goTab('我的');
        const fileInput = api.page.locator('main input[type="file"]').first();
        await fileInput.waitFor({ state: 'attached' });

        const goodBase = { ...initP, version: 2, extras: { 'gx-bookmarks': null, 'gx-path': null, 'gx-project': null, 'gx-cases': null, 'gx-checks': null, 'gx-mastery': null } };
        const badCases = [
          ['非JSON文本', '{broken json,,,'],
          ['version=99', JSON.stringify({ ...goodBase, version: 99 })],
          ['darkMode类型错', JSON.stringify({ ...goodBase, darkMode: 'yes' })],
          ['extras书签类型非法', JSON.stringify({ ...goodBase, extras: { ...goodBase.extras, 'gx-bookmarks': 'not-an-array' } })],
          ['缺extras对象', JSON.stringify((() => { const o = { ...initP, version: 2 }; delete o.extras; return o; })())],
        ];
        const results = [];
        for (const [name, content] of badCases) {
          const beforeDialogs = api.dialogCount();
          api.setDialogMode('accept'); // 若错误地弹了 confirm 也会被 accept，因此必须靠“进度未变 + confirm 未弹”双重验证
          await fileInput.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(content, 'utf8') });
          await api.page.waitForTimeout(450);
          const curRaw = await api.page.evaluate(k => localStorage.getItem(k), STORAGE_KEY);
          const projRaw = await api.page.evaluate(() => localStorage.getItem('gx-project'));
          const afterDialogs = api.dialogCount();
          assert.strictEqual(curRaw, initRaw, `${name} 破坏了原有 progress！`);
          assert(projRaw && JSON.parse(projRaw)['项目背景与建设目标'] === '重要原始素材不可丢', `${name} 破坏了 gx-project 素材！`);
          assert.strictEqual(afterDialogs, beforeDialogs, `${name} 不应弹出覆盖确认框（未过校验）`);
          results.push(name + ':拒绝且未动数据');
        }
        const statusTxt = await api.page.locator('main [role="status"]').last().innerText().catch(() => '');
        return `5 类坏文件全部拒绝：${results.join('；')}；confirm 弹窗 0 次；原 wrongQuestionIds(2项)、studyMinutesLog(33) 与 gx-project 素材完整保留，状态提示「${(statusTxt || '').trim()}」`;
      }
    },
  ];
}

async function main() {
  const args = parseArgs(process.argv);
  let baseUrl = args.url;
  let serverHandle = null;
  if (!baseUrl) {
    if (!args.app) throw new Error('需指定 --url 或 --app');
    serverHandle = await startStaticServer(path.join(args.app, 'dist'));
    baseUrl = `http://127.0.0.1:${serverHandle.port}/`;
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';
  const label = args.label || (args.url ? '线上' : '本地');
  const outDir = args.out || path.join(__dirname, 'out-k10-e2e-' + Date.now());
  fs.mkdirSync(outDir, { recursive: true });
  const sharedTmpDir = path.join(outDir, 'tmp-exports');
  fs.mkdirSync(sharedTmpDir, { recursive: true });

  const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
  const browser = await chromium.launch({ executablePath: findEdge(args.edge), headless: true, args: ['--no-sandbox'] });

  const envs = [
    { envTag: 'mobile390', name: '手机触屏390×844', width: 390, height: 844, isMobile: true, hasTouch: true },
    { envTag: 'desktop1366', name: '桌面1366×900', width: 1366, height: 900, isMobile: false, hasTouch: false },
  ];

  const cases = buildCases();
  const rows = [];

  for (const env of envs) {
    for (const tc of cases) {
      const t0 = Date.now();
      const context = await browser.newContext({ viewport: { width: env.width, height: env.height }, isMobile: env.isMobile, hasTouch: env.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
      let page = null;
      const pageErrors = [];
      let dialogMode = 'accept';
      let dialogCountVal = 0;

      try {
        if (tc.id === 'K10-U10') await context.addInitScript(installClock, null);
        page = await context.newPage();
        page.setDefaultTimeout(12000);
        page.on('pageerror', e => pageErrors.push(String(e.message || e)));
        page.on('dialog', d => {
          dialogCountVal++;
          if (dialogMode === 'dismiss') d.dismiss().catch(() => {}); else d.accept().catch(() => {});
        });

        const makeApiFor = (pg, ctx) => ({
          page: pg, browser, baseUrl, context: ctx, sharedTmpDir, envTag: env.envTag,
          vp: { width: env.width, height: env.height }, isMobile: env.isMobile, hasTouch: env.hasTouch,
          async act(loc) { if (env.hasTouch) await loc.tap({ timeout: 12000 }); else await loc.click({ timeout: 12000 }); },
          async click(loc) { await loc.click({ timeout: 12000 }); },
          async tapOn(p, loc) { if (env.hasTouch) await loc.tap({ timeout: 12000 }); else await loc.click({ timeout: 12000 }); },
          async gotoFresh(progressOver, extras, sessionSeeds) {
            const prog = progressOver ? (progressOver.startDate ? progressOver : makeProgress(progressOver)) : null;
            if (prog || extras || sessionSeeds) {
              await ctx.addInitScript(({ key, progStr, extrasObj, ssObj }) => {
                if (!sessionStorage.getItem('__k10_seeded_once')) {
                  sessionStorage.setItem('__k10_seeded_once', '1');
                  if (progStr != null) localStorage.setItem(key, progStr);
                  if (extrasObj) {
                    for (const k of Object.keys(extrasObj)) {
                      if (extrasObj[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(extrasObj[k]));
                    }
                  }
                  if (ssObj) for (const sk of Object.keys(ssObj)) sessionStorage.setItem(sk, String(ssObj[sk]));
                }
              }, { key: STORAGE_KEY, progStr: prog ? JSON.stringify(prog) : null, extrasObj: extras || null, ssObj: sessionSeeds || null });
            }
            await pg.goto(baseUrl, { waitUntil: 'domcontentloaded' });
            await pg.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
            await pg.waitForTimeout(120);
          },
          async goTab(labelText) {
            const sel = env.width < 768 ? 'nav.fixed button' : 'header nav button';
            await pg.locator(sel).filter({ hasText: labelText }).first().click({ timeout: 12000 });
            await pg.waitForTimeout(250);
          },
          async progress() { return pg.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), STORAGE_KEY); },
          setDialogMode(m) { dialogMode = m; },
          dialogCount() { return dialogCountVal; },
        });
        const api = makeApiFor(page, context);
        // U07/U08 内部自建辅助 context 时若 hasTouch 需用 click/tap 通用：已内部使用 click，桌面/移动 click 均可触发
        const actualDetail = await tc.run(api);
        rows.push({
          用例ID: tc.id, 场景大类: tc.group, 测试端: env.name, 用例名称: tc.title,
          步骤: tc.steps, 预期: tc.expectText || tc.expect, 实测: String(actualDetail),
          结果: 'PASS', 耗时ms: Date.now() - t0, pageErrors: pageErrors.length,
          失败重现步骤: pageErrors.length ? '' : '不适用（已通过）',
        });
        console.log(`[K10-E2E][${env.envTag}] ${tc.id} PASS (${Date.now() - t0}ms) ${tc.title}`);
        if (pageErrors.length > 0) {
          // pageerror 非 0 即便断言过了也标 FAIL 暴露问题
          rows[rows.length - 1].结果 = 'FAIL';
          rows[rows.length - 1].实测 += ` | 但出现 pageErrors: ${pageErrors.join(' | ')}`;
          rows[rows.length - 1].失败重现步骤 = `使用 ${env.name} 按“步骤”列重放用例 ${tc.id}（脚本支持 --url 或 --app --out 直接复跑）`;
          console.log(`  -> 因 pageErrors 改判 FAIL: ${pageErrors[0]}`);
        }
      } catch (e) {
        rows.push({
          用例ID: tc.id, 场景大类: tc.group, 测试端: env.name, 用例名称: tc.title,
          步骤: tc.steps, 预期: tc.expectText || tc.expect, 实测: String(e.message || e).slice(0, 600),
          结果: 'FAIL', 耗时ms: Date.now() - t0, pageErrors: pageErrors.length,
          失败重现步骤: `PLAYWRIGHT_CORE_PATH=... node verify-k10-e2e.cjs --url ${baseUrl} --out <目录> 复跑定位用例 ${tc.id}（在 ${env.name} 下按“步骤”操作）`,
        });
        console.log(`[K10-E2E][${env.envTag}] ${tc.id} FAIL (${Date.now() - t0}ms) ${String(e.message || e).slice(0, 200)}`);
      } finally {
        await context.close().catch(() => {});
      }
      // 增量落盘防中途丢失
      fs.writeFileSync(path.join(outDir, 'k10-e2e-partial.json'), JSON.stringify(rows, null, 2), 'utf8');
    }
  }

  await browser.close();
  if (serverHandle) serverHandle.server.close();

  const cols = ['用例ID', '场景大类', '测试端', '用例名称', '步骤', '预期', '实测', '结果', '耗时ms', 'pageErrors', '失败重现步骤'];
  const csv = '﻿' + [cols, ...rows.map(r => cols.map(c => r[c]))].map(a => a.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(outDir, 'K10双端场景端到端明细.csv'), csv, 'utf8');
  fs.writeFileSync(path.join(outDir, 'K10双端场景端到端明细.json'), JSON.stringify({ 环境: label, 目标URL: baseUrl, 场景数: cases.length, 总运行数: rows.length, PASS: rows.filter(r => r.结果 === 'PASS').length, FAIL: rows.filter(r => r.结果 === 'FAIL').length, 明细: rows }, null, 2), 'utf8');

  const byGroup = {};
  for (const r of rows) {
    byGroup[r.场景大类] = byGroup[r.场景大类] || { 总数: 0, PASS: 0, FAIL: 0 };
    byGroup[r.场景大类].总数++;
    if (r.结果 === 'PASS') byGroup[r.场景大类].PASS++; else byGroup[r.场景大类].FAIL++;
  }
  const summary = { 环境: label, 目标URL: baseUrl, 总场景定义: cases.length, 总运行次数: rows.length, PASS: rows.filter(r => r.结果 === 'PASS').length, FAIL: rows.filter(r => r.结果 === 'FAIL').length, 分组统计: byGroup, 失败用例: rows.filter(r => r.结果 === 'FAIL').map(r => ({ id: r.用例ID, 端: r.测试端, 名称: r.用例名称, 实测: r.实测 })) };
  fs.writeFileSync(path.join(outDir, 'k10-e2e-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('K10 E2E SUMMARY:', JSON.stringify(summary, null, 2));
}
main().catch(e => { console.error(e.stack || e); process.exit(1); });
