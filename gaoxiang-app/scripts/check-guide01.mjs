// 在 gaoxiang-app 下运行 node scripts/check-guide01.mjs [清单.csv]。
// 验证已录入的顺序、条目数、图表锚点和公式，不能代替原页人工校对。
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';

const result = await build({
  stdin: {
    contents: [
      "export { CHAPTER_LESSONS } from './src/data/lessons';",
      "export { bookFigures } from './src/data/bookFigures';",
    ].join('\n'),
    resolveDir: process.cwd(),
  },
  platform: 'node', format: 'esm', bundle: true, write: false,
});
const { CHAPTER_LESSONS, bookFigures } = await import('data:text/javascript;base64,' +
  Buffer.from(result.outputFiles[0].contents).toString('base64'));
const expected = {
  '1.1.1': 5, '1.1.2': 2, '1.1.3': 3,
  '1.2.1': 3, '1.2.2': 2, '1.2.3': 3,
  '1.3.1': 0, '1.3.2': 3, '1.3.3': 1,
  '1.4.1': 1, '1.4.2': 5, '1.4.3': 2, '1.4.4': 0,
  '1.5': 2, '1.5.1': 4, '1.5.2': 2,
};
const groups = CHAPTER_LESSONS[1].flatMap((lesson) => [
  ...(lesson.introduction ? [['1.' + lesson.sectionNo, lesson.introduction]] : []),
  ...lesson.paragraphs.map((p) => {
    assert(!p.bullets && !p.explanations && p.points?.length, p.heading);
    return [p.heading.split(' ')[0], p.points];
  }),
]);
assert.deepEqual(groups.map(([ref]) => ref), Object.keys(expected));
const first = groups[0][1];
assert.deepEqual(first.map((p) => p.title), ['信息的定义','熵与信息的关系','信息的目的','信息的特征','信息的质量属性']);
assert(first[1].formula.includes('log₂') && first[1].exam.includes('2025'));
assert.equal(-2 * 0.5 * Math.log2(0.5), 1);
const manifest = [['位置','分组','序号','考点','一本通书内页','一本通PDF页','教材印刷页','处理说明','考期（据讲义）','口诀','下级条目','正文与公式','关联图']];
let previous = 1;
const figures = bookFigures.filter(([ref]) => ref.startsWith('1.'));
assert.equal(figures.length, 11);
for (const [ref, points] of groups) {
  const count = expected[ref];
  assert.equal(points.length, count || 1, ref);
  const images = figures.filter(([key]) => key === ref);
  for (const [,code,,,slot] of images) assert(slot >= 0 && slot <= points.length, code);
  let group = '', number = 0;
  for (const [i, p] of points.entries()) {
    if (p.group) { group = p.group; number = 0; }
    assert.equal(Boolean(p.supplement), count === 0, ref);
    assert(p.guide >= previous && p.guide <= 7 && p.book && p.text, ref);
    previous = p.guide;
    const range = (offset) => String(p.guide + offset) + (p.end ? '–' + (p.end + offset) : '');
    const rows = p.rows ?? [];
    manifest.push([ref, group, count ? ++number : '', p.title, range(0), range(12), p.book,
      p.supplement ? '讲义标为无重要考点，按教材选读' : p.audit || '保留考点，按原顺序改写',
      [p.exam, ...rows.map(([key,,year]) => year && key + ' · ' + year)].filter(Boolean).join(' / '),
      p.memory, rows.map(([key,detail]) => key + ' · ' + detail).join('\n'),
      [p.text, p.formula, p.note].filter(Boolean).join('\n'),
      images.filter(([, , , , slot]) => slot === i+1 || (!i && !slot)).map(([,code]) => code).join('、')]);
  }
}
if (process.argv[2]) {
  const quote = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"';
  writeFileSync(process.argv[2], '\uFEFF' + manifest.map(row => row.map(quote).join(',')).join('\r\n'));
}
console.log(Object.values(expected).reduce((a,b) => a+b), '讲义条目，2 项教材选读，11 张图。');
