// The first screen: Kukur's pre-lit pictures, turned smoothly between angles with the depth saved for each one.
const $ = i => document.getElementById(i), el = $('hero3d'), hero = $('top'), offer = $('offer'), eve = hero.querySelector('.eve'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, lite = innerWidth < 760 || navigator.connection?.saveData;
const DIR = lite ? 'kukur/s/' : 'kukur/', V = '?v=1', NY = 19, NP = 5, SY = .094, SP = .17, GX = 48, GY = 36, NV = (GX + 1) * (GY + 1), TAN = 1.12 / 9, HEAD = [.1, 0, .78, .58];
const calm = f => { const go = () => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); }; // extras wait until the page itself has loaded
const hn = (j, i) => `h${j}-${String(i).padStart(2, '0')}`, two = i => String(i).padStart(2, '0'), lim = (a, v, b) => Math.max(a, Math.min(b, v));
let c = document.createElement('canvas'), W = 1, H = 1, D = 1, S = 1, X = 0, Y = 0, OX = 0, OY = 0, on = true, gl, flat = null; el.append(c); const img = $('still3d'); // the plain picture: there from the start, and whenever the moving one cannot run
// BENGALURU stays readable: whole when it clears his head, otherwise parted around him
const wd = hero.querySelector('.word'), [wa, wb] = wd.children, word = wide => {
  wd.classList.remove('split'); wd.style.fontSize = ''; if (!wide || wd.offsetTop + wd.offsetHeight * .9 < Y + S * .02) return;
  const px = parseFloat(getComputedStyle(wd).fontSize), l = X + S * .19, r = X + S * .85, pad = W * .02, f = Math.min(px, px * (l - pad) / wa.offsetWidth, px * (W - r - pad) / wb.offsetWidth);
  wd.style.fontSize = f + 'px'; wd.style.setProperty('--l', W - l + 'px'); wd.style.setProperty('--r', r + 'px'); wd.classList.add('split');
};
const fit = () => { W = el.clientWidth; H = el.clientHeight; OX = el.offsetLeft; OY = el.offsetTop; D = Math.min(devicePixelRatio || 1, 2); c.width = W * D; c.height = H * D; const wide = W > 760, top = wide ? 74 : 0; S = Math.min((H - top) / 1.135, wide ? W * .62 : W * 1.02); X = W * (wide ? (W < 1000 ? .6 : .555) : .5) - S / 2; Y = H - S * 1.165; hero.style.setProperty('--cx', X + S / 2 + 'px'); if (img) Object.assign(img.style, { left: X - S * .36 + 'px', top: Y + 'px', bottom: 'auto', width: S * 1.72 + 'px', height: 'auto', transform: 'none' }); word(wide); if (flat) flat(); else if (hero.classList.contains('ready')) draw(); };

/* Pictures: the small files stay in memory, and only those near the current angle are kept unpacked. */
const files = {}, tex = {}, busy = {}, queue = [], KEEP = lite ? 26 : 44, fixed = n => !/^[hb]\d/.test(n) || n === 'h2-09';
const get = (u, tries = 2) => fetch(u).then(r => { if (!r.ok) throw new Error('Missing: ' + u); return r; }).catch(e => { if (!tries) throw e; return new Promise(r => setTimeout(r, 900)).then(() => get(u, tries - 1)); }); // a weak signal gets two more tries
const file = n => files[n] || (files[n] = get(DIR + n + '.webp' + V).then(r => r.blob()).then(b => { files[n].blob = b; return b; }));
const plain = b => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(b); i.close = () => URL.revokeObjectURL(u); i.onload = () => ok(i); i.onerror = () => no(new Error('Picture could not be opened')); i.src = u; });
const bitmap = async b => { try { return await createImageBitmap(b, { premultiplyAlpha: 'premultiply' }); } catch { return plain(b); } }; // older phones open pictures the ordinary way
const unpack = n => { if (tex[n]) { tex[n].used = performance.now(); return; } const b = files[n]?.blob; if (!b || busy[n]) return; return busy[n] = bitmap(b).then(i => { queue.push([n, i]); }).catch(e => console.warn(e.message)); };
const upload = () => { const q = queue.shift(); if (!q) return; const [n, i] = q, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[n] = { t, used: performance.now() }; delete busy[n]; i.close();
  const old = Object.keys(tex).filter(k => !fixed(k)); if (old.length > KEEP) { const k = old.reduce((a, b) => tex[a].used < tex[b].used ? a : b); gl.deleteTexture(tex[k].t); delete tex[k]; } };

