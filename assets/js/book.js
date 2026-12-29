// A pop-up book. Each turn of the page raises one scene and names the essay it belongs to.
// <div data-scene="book" data-pages='[["moon","/blog/posts/…","Title"], …]'><svg></svg><a class="cap"></a><button class="turn"></button></div>
import { el, isometric, tick, motion } from './core.js';
import { POPUPS } from './popups.js';

export default function book(root) {
  const svg = root.querySelector('svg'), cap = root.querySelector('.cap'), pages = JSON.parse(root.dataset.pages).filter(p => POPUPS[p[0]]);
  svg.setAttribute('viewBox', '0 0 640 560');
  const I = isometric(320, 372, 29), W = 5.7, D = 4.1;
  const stars = Array.from({ length: 26 }, (_, i) => el(svg, 'circle', { cx: (i * 97) % 630 + 5, cy: (i * 61) % 250 + 8, r: 1 + (i % 3) * 0.7, fill: '#f1dfc0' }));
  el(svg, 'ellipse', { cx: 320, cy: 404, rx: 290, ry: 150, fill: '#12161a', opacity: 0.55 });
  I.slab(svg, -W - 0.35, -D - 0.35, 2 * W + 0.7, 2 * D + 0.7, 0.35, '#7a3f3a', '#54292a', '#9a5650', 0.5, -0.95);
  I.slab(svg, -W, -D, W, 2 * D, 0.6, '#f4e7cd', '#c9b48e', '#fff6e2', 0.25, -0.6); I.slab(svg, 0, -D, W, 2 * D, 0.6, '#efe0c2', '#bda77f', '#fff6e2', 0.25, -0.6);
  [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) I.line(svg, [[s * 0.8, -3.3 + i * 0.8], [s * (i % 4 === 3 ? 3.6 : 5), -3.3 + i * 0.8]], '#d5c19a', 4); });
  I.line(svg, [[0, -D], [0, D]], '#b39c72', 3);
  const leaf = el(svg, 'polygon', { stroke: '#fff6e2', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }), stage = el(svg, 'g'), [bx, by] = I.pt(0, 0);
  let n = 0, t = 0, clock = 0, move, state = 'rise';
  const scale = k => { stage.setAttribute('transform', `translate(${bx} ${by}) scale(${0.7 + 0.3 * k} ${Math.max(0.001, k)}) translate(${-bx} ${-by})`); stage.style.opacity = Math.min(1, k * 3); };
  const show = i => { n = (i + pages.length) % pages.length; stage.textContent = ''; move = POPUPS[pages[n][0]](I, el(stage, 'g', { transform: `translate(${bx} ${by}) scale(1.3) translate(${-bx} ${-by})` })); move(clock); cap.href = pages[n][1]; cap.textContent = pages[n][2]; };
  const turn = q => {
    leaf.style.opacity = q > 0 && q < 1 ? 1 : 0; const a = q * Math.PI, up = [], dn = [];
    for (let i = 0; i <= 10; i++) { const r = i / 10, b = a - Math.sin(a) * 0.75 * (1 - r), x = W * r * Math.cos(b), z = W * r * Math.sin(b); up.push(I.pt(x, -D, z)); dn.unshift(I.pt(x, D, z)); }
    leaf.setAttribute('points', I.str([...up, ...dn])); leaf.setAttribute('fill', q < 0.5 ? '#efe0c2' : '#f9efdb');
  };
  const spring = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2), soft = x => x * x * (3 - 2 * x);
  const next = () => { if (!motion.run) { show(n + 1); scale(1); } else if (state === 'rise' || state === 'hold') { state = 'fold'; t = 0; } };
  root.querySelector('.turn').addEventListener('click', next); svg.addEventListener('click', next);
  show(0); turn(0); scale(motion.run ? 0 : 1);
  tick(svg, dt => {
    t += dt; clock += dt;
    if (state === 'rise') { scale(spring(Math.min(1, t / 0.7))); if (t > 0.7) { state = 'hold'; t = 0; } } else if (state === 'hold') { if (t > 4.6) { state = 'fold'; t = 0; } } else if (state === 'fold') { scale(1 - Math.min(1, t / 0.35)); if (t > 0.35) { state = 'turn'; t = 0; } } else { turn(soft(Math.min(1, t / 1.05))); if (t > 1.05) { turn(1); show(n + 1); state = 'rise'; t = 0; } }
    if (state !== 'turn') move(clock);
    stars.forEach((s, i) => s.setAttribute('opacity', 0.35 + 0.35 * Math.sin(clock * 1.4 + i * 1.7)));
  });
}
