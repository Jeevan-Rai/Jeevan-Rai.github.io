// Terminal and GitHub numbers. Scenes and scroll motion live in scenes.js and reveal.js.
const $ = id => document.getElementById(id);

// terminal
const out = $('out');
if (out) {
  const says = {
    whoami: 'Jeevan P Rai. Systems engineer and platform builder.\nFull-stack and DevOps at Adroitx, working from India.',
    projects: 'Vastavik, fetch_pages, Yantra, VerifyCall, KVG exam portal\nOpen a page with: open projects',
    lab: 'Proxmox, Docker, OpenWrt on a Raspberry Pi 4, WireGuard,\nPi-hole with unbound, Gitea, Nginx, TrueNAS.\nFive separate networks. Admin over VPN only.',
    status: 'Vastavik      active development\nYantra        active development\nVerifyCall    active development\nfetch_pages   published',
    help: 'whoami, projects, lab, status, clear\nopen projects, open lab, open writing, open metal',
  };
  const pages = { projects: '/projects/', lab: '/lab/', writing: '/blog/', metal: '/metal/', photography: '/photography/' };
  const say = raw => {
    const c = raw.trim().toLowerCase();
    if (!c) return;
    if (c === 'clear') { out.textContent = ''; return; }
    const b = document.createElement('b'), to = c.startsWith('open ') && pages[c.slice(5)];
    b.textContent = `$ ${c}\n`;
    out.append(b, `${to ? `Opening ${c.slice(5)}` : says[c] || `No command called ${c.slice(0, 30)}. Type help to see the list.`}\n`);
    out.scrollTop = out.scrollHeight;
    if (to) location.href = to;
  };
  $('cmd').addEventListener('keydown', e => { if (e.key === 'Enter') { say(e.target.value); e.target.value = ''; } });
  document.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) say(b.textContent); });
}

// GitHub numbers: the page ships with known values and refreshes them when GitHub answers
if (document.querySelector('[data-gh]')) (async () => {
  try {
    const u = await (await fetch('https://api.github.com/users/Jeevan-Rai')).json();
    if (u.public_repos) document.querySelector('[data-gh=repos]').textContent = u.public_repos;
    const r = await (await fetch('https://api.github.com/repos/Jeevan-Rai/fetch_pages')).json();
    if (r.stargazers_count) document.querySelector('[data-gh=stars]').textContent = r.stargazers_count;
  } catch { /* keep the values already on the page */ }
})();
