#!/usr/bin/env node
/**
 * P3-02 入口整理 · 双端真实浏览器端到端验证脚本（只读测试，不写仓库、不改 App 代码）
 * 用法：
 *   # 本地生产构建（已 npm run build 生成 dist，自动起本地静态服务器）
 *   PLAYWRIGHT_CORE_PATH=<playwright-core路径> node verify-p3-02-browser.cjs --app <gaoxiang-app路径> --out <输出目录> --label 本地dist
 *   # 线上站点
 *   PLAYWRIGHT_CORE_PATH=<playwright-core路径> node verify-p3-02-browser.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --out <输出目录> --label 线上站点
 * 依赖：playwright-core（PLAYWRIGHT_CORE_PATH 环境变量或 --pw 指定）+ 本机 Edge/Chrome（--edge 可指定路径）。
 * 同目录默认读取 p3-02-expected.json（也可用 --expected 指定）。
 * 覆盖（每端 53 项 × 手机触屏 390 + 桌面 1366 = 106 项记录）：
 *   S01 五导航与素材8表单保留；S02 勾选不加时长与预览不改进度；D01–D19 原19条 dashboard 逐条 UI 实测；
 *   P01–P25 替代任务均匀抽样 25 条（提示仅一次、原题保留、点击直达对应章节精讲）；N01–N06 普通任务抽样；
 *   G01 专注钟与「开始学习」入口冒烟；全程 pageerror 计数检查。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');

const STORAGE_KEY = 'gaoxiang_2027_progress_v1';
const BASE_PROGRESS = {
  startDate: '2026-12-09', examDate: '2027-05-22',
  completedTaskIds: [], completedChapterIds: [], completedLessonIds: [],
  lessonNotes: {}, answeredQuestions: {}, wrongQuestionIds: [], favoriteQuestionIds: [],
  flashcardMastery: {}, flashcardSrs: {}, completedCalcIds: [], completedCaseIds: [],
  essayDrafts: {}, mockRecords: [], studyMinutesLog: {}, darkMode: false,
};

function parseArgs(argv) {
  const out = { app: '', url: '', out: '', label: '', expected: '', pw: '', edge: '' };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) throw new Error('未知参数: ' + k);
    out[k.slice(2)] = argv[++i];
  }
  return out;
}

function loadPw(p) {
  const cands = [p, process.env.PLAYWRIGHT_CORE_PATH, 'playwright-core'].filter(Boolean);
  for (const c of cands) { try { return require(c); } catch {} }
  throw new Error('找不到 playwright-core，请传 --pw 或设 PLAYWRIGHT_CORE_PATH');
}

function startStaticServer(distDir) {
  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
  const srv = http.createServer((req, res) => {
    let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
    if (pathname.startsWith('/gaoxiang-2027/')) pathname = pathname.slice('/gaoxiang-2027'.length);
    if (!pathname || pathname === '/') pathname = '/index.html';
    const rel = pathname.replace(/^\/+/, '');
    let full = path.resolve(distDir, rel);
    if (!full.startsWith(path.resolve(distDir))) { res.writeHead(403); res.end(); return; }
    if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      if (!path.extname(rel)) full = path.join(distDir, 'index.html');
      else { res.writeHead(404); res.end('not found'); return; }
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(full).pipe(res);
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` })));
}

async function clickVisibleBtn(page, nameOrRegex, exact = true) {
  const loc = typeof nameOrRegex === 'string' ? page.getByRole('button', { name: nameOrRegex, exact }) : page.getByRole('button', { name: nameOrRegex });
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    if (await loc.nth(i).isVisible()) { await loc.nth(i).click(); return; }
  }
  throw new Error('未找到可见按钮: ' + String(nameOrRegex));
}

async function ensureHome(page) {
  const search = page.getByLabel('全局搜索');
  if (!(await search.isVisible().catch(() => false))) {
    await clickVisibleBtn(page, '首页');
    await search.waitFor({ state: 'visible', timeout: 10000 });
  }
}

async function goToPlanDay(page, week, day) {
  await ensureHome(page);
  const drawerBtn = page.getByRole('button', { name: /查看 23 周总计划/ });
  await drawerBtn.scrollIntoViewIfNeeded();
  const wBtn = page.getByRole('button', { name: new RegExp(`^W${week}(春节)?$`) });
  if (!(await wBtn.first().isVisible().catch(() => false))) {
    await drawerBtn.click();
    await wBtn.first().waitFor({ state: 'visible', timeout: 8000 });
  }
  await wBtn.first().click();
  await page.getByRole('button', { name: new RegExp(`^第${day}天$`) }).first().click();
  await page.getByText(`· 第 ${week} 周 · 第 ${day} 天`).first().waitFor({ state: 'visible', timeout: 8000 });
}

function forwardButtons(card) {
  return card.locator('button:not([aria-label^="标记完成"]):not([aria-label^="取消完成"])');
}

async function makeSeededContext(browser, vp, baseUrl, seedProgress) {
  const context = await browser.newContext({
    viewport: { width: vp, height: vp === 390 ? 844 : 900 },
    isMobile: vp === 390, hasTouch: vp === 390,
    deviceScaleFactor: 1, serviceWorkers: 'block', locale: 'zh-CN',
    acceptDownloads: true,
  });
  const pageErrors = [];
  await context.addInitScript(([key, seed]) => {
    try {
      if (location.protocol.startsWith('http') && !sessionStorage.getItem('__p3_seeded')) {
        localStorage.setItem(key, JSON.stringify(seed));
        sessionStorage.setItem('__p3_seeded', '1');
      }
    } catch {}
  }, [STORAGE_KEY, seedProgress]);
  await context.route('**/*', (route) => {
    const u = route.request().url();
    const origin = new URL(baseUrl).origin;
    if (u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e)));
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 20000 });
  return { context, page, pageErrors };
}

