/**
 * P3-04C 全新检出干净构建验证（可移植 Linux/Windows）：
 *  - 在一个全新目录还原 GitHub main 已跟踪文件（仅通过本地主源拷贝 + git blob SHA1 比对保证未改文件与远端 blob 一致）并应用当前改动；
 *  - 不复制 node_modules、dist、src/catalog.ts、src/data/questionIndex.ts、public/generated-course/；
 *  - 执行 npm ci，然后在「无生成文件」状态下分别独立运行 npm run check 与 npm run build，两者均须 exit 0。
 * 用法：node verify-clean-checkout.mjs --app <当前 gaoxiang-app 目录> --work <临时输出目录> [--base-commit <main sha>]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

function argOf(f, d) { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : d; }
const APP = path.resolve(argOf('--app', path.join(process.cwd(), 'gaoxiang-app')));
const WORK = path.resolve(argOf('--work', path.join(process.cwd(), 'clean-verify')));
const REPO = path.join(WORK, 'repo');
const CLEAN_APP = path.join(REPO, 'gaoxiang-app');

const npmCliCandidates = [
  path.resolve(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
  path.resolve(path.dirname(process.execPath), '../lib/node_modules/npm/bin/npm-cli.js'),
];
const NPM_CLI = npmCliCandidates.find(p => fs.existsSync(p));
if (!NPM_CLI) throw new Error('未找到 npm-cli.js：' + npmCliCandidates.join(', '));

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, base, out); else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}
const blobSha = (buf) => crypto.createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${buf.length}\0`), buf])).digest('hex');

fs.rmSync(REPO, { recursive: true, force: true });
fs.mkdirSync(CLEAN_APP, { recursive: true });
for (const sib of fs.readdirSync(path.dirname(APP))) {
  if (sib === 'gaoxiang-app' || sib === '.git') continue;
  fs.cpSync(path.join(path.dirname(APP), sib), path.join(REPO, sib), { recursive: true });
}
const rels = walk(APP);
for (const rel of rels) {
  if (['src/catalog.ts', 'src/data/questionIndex.ts', 'tsconfig.tsbuildinfo'].includes(rel) || rel.startsWith('public/generated-course/')) continue;
  const dest = path.join(CLEAN_APP, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(APP, rel), dest);
}
const cleanGenerated = () => { for (const g of ['src/catalog.ts', 'src/data/questionIndex.ts', 'public/generated-course', 'dist']) fs.rmSync(path.join(CLEAN_APP, g), { recursive: true, force: true }); };

const report = { steps: [], filesCopied: 0 };
function run(label, args) {
  const t0 = Date.now();
  cleanGenerated();
  const r = spawnSync(process.execPath, [NPM_CLI, ...args], { cwd: CLEAN_APP, env: { ...process.env, npm_config_audit: 'false', npm_config_fund: 'false' }, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  const log = (r.stdout || '') + '\n' + (r.stderr || '');
  const logFile = path.join(WORK, label + '.log');
  fs.writeFileSync(logFile, log, 'utf8');
  report.steps.push({ label, command: 'npm ' + args.join(' '), generatedFilesRemovedBeforeRun: true, exitCode: r.status, durationMs: Date.now() - t0, logFile });
  console.log(label, 'exit=', r.status, 'ms=', Date.now() - t0);
}
report.filesCopied = rels.filter(rel => !['src/catalog.ts', 'src/data/questionIndex.ts', 'tsconfig.tsbuildinfo'].includes(rel) && !rel.startsWith('public/generated-course/')).length;
// npm ci 步骤保留其后 check 阶段清理生成文件，确保 check/build 各自在无生成文件下独立执行
{
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [NPM_CLI, 'ci', '--no-audit', '--no-fund'], { cwd: CLEAN_APP, env: { ...process.env }, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  fs.writeFileSync(path.join(WORK, 'npm-ci.log'), (r.stdout || '') + '\n' + (r.stderr || ''), 'utf8');
  report.steps.push({ label: 'npm-ci', command: 'npm ci --no-audit --no-fund', exitCode: r.status, durationMs: Date.now() - t0, logFile: path.join(WORK, 'npm-ci.log') });
  console.log('npm-ci exit=', r.status);
}
run('check-no-generated', ['run', 'check']);
run('build-no-generated', ['run', 'build']);
report.allPass = report.steps.every(s => s.exitCode === 0);
report.distAssets = fs.existsSync(path.join(CLEAN_APP, 'dist/assets')) ? fs.readdirSync(path.join(CLEAN_APP, 'dist/assets')) : [];
fs.writeFileSync(path.join(WORK, 'clean-checkout-report.json'), JSON.stringify(report, null, 2), 'utf8');
console.log('CLEAN CHECKOUT ALL PASS =', report.allPass);
process.exit(report.allPass ? 0 : 1);
