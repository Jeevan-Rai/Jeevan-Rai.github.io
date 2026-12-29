// The 3D world beside an essay. tools/build.mjs writes the empty boxes into each page:
//   <div class="world" data-scene="world" data-world="buguri"></div>   and, inside the text,   <div class="world-slot" data-step="1"></div>
// Wide screens keep one large stage beside the text and change it as you read. Tablets and phones move the same stage into the chapter you are at.
// A world is assets/js/worlds/<name>.js:  export default k => ({ steps: [{ say, act, view }], set(step), act(step), tap(name, step), tick(t, dt, step) })
import { motion } from './core.js';

const rest = () => new Promise(go => setTimeout(go)); // lets the page answer a tap or scroll between the heavy parts of starting up
const ready = () => new Promise(go => { const idle = () => (window.requestIdleCallback || setTimeout)(go, { timeout: 900 }); document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true }); });
const h = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

export default async function stage(root) {
  await ready();
  const slots = [root, ...document.querySelectorAll('.world-slot')], wide = matchMedia('(min-width: 1180px)');
  let gl, T, k, world, scene, cam, sun;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL'); // before downloading anything
    const [m, w] = await Promise.all([import('./kit3d.js'), import(`./worlds/${root.dataset.world}.js`)]);
    T = m.T; gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    scene = new T.Scene(); k = m.kit(scene); if (document.fonts?.load) await Promise.all([document.fonts.load("600 44px 'Red Hat Text'"), document.fonts.load("600 44px 'Red Hat Mono'")]).catch(() => {});
    await rest(); world = w.default(k); await rest();
  } catch (e) { // no WebGL: the flat pop-up scene takes its place
    console.info('3D is not available here, showing the flat scene.', e?.message);
    slots.slice(1).forEach(s => s.remove());
    root.innerHTML = `<svg viewBox="0 0 520 270" data-pop="${root.dataset.pop || 'pen'}" aria-hidden="true"></svg>`;
    root.classList.add('flat'); (await import('./popups.js')).default(root.firstChild); return;
  }
  // ---- light and camera ----
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  scene.add(new T.HemisphereLight('#dfe8f5', '#3a3431', 1.75));
  sun = new T.DirectionalLight('#ffe9cc', 2.3); sun.position.set(6, 11, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); scene.add(sun);
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80); world.light?.(scene, sun);
  cam.position.set(12, 14, 16); cam.lookAt(0, 1, 0); await gl.compileAsync?.(scene, cam).catch(() => {}); await rest();
  const cv = gl.domElement; cv.setAttribute('aria-hidden', 'true');
  const yaw = k.spring(0.72, 5), pitch = k.spring(0.56, 5), zoom = k.spring(1, 3.4), lift = k.spring(1, 3.4), side = k.spring(0, 3.4); let turn = 0, tilt = 0;
  // ---- one frame for each box ----
  const last = world.steps.length - 1;
  const ui = slots.map((s, i) => {
    const step = Math.min(last, i), view = h('div', 'w-view'), bar = h('div', 'w-bar'), say = h('p', 'w-say'), row = h('div', 'w-row'), act = Object.assign(h('button', 'w-act'), { hidden: true }), pause = h('button', 'w-pause', motion.run ? 'Pause motion' : 'Play motion');
    act.type = pause.type = 'button'; pause.dataset.motion = ''; say.setAttribute('aria-live', 'polite'); row.append(act, pause); bar.append(say, row); s.append(view, bar); s.setAttribute('role', 'group'); s.setAttribute('aria-label', '3D scene for this part of the essay');
    act.addEventListener('click', () => { go(live, true); world.act?.(cur, k); after(); });
    return { s, step, view, say, act };
  });
  ui[0].view.append(h('span', 'w-hint', matchMedia('(pointer: coarse)').matches ? 'Swipe sideways to turn it' : 'Drag to turn it'));
  let cur = -1, live = -1, t = 0, prev = 0, raf = 0, on = false, dirty = true;
  const words = u => { const s = world.steps[cur], a = typeof s.say === 'function' ? s.say() : s.say, b = typeof s.act === 'function' ? s.act() : s.act; if (u.say.textContent !== a) u.say.textContent = a; u.act.hidden = !b; if (b && u.act.textContent !== b) u.act.textContent = b; };
  const set = n => { if (n === cur) return; cur = n; world.set?.(n, k); const v = world.steps[n].view || {}; yaw.to(v.yaw ?? 0.72); pitch.to(v.pitch ?? 0.56); zoom.to(v.zoom ?? 1); lift.to(v.y ?? 1); side.to(v.x ?? 0); turn = tilt = 0; };
  const size = u => { const w = u.view.clientWidth, H = u.view.clientHeight; if (!w || (cv.w === w && cv.h === H)) return; cv.w = w; cv.h = H; gl.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 2)); gl.setSize(w, H, false); };
  let low = false, slow = 0, seen = 0;
  const draw = dt => {
    t += dt; world.tick?.(t, dt, cur, k);
    const w = cv.w / cv.h, half = 5.3 / zoom.x * Math.max(1, 1.2 / w), a = yaw.x + turn + (motion.run ? Math.sin(t * 0.35) * 0.07 : 0), b = Math.max(0.08, Math.min(1.45, pitch.x + tilt));
    cam.left = -half * w; cam.right = half * w; cam.top = half; cam.bottom = -half; cam.updateProjectionMatrix();
    const cx = side.x * Math.cos(a), cz = -side.x * Math.sin(a); cam.position.set(cx + Math.sin(a) * Math.cos(b) * 30, lift.x + Math.sin(b) * 30, cz + Math.cos(a) * Math.cos(b) * 30); cam.lookAt(cx, lift.x, cz);
    gl.render(scene, cam);
  };
  // a still picture stays behind in a box when the live stage moves on
  const still = u => { const c = u.pic ??= u.view.appendChild(h('canvas', 'w-still')); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); };
  const go = (i, force) => {
    if (i < 0) return; const u = ui[i];
    if (i !== live) { if (live >= 0 && ui[live].view.contains(cv)) { draw(0); still(ui[live]); } live = i; u.view.prepend(cv); size(u); }
    if (!wide.matches || force === undefined) set(wide.matches ? stepAt() : u.step); words(u); wake();
  };
  const stepAt = () => { let n = 0; ui.forEach((u, i) => { if (i && u.s.nextElementSibling && u.s.nextElementSibling.getBoundingClientRect().top < innerHeight * 0.55) n = u.step; }); return n; };
  const pick = () => {
    if (wide.matches) { if (live !== 0) go(0); const n = stepAt(); if (n !== cur) { set(n); words(ui[0]); wake(); } on = root.getBoundingClientRect().bottom > 0; if (on) wake(); return; }
    let best = -1, d = 1e9; ui.forEach((u, i) => { const r = u.view.getBoundingClientRect(), near = r.bottom > -80 && r.top < innerHeight + 500; if (!near) return; const m = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2); if (m < d) { d = m; best = i; } });
    on = false; if (best >= 0) { if (best !== live) go(best); const r = ui[best].view.getBoundingClientRect(); on = r.bottom > 0 && r.top < innerHeight; if (on) wake(); }
  };
  const after = () => { if (!motion.run) k.settle(); words(ui[live]); wake(); };
  const frame = now => {
    raf = 0; const raw = Math.min(0.25, (now - prev) / 1000), dt = Math.min(0.05, raw); prev = now;
    if (document.hidden || live < 0) return;
    if (motion.run) k.glide(dt); else k.settle();
    size(ui[live]); draw(motion.run ? dt : 0); dirty = false; if (typeof world.steps[cur].say === 'function' || typeof world.steps[cur].act === 'function') words(ui[live]);
    // if this device can't keep up, lower the resolution once
    if (motion.run && !low && seen++ > 20 && seen < 140) { if (raw > 0.03) slow++; if (slow > 45) { low = true; cv.w = 0; gl.shadowMap.autoUpdate = false; } }
    if (on && (motion.run || dirty)) raf = requestAnimationFrame(frame);
  };
  const wake = () => { dirty = true; if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  // ---- hands ----
  const ray = new T.Raycaster(), at = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray; };
  let hold = null;
  cv.addEventListener('pointerdown', e => { hold = { x: e.clientX, y: e.clientY, far: 0 }; if (world.draw?.(at(e), 'start', cur)) hold.pen = true; try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
  cv.addEventListener('pointermove', e => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.x = e.clientX; hold.y = e.clientY; hold.far += Math.abs(dx) + Math.abs(dy); if (hold.pen) world.draw(at(e), 'move', cur); else { turn -= dx * 0.009; if (e.pointerType === 'mouse') tilt += dy * 0.006; tilt = Math.max(-0.5, Math.min(0.85, tilt)); } wake(); });
  const end = e => { const q = hold; hold = null; if (!q || q.pen || q.far > 7 || e.type === 'pointercancel') return; const hit = at(e).intersectObjects(k.taps.filter(n => n.visible), true)[0]; let n = hit?.object, id = hit?.instanceId; while (n && !n.userData.tap) n = n.parent; if (n && world.tap) world.tap(n.userData.tap, cur, id); else world.act?.(cur, k); after(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; });
  cv.addEventListener('webglcontextrestored', () => { cv.w = 0; pick(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-motion]')) setTimeout(wake); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pick(); });
  let q = 0; const soon = () => { q ||= requestAnimationFrame(() => { q = 0; pick(); }); };
  addEventListener('scroll', soon, { passive: true }); new ResizeObserver(() => { cv.w = 0; soon(); wake(); }).observe(root); wide.addEventListener('change', () => { live = -1; cv.w = 0; ui.forEach(u => { u.pic?.remove(); u.pic = null; }); pick(); });
  world.wake = wake; pick(); if (live < 0) { size(ui[0]); }
  document.documentElement.classList.add('world-on');
}
