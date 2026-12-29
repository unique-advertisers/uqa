// Add your public contact details here. Leave blank to hide the button.
const CONTACT = { whatsapp: '', phone: '+917518987201', email: 'uniquequalityadvertisers@gmail.com' }; // whatsapp: country code and number, digits only
const CHAT_URL = 'https://uqa-kukur.uqa-chat.workers.dev/'; // Kukur's free AI chat server; blank uses prepared answers only
{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* Bark: one real Shih Tzu bark, "Tiny Dog Bark" by qubodup, freesound.org/s/813120 (Creative Commons 0). Loaded the first time it is needed. */
let ac, sound = false, clip, busy = false, lastBark = -1e9;
const woof = async loud => {
  if (busy || (!loud && performance.now() - lastBark < 15000)) return; // never cut a bark off; on his own he waits 15 seconds
  busy = true; lastBark = performance.now(); setTimeout(() => { busy = false; }, loud ? 1100 : 600);
  ac ??= new (window.AudioContext || webkitAudioContext)(); const ready = ac.resume();
  clip ??= fetch('kukur/bark.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)));
  const b = await clip; await ready;
  const g = ac.createGain(), t = ac.currentTime + .05; g.gain.value = loud ? .5 : .25; g.connect(ac.destination); // .05: a moment for the speaker to wake, so the start is not clipped
  for (const wait of loud ? [0, .6] : [0]) { const n = ac.createBufferSource(); n.buffer = b; n.connect(g); n.start(t + wait); } // a tap gives two unhurried barks
};
const W = $('walker'); let barkT;
const bark = loud => {
  W.classList.add('bark'); clearTimeout(barkT); barkT = setTimeout(() => W.classList.remove('bark'), 900);
  dispatchEvent(new Event('kukur-bark')); $('burst')?.classList.add('on'); setTimeout(() => $('burst')?.classList.remove('on'), 650);
  if (loud || sound) woof(loud).catch(() => { clip = null; });
};
addEventListener('kukur-caught', () => bark(false));
for (const id of ['walker', 'heroBark', 'hero3d', 'studio']) $(id)?.addEventListener('click', () => bark(true));
if ($('sound')) $('sound').onclick = e => { sound = !sound; e.target.setAttribute('aria-pressed', sound); e.target.textContent = 'Bark sound: ' + (sound ? 'on' : 'off'); if (sound) bark(true); };
let autoAt = performance.now(); // Kukur barks by himself 15 seconds after his last bark
setInterval(() => { const now = performance.now(); if (document.hidden || still || now - Math.max(lastBark, autoAt) < 15000) return; autoAt = now; bark(false); }, 500);

/* Kukur walks along the first line of whichever heading is in view. */
const heads = [...document.querySelectorAll('[data-walk]')];
window.gsap?.ticker.lagSmoothing(0);
let cur = null, x = 0, dir = 1, last = 0, hop = false; const pos = { x: 0, y: 0 };
const line = h => { const r = document.createRange(); r.selectNodeContents(h); const b = r.getClientRects()[0]; return b && { l: b.left, r: b.right, y: h.getBoundingClientRect().top + scrollY - W.offsetHeight + parseFloat(getComputedStyle(h).fontSize) * .14 }; };
let pic; const paintWalker = t => { // swap the drawn dog for the 3D one when it is ready
  const s = window.kukurSprites; if (!s) return;
  if (!pic) { pic = document.createElement('canvas'); pic.width = pic.height = 260; W.querySelector('svg').replaceWith(pic); W.classList.add('real'); }
  const barking = W.classList.contains('bark'), f = barking ? s.bark[Math.floor(t / 110) % 2] : s.walk[still || hop ? 4 : Math.floor(t / 31) % 24], q = pic.getContext('2d');
  q.clearRect(0, 0, 260, 260); q.drawImage(f, 0, 0);
};
const step = t => {
  paintWalker(t);
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  let best = null, bd = 1e9;
  for (const h of heads) { const b = h.getBoundingClientRect(); if (b.top > 100 && b.top < innerHeight - 40) { const d = Math.abs(b.top - innerHeight * .35); if (d < bd) { bd = d; best = h; } } }
  if (best) {
    const L = line(best), w = W.offsetWidth, max = Math.max(L.l, L.r - w);
    if (best !== cur) {
      const first = !cur; cur = best; x = L.l; dir = 1; W.style.visibility = 'visible';
      if (first || still || !window.gsap) { pos.x = x; pos.y = L.y; }
      else { hop = true; gsap.killTweensOf(pos); if (Math.abs(pos.y - L.y) > 400) { pos.x = x; pos.y = L.y - 110; } gsap.to(pos, { x, duration: .7, ease: 'none' }); gsap.to(pos, { y: L.y, duration: .7, ease: 'back.out(1.6)', onComplete: () => hop = false }); }
    }
    if (!hop) { if (!still && !W.classList.contains('bark')) { x += dir * 62 * dt; if (x >= max) { x = max; dir = -1; } if (x <= L.l) { x = L.l; dir = 1; } } pos.x = x; pos.y = L.y; }
    W.classList.toggle('left', dir < 0);
  }
  W.classList.toggle('walk', !still && !W.classList.contains('bark'));
  W.style.transform = `translate(${pos.x}px,${pos.y}px)`;
  requestAnimationFrame(step);
};
(document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(step));

/* Chip groups */
const chips = (box, names, fn) => {
  box.innerHTML = names.map((n, i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; [...box.children].forEach(c => c.setAttribute('aria-pressed', c === b)); fn([...box.children].indexOf(b)); };
  fn(0);
};

/* Outfits */
const O = [['Captain Offer', 'A caped deal-hunter for discounts, coupons and launch days.'], ['Chef Kukur', 'Tastes everything first. Made for cafés, cloud kitchens and food brands.'], ['Techie Kukur', 'Glasses and an ID card, for apps, IT firms and hiring drives.'], ['Cricket Kukur', 'Match-day energy in plain colours, with no team logos to license.'], ['Kite Kukur', 'A Sankranti special for sky-high offers.']];
if ($('outfits')) chips($('outfits'), O.map(o => o[0]), i => { $('oName').textContent = O[i][0]; $('oText').textContent = O[i][1]; window.kukurOutfit = i; dispatchEvent(new Event('kukur-outfit')); });

/* Original avatar faces */
const A = {
  cat: ['Billi', '#8d8f98', '<path d="M42 78L48 22 92 52ZM158 78l-6-56-44 30Z" fill="C"/>', '<path d="M94 118h12l-6 8Z" fill="#e0364c"/><path d="M58 118l-34-6M58 126l-34 6M142 118l34-6M142 126l34 6" stroke="#16233f" stroke-width="3"/>'],
  elephant: ['Haathi', '#7fa3b5', '<ellipse cx="36" cy="100" rx="32" ry="42" fill="C"/><ellipse cx="164" cy="100" rx="32" ry="42" fill="C"/>', '<path d="M100 112v34q0 20 22 16" stroke="#5f8496" stroke-width="22" fill="none" stroke-linecap="round"/>'],
  parrot: ['Tota', '#2f9e5b', '<path d="M100 48Q84 14 104 10q-2 16 14 8-2 20-8 30Z" fill="#e0364c"/>', '<path d="M80 108q20-16 40 0-2 34-20 38-18-4-20-38Z" fill="#e0364c"/>'],
  monkey: ['Bandar', '#8b5a34', '<circle cx="38" cy="96" r="22" fill="C"/><circle cx="162" cy="96" r="22" fill="C"/><circle cx="38" cy="96" r="11" fill="#ffd9ad"/><circle cx="162" cy="96" r="11" fill="#ffd9ad"/>', '<ellipse cx="100" cy="128" rx="36" ry="25" fill="#ffd9ad"/><path d="M80 130q20 16 40 0" stroke="#16233f" stroke-width="5" fill="none" stroke-linecap="round"/>'],
  squirrel: ['Gilli', '#b9682d', '<path d="M50 62q-8-34 10-38 14 10 18 32ZM150 62q8-34-10-38-14 10-18 32Z" fill="C"/>', '<ellipse cx="100" cy="120" rx="26" ry="20" fill="#ffe6c2"/><ellipse cx="100" cy="112" rx="8" ry="6" fill="#16233f"/><path d="M92 128h16v13H92Z" fill="#fff" stroke="#16233f" stroke-width="2"/>'],
  owl: ['Ullu', '#a07a4a', '<path d="M46 70L42 26l34 24ZM154 70l4-44-34 24Z" fill="C"/>', '<path d="M90 108h20l-10 20Z" fill="#ffc414"/>']
};
const H = {
  chef: ['chef', '<path d="M66 54V36q-16-22 8-28 26-14 52 0 24 6 8 28v18Z" fill="#fff" stroke="#16233f" stroke-width="4"/>', 'food brands', 'One bite and I knew the whole menu.'],
  rider: ['delivery rider', '<path d="M46 62q4-48 54-48t54 48Z" fill="#e0364c"/><rect x="46" y="56" width="108" height="9" fill="#16233f"/>', 'delivery and quick commerce', 'Your offer is two signals away.'],
  detective: ['detective', '<path d="M62 50q4-36 38-36t38 36Z" fill="#6b4a2c"/><rect x="38" y="46" width="124" height="11" rx="5" fill="#46301c"/>', 'shops with weekly deals', 'I followed the clues to a better price.'],
  dj: ['DJ', '<path d="M42 100Q40 26 100 26t58 74" stroke="#16233f" stroke-width="9" fill="none"/><rect x="28" y="82" width="20" height="38" rx="8" fill="#e0364c"/><rect x="152" y="82" width="20" height="38" rx="8" fill="#e0364c"/>', 'events and youth brands', 'Volume up. Prices down.'],
  astronaut: ['astronaut', '<circle cx="100" cy="100" r="82" fill="#bfe6ee" fill-opacity=".25" stroke="#fff" stroke-width="10"/>', 'apps and new launches', 'Launching from Koramangala in three, two, one.'],
  teacher: ['teacher', '<path d="M100 16l66 24-66 24-66-24Z" fill="#16233f"/><path d="M152 44v26" stroke="#ffc414" stroke-width="5"/>', 'coaching and edtech', 'Homework: scan this before Friday.']
};
let fid = 0;
const face = (a, h, bare) => { const [n, c, back, front] = A[a], k = 'f' + fid++, w = a === 'owl' ? 22 : 16;
  const eye = (x, s) => `<g transform="translate(${x} 94)"><ellipse rx="${w}" ry="${w + 4}" fill="#fff" stroke="#16233f" stroke-width="3"/><ellipse cx="${s}" cy="1" rx="11" ry="15" fill="url(#${k}i)"/><ellipse cx="${s}" cy="2" rx="5" ry="8" fill="#0d1428"/><circle cx="${s + 4}" cy="-6" r="4.5" fill="#fff"/><circle cx="${s - 4}" cy="8" r="2.2" fill="#fff"/><path d="M${-w - 3} ${-w * .55}Q0 ${-w - 14} ${w + 3} ${-w * .55}" fill="none" stroke="#16233f" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<svg ${bare || 'class="face"'} viewBox="0 0 200 200" role="img" aria-label="${n} the ${H[h][0]}"><defs><linearGradient id="${k}i" x2="0" y2="1"><stop stop-color="#123a8a"/><stop offset="1" stop-color="#59c3f0"/></linearGradient><clipPath id="${k}c"><circle cx="100" cy="104" r="58"/></clipPath></defs>${bare ? '' : '<circle cx="100" cy="100" r="96" fill="#bfe6ee"/><path d="M4 100a96 96 0 0 0 192 0L100 128Z" fill="#8fcfe0"/>'}<g stroke="#16233f" stroke-width="4" stroke-linejoin="round">${back.replaceAll('C', c)}<circle cx="100" cy="104" r="58" fill="${c}"/></g><path clip-path="url(#${k}c)" d="M150 30Q178 120 60 164L170 180Z" fill="#16233f" opacity=".22"/><path d="M58 78q8-18 24-24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>${eye(77, 2)}${eye(123, -2)}${front}<g stroke="#16233f" stroke-width="3" stroke-linejoin="round">${H[h][1]}</g></svg>`; };
/* Create your own avatar, and see it in the street */
let mine = '';
if ($('gFace')) {
const M = ['shy but brilliant', 'always late, never wrong', 'dramatic about small things', 'speaks in film-style dialogue', 'proud of one terrible dance move', 'polite until someone mentions full price'];
const P = ['from Church Street', 'from a Majestic bus stand', 'who lives in a Whitefield lift lobby', 'from a Jayanagar rooftop', 'who knows every Indiranagar shortcut', 'raised in an HSR cloud kitchen'];
const SUIT = { chef: '#ffffff', rider: '#e0364c', detective: '#b98a58', dj: '#1f5fd0', astronaut: '#e8eef5', teacher: '#ffc629' }, INK = '#16233f';
const man = (x, y, c, skin, hair, extra = '') => `<g transform="translate(${x} ${y})"><path d="M-13 78v50M13 78v50" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><rect x="-27" y="4" width="54" height="86" rx="22" fill="${c}"/>${extra}<circle cy="-20" r="21" fill="${skin}"/><path d="M-22-20a22 22 0 0 1 44 0q-22-13-44 0Z" fill="${hair}"/></g>`;
const CELLS = '1011010011010110100101101011010010110'; // drawing of a QR code only, it does not open anything
const eyeBox = (x, y) => `<rect x="${x}" y="${y}" width="18" height="18" fill="${INK}"/><rect x="${x + 3.5}" y="${y + 3.5}" width="11" height="11" fill="#fff"/><rect x="${x + 6}" y="${y + 6}" width="6" height="6" fill="${INK}"/>`;
let qr = eyeBox(-31, 0) + eyeBox(13, 0) + eyeBox(-31, 44); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (!(x < 3 && y < 3) && !(x > 6 && y < 3) && !(x < 3 && y > 6) && CELLS[(x * 7 + y * 11) % 37] === '1') qr += `<rect x="${-31 + x * 6.2}" y="${y * 6.2}" width="6.2" height="6.2" fill="${INK}"/>`;
const shop = (x, w, h, c, a) => `<rect x="${x}" y="${330 - h}" width="${w}" height="${h}" fill="${c}"/>${Array.from({ length: Math.floor((h - 130) / 50) }, (_, r) => Array.from({ length: Math.floor((w - 20) / 44) }, (_, i) => `<rect x="${x + 16 + i * 44}" y="${350 - h + r * 50}" width="24" height="30" rx="2" fill="#ffe6a6"/>`).join('')).join('')}<rect x="${x + 12}" y="250" width="${w - 24}" height="80" fill="#24406f"/><path d="M${x} 222h${w}l8 32H${x - 8}Z" fill="${a}"/>`;
const crowd = (y, list) => list.map(([x, c, s, h]) => man(x, y, c, s, h)).join('');
const A1 = [[40, '#7fa3b5', '#c98d5f', '#2a1c14'], [150, '#d98a3a', '#a86b43', '#1c1512'], [265, '#5b8f6a', '#e0ad80', '#3a261a'], [500, '#b4566a', '#8d5836', '#1c1512'], [610, '#6d78b8', '#c98d5f', '#2a1c14'], [725, '#c9a13b', '#a86b43', '#1c1512']];
$('scene').innerHTML = `<svg viewBox="-85 0 930 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="-85" width="930" height="440" fill="#8fd0ee"/><circle cx="640" cy="60" r="30" fill="#ffc629"/>${shop(-95, 245, 250, '#f0b27a', '#c9283e')}${shop(150, 150, 300, '#dff3f8', '#1f5fd0')}${shop(300, 170, 230, '#f7d9a8', '#2f9e5b')}${shop(470, 140, 290, '#e79a8a', '#ffc629')}${shop(610, 245, 240, '#cfe3c4', '#c9283e')}<rect x="-85" y="328" width="930" height="112" fill="#6b7690"/><rect x="-85" y="328" width="930" height="10" fill="#d5dbe6"/>
<g class="flow">${[-1520, -760, 0, 760].map(x => `<g transform="translate(${x})">${crowd(232, A1)}</g>`).join('')}</g><g id="hero-av"></g>
${man(205, 290, '#1f5fd0', '#a86b43', '#1c1512', '<path d="M22 24l42-12" stroke="#a86b43" stroke-width="13" stroke-linecap="round"/><rect x="58" y="-12" width="17" height="32" rx="4" fill="#16233f" transform="rotate(12 66 4)"/>')}${man(560, 296, '#c9283e', '#e0ad80', '#3a261a', '<path d="M-22 22l-34-30" stroke="#e0ad80" stroke-width="13" stroke-linecap="round"/>')}</svg>`;
if (!still && 'IntersectionObserver' in window) new IntersectionObserver(e => $('scene').classList.toggle('go', e[0].isIntersecting)).observe($('scene'));

let who = 'parrot', hat = 'dj', bio = [pick(P), pick(M)];
const press = (box, on) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === on));
const show = () => {
  const [name, fur] = A[who], job = H[hat][0], suit = SUIT[hat]; mine = `${name} the ${job}`;
  $('gFace').innerHTML = face(who, hat); $('gName').textContent = mine; $('gText').textContent = `${/^[aeiou]/.test(who) ? 'An' : 'A'} ${who} ${bio[0]}, ${bio[1]}. Best for ${H[hat][2]}.`; $('gLine').textContent = `“${H[hat][3]}”`;
  press($('gAnimal'), who); press($('gHat'), hat);
  $('hero-av').innerHTML = `<g class="bob"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M340 340h34v66h-44q0-14 10-16ZM420 340h-34v66h44q0-14-10-16Z" fill="${fur}"/><path d="M322 236q-52 20-44 74 4 16 20 10 12-6 8-22 0-20 26-26Z" fill="${suit}"/><g class="wave"><path d="M438 236q40-6 48-60 2-18 18-14 16 6 12 26-10 74-66 86Z" fill="${suit}"/><circle cx="504" cy="166" r="16" fill="${fur}"/></g><path d="M326 226q54-26 108 0 26 60 8 128-62 18-124 0-18-68 8-128Z" fill="${suit}"/><rect x="336" y="240" width="88" height="106" rx="8" fill="#fff"/></g><g transform="translate(380 249)">${qr}</g><text x="380" y="336" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="700" font-size="17" fill="${INK}">SCAN ME</text>${face(who, hat, 'x="272" y="26" width="216" height="216"')}</g>`;
};
const buttons = (box, list, set) => { box.innerHTML = list.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join(''); box.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { set(k); show(); } }; };
const cap = t => t[0].toUpperCase() + t.slice(1);
buttons($('gAnimal'), Object.keys(A).map(k => [k, cap(k)]), k => { who = k; bio = [pick(P), pick(M)]; }); buttons($('gHat'), Object.keys(H).map(k => [k, cap(H[k][0])]), k => { hat = k; });
$('gNew').onclick = () => { const was = who + hat; do { who = pick(Object.keys(A)); hat = pick(Object.keys(H)); } while (who + hat === was); bio = [pick(P), pick(M)]; show(); };
$('faces').innerHTML = [['cat', 'detective', 'Hunts for hidden deals'], ['elephant', 'chef', 'Never forgets an order'], ['parrot', 'dj', 'Repeats your jingle'], ['monkey', 'rider', 'Takes every shortcut'], ['squirrel', 'astronaut', 'Saves up for launch day'], ['owl', 'teacher', 'Explains it by midnight']].map(f => `<li><button type="button" data-a="${f[0]}" data-h="${f[1]}">${face(f[0], f[1])}<b>${A[f[0]][0]} the ${H[f[1]][0]}</b><span>${f[2]}</span></button></li>`).join('');
$('faces').onclick = e => { const b = e.target.closest('button'); if (!b) return; who = b.dataset.a; hat = b.dataset.h; bio = [pick(P), pick(M)]; show(); $('create').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };
$('useIt').addEventListener('click', () => { $('c-street').checked = true; $('est').dispatchEvent(new Event('input')); });
show();
}

