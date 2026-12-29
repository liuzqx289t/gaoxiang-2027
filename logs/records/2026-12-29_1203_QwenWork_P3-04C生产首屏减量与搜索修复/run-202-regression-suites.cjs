// 串行执行既有 202 项浏览器回归：P3-02(106) + K10(52) + K05(16) + K04(14) + K08(14)。
// 用法：PLAYWRIGHT_CORE_PATH=<pw-core路径> node run-202-regression-suites.cjs --repo-root <含测试脚本的本地目录> --out <输出目录> [--app <gaoxiang-app目录> | --url <线上URL>] [--pw <pw-core路径>] [--edge <浏览器exe>] [--p3-02-script <路径>] [--p3-02-expected <json>]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
function argOf(f, d) { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : d; }
const REPO_ROOT = path.resolve(argOf('--repo-root', process.cwd()));
const APP = argOf('--app', '');
const URL = argOf('--url', '');
if (!APP && !URL) throw new Error('请指定 --app <gaoxiang-app路径> 或 --url <站点URL>');
const OUT_BASE = path.resolve(argOf('--out', path.join(process.cwd(), 'reg-202-out')));
const PW = argOf('--pw', process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
const EDGE = argOf('--edge', process.env.CHROMIUM || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
const findIn = (cands) => cands.map(c => path.resolve(c)).find(p => fs.existsSync(p)) || null;
const p32Script = argOf('--p3-02-script', '') || findIn([path.join(REPO_ROOT, 'verify-p3-02-browser.cjs'), path.join(REPO_ROOT, 'logs/records/2026-12-29_0741_QwenWork_P3-02入口整理/verify-p3-02-browser.cjs')]);
const p32Expected = argOf('--p3-02-expected', '') || findIn([path.join(REPO_ROOT, 'p3-02-expected.json'), path.join(REPO_ROOT, 'logs/records/2026-12-29_0741_QwenWork_P3-02入口整理/p3-02-expected.json')]);
const k10Script = findIn([path.join(REPO_ROOT, 'verify-k10-e2e.cjs')]);
const k05Script = findIn([path.join(REPO_ROOT, 'verify-k05-browser.cjs')]);
const k04Script = findIn([path.join(REPO_ROOT, 'verify-k04-browser.cjs')]);
const k08Script = findIn([path.join(REPO_ROOT, 'verify-k08-browser.cjs')]);
const LABEL = argOf('--label', 'P3-04C回归');
fs.mkdirSync(OUT_BASE, { recursive: true });
const suites = [
  { key: 'p3-02', script: p32Script, extra: [...(APP ? ['--app', APP] : ['--url', URL]), ...(p32Expected ? ['--expected', p32Expected] : []), '--pw', PW], read: d => { const j = JSON.parse(fs.readFileSync(path.join(d, 'p3-02-browser-results.json'), 'utf8')); return { pass: j.pass, total: j.total, fail: j.fail }; } },
  { key: 'k10', script: k10Script, extra: (APP ? ['--app', APP] : ['--url', URL]), read: d => { const j = JSON.parse(fs.readFileSync(path.join(d, 'k10-e2e-summary.json'), 'utf8')); return { pass: j.PASS, total: j.总运行数, fail: j.FAIL }; } },
  { key: 'k05', script: k05Script, extra: (APP ? ['--app', APP] : ['--url', URL]), read: d => { const j = JSON.parse(fs.readFileSync(path.join(d, 'K05浏览器测试明细.json'), 'utf8')); return { pass: j['通过'], total: j['总数'], fail: j['失败'] }; } },
  { key: 'k04', script: k04Script, extra: (APP ? ['--app', APP] : ['--url', URL]), read: d => { const j = JSON.parse(fs.readFileSync(path.join(d, 'K04浏览器测试明细.json'), 'utf8')); return { pass: j['通过'], total: j['总数'], fail: j['失败'] }; } },
  { key: 'k08', script: k08Script, extra: (APP ? ['--app', APP] : ['--url', URL]), read: d => { const j = JSON.parse(fs.readFileSync(path.join(d, 'K08浏览器测试明细.json'), 'utf8')); return { pass: j['通过'], total: j['总数'], fail: j['失败'] }; } },
];
const summary = { label: LABEL, startedAt: new Date().toISOString(), suites: [], totalPass: 0, totalTests: 0 };
for (const s of suites) {
  if (!s.script) { summary.suites.push({ key: s.key, error: '未找到脚本，请用参数或 --repo-root 指向脚本目录' }); continue; }
  const dir = path.join(OUT_BASE, s.key);
  fs.mkdirSync(dir, { recursive: true });
  const r = spawnSync(process.execPath, [s.script, ...s.extra, '--out', dir, '--label', LABEL + '-' + s.key, ...(EDGE ? ['--edge', EDGE] : [])], { env: { ...process.env, PLAYWRIGHT_CORE_PATH: PW }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  fs.writeFileSync(path.join(dir, 'run.log'), (r.stdout || '') + '\n' + (r.stderr || ''), 'utf8');
  let info = {};
  try { info = s.read(dir); } catch (e) { info = { error: String(e.message || e) }; }
  summary.suites.push({ key: s.key, exitCode: r.status, ...info });
  summary.totalPass += Number(info.pass || 0);
  summary.totalTests += Number(info.total || 0);
}
summary.finishedAt = new Date().toISOString();
fs.writeFileSync(path.join(OUT_BASE, 'regression-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log('REGRESSION SUMMARY:', summary.totalPass + '/' + summary.totalTests);
process.exit(summary.totalPass === 202 ? 0 : 1);
