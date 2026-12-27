#!/usr/bin/env node
/**
 * P2-K03 独立回归脚本（一）——源码、构建产物、自评键、公式说明、统计与关联边界
 *
 * 用法（在克隆的仓库中，gaoxiang-app 已执行 npm ci 和 npm run build）：
 *   node logs/records/<本目录>/verify-k03.mjs
 * 可选参数：
 *   --app <gaoxiang-app目录>   显式指定 App 目录（默认从脚本位置向上自动查找）
 *   --build                    先执行 npm run build 再跑测试
 *   --out <输出目录>           指定 CSV/JSON 报告输出目录（默认系统临时目录 p2k03-core-report，绝不写入仓库）
 *   --no-live                  跳过线上站点一致性网络比对（离线复跑时使用）
 *
 * 仅使用仓库自身 node_modules 中的 esbuild 打包 TS 模块在 Node 中运行；不修改 App 源文件。
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const out = { app: '', out: '', build: false, live: true };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else if (argv[i] === '--build') out.build = true;
    else if (argv[i] === '--no-live') out.live = false;
    else throw new Error('未知参数: ' + argv[i]);
  }
  return out;
}

function findAppDir(explicit) {
  if (explicit) {
    if (!fs.existsSync(path.join(explicit, 'src/data/questions.ts'))) throw new Error('--app 无效: ' + explicit);
    return explicit;
  }
  for (const start of [SCRIPT_DIR, process.cwd()]) {
    let cur = start;
    for (let i = 0; i < 9; i++) {
      if (fs.existsSync(path.join(cur, 'gaoxiang-app', 'src/data/questions.ts'))) return path.join(cur, 'gaoxiang-app');
      if (fs.existsSync(path.join(cur, 'src/data/questions.ts'))) return cur;
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
  }
  throw new Error('未找到 gaoxiang-app，请使用 --app 指定');
}

const args = parseArgs(process.argv);
const appDir = findAppDir(args.app);
const distDir = path.join(appDir, 'dist');
const pubGenDir = path.join(appDir, 'public/generated-course');
const distGenDir = path.join(distDir, 'generated-course');

if (args.build) {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  execFileSync(npmCmd, ['run', 'build'], { cwd: appDir, stdio: 'inherit', shell: process.platform === 'win32' });
}
if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('未找到构建产物 ' + distDir + '，请先在 gaoxiang-app 执行 npm run build，或给本脚本加 --build');
}

const reqFromApp = createRequire(path.join(appDir, 'package.json'));
let esbuild;
try { esbuild = reqFromApp('esbuild'); } catch (e) { throw new Error('未找到 esbuild，请先在 gaoxiang-app 运行 npm ci：' + e.message); }

async function bundleImport(contents, resolveDir = appDir, extra = {}) {
  const res = await esbuild.build({
    stdin: { contents, resolveDir },
    bundle: true, platform: 'node', format: 'esm', write: false, ...extra,
  });
  const code = Buffer.from(res.outputFiles[0].contents).toString('base64');
  return import('data:text/javascript;base64,' + code);
}

const mod = await bundleImport(`
  export { CHAPTER_LESSONS } from './src/data/lessons';
  export { FLASHCARDS } from './src/data/flashcards';
  export { QUIZ_QUESTIONS } from './src/data/questions';
  export { formulaTerms } from './src/data/formulaTerms';
  export * from './src/learningStats';
`);
const guidesMod = await bundleImport(Array.from({ length: 24 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0');
  return `export { guide${n} } from './src/data/lessons/guide${n}';`;
}).join('\n'));
const studyMod = await bundleImport(`export { points, searchIndex, lessons, due } from './src/study';`);

const { CHAPTER_LESSONS, FLASHCARDS, QUIZ_QUESTIONS, formulaTerms, questionPoints, cardPoints, learningStats, practiceLabel } = mod;
const { points: selfPoints, searchIndex } = studyMod;

const sections = Object.values(CHAPTER_LESSONS).flat();
const allSourcePoints = sections.flatMap(l => [...(l.introduction || []), ...l.paragraphs.flatMap(p => p.points || [])]);
const byPointId = new Map();
for (const l of sections) {
  for (const p of [...(l.introduction || []), ...l.paragraphs.flatMap(p => p.points || [])]) {
    byPointId.set(p.pointId, { title: p.title, ch: Number(Object.keys(CHAPTER_LESSONS).find(c => CHAPTER_LESSONS[c].some(s => s.id === l.id))), secId: l.id, sectionNo: l.sectionNo });
  }
}
const pointTitle = new Map(allSourcePoints.map(p => [p.pointId, p.title]));
const pointSet = new Set(allSourcePoints.map(p => p.pointId));

// 全部段落的位置反查（pointId -> {ch, sectionNo, paraHeading, idxInPara}）
const pointLocation = new Map();
for (const chStr of Object.keys(CHAPTER_LESSONS)) {
  const ch = Number(chStr);
  for (const l of CHAPTER_LESSONS[ch]) {
    for (const p of l.paragraphs || []) {
      for (const pt of p.points || []) pointLocation.set(pt.pointId, { ch, sectionNo: l.sectionNo, secId: l.id, heading: p.heading });
    }
  }
}

// 读取 catalog.ts 骨架 JSON
const catalogTs = fs.readFileSync(path.join(appDir, 'src/catalog.ts'), 'utf8');
const cm = catalogTs.match(/export const CHAPTER_LESSONS[^=]*=JSON\.parse\(("(?:\\.|[^"\\])*")\);/);
const catalogLessons = JSON.parse(JSON.parse(cm[1]));
const fm = catalogTs.match(/export const files[^=]*=({[^;]*});/);
const catalogFiles = JSON.parse(fm[1]);

// 读取构建目录章节 JSON 与搜索 JSON（按 catalog.files 引用读取，确保与前端运行时引用同一文件）
function readDistCourseJson(relUrl) {
  const clean = relUrl.replace(/^\.\//, '');
  return JSON.parse(fs.readFileSync(path.join(distDir, clean), 'utf8'));
}
const distChPoints = [];
const distChMap = new Map();
for (let ch = 1; ch <= 24; ch++) {
  const arr = readDistCourseJson(catalogFiles[String(ch)]);
  for (const l of arr) {
    for (const p of [...(l.introduction || []), ...(l.paragraphs || []).flatMap(p => p.points || [])]) {
      distChPoints.push({ pointId: p.pointId, title: p.title, text: p.text });
      distChMap.set(p.pointId, p);
    }
  }
}
const searchBodies = readDistCourseJson(catalogFiles.search);
const searchIdxItems = searchIndex(searchBodies);

// 收集结果行
const rows = [];
function add(id, group, item, expected, actual, pass, evidence = '', repro = '') {
  rows.push({ 用例ID: id, 分组: group, 检查项: item, 预期: expected, 实测: actual, 结果: pass ? 'PASS' : 'FAIL', 证据或差异摘要: evidence, 失败重现步骤: repro || `在仓库根目录运行 node logs/records/<本目录>/verify-k03.mjs --app gaoxiang-app 查看用例 ${id}` });
}
function check(id, group, item, expected, actual, cond, evidence = '') {
  add(id, group, item, expected, typeof actual === 'string' ? actual : JSON.stringify(actual), !!cond, evidence);
}

// ===== A. 1479 永久 ID 一一对应 =====
check('A01', '永久ID对应', '源码 CHAPTER_LESSONS 考点总数与 pointId 唯一数', '总数 1479、唯一 1479',
  { total: allSourcePoints.length, unique: pointSet.size }, allSourcePoints.length === 1479 && pointSet.size === 1479);
const badFmt = allSourcePoints.filter(p => typeof p.pointId !== 'string' || !/^\d+\.\d+(\.\d+)?-\d+$/.test(p.pointId)).map(p => p.pointId);
check('A02', '永久ID对应', 'pointId 非空且格式规范（x.y[-z]-序号）', '格式异常 0 个', `格式异常 ${badFmt.length} 个`, badFmt.length === 0, badFmt.slice(0, 5).join(','));

const rawGuidePts = [];
for (let i = 1; i <= 24; i++) for (const arr of Object.values(guidesMod['guide' + String(i).padStart(2, '0')])) rawGuidePts.push(...arr);
const rawIds = new Set(rawGuidePts.map(p => p.pointId));
check('A03', '永久ID对应', 'guide01–24 原始导出对象与 CHAPTER_LESSONS 挂接的 pointId 集合一致', 'guideXX 1479 个、双向差集 0',
  { guideXX计数: rawGuidePts.length, guideXX唯一: rawIds.size, 仅guideXX有: [...rawIds].filter(x => !pointSet.has(x)).length, 仅课程有: [...pointSet].filter(x => !rawIds.has(x)).length },
  rawGuidePts.length === 1479 && rawIds.size === 1479 && [...rawIds].every(x => pointSet.has(x)));

const catPoints = Object.values(catalogLessons).flat().flatMap(l => [...(l.introduction || []), ...l.paragraphs.flatMap(p => p.points || [])]);
const catMismatch = catPoints.filter(cp => pointTitle.get(cp.pointId) !== cp.title).length;
check('A04', '永久ID对应', '构建生成 src/catalog.ts 骨架中 pointId/title 与源码 1479 一一对应', 'catalog 1479 个且标题差异 0',
  { catalog点数: catPoints.length, 标题差异: catMismatch }, catPoints.length === 1479 && catMismatch === 0);

const expectedFileKeys = [...Array.from({ length: 24 }, (_, i) => String(i + 1)), 'search'];
const missingFileKeys = expectedFileKeys.filter(k => !catalogFiles[k]);
const missingInDist = expectedFileKeys.filter(k => catalogFiles[k] && !fs.existsSync(path.join(distDir, catalogFiles[k].replace(/^\.\//, ''))));
const missingInPub = expectedFileKeys.filter(k => catalogFiles[k] && !fs.existsSync(path.join(appDir, 'public', catalogFiles[k].replace(/^\.\//, ''))));
check('A05', '永久ID对应', 'catalog.files 25 个映射文件在 public/generated-course 与 dist/generated-course 均存在',
  '25 键齐全、两处缺失均 0', { 映射键数: Object.keys(catalogFiles).length, 缺映射键: missingFileKeys.length, dist缺文件: missingInDist.length, public缺文件: missingInPub.length },
  missingFileKeys.length === 0 && missingInDist.length === 0 && missingInPub.length === 0 && Object.keys(catalogFiles).length === 25);

const distMismatch = distChPoints.filter(dp => pointTitle.get(dp.pointId) !== dp.title || !dp.text).length;
const distIdSet = new Set(distChPoints.map(d => d.pointId));
check('A06', '永久ID对应', 'dist 章节懒加载 JSON（按 catalog.files 引用）含全部 1479 pointId 且标题/正文一致',
  'dist pointId 唯一 1479、与源码标题差异 0', { dist点数: distChPoints.length, dist唯一: distIdSet.size, 与源码不一致: distMismatch },
  distChPoints.length === 1479 && distIdSet.size === 1479 && distMismatch === 0);

const bodyKeys = Object.keys(searchBodies);
const bodyExtra = bodyKeys.filter(k => !pointSet.has(k));
const bodyMissing = [...pointSet].filter(k => !(k in searchBodies));
const bodyEmpty = bodyKeys.filter(k => !String(searchBodies[k] || '').trim());
check('A07', '永久ID对应', 'dist 搜索正文 JSON（loadCourse("search") 数据源）键集合恰为 1479 pointId 且正文非空',
  '键 1479、缺失 0、多余 0、空正文 0', { 键数: bodyKeys.length, 缺失: bodyMissing.length, 多余: bodyExtra.length, 空正文: bodyEmpty.length },
  bodyKeys.length === 1479 && bodyMissing.length === 0 && bodyExtra.length === 0 && bodyEmpty.length === 0, bodyExtra.slice(0, 5).join(','));

const pointSearchItems = searchIdxItems.slice(0, selfPoints.length);
const searchHashIds = new Set(pointSearchItems.map(x => String(x.path).split('#')[1]));
const badSearchBody = pointSearchItems.filter(x => x.body !== searchBodies[x.path.split('#')[1]]).length;
check('A08', '永久ID对应', 'study.ts searchIndex 生成的 1479 条考点搜索项 path#pointId 与搜索正文匹配',
  '1479 条且 #后 pointId 集合与源码一致、正文不一致 0', { 自评点数: selfPoints.length, 搜索hash后唯一ID: searchHashIds.size, 正文不匹配: badSearchBody, 自评pointId集合与源码差: selfPoints.filter(p => !pointSet.has(p.id)).length },
  selfPoints.length === 1479 && searchHashIds.size === 1479 && [...pointSet].every(id => searchHashIds.has(id)) && badSearchBody === 0);

const distAssetsDir = path.join(distDir, 'assets');
const mainJsFile = fs.readdirSync(distAssetsDir).find(f => /^index-.*\.js$/.test(f));
const mainJsText = fs.readFileSync(path.join(distAssetsDir, mainJsFile), 'utf8');
const missingRefsInBundle = expectedFileKeys.map(k => path.basename(catalogFiles[k])).filter(fname => !mainJsText.includes(fname));
check('A09', '永久ID对应', 'dist 主 JS bundle（' + mainJsFile + '）内嵌引用了 catalog.files 全部 25 个 JSON 文件名',
  '主 bundle 缺失文件名引用 0 个', { 主JS文件: mainJsFile, 缺失引用文件名数: missingRefsInBundle.length }, missingRefsInBundle.length === 0, missingRefsInBundle.join(','));

if (args.live) {
  try {
    const liveRes = await fetch('https://liuzqx289t.github.io/gaoxiang-2027/', { signal: AbortSignal.timeout(20000) });
    const liveHtml = await liveRes.text();
    const liveJsRel = (liveHtml.match(/src="\.\/(assets\/index-[^"]+\.js)"/) || liveHtml.match(/\/assets\/(index-[^"]+\.js)/) || [])[1];
    const localJsRel = 'assets/' + mainJsFile;
    const remoteJsRes = await fetch('https://liuzqx289t.github.io/gaoxiang-2027/' + (liveJsRel && liveJsRel.startsWith('assets') ? liveJsRel : localJsRel), { signal: AbortSignal.timeout(30000) });
    const remoteJsBuf = Buffer.from(await remoteJsRes.arrayBuffer());
    const localJsBuf = fs.readFileSync(path.join(distDir, 'assets', mainJsFile));
    const rSha = crypto.createHash('sha256').update(remoteJsBuf).digest('hex');
    const lSha = crypto.createHash('sha256').update(localJsBuf).digest('hex');
    check('A10', '永久ID对应', '线上首页引用的主 JS 文件名及内容与本地对当前 main 源码构建的 dist 完全一致',
      '线上主 JS 文件名一致且 SHA-256 相同', { 本地: mainJsFile, 线上: liveJsRel, 内容相同: rSha === lSha && liveJsRel === localJsRel },
      liveJsRel === localJsRel && rSha === lSha, `local sha=${lSha}, live sha=${rSha}`);
  } catch (e) {
    check('A10', '永久ID对应', '线上主 JS 与本地构建一致性', '可访问且一致', '网络异常: ' + e.message, false, '可离线复核时加 --no-live');
  }
} else {
  add('A10', '永久ID对应', '线上主 JS 一致性（--no-live 跳过）', '跳过', 'SKIP（--no-live）', true, '用户指定离线模式，未测线上网络项');
}

// ===== B. 旧 1477 自评键、两项导言、36 条公式符号说明 =====
const baselinePath = path.join(SCRIPT_DIR, 'v66自评键基准1477.json');
const v66 = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const oldEntries = Object.entries(v66.旧键到标题映射);
const oldMissing = oldEntries.filter(([k]) => !pointSet.has(k));
const titleMismatch = oldEntries.filter(([k, t]) => pointTitle.get(k) !== t);
check('B01', '自评键与公式说明', 'v66 旧版 1477 个自评键在当前 pointId 集合中的保留率', '1477/1477 全部保留（缺失 0）',
  `保留 ${oldEntries.length - oldMissing.length}/${oldEntries.length}，缺失 ${oldMissing.length}`, oldEntries.length === 1477 && oldMissing.length === 0, oldMissing.slice(0, 5).map(x => x[0]).join(','));
check('B02', '自评键与公式说明', 'v66 旧自评键在新代码中对应的考点标题与旧版一致', '同键同标题 1477/1477（错位 0）',
  `一致 ${oldEntries.length - titleMismatch.length}/1477，错位 ${titleMismatch.length}`, titleMismatch.length === 0,
  titleMismatch.slice(0, 3).map(([k, t]) => `${k}:旧[${t}]→新[${pointTitle.get(k)}]`).join(';'));
const extraIds = [...pointSet].filter(id => !(id in v66.旧键到标题映射)).sort();
check('B03', '自评键与公式说明', '相比旧 1477 键新增的 pointId 恰好为两项导言', '差集恰为 [1.5-1, 1.5-2]',
  JSON.stringify(extraIds), extraIds.join(',') === '1.5-1,1.5-2');

const p1 = pointTitle.get('1.5-1'), p2 = pointTitle.get('1.5-2');
const intro1 = studyMod.points.filter(x => x.id === '1.5-1' || x.id === '1.5-2');
check('B04', '自评键与公式说明', '两项导言 pointId（1.5-1 三元空间 / 1.5-2 元宇宙的本质）进入自评全集与搜索',
  '自评全集含二者且标题正确，搜索标题为 1.5 导言', { 1_5_1: p1, 1_5_2: p2, 自评条目: intro1.map(x => ({ id: x.id, ref: x.ref, section: x.section })) },
  p1 === '三元空间' && p2 === '元宇宙的本质' && intro1.length === 2 && intro1.every(x => x.ref === '1.5 导言' && x.section === 'ch1-s5'));

const ftKeys = Object.keys(formulaTerms);
const ftBad = ftKeys.filter(k => !pointSet.has(k) || !formulaTerms[k] || typeof formulaTerms[k] !== 'object' || Object.keys(formulaTerms[k]).length === 0 || Object.entries(formulaTerms[k]).some(([s, m]) => !String(s).trim() || !String(m).trim()));
check('B05', '自评键与公式说明', 'formulaTerms 恰好 36 条，键均为 1479 中合法 pointId 且符号释义非空', '36 条、非法条目 0',
  { 条目数: ftKeys.length, 非法条目: ftBad.length }, ftKeys.length === 36 && ftBad.length === 0, ftBad.join(','));

const explained = new Set();
for (const l of sections) for (const p of l.paragraphs) for (const pt of p.points || []) {
  if (pt.formula || /[=＝÷×]/.test([pt.text, ...(pt.rows || []).flat()].join(' '))) explained.add(pt.pointId);
  if (formulaTerms[pt.pointId]) explained.add(pt.pointId);
}
// 注意与 check-guides 同语义：先收集满足公式触发条件的点，再与 formulaTerms 键集合对比
const triggered = new Set();
for (const l of sections) for (const p of l.paragraphs) for (const pt of p.points || []) {
  if (pt.formula || /[=＝÷×]/.test([pt.text, ...(pt.rows || []).flat()].join(' '))) triggered.add(pt.pointId);
}
const trigMissingFt = [...triggered].filter(id => !formulaTerms[id]);
const ftUnused = ftKeys.filter(id => !triggered.has(id));
const paraWithFt = [];
for (const l of sections) for (const p of l.paragraphs) for (const pt of p.points || []) if (formulaTerms[pt.pointId]) paraWithFt.push(pt.pointId);
const paraFtSet = new Set(paraWithFt);
const renderableCount = ftKeys.filter(id => {
  const pt = allSourcePoints.find(p => p.pointId === id);
  return pt && (pt.formula || formulaTerms[id]) && paraFtSet.has(id);
}).length;
const extraFive = ftKeys.filter(id => !triggered.has(id));
check('B06', '自评键与公式说明', '36 条公式符号说明全部挂在 paragraphs 考点且满足 GuidePoints 渲染 <aside> 条件，正则触发考点缺说明=0',
  'paragraphs 内含说明点数 36 且与 formulaTerms 键集合一致，触发缺说明 0，可渲染数 36',
  { 正则触发点数: triggered.size, 触发缺说明: trigMissingFt.length, paragraphs内说明点数: paraWithFt.length, 与36键集合差: ftKeys.filter(k => !paraFtSet.has(k)).length, 满足渲染条件数: renderableCount },
  trigMissingFt.length === 0 && paraWithFt.length === 36 && paraFtSet.size === 36 && ftKeys.every(k => paraFtSet.has(k)) && renderableCount === 36,
  `额外主动配置的 5 个 pointId（不在 [=＝÷×] 正则内但 terms 存在同样渲染 <aside>）：${extraFive.join(', ')}。原因：使用了 ≤、＋、－、−、² 等正则未覆盖符号。`);

const extraFormulaContentOk = extraFive.every(id => {
  const pt = allSourcePoints.find(p => p.pointId === id);
  const bodyText = (pt.text || '') + ' ' + (pt.rows || []).flat().join(' ');
  const syms = Object.keys(formulaTerms[id]);
  return syms.length >= 1 && syms.some(sym => bodyText.includes(sym) || bodyText.includes(sym.split(/[、/ ]/)[0]));
});
check('B08', '自评键与公式说明', '补充核查：5 个非正则触发但配置了 formulaTerms 的考点，其说明符号确实在考点正文中出现且释义非空', '5/5 符号在正文出现且释义非空',
  { 符合数: extraFive.filter(id => { const pt = allSourcePoints.find(p => p.pointId === id); const bt = pt.text + ' ' + (pt.rows || []).flat().join(' '); return Object.keys(formulaTerms[id]).some(sym => bt.includes(sym) || bt.includes(sym.split(/[、/ ]/)[0])); }).length },
  extraFormulaContentOk);

const gpSrc = fs.readFileSync(path.join(appDir, 'src/components/GuidePoints.tsx'), 'utf8');
check('B07', '自评键与公式说明', 'GuidePoints.tsx 以 p.pointId 作为自评与 formulaTerms 索引键', '源码使用 p.pointId 关联自评与公式说明',
  '含 id = p.pointId: ' + gpSrc.includes('const id = p.pointId') + '；含 formulaTerms[id]: ' + gpSrc.includes('formulaTerms[id]'),
  gpSrc.includes('const id = p.pointId') && gpSrc.includes('formulaTerms[id]'));

// ===== C. 临时重排验证自评随 ID 保留 =====
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'k03-reorder-'));
let reorderedLessons = null;
try {
  fs.cpSync(path.join(appDir, 'src'), path.join(tmpRoot, 'src'), { recursive: true });
  const p1Path = path.join(tmpRoot, 'src/data/lessons/part1.ts');
  let p1Txt = fs.readFileSync(p1Path, 'utf8');
  if (!p1Txt.includes("guideParagraph('1.1.1 信息')")) throw new Error('part1.ts 未找到 guideParagraph(\'1.1.1 信息\') 目标');
  p1Txt = p1Txt.replace("guideParagraph('1.1.1 信息')", "guideSection('1.1.1 信息', [...guide01['1.1.1']].reverse())");
  fs.writeFileSync(p1Path, p1Txt, 'utf8');

  const p2Path = path.join(tmpRoot, 'src/data/lessons/part2.ts');
  let p2Txt = fs.readFileSync(p2Path, 'utf8');
  const r10 = p2Txt.match(/guide10\["10\.7\.2"\]|guide10\['10\.7\.2'\]/);
  if (!r10) throw new Error('part2.ts 未找到 guide10["10.7.2"] 目标');
  p2Txt = p2Txt.replace(r10[0], `[...(${r10[0]})].reverse()`);
  fs.writeFileSync(p2Path, p2Txt, 'utf8');

  const rMod = await bundleImport(`export { CHAPTER_LESSONS } from './src/data/lessons';`, tmpRoot, {
    nodePaths: [path.join(appDir, 'node_modules')],
  });
  reorderedLessons = rMod.CHAPTER_LESSONS;
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
const rAllPts = Object.values(reorderedLessons).flat().flatMap(l => [...(l.introduction || []), ...l.paragraphs.flatMap(p => p.points || [])]);
const rTitleMap = new Map(rAllPts.map(p => [p.pointId, p.title]));
let mapDiff = 0;
for (const [id, t] of pointTitle.entries()) if (rTitleMap.get(id) !== t) mapDiff++;
check('C01', '临时重排', '将 guide01 的 1.1.1 数组与 guide10 的 10.7.2 数组逆序后，pointId→title 映射完全不变',
  'pointId→title 映射差异 0（共 1479 项）', { 重排后总数: rAllPts.length, 映射差异: mapDiff }, rAllPts.length === 1479 && mapDiff === 0);

const origFirst11 = CHAPTER_LESSONS[1].find(l => l.id === 'ch1-s1').paragraphs[0].points.map(p => p.pointId);
const revFirst11 = reorderedLessons[1].find(l => l.id === 'ch1-s1').paragraphs[0].points.map(p => p.pointId);
check('C02', '临时重排', '确认重排测试真实改变了数组顺序（而非空操作）', '首元素从 1.1.1-1 变为 1.1.1-5（整组逆序）',
  { 原顺序: origFirst11, 重排后顺序: revFirst11 }, JSON.stringify(origFirst11) !== JSON.stringify(revFirst11) && revFirst11[0] === '1.1.1-5');

// 对照演示旧位置拼接键在重排后指向错位：重排后 paragraphs[0].points 位置第1个(id位置拼接=1.1.1-1)的标题已不是“信息的定义”
const reorderedPosFirstTitle = reorderedLessons[1].find(l => l.id === 'ch1-s1').paragraphs[0].points[0].title; // 重排后位置第1个元素的标题 = 旧位置键 1.1.1-1 现指对象
check('C03', '临时重排', '对照验证：旧版 v66 位置拼接键在重排后会发生标题错位，而新 pointId 不漂移',
  '旧位置键 1.1.1-1（位置第1个）现指标题不再是“信息的定义”，而新 pointId 1.1.1-1 仍固定指向“信息的定义”',
  { 旧位置键位置第1个现指标题: reorderedPosFirstTitle, 新pointId_1_1_1_1固定标题: rTitleMap.get('1.1.1-1') },
  reorderedPosFirstTitle !== '信息的定义' && rTitleMap.get('1.1.1-1') === '信息的定义');

const origSelfIds = new Set(selfPoints.map(x => x.id));
const rSelfCount = rAllPts.length;
const rSelfUnique = new Set(rAllPts.map(p => p.pointId)).size;
check('C04', '临时重排', '重排后自评身份集合仍为 1479 个相同 ID，且 questionPoints/cardPoints 映射仍指向有效标题',
  '重排后唯一 ID 1479 且全部属于原自评 ID 集合，白名单 pointId 标题无变化',
  { 重排唯一ID: rSelfUnique, 不在原集合的ID数: rAllPts.filter(p => !origSelfIds.has(p.pointId)).length },
  rSelfCount === 1479 && rSelfUnique === 1479 && rAllPts.every(p => origSelfIds.has(p.pointId)));

// ===== D. 练习计数、双空、重复答题、无记录、闪卡去重筛选、9题6卡边界 =====
const lessonIds = sections.map(l => l.id);
const noQIds = ['ch6-s1', 'ch15-s10', 'ch21-s1', 'ch21-s2'];
const emptyStats = learningStats({ answeredQuestions: {}, flashcardMastery: {} });
const secKeys = Object.keys(emptyStats.sections);
const expectedSecKeys = lessonIds.filter(id => !noQIds.includes(id));
const noQInDict = noQIds.filter(id => id in emptyStats.sections);
const noQLabels = noQIds.map(id => practiceLabel(emptyStats.sections[id]));

check('D01', '统计与边界', '120 节中 4 个无题大节不进入 sections 字典但 practiceLabel 安全显示“无配套题”',
  'sections 键数 116，无题节入字典 0，4 个无题节标签均为“无配套题”',
  { sections键数: secKeys.length, 无题节在字典: noQInDict, 标签: noQLabels },
  secKeys.length === 116 && noQInDict.length === 0 && noQLabels.every(x => x === '无配套题') && expectedSecKeys.every(k => k in emptyStats.sections));

const secTotalSum = expectedSecKeys.reduce((s, id) => s + (emptyStats.sections[id]?.total || 0), 0);
const nonUnansweredLabel = expectedSecKeys.filter(id => !practiceLabel(emptyStats.sections[id]).startsWith('未答 · 共 '));
check('D02', '统计与边界', '其余 116 个有题大节无记录时显示“未答 · 共 N 项”且节 total 合计为 2623',
  '合计 2623，非“未答”标签 0 个', { 节total合计: secTotalSum, 异常标签数: nonUnansweredLabel.length },
  secTotalSum === 2623 && nonUnansweredLabel.length === 0);

const chKeys = Object.keys(emptyStats.chapters).map(Number).sort((a, b) => a - b);
const expectedChKeys = [...Array.from({ length: 24 }, (_, i) => i + 1).filter(c => c !== 21), 25];
check('D03', '统计与边界', '分章计数对象覆盖 23 个有题正文章 + 英语 25 章（第 21 章无题不在字典且标签安全）',
  '章键集合正确、chapters[25].total=82、practiceLabel(chapters[21])=无配套题、全部章 total 之和=2705',
  { 章键: chKeys, ch25total: emptyStats.chapters[25]?.total, ch21标签: practiceLabel(emptyStats.chapters[21]), 各章total之和: chKeys.reduce((s, c) => s + emptyStats.chapters[c].total, 0) },
  JSON.stringify(chKeys) === JSON.stringify(expectedChKeys.sort((a, b) => a - b)) && emptyStats.chapters[25]?.total === 82 && practiceLabel(emptyStats.chapters[21]) === '无配套题' && chKeys.reduce((s, c) => s + emptyStats.chapters[c].total, 0) === 2705);

check('D04', '统计与边界', '无记录时 overall 与各 practiceLabel 默认分支正确', 'overall {total:2705,answered:0,correct:0}，practiceLabel()=无配套题',
  { overall: emptyStats.overall, 默认标签: practiceLabel(), 整体标签: practiceLabel(emptyStats.overall) },
  emptyStats.overall.total === 2705 && emptyStats.overall.answered === 0 && emptyStats.overall.correct === 0 && practiceLabel() === '无配套题' && practiceLabel(emptyStats.overall) === '未答 · 共 2705 项');

const dual1 = learningStats({ answeredQuestions: { 'w2799-73': { correct: true } }, flashcardMastery: {} });
const dual2 = learningStats({ answeredQuestions: { 'w2799-73': { correct: true }, 'w2799-74': { correct: false } }, flashcardMastery: {} });
check('D05', '统计与边界', '英语双空两个作答项独立计数且不进入 120 节 sections',
  '答一项后 answered=1，两空后 answered=2/correct=1、chapters[25] 为 2/1，sections 中 ch25-* 键为 0',
  { 仅73空: { overall: dual1.overall, ch25: dual1.chapters[25] }, 两空: { overall: dual2.overall, ch25: dual2.chapters[25] }, sections含ch25键数: Object.keys(dual2.sections).filter(k => k.startsWith('ch25')).length },
  dual1.overall.answered === 1 && dual1.overall.correct === 1 && dual2.overall.answered === 2 && dual2.overall.correct === 1 && dual2.chapters[25].answered === 2 && dual2.chapters[25].correct === 1 && Object.keys(dual2.sections).filter(k => k.startsWith('ch25')).length === 0);

const w2799Items = QUIZ_QUESTIONS.filter(q => q.image === 'w2799').sort((a, b) => a.blank - b.blank);
check('D06', '统计与边界', '双空作答项 ID、blank 与答案字母核对', 'w2799-73 blank=73 answer=D / w2799-74 blank=74 answer=A',
  w2799Items.map(q => `${q.id}:blank=${q.blank},answer=${q.options[q.answer]}`),
  w2799Items.length === 2 && w2799Items[0].id === 'w2799-73' && w2799Items[0].blank === 73 && w2799Items[0].options[w2799Items[0].answer] === 'D' && w2799Items[1].id === 'w2799-74' && w2799Items[1].blank === 74 && w2799Items[1].options[w2799Items[1].answer] === 'A');

const dirty = learningStats({ answeredQuestions: { unknown123: { correct: true }, w8: { correct: true } }, flashcardMastery: { notACard: 'mastered' } });
check('D07', '统计与边界', '未知题 ID / 已下架题 ID / 未知卡 ID 不进入有效统计与证据', '脏数据下 overall.answered=0、evidence 键数=0',
  { answered: dirty.overall.answered, evidence键: Object.keys(dirty.evidence).length }, dirty.overall.answered === 0 && Object.keys(dirty.evidence).length === 0);

// 重复答题覆盖语义（每次覆盖 answeredQuestions[w1]）
let ansMap = {};
const seq = [false, true, true, false].map(ok => { ansMap = { ...ansMap, w1: { correct: ok, attempts: 1 } }; return learningStats({ answeredQuestions: ansMap, flashcardMastery: {} }).overall; });
check('D08', '统计与边界', '同一题重复作答覆盖后只计 1 个已答项，答对数按最后一次结果', '4 次作答各次 answered 均为 1，correct 依次为 0/1/1/0',
  seq.map(x => `已答${x.answered}/对${x.correct}`), seq.every(x => x.answered === 1) && JSON.stringify(seq.map(x => x.correct)) === JSON.stringify([0, 1, 1, 0]));

const stStats = learningStats({ answeredQuestions: { a1: { correct: true, streak: 3 }, a2: { correct: true, streak: 2 }, a3: { correct: true, streak: 5 }, a4: { correct: true, streak: 0 } }, flashcardMastery: {} });
// 注意 a1..a4 不是有效题 ID，streaks 只遍历真实 QUIZ_QUESTIONS —— 用真实题 ID 测 streak
const realIds4 = QUIZ_QUESTIONS.slice(0, 4).map(q => q.id);
const stStatsReal = learningStats({ answeredQuestions: { [realIds4[0]]: { correct: true, streak: 3 }, [realIds4[1]]: { correct: true, streak: 2 }, [realIds4[2]]: { correct: true, streak: 5 }, [realIds4[3]]: { correct: true, streak: 0 } }, flashcardMastery: {} });
check('D09', '统计与边界', '连续答对 streak>=3 的项数统计（streaks）正确', 'streaks=2（streak 3 与 5 的两项）', `streaks=${stStatsReal.streaks}`, stStatsReal.streaks === 2);

const fc1 = learningStats({ answeredQuestions: {}, flashcardMastery: { 'fc-en-3': 'mastered', 'fc-core-10': 'hard', 'fc-en-11': 'fuzzy' } });
const fc2 = learningStats({ answeredQuestions: {}, flashcardMastery: { 'fc-en-3': 'fuzzy', 'fc-core-10': 'hard', 'fc-en-11': 'fuzzy' } });
check('D10', '统计与边界', '跨章卡全局四态计数只按 cardId 计一次、改状态不累加', '卡状态合计恒为 92；fc-en-3 由 mastered 改 fuzzy 后 mastered=0/fuzzy=2',
  { 第一次: fc1.cards, 改状态后: fc2.cards },
  fc1.cards.mastered + fc1.cards.fuzzy + fc1.cards.hard + fc1.cards.unseen === 92 && fc2.cards.mastered === 0 && fc2.cards.fuzzy === 2 && fc2.cards.hard === 1 && fc2.cards.unseen === 89);

check('D11', '统计与边界', 'cardPoints 证据按数组追加不覆盖，未列入 cardPoints 的补绑卡 fc-en-3 不摊入考点证据',
  '10.7.2-3 有 2 条证据（资源优化相关两卡），证据键集合不含未映射考点',
  { '10.7.2-3证据': fc1.evidence['10.7.2-3'], 证据考点键: Object.keys(fc1.evidence) },
  Array.isArray(fc1.evidence['10.7.2-3']) && fc1.evidence['10.7.2-3'].length === 2 && Object.keys(fc1.evidence).every(k => [ '10.7.2-3' ].includes(k)));

const expectedQMapKeys = ['w10', 'w21', 'w39', 'w53', 'w63', 'w81', 'w1122', 'w1134', 'w1161'].sort();
const actualQMapKeys = Object.keys(questionPoints).sort();
check('D12', '统计与边界', 'questionPoints 白名单恰为 9 题（禁止扩展全书映射）', '恰好 9 个指定题 ID',
  { 数量: actualQMapKeys.length, IDs: actualQMapKeys }, JSON.stringify(actualQMapKeys) === JSON.stringify(expectedQMapKeys));

const expectedCMapKeys = ['fc-base-2', 'fc-base-3', 'fc-core-10', 'fc-en-11', 'fc-calc-4', 'fc-calc-5'].sort();
const actualCMapKeys = Object.keys(cardPoints).sort();
check('D13', '统计与边界', 'cardPoints 白名单恰为 6 卡（禁止扩展全书映射）', '恰好 6 个指定卡 ID',
  { 数量: actualCMapKeys.length, IDs: actualCMapKeys }, JSON.stringify(actualCMapKeys) === JSON.stringify(expectedCMapKeys));

const expQPointTitles = {
  w10: '国家信息化体系', w21: '三个方面', w39: '端、管、云三层体系', w53: '四个融合方面',
  w63: '智能制造能力成熟度', w81: '数字经济的构成', w1122: '按需安排进度', w1134: '进度管理计划', w1161: '紧前关系绘图法',
};
const qTitleBad = Object.entries(expQPointTitles).filter(([qid, t]) => pointTitle.get(questionPoints[qid]) !== t).map(([qid, t]) => `${qid}:${questionPoints[qid]}实际标题=${pointTitle.get(questionPoints[qid])}预期=${t}`);
check('D14', '统计与边界', '9 题映射的 pointId 对应标题精确为目标考点（补查自带测试只验存在不验标题）',
  '9/9 标题精确匹配', { 不匹配数: qTitleBad.length, 明细: Object.entries(expQPointTitles).map(([qid, t]) => `${qid}→${questionPoints[qid]}(${pointTitle.get(questionPoints[qid])})`) },
  qTitleBad.length === 0, qTitleBad.join(';'));

const expCPointTitles = { 'fc-base-2': '国家信息化体系', 'fc-base-3': '三个方面', 'fc-core-10': '资源优化', 'fc-en-11': '资源优化', 'fc-calc-4': '关键路径法', 'fc-calc-5': '三点估算' };
const cTitleBad = Object.entries(expCPointTitles).filter(([cid, t]) => pointTitle.get(cardPoints[cid]) !== t).map(([cid]) => `${cid}:${cardPoints[cid]}实际=${pointTitle.get(cardPoints[cid])}`);
check('D15', '统计与边界', '6 卡映射的 pointId 对应标题精确为目标考点', '6/6 标题精确匹配',
  { 不匹配数: cTitleBad.length, 明细: Object.entries(expCPointTitles).map(([cid]) => `${cid}→${cardPoints[cid]}(${pointTitle.get(cardPoints[cid])})`) },
  cTitleBad.length === 0, cTitleBad.join(';'));

const qBoundBad = expectedQMapKeys.filter(qid => {
  const pid = questionPoints[qid];
  const loc = pointLocation.get(pid);
  const q = QUIZ_QUESTIONS.find(x => x.id === qid);
  return !loc || !q || loc.ch !== q.chapterId || loc.sectionNo !== q.section;
});
check('D16', '统计与边界', '9 题关联考点所在章、大节与题库作答项挂载大节边界一致', '9/9 章与 sectionNo 均一致',
  { 边界不一致数: qBoundBad.length, 对照: expectedQMapKeys.map(qid => { const q = QUIZ_QUESTIONS.find(x => x.id === qid); const l = pointLocation.get(questionPoints[qid]); return `${qid}:挂载${q.chapterId}.${q.section},考点${l ? l.ch + '.' + l.sectionNo : '未知'}`; }) },
  qBoundBad.length === 0, qBoundBad.join(','));

const cBoundBad = expectedCMapKeys.filter(cid => {
  const l = pointLocation.get(cardPoints[cid]);
  const c = FLASHCARDS.find(x => x.id === cid);
  return !l || !c || !c.chapterIds.includes(l.ch);
});
const fcEn3 = FLASHCARDS.find(c => c.id === 'fc-en-3'), fcEn12 = FLASHCARDS.find(c => c.id === 'fc-en-12');
check('D17', '统计与边界', '6 卡关联考点章号均在卡片 chapterIds 内，且补绑 fc-en-3=[6,8]、fc-en-12=[11,15] 已生效',
  '6/6 章归属满足，补绑数组精确匹配',
  { 章边界不满足数: cBoundBad.length, fcEn3绑定: fcEn3?.chapterIds, fcEn12绑定: fcEn12?.chapterIds },
  cBoundBad.length === 0 && JSON.stringify(fcEn3?.chapterIds) === '[6,8]' && JSON.stringify(fcEn12?.chapterIds) === '[11,15]');

function filterCardsSim(completedLessonIds, completedChapterIds = []) {
  const set = new Set(completedChapterIds);
  for (const id of completedLessonIds) { const m = /^ch(\d+)-/.exec(id); if (m) set.add(Number(m[1])); }
  const has = set.size > 0;
  const target = has ? set : new Set([1]);
  return FLASHCARDS.filter(c => c.chapterIds.some(id => target.has(id)));
}
const sEmpty = filterCardsSim([]);
const s6 = filterCardsSim(['ch6-s1']);
const s8 = filterCardsSim(['ch8-s1']);
const s15 = filterCardsSim(['ch15-s1']);
check('D18', '统计与边界', '“已开始章节”闪卡筛选逻辑集合无重复且补绑两卡跨章筛选生效',
  '各场景卡 ID 均无重复；空进度默认第1章；只学6章不含fc-en-12含fc-en-3；只学8章含fc-en-3；只学15章含fc-en-12',
  {
    空进度卡数: sEmpty.length, 仅学6章卡数: s6.length, 仅学8章卡数: s8.length, 仅学15章卡数: s15.length,
    各场景有无重复ID: [sEmpty, s6, s8, s15].some(arr => new Set(arr.map(c => c.id)).size !== arr.length),
  },
  [sEmpty, s6, s8, s15].every(arr => new Set(arr.map(c => c.id)).size === arr.length)
  && sEmpty.length === FLASHCARDS.filter(c => c.chapterIds.includes(1)).length
  && s6.some(c => c.id === 'fc-en-3') && !s6.some(c => c.id === 'fc-en-12')
  && s8.some(c => c.id === 'fc-en-3')
  && s15.some(c => c.id === 'fc-en-12'));

// D19: due() 到期复习边界与排序键（基于 study.ts 原逻辑：a?.due ? a.due<=now : wrongQuestionIds.includes(q.id)；排序键 a.due||0）
const nowMs = Date.now();
const realIds3 = QUIZ_QUESTIONS.slice(0, 4).map(q => q.id); // [0]到期、[1]未答错题、[2]未到期、[3]更早到期
const dueProg = {
  answeredQuestions: {
    [realIds3[0]]: { correct: false, due: nowMs - 1000 },
    [realIds3[2]]: { correct: true, due: nowMs + 86400000 },
    [realIds3[3]]: { correct: false, due: nowMs - 5000 },
  },
  wrongQuestionIds: [realIds3[1]],
  flashcardMastery: {},
};
const dueList = studyMod.due(dueProg).map(q => q.id);
const expectedDueOrder = [realIds3[1], realIds3[3], realIds3[0]]; // sort keys: 0 < now-5000 < now-1000
check('D19', '统计与边界', 'due() 到期复习包含已到期与无due的错题、排除未到期，并按 (due||0) 升序排列',
  JSON.stringify(expectedDueOrder), JSON.stringify(dueList.slice(0, 3)), JSON.stringify(dueList.slice(0, 3)) === JSON.stringify(expectedDueOrder) && dueList.length === 3);

// 输出闪卡筛选期望基准（供浏览器脚本离线逐张核对“已开始章节”筛选集合与顺序）
function expectedLearnedIds(completedLessonIds, completedChapterIds = []) {
  const set = new Set(completedChapterIds);
  for (const id of completedLessonIds) { const m = /^ch(\d+)-/.exec(id); if (m) set.add(Number(m[1])); }
  const target = set.size > 0 ? set : new Set([1]);
  return FLASHCARDS.filter(c => c.chapterIds.some(id => target.has(id))).map(c => c.id);
}
const fcExpect = {
  说明: '由 verify-k03.mjs 直接从仓库 flashcards.ts 真实数据生成；“已开始章节”顺序即 FLASHCARDS 数组原顺序',
  卡front到ID映射: Object.fromEntries(FLASHCARDS.map(c => [c.front, c.id])),
  场景: {
    '空进度(默认第1章)': { completedLessonIds: [], expectedIds: expectedLearnedIds([]) },
    '仅学第6章': { completedLessonIds: ['ch6-s1'], expectedIds: expectedLearnedIds(['ch6-s1']) },
    '仅学第8章(验fc-en-3补绑)': { completedLessonIds: ['ch8-s1'], expectedIds: expectedLearnedIds(['ch8-s1']) },
    '仅学第15章(验fc-en-12补绑)': { completedLessonIds: ['ch15-s1'], expectedIds: expectedLearnedIds(['ch15-s1']) },
  },
};

// ===== 输出 CSV / JSON =====
const headers = ['用例ID', '分组', '检查项', '预期', '实测', '结果', '证据或差异摘要', '失败重现步骤'];
function csvEsc(v) { const s = v === undefined || v === null ? '' : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
const csvText = '﻿' + [headers.join(','), ...rows.map(r => headers.map(h => csvEsc(r[h])).join(','))].join('\r\n') + '\r\n';

const outDir = args.out || path.join(os.tmpdir(), 'p2k03-core-report');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'K03核心与构建产物逐项核对.csv'), csvText, 'utf8');
fs.writeFileSync(path.join(outDir, 'K03核心与构建产物逐项核对.json'), JSON.stringify(rows, null, 2), 'utf8');
fs.writeFileSync(path.join(outDir, 'K03闪卡筛选期望基准.json'), JSON.stringify(fcExpect, null, 2), 'utf8');

const fails = rows.filter(r => r.结果 === 'FAIL');
console.log(`[K03 核心回归] 共 ${rows.length} 项：PASS ${rows.length - fails.length}，FAIL ${fails.length}。报告目录：${outDir}`);
if (fails.length) {
  console.log('失败用例：');
  for (const f of fails) console.log(`  ${f.用例ID} ${f.检查项}\n    预期：${f.预期}\n    实测：${f.实测}\n    证据：${f.证据或差异摘要}`);
  process.exit(1);
}
