// Scroll and pointer motion for every page.
// Cards start tilted back and settle flat like a plate landing. Add data-reveal to anything to include it, data-reveal="off" to leave it out.
import { motion } from './core.js';

const CARDS = '.card, .post-card, .day-row, .rules > div, .tl > div, .groups > div, .stats > div, .rooms > div, .photos > a, .gal figure, .graph, .kronos, .show, .flowline li, .end, [data-reveal]:not([data-reveal=off])';
const LINES = '.sec > h2, .sec > .in, .head, .mission > *, .case, .step > *, .phase-head, .phase > p, .prose > h2, .prose > figure, .prose > .fig-duo, .prose > blockquote, .callout, .script-card, .note';
const ease = 'cubic-bezier(.16, .84, .3, 1)';

if (motion.run) {
  const wait = new Set();
  const enter = (n, i) => {
    n.style.opacity = ''; wait.delete(n);
    const card = n.matches(CARDS);
    n.animate(card
      ? [{ opacity: 0, transform: 'perspective(1100px) translateY(90px) rotateX(-22deg) scale(.94)', transformOrigin: '50% 100%' }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'perspective(1100px) translateY(0) rotateX(0) scale(1)', transformOrigin: '50% 100%' }]
      : [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: card ? 850 : 600, delay: i * 80, easing: ease, fill: 'backwards' });
  };
  const io = new IntersectionObserver(l => l.filter(x => x.isIntersecting).forEach((x, i) => { io.unobserve(x.target); enter(x.target, Math.min(i, 5)); }), { rootMargin: '0px 0px -7% 0px' });
  // only what is still below the screen is hidden, so nothing already visible ever blinks
  document.querySelectorAll(`${CARDS}, ${LINES}`).forEach(n => { if (n.getBoundingClientRect().top > innerHeight * 0.95 || n.hidden) { n.style.opacity = 0; wait.add(n); io.observe(n); } });
  addEventListener('beforeprint', () => wait.forEach(n => { n.style.opacity = ''; }));
  document.addEventListener('click', e => { if (e.target.closest('[data-motion]')) setTimeout(() => { if (!motion.run) wait.forEach(n => { n.style.opacity = ''; }); }); });
}

// cards lean towards the pointer
const LEAN = '.card, .post-card, a.day-row, .photos > a, .tl > div, .rules > div, .gal figure';
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let cur;
  const rest = () => { if (cur) { cur.style.transform = ''; cur = null; } };
  document.addEventListener('pointermove', e => {
    const n = motion.run && e.target.closest?.(LEAN);
    if (n !== cur) rest();
    if (!n) return;
    cur = n; n.style.transition = 'transform .25s ease-out, background .2s';
    const r = n.getBoundingClientRect(), k = Math.min(1, 420 / r.width);
    n.style.transform = `perspective(1000px) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -7 * k}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 9 * k}deg) translateZ(8px)`;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', rest);
}

// reading progress on essays
if (document.querySelector('.article .prose')) {
  const bar = document.createElement('div');
  bar.className = 'read-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  const set = () => { bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener('scroll', set, { passive: true }); set();
}