async function runOneViewport(browser, vp, baseUrl, expected, allResults) {
  const vpLabel = vp === 390 ? '手机触屏390' : '桌面1366';
  let localIdx = 0;
  const record = async (id, category, title, expectedText, fn, ctxErrorsRef) => {
    localIdx++;
    const start = Date.now();
    try {
      const actual = await fn();
      const errCount = ctxErrorsRef ? ctxErrorsRef.count - ctxErrorsRef.last : 0;
      if (ctxErrorsRef) ctxErrorsRef.last = ctxErrorsRef.count;
      if (errCount > 0) throw new Error(`本场景发生 ${errCount} 个 pageerror`);
      allResults.push({ id: `vp${vp}-${id}`, viewport: vp, category, title, pass: true, expected: expectedText, actual: String(actual), durationMs: Date.now() - start });
      console.log(`PASS [${vpLabel}] ${id} ${title}`);
    } catch (e) {
      if (ctxErrorsRef) ctxErrorsRef.last = ctxErrorsRef.count;
      allResults.push({ id: `vp${vp}-${id}`, viewport: vp, category, title, pass: false, expected: expectedText, actual: String(e && e.message ? e.message : e), durationMs: Date.now() - start });
      console.log(`FAIL [${vpLabel}] ${id} ${title} -> ${String(e.message || e).slice(0, 180)}`);
      // Try to recover back to home for subsequent tests in shared context
      try { await ensureHome(pageRefForRecover.get(vp)); } catch {}
    }
  };
  const pageRefForRecover = new Map();

  // ---- Context A: fresh zero-progress ----
  {
    const { context, page, pageErrors } = await makeSeededContext(browser, vp, baseUrl, JSON.parse(JSON.stringify(BASE_PROGRESS)));
    pageRefForRecover.set(vp, page);
    const errRef = { get count() { return pageErrors.length; }, last: 0 };

    await record('S01', '壳层与表单保留', '五个主导航切换与素材页8个素材表单保留可用', '5个导航均可切换；素材页8个 textarea，输入可保存到 gx-project；我的页显示学习统计', async () => {
      await clickVisibleBtn(page, '学习');
      await page.getByText('章节学习（24章）').first().waitFor({ state: 'visible', timeout: 10000 });
      await clickVisibleBtn(page, '刷题');
      await page.getByText('75题全真模拟考').first().waitFor({ state: 'visible', timeout: 10000 });
      await clickVisibleBtn(page, '素材');
      await page.getByRole('heading', { name: '论文项目素材' }).waitFor({ state: 'visible', timeout: 10000 });
      const tas = page.locator('main textarea');
      const cnt = await tas.count();
      assert.strictEqual(cnt, 8, '素材 textarea 数不是 8');
      await tas.first().fill('P3-02测试素材');
      await page.waitForTimeout(200);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gx-project') || '{}'));
      assert.strictEqual(saved['项目背景与建设目标'], 'P3-02测试素材');
      await clickVisibleBtn(page, '我的');
      await page.getByRole('heading', { name: '我的学习' }).waitFor({ state: 'visible', timeout: 10000 });
      await clickVisibleBtn(page, '首页');
      await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
      return `五个导航切换正常；素材 textarea=${cnt} 个且自动保存正常；我的页学习统计正常；已回首页`;
    }, errRef);

    await record('S02', '保留逻辑', '勾选任务不累加学习分钟，预览计划不改动任务勾选', '勾选只改 completedTaskIds，studyMinutesLog 不变；预览显示查看计划且可回到今日安排', async () => {
      const firstCard = page.locator('article[data-task-id]').first();
      const taskId = await firstCard.getAttribute('data-task-id');
      const cb = firstCard.locator('button').first();
      assert((await cb.getAttribute('aria-label')).startsWith('标记完成'));
      await cb.click();
      await page.waitForTimeout(250);
      const p1 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORAGE_KEY);
      assert(p1.completedTaskIds.includes(taskId), 'completedTaskIds 未包含勾选 ID');
      const sumMin = Object.values(p1.studyMinutesLog || {}).reduce((a, b) => a + Number(b || 0), 0);
      assert.strictEqual(sumMin, 0, `勾选后 studyMinutesLog 被累加: ${sumMin}`);
      await cb.click();
      await page.waitForTimeout(200);
      const p2 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORAGE_KEY);
      assert(!p2.completedTaskIds.includes(taskId), '取消勾选未生效');

      await goToPlanDay(page, 7, 7);
      await page.getByText('查看计划 · 第 7 周 · 第 7 天').first().waitFor({ state: 'visible' });
      await page.getByRole('button', { name: '回到今日安排', exact: true }).click();
      await page.getByText(/接续计划 ·/).first().waitFor({ state: 'visible' });
      const p3 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORAGE_KEY);
      assert.strictEqual(p3.completedTaskIds.length, 0, '预览改变了 completedTaskIds');
      return `勾选/取消 ID=${taskId} 正常且 studyMinutesLog 始终 0 分钟；预览第7周第7天显示查看计划并可回到今日安排，进度未被改动`;
    }, errRef);

    // 14 offline reminders (check-only)
    let checkIdx = 0;
    for (const item of expected.dashboard19.filter((x) => x.action.kind === 'check-only')) {
      checkIdx++;
      await record(`D-OFFLINE-${checkIdx}`, '19条原dashboard·线下提醒', `线下提醒只保留完成勾选: ${item.id}「${item.originalTitle.slice(0, 14)}」`, '卡片无前进跳转按钮（仅勾选按钮1个），显示线下提醒标识，点击勾选/取消生效且不加分钟', async () => {
        await goToPlanDay(page, item.week, item.dayOffset);
        const card = page.locator(`article[data-task-id="${item.id}"]`);
        await card.waitFor({ state: 'visible', timeout: 8000 });
        const fwdCount = await forwardButtons(card).count();
        const totalBtns = await card.locator('button').count();
        assert.strictEqual(fwdCount, 0, `线下提醒仍渲染了 ${fwdCount} 个前进按钮`);
        assert.strictEqual(totalBtns, 1, `线下提醒按钮总数应为1（勾选按钮），实际 ${totalBtns}`);
        const txt = await card.innerText();
        assert(txt.includes('线下提醒 · 完成后勾选即可'), '缺少线下提醒文案: ' + txt.slice(0, 120));
        assert(!txt.includes('10大案例二刷') && !txt.includes('9篇论文库'), '卡片仍含未开放承诺字样');

        const cb = card.locator('button').first();
        await cb.click();
        await page.waitForTimeout(150);
        assert.strictEqual(await cb.getAttribute('aria-pressed'), 'true', '勾选后未标记完成');
        const pDone = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORAGE_KEY);
        assert(pDone.completedTaskIds.includes(item.id));
        await cb.click();
        await page.waitForTimeout(150);
        assert.strictEqual(await cb.getAttribute('aria-pressed'), 'false', '取消勾选未恢复');
        return `前进按钮 0 个、勾选按钮 1 个；标题「${(await card.locator('h3').innerText()).slice(0, 22)}」；勾选→完成、取消→恢复均正常`;
      }, errRef);
    }

    // 1 export item
    for (const item of expected.dashboard19.filter((x) => x.action.kind === 'export')) {
      await record('D-EXPORT', '19条原dashboard·导出直达', `导出任务直达已有导出功能: ${item.id}「${item.title}」`, '点击导出按钮触发真实 JSON 备份下载，不跳转假页、不自动勾选完成', async () => {
        await goToPlanDay(page, item.week, item.dayOffset);
        const card = page.locator(`article[data-task-id="${item.id}"]`);
        await card.waitFor({ state: 'visible', timeout: 8000 });
        const fwd = forwardButtons(card);
        assert.strictEqual(await fwd.count(), 1, '导出前进按钮数量不为1');
        const btnText = await fwd.innerText();
        assert(btnText.includes('导出进度备份'), '按钮文案非导出进度备份: ' + btnText);
        const dlPromise = page.waitForEvent('download', { timeout: 10000 });
        await fwd.click();
        const dl = await dlPromise;
        const dlPath = await dl.path();
        const rawText = fs.readFileSync(dlPath, 'utf8');
        const parsed = JSON.parse(rawText);
        assert(parsed && typeof parsed === 'object', '下载文件不是合法 JSON 对象');
        await card.getByText('已触发备份下载', { exact: false }).waitFor({ state: 'visible', timeout: 5000 });
        const cbPressed = await card.locator('button').first().getAttribute('aria-pressed');
        assert.strictEqual(cbPressed, 'false', '导出按钮不应自动替用户勾选完成任务');
        assert(await page.getByText('今日安排', { exact: true }).first().isVisible(), '导出后首页视图异常');
        return `触发真实下载文件 ${dl.suggestedFilename()}（${rawText.length} 字符，合法 JSON，顶层键含 ${Object.keys(parsed).slice(0, 5).join(',')}）；未自动勾选、保留在首页并显示下载提示`;
      }, errRef);
    }
    await context.close();
  }

  // ---- Context B: seeded mockRecords + wrong question for 4 review navigate items ----
  {
    const seed = JSON.parse(JSON.stringify(BASE_PROGRESS));
    seed.mockRecords = [{ id: 'mock-seed-1', date: '2026-12-20', score: 52, total: 75, passed: true, durationSec: 5400 }];
    seed.wrongQuestionIds = ['w990'];
    seed.answeredQuestions = { w990: { selected: 0, correct: false, attempts: 1, due: Date.now() + 86400000, streak: 0 } };
    const { context, page, pageErrors } = await makeSeededContext(browser, vp, baseUrl, seed);
    pageRefForRecover.set(vp, page);
    const errRef = { get count() { return pageErrors.length; }, last: 0 };

    let rIdx = 0;
    for (const item of expected.dashboard19.filter((x) => x.action.kind === 'navigate')) {
      rIdx++;
      await record(`D-REVIEW-${rIdx}`, '19条原dashboard·数据回顾直达', `数据/成绩回顾直达已有功能: ${item.id} → ${item.action.tab}`, `点击「${item.action.label}」离开首页原地，直达 ${item.action.tab} 对应已有页面内容`, async () => {
        await goToPlanDay(page, item.week, item.dayOffset);
        const card = page.locator(`article[data-task-id="${item.id}"]`);
        await card.waitFor({ state: 'visible', timeout: 8000 });
        const fwd = forwardButtons(card);
        assert.strictEqual(await fwd.count(), 1, '前进按钮数量不为1');
        await fwd.first().click();
        let landed = '';
        if (item.action.tab === 'quiz' && item.action.filter === 'mock') {
          await page.getByText('75题全真机考模拟').first().waitFor({ state: 'visible', timeout: 10000 });
          await page.getByText('历史模考成绩曲线').first().waitFor({ state: 'visible', timeout: 10000 });
          await page.getByText('52 / 75 分', { exact: false }).first().waitFor({ state: 'visible', timeout: 10000 });
          landed = '到达刷题页模考入口，「历史模考成绩曲线」列表与预置的 52/75 分成绩记录真实可见';
        } else if (item.action.tab === 'quiz' && item.action.filter === 'wrong') {
          await page.locator('[aria-label="错题分组切换"]').first().waitFor({ state: 'visible', timeout: 10000 });
          landed = '到达刷题页错题本视图（错题分组切换面板可见）';
        } else if (item.action.tab === 'mine') {
          await page.getByRole('heading', { name: '我的学习' }).first().waitFor({ state: 'visible', timeout: 10000 });
          landed = '到达「我的」页学习数据统计（我的学习标题与统计数字可见）';
        } else {
          throw new Error('未预期的 navigate 目标: ' + JSON.stringify(item.action));
        }
        const mainTxt = await page.locator('main').innerText();
        assert(!mainTxt.includes('今日安排'), '跳转后仍停留在首页今日安排（原地未动）');
        await clickVisibleBtn(page, '首页');
        await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
        return `${landed}；页面已不再停留于首页原地；测试后已正常返回首页`;
      }, errRef);
    }
    await context.close();
  }

  // ---- Context C: 25 pending samples + 6 normal samples + G01 smoke ----
  {
    const { context, page, pageErrors } = await makeSeededContext(browser, vp, baseUrl, JSON.parse(JSON.stringify(BASE_PROGRESS)));
    pageRefForRecover.set(vp, page);
    const errRef = { get count() { return pageErrors.length; }, last: 0 };

    let pIdx = 0;
    for (const item of expected.pending25) {
      pIdx++;
      await record(`P-${String(pIdx).padStart(2, '0')}`, '175替代任务抽样实测', `替代任务保留章节目的地与单一资料说明: ${item.id}`, '未开放提示恰好1次、无重复“先学对应精讲”字样、原标题保留；点击按钮加载对应章节JSON并进入学习页', async () => {
        await goToPlanDay(page, item.week, item.dayOffset);
        const card = page.locator(`article[data-task-id="${item.id}"]`);
        await card.waitFor({ state: 'visible', timeout: 8000 });
        const cardText = await card.innerText();
        const noticeCount = (cardText.match(/未开放|筹备中/g) || []).length;
        assert.strictEqual(noticeCount, 1, `资料未开放提示次数为 ${noticeCount}，不是 1 次: ` + cardText.slice(0, 160));
        assert(!cardText.includes('先学对应精讲'), '仍残留旧“先学对应精讲”重复话术');
        const h3 = await card.locator('h3').innerText();
        assert.strictEqual(h3, item.title, `标题未保留原任务名: ${h3}`);

        const fwd = forwardButtons(card);
        assert.strictEqual(await fwd.count(), 1);
        await fwd.first().click();
        await page.getByText('章节学习（24章）').first().waitFor({ state: 'visible', timeout: 8000 });
        await page.waitForFunction((exp) => {
          try { return JSON.parse(localStorage.getItem('gx-path') || 'null') === exp; } catch { return false; }
        }, item.targetFilter, { timeout: 10000 });
        await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.length > 500; }, { timeout: 8000 }).catch(() => {});
        const mainTxt = await page.locator('main').innerText();
        assert(!mainTxt.includes('今日安排'), '点击替代任务后仍在首页原地');
        await clickVisibleBtn(page, '首页');
        await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 8000 });
        return `提示1次、按钮「查看对应精讲」；标题保留「${h3.slice(0, 16)}」；进入学习页且当前小节坐标 gx-path=${item.targetFilter}（与目标章节索引完全一致）`;
      }, errRef);
    }

    let nIdx = 0;
    for (const item of expected.normal6) {
      nIdx++;
      await record(`N-${nIdx}`, '普通计划任务抽样', `普通任务跳转目标不变: ${item.id} (${item.targetTab})`, '点击任务按钮离开首页原地，进入对应章节/刷题/记忆功能页', async () => {
        await goToPlanDay(page, item.week, item.dayOffset);
        const card = page.locator(`article[data-task-id="${item.id}"]`);
        await card.waitFor({ state: 'visible', timeout: 8000 });
        const fwd = forwardButtons(card);
        assert.strictEqual(await fwd.count(), 1);
        await fwd.first().click();
        await page.waitForFunction(() => { const m = document.querySelector('main'); return m && !m.innerText.includes('今日安排'); }, { timeout: 10000 });
        if (item.targetTab === 'chapters') {
          await page.getByText('章节学习（24章）').first().waitFor({ state: 'visible', timeout: 8000 });
          await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.length > 300; }, { timeout: 10000 });
        } else {
          await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.length > 100; }, { timeout: 10000 });
        }
        const mainTxt = await page.locator('main').innerText();
        await clickVisibleBtn(page, '首页');
        await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
        return `跳离首页原地成功（targetTab=${item.targetTab}），目标页首段：${mainTxt.replace(/\s+/g, ' ').slice(0, 55)}…`;
      }, errRef);
    }

    await record('G01', 'K06/K07与壳层冒烟', '专注钟开始/暂停/重置与开始学习入口保持正常', '开始专注进入倒计时态，重置恢复25:00；首页继续/开始学习按钮直达章节精讲', async () => {
      await ensureHome(page);
      await clickVisibleBtn(page, '开始专注');
      await page.getByRole('button', { name: '暂停', exact: true }).waitFor({ state: 'visible', timeout: 5000 });
      await page.getByLabel('重置专注钟').click();
      await page.getByRole('button', { name: '开始专注', exact: true }).waitFor({ state: 'visible', timeout: 5000 });
      await page.getByText('25:00', { exact: true }).first().waitFor({ state: 'visible', timeout: 5000 });
      await clickVisibleBtn(page, /^(开始|继续)学习 · /, false);
      await page.getByText('章节学习（24章）').first().waitFor({ state: 'visible', timeout: 10000 });
      await clickVisibleBtn(page, '首页');
      await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
      return '专注钟 25:00→开始倒计时→重置恢复 25:00 正常；首页开始学习入口直达学习页正常';
    }, errRef);

    await context.close();
  }
}

