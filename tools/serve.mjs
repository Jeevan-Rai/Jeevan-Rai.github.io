// Local preview that behaves like Cloudflare Pages: clean URLs, _redirects, 404.html, compression.
// node tools/serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(import.meta.url), '../..'), port = +process.argv[2] || 4173;
const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', xml: 'application/xml', txt: 'text/plain', woff2: 'font/woff2', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', webmanifest: 'application/manifest+json' };
const rules = () => fs.existsSync(path.join(root, '_redirects')) ? fs.readFileSync(path.join(root, '_redirects'), 'utf8').split('\n').map(l => l.trim().split(/\s+/)).filter(r => r.length > 1 && r[0][0] === '/') : [];
const file = p => { try { return fs.statSync(p).isFile(); } catch { return false; } };
http.createServer((q, s) => {
  const url = new URL(q.url, 'http://x'), p = decodeURIComponent(url.pathname), go = (c, l) => { s.writeHead(c, { location: l }); s.end(); };
  const r = rules().find(x => x[0] === p); if (r) return go(+r[2] || 302, r[1]);
  let f = path.join(root, p), code = 200;
  if (!f.startsWith(root) || /\/(\.git|node_modules)/.test(p)) f = '';
  if (p.endsWith('/index.html')) return go(308, p.slice(0, -10) + url.search);
  if (p.endsWith('.html') && file(f)) return go(307, p.slice(0, -5) + url.search);
  if (p.endsWith('/')) f = path.join(f, 'index.html');
  else if (!file(f)) { if (file(f + '.html')) f += '.html'; else if (file(path.join(f, 'index.html'))) return go(308, p + '/'); }
  if (!file(f)) { code = 404; f = path.join(root, '404.html'); if (!file(f)) { s.writeHead(404); return s.end('Not found'); } }
  const ext = path.extname(f).slice(1), h = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': ext === 'woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate' };
  let b = fs.readFileSync(f);
  if (/html|css|js|json|svg|xml|txt/.test(ext) && /br/.test(q.headers['accept-encoding'] || '')) { b = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h['content-encoding'] = 'br'; }
  s.writeHead(code, h); s.end(b);
}).listen(port, () => console.log(`http://localhost:${port}`));