/* Hero idea card and ticker (home page) */
if ($('iPic')) {
const IDEAS = [['monkey', 'rider', 'The same street, every day', 'Riders repeat one short loop until people know your name.'], ['cat', 'detective', 'Find the hidden bike', 'Scan five branded bikes around the area to win.'], ['elephant', 'chef', 'A coupon from next door', 'Two businesses send customers to each other.'], ['owl', 'teacher', 'Ask the expert avatar', 'Your specialist explains one thing in 30 seconds.']];
let idea = 0; const showIdea = n => { idea = (n + IDEAS.length) % IDEAS.length; const d = IDEAS[idea]; $('iPic').innerHTML = face(d[0], d[1]); $('iName').textContent = d[2]; $('iText').textContent = d[3]; $('iBars').innerHTML = IDEAS.map((_, i) => `<i class="${i <= idea ? 'on' : ''}"></i>`).join(''); };
$('iPrev').onclick = () => showIdea(idea - 1); $('iNext').onclick = () => showIdea(idea + 1); showIdea(0);
const paw = '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.5" cy="10" r="2.6"/><circle cx="9.5" cy="5.5" r="2.6"/><circle cx="14.5" cy="5.5" r="2.6"/><circle cx="19.5" cy="10" r="2.6"/></svg>';
$('tick').innerHTML = Array(4).fill(['Bikes', 'Autos', 'AI avatars', 'Bhow bhow!', 'Shop counters', 'Cabs', 'Festival offers', 'QR tracking'].map(w => `<span>${w}</span>${paw}`).join('')).join('');
}

