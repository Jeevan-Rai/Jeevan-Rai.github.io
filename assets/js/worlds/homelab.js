// The corner that hums. No real inventory here: the essay keeps that private and so does this.
import { steady } from '../kit3d.js';
export default k => {
  const { C, T } = k, hum = steady('hum'); k.plate(9, 7.4, '#3a3330');
  k.box(9, 6.2, 0.3, '#262c34', { z: -3.7, y: -0.4 }); k.box(0.3, 6.2, 7.4, '#2b323b', { x: -4.4, y: -0.4 });
  // fairy lights
  const fairy = Array.from({ length: 15 }, (_, i) => k.ball(0.075, C.amber, { x: -3.9 + i * 0.57, y: 4.9 - Math.sin(i / 14 * Math.PI * 3) ** 2 * 0.42, z: -3.45, glow: 1, own: 1 }));
  k.tube(Array.from({ length: 29 }, (_, i) => [-3.9 + i * 0.285, 4.98 - Math.sin(i / 28 * Math.PI * 3) ** 2 * 0.42, -3.48]), 0.018, C.edge, { n: 80, flat: 1 });
  // tower
  const box = k.group({ x: -0.9, z: -0.9 }); k.box(2.4, 0.16, 3.4, C.dark, { p: box }); k.box(2.4, 0.16, 3.4, C.dark, { p: box, y: 4.1 }); k.box(0.14, 4.2, 3.4, '#20262d', { p: box, x: -1.13 }); k.box(2.4, 4.2, 0.14, '#20262d', { p: box, z: -1.63 });
  [[-1.13, 1.63], [1.13, 1.63], [1.13, -1.63]].forEach(([x, z]) => k.box(0.13, 4.2, 0.13, C.edge, { p: box, x, z }));
  k.box(0.04, 4, 3.2, '#9fc7cf', { p: box, x: 1.16, y: 0.1, clear: 0.1, r: 0.01 });
  k.box(0.1, 3, 2.6, '#2a4a44', { p: box, x: -1, y: 0.7, z: -0.1 }); k.box(0.5, 0.42, 2.4, C.edge, { p: box, x: -0.6, y: 1.35, z: -0.1 }); [0, 1, 2, 3].forEach(i => k.box(0.34, 0.95, 0.09, i % 2 ? C.steel : C.panel, { p: box, x: -0.72, y: 2.35, z: 0.55 + i * 0.17 }));
  k.box(2, 0.9, 3, '#2b333d', { p: box, y: 0.16 });
  const fans = [0.98, 2.2, 3.42].map((y, i) => { const f = k.group({ p: box, x: 0.12, y: y + 0.12, z: 1.62 }); k.ring(0.52, 0.055, i === 1 ? C.amber : C.steel, { p: f, glow: 0.7, own: 1 }); const h = k.group({ p: f }); for (let j = 0; j < 7; j++) { const b = k.group({ p: h, rz: j * Math.PI * 2 / 7 }); k.box(0.15, 0.36, 0.03, C.pale, { p: b, y: 0.1, ry: 0.5, r: 0.01 }); } k.ball(0.11, C.panel, { p: h }); return [f, h]; });
  // battery, wall socket
  const ups = k.group({ x: 2, z: -1.7 }); k.box(1.25, 1.7, 2.1, '#161a1f', { p: ups }); k.box(0.8, 0.42, 0.06, C.dark, { p: ups, y: 1, z: 1.05 }); const bars = [0, 1, 2, 3].map(i => k.box(0.13, 0.26, 0.05, C.leaf2, { p: ups, x: -0.26 + i * 0.175, y: 1.08, z: 1.09, glow: 0.9, own: 1 }));
  const sock = k.group({ x: 3.4, y: 1.3, z: -3.5 }); k.box(0.7, 0.7, 0.1, C.pale, { p: sock }); const led = k.ball(0.07, C.flash, { p: sock, x: 0.2, y: 0.55, z: 0.1, glow: 1, own: 1 });
  const mains = k.flow([[3.4, 1.6, -3.3], [3.5, 0.3, -2.6], [2.7, 0.25, -1.6]], 4, C.amber, { r: 0.08 }), out = k.flow([[1.5, 0.3, -1.2], [0.9, 0.15, -0.9], [0.4, 0.5, -0.9]], 3, C.amber, { r: 0.08 });
  // one box pretending to be many
  const lanes = [C.blue, C.leaf2, C.violet], V = k.group({ x: 0.3, z: 0.6 }), cubes = [], lane = lanes.map((c, j) => k.box(4.6, 0.06, 0.92, '#262c34', { p: V, x: 1.2, z: 0.1 + j * 1.06, y: 0.01, flat: 1 }));
  lanes.forEach((c, j) => { for (let i = 0; i < 4; i++) { const g = k.group({ p: V, tap: 'vm' }); g.userData.id = cubes.length; const b = k.box(0.72, 0.72, 0.72, c, { p: g, r: 0.12 }), l = k.ball(0.055, C.white, { p: g, x: 0.2, y: 0.55, z: 0.37, glow: 1 }); cubes.push({ g, b, l, x: -0.6 + i * 1.15, z: 0.1 + j * 1.06, down: k.spring(0, 6), i: cubes.length }); } });
  const many = k.spring(0, 3), power = k.spring(1, 5), life = { x: 1 }; let step = 0, hit = 4;
  return {
    steps: [
      { say: () => (hum.on ? 'A low, steady sound. The kind you only notice when it stops.' : 'Glass, fans, and a battery backup keeping watch.'), act: () => (hum.on ? 'Quiet, please' : 'Listen to the hum'), view: { y: 2.1, zoom: 1.12, yaw: 0.62, pitch: 0.4 } },
      { say: () => (cubes.some(c => c.down.goal) ? 'One fell over. The rest didn’t notice.' : 'One physical machine pretending to be many: each does one job, in its own lane.'), act: () => (cubes.some(c => c.down.goal) ? 'Stand it back up' : 'Knock one over'), view: { y: 1.4, x: 0.8, zoom: 1.15, yaw: 0.62, pitch: 0.66 } },
      { say: () => (power.goal ? 'The grid doesn’t care about your uptime, so there’s a battery between it and the machines.' : 'Mains gone. The battery holds the line, and the fans never stop.'), act: () => (power.goal ? 'Cut the power' : 'Bring it back'), view: { y: 1.7, x: 0.8, zoom: 1.16, yaw: 0.5, pitch: 0.42 } },
      { say: 'Keep what you depend on. Understand it. Tend it. Own it, root to leaf.', act: () => (hum.on ? 'Quiet, please' : 'Listen to the hum'), view: { y: 2.2, zoom: 1.3, x: -0.7, yaw: 0.9, pitch: 0.34 } },
    ],
    set(n) { step = n; many.to(n === 1 ? 1 : 0); if (n !== 2) power.to(1); if (n !== 0 && n !== 3 && hum.on) hum.set(false); },
    tap(name, n, id) { if (name === 'vm' && n === 1) { hit = (hit + 5) % 12; this.act(1); } else this.act(n); },
    act(n) { if (n === 1) { const d = cubes.find(c => c.down.goal); if (d) d.down.to(0); else { hit = (hit + 5) % 12; cubes[hit].down.to(1); } } else if (n === 2) power.to(power.goal ? 0 : 1); else hum.set(!hum.on); },
    tick(t, dt) {
      fans.forEach(([, h], i) => { h.rotation.z -= dt * (9 + i); });
      fairy.forEach((f, i) => { f.material.emissiveIntensity = power.x * (0.75 + 0.35 * Math.sin(t * 1.6 + i * 0.9)); });
      cubes.forEach(c => { const m = Math.max(0, Math.min(1, many.x * 1.9 - c.i * 0.075)), d = c.down.x; c.g.visible = m > 0.02; c.g.position.set(-1 + (c.x + 1) * m, Math.sin(m * Math.PI) * 1.3 + Math.sin(t * 2 + c.i) * 0.015 * m, c.z * m); c.g.scale.setScalar(Math.max(0.001, m)); c.g.rotation.z = -d * 1.57; c.g.position.y += d * 0.36; c.l.visible = d < 0.4 && Math.sin(t * 5 + c.i * 2) > -0.6; });
      lane.forEach(l => { l.visible = many.x > 0.05; l.scale.x = Math.max(0.001, many.x); });
      mains.a.x = mains.a.goal = power.x; mains.run(t); out.run(t); led.material.emissiveIntensity = power.x; if (!power.goal) life.x = Math.max(0.3, life.x - dt * 0.07); else life.x = Math.min(1, life.x + dt * 0.3);
      bars.forEach((b, i) => { b.material.emissiveIntensity = life.x > i / 4 + 0.02 ? 0.9 : 0; b.material.color.set(power.goal ? C.leaf2 : C.amber); b.material.emissive.set(power.goal ? C.leaf2 : C.amber); });
    },
  };
};
