// View my advertisement: reads a campaign file on the visitor's own device, draws charts and saves a PDF.
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', BLUE = '#1f5fd0', INK = '#16233f', MUTE = '#4c5a78', GRID = '#dde5f1';
const JSPDF = ['https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js', 'sha384-en/ztfPSRkGfME4KIm05joYXynqzUgbsG5nMrj/xEFAHXkeZfO3yMK8QQ+mP7p1/'];
const num = n => Math.round(n).toLocaleString('en-IN'), DAY = 864e5, day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }), full = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* Sample campaign: made-up numbers, the same every time */
const sample = () => {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [], end = Date.UTC(2026, 11, 27);
  const plan = [['Bikes', 'Koramangala', 17, .36, .24], ['Bikes', 'Indiranagar', 12, .33, .2], ['Autos', 'MG Road', 21, .27, .15], ['Autos', 'Whitefield', 13, .25, .16], ['Shop counters', 'Jayanagar', 9, .62, .52], ['AI avatar videos', 'Online', 26, .21, .11]];
  for (let d = 27; d >= 0; d--) for (const [channel, area, base, o, u] of plan) { const t = end - d * DAY, wd = new Date(t).getUTCDay(), scans = Math.round(base * (.72 + r() * .5) * (wd === 0 || wd === 6 ? 1.35 : 1) * (1 + (27 - d) * .012)), opened = Math.round(scans * o * (.85 + r() * .3)), used = Math.min(opened, Math.round(opened * u * (.7 + r() * .8))); out.push({ t, channel, area, scans, opened, used }); }
  return out;
};

/* CSV */
const cells = text => { const out = [[]]; let c = '', q = false; for (let i = 0; i < text.length; i++) { const x = text[i]; if (q) { if (x === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',' || x === ';' || x === '\t') { out.at(-1).push(c); c = ''; } else if (x === '\n') { out.at(-1).push(c); c = ''; out.push([]); } else if (x !== '\r') c += x; } out.at(-1).push(c); return out.map(r => r.map(x => x.trim())).filter(r => r.some(Boolean)); };
const when = s => { let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), y, mo, d; if (m) [, y, mo, d] = m; else if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [, d, mo, y] = m; else return NaN; const t = Date.UTC(y, mo - 1, d), k = new Date(t); return k.getUTCDate() === +d && k.getUTCMonth() === mo - 1 ? t : NaN; };
function parse(text) {
  const [head, ...body] = cells(text.replace(/^\uFEFF/, '')); if (!head) throw 'This file is empty.';
  const at = n => head.findIndex(h => h.toLowerCase().replace(/[^a-z]/g, '').startsWith(n)), col = { date: at('date'), channel: at('channel'), area: at('area'), scans: at('scan'), opened: head.findIndex(h => /open/i.test(h)), used: head.findIndex(h => /used/i.test(h)) };
  const miss = Object.keys(col).filter(k => col[k] < 0); if (miss.length) throw `This file is missing these columns: ${miss.join(', ')}. Use “Get a blank file” to see the right layout.`;
  if (!body.length) throw 'This file has no numbers in it yet.'; if (body.length > 20000) throw 'This file has more than 20,000 rows. Please split it by month.';
  return body.map((r, i) => { const t = when(r[col.date] || ''), n = k => { const v = (r[col[k]] || '0').replace(/,/g, ''); return /^\d+$/.test(v) ? +v : NaN; }, o = { t, channel: (r[col.channel] || 'Not named').slice(0, 40), area: (r[col.area] || 'Not named').slice(0, 40), scans: n('scans'), opened: n('opened'), used: n('used') };
    if (isNaN(t)) throw `Row ${i + 2}: the date should look like 2026-12-28 or 28/12/2026.`; if ([o.scans, o.opened, o.used].some(isNaN)) throw `Row ${i + 2}: scans, opened and used must be whole numbers.`; return o; });
}

let data = [], isSample = true, title = '', view;
const sum = (a, k) => a.reduce((n, x) => n + x[k], 0), group = (a, k) => { const m = new Map(); for (const x of a) { const g = m.get(x[k]) || { name: x[k], scans: 0, opened: 0, used: 0 }; g.scans += x.scans; g.opened += x.opened; g.used += x.used; m.set(x[k], g); } return [...m.values()].sort((a, b) => b.used - a.used || b.scans - a.scans); };
const rate = g => g.scans ? g.used / g.scans * 100 : 0, one = n => n.toFixed(1).replace(/\.0$/, '');

