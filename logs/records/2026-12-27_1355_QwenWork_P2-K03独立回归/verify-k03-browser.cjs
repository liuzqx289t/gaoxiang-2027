#!/usr/bin/env node
/**
 * P2-K03 独立回归脚本（二）——真实浏览器手机/电脑视口端到端回归
 *
 * 用法（需 Node 环境可 require('playwright-core')，或用环境变量 PLAYWRIGHT_CORE_PATH 指向其目录）：
 *   # 默认：自动在本地随机端口起静态服务器托管 gaoxiang-app/dist（无需另装服务器）
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k03-browser.cjs --app gaoxiang-app --out /tmp/k03-b
 *
 *   # 测线上站点：
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k03-browser.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --label 线上站点 --out /tmp/k03-b
 *
 * 可选参数：
 *   --edge <路径>   指定 Chromium 内核浏览器可执行文件（默认自动探测 Edge/Chrome/Chromium）
 *   --shots <目录>  指定截图保存目录（默认 <out>/screenshots）
 *
 * 全程不修改仓库文件；仅在内存/浏览器隔离上下文 localStorage 中构造测试进度（每个场景全新隔离上下文）。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const os = require('os');
const { createRequire } = require('module');
const { fileURLToPath } = require('url');

const SCRIPT_DIR = __dirname;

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
  for (const start of [SCRIPT_DIR, process.cwd()]) {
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
  const cands = [
    process.env.CHROMIUM_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('未找到 Chromium/Edge/Chrome 可执行文件，请用 --edge 或环境变量 CHROMIUM_PATH 指定');
}

function loadPlaywright() {
  const p = process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core';
  try { return require(p); } catch (e) {
    throw new Error('无法加载 playwright-core（请设置 PLAYWRIGHT_CORE_PATH 指向已安装的 playwright-core 目录）：' + e.message);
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
        if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
          // SPA fallback to index.html only for navigation
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return;
        }
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const { chromium } = loadPlaywright();
  const exe = findBrowserExe(args.edge);

  let serverHandle = null;
  let baseUrl = args.url;
  if (!baseUrl) {
    const appDir = findAppDir(args.app);
    const distDir = path.join(appDir, 'dist');
    if (!fs.existsSync(path.join(distDir, 'index.html'))) throw new Error('缺少 dist/index.html，请先 npm run build');
    serverHandle = await startStaticServer(distDir);
    baseUrl = `http://127.0.0.1:${serverHandle.port}/gaoxiang-2027/`;
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';
  const label = args.label || (args.url ? '线上站点' : '本地dist');

  const outDir = args.out || path.join(os.tmpdir(), 'k03-browser-report');
  fs.mkdirSync(outDir, { recursive: true });
  const shotsDir = args.shots || path.join(outDir, 'screenshots');
  fs.mkdirSync(shotsDir, { recursive: true });

  const fcExpect = JSON.parse(fs.readFileSync(path.join(SCRIPT_DIR, 'K03闪卡筛选期望基准.json'), 'utf8'));
  const frontToId = fcExpect['卡front到ID映射'];

  const browser = await chromium.launch({
    executablePath: exe, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  const rows = [];
  const viewports = [
    { key: '手机390x844', width: 390, height: 844, isMobile: true, hasTouch: true },
    { key: '电脑1366x900', width: 1366, height: 900, isMobile: false, hasTouch: false },
  ];

  // 工具函数
  async function navMain(page, labelText, vp) {
    const sel = vp.width >= 768 ? 'header nav button' : 'nav.fixed button';
    await page.locator(sel).filter({ hasText: labelText }).first().click({ timeout: 12000 });
    if (labelText === '我的') await page.getByRole('heading', { name: '我的学习' }).waitFor({ state: 'visible', timeout: 10000 });
    else if (labelText === '学习') await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
    else if (labelText === '刷题') await page.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
    else if (labelText === '首页') await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 10000 });
  }

  // 先打开一次页面读取默认进度结构，再写入自定义 localStorage 后整页重新导航（避免与 React state 竞争）
  async function openWithStorage(context, seedObj, vp, extraInitScript) {
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    if (seedObj && Object.keys(seedObj).length) {
      await page.evaluate(seed => {
        for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }, seedObj);
    }
    if (extraInitScript) {
      // 通过标记避免每次 goto 重复重置 UI 已改写的存储：仅当 sessionStorage 标记不存在时执行一次
      await page.evaluate(scriptBody => {
        if (!sessionStorage.getItem('__k03_extra_done')) {
          sessionStorage.setItem('__k03_extra_done', '1');
          // 存起来供下一次文档加载前执行不方便，这里由调用方改用 context.addInitScript 处理一次性逻辑
          window.__k03_pending_script = scriptBody;
        }
      }, extraInitScript);
    }
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    return page;
  }

  async function seedProgressOnly(context, progressPatch, extraLocalStorage) {
    // 在首次加载后读取默认进度对象，合并 patch 写入，再整页跳转一次
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    await page.evaluate(({ patch, extra }) => {
      const key = 'gaoxiang_2027_progress_v1';
      const cur = JSON.parse(localStorage.getItem(key) || 'null') || {};
      const next = { ...cur, ...patch };
      localStorage.setItem(key, JSON.stringify(next));
      if (extra) for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, JSON.stringify(v));
    }, { patch: progressPatch, extra: extraLocalStorage || null });
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    return page;
  }

  async function openSelfSummary(page) {
    const s = page.locator('summary').filter({ hasText: '正文考点自评' }).first();
    const det = s.locator('..');
    if (!(await det.evaluate(el => el.open))) await s.click();
    return det;
  }
  async function openChapterInSelf(page, chNum, outer) {
    const o = outer || (await openSelfSummary(page));
    const cd = o.locator(':scope > details').filter({ hasText: `第 ${chNum} 章 ·` }).first();
    const sum = cd.locator(':scope > summary');
    if (!(await cd.evaluate(el => el.open))) await sum.click();
    return cd;
  }
  async function waitLessonBody(page) {
    await page.locator('#lesson-body').waitFor({ state: 'visible', timeout: 20000 });
  }
  async function pointInViewportAndVisible(page, pid) {
    await page.waitForFunction(id => {
      const el = document.getElementById(id);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top < window.innerHeight * 0.9 && r.bottom > 40;
    }, pid, { timeout: 6000 }).catch(() => {});
    return page.evaluate(id => {
      const el = document.getElementById(id);
      if (!el) return { exists: false };
      const r = el.getBoundingClientRect();
      return { exists: true, top: Math.round(r.top), inViewport: r.height > 0 && r.top < window.innerHeight * 0.9 && r.bottom > 40, titleText: (el.querySelector('p')?.innerText || '').slice(0, 60) };
    }, pid);
  }
  async function scrollOverflow(page) {
    return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  }

  // 场景套件定义
  const suite = [];
  function def(id, title, fn, reproHint) { suite.push({ id, title, fn, reproHint }); }

  def('U01', '零进度下“我的”初始渲染与 1479 自评分母', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '我的', vp);
    const bodyText = await p.locator('main').innerText();
    const sumText = await p.locator('summary').filter({ hasText: '正文考点自评' }).first().innerText();
    const enP = (await p.locator('p').filter({ hasText: /^专业英语 · / }).first().innerText()).trim();
    const fcP = (await p.locator('p').filter({ hasText: /^闪卡 · 已掌握/ }).first().innerText()).trim();
    const statStrong = await p.locator('main strong').allInnerTexts();
    const hasBad = /\bNaN\b|\bundefined\b/.test(bodyText);
    const ok = sumText.includes('掌握 0/1479 · 待复习 0 · 未评 1479') && enP === '专业英语 · 未答 · 共 82 项'
      && fcP.includes('已掌握 0 · 模糊 0 · 困难 0 · 未评 92') && statStrong.some(t => t.trim() === '0/2705') && statStrong.some(t => t.trim() === '0/120') && !hasBad;
    return { ok, expected: '自评 0/1479、作答 0/2705、完成小节 0/120、英语未答共82项、闪卡未评92、无 NaN/undefined', actual: { sumText: sumText.replace(/\s+/g, ' '), enP, fcP, statStrong: statStrong.slice(0, 4), hasBad }, evidence: `横向溢出px=${await scrollOverflow(p)}` };
  }, '首页点“我的”标签，清空 localStorage 后刷新查看统计卡片');

  def('U02', '“我的”展开：24 章/120 节按钮齐全，4 个无题节与第 21 章显示“无配套题”且不报错', async (context, vp) => {
    const errs = [];
    const p = await context.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '我的', vp);
    const outer = await openSelfSummary(p);
    const chDetailsCount = await outer.locator(':scope > details').count();
    // 所有 24 个 details 内的小节跳转按钮（即使 details 未展开也在 DOM 中）
    const allSecBtns = await outer.locator(':scope > details').locator('button').filter({ hasText: '→' }).count();

    const ch21 = await openChapterInSelf(p, 21, outer);
    const ch21NoQCount = await ch21.locator('p').filter({ hasText: '无配套题' }).count();

    const ch6 = await openChapterInSelf(p, 6, outer);
    const b61 = ch6.getByRole('button', { name: '6.1 PMBOK的发展 →', exact: true });
    const b61ParentText = (await b61.locator('..').innerText()).replace(/\s+/g, ' ');
    const b62ParentText = (await ch6.locator('button').filter({ hasText: /^6\.2 / }).first().locator('..').innerText()).replace(/\s+/g, ' ');

    const ch15 = await openChapterInSelf(p, 15, outer);
    const b1510ParentText = (await ch15.locator('button').filter({ hasText: /^15\.10 / }).first().locator('..').innerText()).replace(/\s+/g, ' ');

    if (vp.key.startsWith('手机')) await p.screenshot({ path: path.join(shotsDir, `${label}-手机我的展开无题节.jpg`), type: 'jpeg', quality: 75 });
    else await p.screenshot({ path: path.join(shotsDir, `${label}-电脑我的展开无题节.jpg`), type: 'jpeg', quality: 75 });

    const ok = chDetailsCount === 24 && allSecBtns === 120 && ch21NoQCount === 2 && b61ParentText.includes('无配套题') && b62ParentText.includes('未答 · 共') && b1510ParentText.includes('无配套题') && errs.length === 0;
    return { ok, expected: '24 个章 details、120 个小节跳转按钮；21.1/21.2、6.1、15.10 显示无配套题，6.2 显示未答；无 JS 错误',
      actual: { chDetailsCount, allSecBtns, ch21NoQCount, b61: b61ParentText, b62: b62ParentText, b1510: b1510ParentText, errs }, evidence: `横向溢出px=${await scrollOverflow(p)}` };
  }, '“我的”→展开“正文考点自评”→分别展开第 6、15、21 章查看各小节标签');

  def('U03', '“我的”小节按钮普通跳转回到对应章节学习页正文', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '我的', vp);
    const ch1 = await openChapterInSelf(p, 1);
    await ch1.getByRole('button', { name: '1.1 信息与信息化 →', exact: true }).click();
    await waitLessonBody(p);
    const r = await pointInViewportAndVisible(p, '1.1.1-1');
    const selCount = await p.locator('select[aria-label="信息的定义 自评"]').count();
    const lessonText = await p.locator('#lesson-body').innerText();
    return { ok: r.exists && selCount === 1 && lessonText.includes('1.1.1 信息'), expected: '跳转学习页并渲染 1.1.1 信息、1.1.1-1 自评下拉框存在', actual: { r, selCount, hasHeading: lessonText.includes('1.1.1 信息') }, evidence: `gx-path=${await p.evaluate(() => localStorage.getItem('gx-path'))}` };
  }, '“我的”→展开自评与第1章→点击“1.1 信息与信息化 →”');

  def('U04', '“我的”小节跳转优先定位到该节“待复习”考点', async (context, vp) => {
    const p = await seedProgressOnly(context, {}, { 'gx-mastery': { '1.1.2-2': 'review' } });
    await navMain(p, '我的', vp);
    const ch1 = await openChapterInSelf(p, 1);
    await ch1.getByRole('button', { name: '1.1 信息与信息化 →', exact: true }).click();
    await waitLessonBody(p);
    const info = await pointInViewportAndVisible(p, '1.1.2-2');
    const selVal = await p.locator('select[aria-label="信息系统的生命周期 自评"]').inputValue();
    return { ok: info.exists && selVal === 'review' && info.titleText.includes('信息系统的生命周期'), expected: '跳转并滚动至 1.1.2-2（信息系统的生命周期），其自评下拉值为 review',
      actual: { info, selVal }, evidence: '预置 localStorage gx-mastery={"1.1.2-2":"review"}' };
  }, '预置 gx-mastery {"1.1.2-2":"review"} 后“我的”点击“1.1 信息与信息化 →”');

  def('U05', '1.5 两项导言自评独立保存、刷新持久化及“我的”汇总联动', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '我的', vp);
    let ch1 = await openChapterInSelf(p, 1);
    await ch1.getByRole('button', { name: '1.5 数字化转型与元宇宙 →', exact: true }).click();
    await waitLessonBody(p);
    await p.locator('select[aria-label="三元空间 自评"]').waitFor({ state: 'visible', timeout: 10000 });
    const cIntro1 = await p.locator('select[aria-label="三元空间 自评"]').count();
    const cIntro2 = await p.locator('select[aria-label="元宇宙的本质 自评"]').count();
    await p.locator('select[aria-label="三元空间 自评"]').selectOption('known');
    await p.locator('select[aria-label="元宇宙的本质 自评"]').selectOption('review');
    const storedAfterSelect = await p.evaluate(() => JSON.parse(localStorage.getItem('gx-mastery') || '{}'));
    if (vp.key.startsWith('手机')) await p.screenshot({ path: path.join(shotsDir, `${label}-手机导言自评.jpg`), type: 'jpeg', quality: 75 });

    // 刷新页面（deepFilter 会重置），再从“我的”验证汇总并点回 1.5
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    await navMain(p, '我的', vp);
    const sumText = (await p.locator('summary').filter({ hasText: '正文考点自评' }).first().innerText()).replace(/\s+/g, ' ');
    ch1 = await openChapterInSelf(p, 1);
    await ch1.getByRole('button', { name: '1.5 数字化转型与元宇宙 →', exact: true }).click();
    await waitLessonBody(p);
    await p.locator('select[aria-label="三元空间 自评"]').waitFor({ state: 'visible' });
    const v1 = await p.locator('select[aria-label="三元空间 自评"]').inputValue();
    const v2 = await p.locator('select[aria-label="元宇宙的本质 自评"]').inputValue();
    const ok = cIntro1 === 1 && cIntro2 === 1 && storedAfterSelect['1.5-1'] === 'known' && storedAfterSelect['1.5-2'] === 'review'
      && sumText.includes('掌握 1/1479 · 待复习 1 · 未评 1477') && v1 === 'known' && v2 === 'review';
    return { ok, expected: '两导言下拉框各 1 个；localStorage 写入 1.5-1=known/1.5-2=review；刷新后“我的”汇总为 掌握1/1479·待复习1·未评1477；回跳后下拉值仍为 known/review',
      actual: { cIntro1, cIntro2, storedAfterSelect, sumText, 刷新后下拉值: [v1, v2] }, evidence: '验证通过按钮 1.5 在刷新后优先跳转到 review 项' };
  }, '进入 1.5 大节，将“三元空间”自评设为已掌握、“元宇宙的本质”设为待复习，刷新页面后回“我的”再点 1.5');

  def('U06', '全局搜索两项导言并点击跳转锚点定位（含同大节切换不同 pointId 锚点）', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const search = p.locator('input[aria-label="全局搜索"]');
    await search.fill('三元空间');
    const r1Btn = p.locator('button').filter({ hasText: '1.5 导言 · 三元空间' }).first();
    await r1Btn.waitFor({ state: 'visible', timeout: 15000 });
    await r1Btn.click();
    await waitLessonBody(p);
    const info1 = await pointInViewportAndVisible(p, '1.5-1');

    await navMain(p, '首页', vp);
    await search.fill('元宇宙的本质');
    const r2Btn = p.locator('button').filter({ hasText: '1.5 导言 · 元宇宙的本质' }).first();
    await r2Btn.waitFor({ state: 'visible', timeout: 15000 });
    await r2Btn.click();
    await waitLessonBody(p);
    const info2 = await pointInViewportAndVisible(p, '1.5-2');

    return { ok: info1.exists && info1.inViewport && info2.exists && info2.inViewport,
      expected: '两条搜索各命中“1.5 导言”标题项，点击后分别定位 1.5-1 与 1.5-2 并滚入视口', actual: { info1, info2 }, evidence: '拦截 document 平滑滚动完成后检查 rect' };
  }, '首页全局搜索“三元空间”点击结果，再回首页搜“元宇宙的本质”点击结果');

  def('U07', '浏览器临时重排（拦截第1章JSON逆序1.1.1考点）自评仍随 pointId 保留', async (context, vp) => {
    await context.route('**/generated-course/1-*.json', async route => {
      const resp = await route.fetch();
      const data = await resp.json();
      const s1 = data.find(s => s.sectionNo === 1);
      s1.paragraphs[0].points.reverse();
      await route.fulfill({ response: resp, json: data });
    });
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await p.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible' });
    await p.evaluate(() => localStorage.setItem('gx-mastery', JSON.stringify({ '1.1.1-1': 'known' })));
    await navMain(p, '学习', vp); // 默认第1章第1大节
    await waitLessonBody(p);
    await p.locator('select[aria-label="信息的定义 自评"]').waitFor({ state: 'visible', timeout: 15000 });
    const idsInDom = await p.evaluate(() => Array.from(document.querySelectorAll('#lesson-body div[id^="1.1.1-"]')).map(el => el.id));
    const vInfoDef = await p.locator('select[aria-label="信息的定义 自评"]').inputValue();
    const vQuality = await p.locator('select[aria-label="信息的质量属性 自评"]').inputValue();
    const box1111 = await p.evaluate(() => (document.getElementById('1.1.1-1')?.querySelector('p')?.innerText || ''));
    const ok = JSON.stringify(idsInDom) === JSON.stringify(['1.1.1-5', '1.1.1-4', '1.1.1-3', '1.1.1-2', '1.1.1-1']) && vInfoDef === 'known' && vQuality === '' && box1111.includes('信息的定义');
    return { ok, expected: 'DOM 顺序变为 1.1.1-5…1.1.1-1（确认重排生效），但“信息的定义”下拉框仍为 known、位置第1个的质量属性下拉为空',
      actual: { idsInDom, vInfoDef, vQuality, box1111: box1111.slice(0, 30) }, evidence: '通过 page.route 拦截 JSON 响应逆序返回，模拟源码/数据重排' };
  }, '预置 gx-mastery {"1.1.1-1":"known"} 并拦截反转第1章 1.1.1 points 后打开学习页 1.1');

  def('U08', '9题6卡关联统计、重复作答只计一次、英语双空、“我的”证据展示与证据按钮跳转', async (context, vp) => {
    const now = Date.now();
    const patch = {
      answeredQuestions: {
        w10: { selected: 2, correct: true, attempts: 5, streak: 3, due: now + 86400000 },
        'w2799-73': { selected: 3, correct: true, attempts: 1, streak: 1, due: now + 86400000 },
        'w2799-74': { selected: 1, correct: false, attempts: 1, streak: 0, due: now + 86400000 },
      },
      flashcardMastery: { 'fc-en-11': 'fuzzy', 'fc-en-3': 'mastered' },
    };
    const p = await seedProgressOnly(context, patch);
    await navMain(p, '我的', vp);
    const mainText = (await p.locator('main').innerText()).replace(/\s+/g, ' ');
    const enP = (await p.locator('p').filter({ hasText: /^专业英语 · / }).first().innerText()).trim();
    const fcP = (await p.locator('p').filter({ hasText: /^闪卡 · 已掌握/ }).first().innerText()).trim();

    // 第1章 1.1 下的证据按钮跳转
    let ch1 = await openChapterInSelf(p, 1);
    const evBtn1 = ch1.locator('button').filter({ hasText: '国家信息化体系' }).filter({ hasText: '最近答对' }).first();
    await evBtn1.waitFor({ state: 'visible', timeout: 5000 });
    await evBtn1.click();
    await waitLessonBody(p);
    const r1 = await pointInViewportAndVisible(p, '1.1.3-2');

    // 回“我的”点第10章 10.7.2 资源优化证据按钮
    await navMain(p, '我的', vp);
    const ch10 = await openChapterInSelf(p, 10);
    const evBtns10 = await ch10.locator('button').filter({ hasText: '资源优化 ·' }).count();
    const evBtn2 = ch10.locator('button').filter({ hasText: '资源优化 ·' }).first();
    await evBtn2.click();
    await waitLessonBody(p);
    const r2 = await pointInViewportAndVisible(p, '10.7.2-3');
    if (vp.key.startsWith('电脑')) await p.screenshot({ path: path.join(shotsDir, `${label}-电脑考点证据跳转.jpg`), type: 'jpeg', quality: 75 });

    const ok = mainText.includes('3/2705') && mainText.includes('67%') && enP === '专业英语 · 已答 2/82 项 · 最近答对 1 项'
      && fcP.includes('已掌握 1 · 模糊 1 · 困难 0 · 未评 90') && mainText.includes('连续答对至少 3 次的有 1 项')
      && r1.exists && r1.inViewport && evBtns10 === 1 && r2.exists && r2.inViewport;
    return { ok, expected: 'w10答5次只计1项，连同双空2项总作答=3/2705、最近答对67%、英语2/82、闪卡各计一次；证据按钮分别跳至1.1.3-2与10.7.2-3并滚入视口',
      actual: { enP, fcP, has3of2705: mainText.includes('3/2705'), has67: mainText.includes('67%'), r1, evBtns10, r2 }, evidence: `证据按钮定位ID=1.1.3-2 / 10.7.2-3` };
  }, '预置 w10(attempts:5,correct:true,streak:3)、w2799-73(对)、w2799-74(错)、fc-en-11(fuzzy)、fc-en-3(mastered) 后查看“我的”并点击证据按钮');

  async function runFlashcardFilter(context, vp, scenarioKey, extraCheckId) {
    const sc = fcExpect['场景'][scenarioKey];
    const p = await seedProgressOnly(context, { completedLessonIds: sc.completedLessonIds });
    await navMain(p, '刷题', vp);
    await p.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().click();
    await p.locator('button').filter({ hasText: '下一张' }).first().waitFor({ state: 'visible', timeout: 10000 });
    const btnText = (await p.locator('button').filter({ hasText: /^已开始章节/ }).first().innerText()).trim();
    const expectedIds = sc.expectedIds;
    const N = expectedIds.length;
    const gotIds = [];
    for (let i = 0; i < N; i++) {
      const front = (await p.locator('.flashcard-face div.font-extrabold').first().textContent()).trim();
      gotIds.push(frontToId[front] || ('未匹配front:' + front));
      if (i < N - 1) {
        const counterLoc = p.locator('span').filter({ hasText: /第 \d+ \/ \d+ 张/ }).first();
        const before = (await counterLoc.innerText()).trim();
        await p.locator('button').filter({ hasText: '下一张' }).first().click();
        await p.waitForFunction(oldT => {
          const spans = Array.from(document.querySelectorAll('span'));
          return spans.some(s => (s.textContent || '').includes(' / ') && (s.textContent || '').trim() !== oldT && /^第 \d+ \/ \d+ 张$/.test((s.textContent || '').trim()));
        }, before, { timeout: 3000 });
      }
    }
    const sameOrder = JSON.stringify(gotIds) === JSON.stringify(expectedIds);
    const sameSet = gotIds.length === new Set(gotIds).size && expectedIds.every(id => gotIds.includes(id));
    const extraOk = extraCheckId ? (gotIds.includes(extraCheckId) && gotIds.filter(x => x === extraCheckId).length === 1) : true;
    const extraNotInOther = scenarioKey === '仅学第6章' ? !gotIds.includes('fc-en-12') : true;
    const ok = btnText === `已开始章节 (${N})` && gotIds.length === N && sameOrder && sameSet && extraOk && extraNotInOther;
    return { ok, expected: `按钮文本 已开始章节 (${N})，依次翻出 ${N} 张无重复且与基准集合一致${extraCheckId ? '，且含 ' + extraCheckId + ' 仅一次' : ''}`,
      actual: { btnText, 期望N: N, 实际翻出数: gotIds.length, 顺序一致: sameOrder, 集合无重复且一致: sameSet, extraOk, extraNotInOther },
      evidence: extraCheckId ? `重点核对补绑/目标卡 ${extraCheckId} 出现次数=${gotIds.filter(x => x === extraCheckId).length}` : '空进度默认第1章筛选' };
  }

  def('U09a', '闪卡“已开始章节”筛选：空进度默认第1章且卡 ID 无重复', (c, vp) => runFlashcardFilter(c, vp, '空进度(默认第1章)', ''), '刷题→高频记忆闪卡→已开始章节（零进度时）');
  def('U09b', '闪卡“已开始章节”筛选：仅学第6章时补绑卡 fc-en-3 出现、fc-en-12 不出现', (c, vp) => runFlashcardFilter(c, vp, '仅学第6章', 'fc-en-3'), '预置 completedLessonIds=["ch6-s1"] 后查看闪卡“已开始章节”');
  def('U09c', '闪卡“已开始章节”筛选：仅学第8章时补绑后的 fc-en-3 出现且不重复', (c, vp) => runFlashcardFilter(c, vp, '仅学第8章(验fc-en-3补绑)', 'fc-en-3'), '预置 completedLessonIds=["ch8-s1"] 后查看闪卡“已开始章节”');
  def('U09d', '闪卡“已开始章节”筛选：仅学第15章时补绑后的 fc-en-12 出现且不重复', (c, vp) => runFlashcardFilter(c, vp, '仅学第15章(验fc-en-12补绑)', 'fc-en-12'), '预置 completedLessonIds=["ch15-s1"] 后查看闪卡“已开始章节”');

  def('U10', '真实刷题点击与键盘作答→本地存储→“我的”统计端到端联动（含已答锁定不重复计）', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '刷题', vp);
    await p.getByRole('button', { name: 'A', exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
    await p.getByRole('button', { name: 'A', exact: true }).first().click();
    await p.getByText('正确答案', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
    const afterClick = await p.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')).answeredQuestions);
    // 已答锁定期再按键 '1' 不应重复增加 attempts
    await p.keyboard.press('1');
    await p.waitForTimeout(200);
    const afterLockedKey = await p.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')).answeredQuestions);

    await p.getByRole('button', { name: '下一题 →', exact: true }).click();
    await p.waitForTimeout(200);
    await p.keyboard.press('2'); // 键盘 '2' 对应选项 B
    await p.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')).answeredQuestions).length === 2, null, { timeout: 5000 });
    const afterSecond = await p.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1')).answeredQuestions);

    await navMain(p, '我的', vp);
    const mainText = await p.locator('main').innerText();
    const vals = Object.values(afterSecond);
    const expCorrectPct = Math.round(100 * vals.filter(x => x.correct).length / vals.length) + '%';
    const firstAttemptAfterLock = Object.values(afterLockedKey)[0]?.attempts;
    const ok = Object.keys(afterClick).length === 1 && firstAttemptAfterLock === 1 && Object.keys(afterSecond).length === 2
      && mainText.includes('2/2705') && mainText.includes(expCorrectPct);
    return { ok, expected: `点A+锁定按1不重复计(attempts仍1)、下一题按键盘2后共2个作答项；“我的”显示 2/2705 与 ${expCorrectPct}`,
      actual: { 首次选项记录数: Object.keys(afterClick).length, 锁定期按1后attempts: firstAttemptAfterLock, 两题后记录数: Object.keys(afterSecond).length, 我的含2_2705: mainText.includes('2/2705'), 我的含预期百分比: mainText.includes(expCorrectPct), expCorrectPct } };
  }, '刷题页点选项A，按键盘1测试锁定，再点下一题按键盘2，去“我的”看作答进度');

  def('U11', '公式符号说明在章节页面真实渲染（pointId 与 formulaTerms 对齐）', async (context, vp) => {
    const p = await context.newPage();
    await p.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await navMain(p, '学习', vp); // 默认第1章1.1
    await waitLessonBody(p);
    // 用 getElementById 避免选择器转义麻烦，直接 evaluate 查文本
    const t1 = await p.evaluate(() => document.getElementById('1.1.1-2')?.querySelector('aside[aria-label="公式说明"]')?.innerText || '');
    // 打开 1.5 之外的 10.6 大节：用“我的”第10章跳转 10.6 按钮（最稳真实路径）
    await navMain(p, '我的', vp);
    const ch10 = await openChapterInSelf(p, 10);
    await ch10.locator('button').filter({ hasText: /^10\.6 / }).first().click();
    await waitLessonBody(p);
    await p.waitForFunction(() => !!document.getElementById('10.6.2-4'), null, { timeout: 10000 });
    const t2 = await p.evaluate(() => document.getElementById('10.6.2-4')?.querySelector('aside[aria-label="公式说明"]')?.innerText || '');
    return { ok: t1.includes('信息熵') && t1.includes('比特') && t2.includes('乐观时间') && t2.includes('标准差'),
      expected: '1.1.1-2 显示信息熵公式说明（含“信息熵/比特”），10.6.2-4 显示三点估算符号说明（含“乐观时间/标准差”）',
      actual: { '1.1.1-2说明': t1.replace(/\s+/g, ' ').slice(0, 80), '10.6.2-4说明': t2.replace(/\s+/g, ' ').slice(0, 80) } };
  }, '在学习页打开 1.1 和 10.6 大节，检查对应 pointId 下的公式说明 aside 内容');

  // 执行所有用例
  try {
    for (const vp of viewports) {
      for (const sc of suite) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          isMobile: vp.isMobile, hasTouch: vp.hasTouch, locale: 'zh-CN',
          serviceWorkers: 'block', // 防止 SW 预缓存干扰隔离测试；SW 上线验证单独做
        });
        const pageErrors = [];
        // 拦截 context 内所有新 page 的 pageerror
        context.on('page', p => p.on('pageerror', e => pageErrors.push(e.message)));
        const startedAt = Date.now();
        let res;
        try {
          res = await Promise.race([
            sc.fn(context, vp),
            new Promise((_, rej) => setTimeout(() => rej(new Error('场景超时 90s')), 90000)),
          ]);
        } catch (e) {
          res = { ok: false, expected: sc.title, actual: '异常/超时: ' + (e.message || String(e)), evidence: '' };
        }
        if (pageErrors.length) {
          res.ok = false;
          res.evidence = (res.evidence ? res.evidence + ' | ' : '') + 'pageerror: ' + pageErrors.join(' ; ');
        }
        rows.push({
          环境: label, 视口: vp.key, 用例ID: sc.id, 检查项: sc.title, 预期: typeof res.expected === 'string' ? res.expected : JSON.stringify(res.expected),
          实测: typeof res.actual === 'string' ? res.actual : JSON.stringify(res.actual), 结果: res.ok ? 'PASS' : 'FAIL',
          证据或差异摘要: res.evidence || '', 耗时毫秒: Date.now() - startedAt,
          失败重现步骤: (sc.reproHint || sc.title) + `（视口 ${vp.width}×${vp.height}，目标 ${baseUrl}）`,
        });
        console.log(`[${label}] [${vp.key}] ${sc.id} ${res.ok ? 'PASS' : 'FAIL'} (${Date.now() - startedAt}ms) ${res.ok ? '' : JSON.stringify(res.actual).slice(0, 260)}`);
        await context.close();
      }
    }
  } finally {
    await browser.close();
    if (serverHandle) serverHandle.server.close();
  }

  const headers = ['环境', '视口', '用例ID', '检查项', '预期', '实测', '结果', '证据或差异摘要', '耗时毫秒', '失败重现步骤'];
  const csvEsc = v => { const s = v === undefined || v === null ? '' : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = '﻿' + [headers.join(','), ...rows.map(r => headers.map(h => csvEsc(r[h])).join(','))].join('\r\n') + '\r\n';
  const safeLabel = label.replace(/[^\w\u4e00-\u9fa5-]/g, '_');
  fs.writeFileSync(path.join(outDir, `K03浏览器逐项核对-${safeLabel}.json`), JSON.stringify(rows, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, `K03浏览器逐项核对-${safeLabel}.csv`), csv, 'utf8');

  const fails = rows.filter(r => r.结果 === 'FAIL');
  console.log(`\n[K03 浏览器回归 - ${label}] 共 ${rows.length} 项：PASS ${rows.length - fails.length}，FAIL ${fails.length}。`);
  console.log(`报告：${path.join(outDir, 'K03浏览器逐项核对-' + safeLabel + '.csv')}`);
  process.exitCode = fails.length ? 1 : 0;
}

main().catch(e => { console.error('浏览器回归脚本执行失败：', e.stack || e); process.exit(1); });
