const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");

const appDir = "C:\\Users\\ADMINI~1\\AppData\\Local\\Temp\\qwenwork\\gx\\build-verify\\gaoxiang-app";
const esbuild = require(path.join(appDir, "node_modules", "esbuild"));

async function main() {
  const r = await esbuild.build({
    stdin: {
      contents: `export { STUDY_PLAN_WEEKS } from './src/data/studyPlan'; export { CHAPTER_LESSONS } from './src/data/lessons';`,
      resolveDir: appDir,
    },
    bundle: true, platform: "node", format: "esm", write: false,
  });
  const m = await import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].contents).toString("base64"));
  const { STUDY_PLAN_WEEKS, CHAPTER_LESSONS } = m;

  // Parse QuizView CATEGORIES from source text
  const qvSrc = fs.readFileSync(path.join(appDir, "src/components/QuizView.tsx"), "utf8");
  const catBlock = qvSrc.slice(qvSrc.indexOf("const CATEGORIES = ["), qvSrc.indexOf("] as const;") + 1);
  const quizCats = new Set([...catBlock.matchAll(/'([^']+)'/g)].map((x) => x[1]));

  let total = 0, pendingCount = 0;
  const rows = [["任务ID", "周", "日", "处理类型", "跳转targetTab", "跳转targetFilter", "显示标题", "显示说明", "映射到的精讲"]];
  const targetDist = {};

  for (const w of STUDY_PLAN_WEEKS) {
    for (const d of w.dailyTemplate) {
      assert.equal(d.blocks.length, 3);
      for (const b of d.blocks) {
        total++;
        assert(b.id && b.minutes > 0);
        assert(["dashboard", "chapters", "memory", "quiz", "calc", "cases", "essay"].includes(b.targetTab));
        if (b.targetTab === "chapters") {
          const [chStr, idxStr] = String(b.targetFilter || "").split("#")[0].split(":");
          const ch = Number(chStr);
          assert(Number.isInteger(ch) && CHAPTER_LESSONS[ch], `invalid chapter in ${b.id}: ${b.targetFilter}`);
          if (idxStr !== undefined) {
            const idx = Number(idxStr);
            assert(Number.isInteger(idx) && CHAPTER_LESSONS[ch][idx], `invalid lesson idx in ${b.id}: ${b.targetFilter}`);
          }
        } else if (b.targetTab === "quiz") {
          const f = b.targetFilter || "";
          const okSpecial = ["due", "fav", "wrong", "smart", "random", "mock"].includes(f) || f.startsWith("item:");
          const okCh = f.startsWith("chapter:") && Number(f.slice(8)) >= 1 && Number(f.slice(8)) <= 24;
          assert(okSpecial || okCh || quizCats.has(f), `unhandled quiz filter in ${b.id}: ${f}`);
        } else if (b.targetTab === "memory") {
          assert(["flashcards", "matrix", "domains", "principles"].includes(b.targetFilter), `bad memory filter in ${b.id}`);
        } else {
          assert(["dashboard"].includes(b.targetTab), `unexpected tab ${b.targetTab} in ${b.id}`);
        }

        if (b.materialPending) {
          pendingCount++;
          assert.equal(b.targetTab, "chapters");
          assert.equal(b.label, "资料筹备中");
          assert(b.title.startsWith("先学对应精讲："));
          assert(b.detail.includes("待补充资料") || b.detail.includes("筹备中"));
          const [chS, idxS] = b.targetFilter.split(":");
          const ch = Number(chS), idx = Number(idxS);
          const lesson = CHAPTER_LESSONS[ch][idx];
          const expectedTitle = `先学对应精讲：${ch}.${lesson.sectionNo} ${lesson.title}`;
          assert.equal(b.title, expectedTitle, `title mismatch for ${b.id}: ${b.title} vs ${expectedTitle}`);
          targetDist[b.title] = (targetDist[b.title] || 0) + 1;
          rows.push([b.id, w.week, d.dayOffset, "方案B-资料筹备中", b.targetTab, b.targetFilter, b.title, b.detail, `${ch}.${lesson.sectionNo} ${lesson.title}`]);
        } else {
          rows.push([b.id, w.week, d.dayOffset, "原有有效任务", b.targetTab, b.targetFilter || "", b.title, b.detail, ""]);
        }
      }
    }
  }

  console.log(`Verified total blocks=${total}, materialPending=${pendingCount}, all jump targets valid and titles match real lessons!`);
  console.log("Target lesson distribution for pending blocks:");
  Object.entries(targetDist).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`  ${k}: ${v}`));

  // Save CSV (BOM for Excel)
  const recordsDir = "C:\\Users\\ADMINI~1\\AppData\\Local\\Temp\\qwenwork\\gx\\plan-b-records";
  fs.mkdirSync(recordsDir, { recursive: true });
  const csv = rows.map((row) => row.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(",")).join("\r\n");
  fs.writeFileSync(path.join(recordsDir, "studyPlan方案B映射明细.csv"), "\uFEFF" + csv, "utf8");
  console.log("CSV written to", path.join(recordsDir, "studyPlan方案B映射明细.csv"));
}
main().catch((e) => { console.error("VERIFY FAILED:", e); process.exit(1); });