/* Estimator (home page): campaign size only, never a price */
if ($('est')) {
const C = [['bikes', 'Bikes', 1], ['autos', 'Autos', 0], ['cabs', 'Cabs', 0], ['shops', 'Shop counters', 0], ['video', 'AI avatar videos', 1], ['creator', 'Creator avatars', 0], ['street', 'Street avatars', 0]];
$('eCh').innerHTML = C.map(c => `<label class="check" for="c-${c[0]}"><input type="checkbox" id="c-${c[0]}"${c[2] ? ' checked' : ''}>${c[1]}</label>`).join('') + '<label class="check" for="eFest"><input type="checkbox" id="eFest">Festival theme</label>';
const TIP = { shop: 'Start with shop counters and one nearby bike loop.', startup: 'Keep to one area first, then grow from the channel that worked.', it: 'Pair autos near tech parks with an expert avatar on LinkedIn.', big: 'Run two messages in two areas before going citywide.' };
let brief = '';
const est = () => {
  const ty = $('eType').value, t = +$('eTime').value, big = ty === 'big' ? 2 : 1, on = k => $('c-' + k).checked, L = [];
  if (on('bikes')) L.push([25 * big, 'bikes with QR stickers']); if (on('autos')) L.push([(t < 2 ? 50 : 100) * big, 'autos with your ad']);
  if (on('cabs')) L.push([20 * big, 'cabs with seat-back cards']); if (on('shops')) L.push([(t < 2 ? 10 : 20) * big, 'shop counters']);
  if (on('video')) L.push([[1, 2, 4, 8][t] * big, 'AI avatar videos']); if (on('creator')) L.push([(t < 2 ? 1 : 3) * big, 'creator avatars']);
  if (on('street')) L.push([(t < 2 ? 1 : 2) * big, 'people in avatar costumes with your QR code']);
  if ($('eFest').checked) L.push([1, 'festival design and coupon']);
  const time = $('eTime').selectedOptions[0].text, area = $('eArea').value;
  $('rTitle').textContent = `About ${time} in ${area === 'My own neighbourhood' ? 'your neighbourhood' : area}`;
  $('rList').innerHTML = L.map(l => `<li><b>${l[0]}</b><span>${l[1]}</span></li>`).join('') || '<li>Choose at least one channel to see an estimate.</li>';
  $('rTip').textContent = TIP[ty]; $('copied').textContent = '';
  brief = `Campaign brief for UQA\nBusiness: ${$('eType').selectedOptions[0].text}\nLength: ${time}\nArea: ${area}\n` + L.map(l => `- ${l[0]} ${l[1]}`).join('\n') + (on('street') && mine ? `\nAvatar: ${mine}` : '');
  const q = encodeURIComponent(brief), box = $('contact'); box.textContent = '';
  const link = (href, text) => { const a = document.createElement('a'); a.className = 'btn dark'; a.href = href; a.textContent = text; box.append(a, ' '); };
  if (CONTACT.whatsapp) link(`https://wa.me/${CONTACT.whatsapp}?text=${q}`, 'Send on WhatsApp'); if (CONTACT.email) link(`mailto:${CONTACT.email}?subject=Campaign%20brief&body=${q}`, 'Send by email'); if (CONTACT.phone) link('tel:' + CONTACT.phone, 'Call us');
};
$('est').addEventListener('input', est); $('est').addEventListener('submit', e => e.preventDefault()); est();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(brief); $('copied').textContent = 'Brief copied.'; } catch { $('copied').textContent = 'Your browser blocked copying. Select the text above instead.'; } };
}