function compute() {
  const c = $('ch').value, a = $('ar').value, n = +$('range').value, set = data.filter(x => (!c || x.channel === c) && (!a || x.area === a));
  let max = -Infinity, min = Infinity; for (const x of data) { if (x.t > max) max = x.t; if (x.t < min) min = x.t; }
  const from = n ? Math.max(min, max - (n - 1) * DAY) : min, now = set.filter(x => x.t >= from), before = n && from - n * DAY >= min ? set.filter(x => x.t < from && x.t >= from - n * DAY) : null;
  const total = { scans: sum(now, 'scans'), opened: sum(now, 'opened'), used: sum(now, 'used') }, by = new Map(); for (const x of now) by.set(x.t, (by.get(x.t) || 0) + x.scans);
  const days = []; for (let t = from; t <= max && days.length < 3700; t += DAY) days.push({ t, v: by.get(t) || 0 });
  const wk = WEEK.map((name, i) => { const d = days.filter(x => (new Date(x.t).getUTCDay() + 6) % 7 === i); return { name, v: d.length ? d.reduce((s, x) => s + x.v, 0) / d.length : 0, n: d.length }; });
  const fold = l => l.length > 7 ? [...l.slice(0, 6), l.slice(6).reduce((o, x) => ({ name: 'All others', scans: o.scans + x.scans, opened: o.opened + x.opened, used: o.used + x.used }), { scans: 0, opened: 0, used: 0 })] : l;
  const ch = group(now, 'channel'), ar = group(now, 'area'); let find = 'There are no scans in this selection.';
  if (total.scans) { find = `${num(total.scans)} scans brought ${num(total.used)} ${total.used === 1 ? 'customer who used' : 'uses of'} your offer.`; if (total.used === 1) find = `${num(total.scans)} scans brought 1 use of your offer.`;
    if (ch.length > 1 && total.used) { const top = ch[0], eff = ch.filter(x => x.scans >= 30).sort((p, q) => rate(q) - rate(p))[0]; find += ` ${top.name} brought the most, with ${num(top.used)}.`; if (eff && eff !== top) find += ` ${eff.name} turned scans into customers best: ${one(rate(eff))} used per 100 scans.`; } }
  return { from, max, total, before: before && { scans: sum(before, 'scans'), opened: sum(before, 'opened'), used: sum(before, 'used') }, n, days, wk, ch: fold(ch), ar: fold(ar), find, now, filter: [c, a].filter(Boolean).join(', ') || 'All channels and areas' };
}
const steps = v => [{ name: 'Scanned', used: v.total.scans }, { name: 'Opened the offer', used: v.total.opened }, { name: 'Used the offer', used: v.total.used }];
const nice = m => { if (m <= 4) return 1; const p = 10 ** Math.floor(Math.log10(m / 4)), s = m / 4 / p; return p * (s <= 1 ? 1 : s <= 2 ? 2 : s <= 5 ? 5 : 10); };

