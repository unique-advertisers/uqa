// The first screen: Kukur's pre-lit pictures, played like a film as he follows the offer.
const $ = i => document.getElementById(i), el = $('hero3d'), hero = $('top'), offer = $('offer'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, lite = innerWidth < 760 || navigator.connection?.saveData;
const DIR = 'kukur/', V = '?v=1', NY = 19, NP = 5, SY = .094, SP = .17, pics = {}, get = n => pics[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => { Promise.race([i.decode?.().catch(() => {}), new Promise(r => setTimeout(r, 120))]).then(() => { pics[n].img = i; ok(i); }); }; i.onerror = () => { delete pics[n]; no(new Error('Picture missing: ' + n)); }; i.src = DIR + n + '.webp' + V; });
const has = n => pics[n]?.img, hn = (j, i) => `h${j}-${String(i).padStart(2, '0')}`, two = i => String(i).padStart(2, '0');
const c = document.createElement('canvas'), q = c.getContext('2d'); el.append(c);
let W = 1, H = 1, D = 1, S = 1, X = 0, Y = 0, on = true;
// BENGALURU stays readable: whole when it clears his head, otherwise parted around him
const wd = hero.querySelector('.word'), [wa, wb] = wd.children, word = wide => {
  wd.classList.remove('split'); wd.style.fontSize = ''; if (!wide || wd.offsetTop + wd.offsetHeight * .9 < Y + S * .02) return;
  const px = parseFloat(getComputedStyle(wd).fontSize), l = X + S * .19, r = X + S * .85, pad = W * .02, f = Math.min(px, px * (l - pad) / wa.offsetWidth, px * (W - r - pad) / wb.offsetWidth);
  wd.style.fontSize = f + 'px'; wd.style.setProperty('--l', W - l + 'px'); wd.style.setProperty('--r', r + 'px'); wd.classList.add('split');
};
const fit = () => { W = el.clientWidth; H = el.clientHeight; D = Math.min(devicePixelRatio || 1, 2); c.width = W * D; c.height = H * D; const wide = W > 760, top = wide ? 74 : 0; S = Math.min((H - top) / 1.135, wide ? W * .62 : W * 1.02); X = W * (wide ? (W < 1000 ? .6 : .555) : .5) - S / 2; Y = H - S * 1.165; hero.style.setProperty('--cx', X + S / 2 + 'px'); word(wide); };
new ResizeObserver(fit).observe(el); document.fonts?.ready.then(fit); fit(); new IntersectionObserver(e => on = e[0].isIntersecting).observe(el);
const put = (n, x, y, w, h, a = 1) => { const i = has(n); if (!i) return false; q.globalAlpha = a; q.drawImage(i, x * S, y * S, w * S, h * S); q.globalAlpha = 1; return true; };