/* AI Chat Bot - Kukur: matches questions to prepared answers. No account or key needed. */
const K = [
  [/price|cost|rate|charge|budget|cheap|kitna|paisa|₹|rs\b/i, 'Every campaign is quoted separately. Use the estimator to see the likely size of your plan, and we confirm the cost after we understand your brief.', 'estimate'],
  [/startup|launch|app\b/i, 'For a startup, I would pick one area and one launch day: bikes in the morning, a founder avatar video, then a city hunt.', 'startups'],
  [/\bit\b.*(firm|compan)|tech|software|hiring|hire|engineer/i, 'For IT firms, autos near tech parks and an expert avatar on LinkedIn work well together.', 'it'],
  [/big|enterprise|large|corporate|brand/i, 'Big companies can run a city takeover, own a new mascot, and test two messages in two areas.', 'big'],
  [/\b(eco|bio\w*|green|earth|environment\w*|sustainab\w*|plastic|seed|cloth|cotton)\b/i, 'For earth-friendly ads, pick seed-paper coupons people can plant, cotton banners in place of plastic flex, or reusable cloth bags with your name. Our goal is biodegradable material for every printed ad, and we tell you what yours is printed on before you book.', 'eco'],
  [/shop|store|kirana|ration|rasan|salon|cafe|restaurant|gym|dukan/i, 'For a local shop, start with a counter QR card and bikes that loop around your neighbourhood.', 'shops'],
  [/costume|crowd|walk(ing)? (avatar|mascot)|street avatar|avatars? (in|on) (the )?street/i, 'Your avatar can walk through busy public places wearing your QR code. We provide the people and the costume, and go only where we have permission.', 'street'],
  [/avatar|influencer|mascot|character|video|reel|social/i, 'We can use me, create an original character, or make an avatar of a real person with their written consent.', 'avatars'],
  [/track|qr|scan|result|report|roi/i, 'Each channel gets its own QR code. Open “View my advertisement” to see charts of what each one brings, and save a free PDF report.', 'track'],
  [/festival|diwali|holi|ugadi|sankranti|occasion/i, 'Festival campaigns get a themed design and their own coupon. Tick “Add a festival theme” in the estimator.', 'estimate'],
  [/permission|legal|allowed|rto/i, 'Outdoor ads need the right permissions first, so we check that before anything goes on the road.'],
  [/bike|auto|cab|rickshaw|vehicle/i, 'Your ad can go on bikes, autos and cabs. Bikes suit one neighbourhood, and autos cover more of the city.', 'estimate'],
  [/contact|call|phone|email|whatsapp|talk/i, 'Call +91 75189 87201 or email uniquequalityadvertisers@gmail.com. You can also send your brief from the estimator.', 'contact-us'],
  [/kukur|dog|bark|bhow|who are you/i, 'I am Kukur. My name is the Bhojpuri word for dog. Bhow bhow!'],
  [/^(hi|hello|hey|namaste|namaskara)\b/i, 'Bhow! What kind of business do you have: a shop, a startup, an IT firm or a big company?']];