/* On-screen charts */
const el = (p, n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.append(e); return e; };
const canvas = (id, h, label) => { const box = $(id), w = Math.max(240, box.clientWidth); box.textContent = ''; const s = el(box, 'svg', { viewBox: `0 0 ${w} ${h}`, height: h, role: 'group', 'aria-label': label }); return [s, w]; };
const tip = (x, y, big, small) => { const t = $('tip'); t.textContent = ''; const b = document.createElement('b'); b.textContent = big; t.append(b, small); t.hidden = false; const r = t.getBoundingClientRect(); t.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, x + 14)) + 'px'; t.style.top = Math.max(8, y - r.height - 12) + 'px'; };
const hide = () => $('tip').hidden = true;
const hot = (h, big, small) => { h.setAttribute('tabindex', 0); h.setAttribute('role', 'img'); h.setAttribute('aria-label', `${small}: ${big}`); h.addEventListener('pointermove', e => tip(e.clientX, e.clientY, big, small)); h.addEventListener('pointerleave', hide); h.addEventListener('focus', () => { const r = h.getBoundingClientRect(); tip(r.left + r.width / 2, r.top + 10, big, small); }); h.addEventListener('blur', hide); };
const barPath = (x, y, w, h) => { const r = Math.min(4, w); return `M${x} ${y}h${w - r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${r - w}Z`; };
function bars(id, list, label, extra) {
  const row = 50, [s, w] = canvas(id, Math.max(1, list.length) * row, label), m = Math.max(1, ...list.map(x => x.used)), W = w - 64; if (!list.length) return el(s, 'text', { x: 0, y: 24 }, 'No numbers in this selection');
  list.forEach((x, i) => { const y = i * row, L = x.used ? Math.max(3, x.used / m * W) : 0; el(s, 'text', { x: 0, y: y + 15 }, x.name.length > w / 8 ? x.name.slice(0, w / 8 - 1) + '…' : x.name); const h = el(s, 'rect', { class: 'hit', x: 0, y, width: w, height: row - 4, rx: 6 }); if (L) el(s, 'path', { class: 'm', d: barPath(0, y + 22, L, 18), fill: BLUE, 'pointer-events': 'none' }); el(s, 'text', { class: 'v', x: L + 8, y: y + 36, 'pointer-events': 'none' }, num(x.used)); hot(h, num(x.used), extra(x)); });
}
function line(v) {
  const H = 250, [s, w] = canvas('cDay', H, 'Line chart of scans each day'), l = 44, b = 28, d = v.days, m = Math.max(1, ...d.map(x => x.v)), st = nice(m), top = Math.ceil(m / st) * st, X = i => l + (d.length > 1 ? i / (d.length - 1) : .5) * (w - l - 14), Y = n => 12 + (1 - n / top) * (H - b - 12);
  for (let n = 0; n <= top; n += st) { el(s, 'line', { x1: l, x2: w, y1: Y(n), y2: Y(n), stroke: GRID }); el(s, 'text', { x: l - 8, y: Y(n) + 5, 'text-anchor': 'end' }, num(n)); }
  const k = Math.max(1, Math.ceil(d.length / Math.max(2, Math.floor(w / 95)))); for (let i = 0; i < d.length; i += k) if (X(i) < w - 20 || d.length === 1) el(s, 'text', { x: X(i), y: H - 5, 'text-anchor': i ? 'middle' : 'start' }, day(d[i].t));
  const p = d.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x.v).toFixed(1)}`).join(''); el(s, 'path', { d: `${p}L${X(d.length - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z`, fill: BLUE, opacity: .1 }); el(s, 'path', { d: p, fill: 'none', stroke: BLUE, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const hair = el(s, 'line', { y1: 12, y2: H - b, stroke: INK, opacity: 0 }), dot = el(s, 'circle', { r: 5, fill: BLUE, stroke: '#fff', 'stroke-width': 2, cx: X(d.length - 1), cy: Y(d.at(-1).v) }), h = el(s, 'rect', { class: 'hit', x: l, y: 0, width: w - l, height: H, tabindex: 0, role: 'slider', 'aria-label': 'Day', 'aria-valuemin': 1, 'aria-valuemax': d.length, 'aria-valuenow': d.length }); let at = d.length - 1;
  const show = (i, x, y) => { at = Math.max(0, Math.min(d.length - 1, i)); hair.setAttribute('x1', X(at)); hair.setAttribute('x2', X(at)); hair.setAttribute('opacity', .4); dot.setAttribute('cx', X(at)); dot.setAttribute('cy', Y(d[at].v)); h.setAttribute('aria-valuenow', at + 1); h.setAttribute('aria-valuetext', `${day(d[at].t)}: ${num(d[at].v)} scans`); const r = s.getBoundingClientRect(); tip(x ?? r.left + X(at), y ?? r.top + Y(d[at].v), `${num(d[at].v)} scans`, day(d[at].t)); };
  const end = () => { hide(); hair.setAttribute('opacity', 0); };
  h.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); show(Math.round((e.clientX - r.left - l) / (w - l - 14) * (d.length - 1)), e.clientX, e.clientY); }); h.addEventListener('pointerleave', end); h.addEventListener('focus', () => show(at)); h.addEventListener('blur', end);
  h.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); show(at + n); } });
}
function week(v) {
  const H = 200, [s, w] = canvas('cWk', H, 'Column chart of average scans by weekday'), m = Math.max(1, ...v.wk.map(x => x.v)), g = w / 7;
  v.wk.forEach((x, i) => { const h = x.v / m * (H - 58), bw = Math.min(24, g - 8), X = i * g + (g - bw) / 2, y = H - 26 - h, r = Math.min(4, h), hit = el(s, 'rect', { class: 'hit', x: i * g + 1, y: 0, width: g - 2, height: H, rx: 6 }); if (h > 0) el(s, 'path', { class: 'm', d: `M${X} ${H - 26}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - 26}Z`, fill: BLUE, 'pointer-events': 'none' }); el(s, 'text', { class: 'v', x: i * g + g / 2, y: y - 7, 'text-anchor': 'middle', 'pointer-events': 'none' }, x.n ? num(x.v) : '–'); el(s, 'text', { x: i * g + g / 2, y: H - 6, 'text-anchor': 'middle', 'pointer-events': 'none' }, x.name); hot(hit, x.n ? `${one(x.v)} scans` : 'No days', `${x.name}, average of ${x.n} ${x.n === 1 ? 'day' : 'days'}`); });
}
function worth() { const a = +$('avg').value, p = $('worth'); p.textContent = ''; if (!(a > 0) || a > 1e7) { p.textContent = 'Your estimate will show here.'; return 0; } const b = document.createElement('b'); b.textContent = '₹' + num(a * view.total.used); p.append(b, `estimated sales: ${num(view.total.used)} offers used at ₹${num(a)} each. Offers you gave are not taken off.`); return a; }
function tiles(v) {
  const box = $('tiles'); box.textContent = ''; const add = (n, val, note) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'), s = document.createElement('small'); t.textContent = n; x.textContent = val; s.textContent = note; x.append(s); d.append(t, x); box.append(d); };
  const vs = k => { if (!v.before) return ''; const b = v.before[k], d = v.total[k] - b; return b ? `${d >= 0 ? 'Up' : 'Down'} ${Math.round(Math.abs(d) / b * 100)}% on the ${v.n} days before` : ''; };
  add('Scans', num(v.total.scans), vs('scans')); add('Offers opened', num(v.total.opened), vs('opened')); add('Offers used', num(v.total.used), vs('used')); add('Used per 100 scans', one(rate(v.total)), '');
}
function draw() {
  hide(); view = compute(); const v = view; $('cName').textContent = title; $('tagS').hidden = !isSample; $('sample').hidden = isSample; $('finding').textContent = v.find; tiles(v); line(v);
  bars('cCh', v.ch, 'Bar chart of offers used by channel', x => `${x.name}, from ${num(x.scans)} scans`); bars('cAr', v.ar, 'Bar chart of offers used by area', x => `${x.name}, from ${num(x.scans)} scans`); bars('cFun', v.total.scans ? steps(v) : [], 'Bar chart of steps from scan to customer', x => `${x.name}, ${one(x.used / v.total.scans * 100)}% of scans`); week(v); worth();
  const tb = $('rows'); tb.textContent = ''; const m = new Map(); for (const x of v.now) { const k = x.channel + '\n' + x.area, g = m.get(k) || { c: x.channel, a: x.area, scans: 0, opened: 0, used: 0 }; g.scans += x.scans; g.opened += x.opened; g.used += x.used; m.set(k, g); }
  for (const g of [...m.values()].sort((a, b) => b.used - a.used)) { const tr = document.createElement('tr'); for (const c of [g.c, g.a, num(g.scans), num(g.opened), num(g.used), one(rate(g))]) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } tb.append(tr); }
}
function load(rows, name, s) { data = rows; title = name; isSample = s; for (const [id, k, all] of [['ch', 'channel', 'All channels'], ['ar', 'area', 'All areas']]) { const q = $(id); q.textContent = ''; q.append(new Option(all, '')); for (const n of [...new Set(rows.map(x => x[k]))].sort()) q.append(new Option(n, n)); } $('range').value = '0'; draw(); }
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const slug = s => s.normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'campaign';

/* PDF, drawn as sharp shapes and text (A4) */
let lib; const getLib = () => lib ??= new Promise((ok, no) => { const s = document.createElement('script'); [s.src, s.integrity] = JSPDF; s.crossOrigin = 'anonymous'; s.onload = () => ok(window.jspdf.jsPDF); s.onerror = () => { lib = null; no(); }; document.head.append(s); });
async function makePdf() {
  const P = await getLib(), v = view, d = new P({ unit: 'mm', format: 'a4' }), L = 16, R = 194; await document.fonts.ready;
  const text = (s, x, y, size = 10, o = {}) => { s = String(s).replace(/₹/g, 'Rs. ').replace(/[“”]/g, '"').replace(/…/g, '...').replace(/–/g, '-'); d.setFont('helvetica', o.b ? 'bold' : 'normal').setFontSize(size).setTextColor(o.c || INK);
    if (/[^\x20-\xff]/.test(s)) { const k = 6, c = document.createElement('canvas'), q = c.getContext('2d'), px = size * .3528 * k, f = `${o.b ? 700 : 400} ${px}px Mukta,sans-serif`; q.font = f; c.width = Math.ceil(q.measureText(s).width) + 2; c.height = Math.ceil(px * 1.6); q.font = f; q.fillStyle = o.c || INK; q.fillText(s, 0, px * 1.15); const w = Math.min(o.w || 170, c.width / k); d.addImage(c.toDataURL(), 'PNG', o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x, y - px * 1.15 / k, w, c.height / k); return 1; }
    const ls = o.w ? d.splitTextToSize(s, o.w) : [s]; d.text(ls, x, y, { align: o.a || 'left' }); return ls.length; };
  const rect = (x, y, w, h, c, r = 0) => { d.setFillColor(c); r ? d.roundedRect(x, y, w, h, r, r, 'F') : d.rect(x, y, w, h, 'F'); };
  rect(0, 0, 210, 34, '#123a9c'); text('UQA', L, 16, 22, { b: 1, c: '#ffffff' }); text('Unique Quality Advertisers', L, 23, 10, { c: '#ffffff' }); text('Campaign report', R, 16, 15, { b: 1, c: '#ffffff', a: 'right' }); text(`${full(v.from)} to ${full(v.max)}`, R, 23, 10, { c: '#ffffff', a: 'right' });
  let y = 45; y += (text(title, L, y, 16, { b: 1, w: 178 }) - 1) * 6.5 + 6; text(v.filter, L, y, 10, { c: MUTE, w: 178 }); y += 5;
  if (isSample) { rect(L, y - 1, 178, 8, '#ffc629'); text('Sample numbers, made up to explain the report. Not a real campaign.', L + 3, y + 4.3, 10, { b: 1 }); y += 11; }
  y += 3; y += text(v.find, L, y, 11, { w: 178 }) * 5 + 1;
  const T = [['Scans', num(v.total.scans)], ['Offers opened', num(v.total.opened)], ['Offers used', num(v.total.used)], ['Used per 100 scans', one(rate(v.total))]]; rect(L, y, 178, 20, INK); T.forEach((t, i) => { text(t[0], L + 4 + i * 44.5, y + 7, 9, { c: '#c9dbff' }); text(t[1], L + 4 + i * 44.5, y + 15.5, 17, { b: 1, c: '#ffffff' }); }); y += 29;
  text('Scans each day', L, y, 12, { b: 1 }); y += 5; { const h = 42, m = Math.max(1, ...v.days.map(x => x.v)), st = nice(m), top = Math.ceil(m / st) * st, x0 = L + 12, w = 178 - 14, X = i => x0 + (v.days.length > 1 ? i / (v.days.length - 1) : .5) * w, Y = n => y + (1 - n / top) * h; d.setLineWidth(.15).setDrawColor(GRID); for (let n = 0; n <= top; n += st) { d.line(x0, Y(n), x0 + w, Y(n)); text(num(n), x0 - 2, Y(n) + 1, 8, { c: MUTE, a: 'right' }); } d.setDrawColor(BLUE).setLineWidth(.55).setLineJoin('round'); v.days.forEach((p, i) => i && d.line(X(i - 1), Y(v.days[i - 1].v), X(i), Y(p.v))); if (v.days.length === 1) { d.setFillColor(BLUE); d.circle(X(0), Y(v.days[0].v), 1, 'F'); } const k = Math.ceil(v.days.length / 8); v.days.forEach((p, i) => { if (i % k === 0 && X(i) < R - 5) text(day(p.t), X(i), y + h + 5, 8, { c: MUTE, a: i ? 'center' : 'left' }); }); y += h + 15; }
  const chart = (name, list, x, y) => { text(name, x, y, 12, { b: 1 }); if (!list.length) return text('No numbers in this selection', x, y + 8, 9, { c: MUTE }); const m = Math.max(1, ...list.map(q => q.used)); list.forEach((q, i) => { const Y = y + 7 + i * 10.2, w = q.used / m * 66; text(q.name.length > 38 ? q.name.slice(0, 37) + '…' : q.name, x, Y, 9, { c: MUTE }); if (w) rect(x, Y + 1.5, Math.max(.6, w), 4, BLUE); text(num(q.used), x + w + 2, Y + 4.8, 9, { b: 1 }); }); };
  const foot = () => { text('UQA Unique Quality Advertisers  |  +91 75189 87201  |  uniquequalityadvertisers@gmail.com', L, 289, 8.5, { c: MUTE }); text(`Page ${d.getNumberOfPages()}`, R, 289, 8.5, { c: MUTE, a: 'right' }); };
  const h1 = 14 + Math.max(v.ch.length, v.ar.length, 1) * 10.2, room = n => { if (y + n > 280) { foot(); d.addPage(); y = 22; } };
  room(h1); chart('Offers used by channel', v.ch, L, y); chart('Offers used by area', v.ar, 110, y); y += h1;
  room(46); chart('From scan to customer', v.total.scans ? steps(v) : [], L, y); text('Average scans by weekday', 110, y, 12, { b: 1 }); { const m = Math.max(1, ...v.wk.map(x => x.v)); v.wk.forEach((x, i) => { const h = x.v / m * 22, X = 110 + i * 12; if (h) rect(X + 2, y + 34 - h, 6, h, BLUE); text(x.n ? num(x.v) : '-', X + 5, y + 32.5 - h, 8.5, { b: 1, a: 'center' }); text(x.name, X + 5, y + 38.5, 8.5, { c: MUTE, a: 'center' }); }); } y += 50;
  const a = worth(); if (a) { room(24); rect(L, y, 178, 18, '#dff3f8'); text(`Estimated sales: Rs. ${num(a * v.total.used)}`, L + 4, y + 7.5, 13, { b: 1 }); text(`${num(v.total.used)} offers used at Rs. ${num(a)} each. Offers given are not taken off.`, L + 4, y + 13.5, 9.5); y += 26; }
  room(18); text('A scan is counted, not a person: someone who scans twice counts twice. People who only saw the ad are not included.', L, y, 9, { c: MUTE, w: 178 }); foot();
  return d.output('blob');
}
async function pdf() { const bs = [$('pdf'), $('pdfTop')], old = bs.map(b => b.textContent); bs.forEach(b => { b.disabled = true; b.textContent = 'Preparing…'; }); $('msg').textContent = ''; try { save(await makePdf(), `UQA-report-${slug(title)}.pdf`); } catch (e) { console.error(e); $('msg').textContent = 'The PDF could not be made. Check your internet connection and try again.'; $('msg').scrollIntoView({ block: 'center' }); } bs.forEach((b, i) => { b.disabled = false; b.textContent = old[i]; }); }

const HEAD = 'date,channel,area,scans,offers opened,offers used\n', safe = s => { s = /^[=+\-@]/.test(s) ? "'" + s : s; return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
$('pdf').onclick = $('pdfTop').onclick = pdf; for (const i of ['range', 'ch', 'ar']) $(i).onchange = draw; $('avg').oninput = worth;
$('csv').onclick = () => save(new Blob(['\uFEFF' + HEAD + view.now.map(x => [new Date(x.t).toISOString().slice(0, 10), safe(x.channel), safe(x.area), x.scans, x.opened, x.used].join(',')).join('\n')], { type: 'text/csv' }), `UQA-numbers-${slug(title)}.csv`);
$('tpl').onclick = () => save(new Blob([HEAD + '2026-12-28,Bikes,Koramangala,0,0,0\n2026-12-28,Autos,MG Road,0,0,0\n'], { type: 'text/csv' }), 'UQA-campaign-blank.csv');
$('sample').onclick = () => { $('msg').textContent = ''; load(sample(), 'Sample cafe launch', true); };
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('msg').textContent = ''; try { if (f.size > 5e6) throw 'This file is larger than 5 MB.'; load(parse(await f.text()), f.name.replace(/\.[^.]+$/, '').slice(0, 80), false); $('cName').scrollIntoView({ block: 'center' }); } catch (x) { $('msg').textContent = typeof x === 'string' ? x : 'This file could not be read. Please use the CSV file from UQA.'; } };
let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 150); } });
load(sample(), 'Sample cafe launch', true);
