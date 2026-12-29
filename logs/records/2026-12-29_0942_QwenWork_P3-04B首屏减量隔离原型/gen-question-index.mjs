import {build} from 'esbuild';
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';

// 生成轻量题库索引 src/data/questionIndex.ts（仅 id/chapterId/section 三元组，供首屏模块使用）。
// 完整题库（QUIZ_QUESTIONS）保留给刷题异步 chunk 与搜索惰性加载使用。生成物不入 git。
const bundle = await build({
  entryPoints: ['src/data/questions.ts'],
  platform: 'node',
  format: 'esm',
  bundle: true,
  write: false,
  logLevel: 'silent',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const list = mod.QUIZ_QUESTIONS.map(q => ({id: q.id, chapterId: q.chapterId, section: q.section}));
const json = JSON.stringify(list);
const out = `// 由 scripts/gen-question-index.mjs 生成（构建期产物，不入 git）。来源：src/data/questions.ts 的 QUIZ_QUESTIONS。
// 仅含 (id, chapterId, section) 三元组，供首屏进度过滤、学习统计与到期计数使用；完整题库在刷题异步 chunk 中。
export const QUESTION_INDEX:{id:string;chapterId:number;section:number}[]=JSON.parse('${json.replaceAll("'", "\\'")}');
`;
const dest = join('src', 'data', 'questionIndex.ts');
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, out, 'utf8');
console.log('questionIndex generated:', list.length, 'entries,', out.length, 'chars');
