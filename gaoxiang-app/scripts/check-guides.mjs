// 校验课程数据、图片位置和练习入口。清单中的页码用于定位小节，不代表逐句核验。
import assert from 'node:assert/strict';
import { writeFileSync, readdirSync } from 'node:fs';
import { build } from 'esbuild';

const result = await build({
  stdin: {
    contents: `export { formulaTerms } from "./src/data/formulaTerms"; export { CHAPTER_LESSONS } from './src/data/lessons';
      export { bookFigures } from './src/data/bookFigures';`,
    resolveDir: process.cwd(),
  },
  platform: 'node', format: 'esm', bundle: true, write: false,
});
const { CHAPTER_LESSONS, bookFigures, formulaTerms } = await import('data:text/javascript;base64,' +
  Buffer.from(result.outputFiles[0].contents).toString('base64'));
const rows = [['小节', '标题', '一本通定位页（印刷页，按小节或所属节）', '第四版定位页', '条目数', '条目顺序', '图表', '编排说明']];
const refs = new Set();
let total = 0, lessons = 0, processes = 0;
assert.equal(Object.keys(CHAPTER_LESSONS).length, 24);
for (const [chapter, sections] of Object.entries(CHAPTER_LESSONS)) {
  for (const lesson of sections) {
    lessons++;
    const ref = chapter + '.' + lesson.sectionNo;
    assert.ok(lesson.miniQuizzes.length, ref);
    for (const quiz of lesson.miniQuizzes) {
      if (quiz.id === 'ch3-s2-q3') {
        assert.match(quiz.options[quiz.answer], /实施阶段.*符合性测试和实质性测试/);
        assert.doesNotMatch(quiz.explanation, /三项相乘/);
      }
      if (quiz.id === 'ch20-s5-q1') {
        assert.equal(quiz.options[quiz.answer], '例外管理');
        assert.match(quiz.explanation, /立项评估.*阶段边界管控/);
      }
      if (quiz.id === 'ch23-s1-q1') {
        assert.equal(quiz.options[quiz.answer], '工作描述；工作规范');
        assert.match(quiz.explanation, /工作说明书包括工作描述和工作规范/);
      }
      assert.equal(quiz.options.length, 4, quiz.id);
      assert.equal(new Set(quiz.options.map(option => option.trim())).size, 4, quiz.id);
      assert.ok(Number.isInteger(quiz.answer) && quiz.options[quiz.answer], quiz.id);
      for (const [, choice] of quiz.explanation.matchAll(/(?:^|[。！；，(（])(?:故|应)?选([ABCD])(?=[。！；，)）]|$)/gu)) {
        assert.equal(choice, 'ABCD'[quiz.answer], quiz.id);
      }
    }
    if (lesson.learningGoal.includes('【定义】')) {
      processes++;
      assert.deepEqual(lesson.paragraphs.map(p => p.heading.split(' ').at(-1)), ['输入', '工具与技术', '输出'], ref);
    }
    lesson.paragraphs.forEach(({ heading, points, body }, index) => {
      const key = ref + '.' + (index + 1);
      assert.ok(!refs.has(key) && points.length && body, key);
      // 质量审计和采购审计具有同名条目，必须分别检查其对象。
      if (key === '12.4.2' || key === '16.5.2') {
        const audit = points.find(point => point.title === '审计');
        assert.match(audit?.text ?? '', key === '12.4.2' ? /质量审计|项目活动/ : /采购过程/, key);
      }
      if (key === '9.7.3' || key === '9.8.3') {
        const updates = points.find(p => p.title === '项目文件更新');
        assert.match(updates?.text ?? '', key === '9.7.3' ? /验收方法和结果/ : /范围偏差的原因/, key);
      }
      if (key === '13.8.2') {
        const steps = points.find(p => p.title === '问题解决')?.rows;
        assert.deepEqual(steps?.map(row => row[0]),
          ['识别问题', '定义问题', '调查', '分析', '解决', '检查解决方案'], key);
      }
      if (key === '3.2.1') {
        const risk = points.find(p => p.title === '审计风险');
        assert.match(risk.rows.find(([label]) => label === '总体审计风险')[1], /单个控制目标.*总和/);
        assert.doesNotMatch(risk.text, /固有风险×/);
      }
      if (key === '21.2.2') {
        const method = points.find(p => p.title === '计算步骤').text;
        assert.match(method, /位势之和减去该格运价.*正检验数.*最大的一个/);
        assert.match(method, /重新计算检验数.*均不大于零/);
      }
      if (key === '20.5.2') {
        assert.match(body, /立项评估.*组织.*质量/);
        assert.match(body, /阶段边界管控/);
      }
      if (key === '19.2.3') {
        assert.match(body, /变更顾问委员会/, key);
        assert.match(body, /紧急变更.*授权/, key);
      }
      if (key === '15.2.2') {
        assert.match(body, /预测型项目可按阶段.*每次迭代/, key);
      }
      if (key === '19.3.1') {
        const levels = points.find(p => p.title === '文档质量的四个等级')?.rows;
        assert.equal(levels?.length, 4, key);
        assert.match(levels[3][1], /关键性程序.*工资计算/, key);
      }
      if (key === '18.2.1') {
        const emotionalIntelligence = points.find(p => p.title === '情商与决策');
        for (const label of ['自我意识', '自我管理', '社交意识', '社交技能']) {
          assert.ok(emotionalIntelligence?.text.includes(label), key + ' ' + label);
        }
      }
      refs.add(key);
      total += points.length;
      const titles = points.map(p => p.title);
      assert.equal(new Set(titles).size, titles.length, key);
      assert.doesNotMatch(heading + body, /一本通|教材第\s*\d+|点击放大查看|我的速记|XXX|undefined/);
      for (const p of points) {
        assert.ok(p.title.trim() && p.text.trim() && p.book && (p.guide > 0 || p.supplement), key);
        if (p.formula) assert.ok(p.note, key);
        if (p.rows) assert.equal(new Set(p.rows.map(row => row[0])).size, p.rows.length, key);
      }
      const figures = bookFigures.filter(([loc]) => loc === key);
      for (const [, code, , , pos] of figures) {
        assert.ok(pos === undefined || (Number.isInteger(pos) && pos >= 0 && pos <= points.length), code);
      }
      const note = points.every(p => p.supplement) ? '简略或未展开部分，按教材补充'
        : lesson.learningGoal.includes('【定义】') ? '按过程分项，结合教材整理输入、工具与技术、输出'
        : points.some(p => p.supplement) ? '考点及教材补充' : '按考点归纳，同类内容合并';
      rows.push([key, heading.replace(/^\d+\.\d+\.\d+ /, ''), points[0].guide || '未展开', points[0].book,
        points.length, titles.join(' / '), figures.map(f => f[1]).join('、'), note]);
    });
  }
}
const explained = new Set();
for (const [chapter, lessons] of Object.entries(CHAPTER_LESSONS)) {
  for (const lesson of lessons) lesson.paragraphs.forEach(({points}, i) => {
    points.forEach((p, j) => {
      const id = chapter + '.' + lesson.sectionNo + '.' + (i+1) + '-' + (j+1);
      if (p.formula || /[=＝÷×]/.test([p.text, ...(p.rows || []).flat()].join(' '))) {
        assert.ok(formulaTerms[id], '缺少公式说明 ' + id);
      }
      if (formulaTerms[id]) explained.add(id);
    });
  });
}
assert.deepEqual(explained, new Set(Object.keys(formulaTerms)));
assert.equal(refs.size, 408);
assert.equal(lessons, 120);
assert.equal(processes, 49);
const files = bookFigures.flatMap(f => f[3].map(part => part[1]));
assert.equal(files.length, 382);
assert.deepEqual(files.sort(), readdirSync('public/textbook').sort());
if (process.argv[2]) {
  const csv = rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  writeFileSync(process.argv[2], '\uFEFF' + csv);
}
console.log({ lessons, sections: refs.size, points: total, processes, figures: bookFigures.length, files: files.length });
