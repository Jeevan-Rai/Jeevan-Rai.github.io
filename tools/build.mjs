// Run after adding or merging blog posts:  node tools/build.mjs
// Safe to run any number of times. Needs only `cwebp` (brew install webp).
// It never changes the wording of a post, only image tags, fonts, links and page metadata.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
process.chdir(path.resolve(fileURLToPath(import.meta.url), '../..'));
execFileSync('python3', ['tools/pages.py']);
const SITE = 'https://portfolio.kronos-nexus.com', read = f => fs.readFileSync(f, 'utf8');
const save = (f, t) => { if (!fs.existsSync(f) || read(f) !== t) { fs.writeFileSync(f, t); console.log('updated', f); } };
const text = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&mdash;/g, '—').replace(/&rsquo;/g, '’').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const attr = (s, n) => (s.match(new RegExp(`${n}="([^"]*)"`)) || [])[1];

// ---- photos: WebP copies, metadata removed ----
fs.mkdirSync('blog/img/w', { recursive: true });
const dims = {};
const jpgSize = f => { const b = fs.readFileSync(f); for (let i = 2; i < b.length;) { if (b[i] !== 255) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } };
for (const f of fs.readdirSync('blog/img').filter(f => /\.jpe?g$/i.test(f))) {
  const n = f.replace(/\.jpe?g$/i, ''), [w, h] = jpgSize(`blog/img/${f}`);
  dims[n] = { w, h, sizes: [...new Set([Math.min(800, w), Math.min(1600, w)])] };
  for (const s of dims[n].sizes) { const o = `blog/img/w/${n}-${s}.webp`; if (!fs.existsSync(o)) { execFileSync('cwebp', ['-quiet', '-metadata', 'none', '-q', '78', '-resize', s, 0, `blog/img/${f}`, '-o', o]); console.log('made', o); } }
}
const set = n => dims[n].sizes.map(s => `/blog/img/w/${n}-${s}.webp ${s}w`).join(', ');

