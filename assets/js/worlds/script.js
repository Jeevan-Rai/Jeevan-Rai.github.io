// From palm leaf to code point. The marks on the leaves are abstract strokes, not real letters.
const TAKEN = [[0x00, 0x09], [0x0b, 0x0b], [0x0e, 0x0e], [0x10, 0x35], [0x37, 0x40], [0x42, 0x42], [0x45, 0x45], [0x47, 0x4a], [0x4c, 0x55], [0x57, 0x58], [0x61, 0x62]]; // the 80 assigned in Unicode 16
export default k => {
  const { C, T } = k, seats = []; TAKEN.forEach(([a, b]) => { for (let i = a; i <= b; i++) seats.push(i); });
  const base = k.plate(10, 8.4);
  // manuscript
  const L = k.group({ y: 0.1 }), marks = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#c9a56b'; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#9c7a48'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(0, i * 6.4); g.lineTo(1024, i * 6.4 + 3); g.stroke(); } g.strokeStyle = '#3a2818'; g.lineWidth = 3.4; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let i = 0; i < 30; i++) { if (i === 9 || i === 20) continue; const x = 26 + i * 33, y = 28 + r * 35, s = (i * 7 + r * 5) % 6; g.beginPath(); g.arc(x, y, 8, s * 0.7, s * 0.7 + 3.6 + (s % 3) * 0.7); if (s > 2) g.arc(x + 12, y - 1, 6, 3.4, 6.2 + s * 0.3); if (s % 2) { g.moveTo(x - 7, y + 9); g.quadraticCurveTo(x, y + 14, x + 9, y + 7); } g.stroke(); } const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8; return new T.MeshLambertMaterial({ map: q }); })();
  const leaves = Array.from({ length: 9 }, (_, i) => { const g = k.group({ p: L, y: 0.35 + i * 0.13 }); k.box(7.2, 0.07, 1.25, i % 2 ? '#b8945a' : '#c9a56b', { p: g, r: 0.03 }); const f = new T.Mesh(new T.PlaneGeometry(7.05, 1.12), marks); f.rotation.x = -Math.PI / 2; f.position.y = 0.075; f.receiveShadow = true; g.add(f); return g; });
  k.box(7.5, 0.2, 1.5, C.wood, { p: L, y: 0.1 }); const lid = k.box(7.5, 0.2, 1.5, C.wood, { p: L, y: 1.6 }); const cord = [-1.25, 1.25].map(x => k.box(0.09, 1.76, 1.56, C.flash, { p: L, x, y: 0.07, r: 0.04 }));
  // press
  const P = k.group({}); k.box(4.6, 0.5, 3, '#59636f', { p: P }); [-1.9, 1.9].forEach(x => k.box(0.42, 3.6, 0.6, '#444d58', { p: P, x, y: 0.4 })); k.box(4.6, 0.6, 0.9, '#444d58', { p: P, y: 3.7 }); k.box(3.1, 0.08, 2.2, '#f2ebdc', { p: P, y: 0.5 });
  const plat = k.group({ p: P }); k.box(3.1, 0.36, 2.2, C.steel, { p: plat }); k.cyl(0.16, 0.16, 1.9, C.pale, { p: plat, y: 0.3 }); const arm = k.group({ p: P, y: 4.35 }); k.cyl(0.18, 0.18, 0.4, C.pale, { p: arm }); k.cyl(0.07, 0.07, 2.6, C.wood, { p: arm, rz: Math.PI / 2, x: 1.3, y: 0.25 });
  // the block: 128 places
  const G = k.group({}), geo = new T.BoxGeometry(0.44, 1, 0.44).translate(0, 0.5, 0), X = i => ((i % 16) - 7.5) * 0.55, Z = i => (Math.floor(i / 16) - 3.5) * 0.62, tiles = k.many(geo, 128, '#ffffff', () => [0, 0, 0, 1], { p: G, tap: 'tile' }), tag = k.label('U+11380', { p: G, mono: true, hot: true, h: 0.78 }), rise = k.spring(0, 1.5);
  const a0 = k.spring(1, 5), b0 = k.spring(0, 5), c0 = k.spring(0, 5), open = k.spring(0, 3), press = k.spring(0, 6), alive = k.spring(1, 2); let n = 0, step = 0, hop = 0, down = 0;
  const show = (o, s) => { o.visible = s.x > 0.02; o.scale.setScalar(Math.max(0.001, s.x)); };
  return {
    steps: [
      { say: 'Tigalari lived on palm leaves, tied in bundles. Fewer and fewer people could read them.', act: () => (open.goal ? 'Tie it up again' : 'Open the bundle'), view: { y: 1.1, zoom: 1.12, yaw: 0.4, pitch: 0.66 } },
      { say: () => (down ? 'Each press set Tulu in Kannada letters. The old script never got its own type.' : 'Then printing arrived, and this script never made the leap to type.'), act: 'Pull the press', view: { y: 2, zoom: 1.08, yaw: 0.6, pitch: 0.42 } },
      { say: () => `U+${(0x11380 + seats[n]).toString(16).toUpperCase()} is one of the 80 places the script holds in Unicode. The dark ones are still empty.`, act: 'Next letter', view: { y: 0.6, zoom: 1.02, yaw: 0.5, pitch: 0.72 } },
      { say: () => (alive.goal ? 'Encoded. Now the letters need fonts, keyboards and readers.' : 'A code point is an address, not a life. Without readers it goes quiet again.'), act: () => (alive.goal ? 'Take the readers away' : 'Bring them back'), view: { y: 0.6, zoom: 1.02, yaw: 0.9, pitch: 0.6 } },
    ],
    set(i) { step = i; a0.to(i === 0 ? 1 : 0); b0.to(i === 1 ? 1 : 0); c0.to(i > 1 ? 1 : 0); rise.to(i > 1 ? 1 : 0); alive.to(1); },
    tap(name, i, id) { if (name === 'tile' && i > 1 && seats.includes(id)) { n = seats.indexOf(id); hop = 1; } else this.act(i); },
    act(i) { if (i === 0) open.to(open.goal ? 0 : 1); if (i === 1) { down++; press.x = 1; press.goal = 0; press.rate = 2.4; } if (i === 2) { n = (n + 1) % 80; hop = 1; } if (i === 3) alive.to(alive.goal ? 0 : 1); },
    tick(t, dt) {
      show(L, a0); show(P, b0); show(G, c0);
      leaves.forEach((g, i) => { const o = open.x, f = i - 4; g.position.set(f * 0.1 * o, 0.35 + i * 0.13 + o * (0.1 + Math.abs(f) * 0.05), f * 0.62 * o); g.rotation.y = f * 0.1 * o; g.rotation.x = f * 0.03 * o; }); lid.position.y = 1.6 + open.x * 0.05; lid.position.z = -open.x * 3.55; lid.position.y -= open.x * 1.5; cord.forEach((c, i) => { c.scale.setScalar(Math.max(0.001, 1 - open.x)); });
      const d = Math.sin(Math.min(1, press.x) * Math.PI); plat.position.y = 1.75 - d * 1.15; arm.rotation.y = press.x * 2.4 + t * 0;
      hop = Math.max(0, hop - dt * 1.4); const sel = seats[n];
      if (tiles.parent.visible) tiles.fill(i => { const taken = seats.includes(i), on = step === 2 && i === sel, w = Math.max(0, Math.min(1, rise.x * 1.8 - i / 160)), wave = Math.sin(t * 2.2 + i * 0.35) * 0.09 * alive.x, h = taken ? 0.25 + w * (0.65 + wave) * (0.25 + alive.x * 0.75) + (on ? 0.9 + Math.sin(hop * Math.PI) * 0.6 : 0) : 0.16; return [X(i), 0, Z(i), 1, on ? C.amber : taken ? (alive.x > 0.5 ? (i % 3 ? '#8d9bad' : '#c3cedb') : '#59636f') : '#20262d', h]; });
      tag.visible = step === 2 && c0.x > 0.7; tag.say(`U+${(0x11380 + sel).toString(16).toUpperCase()}`); tag.position.set(X(sel), 2.75 + Math.sin(hop * Math.PI) * 0.6, Z(sel));
    },
  };
};
