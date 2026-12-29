// A year with one quiet month in it, and rain all through.
import { steady } from '../kit3d.js';
export default k => {
  const { C } = k, sound = steady('rain'); const rain = k.rain(190, 9.5, 7.5);
  // the ring of months
  const Y = k.group({}); k.disc(4.9, C.plate, { p: Y }); const wheel = k.group({ p: Y });
  const stones = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, g = k.group({ p: wheel, x: Math.cos(a) * 3.75, z: Math.sin(a) * 3.75, ry: -a }); k.cyl(0.62, 0.72, i === 3 ? 0.22 : 0.46, i === 3 ? '#3f5560' : C.panel, { p: g }); if (i !== 3) return k.lamp({ p: g, y: 0.46, on: true, size: 1.15 }); k.ball(0.3, C.leaf, { p: g, y: 0.34 }); k.ball(0.2, C.leaf2, { p: g, x: 0.2, y: 0.36, z: 0.18 }); return null; });
  const hut = k.group({ p: Y }); k.box(1.5, 1, 1.3, C.cream, { p: hut }); k.box(0.36, 0.7, 0.05, C.wood, { p: hut, z: 0.66 }); k.cone(1.45, 1.05, C.roof, { p: hut, y: 0.98, n: 4, ry: Math.PI / 4 }); const smoke = [0, 1, 2].map(i => k.ball(0.15, C.pale, { p: hut, clear: 0.35 })); const tag = k.label('Aati', { p: Y, hot: true, h: 0.6 });
  // Kalenja going from door to door
  const V = k.group({}); k.plate(9.6, 5.6, '#39473f', { p: V }); const path = k.box(9.4, 0.05, 1.3, '#6a4a3a', { p: V, z: 1.2, r: 0.02 });
  const doors = [-3.1, 0, 3.1].map((x, i) => { const g = k.group({ p: V, x, z: -1.1 }); k.box(2, 1.5, 1.7, [C.cream, '#d9c3a0', '#e6d6bd'][i], { p: g }); k.cone(1.85, 1.15, [C.roof, '#a95a40', C.roof][i], { p: g, y: 1.46, n: 4, ry: Math.PI / 4 }); const lit = k.box(0.52, 1.02, 0.06, C.amber, { p: g, z: 0.86, glow: 0.9 }), hinge = k.group({ p: g, x: -0.28, z: 0.9 }); k.box(0.56, 1.04, 0.07, C.wood, { p: hinge, x: 0.28 }); return { hinge, open: k.spring(0, 4), x }; });
  const K = k.group({ p: V, z: 1.25 }), man = k.person({ p: K, top: C.red, low: C.red, sleeve: C.cream, s: 1.05 });
  k.many(new k.T.ConeGeometry(0.07, 0.95, 5).translate(0, -0.4, 0), 22, C.leaf2, i => { const a = i / 22 * Math.PI * 2; return [Math.cos(a) * 0.32, 0.98, Math.sin(a) * 0.32, 1, i % 2 ? C.leaf2 : C.leaf]; }, { p: K }); const hat = k.group({ p: man.head, y: 0.24 }); k.cone(0.34, 0.5, C.leaf, { p: hat }); k.ball(0.09, C.flash, { p: hat, y: 0.52 });
  const um = k.group({ p: man.armR, y: -0.5, rx: 0 }); k.cyl(0.025, 0.025, 1.7, C.wood, { p: um }); k.cone(0.95, 0.42, C.leaf3, { p: um, y: 1.6 }); const drops = Array.from({ length: 9 }, () => k.ball(0.05, C.gold, { p: V, glow: 0.4 }));
  // two cups
  const T2 = k.group({}); k.disc(4.4, C.wood, { p: T2 }); const cup = (x, c, o) => { const g = k.group({ p: T2, x }); k.lathe([[0, 0], [0.82, 0], [0.92, 0.1], [1.06, 1.9], [1.14, 1.96], [1.06, 2], [0.98, 1.92], [0.86, 0.16], [0, 0.12]], C.pale, { p: g }); const liquid = k.cyl(1, 0.92, 0.1, c, { p: g }); return { g, liquid, full: k.spring(1, 1.7), o }; };
  const c1 = cup(-1.6, '#5b3620'), c2 = cup(1.6, '#ead9b0'), steam = Array.from({ length: 6 }, (_, i) => k.ball(0.14, C.white, { p: T2, x: 1.6, clear: 0.28 })); [[0, 2.6, 0.2], [-0.8, 2.9, 1], [0.7, 2.8, 0.7]].forEach(([x, z, r]) => k.box(0.85, 0.16, 0.42, C.bark, { p: T2, x, z, ry: r }));
  // Chennemane: two rows of seven hollows
  const B = k.group({}); k.box(8.6, 0.7, 3.4, '#7d5a3c', { p: B, r: 0.32 }); const pit = i => (i < 7 ? [-3.42 + i * 1.14, 0.78] : [3.42 - (i - 7) * 1.14, -0.78]), pits = Array.from({ length: 14 }, () => 4);
  Array.from({ length: 14 }, (_, i) => { const [x, z] = pit(i), m = k.cyl(0.47, 0.36, 0.06, '#4f3825', { p: B, x, z, y: 0.665, tap: `p${i}`, flat: 1 }); return m; });
  const seeds = Array.from({ length: 56 }, (_, i) => { const m = k.ball(0.115, i % 3 ? C.flash : '#d2573a', { p: B }); m.scale.y = 0.7; return { m, p: Math.floor(i / 4), hop: 0, wait: 0, x: 0, z: 0, y: 0.8 }; }); let moves = 0;
  const sow = i => { if (!pits[i]) i = pits.findIndex(n => n > 0); const q = seeds.filter(s => s.p === i); pits[i] = 0; q.forEach((s, j) => { s.p = (i + j + 1) % 14; pits[s.p]++; s.wait = j * 0.2; s.hop = 1; }); moves++; };
  const S = [k.spring(1, 5), k.spring(0, 5), k.spring(0, 5), k.spring(0, 5)], spin = k.spring(0, 3); let step = 0, turnN = 0, door = 0, K0 = k.spring(-3.1, 1.8);
  return {
    steps: [
      { say: 'Eleven months with a lamp lit, and one without. In Aati, at the depth of the monsoon, the festivals stop.', act: () => (sound.on ? 'Quieten the rain' : 'Hear the rain'), view: { y: 0.7, zoom: 1.06, pitch: 0.7 } },
      { say: 'Kalenja, the one spirit who comes. House to house in the rain, carrying protection to every door.', act: 'Go to the next door', view: { y: 1.1, zoom: 1.05, yaw: 0.3, pitch: 0.46 } },
      { say: () => (c1.full.goal ? 'Aati Amavasya, before sunrise. Paaleda kashaya: bark, and genuinely bitter.' : c2.full.goal ? 'Bitterness taken. Then the mercy: warm Metteda Ganji, rice, fenugreek and jaggery.' : 'Bitter first, then warmth. The philosophy of the month in two cups.'), act: () => (c1.full.goal ? 'Drink the bitter one' : c2.full.goal ? 'Then the ganji' : 'Next year, again'), view: { y: 0.9, zoom: 1.12, yaw: 0.35, pitch: 0.62 } },
      { say: () => (moves ? 'Pick any hollow. Its seeds are sown one by one into the next ones.' : 'Chennemane, for long grey afternoons. Tap a hollow to sow its seeds.'), act: 'Sow the seeds', view: { y: 0.3, zoom: 1.06, yaw: 0.35, pitch: 0.92 } },
    ],
    set(n) { step = n; S.forEach((s, i) => s.to(i === n ? 1 : 0)); rain.amount.to(n > 1 ? 0.45 : 1); if (n && sound.on) sound.set(false); if (n === 1) doors[door].open.to(1); },
    tap(name, n) { if (n === 3 && name[0] === 'p') sow(+name.slice(1)); else this.act(n); },
    act(n) { if (n === 0) sound.set(!sound.on); if (n === 1) { doors[door].open.to(0); door = (door + 1) % 3; K0.to(doors[door].x); doors[door].open.to(1); } if (n === 2) { if (c1.full.goal) c1.full.to(0); else if (c2.full.goal) c2.full.to(0); else { c1.full.to(1); c2.full.to(1); } } if (n === 3) { const m = Math.max(...pits); sow(pits.indexOf(m)); } },
    tick(t, dt) {
      rain.fall(dt); [Y, V, T2, B].forEach((g, i) => { g.visible = S[i].x > 0.02; g.scale.setScalar(Math.max(0.001, S[i].x)); });
      stones.forEach(l => l?.flicker(t)); wheel.rotation.y = -Math.PI / 6 * 1 + Math.sin(t * 0.12) * 0.3; const a = Math.PI / 2 - wheel.rotation.y; tag.position.set(Math.cos(a) * 3.75, 1.35, Math.sin(a) * 3.75);
      smoke.forEach((s, i) => { const p = (t * 0.22 + i / 3) % 1; s.position.set(Math.sin(p * 4 + i) * 0.16, 2 + p * 1.7, 0); s.scale.setScalar(0.5 + p * 1.5); });
      K.position.x = K0.x; const go = Math.abs(K0.goal - K0.x) > 0.06; if (go) k.walk(man, t * 9, 0.55); else { man.hip.position.y = 0.78 + Math.abs(Math.sin(t * 4)) * 0.09; man.legL.rotation.x = Math.sin(t * 4) * 0.3; man.legR.rotation.x = -Math.sin(t * 4) * 0.3; man.armL.rotation.x = -1.4 - Math.sin(t * 4) * 0.4; } man.armR.rotation.x = -1.35; um.rotation.x = 1.35; K.rotation.y = go ? (K0.goal > K0.x ? 1.4 : -1.4) : Math.PI + Math.sin(t * 2) * 0.3;
      drops.forEach((d, i) => { const p = (t * 0.9 + i / 9) % 1; d.visible = !go; d.position.set(K0.x + Math.sin(i * 2.1) * p * 0.8, 1.3 + p * 1.1 - p * p * 2.2, 1.1 - p * 1.3); }); doors.forEach(d => { d.hinge.rotation.y = -d.open.x * 1.7; });
      [c1, c2].forEach((c, i) => { c.liquid.position.y = 0.14 + c.full.x * 1.55; c.liquid.scale.x = c.liquid.scale.z = 0.94 + c.full.x * 0.06; const tip = Math.sin(Math.min(1, Math.max(0, c.full.goal ? 0 : c.full.x)) * Math.PI); c.g.position.y = tip * 0.9; c.g.rotation.z = (i ? -1 : 1) * tip * 0.35; }); steam.forEach((s, i) => { const p = (t * 0.3 + i / 6) % 1; s.visible = c2.full.x > 0.5; s.position.set(1.6 + Math.sin(p * 5 + i) * 0.25, 2 + p * 2, Math.cos(i * 2) * 0.3); s.scale.setScalar(0.6 + p); });
      const n = {}; seeds.forEach(s => { const j = n[s.p] = (n[s.p] ?? -1) + 1, [x, z] = pit(s.p), r = j ? 0.2 : 0, X = x + Math.cos(j * 1.9) * r, Z = z + Math.sin(j * 1.9) * r; if (!dt) { s.wait = s.hop = 0; s.x = X; s.z = Z; } s.wait -= dt; if (s.wait < 0) { const q = Math.min(1, dt * 7); s.x += (X - s.x) * q; s.z += (Z - s.z) * q; s.hop = Math.max(0, s.hop - dt * 2.4); } s.m.position.set(s.x, 0.8 + Math.floor(j / 6) * 0.12 + Math.sin(s.hop * Math.PI) * 0.9, s.z); });
    },
  };
};
