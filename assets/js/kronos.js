// Kronos-Nexus: an interactive map of the homelab. It tells six short stories by moving one request around.
// Public-safe content only: no addresses, host names, network numbers or exposed services.
import { el, Q, hues, isometric, tick, motion, narrow } from './core.js';

const NODES = {
  internet: { x: -13, y: 3, name: 'Internet' },
  away: { x: -4, y: 15, name: 'Away from home', ring: '#8d9bad' },
  router: { x: 0, y: 0, name: 'OpenWrt router', ring: '#eaeef3' },
  laptop: { x: -8, y: -10, name: 'Laptop', ring: hues[0] },
  admin: { x: 1, y: -23, name: 'Admin pages', ring: hues[2] },
  phone: { x: 10, y: 10, name: 'Phone', ring: hues[3] },
  smart: { x: 19, y: 3, name: 'Smart devices', ring: hues[4] },
  proxmox: { x: 13, y: -10, name: 'Proxmox', ring: hues[1], big: true },
  pihole: { x: 9.4, y: -13.6, name: 'Pi-hole', svc: true },
  unbound: { x: 13.1, y: -13.6, name: 'unbound', svc: true },
  nginx: { x: 16.8, y: -13.6, name: 'Nginx', svc: true },
  gitea: { x: 9.4, y: -6.6, name: 'Gitea', svc: true },
  docker: { x: 13.1, y: -6.6, name: 'Docker', svc: true },
  truenas: { x: 16.8, y: -6.6, name: 'TrueNAS', svc: true },
};
const MID = -10.1;
const LANES = {
  internet: [[-13, 3], [-13, 1], [0, 1], [0, 0]],
  laptop: [[-8, -10], [-1.2, -10], [-1.2, 0], [0, 0]],
  admin: [[1, -23], [0, -23], [0, 0]],
  phone: [[10, 10], [10, 1], [0, 1], [0, 0]],
  smart: [[19, 3], [19, -0.6], [0, -0.6], [0, 0]],
  proxmox: [[8, MID], [1.2, MID], [1.2, 0], [0, 0]],
};
const AWAY = [[-4, 15], [-4, 3], [-13, 3]];
const inside = id => [[NODES[id].x, NODES[id].y], [NODES[id].x, MID]];
// plan-view points between two neighbouring stops
const route = (a, b) => {
  const A = NODES[a], B = NODES[b];
  if (A.svc && B.svc) return [...inside(a), ...inside(b).reverse()];
  if (A.svc) return [...inside(a), ...LANES.proxmox];
  if (B.svc) return route(b, a).reverse();
  if (a === 'away') return AWAY;
  if (b === 'away') return [...AWAY].reverse();
  return b === 'router' ? LANES[a] : [...LANES[b]].reverse();
};

export const STORIES = [
  { id: 'name', label: 'Look up a name', steps: [
    ['laptop', 'router', 'My laptop asks where a website lives.'],
    ['router', 'pihole', 'The router sends the question to Pi-hole, which checks its blocklist.'],
    ['pihole', 'unbound', 'It isn’t blocked, so unbound looks it up itself.'],
    ['unbound', 'router,internet', 'It starts at the internet’s root and follows the chain down.'],
    ['internet', 'router,laptop', 'The answer comes home. No public resolver sat in the middle.'] ] },
  { id: 'block', label: 'Block a tracker', steps: [
    ['phone', 'router', 'An app on my phone asks for a tracker’s address.'],
    ['router', 'pihole', 'Pi-hole finds the name on its blocklist.'],
    ['pihole', '!', 'The question ends here. The tracker never hears from me.'] ] },
  { id: 'vpn', label: 'Work from outside', vpn: true, steps: [
    ['away', 'internet', 'Away from home, my laptop opens a WireGuard tunnel.'],
    ['internet', 'router', 'The internet only carries encrypted traffic to the router.'],
    ['router', 'admin', 'The router lets my key reach the admin pages. They only answer over the VPN.'] ] },
  { id: 'service', label: 'Open a service', steps: [
    ['phone', 'router', 'My phone opens something I host at home.'],
    ['router', 'nginx', 'Nginx answers with a Let’s Encrypt certificate, so it’s encrypted indoors too.'],
    ['nginx', 'docker', 'It passes the request to the right container.'],
    ['docker', 'router,phone', 'The page comes back.'] ] },
  { id: 'stray', label: 'Stop a stray device', steps: [
    ['smart', 'router', 'A smart device tries to reach something on another network.'],
    ['router', '!', 'No rule allows it, so the router drops it. Five networks, kept apart.'] ] },
  { id: 'fail', label: 'Lose the DNS box', down: 'pihole', steps: [
    ['laptop', 'router', 'Pi-hole is down and my laptop asks for a name.'],
    ['router', 'internet', 'Only now does the router fall back to a public resolver.'],
    ['internet', 'router,laptop', 'Filtering stops for a while. The house stays online.'] ] },
];