// ---- one theme: assets/css/theme.css goes into every stylesheet ----
const theme = read('assets/css/theme.css').match(/:root\{[^}]*\}/)[0];
for (const f of ['assets/css/site.css', 'blog/blog.css', 'metal/metal.css', 'blog/book.html']) save(f, read(f).replace(/\/\* theme:start \*\/[\s\S]*?\/\* theme:end \*\//, () => `/* theme:start */\n${theme}\n/* theme:end */`));
const BG = theme.match(/--bg:(#\w+)/)[1];

// ---- 3D worlds: page -> [world, headings that start a new chapter (0 is the first h2 of the text), flat scene for browsers without WebGL] ----
const WORLDS = {
  'buguri-a-top-from-a-poison-seed': ['buguri', [0, 2], 'buguri'], 'cold-supermoon-2026': ['supermoon', [0, 1], 'moon'], 'a-cloud-of-my-own': ['homelab', [0, 2, 3], 'house'], 'my-house-was-whispering-to-strangers': ['whisper', [0, 1, 3], 'house'],
  'my-ancestors-alphabet-became-code': ['script', [0, 1, 3], 'tiles'], 'aati-the-month-with-no-gods': ['aati', [2, 3, 4], 'grove'], 'dasara-in-tulu-nadu': ['dasara', [1, 2, 3, 4], 'lamps'], 'deepavali-in-tulu-nadu': ['deepavali', [3, 4], 'lamps'],
  'nagara-panchami-the-forest-we-never-cut': ['grove', [0, 1, 3], 'grove'], 'pili-vesha-the-tiger-dance': ['tiger', [0, 1, 2], 'drum'], 'tulunad-heritage-land-of-daivas': ['coast', [0, 3, 4, 5, 6], 'grove'], 'why-i-write': ['notebook', [0, 1, 2, 3], 'pen'],
  'day-01-bits-bytes-endianness': ['bits', ['a1', 'a2', 'a3', 'a4'], 'tiles'],
};
const world = (t, slug) => {
  t = t.replace(/[ \t]*<div class="world(?:-slot)?"[^>]*><\/div>\n/g, '');
  if (!WORLDS[slug]) return t;
  const [name, at, pop] = WORLDS[slug], box = `<div class="world" data-scene="world" data-world="${name}" data-pop="${pop}"></div>\n`; let n = -1, step = 0;
  t = t.includes('<div class="prose">') ? t.replace(/([ \t]*)<div class="prose">/, (m, s) => `${s}${box}${m}`) : t.replace(/([ \t]*)<article>/, (m, s) => `${s}${box}${m}`);
  t = typeof at[0] === 'number' ? t.replace(/([ \t]*)<h2[ >]/g, (m, s) => { n++; return at.includes(n) ? `${s}<div class="world-slot" data-step="${++step}"></div>\n${m}` : m; }) : t.replace(/([ \t]*)<div class="alt-head[^>]*id="(\w+)"/g, (m, s, id) => (at.includes(id) ? `${s}<div class="world-slot" data-step="${++step}"></div>\n${m}` : m));
  if (step !== at.length) throw new Error(`${slug}: found ${step} of ${at.length} chapters for its 3D world`);
  return inHead(t, '/assets/css/world.css', '<link rel="stylesheet" href="/assets/css/world.css">');
};

// ---- shared clean-up for posts, the writing index and To the Metal ----
const posts = fs.readdirSync('blog/posts').filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
const clean = t => t
  .replace(/\s*<link rel="preconnect"[^>]*>/g, '').replace(/\s*<link\s+href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '')
  .replace(/(https:\/\/portfolio\.kronos-nexus\.com\/(?:blog|metal)\/[\w/-]+)\.html/g, '$1')
  .replace(/href="(?:\.\.\/|\/blog\/)?(?:posts\/)([\w-]+)\.html(#[^"]*)?"/g, 'href="/blog/posts/$1$2"')
  .replace(/href="book\.html"/g, 'href="/blog/book"')
  .replace(/href="(?:\/metal\/)?days\/([\w-]+)\.html(#[^"]*)?"/g, 'href="/metal/days/$1$2"');
const inHead = (t, probe, tag) => (t.includes(probe) ? t : t.replace('</head>', `    ${tag}\n</head>`));
const common = (t, fonts) => {
  t = clean(t);
  for (const f of fonts) t = inHead(t, `/assets/fonts/${f}.woff2`, `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`);
  t = inHead(t, 'name="theme-color"', `<meta name="theme-color" content="${BG}">`).replace(/(name="theme-color" content=")[^"]*/, `$1${BG}`);
  t = inHead(t, 'property="og:site_name"', '<meta property="og:site_name" content="Jeevan P Rai">');
  t = inHead(t, 'name="twitter:card"', '<meta name="twitter:card" content="summary_large_image">');
  return inHead(t, '/assets/js/site.js', '<script type="module" src="/assets/js/site.js"></script>');
};
const first = {}, dates = {};
for (const p of posts) {
  const f = `blog/posts/${p}.html`; let t = common(read(f), ['literata', 'red-hat-display']).replace(/href="(?:\.\/)?([\w-]+)\.html(#[^"]*)?"/g, 'href="/blog/posts/$1$2"'), n = 0;
  t = t.replace(/(<picture>\s*<source[^>]*>\s*)?<img\s[^>]*>(\s*<\/picture>)?/g, (all, open) => {
    const img = all.match(/<img\s[^>]*>/)[0], src = path.basename(attr(img, 'src') || '').replace(/\.jpe?g$/i, '');
    if (/byline-avatar/.test(img)) return /loading=/.test(img) ? all : img.replace('<img', '<img loading="lazy" decoding="async"');
    if (!dims[src]) return all;
    first[p] ??= src; n++;
    if (open) return all;
    const extra = n === 1 ? ' fetchpriority="high"' : ' loading="lazy"';
    return `<picture><source type="image/webp" srcset="${set(src)}" sizes="(max-width: 780px) 92vw, 720px">${img.replace('<img', `<img${/loading=/.test(img) ? '' : extra} decoding="async"`)}</picture>`;
  });
  const card = fs.existsSync(`assets/img/og/post-${p}.jpg`) ? `${SITE}/assets/img/og/post-${p}.jpg` : first[p] ? `${SITE}/blog/img/${first[p]}.jpg` : `${SITE}/assets/img/og/writing.jpg`;
  t = inHead(t, 'property="og:image"', `<meta property="og:image" content="${card}">`);
  dates[p] = attr(t.match(/<meta[^>]*article:published_time[^>]*>/)?.[0] || '', 'content') || (t.match(/"datePublished":\s*"([\d-]+)/) || [])[1];
  save(f, world(t, p));
}
for (const f of fs.readdirSync('metal/days').filter(x => x.endsWith('.html')).map(x => `metal/days/${x}`).concat('metal/index.html')) save(f, world(inHead(common(read(f), ['red-hat-text', 'red-hat-display']), 'property="og:image"', `<meta property="og:image" content="${SITE}/assets/img/og/metal.jpg">`), path.basename(f, '.html')));

save('blog/book.html', read('blog/book.html').replace(/(name="theme-color" content=")[^"]*/, `$1${BG}`).replace(/u: "posts\/([\w-]+)\.html"/g, 'u: "/blog/posts/$1"'));

// posts without a photo get a pop-up scene: by name here, otherwise by category
const POP = { 'dasara-in-tulu-nadu': 'lamps', 'pili-vesha-the-tiger-dance': 'drum', 'my-ancestors-alphabet-became-code': 'tiles', 'my-house-was-whispering-to-strangers': 'house', 'tulunad-heritage-land-of-daivas': 'grove', 'why-i-write': 'pen' }, BYCAT = { technology: 'house', heritage: 'lamps', writing: 'pen' };

// ---- writing index: thumbnails, structured data ----
let idx = inHead(common(read('blog/index.html'), ['red-hat-text', 'red-hat-display']), 'property="og:image"', `<meta property="og:image" content="${SITE}/assets/img/og/writing.jpg">`);
const cards = [];
idx = idx.replace(/<a class="post-card[^"]*" data-cat="[\w -]+"[^>]*>[\s\S]*?<\/a>/g, c => {
  const slug = attr(c, 'href').split('/').pop(), pic = first[slug];
  cards.push({ slug, title: text(c.match(/<h2>([\s\S]*?)<\/h2>/)[1]), d: text(c.match(/<p>([\s\S]*?)<\/p>/)[1]), date: text(c.match(/<span>([\s\S]*?)<\/span>/)[1]), tags: [...c.matchAll(/class="tag">([^<]*)/g)].map(m => m[1]).join(' '), pic });
  if (!pic && !c.includes('data-pop=')) return c.replace(/(<a [^>]*>)/, `$1\n                <svg class="thumb" data-scene="popup" data-pop="${POP[slug] || BYCAT[Object.keys(BYCAT).find(k => attr(c, 'data-cat').includes(k))] || 'pen'}" viewBox="0 0 520 270" aria-hidden="true"></svg>`);
  return pic && !c.includes('class="thumb"') ? c.replace(/(<a [^>]*>)/, `$1\n                <img class="thumb" src="/blog/img/w/${pic}-${dims[pic].sizes[0]}.webp" width="${dims[pic].w}" height="${dims[pic].h}" alt="" loading="lazy" decoding="async">`) : c;
});
const scenes = [['moon', 'cold-supermoon-2026'], ['buguri', 'buguri-a-top-from-a-poison-seed'], ['lamps', 'deepavali-in-tulu-nadu'], ['drum', 'pili-vesha-the-tiger-dance'], ['house', 'my-house-was-whispering-to-strangers'], ['grove', 'nagara-panchami-the-forest-we-never-cut'], ['tiles', 'my-ancestors-alphabet-became-code'], ['pen', 'why-i-write']]
  .map(([k, s]) => [k, `/blog/posts/${s}`, cards.find(c => c.slug === s)?.title]).filter(x => x[2]);
idx = idx.replace(/data-pages='[^']*'/, () => `data-pages='${JSON.stringify(scenes).replace(/&/g, '&amp;').replace(/'/g, '&#39;')}'`);
const ld = `<script type="application/ld+json" id="ld">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Blog', name: 'Writing by Jeevan P Rai', url: `${SITE}/blog/`, author: { '@type': 'Person', '@id': `${SITE}/#me`, name: 'Jeevan P Rai', url: `${SITE}/` }, blogPost: cards.map(c => ({ '@type': 'BlogPosting', headline: c.title, url: `${SITE}/blog/posts/${c.slug}`, datePublished: dates[c.slug] })) })}</script>`;
idx = /id="ld">/.test(idx) ? idx.replace(/<script type="application\/ld\+json" id="ld">[\s\S]*?<\/script>/, () => ld) : idx.replace('</head>', () => `    ${ld}\n</head>`);
save('blog/index.html', idx);

// ---- feed: new links, same ids so readers don't see old posts again ----
save('blog/feed.xml', read('blog/feed.xml').replace(/<link>([^<]*)\.html<\/link>/g, '<link>$1</link>'));

// ---- home page: three latest essays ----
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
save('index.html', read('index.html').replace(/<!-- latest:start -->[\s\S]*?<!-- latest:end -->/, () => `<!-- latest:start -->${cards.slice(0, 3).map(c => `<li><a href="/blog/posts/${c.slug}">${esc(c.title)}</a></li>`).join('')}<!-- latest:end -->`));

// ---- search palette ----
const thumb = n => n && `/blog/img/w/${n}-${dims[n].sizes[0]}.webp`, og = n => `/assets/img/og/${n}.jpg`;
const S = [
  ['Pages', 'Home', '/', 'What I do, what I’ve built and how the lab works.', og('home')], ['Pages', 'Projects', '/projects/', 'Everything I can show, and what I can say about the rest.', og('projects')],
  ['Pages', 'Lab', '/lab/', 'Follow a request through Kronos-Nexus, my homelab.', og('lab'), 'kronos nexus homelab proxmox openwrt wireguard pihole unbound dns docker truenas gitea nginx'], ['Pages', 'Writing', '/blog/', 'Essays on heritage, technology and ideas.', og('writing'), 'blog essays'],
  ['Pages', 'Read as a book', '/blog/book', 'All the essays in a book you can flip through.'], ['Pages', 'To the Metal', '/metal/', 'Fifty days from a bit to the bare machine.', og('metal'), 'python rust arm64 systems programming'],
  ['Pages', 'Photography', '/photography/', 'The night sky, and small things from home.', og('photography')], ['Pages', 'The Scrambler', '/photography/#scrambler', 'My Triumph Scrambler 400 XC, a gift from Adroitx.', '/assets/img/scrambler/rain.webp', 'motorcycle bike triumph 400xc video'], ['Pages', 'Contact', '/#contact', 'LinkedIn, GitHub, pub.dev and Instagram.', , 'hire email'],
  ['Projects', 'Vastavik', '/projects/vastavik/', 'Media authenticity platform: deepfake detection and ownership on a blockchain.', og('vastavik'), 'adroitx ai ml blockchain'], ['Projects', 'fetch_pages', '/projects/fetch-pages/', 'A Flutter package that renders screens from JSON on a server.', og('fetch-pages'), 'dart flutter open source'],
  ['Projects', 'KVG exam portal', '/projects/kvg-exam-portal/', 'Online scholarship exams for KVG AJPUC, built in Flask.', og('kvg-exam-portal'), 'python'], ['Projects', 'Yantra', '/projects/', 'A notification delivery system. Private, in active development.'], ['Projects', 'VerifyCall', '/projects/', 'A call verification web product. Private, in active development.'],
].map(([g, t, u, d, i, k]) => ({ g, t, u, d, i, k }));
cards.forEach(c => S.push({ g: 'Essays', t: c.title, u: `/blog/posts/${c.slug}`, d: c.d, i: thumb(c.pic), s: c.date, k: c.tags }));
fs.readdirSync('metal/days').filter(f => f.endsWith('.html')).forEach(f => { const t = read(`metal/days/${f}`); S.push({ g: 'To the Metal', t: text(t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), u: `/metal/days/${f.slice(0, -5)}`, d: text(attr(t.match(/<meta\s+name="description"[^>]*>/)[0], 'content')), i: og('metal'), s: `Day ${+f.match(/\d+/)[0]}` }); });
S.push({ g: 'Elsewhere', t: 'GitHub', u: 'https://github.com/Jeevan-Rai', d: 'Public code.' }, { g: 'Elsewhere', t: 'LinkedIn', u: 'https://www.linkedin.com/in/jeevanprai', d: 'The quickest way to reach me.' }, { g: 'Elsewhere', t: 'Instagram', u: 'https://www.instagram.com/jeevan.__.rai/', d: '@jeevan.__.rai', k: 'photos reels social' }, { g: 'Elsewhere', t: 'pub.dev', u: 'https://pub.dev/packages/fetch_pages', d: 'fetch_pages on the Dart package registry.' });
save('assets/search.json', JSON.stringify(S));

// ---- sitemap ----
const old = fs.existsSync('sitemap.xml') ? Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>\s*<lastmod>([^<]*)/g)].map(m => [m[1].replace(/\.html$/, ''), m[2]])) : {};
const today = new Date().toISOString().slice(0, 10), newest = Object.values(dates).filter(Boolean).sort().pop();
const urls = [['/', newest], ['/projects/'], ['/projects/vastavik/'], ['/projects/fetch-pages/'], ['/projects/kvg-exam-portal/'], ['/lab/'], ['/photography/'], ['/blog/', newest], ...cards.map(c => [`/blog/posts/${c.slug}`, dates[c.slug]]), ['/metal/'], ...fs.readdirSync('metal/days').filter(f => f.endsWith('.html')).map(f => [`/metal/days/${f.slice(0, -5)}`])];
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${SITE}${u}</loc><lastmod>${[old[SITE + u], d].filter(Boolean).sort().pop() || today}</lastmod></url>`).join('\n')}\n</urlset>\n`);

const missing = posts.filter(p => !cards.some(c => c.slug === p));
if (missing.length) { console.error('Posts missing from blog/index.html:', missing.join(', ')); process.exitCode = 1; }
console.log(`${posts.length} posts, ${cards.length} cards, ${urls.length} URLs in the sitemap`);