/* Drawing: every picture is a fine grid. For the head, each grid point has a depth, so it can be turned like the solid thing it shows. */
const VSH = `#version 300 es
layout(location=0) in vec2 g; layout(location=1) in float d; uniform vec4 reg, box; uniform vec3 fx, pv; uniform vec2 px; uniform mat3 A; out vec2 u; const float K = ${TAN.toFixed(6)};
void main() { u = g; vec2 f = reg.xy + g * reg.zw; float w = 7.9 + d * 2.2; vec3 p = A * (vec3((f.x * 2. - 1.) * K * w, (1. - f.y * 2.) * K * w, -w) - pv) + pv; f = vec2(p.x / (-p.z * K) * .5 + .5, .5 - p.y / (-p.z * K) * .5);
  float s = sin(fx.z), c = cos(fx.z); vec2 o = f - vec2(.5, .52); f = vec2(o.x * c - o.y * s, o.x * s + o.y * c) + vec2(.5, .52); f.y = .955 + fx.y + (f.y - .955) * fx.x; vec2 q = (box.xy + f * box.z) / px; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }`;
const FSH = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D t, e; uniform float a, lid; out vec4 o;
void main() { vec4 k = texture(t, u, -.6); float v = (u.y - .241379) / .482759; if (lid > .5 && v > 0. && v < 1.) k = texture(e, vec2(u.x, v), -.6); o = k * a; }`;
let loc, vao, ids; const start = depth => {
  gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL is not available');
  const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VSH], [gl.FRAGMENT_SHADER, FSH]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('Kukur shader: ' + gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  loc = Object.fromEntries(['reg', 'box', 'fx', 'pv', 'px', 'A', 't', 'e', 'a', 'lid'].map(k => [k, gl.getUniformLocation(pr, k)])); gl.uniform1i(loc.t, 0); gl.uniform1i(loc.e, 1); gl.uniform3fv(loc.pv, PV); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const g = new Float32Array(NV * 2), ix = new Uint16Array(GX * GY * 6); for (let y = 0, k = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { g[k++] = x / GX; g[k++] = y / GY; } for (let y = 0, k = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const p = y * (GX + 1) + x; for (const n of [p, p + 1, p + GX + 1, p + 1, p + GX + 2, p + GX + 1]) ix[k++] = n; } ids = ix.length;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, depth, gl.STATIC_DRAW); };
// 3x3 rotations, row by row
const mul = (a, b) => a.map((_, k) => { const r = k / 3 | 0, q = k % 3; return a[r * 3] * b[q] + a[r * 3 + 1] * b[q + 3] + a[r * 3 + 2] * b[q + 6]; }), flip = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
const turn = (yaw, pitch) => { const a = yaw - Math.PI / 2, b = pitch, e = yaw * -.1, s = Math.sin, k = Math.cos; return mul(mul([k(a), 0, s(a), 0, 1, 0, -s(a), 0, k(a)], [k(b), -s(b), 0, s(b), k(b), 0, 0, 0, 1]), [1, 0, 0, 0, k(e), -s(e), 0, s(e), k(e)]); };
const L = Math.hypot(.35, 9), VIEW = [1, 0, 0, 0, 9 / L, -.35 / L, 0, .35 / L, 9 / L], pivot = [.0535, 1.2 - 1.23, .1927 - 9], PV = [0, 1, 2].map(r => VIEW[r * 3] * pivot[0] + VIEW[r * 3 + 1] * pivot[1] + VIEW[r * 3 + 2] * pivot[2]), ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const put = (n, reg, a, fx, from, lid) => { const i = tex[n]; if (!i || a <= 0) return; i.used = performance.now(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, i.t); if (lid) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[lid].t); tex[lid].used = i.used; gl.activeTexture(gl.TEXTURE0); }
  if (from) { gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.UNSIGNED_BYTE, true, 0, (from.j * NY + from.i) * NV); gl.uniformMatrix3fv(loc.A, false, flip(mul(mul(mul(VIEW, turn(yaw, pitch)), flip(turn((from.i - 9) * SY, (from.j - 2) * SP))), flip(VIEW)))); } else { gl.disableVertexAttribArray(1); gl.vertexAttrib1f(1, .5); gl.uniformMatrix3fv(loc.A, false, ONE); }
  gl.uniform4fv(loc.reg, reg); gl.uniform3fv(loc.fx, fx); gl.uniform1f(loc.a, a); gl.uniform1f(loc.lid, lid ? 1 : 0); gl.drawElements(gl.TRIANGLES, ids, gl.UNSIGNED_SHORT, 0); };

const P = { x: 0, y: 0 }; let yaw = 0, pitch = 0, vy = 0, vp = 0, last = -9, lap = 0, cool = -9e9, paused = still, speed = 0, shown = '', t = 0, before = 0, cur = null, old = null, mix = 1, bark = -9e9, wag = 0;
addEventListener('kukur-bark', () => bark = performance.now());
const move = e => { if (paused) return; const b = el.getBoundingClientRect(); speed += Math.hypot(e.movementX || 0, e.movementY || 0); P.x = e.clientX - b.left; P.y = e.clientY - b.top; last = performance.now(); }; hero.addEventListener('pointermove', move, { passive: true }); hero.addEventListener('pointerdown', move, { passive: true });
$('chase').onclick = () => { paused = !paused; hero.classList.toggle('paused', paused); $('chase').textContent = paused ? 'Start the chase' : 'Pause the chase'; $('chase').setAttribute('aria-pressed', paused); }; if (still) { hero.classList.add('paused'); $('chase').textContent = 'Start the chase'; }
// where the nose sits in the frame for a given head turn
const noseX = y => .5 + .27 * Math.sin(y), noseY = p => .335 - .17 * p;
const near = (y, p, ok) => { let best = null, bd = 9e9; const fi = y / SY + 9, fj = p / SP + 2; for (let j = 0; j < NP; j++) for (let i = 0; i < NY; i++) { const d = (fi - i) ** 2 + (fj - j) ** 2 * 2.2 - (cur && cur.i === i && cur.j === j ? .3 : 0); if (d < bd && ok(hn(j, i))) { bd = d; best = { i, j, n: hn(j, i) }; } } return best; };
let hop = 0, br = 0, mv = still ? 0 : 1;
const draw = () => { if (gl.isContextLost()) return; gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(loc.px, W, H); gl.uniform4f(loc.box, X, Y, S, 0); const fx = [1 + br, -hop, 0];
  put('roof', [-.36, .78, 1.72, .46], 1, [1, 0, 0]); const w = 3 + Math.sin(wag) * 3, a = Math.min(5, Math.floor(w)), k = w - a; put(tex['tail' + a] ? 'tail' + a : 'tail3', [.05, .4, .35, .5], 1, fx); if (tex['tail' + a]) put('tail' + (a + 1), [.05, .4, .35, .5], k, fx); put('body', [0, .35, 1, .65], 1, fx);
  const hx = [1 + br, -hop + Math.sin(t * 2 + .5) * .002 * mv, Math.sin(t * .8) * .012 * mv], bt = (t + Math.sin(t * .37) * 1.3) % 4.4, lid = f => { const b = 'b' + two(f.i); return bt < .15 && t > 1 && f.j === 2 && f.n[0] === 'h' && tex[b] ? b : ''; };
  if (old && mix < 1) put(old.n, HEAD, 1, hx, old, lid(old)); if (cur) put(cur.n, HEAD, old ? mix : 1, hx, cur, lid(cur)); };

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - before) / 1000); before = now; if (!on || document.hidden || flat || document.documentElement.classList.contains('menu')) return; if (!still) t += dt; upload();
  P.x ||= W * .3; P.y ||= H * .3; if (!paused && now - last > 2600) { lap += dt * .75; const e = 1 - Math.exp(-2.5 * dt); P.x += (X + S * (.5 + .62 * Math.cos(lap)) - P.x) * e; P.y += (Y + S * (.36 + .24 * Math.sin(lap * 1.7)) - P.y) * e; }
  const b = (now - bark) / 1000, barks = window.kukurBarking?.() || false, open = window.kukurMouth?.() || 0; let yt = lim(-.846, (P.x - X - S * .5) / (S * .72), .846), pt = lim(-.34, -(P.y - Y - S * .34) / (S * .95), .34); if (barks) { yt *= .15; pt = .17; }
  // a spring: quick to answer, soft to stop
  const w = barks ? 24 : 17; for (let i = 0; i < 2; i++) { const h = dt / 2; vy += (w * w * (yt - yaw) - 2 * w * vy) * h; vp += (w * w * (pt - pitch) - 2 * w * vp) * h; yaw += vy * h; pitch += vp * h; }
  const want = near(yaw + vy * .06, pitch + vp * .06, n => files[n]?.blob); if (want) { unpack(want.n); unpack('b' + two(want.i)); }
  let n = near(yaw, pitch, n => tex[n]); const k = barks && Math.abs(yaw) < .25 ? (open > .75 ? 'k2' : open > .3 ? 'k1' : '') : ''; if (k && tex[k]) n = { i: 9, j: 3, n: k };
  if (n && n.n !== cur?.n) { old = cur; cur = n; mix = old ? 0 : 1; } mix = Math.min(1, mix + dt / (k ? .05 : .11)); br = Math.sin(t * 2) * .0045 * mv; hop = open * .03; wag += dt * (speed > 20 || now - cool < 1500 || barks ? 13 : 5) * mv; draw();
  offer.style.transform = `translate(${P.x + OX}px,${P.y + OY}px)`; speed *= Math.exp(-3.7 * dt); eve.style.transform = `translate3d(${(yaw * -12).toFixed(2)}px,0,0)`; if (!wd.classList.contains('split')) wd.style.transform = `translate3d(${(yaw * 14).toFixed(2)}px,0,0)`; else wd.style.transform = '';
  const dx = P.x - X - noseX(yaw) * S, dy = P.y - Y - noseY(pitch) * S, dist = Math.hypot(dx, dy); if (dist < 38 && now - cool > 2500 && !paused) { cool = now; dispatchEvent(new Event('kukur-caught')); }
  const v = Math.abs(dy) < 60 ? '' : dy < 0 ? 'Up' : 'Down', u = Math.abs(dx) < 60 ? '' : dx < 0 ? 'left' : 'right', say = now - cool < 1500 ? 'Got it!' : v && u ? `${v} ${u}` : v || (u ? u[0].toUpperCase() + u.slice(1) : 'Right here'), mood = now - cool < 1500 ? 'Very proud' : paused ? 'Resting' : dist < 130 ? 'So close' : speed > 60 ? 'Excited' : 'Curious';
  if (say + mood !== shown) { shown = say + mood; $('wDir').textContent = say; $('wMood').textContent = mood; } const m = Math.max(Math.hypot(dx / W, dy / H) * 2, 1); $('wDot').setAttribute('transform', `translate(${dx / W * 2 / m * 38} ${dy / H * 2 / m * 38})`);
}
// If the moving version cannot run, the plain picture stays, in the same place.
const rest = e => { console.warn('Kukur is shown still', e); flat = () => {}; hero.classList.remove('ready'); fit(); };
const watch = f => { if (window.ResizeObserver) new ResizeObserver(f).observe(el); else addEventListener('resize', f); };

// first the resting picture, then the angles nearest to it, a few at a time
const first = ['roof', 'body', 'tail3', hn(2, 9)];
fit(); watch(fit);
Promise.all([get('kukur/depth.bin' + V).then(r => r.arrayBuffer()), ...first.map(file)]).then(async ([depth]) => {
  depth = new Uint8Array(depth); start(depth);
  // phones take the graphics away when you switch apps: show the plain picture, then carry on when they come back
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); rest('graphics were reset'); });
  c.addEventListener('webglcontextrestored', async () => { try { for (const o of [tex, busy]) for (const k in o) delete o[k]; queue.length = 0; old = null; start(depth); const keep = Object.keys(files).filter(n => fixed(n) && files[n].blob); await Promise.all(keep.map(unpack)); while (queue.length) upload(); cur = { i: 9, j: 2, n: hn(2, 9) }; mix = 1; flat = null; fit(); draw(); hero.classList.add('ready'); } catch (e) { rest(e); } }); document.fonts?.ready.then(fit); new IntersectionObserver(e => on = e[0].isIntersecting).observe(el);
  await Promise.all(first.map(unpack)); while (queue.length) upload(); if (first.some(n => !tex[n])) throw new Error('Pictures could not be opened'); cur = { i: 9, j: 2, n: hn(2, 9) }; fit(); draw(); hero.classList.add('ready'); performance.mark('kukur-ready'); requestAnimationFrame(frame);
  await new Promise(calm); const l = ['k1', 'k2', 'b09']; for (let i = 0; i < 7; i++) if (i !== 3) l.push('tail' + i); const g = [];
  for (let j = 0; j < NP; j++) for (let i = 0; i < NY; i++) if (!lite || (j % 2 === 0 && i % 2 === 1)) { const far = (i % 3 ? 4 : 0) + (j % 2 ? 3 : 0) + Math.abs(i - 9) / 9; g.push([far, hn(j, i)]); if (j === 2 && i !== 9) g.push([far + 6, 'b' + two(i)]); } l.push(...g.sort((a, b) => a[0] - b[0]).map(x => x[1]));
  const worker = async () => { while (l.length) { const n = l.shift(); await file(n).then(() => fixed(n) && unpack(n)).catch(e => console.warn(e.message)); } }; await Promise.all(Array.from({ length: 6 }, worker));
}).catch(rest);
