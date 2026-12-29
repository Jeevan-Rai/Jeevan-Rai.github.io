// Building kit for the 3D worlds: shapes, lamps, trees, people, rain, labels and soft movement, all in the site's colours.
// Every helper takes an options object: x y z (position), rx ry rz (turn), s (scale), p (parent), glow (0 to 1), clear (opacity), tap (name sent to the world when tapped).
import * as T from '../vendor/three.js';
export { T };

export const C = {
  plate: '#2d343e', dark: '#1b2026', panel: '#38414d', edge: '#4a5563', steel: '#8d9bad', pale: '#cfd7e0', white: '#eef1f5',
  amber: '#ffb65c', gold: '#d99a35', flash: '#f0643c', red: '#c8452f', cream: '#f1dfc0', clay: '#b06a48', roof: '#c06a4a', wood: '#8b6b4d', bark: '#5f4c3e', soil: '#7a4a35',
  leaf: '#4f8a6b', leaf2: '#6fae8c', leaf3: '#386650', sea: '#3f6f8c', blue: '#7fb3d8', violet: '#b9a5df', rose: '#d8a0b4',
};

export function kit(scene) {
  const root = new T.Group(); scene.add(root);
  const mats = new Map(), springs = [], taps = [];
  const mat = (c, glow = 0, clear = 1) => {
    const id = c + glow + clear;
    if (!mats.has(id)) { // things that shine keep their own colour instead of washing out under the sun
      const m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: glow, transparent: clear < 1, opacity: clear, depthWrite: clear > 0.5 });
      if (glow > 0.5) m.color.multiplyScalar(0.18); mats.set(id, m);
    }
    return mats.get(id);
  };
  const place = (n, o = {}) => {
    n.position.set(o.x || 0, o.y || 0, o.z || 0); n.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
    if (o.s) n.scale.setScalar(o.s);
    if (o.tap) { n.userData.tap = o.tap; taps.push(n); }
    (o.p || root).add(n); return n;
  };
  const mesh = (g, c, o = {}) => {
    const m = new T.Mesh(g, o.own ? mat(c, o.glow, o.clear).clone() : mat(c, o.glow, o.clear));
    m.castShadow = !(o.glow > 0.5 || o.clear < 1 || o.flat); m.receiveShadow = !o.glow; return place(m, o);
  };
  const cache = {}, geo = (id, f) => cache[id] ??= f();
  const k = {
    T, C, root, taps, mat, place, mesh,
    group: o => place(new T.Group(), o),
    // boxes stand on their y, like everything else here
    box: (w, h, d, c, o = {}) => { const r = Math.min(o.r ?? 0.09, w / 2.01, h / 2.01, d / 2.01); return mesh(geo(`b${w},${h},${d},${r}`, () => new T.RoundedBoxGeometry(w, h, d, 3, r).translate(0, h / 2, 0)), c, o); },
    cyl: (a, b, h, c, o = {}) => mesh(geo(`c${a},${b},${h},${o.n || 28}`, () => new T.CylinderGeometry(a, b, h, o.n || 28).translate(0, h / 2, 0)), c, o),
    ball: (r, c, o = {}) => mesh(geo(`s${r}`, () => new T.SphereGeometry(r, 22, 16)), c, o),
    cone: (r, h, c, o = {}) => mesh(geo(`k${r},${h},${o.n || 24}`, () => new T.ConeGeometry(r, h, o.n || 24).translate(0, h / 2, 0)), c, o),
    ring: (r, t, c, o = {}) => mesh(geo(`t${r},${t},${o.arc || 7}`, () => new T.TorusGeometry(r, t, 12, 44, o.arc || Math.PI * 2)), c, o),
    lathe: (pts, c, o = {}) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 44), c, o),
    tube: (pts, r, c, o = {}) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), o.closed), o.n || 40, r, 8, !!o.closed), c, o),
    flatShape: (pts, h, c, o = {}) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); return mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 10 }), c, o); },
    plate: (w = 9, d = 9, c = C.plate, o = {}) => k.box(w, 0.4, d, c, { r: 0.19, y: -0.4, ...o }),
    disc: (r = 4.9, c = C.plate, o = {}) => k.lathe([[0, -0.4], [r - 0.15, -0.4], [r, -0.28], [r, -0.12], [r - 0.12, 0], [0, 0]], c, o),

    // a value that glides to its target; settles at once when motion is paused
    spring: (x = 0, rate = 4) => { const s = { x, goal: x, rate, to(v) { s.goal = v; return s; } }; springs.push(s); return s; },
    glide: dt => { let busy = false; for (const s of springs) { const d = s.goal - s.x; if (Math.abs(d) < 0.0005) s.x = s.goal; else { s.x += d * (1 - Math.exp(-s.rate * dt)); busy = true; } } return busy; },
    settle: () => springs.forEach(s => { s.x = s.goal; }),

    label: (text, o = {}) => {
      const c = document.createElement('canvas'), g = c.getContext('2d'), sp = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false }));
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; sp.material.map = tex; sp.renderOrder = 9;
      sp.say = (t, hot = o.hot) => {
        if (sp.was === t + hot) return; sp.was = t + hot;
        const font = `600 44px ${o.mono ? "'Red Hat Mono'" : "'Red Hat Text'"}, sans-serif`; g.font = font;
        c.width = Math.ceil(g.measureText(t).width) + 56; c.height = 84; g.font = font;
        g.fillStyle = hot ? C.amber : '#171b20'; g.beginPath(); g.roundRect(0, 0, c.width, 84, 42); g.fill();
        g.fillStyle = hot ? '#22180a' : '#eaeef3'; g.textBaseline = 'middle'; g.fillText(t, 28, 45);
        tex.dispose(); tex.needsUpdate = true; const h = o.h || 0.62; sp.scale.set(h * c.width / 84, h, 1);
      };
      place(sp, { ...o, s: 0 }); sp.say(text); return sp;
    },

    // a clay lamp: set .lit to a spring or a number, then call .flicker(t)
    lamp: (o = {}) => {
      const g = k.group(o), size = o.size || 1; g.scale.setScalar(size);
      k.lathe([[0, 0], [0.16, 0], [0.3, 0.12], [0.36, 0.24], [0.3, 0.24], [0.2, 0.14], [0, 0.12]], C.clay, { p: g });
      const f = k.mesh(geo('flame', () => new T.LatheGeometry([[0, 0], [0.1, 0.08], [0.115, 0.17], [0.07, 0.32], [0, 0.48]].map(p => new T.Vector2(...p)), 14)), '#ffd28a', { p: g, y: 0.17, glow: 1 });
      const h = new T.Sprite(new T.SpriteMaterial({ map: halo(), color: C.amber, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.position.y = 0.4; g.add(h);
      const seed = Math.random() * 9;
      g.lit = k.spring(o.on ? 1 : 0, 5);
      g.flicker = t => { const l = g.lit.x, w = Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 13.7 + seed * 2) * 0.5; f.visible = h.visible = l > 0.02; f.scale.set(l * (1 - w * 0.07), l * (1 + w * 0.13), l * (1 - w * 0.07)); f.rotation.z = w * 0.09; h.scale.setScalar(l * (2.1 + w * 0.16)); h.material.opacity = l * 0.55; };
      return g;
    },
    glow: (c, s, o = {}) => { const h = new T.Sprite(new T.SpriteMaterial({ map: halo(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o.a ?? 0.5 })); place(h, o); h.scale.setScalar(s); return h; },

    tree: (h = 2, o = {}) => { const g = k.group(o), c = [C.leaf, C.leaf2, C.leaf3], i = o.i || 0; k.cyl(0.07, 0.11, h * 0.5, C.bark, { p: g }); [[0, 0.62, 0, 0.36], [0.24, 0.5, 0.1, 0.26], [-0.22, 0.54, -0.12, 0.27], [0.04, 0.86, 0.02, 0.25]].forEach(([x, y, z, r], j) => { const b = k.ball(1, c[(i + j) % 3], { p: g, x: x * h * 0.62, y: y * h, z: z * h * 0.7 }); b.scale.set(r * h, r * h * 0.82, r * h); }); g.sway = t => { g.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.025; g.rotation.x = Math.cos(t * 0.7 + i) * 0.018; }; return g; },
    palm: (h = 3, o = {}) => {
      const g = k.group(o), i = o.i || 0, bend = 0.16 * h; k.tube([[0, 0, 0], [bend * 0.25, h * 0.45, 0], [bend, h, 0]], 0.075, C.wood, { p: g, n: 16 });
      const top = k.group({ p: g, x: bend, y: h }), n = o.areca ? 6 : 9;
      const leaf = geo('leaf', () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.6, 0.26, 1.6, 0); s.quadraticCurveTo(0.6, -0.26, 0, 0); const q = new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2), a = q.attributes.position; for (let j = 0; j < a.count; j++) { const x = a.getX(j); a.setY(j, a.getY(j) + 0.42 * Math.sin(x * 1.5) - 0.3 * x * x - Math.abs(a.getZ(j)) * 0.5); } q.computeVertexNormals(); return q; });
      for (let j = 0; j < n; j++) k.mesh(leaf, [C.leaf, C.leaf2, C.leaf3][j % 3], { p: top, ry: j * Math.PI * 2 / n + i, s: (o.areca ? 0.55 : 0.8) * Math.sqrt(h / 3) });
      if (!o.areca) [0, 2, 4].forEach(a => k.ball(0.1, C.gold, { p: top, x: Math.cos(a) * 0.14, y: -0.12, z: Math.sin(a) * 0.14 }));
      g.sway = t => { top.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.07; top.rotation.x = Math.cos(t * 0.8 + i) * 0.05; }; return g;
    },
    // a simple jointed person, about 1.7 tall
    person: (o = {}) => {
      const g = k.group(o), skin = o.skin || '#9b6a4a', top = o.top || C.cream, low = o.low || C.white, j = { g };
      j.hip = k.group({ p: g, y: 0.78 }); j.body = k.group({ p: j.hip });
      k.cyl(0.19, 0.23, 0.52, top, { p: j.body }); k.ball(0.19, top, { p: j.body, y: 0.52 }); j.head = k.group({ p: j.body, y: 0.72 }); k.ball(0.17, skin, { p: j.head, y: 0.1 }); if (!o.bald) k.ball(0.175, '#241d1b', { p: j.head, y: 0.14, z: -0.03 });
      const limb = (p, x, y, c, l, r) => { const a = k.group({ p, x, y }); k.cyl(r, r * 0.85, l, c, { p: a, y: -l }); k.ball(r, c, { p: a }); k.ball(r * 0.95, skin, { p: a, y: -l }); return a; };
      j.armL = limb(j.body, -0.25, 0.5, o.sleeve || top, 0.5, 0.07); j.armR = limb(j.body, 0.25, 0.5, o.sleeve || top, 0.5, 0.07); j.legL = limb(j.hip, -0.11, 0.02, low, 0.74, 0.1); j.legR = limb(j.hip, 0.11, 0.02, low, 0.74, 0.1);
      return j;
    },
    walk: (j, t, a = 0.5) => { j.legL.rotation.x = Math.sin(t) * a; j.legR.rotation.x = -Math.sin(t) * a; j.armL.rotation.x = -Math.sin(t) * a * 0.8; j.armR.rotation.x = Math.sin(t) * a * 0.8; j.hip.position.y = 0.78 + Math.abs(Math.cos(t)) * 0.03; },
    // marigolds strung along a curve
    garland: (pts, n = 24, r = 0.1, o = {}) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), o.closed), g = k.group(o), b = c.getSpacedPoints(n).map((q, i) => k.ball(r, i % 4 === 3 ? C.flash : '#ffc23d', { p: g, x: q.x, y: q.y, z: q.z })); g.show = x => b.forEach((m, i) => { const v = Math.max(0, Math.min(1, x * (n + 6) / 6 - i / 6)); m.scale.setScalar(Math.max(0.001, v)); m.visible = v > 0.01; }); return g; },
    // many copies of one shape: f(i) returns [x, y, z, scale, colour, scaleY]
    many: (g, n, c, f, o = {}) => { const m = new T.InstancedMesh(g, mat(c, o.glow, o.clear), n), d = new T.Object3D(), col = new T.Color(); m.castShadow = !o.glow && !o.flat; m.receiveShadow = true; m.frustumCulled = false; m.fill = q => { for (let i = 0; i < n; i++) { const [x, y, z, s = 1, cc, sy = 1, ry = 0] = q(i); d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.set(s, s * sy, s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (cc) m.setColorAt(i, col.set(cc)); } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; m.fill(f); return place(m, o); },
    rain: (n = 170, w = 9, h = 7, o = {}) => {
      const a = new Float32Array(n * 6), at = Array.from({ length: n }, () => [(Math.random() - 0.5) * w, Math.random() * h, (Math.random() - 0.5) * w, 7 + Math.random() * 4]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); const buf = g.attributes.position;
      const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#a9c4da', transparent: true, opacity: 0.55 })); l.frustumCulled = false; place(l, o);
      l.amount = k.spring(o.on === false ? 0 : 1, 3);
      l.fall = dt => { const e = l.amount.x; l.visible = e > 0.02; l.material.opacity = 0.55 * e; at.forEach((p, i) => { p[1] -= p[3] * dt; if (p[1] < 0) p[1] += h; buf.setXYZ(i * 2, p[0], p[1], p[2]); buf.setXYZ(i * 2 + 1, p[0] + 0.02, p[1] + 0.34, p[2]); }); buf.needsUpdate = true; };
      l.fall(0); return l;
    },
    // dots that travel along a path of points; .run(t) moves them, .a is how visible they are
    flow: (pts, n = 5, c = C.amber, o = {}) => { const q = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', o.tight ?? 0.05), g = k.group(o), b = Array.from({ length: n }, () => k.ball(o.r || 0.12, c, { p: g, glow: 0.9 })); if (o.line !== false) k.mesh(new T.TubeGeometry(q, 60, 0.035, 6), o.wire || C.edge, { p: g, flat: 1 }); g.a = k.spring(1, 5); g.run = t => { g.visible = g.a.x > 0.02; b.forEach((m, i) => { const u = ((t * (o.speed || 0.22) + i / n) % 1 + 1) % 1; m.position.copy(q.getPointAt(u)); m.scale.setScalar(Math.max(0.001, g.a.x * Math.min(1, u * 12, (1 - u) * 12))); }); }; return g; },
  };
  let haloT; const halo = () => { if (haloT) return haloT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.25, '#ffffff77'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return haloT = new T.CanvasTexture(c); };
  return k;
}

// ---- sound, made in the browser and only ever started by a tap ----
let ac;
const audio = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
const noise = a => { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; return s; };
export const drum = (hi = false, v = 0.7) => { try { const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(hi ? 420 : 210, t); o.frequency.exponentialRampToValueAtTime(hi ? 210 : 82, t + 0.09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (hi ? 0.13 : 0.3)); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.32); const n = noise(a), f = a.createBiquadFilter(), h = a.createGain(); f.type = 'highpass'; f.frequency.value = hi ? 2600 : 1100; h.gain.setValueAtTime(v * 0.4, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.05); n.connect(f).connect(h).connect(a.destination); n.start(t); n.stop(t + 0.07); } catch { /* no audio here */ } };
// a steady sound that can be switched on and off: 'rain' or 'hum'
export const steady = kind => { let out; return { on: false, set(on) { this.on = on; try { const a = audio(); if (!out) { out = a.createGain(); out.gain.value = 0; out.connect(a.destination); if (kind === 'rain') { const n = noise(a), f = a.createBiquadFilter(); n.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.4; n.connect(f).connect(out); n.start(); } else [[58, 0.5], [116, 0.32], [174, 0.1]].forEach(([q, v]) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = q; g.gain.value = v; o.connect(g).connect(out); o.start(); }); } out.gain.setTargetAtTime(on ? (kind === 'rain' ? 0.13 : 0.16) : 0, a.currentTime, 0.25); } catch { /* no audio here */ } } }; };
