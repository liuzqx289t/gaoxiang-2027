/**
 * P3-04C 6 场景性能矩阵测量（正常 HTTP 缓存 + 真实 Service Worker，零路由拦截：不调用 context.route/page.route 或 CDP 禁缓存）。
 * 服务器：/gaoxiang-2027/ 挂载，文本 gzip level 6，ETag + Cache-Control: public, max-age=600 + If-None-Match 304（与 Codex normal-cache.cjs 校准一致）。
 * 6 场景：homeOnly（仅首页）、chapterDirect（直接章节）、quizDirect（直接刷题）、searchDirect（直接搜索）、
 * chapterThenQuiz（章节后刷题）、repeatSamePage（同页重复进入）。
 * 冷启动：每轮全新隔离浏览器上下文；热启动：同场景先预热一次使 SW 与资源缓存就绪，随后在新页面复测（每轮独立预热上下文）。
 * 指标口径：
 *  - stage / homeWindow / cumulativeWindow：服务器窗口 [seqStart, seqEnd]（含页面线程与 SW 线程到达服务器的真实请求，200/304、压缩传输字节、原始解压字节、按路径累计 byPath）；
 *  - loadedJsGzipBytes（stageLoadedJsGzipBytes / cumulativeLoadedJsGzipBytes）：按页面 performance resource 条目（含 SW 缓存命中）去重求 dist 文件 gzip 大小；
 *  - actionLatencyMs：从最后一次按钮 click 或搜索 input 的页内 timeStamp 到目标 DOM 就绪的时间差（实验室交互延迟，非 CrUX INP）；
 *  - LCP/CLS/FCP/longtasks/EventTimingMaxDuration 为实验室观察值，不冒充真实用户 INP。
 *
 * 用法：
 *  node perf-matrix-6scenarios.cjs --base-dist <基线dist目录> --new-dist <新版dist目录> --out <输出目录> [--rounds 3] [--pw <playwright-core路径>] [--edge <浏览器路径>] [--build-only baseline-v77|new-v78] [--mode-only cold|warm]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const crypto = require('crypto');
const os = require('os');

function argOf(f, d) { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : d; }
const BASE_DIST_ARG = path.resolve(argOf('--base-dist', path.join(process.cwd(), 'dist-base')));
const APP_DIST = path.resolve(argOf('--new-dist', path.join(process.cwd(), 'dist-new')));
const OUT_DIR = path.resolve(argOf('--out', path.join(process.cwd(), 'perf-matrix-out')));
const PW = argOf('--pw', process.env.PLAYWRIGHT_CORE_PATH || path.join(process.cwd(), 'node_modules/playwright-core'));
const EDGE = argOf('--edge', process.env.CHROMIUM || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
const ROUNDS = Number(argOf('--rounds', '3')) || 3;
const VIEWPORTS = [390, 1366];
const { chromium } = require(PW);
const BASE_PATH = '/gaoxiang-2027/';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
const TEXT_EXTS = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.txt']);

fs.mkdirSync(OUT_DIR, { recursive: true });
const STATUS_FILE = path.join(OUT_DIR, 'status.json');
const status = { startedAt: new Date().toISOString(), phase: 'init', doneRuns: 0, finished: false };
const saveStatus = () => fs.writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2), 'utf8');

let rawCache = new Map(), gzipCache = new Map(), rawSizeMap = new Map(), gzipSizeMap = new Map();
let serverLog = [], seqCounter = 0, currentServer = null;

function loadDist(dir) {
  const DIST = fs.realpathSync(dir);
  rawCache = new Map(); gzipCache = new Map(); rawSizeMap = new Map(); gzipSizeMap = new Map();
  (function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) {
        const rel = path.relative(DIST, full).split(path.sep).join('/');
        const buf = fs.readFileSync(full);
        rawCache.set(rel, buf); rawSizeMap.set(rel, buf.length);
        if (TEXT_EXTS.has(path.extname(rel).toLowerCase())) { const gz = zlib.gzipSync(buf, { level: 6 }); gzipCache.set(rel, gz); gzipSizeMap.set(rel, gz.length); }
      }
    }
  })(DIST);
}
function startServer() {
  return new Promise((resolve) => {
    serverLog = []; seqCounter = 0;
    const server = http.createServer((req, res) => {
      let pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (!pathname.startsWith(BASE_PATH)) { res.writeHead(pathname === '/' ? 302 : 404, pathname === '/' ? { Location: BASE_PATH } : {}); res.end(); return; }
      let rel = pathname.slice(BASE_PATH.length);
      if (!rel || rel.endsWith('/')) rel += 'index.html';
      const rawBuf = rawCache.get(rel);
      if (!rawBuf || rel.includes('..')) { res.writeHead(404); res.end('not found'); seqCounter++; serverLog.push({ seq: seqCounter, rel, status: 404, sentBodyBytes: 9, rawBodyBytes: 9 }); return; }
      const ext = path.extname(rel).toLowerCase(), isText = TEXT_EXTS.has(ext);
      const etag = `W/"${rawSizeMap.get(rel).toString(16)}-${crypto.createHash('sha1').update(rawBuf).digest('hex').slice(0, 10)}"`;
      const useGzip = isText && /gzip/i.test(String(req.headers['accept-encoding'] || ''));
      const bodyBuf = useGzip ? gzipCache.get(rel) : rawBuf;
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=600', 'ETag': etag, 'Vary': 'Accept-Encoding' };
      if (useGzip) headers['Content-Encoding'] = 'gzip';
      if (req.headers['if-none-match'] && String(req.headers['if-none-match']).split(',').map(s => s.trim()).includes(etag)) {
        res.writeHead(304, headers); res.end();
        seqCounter++; serverLog.push({ seq: seqCounter, rel, status: 304, sentBodyBytes: 0, rawBodyBytes: rawSizeMap.get(rel) });
        return;
      }
      headers['Content-Length'] = bodyBuf.length;
      res.writeHead(200, headers);
      if (req.method === 'HEAD') res.end(); else res.end(bodyBuf);
      seqCounter++; serverLog.push({ seq: seqCounter, rel, status: 200, sentBodyBytes: bodyBuf.length, rawBodyBytes: rawSizeMap.get(rel) });
    });
    currentServer = server;
    server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}${BASE_PATH}`));
  });
}
const stopServer = () => new Promise(r => { if (currentServer) currentServer.close(() => r()); else r(); });

const median = arr => { const s = [...arr].filter(x => x !== null && x !== undefined).sort((a, b) => a - b); if (!s.length) return 0; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const round2 = n => Math.round(n * 100) / 100;

async function clickVisible(page, label) {
  const loc = page.getByRole('button', { name: label, exact: true });
  const n = await loc.count();
  for (let i = 0; i < n; i++) if (await loc.nth(i).isVisible()) { await loc.nth(i).click(); return; }
  throw new Error('visible nav not found: ' + label);
}
async function mainText(page) { return (await page.locator('main').innerText()).length; }

async function readPerf(page) {
  return page.evaluate(() => {
    const p = window.__perf || {};
    const jsNames = new Set(), allRes = [];
    for (const x of performance.getEntriesByType('resource')) {
      const u = new URL(x.name);
      if (u.pathname.endsWith('.js')) { const ai = u.pathname.indexOf('/assets/'); jsNames.add(ai >= 0 ? u.pathname.slice(ai + 1) : u.pathname.slice(1)); }
      allRes.push({ name: u.pathname, startTime: x.startTime, initiator: x.initiatorType });
    }
    return { lcp: p.lcp || 0, fcp: p.fcp || 0, cls: p.cls || 0, longtasks: p.longtasks || 0, eventMax: p.eventMax || 0, jsNames: [...jsNames], allRes, prefLinks: Array.from(document.querySelectorAll('link[rel="prefetch"]')).map(l => l.getAttribute('href')), swControlled: !!navigator.serviceWorker?.controller };
  });
}
const INIT_PERF = `(() => {
  if (window.__perfInitDone) return; window.__perfInitDone = true;
  window.__perf = { lcp: 0, cls: 0, fcp: 0, eventMax: 0, longtasks: 0 };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__perf.cls += e.value; } }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime; }).observe({ type: 'paint', buffered: true }); } catch {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > window.__perf.eventMax) window.__perf.eventMax = e.duration; }).observe({ type: 'event', durationThreshold: 16 }); } catch {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.longtasks += 1; }).observe({ type: 'longtask', buffered: true }); } catch {}
})();`;

async function runScenario(browser, baseUrl, vp, mode, scenario) {
  const context = await browser.newContext({ viewport: { width: vp, height: vp === 390 ? 844 : 900 }, isMobile: vp < 500, hasTouch: vp < 500, deviceScaleFactor: 1, serviceWorkers: 'allow', locale: 'zh-CN' });
  await context.addInitScript(INIT_PERF);
  await context.addInitScript(() => {
    window.__clickTs = 0; window.__inputTs = 0;
    document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('button')) window.__clickTs = e.timeStamp; }, true);
    document.addEventListener('input', e => { if (e.target && e.target.getAttribute && e.target.getAttribute('aria-label') === '全局搜索') window.__inputTs = e.timeStamp; }, true);
  });

  async function gotoHome(pg) {
    const w0 = Date.now();
    await pg.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await pg.getByLabel('全局搜索').waitFor({ state: 'visible', timeout: 25000 });
    await Promise.race([pg.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready.then(() => true)), new Promise(r => setTimeout(() => r(false), 4000))]);
    await pg.waitForTimeout(1000); // SW ready 后固定 1000ms 首页窗口
    return Date.now() - w0;
  }
  async function preheatScenario(pg, sc) {
    await gotoHome(pg);
    if (sc === 'chapterDirect' || sc === 'chapterThenQuiz') { await clickVisible(pg, '学习'); await pg.waitForFunction(() => (document.querySelector('main') ? document.querySelector('main').innerText.length : 0) > 800); await pg.waitForTimeout(500); }
    if (sc === 'quizDirect' || sc === 'chapterThenQuiz') { await clickVisible(pg, '刷题'); await pg.waitForFunction(() => (document.querySelector('main') && document.querySelector('main').innerText || '').includes('题图')); await pg.waitForTimeout(500); }
    if (sc === 'searchDirect') { await pg.getByLabel('全局搜索').fill('练习 · 1.1'); await pg.getByText('条结果 · 点击进入所在节或题目', { exact: false }).first().waitFor({ timeout: 15000 }); await pg.waitForTimeout(500); }
    await pg.waitForTimeout(400);
  }

  if (mode === 'warm') {
    const p0 = await context.newPage();
    await preheatScenario(p0, scenario);
    await p0.close().catch(() => {});
  }
  const page = await context.newPage();
  const cdpClient = await context.newCDPSession(page);
  await cdpClient.send('Network.enable');
  const cdpOrder = [], cdpInfo = new Map();
  cdpClient.on('Network.responseReceived', p => { cdpOrder.push(p.requestId); cdpInfo.set(p.requestId, { fromSW: !!p.response.fromServiceWorker, fromDisk: !!p.response.fromDiskCache, enc: 0 }); });
  cdpClient.on('Network.loadingFinished', p => { const it = cdpInfo.get(p.requestId); if (it) it.enc = p.encodedDataLength || 0; });

  const snapCdp = (since) => {
    const ids = cdpOrder.slice(since);
    return { responses: ids.length, fromServiceWorker: ids.filter(id => cdpInfo.get(id).fromSW).length, fromDiskCache: ids.filter(id => cdpInfo.get(id).fromDisk).length, encodedDataLengthSum: ids.reduce((a, id) => a + (cdpInfo.get(id).enc || 0), 0) };
  };
  function snapServerWindow(seqStart, seqEnd) {
    const evs = serverLog.filter(x => x.seq > seqStart && x.seq <= seqEnd);
    const ok200 = evs.filter(x => x.status === 200);
    const byPathMap = {};
    for (const ev of evs) {
      if (!byPathMap[ev.rel]) byPathMap[ev.rel] = { count: 0, status200: 0, status304: 0, transferBytes: 0, rawBytes: 0 };
      byPathMap[ev.rel].count++; byPathMap[ev.rel][ev.status === 200 ? 'status200' : 'status304']++;
      byPathMap[ev.rel].transferBytes += ev.sentBodyBytes; byPathMap[ev.rel].rawBytes += ev.rawBodyBytes;
    }
    return {
      networkRequests: evs.length, status200Count: ok200.length, status304Count: evs.filter(x => x.status === 304).length,
      networkTransferBytes: evs.reduce((a, x) => a + x.sentBodyBytes, 0), networkRawBodyBytes: evs.reduce((a, x) => a + x.rawBodyBytes, 0),
      jsWireTransferBytes: ok200.filter(x => x.rel.endsWith('.js')).reduce((a, x) => a + x.sentBodyBytes, 0),
      byPath: Object.entries(byPathMap).sort((a, b) => b[1].transferBytes - a[1].transferBytes).map(([rel, v]) => Object.assign({ rel }, v)),
    };
  }
  function gzipSumOfRelPaths(relPaths) {
    let sum = 0;
    for (const rel of relPaths) sum += (gzipSizeMap.get(rel) || 0);
    return sum;
  }
  const relOf = name => name.includes(BASE_PATH) ? name.slice(name.indexOf(BASE_PATH) + BASE_PATH.length) : name.replace(/^\//, '');

  // 记录测量页从首页加载开始的窗口序号
  const runSeqStart = seqCounter;
  await gotoHome(page);
  const homeEndSeq = seqCounter;
  const homePerf = await readPerf(page);
  const homeWindow = Object.assign(snapServerWindow(runSeqStart, homeEndSeq), { stageWindowWallMs: 0 });
  const homeLoadedJsGzipBytes = gzipSumOfRelPaths(homePerf.jsNames);

  let stage;
  const markWindow = () => ({ s: seqCounter, c: cdpOrder.length, w: Date.now() });
  if (scenario === 'homeOnly') {
    const m = markWindow();
    await page.waitForTimeout(2000); // 首页静置 2s 观察闲时预取
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'homeIdle2sWindow', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: null, stageLoadedJsGzipBytes: 0, stageLoadedJsFiles: [] });
  } else if (scenario === 'chapterDirect') {
    const m = markWindow();
    await clickVisible(page, '学习');
    await page.waitForFunction(() => (document.querySelector('main') ? document.querySelector('main').innerText.length : 0) > 800, { timeout: 20000 });
    const lat = round2(await page.evaluate(() => performance.now() - window.__clickTs));
    await page.waitForTimeout(1200);
    const sp = await readPerf(page);
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'chapter', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: lat, stageLoadedJsGzipBytes: 0, stageLoadedJsFiles: [] });
    // 用窗口内服务器/缓存加载的 JS 结合 cumulativeLoadedJs 精确反推：stage 加载的 JS 为 homePerf 之后新增的唯一 JS
    const newJs = sp.jsNames.filter(n => !homePerf.jsNames.includes(relOf(n)) && !homePerf.jsNames.includes(n));
    stage.stageLoadedJsFiles = newJs;
    stage.stageLoadedJsGzipBytes = gzipSumOfRelPaths(newJs.map(relOf));

  } else if (scenario === 'quizDirect') {
    const m = markWindow();
    await clickVisible(page, '刷题');
    await page.waitForFunction(() => ((document.querySelector('main') || {}).innerText || '').includes('题图'), { timeout: 20000 });
    const lat = round2(await page.evaluate(() => performance.now() - window.__clickTs));
    await page.waitForTimeout(1200);
    const sp = await readPerf(page);
    const newJs = sp.jsNames.filter(n => !homePerf.jsNames.includes(relOf(n)) && !homePerf.jsNames.includes(n));
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'quiz', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: lat, stageLoadedJsFiles: newJs, stageLoadedJsGzipBytes: gzipSumOfRelPaths(newJs.map(relOf)) });
  } else if (scenario === 'searchDirect') {
    const m = markWindow();
    await page.getByLabel('全局搜索').fill('练习 · 1.1');
    await page.getByText('练习 · 1.1 · 第', { exact: false }).first().waitFor({ timeout: 20000 });
    await page.getByText('条结果 · 点击进入所在节或题目', { exact: false }).first().waitFor({ timeout: 20000 });
    const lat = round2(await page.evaluate(() => performance.now() - window.__inputTs));
    await page.waitForTimeout(1200);
    const sp = await readPerf(page);
    const newJs = sp.jsNames.filter(n => !homePerf.jsNames.includes(relOf(n)) && !homePerf.jsNames.includes(n));
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'search', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: lat, resultSummaryText: await page.locator('p.text-xs.my-2').first().innerText(), stageLoadedJsFiles: newJs, stageLoadedJsGzipBytes: gzipSumOfRelPaths(newJs.map(relOf)) });
  } else if (scenario === 'chapterThenQuiz') {
    await clickVisible(page, '学习');
    await page.waitForFunction(() => (document.querySelector('main') ? document.querySelector('main').innerText.length : 0) > 800, { timeout: 20000 });
    await page.waitForTimeout(600);
    const preQuizPerf = await readPerf(page);
    const preQuizJs = preQuizPerf.jsNames.map(relOf);
    const m = markWindow();
    await clickVisible(page, '刷题');
    await page.waitForFunction(() => ((document.querySelector('main') || {}).innerText || '').includes('题图'), { timeout: 20000 });
    const lat = round2(await page.evaluate(() => performance.now() - window.__clickTs));
    await page.waitForTimeout(1200);
    const sp = await readPerf(page);
    const newJs = sp.jsNames.map(relOf).filter(n => !preQuizJs.includes(n));
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'quizAfterChapter', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: lat, stageLoadedJsFiles: newJs, stageLoadedJsGzipBytes: gzipSumOfRelPaths(newJs), cumulativeLoadedJsFiles: sp.jsNames.map(relOf), cumulativeLoadedJsGzipBytes: gzipSumOfRelPaths(sp.jsNames.map(relOf)) });
  } else if (scenario === 'repeatSamePage') {
    await clickVisible(page, '学习');
    await page.waitForFunction(() => (document.querySelector('main') ? document.querySelector('main').innerText.length : 0) > 800, { timeout: 20000 });
    await clickVisible(page, '刷题');
    await page.waitForFunction(() => ((document.querySelector('main') || {}).innerText || '').includes('题图'), { timeout: 20000 });
    await clickVisible(page, '首页');
    await page.getByLabel('全局搜索').waitFor();
    await page.waitForTimeout(600);
    const m = markWindow();
    await clickVisible(page, '学习');
    await page.waitForFunction(() => (document.querySelector('main') ? document.querySelector('main').innerText.length : 0) > 800, { timeout: 20000 });
    const lat1 = round2(await page.evaluate(() => performance.now() - window.__clickTs));
    await clickVisible(page, '刷题');
    await page.waitForFunction(() => ((document.querySelector('main') || {}).innerText || '').includes('题图'), { timeout: 20000 });
    const lat2 = round2(await page.evaluate(() => performance.now() - window.__clickTs));
    await page.waitForTimeout(1200);
    const sp = await readPerf(page);
    stage = Object.assign(snapServerWindow(m.s, seqCounter), { name: 'repeatEntry', cdp: snapCdp(m.c), stageWindowWallMs: Date.now() - m.w, actionLatencyMs: round2(median([lat1, lat2])), subActionLatenciesMs: [lat1, lat2], stageLoadedJsFiles: [], stageLoadedJsGzipBytes: 0, cumulativeLoadedJsFiles: sp.jsNames.map(relOf), cumulativeLoadedJsGzipBytes: gzipSumOfRelPaths(sp.jsNames.map(relOf)) });
  }
  const endPerf = await readPerf(page);
  if (!stage.cumulativeLoadedJsGzipBytes) {
    stage.cumulativeLoadedJsFiles = endPerf.jsNames.map(relOf);
    stage.cumulativeLoadedJsGzipBytes = gzipSumOfRelPaths(endPerf.jsNames.map(relOf));
  }
  const cumulativeWindow = snapServerWindow(runSeqStart, seqCounter);

  await cdpClient.detach().catch(() => {});
  await context.close();
  return {
    scenario, viewport: vp, mode,
    firstScreenLoadedJsGzipBytes: homeLoadedJsGzipBytes,
    homeWindow, stage, cumulativeWindow,
    homePerf: { lcp: round2(homePerf.lcp), fcp: round2(homePerf.fcp), cls: round2(homePerf.cls), longtasks: homePerf.longtasks, eventTimingMaxMs: round2(homePerf.eventMax), prefetchLinkCount: homePerf.prefLinks.length, swControlled: homePerf.swControlled },
    perfAtStageEnd: { lcp: round2(endPerf.lcp), fcp: round2(endPerf.fcp), cls: round2(endPerf.cls), longtasks: endPerf.longtasks, eventTimingMaxMs: round2(endPerf.eventMax) },
  };
}

(async () => {
  const buildOnly = process.argv.includes('--build-only') ? argOf('--build-only', '') : null;
  const modeOnly = process.argv.includes('--mode-only') ? argOf('--mode-only', '') : null;
  const browser = await chromium.launch({ executablePath: fs.existsSync(EDGE) ? EDGE : undefined, headless: true, args: ['--disable-background-networking', '--no-first-run'] });
  const builds = [
    { key: 'baseline-v77', dir: BASE_DIST_ARG },
    { key: 'new-v78', dir: APP_DIST },
  ];
  const scenarios = ['homeOnly', 'chapterDirect', 'quizDirect', 'searchDirect', 'chapterThenQuiz', 'repeatSamePage'];

  for (const b of builds) {
    if (buildOnly && b.key !== buildOnly) continue;
    loadDist(b.dir);
    const baseUrl = await startServer();
    const cacheName = (rawCache.get('sw.js').toString('utf8').match(/CACHE_NAME\s*=\s*'([^']+)'/) || [])[1];
    status.phase = 'running:' + b.key; saveStatus();
    const buildRuns = [];
    for (const vp of VIEWPORTS) {
      for (const mode of ['cold', 'warm']) {
        if (modeOnly && mode !== modeOnly) continue;
        for (let r = 1; r <= ROUNDS; r++) {
          for (const sc of scenarios) {
            status.current = `${b.key} vp=${vp} ${mode} r=${r} ${sc}`; saveStatus();
            try { buildRuns.push(Object.assign({ build: b.key, cacheName, round: r }, await runScenario(browser, baseUrl, vp, mode, sc))); }
            catch (e) { buildRuns.push({ build: b.key, cacheName, viewport: vp, mode, scenario: sc, round: r, error: String(e.message || e) }); }
            status.doneRuns++; saveStatus();
          }
        }
      }
    }
    await stopServer();
    fs.writeFileSync(path.join(OUT_DIR, `raw-runs-${b.key}.json`), JSON.stringify({ build: b.key, cacheName, environment: { node: process.version, platform: process.platform, cpu: os.cpus()[0] ? os.cpus()[0].model : '', rounds: ROUNDS, viewports: VIEWPORTS, noRouteInterception: true, cacheControl: 'public, max-age=600 + ETag/304 + gzip level 6', timestampIso: new Date().toISOString() }, runs: buildRuns }, null, 2), 'utf8');
  }

  const allRuns = builds.map(b => JSON.parse(fs.readFileSync(path.join(OUT_DIR, `raw-runs-${b.key}.json`), 'utf8')).runs).flat();
  const summary = [];
  const medianStageKeys = ['networkRequests', 'status200Count', 'status304Count', 'networkTransferBytes', 'networkRawBodyBytes', 'jsWireTransferBytes', 'stageLoadedJsGzipBytes', 'actionLatencyMs', 'stageWindowWallMs'];
  for (const b of builds) {
    for (const vp of VIEWPORTS) for (const mode of ['cold', 'warm']) for (const sc of scenarios) {
      const all = allRuns.filter(x => x.build === b.key && x.viewport === vp && x.mode === mode && x.scenario === sc);
      const group = all.filter(x => !x.error);
      const row = { build: b.key, cacheName: group[0] ? group[0].cacheName : null, viewport: vp, mode, scenario: sc, runs: group.length, errors: all.length - group.length };
      for (const k of medianStageKeys) row[k] = group.length && group[0].stage[k] !== null && group[0].stage[k] !== undefined ? round2(median(group.map(g => g.stage[k]))) : null;
      row.cumulativeLoadedJsGzipBytes = group.length ? round2(median(group.map(g => g.stage.cumulativeLoadedJsGzipBytes))) : null;
      row.cumulativeWindowNetworkTransferBytes = group.length ? round2(median(group.map(g => g.cumulativeWindow.networkTransferBytes))) : null;
      row.cumulativeWindowNetworkRawBytes = group.length ? round2(median(group.map(g => g.cumulativeWindow.networkRawBodyBytes))) : null;
      row.homeWindowNetworkTransferBytes = group.length ? round2(median(group.map(g => g.homeWindow.networkTransferBytes))) : null;
      row.homeWindowNetworkRawBytes = group.length ? round2(median(group.map(g => g.homeWindow.networkRawBodyBytes))) : null;
      row.cdpFromSW = group.length ? round2(median(group.map(g => g.stage.cdp.fromServiceWorker))) : null;
      row.firstScreenLoadedJsGzipBytes = group.length ? round2(median(group.map(g => g.firstScreenLoadedJsGzipBytes))) : null;
      row.lcpMs = group.length ? round2(median(group.map(g => g.perfAtStageEnd.lcp))) : null;
      row.cls = group.length ? round2(median(group.map(g => g.perfAtStageEnd.cls))) : null;
      row.prefetchLinkCount = group.length ? median(group.map(g => g.homePerf.prefetchLinkCount)) : null;
      summary.push(row);
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, 'summary-median.json'), JSON.stringify({ environment: { node: process.version, viewports: VIEWPORTS, rounds: ROUNDS, noRouteInterception: true }, summary }, null, 2), 'utf8');
  const cols = ['build', 'viewport', 'mode', 'scenario', 'runs', 'errors', 'firstScreenLoadedJsGzipBytes', 'cumulativeLoadedJsGzipBytes', 'stageLoadedJsGzipBytes', 'homeWindowNetworkTransferBytes', 'stageNetworkTransferBytes', 'networkTransferBytes', 'networkRawBodyBytes', 'cumulativeWindowNetworkTransferBytes', 'cumulativeWindowNetworkRawBytes', 'status200Count', 'status304Count', 'cdpFromSW', 'actionLatencyMs', 'stageWindowWallMs', 'lcpMs', 'cls'];
  const csv = '﻿' + cols.join(',') + '\n' + summary.map(r => cols.map(c => {
    if (c === 'stageNetworkTransferBytes') return r.stageNetworkTransferBytes === undefined ? String(r.networkTransferBytes ?? '') : String(r.stageNetworkTransferBytes);
    return r[c] === null || r[c] === undefined ? '' : String(r[c]);
  }).join(',')).join('\n');
  // 修正列名歧义：stage 网络传输字节列显式命名
  const csvCols2 = ['build', 'viewport', 'mode', 'scenario', 'runs', 'errors', 'firstScreenLoadedJsGzipBytes', 'cumulativeLoadedJsGzipBytes', 'stageLoadedJsGzipBytes', 'homeWindowNetworkTransferBytes', 'networkTransferBytes', 'networkRawBodyBytes', 'cumulativeWindowNetworkTransferBytes', 'cumulativeWindowNetworkRawBytes', 'status200Count', 'status304Count', 'cdpFromSW', 'actionLatencyMs', 'stageWindowWallMs', 'lcpMs', 'cls'];
  const csv2 = '﻿' + csvCols2.join(',') + '\n' + summary.map(r => csvCols2.map(c => r[c] === null || r[c] === undefined ? '' : String(r[c])).join(',')).join('\n');
  void csv; void cols;
  fs.writeFileSync(path.join(OUT_DIR, 'summary-median.csv'), csv2, 'utf8');
  status.finished = true; status.finishedAt = new Date().toISOString(); saveStatus();
  await browser.close();
  process.exit(0);
})().catch(e => { console.error('PERF MATRIX ERR:', e.stack || e); process.exit(1); });
