import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const NAVY = '#16233f';
const ink = (w = .012, fur = 0) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(NAVY) } }, vertexShader: `uniform float w; ${fur ? 'attribute float len;' : ''} void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*(w${fur ? '+len*.55' : ''}),1.); }`, fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
const grad = new T.DataTexture(new Uint8Array([95, 95, 205, 255]), 4, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: grad, ...o });


/* Kukur's pictures: rendered ahead of time with real fur, so every part of the site shows the same dog. */
const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Picture missing: ' + n)); i.src = `kukur/${n}.webp?v=${n === 'walk' ? 2 : 1}`; });
const bk = { t: -9 }; addEventListener('kukur-bark', () => bk.t = performance.now() / 1000); const barking = () => { const b = performance.now() / 1000 - bk.t; return b < .7 ? Math.abs(Math.sin(b * 9)) : 0; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = toon('#16233f'), RED = toon('#e0364c'), YEL = toon('#ffc629'), WH = toon('#ffffff'), LINE = ink(.016), THIN = ink(.007);
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, line = null) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; if (line) o.add(new T.Mesh(g, line)); p.add(o); return o; };
const box = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, r), cyl = (a, b, h, s = 36) => new T.CylinderGeometry(a, b, h, s), ball = r => new T.SphereGeometry(r, 32, 24);

function auto() {
  const g = new T.Group(), GR = toon('#128a5c'), BK = toon('#26314d'), GL = new T.MeshBasicMaterial({ color: '#d5f2fb', transparent: true, opacity: .5 }), L = LINE;
  add(g, box(2.7, .62, 1.42, .14), GR, -.2, .78, 0, 0, 0, 0, L); add(g, box(.62, 1, 1, .2), GR, 1.2, .88, 0, 0, 0, 0, L); add(g, box(2.5, .1, 1.46, .04), YEL, -.2, 1.02, 0, 0, 0, 0, THIN);
  add(g, box(1.05, 1.15, 1.42, .12), YEL, -1.02, 1.6, 0, 0, 0, 0, L); add(g, box(2.75, .2, 1.52, .09), YEL, -.17, 2.24, 0, 0, 0, 0, L);
  for (const z of [.62, -.62]) add(g, cyl(.035, .035, 1.15), BK, 1.08, 1.68, z, 0, 0, .14); add(g, box(.04, .95, 1.18, .015), GL, 1.12, 1.7, 0, 0, 0, .14);
  const st = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75 }); for (const z of [.1, .28]) add(g, box(.045, .8, z === .1 ? .1 : .04, .01), st, 1.13, 1.7, z, .35, 0, .14).castShadow = false;
  add(g, box(.7, .16, 1.15, .06), BK, -.15, 1.16, 0, 0, 0, 0, THIN); add(g, box(.42, .16, .7, .06), BK, .52, 1.16, 0, 0, 0, 0, THIN); add(g, cyl(.03, .03, .8), BK, .93, 1.4, 0, Math.PI / 2); add(g, ball(.13), WH, 1.5, 1.06, 0, 0, 0, 0, L).scale.x = .5;
  const wheels = [[1.22, 0], [-.95, .62], [-.95, -.62]].map(([x, z]) => { const w = new T.Group(); w.position.set(x, .32, z); add(w, cyl(.32, .32, .17), BK, 0, 0, 0, Math.PI / 2, 0, 0, THIN); add(w, cyl(.17, .17, .19), WH, 0, 0, 0, Math.PI / 2, 0, 0, THIN); add(w, box(.26, .05, .2, .01), RED); g.add(w); return w; });
  const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const draw = () => { q.fillStyle = '#fff'; q.fillRect(0, 0, 512, 512); q.fillStyle = '#1f5fd0'; q.fillRect(0, 350, 512, 162); q.fillStyle = '#fff'; q.font = '66px "Dela Gothic One",sans-serif'; q.textAlign = 'center'; q.fillText('Your ad', 256, 453);
    q.strokeStyle = '#16233f'; q.lineWidth = 34; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(50, 100); q.lineTo(50, 185); q.arc(100, 185, 50, Math.PI, 0, true); q.lineTo(150, 100); q.moveTo(368, 236); q.lineTo(415, 100); q.lineTo(462, 236); q.moveTo(385, 195); q.lineTo(445, 195); q.stroke();
    q.fillStyle = '#ec7a26'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(260 + s * 70, 150); q.lineTo(260 + s * 62, 52); q.lineTo(260 + s * 8, 104); q.fill(); } q.beginPath(); q.arc(260, 168, 62, 0, 7); q.fillStyle = '#ec7a26'; q.fill(); q.lineWidth = 28; q.stroke(); q.fillStyle = '#16233f'; for (const [x, y, r] of [[240, 160, 9], [280, 160, 9], [260, 182, 13]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#e0364c'; q.beginPath(); q.ellipse(306, 238, 16, 34, -.5, 0, 7); q.fill(); tx.needsUpdate = true; };
  draw(); document.fonts?.load('66px "Dela Gothic One"').then(draw, () => {}); add(g, new T.PlaneGeometry(.88, .88), new T.MeshBasicMaterial({ map: tx }), -1.02, 1.6, .716); return { g, wheels };
}
function stage(el, fov) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.5 : 1.75)); r.shadowMap.enabled = true; el.append(r.domElement);
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 90); s.add(new T.HemisphereLight('#ffffff', '#9db8e0', 1.7)); const d = new T.DirectionalLight('#fffaf0', 2); d.position.set(-4, 9, 7); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); d.shadow.bias = -.0006; d.shadow.normalBias = .035; s.add(d); return { r, s, c };
}
const run = (el, S, size, tick) => {
  let on = true, t = 0, p = 0; const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; S.r.setSize(w, h, false); S.c.aspect = w / h; size(w, h); S.c.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(el); fit(); const io = new IntersectionObserver(e => on = e[0].isIntersecting); io.observe(el);
  S.r.setAnimationLoop(n => { const dt = Math.min(.05, (n - p) / 1000); p = n; if (!on) return; if (!still) t += dt; tick(t, still ? 0 : dt); S.r.render(S.s, S.c); });
};

