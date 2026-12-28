// P3-04A 主包模块字节归因（离线 esbuild metafile，只写 --out 指定目录，不改仓库与 dist）
// 用法：node analyze-bundle.cjs --app <gaoxiang-app目录> --out <输出目录>
const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
  }
  return out;
}
const args = parseArgs(process.argv);
const APP = path.resolve(args.app || process.cwd());
const OUT = path.resolve(args.out || path.join(APP, 'bundle-analysis-out'));
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  let esbuild;
  try { esbuild = require(path.join(APP, 'node_modules', 'esbuild')); }
  catch { esbuild = require('esbuild'); }

  const result = await esbuild.build({
    absWorkingDir: APP,
    entryPoints: ['src/main.tsx'],
    bundle: true,
    minify: true,
    charset: 'utf8',
    define: { 'process.env.NODE_ENV': '"production"' },
    format: 'esm',
    jsx: 'automatic',
    write: false,
    metafile: true,
    loader: { '.css': 'empty' },
    logLevel: 'silent',
  });
  const meta = result.metafile;
  const outKey = Object.keys(meta.outputs).find((k) => k.endsWith('.js'));
  const outInfo = meta.outputs[outKey];
  const bytesInOutput = outInfo.bytes;
  const byModule = Object.entries(outInfo.inputs).map(([mod, info]) => ({
    module: mod,
    bytesInOutput: info.bytesInOutput,
    pctOfBundle: Math.round((info.bytesInOutput / bytesInOutput) * 10000) / 100,
  })).sort((a, b) => b.bytesInOutput - a.bytesInOutput);

  const groupOf = (m) => {
    if (m.includes('node_modules')) return 'node_modules (React/Lucide等第三方库)';
    if (m === 'src/catalog.ts') return 'src/catalog.ts (课程骨架与ReviewHub bullets等)';
    if (m.includes('src/data/lessons/')) return 'src/data/lessons/ (章节考点)';
    if (m === 'src/data/practice.ts') return 'src/data/practice.ts (2704题元数据)';
    if (m === 'src/data/studyPlan.ts') return 'src/data/studyPlan.ts (23周483任务)';
    if (m.startsWith('src/data/')) return 'src/data/ 其它数据模块';
    return 'src/ 业务代码与组件（不含catalog.ts）';
  };
  const groups = {};
  for (const x of byModule) {
    const g = groupOf(x.module);
    groups[g] = groups[g] || { group: g, bytesInOutput: 0, pctOfBundle: 0, moduleCount: 0 };
    groups[g].bytesInOutput += x.bytesInOutput;
    groups[g].moduleCount++;
  }
  const groupList = Object.values(groups).sort((a, b) => b.bytesInOutput - a.bytesInOutput);
  for (const g of groupList) g.pctOfBundle = Math.round((g.bytesInOutput / bytesInOutput) * 10000) / 100;

  const dataModulesBytes = groupList.filter((g) => !g.group.startsWith('node_modules') && !g.group.startsWith('src/ 业务')).reduce((a, g) => a + g.bytesInOutput, 0);
  const report = {
    note: 'esbuild charset=utf8 + NODE_ENV=production minify metafile bytesInOutput 归因（CSS 以 empty loader 忽略）。受控于离线单入口模拟，不含 Vite/Rollup 插件替换微差，仅用于模块构成占比归因。',
    appDirBasename: path.basename(APP),
    esbuildTotalJsBytes: bytesInOutput,
    dataModulesBytes,
    dataModulesPct: Math.round((dataModulesBytes / bytesInOutput) * 10000) / 100,
    groups: groupList,
    topModules: byModule.slice(0, 40),
  };
  fs.writeFileSync(path.join(OUT, 'main-bundle-breakdown.json'), JSON.stringify(report, null, 2), 'utf8');

  const csv = '﻿分组,压缩前minify字节,占比百分比,模块文件数\n' + groupList.map((g) => `"${g.group.replace(/"/g, '""')}",${g.bytesInOutput},${g.pctOfBundle},${g.moduleCount}`).join('\n') + '\n\n模块路径,压缩前minify字节,占比百分比\n' + byModule.slice(0, 40).map((m) => `"${m.module}",${m.bytesInOutput},${m.pctOfBundle}`).join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'main-bundle-breakdown.csv'), csv, 'utf8');
  console.log('BUNDLE BREAKDOWN OK bytes=' + bytesInOutput + ' dataPct=' + report.dataModulesPct);
})().catch((e) => { console.error('ANALYZE ERR:', e.stack || e.message); process.exit(1); });
