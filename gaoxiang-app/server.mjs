import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, 'dist');
const AUDIO_LIB_DIR = path.join(__dirname, 'audio-library');
const CACHE_DIR = path.join(__dirname, 'audio-cache');
const PORT = Number(process.env.PORT || 4173);

fs.mkdirSync(AUDIO_LIB_DIR, { recursive: true });
fs.mkdirSync(CACHE_DIR, { recursive: true });

const DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2'
};

function sanitizeText(raw) {
  return String(raw || '')
    .replace(/[<>&"'`#*[\](){}|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

async function synthSegment(text) {
  const clean = sanitizeText(text);
  if (!clean) return Buffer.alloc(0);

  const tts = new MsEdgeTTS();
  await tts.setMetadata(DEFAULT_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(clean);
  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > 512 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function streamMp3WithRange(req, res, filePath) {
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    const start = match && match[1] ? Number(match[1]) : 0;
    const end = match && match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    if (start >= total || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${total}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=604800'
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Accept-Ranges': 'bytes',
      'Content-Length': total,
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=604800'
    });
    fs.createReadStream(filePath).pipe(res);
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health & pregenerated audio count
  if (reqUrl.pathname === '/api/health') {
    const files = fs.readdirSync(AUDIO_LIB_DIR).filter((f) => f.endsWith('.mp3'));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, voice: DEFAULT_VOICE, pregeneratedCount: files.length }));
    return;
  }

  // Instant pre-generated lesson audio streaming (supports Range seek!)
  if (reqUrl.pathname.startsWith('/audio/')) {
    const fileName = path.basename(reqUrl.pathname);
    if (!/^[a-zA-Z0-9_-]+\.mp3$/.test(fileName)) {
      res.writeHead(400);
      res.end('Invalid audio id');
      return;
    }
    const audioPath = path.join(AUDIO_LIB_DIR, fileName);
    if (!fs.existsSync(audioPath)) {
      res.writeHead(404);
      res.end('Not pregenerated');
      return;
    }
    if (req.method === 'HEAD') {
      const stat = fs.statSync(audioPath);
      res.writeHead(200, {
        'Accept-Ranges': 'bytes',
        'Content-Length': stat.size,
        'Content-Type': 'audio/mpeg'
      });
      res.end();
      return;
    }
    streamMp3WithRange(req, res, audioPath);
    return;
  }

  // On-demand fallback TTS (Xiaoxiao only, cached to disk)
  if (reqUrl.pathname === '/api/tts' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const texts = Array.isArray(body.segments)
        ? body.segments.map((s) => sanitizeText(s.text)).filter(Boolean)
        : [sanitizeText(body.text || '')].filter(Boolean);

      if (texts.length === 0) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Empty text' }));
        return;
      }

      const hash = crypto.createHash('sha256').update(JSON.stringify(texts)).digest('hex').slice(0, 24);
      const cacheFile = path.join(CACHE_DIR, `${hash}.mp3`);

      let mp3Buffer;
      if (fs.existsSync(cacheFile)) {
        mp3Buffer = fs.readFileSync(cacheFile);
      } else {
        const buffers = [];
        for (let i = 0; i < texts.length; i += 2) {
          const batch = texts.slice(i, i + 2);
          buffers.push(...(await Promise.all(batch.map((t) => synthSegment(t)))));
        }
        mp3Buffer = Buffer.concat(buffers);
        if (mp3Buffer.length > 0) fs.writeFileSync(cacheFile, mp3Buffer);
      }

      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': mp3Buffer.length,
        'Cache-Control': 'public, max-age=86400'
      });
      res.end(mp3Buffer);
      return;
    } catch (err) {
      console.error('[TTS ERROR]', err);
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: '晓晓语音合成失败，请稍后重试' }));
      return;
    }
  }

  // Static PWA file serving from dist/
  let pathname = decodeURIComponent(reqUrl.pathname);
  if (pathname === '/') pathname = '/index.html';
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  const preCount = fs.readdirSync(AUDIO_LIB_DIR).filter((f) => f.endsWith('.mp3')).length;
  console.log('\n========================================================');
  console.log('  高项通关宝 2027 · PWA + 晓晓名师离线音频库已启动');
  console.log(`  ➜ 电脑访问: http://localhost:${PORT}/`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  ➜ 手机访问: http://${net.address}:${PORT}/`);
      }
    }
  }
  console.log(`  ➜ 已预生成离线音频: ${preCount} 节（0秒即点即播 · 晓晓 Neural）`);
  console.log('========================================================\n');
});
