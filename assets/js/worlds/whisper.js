// Where a question goes when the house asks one. Amber is a question; green is an answer found at home.
export default k => {
  const { C } = k; k.plate(10, 8.6, '#2b323b');
  const yard = k.box(5.6, 0.1, 5.4, '#33463f', { x: -1.9, z: 0.6, r: 0.05 });
  // cut-open house
  const H = k.group({ x: -2.1, z: 0.4 }); k.box(4, 0.14, 3.8, '#6b5646', { p: H, y: 0.08 }); k.box(4, 1.9, 0.16, C.cream, { p: H, z: -1.85, y: 0.1 }); k.box(0.16, 1.9, 3.8, '#dcc8a6', { p: H, x: -1.95, y: 0.1 });
  k.box(4.5, 0.18, 1.25, C.roof, { p: H, z: -2, y: 2.32, rx: 0.62 }); k.box(1.25, 0.18, 4.3, '#a95a40', { p: H, x: -2.1, y: 2.32, rz: 0.62, z: 0 });
  const dev = [[-1.2, -1.1], [-1.35, 0.6], [0, -1.25], [0.3, 1.1]].map(([x, z]) => [x - 2.1, z + 0.4]);
  k.box(0.9, 0.62, 0.08, C.dark, { p: H, x: -1.2, z: -1.3, y: 0.55 }); k.box(1.1, 0.4, 0.4, C.wood, { p: H, x: -1.2, z: -1.3, y: 0.15 }); // tv
  k.box(0.36, 0.05, 0.62, C.steel, { p: H, x: -1.35, z: 0.6, y: 0.5 }); k.box(0.8, 0.34, 1, C.wood, { p: H, x: -1.35, z: 0.6, y: 0.15 }); // phone
  k.cyl(0.05, 0.05, 1, C.steel, { p: H, z: -1.25, y: 0.15 }); k.ball(0.2, C.cream, { p: H, z: -1.25, y: 1.25, glow: 0.8 }); // bulb
  k.box(0.9, 0.06, 0.6, C.steel, { p: H, x: 0.3, z: 1.1, y: 0.62 }); k.box(0.9, 0.58, 0.05, C.dark, { p: H, x: 0.3, z: 0.82, y: 0.66, rx: -0.2 }); k.box(1.2, 0.45, 0.8, C.wood, { p: H, x: 0.3, z: 1.05, y: 0.15 }); // laptop
  const router = k.group({ x: -0.55, z: 0.5 }); k.box(0.72, 0.24, 0.6, C.panel, { p: router, y: 0.2 }); [-0.22, 0.22].forEach(x => k.cyl(0.03, 0.03, 0.7, C.steel, { p: router, x, y: 0.4, z: -0.2 }));
  const mine = k.group({ x: 1.5, z: 2.2 }), pi = k.box(0.85, 0.42, 0.65, C.leaf, { p: mine, r: 0.1, tap: 'mine' }), pled = k.ball(0.06, C.amber, { p: mine, x: 0.28, y: 0.44, z: 0.2, glow: 1, own: 1 }), res = k.group({ x: 3.05, z: 2.2 }); k.box(0.85, 0.62, 0.65, C.leaf2, { p: res, r: 0.1, tap: 'mine' });
  const strange = k.group({ x: 3.4, z: -2.6 }); [0, 1, 2].forEach(i => { k.box(0.85, 2.5 - i * 0.35, 0.85, [C.violet, '#8f7fb3', '#a493cc'][i], { p: strange, x: -0.95 + i * 0.95, r: 0.12 }); for (let j = 0; j < 5; j++) k.box(0.5, 0.06, 0.03, C.white, { p: strange, x: -0.95 + i * 0.95, y: 0.35 + j * 0.36, z: 0.43, glow: 0.5, r: 0.01 }); });
  // the roots of the internet
  const roots = k.group({ x: 4.2, z: 0.6 }); k.cyl(0.42, 0.55, 0.9, C.gold, { p: roots }); k.cyl(0.25, 0.42, 0.5, C.amber, { p: roots, y: 0.9 });
  const tag = (t, x, y, z) => k.label(t, { x, y, z, h: 0.52 });
  const T1 = tag('router', -0.55, 1.35, 0.5), T2 = tag('blocker', 1.5, 1.05, 2.4), T3 = tag('resolver', 3.05, 1.3, 2.4), T4 = tag('strangers', 3.4, 3.1, -2.6), T5 = tag('the roots', 4.2, 1.95, 0.6);
  const R = [-0.55, 0.5, 0.5], ask = dev.map(([x, z], i) => k.flow([[x, 0.8, z], [(x + R[0]) / 2, 1.15, (z + R[2]) / 2], R], 2, C.amber, { r: 0.09, line: false, speed: 0.34 + i * 0.03 }));
  const away = k.flow([R, [1.2, 1.1, -0.6], [2.6, 1.3, -2.1]], 6, C.amber, { r: 0.12 }), home1 = k.flow([R, [0.5, 0.5, 1.6], [1.5, 0.55, 2.2], [3.05, 0.6, 2.2]], 6, C.amber, { r: 0.12 }), home2 = k.flow([[3.05, 0.6, 2.2], [3.9, 0.6, 1.7], [4.2, 0.9, 0.6]], 3, C.leaf2, { r: 0.12 });
  const boxUp = k.spring(1, 5); let step = 0, mode = 'before';
  const apply = () => { const before = mode === 'before' || (step === 3 && !boxUp.goal); away.a.to(before ? 1 : 0); home1.a.to(before ? 0 : 1); home2.a.to(before ? 0 : 1); };
  return {
    steps: [
      { say: 'Every device asks a question before it does anything: “where is this?” Thousands of times a day.', view: { x: -1.6, y: 0.9, zoom: 1.42, yaw: 0.66, pitch: 0.66 } },
      { say: 'The green box is the blocker I was proud of. Every question walks straight past it to a stranger.', view: { y: 0.7, zoom: 1, yaw: 0.45, pitch: 0.72 } },
      { say: () => (mode === 'before' ? 'Before: device, router, a stranger’s resolver. They see every question.' : 'After: router, my blocker, my own resolver, then the roots. No stranger in the middle.'), act: () => (mode === 'before' ? 'Bring the questions home' : 'Show it as it was'), view: { y: 0.7, zoom: 1, yaw: 0.45, pitch: 0.72 } },
      { say: () => (boxUp.goal ? 'Everything now hangs on one small box. So what if it stops?' : 'My box is down, so the stranger answers, only until it is back. The house never goes dark.'), act: () => (boxUp.goal ? 'Unplug my box' : 'Plug it back in'), view: { y: 0.7, zoom: 1.04, x: 0.5, yaw: 0.3, pitch: 0.66 } },
    ],
    set(n) { step = n; mode = n < 2 ? 'before' : 'after'; boxUp.to(1); apply(); },
    act(n) { if (n === 2) mode = mode === 'before' ? 'after' : 'before'; if (n === 3) boxUp.to(boxUp.goal ? 0 : 1); apply(); },
    tick(t) {
      ask.forEach(f => f.run(t)); away.run(t); home1.run(t); home2.run(t); const d = 1 - boxUp.x;
      mine.rotation.z = d * 0.35; res.rotation.z = -d * 0.35; mine.position.y = res.position.y = -d * 0.05; pled.material.emissiveIntensity = boxUp.x; [T1, T2, T3, T4, T5].forEach(x => { x.visible = step > 0; }); T4.say('strangers', away.a.goal > 0.5); T5.say('the roots', home2.a.goal > 0.5); strange.scale.y = 1 + away.a.x * 0.05 * Math.sin(t * 4); roots.rotation.y = t * 0.3;
    },
  };
};