/* The lower scenes are built only when the visitor gets close to them. */
const near = (id, make) => { const o = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); Promise.resolve().then(make).catch(e => console.warn('3D scene unavailable: ' + id, e)); }, { rootMargin: '900px' }); o.observe(document.getElementById(id)); };

load('walk').then(i => { const cut = k => { const c = document.createElement('canvas'); c.width = c.height = 260; c.getContext('2d').drawImage(i, k * 260, 0, 260, 260, 0, 0, 260, 260); return c; }, a = Array.from({ length: 26 }, (_, k) => cut(k)); window.kukurSprites = { walk: a.slice(0, 24), bark: a.slice(24) }; }).catch(e => console.warn('Walking Kukur unavailable', e));

near('stage', () => { /* Street */
  const el = document.getElementById('stage'), S = stage(el, 32), A = auto(), ride = new T.Group(); ride.add(A.g); S.s.add(ride); ride.rotation.y = -.42;
  const pm = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, opacity: 0 }), dog = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), pm), shots = {}; dog.renderOrder = 9; S.s.add(dog);
  for (const n of ['r4', 'rb', 'r0', 'r1', 'r2', 'r3', 'r5', 'r6', 'r7', 'r8']) load(n).then(i => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; shots[n] = t; }).catch(e => console.warn(e.message));
  { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(40,24,0,.6)'); g.addColorStop(1, 'rgba(40,24,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); const b = new T.Mesh(new T.PlaneGeometry(2, 1.15), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.set(-.2, 2.352, 0); ride.add(b); }
  add(S.s, new T.PlaneGeometry(90, 7), toon('#5d6f99'), 0, 0, .4, -Math.PI / 2); add(S.s, new T.PlaneGeometry(90, .5), WH, 0, .02, -3.3, -Math.PI / 2); add(S.s, new T.PlaneGeometry(90, 30), toon('#c9dcec'), 0, -.02, -14, -Math.PI / 2);
  const dash = [], city = [], sky = [], cols = ['#f7f3ea', '#bfe6ee', '#f6c08e', '#8fb8ea', '#f2f6f8', '#f4a3a6'].map(c => toon(c)), win = toon('#4a78b8'), lit = new T.MeshBasicMaterial({ color: '#e6f7fc' }), leaf = toon('#3fae7a');
  for (let i = 0; i < 16; i++) dash.push(add(S.s, new T.PlaneGeometry(1.3, .1), WH, i * 3 - 24, .01, 1.9, -Math.PI / 2));
  for (let i = 0; i < 18; i++) { const b = new T.Group(), h = 1.6 + (i * 37 % 7) * .42, w = 2.2; b.position.set(i * 2.7 - 24, 0, -5.5 - (i % 3) * .7); add(b, box(w, h, 1.6, .04), cols[i % 6], 0, h / 2, 0, 0, 0, 0, LINE); add(b, box(w + .15, .14, 1.9, .03), WH, 0, h, 0, 0, 0, 0, LINE);
    for (let y = 1.25; y < h - .4; y += .7) for (const x of [-.6, 0, .6]) { add(b, box(.34, .4, .05, .02), win, x, y, .81, 0, 0, 0, THIN); add(b, new T.PlaneGeometry(.07, .3), lit, x - .06, y, .84, 0, 0, -.3); }
    add(b, box(w * .8, .7, .06, .02), INK, 0, .4, .81); add(b, box(w * .95, .12, .6, .03), i % 2 ? RED : toon('#1f5fd0'), 0, .88, 1.05, .25, 0, 0, THIN); if (i % 3 === 1) { add(b, cyl(.07, .1, 1.3), toon('#8a5a3c'), 1.35, .65, 1.6, 0, 0, 0, THIN); add(b, new T.IcosahedronGeometry(.62, 3), leaf, 1.35, 1.7, 1.6, 0, 0, 0, LINE).scale.y = .85; } S.s.add(b); city.push(b); }
  const puff = new T.MeshToonMaterial({ color: '#ffffff', emissive: '#bcd9ee', emissiveIntensity: .35, gradientMap: WH.gradientMap }); for (let i = 0; i < 7; i++) { const c = new T.Group(); [[0, 0, 1], [1, -.15, .75], [-1.05, -.2, .7], [.45, .5, .7], [1.8, -.35, .45], [-1.8, -.38, .42]].forEach(([x, y, r]) => { const o = add(c, ball(r), puff, x, y, 0); o.castShadow = o.receiveShadow = false; }); c.scale.set(1.3, .75, .5); c.position.set(i * 8 - 26, 7.4 + (i * 5 % 4) * .9, -22); S.s.add(c); sky.push(c); }
  let mx = 0, edge = -99; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; });
  run(el, S, (w, h) => { const wide = w > 760, a = w / h; edge = wide ? -2.4 * a + 1.3 : -99; S.c.position.set(0, 2.9, wide ? 11 : Math.max(11, 9.8 / a)); S.c.lookAt(0, 2.15, 0); wide ? S.c.setViewOffset(w, h, -w * .22, 0, w, h) : S.c.clearViewOffset(); }, (t, dt) => {
    for (const w of A.wheels) w.rotation.z -= dt * 7; for (const d of dash) { d.position.x -= dt * 2.4; if (d.position.x < -24) d.position.x += 48; } for (const c of sky) { c.position.x -= dt * .25; if (c.position.x < -28) c.position.x += 56; }
    for (const b of city) { b.position.x -= dt * 1.1; if (b.position.x < -24) b.position.x += 48.6; const k = Math.min(1, Math.max(0, (b.position.x - edge) / 1.3)); b.visible = k > 0; b.scale.y = Math.max(.001, k * k * (3 - 2 * k)); }
    ride.position.y = Math.abs(Math.sin(t * 6)) * .03; const o = barking(), n = o > .35 && shots.rb ? 'rb' : 'r' + Math.round(Math.min(8, Math.max(0, 4 - mx * 9))), m = shots[n] || shots.r4; if (m && pm.map !== m) { const first = !pm.map; pm.map = m; if (first) pm.needsUpdate = true; pm.opacity = 1; } dog.position.set(-.13, 3.565 + ride.position.y + o * .06, 0); dog.rotation.z = Math.sin(t * 3) * .012; });
});

