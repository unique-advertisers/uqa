// Add your public contact details here. Leave blank to hide the button.
const CONTACT = { whatsapp: '917518987201', phone: '+917518987201', email: 'uniquequalityadvertisers@gmail.com' }; // whatsapp: country code and number, digits only
{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* Bark: one real Shih Tzu bark, "Tiny Dog Bark" by qubodup, freesound.org/s/813120 (Creative Commons 0). Loaded the first time it is needed. */
let ac, sound = false, raw, clip, busy = false, lastBark = -1e9;
const getRaw = () => raw ||= fetch('kukur/bark.mp3').then(r => { if (!r.ok) throw Error('bark'); return r.arrayBuffer(); }).catch(e => { raw = null; throw e; });
addEventListener('load', () => setTimeout(() => getRaw().catch(() => {}), 1200)); // 7 KB, fetched early so the first bark is not late
const GAP = .6; // seconds between the two barks of a tap
// Gets the sound ready, starts it, and answers with how many milliseconds until it is heard. The mouth waits for that.
const woof = async loud => {
  if (!ac) ac = new (window.AudioContext || webkitAudioContext)(); const ready = ac.resume();
  clip ||= getRaw().then(b => new Promise((ok, no) => ac.decodeAudioData(b.slice(0), ok, no))).catch(e => { clip = null; throw e; });
  let late = false; const b = await Promise.race([Promise.all([clip, ready]).then(x => x[0]), new Promise((_, no) => setTimeout(() => { late = true; no(Error('late')); }, 800))]); if (late) return 0;
  const g = ac.createGain(), t = ac.currentTime + .05; g.gain.value = loud ? .5 : .25; g.connect(ac.destination); // .05: a moment for the speaker to wake, so the start is not clipped
  for (const wait of loud ? [0, GAP] : [0]) { const n = ac.createBufferSource(); n.buffer = b; n.connect(g); n.start(t + wait); } // a tap gives two unhurried barks
  return 50 + Math.min(.3, ac.outputLatency || ac.baseLatency || 0) * 1000;
};
// How wide the mouth is, 0 to 1: it snaps open with each bark and closes as the sound fades
let mouthAt = -1e9, times = 1; window.kukurMouth = () => { const b = (performance.now() - mouthAt) / 1000; let m = 0; for (let k = 0; k < times; k++) { const u = (b - k * GAP) / .3; if (u > 0 && u < 1) m = Math.sin(Math.PI * Math.sqrt(u)); } return m; };
window.kukurBarking = () => performance.now() - mouthAt < (times - 1) * GAP * 1000 + 380;
const W = $('walker'); let barkT;
const show = n => {
  mouthAt = performance.now(); times = n; const ms = (n - 1) * GAP * 1000 + 380;
  W.classList.add('bark'); clearTimeout(barkT); barkT = setTimeout(() => W.classList.remove('bark'), Math.max(ms, 650));
  dispatchEvent(new Event('kukur-bark')); $('burst')?.classList.add('on'); setTimeout(() => $('burst')?.classList.remove('on'), 650);
};
const bark = async loud => {
  if (busy) return; if (!loud && !sound) return show(2);
  if (!loud && performance.now() - lastBark < 15000) return; // never cut a bark off, and never move the mouth without its sound; on his own he waits 15 seconds
  busy = true; lastBark = performance.now(); let wait = 0; try { wait = await woof(loud); } catch {}
  setTimeout(() => show(loud ? 2 : 1), wait); setTimeout(() => { busy = false; }, wait + (loud ? 1100 : 600));
};
addEventListener('kukur-caught', () => bark(false));
for (const id of ['walker', 'heroBark', 'hero3d', 'studio']) $(id)?.addEventListener('click', () => bark(true));
if ($('sound')) $('sound').onclick = e => { sound = !sound; e.target.setAttribute('aria-pressed', sound); e.target.textContent = 'Bark sound: ' + (sound ? 'on' : 'off'); if (sound) bark(true); };
let autoAt = performance.now(); // Kukur barks by himself 15 seconds after his last bark
setInterval(() => { const now = performance.now(); if (document.hidden || still || now - Math.max(lastBark, autoAt) < 15000) return; autoAt = now; bark(false); }, 500);

/* Kukur walks along the first line of whichever heading is in view. */
const heads = [...document.querySelectorAll('[data-walk]')];
let cur = null, x = 0, dir = 1, last = 0, hop = false; const pos = { x: 0, y: 0 };
const line = h => { const r = document.createRange(); r.selectNodeContents(h); const b = r.getClientRects()[0]; return b && { l: b.left, r: b.right, y: h.getBoundingClientRect().top + scrollY - W.offsetHeight + parseFloat(getComputedStyle(h).fontSize) * .14 }; };
let pic; const paintWalker = t => { // swap the drawn dog for the 3D one when it is ready
  const s = window.kukurSprites; if (!s) return;
  if (!pic) { pic = document.createElement('canvas'); pic.width = pic.height = 260; W.querySelector('svg').replaceWith(pic); W.classList.add('real'); }
  const barking = W.classList.contains('bark'), f = barking ? s.bark[window.kukurMouth() > .35 ? 1 : 0] : s.walk[still || hop ? 4 : Math.floor(t / 31) % 24], q = pic.getContext('2d');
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
      if (first || still) { pos.x = x; pos.y = L.y; }
      else { if (Math.abs(pos.y - L.y) > 400) { pos.x = x; pos.y = L.y - 110; } hop = { k: 0, x: pos.x, y: pos.y, tx: x, ty: L.y }; }
    }
    if (!hop) { if (!still && !W.classList.contains('bark')) { x += dir * 62 * dt; if (x >= max) { x = max; dir = -1; } if (x <= L.l) { x = L.l; dir = 1; } } pos.x = x; pos.y = L.y; }
    W.classList.toggle('left', dir < 0);
  }
  if (hop) { hop.k = Math.min(1, hop.k + dt / .7); const u = hop.k - 1; pos.x = hop.x + (hop.tx - hop.x) * hop.k; pos.y = hop.y + (hop.ty - hop.y) * (1 + 2.6 * u ** 3 + 1.6 * u * u); if (hop.k === 1) hop = false; } // a small jump that lands softly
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
  return `<svg ${bare || 'class="face"'} viewBox="0 0 200 200" role="img" aria-label="${n} the ${H[h][0]}"><defs><linearGradient id="${k}i" x2="0" y2="1"><stop stop-color="#123a8a"/><stop offset="1" stop-color="#59c3f0"/></linearGradient><clipPath id="${k}c"><circle cx="100" cy="104" r="58"/></clipPath></defs>${bare ? '' : '<circle cx="100" cy="100" r="96" fill="#bfe6ee"/><path d="M4 100a96 96 0 0 0 192 0L100 128Z" fill="#8fcfe0"/>'}<g stroke="#16233f" stroke-width="4" stroke-linejoin="round">${back.split('C').join(c)}<circle cx="100" cy="104" r="58" fill="${c}"/></g><path clip-path="url(#${k}c)" d="M150 30Q178 120 60 164L170 180Z" fill="#16233f" opacity=".22"/><path d="M58 78q8-18 24-24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>${eye(77, 2)}${eye(123, -2)}${front}<g stroke="#16233f" stroke-width="3" stroke-linejoin="round">${H[h][1]}</g></svg>`; };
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

