// Search palette (Cmd or Ctrl + K). On phones it is also the menu.
let dlg, input, list, side, items = [], shown = [], cur = 0, from;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const build = async () => {
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/assets/css/palette.css';
  const ready = new Promise(r => { css.onload = css.onerror = r; });
  document.head.append(css);
  dlg = document.createElement('dialog');
  dlg.className = 'pal'; dlg.setAttribute('aria-label', 'Search the site');
  dlg.innerHTML = `<div class="pal-q"><input type="text" role="combobox" aria-expanded="true" aria-controls="pal-l" aria-autocomplete="list" aria-label="Search pages, projects and essays" placeholder="Find a page, project or essay" autocomplete="off" spellcheck="false"><button type="button">Close</button></div><div class="pal-b"><div class="pal-l" id="pal-l" role="listbox" aria-label="Results"></div><div class="pal-p" aria-hidden="true"></div></div><div class="pal-f">Arrow keys to move, Enter to open. Anywhere on the site: j and k jump between sections, g then p, l, w or m opens Projects, Lab, Writing or To the Metal.</div>`;
  document.body.append(dlg);
  input = dlg.querySelector('input'); list = dlg.querySelector('.pal-l'); side = dlg.querySelector('.pal-p');
  try { items = await (await fetch('/assets/search.json')).json(); } catch { items = [{ g: 'Pages', t: 'Home', u: '/', d: '' }, { g: 'Pages', t: 'Writing', u: '/blog/', d: '' }]; }
  items.push({ g: 'Settings', t: 'Pause or play motion', a: 'motion', d: 'Turns every animation on the site off or on. The choice is remembered.' });
  input.addEventListener('input', draw);
  dlg.querySelector('button').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => from?.focus?.());
  list.addEventListener('pointermove', e => { const o = e.target.closest('[role=option]'); if (o && +o.dataset.i !== cur) { cur = +o.dataset.i; pick(false); } });
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) act(shown[+o.dataset.i], e); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; pick(true); } }
    if (e.key === 'Enter' && e.target === input && shown[cur]) { e.preventDefault(); act(shown[cur]); }
  });
  await ready;
};
const act = async (it, e) => {
  if (it.a === 'motion') { e?.preventDefault(); const m = await import('./core.js'); m.setMotion(!m.motion.run); dlg.close(); return; }
  if (!e) { if (/^https/.test(it.u)) open_(it.u); else { dlg.close(); location.href = it.u; } } else dlg.close();
};
const open_ = u => window.open(u, '_blank', 'noopener');
const draw = () => {
  const q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const score = it => { const t = it.t.toLowerCase(), all = `${t} ${it.g} ${it.d || ''} ${it.k || ''}`.toLowerCase(); return q.every(w => all.includes(w)) ? q.reduce((n, w) => n + (t.startsWith(w) ? 3 : t.includes(w) ? 2 : 1), 1) : 0; };
  shown = items.filter(it => !q.length || score(it));
  const groups = [...new Set(shown.map(i => i.g))];
  if (q.length) groups.sort((a, b) => Math.max(...shown.filter(i => i.g === b).map(score)) - Math.max(...shown.filter(i => i.g === a).map(score)));
  shown = groups.flatMap(g => shown.filter(i => i.g === g).sort((a, b) => (q.length ? score(b) - score(a) : 0)));
  let last = '';
  list.innerHTML = shown.map((it, i) => {
    const h = it.g !== last ? `<h2 role="presentation">${esc(it.g)}</h2>` : ''; last = it.g;
    const ext = /^https/.test(it.u || '') ? ' target="_blank" rel="noopener"' : '';
    return `${h}<${it.u ? `a href="${esc(it.u)}"${ext}` : 'button type="button"'} role="option" tabindex="-1" id="pal-${i}" data-i="${i}"><span>${esc(it.t)}</span>${it.s ? `<small>${esc(it.s)}</small>` : ''}</${it.u ? 'a' : 'button'}>`;
  }).join('') || '<p class="pal-e">Nothing matches. Try a project name, a festival or a tool.</p>';
  cur = 0; pick(true);
};
const pick = scroll => {
  list.querySelectorAll('[role=option]').forEach((o, i) => o.setAttribute('aria-selected', i === cur));
  const it = shown[cur], o = document.getElementById(`pal-${cur}`);
  if (!it) { input.removeAttribute('aria-activedescendant'); side.innerHTML = ''; return; }
  input.setAttribute('aria-activedescendant', o.id);
  if (scroll) o.scrollIntoView({ block: 'nearest' });
  side.innerHTML = `${it.i ? `<img src="${esc(it.i)}" alt="" width="290" height="180">` : ''}<b>${esc(it.t)}</b><p>${esc(it.d || '')}</p>`;
};
export const open = async () => {
  if (!dlg) await build();
  if (dlg.open) return;
  from = document.activeElement; input.value = ''; dlg.showModal(); draw(); list.scrollTop = 0; input.focus();
};
