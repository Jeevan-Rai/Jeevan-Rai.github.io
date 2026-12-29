// The seed top. Energy drains away; the lean and the circle it traces grow as it does.
export default k => {
  const { C } = k; k.disc(4.9);
  const rings = [1.4, 2.4, 3.4].map(r => k.ring(r, 0.02, C.edge, { rx: Math.PI / 2, y: 0.02, flat: 1 }));
  const lean = k.group({}), top = k.group({ p: lean });
  const seed = k.group({ p: top, y: 1.15 });
  k.lathe([[0, -0.3], [0.9, -0.24], [1.7, -0.08], [1.86, 0.08], [1.7, 0.22], [1.3, 0.26], [1.2, 0.2], [0.8, 0.22], [0.7, 0.16], [0.3, 0.18], [0, 0.18]], '#b9ad97', { p: seed });
  // fine hairs, so the turning can be seen
  k.many(new k.T.BoxGeometry(0.62, 0.02, 0.035), 40, '#e4dccb', i => { const a = i / 40 * Math.PI * 2, r = 1.36; return [Math.cos(a) * r, 0.25, Math.sin(a) * r, 1, i % 10 ? '#ddd3bf' : C.amber, 1, -a]; }, { p: seed });
  const rib = k.group({ p: top }); k.cyl(0.085, 0.03, 0.95, C.wood, { p: rib }); k.cyl(0.07, 0.085, 2.6, '#a98458', { p: rib, y: 0.95 }); k.ball(0.1, '#a98458', { p: rib, y: 3.55 });
  const axis = k.cyl(0.018, 0.018, 5.4, C.amber, { p: lean, glow: 1, clear: 0.6 }), trail = k.many(new k.T.SphereGeometry(0.045, 8, 6), 70, C.amber, () => [0, 0, 0, 0.001], { glow: 1 });
  const parts = k.spring(0, 4), off = k.spring(0, 4), show = k.spring(0, 4), pts = [];
  let e = 0, spin = 0, turn = 0, a = 1.05, step = 0;
  const name = () => (e > 0.42 ? 'Asleep: upright, humming, hardly moving.' : e > 0.1 ? 'Losing speed. The axis leans and traces slow, widening circles: precession.' : e > 0 ? 'Out of energy. It lies down, right on cue.' : 'At rest it can’t stand on its point for a tenth of a second. Give it a twist.');
  const flick = () => { e = 1; };
  return {
    steps: [
      { say: name, act: () => (e > 0 ? 'Spin it again' : 'Spin it'), view: { y: 1.4, zoom: 1.4, pitch: 0.42 } },
      { say: () => (off.goal ? 'The tip is a hair off the seed’s axis. Like this it would stagger and fall.' : 'One dried seed, one rib from a coconut-leaf broom, and a tip trimmed until it sits dead on the axis.'), act: () => (off.goal ? 'Correct the tip' : 'Put it off centre'), view: { y: 1.7, zoom: 1.3, pitch: 0.3, yaw: 0.4 } },
      { say: () => (e > 0 ? 'The amber line is the axis. Watch the circle its tip draws as friction slowly wins.' : 'Friction won. Spin it again and watch the amber line.'), act: () => (e > 0 ? 'Spin it again' : 'Spin it'), view: { y: 1.5, zoom: 1.15, pitch: 0.62 } },
    ],
    set(n) { step = n; parts.to(n === 1 ? 1 : 0); off.to(n === 1 ? 1 : 0); show.to(n === 2 ? 1 : 0); if (n === 1) e = 0; else e = Math.max(e, n === 2 ? 0.75 : 1); },
    act() { if (step === 1) { off.to(off.goal ? 0 : 1); parts.to(off.goal ? 1 : 0); if (!off.goal) e = 0.9; } else flick(); },
    tick(t, dt) {
      e = Math.max(0, e - dt / 17); const upright = step === 1;
      spin += dt * (e > 0 ? 4 + 26 * e : 0); turn += dt * (e > 0 ? 1.2 + 2.2 * (1 - e) : 0);
      const want = upright ? 0 : e > 0.42 ? 0.02 : e > 0 ? 0.02 + 0.62 * ((0.42 - e) / 0.42) ** 1.3 : 1.13;
      a += (want - a) * Math.min(1, dt * (want > a ? 3 : 6)); if (!dt) a = want;
      lean.rotation.set(0, 0, 0); lean.rotation.order = 'YZX'; lean.rotation.y = -turn; lean.rotation.z = -a; top.rotation.y = -spin + turn;
      lean.position.y = a > 0.7 ? (a - 0.7) * 0.42 : 0;
      seed.position.y = 1.15 + parts.x * 1.15; rib.position.set(off.x * 0.42, -0.02, 0);
      axis.visible = show.x > 0.02; axis.scale.set(show.x, 1, show.x);
      if (dt && show.x > 0.5 && e > 0) { const R = Math.sin(a) * 5; pts.unshift([Math.cos(turn) * R, Math.cos(a) * 5.1, Math.sin(turn) * R]); pts.length = Math.min(pts.length, 70); }
      trail.visible = show.x > 0.1; if (trail.visible) trail.fill(i => (pts[i] ? [...pts[i], 1.3 * (1 - i / 70)] : [0, -9, 0, 0.001]));
      rings.forEach((r, i) => r.scale.setScalar(1 + (e > 0.42 ? Math.sin(t * 6 - i) * 0.012 : 0)));
    },
  };
};
