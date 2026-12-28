// Shared drawing and motion helpers. Amber (Q) always means data on the move.
const NS = 'http://www.w3.org/2000/svg';
export const $ = id => document.getElementById(id);
export const Q = '#ffb65c';
export const hues = ['#7fb3d8', '#86c5a4', '#b9a5df', '#d8a0b4', '#9fc7cf'];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const narrow = () => innerWidth < 821;

export const el = (parent, tag, attrs = {}, text) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  parent.append(e);
  return e;
};
export const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
export const delay = s => `style="animation-delay:${s}s"`;

// ---- one motion switch for the whole site ----
let saved = null;
try { saved = localStorage.getItem('motion'); } catch { /* storage may be blocked */ }
export const motion = { run: saved ? saved === 'on' : !still };
const paint = () => {
  document.documentElement.classList.toggle('paused', !motion.run);
  document.querySelectorAll('[data-motion]').forEach(b => { b.textContent = motion.run ? 'Pause motion' : 'Play motion'; });
};
export const setMotion = on => {
  motion.run = on;
  try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch { /* ignore */ }
  paint();
};
document.addEventListener('click', e => { if (e.target.closest('[data-motion]')) setMotion(!motion.run); });
paint();

// ---- a single animation loop; anything off screen stops ----
const seen = new WeakMap(), jobs = [];
const io = new IntersectionObserver(list => list.forEach(x => {
  seen.set(x.target, x.isIntersecting);
  x.target.classList.toggle('off', !x.isIntersecting);
}), { rootMargin: '60px' });
export const watch = node => io.observe(node);
export const visible = node => seen.get(node) === true;
let last = 0, on = false;
const loop = now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const j of jobs) if (visible(j.node) && (motion.run || j.always)) j.fn(motion.run ? dt : 0);
  requestAnimationFrame(loop);
};
export const tick = (node, fn, always = false) => {
  watch(node);
  jobs.push({ node, fn, always });
  if (!on) { on = true; requestAnimationFrame(loop); }
};

// ---- isometric drawing with rounded corners ----
export const isometric = (cx, cy, u) => {
  const pt = (x, y, z = 0) => [cx + (x - y) * 0.866 * u, cy + (x + y) * 0.5 * u - z * u];
  const str = a => a.map(p => p.map(n => n.toFixed(1)).join()).join(' ');
  const round = (x, y, w, d, r, z) => {
    const out = [];
    [[x + r, y + r, 180], [x + w - r, y + r, 270], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90]].forEach(([a, b, s]) => {
      for (let i = 0; i <= 7; i++) { const t = (s + i * 90 / 7) * Math.PI / 180; out.push(pt(a + r * Math.cos(t), b + r * Math.sin(t), z)); }
    });
    return out;
  };
  const quad = (g, x, y, w, d, fill, stroke = 'none', z = 0, r = 0.22) =>
    el(g, 'polygon', { points: str(round(x, y, w, d, Math.min(r, w / 2, d / 2), z)), fill, stroke, 'stroke-width': 1.1 });
  // z is the height of the bottom face, h the thickness; returns the top face
  const slab = (g, x, y, w, d, h, top, side, stroke, r, z = 0) => {
    const a = round(x, y, w, d, r, z + h), b = round(x, y, w, d, r, z);
    let R = 0, L = 0;
    a.forEach((q, i) => { if (q[0] > a[R][0]) R = i; if (q[0] < a[L][0]) L = i; });
    const f = [], k = [];
    for (let i = R; ; i = (i + 1) % a.length) { f.push(a[i]); k.unshift(b[i]); if (i === L) break; }
    el(g, 'polygon', { points: str([...f, ...k]), fill: side, stroke, 'stroke-width': 1 });
    return el(g, 'polygon', { points: str(a), fill: top, stroke, 'stroke-width': 1.1 });
  };
  const line = (g, pts, stroke = '#5f6c7d', width = 2, cls) =>
    el(g, 'polyline', { points: str(pts.map(p => pt(...p))), fill: 'none', stroke, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...(cls && { class: cls }) });
  const wall = (g, x, y, w, h, fill, stroke, z = 0) => el(g, 'polygon', { points: str([pt(x, y, z), pt(x + w, y, z), pt(x + w, y, z + h), pt(x, y, z + h)]), fill, stroke, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  return { pt, str, quad, slab, line, wall };
};
