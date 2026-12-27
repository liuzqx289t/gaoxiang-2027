#!/usr/bin/env node
/**
 * P2-K01 学习统计与考点关联只读核查 — 可复跑脚本（零外部依赖，仅 Node 内置模块）
 *
 * 用法：
 *   1) 一键复核（默认模式，对比同目录已提交的基准 JSON/CSV，不写入仓库）：
 *      node logs/records/<本目录>/audit-p2k01.cjs
 *      可选指定 App 源码目录：node audit-p2k01.cjs --app /path/to/gaoxiang-app
 *   2) 重新生成全部 CSV/JSON 到指定目录：
 *      node audit-p2k01.cjs --out /tmp/p2k01-out
 *
 * 硬边界：
 *   - 只读 src/data 下的课程、题库元数据、闪卡及 scripts/check-bank.mjs 文本；
 *   - 绝不读取 public/ 下任何 .webp 图片，不做截图转录/OCR；
 *   - 不修改 gaoxiang-app、App 代码或任何生产数据；
 *   - 语义单点定位仅限第1章与第10章各10道分层样本题 + 对应关联闪卡（各章绑定闪卡不足10张故全取），
 *     不扩展全书语义映射；非“单一考点”行强制三级段落与考点标题留空。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');

const SCRIPT_DIR = __dirname;
const VERDICTS_PATH = path.join(SCRIPT_DIR, 'sample-curated-verdicts.json');

function parseArgs(argv) {
  const out = { app: '', out: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--app') out.app = path.resolve(argv[++i]);
    else if (argv[i] === '--out') out.out = path.resolve(argv[++i]);
    else throw new Error('未知参数: ' + argv[i]);
  }
  return out;
}

function findAppDir(explicit) {
  if (explicit) {
    const p = path.join(explicit, 'src/data/practice.ts');
    if (!fs.existsSync(p)) throw new Error('--app 目录无效，找不到 src/data/practice.ts: ' + explicit);
    return explicit;
  }
  const starts = [SCRIPT_DIR, process.cwd()];
  for (const start of starts) {
    let cur = path.resolve(start);
    for (let i = 0; i < 8; i++) {
      const cand = path.join(cur, 'gaoxiang-app');
      if (fs.existsSync(path.join(cand, 'src/data/practice.ts'))) return cand;
      if (fs.existsSync(path.join(cur, 'src/data/practice.ts'))) return cur;
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
  }
  throw new Error('未自动定位到 gaoxiang-app，请用 --app 参数指定路径');
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
const toLocal = (val) => JSON.parse(JSON.stringify(val));

// ---------- 1. 只读加载并原样求值源码 ----------
function loadRepoData(appDir) {
  const srcFiles = [];
  function readRel(rel) {
    const full = path.join(appDir, rel);
    const text = fs.readFileSync(full, 'utf8');
    srcFiles.push({ path: 'gaoxiang-app/' + rel.replace(/\\/g, '/'), sha256: sha256(Buffer.from(text, 'utf8')) });
    return text;
  }

  // guide01..24: 提取纯数据字面量对象
  const guides = {};
  for (let i = 1; i <= 24; i++) {
    const t = readRel(`src/data/lessons/guide${String(i).padStart(2, '0')}.ts`);
    const m = t.match(/export const guide\d+[^=]*=\s*\{/);
    assert.ok(m, `guide${i} 导出字面量未找到`);
    const s = m.index + m[0].length - 1, e = t.indexOf('\n};', s);
    assert.ok(e > s, `guide${i} 对象结束位置异常`);
    guides[i] = toLocal(vm.runInNewContext('(' + t.slice(s, e + 2) + ')', Object.create(null), { timeout: 5000 }));
  }

  // part1..4: 在同一 vm 上下文原样执行（保留 GuidePoint 引用，便于精确反查三级小节键）
  const ctx = vm.createContext({ console });
  for (let i = 1; i <= 24; i++) ctx['guide' + String(i).padStart(2, '0')] = guides[i];
  // 注：guides 来自另一 realm 的字面量，直接放入 ctx 时，为保留数组/对象引用同一性，guideXX 与 part 在同一 ctx 执行更稳妥。
  // 上面 guides[i] 已由 JSON 深拷贝为当前 realm 普通对象，传入 ctx 后引用一致。

  const gsSrc = readRel('src/data/lessons/guideSection.ts')
    .replace(/^import[\s\S]*?;\s*$/gm, '')
    .replace('export function guideSection(heading: string, points: GuidePoint[])', 'globalThis.guideSection = function guideSection(heading, points)');
  vm.runInContext(gsSrc, ctx, { timeout: 5000 });

  const g1Src = readRel('src/data/lessons/guide01.ts');
  const gpCode = g1Src.slice(g1Src.indexOf('export function guideParagraph'))
    .replace('export function guideParagraph(heading: string)', 'globalThis.guideParagraph = function guideParagraph(heading)');
  vm.runInContext(gpCode, ctx, { timeout: 5000 });

  for (let p = 1; p <= 4; p++) {
    const t = readRel(`src/data/lessons/part${p}.ts`)
      .replace(/^import[\s\S]*?;\s*$/gm, '')
      .replace(`export const LESSONS_PART_${p}: Record<number, ChapterLessonSection[]> =`, `globalThis.LESSONS_PART_${p} =`);
    vm.runInContext(t, ctx, { timeout: 5000 });
  }

  // 建立 GuidePoint 对象引用 -> 所属 guideXX 键 的映射（同一 realm 对象引用直接可比）
  const ptRefMap = new Map();
  for (let c = 1; c <= 24; c++) {
    for (const k of Object.keys(guides[c])) {
      guides[c][k].forEach((pt, idx) => ptRefMap.set(pt, { key: k, idx }));
    }
  }

  const rawLessons = vm.runInContext('({ ...LESSONS_PART_1, ...LESSONS_PART_2, ...LESSONS_PART_3, ...LESSONS_PART_4 })', ctx);
  const CHAPTER_LESSONS = {};
  for (const cStr of Object.keys(rawLessons)) {
    const c = Number(cStr);
    CHAPTER_LESSONS[c] = rawLessons[cStr].map(sec => {
      const paras = (sec.paragraphs || []).map(p => ({
        heading: p.heading,
        keys: [...new Set((p.points || []).map(pt => (ptRefMap.get(pt) || {}).key).filter(Boolean))],
        points: toLocal(p.points || []),
      }));
      return {
        id: sec.id, sectionNo: sec.sectionNo, title: sec.title,
        paragraphs: paras,
        introCount: Array.isArray(sec.introduction) ? sec.introduction.length : 0,
        introPoints: toLocal(sec.introduction || []),
        paragraphPointCount: paras.reduce((s, p) => s + p.points.length, 0),
      };
    });
  }

  // practice.ts rows 数组字面量
  const prSrc = readRel('src/data/practice.ts');
  const prStart = prSrc.indexOf('[', prSrc.indexOf('= [') + 2);
  const prEnd = prSrc.lastIndexOf(']');
  const rows = toLocal(vm.runInNewContext('(' + prSrc.slice(prStart, prEnd + 1) + ')', Object.create(null), { timeout: 5000 }));

  // questions.ts 原样执行（仅剥离 TS 类型标注与 import/export 语法，逻辑逐字符保留）
  const qSrc = readRel('src/data/questions.ts')
    .replace(/^import[\s\S]*?;\s*$/gm, '')
    .replace(/function category\(c:number\):QuizQuestion\['category'\]/, 'function category(c)')
    .replace('export const QUIZ_QUESTIONS: QuizQuestion[]=', 'globalThis.QUIZ_QUESTIONS =')
    .replace('(letter,index):QuizQuestion=>', '(letter,index)=>')
    .replace("'ABCD'.indexOf(letter) as QuizQuestion['answer']", "'ABCD'.indexOf(letter)");
  const qctx = vm.createContext({ rows });
  vm.runInContext(qSrc, qctx, { timeout: 5000 });
  const qs = toLocal(qctx.QUIZ_QUESTIONS);

  // reviewedAnswers.ts answerNotes
  const raSrc = readRel('src/data/reviewedAnswers.ts');
  const am = raSrc.match(/export const answerNotes[^=]*=\s*\{/);
  assert.ok(am, 'answerNotes 导出未找到');
  const aStart = am.index + am[0].length - 1, aEnd = raSrc.lastIndexOf('}');
  const answerNotes = toLocal(vm.runInNewContext('(' + raSrc.slice(aStart, aEnd + 1) + ')', Object.create(null), { timeout: 5000 }));

  // check-bank.mjs excluded
  const cbSrc = readRel('scripts/check-bank.mjs');
  const exMatch = cbSrc.match(/const excluded\s*=\s*\[([\s\S]*?)\];/);
  const excluded = exMatch[1].split(',').map(s => Number(s.trim())).filter(n => Number.isFinite(n) && n > 0);

  // chapters.ts 章名
  const chSrc = readRel('src/data/chapters.ts');
  const cm = chSrc.match(/export const CHAPTER_GUIDES[^=]*=\s*\[/);
  const cStart = cm.index + cm[0].length - 1, cEnd = chSrc.indexOf('\n];', cStart);
  const chapterGuides = toLocal(vm.runInNewContext('(' + chSrc.slice(cStart, cEnd + 2) + ')', Object.create(null), { timeout: 5000 }));

  // flashcards.ts
  const ft = readRel('src/data/flashcards.ts');
  const fm = ft.match(/export const FLASHCARDS[^=]*=\s*\[/);
  const fsStart = fm.index + fm[0].length - 1, fsEnd = ft.lastIndexOf(']');
  const cards = toLocal(vm.runInNewContext('(' + ft.slice(fsStart, fsEnd + 1) + ')', Object.create(null), { timeout: 5000 }));

  // 另只读检索 MemoryView.tsx 中的过滤代码行（纯文本核查，不改）
  let memoryViewEvidence = '';
  try {
    const mvSrc = readRel('src/components/MemoryView.tsx');
    const lines = mvSrc.split(/\r?\n/);
    const someLine = lines.findIndex(l => l.includes('FLASHCARDS.filter((c) => c.chapterIds.some('));
    if (someLine >= 0) {
      const m = mvSrc.match(/^\/\/ Derive learned chapters[\s\S]*?\}, \[hasLearned, learnedChapterIds\]\);/m);
      memoryViewEvidence = m ? m[0] : lines.slice(Math.max(0, someLine - 18), someLine + 2).join('\n');
    }
    if (!mvSrc.includes('c.chapterIds.some(') || !mvSrc.includes("m = /^ch(\\d+)-/")) {
      throw new Error('MemoryView.tsx 闪卡过滤逻辑与预期不符，请人工复核');
    }
  } catch (e) {
    if (e.code === 'ENOENT') memoryViewEvidence = '（未提供 MemoryView.tsx，跳过前端过滤行文本摘录；闪卡绑定规则仍按 types.ts 注释）';
    else throw e;
  }

  srcFiles.sort((a, b) => a.path.localeCompare(b.path));
  return { guides, CHAPTER_LESSONS, rows, qs, answerNotes, excluded, chapterGuides, cards, srcFiles, memoryViewEvidence };
}

// ---------- 2. CSV 编解码（UTF-8 BOM + CRLF，支持字段内换行/逗号/引号） ----------
function csvEscape(val) {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}
function toCsvText(headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const r of rows) lines.push(headers.map(h => csvEscape(r[h])).join(','));
  return '﻿' + lines.join('\r\n') + '\r\n';
}
function parseCsvText(text) {
  let s = text;
  if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
  const rows = [];
  let cur = [], field = '', inQ = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      if (ch === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ',') { cur.push(field); field = ''; }
      else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && s[i + 1] === '\n') i++;
        cur.push(field); field = '';
        if (cur.length > 1 || cur[0] !== '') rows.push(cur);
        cur = [];
      } else field += ch;
    }
  }
  if (field !== '' || cur.length) { cur.push(field); rows.push(cur); }
  const headers = rows.shift() || [];
  return rows.map(r => {
    const o = {};
    headers.forEach((h, idx) => { o[h] = r[idx] === undefined ? '' : r[idx]; });
    return o;
  });
}
function assertCsvRoundTrip(headers, rows, name) {
  const text = toCsvText(headers, rows);
  assert.strictEqual(text.charCodeAt(0), 0xFEFF, name + ' 缺少 UTF-8 BOM');
  const parsed = parseCsvText(text);
  assert.strictEqual(parsed.length, rows.length, name + ' CSV 解析行数不一致');
  for (let i = 0; i < rows.length; i++) {
    for (const h of headers) {
      assert.strictEqual(parsed[i][h], String(rows[i][h] === undefined || rows[i][h] === null ? '' : rows[i][h]), `${name} 第${i + 1}行字段 ${h} CSV 往返不一致`);
    }
  }
  return text;
}

// ---------- 3. 词项重合辅助（仅用于样本证据展示，不作强配依据） ----------
function clean(s) { return String(s || '').replace(/【|】/g, '').replace(/\s+/g, ''); }
function sharedKeyPhrases(kw, pointText) {
  const s = clean(kw), t = clean(pointText);
  const found = new Set();
  // 提取 keywords 中长度>=3 的中文连续片段里在考点正文出现的 3/4 字片段（排除纯通用词）
  const generic = new Set(['的是', '的是', '不正确', '正确的是', '以下', '下列', '说法', '属于', '包括', '项目', '管理', '进度', '的是', '关于']);
  for (let len = 4; len >= 3; len--) {
    for (let i = 0; i + len <= s.length; i++) {
      const sub = s.slice(i, i + len);
      if (!/^[一-龥]+$/.test(sub)) continue;
      if (generic.has(sub)) continue;
      if (t.includes(sub) && ![...found].some(u => u.includes(sub))) found.add(sub);
    }
  }
  return [...found].slice(0, 6);
}

function parseChapterMentions(str) {
  const s = String(str || '');
  const out = new Set();
  const re = /第(\d+(?:\s*[/、]\s*\d+)*(?:\s*[–\-~至]\s*\d+)?)章/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const expr = m[1];
    if (/[–\-~至]/.test(expr)) {
      const [a, b] = expr.split(/[–\-~至]/).map(x => Number(x.trim()));
      if (a <= b && b - a <= 30) for (let i = a; i <= b; i++) out.add(i);
    } else {
      expr.split(/[/、]/).forEach(x => { const n = Number(x.trim()); if (n > 0) out.add(n); });
    }
  }
  return [...out].sort((a, b) => a - b);
}

// ---------- 4. 主计算流程 ----------
function computeAll(appDir, curated) {
  const d = loadRepoData(appDir);
  const { guides, CHAPTER_LESSONS, rows, qs, answerNotes, excluded, chapterGuides, cards } = d;
  const validCourseChs = new Set(Object.keys(CHAPTER_LESSONS).map(Number)); // 1..24
  const chapterTitleMap = {};
  for (const g of chapterGuides) chapterTitleMap[g.id] = g.title;

  const secMap = new Map(); // "ch.sec" -> lesson section object
  for (const c of Object.keys(CHAPTER_LESSONS).map(Number).sort((a, b) => a - b)) {
    for (const s of CHAPTER_LESSONS[c]) secMap.set(`${c}.${s.sectionNo}`, { ch: c, ...s });
  }

  // 定位层级 -> 大节反查表（三级小节键 -> 所属大节 ch.sec）
  const paraKeyToSec = new Map();
  for (const [kSec, s] of secMap.entries()) {
    s.paragraphs.forEach(p => p.keys.forEach(k => {
      assert.ok(!paraKeyToSec.has(k) || paraKeyToSec.get(k) === kSec, `三级小节键 ${k} 跨大节重复挂载: ${paraKeyToSec.get(k)} vs ${kSec}`);
      paraKeyToSec.set(k, kSec);
    }));
  }

  // --- 4.1 题库关联逐项硬核查 ---
  const qIds = new Set(qs.map(q => q.id));
  const qImages = new Set(qs.map(q => q.image));
  const rowImages = rows.map(r => r[0]);
  const rowImageSet = new Set(rowImages);
  const dupRowImages = rowImages.filter((x, i) => rowImages.indexOf(x) !== i);
  const dupQIds = qs.map(q => q.id).filter((x, i, a) => a.indexOf(x) !== i);

  const excludedSet = new Set(excluded.map(n => 'w' + n));
  assert.strictEqual(excludedSet.size, excluded.length, 'excluded 存在重复数字');
  const expectedAllImages = Array.from({ length: 2805 }, (_, i) => 'w' + (i + 1));
  const unregisteredMissing = expectedAllImages.filter(im => !rowImageSet.has(im) && !excludedSet.has(im));
  const excludedStillLive = rows.filter(r => excludedSet.has(r[0])).map(r => r[0]);

  const orphanAnswerNotes = Object.keys(answerNotes).filter(k => !qIds.has(k));
  const lettersAnomalies = [];
  const chQStats = {};
  function ensureCh(ch) {
    if (!chQStats[ch]) chQStats[ch] = { rows: 0, qs: 0, sec0Rows: 0, badCh: 0, badSec: 0, secSet: new Set(), noMap: new Map(), lettersBad: 0 };
    return chQStats[ch];
  }

  for (const r of rows) {
    const [image, ch, sec, no, source, letters] = r;
    const st = ensureCh(ch);
    st.rows++;
    st.secSet.add(sec);
    if (sec === 0) st.sec0Rows++;
    if (!st.noMap.has(sec)) st.noMap.set(sec, new Map());
    const nm = st.noMap.get(sec);
    nm.set(no, (nm.get(no) || 0) + 1);

    if (ch === 25) {
      if (sec !== 0) st.badSec++; // 25 章合法要求 section=0，非 0 才记异常
    } else if (ch === 21) {
      // 派单：第21章无题不作错挂（若出现题则由下面课程大节存在性判定，此处 ch21 在课程中有大节）
      if (!validCourseChs.has(ch) || !secMap.has(`${ch}.${sec}`)) st.badSec++;
    } else if (!validCourseChs.has(ch)) {
      st.badCh++;
    } else if (!Number.isInteger(sec) || sec < 1 || !secMap.has(`${ch}.${sec}`)) {
      st.badSec++;
    }
    if (typeof letters !== 'string' || !/^[A-D]{1,2}$/.test(letters) || (letters.length === 2 && image !== 'w2799') || (image === 'w2799' && letters !== 'DA')) {
      st.lettersBad++;
      lettersAnomalies.push({ image, ch, sec, letters });
    }
  }
  for (const q of qs) ensureCh(q.chapterId).qs++;

  // w2799 双空核验
  const w2799Qs = qs.filter(q => q.image === 'w2799').sort((a, b) => a.blank - b.blank);
  const w2799Ok = w2799Qs.length === 2 && w2799Qs[0].id === 'w2799-73' && w2799Qs[0].answer === 3 && w2799Qs[0].blank === 73
    && w2799Qs[1].id === 'w2799-74' && w2799Qs[1].answer === 0 && w2799Qs[1].blank === 74;

  // 分章汇总表（24 章 + 25 章 + 合计 = 26 行）
  const chapterSummary = [];
  for (let ch = 1; ch <= 25; ch++) {
    const st = chQStats[ch] || { rows: 0, qs: 0, sec0Rows: 0, badCh: 0, badSec: 0, secSet: new Set(), noMap: new Map(), lettersBad: 0 };
    const courseSecs = Object.keys(CHAPTER_LESSONS).map(Number).includes(ch) ? CHAPTER_LESSONS[ch] : [];
    const noQSecs = courseSecs.filter(s => !rows.some(r => r[1] === ch && r[2] === s.sectionNo));
    const dupNoGroups = [...st.noMap.values()].reduce((s, nm) => s + [...nm.values()].filter(cnt => cnt > 1).length, 0);
    let chName, mode, note = '';
    if (ch === 25) {
      chName = '第25章 专业英语（题库章节号，CHAPTER_LESSONS 无25章）';
      mode = '英语章单列（section=0）';
      note = 'section=0 全部合法单列（共 ' + st.sec0Rows + ' 原题）；唯一双空 w2799 拆为 w2799-73(D) 与 w2799-74(A)，故作答项比原题多 1';
    } else {
      chName = chapterTitleMap[ch] || `第${ch}章`;
      mode = ch === 21 ? '正文章（第21章无题合规特例）' : '正文章（1–24章）';
      if (ch === 21) note = '第21章无有效题，按派单规则不作错挂；课程有 21.1 工程经济学、21.2 运筹学 2 节无题';
    }
    chapterSummary.push({
      chapterId: String(ch), 章名称: chName, 统计口径: mode,
      课程大节数: courseSecs.length,
      有题课程大节数: courseSecs.length - noQSecs.length,
      无题课程大节数: noQSecs.length,
      无题大节明细: noQSecs.map(s => `${s.sectionNo} ${s.title}`).join('；'),
      原题数: st.rows, 作答项数: st.qs, 作答项减原题差额: st.qs - st.rows,
      section为0原题数: st.sec0Rows,
      chapterId越界原题数: st.badCh,
      section越界或无对应大节原题数: st.badSec,
      重复image原题数: new Set(dupRowImages).size ? rows.filter(r => dupRowImages.includes(r[0])).length : 0,
      重复作答项ID数: dupQIds.length,
      同大节重复no组数: dupNoGroups,
      letters异常原题数: st.lettersBad,
      备注: note,
    });
  }
  const sumKeys = ['课程大节数', '有题课程大节数', '无题课程大节数', '原题数', '作答项数', '作答项减原题差额', 'section为0原题数', 'chapterId越界原题数', 'section越界或无对应大节原题数', '重复image原题数', '重复作答项ID数', '同大节重复no组数', 'letters异常原题数'];
  const totalRow = { chapterId: '全部', 章名称: '全库合计（第1–24章 + 第25章英语单列）', 统计口径: '总计', 无题大节明细: '全部无题大节：6.1 PMBOK的发展；15.10 风险管理示例；21.1 工程经济学；21.2 运筹学', 备注: '第1–24章小计：原题 ' + chapterSummary.slice(0, 24).reduce((s, r) => s + r.原题数, 0) + '、作答项 ' + chapterSummary.slice(0, 24).reduce((s, r) => s + r.作答项数, 0) + '；第25章英语单列：原题 81、作答项 82；合计 2704/2705' };
  for (const k of sumKeys) totalRow[k] = chapterSummary.reduce((s, r) => s + r[k], 0);
  // 按列序排合计字段
  const chapterCols = ['chapterId', '章名称', '统计口径', '课程大节数', '有题课程大节数', '无题课程大节数', '无题大节明细', '原题数', '作答项数', '作答项减原题差额', 'section为0原题数', 'chapterId越界原题数', 'section越界或无对应大节原题数', '重复image原题数', '重复作答项ID数', '同大节重复no组数', 'letters异常原题数', '备注'];
  const orderedChapterSummary = chapterSummary.concat([Object.fromEntries(chapterCols.map(k => [k, totalRow[k] !== undefined ? totalRow[k] : '']))]);

  // 硬断言（任务 1 基线与特例）
  assert.strictEqual(rows.length, 2704, 'practice 行数须为 2704');
  assert.strictEqual(qs.length, 2705, 'QUIZ_QUESTIONS 长度须为 2705');
  assert.strictEqual(rowImageSet.size, 2704, '原题 image 须唯一 2704');
  assert.strictEqual(qIds.size, 2705, '作答项 id 须唯一 2705');
  assert.ok(w2799Ok, 'w2799 必须拆成 w2799-73(D/3,blank73) 与 w2799-74(A/0,blank74)');
  assert.strictEqual(orderedChapterSummary[24].原题数, 81);
  assert.strictEqual(orderedChapterSummary[24].作答项数, 82);
  assert.strictEqual(chapterSummary.slice(0, 24).reduce((s, r) => s + r.原题数, 0), 2623);

  // --- 4.2 大节双向全外连接（课程大节 ∪ 题库非25章 (ch,sec)）+ 25章 section=0 单列 ---
  const allSecKeys = new Set([...secMap.keys()]);
  const qSecKeys = new Set();
  for (const q of qs) if (q.chapterId !== 25) qSecKeys.add(`${q.chapterId}.${q.section}`);
  qSecKeys.forEach(k => allSecKeys.add(k));
  const sortedSecKeys = [...allSecKeys].sort((a, b) => { const [ac, as] = a.split('.').map(Number), [bc, bs] = b.split('.').map(Number); return ac - bc || as - bs; });

  const sectionAssoc = [];
  for (const kSec of sortedSecKeys) {
    const [ch, secNo] = kSec.split('.').map(Number);
    const s = secMap.get(kSec);
    const chRows = rows.filter(r => r[1] === ch && r[2] === secNo);
    const chQs = qs.filter(q => q.chapterId === ch && q.section === secNo);
    let status = '正常有题';
    if (!s) status = '异常-题库大节在课程不存在';
    else if (chRows.length === 0) status = ch === 21 ? '第21章无题(合规特例)' : '无题大节';
    const ids = chRows.map(r => r[0]);
    const idSummary = ids.length <= 8 ? ids.join(', ') : `${ids.slice(0, 3).join(', ')} … ${ids[ids.length - 1]}（共 ${ids.length} 原题）`;
    sectionAssoc.push({
      关联行类型: s ? '课程大节' : '题库越界大节(课程无此节)',
      chapterId: ch, sectionNo: secNo,
      课程节ID: s ? s.id : '',
      大节名称: s ? s.title : '(课程无此大节)',
      paragraphs三级小节数: s ? s.paragraphs.length : 0,
      考点条目数含introduction: s ? s.paragraphPointCount + s.introCount : 0,
      其中paragraphs内考点数: s ? s.paragraphPointCount : 0,
      原题数: chRows.length, 作答项数: chQs.length,
      无题标记: chRows.length === 0 ? '无题' : '有题',
      关联状态: status,
      原题ID摘要: idSummary,
    });
  }
  // 追加第25章 section=0 单行
  sectionAssoc.push({
    关联行类型: '英语章section0单列', chapterId: 25, sectionNo: 0,
    课程节ID: '', 大节名称: '专业英语（section=0，CHAPTER_LESSONS 无25章大节）',
    paragraphs三级小节数: 0, 考点条目数含introduction: 0, 其中paragraphs内考点数: 0,
    原题数: rows.filter(r => r[1] === 25 && r[2] === 0).length,
    作答项数: qs.filter(q => q.chapterId === 25 && q.section === 0).length,
    无题标记: '有题', 关联状态: '英语章section0单列(合规)', 原题ID摘要: 'w2706 至 w2805 区间内去 excluded 后的 81 题（含双空 w2799）',
  });
  const secAssocCols = ['关联行类型', 'chapterId', 'sectionNo', '课程节ID', '大节名称', 'paragraphs三级小节数', '考点条目数含introduction', '其中paragraphs内考点数', '原题数', '作答项数', '无题标记', '关联状态', '原题ID摘要'];
  assert.strictEqual(sectionAssoc.reduce((s, r) => s + r.原题数, 0), 2704);
  assert.strictEqual(sectionAssoc.reduce((s, r) => s + r.作答项数, 0), 2705);

  // --- 4.3 课程 GuidePoint 标题重名统计 ---
  const titleCounts = new Map();
  let totalGuidePoints = 0, paraGuidePoints = 0;
  for (let c = 1; c <= 24; c++) {
    for (const arr of Object.values(guides[c])) for (const p of arr) { titleCounts.set(p.title, (titleCounts.get(p.title) || 0) + 1); totalGuidePoints++; }
    for (const s of CHAPTER_LESSONS[c]) paraGuidePoints += s.paragraphPointCount;
  }
  assert.strictEqual(totalGuidePoints, 1479);
  assert.strictEqual(paraGuidePoints, 1477);
  assert.strictEqual(paraKeyToSec.size, 408, '三级段落键映射应为 408 个（409 个 guide 顶层键减去非 x.y.z 的 1.5 introduction 键）');
  const dupTitleEntries = [...titleCounts.entries()].filter(([, n]) => n > 1);
  const dupTitlePoints = dupTitleEntries.reduce((s, [, n]) => s + n, 0);

  // --- 4.4 全部 92 张闪卡章号有效性核查 ---
  const validChArr = [...validCourseChs].sort((a, b) => a - b);
  const minValidCh = validChArr[0], maxValidCh = validChArr[validChArr.length - 1];
  const cardIdSet = new Set(), dupCardIds = [];
  cards.forEach(c => { if (cardIdSet.has(c.id)) dupCardIds.push(c.id); cardIdSet.add(c.id); });

  const flashcardAudit = [];
  cards.forEach((c, i) => {
    const chIds = Array.isArray(c.chapterIds) ? c.chapterIds : [];
    const subCh = parseChapterMentions(c.subFront);
    const srcCh = parseChapterMentions(c.source);
    const badType = !Array.isArray(c.chapterIds) || chIds.length === 0 || chIds.some(x => !Number.isInteger(x));
    const outOfRange = chIds.filter(x => Number.isInteger(x) && (x < minValidCh || x > maxValidCh));
    const dupInCard = new Set(chIds).size !== chIds.length;
    const numOk = !badType && outOfRange.length === 0 && !dupInCard;
    const subMissing = subCh.filter(x => !chIds.includes(x));
    const srcMissing = srcCh.filter(x => !chIds.includes(x));
    let consist = '一致';
    if (subMissing.length > 0) consist = `不一致(subFront标了第${subMissing.join('/')}章但未绑定)`;
    else if (subCh.length === 0 && srcCh.length > 0 && srcMissing.length > 0) consist = '部分不一致(source章号未全绑定)';
    else if (subCh.length === 0 && srcCh.length === 0) consist = '未标具体章号（按卡面主题与绑定核对）';

    const special = (curated.flashcardSpecialNotes || {})[c.id] || '';
    let conclusion = '有效';
    if (!numOk) conclusion = '无效(章号类型/范围/卡内重复异常)';
    else if (subMissing.length > 0) conclusion = '需关注(章号数值合法但与subFront标注不一致)';
    else if (chIds.length > 1) conclusion = '有效(跨章绑定；触发.some()已学门控口径提示)';
    else if (consist.startsWith('部分不一致')) conclusion = '有效(主标注一致；出处标签略窄见说明)';

    let note = special;
    if (!note && consist === '一致') note = subCh.length || srcCh.length ? '绑定章号在 1–24 有效课程章内，且 subFront/source 提取章号均已包含在 chapterIds 中。' : '绑定章号在 1–24 有效课程章内；卡片未标具体章号，无标注冲突。';
    if (chIds.length > 1 && conclusion.startsWith('有效')) note += '（跨章卡在 MemoryView 按 chapterIds.some(已学章) 过滤，任一绑定章被计入已学即展示；掌握度按 cardId 仅记一份。）';

    flashcardAudit.push({
      序号: i + 1, 闪卡ID: c.id, category分类: c.category,
      chapterIds绑定章号: chIds.join(';'), 界面角标文本: '第' + chIds.join('/') + '章',
      是否多章绑定: chIds.length > 1 ? '是' : '否',
      subFront: c.subFront || '', subFront提取章号: subCh.join(';'),
      source: c.source || '', source提取章号: srcCh.join(';'),
      章号数值是否合法: numOk ? '是' : '否',
      标注与绑定一致性: consist,
      综合有效性结论: conclusion,
      说明: note,
    });
  });
  const fcCols = ['序号', '闪卡ID', 'category分类', 'chapterIds绑定章号', '界面角标文本', '是否多章绑定', 'subFront', 'subFront提取章号', 'source', 'source提取章号', '章号数值是否合法', '标注与绑定一致性', '综合有效性结论', '说明'];
  const fcNumBad = flashcardAudit.filter(r => r.章号数值是否合法 === '否').length;
  const fcSubMismatch = flashcardAudit.filter(r => r.标注与绑定一致性.startsWith('不一致')).length;
  const fcMulti = flashcardAudit.filter(r => r.是否多章绑定 === '是').length;
  const fcEnCat = cards.filter(c => c.category === '专业英语');
  const fcEnWith25 = fcEnCat.filter(c => c.chapterIds.includes(25)).length;

  // --- 4.5 异常与口径提示分级清单 ---
  const exceptions = [];
  function addEx(sev, cat, objId, loc, desc, advice, block) {
    exceptions.push({ 编号: 'EX' + String(exceptions.length + 1).padStart(2, '0'), 严重度: sev, 类别: cat, 对象ID: objId, 关联位置: loc, 问题或口径说明: desc, 处理建议: advice, 是否阻断验收: block ? '是' : '否' });
  }
  // 动态收集所有硬错误（当前预期为 0，若仓库后续改动产生错误会自动列出）
  if (dupRowImages.length) addEx('ERROR', '原题image重复', [...new Set(dupRowImages)].join(','), 'practice.ts', '出现重复 image：' + dupRowImages.join(','), '排查重复行', true);
  if (dupQIds.length) addEx('ERROR', '作答项ID重复', [...new Set(dupQIds)].join(','), 'questions.ts', '作答项 ID 重复：' + [...new Set(dupQIds)].join(','), '排查 letters 长度与拆分逻辑', true);
  if (unregisteredMissing.length) addEx('ERROR', '编号缺失未登记excluded', unregisteredMissing.join(','), 'practice.ts/check-bank.mjs', '以下编号在 w1..w2805 中既不在 practice 也未登记 excluded：' + unregisteredMissing.join(','), '补入 excluded 或恢复有效行', true);
  if (excludedStillLive.length) addEx('ERROR', 'excluded与有效题重叠', excludedStillLive.join(','), 'practice.ts', 'excluded 中的编号仍出现在 practice：' + excludedStillLive.join(','), '清理重叠', true);
  if (orphanAnswerNotes.length) addEx('ERROR', 'answerNotes孤儿键', orphanAnswerNotes.join(','), 'reviewedAnswers.ts', 'answerNotes 键不存在于当前有效作答项：' + orphanAnswerNotes.join(','), '清理或修正键名', true);
  for (const st of Object.keys(chQStats)) {
    const c = Number(st), info = chQStats[c];
    if (info.badCh) addEx('ERROR', 'chapterId越界', '第' + c + '章', 'practice.ts', `chapterId=${c} 不在 1..25 合法范围（共 ${info.badCh} 行）`, '核对章节归属', true);
    if (info.badSec) addEx('ERROR', 'section越界或无对应课程大节', '第' + c + '章', 'practice.ts', `chapterId=${c} 下有 ${info.badSec} 个原题的 section 无法对应课程大节（25章仅允许 section=0）`, '核对大节编号', true);
  }
  if (lettersAnomalies.length) addEx('ERROR', 'letters格式异常', lettersAnomalies.map(x => x.image).join(','), 'practice.ts', 'letters 非1位A–D或w2799以外出现双字母：' + JSON.stringify(lettersAnomalies.slice(0, 10)), '核对答案字母', true);
  if (!w2799Ok) addEx('ERROR', '双空w2799拆分异常', 'w2799', 'questions.ts', 'w2799 未按预期拆为 w2799-73(D) 与 w2799-74(A)', '检查 letters 与 blank 写死规则', true);

  // 信息级事实记录
  addEx('INFO', '编号连续性核对', 'w1..w2805', 'practice.ts / check-bank.mjs',
    `原始编号共 2805 个：有效 practice ${rows.length} 个（唯一），未出现的编号恰 ${expectedAllImages.filter(im => !rowImageSet.has(im)).length} 个，与 check-bank.mjs 的 excluded（${excluded.length} 项）集合完全相等；未登记缺失 ${unregisteredMissing.length} 个、excluded 重叠 ${excludedStillLive.length} 个、编号重复 ${dupRowImages.length} 个。`,
    '基线一致，无需处理', false);
  for (const kSec of sortedSecKeys) {
    const s = secMap.get(kSec);
    if (!s) continue;
    const cnt = rows.filter(r => r[1] === s.ch && r[2] === s.sectionNo).length;
    if (cnt === 0) {
      addEx('INFO', s.ch === 21 ? '第21章无题(派单豁免)' : '无题大节(非错挂)',
        `${s.ch}.${s.sectionNo}`, `课程大节 ${s.id}`,
        `课程大节「${s.sectionNo} ${s.title}」在题库 practice 中挂接原题数为 0，作答项数为 0。`,
        s.ch === 21 ? '按 P2-K01 派单明确“第21章无题不作错挂”，仅作无题节记录' : '与《分章节练习题》该小节未单独设题/为示例节口径一致，供统计区分“未练”与“无题”', false);
    }
  }
  // 闪卡问题进入统一异常清单
  for (const r of flashcardAudit.filter(x => x.章号数值是否合法 === '否')) {
    addEx('ERROR', '闪卡章号数值非法', r.闪卡ID, 'flashcards.ts', r.说明 || 'chapterIds 非整数/越界/空/重复', '修正 chapterIds', true);
  }
  for (const r of flashcardAudit.filter(x => x.标注与绑定一致性.startsWith('不一致'))) {
    addEx('WARN', '闪卡chapterIds与subFront标注不一致', r.闪卡ID, `chapterIds=[${r.chapterIds绑定章号.replace(/;/g, ',')}]`,
      `chapterIds 数值本身合法，但 ${r.标注与绑定一致性}；界面角标显示“${r.界面角标文本}”，subFront 为“${r.subFront}”，同屏信息不一致。${r.说明}`,
      '由 Codex 裁定是补绑 chapterIds 还是修正 subFront 文案（本轮只读不改）', false);
  }
  const fcCore6 = flashcardAudit.find(x => x.闪卡ID === 'fc-core-6');
  if (fcCore6) addEx('INFO', '闪卡source标签略窄', 'fc-core-6', 'chapterIds=[8,19]', 'subFront 标“第8/19章”且 chapterIds=[8,19] 一致，但 source 只写第8章未提第19章。', '可顺手在 source 补注第19章，非阻断项', false);
  const fcBase11 = flashcardAudit.find(x => x.闪卡ID === 'fc-base-11');
  if (fcBase11) addEx('INFO', '闪卡source含跨章引用字样', 'fc-base-11', 'chapterIds=[5]', 'source 写“教材第20.5节…”含数字 20，但 subFront 与 chapterIds 均指向第5章且卡主题 CMMI/ITSS 在第5章，属交叉出处而非错绑。', '无需改 chapterIds', false);

  addEx('WARN', '统计口径提示-跨章闪卡门控与单卡计数', cards.filter(c => c.chapterIds.length > 1).map(c => c.id).join(','), 'MemoryView.tsx 72–91 行',
    `共 ${fcMulti} 张闪卡绑定多个章号（chapterIds 长度>1）。MemoryView.tsx 中 learnedChapterIds 由 completedChapterIds 与 completedLessonIds（任一 'chX-' 完成即加入 X 整章）合并，并用 chapterIds.some(id => target.has(id)) 过滤：任一绑定章的任一大节被标记学完，该跨章卡就会展示；同时 flashcardMastery 与 flashcardSrs 只按 cardId 存一份状态。`,
    'Codex 设计统一统计口径时：跨章卡不宜重复计入多个章的掌握度分母，需明确归属规则或按卡去重', false);
  addEx('WARN', '统计口径提示-英语章号命名空间不一致', `专业英语闪卡${fcEnCat.length}张`, 'flashcards.ts vs practice.ts vs CHAPTER_LESSONS',
    `题库把专业英语放在 chapterId=25（${chQStats[25].rows} 原题 / ${chQStats[25].qs} 作答项，section=0），课程 CHAPTER_LESSONS 只有第 1–24 章（无 25 章）；而 ${fcEnCat.length} 张 category='专业英语' 的闪卡 chapterIds 全部绑在 1–24 业务章（含 25 的数量 = ${fcEnWith25}）。三方直接使用 chapterId 合并统计时英语会对不上。`,
    '统一统计键或显式映射表（例如区分“学习门控章”与“题库科目章”）', false);
  addEx('WARN', '稳定ID设计提示-GuidePoint标题重名率高', 'GuidePoint.title', 'guide01–24.ts',
    `全书 ${totalGuidePoints} 个 GuidePoint 中，不同 title 仅 ${titleCounts.size} 个；共 ${dupTitleEntries.length} 个 title 重复，覆盖 ${dupTitlePoints} 个考点（${(dupTitlePoints / totalGuidePoints * 100).toFixed(2)}%）。最高重名如“项目管理计划”49次、“组织过程资产”48次、“专家判断”35次；第10章内“资源优化”“进度压缩”“关键路径法”均在 10.7.2 与 10.8.2 重名。`,
    '稳定考点 ID 不可只用 title，也不建议用插入后会漂移的纯数组下标；建议用持久 ID 字段或“所属三级小节键/过程ID+稳定slug”', false);

  const exCols = ['编号', '严重度', '类别', '对象ID', '关联位置', '问题或口径说明', '处理建议', '是否阻断验收'];
  const errCount = exceptions.filter(r => r.严重度 === 'ERROR').length;
  const warnCount = exceptions.filter(r => r.严重度 === 'WARN').length;
  const infoCount = exceptions.filter(r => r.严重度 === 'INFO').length;

  // --- 4.6 第1、10章样本选择与考点定位 ---
  function selectSampleRows(chId, targetN = 10) {
    const sections = CHAPTER_LESSONS[chId].map(s => s.sectionNo).sort((a, b) => a - b);
    const buckets = new Map();
    for (const sNo of sections) {
      buckets.set(sNo, rows.filter(r => r[1] === chId && r[2] === sNo).sort((a, b) => a[3] - b[3] || Number(a[0].slice(1)) - Number(b[0].slice(1))));
    }
    const quotas = new Map(sections.map(s => [s, 0]));
    let assigned = 0;
    while (assigned < targetN) {
      for (const sNo of sections) {
        if (assigned >= targetN) break;
        if (quotas.get(sNo) < buckets.get(sNo).length) { quotas.set(sNo, quotas.get(sNo) + 1); assigned++; }
      }
    }
    const picked = [];
    for (const sNo of sections) {
      const q = quotas.get(sNo), list = buckets.get(sNo), N = list.length;
      const used = new Set();
      for (let i = 0; i < q; i++) {
        let idx = Math.min(N - 1, Math.floor((i + 0.5) * N / q));
        while (used.has(idx) && idx < N - 1) idx++;
        used.add(idx);
        picked.push(list[idx]);
      }
    }
    picked.sort((a, b) => Number(a[0].slice(1)) - Number(b[0].slice(1)));
    return picked;
  }

  const sampleQRows = [];
  for (const chId of [1, 10]) {
    const picked = selectSampleRows(chId, 10);
    const curatedIds = Object.keys(curated.questionVerdicts).filter(id => rows.find(r => r[0] === id && r[1] === chId));
    assert.deepStrictEqual(picked.map(r => r[0]).sort(), curatedIds.sort(), `第${chId}章分层抽样结果与裁定表ID不一致`);
    for (const r of picked) {
      const [image, ch, sec, no, source, letters] = r;
      const kw = r[6] || '';
      const v = curated.questionVerdicts[image];
      assert.ok(v, `缺少 ${image} 的裁定`);
      const level = v['定位层级'];
      assert.ok(['单一考点', '大节', '章'].includes(level), `${image} 非法定位层级 ${level}`);
      if (level === '单一考点') {
        assert.ok(v['三级段落'] && v['考点标题'], `${image} 单一考点须填三级段落与考点标题`);
        // 校验 (三级段落, 考点标题) 在课程 guides[ch] 该三级键下存在且唯一
        const arr = guides[ch][v['三级段落']];
        assert.ok(Array.isArray(arr), `${image} 三级段落 ${v['三级段落']} 不在第${ch}章 guide 中`);
        assert.strictEqual(arr.filter(p => p.title === v['考点标题']).length, 1, `${image} 考点标题在其三级段落内不唯一或不存在: ${v['考点标题']}`);
        assert.strictEqual(paraKeyToSec.get(v['三级段落']), `${ch}.${sec}`, `${image} 定位三级段落所属大节须与题库挂载大节一致（当前9个单点题均满足）`);
      } else {
        assert.strictEqual(v['三级段落'], '', `${image} 非单一考点必须留空三级段落`);
        assert.strictEqual(v['考点标题'], '', `${image} 非单一考点必须留空考点标题（禁止强配）`);
      }
      const chName = chapterTitleMap[ch] || `第${ch}章`;
      let secPoint;
      if (level === '大节') secPoint = `${chName} · ${sec} ${secMap.get(`${ch}.${sec}`).title}`;
      else if (level === '章') secPoint = `${chName}（仅定位到章）`;
      else secPoint = `${chName} · ${sec} ${secMap.get(`${ch}.${sec}`).title}`;

      const secObj = secMap.get(`${ch}.${sec}`);
      const allPointsInSec = secObj.paragraphs.flatMap(p => p.points.map(pt => ({ key: p.keys[0] || p.heading, pt })));
      const evidenceTerms = sharedKeyPhrases(kw, allPointsInSec.map(x => x.pt.title + x.pt.text + (x.pt.rows || []).map(r => r.join('')).join('')).join(' '));
      const itemIds = qs.filter(q => q.image === image).map(q => q.id).join(';');

      sampleQRows.push({
        序号: sampleQRows.length + 1,
        原ID: image,
        作答项ID: itemIds,
        章节点位: secPoint,
        三级段落: v['三级段落'],
        考点标题: v['考点标题'],
        定位层级: level,
        能否定位单一考点: level === '单一考点' ? '是' : '否',
        依据: v['依据'],
        结论: v['结论'],
        题库挂载大节: `${ch}.${sec} ${secObj.title}`,
        生产letters: letters,
        是否含answerNotes: Object.prototype.hasOwnProperty.call(answerNotes, image) ? '是' : '否',
        候选参考非强配: v['候选参考'] || '',
        关联闪卡ID: v['关联闪卡ID'] || '',
        关键词元数据原文: kw,
        命中短语参考: evidenceTerms.join('；'),
      });
    }
  }
  const sampleQCols = ['序号', '原ID', '作答项ID', '章节点位', '三级段落', '考点标题', '定位层级', '能否定位单一考点', '依据', '结论', '题库挂载大节', '生产letters', '是否含answerNotes', '候选参考非强配', '关联闪卡ID', '关键词元数据原文', '命中短语参考'];
  assert.strictEqual(sampleQRows.length, 20);

  // 关联闪卡：chapterIds 含样本章的全部闪卡（第1章 6 张 < 10、第10章 9 张 < 10，按派单“不足则全取”）
  const relatedFcIds = [];
  for (const ch of [1, 10]) {
    const ids = cards.filter(c => c.chapterIds.includes(ch)).map(c => c.id);
    assert.ok(ids.length < 10, `预期第${ch}章关联闪卡不足10张，实测 ${ids.length}`);
    for (const id of ids) if (!relatedFcIds.includes(id)) relatedFcIds.push(id);
  }
  assert.deepStrictEqual(relatedFcIds.slice().sort(), Object.keys(curated.flashcardSampleVerdicts).sort(), '关联闪卡集合与裁定表不一致');

  const sampleFcRows = [];
  for (const id of relatedFcIds) {
    const c = cards.find(x => x.id === id);
    const v = curated.flashcardSampleVerdicts[id];
    const level = v['定位层级'];
    assert.ok(['单一考点', '大节', '章'].includes(level), `${id} 非法定位层级`);
    // 确定该卡考点定位归属的章节（仅允许其 chapterIds 内的章；章级定位取主要绑定章或归属章）
    let chForLocate = c.chapterIds[0];
    if (level === '单一考点') {
      // 从裁定候选所属章找（15张里三级段落如 1.1.3 或 10.7.2，其章号前缀必须与 chapterIds 中某章一致）
      const keyPrefixCh = Number(String(v['三级段落']).split('.')[0]);
      assert.ok(c.chapterIds.includes(keyPrefixCh), `${id} 定位三级段落章号 ${keyPrefixCh} 不在 chapterIds=[${c.chapterIds}] 内`);
      chForLocate = keyPrefixCh;
      const arr = guides[chForLocate][v['三级段落']];
      assert.ok(Array.isArray(arr) && arr.filter(p => p.title === v['考点标题']).length === 1, `${id} 单一考点标题不存在或不唯一`);
    } else {
      assert.strictEqual(v['三级段落'], '', `${id} 非单一考点三级段落须留空`);
      assert.strictEqual(v['考点标题'], '', `${id} 非单一考点考点标题须留空（禁止强配）`);
    }
    const chName = chapterTitleMap[chForLocate] || `第${chForLocate}章`;
    let secPointStr = chName + '（仅定位到章）';
    if (level === '大节') {
      const foundSecNo = Number(v['大节号']);
      assert.ok(Number.isInteger(foundSecNo) && foundSecNo > 0, `${id} 缺少有效 大节号 字段`);
      const sObj = secMap.get(`${chForLocate}.${foundSecNo}`);
      assert.ok(sObj, `${id} 大节 ${chForLocate}.${foundSecNo} 不存在`);
      secPointStr = `${chName} · ${foundSecNo} ${sObj.title}`;
    }

    sampleFcRows.push({
      序号: sampleFcRows.length + 1,
      闪卡ID: id,
      原ID类型: '闪卡',
      章节点位: secPointStr,
      三级段落: v['三级段落'],
      考点标题: v['考点标题'],
      定位层级: level,
      能否定位单一考点: level === '单一考点' ? '是' : '否',
      依据: v['依据'],
      结论: v['结论'],
      绑定chapterIds: c.chapterIds.join(';'),
      front卡面主题: c.front,
      候选参考非强配: v['候选参考'] || '',
      关联样本题ID: v['关联样本题ID'] || '',
      back背面内容: c.back,
    });
  }
  const sampleFcCols = ['序号', '闪卡ID', '原ID类型', '章节点位', '三级段落', '考点标题', '定位层级', '能否定位单一考点', '依据', '结论', '绑定chapterIds', 'front卡面主题', '候选参考非强配', '关联样本题ID', 'back背面内容'];

  // 汇总统计
  const qByLevel = {};
  sampleQRows.forEach(r => { qByLevel[r['定位层级']] = (qByLevel[r['定位层级']] || 0) + 1; });
  const fcByLevel = {};
  sampleFcRows.forEach(r => { fcByLevel[r['定位层级']] = (fcByLevel[r['定位层级']] || 0) + 1; });

  const coreSummary = {
    baseline: {
      courseChapters: Object.keys(CHAPTER_LESSONS).length,
      courseSections: secMap.size,
      guideTopLevelKeys: Object.values(guides).reduce((s, g) => s + Object.keys(g).length, 0),
      guideParaKeysMapped: paraKeyToSec.size,
      paragraphGuidePoints: paraGuidePoints,
      introductionGuidePoints: totalGuidePoints - paraGuidePoints,
      totalGuidePoints,
      distinctGuidePointTitles: titleCounts.size,
      duplicatedTitleCount: dupTitleEntries.length,
      pointsSharingDuplicateTitle: dupTitlePoints,
      practiceOriginalQuestions: rows.length,
      quizAnswerItems: qs.length,
      excludedCount: excluded.length,
      excludedUnique: excludedSet.size,
      unregisteredMissingNumbers: unregisteredMissing.length,
      answerNotesCount: Object.keys(answerNotes).length,
      orphanAnswerNotes: orphanAnswerNotes.length,
      flashcardTotal: cards.length,
      flashcardDuplicateIds: dupCardIds.length,
    },
    associationChecks: {
      chapterIdOutOfBoundsRows: orderedChapterSummary[25]['chapterId越界原题数'],
      sectionOutOfBoundsRows: orderedChapterSummary[25]['section越界或无对应大节原题数'],
      duplicateImages: dupRowImages.length,
      duplicateQuizIds: dupQIds.length,
      sameSectionDupNoGroups: orderedChapterSummary[25]['同大节重复no组数'],
      lettersAnomalies: lettersAnomalies.length,
      w2799SplitValid: w2799Ok,
      ch1to24Original: chapterSummary.slice(0, 24).reduce((s, r) => s + r.原题数, 0),
      ch1to24AnswerItems: chapterSummary.slice(0, 24).reduce((s, r) => s + r.作答项数, 0),
      ch25Section0Original: orderedChapterSummary[24].原题数,
      ch25Section0AnswerItems: orderedChapterSummary[24].作答项数,
      totalOriginal: orderedChapterSummary[25].原题数,
      totalAnswerItems: orderedChapterSummary[25].作答项数,
      noQuestionCourseSections: orderedChapterSummary[25].无题课程大节数,
      noQuestionCourseSectionList: ['6.1 PMBOK的发展', '15.10 风险管理示例', '21.1 工程经济学', '21.2 运筹学'],
      errorExceptions: errCount,
      warnExceptions: warnCount,
      infoExceptions: infoCount,
      totalExceptionRows: exceptions.length,
    },
    flashcardChecks: {
      totalCards: cards.length,
      numericChapterIdInvalid: fcNumBad,
      subFrontChapterMismatchCards: fcSubMismatch,
      multiChapterBoundCards: fcMulti,
      singleChapterBoundCards: cards.length - fcMulti,
      conclusionEffectiveNormal: flashcardAudit.filter(r => r.综合有效性结论 === '有效').length,
      conclusionEffectiveCrossChapter: flashcardAudit.filter(r => r.综合有效性结论.startsWith('有效(跨章')).length,
      conclusionNeedsAttention: flashcardAudit.filter(r => r.综合有效性结论.startsWith('需关注')).length,
      categoryEnglishCards: fcEnCat.length,
      categoryEnglishCardsBoundTo25: fcEnWith25,
    },
    sampleChecks: {
      chapter1PoolOriginal: rows.filter(r => r[1] === 1).length,
      chapter10PoolOriginal: rows.filter(r => r[1] === 10).length,
      sampleQuestionsTotal: sampleQRows.length,
      sampleQuestionsByLevel: qByLevel,
      sampleQuestionsSinglePointCount: sampleQRows.filter(r => r['能否定位单一考点'] === '是').length,
      sampleQuestionsWithAnswerNotes: sampleQRows.filter(r => r['是否含answerNotes'] === '是').length,
      sampleFlashcardsTotal: sampleFcRows.length,
      chapter1RelatedFlashcards: cards.filter(c => c.chapterIds.includes(1)).length,
      chapter10RelatedFlashcards: cards.filter(c => c.chapterIds.includes(10)).length,
      sampleFlashcardsByLevel: fcByLevel,
      sampleFlashcardsSinglePointCount: sampleFcRows.filter(r => r['能否定位单一考点'] === '是').length,
      sampleFlashcardsUniqueSinglePoints: new Set(sampleFcRows.filter(r => r['能否定位单一考点'] === '是').map(r => r['三级段落'] + '|' + r['考点标题'])).size,
    },
  };

  const tables = {
    'P2-K01分章汇总': { cols: chapterCols, rows: orderedChapterSummary },
    'P2-K01大节双向关联明细': { cols: secAssocCols, rows: sectionAssoc },
    'P2-K01异常与口径提示清单': { cols: exCols, rows: exceptions },
    'P2-K01闪卡章号核查92张': { cols: fcCols, rows: flashcardAudit },
    'P2-K01第1与10章样本题20道考点定位': { cols: sampleQCols, rows: sampleQRows },
    'P2-K01第1与10章关联闪卡15张考点定位': { cols: sampleFcCols, rows: sampleFcRows },
  };
  // CSV 往返无损断言
  for (const [name, t] of Object.entries(tables)) assertCsvRoundTrip(t.cols, t.rows, name);

  const tableSha256 = {};
  for (const [name, t] of Object.entries(tables)) tableSha256[name] = sha256(Buffer.from(JSON.stringify(t.rows), 'utf8'));
  coreSummary.tableSha256 = tableSha256;
  coreSummary.sourceFilesSha256 = Object.fromEntries(d.srcFiles.map(f => [f.path, f.sha256]));

  return { coreSummary, tables, memoryViewEvidence: d.memoryViewEvidence };
}

function main() {
  const args = parseArgs(process.argv);
  const appDir = findAppDir(args.app);
  const curated = JSON.parse(fs.readFileSync(VERDICTS_PATH, 'utf8'));
  const { coreSummary, tables } = computeAll(appDir, curated);

  if (args.out) {
    fs.mkdirSync(args.out, { recursive: true });
    for (const [name, t] of Object.entries(tables)) {
      fs.writeFileSync(path.join(args.out, name + '.csv'), toCsvText(t.cols, t.rows), 'utf8');
      fs.writeFileSync(path.join(args.out, name + '.json'), JSON.stringify(t.rows, null, 2) + '\n', 'utf8');
    }
    fs.writeFileSync(path.join(args.out, 'P2-K01基线与覆盖摘要.json'), JSON.stringify(coreSummary, null, 2) + '\n', 'utf8');
    console.log('[P2-K01] 已写出全部 6 组 CSV/JSON 与摘要到:', args.out);
  } else {
    // 验证模式：与脚本同目录下基准比对
    const basePath = path.join(SCRIPT_DIR, 'P2-K01基线与覆盖摘要.json');
    assert.ok(fs.existsSync(basePath), '未找到基准摘要: ' + basePath);
    const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    assert.deepStrictEqual(coreSummary, base, '复算摘要与已提交基线摘要不一致！若上游数据已变更，请用 --out 重新生成并重新审查样本裁定。');
    for (const [name, t] of Object.entries(tables)) {
      const jsonFile = path.join(SCRIPT_DIR, name + '.json');
      const csvFile = path.join(SCRIPT_DIR, name + '.csv');
      assert.ok(fs.existsSync(jsonFile) && fs.existsSync(csvFile), '缺少基准附件文件: ' + name);
      assert.deepStrictEqual(JSON.parse(fs.readFileSync(jsonFile, 'utf8')), t.rows, name + ' JSON 与复算不一致');
      assert.strictEqual(fs.readFileSync(csvFile, 'utf8'), toCsvText(t.cols, t.rows), name + ' CSV 与复算不一致');
    }
    console.log('[P2-K01] PASS 复核模式：从当前 gaoxiang-app 源码重新计算的结果与同目录 6 组 JSON/CSV 及摘要逐字节/逐项一致。');
  }

  const s = coreSummary;
  console.log(JSON.stringify({
    基线_原题与作答项: `${s.baseline.practiceOriginalQuestions}/${s.baseline.quizAnswerItems}`,
    下架excluded: s.baseline.excludedCount,
    answerNotes与孤儿键: `${s.baseline.answerNotesCount}/${s.baseline.orphanAnswerNotes}`,
    硬异常ERROR数: s.associationChecks.errorExceptions,
    章节与段落: `${s.baseline.courseChapters}章/${s.baseline.courseSections}大节/三级段落键${s.baseline.guideParaKeysMapped}/考点${s.baseline.totalGuidePoints}`,
    无题大节数: s.associationChecks.noQuestionCourseSections,
    大节明细行数: tables['P2-K01大节双向关联明细'].rows.length,
    闪卡核查: `共${s.flashcardChecks.totalCards}张；数值非法${s.flashcardChecks.numericChapterIdInvalid}；subFront不一致${s.flashcardChecks.subFrontChapterMismatchCards}；跨章绑定${s.flashcardChecks.multiChapterBoundCards}`,
    样本题定位分布: s.sampleChecks.sampleQuestionsByLevel,
    样本闪卡定位分布: s.sampleChecks.sampleFlashcardsByLevel,
    GuidePoint标题重名: `${s.baseline.pointsSharingDuplicateTitle}/${s.baseline.totalGuidePoints}(${s.baseline.distinctGuidePointTitles}种标题)`,
  }, null, 2));
}

main();