const PAGE = { shops: 'who-we-help.html#shops', startups: 'who-we-help.html#startups', it: 'who-we-help.html#it', big: 'who-we-help.html#big', track: 'report.html' }; // sections that live on other pages
const say = (t, me, to) => { const p = document.createElement('p'); p.textContent = t; if (me) p.className = 'me'; if (to) { const a = document.createElement('a'); a.href = $(to) ? '#' + to : PAGE[to] || 'index.html#' + to; a.textContent = 'Show me'; p.append(' ', a); } $('log').append(p); $('log').scrollTop = 1e6; };
const prepared = q => { const k = K.find(k => k[0].test(q)); k ? say(k[1], false, k[2]) : say('I do not have an answer for that yet. Call +91 75189 87201 or email uniquequalityadvertisers@gmail.com and the team will help.', false, 'contact-us'); };
const past = []; let waiting = false;
const ask = async q => {
  if (waiting) return; waiting = true; say(q, true); past.push({ role: 'user', content: q });
  if (!CHAT_URL) await new Promise(r => setTimeout(r, 350));
  else {
    const dots = document.createElement('p'); dots.textContent = 'Kukur is thinking…'; $('log').append(dots); $('log').scrollTop = 1e6;
    try {
      const res = await fetch(CHAT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: past.slice(-6) }), signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(res.status);
      const { reply } = await res.json(); if (!reply) throw new Error('empty');
      dots.remove(); say(reply); past.push({ role: 'assistant', content: reply }); bark(false); waiting = false; return;
    } catch { dots.remove(); past.pop(); }
  }
  prepared(q); bark(false); waiting = false;
};
say(CHAT_URL ? 'Bhow! I am Kukur, UQA’s AI guide. Ask me about advertising with us. I can make mistakes, so please confirm details with the team. Questions are processed by Cloudflare, so do not share private information.' : 'Bhow! I am Kukur, UQA’s guide. I give quick prepared answers about advertising with us.');
$('quick').innerHTML = ['I have a shop', 'I run a startup', 'How does tracking work?', 'What will it cost?'].map(q => `<button type="button">${q}</button>`).join('');
$('quick').onclick = e => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); };
$('cForm').onsubmit = e => { e.preventDefault(); const v = $('cIn').value.trim(); if (v && !waiting) { $('cIn').value = ''; ask(v); } };
const open = o => { $('chat').hidden = !o; $('chatBtn').setAttribute('aria-expanded', o); (o ? $('cIn') : $('chatBtn')).focus(); };
$('chatBtn').onclick = () => open($('chat').hidden); $('chatX').onclick = () => open(false); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('chat').hidden) open(false); });
}