near('studio', () => { /* Outfit studio: 24 lit views of each outfit, turned by dragging */
  const el = document.getElementById('studio'), c = document.createElement('canvas'), q = c.getContext('2d'), sets = Array.from({ length: 5 }, () => []), N = 24; el.append(c); let W = 1, H = 1, o = window.kukurOutfit || 0, turn = 21, drag = null, shown = null, prev = null, a = 1, on = false, p = 0, t = 0;
  const want = (k, i) => sets[k][i] ??= load(`o${k}-${String(i).padStart(2, '0')}`).then(x => sets[k][i] = x).catch(e => { sets[k][i] = null; console.warn(e.message); }), all = k => { for (let d = 0; d <= 12; d++) for (const s of [1, -1]) want(k, (Math.round(turn) + d * s + N * 2) % N); };
  new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; const D = Math.min(devicePixelRatio, 2); c.width = W * D; c.height = H * D; q.setTransform(D, 0, 0, D, 0, 0); q.imageSmoothingQuality = 'high'; }).observe(el); new IntersectionObserver(e => on = e[0].isIntersecting).observe(el);
  want(o, 21).then(() => all(o)); addEventListener('kukur-outfit', () => { o = window.kukurOutfit || 0; all(o); });
  el.addEventListener('pointerdown', e => { drag = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (drag !== null) { turn = (turn + (e.clientX - drag) / 24 + N) % N; drag = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => drag = null);
  const oval = (y, rx, f) => { q.fillStyle = f; q.beginPath(); q.ellipse(W / 2, y, rx, rx * .17, 0, 0, 7); q.fill(); };
  const tick = n => { requestAnimationFrame(tick); const dt = Math.min(.05, (n - p) / 1000); p = n; if (!on) return; if (!still) t += dt; const i = sets[o][Math.round(turn) % N]; if (i instanceof Image && i !== shown) { prev = shown; shown = i; a = prev ? 0 : 1; } a = Math.min(1, a + dt / .09); q.clearRect(0, 0, W, H);
    const S = Math.min(H * .96, W * 1.02), F = H - Math.max(34, H * .1), R = S * .43, b = barking() * S * .03; oval(F + 26, R * 1.06, '#0f3a86'); q.fillStyle = '#0f3a86'; q.fillRect(W / 2 - R * 1.06, F, R * 2.12, 26); oval(F, R * 1.06, '#fff'); oval(F, R, '#1f5fd0'); const g = q.createRadialGradient(0, 0, 0, 0, 0, S * .32); g.addColorStop(0, 'rgba(4,14,40,.55)'); g.addColorStop(1, 'rgba(4,14,40,0)'); q.save(); q.translate(W / 2, F); q.scale(1, .2); q.fillStyle = g; q.fillRect(-S / 2, -S / 2, S, S); q.restore();
    q.save(); q.translate(W / 2, F + S * .01 - b); q.scale(1, 1 + Math.sin(t * 2) * .004); const put = (m, k) => { q.globalAlpha = k; q.drawImage(m, -S / 2, -S * .957, S, S); q.globalAlpha = 1; }; if (prev && a < 1) put(prev, 1); if (shown) put(shown, a); q.restore(); }; requestAnimationFrame(tick);
});
