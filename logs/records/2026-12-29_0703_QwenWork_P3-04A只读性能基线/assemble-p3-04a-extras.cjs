// 汇总装配 P3-04A 明细：从 staging 目录中三个脚本生成的 JSON 实读数值，生成 CSV(BOM)、逐次扁平表与瓶颈风险清单
// 用法：node assemble-p3-04a-extras.cjs --dir <staging目录> --commit <源码基线SHA> --claim <认领提交SHA>
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
  return out;
}
const args = parseArgs(process.argv);
const DIR = path.resolve(args.dir);

function sha256File(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }
function csvEscape(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function writeCsv(fileName, cols, rows) {
  const txt = '﻿' + cols.join(',') + '\n' + rows.map((r) => cols.map((c) => csvEscape(r[c])).join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(DIR, fileName), txt, 'utf8');
}

const localSum = JSON.parse(fs.readFileSync(path.join(DIR, 'summary-median.json'), 'utf8'));
const localRaw = JSON.parse(fs.readFileSync(path.join(DIR, 'raw-runs.json'), 'utf8'));
const assetsInv = JSON.parse(fs.readFileSync(path.join(DIR, 'assets-inventory.json'), 'utf8'));
const bundle = JSON.parse(fs.readFileSync(path.join(DIR, 'main-bundle-breakdown.json'), 'utf8'));
const live = JSON.parse(fs.readFileSync(path.join(DIR, 'live-check.json'), 'utf8'));

// Rename clarity: keep raw-runs.json and summary-median.json as produced by script, plus friendly local alias summary-median-local.csv
fs.copyFileSync(path.join(DIR, 'summary-median.csv'), path.join(DIR, 'summary-median-local.csv'));

// 1. Flat 48-row per-run stage CSV (local full-link server log + page CDP)
const flatCols = ['viewport', 'mode', 'round', 'stage', 'networkRequests', 'status200Count', 'status304Count', 'networkTransferBytes', 'networkRawBodyBytes', 'cdpResponses', 'cdpFromServiceWorker', 'cdpFromDiskCache', 'cdpEncodedDataLengthSum', 'imageCount200', 'imageTransferBytes', 'courseJsonCount200', 'courseJsonTransferBytes', 'lcpMs', 'cls', 'actionLatencyMs', 'stageWindowWallMs', 'cacheEntries', 'cacheRawBytes', 'topFiles'];
const flatRows = [];
for (const r of localRaw.runs) {
  for (const st of ['home', 'lessonFirst', 'quiz', 'search']) {
    const s = r.stages[st];
    flatRows.push({
      viewport: r.viewport, mode: r.mode, round: r.round, stage: st,
      networkRequests: s.networkRequests, status200Count: s.status200Count, status304Count: s.status304Count,
      networkTransferBytes: s.networkTransferBytes, networkRawBodyBytes: s.networkRawBodyBytes,
      cdpResponses: s.cdp.responses, cdpFromServiceWorker: s.cdp.fromServiceWorker, cdpFromDiskCache: s.cdp.fromDiskCache, cdpEncodedDataLengthSum: s.cdp.encodedDataLengthSum,
      imageCount200: s.imageCount200, imageTransferBytes: s.imageTransferBytes,
      courseJsonCount200: s.courseJsonCount200, courseJsonTransferBytes: s.courseJsonTransferBytes,
      lcpMs: s.perf.lcp, cls: s.perf.cls, actionLatencyMs: s.actionLatencyMs ?? '', stageWindowWallMs: s.stageWindowWallMs,
      cacheEntries: s.perf.cacheEntryCount, cacheRawBytes: s.perf.cacheEntryBytes,
      topFiles: s.topFilesByTransfer.map((t) => `${t.rel} x${t.count}=${t.transferBytes}B`).join('; '),
    });
  }
}
writeCsv('runs-local-flat-48.csv', flatCols, flatRows);

// Live 48-row flat CSV
const liveRows = [];
for (const r of live.runs) {
  for (const st of ['home', 'lessonFirst', 'quiz', 'search']) {
    const s = r.stages[st];
    liveRows.push({
      viewport: r.viewport, mode: r.mode, round: r.round, stage: st,
      resourceCount: s.resourceCount, transferSizeSum: s.transferSizeSum, encodedBodySizeSum: s.encodedBodySizeSum, decodedBodySizeSum: s.decodedBodySizeSum, zeroTransferCount: s.zeroTransferCount,
      lcp: s.lcp, fcp: s.fcp, cls: s.cls, actionLatencyMs: s.actionToDomReadyMs ?? s.actionToResultMs ?? '', swControlled: s.swControlled,
    });
  }
}
writeCsv('runs-live-flat-48.csv', ['viewport', 'mode', 'round', 'stage', 'resourceCount', 'transferSizeSum', 'encodedBodySizeSum', 'decodedBodySizeSum', 'zeroTransferCount', 'lcp', 'fcp', 'cls', 'actionLatencyMs', 'swControlled'], liveRows);

const findSum = (vp, mode, stage) => localSum.summary.find((x) => x.viewport === vp && x.mode === mode && x.stage === stage);
const findLive = (vp, mode, stage) => live.summary.find((x) => x.viewport === vp && x.mode === mode && x.stage === stage);

const coldHome390 = findSum(390, 'cold', 'home');
const warmHome390 = findSum(390, 'warm', 'home');
const mainJs = assetsInv.mainAssets[Object.keys(assetsInv.mainAssets).find((k) => k.endsWith('.js'))];
const mainCss = assetsInv.mainAssets[Object.keys(assetsInv.mainAssets).find((k) => k.endsWith('.css'))];
const searchFile = assetsInv.searchIndexFile;

const duplicateColdBytes = coldHome390.networkTransferBytes - 510910; // approx vs live page transfer (computed exact below)
const swInstallDuplicateBytes = (mainJs.gzipBytes + mainCss.gzipBytes + assetsInv.mainAssets['index.html'].gzipBytes + 528); // exact local duplicate set: js+css+html+icon

const bottlenecks = [
  {
    rank: 1,
    id: 'B1-SW-SWR-UNCONDITIONAL-REVALIDATION',
    title: 'SW 静态资源缓存优先但无条件后台 fetch 回源，热启动与重复访问每次重下全量资源',
    benefitRankReason: '每次热启动/重复访问均产生约 0.5 MB 主包+样式回源流量（首页）及对应 JSON/题图/索引全量回源；改动仅限 sw.js 静态资源分支缓存策略，不触碰业务数据与统计口径，收益确定且流量节省比例极高（热启动重复传输可削减约 99%）',
    evidence: {
      localWarmHome390: `服务器收到 ${warmHome390.networkRequests} 个请求（200=${warmHome390.status200Count}, 304=${warmHome390.status304Count}），实际网络传输 ${warmHome390.networkTransferBytes} B（${(warmHome390.networkTransferBytes/1024).toFixed(1)} KiB），原始 ${warmHome390.networkRawBodyBytes} B；而页面 CDP 显示 4 个响应全部 fromServiceWorker，页面 CDP encodedDataLength 合计 0`,
      localWarmDetailStages: `热启动 lessonFirst/quiz/search 服务器仍各收到 1 次 200 全量下载（390 分别为 ${findSum(390,'warm','lessonFirst').networkTransferBytes} B、${findSum(390,'warm','quiz').networkTransferBytes} B、${findSum(390,'warm','search').networkTransferBytes} B），与冷启动首次下载字节完全相同`,
      livePagePerspectiveContrast: `线上页面视角 PerformanceResourceTiming 热启动首页 transferSize=0（3 个资源全由 SW 返回，LCP 中位数 390 为 ${findLive(390,'warm','home').lcpMs} ms、1366 为 ${findLive(1366,'warm','home').lcpMs} ms），说明回源发生在 SW 线程后台、用户无感但网络流量真实发生`,
    },
    rootCause: 'public/sw.js 第 49-61 行（非导航 GET）：caches.match 命中返回 cached 的同时无条件执行 fetch(event.request) 后台更新，且该 SW fetch 在浏览器内绕过 HTTP 缓存重验证（服务器全部回 200 全量而非 304）',
    estimatedSavings: '热启动重复静态资源回源：首页每次可省约 497.7 KiB（主JS+CSS 等），章节 JSON/题图/搜索索引重复访问的回源同样可省（按实际重复访问频次线性累积）',
    suggestionForP304B: '带内容 hash 的不可变资源（/assets/*.js、*.css、generated-course/*-<hash>.json 等）采用纯 Cache-first（命中即返回、不发后台回源 fetch）；HTML 导航继续保持 Network-first（现网升级链路依赖它，务必保留）；无 hash 资源可用 ETag 条件请求',
    regressionRisks: '1) 升级链路：若误把 HTML 改为 Cache-first 会导致发新版用户看到旧版 —— 保持 HTML Network-first 不动，并复测 Codex v74→v75 同类跨版本升级实测；2) CACHE_NAME 必须递增、activate 清理旧缓存逻辑保留；3) 断网刷新已缓存资源必须全过',
  },
  {
    rank: 2,
    id: 'B2-SW-INSTALL-PRECACHE-DUPLICATE-DOWNLOAD',
    title: 'SW install 预缓存与首屏加载重叠，冷启动首访主 JS/CSS/HTML/icon 被重复下载 2 次',
    benefitRankReason: '冷启动首访主传输可直接减少约 0.5 MB（冷启动首页网络传输减少约 50%），同样只需在 sw.js 内调整预缓存时机或方式，不改业务代码',
    evidence: {
      coldHomeServerLog: `本地服务器日志：冷启动首页 390 与 1366 各轮完全一致为 ${coldHome390.networkRequests} 个 200 请求，网络传输 ${coldHome390.networkTransferBytes} B（原始 ${coldHome390.networkRawBodyBytes} B）；文件级拆解为 index.js x2（995,790 B）+ index.css x2（21,228 B）+ index.html x2（1,150 B）+ icon.svg x2（1,056 B）+ sw.js x1（898 B）+ manifest x1（380 B）`,
      livePageOnlyView: `线上页面 PerformanceResourceTiming 仅见 3 个资源 transferSize 合计 510,910 B（encodedBodySize 510,010 B、decodedBodySize 1,601,267 B），证明另约一半流量发生在页面视角之外的 SW install 预缓存线程`,
      duplicateBytesExact: `重复下载部分（第二份 js+css+html+icon）合计约 ${swInstallDuplicateBytes} B（约占冷启动首页全链路传输的 49.9%）`,
    },
    rootCause: 'public/sw.js install 处理器：fetch("./", {cache: "reload"}) 与 cache.addAll([...PRECACHE_URLS, ...assets]) 使用绕过 HTTP 缓存的 reload 语义，把页面首屏刚下载完的 HTML/JS/CSS 与图标重新拉取一遍',
    estimatedSavings: `冷启动首页网络传输由约 1,020,502 B 降至约 510 KB 量级（预计减少约 ${swInstallDuplicateBytes} B 压缩传输）`,
    suggestionForP304B: '避免在 install 中强制 cache:"reload" 拉取首屏已加载资源；可将非关键离线预缓存推迟到页面 load 完成后的闲时（且请求不带强制 reload 以复用 HTTP 缓存），或 install 仅预缓存最小离线壳并确保首屏静态资源经正常缓存流程入库',
    regressionRisks: '预缓存缩减/延后会影响“首次安装后立刻断网刷新”的就绪窗口 —— 必须按现有 v75 离线验收标准复测断网刷新与 SW 激活升级（与 P3-13 缓存预热衔接）',
  },
  {
    rank: 3,
    id: 'B3-MAIN-BUNDLE-DATA-HEAVY-SINGLE-CHUNK',
    title: '主 JS 单 chunk 1.54 MB（gzip 497.9 KB），约 75% minify 字节来自首屏非必需的静态数据模块',
    benefitRankReason: '潜在首屏下载与 JS 解析收益大（题库元数据 practice.ts 单项占 28.8%），但涉及 study.ts/统计/计划/刷题的模块依赖解耦，改动风险高于纯 SW 策略调整，故列第 3，需 Codex 裁定并与 P3-08/P3-11 等协同',
    evidence: {
      viteMainBundle: `index JS 原始 ${mainJs.rawBytes} B（gzip level6 为 ${mainJs.gzipBytes} B，线上 Fastly HEAD content-length 实测 498,845 B），CSS 原始 ${mainCss.rawBytes} B（gzip ${mainCss.gzipBytes} B）；Vite 发出 >500 kB chunk 警告`,
      esbuildAttributionTotal: bundle.esbuildTotalJsBytes,
      dataModulesBytes: bundle.dataModulesBytes,
      dataModulesPct: bundle.dataModulesPct,
      groups: bundle.groups.map((g) => `${g.group}: ${g.bytesInOutput} B (${g.pctOfBundle}%)`),
    },
    rootCause: 'src/App.tsx 静态导入全部五个标签页组件，公共模块 study.ts 等同步引入 src/data/practice.ts（441.7 KB minify）与 catalog.ts（含 ReviewHub bullets，361.0 KB minify）等大数据模块，首屏首页仅需今日计划与少量统计却打包了全部',
    estimatedSavings: '若仅将 2704 题元数据从首屏同步链路剥离并按需加载，理论可减约 0.2-0.44 MB minify（具体 gzip 节省以实施后构建实测为准；数据模块间存在共享边界，不承诺线性全减）',
    suggestionForP304B: '优先评估低风险拆包：动态 import() 拆分非首屏标签页组件（如刷题 QuizView、素材、我的），检查 study.ts 是否因顶层引用题库元数据把 practice.ts 拉进首屏；catalog.ts 中供 ReviewHub 的 bullets 可评估移至按需 JSON。先做无副作用 manualChunks/动态导入边界，再评估题库异步化',
    regressionRisks: '题库元数据若改为异步加载，首页 due 到期题数、错题角标 practiceBadge、K04 智能推题、K05 错题分组、learningStats、check-learning.mjs 等同步计算会出现首帧空数据闪烁或计数偏差 —— 需重点回归 K03 核心 41 项与 K10 场景及 11 项 check 脚本',
  },
  {
    rank: 4,
    id: 'B4-SEARCH-INDEX-318KB-FIRST-SEARCH',
    title: '搜索索引 JSON 原始 310.8 KiB（占全部课程生成 JSON 原始量的 22.5%），首次搜索需下载索引',
    benefitRankReason: '当前线上实测首搜体验已较快（冷搜到最后输入后结果约 0.21-0.23s、热搜 0.01-0.016s），且 course.ts 内存 Map 保证同一会话只 fetch 一次，因此仅列观察项，不建议本轮优先改造',
    evidence: {
      searchIndex: `${searchFile.file} 原始 ${searchFile.rawBytes} B、gzip ${searchFile.gzipBytes} B；25 个 generated-course JSON 原始合计 ${assetsInv.generatedCourseTotalRawBytes} B（gzip 合计 ${assetsInv.generatedCourseTotalGzipBytes} B），其中搜索索引占原始 ${(searchFile.rawBytes/assetsInv.generatedCourseTotalRawBytes*100).toFixed(1)}%`,
      latency: `线上冷搜延迟中位数 390=${findLive(390,'cold','search').actionLatencyMs} ms、1366=${findLive(1366,'cold','search').actionLatencyMs} ms；线上热搜中位数 390=${findLive(390,'warm','search').actionLatencyMs} ms、1366=${findLive(1366,'warm','search').actionLatencyMs} ms`,
    },
    rootCause: '搜索索引包含全部三级标题与正文字段，首次非空输入才触发 loadCourse("search")（当前设计合理，不拖慢首页）',
    estimatedSavings: '若未来裁剪索引结构可省几十 KB gzip，但当前绝对收益与紧迫性低于 B1-B3',
    suggestionForP304B: '保持现状观察；若后续真实移动慢网反馈首搜慢，再考虑精简字段或预压缩分片索引',
    regressionRisks: '改索引结构需同步改 StudyTools.tsx 的 searchIndex/过滤逻辑，影响全局搜索标题排序与跳转（非本轮建议范围）',
  },
  {
    rank: 5,
    id: 'B5-IMAGES-LAZY-LOADING-OK',
    title: '图片目录总量大（题库约 253 MB + 教材约 27.8 MB）但当前懒加载与按需渲染有效，非首屏瓶颈',
    benefitRankReason: '实测首屏与首次进入各页的图片下载已最小化，不建议为跑分改动题图或教材图（遵守不动题图清洗与原图清晰度纪律）',
    evidence: {
      totals: `practice/ ${assetsInv.practiceDir.files} 张共 ${assetsInv.practiceDir.rawBytes} B；textbook/ ${assetsInv.textbookDir.files} 张共 ${assetsInv.textbookDir.rawBytes} B`,
      firstLoadMeasured: `首页图片 200 仅 icon.svg（无教材图/题图）；首次打开第 1 章：390 手机首屏 0 张教材图（首屏视口未达第一张图，原生懒加载未触发），1366 桌面首屏仅加载 1 张 textbook/3-0.webp（20,870 B）；刷题首屏仅加载 1 张题干图 practice/w1.webp（21,110 B），解析图未提前加载`,
    },
    rootCause: '非缺陷，属于现状良好表现记录（排除图片为当前首屏主瓶颈的假设）',
    estimatedSavings: '无需批量处理图片；盲目重压图片收益低且违反题图清晰度规则',
    suggestionForP304B: '保持图片懒加载与答题后显示解析图现状',
    regressionRisks: '若误改 loading 属性为 eager 会导致刷题/章节图片集中预载、流量暴涨 —— 列为 P3-04B 禁止触碰红线之一',
  },
];

fs.writeFileSync(path.join(DIR, 'bottlenecks-and-risks.json'), JSON.stringify(bottlenecks, null, 2), 'utf8');
writeCsv('bottlenecks-and-risks.csv', ['rank', 'id', 'title', 'benefitRankReason', 'estimatedSavings', 'suggestionForP304B', 'regressionRisks'], bottlenecks.map((b) => ({
  rank: b.rank, id: b.id, title: b.title, benefitRankReason: b.benefitRankReason,
  estimatedSavings: b.estimatedSavings, suggestionForP304B: b.suggestionForP304B, regressionRisks: b.regressionRisks,
})));

// Script manifest with exact SHA-256 so reproducibility is provable
const scriptNames = ['run-perf-baseline.cjs', 'run-live-check.cjs', 'analyze-bundle.cjs', 'assemble-p3-04a-extras.cjs'];
const scriptsManifest = {};
for (const s of scriptNames) scriptsManifest[s] = sha256File(path.join(DIR, s));

const manifest = {
  task: 'P3-04A 只读性能基线',
  sourceBaselineCommit: args.commit,
  claimCommit: args.claim,
  cacheName: assetsInv.cacheName,
  appModified: false,
  generatedAtIso: new Date().toISOString(),
  scriptsSha256: scriptsManifest,
  files: {},
};
for (const f of fs.readdirSync(DIR).sort()) {
  const full = path.join(DIR, f);
  if (fs.statSync(full).isFile() && f !== 'manifest.json') manifest.files[f] = { bytes: fs.statSync(full).size, sha256: sha256File(full) };
}
fs.writeFileSync(path.join(DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log('ASSEMBLED OK files=' + Object.keys(manifest.files).length + ' scripts=' + scriptNames.length);
console.log('KEY NUMBERS ' + JSON.stringify({
  swInstallDuplicateBytes,
  coldHomeNetBytes: coldHome390.networkTransferBytes,
  warmHomeNetBytes: warmHome390.networkTransferBytes,
  mainJsRaw: mainJs.rawBytes,
  mainJsGzip: mainJs.gzipBytes,
  dataModulesPct: bundle.dataModulesPct,
}));
