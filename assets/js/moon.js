// The moon's phases, played over a real photo of it.
// <div data-scene="moon" data-photo="/path.webp"><svg></svg><p class="cap"></p></div>   The photo is square with the moon centred.
import { el, tick } from './core.js';

const NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
export default function moon(root) {
  const svg = root.querySelector('svg'), cap = root.querySelector('.cap'), R = 170, size = R / 0.219;
  svg.setAttribute('viewBox', '-280 -220 560 440');
  const stars = Array.from({ length: 34 }, (_, i) => el(svg, 'circle', { cx: (i * 151) % 550 - 275, cy: (i * 89) % 430 - 215, r: 1 + (i % 3) * 0.7, fill: '#eaeef3' }));
  el(svg, 'circle', { r: R + 34, fill: '#f1dfc0', opacity: 0.05 }); el(svg, 'circle', { r: R + 14, fill: '#f1dfc0', opacity: 0.07 });
  el(svg, 'defs').innerHTML = `<clipPath id="mn"><circle r="${R}"/></clipPath><filter id="mb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>`;
  const g = el(svg, 'g', { 'clip-path': 'url(#mn)' });
  el(g, 'circle', { r: R, fill: '#0e1218' });
  el(g, 'image', { href: root.dataset.photo, x: -size / 2, y: -size / 2, width: size, height: size });
  const shade = el(g, 'path', { fill: '#0c1016', opacity: 0.94, filter: 'url(#mb)' }), X = R + 24;
  let t = 0.5, was;
  const draw = () => {
    const p = t % 1, k = Math.cos(p * 2 * Math.PI), wax = p < 0.5, a = wax ? 0 : 1; // dark side: left while waxing, right while waning
    shade.setAttribute('d', `M0 ${-X}A${X} ${X} 0 0 ${a} 0 ${X}A${Math.abs(k) * X} ${X} 0 0 ${(k > 0) === wax ? 0 : 1} 0 ${-X}Z`);
    const i = Math.round(p * 8) % 8; if (i !== was) { was = i; cap.textContent = NAMES[i]; }
  };
  draw();
  tick(svg, dt => { t += dt / 22; draw(); stars.forEach((s, i) => s.setAttribute('opacity', 0.4 + 0.35 * Math.sin(t * 30 + i * 1.7))); });
}
