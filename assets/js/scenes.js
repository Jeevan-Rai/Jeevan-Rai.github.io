// Any element with data-scene="name" gets that scene, loaded just before it scrolls into view.
// To add one: write assets/js/name.js with a default export taking the element, then list it here.
const one = f => n => import(f).then(m => m.default(n));
const SCENES = {
  stack: n => import('./stack.js').then(m => m.hero(n, document.querySelector('.bg'))),
  layers: n => import('./stack.js').then(m => m.story(n, [...document.querySelectorAll('.step')])),
  skills: n => innerWidth > 820 && one('./skills.js')(n),
  kronos: one('./kronos.js'), popup: one('./popups.js'), book: one('./book.js'), chip: one('./chip.js'), moon: one('./moon.js'), world: one('./stage.js'), clip: one('./clip.js'),
};
const near = (node, fn) => {
  const io = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { io.disconnect(); fn(node); } }, { rootMargin: '700px 0px' });
  io.observe(node);
};
document.querySelectorAll('[data-scene]').forEach(n => SCENES[n.dataset.scene] && near(n, SCENES[n.dataset.scene]));
const art = document.querySelector('[data-art]');
if (art) near(art, () => import('./art.js').then(m => m.default()));
