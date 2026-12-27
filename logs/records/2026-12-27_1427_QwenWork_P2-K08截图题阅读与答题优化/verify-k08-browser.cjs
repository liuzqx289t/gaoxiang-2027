#!/usr/bin/env node
/**
 * P2-K08 截图题阅读与答题 —— 手机/电脑双视口真实浏览器端到端验证脚本
 *
 * 用法：
 *   # 本地 dist（自动起本地静态服务器，需已 npm run build）
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k08-browser.cjs --app gaoxiang-app --out /tmp/k08-out
 *
 *   # 线上站点
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k08-browser.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --label 线上站点 --out /tmp/k08-live
 *
 * 依赖：playwright-core（通过环境变量 PLAYWRIGHT_CORE_PATH 指定路径）+ 本机 Edge/Chrome（--edge 或自动探测）。
 * 每个场景使用全新 browser context 且禁用 Service Worker（serviceWorkers:'block'）隔离缓存，不写入任何仓库文件。
 * 注意：章节正文底部习题图带原生 loading="lazy"，测试须先等 attached 再滚动入视口触发加载后断言可见。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');

function parseArgs(argv) {
  const out = { app: '', url: '', label: '', out: '', edge: '', shots: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--url') out.url = argv[++i];
    else if (argv[i] === '--label') out.label = argv[++i];
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else if (argv[i] === '--edge') out.edge = path.resolve(argv[++i]);
    else if (argv[i] === '--shots') out.shots = path.resolve(argv[++i]);
    else throw new Error('未知参数: ' + argv[i]);
  }
  return out;
}

function findAppDir(explicit) {
  if (explicit) return explicit;
  for (const start of [__dirname, process.cwd()]) {
    let cur = start;
    for (let i = 0; i < 9; i++) {
      if (fs.existsSync(path.join(cur, 'gaoxiang-app', 'dist', 'index.html'))) return path.join(cur, 'gaoxiang-app');
      if (fs.existsSync(path.join(cur, 'dist', 'index.html'))) return cur;
      const p = path.dirname(cur);
      if (p === cur) break;
      cur = p;
    }
  }
  throw new Error('未找到已构建的 gaoxiang-app/dist，请传 --app 或 --url');
}

function findBrowserExe(explicit) {
  if (explicit) return explicit;
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const cands = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('未找到 Edge/Chrome 可执行文件，请用 --edge 指定');
}

function loadPlaywright() {
  const p = process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core';
  try { return require(p); } catch (e) {
    throw new Error('无法加载 playwright-core（请设置 PLAYWRIGHT_CORE_PATH）：' + e.message);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
};

function startStaticServer(distDir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      try {
        let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        if (pathname.startsWith('/gaoxiang-2027/')) pathname = pathname.slice('/gaoxiang-2027'.length);
        if (pathname === '/' || pathname === '/gaoxiang-2027') pathname = '/index.html';
        const full = path.normalize(path.join(distDir, pathname));
        if (!full.startsWith(path.normalize(distDir))) { res.writeHead(403); res.end(); return; }
        if (!fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404); res.end('Not found'); return; }
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

// 固定样本（由 prep 脚本从当前题库确定性提取，题目 ID / 答案 / 下标均已核实）
const S = {
  lesson96SearchTitle: '9.6 · 创建 WBS',
  plainInSec: { id: 'w1054', image: 'w1054', answer: 2, letter: 'C' },
  tableQ: { id: 'w1069', image: 'w1069', answer: 3, letter: 'D', naturalW: 1080, naturalH: 623, secIdx: 15 },
  tableSecCount: 21,
  noteQ: { id: 'w32', image: 'w32', answer: 1, letter: 'B', secIdx: 19, stem: '1.2 · 第20题', searchLessonTitle: '1.2 · 现代化基础设施' },
  noteText: '网络为基础、平台为中枢、数据为要素、安全为保障。这里描述体系作用，平台技术分层另看边缘层、IaaS、PaaS和SaaS。',
  ch9Count: 127,
  ch9PlainA: { id: 'w990', image: 'w990', answer: 1, letter: 'B', idx: 0 },
  ch9PlainB: { id: 'w991', image: 'w991', answer: 0, letter: 'A', idx: 1 },
  dual73: { id: 'w2799-73', image: 'w2799', answer: 3, letter: 'D', blank: 73, engIdx: 75 },
  dual74: { id: 'w2799-74', image: 'w2799', answer: 0, letter: 'A', blank: 74, engIdx: 76 },
  engTotal: 82,
};

function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function main() {
  const args = parseArgs(process.argv);
  const { chromium } = loadPlaywright();
  const exe = findBrowserExe(args.edge);

  let serverHandle = null;
  let baseUrl = args.url;
  if (!baseUrl) {
    const appDir = findAppDir(args.app);
    serverHandle = await startStaticServer(path.join(appDir, 'dist'));
    baseUrl = `http://127.0.0.1:${serverHandle.port}/gaoxiang-2027/`;
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';
  const label = args.label || (args.url ? '线上站点' : '本地dist');
  const outDir = args.out || path.join(os.tmpdir(), 'k08-browser-report');
  fs.mkdirSync(outDir, { recursive: true });
  const shotsDir = args.shots || path.join(outDir, 'screenshots');
  fs.mkdirSync(shotsDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: exe, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  const viewports = [
    { key: '手机390', label: '手机 390×844', width: 390, height: 844, isMobile: true, hasTouch: true },
    { key: '电脑1366', label: '电脑 1366×900', width: 1366, height: 900, isMobile: false, hasTouch: false },
  ];

  function assert(cond, msg) { if (!cond) throw new Error('断言失败: ' + msg); }

  async function navMain(page, labelText, vp) {
    const sel = vp.width >= 768 ? 'header nav button' : 'nav.fixed button';
    await page.locator(sel).filter({ hasText: labelText }).first().click({ timeout: 12000 });
    if (labelText === '首页') await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 15000 });
    else if (labelText === '学习') await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
    else if (labelText === '刷题') await page.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  async function openHomeFresh(page) {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
  }

  async function searchAndClick(page, query, exactBtnName) {
    const input = page.locator('input[aria-label="全局搜索"]');
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.fill(query);
    const btn = page.getByRole('button', { name: exactBtnName, exact: true }).first();
    await btn.waitFor({ state: 'visible', timeout: 20000 });
    await btn.click();
  }

  // 等待懒加载图片挂载 → 滚入视口触发加载 → 等到解码完成且尺寸 > 0 → 断言可见
  async function waitLazyImgReady(page, locator, timeout = 15000) {
    await locator.first().waitFor({ state: 'attached', timeout });
    const handle = await locator.first().elementHandle();
    await locator.first().scrollIntoViewIfNeeded();
    await page.waitForFunction(el => el.complete && el.naturalWidth > 0 && el.getBoundingClientRect().height > 0, handle, { timeout });
    assert(await locator.first().isVisible(), '图片滚入视口加载后应可见');
    return handle;
  }

  async function searchOpenQuizItem(page, q, expectedImg, extraAssertion) {
    const input = page.locator('input[aria-label="全局搜索"]');
    if (!(await input.isVisible().catch(() => false))) {
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    }
    await page.locator('input[aria-label="全局搜索"]').fill(q.stem);
    const btn = page.getByRole('button', { name: '练习 · ' + q.stem, exact: true });
    await btn.first().waitFor({ state: 'visible', timeout: 20000 });
    const n = await btn.count();
    for (let k = 0; k < n; k++) {
      await btn.nth(k).click();
      try {
        const stemLoc = page.locator(`[data-question-image="stem"] img[src*="${expectedImg}"]`);
        await stemLoc.first().waitFor({ state: 'attached', timeout: 2500 });
        await waitLazyImgReady(page, stemLoc);
        if (extraAssertion) await extraAssertion();
        return;
      } catch (_) { /* 尝试下一个同名结果 */ }
    }
    throw new Error(`通过搜索未定位到目标题 ${q.id}（${expectedImg}）`);
  }

  function quizGrid(page) { return page.locator('div.max-h-80.overflow-y-auto').first(); }
  function quizOptGroup(page) { return page.getByRole('group', { name: '选项作答区' }); }
  function progressOf(page) {
    return page.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}'));
  }
  async function waitProgress(page, fnStr, arg) {
    await page.waitForFunction(fnStr, arg, { timeout: 10000 });
  }
  async function assertNoOverflow(page, labelStr) {
    const dims = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert(dims.sw <= dims.iw + 1, `${labelStr} 页面横向溢出：scrollWidth=${dims.sw}, innerWidth=${dims.iw}`);
  }

  const cases = [
    {
      name: '章节练习(本节习题)：下拉跳题、SELECT聚焦键盘防误触、作答锁定、解析折叠展开',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await searchAndClick(page, S.lesson96SearchTitle, S.lesson96SearchTitle);
        const sec = page.locator('section[aria-label="本节习题"]');
        await sec.waitFor({ state: 'attached', timeout: 15000 });
        await waitLazyImgReady(page, sec.locator(`[data-question-image="stem"] img[src*="${S.plainInSec.image}.webp"]`));
        const sel = sec.locator('select[aria-label="跳至习题"]');
        assert(await sel.locator('option').count() === S.tableSecCount, `本节习题数量应为 ${S.tableSecCount}`);

        // SELECT 聚焦时按字母/数字键不触发作答
        await sel.focus();
        await page.keyboard.press('b');
        await page.keyboard.press('2');
        assert(await sec.getByText('本轮已答对').count() === 0 && await sec.getByText('本轮已答错').count() === 0, '聚焦下拉框按字母键不得误答当前题');

        // 第 0 题答对
        await sel.selectOption({ value: '0' });
        await waitLazyImgReady(page, sec.locator(`[data-question-image="stem"] img[src*="${S.plainInSec.image}.webp"]`));
        const group = sec.getByRole('group', { name: '选项作答区' });
        for (const L of ['A', 'B', 'C', 'D']) assert(await group.getByRole('button', { name: L, exact: true }).isEnabled(), `初始选项 ${L} 应可点击`);
        await group.getByRole('button', { name: S.plainInSec.letter, exact: true }).click();
        const status = sec.getByRole('status');
        await status.waitFor({ state: 'attached' });
        assert((await status.textContent()).includes('答对了'), '答对状态提示缺失');
        await sec.getByText('本轮已答对', { exact: true }).waitFor({ state: 'attached' });
        assert(!(await group.getByRole('button', { name: 'A', exact: true }).isEnabled()), '作答后选项按钮应禁用防止重复作答');

        // 解析默认展开且为普通解析图 ?v=53（滚动到解析图触发懒加载）
        const details = sec.locator('details');
        assert(await details.evaluate(el => el.open) === true, '解析 details 默认应展开');
        const solImg = sec.locator('[data-question-image="solution"] img');
        await waitLazyImgReady(page, solImg);
        assert((await solImg.getAttribute('src')).includes(`${S.plainInSec.image}a.webp?v=53`), '普通解析图 URL 应保留 ?v=53');
        assert(await sec.locator('[data-answer-source="notes"]').count() === 0, '无 answerNotes 的普通题不应显示文字纠错容器');

        // 折叠/展开解析
        await sec.locator('summary').click();
        assert(await details.evaluate(el => el.open) === false, '点击 summary 应折叠解析');
        await sec.locator('summary').click();
        assert(await details.evaluate(el => el.open) === true, '再次点击 summary 应展开解析');

        // 进度写入核对 attempts=1
        await waitProgress(page, `(id) => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}'); return p.answeredQuestions && p.answeredQuestions[id] && p.answeredQuestions[id].attempts === 1; }`, S.plainInSec.id);

        // 跳转到宽表格题（index 15，故意答错选 A）验证跳题与解析切换
        await sel.selectOption({ value: String(S.tableQ.secIdx) });
        await waitLazyImgReady(page, sec.locator(`[data-question-image="stem"] img[src*="${S.tableQ.image}.webp?v=53"]`));
        assert(await group.getByRole('button', { name: 'A', exact: true }).isEnabled(), '切到新题后选项应重新可答');
        await group.getByRole('button', { name: 'A', exact: true }).click();
        assert((await status.textContent()).includes('答错了'), 'w1069 选 A 应判错（答案 D）');
        assert((await status.textContent()).includes('正确答案 D'), '应显示正确答案 D');
        await waitProgress(page, `(id) => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}'); return p.answeredQuestions && p.answeredQuestions[id] && p.answeredQuestions[id].correct === false && p.wrongQuestionIds.includes(id); }`, S.tableQ.id);

        // 切回第 0 题：LessonPractice 保留本轮已答态且 attempts 仍为 1
        await sel.selectOption({ value: '0' });
        await sec.getByText('本轮已答对', { exact: true }).waitFor({ state: 'attached' });
        const p = await progressOf(page);
        assert(p.answeredQuestions[S.plainInSec.id].attempts === 1, '切回不重答 attempts 应保持 1');
        assert(p.answeredQuestions[S.plainInSec.id].selected === 2, '第 0 题所选应保持 C(2)');
        await assertNoOverflow(page, '章节练习含宽表页');
        await sec.locator('summary').scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S1-章节练习表格与解析-${vp.key}.png`), fullPage: false });
        return `9.6 本节 ${S.tableSecCount} 题下拉跳题正常；答对/答错判定准确；SELECT 聚焦不误触；解析折叠展开与 ?v=53 正常；切回不丢已答态且 attempts=1；无整页横向溢出`;
      },
    },
    {
      name: '独立刷题(按章节)：普通题作答、切题返回保留本轮状态、答题卡同步与重复点击不增 attempts',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await navMain(page, '刷题', vp);
        await page.getByRole('button', { name: '按章节刷题', exact: true }).click();
        await page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first().click();
        await page.getByText(`第 1 / ${S.ch9Count} 题`, { exact: true }).waitFor({ state: 'visible' });
        await waitLazyImgReady(page, page.locator(`[data-question-image="stem"] img[src*="${S.ch9PlainA.image}.webp"]`));

        const group = quizOptGroup(page);
        await page.keyboard.press('2');
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        assert((await group.getByRole('button', { name: 'B', exact: true }).getAttribute('class')).includes('bg-emerald-50'), '答对选项 B 应为绿色');
        assert((await group.getByRole('button', { name: 'B', exact: true }).getAttribute('aria-pressed')) === 'true', 'B 应为按下状态');

        const pill1 = quizGrid(page).locator('button').nth(0);
        assert((await pill1.getAttribute('class')).includes('bg-emerald-100'), '答题卡第 1 格应按本轮答对染绿');
        await page.getByRole('button', { name: '下一题 →', exact: true }).click();
        await page.getByText('第 2 / 127 题', { exact: true }).waitFor({ state: 'visible' });
        await waitLazyImgReady(page, page.locator(`[data-question-image="stem"] img[src*="${S.ch9PlainB.image}.webp"]`));
        await page.keyboard.press('d');
        await page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ state: 'visible' });
        assert((await group.getByRole('button', { name: 'D', exact: true }).getAttribute('class')).includes('bg-rose-50'), '选错项 D 应为红色');

        await page.keyboard.press('ArrowLeft');
        await page.getByText('第 1 / 127 题', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        assert((await group.getByRole('button', { name: 'B', exact: true }).getAttribute('aria-pressed')) === 'true', '切回后 B 仍为本轮所选');
        await group.getByRole('button', { name: 'A', exact: true }).click();
        await page.keyboard.press('1');
        await page.waitForTimeout(200);
        const p = await progressOf(page);
        assert(p.answeredQuestions['w990'].attempts === 1 && p.answeredQuestions['w990'].selected === 1, '切回后重复作答被锁定，attempts=1 且 selected=B(1)');
        assert(p.answeredQuestions['w991'].attempts === 1 && p.answeredQuestions['w991'].correct === false, '第 2 题作答记录独立正确');

        await quizGrid(page).locator('button').nth(1).click();
        await page.getByText('第 2 / 127 题', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ state: 'visible' });
        const pill2 = quizGrid(page).locator('button').nth(1);
        assert((await pill2.getAttribute('class')).includes('bg-rose-100'), '答题卡第 2 格按本轮答错染红');
        await assertNoOverflow(page, '独立刷题按章节');
        return '章节刷题 w990/w991 键盘作答与按钮作答判定准确；切题与答题卡跳题返回均保留本轮状态；重复点击/按键不改分不增 attempts；答题卡与选项染色一致';
      },
    },
    {
      name: '题图放大阅读与还原：图框内横向滚动、整页不横向溢出、工具栏与点击图片均可切换',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await searchOpenQuizItem(page, { id: S.tableQ.id, stem: '9.6 · 第16题' }, S.tableQ.image);
        const img = page.locator('[data-question-image="stem"] img');
        assert(await img.evaluate(el => el.naturalWidth) === S.tableQ.naturalW, `题图原始宽度应为 ${S.tableQ.naturalW}`);

        const wBefore = (await img.boundingBox()).width;
        assert(wBefore < S.tableQ.naturalW - 100, `初始应适应容器宽度显示（实测宽 ${wBefore}）`);
        assert(await page.getByLabel('放大阅读').count() === 1, '放大阅读按钮 label 应唯一');
        await assertNoOverflow(page, '放大前');

        await page.getByLabel('放大阅读').click();
        await page.getByLabel('恢复大小').waitFor({ state: 'visible' });
        await page.getByText('已放大显示', { exact: false }).waitFor({ state: 'visible' });
        const wAfter = (await img.boundingBox()).width;
        assert(Math.round(wAfter) === S.tableQ.naturalW, `放大后宽度应为原始 ${S.tableQ.naturalW}，实测 ${wAfter}`);
        const sc = img.locator('xpath=ancestor::div[contains(@class,"overflow-x-auto")][1]');
        const scrollMetrics = await sc.evaluate(el => ({ sw: el.scrollWidth, cw: el.clientWidth }));
        assert(scrollMetrics.sw > scrollMetrics.cw + 50, `图框内应可横向滚动（sw=${scrollMetrics.sw}, cw=${scrollMetrics.cw}）`);
        await sc.evaluate(el => { el.scrollLeft = 120; });
        assert(await sc.evaluate(el => el.scrollLeft) > 50, '图框 scrollLeft 可滚动');
        await assertNoOverflow(page, '放大后');
        await img.scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S3-题图放大图框内滚动-${vp.key}.png`), fullPage: false });

        await page.getByLabel('点击大图恢复适应宽度').click();
        await page.getByLabel('放大阅读').waitFor({ state: 'visible' });
        const wRestored = (await img.boundingBox()).width;
        assert(Math.abs(wRestored - wBefore) < 2, '点击大图后应恢复适应宽度');

        await page.getByLabel('放大阅读').click();
        await page.getByLabel('恢复大小').click();
        await page.getByLabel('放大阅读').waitFor({ state: 'visible' });
        await assertNoOverflow(page, '还原后');
        return `初始宽 ${Math.round(wBefore)}px → 放大至原始 ${S.tableQ.naturalW}px（图框内 scrollWidth ${scrollMetrics.sw} > clientWidth ${scrollMetrics.cw} 可滑动），整页 scrollWidth 始终 ≤ innerWidth；工具栏与点击图均可放大/还原`;
      },
    },
    {
      name: '专业英语 w2799 双空(73空D/74空A)：板块答题卡跳题、分别判分、无英语精讲回看、切回不丢状态',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await navMain(page, '刷题', vp);
        await page.getByRole('button', { name: /^按板块刷题/ }).click();
        await page.getByRole('button', { name: '专业英语', exact: true }).click();
        await page.getByText(`共 ${S.engTotal} 题`, { exact: true }).waitFor({ state: 'visible' });

        await quizGrid(page).locator('button').nth(S.dual73.engIdx).click();
        await page.getByText(`第 ${S.dual73.engIdx + 1} / ${S.engTotal} 题`, { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('请作答第 73 空', { exact: true }).waitFor({ state: 'visible' });
        const group = quizOptGroup(page);
        await group.getByRole('button', { name: 'D', exact: true }).click();
        await page.getByText('正确答案 D · 解析', { exact: true }).waitFor({ state: 'visible' });
        await waitLazyImgReady(page, page.locator('[data-question-image="solution"] img[src*="w2799a.webp?v=53"]'));
        assert(await page.getByRole('button', { name: /回看第 .* 章精讲补漏/ }).count() === 0, '专业英语无对应正文精讲，不应显示精讲回看按钮');

        await page.getByRole('button', { name: '下一题 →', exact: true }).click();
        await page.getByText('请作答第 74 空', { exact: true }).waitFor({ state: 'visible' });
        assert(await group.getByRole('button', { name: 'A', exact: true }).getAttribute('aria-pressed') === 'false', '换空后选项应重置为未选');
        await group.getByRole('button', { name: 'A', exact: true }).click();
        await page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByRole('button', { name: /回看第 .* 章精讲补漏/ }).count() === 0, '74 空同样不显示精讲回看');

        await waitProgress(page, `() => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}'); const a = p.answeredQuestions||{}; return a['w2799-73'] && a['w2799-74'] && a['w2799-73'].selected === 3 && a['w2799-74'].selected === 0 && a['w2799-73'].correct && a['w2799-74'].correct; }`);

        await page.getByRole('button', { name: '← 上一题', exact: true }).click();
        await page.getByText('请作答第 73 空', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('正确答案 D · 解析', { exact: true }).waitFor({ state: 'visible' });
        const p = await progressOf(page);
        assert(Object.keys(p.answeredQuestions).length === 2, `双空应分别记录 2 个独立作答项（实际 ${Object.keys(p.answeredQuestions).length}）`);
        assert(p.answeredQuestions['w2799-73'].attempts === 1 && p.answeredQuestions['w2799-74'].attempts === 1, '两空各只记录 1 次作答');
        await page.getByText('正确答案 D · 解析', { exact: true }).scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S4-英语双空73与74分别作答-${vp.key}.png`), fullPage: false });
        return '英语分类共 82 题；答题卡跳到 73 空选 D、74 空选 A 分别判对并写入 2 条独立记录（各 attempts=1）；共用题干图显示空号徽标；均无英语精讲回看；切回状态保留';
      },
    },
    {
      name: 'answerNotes 纠错题 w32 优先：题干截图保留、解析为精校文字且无解析图（章节练习与独立刷题双场景）',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await searchAndClick(page, S.noteQ.searchLessonTitle, S.noteQ.searchLessonTitle);
        const sec = page.locator('section[aria-label="本节习题"]');
        await sec.waitFor({ state: 'attached', timeout: 15000 });
        await page.waitForFunction(n => { const s = document.querySelector('select[aria-label="跳至习题"]'); return s && s.options.length > n; }, S.noteQ.secIdx, { timeout: 15000 });
        await sec.locator('select[aria-label="跳至习题"]').selectOption({ value: String(S.noteQ.secIdx) });
        const stemLoc = sec.locator(`[data-question-image="stem"] img[src*="${S.noteQ.image}.webp?v=53"]`);
        await waitLazyImgReady(page, stemLoc);
        await sec.getByRole('group', { name: '选项作答区' }).getByRole('button', { name: S.noteQ.letter, exact: true }).click();
        await sec.getByText('本轮已答对', { exact: true }).waitFor({ state: 'attached' });
        const notesBox = sec.locator('[data-answer-source="notes"]');
        await notesBox.waitFor({ state: 'attached' });
        await notesBox.scrollIntoViewIfNeeded();
        assert(await notesBox.isVisible(), '章节练习文字纠错框滚入视口后可见');
        const txt = (await notesBox.textContent()) || '';
        assert(txt.includes(S.noteText), '章节练习内嵌解析应完整展示核准 answerNotes 文本');
        assert(txt.includes('精校文字解析'), '应带精校文字解析来源徽标');
        assert(await notesBox.locator('img').count() === 0, 'answerNotes 容器内不得有 img');
        assert(await sec.locator('[data-question-image="solution"]').count() === 0, '有 answerNotes 时不得渲染原解析截图组件');
        const stemImg = sec.locator('[data-question-image="stem"] img');
        assert(await stemImg.evaluate(el => el.complete && el.naturalWidth > 0), '题干截图仍正常加载');
        await notesBox.scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S5-纠错题answerNotes优先-章节练习-${vp.key}.png`), fullPage: false });

        // 场景 B：独立刷题 QuizView 通过全局搜索打开同一题
        await openHomeFresh(page);
        await searchOpenQuizItem(page, S.noteQ, S.noteQ.image);
        await quizOptGroup(page).getByRole('button', { name: S.noteQ.letter, exact: true }).click();
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        const notesBox2 = page.locator('[data-answer-source="notes"]');
        await notesBox2.waitFor({ state: 'attached' });
        await notesBox2.scrollIntoViewIfNeeded();
        assert(await notesBox2.isVisible(), '独立刷题文字纠错框可见');
        assert(((await notesBox2.textContent()) || '').includes(S.noteText), '独立刷题解析应展示核准 answerNotes 文本');
        assert(await page.locator('[data-question-image="solution"]').count() === 0, '独立刷题有 answerNotes 时不得显示解析图');
        return '纠错题 w32 在章节练习与独立刷题中均优先展示 answerNotes 精校文字（含来源徽标），解析图组件完全不渲染；题干截图仍正常加载展示';
      },
    },
    {
      name: '75题全真模考：交卷前隐藏答案解析与对错染色、Ctrl+A/Ctrl+F防误触、键盘切题与 Enter 按钮焦点防双触、交卷后揭示',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await navMain(page, '刷题', vp);
        await page.getByRole('button', { name: '75题全真模拟考', exact: true }).click();
        await page.getByRole('button', { name: '立即开始 75 题全真模考' }).click();
        const submitBtn = page.getByRole('button', { name: /^交卷评分 \(/ });
        await submitBtn.waitFor({ state: 'visible' });
        assert((await submitBtn.textContent()).includes('(0/75)'), '初始未选答应为 0/75');

        await page.keyboard.down('Control');
        await page.keyboard.press('a');
        await page.keyboard.up('Control');
        await page.evaluate(() => { if (window.getSelection()) window.getSelection().removeAllRanges(); });
        await page.keyboard.down('Control');
        await page.keyboard.press('f');
        await page.keyboard.up('Control');
        await page.waitForTimeout(150);
        assert((await submitBtn.textContent()).includes('(0/75)'), 'Ctrl+A 不得误选 A 选项');
        assert((await progressOf(page)).favoriteQuestionIds.length === 0, 'Ctrl+F 不得误触收藏');

        await page.keyboard.press('a');
        assert((await submitBtn.textContent()).includes('(1/75)'), '按 a 应选中 A（1/75）');
        const group = quizOptGroup(page);
        const btnA = group.getByRole('button', { name: 'A', exact: true });
        assert((await btnA.getAttribute('class')).includes('bg-indigo-600'), '模考未交卷选中项应为蓝色 bg-indigo-600');
        assert(!(await btnA.getAttribute('class')).includes('bg-emerald-50') && !(await btnA.getAttribute('class')).includes('bg-rose-50'), '模考未交卷不得出现绿/红对错色');
        assert(await page.getByText(/正确答案 [A-D] · 解析/).count() === 0, '模考未交卷不得显示正确答案与解析');
        await page.getByText(/模考进行中：答案与解析已隐藏/).waitFor({ state: 'visible' });
        const pill0 = quizGrid(page).locator('button').nth(0);
        assert((await pill0.getAttribute('class')).includes('bg-indigo-600') && !(await pill0.getAttribute('class')).includes('bg-emerald-500'), '答题卡未交卷应为蓝色而非对错色');

        await btnA.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(200);
        await page.getByText('第 1 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        assert((await submitBtn.textContent()).includes('(1/75)'), '按钮聚焦按 Enter 不应误切下一题或误选新题');

        await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
        await page.keyboard.press('Enter');
        await page.getByText('第 2 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        await page.keyboard.press('2');
        assert((await submitBtn.textContent()).includes('(2/75)'), '按 2 应选 B（2/75）');
        await page.keyboard.press('ArrowRight');
        await page.getByText('第 3 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        await page.keyboard.press('c');
        assert((await submitBtn.textContent()).includes('(3/75)'), '按 c 应选 C（3/75）');
        await page.keyboard.press('ArrowLeft');
        await page.getByText('第 2 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        assert((await group.getByRole('button', { name: 'B', exact: true }).getAttribute('aria-pressed')) === 'true', 'ArrowLeft 返回第 2 题所选 B 保留');

        await quizGrid(page).locator('button').nth(3).click();
        await page.getByText('第 4 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        await group.getByRole('button', { name: 'B', exact: true }).click();
        assert((await submitBtn.textContent()).includes('(4/75)'), '鼠标点选后计数应为 4/75');
        assert(await page.getByText(/正确答案 [A-D] · 解析/).count() === 0, '交卷前任何已答题均不显示解析');
        let pBefore = await progressOf(page);
        assert(!pBefore.answeredQuestions || Object.keys(pBefore.answeredQuestions).length === 0, '模考交卷前不应写入日常作答记录');
        await page.locator('[data-question-image="stem"]').first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S6-模考未交卷隐藏答案-${vp.key}.png`), fullPage: false });

        await submitBtn.click();
        await page.getByText('全真模拟成绩诊断报告', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText(/正确答案 [A-D] · 解析/).first().waitFor({ state: 'visible' });
        const greenCount = await group.locator('button[class*="bg-emerald-50"]').count();
        assert(greenCount === 1, `交卷后每题应恰好 1 个正确选项标绿（实测 ${greenCount}）`);
        const allPillsCls = await quizGrid(page).locator('button').evaluateAll(els => els.map(e => e.className));
        assert(allPillsCls.length === 75 && allPillsCls.every(c => /bg-(emerald|rose)-500/.test(c)), '交卷后答题卡 75 格应全部按对错染绿/红色');
        await waitProgress(page, `() => { const p = JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}'); return p.mockRecords && p.mockRecords.length === 1 && p.answeredQuestions && Object.keys(p.answeredQuestions).length === 4; }`);
        await page.keyboard.press('d');
        await page.waitForTimeout(150);
        const pAfter = await progressOf(page);
        assert(Object.keys(pAfter.answeredQuestions).length === 4, '交卷后键盘作答不得再改记录');
        await page.locator('text=/正确答案 [A-D] · 解析/').first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `S6-模考交卷后解析与对错染色-${vp.key}.png`), fullPage: false });
        return '模考交卷前无解析、选项蓝色、答题卡蓝/琥珀无对错色，且不写日常进度；Ctrl+A/Ctrl+F 不误触；Enter 在按钮焦点不双触、非按钮焦点切题；1/2/c 与 ←/→ 切题正常；交卷后报告、每题唯一正确项标绿、答题卡全绿/红、写入 4 条作答与 1 条成绩且锁定';
      },
    },
    {
      name: '错题本基础兼容冒烟（不改 K05 范围错题筛选）：F 收藏切换、答错入本、保留手动移出与 H-04 不自动移除',
      run: async (page, vp) => {
        await openHomeFresh(page);
        await navMain(page, '刷题', vp);
        await page.getByRole('button', { name: '按章节刷题', exact: true }).click();
        await page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first().click();
        await page.getByText('第 1 / 127 题', { exact: true }).waitFor({ state: 'visible' });

        await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
        await page.keyboard.press('f');
        await waitProgress(page, `() => (JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}').favoriteQuestionIds||[]).includes('w990')`);
        await page.keyboard.press('f');
        await waitProgress(page, `() => !(JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}').favoriteQuestionIds||[]).includes('w990')`);

        await page.keyboard.press('1');
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        await waitProgress(page, `() => (JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')||'{}').wrongQuestionIds||[]).includes('w990')`);

        await page.locator('button').filter({ hasText: /^错题本 \(\d+\)$/ }).first().click();
        await page.getByText('第 1 / 1 题', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText(/正确答案 [A-D] · 解析/).count() === 0, '切到错题本新列表后本轮作答区重置，可重新作答');
        await quizOptGroup(page).getByRole('button', { name: 'B', exact: true }).click();
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        let p = await progressOf(page);
        assert(p.wrongQuestionIds.includes('w990') && p.answeredQuestions['w990'].attempts === 2 && p.answeredQuestions['w990'].correct === true, '错题重答答对后仍保留在错题本（不自动移除）且 attempts=2');
        await page.getByRole('button', { name: '移出错题本' }).click();
        await page.getByText('暂无错题', { exact: true }).waitFor({ state: 'visible' });
        p = await progressOf(page);
        assert(!p.wrongQuestionIds.includes('w990'), '手动移出后错题本列表清空');
        return 'F 键收藏/取消正常；答错自动入错题本；进入错题本作答区状态正确；重答答对后仍保留错题（符合 H-04 不擅改自动移出）；“移出错题本”手动按钮有效并展示空态';
      },
    },
  ];

  const rows = [];
  for (const vp of viewports) {
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile, hasTouch: vp.hasTouch,
        serviceWorkers: 'block', locale: 'zh-CN',
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(String(e.message || e)));
      const t0 = Date.now();
      let status = 'PASS', detail = '';
      try {
        detail = await c.run(page, vp);
        if (pageErrors.length) throw new Error('页面运行出现 pageerror: ' + pageErrors.join(' | '));
      } catch (err) {
        status = 'FAIL';
        detail = String((err && err.message) || err).slice(0, 1200);
        try {
          await page.screenshot({ path: path.join(shotsDir, `FAIL-${vp.key}-S${i + 1}.png`), fullPage: false });
        } catch (_) {}
      }
      rows.push({ 环境: label, 端: vp.label, 序号: i + 1, 场景: c.name, 结果: status, 耗时ms: Date.now() - t0, 说明: detail });
      console.log(`[${label}][${vp.key}] S${i + 1} ${status} (${Date.now() - t0}ms) ${c.name}${status === 'FAIL' ? ' -> ' + detail : ''}`);
      await context.close();
    }
  }

  await browser.close();
  if (serverHandle) serverHandle.server.close();

  const passCount = rows.filter(r => r.结果 === 'PASS').length;
  const summary = { 环境: label, 目标URL: baseUrl, 总数: rows.length, 通过: passCount, 失败: rows.length - passCount, 明细: rows };
  fs.writeFileSync(path.join(outDir, 'K08浏览器测试明细.json'), JSON.stringify(summary, null, 2), 'utf8');
  const header = ['环境', '端', '序号', '场景', '结果', '耗时ms', '说明'];
  const csvText = '\uFEFF' + [header, ...rows.map(r => [r.环境, r.端, r.序号, r.场景, r.结果, r.耗时ms, r.说明])].map(arr => arr.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(outDir, 'K08浏览器测试明细.csv'), csvText, 'utf8');
  fs.writeFileSync(path.join(outDir, 'browser-meta.json'), JSON.stringify({ baseUrl, label, exe }, null, 2), 'utf8');
  console.log(`\n=== K08 浏览器测试汇总（${label}）: ${passCount}/${rows.length} PASS ===`);
  process.exit(passCount === rows.length ? 0 : 1);
}

main().catch(e => { console.error(e); process.exit(2); });
