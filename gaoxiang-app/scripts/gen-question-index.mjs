import {build} from 'esbuild';
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';

// 构建期轻量题库索引 src/data/questionIndex.ts（生成物不入 git）。
// 保留 2705 个作答项的 id、顺序、chapterId、section 及真题标记（供学习统计与考情题数使用），
// 完整题干/解析/题图路径等仍只在按需加载的完整题库 chunk 中。
const bundle = await build({
  entryPoints: ['src/data/questions.ts'],
  platform: 'node',
  format: 'esm',
  bundle: true,
  write: false,
  logLevel: 'silent',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const list = mod.QUIZ_QUESTIONS.map(q => ({id: q.id, chapterId: q.chapterId, section: q.section, real: q.source ? 1 : 0}));
const json = JSON.stringify(list);
const out = `// 由 scripts/gen-question-index.mjs 生成（构建期产物，不入 git）。来源：src/data/questions.ts 的 QUIZ_QUESTIONS。
// 含 id/chapterId/section/real（是否标注真题），供首屏进度过滤、学习统计、到期规则与考情计数共用；完整题库按需加载。
export const QUESTION_INDEX:{id:string;chapterId:number;section:number;real:number}[]=JSON.parse(${JSON.stringify(json)});
`;
const dest = join('src', 'data', 'questionIndex.ts');
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, out, 'utf8');
console.log('questionIndex generated:', list.length, 'entries,', Buffer.byteLength(out, 'utf8'), 'bytes');
