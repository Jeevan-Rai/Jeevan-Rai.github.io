// Day 1 on the bench: a byte you can flip, the lowest set bit, and byte order in memory.
export default k => {
  const { C } = k; k.plate(9.8, 6.4); const A = k.group({}), sw = Array.from({ length: 8 }, (_, i) => { const x = (i - 3.5) * 1.12, g = k.group({ p: A, x, tap: `b${7 - i}` }); k.box(0.94, 0.3, 2.1, C.dark, { p: g, r: 0.14 }); const kn = k.box(0.7, 0.42, 0.86, '#ffffff', { p: g, y: 0.24, r: 0.16, own: 1 }), l = k.label(String(1 << (7 - i)), { p: g, z: 1.75, y: 0.1, h: 0.46, mono: true }), d = k.label('0', { p: g, y: 1.35, z: -0.6, h: 0.6, mono: true }); return { g, kn, d, bit: 7 - i, v: k.spring(0, 9), lift: k.spring(0, 6) }; }), out = k.label('0', { p: A, y: 2.9, z: -2, h: 0.86, mono: true, hot: true });
  const B = k.group({}), bytes = [0x12, 0x34, 0x56, 0x78], cols = [C.blue, C.leaf2, C.violet, C.amber], cells = [0, 1, 2, 3].map(i => { k.box(1.85, 0.2, 2, C.dark, { p: B, x: (i - 1.5) * 2.15, r: 0.1 }); return k.label(`+${i}`, { p: B, x: (i - 1.5) * 2.15, y: 0.1, z: 1.7, h: 0.5, mono: true }); }), blk = bytes.map((b, i) => { const g = k.group({ p: B }); k.box(1.5, 1, 1.5, cols[i], { p: g, r: 0.2 }); return { g, l: k.label(`0x${b.toString(16)}`, { p: g, y: 1.5, h: 0.62, mono: true }), x: k.spring((i - 1.5) * 2.15, 3), hop: k.spring(0, 5) }; }), arrow = k.flow([[-4.2, 0.12, 2.75], [4.2, 0.12, 2.75]], 5, C.amber, { p: B, r: 0.08 });
  let n = 11, step = 0, little = true, iso = false; const a = k.spring(1, 5), b = k.spring(0, 5), low = () => n & -n; const show = () => sw.forEach(s => { s.v.to(n >> s.bit & 1); s.lift.to(iso && !(low() >> s.bit & 1) ? 0 : iso ? 1 : 0); }); const order = () => blk.forEach((q, i) => { q.x.to(((little ? 3 - i : i) - 1.5) * 2.15); q.hop.x = 1; q.hop.goal = 0; q.hop.rate = 2; }); show();
  const text = () => `${n} = 0b${n.toString(2).padStart(8, '0')} = 0x${n.toString(16).padStart(2, '0')}`;
  return {
    steps: [
      { say: 'Eight switches, one byte. Tap any of them: each is worth twice the one to its right.', act: 'Add one', view: { y: 0.9, zoom: 1.02, yaw: 0.3, pitch: 0.78 } },
      { say: 'Place value, live. The same number in decimal, binary and hex.', act: 'Add one', view: { y: 0.9, zoom: 1.02, yaw: 0.3, pitch: 0.78 } },
      { say: () => (iso ? `n & -n keeps only the lowest set bit: ${n} & -${n} = ${low()}.` : `n is ${n}. Which switch is the lowest one that is on?`), act: () => (iso ? 'Try another number' : 'Apply n & -n'), view: { y: 0.9, zoom: 1.02, yaw: 0.45, pitch: 0.66 } },
      { say: () => (little ? 'Little-endian, as on ARM64: 0x12345678 is stored with its smallest byte first.' : 'Big-endian, as in network headers: the biggest byte comes first.'), act: 'Swap the byte order', view: { y: 0.6, zoom: 1.08, yaw: 0.35, pitch: 0.66 } },
      { say: 'One addition, many switches: watch how far a carry can travel.', act: 'Add one', view: { y: 0.9, zoom: 1.02, yaw: 0.3, pitch: 0.78 } },
    ],
    set(i) { step = i; iso = false; a.to(i === 3 ? 0 : 1); b.to(i === 3 ? 1 : 0); if (i === 2) n = 88; if (i === 4) n = 127; if (i === 0) n = 11; show(); },
    tap(name, i) { if (name[0] === 'b' && i !== 3) { iso = false; n ^= 1 << +name.slice(1); show(); } else this.act(i); },
    act(i) { if (i === 3) { little = !little; order(); } else if (i === 2) { if (iso) { n = [88, 52, 176, 6, 144][(k.j = (k.j || 0) + 1) % 5]; iso = false; } else iso = true; show(); } else { n = (n + 1) & 255; show(); } },
    tick(t) {
      A.visible = a.x > 0.02; A.scale.setScalar(Math.max(0.001, a.x)); B.visible = b.x > 0.02; B.scale.setScalar(Math.max(0.001, b.x)); out.say(iso ? `${n} & -${n} = ${low()}` : text());
      sw.forEach(s => { const v = s.v.x, dim = iso && !s.lift.goal; s.kn.position.z = 0.52 - v * 1.04; s.kn.position.y = 0.24 + s.lift.x * 0.8; s.kn.material.color.set(v > 0.5 && !dim ? C.amber : v > 0.5 ? '#7d664a' : C.edge); s.kn.material.emissive.set(C.amber); s.kn.material.emissiveIntensity = dim ? 0 : v * 0.35; s.d.say(v > 0.5 ? '1' : '0', v > 0.5 && !dim); s.d.position.y = 1.35 + s.lift.x * 0.8; });
      blk.forEach((q, i) => { q.g.position.set(q.x.x, 0.2 + Math.sin(q.hop.x * Math.PI) * (1 + i * 0.35), 0); }); arrow.run(t);
    },
  };
};
