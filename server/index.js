// Neon Global Trade — enquiry API + static file server.
//
// Zero dependencies: uses only Node's standard library.
//   POST /api/enquiries   store a trade / business enquiry
//   POST /api/feedback    store client or partner feedback
//   GET  /api/health      liveness check
//   everything else       serves the production build from /dist
//
// Submissions are validated, then appended to JSON files in server/data/.

import { createServer } from 'node:http';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const DATA = join(ROOT, 'server', 'data');
const PORT = Number(process.env.PORT) || 3101;
const MAX_BODY = 20 * 1024; // 20 KB is ample for a form submission

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

/* ---------- validation ---------------------------------------------------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const text = (max, { required = false, min = 0 } = {}) => ({ kind: 'text', max, required, min });

// Only the fields listed here are accepted; anything else is discarded.
const SCHEMAS = {
  enquiries: {
    source: text(30, { required: true }),
    email: { kind: 'email', required: true },
    name: text(120), company: text(160), phone: text(30), country: text(80),
    enquiryType: text(60), category: text(80), message: text(4000),
    tradeType: text(20), mode: text(20), origin: text(80), destination: text(80), cargo: text(80),
    consent: { kind: 'boolean' },
    submittedAt: text(40),
  },
  feedback: {
    name: text(120, { required: true }),
    company: text(160, { required: true }),
    role: text(60, { required: true }),
    rating: { kind: 'rating', required: true },
    feedback: text(4000, { required: true, min: 20 }),
    consent: { kind: 'boolean' },
    submittedAt: text(40),
  },
};

function validate(schema, input) {
  const clean = {};
  const fields = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { fields: { form: 'Invalid request body.' } };
  }
  for (const [key, rule] of Object.entries(schema)) {
    const raw = input[key];
    const missing = raw === undefined || raw === null || raw === '';
    if (missing) {
      if (rule.required) fields[key] = 'This field is required.';
      continue;
    }
    if (rule.kind === 'boolean') { clean[key] = raw === true; continue; }
    if (rule.kind === 'rating') {
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1 || n > 5) fields[key] = 'Rating must be between 1 and 5.';
      else clean[key] = n;
      continue;
    }
    if (typeof raw !== 'string') { fields[key] = 'Invalid value.'; continue; }
    const value = raw.trim();
    if (rule.kind === 'email') {
      if (value.length > 254 || !EMAIL.test(value)) fields[key] = 'Enter a valid email address.';
      else clean[key] = value.toLowerCase();
      continue;
    }
    if (value.length > rule.max) fields[key] = `Must be ${rule.max} characters or fewer.`;
    else if (value.length < rule.min) fields[key] = `Must be at least ${rule.min} characters.`;
    else clean[key] = value;
  }
  return Object.keys(fields).length ? { fields } : { clean };
}

/* ---------- storage ------------------------------------------------------- */

let writeQueue = Promise.resolve(); // serialise writes so records are never lost

function save(kind, record) {
  const file = join(DATA, `${kind}.json`);
  writeQueue = writeQueue.then(async () => {
    await mkdir(DATA, { recursive: true });
    let list = [];
    try { list = JSON.parse(await readFile(file, 'utf8')); } catch { /* first record */ }
    list.push(record);
    await writeFile(file, JSON.stringify(list, null, 2));
  });
  return writeQueue;
}

const makeReference = () => `NEON-${Date.now().toString(36).toUpperCase().slice(-6)}${randomBytes(2).toString('hex').toUpperCase()}`;

/* ---------- basic per-IP rate limit --------------------------------------- */

const hits = new Map();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of hits) if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(ip);
}, WINDOW_MS).unref();

/* ---------- http helpers -------------------------------------------------- */

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('Payload too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/health' && req.method === 'GET') return json(res, 200, { ok: true });

  const kind = pathname.replace('/api/', '');
  const schema = SCHEMAS[kind];
  if (!schema) return json(res, 404, { error: 'Not found' });
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!(req.headers['content-type'] || '').includes('application/json')) return json(res, 415, { error: 'Send JSON' });
  if (rateLimited(req.socket.remoteAddress || 'unknown')) return json(res, 429, { error: 'Too many requests. Please try again in a minute.' });

  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch (err) {
    return json(res, err.status || 400, { error: err.status === 413 ? 'Payload too large' : 'Invalid JSON' });
  }

  const { clean, fields } = validate(schema, payload);
  if (fields) return json(res, 422, { error: 'Please check the highlighted fields.', fields });

  const reference = makeReference();
  await save(kind, { reference, receivedAt: new Date().toISOString(), ...clean });
  console.log(`[${kind}] ${reference} stored`);
  return json(res, 201, { ok: true, reference });
}

async function handleStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  let rel;
  try { rel = normalize(decodeURIComponent(pathname)); } catch { res.writeHead(400); res.end(); return; }
  let file = join(DIST, rel);
  if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(403); res.end(); return; } // path traversal guard

  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    await stat(file);
  } catch {
    file = join(DIST, 'index.html'); // single-page fallback
    try { await stat(file); } catch {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Build not found. Run "npm run build" first.');
      return;
    }
  }

  const ext = extname(file).toLowerCase();
  const { size } = await stat(file);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };

  // Byte-range requests (used by browsers to seek and loop video).
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      res.end();
      return;
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...headers, 'Content-Length': size });
  if (req.method === 'HEAD') { res.end(); return; }
  createReadStream(file).pipe(res);
}

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname.startsWith('/api/')) await handleApi(req, res, pathname);
    else await handleStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) json(res, 500, { error: 'Something went wrong. Please try again.' });
    else res.end();
  }
}).listen(PORT, () => {
  console.log(`Neon Global Trade running at http://localhost:${PORT}`);
});
