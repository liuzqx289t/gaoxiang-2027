/**
 * P3-04A 只读性能基线可复跑脚本（QwenWork 第14轮；不进 App 构建，不改仓库与 dist 文件）
 * 用法：
 *   node run-perf-baseline.cjs --dist <gaoxiang-app/dist路径> --out <输出目录> [--rounds 3] [--viewports 390,1366]
 *     [--pw <playwright-core路径>] [--edge <浏览器exe路径>] [--headful]
 * 口径说明：
 * - 本地自包含 HTTP 静态服务器挂载 /gaoxiang-2027/，文本资源 gzip（level 6），ETag + Cache-Control: public, max-age=600 + If-None-Match 304（已用线上 GitHub Pages 响应头校准）；
 * - 服务器端日志记录所有真实到达 HTTP 服务器的请求（包含页面线程与 Service Worker 线程发出的 install 预缓存、SWR 后台回源），据此统计真实网络请求数、200/304 次数、压缩后网络传输字节与对应解压前原始字节（不受 SW/HTTP 缓存遮蔽）；
 * - 页面 CDP Network 作为辅助记录 response 总数、fromServiceWorker 与 fromDiskCache 计数；
 * - 交互延迟 actionLatencyMs 在点击/输入后目标 DOM 一就绪立即读取页内时间戳差值（不含固定等待）；stageWindowWallMs 为该阶段含稳定等待的总窗口时长（用于网络统计对齐，不作为交互延迟）；
 * - 所有非同源请求经 route abort 拦截，绝不外发；不配置同步 Worker、不触发任何真实同步；不写仓库文件。
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const crypto = require('crypto');
const os = require('os');

function parseArgs(argv) {
  const out = { rounds: 3, viewports: '390,1366' };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--headful') { out.headful = true; continue; }
    if (k.startsWith('--')) { out[k.slice(2)] = argv[++i]; }
  }
  return out;
}
const args = parseArgs(process.argv);
if (!args.dist) { console.error('Missing --dist <distDir>'); process.exit(1); }
const DIST = path.resolve(args.dist);
const OUT_DIR = path.resolve(args.out || path.join(__dirname, 'perf-out'));
const ROUNDS = Number(args.rounds) || 3;
const VIEWPORTS = String(args.viewports).split(',').map((s) => Number(s.trim())).filter(Boolean);
const PW_PATH = args.pw || process.env.PLAYWRIGHT_CORE_PATH || path.join(__dirname, 'node_modules', 'playwright-core');
const EDGE_PATH = args.edge || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE_PATH = '/gaoxiang-2027/';

const { chromium } = require(fs.existsSync(PW_PATH) ? PW_PATH : 'playwright-core');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};
const TEXT_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.svg', '.txt']);

const rawCache = new Map();
const gzipCache = new Map();
const rawSizeMap = new Map();
const gzipSizeMap = new Map();

(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full);
    else if (ent.isFile()) {
      const rel = path.relative(DIST, full).split(path.sep).join('/');
      const buf = fs.readFileSync(full);
      rawCache.set(rel, buf);
      rawSizeMap.set(rel, buf.length);
      if (TEXT_EXTS.has(path.extname(rel).toLowerCase())) {
        const gz = zlib.gzipSync(buf, { level: 6 });
        gzipCache.set(rel, gz);
        gzipSizeMap.set(rel, gz.length);
      }
    }
  }
})(DIST);

const serverLog = [];
let seqCounter = 0;

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let u;
      try { u = new URL(req.url, 'http://127.0.0.1'); } catch { res.writeHead(400); res.end(); return; }
      let pathname;
      try { pathname = decodeURIComponent(u.pathname); } catch { res.writeHead(400); res.end(); return; }
      if (!pathname.startsWith(BASE_PATH)) {
        if (pathname === '/') { res.writeHead(302, { Location: BASE_PATH }); res.end(); return; }
        res.writeHead(404); res.end('outside scope'); return;
      }
      let rel = pathname.slice(BASE_PATH.length);
      if (!rel || rel.endsWith('/')) rel += 'index.html';
      let rawBuf = rawCache.get(rel);
      if (!rawBuf && !path.extname(rel)) { rel = 'index.html'; rawBuf = rawCache.get(rel); }
      if (!rawBuf || rel.includes('..')) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('not found');
        seqCounter++;
        serverLog.push({ seq: seqCounter, t: Date.now(), rel, status: 404, sentBodyBytes: 9, rawBodyBytes: 9 });
        return;
      }
      const ext = path.extname(rel).toLowerCase();
      const isText = TEXT_EXTS.has(ext);
      const etag = `W/"${rawSizeMap.get(rel).toString(16)}-${crypto.createHash('sha1').update(rawBuf).digest('hex').slice(0, 10)}"`;
      const useGzip = isText && /gzip/i.test(String(req.headers['accept-encoding'] || ''));
      const bodyBuf = useGzip ? gzipCache.get(rel) : rawBuf;
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=600',
        'ETag': etag,
        'Vary': 'Accept-Encoding',
        'Access-Control-Allow-Origin': '*',
      };
      if (useGzip) headers['Content-Encoding'] = 'gzip';
      if (req.headers['if-none-match'] && String(req.headers['if-none-match']).split(',').map((s) => s.trim()).includes(etag)) {
        res.writeHead(304, headers);
        res.end();
        seqCounter++;
        serverLog.push({ seq: seqCounter, t: Date.now(), rel, status: 304, sentBodyBytes: 0, rawBodyBytes: rawSizeMap.get(rel) });
        return;
      }
      headers['Content-Length'] = bodyBuf.length;
      res.writeHead(200, headers);
      if (req.method === 'HEAD') res.end();
      else res.end(bodyBuf);
      seqCounter++;
      serverLog.push({ seq: seqCounter, t: Date.now(), rel, status: 200, sentBodyBytes: bodyBuf.length, rawBodyBytes: rawSizeMap.get(rel) });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function round2(n) { return Math.round(n * 100) / 100; }

async function clickVisible(page, label) {
  const loc = page.getByRole('button', { name: label, exact: true });
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    if (await loc.nth(i).isVisible()) { await loc.nth(i).click(); return; }
  }
  throw new Error('visible nav button not found: ' + label);
}

async function readPagePerf(page) {
  return page.evaluate(async () => {
    const p = window.__perf || {};
    const nav = performance.getEntriesByType('navigation')[0];
    let cacheCount = 0, cacheBytes = 0;
    try {
      const names = await caches.keys();
      for (const name of names) {
        const c = await caches.open(name);
        const reqs = await c.keys();
        for (const r of reqs) {
          cacheCount++;
          try { const resp = await c.match(r); if (resp) cacheBytes += (await resp.blob()).size; } catch {}
        }
      }
    } catch {}
    let storageUsage = null, storageQuota = null;
    try { const est = await navigator.storage.estimate(); storageUsage = est.usage || 0; storageQuota = est.quota || 0; } catch {}
    const evs = (p.events || []).slice(-200);
    return {
      lcp: p.lcp || 0,
      fcp: p.fcp || 0,
      cls: p.cls || 0,
      longtasks: p.longtasks || 0,
      navTtfb: nav ? nav.responseStart : null,
      navResponseEnd: nav ? nav.responseEnd : null,
      navDomContentLoaded: nav ? nav.domContentLoadedEventEnd : null,
      navLoadEventEnd: nav ? nav.loadEventEnd : null,
      eventTimingCount: evs.length,
      eventTimingMaxDuration: evs.length ? Math.max(...evs.map((x) => x.duration)) : 0,
      cacheEntryCount: cacheCount,
      cacheEntryBytes: cacheBytes,
      swControlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
      storageUsage, storageQuota,
    };
  });
}

function summarizeServerWindow(startSeq, endSeq) {
  const evs = serverLog.filter((e) => e.seq > startSeq && e.seq <= endSeq);
  const ok200 = evs.filter((e) => e.status === 200);
  const images = ok200.filter((e) => /\.(webp|png|jpg|jpeg|svg)$/i.test(e.rel));
  const courseJson = ok200.filter((e) => e.rel.startsWith('generated-course/'));
  const jsCss = ok200.filter((e) => /\.(js|css)$/.test(e.rel));
  return {
    networkRequests: evs.length,
    status200Count: ok200.length,
    status304Count: evs.filter((e) => e.status === 304).length,
    networkTransferBytes: evs.reduce((a, e) => a + e.sentBodyBytes, 0),
    networkRawBodyBytes: evs.reduce((a, e) => a + e.rawBodyBytes, 0),
    imageCount200: images.length,
    imageTransferBytes: images.reduce((a, e) => a + e.sentBodyBytes, 0),
    courseJsonCount200: courseJson.length,
    courseJsonTransferBytes: courseJson.reduce((a, e) => a + e.sentBodyBytes, 0),
    courseJsonRawBytes: courseJson.reduce((a, e) => a + e.rawBodyBytes, 0),
    jsCssCount200: jsCss.length,
    jsCssTransferBytes: jsCss.reduce((a, e) => a + e.sentBodyBytes, 0),
    jsCssRawBytes: jsCss.reduce((a, e) => a + e.rawBodyBytes, 0),
    topFilesByTransfer: Object.values(ok200.reduce((acc, e) => {
      if (!acc[e.rel]) acc[e.rel] = { rel: e.rel, count: 0, transferBytes: 0, rawBytes: e.rawBodyBytes };
      acc[e.rel].count++; acc[e.rel].transferBytes += e.sentBodyBytes;
      return acc;
    }, {})).sort((a, b) => b.transferBytes - a.transferBytes).slice(0, 8),
  };
}

async function runFlowWithCdp(page, baseUrl) {
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  const order = [];
  const info = new Map();
  const onResp = (p) => {
    const r = p.response;
    order.push(p.requestId);
    info.set(p.requestId, { fromSW: !!r.fromServiceWorker, fromDisk: !!r.fromDiskCache, enc: 0 });
  };
  const onFin = (p) => { const it = info.get(p.requestId); if (it) it.enc = p.encodedDataLength || 0; };
  client.on('Network.responseReceived', onResp);
  client.on('Network.loadingFinished', onFin);
  let sliceStart = 0;
  const snapshotCdp = () => {
    const ids = order.slice(sliceStart);
    sliceStart = order.length;
    return {
      responses: ids.length,
      fromServiceWorker: ids.filter((id) => info.get(id) && info.get(id).fromSW).length,
      fromDiskCache: ids.filter((id) => info.get(id) && info.get(id).fromDisk).length,
      encodedDataLengthSum: ids.reduce((a, id) => a + (info.get(id) ? info.get(id).enc : 0), 0),
    };
  };

  const out = {};

  // 1. Home
  let s = seqCounter;
  const w0 = Date.now();
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 20000 });
  await Promise.race([
    page.evaluate(() => navigator.serviceWorker ? navigator.serviceWorker.ready.then(() => true) : true),
    new Promise((r) => setTimeout(() => r(false), 4000)),
  ]);
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(1200);
  out.home = { ...summarizeServerWindow(s, seqCounter), stageWindowWallMs: Date.now() - w0, cdp: snapshotCdp(), perf: await readPagePerf(page) };

  // 2. First open chapter via visible nav "学习"
  await page.evaluate(() => {
    window.__lastClickTs = 0;
    if (!window.__clickListenerAdded) {
      document.addEventListener('click', (ev) => { if (ev.target && ev.target.closest && ev.target.closest('button')) window.__lastClickTs = ev.timeStamp; }, true);
      window.__clickListenerAdded = true;
    }
  });
  s = seqCounter;
  const wl = Date.now();
  const lessonPromise = page.waitForResponse((r) => r.url().includes('/generated-course/') && !r.url().includes('search-'), { timeout: 15000 }).catch(() => null);
  await clickVisible(page, '学习');
  const lessonResp = await lessonPromise;
  await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.length > 800; }, { timeout: 15000 }).catch(() => {});
  const lessonDomReadyMs = round2(await page.evaluate(() => window.__lastClickTs ? performance.now() - window.__lastClickTs : 0));
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);
  out.lessonFirst = {
    ...summarizeServerWindow(s, seqCounter),
    actionLatencyMs: lessonDomReadyMs,
    stageWindowWallMs: Date.now() - wl,
    lessonJsonFile: lessonResp ? new URL(lessonResp.url()).pathname.split('/').pop() : null,
    textPreview: (await page.locator('main').innerText()).slice(0, 140),
    cdp: snapshotCdp(),
    perf: await readPagePerf(page),
  };

  // 3. Quiz via visible nav "刷题"
  await page.evaluate(() => { window.__lastClickTs = 0; });
  s = seqCounter;
  const wq = Date.now();
  await clickVisible(page, '刷题');
  await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.querySelectorAll('img').length > 0; }, { timeout: 15000 }).catch(() => {});
  const quizDomReadyMs = round2(await page.evaluate(() => window.__lastClickTs ? performance.now() - window.__lastClickTs : 0));
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);
  out.quiz = {
    ...summarizeServerWindow(s, seqCounter),
    actionLatencyMs: quizDomReadyMs,
    stageWindowWallMs: Date.now() - wq,
    textPreview: (await page.locator('main').innerText()).slice(0, 140),
    imgElementsVisible: await page.locator('main img').count(),
    cdp: snapshotCdp(),
    perf: await readPagePerf(page),
  };

  // 4. Search via visible nav "首页" + type "干系人"
  await clickVisible(page, '首页');
  await page.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.__lastInputTs = 0;
    if (!window.__inputListenerAdded) {
      document.addEventListener('input', (ev) => { if (ev.target && ev.target.getAttribute && ev.target.getAttribute('aria-label') === '全局搜索') window.__lastInputTs = ev.timeStamp; }, true);
      window.__inputListenerAdded = true;
    }
  });
  s = seqCounter;
  const ws = Date.now();
  const input = page.getByLabel('全局搜索');
  await input.click();
  await input.pressSequentially('干系人', { delay: 40 });
  await page.getByText(/条结果/).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const searchDomReadyMs = round2(await page.evaluate(() => window.__lastInputTs ? performance.now() - window.__lastInputTs : 0));
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(700);
  const mainText = await page.locator('main').innerText();
  out.search = {
    ...summarizeServerWindow(s, seqCounter),
    actionLatencyMs: searchDomReadyMs,
    stageWindowWallMs: Date.now() - ws,
    resultSummaryText: (mainText.match(/\d+ 条结果/) || ['未找到结果计数'])[0],
    cdp: snapshotCdp(),
    perf: await readPagePerf(page),
  };

  client.off('Network.responseReceived', onResp);
  client.off('Network.loadingFinished', onFin);
  await client.detach().catch(() => {});
  return out;
}

const INIT_PERF = `(() => {
  if (window.__perfInitDone) return;
  window.__perfInitDone = true;
  window.__perf = { lcp: 0, cls: 0, fcp: 0, events: [], longtasks: 0 };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__perf.cls += e.value; } }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime; } }).observe({ type: 'paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.events.push({ name: e.name, duration: e.duration, processingStart: e.processingStart, startTime: e.startTime }); }).observe({ type: 'event', durationThreshold: 16 }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.longtasks += 1; }).observe({ type: 'longtask', buffered: true }); } catch {}
})();`;

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}${BASE_PATH}`;
  console.log('Local dist server listening:', baseUrl);

  const browser = await chromium.launch({
    executablePath: fs.existsSync(EDGE_PATH) ? EDGE_PATH : undefined,
    headless: !args.headful,
    args: ['--disable-background-networking', '--no-first-run'],
  });

  const distFiles = {};
  for (const [rel, sz] of rawSizeMap.entries()) {
    if (rel.startsWith('assets/') || rel === 'index.html' || rel === 'sw.js' || rel === 'manifest.webmanifest') {
      distFiles[rel] = { rawBytes: sz, gzipBytes: gzipSizeMap.get(rel) || sz, sha256: crypto.createHash('sha256').update(rawCache.get(rel)).digest('hex') };
    }
  }
  const cacheNameMatch = rawCache.get('sw.js').toString('utf8').match(/CACHE_NAME\s*=\s*'([^']+)'/);
  const cacheName = cacheNameMatch ? cacheNameMatch[1] : null;

  const envInfo = {
    timestampIso: new Date().toISOString(),
    nodeVersion: process.version,
    platform: os.platform(),
    osRelease: os.release(),
    cpuModel: (os.cpus()[0] || {}).model,
    cpuCores: os.cpus().length,
    totalMemGB: round2(os.totalmem() / (1024 ** 3)),
    browserVersion: browser.version(),
    headless: !args.headful,
    cacheName,
    distMainAssets: distFiles,
    serverSimulation: 'HTTP/1.1, gzip level 6 for text (js/css/html/json/svg/webmanifest), identity for webp; Cache-Control public max-age=600; ETag with 304 support; base path /gaoxiang-2027/',
    externalRequestsPolicy: 'all non-local origins aborted via context.route',
    metricNote: 'networkTransferBytes 为服务器真实网络发送字节（含 SW 后台请求，压缩后）；networkRawBodyBytes 为对应原始解压字节；actionLatencyMs 为目标 DOM 刚就绪时的页内时间戳差（实验室交互延迟，非真实用户 CrUX INP）；stageWindowWallMs 为含稳定等待的阶段窗口总时长。',
  };

  const contextOpts = (vp) => ({
    viewport: { width: vp, height: vp === 390 ? 844 : 900 },
    isMobile: vp < 500, hasTouch: vp < 500, deviceScaleFactor: 1,
    serviceWorkers: 'allow', locale: 'zh-CN',
  });

  async function wirePageGuards(context) {
    await context.addInitScript(INIT_PERF);
    const externalBlocked = [];
    await context.route('**/*', (route) => {
      const u = route.request().url();
      if (u.startsWith('http://127.0.0.1:') || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
      externalBlocked.push(u);
      return route.abort();
    });
    return externalBlocked;
  }

  const allRuns = [];

  for (const vp of VIEWPORTS) {
    for (let r = 1; r <= ROUNDS; r++) {
      const context = await browser.newContext(contextOpts(vp));
      const externalBlocked = await wirePageGuards(context);
      const page = await context.newPage();
      const stages = await runFlowWithCdp(page, baseUrl);
      allRuns.push({ viewport: vp, mode: 'cold', round: r, stages, externalBlockedCount: externalBlocked.length });
      await context.close();
      const h = stages.home;
      console.log(`[cold vp=${vp} r=${r}] homeReq=${h.networkRequests} homeB=${h.networkTransferBytes} LCP=${Math.round(h.perf.lcp)} | lessonB=${stages.lessonFirst.networkTransferBytes} lat=${stages.lessonFirst.actionLatencyMs} | quizB=${stages.quiz.networkTransferBytes} lat=${stages.quiz.actionLatencyMs} | searchB=${stages.search.networkTransferBytes} lat=${stages.search.actionLatencyMs}`);
    }

    const warmCtx = await browser.newContext(contextOpts(vp));
    const warmExternal = await wirePageGuards(warmCtx);
    const p0 = await warmCtx.newPage();
    const preheat = await runFlowWithCdp(p0, baseUrl);
    if (!preheat.home.perf.swControlled) {
      await p0.reload({ waitUntil: 'networkidle' }).catch(() => {});
      await p0.waitForTimeout(1000);
    }
    const warmSwControlled = await p0.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller));
    const preheatCache = await readPagePerf(p0);
    await p0.close();

    for (let r = 1; r <= ROUNDS; r++) {
      const page = await warmCtx.newPage();
      const stages = await runFlowWithCdp(page, baseUrl);
      allRuns.push({ viewport: vp, mode: 'warm', round: r, swControlledBeforeRun: warmSwControlled, stages, externalBlockedCount: warmExternal.length });
      await page.close();
      const h = stages.home;
      console.log(`[warm vp=${vp} r=${r}] homeReq=${h.networkRequests} (304=${h.status304Count}) homeB=${h.networkTransferBytes} SWresp=${h.cdp.fromServiceWorker} LCP=${Math.round(h.perf.lcp)} | lessonB=${stages.lessonFirst.networkTransferBytes} lat=${stages.lessonFirst.actionLatencyMs} | quizB=${stages.quiz.networkTransferBytes} lat=${stages.quiz.actionLatencyMs} | searchB=${stages.search.networkTransferBytes} lat=${stages.search.actionLatencyMs}`);
    }

    fs.writeFileSync(path.join(OUT_DIR, 'preheat-vp' + vp + '.json'), JSON.stringify({ viewport: vp, preheatStages: preheat, afterPreheatCache: preheatCache, swControlled: warmSwControlled }, null, 2), 'utf8');
    await warmCtx.close();
  }

  await browser.close();
  server.close();

  const stagesList = ['home', 'lessonFirst', 'quiz', 'search'];
  const summary = [];
  const medianKeys = [
    'networkRequests', 'status200Count', 'status304Count', 'networkTransferBytes', 'networkRawBodyBytes',
    'imageCount200', 'imageTransferBytes', 'courseJsonCount200', 'courseJsonTransferBytes',
    'jsCssCount200', 'jsCssTransferBytes', 'jsCssRawBytes', 'stageWindowWallMs', 'actionLatencyMs',
  ];
  for (const vp of VIEWPORTS) {
    for (const mode of ['cold', 'warm']) {
      const group = allRuns.filter((x) => x.viewport === vp && x.mode === mode);
      for (const st of stagesList) {
        const row = { viewport: vp, mode, stage: st, runs: group.length };
        for (const k of medianKeys) row[k] = st === 'home' && k === 'actionLatencyMs' ? null : median(group.map((g) => g.stages[st][k]));
        row.cdpResponses = median(group.map((g) => g.stages[st].cdp.responses));
        row.cdpFromServiceWorker = median(group.map((g) => g.stages[st].cdp.fromServiceWorker));
        row.cdpFromDiskCache = median(group.map((g) => g.stages[st].cdp.fromDiskCache));
        row.cdpEncodedDataLengthSum = median(group.map((g) => g.stages[st].cdp.encodedDataLengthSum));
        row.lcpMs = round2(median(group.map((g) => g.stages[st].perf.lcp)));
        row.fcpMs = round2(median(group.map((g) => g.stages[st].perf.fcp)));
        row.cls = round2(median(group.map((g) => g.stages[st].perf.cls)) * 1000) / 1000;
        row.longtasks = median(group.map((g) => g.stages[st].perf.longtasks));
        row.navTtfbMs = st === 'home' ? round2(median(group.map((g) => g.stages.home.perf.navTtfb || 0))) : null;
        row.domContentLoadedMs = st === 'home' ? round2(median(group.map((g) => g.stages.home.perf.navDomContentLoaded || 0))) : null;
        row.eventTimingMaxDurationMs = round2(median(group.map((g) => g.stages[st].perf.eventTimingMaxDuration || 0)));
        row.cacheEntriesAtStageEnd = median(group.map((g) => g.stages[st].perf.cacheEntryCount));
        row.cacheBytesAtStageEnd = median(group.map((g) => g.stages[st].perf.cacheEntryBytes));
        summary.push(row);
      }
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, 'raw-runs.json'), JSON.stringify({ environment: envInfo, runs: allRuns }, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'summary-median.json'), JSON.stringify({ environment: envInfo, summary }, null, 2), 'utf8');

  const csvCols = ['viewport', 'mode', 'stage', 'runs', 'networkRequests', 'status200Count', 'status304Count', 'cdpResponses', 'cdpFromServiceWorker', 'cdpFromDiskCache', 'networkTransferBytes', 'networkRawBodyBytes', 'imageCount200', 'imageTransferBytes', 'courseJsonCount200', 'courseJsonTransferBytes', 'jsCssCount200', 'jsCssTransferBytes', 'lcpMs', 'fcpMs', 'cls', 'navTtfbMs', 'domContentLoadedMs', 'actionLatencyMs', 'stageWindowWallMs', 'eventTimingMaxDurationMs', 'longtasks', 'cacheEntriesAtStageEnd', 'cacheBytesAtStageEnd'];
  const csv = '﻿' + csvCols.join(',') + '\n' + summary.map((r) => csvCols.map((c) => r[c] === null ? '' : String(r[c])).join(',')).join('\n');
  fs.writeFileSync(path.join(OUT_DIR, 'summary-median.csv'), csv, 'utf8');

  let practiceFiles = 0, practiceBytes = 0, textbookFiles = 0, textbookBytes = 0;
  const courseFiles = [];
  for (const [rel, sz] of rawSizeMap.entries()) {
    if (rel.startsWith('practice/')) { practiceFiles++; practiceBytes += sz; }
    else if (rel.startsWith('textbook/')) { textbookFiles++; textbookBytes += sz; }
    else if (rel.startsWith('generated-course/')) courseFiles.push({ file: rel.split('/').pop(), rawBytes: sz, gzipBytes: gzipSizeMap.get(rel) || sz });
  }
  courseFiles.sort((a, b) => b.rawBytes - a.rawBytes);
  const assetsInventory = {
    totalDistFiles: rawSizeMap.size,
    totalDistRawBytes: [...rawSizeMap.values()].reduce((a, b) => a + b, 0),
    mainAssets: distFiles,
    cacheName,
    practiceDir: { files: practiceFiles, rawBytes: practiceBytes },
    textbookDir: { files: textbookFiles, rawBytes: textbookBytes },
    generatedCourseCount: courseFiles.length,
    generatedCourseTotalRawBytes: courseFiles.reduce((a, x) => a + x.rawBytes, 0),
    generatedCourseTotalGzipBytes: courseFiles.reduce((a, x) => a + x.gzipBytes, 0),
    searchIndexFile: courseFiles.find((x) => x.file.startsWith('search-')) || null,
    courseFilesSortedByRawDesc: courseFiles,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'assets-inventory.json'), JSON.stringify(assetsInventory, null, 2), 'utf8');
  console.log('PERF BASELINE DONE. Summary rows:', summary.length, 'out:', OUT_DIR);
})().catch((e) => { console.error('PERF SCRIPT ERR:', e.stack || e.message); process.exit(1); });
