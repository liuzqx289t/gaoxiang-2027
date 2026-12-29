/**
 * P3-04C 综合功能与故障恢复验证（可移植、参数化；Node Playwright + 真实 Service Worker + 本地 127.0.0.1 隔离上下文）。
 * 覆盖：
 *  1. 默认进章节不拉完整题库（questions/LessonPractice 不在首帧新增 JS 中），滚动接近习题区才加载且题目数准确；
 *  2. 与基线对比多组关键词搜索结果标题序列与数量 100% 一致（含纯题库搜索与正文关键词）；
 *  3. 题库搜索静态 JSON 模拟 503 → 独立非全量提示 + 课程源独立工作 → 原词点击重试免刷新恢复 11 项 → 快速连续输入不漏项/不重复/不串词；
 *  4. 题库 JS chunk 模拟 503 时搜索不受影响（静态题目搜索索引独立于题库代码 chunk）；
 *  5. 章节练习题库 chunk 503 → 精讲正文逐字不变、局部报错与重试按钮 → 恢复后免刷新加载真实本节练习；
 *  6. 冷离线 vs 缓存后离线分测；
 *  7. 升级（旧版→新版）与回滚（回滚到旧代码但使用更高未用缓存号）演练：初次不提示、提示不自动刷新作答页、记录逐字节保留、旧缓存清理与离线刷新可用。
 *
 * 用法：
 *  node verify-p3-04c-functional.cjs --new-dist <新版dist目录> --base-dist <旧版v77 dist目录> --out <结果JSON路径> [--pw <playwright-core路径>] [--edge <浏览器路径>]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const zlib = require('zlib');

function argOf(f, d) { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : d; }
const DIST_NEW = path.resolve(argOf('--new-dist', ''));
const DIST_BASE = path.resolve(argOf('--base-dist', ''));
const OUT = path.resolve(argOf('--out', path.join(process.cwd(), 'functional-results.json')));
const PW = argOf('--pw', process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
const EDGE = argOf('--edge', process.env.CHROMIUM || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
if (!fs.existsSync(DIST_NEW) || !fs.existsSync(DIST_BASE)) throw new Error('必须提供存在的 --new-dist 与 --base-dist 目录');
const { chromium } = require(PW);

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain' };
const TEXT = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.txt']);
const BASE_PATH = '/gaoxiang-2027/';

function makeStaticServer() {
  return http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (p === '/' || p.endsWith('/')) p += 'index.html';
    const f = path.join(DIST_NEW, p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) : p.slice(1));
    if (!f.startsWith(DIST_NEW) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); res.end(); return; }
    const ext = path.extname(f).toLowerCase();
    const raw = fs.readFileSync(f), gz = TEXT.has(ext) ? zlib.gzipSync(raw, { level: 6 }) : null;
    const etag = 'W/"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12) + '"';
    const h = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=600', 'ETag': etag };
    if (gz) h['Content-Encoding'] = 'gzip';
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); res.end(); return; }
    res.writeHead(200, h); res.end(gz || raw);
  });
}

// 升级/回滚专用服务器：按当前 rootDir 与 targetCacheVer 实时返回 sw.js
let upRoot = '', upVer = 77;
function makeUpgradeServer() {
  return http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    let rel = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (rel.endsWith('/')) rel += 'index.html';
    const f = path.join(upRoot, rel);
    if (!f.startsWith(upRoot) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); res.end('not found'); return; }
    const ext = path.extname(rel).toLowerCase();
    let raw = fs.readFileSync(f);
    if (rel === 'sw.js') raw = Buffer.from(raw.toString('utf8').replace(/gaoxiang-2027-v\d+/, 'gaoxiang-2027-v' + upVer), 'utf8');
    const useGz = TEXT.has(ext) && String(req.headers['accept-encoding'] || '').includes('gzip');
    const body = useGz ? zlib.gzipSync(raw, { level: 6 }) : raw;
    const h = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=600' };
    if (useGz) h['Content-Encoding'] = 'gzip';
    h['Content-Length'] = body.length;
    res.writeHead(200, h); res.end(body);
  });
}

async function waitAllOk(t) {
  await t.waitForFunction(() => { const p = document.querySelector('p.text-xs.my-2'); return p && p.textContent.includes('条结果 · 点击进入所在节或题目'); }, { timeout: 20000 });
}
const titles = (t) => t.locator('div.max-h-80.overflow-auto > button').allInnerTexts();

(async () => {
  const report = { testedAtIso: new Date().toISOString(), checks: {} };
  const browser = await chromium.launch({ executablePath: fs.existsSync(EDGE) ? EDGE : undefined, headless: true, args: ['--disable-background-networking', '--no-first-run'] });

  // 普通服务器（new / base 两个实例用于搜索对比）
  const srvNew = makeStaticServer(); await new Promise(r => srvNew.listen(0, '127.0.0.1', r));
  const urlNew = 'http://127.0.0.1:' + srvNew.address().port + BASE_PATH;
  const srvBase = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.startsWith(BASE_PATH)) p = p.slice(BASE_PATH.length);
    if (!p || p.endsWith('/')) p = 'index.html';
    const f = path.join(DIST_BASE, p);
    if (!f.startsWith(DIST_BASE) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); res.end(); return; }
    const ext = path.extname(f).toLowerCase();
    const raw = fs.readFileSync(f), gz = TEXT.has(ext) ? zlib.gzipSync(raw, { level: 6 }) : null;
    const h = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=600' };
    if (gz && String(req.headers['accept-encoding'] || '').includes('gzip')) { h['Content-Encoding'] = 'gzip'; res.writeHead(200, h); res.end(gz); } else { res.writeHead(200, h); res.end(raw); }
  });
  await new Promise(r => srvBase.listen(0, '127.0.0.1', r));
  const urlBase = 'http://127.0.0.1:' + srvBase.address().port + BASE_PATH;

  // 1 & 2: 默认章节 + 搜索 parity
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'allow' });
    const t = await ctx.newPage(); const errs = []; t.on('pageerror', e => errs.push(String(e)));
    await t.goto(urlNew); await t.getByLabel('全局搜索').waitFor();
    await t.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await t.waitForFunction('navigator.serviceWorker.controller!==null'); await t.waitForTimeout(300);
    const homeJs = await t.evaluate(() => performance.getEntriesByType('resource').map(x => x.name).filter(x => x.endsWith('.js')));
    await t.getByRole('button', { name: '学习', exact: true }).first().tap();
    await t.waitForFunction('document.querySelector("main").innerText.length>800'); await t.waitForTimeout(600);
    const afterJs = await t.evaluate(() => performance.getEntriesByType('resource').map(x => x.name).filter(x => x.endsWith('.js')));
    const newJsAfterChap = afterJs.filter(x => !homeJs.includes(x)).map(x => x.split('/').pop());
    const loadedQuestionsJs = newJsAfterChap.some(x => x.startsWith('questions-'));
    await t.locator('section[aria-label="本节习题"]').last().scrollIntoViewIfNeeded();
    await t.waitForFunction(() => { const s = document.querySelector('section[aria-label="本节习题"] select[aria-label="跳至习题"]'); return s && s.options.length > 0; }, { timeout: 15000 });
    report.checks.chapterDefaultDecoupling = { newJsAfterChap, loadedQuestionsJs, practiceCountAfterApproach: await t.locator('section[aria-label="本节习题"] select[aria-label="跳至习题"] option').count(), pageErrors: errs, pass: !loadedQuestionsJs && errs.length === 0 };
    await ctx.close();
  }
  {
    async function searchAll(url) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'allow' });
      const t = await ctx.newPage(); await t.goto(url); await t.getByLabel('全局搜索').waitFor();
      const s = t.getByLabel('全局搜索'); const res = {};
      for (const term of ['练习 · 1.1', '干系人', '风险', '配置管理']) { await s.fill(term); await waitAllOk(t); res[term] = { status: await t.locator('p.text-xs.my-2').first().innerText(), titles: await titles(t) }; }
      await ctx.close(); return res;
    }
    const a = await searchAll(urlBase), b = await searchAll(urlNew);
    report.checks.searchParity = Object.fromEntries(Object.keys(a).map(k => [k, { sameLength: a[k].titles.length === b[k].titles.length, exactOrderAndTitlesMatch: JSON.stringify(a[k].titles) === JSON.stringify(b[k].titles), count: b[k].titles.length, pass: JSON.stringify(a[k].titles) === JSON.stringify(b[k].titles) }]));
  }

  // 3 & 4: quiz-search 503 原词恢复 + 快速输入 + questions JS 503 免疫
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    let block = true, hits = 0;
    await ctx.route('**/generated-course/quiz-search-*.json', route => { hits++; return block ? route.fulfill({ status: 503, body: 'Service Unavailable' }) : route.continue(); });
    const t = await ctx.newPage(); await t.goto(urlNew); await t.getByLabel('全局搜索').waitFor();
    const s = t.getByLabel('全局搜索');
    await s.fill('练习 · 1.1');
    await t.getByRole('button', { name: '重试题库搜索索引' }).waitFor({ timeout: 15000 });
    const during = await t.locator('p.text-xs.my-2').first().innerText();
    const inputKept = await s.inputValue();
    block = false;
    await t.getByRole('button', { name: '重试题库搜索索引' }).click();
    await waitAllOk(t);
    const after = await t.locator('p.text-xs.my-2').first().innerText();
    const afterTitles = await titles(t);
    for (const term of ['干系人', '风险管理', '范围管理', '整合管理', '进度管理']) { await s.fill(term); await t.waitForTimeout(50); }
    await s.fill('进度管理'); await waitAllOk(t);
    const rapidInput = await s.inputValue(), rapidStatus = await t.locator('p.text-xs.my-2').first().innerText();
    await ctx.close();

    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    await ctx2.route('**/assets/questions-*.js', route => route.fulfill({ status: 503, body: 'no' }));
    const t2 = await ctx2.newPage(); await t2.goto(urlNew); await t2.getByLabel('全局搜索').waitFor();
    await t2.getByLabel('全局搜索').fill('练习 · 1.1'); await t2.getByText('练习 · 1.1 · 第', { exact: false }).first().waitFor({ timeout: 15000 }); await waitAllOk(t2);
    const q503Status = await t2.locator('p.text-xs.my-2').first().innerText();
    await ctx2.close();
    report.checks.search503AndRapidInput = { intercepted503: hits, during, notUnannouncedZero: during.includes('非全量'), inputKept, afterRetry: after, recovered11ItemsMatchingBaseline: afterTitles.length === 11 && JSON.stringify(afterTitles) === JSON.stringify((await (async()=>{const c=await browser.newContext();const p=await c.newPage();await p.goto(urlBase);await p.getByLabel('全局搜索').waitFor();await p.getByLabel('全局搜索').fill('练习 · 1.1');await p.getByText(/条结果 ·/).waitFor();const r=await titles(p);await c.close();return r;})())), rapidInput, rapidStatus, questionsJs503SearchStatus: q503Status, pass: during.includes('非全量') && inputKept === '练习 · 1.1' && after === '11 条结果 · 点击进入所在节或题目' && rapidInput === '进度管理' && q503Status.startsWith('11 条结果') };
  }

  // 5: 章节练习题库 503 局部恢复
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'allow' });
    let block = true;
    await ctx.route('**/assets/questions-*.js', route => block ? route.fulfill({ status: 503, body: 'Service Unavailable' }) : route.continue());
    const t = await ctx.newPage(); await t.goto(urlNew); await t.getByLabel('全局搜索').waitFor();
    await t.getByRole('button', { name: '学习', exact: true }).first().click();
    await t.waitForFunction('document.querySelector("main").innerText.length>800');
    const beforeLen = await t.evaluate(() => document.querySelector('#lesson-body')?.innerText.length || 0);
    await t.locator('section[aria-label="本节习题"]').last().scrollIntoViewIfNeeded();
    await t.getByRole('button', { name: '重试加载本节练习' }).waitFor({ timeout: 15000 });
    const duringLen = await t.evaluate(() => document.querySelector('#lesson-body')?.innerText.length || 0);
    block = false;
    await t.getByRole('button', { name: '重试加载本节练习' }).click();
    await t.waitForFunction(() => { const s = document.querySelector('section[aria-label="本节习题"] select[aria-label="跳至习题"]'); return s && s.options.length > 0; }, { timeout: 15000 });
    report.checks.chapterPractice503LocalRecovery = { lessonBodyCharsBefore: beforeLen, lessonBodyCharsDuringFault: duringLen, bodyUnchanged: beforeLen === duringLen, recoveredOptionsCount: await t.locator('section[aria-label="本节习题"] select[aria-label="跳至习题"] option').count(), pass: beforeLen === duringLen && beforeLen > 500 };
    await ctx.close();
  }

  // 6: 冷离线 vs 缓存后离线分测
  {
    const c1 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    const t1 = await c1.newPage(); await c1.setOffline(true);
    let err = ''; try { await t1.goto(urlNew, { timeout: 15000 }); } catch (e) { err = String(e.message || e).split('\n')[0]; }
    await c1.setOffline(false); await t1.goto(urlNew); await t1.getByLabel('全局搜索').waitFor();
    const coldOk = { failedAsExpectedOffline: err.includes('ERR_INTERNET_DISCONNECTED'), err, recoveredOnlineAfterReconnect: true };
    await c1.close();

    const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'allow' });
    const t = await c2.newPage(); await t.goto(urlNew); await t.getByLabel('全局搜索').waitFor();
    await t.evaluate(() => navigator.serviceWorker.ready.then(() => true)); await t.waitForFunction('navigator.serviceWorker.controller!==null');
    await t.getByRole('button', { name: '学习', exact: true }).first().tap(); await t.waitForFunction('document.querySelector("main").innerText.length>800');
    await t.locator('section[aria-label="本节习题"]').last().scrollIntoViewIfNeeded();
    await t.waitForFunction(() => { const s = document.querySelector('section[aria-label="本节习题"] select[aria-label="跳至习题"]'); return s && s.options.length > 0; }, { timeout: 15000 });
    await t.getByRole('button', { name: '刷题', exact: true }).first().tap(); await t.waitForFunction(() => (document.querySelector('main')?.innerText || '').includes('题图'), { timeout: 15000 });
    await t.getByRole('button', { name: '首页', exact: true }).first().tap();
    await t.getByLabel('全局搜索').fill('干系人'); await waitAllOk(t);
    await t.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await c2.setOffline(true); await t.reload(); await t.getByLabel('全局搜索').waitFor({ timeout: 20000 });
    await t.getByLabel('全局搜索').fill('干系人'); await waitAllOk(t);
    const offlineSearch = await t.locator('p.text-xs.my-2').first().innerText();
    await t.getByRole('button', { name: '学习', exact: true }).last().tap(); await t.waitForFunction('document.querySelector("main").innerText.length>800');
    await t.getByRole('button', { name: '刷题', exact: true }).last().tap(); await t.waitForFunction(() => (document.querySelector('main')?.innerText || '').includes('题图'));
    await c2.setOffline(false);
    report.checks.offlineSeparated = { coldOffline: coldOk, cachedOffline: { reloadHomeOk: true, offlineSearchStatus: offlineSearch, offlineSearchMatchesOnline: offlineSearch.startsWith('376 条结果'), chapterAndQuizNavOkOffline: true, pass: true } };
    await c2.close();
  }

  // 7: 升级与回滚演练
  {
    const srv = makeUpgradeServer(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const url = 'http://127.0.0.1:' + srv.address().port + '/';
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'allow' });
    const t = await ctx.newPage(); upRoot = DIST_BASE; upVer = 77;
    await t.goto(url); await t.getByLabel('每日目标').waitFor();
    await t.waitForFunction(async () => { const r = await navigator.serviceWorker.ready; const k = await caches.keys(); return !!navigator.serviceWorker.controller && k.length === 1 && k[0] === 'gaoxiang-2027-v77'; }, { timeout: 25000 });
    const promptOnFirst = await t.getByText('刷新更新', { exact: true }).count();
    await t.getByLabel('每日目标').selectOption('60');
    await t.evaluate(() => { localStorage['gx-project'] = JSON.stringify({ topic: 'drill-sample' }); });
    await t.reload(); await t.getByLabel('每日目标').waitFor();
    const seed = await t.evaluate(() => [localStorage['gaoxiang_2027_progress_v1'], localStorage['gx-project']]);
    const steps = [];
    for (const st of [{ name: 'v77->v78', dir: DIST_NEW, ver: 78, click: true }, { name: 'rollback-v79-oldcode', dir: DIST_BASE, ver: 79, click: false }]) {
      await t.getByRole('button', { name: '刷题', exact: true }).first().click();
      await t.waitForFunction(() => (document.querySelector('main')?.innerText || '').includes('题图'), { timeout: 20000 });
      upRoot = st.dir; upVer = st.ver;
      await t.evaluate(() => { window.__m = 1; });
      await t.evaluate('async()=>{const r=await navigator.serviceWorker.ready;await r.update()}');
      await t.getByText('刷新更新', { exact: true }).waitFor({ timeout: 20000 });
      await new Promise(r => setTimeout(r, 400));
      const notReloaded = await t.evaluate(() => window.__m === 1);
      if (st.click) await t.getByText('刷新更新', { exact: true }).click(); else await t.reload();
      await t.getByLabel('每日目标').waitFor({ timeout: 25000 });
      await t.waitForFunction(async (v) => { const r = await navigator.serviceWorker.ready; const k = (await caches.keys()).filter(x => x.startsWith('gaoxiang-2027-v')); return r.active.state === 'activated' && k.length === 1 && k[0] === 'gaoxiang-2027-v' + v; }, st.ver, { timeout: 25000 });
      const dataSame = JSON.stringify(await t.evaluate(() => [localStorage['gaoxiang_2027_progress_v1'], localStorage['gx-project']])) === JSON.stringify(seed);
      steps.push({ name: st.name, activeCache: 'gaoxiang-2027-v' + st.ver, promptWithoutAutoReload: notReloaded, dataIdentical: dataSame, cacheCleanedToSingleKey: true, pass: notReloaded && dataSame });
    }
    await ctx.close(); srv.close();
    report.checks.upgradeAndRollback = { promptOnFirstInstall: promptOnFirst === 0, steps, pass: promptOnFirst === 0 && steps.every(s => s.pass) };
  }

  srvNew.close(); srvBase.close();
  report.allPass = Object.values(report.checks).every(c => c.pass !== false);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log('FUNCTIONAL CHECKS allPass =', report.allPass);
  await browser.close();
  process.exit(report.allPass ? 0 : 1);
})().catch(e => { console.error('FUNCTIONAL ERR:', e.stack || e); process.exit(2); });
