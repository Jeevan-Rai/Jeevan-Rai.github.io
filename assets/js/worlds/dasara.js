// Nine nights, a staircase of dolls, closed books, thanked tools, and a first letter in the rice.
export default k => {
  const { C, T } = k, hues = [C.flash, C.blue, C.gold, C.leaf2, C.violet, C.rose, C.amber, C.sea, C.cream];
  // nine steps
  const G = k.group({ z: 1.1 }); k.plate(9.4, 9, C.plate, { p: G, z: -1 });
  const lamps = [], dolls = []; for (let i = 0; i < 9; i++) { const w = 7.6 - i * 0.5, y = i * 0.44, z = 1.9 - i * 0.62; k.box(w, 0.46, 0.66 + (8 - i) * 0.02, i % 2 ? '#8c3b32' : '#a5483b', { p: G, y, z, r: 0.06 }); k.box(w, 0.05, 0.05, C.gold, { p: G, y: y + 0.4, z: z + 0.34, r: 0.02 });
    lamps.push(k.lamp({ p: G, x: -w / 2 + 0.34, y: y + 0.46, z, size: 0.72 }), k.lamp({ p: G, x: w / 2 - 0.34, y: y + 0.46, z, size: 0.72 })); const n = Math.max(1, 6 - Math.floor(i * 0.62)); for (let j = 0; j < n; j++) { const d = k.group({ p: G, x: (j - (n - 1) / 2) * 0.88, y: y + 0.46, z }), s = 0.82 + i * 0.035; d.scale.setScalar(s); k.cone(0.24, 0.6, hues[(i * 2 + j) % 9], { p: d }); k.ball(0.14, '#c08a63', { p: d, y: 0.62 }); k.cone(0.13, 0.2, i > 5 ? C.gold : '#2a2320', { p: d, y: 0.7 }); dolls.push({ d, i, j }); } }
  // books and pens before the goddess of learning, shown only as a veena and a lamp
  const B = k.group({}); k.disc(4.6, C.plate, { p: B }); const stack = k.group({ p: B, x: -1.4, z: 0.4 }); [[2.6, 1.9, C.sea, 0.05], [2.4, 1.8, C.red, -0.12], [2.5, 1.75, C.leaf, 0.09]].forEach(([w, d, c, r], i) => { k.box(w, 0.42, d, c, { p: stack, y: i * 0.46, ry: r, r: 0.06 }); k.box(w - 0.08, 0.3, d - 0.04, '#efe6d2', { p: stack, y: i * 0.46 + 0.06, x: 0.07, ry: r, r: 0.03 }); });
  const book = k.group({ p: stack, y: 1.4 }); k.box(2.2, 0.12, 1.6, '#7a5236', { p: book }); k.box(2.1, 0.26, 1.5, '#f3ead6', { p: book, y: 0.12, r: 0.03 }); const cover = k.group({ p: book, x: -1.1, y: 0.4 }); k.box(2.2, 0.1, 1.6, '#93633f', { p: cover, x: 1.1, r: 0.05 }); k.ball(0.17, C.red, { p: cover, x: 1.1, y: 0.1 }).scale.y = 0.3;
  const vee = k.group({ p: B, x: 1.9, z: 0.4, y: 0.6, ry: 0.5, rz: 0.12 }); k.ball(0.62, '#8a4d2c', { p: vee, x: -1.5 }); k.cyl(0.13, 0.15, 3.1, '#a5673a', { p: vee, rz: -Math.PI / 2, x: -1.4, y: 0.08 }); k.ball(0.4, '#c98a52', { p: vee, x: 1.2, y: -0.16 }); [-0.05, 0.05].forEach(z => k.tube([[-1.5, 0.62, z], [1.5, 0.27, z]], 0.012, C.pale, { p: vee, n: 4 })); const bl = [k.lamp({ p: B, x: 0.3, z: 2.4, on: true, size: 1.3 }), k.lamp({ p: B, x: -3.4, z: 1.9, on: true })]; const pens = [0, 1].map(i => k.cyl(0.05, 0.05, 1.4, [C.amber, C.blue][i], { p: B, x: -0.6 + i * 0.3, y: 0.08, z: 2, rz: 1.45, ry: 0.3 * i }));
  // tools
  const W = k.group({}); k.disc(4.9, C.plate, { p: W }); k.box(2, 0.12, 1.4, C.steel, { p: W, x: -2, z: 1.3, ry: 0.35 }); const lid = k.group({ p: W, x: -2.24, y: 0.1, z: 0.66, ry: 0.35, rx: -0.25 }); k.box(2, 1.35, 0.1, C.dark, { p: lid }); k.box(1.8, 1.15, 0.02, C.blue, { p: lid, z: 0.05, y: 0.1, glow: 0.5, r: 0.01 });
  const rack = k.group({ p: W, x: 1.7, z: -1.9 }); k.box(1.5, 3, 1.3, C.dark, { p: rack }); const rl = [0, 1, 2, 3, 4].map(i => { k.box(1.3, 0.44, 0.08, C.panel, { p: rack, y: 0.22 + i * 0.54, z: 0.66 }); return k.ball(0.05, C.leaf2, { p: rack, x: 0.5, y: 0.44 + i * 0.54, z: 0.72, glow: 1, own: 1 }); });
  const plough = k.group({ p: W, x: -1.9, z: -1.8, ry: 0.5 }); k.tube([[-1.6, 1.7, 0], [-0.6, 1, 0], [0.2, 0.3, 0], [1, 0.08, 0]], 0.12, C.wood, { p: plough }); k.tube([[-0.2, 0.6, 0], [1.2, 1.1, 0], [2.4, 1.2, 0]], 0.1, C.bark, { p: plough }); k.cone(0.24, 0.8, C.steel, { p: plough, x: 0.75, y: 0.12, rz: -1.75 });
  const scale = k.group({ p: W, x: 2.2, z: 1.5 }); k.cyl(0.5, 0.6, 0.14, C.gold, { p: scale }); k.cyl(0.06, 0.06, 1.6, C.gold, { p: scale }); const beam = k.group({ p: scale, y: 1.6 }); k.box(2, 0.08, 0.1, C.gold, { p: beam, r: 0.03 }); const pans = [-0.95, 0.95].map(x => { const g = k.group({ p: beam, x }); k.cyl(0.012, 0.012, 0.7, C.pale, { p: g, y: -0.7 }); k.cyl(0.4, 0.25, 0.12, C.gold, { p: g, y: -0.8 }); return g; });
  const gar = [k.garland([[-3.2, 1.55, 0.9], [-2.3, 0.85, 1.05], [-1.3, 1.45, 0.45]], 20, 0.1, { p: W }), k.garland([[0.95, 3.05, -1.15], [1.7, 1.9, -1.05], [2.45, 3.05, -1.15]], 24, 0.11, { p: W }), k.garland([[-3.3, 1.75, -0.9], [-2.4, 0.9, -1.4], [-1.2, 0.95, -2]], 20, 0.1, { p: W }), k.garland([[1.3, 1.85, 1.55], [2.2, 1.25, 1.75], [3.1, 1.85, 1.55]], 18, 0.09, { p: W })], dressed = k.spring(0, 1.6);
  // a tray of rice to write in
  const R = k.group({}); k.disc(4.7, '#8a6a45', { p: R }); const cv = document.createElement('canvas'); cv.width = cv.height = 768; const g2 = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const smooth = () => { g2.fillStyle = '#efe7d4'; g2.fillRect(0, 0, 768, 768); for (let i = 0; i < 5200; i++) { g2.fillStyle = ['#fffaf0', '#ddd2ba', '#e8dec8'][i % 3]; g2.save(); g2.translate(Math.random() * 768, Math.random() * 768); g2.rotate(Math.random() * 3); g2.fillRect(0, 0, 8, 2.6); g2.restore(); } tex.needsUpdate = true; }; smooth();
  const tray = new T.Mesh(new T.CircleGeometry(3.85, 64), new T.MeshLambertMaterial({ map: tex })); tray.rotation.x = -Math.PI / 2; tray.position.y = 0.09; tray.receiveShadow = true; R.add(tray); k.ring(3.9, 0.2, C.gold, { p: R, rx: Math.PI / 2, y: 0.12 });
  const mark = (x, y, x0, y0) => { g2.lineCap = 'round'; [['#c9bb9c', 38], ['#7a5a3a', 26]].forEach(([c, w]) => { g2.strokeStyle = c; g2.lineWidth = w; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(x, y); g2.stroke(); }); tex.needsUpdate = true; }; let last = null, wrote = false;
  const S = [0, 1, 2, 3].map(i => k.spring(i ? 0 : 1, 5)), peek = k.spring(0, 6); let night = 3, tried = 0, step = 0, hop = 0; const light = () => lamps.forEach((l, i) => l.lit.to(Math.floor(i / 2) < night ? 1 : 0)); light();
  const page = n => (n < 2 ? 0 : n - 1), pen = on => k.root.parent && document.querySelectorAll('.w-view canvas:not(.w-still)').forEach(c => c.classList.toggle('pen', on));
  return {
    steps: [
      { say: () => `Nine nights of Navaratri. ${night === 9 ? 'All nine are lit; tomorrow is Vijayadashami.' : `Night ${night} is lit.`}`, act: () => (night === 9 ? 'Start again' : 'Light the next night'), view: { y: 1.9, zoom: 0.98, yaw: 0.42, pitch: 0.42 } },
      { say: 'Gombe Habba: nine steps for nine nights. Gods and kings at the top, ordinary village life at the bottom.', act: 'Say hello to the dolls', view: { y: 2, zoom: 1.12, yaw: 0.12, pitch: 0.32 } },
      { say: () => (tried ? 'No. Once they are laid before her, you may not touch them. The best rule of my childhood.' : 'For two or three days the books belong to the goddess of learning.'), act: 'Try to open a book', view: { y: 1, zoom: 1.12, yaw: 0.35, pitch: 0.55 } },
      { say: () => (dressed.goal ? 'Plough, scale, laptop, servers: thanked for the year’s work.' : 'Ayudha Puja: the day the things you work with are treated as holy.'), act: () => (dressed.goal ? 'Take the flowers off' : 'Garland the tools'), view: { y: 1.1, zoom: 1.02, yaw: 0.35, pitch: 0.5 } },
      { say: () => (wrote ? 'Today you begin to learn.' : 'Vidyarambha: a child’s finger is guided through the rice. Write your first letter in it.'), act: 'Smooth the rice', view: { y: 0, zoom: 1.12, yaw: 0, pitch: 1.12 } },
    ],
    set(n) { step = n; S.forEach((s, i) => s.to(i === page(n) ? 1 : 0)); pen(n === 4); },
    act(n) { if (n === 0) { night = night % 9 + 1; light(); } if (n === 1) hop = 1; if (n === 2) { tried++; peek.x = 1; peek.goal = 0; peek.rate = 5; } if (n === 3) dressed.to(dressed.goal ? 0 : 1); if (n === 4) { smooth(); wrote = false; } },
    tap(name, n) { if (n !== 4) this.act(n); },
    draw(ray, phase, n) { if (n !== 4) return false; const h = ray.intersectObject(tray)[0]; if (!h) { last = null; return phase === 'move'; } const x = h.uv.x * 768, y = (1 - h.uv.y) * 768; if (phase === 'start') last = [x, y]; if (last) mark(x + 0.1, y, ...last); last = [x, y]; wrote = true; return true; },
    tick(t, dt) {
      [G, B, W, R].forEach((g, i) => { g.visible = S[i].x > 0.02; g.scale.setScalar(Math.max(0.001, S[i].x)); }); lamps.forEach(l => l.flicker(t)); bl.forEach(l => l.flicker(t));
      hop = Math.max(0, hop - dt * 0.45); dolls.forEach(({ d, i, j }) => { const q = Math.max(0, Math.min(1, (1 - hop) * 3 - i * 0.18)); d.position.y = i * 0.44 + 0.46 + (hop > 0 ? Math.abs(Math.sin(q * Math.PI)) * 0.3 : 0); d.rotation.y = Math.sin(t * 0.8 + i + j) * 0.25; });
      cover.rotation.z = Math.sin(Math.min(1, peek.x) * Math.PI) * 0.75; gar.forEach((g, i) => g.show(dressed.x * 1.3 - i * 0.1)); beam.rotation.z = Math.sin(t * 0.9) * 0.1; pans.forEach(p => { p.rotation.z = -beam.rotation.z; }); rl.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 4 + i * 1.7) > -0.3 ? 1 : 0.1; });
    },
  };

};
