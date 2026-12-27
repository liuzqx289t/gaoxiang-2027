#!/usr/bin/env node
/**
 * P2-K05 错题与间隔复习 —— 手机/电脑双视口真实浏览器端到端验证脚本
 *
 * 用法（默认读取同目录 k05-expected.json）：
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k05-browser.cjs --app gaoxiang-app --out /tmp/k05-out
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k05-browser.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --label 线上站点 --out /tmp/k05-live
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');

function parseArgs(argv) {
  const out = { app: '', url: '', label: '', out: '', edge: '', shots: '', expected: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--url') out.url = argv[++i];
    else if (argv[i] === '--label') out.label = argv[++i];
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else if (argv[i] === '--edge') out.edge = path.resolve(argv[++i]);
    else if (argv[i] === '--shots') out.shots = path.resolve(argv[++i]);
    else if (argv[i] === '--expected') out.expected = path.resolve(argv[++i]);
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
      const p = path.dirname(cur); if (p === cur) break; cur = p;
    }
  }
  throw new Error('未找到已构建的 gaoxiang-app/dist');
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
  ].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('未找到 Edge/Chrome 可执行文件');
}
function loadPlaywright() {
  const p = process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core';
  return require(p);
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
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}
function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function main() {
  const args = parseArgs(process.argv);
  const EXP = JSON.parse(fs.readFileSync(args.expected || path.join(__dirname, 'k05-expected.json'), 'utf8'));
  // 将 seed 中的绝对 due 按 (当前时刻 - 生成基准时刻) 整体平移，保持相对间隔不变，避免基准文件放置一段时间后 due 自然过期导致预期失效
  if (EXP.baseNow) {
    const shiftMs = Date.now() - EXP.baseNow;
    const shiftSeed = (seed) => {
      if (!seed || !seed.answeredQuestions) return seed;
      const c = JSON.parse(JSON.stringify(seed));
      for (const k of Object.keys(c.answeredQuestions)) {
        if (c.answeredQuestions[k] && typeof c.answeredQuestions[k].due === 'number') c.answeredQuestions[k].due += shiftMs;
      }
      return c;
    };
    for (const key of Object.keys(EXP.scenarios || {})) EXP.scenarios[key].seed = shiftSeed(EXP.scenarios[key].seed);
    if (EXP.zeroSeed) EXP.zeroSeed = shiftSeed(EXP.zeroSeed);
  }
  const { chromium } = loadPlaywright();
  const exe = findBrowserExe(args.edge);

  let serverHandle = null, baseUrl = args.url;
  if (!baseUrl) {
    const appDir = findAppDir(args.app);
    serverHandle = await startStaticServer(path.join(appDir, 'dist'));
    baseUrl = `http://127.0.0.1:${serverHandle.port}/gaoxiang-2027/`;
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';
  const label = args.label || (args.url ? '线上站点' : '本地dist');
  const outDir = args.out || path.join(os.tmpdir(), 'k05-browser-report');
  fs.mkdirSync(outDir, { recursive: true });
  const shotsDir = args.shots || path.join(outDir, 'screenshots');
  fs.mkdirSync(shotsDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  const viewports = [
    { key: '手机390', label: '手机 390×844', width: 390, height: 844, isMobile: true, hasTouch: true },
    { key: '电脑1366', label: '电脑 1366×900', width: 1366, height: 900, isMobile: false, hasTouch: false },
  ];

  function assert(cond, msg) { if (!cond) throw new Error('断言失败: ' + msg); }
  function panel(page) { return page.locator('section[aria-label="错题与间隔复习分组"]'); }
  function quizGrid(page) { return page.locator('div.max-h-80.overflow-y-auto').first(); }

  async function navMain(page, labelText, vp) {
    const sel = vp.width >= 768 ? 'header nav button' : 'nav.fixed button';
    await page.locator(sel).filter({ hasText: labelText }).first().click({ timeout: 12000 });
    if (labelText === '刷题') await page.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  async function openWithSeed(page, seed) {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    if (seed) {
      await page.evaluate(s => {
        const raw = localStorage.getItem('gaoxiang_2027_progress_v1');
        const cur = raw ? JSON.parse(raw) : {};
        localStorage.setItem('gaoxiang_2027_progress_v1', JSON.stringify({ ...cur, ...s }));
      }, seed);
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    }
  }

  async function enterWrongBook(page, vp, totalWrong) {
    await navMain(page, '刷题', vp);
    await page.locator('button').filter({ hasText: new RegExp(`^错题本 \\(${totalWrong}\\)$`) }).first().click();
    await panel(page).waitFor({ state: 'visible', timeout: 10000 });
  }

  async function selectTab(page, key, expectedCount, expectedLabel) {
    const btn = panel(page).locator(`[data-wrong-group="${key}"]`);
    await btn.click();
    const handle = await btn.elementHandle();
    const wantText = `${expectedLabel} (${expectedCount})`;
    await page.waitForFunction(([el, text]) => el.getAttribute('aria-pressed') === 'true' && (el.textContent || '').replace(/\s+/g, ' ').trim() === text, [handle, wantText], { timeout: 8000 });
    const txt = (await btn.textContent()).replace(/\s+/g, ' ').trim();
    assert(txt === wantText, `页签文本不符：期望 ${wantText}，实测 ${txt}`);
    assert((await btn.getAttribute('aria-pressed')) === 'true', `分组页签 ${key} 点击后 aria-pressed 应为 true`);
  }

  async function assertPanelCounts(page, counts) {
    const map = { due: '到期', stillWrong: '仍答错', answeredPending: '已答对待巩固', all: '全部错题' };
    const expected = Object.fromEntries(Object.entries(map).map(([k, label]) => [k, `${label} (${counts[k]})`]));
    await page.waitForFunction(exp => {
      const sec = document.querySelector('section[aria-label="错题与间隔复习分组"]');
      if (!sec) return false;
      return Object.entries(exp).every(([k, txt]) => {
        const b = sec.querySelector(`[data-wrong-group="${k}"]`);
        return b && (b.textContent || '').replace(/\s+/g, ' ').trim() === txt;
      });
    }, expected, { timeout: 8000 });
    for (const [k, label] of Object.entries(map)) {
      const btn = panel(page).locator(`[data-wrong-group="${k}"]`);
      const txt = (await btn.textContent()).replace(/\s+/g, ' ').trim();
      assert(txt === `${label} (${counts[k]})`, `面板 ${k} 计数不符：期望 ${label} (${counts[k]}) 实测 ${txt}`);
    }
  }

  async function readCurrent(page) {
    return page.evaluate(() => {
      const stemImg = document.querySelector('[data-question-image="stem"] img');
      const src = stemImg ? stemImg.getAttribute('src') || '' : '';
      const m = src.match(/practice\/([^./?]+)\.webp/);
      const key = m ? m[1] : src;
      const t = document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText;
      let blank = 0;
      if (t.includes('请作答第 73 空')) blank = 73;
      else if (t.includes('请作答第 74 空')) blank = 74;
      return blank ? `${key}:${blank}` : key;
    });
  }

  async function readFullSequence(page, expectedGroup) {
    const N = expectedGroup.count;
    if (N === 0) return [];
    await page.getByText(`第 1 / ${N} 题`, { exact: true }).first().waitFor({ state: 'visible', timeout: 8000 });
    await page.getByText(`共 ${N} 题`, { exact: true }).first().waitFor({ state: 'visible', timeout: 8000 });
    const got = [];
    for (let i = 0; i < N; i++) {
      await quizGrid(page).locator('button').nth(i).click();
      await page.getByText(`第 ${i + 1} / ${N} 题`, { exact: true }).first().waitFor({ state: 'visible' });
      got.push(await readCurrent(page));
    }
    assert(JSON.stringify(got) === JSON.stringify(expectedGroup.fingerprints), `分组序列不符：期望 ${JSON.stringify(expectedGroup.fingerprints)}，实测 ${JSON.stringify(got)}`);
    return got;
  }

  async function progressOf(page) {
    return page.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}'));
  }
  async function assertNoOverflow(page, tag) {
    const d = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert(d.sw <= d.iw + 1, `${tag} 横向溢出 sw=${d.sw}, iw=${d.iw}`);
  }

  const cases = [
    {
      name: '按到期/仍答错/已答对待巩固三组互斥分组：面板计数、页签切换、各组完整序列逐题核对',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s1.seed);
        await enterWrongBook(page, vp, 6);
        await assertPanelCounts(page, { due: 3, stillWrong: 2, answeredPending: 1, all: 6 });
        const g = EXP.scenarios.s1.groups;
        // 默认全部视图顺序与原错题筛选一致
        await readFullSequence(page, g.all);
        for (const key of ['due', 'stillWrong', 'answeredPending', 'all']) {
          const label = { due: '到期', stillWrong: '仍答错', answeredPending: '已答对待巩固', all: '全部错题' }[key];
          await selectTab(page, key, g[key].count, label);
          await readFullSequence(page, g[key]);
        }
        // 核对到期组包含 correct:true 但仍到期的 w991 且无 due 的 w32 排第 1
        assert(g.due.ids[0] === 'w32' && g.due.ids.includes('w991'), '到期口径正确（含无 due 错题与已到期的已答对项）');
        // 三组并集 = 6 且互斥（由纯函数预期+上面 DOM 实测序列双重验证）
        const union = new Set([...g.due.ids, ...g.stillWrong.ids, ...g.answeredPending.ids]);
        assert(union.size === 6 && union.size === g.all.ids.length, '三组互斥且并集等于全部错题');
        await assertNoOverflow(page, '三组分组');
        await selectTab(page, 'due', 3, '到期');
        await quizGrid(page).locator('button').nth(0).click();
        await panel(page).scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K5-S1-错题三组分组面板-${vp.key}.png`) });
        return '面板四页签计数精确为 到期3/仍答错2/已答对待巩固1/全部6（三组之和=6）；逐组切换后逐一点答题卡核对所有题图指纹序列与纯函数 groupWrongQuestions 完全一致；无 due 错题在到期组首位';
      },
    },
    {
      name: '重答复用现有复习间隔：答对后 streak=1 间隔1天且不自动移出，再答对 streak=2 递进3天；刷新分组归类迁移',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s2.seed);
        await enterWrongBook(page, vp, 2);
        await assertPanelCounts(page, { due: 1, stillWrong: 1, answeredPending: 0, all: 2 });
        await selectTab(page, 'due', 1, '到期');
        await page.getByText('第 1 / 1 题', { exact: true }).waitFor({ state: 'visible' });

        const t0 = Date.now();
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'B', exact: true }).click(); // w990 正确答案 B
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText(/下次复习 /).first().waitFor({ state: 'visible' });
        const t1 = Date.now();
        const p1 = await progressOf(page);
        const rec1 = p1.answeredQuestions['w990'];
        assert(rec1 && rec1.correct === true && rec1.selected === 1 && rec1.streak === 1 && rec1.attempts === 2, `重答后 attempts/streak/correct 不符: ${JSON.stringify(rec1)}`);
        const DAY = 86400000;
        assert(rec1.due >= t0 + DAY - 5000 && rec1.due <= t1 + DAY + 5000, `streak=1 时现有间隔应为 1 天（实测 due-now=${(rec1.due - t1) / 60000} 分钟）`);
        assert(p1.wrongQuestionIds.includes('w990'), '答对后不应自动移出错题本（H-04）');
        const dueLabel = await page.getByText(/下次复习 /).first().textContent();
        assert(dueLabel && dueLabel.includes(new Date(rec1.due).toLocaleDateString('zh-CN')), `解析区显示的下次复习日期应与存储 due 一致（显示 ${dueLabel}，存储 ${new Date(rec1.due).toLocaleDateString('zh-CN')}）`);

        // 点击刷新分组列表 → w990 的 due 移至明天，从到期组迁出
        await panel(page).locator('[data-action="refresh-wrong-group"]').click();
        await assertPanelCounts(page, { due: 0, stillWrong: 1, answeredPending: 1, all: 2 });
        await page.getByText('当前分组暂无题目，可切换其他分组', { exact: true }).waitFor({ state: 'visible' });

        // 切到已答对待巩固组，再答对一次 → streak 1→2，现有间隔 [1,1,3,7,14,30][2]=3 天
        await selectTab(page, 'answeredPending', 1, '已答对待巩固');
        await page.getByText('第 1 / 1 题', { exact: true }).waitFor({ state: 'visible' });
        assert((await readCurrent(page)) === 'w990', '待巩固组显示 w990');
        const t2 = Date.now();
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'B', exact: true }).click();
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        const p2 = await progressOf(page);
        const rec2 = p2.answeredQuestions['w990'];
        assert(rec2.streak === 2 && rec2.attempts === 3 && rec2.correct === true, `第二次答对 streak/attempts 不符: ${JSON.stringify(rec2)}`);
        assert(rec2.due >= t2 + 3 * DAY - 5000 && rec2.due <= Date.now() + 3 * DAY + 5000, `streak=2 时现有间隔表应为 3 天（实测间隔 ${(rec2.due - t2) / 3600000} 小时）`);
        assert(p2.wrongQuestionIds.includes('w990'), '第二次答对仍保留错题本待巩固');
        await page.getByText(/下次复习 /).first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K5-S2-重答间隔递进与下次复习-${vp.key}.png`) });
        return `重答 w990：首次答对 streak 0→1、due 推进至约 1 天后、attempts=2、显示“下次复习”，答对不自动移出；刷新分组后迁到已答对待巩固；再答对 streak 1→2、due 推进至约 3 天后（精确复用现有间隔表）`;
      },
    },
    {
      name: '跨日到期迁移（页内时钟推进 26 小时）：到期自动从仍答错迁入到期组且间隔仍按当前时间计算',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s3.seed);
        await enterWrongBook(page, vp, 1);
        await assertPanelCounts(page, { due: 0, stillWrong: 1, answeredPending: 0, all: 1 });
        await selectTab(page, 'stillWrong', 1, '仍答错');
        assert((await readCurrent(page)) === 'w990', '推进时间前 w990 在仍答错组');

        // 在页面内把 Date.now() 向前偏移 26 小时（跨日且跨过 +30 分钟到期点），不影响定时器本身
        await page.evaluate(() => {
          if (typeof window.__realDateNow !== 'function') window.__realDateNow = Date.now.bind(Date);
          Date.now = () => window.__realDateNow() + 26 * 3600 * 1000;
        });
        await panel(page).locator('[data-action="refresh-wrong-group"]').click();
        await assertPanelCounts(page, { due: 1, stillWrong: 0, answeredPending: 0, all: 1 });
        await selectTab(page, 'due', 1, '到期');
        assert((await readCurrent(page)) === 'w990', '跨日后 w990 进入到期组');

        // 跨日环境下重答错 → 新 due 基于偏移后的 Date.now() + 1 天，streak 归 0
        const pageNow = await page.evaluate(() => Date.now());
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'A', exact: true }).click(); // w990 答案 B，选 A 错
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        const p = await progressOf(page);
        const rec = p.answeredQuestions['w990'];
        assert(rec.streak === 0 && rec.correct === false, '跨日重答错后 streak 归 0');
        const DAY = 86400000;
        assert(Math.abs(rec.due - (pageNow + DAY)) < 10000, `跨日重答后的 due 应基于当前（推进后）时间 + 1 天（偏差 ${Math.round((rec.due - pageNow - DAY) / 1000)} 秒）`);
        return '初始 w990 在仍答错组（到期 0）；页面时钟推进 26 小时跨日并超过其到期点后，刷新分组变为 到期1/仍答错0；跨日后答错新 due 精确落在推进后当前时间 +1 天、streak=0';
      },
    },
    {
      name: '英语错题无正文精讲（全页 0 个精讲跳转按钮）+ 双空分组作答与手动移出',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s4.seed);
        await enterWrongBook(page, vp, 2);
        await assertPanelCounts(page, { due: 2, stillWrong: 0, answeredPending: 0, all: 2 });
        await selectTab(page, 'due', 2, '到期');

        // 第 1 项 = 第 73 空
        assert((await readCurrent(page)) === 'w2799:73', '第 1 项应为第 73 空');
        await page.getByText('请作答第 73 空', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByRole('button', { name: /精讲/ }).count() === 0, '英语错题未作答时不得有任何含“精讲”的按钮');
        await page.getByText('英语无中文正文精讲', { exact: true }).waitFor({ state: 'visible' });
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'D', exact: true }).click();
        await page.getByText('正确答案 D · 解析', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByRole('button', { name: /精讲/ }).count() === 0, '英语错题作答显示解析后仍不得有任何含“精讲”的按钮');
        await page.getByText('英语无中文正文精讲', { exact: true }).scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K5-S4-英语错题无精讲提示-${vp.key}.png`) });

        // 第 2 项 = 第 74 空
        await quizGrid(page).locator('button').nth(1).click();
        await page.getByText(`第 2 / 2 题`, { exact: true }).first().waitFor({ state: 'visible' });
        assert((await readCurrent(page)) === 'w2799:74', '第 2 项应为第 74 空');
        assert(await page.getByRole('button', { name: /精讲/ }).count() === 0, '第 74 空同样无任何精讲按钮');

        // 手动移出 74 空：只从队列剔除当前 74，保留队列中剩余的 73；页签计数实时反映（73 已答对且 due 移至明天 → 计入已答对待巩固）
        await page.getByRole('button', { name: '移出错题本' }).click();
        await assertPanelCounts(page, { due: 0, stillWrong: 0, answeredPending: 1, all: 1 });
        const p = await progressOf(page);
        assert(!p.wrongQuestionIds.includes('w2799-74') && p.wrongQuestionIds.includes('w2799-73'), '手动移出只移除当前项 74');
        await page.getByText('第 1 / 1 题', { exact: true }).first().waitFor({ state: 'visible' });
        assert((await readCurrent(page)) === 'w2799:73', '手动移出 74 后当前队列剩余 73 空且不被清空');
        await selectTab(page, 'answeredPending', 1, '已答对待巩固');
        assert((await readCurrent(page)) === 'w2799:73', '切到已答对待巩固页签同样定位到 73 空');
        return '英语 w2799 两空在错题分组中正常显示与作答；作答前后及解析展开后全页含“精讲”的 button 数量均严格为 0，显示“英语无中文正文精讲”说明；73 答对后实时归入已答对待巩固，手动移出 74 后队列保留 73 不被误清空、页签计数实时准确';
      },
    },
    {
      name: '回看精讲与返回路径（双入口）：从分组第 2 题跳精讲定位 9.6 → 点“刷题”返回恢复原分组/原题号/原题图',
      run: async (page, vp) => {
        // 入口 A：题干区常驻“回看对应精讲 →”按钮
        await openWithSeed(page, EXP.scenarios.s5.seed);
        await enterWrongBook(page, vp, 3);
        await selectTab(page, 'stillWrong', 3, '仍答错');
        await quizGrid(page).locator('button').nth(1).click();
        await page.getByText('第 2 / 3 题', { exact: true }).first().waitFor({ state: 'visible' });
        assert((await readCurrent(page)) === 'w1054', '跳转前应在第 2 项 w1054');

        await page.locator('[data-action="wrong-review-lesson"]').click();
        // 落到学习页章节精讲
        await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
        // 验证写入未消费的返回点 & 精讲页加载完成后定位到第 9 章下标 5（gx-path = "9:5"）
        const savedRaw = await page.evaluate(() => sessionStorage.getItem('gx-wrong-return'));
        assert(savedRaw && savedRaw.includes('w1054') && savedRaw.includes('stillWrong'), '点击回看精讲后应写入未消费返回点');
        await page.waitForFunction(() => localStorage.getItem('gx-path') === JSON.stringify('9:5'), null, { timeout: 20000 });

        // 点导航“刷题”返回
        await navMain(page, '刷题', vp);
        await panel(page).waitFor({ state: 'visible', timeout: 10000 });
        await page.getByText('第 2 / 3 题', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
        assert(await panel(page).locator('[data-wrong-group="stillWrong"]').getAttribute('aria-pressed') === 'true', '返回后应恢复 stillWrong 分组');
        assert((await readCurrent(page)) === 'w1054', '返回后应恢复到原题 w1054');
        assert((await page.evaluate(() => sessionStorage.getItem('gx-wrong-return'))) === null, '返回点后已被一次性消费');

        // 入口 B：作答后解析区原“回看第 X 章精讲补漏 →”按钮（从 w32 第 3 项测，回退落 1:1）
        await quizGrid(page).locator('button').nth(2).click();
        await page.getByText('第 3 / 3 题', { exact: true }).first().waitFor({ state: 'visible' });
        assert((await readCurrent(page)) === 'w32', '第 3 项应为 w32');
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'B', exact: true }).click(); // w32 答案 B
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /回看第 1 章精讲补漏/ }).click();
        await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
        await navMain(page, '刷题', vp);
        // w32 在看精讲前被重答答对，按间隔规则已从“仍答错”迁入“已答对待巩固”；返回路径应跨组找回 w32 并落在它当前所在组
        await panel(page).locator('[data-wrong-group="answeredPending"][aria-pressed="true"]').waitFor({ state: 'visible', timeout: 10000 });
        await page.getByText('第 1 / 1 题', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
        await page.waitForFunction(() => {
          const img = document.querySelector('[data-question-image="stem"] img');
          return img && (img.getAttribute('src') || '').includes('w32.webp');
        }, null, { timeout: 10000 });
        assert((await readCurrent(page)) === 'w32', '入口 B 返回后应跨组找回原题 w32');
        assert((await page.evaluate(() => sessionStorage.getItem('gx-wrong-return'))) === null, '入口 B 返回点已消费');

        await page.getByText('第 1 / 1 题', { exact: true }).first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K5-S5-精讲返回恢复原分组原题-${vp.key}.png`) });
        return '入口 A（题干区按钮）：从仍答错组第 2/3 项 w1054 跳精讲（未重答故仍在原组），精讲页 gx-path 精确为 "9:5"，点“刷题”返回恢复原分组（aria-pressed=true）、第 2/3 题与原题图且标记一次性消费；入口 B（解析区精讲按钮）：w32 重答答对后跨组迁入“已答对待巩固”，跳 1.2 精讲后返回自动定位到其新分组“已答对待巩固”并找回 w32（第 1/1 题）';
      },
    },
    {
      name: '返回点边界健壮性：目标题已不在错题本时回退组内第1题；过期标记不劫持模式且被清理',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s5.seed);
        // 写入合法未过期但目标题不在列表的返回点
        await page.evaluate(() => {
          sessionStorage.setItem('gx-wrong-return', JSON.stringify({ questionId: 'w-not-in-wrong', group: 'stillWrong', savedAt: Date.now() }));
        });
        await navMain(page, '刷题', vp);
        await panel(page).waitFor({ state: 'visible', timeout: 10000 });
        await page.getByText('第 1 / 3 题', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
        assert(await panel(page).locator('[data-wrong-group="stillWrong"]').getAttribute('aria-pressed') === 'true', '缺失目标题时仍恢复目标分组');

        // 过期标记（3 小时前，超过 2 小时有效期）不触发恢复
        await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => {
          sessionStorage.setItem('gx-wrong-return', JSON.stringify({ questionId: 'w1054', group: 'stillWrong', savedAt: Date.now() - 3 * 3600 * 1000 }));
        });
        await navMain(page, '刷题', vp);
        await page.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ state: 'visible', timeout: 10000 });
        assert(await panel(page).count() === 0, '过期返回点不得强制拉入错题模式');
        assert((await page.evaluate(() => sessionStorage.getItem('gx-wrong-return'))) === null, '过期返回点应已被清除');
        return '目标题不在错题本的返回点回退到目标分组第 1 题且索引安全；超过 2 小时有效期的过期返回点被自动清除，不会把后续刷题强行拉回错题模式';
      },
    },
    {
      name: '空列表双场景：错题本完全为空（四组全 0 + 暂无错题）与仅当前分组为空（提示切换）',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.zeroSeed);
        await enterWrongBook(page, vp, 0);
        await assertPanelCounts(page, { due: 0, stillWrong: 0, answeredPending: 0, all: 0 });
        await page.getByText('当前错题本为空', { exact: false }).waitFor({ state: 'visible' });
        await page.getByText('暂无错题', { exact: true }).waitFor({ state: 'visible' });
        for (const key of ['due', 'stillWrong', 'answeredPending', 'all']) {
          await panel(page).locator(`[data-wrong-group="${key}"]`).click();
          await page.getByText('暂无错题', { exact: true }).waitFor({ state: 'visible' });
        }
        assert(await page.getByRole('button', { name: '移出错题本' }).count() === 0, '空错题本不显示移出按钮');
        await assertNoOverflow(page, '空错题本');

        // 切换 context 内进度构造仅当前组为空（复用页面重新 seed + 刷新）
        await openWithSeed(page, EXP.scenarios.s7b.seed);
        await enterWrongBook(page, vp, 1);
        await assertPanelCounts(page, { due: 0, stillWrong: 0, answeredPending: 1, all: 1 });
        await selectTab(page, 'due', 0, '到期');
        await page.getByText('当前分组暂无题目，可切换其他分组', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText('暂无错题', { exact: true }).count() === 0, '其它分组仍有题时不应显示整体“暂无错题”空态');
        await selectTab(page, 'answeredPending', 1, '已答对待巩固');
        await page.getByText('第 1 / 1 题', { exact: true }).waitFor({ state: 'visible' });
        await page.screenshot({ path: path.join(shotsDir, `K5-S7-空分组与待巩固恢复-${vp.key}.png`) });
        return '错题本全空时四组计数全 0、显示错题本为空提示与“暂无错题”且无移出按钮；仅当前组为空时显示“当前分组暂无题目，可切换其他分组”，切到有题的待巩固组恢复显示 1/1 题';
      },
    },
    {
      name: '手动移出与分组列表同步（保留 H-04 手动移出能力）',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.s8.seed);
        await enterWrongBook(page, vp, 2);
        await selectTab(page, 'due', 2, '到期');
        assert((await readCurrent(page)) === 'w990', '第 1 项 w990（due 更早）');

        await page.getByRole('button', { name: '移出错题本' }).click();
        await assertPanelCounts(page, { due: 1, stillWrong: 0, answeredPending: 0, all: 1 });
        assert((await readCurrent(page)) === 'w32', '移出第 1 项后自动补位显示剩余 w32');
        assert(await panel(page).locator('[data-wrong-group="due"]').getAttribute('aria-pressed') === 'true', '保持在到期分组');

        await page.getByRole('button', { name: '移出错题本' }).click();
        await assertPanelCounts(page, { due: 0, stillWrong: 0, answeredPending: 0, all: 0 });
        await page.getByText('暂无错题', { exact: true }).waitFor({ state: 'visible' });
        const p = await progressOf(page);
        assert(p.wrongQuestionIds.length === 0, '两道手动移出后错题本为空');
        return '在到期分组内连续手动移出 2 道错题：列表与分组计数同步递减、当前位置安全补位显示剩余题、保持在到期页签，全部移出后显示“暂无错题”且 wrongQuestionIds 为空';
      },
    },
  ];

  const rows = [];
  for (const vp of viewports) {
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(String(e.message || e)));
      const t0 = Date.now();
      let status = 'PASS', detail = '';
      try {
        detail = await c.run(page, vp);
        if (pageErrors.length) throw new Error('页面 pageerror: ' + pageErrors.join(' | '));
      } catch (err) {
        status = 'FAIL';
        detail = String((err && err.message) || err).slice(0, 1200);
        try { await page.screenshot({ path: path.join(shotsDir, `FAIL-${vp.key}-S${i + 1}.png`) }); } catch (_) {}
      }
      rows.push({ 环境: label, 端: vp.label, 序号: i + 1, 场景: c.name, 结果: status, 耗时ms: Date.now() - t0, 说明: detail });
      console.log(`[${label}][${vp.key}] S${i + 1} ${status} (${Date.now() - t0}ms) ${c.name}${status === 'FAIL' ? ' -> ' + detail : ''}`);
      await context.close();
    }
  }
  await browser.close();
  if (serverHandle) serverHandle.server.close();

  const passCount = rows.filter(r => r.结果 === 'PASS').length;
  fs.writeFileSync(path.join(outDir, 'K05浏览器测试明细.json'), JSON.stringify({ 环境: label, 目标URL: baseUrl, 总数: rows.length, 通过: passCount, 失败: rows.length - passCount, 明细: rows }, null, 2), 'utf8');
  const header = ['环境', '端', '序号', '场景', '结果', '耗时ms', '说明'];
  const csvText = '\uFEFF' + [header, ...rows.map(r => [r.环境, r.端, r.序号, r.场景, r.结果, r.耗时ms, r.说明])].map(arr => arr.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(outDir, 'K05浏览器测试明细.csv'), csvText, 'utf8');
  console.log(`\n=== K05 浏览器测试汇总（${label}）: ${passCount}/${rows.length} PASS ===`);
  process.exit(passCount === rows.length ? 0 : 1);
}

main().catch(e => { console.error(e); process.exit(2); });
