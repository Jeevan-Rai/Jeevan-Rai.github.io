// Jeevan's Scrambler 400 XC as simple shapes: black tank, orange flash, gold forks, wire wheels. About 4.4 long, faces +x.
export function scrambler(k, o = {}) {
  const { C } = k, g = k.group(o), dark = '#14171b', b = { g };
  const wheel = x => { const w = k.group({ p: g, x, y: 0.86 }), r = x > 0 ? 0.68 : 0.64; k.ring(r, 0.185, '#23272c', { p: w }); k.ring(r - 0.13, 0.05, C.steel, { p: w }); k.cyl(0.13, 0.13, 0.3, C.edge, { p: w, rx: Math.PI / 2, z: -0.15 }); for (let i = 0; i < 12; i++) k.cyl(0.011, 0.011, r - 0.1, C.pale, { p: w, rz: i * Math.PI / 6 + 0.12, x: 0, n: 5, flat: 1 }); k.ring(0.3, 0.025, C.steel, { p: w, z: 0.12 }); return w; };
  b.back = wheel(-1.42); b.front = wheel(1.5);
  // knobbly tyres
  [b.back, b.front].forEach((w, j) => { const r = (j ? 0.68 : 0.64) + 0.17; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; k.box(0.12, 0.07, 0.24, '#23272c', { p: w, x: Math.cos(a) * r, y: Math.sin(a) * r - 0.03, rz: a, r: 0.02, flat: 1 }); } });
  // forks and bars
  [-0.17, 0.17].forEach(z => { k.tube([[1.5, 0.86, z], [1.02, 2.02, z]], 0.075, C.gold, { p: g, n: 4 }); k.tube([[1.5, 0.86, z], [1.34, 1.25, z]], 0.092, dark, { p: g, n: 4 }); });
  k.tube([[0.72, 2.42, -0.78], [0.9, 2.36, -0.4], [0.98, 2.16, 0], [0.9, 2.36, 0.4], [0.72, 2.42, 0.78]], 0.045, dark, { p: g, n: 26 }); k.box(0.12, 0.12, 0.7, dark, { p: g, x: 0.9, y: 2.3 });
  [-1, 1].forEach(s => { k.box(0.16, 0.24, 0.3, dark, { p: g, x: 0.92, y: 2.24, z: s * 0.72, ry: s * 0.3 }); k.tube([[0.74, 2.42, s * 0.56], [0.6, 2.86, s * 0.76]], 0.02, dark, { p: g, n: 4 }); k.cyl(0.15, 0.15, 0.04, dark, { p: g, x: 0.6, y: 2.94, z: s * 0.8, rz: 1.45 }); });
  // headlight, screen, high mudguard
  k.cyl(0.27, 0.2, 0.26, dark, { p: g, x: 1.12, y: 1.94, rz: -Math.PI / 2 }); b.eye = k.cyl(0.23, 0.23, 0.03, C.cream, { p: g, x: 1.38, y: 1.94, rz: -Math.PI / 2, glow: 0.7 }); [-0.55, 0, 0.55].forEach(r => k.box(0.02, 0.46, 0.022, dark, { p: g, x: 1.42, y: 1.71, z: 0, rx: r, r: 0.005 })); k.box(0.05, 0.4, 0.42, '#39424d', { p: g, x: 1.1, y: 2.2, rz: 0.35 }); k.box(0.02, 0.24, 0.1, C.flash, { p: g, x: 1.15, y: 2.28, rz: 0.35, r: 0.008 });
  k.tube([[0.86, 1.78, 0], [1.4, 1.86, 0], [2.14, 1.66, 0]], 0.09, dark, { p: g, n: 14 }).scale.z = 1.7;
  // frame, engine, fins
  k.tube([[0.95, 2.0, 0], [0.72, 1.3, 0], [0.55, 0.62, 0], [-0.3, 0.56, 0], [-0.62, 0.95, 0], [-0.7, 1.55, 0]], 0.06, dark, { p: g }); k.tube([[-0.6, 0.86, 0.17], [-1.42, 0.86, 0.17]], 0.06, dark, { p: g, n: 4 }); k.tube([[-0.6, 0.86, -0.17], [-1.42, 0.86, -0.17]], 0.06, dark, { p: g, n: 4 });
  k.box(1.05, 0.56, 0.56, '#2a3037', { p: g, x: -0.05, y: 0.56, r: 0.16 }); [0.3, -0.3].forEach(z => k.cyl(0.25, 0.25, 0.06, '#363e48', { p: g, x: 0.08, y: 0.82, z: z - 0.03, rx: Math.PI / 2 })); for (let i = 0; i < 5; i++) k.box(0.56 - i * 0.015, 0.045, 0.5, i % 2 ? C.steel : dark, { p: g, x: 0.2 + i * 0.03, y: 1.1 + i * 0.075, rz: -0.12, r: 0.02 }); k.box(0.85, 0.05, 0.42, C.pale, { p: g, x: 0.1, y: 0.48, r: 0.02 });
  // exhaust, on the right side
  k.tube([[0.5, 1.26, 0.1], [0.74, 1.1, 0.2], [0.62, 0.72, 0.28], [0, 0.56, 0.34], [-0.6, 0.72, 0.36]], 0.065, '#a88d62', { p: g }); [0, 0.17].forEach(y => k.tube([[-0.6, 0.76 + y * 0.6, 0.38], [-1.62, 1.18 + y, 0.42]], 0.11, dark, { p: g, n: 6 })); k.box(0.7, 0.04, 0.13, C.pale, { p: g, x: -1.05, y: 1.14, z: 0.5, rz: -0.42, r: 0.02 });
  // tank with its flash, seat, side panels, tail
  const tank = k.ball(0.5, '#1d2126', { p: g, x: 0.32, y: 1.72 }); tank.scale.set(1.35, 0.66, 0.68); k.cyl(0.1, 0.1, 0.04, C.steel, { p: g, x: 0.42, y: 2.03 }); [-1, 1].forEach(s => { [0, 1].forEach(i => k.box(0.11 + i * 0.07, 0.17, 0.03, i ? C.flash : C.steel, { p: g, x: 0.44 + i * 0.2, y: 1.52, z: s * 0.325, rz: -0.5, rx: s * 0.42, r: 0.01 })); const e = k.cyl(0.27, 0.27, 0.05, C.white, { p: g, x: -0.48, y: 1.32, z: s * 0.24 - 0.025, rx: Math.PI / 2 }); e.scale.x = 1.25; });
  k.box(1.5, 0.19, 0.44, '#0f1215', { p: g, x: -0.83, y: 1.68, rz: -0.06, r: 0.09 }); for (let i = 0; i < 6; i++) k.box(0.03, 0.03, 0.42, '#30363d', { p: g, x: -0.38 - i * 0.18, y: 1.865 - i * -0.008, r: 0.01, flat: 1 }); k.tube([[-1.4, 1.66, 0], [-1.85, 1.7, 0], [-2.1, 1.55, 0]], 0.08, dark, { p: g, n: 8 }).scale.z = 1.6; k.box(0.08, 0.1, 0.24, C.red, { p: g, x: -2.02, y: 1.62, glow: 0.7 });
  k.tube([[-0.3, 0.6, -0.2], [-0.5, 0.03, -0.62]], 0.035, dark, { p: g, n: 4 }); g.rotation.x += o.stand ?? 0.07;
  b.flowers = k.garland([[0.92, 2.36, 0.42], [1.35, 1.95, 0.34], [1.55, 1.68, 0], [1.35, 1.95, -0.34], [0.92, 2.36, -0.42]], 26, 0.085, { p: g }); b.flowers.show(0);
  return b;
}