/* Ticker (home page) */
if ($('tick')) {
const paw = '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.5" cy="10" r="2.6"/><circle cx="9.5" cy="5.5" r="2.6"/><circle cx="14.5" cy="5.5" r="2.6"/><circle cx="19.5" cy="10" r="2.6"/></svg>';
$('tick').innerHTML = Array(4).fill(['Bikes', 'Autos', 'AI avatars', 'Bhow bhow!', 'Shop counters', 'Cabs', 'Festival offers', 'QR ads'].map(w => `<span>${w}</span>${paw}`).join('')).join('');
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
  const link = (href, text) => { const a = document.createElement('a'); a.className = 'btn dark'; a.href = href; a.textContent = text; if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } box.append(a, ' '); };
  if (CONTACT.whatsapp) link(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hello UQA, I want an estimate for my business.\n\n')}${q}`, 'Send on WhatsApp'); if (CONTACT.email) link(`mailto:${CONTACT.email}?subject=Campaign%20brief&body=${q}`, 'Send by email'); if (CONTACT.phone) link('tel:' + CONTACT.phone, 'Call us');
};
$('est').addEventListener('input', est); $('est').addEventListener('submit', e => e.preventDefault()); est();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(brief); $('copied').textContent = 'Brief copied.'; } catch { $('copied').textContent = 'Your browser blocked copying. Select the text above instead.'; } };
}

addEventListener('kukur-answered', () => bark(false)); // chat.js: Kukur has replied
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
  if (b) b.onclick = () => { const off = document.body.classList.toggle('still'); b.setAttribute('aria-pressed', off); b.textContent = off ? 'Play pictures' : 'Pause pictures'; };
  if (b && location.hostname === 'uqa.uqa-chat.workers.dev') fetch('/api/me').then(r => r.ok ? r.json() : null).then(u => { if (u && (u.role || u.user?.role) === 'owner') b.hidden = false; }).catch(() => {}); } // only the owner sees the pause button

/* A link to a section (from another page or shared) lands on it once the page has settled. A refresh always starts at the top. */
const refreshed = performance.getEntriesByType('navigation')[0]?.type === 'reload';
if (refreshed) { history.scrollRestoration = 'manual'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: 'instant' }); }
{ let moved = false; for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => moved = true, { once: true, passive: true });
  const land = () => { const id = location.hash.slice(1); if (refreshed && !moved) scrollTo({ top: 0, behavior: 'instant' }); else if (id && !moved) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); document.documentElement.classList.add('smooth'); }; // smooth scrolling starts only now, so the two never overlap
  addEventListener('load', () => (document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(land, 60))); }

/* Bark sound sits in the "Kukur is watching" box; small screens have no box, so it joins the buttons under the headline */
{ const b = document.getElementById('sound'), card = document.querySelector('.watch'), row = document.querySelector('.hero .mini'), small = matchMedia('(max-width:1000px)');
  if (b && card && row) { const put = () => { (small.matches ? row : card).append(b); b.classList.toggle('plain', small.matches); }; small.addEventListener('change', put); put(); } }