export default function kronos(root) {
  const svg = root.querySelector('svg'), tabs = root.querySelector('.k-tabs'), list = root.querySelector('.k-steps');
  const W = 1150, H = 670, I = isometric(462, 318, 21);
  const { pt, str, quad, slab, line, wall } = I;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  el(svg, 'defs').innerHTML = '<linearGradient id="k-side"><stop offset=".42" stop-color="#2c343f"/><stop offset=".58" stop-color="#363f4b"/></linearGradient><linearGradient id="k-block"><stop offset=".42" stop-color="#37424f"/><stop offset=".58" stop-color="#434f5e"/></linearGradient><radialGradient id="k-globe" cx=".35" cy=".3"><stop offset="0" stop-color="#5d6c80"/><stop offset="1" stop-color="#2f3844"/></radialGradient><radialGradient id="k-floor"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="k-fade"><ellipse cx="575" cy="320" rx="600" ry="330" fill="url(#k-floor)"/></mask>';

  // floor
  const floor = el(svg, 'g', { mask: 'url(#k-fade)', opacity: 0.55 });
  for (let i = -44; i <= 44; i += 3) { line(floor, [[i, -44], [i, 44]], '#2b333e', 1); line(floor, [[-44, i], [44, i]], '#2b333e', 1); }

  // cables
  const cables = el(svg, 'g');
  Object.entries(LANES).forEach(([id, p], i) => {
    const c = NODES[id].ring || '#8d9bad';
    line(cables, p, '#171b20', 9); line(cables, p, c, 3).style.opacity = 0.5;
    line(cables, p, c, 3, 'flow slow').style.animationDelay = `${-i * 0.7}s`;
  });
  line(cables, AWAY, '#171b20', 9); line(cables, AWAY, '#8d9bad', 3, 'dots').style.opacity = 0.6;
  const tunnel = el(svg, 'g', { class: 'k-tunnel' });
  [AWAY, LANES.internet, LANES.admin].forEach(p => { line(tunnel, p, '#86c5a4', 20).style.opacity = 0.2; line(tunnel, p, '#86c5a4', 2.5).style.opacity = 0.8; });

  // plates, back to front
  const G = {}, order = Object.entries(NODES).filter(([, n]) => !n.svc).sort((a, b) => a[1].x + a[1].y - b[1].x - b[1].y);
  const block = (g, x, y, w, d, h, r = 0.35, z = 0) => slab(g, x, y, w, d, h, '#506073', 'url(#k-block)', '#748499', r, z);
  const label = (id, x, y, on) => {
    const n = NODES[id], w = n.name.length * 8.9 + 26, g = el(G[id], 'g', { class: 'k-label', transform: `translate(${x} ${y})` });
    el(g, 'rect', { x: -w / 2, y: -15, width: w, height: 30, rx: 15 });
    el(g, 'text', { 'text-anchor': 'middle', y: 5 }, n.name);
    return on;
  };
  const art = {
    internet: g => {
      const [x, y] = pt(-13, 3, 1.6);
      el(g, 'ellipse', { cx: x, cy: y + 46, rx: 40, ry: 14, fill: '#12161a', opacity: 0.6 });
      const s = el(g, 'g', { class: 'float' });
      el(s, 'circle', { cx: x, cy: y, r: 46, fill: 'url(#k-globe)', stroke: '#8d9bad', 'stroke-width': 1.6 });
      [[46, 16], [46, 32], [16, 46], [33, 46]].forEach(([rx, ry]) => el(s, 'ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: '#8d9bad', 'stroke-width': 1.2, opacity: 0.7 }));
    },
    away: g => { slab(g, -5.4, 14.2, 3, 2, 0.16, '#66748a', 'url(#k-block)', '#8d9bad', 0.3); wall(g, -5.3, 14.2, 2.8, 1.8, '#1f262e', '#8d9bad', 0.16); },
    laptop: g => { slab(g, -9.4, -10.8, 3, 2, 0.16, '#66748a', 'url(#k-block)', '#8d9bad', 0.3); wall(g, -9.3, -10.8, 2.8, 1.8, '#1f262e', '#8d9bad', 0.16); },
    phone: g => { slab(g, 9.1, 8.5, 1.7, 3, 0.25, '#66748a', 'url(#k-block)', '#8d9bad', 0.4); quad(g, 9.3, 8.8, 1.3, 2.4, '#1f262e', 'none', 0.25, 0.25); },
    smart: g => { [[17.6, 1.6], [19.4, 3.6], [17.8, 4]].forEach(([x, y], i) => { block(g, x, y, 1.2, 1.2, 0.7 + i * 0.3, 0.6); const [a, b] = pt(x + 0.6, y + 0.6, 0.7 + i * 0.3); el(g, 'circle', { cx: a, cy: b, r: 4, fill: hues[4], class: 'blink', style: `animation-delay:${-i * 0.8}s` }); }); },
    admin: g => { slab(g, 0.1, -23.6, 1.8, 1.2, 0.14, '#66748a', 'url(#k-block)', '#8d9bad', 0.3); wall(g, -0.7, -23.2, 3.4, 2.1, '#1f262e', '#8d9bad', 0.35); const b = z => pt(-0.4 + z[0] * 2.8, -23.2, 0.7 + z[1]); el(g, 'polyline', { points: str([[0, 0.3], [0.2, 0.7], [0.4, 0.4], [0.62, 1.1], [0.8, 0.8], [1, 1.2]].map(b)), fill: 'none', stroke: hues[2], 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); },
    router: g => {
      slab(g, -2, -1.6, 4, 3.2, 0.25, '#3c5a50', '#2c443c', '#86c5a4', 0.35);
      slab(g, -0.8, -0.7, 1.2, 1.2, 0.3, '#8d9bad', '#5f6c7d', '#aab6c4', 0.15, 0.25);
      [[-1.7, 0.5], [-1.7, -0.6]].forEach(([x, y]) => slab(g, x, y, 0.7, 0.8, 0.55, '#aab6c4', '#748499', '#c6cfda', 0.12, 0.25));
      slab(g, 1, 0, 0.75, 1.1, 0.55, '#aab6c4', '#748499', '#c6cfda', 0.12, 0.25);
      const [x, y] = pt(0, 0, 1);
      [0, 1].forEach(i => el(g, 'ellipse', { cx: x, cy: y, rx: 46, ry: 26, fill: 'none', stroke: '#eaeef3', 'stroke-width': 2, class: 'f ring', style: `animation-delay:${i * 1.4}s` }));
    },
    proxmox: () => {},
  };
  order.forEach(([id, n]) => {
    const g = G[id] = el(svg, 'g', { class: 'k-node', 'data-id': id }), s = n.big ? 6 : 2.6;
    if (id !== 'internet') {
      slab(g, n.x - s, n.y - s, 2 * s, 2 * s, 0.5, '#262d36', 'url(#k-side)', '#4a5563', n.big ? 1.3 : 0.9, -0.5);
      quad(g, n.x - s + 0.22, n.y - s + 0.22, 2 * s - 0.44, 2 * s - 0.44, 'none', n.ring, 0, n.big ? 1.1 : 0.75).style.strokeWidth = '2.4';
    }
    art[id](g);
    if (n.big) {
      line(g, [[8, MID], [18, MID]], '#3e4a58', 7); line(g, [[8, MID], [18, MID]], hues[1], 2.4, 'flow slow');
      Object.entries(NODES).filter(([, q]) => q.svc).sort((a, b) => a[1].y - b[1].y).forEach(([sid, q], i) => {
        line(g, inside(sid), '#3e4a58', 6);
        const b = G[sid] = el(g, 'g', { class: 'k-node k-svc', 'data-id': sid });
        block(b, q.x - 1.35, q.y - 1.35, 2.7, 2.7, 1.35, 0.5);
        [0, 1, 2].forEach(k => quad(b, q.x - 0.95 + k * 0.62, q.y + 0.55, 0.4, 0.4, k ? '#8d9bad' : hues[1], 'none', 1.35, 0.2).setAttribute('class', k ? '' : 'blink'));
        b.style.setProperty('--d', `${-i * 0.4}s`);
      });
    }
  });
  // labels last so nothing covers them
  Object.entries(NODES).forEach(([id, n]) => {
    const s = n.big ? 6 : 2.6;
    if (n.svc) { const [x, y] = pt(n.x, n.y, 1.35); label(id, x, y - 31); } else if (id === 'internet') { const [x, y] = pt(n.x, n.y, 0); label(id, x, y - 104); } else { const [x, y] = pt(n.x + s, n.y + s, -0.5); label(id, x, y + 20); }
  });
  const labels = el(svg, 'g');
  svg.querySelectorAll('.k-label').forEach(l => { l.dataset.for = l.parentNode.dataset.id; labels.append(l); });

  // the request
  const trail = el(svg, 'polyline', { fill: 'none', stroke: Q, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const halo = el(svg, 'circle', { r: 17, fill: Q, opacity: 0.22 }), head = el(svg, 'circle', { r: 8, fill: '#fff1dc', stroke: Q, 'stroke-width': 3 });
  const cross = el(svg, 'g', { class: 'k-cross' });
  el(cross, 'circle', { r: 19, fill: '#d8a0b4' }); el(cross, 'path', { d: 'M-7 -7L7 7M7 -7L-7 7', stroke: '#1c2127', 'stroke-width': 4.5, 'stroke-linecap': 'round' });

  let story = 0, step = 0, t = 0, len = 0, stop = false, held = false, cam = [W / 2, H / 2];
  const HOP = 1.5, REST = 1.9;
  const mark = () => {
    const [from, to] = STORIES[story].steps[step], stops = to === '!' ? [from] : to.split(','), at = stops[stops.length - 1];
    svg.querySelectorAll('.k-node,.k-label').forEach(n => {
      const id = n.dataset.id || n.dataset.for;
      n.classList.toggle('hot', id === at); n.classList.toggle('dead', id === STORIES[story].down);
    });
    [...list.children].forEach((li, i) => { li.classList.toggle('now', i === step); li.classList.toggle('done', i < step); if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    stop = to === '!';
    cross.classList.toggle('show', stop);
    if (stop) { const n = NODES[from], [x, y] = pt(n.x, n.y, n.svc ? 1.35 : 1); cross.style.transform = `translate(${x}px,${y}px)`; trail.style.opacity = 0; head.style.opacity = halo.style.opacity = 0; cam.aim = [x, y]; len = 0; return; }
    let p = [], a = from;
    stops.forEach(b => { p = p.concat(route(a, b)); a = b; });
    trail.setAttribute('points', str(p.map(q => pt(...q, 0.05)))); trail.style.opacity = 1; head.style.opacity = 1; halo.style.opacity = 0.22;
    len = trail.getTotalLength();
  };
  const place = k => {
    if (stop) return;
    const d = k * len, p = trail.getPointAtLength(d), a = Math.max(0, d - 130);
    trail.setAttribute('stroke-dasharray', motion.run ? `0 ${a} ${d - a} ${len + 9}` : 'none');
    head.setAttribute('cx', p.x); head.setAttribute('cy', p.y); halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
    cam.aim = [p.x, p.y];
  };
  const choose = (i, byHand) => {
    story = i; step = 0; t = 0; held = held || byHand;
    [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    list.innerHTML = STORIES[i].steps.map(s => `<li><button type="button">${s[2]}</button></li>`).join('');
    svg.classList.toggle('vpn', !!STORIES[i].vpn);
    mark(); place(motion.run ? 0 : 1);
  };
  tabs.innerHTML = STORIES.map((s, i) => `<button role="tab" id="k-${s.id}" aria-controls="k-panel" type="button">${s.label}</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose([...tabs.children].indexOf(b), true); });
  tabs.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); choose((story + d + STORIES.length) % STORIES.length, true); tabs.children[story].focus();
  });
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { step = [...list.children].indexOf(li); t = 0; held = true; mark(); place(motion.run ? 0 : 1); } });

  // on phones the view follows the request, so everything stays readable
  const view = (dt, snap) => {
    if (!narrow()) { if (svg.dataset.v !== 'full') { svg.dataset.v = 'full'; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); } return; }
    const w = 430, h = 400, e = snap ? 1 : Math.min(1, dt * 2.6), a = cam.aim || [W / 2, H / 2];
    cam[0] += (Math.max(w / 2, Math.min(W - w / 2, a[0])) - cam[0]) * e; cam[1] += (Math.max(h / 2, Math.min(H - h / 2, a[1])) - cam[1]) * e;
    svg.dataset.v = 'cam'; svg.setAttribute('viewBox', `${(cam[0] - w / 2).toFixed(1)} ${(cam[1] - h / 2).toFixed(1)} ${w} ${h}`);
  };
  const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  tick(svg, dt => {
    if (motion.run) {
      t += dt;
      const hop = stop ? 0.3 : HOP * Math.min(1.7, Math.max(0.8, len / 420));
      place(ease(Math.min(1, t / hop)));
      if (t > hop + REST) {
        t = 0;
        if (step < STORIES[story].steps.length - 1) { step++; mark(); place(0); } else choose(held ? story : (story + 1) % STORIES.length, false);
      }
    } else place(1);
    view(dt, !motion.run);
  }, true);
  choose(0, false); view(0, true);
}
