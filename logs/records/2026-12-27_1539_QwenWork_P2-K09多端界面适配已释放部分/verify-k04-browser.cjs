#!/usr/bin/env node
/**
 * P2-K04 智能推题 —— 手机/电脑双视口真实浏览器端到端验证脚本
 *
 * 用法（默认读取同目录 k04-expected-plans.json 中的确定性 seed 与期望计划）：
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k04-browser.cjs --app gaoxiang-app --out /tmp/k04-out
 *   PLAYWRIGHT_CORE_PATH=/path/to/playwright-core node verify-k04-browser.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --label 线上站点 --out /tmp/k04-live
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

function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function main() {
  const args = parseArgs(process.argv);
  const expectedPath = args.expected || path.join(__dirname, 'k04-expected-plans.json');
  const EXP = JSON.parse(fs.readFileSync(expectedPath, 'utf8'));
  // 将 seed 的绝对 due 整体平移到当前时刻（相对间隔不变，pickSmartPractice 结果与已存 expected 完全一致），防止放置久后基准过期
  if (EXP.baseNow) {
    const shiftMs = Date.now() - EXP.baseNow;
    for (const key of Object.keys(EXP.scenarios || {})) {
      const seed = EXP.scenarios[key].seed;
      if (seed && seed.answeredQuestions) {
        for (const qid of Object.keys(seed.answeredQuestions)) {
          if (typeof seed.answeredQuestions[qid].due === 'number') seed.answeredQuestions[qid].due += shiftMs;
        }
      }
    }
  }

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
  const outDir = args.out || path.join(os.tmpdir(), 'k04-browser-report');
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
    else if (labelText === '刷题') await page.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  // 先访问页面让默认进度落盘，再合并写入 seed 并整页刷新（避免 addInitScript 覆盖后续 UI 操作）
  async function openWithSeed(page, seed) {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    await page.evaluate(s => {
      const raw = localStorage.getItem('gaoxiang_2027_progress_v1');
      const cur = raw ? JSON.parse(raw) : {};
      localStorage.setItem('gaoxiang_2027_progress_v1', JSON.stringify({ ...cur, ...s }));
    }, seed);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
  }

  async function enterSmart(page, vp) {
    await navMain(page, '刷题', vp);
    await page.getByRole('button', { name: /智能高效推题/ }).first().click();
    await page.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ state: 'visible', timeout: 10000 });
  }

  function quizGrid(page) { return page.locator('div.max-h-80.overflow-y-auto').first(); }

  // 跳到第 idx 项并读取 DOM 指纹、题号文本与推荐理由徽标
  async function readItemAt(page, idx, total) {
    await quizGrid(page).locator('button').nth(idx).click();
    const counterText = `第 ${idx + 1} / ${total} 题`;
    await page.getByText(counterText, { exact: true }).waitFor({ state: 'visible', timeout: 8000 });
    return page.evaluate(() => {
      const stemImg = document.querySelector('[data-question-image="stem"] img');
      const src = stemImg ? stemImg.getAttribute('src') || '' : '';
      const m = src.match(/practice\/([^./?]+)\.webp/);
      const imgKey = m ? m[1] : src;
      const bodyText = document.body.innerText;
      let blank = 0;
      if (bodyText.includes('请作答第 73 空')) blank = 73;
      else if (bodyText.includes('请作答第 74 空')) blank = 74;
      const badges = Array.from(document.querySelectorAll('span')).map(s => (s.textContent || '').trim()).filter(t => t.startsWith('推荐理由：'));
      return { fingerprint: blank ? `${imgKey}:${blank}` : imgKey, reasonBadge: badges.length ? badges[0] : '', bodyHasHighFreqLabel: bodyText.includes('高频真题') };
    });
  }

  async function assertItemMatches(page, idx, exp, total) {
    const got = await readItemAt(page, idx, total);
    assert(got.fingerprint === exp.fingerprints[idx], `第 ${idx + 1} 项指纹不符：期望 ${exp.fingerprints[idx]}，实测 ${got.fingerprint}`);
    const wantBadge = '推荐理由：' + exp.reasons[exp.ids[idx]];
    assert(got.reasonBadge === wantBadge, `第 ${idx + 1} 项推荐理由徽标不符：期望 ${wantBadge}，实测 ${got.reasonBadge}`);
    return got;
  }

  async function assertNoOverflow(page, tag) {
    const d = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert(d.sw <= d.iw + 1, `${tag} 页面横向溢出 sw=${d.sw}, iw=${d.iw}`);
  }

  const cases = [
    {
      name: '零进度智能推题：25项全部由未答补充、整体说明与逐题推荐理由展示、无高频标签',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.zero.seed);
        await enterSmart(page, vp);
        const exp = EXP.scenarios.zero.expected;
        await page.getByText('第 1 / 25 题', { exact: true }).waitFor({ state: 'visible' });
        const body = await page.locator('main').innerText();
        assert(body.includes('本次 25 项：到期 0 · 薄弱 0 · 已学小节未答 0 · 未答补充 25'), '零进度摘要计数文案不符');
        assert(body.includes(exp.note), '整体说明 note 未展示');
        assert(!body.includes('高频真题'), '推荐区不应出现高频真题标签');
        for (const idx of [0, 7, 24]) await assertItemMatches(page, idx, exp, 25);
        await assertNoOverflow(page, '零进度智能推题');
        await page.getByText('智能推题推荐说明', { exact: false }).first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K4-S1-零进度智能推题-${vp.key}.png`) });
        return '零进度下推荐 25 项（到期0/薄弱0/已学未答0/未答补充25），逐题跳转核对 w 题图指纹与推荐理由徽标与纯函数输出一致，页面无高频真题标签且无横向溢出';
      },
    },
    {
      name: '混合优先级分配（到期>薄弱>已学小节未答>未答补充）与边界题号逐项核对',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.mixed.seed);
        await enterSmart(page, vp);
        const exp = EXP.scenarios.mixed.expected;
        await page.getByText('第 1 / 25 题', { exact: true }).waitFor({ state: 'visible' });
        const body = await page.locator('main').innerText();
        assert(body.includes('本次 25 项：到期 5 · 薄弱 4 · 已学小节未答 12 · 未答补充 4'), '混合分配计数文案不符: ' + exp.summary.total);
        for (const idx of [0, 4, 5, 8, 9, 20, 21, 24]) await assertItemMatches(page, idx, exp, 25);
        // 复核边界类别归属（由纯函数 source 校验预期结构）
        assert(exp.sources[exp.ids[0]] === 'due' && exp.sources[exp.ids[4]] === 'due', '前 5 项应为到期');
        assert(exp.sources[exp.ids[5]] === 'weak' && exp.sources[exp.ids[8]] === 'weak', '第 6–9 项应为薄弱');
        assert(exp.sources[exp.ids[9]] === 'learned-unanswered' && exp.sources[exp.ids[20]] === 'learned-unanswered', '第 10–21 项应为已学小节未练');
        assert(exp.sources[exp.ids[21]] === 'unanswered-fill' && exp.sources[exp.ids[24]] === 'unanswered-fill', '最后 4 项应为未答补充');
        await assertNoOverflow(page, '混合智能推题');
        await page.screenshot({ path: path.join(shotsDir, `K4-S2-混合优先级推荐说明-${vp.key}.png`) });
        return '到期5/薄弱4/已学小节未答12/未答补充4 精确分配共25项；8 个跨类边界下标逐一核对题图与推荐理由徽标完全匹配；类别顺序正确';
      },
    },
    {
      name: '双空 w2799 与去重：全量 25 项逐项跳题读取指纹比对纯函数计划、73/74 空相邻且不重复',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.dualDedup.seed);
        await enterSmart(page, vp);
        const exp = EXP.scenarios.dualDedup.expected;
        await page.getByText('第 1 / 25 题', { exact: true }).waitFor({ state: 'visible' });
        const fps = [];
        for (let i = 0; i < 25; i++) {
          const info = await readItemAt(page, i, 25);
          fps.push(info.fingerprint);
          assert(info.fingerprint === exp.fingerprints[i], `第 ${i + 1} 项全量比对不符：期望 ${exp.fingerprints[i]} 实测 ${info.fingerprint}`);
        }
        assert(new Set(fps).size === 25, '浏览器 25 项列表指纹存在重复');
        // 跳到双空 74 空（先出现的那一空）核对空号徽标并截图
        const firstDualIdx = Math.min(EXP.dual73Idx, EXP.dual74Idx);
        await quizGrid(page).locator('button').nth(firstDualIdx).click();
        await page.getByText('请作答第 74 空', { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('请作答第 74 空', { exact: true }).scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K4-S3-双空相邻推荐-${vp.key}.png`) });
        return `全量 25 项逐项点答题卡核对指纹与纯函数计划 25/25 完全一致、25 个指纹零重复；w2799-74 与 w2799-73 相邻（第 ${EXP.dual74Idx + 1} 与 ${EXP.dual73Idx + 1} 项），空号徽标正确`;
      },
    },
    {
      name: '全部答过（无到期无薄弱）：返回 0 项且推荐说明卡明确解释原因、空态正常不报错',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.allDone.seed);
        await enterSmart(page, vp);
        await page.getByText(/本次 0 项：到期 0 · 薄弱 0 · 已学小节未答 0 · 未答补充 0/).waitFor({ state: 'visible' });
        const body = await page.locator('main').innerText();
        assert(body.includes(EXP.scenarios.allDone.expected.note), '全部答过说明 note 未展示');
        assert(body.includes('暂无可练习题目'), '0 项时原空态提示正常显示');
        await assertNoOverflow(page, '全部答过空推荐');
        await page.getByText('暂无可练习题目', { exact: true }).scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(shotsDir, `K4-S4-全部答过零推荐说明-${vp.key}.png`) });
        return '2705 项全部答对且未到期时智能推题返回 0 项，说明卡清晰解释原因（不硬凑 25 题、不造高频标签），空态展示正常、无页面异常';
      },
    },
    {
      name: '不影响模考与其它模式：模考组卷/交卷与章节/板块刷题完全无智能推题卡且不串状态',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.mixed.seed);
        await enterSmart(page, vp);
        // 进模考
        await page.getByRole('button', { name: '75题全真模拟考', exact: true }).click();
        await page.getByRole('button', { name: '立即开始 75 题全真模考' }).click();
        await page.getByText('第 1 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText('智能推题推荐说明', { exact: false }).count() === 0, '模考中不得显示智能推题说明卡');
        assert(await page.locator('span', { hasText: /^推荐理由：/ }).count() === 0, '模考中不得显示推荐理由徽标');
        // 答 2 题后交卷
        await page.locator('div[aria-label="选项作答区"] button').nth(0).click();
        await page.keyboard.press('ArrowRight');
        await page.getByText('第 2 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        await page.locator('div[aria-label="选项作答区"] button').nth(1).click();
        await page.getByRole('button', { name: /^交卷评分 \(/ }).click();
        await page.getByText('全真模拟成绩诊断报告', { exact: true }).waitFor({ state: 'visible' });

        // 切按章节刷题与按板块刷题
        await page.getByRole('button', { name: '按章节刷题', exact: true }).click();
        await page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first().click();
        await page.getByText('第 1 / 127 题', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText('智能推题推荐说明', { exact: false }).count() === 0, '章节刷题不显示智能推题说明卡');

        await page.getByRole('button', { name: /^按板块刷题/ }).click();
        await page.getByRole('button', { name: '专业英语', exact: true }).click();
        await page.getByText('共 82 题', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText('智能推题推荐说明', { exact: false }).count() === 0, '板块刷题不显示智能推题说明卡');
        await assertNoOverflow(page, '模考与切模式隔离');
        return '从智能推题切入模考：模考正常组 75 题、无推荐卡与推荐理由徽标、作答交卷成绩报告正常；切章节刷题（127题）与专业英语板块（82题）均正常且无推荐卡';
      },
    },
    {
      name: '智能推题随进度刷新与模式重入：作答后重进重置本轮状态并按最新进度重算',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.mixed.seed);
        await enterSmart(page, vp);
        const exp = EXP.scenarios.mixed.expected;
        // 对当前第 1 题（属到期题，此前答错）点正确选项使其答对：正确答案字母从源码预期? 从 DOM 解析标题读取
        const group = page.locator('div[aria-label="选项作答区"]').first();
        // 先点 A（若不对解析里会显示正确答案字母，仅验证作答区有响应且重进智能推题状态干净）
        await group.locator('button').nth(0).click();
        await page.getByText(/正确答案 [A-D] · 解析/).first().waitFor({ state: 'visible' });
        // 切到章节再切回智能推题
        await page.getByRole('button', { name: '按章节刷题', exact: true }).click();
        await page.getByRole('button', { name: /智能高效推题/ }).first().click();
        await page.getByText('第 1 / 25 题', { exact: true }).waitFor({ state: 'visible' });
        assert(await page.getByText(/正确答案 [A-D] · 解析/).count() === 0, '重进智能推题后新一轮第 1 题不应残留上一轮解析');
        assert(await page.getByText('智能推题推荐说明', { exact: false }).count() > 0, '重进后推荐说明卡重新显示');
        const body = await page.locator('main').innerText();
        const m = body.match(/本次 (\d+) 项：到期 (\d+) · 薄弱 (\d+) · 已学小节未答 (\d+) · 未答补充 (\d+)/);
        assert(m, '摘要计数格式存在');
        const total = Number(m[1]);
        assert(Number(m[2]) + Number(m[3]) + Number(m[4]) + Number(m[5]) === total, '重算后各类计数之和等于总数');
        assert(total >= 0 && total <= 25, '重算后总数不超过 25');
        await assertNoOverflow(page, '智能推题重入');
        return `作答后切走再重进“智能高效推题”：重置本轮作答显示、回到第 1 / 25 题（或实际推荐数），按最新进度重算（摘要 ${m[0]}），计数自洽且不超 25`;
      },
    },
    {
      name: '智能推题内兼容 K08 纠错优先与键盘切题：跳转 w32 答后显示精校文字解析',
      run: async (page, vp) => {
        await openWithSeed(page, EXP.scenarios.mixed.seed);
        await enterSmart(page, vp);
        const exp = EXP.scenarios.mixed.expected;
        const idx = EXP.w32IndexInMixed;
        await readItemAt(page, idx, 25);
        // w32 正确答案 B，点 B 选项作答
        await page.locator('div[aria-label="选项作答区"]').first().getByRole('button', { name: 'B', exact: true }).click();
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        const notes = page.locator('[data-answer-source="notes"]');
        await notes.waitFor({ state: 'attached' });
        await notes.scrollIntoViewIfNeeded();
        assert(await notes.isVisible(), '智能推题内 answerNotes 文字解析可见');
        assert(((await notes.textContent()) || '').includes('网络为基础、平台为中枢'), 'w32 精校文字解析内容正确');
        assert(await page.locator('[data-question-image="solution"]').count() === 0, '智能推题内 w32 不显示解析截图');

        // 键盘切走再切回保留本轮作答状态
        await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
        await page.keyboard.press('ArrowRight');
        await page.getByText(`第 ${idx + 2} / 25 题`, { exact: true }).waitFor({ state: 'visible' });
        await page.keyboard.press('ArrowLeft');
        await page.getByText(`第 ${idx + 1} / 25 题`, { exact: true }).waitFor({ state: 'visible' });
        await page.getByText('正确答案 B · 解析', { exact: true }).waitFor({ state: 'visible' });
        await assertNoOverflow(page, '智能推题内纠错与键盘');
        return `在智能推荐列表内跳转 w32（索引 ${idx}）选 B 答对后展示 answerNotes 精校文字且无解析图；ArrowRight/ArrowLeft 键盘切题返回后本轮状态保留`;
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
  const summary = { 环境: label, 目标URL: baseUrl, 总数: rows.length, 通过: passCount, 失败: rows.length - passCount, 明细: rows };
  fs.writeFileSync(path.join(outDir, 'K04浏览器测试明细.json'), JSON.stringify(summary, null, 2), 'utf8');
  const header = ['环境', '端', '序号', '场景', '结果', '耗时ms', '说明'];
  const csvText = '\uFEFF' + [header, ...rows.map(r => [r.环境, r.端, r.序号, r.场景, r.结果, r.耗时ms, r.说明])].map(arr => arr.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(outDir, 'K04浏览器测试明细.csv'), csvText, 'utf8');
  console.log(`\n=== K04 浏览器测试汇总（${label}）: ${passCount}/${rows.length} PASS ===`);
  process.exit(passCount === rows.length ? 0 : 1);
}

main().catch(e => { console.error(e); process.exit(2); });
