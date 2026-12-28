/**
 * P3-04A 线上生产站点对照抽样可复跑脚本（只读 GET，不登录、不改配置、不触发任何同步）
 * 用法：node run-live-check.cjs --out <输出目录> [--url <线上URL>] [--rounds 3] [--pw <playwright-core路径>] [--edge <浏览器exe路径>]
 * 口径：W3C PerformanceResourceTiming（transferSize/encodedBodySize/decodedBodySize）为【页面视角】——
 *   响应若由 Service Worker 返回给页面（含 SW 后台回源或 SW Cache Storage 命中），页面侧 transferSize 记为 0；
 *   因此网络全链路（含 SW 后台回源与 install 预缓存）流量以本地同构服务器组（run-perf-baseline.cjs）的服务器日志口径为准，本组用于验证线上真实 CDN 下的页面加载体验与缓存命中。
 * 所有非线上域名外部请求一律 abort 拦截。
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

function parseArgs(argv) {
  const out = { rounds: 3, url: 'https://liuzqx289t.github.io/gaoxiang-2027/' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
  }
  return out;
}
const args = parseArgs(process.argv);
const PW_PATH = args.pw || process.env.PLAYWRIGHT_CORE_PATH || '';
const EDGE_PATH = args.edge || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const LIVE_URL = args.url;
const ROUNDS = Number(args.rounds) || 3;
const OUT_DIR = path.resolve(args.out || path.join(__dirname, 'live-out'));
fs.mkdirSync(OUT_DIR, { recursive: true });

const { chromium } = PW_PATH && fs.existsSync(PW_PATH) ? require(PW_PATH) : require('playwright-core');

const INIT_PERF = `(() => {
  if (window.__perfInitDone) return;
  window.__perfInitDone = true;
  window.__perf = { lcp: 0, cls: 0, fcp: 0 };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__perf.cls += e.value; } }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime; } }).observe({ type: 'paint', buffered: true }); } catch {}
})();`;

async function collectWindowResources(page) {
  return page.evaluate(() => {
    const entries = performance.getEntriesByType('resource');
    const p = window.__perf || {};
    const nav = performance.getEntriesByType('navigation')[0];
    let transfer = 0, encoded = 0, decoded = 0, zeroTransfer = 0;
    const byType = {};
    for (const r of entries) {
      transfer += r.transferSize || 0;
      encoded += r.encodedBodySize || 0;
      decoded += r.decodedBodySize || 0;
      if ((r.transferSize || 0) === 0) zeroTransfer++;
      const k = r.initiatorType || 'other';
      byType[k] = byType[k] || { count: 0, transferSize: 0, encodedBodySize: 0, decodedBodySize: 0 };
      byType[k].count++;
      byType[k].transferSize += r.transferSize || 0;
      byType[k].encodedBodySize += r.encodedBodySize || 0;
      byType[k].decodedBodySize += r.decodedBodySize || 0;
    }
    return {
      resourceCount: entries.length,
      transferSizeSum: transfer,
      encodedBodySizeSum: encoded,
      decodedBodySizeSum: decoded,
      zeroTransferCount: zeroTransfer,
      byInitiatorType: byType,
      lcp: p.lcp || 0,
      fcp: p.fcp || 0,
      cls: p.cls || 0,
      navTtfb: nav ? nav.responseStart : null,
      navDuration: nav ? nav.duration : null,
      swControlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
    };
  });
}

async function clickVisibleBtn(page, label) {
  const loc = page.getByRole('button', { name: label, exact: true });
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    if (await loc.nth(i).isVisible()) { await loc.nth(i).click(); return; }
  }
  throw new Error('visible nav button not found: ' + label);
}

async function runStages(page, baseUrl) {
  const out = {};
  const clearRes = () => page.evaluate(() => { performance.clearResourceTimings(); });

  await clearRes().catch(() => {});
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 25000 });
  await Promise.race([
    page.evaluate(() => navigator.serviceWorker ? navigator.serviceWorker.ready.then(() => true) : true),
    new Promise((r) => setTimeout(() => r(false), 6000)),
  ]);
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1500);
  out.home = await collectWindowResources(page);

  await clearRes();
  await page.evaluate(() => {
    window.__lastClickTs = 0;
    if (!window.__cl) {
      document.addEventListener('click', (ev) => { if (ev.target && ev.target.closest && ev.target.closest('button')) window.__lastClickTs = ev.timeStamp; }, true);
      window.__cl = true;
    }
  });
  const lessonRespP = page.waitForResponse((r) => r.url().includes('/generated-course/') && !r.url().includes('search-'), { timeout: 8000 }).catch(() => null);
  await clickVisibleBtn(page, '学习');
  await lessonRespP;
  await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.length > 800; }, { timeout: 8000 }).catch(() => {});
  const lessonLat = await page.evaluate(() => window.__lastClickTs ? performance.now() - window.__lastClickTs : 0);
  await page.waitForTimeout(1200);
  out.lessonFirst = await collectWindowResources(page);
  out.lessonFirst.actionToDomReadyMs = Math.round(lessonLat * 100) / 100;

  await clearRes();
  await page.evaluate(() => { window.__lastClickTs = 0; });
  await clickVisibleBtn(page, '刷题');
  await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.querySelectorAll('img').length > 0; }, { timeout: 8000 }).catch(() => {});
  const quizLat = await page.evaluate(() => window.__lastClickTs ? performance.now() - window.__lastClickTs : 0);
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);
  out.quiz = await collectWindowResources(page);
  out.quiz.actionToDomReadyMs = Math.round(quizLat * 100) / 100;

  await clickVisibleBtn(page, '首页');
  await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
  await clearRes();
  await page.evaluate(() => {
    window.__lastInputTs = 0;
    if (!window.__il) {
      document.addEventListener('input', (ev) => { if (ev.target && ev.target.getAttribute && ev.target.getAttribute('aria-label') === '全局搜索') window.__lastInputTs = ev.timeStamp; }, true);
      window.__il = true;
    }
  });
  await page.getByLabel('全局搜索').click();
  await page.getByLabel('全局搜索').pressSequentially('干系人', { delay: 40 });
  await page.getByText(/条结果/).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const sLat = await page.evaluate(() => window.__lastInputTs ? performance.now() - window.__lastInputTs : 0);
  await page.waitForTimeout(1200);
  out.search = await collectWindowResources(page);
  out.search.actionToResultMs = Math.round(sLat * 100) / 100;

  return out;
}

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

(async () => {
  const browser = await chromium.launch({
    executablePath: fs.existsSync(EDGE_PATH) ? EDGE_PATH : undefined,
    headless: true,
    args: ['--no-first-run'],
  });
  const browserVersion = browser.version();
  const origin = new URL(LIVE_URL).origin;
  const originPrefix = origin + '/';
  const allRuns = [];

  for (const vp of [390, 1366]) {
    for (let r = 1; r <= ROUNDS; r++) {
      const context = await browser.newContext({
        viewport: { width: vp, height: vp === 390 ? 844 : 900 },
        isMobile: vp < 500, hasTouch: vp < 500, deviceScaleFactor: 1,
        serviceWorkers: 'allow', locale: 'zh-CN', ignoreHTTPSErrors: false,
      });
      await context.addInitScript(INIT_PERF);
      await context.route('**/*', (route) => {
        const u = route.request().url();
        if (u.startsWith(originPrefix) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
        return route.abort();
      });
      const page = await context.newPage();
      const stages = await runStages(page, LIVE_URL);
      await context.close();
      allRuns.push({ viewport: vp, mode: 'cold', round: r, stages });
    }

    const warmCtx = await browser.newContext({
      viewport: { width: vp, height: vp === 390 ? 844 : 900 },
      isMobile: vp < 500, hasTouch: vp < 500, deviceScaleFactor: 1,
      serviceWorkers: 'allow', locale: 'zh-CN', ignoreHTTPSErrors: false,
    });
    await warmCtx.addInitScript(INIT_PERF);
    await warmCtx.route('**/*', (route) => {
      const u = route.request().url();
      if (u.startsWith(originPrefix) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    const p0 = await warmCtx.newPage();
    await runStages(p0, LIVE_URL);
    if (!(await p0.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)))) {
      await p0.reload({ waitUntil: 'networkidle' }).catch(() => {});
      await p0.waitForTimeout(1200);
    }
    await p0.close();

    for (let r = 1; r <= ROUNDS; r++) {
      const page = await warmCtx.newPage();
      const stages = await runStages(page, LIVE_URL);
      await page.close();
      allRuns.push({ viewport: vp, mode: 'warm', round: r, stages });
    }
    await warmCtx.close();
  }
  await browser.close();

  const summary = [];
  for (const vp of [390, 1366]) {
    for (const mode of ['cold', 'warm']) {
      const group = allRuns.filter((x) => x.viewport === vp && x.mode === mode);
      for (const st of ['home', 'lessonFirst', 'quiz', 'search']) {
        const g = group.map((x) => x.stages[st]);
        summary.push({
          viewport: vp, mode, stage: st, runs: g.length,
          resourceCount: median(g.map((x) => x.resourceCount)),
          transferSizeSum: median(g.map((x) => x.transferSizeSum)),
          encodedBodySizeSum: median(g.map((x) => x.encodedBodySizeSum)),
          decodedBodySizeSum: median(g.map((x) => x.decodedBodySizeSum)),
          zeroTransferCount: median(g.map((x) => x.zeroTransferCount)),
          lcpMs: Math.round(median(g.map((x) => x.lcp)) * 10) / 10,
          fcpMs: Math.round(median(g.map((x) => x.fcp)) * 10) / 10,
          cls: Math.round(median(g.map((x) => x.cls)) * 1000) / 1000,
          actionLatencyMs: st === 'home' ? null : median(g.map((x) => x.actionToDomReadyMs || x.actionToResultMs || 0)),
          swControlled: g[g.length - 1].swControlled,
          byInitiatorType: g[0].byInitiatorType,
        });
      }
    }
  }

  const environment = {
    target: LIVE_URL,
    testedAtIso: new Date().toISOString(),
    browserVersion,
    cpuModel: (os.cpus()[0] || {}).model,
    cpuCores: os.cpus().length,
    totalMemGB: Math.round(os.totalmem() / (1024 ** 3) * 100) / 100,
    networkCondition: '本机真实公网链路（未设网络节流、未做移动 CPU 降速），实验室值非 CrUX 真实用户数据',
    note: 'PerformanceResourceTiming 为页面视角：SW 返回给页面的响应 transferSize 记 0（冷启动 SW 经 clients.claim() 接管后课程JSON/题图/索引均经 SW 返回）。SW 后台回源与预缓存的网络流量以 run-perf-baseline.cjs 本地服务器日志口径为准。actionLatencyMs 不含固定等待，非真实用户 INP。',
  };
  fs.writeFileSync(path.join(OUT_DIR, 'live-check.json'), JSON.stringify({ environment, summary, runs: allRuns }, null, 2), 'utf8');
  const cols = ['viewport', 'mode', 'stage', 'runs', 'resourceCount', 'transferSizeSum', 'encodedBodySizeSum', 'decodedBodySizeSum', 'zeroTransferCount', 'lcpMs', 'fcpMs', 'cls', 'actionLatencyMs', 'swControlled'];
  const csv = '﻿' + cols.join(',') + '\n' + summary.map((r) => cols.map((c) => r[c] === null ? '' : String(r[c])).join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(OUT_DIR, 'live-summary.csv'), csv, 'utf8');
  console.log('LIVE CHECK OK runs=' + allRuns.length + ' summaryRows=' + summary.length + ' browser=' + browserVersion);
})().catch((e) => { console.error('LIVE ERR:', e.stack || e.message); process.exit(1); });
