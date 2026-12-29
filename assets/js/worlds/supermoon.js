// The moon here is Jeevan's own photo of 24 December 2026, laid over the near side of a sphere.
export default k => {
  const { C, T } = k, M = k.group({ y: 2.2 }), g = new T.SphereGeometry(2.15, 72, 64, 0, Math.PI), p = g.attributes.position, uv = g.attributes.uv, R = 0.2165;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 2.15 * R, 0.5 + p.getY(i) / 2.15 * R);
  const tex = new T.TextureLoader().load('/blog/img/w/cold-supermoon-closeup-1100.webp', () => k.wake?.()); tex.colorSpace = T.SRGBColorSpace;
  const near = new T.MeshBasicMaterial({ map: tex }), ball = new T.Mesh(g, near); M.add(ball);
  const back = new T.Mesh(new T.SphereGeometry(2.15, 72, 64, Math.PI, Math.PI), new T.MeshLambertMaterial({ color: '#4a4038' })); M.add(back);
  const halo = k.glow(C.cream, 8.6, { p: M, z: -0.5, a: 0.34 });
  const shade = new T.Mesh(new T.SphereGeometry(2.17, 64, 40, 0, Math.PI), new T.MeshBasicMaterial({ color: '#12161b', transparent: true, opacity: 0.9 })); M.add(shade); shade.visible = false;
  const stars = k.many(new T.SphereGeometry(0.035, 6, 5), 300, C.white, i => [((i * 61) % 300) / 9 - 16.5, ((i * 97) % 300) / 9 - 16, -14 - (i % 7), 0.55 + (i % 4) * 0.3], { glow: 1 });
  // the orbit, squashed so the difference can be seen
  const O = k.group({ y: 1.2 }), e = 0.24, A = 4, at = a => [A * Math.cos(a) + A * e, 0, A * Math.sqrt(1 - e * e) * Math.sin(a)];
  k.tube(Array.from({ length: 64 }, (_, i) => at(i / 64 * Math.PI * 2)), 0.03, C.edge, { p: O, closed: true, n: 128, flat: 1 });
  const earth = k.ball(0.62, C.sea, { p: O }); [[0.3, 0.4, 0.38], [-0.4, 0.1, 0.42], [0.1, -0.35, 0.46]].forEach(([x, y, z]) => k.ball(0.24, C.leaf2, { p: earth, x, y, z }));
  const m2 = k.group({ p: O }); k.ball(0.3, C.cream, { p: m2, glow: 0.35 }); k.glow(C.cream, 1.6, { p: m2, a: 0.4 });
  const tagN = k.label('356,740 km', { p: O, hot: true, h: 0.6 }), tagF = k.label('furthest', { p: O, h: 0.5 }); tagF.position.set(...at(0)); tagF.position.y = 0.75;
  // the yard: palms, people looking up, and both sizes of moon
  const Y = k.group({ y: 0 }); k.disc(4.9, '#2b3a35', { p: Y });
  const palms = [[-3.2, -1.6, 4.2], [-2.2, -3, 3.4], [3.1, -1.9, 4], [3.7, 0.4, 3]].map(([x, z, h], i) => k.palm(h, { p: Y, x, z, i }));
  const folk = [[-0.9, 1.6, C.blue], [0, 2, C.cream], [1, 1.5, C.rose], [2.1, 2.2, C.violet]].map(([x, z, top], i) => { const j = k.person({ p: Y, x, z, top, ry: Math.PI + (i - 1.5) * 0.15, s: i === 1 ? 0.78 : 1 }); return j; });
  k.box(0.7, 0.42, 0.7, C.wood, { p: Y, x: -2.2, z: 1.7 }); k.box(0.7, 0.75, 0.12, C.wood, { p: Y, x: -2.2, z: 2, y: 0.4 });
  const sky = k.group({ p: Y, y: 5.4, z: -1.5 }), big = k.ball(1.08, C.cream, { p: sky, glow: 0.5 }), usual = ring(), sg = k.glow(C.cream, 4.6, { p: sky, a: 0.3 });
  function ring() { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.strokeStyle = C.flash; q.lineWidth = 9; q.beginPath(); q.arc(128, 128, 118, 0, 7); q.stroke(); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthTest: false })); s.renderOrder = 8; sky.add(s); return s; }
  const a0 = k.spring(1, 5), b0 = k.spring(0, 5), c0 = k.spring(0, 5), full = k.spring(1, 2.4), spot = k.spring(Math.PI, 2.2), up = k.spring(0, 4), cmp = k.spring(0, 4);
  return {
    light: () => {},
    steps: [
      { say: () => (full.goal ? 'My own photo of that night, wrapped round a sphere. Turn it: we only ever see this side.' : 'Lit from the side, the edge between day and night shows where the ground is rough.'), act: () => (full.goal ? 'Move the sunlight' : 'Back to full moon'), view: { yaw: 0, pitch: 0.1, y: 2.2, zoom: 1.75 } },
      { say: () => (spot.goal > 2 ? 'Perigee: about 356,740 km away, the closest full moon in eight years. The orbit is stretched here so you can see it.' : 'The far end of the same orbit. A full moon here is the smaller, dimmer one.'), act: () => (spot.goal > 2 ? 'Send it to the far end' : 'Bring it close'), view: { yaw: 0.35, pitch: 0.75, y: 0.9, zoom: 1.02, x: 0.9 } },
      { say: () => (cmp.goal ? 'The orange ring is an average full moon. Ours was about 8% wider. That is all of it.' : 'The same strip of coast, the same moon. The trick is that everyone looks up.'), act: () => (cmp.goal ? 'Just look at it' : 'Compare it with an average moon'), view: { yaw: 0.25, pitch: 0.3, y: 2.9, zoom: 0.98 } },
    ],
    set(n) { a0.to(n === 0 ? 1 : 0); b0.to(n === 1 ? 1 : 0); c0.to(n === 2 ? 1 : 0); up.to(n === 2 ? 1 : 0); },
    act(n) { if (n === 0) full.to(full.goal ? 0 : 1); if (n === 1) spot.to(spot.goal > 2 ? 0 : Math.PI); if (n === 2) cmp.to(cmp.goal ? 0 : 1); },
    tick(t) {
      const v = (o, s) => { o.visible = s.x > 0.02; o.scale.setScalar(Math.max(0.001, s.x)); }; v(M, a0); v(O, b0); v(Y, c0);
      shade.visible = full.x < 0.98; shade.rotation.y = Math.PI / 2 + full.x * Math.PI * 0.62 - 0.25; halo.material.opacity = 0.14 + full.x * 0.2;
      const a = spot.x; m2.position.set(...at(a)); earth.rotation.y = t * 0.3; tagN.visible = a > 2.6; tagN.position.set(...at(Math.PI)); tagN.position.y = 0.85; tagF.visible = a < 0.5;
      palms.forEach(q => q.sway(t)); folk.forEach((j, i) => { j.head.rotation.x = -0.5 * up.x; j.body.rotation.x = -0.05; j.armR.rotation.x = i === 2 ? -2.3 * up.x : -0.1; j.armL.rotation.z = -0.08; j.armR.rotation.z = 0.08; });
      usual.visible = cmp.x > 0.02; usual.scale.setScalar(Math.max(0.001, cmp.x * 2 * 256 / 236)); sg.material.opacity = 0.3 + Math.sin(t) * 0.03;
      stars.position.x = Math.sin(t * 0.03);
    },
  };
};