(async () => {
  const args = parseArgs(process.argv);
  const pw = loadPw(args.pw);
  const { chromium } = pw;
  const expectedPath = args.expected || path.join(__dirname, 'p3-02-expected.json');
  const expected = JSON.parse(fs.readFileSync(expectedPath, 'utf8'));
  const outDir = path.resolve(args.out || path.join(__dirname, 'p3-02-browser-out'));
  fs.mkdirSync(outDir, { recursive: true });

  let serverInfo = null;
  let baseUrl = args.url;
  if (!baseUrl) {
    if (!args.app) throw new Error('需传 --app 或 --url');
    const dist = path.join(path.resolve(args.app), 'dist');
    if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('dist/index.html 不存在，请先 npm run build');
    serverInfo = await startStaticServer(dist);
    baseUrl = serverInfo.url;
  }

  const edgePath = args.edge || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ executablePath: fs.existsSync(edgePath) ? edgePath : undefined, headless: true, args: ['--no-sandbox'] });

  const allResults = [];
  for (const vp of [390, 1366]) {
    await runOneViewport(browser, vp, baseUrl, expected, allResults);
  }
  const browserVersion = browser.version();
  await browser.close();
  if (serverInfo) serverInfo.srv.close();

  const pass = allResults.filter((r) => r.pass).length;
  const fail = allResults.length - pass;
  const byCategory = {};
  for (const r of allResults) {
    const key = `${r.viewport}-${r.category}`;
    byCategory[key] = byCategory[key] || { total: 0, pass: 0 };
    byCategory[key].total++;
    if (r.pass) byCategory[key].pass++;
  }

  const summary = { label: args.label || (args.url ? '线上站点' : '本地dist'), baseUrl, browserVersion, testedAtIso: new Date().toISOString(), total: allResults.length, pass, fail, byCategory, results: allResults };
  fs.writeFileSync(path.join(outDir, 'p3-02-browser-results.json'), JSON.stringify(summary, null, 2), 'utf8');

  const cols = ['id', 'viewport', 'category', 'title', 'pass', 'expected', 'actual', 'durationMs'];
  const esc = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = '﻿' + cols.join(',') + '\n' + allResults.map((r) => cols.map((c) => esc(r[c])).join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(outDir, 'p3-02-browser-results.csv'), csv, 'utf8');

  console.log(`P3-02 BROWSER DONE (${args.label || baseUrl}): ${pass}/${allResults.length} PASS, fail=${fail}`);
  if (fail > 0) process.exit(1);
})().catch((e) => { console.error('BROWSER SCRIPT ERR:', e.stack || e.message); process.exit(1); });
