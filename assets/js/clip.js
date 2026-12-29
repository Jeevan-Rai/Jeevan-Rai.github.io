// A silent looping clip. It downloads only when it is about to be seen, and stops off screen, on Pause motion and with reduced motion.
import { motion } from './core.js';
export default root => {
  const v = root.querySelector('video'); let near = false;
  const go = () => { if (near && motion.run) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); };
  new IntersectionObserver(e => { near = e[e.length - 1].isIntersecting; go(); }, { rootMargin: '80px' }).observe(root);
  new MutationObserver(go).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
};
