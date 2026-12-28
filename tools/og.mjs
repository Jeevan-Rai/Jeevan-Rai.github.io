// Share images (1200x630) for pages, and for posts that have no photo. Needs playwright and Chrome, and tools/serve.mjs running.
// node tools/og.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(process.env.OG_MODULES || import.meta.url)('playwright');
const root = path.resolve(fileURLToPath(import.meta.url), '../..'), jobs = ['home', 'lab', 'projects', 'vastavik', 'fetch-pages', 'kvg-exam-portal', 'photography', 'metal', 'writing'].map(k => [k, `k=${k}`]);
for (const f of fs.readdirSync(`${root}/blog/posts`)) { const t = fs.readFileSync(`${root}/blog/posts/${f}`, 'utf8'); if (!/property="og:image"/.test(t) || t.includes('og/post-')) jobs.push([`post-${f.slice(0, -5)}`, `k=writing&t=${encodeURIComponent(t.match(/<h1>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim())}`]); }
const b = await chromium.launch({ channel: 'chrome' }), c = await b.newContext({ viewport: { width: 1200, height: 630 } });
await Promise.all([0, 1, 2, 3].map(async n => { for (let i = n; i < jobs.length; i += 4) { const p = await c.newPage(); await p.goto(`http://localhost:4173/tools/og?${jobs[i][1]}`); await p.waitForTimeout(4200); await p.screenshot({ path: `${root}/assets/img/og/${jobs[i][0]}.jpg`, quality: 84, type: 'jpeg' }); await p.close(); } }));
await b.close(); console.log(jobs.length, 'images');
