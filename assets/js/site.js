// Loaded on every page: opens the palette, keyboard shortcuts, motion switch.
import './scenes.js';
import './reveal.js';

const go = { h: '/', p: '/projects/', l: '/lab/', w: '/blog/', m: '/metal/', f: '/photography/' };
const typing = t => t.closest?.('input,textarea,select,[contenteditable]');
let g = 0;

const open = () => import('./palette.js').then(m => m.open());
// blog and metal pages keep their own header, so the button is added for them
const old = document.querySelector('.site-header .nav');
if (old) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'nav-search'; b.dataset.palette = ''; b.textContent = 'Search';
  old.append(b);
}
document.addEventListener('click', e => { if (e.target.closest('[data-palette]')) open(); });

// wide code and tables scroll sideways, so the keyboard must be able to reach them
document.querySelectorAll('pre, .tw').forEach(n => { if (n.scrollWidth > n.clientWidth) n.tabIndex = 0; });

const hop = d => {
  const s = [...document.querySelectorAll('main section, main .hero, .prose h2')], y = 100;
  const at = s.map(n => n.getBoundingClientRect().top);
  const i = d > 0 ? at.findIndex(t => t > y + 8) : at.findLastIndex(t => t < y - 8);
  if (i < 0) return;
  const n = s[i];
  scrollTo({ top: scrollY + at[i] - 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  n.tabIndex = -1; n.focus({ preventScroll: true });
};
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]')) return;
  const now = Date.now();
  if (g && now - g < 1200 && go[e.key]) { g = 0; location.href = go[e.key]; return; }
  g = e.key === 'g' ? now : 0;
  if (e.key === '/' || e.key === '?') { e.preventDefault(); open(); } else if (e.key === 'j') hop(1); else if (e.key === 'k') hop(-1);
});
