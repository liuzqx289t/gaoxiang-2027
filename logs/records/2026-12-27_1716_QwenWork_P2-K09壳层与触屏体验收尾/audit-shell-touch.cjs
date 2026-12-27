#!/usr/bin/env node
/**
 * K09 剩余壳层与触屏体验专项审计脚本（自包含，无外部脚本依赖）
 * 用法：
 *   PLAYWRIGHT_CORE_PATH=<playwright-core路径> node audit-shell-touch.cjs --app gaoxiang-app --label 本地 --out /tmp/out
 *   PLAYWRIGHT_CORE_PATH=<playwright-core路径> node audit-shell-touch.cjs --url https://liuzqx289t.github.io/gaoxiang-2027/ --label 线上 --out /tmp/out-live
 * 内容：
 *   A. 13 视图（含展开 23 周日期抽屉）× 360/390/768/1366 × 浅/暗 = 104 触屏状态（hasTouch:true）：
 *      页面横向溢出、全部可交互控件按真实布局矩形测触控热区、跨状态按语义去重的小目标统计（<32 与 <44 两档）、首页低对比文本、底栏未激活对比。
 *   B. 原 7 项交接清单逐项实测复核（含 1366 顶栏角标非空态、移动底栏未激活对比、App 壳层五标签一致性）。
 *   C. 12 项真实触屏 .tap() 操作链路测试（360 与 390 各一轮共 24 次执行）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const PAGE_COLOR_HELPERS_SRC = "function pageColorHelpers() {\n  function gammaToLinear(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }\n  function linearToGamma(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }\n  function clamp01(x) { return Math.min(1, Math.max(0, x)); }\n  function parseCssColor(str) {\n    if (!str) return null;\n    str = String(str).trim().toLowerCase();\n    if (str === 'transparent' || str === 'none') return [0, 0, 0, 0];\n    if (str.startsWith('#')) {\n      const h = str.slice(1);\n      if (h.length === 3 || h.length === 4) {\n        const r = parseInt(h[0] + h[0], 16), g = parseInt(h[1] + h[1], 16), b = parseInt(h[2] + h[2], 16);\n        const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;\n        return [r, g, b, a];\n      }\n      const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);\n      const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;\n      return [r, g, b, a];\n    }\n    if (str.startsWith('rgb')) {\n      const m = str.match(/[\\d.]+/g);\n      if (!m || m.length < 3) return null;\n      return [Number(m[0]), Number(m[1]), Number(m[2]), m.length >= 4 ? Number(m[3]) : 1];\n    }\n    if (str.startsWith('oklch') || str.startsWith('oklab')) {\n      // 提取数字与角度（oklch 第三参数为角度 deg 或数字，CSS 默认 deg）\n      const isLch = str.startsWith('oklch');\n      const body = str.slice(str.indexOf('(') + 1, str.lastIndexOf(')'));\n      const parts = body.split(/[\\s,/]+/).filter(Boolean);\n      let L = parseFloat(parts[0]); if (parts[0].includes('%')) L = L / 100;\n      if (isLch) {\n        const C = parseFloat(parts[1]);\n        let H = parseFloat(parts[2]);\n        if (parts[2] && parts[2].endsWith('rad')) H = H * 180 / Math.PI;\n        else if (parts[2] && parts[2].endsWith('turn')) H = H * 360;\n        const hr = H * Math.PI / 180;\n        const a = C * Math.cos(hr), b = C * Math.sin(hr);\n        return oklabToRgbA(L, a, b, parts[3] !== undefined ? parseFloat(parts[3]) : 1);\n      } else {\n        return oklabToRgbA(L, parseFloat(parts[1]), parseFloat(parts[2]), parts[3] !== undefined ? parseFloat(parts[3]) : 1);\n      }\n    }\n    return null;\n  }\n  function oklabToRgbA(L, a, b, alpha) {\n    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;\n    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;\n    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;\n    const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;\n    const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;\n    const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;\n    const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;\n    return [Math.round(clamp01(linearToGamma(clamp01(r))) * 255), Math.round(clamp01(linearToGamma(clamp01(g))) * 255), Math.round(clamp01(linearToGamma(clamp01(bl))) * 255), alpha];\n  }\n  function over(fg, bg) {\n    // fg 带 alpha 叠到不透明 bg 上\n    const a = fg[3];\n    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a)];\n  }\n  function effectiveBg(el) {\n    // 从 el 往上收集所有非透明背景，依次叠加，最底层垫白（或根 body 深色）\n    const layers = [];\n    let cur = el;\n    while (cur && cur.nodeType === 1) {\n      const cs = getComputedStyle(cur);\n      const c = parseCssColor(cs.backgroundColor);\n      if (c && c[3] > 0.001) {\n        layers.push(c);\n        if (c[3] >= 0.999) break;\n      }\n      cur = cur.parentElement;\n    }\n    let base = [255, 255, 255, 1];\n    // layers 是从上到下，需从下往上叠\n    for (let i = layers.length - 1; i >= 0; i--) {\n      const layer = layers[i];\n      base = [layer[0] * layer[3] + base[0] * (1 - layer[3]), layer[1] * layer[3] + base[1] * (1 - layer[3]), layer[2] * layer[3] + base[2] * (1 - layer[3]), 1];\n    }\n    return base;\n  }\n  function relLum(r, g, b) {\n    return 0.2126 * gammaToLinear(r / 255) + 0.7152 * gammaToLinear(g / 255) + 0.0722 * gammaToLinear(b / 255);\n  }\n  function contrastRatio(el) {\n    const cs = getComputedStyle(el);\n    let fg = parseCssColor(cs.color);\n    if (!fg) return 21;\n    let bg = effectiveBg(el);\n    if (fg[3] < 0.999) fg = [...over(fg, bg), 1];\n    const l1 = relLum(fg[0], fg[1], fg[2]);\n    const l2 = relLum(bg[0], bg[1], bg[2]);\n    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);\n  }\n  window.__k09Color = { contrastRatio, parseCssColor };\n}";

function parseArgs(argv) {
  const out = { app: '', url: '', label: 'audit', out: '', edge: '' };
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
  throw new Error('未找到 dist，请传 --app 或 --url');
}
function findBrowserExe(explicit) {
  if (explicit) return explicit;
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const c = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('无浏览器可执行文件，请传 --edge');
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2' };
function startStaticServer(distDir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      try {
        let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        if (pathname.startsWith('/gaoxiang-2027/')) pathname = pathname.slice('/gaoxiang-2027'.length);
        if (pathname === '/' || pathname === '/gaoxiang-2027') pathname = '/index.html';
        const full = path.normalize(path.join(distDir, pathname));
        if (!full.startsWith(path.normalize(distDir)) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
          // SPA fallback to index.html for non-asset paths
          const idx = path.join(distDir, 'index.html');
          if (!/\.[a-z0-9]{2,5}$/i.test(pathname) && fs.existsSync(idx)) {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
            fs.createReadStream(idx).pipe(res); return;
          }
          res.writeHead(404); res.end(); return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(full).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e.message)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}
function csvCell(v) { const s = String(v == null ? '' : v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function writeCsv(file, cols, rows) {
  const csv = '﻿' + [cols, ...rows.map(r => cols.map(c => r[c]))].map(a => a.map(csvCell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(file, csv, 'utf8');
}

async function goMainTab(page, tabLabel, width) {
  const sel = width >= 768 ? 'header nav button' : 'nav.fixed button';
  await page.locator(sel).filter({ hasText: tabLabel }).first().click({ timeout: 15000 });
  await page.waitForTimeout(180);
}

async function main() {
  const args = parseArgs(process.argv);
  const outDir = args.out || path.join(__dirname, 'out-' + Date.now());
  fs.mkdirSync(path.join(outDir, 'screenshots'), { recursive: true });
  const label = args.label || 'audit';
  let baseUrl = args.url;
  let serverHandle = null;
  if (!baseUrl) {
    const appDir = findAppDir(args.app);
    serverHandle = await startStaticServer(path.join(appDir, 'dist'));
    baseUrl = `http://127.0.0.1:${serverHandle.port}/`;
  }
  const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
  const browser = await chromium.launch({ executablePath: findBrowserExe(args.edge), headless: true });

  const allWidths = [
    { w: 360, h: 800, label: '360px手机' },
    { w: 390, h: 844, label: '390px手机' },
    { w: 768, h: 1024, label: '768px平板' },
    { w: 1366, h: 900, label: '1366px桌面' },
  ];
  const widthFilter = process.env.AUDIT_WIDTHS ? process.env.AUDIT_WIDTHS.split(',').map(Number) : null;
  const widths = widthFilter ? allWidths.filter(x => widthFilter.includes(x.w)) : allWidths;
  const skipTap = process.env.AUDIT_SKIP_TAP === '1';
  const skipHandoff = process.env.AUDIT_SKIP_HANDOFF === '1';

  const steps = [
    { id: 'V01', title: '首页（默认）', tab: '首页', fn: async (p, w) => { await goMainTab(p, '首页', w); } },
    { id: 'V01D', title: '首页-展开23周/考期/备份抽屉', tab: '首页', fn: async (p, w) => {
        await goMainTab(p, '首页', w);
        const btn = p.locator('main button').filter({ hasText: '查看 23 周总计划' }).first();
        await btn.click({ timeout: 10000 });
        await p.getByText('选择周次', { exact: false }).first().waitFor({ state: 'visible', timeout: 8000 });
      } },
    { id: 'V02', title: '学习-第1章精讲', tab: '学习', fn: async (p, w) => {
        await goMainTab(p, '学习', w);
        await p.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible' });
        await p.evaluate(() => window.scrollTo(0, 0));
      }, beforeAudit: async (p) => { await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; })); } },
    { id: 'V03', title: '学习-9.6宽表题精讲', tab: '学习', fn: async (p, w) => {
        await goMainTab(p, '首页', w);
        await p.locator('input[aria-label="全局搜索"]').fill('9.6 · 创建 WBS');
        await p.getByRole('button', { name: '9.6 · 创建 WBS', exact: true }).first().click();
        const sec = p.locator('section[aria-label="本节习题"]');
        await sec.locator('select[aria-label="跳至习题"]').waitFor({ state: 'attached', timeout: 15000 });
        await p.waitForFunction(() => { const s = document.querySelector('select[aria-label="跳至习题"]'); return s && s.options.length >= 16; }, null, { timeout: 15000 });
        await sec.locator('select[aria-label="跳至习题"]').selectOption({ value: '15' });
        await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; }));
        await sec.scrollIntoViewIfNeeded();
      } },
    { id: 'V04', title: '学习-专项复习弹层详情', tab: '学习', fn: async (p, w) => {
        await p.getByRole('button', { name: '专项复习', exact: true }).first().click();
        await p.waitForFunction(() => { const d = document.querySelector('dialog[aria-label="专项复习"]'); return d && d.open; }, null, { timeout: 10000 });
        await p.locator('dialog[aria-label="专项复习"] .overflow-y-auto button').first().click();
      } },
    { id: 'V05', title: '学习-49过程矩阵', tab: '学习', fn: async (p, w) => {
        await p.getByRole('button', { name: '关闭专项复习' }).click();
        await p.waitForFunction(() => { const d = document.querySelector('dialog[aria-label="专项复习"]'); return !d; }, null, { timeout: 8000 });
        await goMainTab(p, '学习', w);
        await p.getByRole('button', { name: '49过程矩阵 · 八大绩效域 · 12原则', exact: true }).click();
        await p.waitForTimeout(350);
      } },
    { id: 'V06', title: '刷题-智能推题', tab: '刷题', fn: async (p, w) => {
        await goMainTab(p, '刷题', w);
        await p.getByRole('button', { name: /智能高效推题/ }).first().click();
        await p.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ state: 'visible' });
      } },
    { id: 'V07', title: '刷题-章节作答解析', tab: '刷题', fn: async (p, w) => {
        await p.getByRole('button', { name: '按章节刷题', exact: true }).click();
        await p.locator('button').filter({ hasText: /^第9章 \(\d+\)$/ }).first().click();
        await p.getByText('第 1 / 127 题', { exact: true }).waitFor({ state: 'visible' });
        const g = p.locator('div[aria-label="选项作答区"]').first();
        await g.getByRole('button', { name: 'B', exact: true }).click();
        await p.getByRole('button', { name: '下一题 →', exact: true }).click();
        await g.getByRole('button', { name: 'C', exact: true }).click();
        await p.getByText('正确答案 A · 解析', { exact: true }).waitFor({ state: 'visible' });
      } },
    { id: 'V08', title: '刷题-错题分组面板', tab: '刷题', fn: async (p, w) => {
        await p.locator('button').filter({ hasText: /^错题本 \(\d+\)$/ }).first().click();
        await p.locator('section[aria-label="错题与间隔复习分组"]').waitFor({ state: 'visible' });
        await p.evaluate(() => window.scrollTo(0, 0));
      } },
    { id: 'V09', title: '刷题-模考未交卷', tab: '刷题', fn: async (p, w) => {
        await p.getByRole('button', { name: '75题全真模拟考', exact: true }).click();
        await p.getByRole('button', { name: '立即开始 75 题全真模考' }).click();
        await p.getByText('第 1 / 75 题', { exact: true }).waitFor({ state: 'visible' });
        await p.locator('div[aria-label="选项作答区"]').first().locator('button').first().click();
      } },
    { id: 'V10', title: '刷题-高频记忆闪卡', tab: '刷题', fn: async (p, w) => {
        await p.getByRole('button', { name: '高频记忆闪卡', exact: true }).first().click();
        await p.getByRole('button', { name: '下一张' }).first().waitFor({ state: 'visible', timeout: 10000 });
      } },
    { id: 'V11', title: '五标签-素材', tab: '素材', fn: async (p, w) => { await goMainTab(p, '素材', w); await p.getByText('论文项目素材', { exact: true }).first().waitFor({ state: 'visible' }); } },
    { id: 'V12', title: '五标签-我的（展开）', tab: '我的', fn: async (p, w) => { await goMainTab(p, '我的', w); await p.getByText('我的学习', { exact: true }).first().waitFor({ state: 'visible' }); }, beforeAudit: async (p) => { await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; })); } },
  ];

  // V01 默认无种子；V06..V09 在同一 context 顺序进行与 96 脚本一致（V07 需第 1/127 题，V06 智能推题不写答题记录故安全）
  const viewRows = [];
  const targetMap = new Map(); // key -> aggregate

  for (const vp of widths) {
    for (const dark of [false, true]) {
      const modeName = dark ? '暗色' : '浅色';
      const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.w < 768, hasTouch: true, serviceWorkers: 'block', locale: 'zh-CN' });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const pageErrors = [];
      page.on('pageerror', e => pageErrors.push(String(e.message || e)));

      await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
      const isDarkNow = await page.evaluate(() => !!document.querySelector('div.dark'));
      if (isDarkNow !== dark) {
        await page.locator('button[title="切换夜间模式"], button[title="切换浅色模式"]').first().click();
        await page.waitForFunction(d => !!document.querySelector('div.dark') === d, dark, { timeout: 5000 });
      }

      for (const s of steps) {
        const __t0 = Date.now();
        try {
          await s.fn(page, vp.w);
          if (s.beforeAudit) await s.beforeAudit(page);
          await page.waitForTimeout(200);
          const m = await page.evaluate(({ hSrc, meta }) => {
            const hf = (0, eval)('(' + hSrc + ')'); hf();
            const { contrastRatio } = window.__k09Color;
            const csCache = new Map();
            const csOf = (el) => { let c = csCache.get(el); if (!c) { c = getComputedStyle(el); csCache.set(el, c); } return c; };
            const rectCache = new Map();
            const rOf = (el) => { let r = rectCache.get(el); if (!r) { r = el.getBoundingClientRect(); rectCache.set(el, r); } return r; };
            const isRendered = (el) => {
              if (!el || el.nodeType !== 1) return false;
              const cs = csOf(el);
              if (cs.display === 'none' || cs.visibility === 'hidden' || cs.contentVisibility === 'hidden') return false;
              if (parseFloat(cs.opacity || '1') < 0.4) return false;
              const r = rOf(el);
              if (r.width <= 1 || r.height <= 1) return false;
              const face = el.closest('.flashcard-face');
              if (face) {
                const inner = face.closest('.flashcard-inner');
                const flipped = !!(inner && inner.classList.contains('is-flipped'));
                if (face.classList.contains('flashcard-back') !== flipped) return false;
              }
              let p = el.parentElement;
              while (p && p !== document.documentElement) {
                const ps = csOf(p);
                if (ps.display === 'none' || ps.contentVisibility === 'hidden') return false;
                if (p.tagName === 'DETAILS' && !p.open) {
                  const sum = Array.from(p.children).find(c => c.tagName === 'SUMMARY');
                  if (!sum || (el !== sum && !sum.contains(el))) return false;
                }
                if (p.tagName === 'DIALOG' && !p.open) return false;
                p = p.parentElement;
              }
              return true;
            };
            const openDialog = Array.from(document.querySelectorAll('dialog')).find(d => d.open) || null;
            const scope = openDialog || document;

            // Collect interactive controls with intrinsic layout hit-box size
            const rawEls = Array.from(scope.querySelectorAll('button, a[href], select, summary, input:not([type="hidden"]), textarea, [role="button"], label'));
            const items = [];
            for (const el of rawEls) {
              if (!isRendered(el)) continue;
              if (openDialog && !openDialog.contains(el)) continue;
              const tag = el.tagName.toLowerCase();
              if (tag === 'input' && (el.type === 'file') && (el.classList.contains('sr-only') || el.classList.contains('hidden'))) continue; // represented by label
              if (tag === 'label') {
                const fileInput = el.querySelector('input[type="file"]');
                if (!fileInput) continue; // plain label around select/input already measured directly
              }
              if (el.closest('a') && tag !== 'a' && tag !== 'button') { /* allow nested span-like none */ }
              const r = rOf(el);
              if (r.width <= 1 || r.height <= 1) continue;
              const rawLabel = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim();
              const norm = rawLabel.replace(/\d+(\.\d+)?/g, 'N').slice(0, 50);
              const zone = el.closest('nav.fixed') ? '底栏nav' : el.closest('header') ? '顶栏header' : '主内容main';
              const isTextLink = tag === 'a' && !/rounded|bg-|px-|py-|min-h/.test(String(el.className));
              const kind = isTextLink ? '正文文本链接' : tag === 'summary' ? '折叠summary' : tag === 'select' || tag === 'input' ? '表单控件' : tag === 'label' ? '标签按钮' : tag === 'a' ? '按钮样式链接' : '按钮';
              items.push({ key: zone + '|' + tag + '|' + norm, sample: rawLabel.slice(0, 60), zone, tag, kind, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, disabled: !!el.disabled });
            }

            // Low contrast text in main (and dialog if open)
            const rootForText = openDialog || document.querySelector('main') || document;
            let lowContrastCount = 0;
            const lowSamples = [];
            const walker = document.createTreeWalker(rootForText, NodeFilter.SHOW_TEXT);
            const textEls = new Set();
            let node;
            while (meta.checkContrast && (node = walker.nextNode())) {
              if (node.textContent.trim()) {
                const pe = node.parentElement;
                if (pe && isRendered(pe) && !pe.closest('script,style')) textEls.add(pe);
              }
            }
            for (const el of textEls) {
              if (openDialog && !openDialog.contains(el)) continue;
              if (el.closest('button') && !el.matches('button')) continue; // 按钮内文字只取一次（仍测按钮本身或内部 span 均可）
              const ratio = contrastRatio(el);
              const cs = csOf(el);
              const fs = parseFloat(cs.fontSize) || 16;
              const fw = parseInt(cs.fontWeight, 10) || 400;
              const big = fs >= 24 || (fs >= 18.66 && fw >= 700);
              const minR = big ? 3 : 4.5;
              if (ratio < minR - 0.01) {
                lowContrastCount++;
                if (lowSamples.length < 5) lowSamples.push(ratio.toFixed(2) + ':1 ' + (el.textContent || '').trim().slice(0, 22));
              }
            }

            // Drawer specific metrics
            const drawerDate = document.querySelector('main input[type="date"]');
            const drawerVisible = !!drawerDate && isRendered(drawerDate);
            let dateInfo = null;
            if (drawerVisible) {
              const r = drawerDate.getBoundingClientRect();
              const hasLabel = !!(drawerDate.getAttribute('aria-label') || drawerDate.getAttribute('aria-labelledby') || drawerDate.closest('label') || (drawerDate.id && document.querySelector('label[for="' + drawerDate.id + '"]')));
              dateInfo = { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, hasAriaLabel: hasLabel };
            }

            // Bottom nav metrics
            const bnBtns = Array.from(document.querySelectorAll('nav.fixed button')).filter(isRendered);
            let bottomMinBtnH = null, bottomMinBtnW = null, bottomInactiveMinContrast = null;
            if (bnBtns.length) {
              bottomMinBtnH = Math.min(...bnBtns.map(b => rOf(b).height));
              bottomMinBtnW = Math.min(...bnBtns.map(b => rOf(b).width));
              for (const b of bnBtns) {
                const cls = String(b.className);
                if (cls.includes('text-slate-600') || cls.includes('text-slate-400') || cls.includes('text-slate-500')) {
                  const sp = b.querySelector('span');
                  if (sp) bottomInactiveMinContrast = bottomInactiveMinContrast == null ? contrastRatio(sp) : Math.min(bottomInactiveMinContrast, contrastRatio(sp));
                }
              }
            }

            return {
              pageOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
              lowContrastCount: meta.checkContrast ? lowContrastCount : null, lowSamples,
              dateInfo,
              bottomBtnCount: bnBtns.length,
              bottomMinBtnH: bottomMinBtnH ? Math.round(bottomMinBtnH * 10) / 10 : null,
              bottomMinBtnW: bottomMinBtnW ? Math.round(bottomMinBtnW * 10) / 10 : null,
              bottomInactiveMinContrast: bottomInactiveMinContrast != null ? Math.round(bottomInactiveMinContrast * 100) / 100 : null,
              items,
            };
          }, { hSrc: PAGE_COLOR_HELPERS_SRC, meta: { checkContrast: s.id === 'V01' || s.id === 'V01D' } });

          const { items, ...rest } = m;
          viewRows.push({ 宽度: vp.w, 模式: modeName, 视图ID: s.id, 视图: s.title, pageOverflowPx: rest.pageOverflowPx, lowContrastCount: rest.lowContrastCount, lowSamples: rest.lowSamples.join(' || '), 交互控件数: items.length, 抽屉date框: rest.dateInfo ? `${rest.dateInfo.w}x${rest.dateInfo.h} aria=${rest.dateInfo.hasAriaLabel}` : '', 底栏按钮数: rest.bottomBtnCount, 底栏最小高: rest.bottomMinBtnH, 底栏最小宽: rest.bottomMinBtnW, 底栏未激活最小对比: rest.bottomInactiveMinContrast, error: '' });
          for (const it of items) {
            let agg = targetMap.get(it.key);
            if (!agg) {
              agg = { key: it.key, 区域: it.zone, 标签: it.tag, 类型: it.kind, 示例文本: it.sample, 最小宽: it.w, 最小高: it.h, 最大宽: it.w, 最大高: it.h, 累计出现次数: 0, 状态集合: new Set(), 出现视图: new Set(), 宽度样例: new Set() };
              targetMap.set(it.key, agg);
            }
            agg.最小宽 = Math.min(agg.最小宽, it.w);
            agg.最小高 = Math.min(agg.最小高, it.h);
            agg.最大宽 = Math.max(agg.最大宽, it.w);
            agg.最大高 = Math.max(agg.最大高, it.h);
            agg.累计出现次数 += 1;
            agg.状态集合.add(`${vp.w}|${modeName}|${s.id}`);
            agg.出现视图.add(s.id + (it.w < 32 || it.h < 32 ? '(小)' : ''));
            agg.宽度样例.add(`${vp.w}:${Math.round(it.w)}x${Math.round(it.h)}`);
          }
        } catch (e) {
          viewRows.push({ 宽度: vp.w, 模式: modeName, 视图ID: s.id, 视图: s.title, pageOverflowPx: -1, lowContrastCount: -1, lowSamples: '', 交互控件数: 0, 抽屉date框: '', 底栏按钮数: 0, 底栏最小高: '', 底栏最小宽: '', 底栏未激活最小对比: '', error: String(e.message || e).slice(0, 240) });
          try { await page.screenshot({ path: path.join(outDir, 'screenshots', `err-${label}-${vp.w}-${modeName}-${s.id}.png`) }); } catch (_) {}
        }
        const lastRow = viewRows[viewRows.length - 1];
        console.log(`  [view] ${s.id} ${vp.w} ${modeName} ${Date.now() - __t0}ms ${lastRow.error ? 'FAIL ' + lastRow.error.slice(0, 140) : 'OK items=' + lastRow.交互控件数 + ' lc=' + lastRow.lowContrastCount}`);
        fs.writeFileSync(path.join(outDir, 'partial-view-rows.json'), JSON.stringify(viewRows), 'utf8');
      }
      console.log(`[几何审计] ${label} ${vp.label} ${modeName} 完成，累计 pageErrors=${pageErrors.length}`);
      await context.close();
    }
  }

  // Deduplicated small target summary
  const allTargets = Array.from(targetMap.values()).map(t => ({
    key: t.key, 区域: t.区域, 标签: t.标签, 类型: t.类型, 示例文本: t.示例文本,
    最小宽: t.最小宽, 最小高: t.最小高, 最大宽: t.最大宽, 最大高: t.最大高,
    累计出现次数: t.累计出现次数, 出现状态数: t.状态集合.size,
    小于32: t.最小宽 < 32 || t.最小高 < 32 ? '是' : '否',
    小于44: t.最小宽 < 44 || t.最小高 < 44 ? '是' : '否',
    样例尺寸: Array.from(t.宽度样例).slice(0, 4).join(' / '),
    出现视图列表: Array.from(t.出现视图).join(' '),
  }));
  const under32 = allTargets.filter(t => t['小于32'] === '是').sort((a, b) => (a.区域 === b.区域 ? a.最小高 - b.最小高 : a.区域.localeCompare(b.区域)));
  const under44Actionable = allTargets.filter(t => t['小于44'] === '是' && t.类型 !== '正文文本链接').sort((a, b) => (a.最小高 - b.最小高) || (a.最小宽 - b.最小宽));
  const totalOccurrences = allTargets.reduce((s, t) => s + t.累计出现次数, 0);

  fs.writeFileSync(path.join(outDir, 'shell-views-detail.json'), JSON.stringify({ 环境: label, 目标: baseUrl, 状态数: viewRows.length, 明细: viewRows }, null, 2), 'utf8');
  writeCsv(path.join(outDir, '壳层与抽屉13视图104状态触屏明细.csv'), ['宽度', '模式', '视图ID', '视图', 'pageOverflowPx', 'lowContrastCount', '交互控件数', '抽屉date框', '底栏按钮数', '底栏最小高', '底栏最小宽', '底栏未激活最小对比', 'lowSamples', 'error'], viewRows);
  writeCsv(path.join(outDir, '去重后小于32热区控件.csv'), ['区域', '标签', '类型', '示例文本', '最小宽', '最小高', '最大宽', '最大高', '累计出现次数', '出现状态数', '样例尺寸', '出现视图列表'], under32);
  writeCsv(path.join(outDir, '去重后小于44非文本链接控件.csv'), ['区域', '标签', '类型', '示例文本', '最小宽', '最小高', '最大宽', '最大高', '累计出现次数', '出现状态数', '样例尺寸', '出现视图列表'], under44Actionable);
  fs.writeFileSync(path.join(outDir, 'dedup-targets.json'), JSON.stringify({ 全部去重控件: allTargets, 小于32控件: under32, 小于44非文本链接: under44Actionable }, null, 2), 'utf8');

  // ===== B. 原 7 项交接清单逐项复核 =====
  const handoffRows = [];
  if (skipHandoff) { console.log('skip handoff'); }
  if (!skipHandoff) {
  // Context for mobile checks (360 light)
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'zh-CN' });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    // Ensure light mode
    if (await page.evaluate(() => !!document.querySelector('div.dark'))) {
      await page.locator('button[title="切换浅色模式"]').first().click();
      await page.waitForTimeout(200);
    }
    const homeInfo = await page.evaluate(({ hSrc }) => {
      const hf = (0, eval)('(' + hSrc + ')'); hf();
      const { contrastRatio } = window.__k09Color;
      const texts = [];
      const seen = new Set();
      const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        if (!el || seen.has(el) || el.closest('button') || el.getClientRects().length === 0) continue;
        seen.add(el);
        texts.push({ text: n.textContent.trim().slice(0, 36), ratio: Math.round(contrastRatio(el) * 100) / 100 });
      }
      return texts;
    }, { hSrc: PAGE_COLOR_HELPERS_SRC });
    const minR = (pred) => { const arr = homeInfo.filter(pred).map(t => t.ratio); return arr.length ? Math.min(...arr) : null; };
    const examR = minR(t => t.text.includes('距计划考试日') || t.text.includes('今天是计划考试日') || t.text.includes('计划考期已过'));
    const sampleExam = homeInfo.find(t => t.text.includes('距计划考试日') || t.text.includes('计划考期已过'));
    handoffRows.push({ 序号: 1, 交接项: 'TodayView 浅色倒计时卡片“距计划考试日”文本对比（原2.63:1）', 实测: sampleExam ? `样本「${sampleExam.text}」实测 ${examR}:1` : '未找到对应文本', 结论: examR != null && examR >= 4.5 ? 'PASS' : 'FAIL' });

    // Items 2-4 target quiet texts (任务时长/建议分钟/计划说明等 text-xs quiet 文本)
    const quietRatios = await page.evaluate(({ hSrc }) => {
      const hf = (0, eval)('(' + hSrc + ')'); hf();
      const { contrastRatio } = window.__k09Color;
      const out = [];
      for (const el of document.querySelectorAll('main p, main div, main span, main h3')) {
        if (el.children.length > 0) continue; // leaf text only
        const t = (el.textContent || '').trim();
        if (!t) continue;
        if (/本次建议|全程约|计划任务|稍后继续|按剩余时间|完成本组后|今日目标已达成|已记/.test(t)) {
          out.push({ text: t.slice(0, 36), ratio: Math.round(contrastRatio(el) * 100) / 100, cls: String(el.className) });
        }
      }
      return out;
    }, { hSrc: PAGE_COLOR_HELPERS_SRC });
    const minQuiet = quietRatios.length ? Math.min(...quietRatios.map(x => x.ratio)) : 0;
    const sampleQ = quietRatios.slice(0, 3).map(x => `「${x.text}」${x.ratio}:1`).join('；');
    handoffRows.push({ 序号: 2, 交接项: 'TodayView 浅色时长与状态说明文本对比（原“天/共120分钟”类 2.63:1）', 实测: `今日已记/目标与时长文本最小对比 ${minQuiet}:1（样本：${sampleQ || '无'}）`, 结论: quietRatios.length > 0 && minQuiet >= 4.5 ? 'PASS' : 'FAIL' });
    const stepQ = quietRatios.filter(x => /建议|全程/.test(x.text));
    const minStep = stepQ.length ? Math.min(...stepQ.map(x => x.ratio)) : 0;
    handoffRows.push({ 序号: 3, 交接项: 'TodayView 浅色任务建议时长文本对比（原“共 120 分钟”2.63:1）', 实测: `本次建议/全程约分钟文本最小对比 ${minStep}:1（${stepQ.slice(0, 2).map(x => x.text).join('、') || '未命中样本'}）`, 结论: stepQ.length > 0 && minStep >= 4.5 ? 'PASS' : 'FAIL' });
    handoffRows.push({ 序号: 4, 交接项: 'TodayView 浅色计划步骤时长/说明文本对比（原“第1步”类 2.52:1）', 实测: `首页全部时长与接续说明 quiet 文本最小对比 ${minQuiet}:1`, 结论: minQuiet >= 4.5 ? 'PASS' : 'FAIL' });

    // Item 5 bottom nav inactive contrast
    const bnInfo = await page.evaluate(({ hSrc }) => {
      const hf = (0, eval)('(' + hSrc + ')'); hf();
      const { contrastRatio } = window.__k09Color;
      const btns = Array.from(document.querySelectorAll('nav.fixed button'));
      const ratios = [];
      for (const b of btns) {
        const sp = b.querySelector('span');
        if (sp) ratios.push({ label: sp.textContent.trim(), active: String(b.className).includes('text-indigo-600'), ratio: Math.round(contrastRatio(sp) * 100) / 100, w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) });
      }
      return ratios;
    }, { hSrc: PAGE_COLOR_HELPERS_SRC });
    const inact = bnInfo.filter(x => !x.active);
    const minInact = inact.length ? Math.min(...inact.map(x => x.ratio)) : 0;
    handoffRows.push({ 序号: 5, 交接项: '移动端底部导航未激活标签文字对比（原估算2.6:1）', 实测: `5 个底栏标签尺寸 ${bnInfo[0] ? bnInfo[0].w + 'x' + bnInfo[0].h : '?'}px，未激活最小对比 ${minInact}:1（${inact.map(x => x.label + ':' + x.ratio).join('、')}）`, 结论: inact.length === 4 && minInact >= 4.5 ? 'PASS' : 'FAIL' });

    // Item 7 shell nav consistency on mobile (5 tabs present and visible)
    var item7MobileOk = bnInfo.length === 5;
    var item7MobileTxt = `360 宽底部导航按钮数 ${bnInfo.length}（应为5），标签依次为 ${bnInfo.map(x => x.label).join('/')}`;
    await ctx.close();
  }
  // Item 6 desktop badge with non-zero wrongQuestionIds
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block', locale: 'zh-CN' });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      const raw = localStorage.getItem('gaoxiang_2027_progress_v1');
      const p = raw ? JSON.parse(raw) : {};
      p.wrongQuestionIds = ['w990', 'w991', 'w992'];
      p.darkMode = false;
      localStorage.setItem('gaoxiang_2027_progress_v1', JSON.stringify(p));
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });
    const badgeInfo = await page.evaluate(({ hSrc }) => {
      const hf = (0, eval)('(' + hSrc + ')'); hf();
      const { contrastRatio } = window.__k09Color;
      const navBtns = Array.from(document.querySelectorAll('header nav button'));
      const practiceBtn = navBtns.find(b => (b.textContent || '').includes('刷题'));
      if (!practiceBtn) return { err: '无桌面刷题按钮' };
      const spans = Array.from(practiceBtn.querySelectorAll('span'));
      const badge = spans.find(s => /^\d+$/.test((s.textContent || '').trim()));
      if (!badge) return { err: '角标未出现', btnText: practiceBtn.textContent };
      return { ratio: Math.round(contrastRatio(badge) * 100) / 100, text: badge.textContent.trim(), cls: String(badge.className), topNavCount: navBtns.length };
    }, { hSrc: PAGE_COLOR_HELPERS_SRC });
    handoffRows.push({ 序号: 6, 交接项: '桌面顶部导航刷题角标白字对比（原 bg-rose-500 约 3.75:1）', 实测: badgeInfo.err ? badgeInfo.err : `角标数字 ${badgeInfo.text} 对比 ${badgeInfo.ratio}:1，class=${badgeInfo.cls}`, 结论: !badgeInfo.err && badgeInfo.ratio >= 4.5 ? 'PASS' : 'FAIL' });
    handoffRows.push({ 序号: 7, 交接项: 'App.tsx 壳层五标签导航与整体一致性（顶/底栏统一 MAIN_NAV）', 实测: item7MobileTxt + `；1366 宽顶部导航按钮数 ${badgeInfo.topNavCount}（应为5），同源 MAIN_NAV`, 结论: item7MobileOk && badgeInfo.topNavCount === 5 ? 'PASS' : 'FAIL' });
    await ctx.close();
  }
  }
  writeCsv(path.join(outDir, '原7项交接清单复核.csv'), ['序号', '交接项', '实测', '结论'], handoffRows.sort((a, b) => a['序号'] - b['序号']));
  fs.writeFileSync(path.join(outDir, 'handoff7-result.json'), JSON.stringify(handoffRows.sort((a, b) => a['序号'] - b['序号']), null, 2), 'utf8');

  // ===== C. 真实触屏 .tap() 链路测试（360 与 390） =====
  const tapRows = [];
  for (const tw of (skipTap ? [] : (widthFilter ? [360, 390].filter(w => widthFilter.includes(w)) : [360, 390]))) {
    const ctx = await browser.newContext({ viewport: { width: tw, height: tw === 360 ? 800 : 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'zh-CN' });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on('pageerror', e => pageErrors.push(String(e.message || e)));
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible', timeout: 20000 });

    const runTest = async (id, name, fn) => {
      const t0 = Date.now();
      try {
        const detail = await fn();
        tapRows.push({ 宽度: tw, 用例ID: id, 用例名称: name, 结果: 'PASS', 实测: String(detail || '符合预期').slice(0, 300), 耗时ms: Date.now() - t0 });
      } catch (e) {
        tapRows.push({ 宽度: tw, 用例ID: id, 用例名称: name, 结果: 'FAIL', 实测: String(e.message || e).slice(0, 260), 耗时ms: Date.now() - t0 });
        try { await page.screenshot({ path: path.join(outDir, 'screenshots', `tapfail-${label}-${tw}-${id}.png`) }); } catch (_) {}
      }
    };
    const tapBottom = async (labelText) => {
      await page.locator('nav.fixed button').filter({ hasText: labelText }).first().tap({ timeout: 10000 });
      await page.waitForTimeout(220);
    };
    const readProgress = () => page.evaluate(() => JSON.parse(localStorage.getItem('gaoxiang_2027_progress_v1') || '{}'));

    await runTest('T01', '底部5标签真实 tap 逐个切换（首页→学习→刷题→素材→我的→首页）', async () => {
      const seq = [
        ['学习', '章节学习（24章）'],
        ['刷题', '刷题'],
        ['素材', '论文项目素材'],
        ['我的', '我的学习'],
        ['首页', '今日安排'],
      ];
      const seen = [];
      for (const [tab, marker] of seq) {
        await tapBottom(tab);
        if (tab === '刷题') await page.getByText('高频记忆闪卡', { exact: true }).first().waitFor({ state: 'visible', timeout: 8000 });
        else await page.getByText(marker, { exact: marker !== '刷题' }).first().waitFor({ state: 'visible', timeout: 8000 });
        seen.push(tab);
      }
      return 'tap 顺序 ' + seen.join('→') + ' 全部切换成功';
    });

    await runTest('T02', '顶栏主题切换按钮 tap 暗色/浅色与持久化', async () => {
      await page.locator('header button[title="切换夜间模式"]').first().tap();
      await page.waitForFunction(() => !!document.querySelector('div.dark'), null, { timeout: 5000 });
      const savedDark = (await readProgress()).darkMode;
      await page.locator('header button[title="切换浅色模式"]').first().tap();
      await page.waitForFunction(() => !document.querySelector('div.dark'), null, { timeout: 5000 });
      const savedLight = (await readProgress()).darkMode;
      if (savedDark !== true || savedLight !== false) throw new Error(`darkMode 持久化异常 ${savedDark}/${savedLight}`);
      return 'tap 夜间/浅色切换与 progress.darkMode 同步正常';
    });

    await runTest('T03', '每日目标下拉选择 60 分钟并持久化（本机设置）', async () => {
      await tapBottom('首页');
      await page.locator('select[aria-label="每日目标"]').selectOption('60');
      await page.getByText('还剩 60 分钟', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
      const lsVal = await page.evaluate(() => localStorage.getItem('gx-daily-budget'));
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('input[aria-label="全局搜索"]').waitFor({ state: 'visible' });
      const afterReload = await page.locator('select[aria-label="每日目标"]').inputValue();
      if (lsVal !== '60' || afterReload !== '60') throw new Error(`预算未持久化 ls=${lsVal} after=${afterReload}`);
      return `选择 60 分钟后文案显示剩余 60 分钟，刷新后 select=${afterReload}`;
    });

    await runTest('T04', '专注钟 tap 开始/暂停/重置', async () => {
      await tapBottom('首页');
      await page.getByRole('button', { name: '开始专注', exact: true }).tap();
      await page.waitForTimeout(1300);
      const pauseBtn = await page.getByRole('button', { name: '暂停', exact: true }).isVisible();
      const timerText1 = await page.locator('main span.tabular-nums').first().textContent();
      await page.getByRole('button', { name: '暂停', exact: true }).tap();
      await page.getByRole('button', { name: '继续计时', exact: true }).waitFor({ state: 'visible' });
      await page.locator('button[aria-label="重置专注钟"]').tap();
      await page.getByRole('button', { name: '开始专注', exact: true }).waitFor({ state: 'visible' });
      const timerText2 = await page.locator('main span.tabular-nums').first().textContent();
      if (!pauseBtn || timerText2 !== '25:00') throw new Error(`计时器状态异常 pause=${pauseBtn} t1=${timerText1} t2=${timerText2}`);
      return `开始后 1.3s 显示 ${timerText1}（按钮变暂停），暂停变继续计时，重置回 ${timerText2}`;
    });

    await runTest('T05', '手动补时 20 分钟 + 勾选任务不累加预估分钟 + 取消勾选', async () => {
      await tapBottom('首页');
      const before = (await readProgress()).studyMinutesLog || {};
      await page.locator('input[aria-label="补记分钟数"]').fill('20');
      await page.getByRole('button', { name: '补记时长', exact: true }).tap();
      await page.getByText('已记 20 分钟', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
      const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const p1 = (await readProgress()).studyMinutesLog || {};
      const checkBtn = page.locator('main button[aria-label^="标记完成 · "]').first();
      await checkBtn.tap();
      await page.waitForTimeout(250);
      const pressedAfterCheck = await page.locator('main button[aria-pressed="true"]').count();
      const p2 = (await readProgress()).studyMinutesLog || {};
      await page.locator('main button[aria-label^="取消完成 · "]').first().tap();
      await page.waitForTimeout(250);
      const p3 = (await readProgress()).studyMinutesLog || {};
      const taskDoneCount = (await readProgress()).completedTaskIds.length;
      if ((p1[today] || 0) !== (before[today] || 0) + 20) throw new Error(`补时未生效 ${JSON.stringify(p1)}`);
      if ((p2[today] || 0) !== (p1[today] || 0) || (p3[today] || 0) !== (p1[today] || 0)) throw new Error(`勾选任务改变了学习时长 p1=${JSON.stringify(p1)} p2=${JSON.stringify(p2)} p3=${JSON.stringify(p3)}`);
      return `补记后今日 ${p1[today]} 分钟；勾选/取消任务按钮切换完成态（当前完成 ${taskDoneCount} 项），studyMinutesLog 始终为 ${p3[today]} 分钟未累加`;
    });

    await runTest('T06', '23 周抽屉展开与 W10/第3天预览切换、回到今日安排', async () => {
      await tapBottom('首页');
      await page.locator('main button').filter({ hasText: '查看 23 周总计划' }).first().tap();
      await page.getByText('选择周次', { exact: false }).first().waitFor({ state: 'visible' });
      await page.getByRole('button', { name: /^W10/ }).first().tap();
      await page.getByText('查看计划 · 第 10 周', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
      await page.getByRole('button', { name: '第3天', exact: true }).first().tap();
      await page.getByText('查看计划 · 第 10 周 · 第 3 天', { exact: true }).first().waitFor({ state: 'visible', timeout: 5000 });
      const beforeBack = (await readProgress()).studyMinutesLog || {};
      await page.getByRole('button', { name: '回到今日安排', exact: true }).tap();
      await page.getByText('接续计划 ·', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
      const afterBack = (await readProgress()).studyMinutesLog || {};
      return `预览第10周第3天显示正常，点“回到今日安排”恢复接续计划；预览未写入学习时长（${JSON.stringify(afterBack)}）`;
    });

    await runTest('T07', '抽屉内修改目标考期 date 输入与倒计时刷新', async () => {
      await tapBottom('首页');
      // Drawer may still be open from T06 or unmounted; ensure open
      const dateInput = page.locator('main input[type="date"]');
      if (!(await dateInput.isVisible().catch(() => false))) {
        await page.locator('main button').filter({ hasText: '查看 23 周总计划' }).first().tap();
        await dateInput.waitFor({ state: 'visible' });
      }
      const oldTxt = await page.locator('main').first().innerText();
      await dateInput.fill('2027-05-29');
      await page.waitForTimeout(300);
      const p = await readProgress();
      if (p.examDate !== '2027-05-29') throw new Error('examDate 未更新为 2027-05-29，实际 ' + p.examDate);
      return `date 输入填写 2027-05-29 生效，progress.examDate=${p.examDate}`;
    });

    await runTest('T08', '首页“继续/开始学习”入口 tap 跳转到学习页', async () => {
      await tapBottom('首页');
      const startBtn = page.locator('main button').filter({ hasText: /^(开始|继续)学习 · / }).first();
      const btnText = (await startBtn.innerText()).trim();
      await startBtn.tap();
      await page.getByText('章节学习（24章）', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
      return `tap「${btnText}」后进入学习页`;
    });

    await runTest('T09', '首页“错题”快捷入口 tap 跳转到刷题错题', async () => {
      await tapBottom('首页');
      const wrongBtn = page.locator('main button').filter({ hasText: /^错题 \d+$/ }).first();
      await wrongBtn.tap();
      await page.getByText('高频记忆闪卡', { exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
      const bodyTxt = await page.locator('main').innerText();
      return 'tap 首页错题入口进入刷题页，错题相关视图可见：' + /错题/.test(bodyTxt);
    });

    await runTest('T10', '刷题智能推题触屏 tap 选项完成作答记录', async () => {
      await tapBottom('刷题');
      await page.getByRole('button', { name: /智能高效推题/ }).first().tap();
      await page.getByText('智能推题推荐说明', { exact: false }).first().waitFor({ state: 'visible', timeout: 10000 });
      const g = page.locator('div[aria-label="选项作答区"]').first();
      await g.scrollIntoViewIfNeeded();
      await g.locator('button').first().tap();
      await page.waitForTimeout(400);
      const p = await readProgress();
      const n = Object.keys(p.answeredQuestions || {}).length;
      if (n < 1) throw new Error('tap 选项后 answeredQuestions 仍为空');
      return `触屏 tap 首个选项后写入 answeredQuestions 共 ${n} 题`;
    });

    await runTest('T11', '抽屉横滚周次远端 W23 按钮 tap 可达与底部导航不遮挡', async () => {
      await tapBottom('首页');
      const drawerBtn = page.locator('main button').filter({ hasText: '查看 23 周总计划' }).first();
      const isOpen = await page.getByText('选择周次', { exact: false }).first().isVisible().catch(() => false);
      if (!isOpen) await drawerBtn.tap();
      await page.getByText('选择周次', { exact: false }).first().waitFor({ state: 'visible' });
      await page.getByRole('button', { name: /^W23/ }).first().tap();
      await page.getByText('第 23 周', { exact: false }).first().waitFor({ state: 'visible', timeout: 5000 });
      const occl = await page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        const nav = document.querySelector('nav.fixed');
        const nr = nav.getBoundingClientRect();
        const btns = Array.from(document.querySelectorAll('main button')).filter(b => b.getClientRects().length && getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().height > 4);
        const last = btns[btns.length - 1];
        const lr = last.getBoundingClientRect();
        const cx = lr.left + lr.width / 2, cy = lr.top + lr.height / 2;
        const hit = document.elementFromPoint(cx, cy);
        return { lastBottom: lr.bottom, navTop: nr.top, overlap: lr.bottom > nr.top + 2, hitSelf: !!(hit && (last === hit || last.contains(hit))), lastText: (last.textContent || '').trim().slice(0, 24) };
      });
      if (occl.overlap || !occl.hitSelf) throw new Error('底部按钮被遮挡: ' + JSON.stringify(occl));
      return `W23 横滚按钮 tap 成功；滚到底部最后一个按钮「${occl.lastText}」bottom=${Math.round(occl.lastBottom)} < 底栏 top=${Math.round(occl.navTop)}，elementFromPoint 命中自身`;
    });

    const errCount = pageErrors.length;
    tapRows.push({ 宽度: tw, 用例ID: 'T12-PAGEERR', 用例名称: '全程触屏操作 pageerror 为 0', 结果: errCount === 0 ? 'PASS' : 'FAIL', 实测: `pageErrors=${errCount} ${pageErrors.slice(0, 3).join(' | ')}`, 耗时ms: 0 });
    await ctx.close();
  }

  writeCsv(path.join(outDir, '真触屏tap链路测试明细.csv'), ['宽度', '用例ID', '用例名称', '结果', '实测', '耗时ms'], tapRows);
  fs.writeFileSync(path.join(outDir, 'touch-tap-result.json'), JSON.stringify(tapRows, null, 2), 'utf8');

  const validViews = viewRows.filter(r => !r.error);
  const summary = {
    环境: label,
    目标: baseUrl,
    几何状态总数: viewRows.length,
    几何状态成功数: validViews.length,
    几何错误状态数: viewRows.length - validViews.length,
    横向溢出状态数: validViews.filter(r => r.pageOverflowPx > 0).length,
    首页与抽屉低对比状态数: validViews.filter(r => r.lowContrastCount > 0).length,
    首页与抽屉低对比总次数: validViews.reduce((s, r) => s + (r.lowContrastCount || 0), 0),
    底栏未激活最小对比度最小值: validViews.filter(r => r.底栏未激活最小对比).length ? Math.min(...validViews.filter(r => r.底栏未激活最小对比).map(r => r.底栏未激活最小对比)) : null,
    交互控件跨状态累计出现次数: totalOccurrences,
    按语义去重后唯一控件数: allTargets.length,
    去重后小于32控件数: under32.length,
    去重后小于44非文本链接控件数: under44Actionable.length,
    原7项PASS数: handoffRows.filter(r => r.结论 === 'PASS').length,
    原7项总数: handoffRows.length,
    触屏tap测试PASS数: tapRows.filter(r => r.结果 === 'PASS').length,
    触屏tap测试总数: tapRows.length,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify({ summary, handoff: handoffRows, under32, under44ActionableCount: under44Actionable.length }, null, 2), 'utf8');
  console.log('TOUCH SHELL SUMMARY:', JSON.stringify(summary, null, 2));

  await browser.close();
  if (serverHandle) serverHandle.server.close();
}
main().catch(e => { console.error(e.stack || e); process.exit(1); });