const P = { x: 0, y: 0 }; let yaw = 0, pitch = 0, last = -9, lap = 0, cool = -9e9, paused = still, speed = 0, shown = '', t = 0, before = 0, cur = null, old = null, mixA = 1, bark = -9e9, wag = 0;
addEventListener('kukur-bark', () => bark = performance.now());
const move = e => { if (paused) return; const b = el.getBoundingClientRect(); speed += Math.hypot(e.movementX || 0, e.movementY || 0); P.x = e.clientX - b.left; P.y = e.clientY - b.top; last = performance.now(); }; hero.addEventListener('pointermove', move); hero.addEventListener('pointerdown', move);
$('chase').onclick = () => { paused = !paused; hero.classList.toggle('paused', paused); $('chase').textContent = paused ? 'Start the chase' : 'Pause the chase'; $('chase').setAttribute('aria-pressed', paused); }; if (still) { hero.classList.add('paused'); $('chase').textContent = 'Start the chase'; }
// where the nose sits in the frame for a given head turn
const noseX = y => .5 + .27 * Math.sin(y), noseY = p => .335 - .17 * p, lim = (a, v, b) => Math.max(a, Math.min(b, v));
const nearest = (y, p) => { let best = null, bd = 9e9; const fi = y / SY + 9, fj = p / SP + 2; for (let j = 0; j < NP; j++) for (let i = 0; i < NY; i++) { const d = (fi - i) ** 2 + (fj - j) ** 2 * 2.2 - (cur && cur.i === i && cur.j === j ? .12 : 0); if (d < bd && has(hn(j, i))) { bd = d; best = { i, j }; } } return best; };

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - before) / 1000); before = now; if (!on || document.hidden || !hero.classList.contains('ready')) return; if (!still) t += dt;
  P.x ||= W * .3; P.y ||= H * .3; if (!paused && now - last > 2600) { lap += dt * .75; P.x += (X + S * (.5 + .62 * Math.cos(lap)) - P.x) * .04; P.y += (Y + S * (.36 + .24 * Math.sin(lap * 1.7)) - P.y) * .04; }
  const b = (now - bark) / 1000, open = b < .75 ? Math.abs(Math.sin(b * 8.4)) : 0; let yt = lim(-.846, (P.x - X - S * .5) / (S * .72), .846), pt = lim(-.34, -(P.y - Y - S * .34) / (S * .95), .34); if (b < .75) { yt = 0; pt = .17; }
  const e = 1 - Math.pow(b < .75 ? .00001 : .004, dt || .016); yaw += (yt - yaw) * e; pitch += (pt - pitch) * e;
  const n = nearest(yaw, pitch); if (n && (!cur || n.i !== cur.i || n.j !== cur.j)) { old = cur; cur = n; mixA = old ? 0 : 1; } mixA = Math.min(1, mixA + dt / .085);
  q.setTransform(D, 0, 0, D, 0, 0); q.clearRect(0, 0, W, H); q.imageSmoothingQuality = 'high'; const mv = still ? 0 : 1, br = Math.sin(t * 2) * .0045 * mv, hop = open * .03; q.translate(X, Y);
  put('roof', -.36, .78, 1.72, .46); q.save(); q.translate(0, S * (.955 - hop)); q.scale(1, 1 + br); q.translate(0, -S * .955);
  wag += dt * (speed > 20 || now - cool < 1500 || b < .75 ? 13 : 5) * mv; let ti = Math.round(3 + Math.sin(wag) * 3); if (!has('tail' + ti)) ti = 3; put('tail' + ti, .05, .4, .35, .5); put('body', 0, .35, 1, .65);
  if (cur) { const at = (f, a) => { const fy = (f.i - 9) * SY, fp = (f.j - 2) * SP; q.save(); q.translate((noseX(yaw) - noseX(fy)) * S * .55, (noseY(pitch) - noseY(fp)) * S * .55 + Math.sin(t * 2 + .5) * S * .002 * mv); q.translate(S * .5, S * .52); q.rotate(Math.sin(t * .8) * .012 * mv); q.translate(-S * .5, -S * .52);
      const k = b < .75 && Math.abs(yaw) < .12 ? (open > .75 ? 'k2' : open > .3 ? 'k1' : '') : ''; put(k && has(k) ? k : hn(f.j, f.i), .1, 0, .78, .58, a);
      const bt = (t + Math.sin(t * .37) * 1.3) % 4.4; if (bt < .15 && t > 1 && f.j === 2 && !k && has('b' + two(f.i))) { q.beginPath(); q.rect(.1 * S, .15 * S, .78 * S, .26 * S); q.clip(); q.clearRect(.1 * S, .15 * S, .78 * S, .26 * S); put('b' + two(f.i), .1, .14, .78, .28, a); } q.restore(); };
    if (mixA < 1 && old) at(old, 1); at(cur, mixA); }
  q.restore(); offer.style.transform = `translate(${P.x + el.offsetLeft}px,${P.y + el.offsetTop}px)`; speed *= .94; hero.style.setProperty('--px', (yaw * 1).toFixed(3));
  const dx = P.x - X - noseX(yaw) * S, dy = P.y - Y - noseY(pitch) * S, dist = Math.hypot(dx, dy); if (dist < 38 && now - cool > 2500 && !paused) { cool = now; dispatchEvent(new Event('kukur-caught')); }
  const v = Math.abs(dy) < 60 ? '' : dy < 0 ? 'Up' : 'Down', u = Math.abs(dx) < 60 ? '' : dx < 0 ? 'left' : 'right', say = now - cool < 1500 ? 'Got it!' : v && u ? `${v} ${u}` : v || (u ? u[0].toUpperCase() + u.slice(1) : 'Right here'), mood = now - cool < 1500 ? 'Very proud' : paused ? 'Resting' : dist < 130 ? 'So close' : speed > 60 ? 'Excited' : 'Curious';
  if (say + mood !== shown) { shown = say + mood; $('wDir').textContent = say; $('wMood').textContent = mood; } const m = Math.max(Math.hypot(dx / W, dy / H) * 2, 1); $('wDot').setAttribute('transform', `translate(${dx / W * 2 / m * 38} ${dy / H * 2 / m * 38})`);
}
// first the resting picture, then the turns nearest to it, a few at a time
Promise.all(['roof', 'body', 'tail3', hn(2, 9)].map(get)).then(async () => {
  hero.classList.add('ready'); performance.mark('kukur-ready'); requestAnimationFrame(frame); const l = ['k1', 'k2', 'b09']; for (let i = 0; i < 7; i++) if (i !== 3) l.push('tail' + i); const g = [];
  for (let j = 0; j < NP; j++) for (let i = 0; i < NY; i++) if (!lite || (j % 2 === 0 && i % 2 === 1)) { const far = (i % 3 ? 4 : 0) + (j % 2 ? 3 : 0) + Math.abs(i - 9) / 9; g.push([far, hn(j, i)]); if (j === 2 && i !== 9) g.push([far + 6, 'b' + two(i)]); } l.push(...g.sort((a, b) => a[0] - b[0]).map(x => x[1]));
  const worker = async () => { while (l.length) await get(l.shift()).catch(e => console.warn(e.message)); }; await Promise.all(Array.from({ length: 6 }, worker));
}).catch(e => console.warn('Kukur could not be shown', e));
