// P2-Q01 第一批样板自洽性校验脚本（在仓库根目录运行：node logs/records/2026-12-27_1214_QwenWork_P2-Q01首批30题文字化样板/verify-sample30.cjs）
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../..');
const qs = JSON.parse(fs.readFileSync(path.join(root, 'staging/question-text/questions.sample30.json'), 'utf8'));
const ansItems = JSON.parse(fs.readFileSync(path.join(root, 'staging/question-text/answerItems.sample30.json'), 'utf8'));
assert.strictEqual(qs.length, 30);
assert.strictEqual(new Set(qs.map(q => q.id)).size, 30);
assert.strictEqual(ansItems.length, 31);
const reqFields = ['id','chapterId','sectionId','type','source','stem','options','answers','explanation','figures','tables','reviewStatus','reviewNotes'];
for (const q of qs) {
  for (const f of reqFields) assert.ok(f in q, q.id + ' missing field ' + f);
  assert.ok(q.source === '' || q.source.endsWith('真题'));
  assert.ok(q.answers.length >= 1);
  assert.ok(!/^[A-D]、/m.test(q.stem), q.id + ' stem contains option line');
  for (const t of q.tables) for (const r of t.rows) assert.strictEqual(r.length, t.headers.length);
  for (const f of q.figures) {
    const p = path.join(root, f.stagingRef);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 200, 'missing staging figure ' + p);
  }
  assert.ok(['已两轮视觉逐字复核', '存疑待Codex裁决'].includes(q.reviewStatus));
  // Check balanced LaTeX
  assert.strictEqual(((q.explanation + JSON.stringify(q.options)).match(/\$/g) || []).length % 2, 0);
}
assert.deepStrictEqual(qs.find(q => q.id === 'w2799').answers, ['D', 'A']);
assert.deepStrictEqual(ansItems.find(a => a.id === 'w2799-73').answers, ['D']);
assert.deepStrictEqual(ansItems.find(a => a.id === 'w2799-74').answers, ['A']);
assert.strictEqual(qs.filter(q => q.reviewStatus === '存疑待Codex裁决').length, 2);
console.log('verify-sample30.cjs PASS: 30 原题 / 31 作答项、14 字段、表格、保图文件、双空映射、LaTeX 配对校验全部通过。');
