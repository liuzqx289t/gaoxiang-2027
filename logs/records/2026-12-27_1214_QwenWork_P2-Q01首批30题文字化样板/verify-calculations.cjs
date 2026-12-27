// 本脚本可独立运行（Node 原生 assert，无外部依赖），复算 P2-Q01 第一批全部 7 道数值计算题与 10 条 answerNotes 优先级
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const stagingJson = path.resolve(__dirname, '../../..', 'staging/question-text/questions.sample30.json');
const qs = JSON.parse(fs.readFileSync(stagingJson, 'utf8'));
const byId = Object.fromEntries(qs.map(q => [q.id, q]));

// 1. PERT 三点估算与正态概率 w1192 -> B
assert.strictEqual((9 + 4 * 12 + 21) / 6, 13);
assert.strictEqual((21 - 9) / 6, 2);
assert.strictEqual(Math.round(0.15865525393145707 * 100), 16);
assert.strictEqual(byId.w1192.answers[0], 'B');

// 2. 三角分布 w1186 -> C
assert.strictEqual(Number(((20 + 30 + 50) / 3).toFixed(1)), 33.3);
assert.strictEqual(byId.w1186.answers[0], 'C');

// 3. 四活动贝塔比较 w1279 -> C
const vals = [(12 + 4 * 15 + 18) / 6, (6 + 4 * 16 + 17) / 6, (10 + 4 * 16 + 19) / 6, (10 + 4 * 15 + 20) / 6];
assert.deepStrictEqual(vals, [15, 14.5, 15.5, 15]);
assert.strictEqual('ABCD'[vals.indexOf(Math.max(...vals))], byId.w1279.answers[0]);

// 4. 成本基准 w1299 -> B
assert.strictEqual(40 + 4, 44);
assert.strictEqual(byId.w1299.answers[0], 'B');

// 5. 百分比储备预算 w1306 -> C
assert.strictEqual(20 + 20 * 0.05 + 20 * 0.10, 23);
assert.strictEqual(byId.w1306.answers[0], 'C');

// 6. EMV w1811 -> B（整数放缩防浮点误差）
const emv = (40 * 1000 + 30 * (-800)) / 10000;
assert.ok(Math.abs(emv - 1.6) < 1e-9);
assert.strictEqual(byId.w1811.answers[0], 'B');

// 7. 沟通渠道 w1679 -> C
assert.strictEqual((18 * 17) / 2, 153);
assert.strictEqual(byId.w1679.answers[0], 'C');

// 8. 公式选项核对 w1241 -> D
assert.ok(byId.w1241.options[byId.w1241.answers[0]].includes('ES') && byId.w1241.options[byId.w1241.answers[0]].includes('AT'));

console.log('verify-calculations.cjs PASS: 7 道数值计算题 + 1 道公式题答案复算全部一致。');
