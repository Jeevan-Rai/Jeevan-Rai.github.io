// A byte on a chip, spelling a phrase one letter at a time. Towers are the ones; older bytes slide back into memory.
// <div data-scene="chip" data-text="TO THE METAL"><svg></svg></div>
import { el, Q, hues, isometric, tick, motion } from './core.js';

export default function chip(root) {
  const svg = root.querySelector('svg'), text = root.dataset.text || 'HELLO', I = isometric(320, 262, 24);
  svg.setAttribute('viewBox', '0 0 640 560');
  const lanes = [];
  for (let i = 0; i < 8; i++) { const c = -4.55 + i * 1.3; [[[c, 6, 0], [c, 8 + (i % 3), 0], [c - 3, 11 + (i % 3), 0]], [[6, c, 0], [8 + (i % 3), c, 0], [11 + (i % 3), c - 3, 0]]].forEach(p => { I.line(svg, p, '#323b47', 4); const l = I.line(svg, p, Q, 4); l.setAttribute('stroke-dasharray', '16 150'); lanes.push([l, i]); }); }
  I.slab(svg, -6.4, -6.4, 12.8, 12.8, 0.9, '#2b333e', '#1f262e', '#5a6778', 1.1, -0.9); I.quad(svg, -5.7, -5.7, 11.4, 11.4, '#232a33', '#475362', 0, 0.8);
  const rows = Array.from({ length: 7 }, (_, r) => Array.from({ length: 8 }, (_, i) => I.quad(svg, -5.1 + i * 1.3, -5.1 + r * 1.3, 1.05, 1.05, '#38414d', 'none', 0, 0.3)));
  const tw = Array.from({ length: 8 }, (_, i) => { const x = -5.1 + i * 1.3, g = el(svg, 'g'), [a, b] = I.pt(x + 0.52, 4.5); I.quad(svg, x, 4, 1.05, 1.05, '#38414d', '#5a6778', 0, 0.3); svg.append(g); I.slab(g, x, 4, 1.05, 1.05, 2.6, '#ffd199', '#c98a3f', '#ffe2ba', 0.3); return { g, a, b, k: 0 }; });
  const say = el(svg, 'text', { x: 320, y: 520, 'text-anchor': 'middle', style: "font:500 27px 'Red Hat Mono',ui-monospace,monospace;fill:#eaeef3" });
  const mem = Array(7).fill(0); let n = -1, t = 9, c = 0, v = 0;
  const step = () => { mem.pop(); mem.unshift(v); n = (n + 1) % text.length; v = text.charCodeAt(n); say.textContent = `${text[n] === ' ' ? 'space' : text[n]}  ${v}  0x${v.toString(16).toUpperCase()}  ${v.toString(2).padStart(8, '0')}`; rows.forEach((r, j) => r.forEach((q, i) => q.setAttribute('fill', (mem[6 - j] >> (7 - i)) & 1 ? hues[(6 - j) % 5] : '#38414d'))); };
  const put = e => tw.forEach((o, i) => { o.k += (((v >> (7 - i)) & 1) - o.k) * e; o.g.setAttribute('transform', `translate(${o.a} ${o.b}) scale(1 ${Math.max(0.001, o.k)}) translate(${-o.a} ${-o.b})`); o.g.style.opacity = Math.min(1, o.k * 4); });
  step(); put(1);
  if (!motion.run) t = 0;
  tick(svg, dt => { t += dt; c += dt; if (t > 1.5) { t = 0; step(); } put(Math.min(1, dt * 9)); lanes.forEach(([l, i]) => l.setAttribute('stroke-dashoffset', c * 90 + i * 37)); });
}
