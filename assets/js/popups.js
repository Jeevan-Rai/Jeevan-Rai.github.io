// Small 3D scenes that stand on a page. Each entry draws around (0, 0) and returns an update(t) function.
// Used by the pop-up book and as artwork for posts without a photo. Add one here and it works in both.
import { el, Q, isometric, tick } from './core.js';

const N = ['#2b3a5c', '#3a4c74', '#52689a'], CREAM = '#f1dfc0', LEAF = ['#3f7463', '#5c9a80', '#7fbf9f'];
const wave = (t, s = 1, p = 0) => Math.sin(t * s + p);

export const POPUPS = {
  moon(I, g) {
    const [mx, my] = I.pt(0, 0, 6), m = el(g, 'g');
    el(m, 'circle', { cx: mx, cy: my, r: 84, fill: CREAM, opacity: 0.1 }); el(m, 'circle', { cx: mx, cy: my, r: 66, fill: CREAM, opacity: 0.14 }); el(m, 'circle', { cx: mx, cy: my, r: 50, fill: CREAM });
    [[-16, -12, 13], [12, -20, 7], [14, 10, 12], [-10, 20, 8], [-28, 10, 5]].forEach(([x, y, r]) => el(m, 'circle', { cx: mx + x, cy: my + y, r, fill: '#d6bf96', opacity: 0.75 }));
    const palms = [[-2.4, -1.6, 4], [2, -2.2, 3.2], [-1.4, 2.4, 3], [2.3, 1.4, 4.2]].map(([x, y, h], i) => {
      const [a, b] = I.pt(x, y), [c, d] = I.pt(x, y, h), k = el(g, 'g');
      el(k, 'path', { d: `M${a} ${b}Q${a + 9} ${(b + d) / 2} ${c} ${d}`, stroke: '#6d5a4a', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' });
      const f = el(k, 'g'); [-165, -200, -130, -20, 15, -50, -92].forEach((q, j) => { const r = q * Math.PI / 180, X = c + 44 * Math.cos(r), Y = d + 30 * Math.sin(r) + 12; el(f, 'path', { d: `M${c} ${d}Q${c + 24 * Math.cos(r)} ${d + 34 * Math.sin(r) - 8} ${X} ${Y}`, stroke: LEAF[(j + i) % 3], 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }); });
      return [f, c, d, i];
    });
    return t => { m.setAttribute('transform', `translate(0 ${wave(t, 0.8) * 7})`); palms.forEach(([f, c, d, i]) => f.setAttribute('transform', `rotate(${wave(t, 1.3, i) * 4} ${c} ${d})`)); };
  },
  buguri(I, g) {
    const [x, y] = I.pt(0, 0), sh = el(g, 'ellipse', { cx: x, cy: y, rx: 58, ry: 22, fill: '#101623', opacity: 0.35 }), k = el(g, 'g');
    el(k, 'path', { d: `M${x} ${y - 4}V${y - 178}`, stroke: '#9b7a55', 'stroke-width': 9, 'stroke-linecap': 'round' });
    el(k, 'path', { d: `M${x - 86} ${y - 78}C${x - 80} ${y - 30} ${x + 80} ${y - 30} ${x + 86} ${y - 78}Z`, fill: '#a89272' });
    el(k, 'ellipse', { cx: x, cy: y - 78, rx: 86, ry: 34, fill: '#d9c7a4', stroke: '#f3e6cb', 'stroke-width': 2 }); el(k, 'ellipse', { cx: x, cy: y - 78, rx: 54, ry: 21, fill: 'none', stroke: '#a89272', 'stroke-width': 3 });
    const dots = [0, 1, 2, 3, 4, 5].map(i => el(k, 'ellipse', { rx: 9, ry: 4.5, fill: i ? '#a89272' : Q }));
    el(k, 'path', { d: `M${x} ${y - 78}V${y - 178}`, stroke: '#c49c6c', 'stroke-width': 9, 'stroke-linecap': 'round' });
    return t => { dots.forEach((d, i) => { const a = t * 7 + i * Math.PI / 3; d.setAttribute('cx', x + 70 * Math.cos(a)); d.setAttribute('cy', y - 78 + 27 * Math.sin(a)); }); k.setAttribute('transform', `rotate(${wave(t, 2.1) * 9} ${x} ${y})`); sh.setAttribute('cx', x + wave(t, 2.1) * 12); };
  },
  lamps(I, g) {
    I.slab(g, -2.9, -2.9, 5.8, 5.8, 0.5, N[1], N[0], N[2], 0.7); I.slab(g, -1.9, -1.9, 3.8, 3.8, 0.6, N[1], N[0], N[2], 0.6, 0.5); I.slab(g, -0.9, -0.9, 1.8, 1.8, 0.7, N[1], N[0], N[2], 0.5, 1.1);
    const fl = [[-2.4, 0, 0.5], [0, -2.4, 0.5], [-1.4, 1.4, 1.1], [1.4, -1.4, 1.1], [0, 0, 1.8], [2.4, 0, 0.5], [0, 2.4, 0.5], [2.4, 2.4, 0.5]].map(([a, b, z], i) => {
      const [x, y] = I.pt(a, b, z), s = i === 4 ? 1.5 : 1, k = el(g, 'g', { transform: `translate(${x} ${y}) scale(${s})` });
      const glow = el(k, 'circle', { cy: -20, r: 26, fill: Q, opacity: 0.2 });
      el(k, 'path', { d: 'M-15 -9C-14 5 14 5 15 -9Z', fill: '#b06a48' }); el(k, 'ellipse', { cy: -9, rx: 15, ry: 5, fill: '#8a4d33' });
      return [el(k, 'path', { d: 'M0 -9C-9 -17 -4 -26 0 -36C4 -26 9 -17 0 -9Z', fill: '#ffd79a', stroke: Q, 'stroke-width': 3, 'stroke-linejoin': 'round' }), glow, i];
    });
    return t => fl.forEach(([f, o, i]) => { const w = wave(t, 7, i * 2) * 0.5 + wave(t, 11.3, i) * 0.5; f.setAttribute('transform', `translate(0 -9) scale(${1 - w * 0.08} ${1 + w * 0.14}) rotate(${w * 6}) translate(0 9)`); o.setAttribute('opacity', 0.2 + w * 0.06); });
  },
  drum(I, g) {
    const [x, y] = I.pt(0, 0), T = y - 128;
    const rings = [0, 1, 2].map(() => el(g, 'ellipse', { cx: x, cy: T, fill: 'none', stroke: CREAM, 'stroke-width': 3 }));
    const id = `d${Math.random().toString(36).slice(2, 7)}`, body = `M${x - 78} ${T}C${x - 98} ${T + 44} ${x - 92} ${y - 28} ${x - 66} ${y}A66 24 0 0 0 ${x + 66} ${y}C${x + 92} ${y - 28} ${x + 98} ${T + 44} ${x + 78} ${T}Z`;
    el(g, 'clipPath', { id }).innerHTML = `<path d="${body}"/>`; el(g, 'path', { d: body, fill: '#e8a04e' });
    const s = el(g, 'g', { 'clip-path': `url(#${id})`, stroke: '#2a2230', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' });
    [[-96, 40, -40, 52], [-98, 76, -52, 90], [-92, 112, -30, 122], [96, 40, 34, 58], [98, 78, 46, 88], [92, 114, 22, 128], [-16, 58, 14, 66], [-24, 96, 10, 100]].forEach(([a, b, c, d]) => el(s, 'path', { d: `M${x + a} ${T + b}Q${x + (a + c) / 2} ${T + b + 18} ${x + c} ${T + d}` }));
    el(g, 'ellipse', { cx: x, cy: T, rx: 78, ry: 30, fill: CREAM, stroke: '#b98a55', 'stroke-width': 6 }); el(g, 'ellipse', { cx: x, cy: T, rx: 34, ry: 13, fill: '#d9c39b' });
    const st = [-1, 1].map(k => { const s2 = el(g, 'g'); el(s2, 'path', { d: `M${x + k * 16} ${T - 4}L${x + k * 104} ${T - 74}`, stroke: '#9b7a55', 'stroke-width': 9, 'stroke-linecap': 'round' }); el(s2, 'circle', { cx: x + k * 16, cy: T - 4, r: 9, fill: '#c49c6c' }); return s2; });
    return t => { st.forEach((n, i) => { const h = Math.max(0, Math.sin(t * 6 + i * Math.PI)); n.setAttribute('transform', `rotate(${(i ? -1 : 1) * h * 22} ${x + (i ? 104 : -104)} ${T - 74})`); }); rings.forEach((r, i) => { const p = (t * 0.95 + i / 3) % 1; r.setAttribute('rx', 78 + p * 80); r.setAttribute('ry', 30 + p * 31); r.setAttribute('opacity', 0.5 * (1 - p)); }); };
  },
  tiles(I, g) {
    const b = []; for (let i = 0; i < 16; i++) { const x = (i % 4) * 1.45 - 2.9, y = Math.floor(i / 4) * 1.45 - 2.9, k = el(g, 'g'); const top = I.slab(k, x, y, 1.25, 1.25, 0.9, N[1], N[0], N[2], 0.35); b.push([k, top, i]); }
    const [x, y] = I.pt(0, 0, 5), tag = el(g, 'g'), bits = [0x11380, 0x11381, 0x11383, 0x11392, 0x113A7];
    el(tag, 'rect', { x: x - 78, y: y - 27, width: 156, height: 54, rx: 27, fill: CREAM }); const tx = el(tag, 'text', { x, y: y + 9, 'text-anchor': 'middle', style: "font:500 25px 'Red Hat Mono',ui-monospace,monospace;fill:#1d2436" }, 'U+11380');
    let was = -1;
    return t => { const n = Math.floor(t / 1.8) % bits.length, v = bits[n]; if (n !== was) { was = n; tx.textContent = `U+${v.toString(16).toUpperCase()}`; } b.forEach(([k, top, i]) => { const on = (v >> (15 - i)) & 1; k.cur = (k.cur ?? 0) + ((on ? 26 : 0) - (k.cur ?? 0)) * 0.12; k.setAttribute('transform', `translate(0 ${-k.cur + wave(t, 2, i * 0.5) * 1.5})`); top.setAttribute('fill', on ? Q : N[1]); }); tag.setAttribute('transform', `translate(0 ${wave(t, 1.2) * 5})`); };
  },
  house(I, g) {
    const out = [0, 1, 2, 3, 4, 5].map(() => el(g, 'circle', { r: 6, fill: Q }));
    I.slab(g, -2, -2, 4, 4, 2.6, N[2], N[1], '#7088ba', 0.25);
    I.wall(g, -1.4, 2, 1, 1, '#ffd79a', CREAM, 1); I.wall(g, 0.3, 2, 1, 1.75, '#1c2539', CREAM, 0);
    const A = I.pt(0, 0, 5), f = (p, q, fill) => el(g, 'polygon', { points: I.str([A, I.pt(...p), I.pt(...q)]), fill, stroke: fill, 'stroke-width': 10, 'stroke-linejoin': 'round' });
    f([2.4, -2.4, 2.6], [2.4, 2.4, 2.6], '#b5654a'); f([-2.4, 2.4, 2.6], [2.4, 2.4, 2.6], '#cf7d5d');
    const [wx, wy] = I.pt(0, 0, 5.3), wf = [0, 1, 2].map(() => el(g, 'path', { fill: 'none', stroke: CREAM, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    return t => { out.forEach((n, i) => { const p = (t * 0.28 + i / 6) % 1, r = 2.4 + (p < 0.5 ? p : 1 - p) * 6.4, a = i * Math.PI / 3 + 0.4, [x, y] = I.pt(r * Math.cos(a), r * Math.sin(a)); n.setAttribute('cx', x); n.setAttribute('cy', y); n.setAttribute('fill', p < 0.5 ? Q : '#7fbf9f'); }); wf.forEach((w, i) => { const r = 14 + i * 13; w.setAttribute('d', `M${wx - r} ${wy - 6 - r * 0.7}Q${wx} ${wy - 10 - r * 1.6} ${wx + r} ${wy - 6 - r * 0.7}`); w.setAttribute('opacity', 0.25 + 0.75 * Math.max(0, wave(t, 3, -i))); }); };
  },
  grove(I, g) {
    const tree = (x, y, h, i) => { const [a, b] = I.pt(x, y), k = el(g, 'g'); el(k, 'path', { d: `M${a} ${b}V${b - h * 0.5}`, stroke: '#6d5a4a', 'stroke-width': 11, 'stroke-linecap': 'round' }); [[0, 0.42, 46], [-20, 0.62, 32], [20, 0.66, 32], [0, 0.86, 30]].forEach(([dx, q, r], j) => el(k, 'ellipse', { cx: a + dx, cy: b - h * q, rx: r, ry: r * 0.82, fill: LEAF[(i + j) % 3] })); return [k, a, b, i]; };
    const T = [tree(-2, -2, 150, 0), tree(1.6, -2.7, 128, 1), tree(-3, 1.2, 132, 2)];
    const [x, y] = I.pt(0.5, 0.5); el(g, 'path', { d: `M${x - 38} ${y}V${y - 66}C${x - 38} ${y - 112} ${x + 38} ${y - 112} ${x + 38} ${y - 66}V${y}Z`, fill: '#7d879c', stroke: '#a5aec0', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    const s = el(g, 'path', { d: `M${x - 14} ${y - 12}C${x + 30} ${y - 16} ${x + 20} ${y - 36} ${x} ${y - 38}C${x - 24} ${y - 41} ${x - 20} ${y - 62} ${x + 2} ${y - 64}C${x + 16} ${y - 66} ${x + 14} ${y - 80} ${x} ${y - 82}`, fill: 'none', stroke: CREAM, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': '150 150' });
    const fl = [[2.6, 0.4], [0.4, 2.6]].map(([a, b]) => { const [u, v] = I.pt(a, b); el(g, 'circle', { cx: u, cy: v - 14, r: 22, fill: Q, opacity: 0.18 }); el(g, 'path', { d: `M${u - 13} ${v - 6}C${u - 12} ${v + 6} ${u + 12} ${v + 6} ${u + 13} ${v - 6}Z`, fill: '#b06a48' }); return [el(g, 'path', { d: `M${u} ${v - 6}C${u - 8} ${v - 14} ${u - 3} ${v - 22} ${u} ${v - 31}C${u + 3} ${v - 22} ${u + 8} ${v - 14} ${u} ${v - 6}Z`, fill: '#ffd79a' }), u, v]; });
    T.push(tree(3.6, -0.6, 104, 1));
    return t => { T.forEach(([k, a, b, i]) => k.setAttribute('transform', `rotate(${wave(t, 1.1, i * 1.3) * 1.8} ${a} ${b})`)); s.setAttribute('stroke-dashoffset', 150 * Math.max(0, Math.cos(t * 0.7))); fl.forEach(([f, u, v], i) => f.setAttribute('transform', `rotate(${wave(t, 8, i) * 7} ${u} ${v - 6})`)); };
  },
  pen(I, g) {
    I.slab(g, -2.8, -3, 5.6, 6, 0.3, '#f7ecd6', '#c9b48e', CREAM, 0.5);
    const L = [-2, -1, 0, 1, 2].map((y, i) => { const w = [4.2, 4.2, 3.4, 4.2, 2.4][i]; I.line(g, [[-2.1, y, 0.3], [-2.1 + w, y, 0.3]], '#dfcda8', 5); return [I.line(g, [[-2.1, y, 0.3], [-2, y, 0.3]], '#4a5f91', 5), y, w]; }), p = el(g, 'g');
    el(p, 'path', { d: 'M9 -20L62 -136', stroke: '#3a4c74', 'stroke-width': 17, 'stroke-linecap': 'round' }); el(p, 'path', { d: 'M14 -31L22 -48', stroke: Q, 'stroke-width': 17 }); el(p, 'path', { d: 'M0 0L4 -20L16 -15Z', fill: '#2a2230', stroke: '#2a2230', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    return t => { const q = (t * 0.55) % 6; L.forEach(([l, y, w], i) => { const k = Math.max(0.02, Math.min(1, q - i)); l.setAttribute('points', I.str([I.pt(-2.1, y, 0.3), I.pt(-2.1 + w * k, y, 0.3)])); }); const i = Math.min(4, Math.floor(q)), k = Math.min(1, q - i), [x, y] = I.pt(-2.1 + L[i][2] * k, L[i][1], 0.3); p.setAttribute('transform', `translate(${x} ${y + (q < 5 ? wave(t, 22) * 2 : -16)})`); };
  },
};

// One scene on its own, for cards: <svg data-scene="popup" data-pop="lamps" viewBox="0 0 520 270">
export default function popup(svg) {
  const I = isometric(260, 196, 19), g = el(svg, 'g');
  for (let i = -14; i <= 14; i += 2) { I.line(g, [[i, -14], [i, 14]], '#263250', 1); I.line(g, [[-14, i], [14, i]], '#263250', 1); }
  const move = (POPUPS[svg.dataset.pop] || POPUPS.pen)(isometric(260, 196, 29), el(svg, 'g', { transform: 'translate(260 194) scale(.84) translate(-260 -196)' }));
  let t = 1; move(t); tick(svg, dt => { t += dt; move(t); });
}
