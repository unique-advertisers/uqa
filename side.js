/* Side menu, shared by every page. Change the links here once and all pages follow. */
{
  const I = { // icons, 24 x 24, drawn with one line weight
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/>', people: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-4 2.8-6 6.500-6s6.500 2 6.500 6M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.600c2.300.7 3.500 2.500 3.500 5.400"/>',
    face: '<path d="M5 9 4 3.500 9 6h6l5-2.500L19 9v5a7 7 0 0 1-14 0z"/><path d="M9.500 11.500v.2M14.500 11.500v.2M10.500 16h3"/>', chart: '<path d="M4 20V4M4 20h16M8.500 16v-4M13 16V8M17.500 16v-6"/>', ask: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 16.600v.2"/>', phone: '<path d="M5 4h4l1.500 5L8 10.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>',
    brush: '<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>', walk: '<circle cx="12.500" cy="4.500" r="2"/><path d="M12 9v5l3 6M12 14l-3 6M12 9l-4 3M12 9l4 3"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6.500L20.500 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    dot: '<circle cx="12" cy="12" r="2.500"/>', id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.5-1.500 1.500-2 3-2s2.500.5 3 2M14.500 10h4M14.500 14h4"/>', horn: '<path d="M4 10v4h3l8 4V6l-8 4zM18.500 9.500a4 4 0 0 1 0 5M8 14l1.500 5"/>', four: '<rect x="4" y="4" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"/>',
    gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7.500 5.500 8.500 4.300 9.500 3 12 4 12 7c0-3 2.500-4 3.500-2.700C16.500 5.500 15 7 12 7z"/>', star: '<path d="m12 4 2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700L7 19l1.100-5.500L4 9.700 9.600 9z"/>', steps: '<path d="M4 19h5v-5h5V9h6"/>', leaf: '<path d="M5 19C5 9 11 5 20 5c0 9-4 14-11 14-1.500 0-3-.5-4-1.500M5 19c2-4 5-7 9-9"/>',
    shop: '<path d="M5 11v9h14v-9M3.500 9 5 4h14l1.500 5a2.800 2.800 0 0 1-5.600 0 2.900 2.900 0 0 1-5.800 0 2.800 2.800 0 0 1-5.600 0zM10 20v-5h4v5"/>', rocket: '<path d="M9 15c0-6 3-10 9.500-10.500C18 11 15 14.500 9 15zM9 15l-3-1 2.500-4M9 15l1 3 4-2.500M5 19l2-2"/>', code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.500 5.500l-3 13"/>', city: '<path d="M4 20V8h6v12M10 20V4h9v16M3 20h18M7 11.500v.1M7 15v.1M13 8v.1M16 8v.1M13 12v.1M16 12v.1M13 16v.1M16 16v.1"/>'
  };
  /* Login lives on Cloudflare, because GitHub can only show pages */
  const CLOUD = 'https://uqa.uqa-chat.workers.dev', here = location.origin === CLOUD, LOGIN = here ? 'account.html' : CLOUD + '/account', SIGNUP = LOGIN + '#signup', PRIVACY = here ? 'privacy.html' : CLOUD + '/privacy';
  /* The Kukur avatar of a logged-in visitor: a number from 0 to 24 (5 outfits x 5 colours), kept for 30 days like the login itself. It is only a label, not a key */
  const avatar = () => { try { const m = JSON.parse(localStorage.getItem('uqa-me')); return m && typeof m.l === 'string' && Date.now() - m.t < 30 * 864e5 && m.l ? (/^\d+$/.test(m.l) ? +m.l : m.l.codePointAt(0)) % 25 : -1; } catch { return -1; } }, me = avatar(), known = me >= 0;
  addEventListener('pageshow', e => { if (e.persisted && avatar() !== me) location.reload(); }); // coming back with the Back button after logging in or out
  const LIST = [
    ['Home', 'index.html', 'home'],
    ['About UQA', 'about', [['What we are', 'index.html#are', 'id'], ['What we do', 'index.html#do', 'horn'], ['Our 4 ad channels', 'index.html#channels', 'four'], ['What we give you', 'index.html#give', 'gift'], ['Why choose UQA', 'index.html#why', 'star'], ['How it works', 'index.html#how', 'steps'], ['Paper and cloth ads', 'index.html#eco', 'leaf']]],
    ['Who we help', 'people', [['All business sizes', 'who-we-help.html', 'people'], ['Local shops', 'who-we-help.html#shops', 'shop'], ['Startups', 'who-we-help.html#startups', 'rocket'], ['IT firms', 'who-we-help.html#it', 'code'], ['Big companies', 'who-we-help.html#big', 'city']]],
    ['Avatars', 'face', [['Create your own avatar', 'index.html#create', 'brush'], ['Dress Kukur', 'index.html#avatars', 'face'], ['Avatars in the street', 'index.html#street', 'walk']]],
    ['My advertisement', 'report.html', 'chart'], ['Questions', 'questions.html', 'ask'], ['Contact', 'index.html#contact-us', 'phone'], ...(known ? [['My account', LOGIN, 'id']] : [['Log in', LOGIN, 'id'], ['Sign up free', SIGNUP, 'star']])
  ];
  const page = location.pathname.split('/').pop().replace(/(\.html)?$/, '.html').replace(/^\.html$/, 'index.html'), root = document.documentElement, btn = document.getElementById('menuBtn');
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const link = ([t, h, i]) => { const [p, id] = h.split('#'); return `<a href="${p === page ? (id ? '#' + id : p === 'index.html' ? '#top' : p) : h}" data-page="${p}" data-id="${id || ''}">${svg(i)}<span>${t}</span></a>`; };
  const d = document.createElement('dialog'); d.id = 'side'; d.setAttribute('aria-label', 'Menu');
  d.innerHTML = `<div class="bar"><button type="button" class="bars" aria-label="Close menu"><i></i><i></i><i></i></button><b>UQA</b></div><nav aria-label="Side menu">${LIST.map(x => Array.isArray(x[2])
    ? `<div class="fam"><button type="button" aria-expanded="false">${svg(x[1])}<span>${x[0]}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="fold"><div>${x[2].map(link).join('')}</div></div></div>` : link(x)).join('')}</nav><a class="btn" href="${page === 'index.html' ? '' : 'index.html'}#estimate">Estimate a campaign</a>`;
  document.body.append(d);

  /* Small screens: the header links sit in a row under the logo, next to the three-line menu */
  const row = document.createElement('nav'); row.className = 'row2'; row.setAttribute('aria-label', 'Main links');
  row.innerHTML = [['Home', 'index.html'], ['About UQA', 'index.html#what'], ['Who we help', 'who-we-help.html'], ['Avatars', 'index.html#avatars'], ['My advertisement', 'report.html'], ['Questions', 'questions.html'], ['Contact', 'index.html#contact-us']].map(([t, h]) => { const [p, id] = h.split('#'), same = p === page; return `<a href="${same ? '#' + (id || (p === 'index.html' ? 'top' : 'main')) : h}"${same && !id ? ' aria-current="page"' : ''}>${t}</a>`; }).join('');
  document.querySelector('header').append(row);

  /* Small icons on the links at the bottom of every page */
  { const f = document.querySelector('footer .links') || document.querySelector('footer .small'); if (f && !f.querySelector('a[href^="account"]')) for (const [t, h] of [[known ? 'My account' : 'Log in', LOGIN], ['Privacy', PRIVACY]]) { const a = document.createElement('a'); a.href = h; a.textContent = t; f.append(' ', a); } }
  const FOOT = { 'index.html': 'home', 'who-we-help.html': 'people', 'report.html': 'chart', 'questions.html': 'ask', 'account.html': 'id', 'privacy.html': 'lock' };
  document.querySelectorAll('footer a').forEach(a => { const h = a.getAttribute('href'), n = h.startsWith('tel:') ? 'phone' : h.startsWith('mailto:') ? 'mail' : FOOT[h] || (h === LOGIN ? 'id' : h === PRIVACY ? 'lock' : ''); if (n) { a.classList.add('ico'); a.insertAdjacentHTML('afterbegin', svg(n)); } });

  /* Log in and Sign up in the header, or the visitor's own Kukur once they are logged in */
  if (page !== 'account.html') {
    const make = (t, h, c) => { const a = document.createElement('a'); a.className = c; a.href = h; a.textContent = t; return a; }, b = document.querySelector('header > .btn') || row;
    if (known) { const a = make('', LOGIN, 'me c' + Math.floor(me / 5)), i = new Image(38, 38); i.src = `kukur/me${me % 5}.webp`; i.alt = ''; a.append(i); a.title = 'My account'; a.setAttribute('aria-label', 'My account'); b.before(a); } else b.before(make('Log in', LOGIN, 'login'), make('Sign up', SIGNUP, 'login signup'));
  }
  { const on = row.querySelector('[aria-current]'); if (on) row.scrollLeft = on.offsetLeft - 16; }

  const quick = matchMedia('(prefers-reduced-motion:reduce)');
  const fold = (g, open) => { g.classList.toggle('shown', open); g.firstElementChild.setAttribute('aria-expanded', open); g.lastElementChild.inert = !open; };
  const groups = [...d.querySelectorAll('.fam')]; groups.forEach(g => { fold(g, false); g.firstElementChild.onclick = () => fold(g, !g.classList.contains('shown')); });

  /* Mark where the visitor is now: the section on screen, or the page itself */
  const mark = () => {
    const here = [...d.querySelectorAll('nav a')].filter(a => a.dataset.page === page); let best = here.find(a => !a.dataset.id), y = -Infinity;
    if (scrollY > 200) for (const a of here) { const e = a.dataset.id && document.getElementById(a.dataset.id), t = e && e.getBoundingClientRect().top; if (e && t < innerHeight * .45 && t > y + 2) { y = t; best = a; } }
    d.querySelectorAll('.on').forEach(a => { a.classList.remove('on'); a.removeAttribute('aria-current'); });
    if (best) { best.classList.add('on'); best.setAttribute('aria-current', best.dataset.id ? 'location' : 'page'); const g = best.closest('.fam'); if (g) fold(g, true); }
  };
  let timer;
  const open = () => { clearTimeout(timer); mark(); if (!d.open) d.showModal ? d.showModal() : d.setAttribute('open', ''); const bar = innerWidth - root.clientWidth; root.classList.add('menu'); if (bar) root.style.paddingRight = bar + 'px'; btn.setAttribute('aria-expanded', true); d.getBoundingClientRect(); d.classList.add('in'); };
  const close = () => { d.classList.remove('in'); root.classList.remove('menu'); root.style.paddingRight = ''; btn.setAttribute('aria-expanded', false); clearTimeout(timer); timer = setTimeout(() => d.close ? d.close() : d.removeAttribute('open'), quick.matches ? 0 : 260); };
  btn.onclick = open; d.querySelector('.bars').onclick = close;
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('a')) close(); });
  let x0 = null, y0; d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (x0 !== null && x0 - t.clientX > 60 && Math.abs(t.clientY - y0) < 50) close(); x0 = null; }); // swipe left to close
}
