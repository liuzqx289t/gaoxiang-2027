#!/usr/bin/env node
/**
 * K09 多端界面适配体检脚本（可复跑，支持 --app 本地 dist 静态服务器 或 --url 线上站点）
 * 覆盖：五标签（首页/学习/刷题/素材/我的）及学习、刷题核心下钻视图（精讲正文、宽表题、专项复习弹层、矩阵、闪卡、作答解析、错题分组、模考未交卷）
 * 宽度：360 / 390 / 768 / 1366；模式：浅色 + 暗色
 * 指标：页面横向溢出、未被滚动容器收敛的越界元素、按钮互相遮挡、WCAG 文本对比度（支持 oklch/oklab/rgb）、窄屏小触控按钮、底部导航遮挡、精讲锚点被吸顶栏遮挡、正文排版规则（indent 比例与教材图零放大控件）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');

function parseArgs(argv) {
  const out = { app: '', url: '', label: '', out: '', edge: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--url') out.url = argv[++i];
    else if (argv[i] === '--label') out.label = argv[++i];
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else if (argv[i] === '--edge') out.edge = path.resolve(argv[++i]);
    else throw new Error('未知参数 ' + argv[i]);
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
  throw new Error('未找到 dist');
}
function findBrowserExe(explicit) {
  if (explicit) return explicit;
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const c = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('无浏览器可执行文件');
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
function startStaticServer(distDir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      try {
        let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        if (pathname.startsWith('/gaoxiang-2027/')) pathname = pathname.slice('/gaoxiang-2027'.length);
        if (pathname === '/' || pathname === '/gaoxiang-2027') pathname = '/index.html';
        const full = path.normalize(path.join(distDir, pathname));
        if (!fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}
function csvCell(v) { const s = String(v == null ? '' : v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }

// 注入到浏览器内运行的颜色解析 + WCAG 对比度计算（支持 rgb/rgba/#hex/oklab/oklch）
function pageColorHelpers() {
  function gammaToLinear(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function linearToGamma(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function clamp01(x) { return Math.min(1, Math.max(0, x)); }
  function parseCssColor(str) {
    if (!str) return null;
    str = String(str).trim().toLowerCase();
    if (str === 'transparent' || str === 'none') return [0, 0, 0, 0];
    if (str.startsWith('#')) {
      const h = str.slice(1);
      if (h.length === 3 || h.length === 4) {
        const r = parseInt(h[0] + h[0], 16), g = parseInt(h[1] + h[1], 16), b = parseInt(h[2] + h[2], 16);
        const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
        return [r, g, b, a];
      }
      const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      return [r, g, b, a];
    }
    if (str.startsWith('rgb')) {
      const m = str.match(/[\d.]+/g);
      if (!m || m.length < 3) return null;
      return [Number(m[0]), Number(m[1]), Number(m[2]), m.length >= 4 ? Number(m[3]) : 1];
    }
    if (str.startsWith('oklch') || str.startsWith('oklab')) {
      // 提取数字与角度（oklch 第三参数为角度 deg 或数字，CSS 默认 deg）
      const isLch = str.startsWith('oklch');
      const body = str.slice(str.indexOf('(') + 1, str.lastIndexOf(')'));
      const parts = body.split(/[\s,/]+/).filter(Boolean);
      let L = parseFloat(parts[0]); if (parts[0].includes('%')) L = L / 100;
      if (isLch) {
        const C = parseFloat(parts[1]);
        let H = parseFloat(parts[2]);
        if (parts[2] && parts[2].endsWith('rad')) H = H * 180 / Math.PI;
        else if (parts[2] && parts[2].endsWith('turn')) H = H * 360;
        const hr = H * Math.PI / 180;
        const a = C * Math.cos(hr), b = C * Math.sin(hr);
        return oklabToRgbA(L, a, b, parts[3] !== undefined ? parseFloat(parts[3]) : 1);
      } else {
        return oklabToRgbA(L, parseFloat(parts[1]), parseFloat(parts[2]), parts[3] !== undefined ? parseFloat(parts[3]) : 1);
      }
    }
    return null;
  }
  function oklabToRgbA(L, a, b, alpha) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    return [Math.round(clamp01(linearToGamma(clamp01(r))) * 255), Math.round(clamp01(linearToGamma(clamp01(g))) * 255), Math.round(clamp01(linearToGamma(clamp01(bl))) * 255), alpha];
  }
  function over(fg, bg) {
    // fg 带 alpha 叠到不透明 bg 上
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a)];
  }
  function effectiveBg(el) {
    // 从 el 往上收集所有非透明背景，依次叠加，最底层垫白（或根 body 深色）
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      const c = parseCssColor(cs.backgroundColor);
      if (c && c[3] > 0.001) {
        layers.push(c);
        if (c[3] >= 0.999) break;
      }
      cur = cur.parentElement;
    }
    let base = [255, 255, 255, 1];
    // layers 是从上到下，需从下往上叠
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      base = [layer[0] * layer[3] + base[0] * (1 - layer[3]), layer[1] * layer[3] + base[1] * (1 - layer[3]), layer[2] * layer[3] + base[2] * (1 - layer[3]), 1];
    }
    return base;
  }
  function relLum(r, g, b) {
    return 0.2126 * gammaToLinear(r / 255) + 0.7152 * gammaToLinear(g / 255) + 0.0722 * gammaToLinear(b / 255);
  }
  function contrastRatio(el) {
    const cs = getComputedStyle(el);
    let fg = parseCssColor(cs.color);
    if (!fg) return 21;
    let bg = effectiveBg(el);
    if (fg[3] < 0.999) fg = [...over(fg, bg), 1];
    const l1 = relLum(fg[0], fg[1], fg[2]);
    const l2 = relLum(bg[0], bg[1], bg[2]);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  window.__k09Color = { contrastRatio, parseCssColor };
}

function domAudit(opts) {
  const { contrastRatio } = window.__k09Color;
  const iw = window.innerWidth;
  // 计算与视口及所有 overflow 裁剪祖先相交后的真实可见矩形；无有效可见面积返回 null
  const visibleRect = (el) => {
    if (!el || el.nodeType !== 1) return null;
    let cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.contentVisibility === 'hidden') return null;
    if (parseFloat(cs.opacity || '1') < 0.4) return null;
    const face = el.closest('.flashcard-face');
    if (face) {
      const inner = face.closest('.flashcard-inner');
      const flipped = !!(inner && inner.classList.contains('is-flipped'));
      const isBack = face.classList.contains('flashcard-back');
      if (isBack !== flipped) return null;
    }
    let l = Math.max(0, -1e6), r = Math.min(iw, 1e6), t = 0, b = window.innerHeight;
    const full = el.getBoundingClientRect();
    l = Math.max(l, full.left); r = Math.min(r, full.right);
    t = Math.max(t, full.top); b = Math.min(b, full.bottom);
    if (r - l <= 2 || b - t <= 2) return null;
    let p = el.parentElement;
    while (p && p !== document.documentElement) {
      const ps = getComputedStyle(p);
      if (ps.contentVisibility === 'hidden' || ps.display === 'none') return null;
      const ov = (ps.overflowY + ' ' + ps.overflowX);
      if (/auto|scroll|hidden|clip/.test(ov)) {
        const pr = p.getBoundingClientRect();
        if (pr.width > 0 && pr.height > 0) {
          l = Math.max(l, pr.left); r = Math.min(r, pr.right);
          t = Math.max(t, pr.top); b = Math.min(b, pr.bottom);
          if (r - l <= 2 || b - t <= 2) return null;
        }
      }
      p = p.parentElement;
    }
    return { left: l, right: r, top: t, bottom: b, width: r - l, height: b - t };
  };
  const isVisible = (el) => visibleRect(el) !== null;
  const inDialogClosed = (el) => {
    const d = el.closest('dialog');
    return d && !d.open;
  };
  // 若存在打开的模态框，仅审模态框内部（背景被 ::backdrop 遮罩且 inert，不参与同层对比/重叠）
  const openDialog = Array.from(document.querySelectorAll('dialog')).find(d => d.open) || null;
  const scopeRoot = openDialog || document;
  const shortDesc = (el) => {
    const tag = el.tagName.toLowerCase();
    const cls = String(el.className || '').split(/\s+/).filter(Boolean).slice(0, 5).join('.');
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    return `${tag}.${cls}${txt ? ' "' + txt + '"' : ''}`;
  };

  // 1. 页面级横向溢出 + 未被滚动容器收敛的越界元素
  const pageOverflowPx = Math.max(0, document.documentElement.scrollWidth - iw);
  const all = Array.from(openDialog ? scopeRoot.querySelectorAll('*') : document.querySelectorAll('main *, header *')).filter(el => !inDialogClosed(el) && isVisible(el));
  const insideGoodScrollBox = (el) => {
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const cs = getComputedStyle(p);
      const ox = cs.overflowX;
      if (ox === 'auto' || ox === 'scroll') {
        const r = p.getBoundingClientRect();
        if (r.right <= iw + 1 && r.left >= -1) return true;
      }
      p = p.parentElement;
    }
    return false;
  };
  const outCandidates = [];
  for (const el of all) {
    if (el.tagName === 'HTML' || el.tagName === 'BODY') continue;
    const r = el.getBoundingClientRect();
    if (r.right > iw + 1 || r.left < -1) {
      if (!insideGoodScrollBox(el)) outCandidates.push(el);
    }
  }
  const outSet = new Set(outCandidates);
  const topOut = outCandidates.filter(el => {
    let p = el.parentElement;
    while (p) { if (outSet.has(p)) return false; p = p.parentElement; }
    return true;
  });
  const unclippedSamples = topOut.slice(0, 6).map(el => {
    const r = el.getBoundingClientRect();
    return `${shortDesc(el)} [left=${Math.round(r.left)}, right=${Math.round(r.right)}]`;
  });

  // 2. 可见按钮两两重叠（互不包含且交集 > 16px²）
  const buttons = Array.from(openDialog ? scopeRoot.querySelectorAll('button, a[href]') : document.querySelectorAll('main button, main a[href]')).filter(el => !inDialogClosed(el) && isVisible(el) && !el.disabled);
  const rects = buttons.map(el => ({ el, r: el.getBoundingClientRect() }));
  let overlapCount = 0;
  const overlapSamples = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const A = rects[i], B = rects[j];
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const w = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left);
      const h = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
      if (w > 4 && h > 4 && w * h > 24) {
        overlapCount++;
        if (overlapSamples.length < 5) overlapSamples.push(`${shortDesc(A.el)} ↔ ${shortDesc(B.el)}`);
      }
    }
  }

  // 3. WCAG 文本对比度（叶子文本元素 + 只含 inline 简单标签的块文本）
  const textSel = 'p, span, a, button, th, td, summary, h1, h2, h3, h4, b, strong, label';
  const textScope = openDialog || document.querySelector('main') || document.body;
  const textEls = Array.from(textScope.querySelectorAll(textSel)).filter(el => !inDialogClosed(el) && isVisible(el));
  // 只取“最深层”文本元素，避免父容器重复统计：若存在子元素同样非空文本且覆盖其全部文本则跳过纯包装元素（button 保留因按钮内常包 span）
  const leafTexts = textEls.filter(el => {
    if (el.tagName === 'BUTTON' || el.tagName === 'SUMMARY') return true;
    const kids = Array.from(el.children).filter(k => isVisible(k) && (k.textContent || '').trim());
    if (!kids.length) return true;
    return false;
  });
  let lowContrastCount = 0;
  const seenPair = new Map();
  for (const el of leafTexts) {
    if (el.closest('[disabled],[aria-disabled="true"]')) continue;
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize) || 16;
    const fw = parseInt(cs.fontWeight, 10) || 400;
    const minRatio = (fs >= 24 || (fs >= 18.66 && fw >= 700)) ? 3.0 : 4.5;
    const ratio = contrastRatio(el);
    if (ratio < minRatio - 0.01) {
      lowContrastCount++;
      const fgC = window.__k09Color.parseCssColor(cs.color);
      const key = (fgC ? fgC.map(x => Math.round(x)).join(',') : cs.color) + '|' + Math.round(ratio * 100) + '|' + el.tagName + '|' + String(el.className).slice(0, 30);
      if (!seenPair.has(key)) seenPair.set(key, `${ratio.toFixed(2)}:1 ${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} "${t.slice(0, 20)}"`);
    }
  }

  // 4. 窄屏小触控按钮（宽或高 < 32px 的非装饰可见按钮）
  let smallButtons = 0;
  if (iw < 768) {
    for (const { el, r } of rects) {
      if ((r.height < 32 || r.width < 32) && !el.closest('nav.fixed')) smallButtons++;
    }
  }

  // 5. 底部固定导航遮挡检查（滚到底部后测 main 内最后一个可交互按钮是否被底部导航盖住）
  const savedY = window.scrollY;
  let bottomNavOccluded = false;
  const bottomNav = document.querySelector('nav.fixed');
  if (bottomNav && getComputedStyle(bottomNav).display !== 'none' && bottomNav.getBoundingClientRect().height > 10) {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    const bnRect = bottomNav.getBoundingClientRect();
    const mainBtns = Array.from(document.querySelectorAll('main button')).filter(el => !inDialogClosed(el) && isVisible(el));
    const lastBtn = mainBtns[mainBtns.length - 1];
    if (lastBtn) {
      const lr = lastBtn.getBoundingClientRect();
      bottomNavOccluded = lr.bottom > bnRect.top + 2;
    }
    window.scrollTo({ top: savedY, behavior: 'instant' });
  }

  // 6. 正文排版规则指标
  const indentEls = Array.from(document.querySelectorAll('main [class*="indent-"]')).filter(el => isVisible(el));
  const indentRatios = indentEls.slice(0, 6).map(el => {
    const cs = getComputedStyle(el);
    const ti = parseFloat(cs.textIndent) || 0, fs = parseFloat(cs.fontSize) || 16;
    return +(ti / fs).toFixed(3);
  });
  // 教材图组件 figure[data-book]：不得含放大按钮/弹窗/“点击放大”字样；非 figure 的 img 检查是否在 [data-question-image]（题库图允许缩放）
  let bookFigureViolations = 0;
  for (const fig of Array.from(document.querySelectorAll('figure[data-book]'))) {
    if (fig.querySelector('button')) bookFigureViolations++;
    if ((fig.textContent || '').includes('点击放大')) bookFigureViolations++;
  }

  return {
    pageOverflowPx,
    unclippedCount: topOut.length,
    unclippedSamples,
    overlapButtonPairs: overlapCount,
    overlapSamples,
    lowContrastCount,
    lowContrastSamples: Array.from(seenPair.values()).slice(0, 8),
    smallButtons,
    bottomNavOccluded,
    bodyIndentCount: indentEls.length,
    bodyIndentRatios: indentRatios,
    bodyIndentOk: indentRatios.every(r => Math.abs(r - 2) < 0.02),
    bookFigureViolations,
  };
}

async function main() {
  const args = parseArgs(process.argv);
  const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
  const exe = findBrowserExe(args.edge);
  let serverHandle = null, baseUrl = args.url;
  if (!baseUrl) {
    const appDir = findAppDir(args.app);
    serverHandle = await startStaticServer(path.join(appDir, 'dist'));
    baseUrl = `http://127.0.0.1:${serverHandle.port}/gaoxiang-2027/`;
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';
  const label = args.label || (args.url ? '线上站点' : '本地dist');
  const outDir = args.out || path.join(os.tmpdir(), 'k09-audit');
  fs.mkdirSync(outDir, { recursive: true });
  const shotsDir = path.join(outDir, 'screenshots');
  fs.mkdirSync(shotsDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  const widths = [
    { w: 360, h: 780, isMobile: true, hasTouch: true, label: '360px窄屏' },
    { w: 390, h: 844, isMobile: true, hasTouch: true, label: '390px手机' },
    { w: 768, h: 1024, isMobile: false, hasTouch: true, label: '768px平板' },
    { w: 1366, h: 900, isMobile: false, hasTouch: false, label: '1366px桌面' },
  ];

  async function goMainTab(page, tabLabel, width) {
    const sel = width >= 768 ? 'header nav button' : 'nav.fixed button';
    await page.locator(sel).filter({ hasText: tabLabel }).first().click({ timeout: 15000 });
    await page.waitForTimeout(180);
  }

  async function auditOne(page, vp, modeName, viewId, viewTitle, tabName, opts = {}) {
    await page.waitForTimeout(220);
    const metrics = await page.evaluate(({ hSrc, aSrc, optsIn }) => {
      if (typeof window.__k09Color === 'undefined') {
        const hf = (0, eval)('(' + hSrc + ')');
        hf();
      }
      if (typeof window.__k09DomAudit === 'undefined') {
        window.__k09DomAudit = (0, eval)('(' + aSrc + ')');
      }
      const out = window.__k09DomAudit(optsIn);
      let anchorOccluded = false, anchorTop = null, headerBottom = null;
      if (optsIn && optsIn.checkAnchor) {
        const target = document.querySelector('div[data-guide]');
        const hdr = document.querySelector('header');
        if (target && hdr) {
          target.scrollIntoView({ behavior: 'instant' });
          const tr = target.getBoundingClientRect(), hr = hdr.getBoundingClientRect();
          anchorTop = Math.round(tr.top * 10) / 10;
          headerBottom = Math.round(hr.bottom * 10) / 10;
          anchorOccluded = tr.top < hr.bottom - 1;
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }
      return { ...out, anchorOccluded, anchorTop, headerBottom };
    }, { hSrc: pageColorHelpers.toString(), aSrc: domAudit.toString(), optsIn: opts || {} });
    return { viewId, viewTitle, tabName, ...metrics };
  }

  const allRows = [];
  const tabsOrder = ['首页', '学习', '刷题', '素材', '我的'];

  for (const vp of widths) {
    for (const dark of [false, true]) {
      const modeName = dark ? '暗色' : '浅色';
      const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, serviceWorkers: 'block', locale: 'zh-CN' });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(String(e.message || e)));

      await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
      const isDarkNow = await page.evaluate(() => !!document.querySelector('div.dark'));
      if (isDarkNow !== dark) {
        await page.locator('button[title="切换夜间模式"], button[title="切换浅色模式"]').first().click();
        await page.waitForFunction(d => !!document.querySelector('div.dark') === d, dark, { timeout: 5000 });
      }

      // 12 个视图（覆盖五标签 + 下钻页面）
      const steps = [
        { id: 'V01', title: '五标签-首页（只读：含Codex K07未释放文件）', tab: '首页', fn: async () => { await goMainTab(page, '首页', vp.w); } },
        {
          id: 'V02', title: '学习-第1章精讲（正文缩进/教材图/考点/概念表/内嵌练习）', tab: '学习', opts: { checkAnchor: true },
          fn: async () => {
            await goMainTab(page, '学习', vp.w);
            await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible' });
            await page.evaluate(() => window.scrollTo(0, 0));
          },
          beforeAudit: async (p) => { await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; })); },
        },
        {
          id: 'V03', title: '学习-9.6宽表题精讲与内嵌宽表格题', tab: '学习',
          fn: async () => {
            await goMainTab(page, '首页', vp.w);
            await page.locator('input[aria-label="全局搜索"]').fill('9.6 · 创建 WBS');
            await page.getByRole('button', { name: '9.6 · 创建 WBS', exact: true }).first().click();
            const sec = page.locator('section[aria-label="本节习题"]');
            await sec.locator('select[aria-label="跳至习题"]').waitFor({ state: 'attached', timeout: 15000 });
            await pWaitOpt(page);
            async function pWaitOpt(pg) { await pg.waitForFunction(() => { const s = document.querySelector('select[aria-label="跳至习题"]'); return s && s.options.length >= 16; }, null, { timeout: 15000 }); }
            await sec.locator('select[aria-label="跳至习题"]').selectOption({ value: '15' });
            await page.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; }));
            await sec.scrollIntoViewIfNeeded();
          },
        },
        {
          id: 'V04', title: '学习-专项复习弹层（展开首个专项详情）', tab: '学习',
          fn: async () => {
            await page.getByRole('button', { name: '专项复习', exact: true }).first().click();
            const dlg = page.locator('dialog[aria-label="专项复习"]');
            await page.waitForFunction(() => { const d = document.querySelector('dialog[aria-label="专项复习"]'); return d && d.open; }, null, { timeout: 10000 });
            await dlg.locator('.overflow-y-auto button').first().click();
          },
        },
        {
          id: 'V05', title: '学习-49过程矩阵与绩效域 MemoryView', tab: '学习',
          fn: async () => {
            await page.getByRole('button', { name: '关闭专项复习' }).click();
            await page.waitForFunction(() => { const d = document.querySelector('dialog[aria-label="专项复习"]'); return !d; }, null, { timeout: 8000 });
            await goMainTab(page, '学习', vp.w);
            await page.getByRole('button', { name: '49过程矩阵 · 八大绩效域 · 12原则', exact: true }).click();
            await page.waitForTimeout(350);
          },
        },
        { id: 'V06', title: '刷题-智能推题（说明卡与推荐理由徽标）', tab: '刷题', fn: async () => { await goMainTab(page, '刷题', vp.w); await page.getByRole('button', { name: /智能高效推题/ }).first().click(); await page.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ state: 'visible' }); } },
        {
          id: 'V07', title: '刷题-按章节作答后解析与答题卡（第9章前两题）', tab: '刷题',
          fn: async () => {
            await page.getByRole('button', { name: '按章节刷题', exact: true }).click();
            await page.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first().click();
            await page.getByText('第 1 / 127 题', { exact: true }).waitFor({ state: 'visible' });
            // 第 1 题 w990 答案 B 答对；第 2 题 w991 答案 A 故意答错（点 C）保证错题本有内容
            const g = page.locator('div[aria-label="选项作答区"]').first();
            await g.getByRole('button', { name: 'B', exact: true }).click();
            await page.getByRole('button', { name: '下一题 →', exact: true }).click();
            await g.getByRole('button', { name: 'C', exact: true }).click();
            await page.getByText('正确答案 A · 解析', { exact: true }).waitFor({ state: 'visible' });
            await g.scrollIntoViewIfNeeded();
          },
        },
        {
          id: 'V08', title: '刷题-错题分组面板（含已答错题列表）', tab: '刷题',
          fn: async () => {
            await page.locator('button').filter({ hasText: /^错题本 \(\d+\)$/ }).first().click();
            await page.locator('section[aria-label="错题与间隔复习分组"]').waitFor({ state: 'visible' });
            await page.evaluate(() => window.scrollTo(0, 0));
          },
        },
        {
          id: 'V09', title: '刷题-75题模考未交卷态（隐藏答案模式）', tab: '刷题',
          fn: async () => {
            await page.getByRole('button', { name: '75题全真模拟考', exact: true }).click();
            await page.getByRole('button', { name: '立即开始 75 题全真模考' }).click();
            await page.getByText('第 1 / 75 题', { exact: true }).waitFor({ state: 'visible' });
            await page.locator('div[aria-label="选项作答区"]').first().locator('button').first().click();
          },
        },
        {
          id: 'V10', title: '刷题-高频记忆闪卡（MemoryView 闪卡子标签）', tab: '刷题',
          fn: async () => {
            await page.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().click();
            await page.getByRole('button', { name: '下一张' }).first().waitFor({ state: 'visible', timeout: 10000 });
          },
        },
        { id: 'V11', title: '五标签-素材（只读：Project 在 Codex K07 范围 StudyTools.tsx）', tab: '素材', fn: async () => { await goMainTab(page, '素材', vp.w); } },
        { id: 'V12', title: '五标签-我的（只读：Profile 在 Codex K07 范围 StudyTools.tsx，展开折叠块）', tab: '我的', fn: async () => { await goMainTab(page, '我的', vp.w); await page.getByText('我的学习', { exact: true }).waitFor({ state: 'visible' }); }, beforeAudit: async (p) => { await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; })); } },
      ];

      for (const s of steps) {
        let row;
        try {
          await s.fn();
          if (s.beforeAudit) await s.beforeAudit(page);
          const m = await auditOne(page, vp, modeName, s.id, s.title, s.tab, s.opts || {});
          row = { 宽度: vp.w, 宽度标签: vp.label, 模式: modeName, 主标签: s.tab, 视图ID: s.id, 视图: s.title, ...m, pageErrors: pageErrors.length };
        } catch (e) {
          row = { 宽度: vp.w, 宽度标签: vp.label, 模式: modeName, 主标签: s.tab, 视图ID: s.id, 视图: s.title, error: String(e.message || e).slice(0, 300), pageErrors: pageErrors.length };
        }
        allRows.push(row);
        // 对有问题页面在窄屏 360 浅色或暗色截图留证（仅关键视图，控制数量）
        if (!row.error && ((row.pageOverflowPx > 0 || row.lowContrastCount > 0) && (s.id === 'V02' || s.id === 'V04' || s.id === 'V06' || s.id === 'V08'))) {
          const fn = `${args.label && args.label.includes('后') ? 'after' : 'before'}-${vp.w}-${modeName}-${s.id}.png`;
          try { await page.screenshot({ path: path.join(shotsDir, fn), fullPage: false }); } catch (_) {}
        }
      }
      await context.close();
      const passErr = allRows.filter(r => r.宽度 === vp.w && r.模式 === modeName && !r.error).length;
      console.log(`完成 ${vp.label} ${modeName}: 视图成功 ${passErr}/12, 累计 pageErrors=${pageErrors.length}`);
    }
  }

  await browser.close();
  if (serverHandle) serverHandle.server.close();

  fs.writeFileSync(path.join(outDir, 'audit-detail.json'), JSON.stringify({ 环境: label, 目标: baseUrl, 状态数: allRows.length, 明细: allRows }, null, 2), 'utf8');
  const cols = ['宽度', '模式', '主标签', '视图ID', '视图', 'pageOverflowPx', 'unclippedCount', 'overlapButtonPairs', 'lowContrastCount', 'smallButtons', 'bottomNavOccluded', 'anchorOccluded', 'bodyIndentCount', 'bodyIndentOk', 'bookFigureViolations', 'error'];
  const csv = '\uFEFF' + [cols, ...allRows.map(r => cols.map(c => r[c]))].map(a => a.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(outDir, 'audit-summary.csv'), csv, 'utf8');

  // 聚合统计（按文件归属分组：已释放 vs Codex K07 未释放）
  const valid = allRows.filter(r => !r.error);
  const sumOf = (arr, k) => arr.reduce((s, r) => s + (typeof r[k] === 'number' ? r[k] : 0), 0);
  const summary = {
    环境: label,
    目标: baseUrl,
    总状态数: allRows.length,
    错误状态数: allRows.length - valid.length,
    有页面横向溢出状态数: valid.filter(r => r.pageOverflowPx > 0).length,
    有未收敛越界元素状态数: valid.filter(r => r.unclippedCount > 0).length,
    未收敛越界元素总数: sumOf(valid, 'unclippedCount'),
    按钮重叠对总数: sumOf(valid, 'overlapButtonPairs'),
    低对比文本总出现次数: sumOf(valid, 'lowContrastCount'),
    有低对比文本状态数: valid.filter(r => r.lowContrastCount > 0).length,
    底部导航遮挡状态数: valid.filter(r => r.bottomNavOccluded).length,
    锚点被吸顶遮挡次数: valid.filter(r => r.anchorOccluded).length,
    正文缩进非2em状态数: valid.filter(r => r.bodyIndentCount > 0 && !r.bodyIndentOk).length,
    教材图放大违规总数: sumOf(valid, 'bookFigureViolations'),
    窄屏小按钮总数参考: sumOf(valid.filter(r => r.宽度 < 768), 'smallButtons'),
  };
  fs.writeFileSync(path.join(outDir, 'audit-total.json'), JSON.stringify({ summary, allRows }, null, 2), 'utf8');
  console.log('AUDIT SUMMARY:', JSON.stringify(summary, null, 2));
  // 打印问题聚类 TOP（未收敛越界样本与低对比样本、横向溢出视图）
  const topOverflowViews = valid.filter(r => r.pageOverflowPx > 0 || r.unclippedCount > 0).slice(0, 25).map(r => `${r.宽度}${r.模式} ${r.视图ID} ${r.视图} overflowPx=${r.pageOverflowPx} unclipped=${r.unclippedCount} 样本=${r.unclippedSamples.join(' || ')}`);
  console.log('=== Overflow states sample ===\n' + topOverflowViews.join('\n'));
  const lowCMap = new Map();
  for (const r of valid) for (const s of (r.lowContrastSamples || [])) lowCMap.set(s, (lowCMap.get(s) || 0) + 1);
  console.log('=== Low contrast distinct samples (count>=1) ===\n' + Array.from(lowCMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 35).map(([s, c]) => c + 'x ' + s).join('\n'));
}

main().catch(e => { console.error(e.stack || e); process.exit(1); });
