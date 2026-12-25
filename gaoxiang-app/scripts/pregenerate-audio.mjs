import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'audio-library');
const TMP_BUNDLE = path.join(ROOT, '.tmp-lessons-bundle.mjs');

fs.mkdirSync(OUT_DIR, { recursive: true });

function sanitizeText(raw) {
  return String(raw || '')
    .replace(/[<>&"'`#*[\](){}|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoChunks(text, maxLen = 420) {
  const sentences = text.split(/(?<=[。！？；\n])/).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  let buf = '';
  for (const s of sentences) {
    if (buf.length + s.length > maxLen && buf.length > 0) {
      chunks.push(buf);
      buf = s;
    } else {
      buf += s;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length > 0 ? chunks : [text.slice(0, maxLen)];
}

async function synthChunkWithRetry(text, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata('zh-CN-XiaoxiaoNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text);
      const parts = [];
      for await (const c of audioStream) {
        parts.push(c);
      }
      const buf = Buffer.concat(parts);
      if (buf.length > 500) return buf;
      throw new Error('Audio buffer too small');
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  return Buffer.alloc(0);
}

function buildLessonScript(chapter, lesson) {
  const pieces = [
    `${chapter.title}，第${lesson.sectionNo}节，${lesson.title}。`,
    `本节学习目标：${lesson.learningGoal}。`
  ];
  for (const point of lesson.introduction ?? []) pieces.push(point.title, point.text, point.memory ?? '');
  for (const p of lesson.paragraphs) {
    pieces.push(`${p.heading}。${p.body}`);
    if (!p.points && p.bullets && p.bullets.length > 0) {
      pieces.push(`重点记忆：${p.bullets.slice(0, 3).join('；')}。`);
    }
  }
  if (lesson.storyCase && !lesson.paragraphs.some((p) => p.points)) {
    pieces.push(`实战故事：${lesson.storyCase.title}。${lesson.storyCase.scenario} 考点提炼：${lesson.storyCase.takeaway}`);
  }
  return sanitizeText(pieces.join(' '));
}

async function main() {
  // Bundle TypeScript lesson + chapter modules into a temp ESM module using Vite's built-in esbuild
  const entryCode = `
    export { CHAPTER_GUIDES } from './src/data/chapters.ts';
    export { CHAPTER_LESSONS } from './src/data/lessons/index.ts';
  `;
  await build({
    stdin: { contents: entryCode, resolveDir: ROOT, loader: 'ts' },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: TMP_BUNDLE
  });

  const mod = await import(pathToFileURL(TMP_BUNDLE).href);
  const chapterMap = new Map(mod.CHAPTER_GUIDES.map((c) => [c.id, c]));

  const tasks = [];
  for (const [chIdStr, lessons] of Object.entries(mod.CHAPTER_LESSONS)) {
    const ch = chapterMap.get(Number(chIdStr));
    if (!ch) continue;
    for (const lesson of lessons) {
      tasks.push({ chapter: ch, lesson });
    }
  }

  console.log(`准备批量预生成 ${tasks.length} 节晓晓名师高清 MP3 音频...`);
  let done = 0;
  let skipped = 0;
  let failed = 0;
  const CONCURRENCY = 5;
  let cursor = 0;

  async function worker() {
    while (true) {
      const myIdx = cursor++;
      if (myIdx >= tasks.length) return;
      const { chapter, lesson } = tasks[myIdx];
      const outPath = path.join(OUT_DIR, `${lesson.id}.mp3`);
      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 8000) {
        skipped++;
        done++;
        continue;
      }
      try {
        const script = buildLessonScript(chapter, lesson);
        const chunks = splitIntoChunks(script, 420);
        const buffers = [];
        for (const chText of chunks) {
          buffers.push(await synthChunkWithRetry(chText));
        }
        const finalMp3 = Buffer.concat(buffers);
        fs.writeFileSync(outPath, finalMp3);
        done++;
        if (done % 5 === 0 || done === tasks.length) {
          console.log(`[进度] ${done}/${tasks.length} (跳过已存在:${skipped}, 失败:${failed}) - 最新: ${lesson.id}.mp3 (${Math.round(finalMp3.length / 1024)}KB)`);
        }
      } catch (err) {
        failed++;
        done++;
        console.error(`[失败] ${lesson.id}:`, err.message);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  try { fs.unlinkSync(TMP_BUNDLE); } catch {}
  console.log(`\n全部处理完成！成功/就绪: ${tasks.length - failed}/${tasks.length}，失败: ${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  try { fs.unlinkSync(TMP_BUNDLE); } catch {}
  process.exit(1);
});