/* Show which part of the page you are in */
const links = [...document.querySelectorAll('nav a[href^="#"]')], spot = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => { const on = l.hash === '#' + e.target.id; l.classList.toggle('here', on); on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); }); }), { rootMargin: '-40% 0px -55%' });
document.querySelectorAll('main > section[id]').forEach(s => spot.observe(s));
const groups = [...document.querySelectorAll('header nav details')], gspot = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) groups.forEach(g => g.classList.toggle('here', g.dataset.for.split(' ').includes(e.target.id))); }), { rootMargin: '-40% 0px -55%' });
document.querySelectorAll('main > section[id]').forEach(s => gspot.observe(s));

/* Top menu: one list open at a time; closes after a choice, a click outside or Escape (the side menu is in side.js) */
{ const shut = keep => groups.forEach(g => { if (g !== keep) g.open = false; });
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) shut(g); }));
  addEventListener('click', e => { if (!e.target.closest('header') || e.target.closest('nav a')) shut(); });
  addEventListener('keydown', e => { const g = e.key === 'Escape' && groups.find(g => g.open); if (g) { shut(); g.firstElementChild.focus(); } }); }

/* Moving pictures: run only while they are on screen */
{ const pics = document.querySelectorAll('.anim'), b = document.getElementById('still'), io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  pics.forEach(p => io.observe(p));
  if (b) b.onclick = () => { const off = document.body.classList.toggle('still'); b.setAttribute('aria-pressed', off); b.textContent = off ? 'Play pictures' : 'Pause pictures'; }; }

/* A link to a section (from another page or shared) lands on it once the page has settled. A refresh always starts at the top. */
const refreshed = performance.getEntriesByType('navigation')[0]?.type === 'reload';
if (refreshed) { history.scrollRestoration = 'manual'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: 'instant' }); }
{ let moved = false; for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => moved = true, { once: true, passive: true });
  const land = () => { const id = location.hash.slice(1); if (refreshed && !moved) scrollTo({ top: 0, behavior: 'instant' }); else if (id && !moved) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); document.documentElement.classList.add('smooth'); }; // smooth scrolling starts only now, so the two never overlap
  addEventListener('load', () => (document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(land, 60))); }

/* Bark sound sits in the "Kukur is watching" box; small screens have no box, so it joins the buttons under the headline */
{ const b = document.getElementById('sound'), card = document.querySelector('.watch'), row = document.querySelector('.hero .mini'), small = matchMedia('(max-width:1000px)');
  if (b && card && row) { const put = () => { (small.matches ? row : card).append(b); b.classList.toggle('plain', small.matches); }; small.addEventListener('change', put); put(); } }
