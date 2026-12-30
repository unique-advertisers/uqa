// View my advertisement: reads a campaign file on the visitor's own device, draws charts and saves a PDF.
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', BLUE = '#1f5fd0', INK = '#16233f', MUTE = '#4c5a78', GRID = '#dde5f1', HUES = ['#1f5fd0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'], REST = '#9aa6bd', SHADE = ['#dbe7fb', '#a9c6f5', '#6f9fea', '#2f6fdc', '#123f96'];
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
  const miss = Object.keys(col).filter(k => col[k] < 0); if (miss.length) throw `This file is missing these columns: ${miss.join(', ')}. Use “Get a blank campaign file”, under the table, to see the right layout.`;
  if (!body.length) throw 'This file has no numbers in it yet.'; if (body.length > 20000) throw 'This file has more than 20,000 rows. Please split it by month.';
  return body.map((r, i) => { const t = when(r[col.date] || ''), n = k => { const v = (r[col[k]] || '0').replace(/,/g, ''); return /^\d+$/.test(v) ? +v : NaN; }, o = { t, channel: (r[col.channel] || 'Not named').slice(0, 40), area: (r[col.area] || 'Not named').slice(0, 40), scans: n('scans'), opened: n('opened'), used: n('used') };
    if (isNaN(t)) throw `Row ${i + 2}: the date should look like 2026-12-28 or 28/12/2026.`; if ([o.scans, o.opened, o.used].some(isNaN)) throw `Row ${i + 2}: scans, opened and used must be whole numbers.`; return o; });
}

let data = [], isSample = true, title = '', view;
const sum = (a, k) => a.reduce((n, x) => n + x[k], 0), group = (a, k) => { const m = new Map(); for (const x of a) { const g = m.get(x[k]) || { name: x[k], scans: 0, opened: 0, used: 0 }; g.scans += x.scans; g.opened += x.opened; g.used += x.used; m.set(x[k], g); } return [...m.values()].sort((a, b) => b.used - a.used || b.scans - a.scans); };
const of100 = n => n <= 0 ? '0' : n < 1 ? 'fewer than 1' : num(n), share = (a, b) => b ? Math.round(a / b * 100) : 0, LONG = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const rate = g => g.scans ? g.used / g.scans * 100 : 0, one = n => n.toFixed(1).replace(/\.0$/, '');

function compute() {
  const c = $('ch').value, a = $('ar').value, n = +$('range').value, set = data.filter(x => (!c || x.channel === c) && (!a || x.area === a));
  let max = -Infinity, min = Infinity; for (const x of data) { if (x.t > max) max = x.t; if (x.t < min) min = x.t; }
  const from = n ? Math.max(min, max - (n - 1) * DAY) : min, now = set.filter(x => x.t >= from), before = n && from - n * DAY >= min ? set.filter(x => x.t < from && x.t >= from - n * DAY) : null;
  const total = { scans: sum(now, 'scans'), opened: sum(now, 'opened'), used: sum(now, 'used') }, by = new Map(); for (const x of now) by.set(x.t, (by.get(x.t) || 0) + x.scans);
  const days = []; for (let t = from; t <= max && days.length < 3700; t += DAY) days.push({ t, v: by.get(t) || 0 });
  const wk = WEEK.map((name, i) => { const d = days.filter(x => (new Date(x.t).getUTCDay() + 6) % 7 === i); return { name, v: d.length ? d.reduce((s, x) => s + x.v, 0) / d.length : 0, n: d.length }; });
  const fold = (l, k) => l.length > k ? [...l.slice(0, k - 1), l.slice(k - 1).reduce((o, x) => ({ name: 'All others', rest: true, scans: o.scans + x.scans, opened: o.opened + x.opened, used: o.used + x.used }), { scans: 0, opened: 0, used: 0 })] : l;
  const all = group(now, 'channel'), places = group(now, 'area');
  return { from, max, total, before: before && { scans: sum(before, 'scans'), opened: sum(before, 'opened'), used: sum(before, 'used') }, n, days, wk, all, ch: fold(all, 6), ar: fold(places, 7), now, filter: [c, a].filter(Boolean).join(', ') || 'All ads and places' };
}
/* The words. Every sentence is worked out from the numbers, and the PDF uses the same ones. [plain text, highlighted text, plain text] */
function words(v) {
  const t = v.total, r = rate(t), w = {}, best = v.ch.filter(x => !x.rest)[0], place = v.ar.filter(x => !x.rest)[0], times = n => n === 1 ? '1 time' : `${num(n)} times`;
  const rated = v.all.filter(x => x.scans >= 30).sort((a, b) => rate(b) - rate(a)).slice(0, 7); w.rated = rated;
  w.big = t.scans ? `Your offer was used ${times(t.used)}` : 'No scans here yet'; w.note = t.scans ? `People scanned your ads ${times(t.scans)} between ${day(v.from)} and ${day(v.max)}.` : 'Choose other days, ads or places above.';
  w.people = t.scans ? ['', `${of100(r)} used your offer`, hundred(v)[1] ? `. Another ${hundred(v)[1]} opened it but did not use it.` : '.'] : ['No scans to show.', '', ''];
  w.ch = !t.used ? ['No offers used yet.', '', ''] : v.all.length < 2 ? ['All of them came from ', best.name, '.'] : ['Most came from ', best.name, `: ${num(best.used)} of ${num(t.used)}.`];
  w.ar = !t.used ? ['No offers used yet.', '', ''] : v.ar.length < 2 ? ['All of them came from ', place.name, '.'] : ['Most came from ', place.name, `: ${num(place.used)} of ${num(t.used)}.`];
  w.rate = !t.used ? ['No offers used yet.', '', ''] : !rated.length ? ['There are too few scans to tell yet.', '', ''] : ['', rated[0].name, `: out of every 100 scans, ${of100(rate(rated[0]))} used the offer.`];
  const wk = v.wk.filter(x => x.n && x.v > 0).sort((a, b) => b.v - a.v), avg = v.days.length ? t.scans / v.days.length : 0; w.hot = v.days.length >= 7 && wk.length > 2 ? wk.slice(0, 2).sort((a, b) => WEEK.indexOf(a.name) - WEEK.indexOf(b.name)) : [];
  w.wk = w.hot.length ? ['', `${LONG[w.hot[0].name]} and ${LONG[w.hot[1].name]}`, ' bring the most scans.'] : ['This needs more days. Choose “Whole campaign”, or wait a little.', '', ''];
  const top = v.days.reduce((a, b) => b.v > a.v ? b : a, v.days[0] || { v: 0 }); w.cal = top.v ? ['Darker means more scans. Best day: ', day(top.t), `, with ${num(top.v)}.`] : ['No scans to show.', '', ''];
  const h = Math.floor(v.days.length / 2), mean = l => l.reduce((n, x) => n + x.v, 0) / (l.length || 1), a = mean(v.days.slice(0, h)), b = mean(v.days.slice(-h || undefined)), g = a ? (b - a) / a * 100 : 0;
  w.day = v.days.length < 8 || !a ? ['This needs more days. Choose “Whole campaign”, or wait a little.', '', ''] : Math.abs(g) < 5 ? ['', 'About the same', `: around ${num(b)} scans a day.`] : ['', g > 0 ? 'Yes, going up' : 'No, going down', `: about ${num(a)} scans a day in the first half, and ${num(b)} in the second half.`];
  const do_ = w.todo = [], low = rated.at(-1);
  if (t.used < 20) do_.push(['Wait for more scans', 'There are too few numbers here to give good advice yet.']);
  else {
    if (rated.length > 1 && rate(rated[0]) > r * 1.15) do_.push([`Do more with this ad: ${rated[0].name}`, `Out of every 100 scans, ${of100(rate(rated[0]))} used the offer. For all your ads together it is ${of100(r)}.`]);
    if (rated.length > 1 && low.scans >= 100 && rate(low) < r * .75) do_.push([`Improve this ad: ${low.name}`, `People scanned it ${times(low.scans)}, but only ${of100(rate(low))} out of 100 used the offer. Try a new picture, message or offer.`]);
    if (w.hot.length && Math.min(w.hot[0].v, w.hot[1].v) > avg * 1.1) do_.push([`Put your best offer on ${LONG[w.hot[0].name]} and ${LONG[w.hot[1].name]}`, 'More people scan your ads on these days.']);
    if (do_.length < 3 && t.opened / t.scans < .5) do_.push(['Make the offer easier to understand', `Out of every 100 scans, ${of100(100 - t.opened / t.scans * 100)} left before opening the offer.`]);
    if (do_.length < 3 && v.ar.length > 1) do_.push([`Add more ads in ${place.name}`, `It brought ${num(place.used)} of the ${num(t.used)} offers used.`]);
    if (!do_.length) do_.push(['Keep going', 'Your ads are working about equally well. Check again after a week.']);
  }
  return w;
}
const nice = m => { if (m <= 4) return 1; const p = 10 ** Math.floor(Math.log10(m / 4)), s = m / 4 / p; return p * (s <= 1 ? 1 : s <= 2 ? 2 : s <= 5 ? 5 : 10); };

/* On-screen charts */
const el = (p, n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.append(e); return e; };
const canvas = (id, h, label) => { const box = $(id), w = Math.max(240, box.clientWidth); box.textContent = ''; const s = el(box, 'svg', { viewBox: `0 0 ${w} ${h}`, height: h, role: 'group', 'aria-label': label }); return [s, w]; };
const tip = (x, y, big, small) => { const t = $('tip'); t.textContent = ''; const b = document.createElement('b'); b.textContent = big; t.append(b, small); t.hidden = false; const r = t.getBoundingClientRect(); t.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, x + 14)) + 'px'; t.style.top = Math.max(8, y - r.height - 12) + 'px'; };
const hide = () => $('tip').hidden = true;
const hot = (h, big, small) => { h.setAttribute('tabindex', 0); h.setAttribute('role', 'img'); h.setAttribute('aria-label', `${small}: ${big}`); h.addEventListener('pointermove', e => tip(e.clientX, e.clientY, big, small)); h.addEventListener('pointerleave', hide); h.addEventListener('focus', () => { const r = h.getBoundingClientRect(); tip(r.left + r.width / 2, r.top + 10, big, small); }); h.addEventListener('blur', hide); };
const barPath = (x, y, w, h) => { const r = Math.min(4, w); return `M${x} ${y}h${w - r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${r - w}Z`; };
function bars(id, list, label, extra, val = x => x.used, show = num, best = false) {
  const row = 50, [s, w] = canvas(id, Math.max(1, list.length) * row, label), m = Math.max(1, ...list.map(val)), W = w - 64; if (!list.length) return el(s, 'text', { x: 0, y: 24 }, 'Nothing to show yet');
  list.forEach((x, i) => { const n = val(x), y = i * row, L = n ? Math.max(3, n / m * W) : 0; el(s, 'text', { x: 0, y: y + 15 }, x.name.length > w / 8 ? x.name.slice(0, w / 8 - 1) + '…' : x.name); const h = el(s, 'rect', { class: 'hit', x: 0, y, width: w, height: row - 4, rx: 6 }); if (L) el(s, 'path', { class: 'm', d: barPath(0, y + 22, L, 18), fill: best && i ? SHADE[1] : BLUE, 'pointer-events': 'none' }); el(s, 'text', { class: 'v', x: L + 8, y: y + 36, 'pointer-events': 'none' }, show(n)); hot(h, show(n), extra(x)); });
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
  v.wk.forEach((x, i) => { const h = x.v / m * (H - 58), bw = Math.min(44, g - 8), X = i * g + (g - bw) / 2, y = H - 26 - h, r = Math.min(4, h), hit = el(s, 'rect', { class: 'hit', x: i * g + 1, y: 0, width: g - 2, height: H, rx: 6 }); if (h > 0) el(s, 'path', { class: 'm', d: `M${X} ${H - 26}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - 26}Z`, fill: v.w.hot.includes(x) ? BLUE : SHADE[1], 'pointer-events': 'none' }); el(s, 'text', { class: 'v', x: i * g + g / 2, y: y - 7, 'text-anchor': 'middle', 'pointer-events': 'none' }, x.n ? num(x.v) : '–'); el(s, 'text', { x: i * g + g / 2, y: H - 6, 'text-anchor': 'middle', 'pointer-events': 'none' }, x.name); hot(hit, x.n ? `${one(x.v)} scans` : 'No days', `${x.name}, average of ${x.n} ${x.n === 1 ? 'day' : 'days'}`); });
}
function pie(v) {
  const box = $('cPie'); box.textContent = ''; if (!v.total.used) { box.textContent = 'Nothing to show yet'; return; }
  const wrap = document.createElement('div'), pic = document.createElement('div'), key = document.createElement('ul'); wrap.className = 'split'; key.className = 'key'; wrap.append(pic, key); box.append(wrap);
  const s = el(pic, 'svg', { viewBox: '0 0 200 200', role: 'group', 'aria-label': 'Pie chart of offers used for each type of ad' }), list = v.ch.filter(x => x.used); let a = -Math.PI / 2;
  for (const x of list) { const p = x.used / v.total.used, e = a + p * 2 * Math.PI, at = (r, t) => `${(100 + r * Math.cos(t)).toFixed(2)} ${(100 + r * Math.sin(t)).toFixed(2)}`, big = p > .5 ? 1 : 0;
    const d = p > .9999 ? 'M100 2A98 98 0 1 1 99.99 2ZM100 42A58 58 0 1 0 100.01 42Z' : `M${at(98, a)}A98 98 0 ${big} 1 ${at(98, e)}L${at(58, e)}A58 58 0 ${big} 0 ${at(58, a)}Z`; hot(el(s, 'path', { class: 'pie', d, fill: hue(x), stroke: '#fff', 'stroke-width': 3 }), `${num(x.used)} offers used`, `${x.name}, ${share(x.used, v.total.used)}% of all`); a = e; }
  el(s, 'text', { class: 'mid', x: 100, y: 106, 'text-anchor': 'middle' }, num(v.total.used)); el(s, 'text', { x: 100, y: 126, 'text-anchor': 'middle' }, 'offers used');
  for (const x of v.ch) { const li = document.createElement('li'), i = document.createElement('i'), n = document.createElement('span'), b = document.createElement('b'); i.style.background = hue(x); n.textContent = x.name; b.textContent = `${num(x.used)} (${share(x.used, v.total.used)}%)`; li.append(i, n, b); key.append(li); }
}
const PERSON = 'M10 1.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM3 20v-3.500a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6V20z', PEOPLE = ['#123f96', '#f2a600', '#d5dfef'];
const hundred = v => { const u = Math.round(rate(v.total)), o = Math.max(u, Math.round(v.total.scans ? v.total.opened / v.total.scans * 100 : 0)); return [u, o - u, 100 - o]; };
function people(v) {
  const box = $('cPeople'); box.textContent = ''; if (!v.total.scans) { box.textContent = 'Nothing to show yet'; return; }
  const n = hundred(v), wrap = document.createElement('div'), pic = document.createElement('div'), key = document.createElement('ul'); wrap.className = 'split'; key.className = 'key'; wrap.append(pic, key); box.append(wrap);
  const s = el(pic, 'svg', { viewBox: '0 0 218 238', role: 'img', 'aria-label': `Picture of 100 scans: ${n[0]} used the offer, ${n[1]} only opened it, ${n[2]} only scanned` });
  for (let i = 0; i < 100; i++) el(s, 'path', { d: PERSON, transform: `translate(${i % 10 * 22} ${Math.floor(i / 10) * 24})`, fill: PEOPLE[i < n[0] ? 0 : i < n[0] + n[1] ? 1 : 2] });
  ['Used the offer', 'Opened it, but did not use it', 'Only scanned'].forEach((t, k) => { const li = document.createElement('li'), i = document.createElement('i'), q = document.createElement('span'), b = document.createElement('b'); i.style.background = PEOPLE[k]; q.textContent = t; b.textContent = n[k]; li.append(i, q, b); key.append(li); });
}
function calendar(v) {
  const box = $('cCal'); box.textContent = ''; const g = document.createElement('div'); g.className = 'cal'; const add = (n, t, c) => { const e = document.createElement(n); if (t) e.textContent = t; if (c) e.className = c; g.append(e); return e; };
  for (const w of WEEK) add('b', w); const wd = t => (new Date(t).getUTCDay() + 6) % 7, last = v.days.at(-1).t, start = Math.max(v.days[0].t, last - (wd(last) + 35) * DAY), days = v.days.filter(x => x.t >= start), m = Math.max(1, ...days.map(x => x.v)), lo = Math.min(...days.map(x => x.v));
  for (let i = 0; i < wd(start); i++) add('span', '', 'none');
  for (const x of days) { const k = !x.v ? -1 : m === lo ? 2 : Math.min(4, Math.floor((x.v - lo) / (m - lo) * 5)), e = add('span', num(x.v)), d = document.createElement('small'); d.textContent = day(x.t); e.prepend(d); e.style.background = k < 0 ? '#f3f7fd' : SHADE[k]; e.style.color = k > 2 ? '#fff' : INK; }
  box.append(g); if (start > v.days[0].t) { const p = document.createElement('p'); p.className = 'small'; p.textContent = 'Showing the last six weeks.'; box.append(p); }
}
function money(v) {
  const ok = (n, m) => n > 0 && n <= m ? n : 0, a = ok(+$('avg').value, 1e7), c = ok(+$('paid').value, 1e9), u = v.total.used, out = [];
  if (a && u) out.push([`₹${num(a * u)}`, `estimated sales: ${num(u)} offers used, at ₹${num(a)} each.`]);
  if (c && u) out.push([`₹${num(c / u)}`, 'is what you paid for each offer used.']);
  if (a && c && u) { const x = a * u / c; out.push([`₹${x >= 10 ? num(x) : one(x)} back`, 'in estimated sales for every ₹1 you paid.']); }
  return out;
}
function worth() {
  const box = $('worth'), m = money(view); box.textContent = ''; const add = (b, t) => { const p = document.createElement('p'); if (b) { const e = document.createElement('b'); e.textContent = b; p.append(e); } p.append(t); box.append(p); };
  if (!m.length) return add('', view.total.used ? 'Your answer will show here.' : 'There are no offers used in this selection.'); m.forEach(x => add(...x)); add('', 'This is sales, not profit. The discount you gave is not taken off.' + ($('ch').value || $('ar').value || $('range').value !== '0' ? ' It covers only the days, ads and places chosen above, so enter what you paid for those.' : ''));
}
const ICON = {
  scan: '<rect x="14" y="4" width="30" height="50" rx="6" fill="#fff"/><rect x="18" y="10" width="22" height="36" rx="2" fill="#bfe6ee"/><path d="M21 16h7v7h-7zM30 16h7v7h-7zM21 25h7v7h-7zM31 26h2v2h-2zM34 29h3v3h-3zM21 36h16v3H21z" fill="#16233f"/><circle cx="29" cy="50" r="1.800" fill="#16233f"/>',
  open: '<path d="M6 18h46v8a5 5 0 0 0 0 10v8H6v-8a5 5 0 0 0 0-10z" fill="#ffc629"/><path d="M36 20v22" stroke="#16233f" stroke-width="2" stroke-dasharray="3 3"/><text x="21" y="38" font-family="Mukta,sans-serif" font-weight="700" font-size="18" text-anchor="middle" fill="#16233f">%</text>',
  use: '<path d="M8 26h42v26H8z" fill="#fff"/><path d="M6 12h46l3 12a6 6 0 0 1-11 2 6 6 0 0 1-10 0 6 6 0 0 1-10 0 6 6 0 0 1-10 0 6 6 0 0 1-11-2z" fill="#e0364c"/><path d="m20 40 6 6 13-13" fill="none" stroke="#008a17" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
};
function steps(v) {
  const box = $('steps'), t = v.total; box.textContent = ''; const vs = k => { if (!v.before || !v.before[k]) return ''; const d = t[k] - v.before[k]; return d ? ` ${d > 0 ? 'Up' : 'Down'} ${share(Math.abs(d), v.before[k])}% from the ${v.n} days before.` : ' Same as the days before.'; };
  [['scan', 'scans', 'They scanned your QR code', 'With a phone, or by tapping a link.'], ['open', 'opened', 'They opened your offer', t.scans ? `${of100(t.opened / t.scans * 100)} out of every 100 scans.` : ''], ['use', 'used', 'They came and used it', t.scans ? `${of100(rate(t))} out of every 100 scans.` : '']].forEach(([i, k, a, n]) => { const li = document.createElement('li'); li.innerHTML = `<svg viewBox="0 0 58 58" aria-hidden="true">${ICON[i]}</svg>`; for (const [tag, x] of [['b', num(t[k])], ['span', a], ['small', n + vs(k)]]) { const e = document.createElement(tag); e.textContent = x; li.append(e); } box.append(li); });
}
const say = (id, [a, b, c]) => { const p = $(id), e = document.createElement('b'); e.textContent = b; p.textContent = ''; p.append(a, e, c); };
let slot = new Map(); const hue = x => x.rest ? REST : HUES[slot.get(x.name)] || REST; // an ad keeps its colour when the choices change
function draw() {
  hide(); view = compute(); const v = view, w = v.w = words(v); $('cName').textContent = title; $('tagS').hidden = !isSample; $('sample').hidden = isSample; $('big').textContent = w.big; $('bigNote').textContent = w.note;
  for (const [id, k] of [['aPeople', 'people'], ['aCh', 'ch'], ['aAr', 'ar'], ['aRate', 'rate'], ['aWk', 'wk'], ['aCal', 'cal'], ['aDay', 'day']]) say(id, w[k]);
  steps(v); people(v); pie(v); calendar(v); line(v); week(v); worth();
  bars('cAr', v.ar, 'Bar chart of offers used in each place', x => `${x.name}, from ${num(x.scans)} scans`, x => x.used, num, true); bars('cRate', v.total.used ? w.rated : [], 'Bar chart of offers used out of every 100 scans, for each type of ad', x => `${x.name}, out of every 100 scans`, rate, of100, true);
  $('todo').textContent = ''; for (const [b, t] of w.todo) { const li = document.createElement('li'), e = document.createElement('b'), q = document.createElement('span'); e.textContent = b; q.textContent = t; li.append(e, q); $('todo').append(li); }
  const tb = $('rows'); tb.textContent = ''; const m = new Map(); for (const x of v.now) { const k = x.channel + '\n' + x.area, g = m.get(k) || { c: x.channel, a: x.area, scans: 0, opened: 0, used: 0 }; g.scans += x.scans; g.opened += x.opened; g.used += x.used; m.set(k, g); }
  for (const g of [...m.values()].sort((a, b) => b.used - a.used)) { const tr = document.createElement('tr'); for (const c of [g.c, g.a, num(g.scans), num(g.opened), num(g.used), one(rate(g))]) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } tb.append(tr); }
}
function load(rows, name, s) { data = rows; slot = new Map(group(rows, 'channel').map((g, i) => [g.name, i])); $('avg').value = $('paid').value = ''; title = name; isSample = s; for (const [id, k, all] of [['ch', 'channel', 'All ads'], ['ar', 'area', 'All places']]) { const q = $(id); q.textContent = ''; q.append(new Option(all, '')); for (const n of [...new Set(rows.map(x => x[k]))].sort()) q.append(new Option(n, n)); } $('range').value = '0'; draw(); }
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const slug = s => s.normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'campaign';

/* PDF, drawn as sharp shapes and text (A4) */
let lib; const getLib = () => lib = lib || new Promise((ok, no) => { const s = document.createElement('script'); [s.src, s.integrity] = JSPDF; s.crossOrigin = 'anonymous'; s.onload = () => ok(window.jspdf.jsPDF); s.onerror = () => { lib = null; no(); }; document.head.append(s); });
async function makePdf() {
  const P = await getLib(), v = view, d = new P({ unit: 'mm', format: 'a4' }), L = 16, R = 194; await document.fonts.ready;
  const text = (s, x, y, size = 10, o = {}) => { s = String(s).replace(/₹/g, 'Rs. ').replace(/[“”]/g, '"').replace(/…/g, '...').replace(/–/g, '-'); d.setFont('helvetica', o.b ? 'bold' : 'normal').setFontSize(size).setTextColor(o.c || INK);
    if (/[^\x20-\xff]/.test(s)) { const k = 6, c = document.createElement('canvas'), q = c.getContext('2d'), px = size * .3528 * k, f = `${o.b ? 700 : 400} ${px}px Mukta,sans-serif`; q.font = f; c.width = Math.ceil(q.measureText(s).width) + 2; c.height = Math.ceil(px * 1.6); q.font = f; q.fillStyle = o.c || INK; q.fillText(s, 0, px * 1.15); const w = Math.min(o.w || 170, c.width / k); d.addImage(c.toDataURL(), 'PNG', o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x, y - px * 1.15 / k, w, c.height / k, undefined, 'FAST'); return 1; }
    const ls = o.w ? d.splitTextToSize(s, o.w) : [s]; d.text(ls, x, y, { align: o.a || 'left' }); return ls.length; };
  const rect = (x, y, w, h, c, r = 0) => { d.setFillColor(c); r ? d.roundedRect(x, y, w, h, r, r, 'F') : d.rect(x, y, w, h, 'F'); };
  rect(0, 0, 210, 34, '#123a9c'); text('UQA', L, 16, 22, { b: 1, c: '#ffffff' }); text('Unique Quality Advertisers', L, 23, 10, { c: '#ffffff' }); text('Campaign report', R, 16, 15, { b: 1, c: '#ffffff', a: 'right' }); text(`${full(v.from)} to ${full(v.max)}`, R, 23, 10, { c: '#ffffff', a: 'right' });
  let y = 45; y += (text(title, L, y, 16, { b: 1, w: 178 }) - 1) * 6.5 + 6; text(v.filter, L, y, 10, { c: MUTE, w: 178 }); y += 5;
  if (isSample) { rect(L, y - 1, 178, 8, '#ffc629'); text('Example with made-up numbers. Not a real campaign.', L + 3, y + 4.3, 10, { b: 1 }); y += 11; }
  const w = v.w, line_ = q => q.join(''), foot = () => { text('UQA Unique Quality Advertisers  |  +91 75189 87201  |  uniquequalityadvertisers@gmail.com', L, 289, 8.5, { c: MUTE }); text(`Page ${d.getNumberOfPages()}`, R, 289, 8.5, { c: MUTE, a: 'right' }); };
  const room = n => { if (y + n > 281) { foot(); d.addPage(); y = 22; } }, head = (t, q, x, W) => { const a = text(t, x, y, 12, { b: 1, w: W }); return 5 * a + text(line_(q), x, y + 5 * a, 9.5, { c: MUTE, w: W }) * 4.4 + 2; };
  y += 5; text(w.big, L, y, 20, { b: 1, w: 178 }); y += 7; y += text(w.note, L, y, 11, { w: 178 }) * 5 + 2;
  [['They scanned your QR code', v.total.scans], ['They opened your offer', v.total.opened], ['They came and used it', v.total.used]].forEach((t, i) => { const x = L + i * 61; rect(x, y, 56, 22, INK, 2); text(num(t[1]), x + 4, y + 10, 18, { b: 1, c: '#ffffff' }); text(t[0], x + 4, y + 17, 9, { c: '#c9dbff' }); if (i < 2) { d.setFillColor(INK); d.triangle(x + 57.5, y + 8.5, x + 57.5, y + 13.5, x + 60, y + 11, 'F'); } }); y += 33;
  const key = (list, x, Y, W) => list.forEach(([c, n, b], i) => { rect(x, Y + i * 7 - 3, 4, 4, c, .8); text(n.length > 24 ? n.slice(0, 23) + '…' : n, x + 6, Y + i * 7, 9); text(b, x + W, Y + i * 7, 9, { b: 1, a: 'right' }); });
  { room(98); const a = head('Out of every 100 scans', w.people, L, 84), b = head('Which ad brought the most customers?', w.ch, 110, 84), Y = y + Math.max(a, b) + 2;
    if (v.total.scans) { const n = hundred(v); for (let i = 0; i < 100; i++) { d.setFillColor(PEOPLE[i < n[0] ? 0 : i < n[0] + n[1] ? 1 : 2]); d.circle(L + 2 + i % 10 * 4.6, Y + 2 + Math.floor(i / 10) * 4.6, 1.8, 'F'); } key([[PEOPLE[0], 'Used the offer', n[0]], [PEOPLE[1], 'Only opened it', n[1]], [PEOPLE[2], 'Only scanned', n[2]]], L + 50, Y + 16, 32); }
    if (v.total.used) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 640; let a = -Math.PI / 2; for (const x of v.ch.filter(x => x.used)) { const e = a + x.used / v.total.used * 2 * Math.PI; q.beginPath(); q.arc(320, 320, 312, a, e); q.arc(320, 320, 180, e, a, true); q.closePath(); q.fillStyle = hue(x); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 8; q.stroke(); a = e; } d.addImage(c.toDataURL(), 'PNG', 110, Y, 34, 34, undefined, 'FAST'); text(num(v.total.used), 127, Y + 19, 13, { b: 1, a: 'center' }); key(v.ch.map(x => [hue(x), x.name, `${share(x.used, v.total.used)}%`]), 149, Y + 5, 45); }
    y = Y + 56; }
  const chart = (list, val, show, x, y) => { if (!list.length) return text('Nothing to show yet', x, y + 4, 9, { c: MUTE }); const m = Math.max(1, ...list.map(val)); list.forEach((q, i) => { const Y = y + 3 + i * 9.6, W = val(q) / m * 66; text(q.name.length > 38 ? q.name.slice(0, 37) + '…' : q.name, x, Y, 9, { c: MUTE }); if (W) rect(x, Y + 1.4, Math.max(.6, W), 3.8, i ? SHADE[1] : BLUE); text(show(val(q)), x + W + 2, Y + 4.6, 9, { b: 1 }); }); };
  { const rated = v.total.used ? w.rated : [], n = Math.max(v.ar.length, rated.length, 1) * 9.6; room(n + 30); const a = head('Where did they come from?', w.ar, L, 84), b = head('Best at turning a scan into a customer', w.rate, 110, 84), Y = y + Math.max(a, b); chart(v.ar, x => x.used, num, L, Y); chart(rated, rate, of100, 110, Y); y = Y + n + 10; }
  { room(72); const Y = y + head('Which days are busiest?', w.wk, L, 178), m = Math.max(1, ...v.wk.map(x => x.v)); v.wk.forEach((x, i) => { const h = x.v / m * 24, X = L + i * 25; if (h) rect(X + 4, Y + 32 - h, 14, h, w.hot.includes(x) ? BLUE : SHADE[1]); text(x.n ? num(x.v) : '-', X + 11, Y + 30.5 - h, 9, { b: 1, a: 'center' }); text(x.name, X + 11, Y + 37, 9, { c: MUTE, a: 'center' }); }); y = Y + 48; }
  { room(76); y += head('Are more people scanning over time?', w.day, L, 178); const h = 40, m = Math.max(1, ...v.days.map(x => x.v)), st = nice(m), top = Math.ceil(m / st) * st, x0 = L + 12, W = 164, X = i => x0 + (v.days.length > 1 ? i / (v.days.length - 1) : .5) * W, Y = n => y + (1 - n / top) * h; d.setLineWidth(.15).setDrawColor(GRID); for (let n = 0; n <= top; n += st) { d.line(x0, Y(n), x0 + W, Y(n)); text(num(n), x0 - 2, Y(n) + 1, 8, { c: MUTE, a: 'right' }); } d.setDrawColor(BLUE).setLineWidth(.55).setLineJoin('round'); v.days.forEach((p, i) => i && d.line(X(i - 1), Y(v.days[i - 1].v), X(i), Y(p.v))); if (v.days.length === 1) { d.setFillColor(BLUE); d.circle(X(0), Y(v.days[0].v), 1, 'F'); } const k = Math.ceil(v.days.length / 8); v.days.forEach((p, i) => { if (i % k === 0 && X(i) < R - 5) text(day(p.t), X(i), y + h + 5, 8, { c: MUTE, a: i ? 'center' : 'left' }); }); y += h + 16; }
  room(14 + w.todo.length * 17); text('What to do next', L, y, 14, { b: 1 }); y += 9; w.todo.forEach(([a, b], i) => { d.setFillColor('#ffc629'); d.circle(L + 3.5, y - .5, 3.5, 'F'); text(i + 1, L + 3.5, y + 1, 10, { b: 1, a: 'center' }); const n = text(a, L + 11, y, 11, { b: 1, w: 166 }); y += n * 5; y += text(b, L + 11, y, 10, { w: 166 }) * 4.6 + 4; }); y += 2;
  const mo = money(v); if (mo.length) { room(18 + mo.length * 12); const h = 10 + mo.length * 12; rect(L, y, 178, h, '#dff3f8', 2); mo.forEach((q, i) => { text(q[0], L + 4, y + 9 + i * 12, 13, { b: 1 }); text(q[1], L + 60, y + 9 + i * 12, 10, { w: 112 }); }); text('This is sales, not profit. The discount you gave is not taken off.', L + 4, y + h - 3, 8.5, { c: MUTE }); y += h + 8; }
  room(16); text('We count scans and offers used, not people. If one person scans twice, that counts as two. People who saw the ad but did not scan are not counted.', L, y, 9, { c: MUTE, w: 178 }); foot();
  return d.output('blob');
}
async function pdf() { const bs = [$('pdf'), $('pdfTop')], old = bs.map(b => b.textContent); bs.forEach(b => { b.disabled = true; b.textContent = 'Preparing…'; }); $('msg').textContent = ''; try { save(await makePdf(), `UQA-report-${slug(title)}.pdf`); } catch (e) { console.error(e); $('msg').textContent = 'The PDF could not be made. Check your internet connection and try again.'; $('msg').scrollIntoView({ block: 'center' }); } bs.forEach((b, i) => { b.disabled = false; b.textContent = old[i]; }); }

const HEAD = 'date,channel,area,scans,offers opened,offers used\n', safe = s => { s = /^[=+\-@]/.test(s) ? "'" + s : s; return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
$('pdf').onclick = $('pdfTop').onclick = pdf; for (const i of ['range', 'ch', 'ar']) $(i).onchange = draw; $('avg').oninput = $('paid').oninput = worth;
$('csv').onclick = () => save(new Blob(['\uFEFF' + HEAD + view.now.map(x => [new Date(x.t).toISOString().slice(0, 10), safe(x.channel), safe(x.area), x.scans, x.opened, x.used].join(',')).join('\n')], { type: 'text/csv' }), `UQA-numbers-${slug(title)}.csv`);
$('tpl').onclick = () => save(new Blob([HEAD + '2026-12-28,Bikes,Koramangala,0,0,0\n2026-12-28,Autos,MG Road,0,0,0\n'], { type: 'text/csv' }), 'UQA-campaign-blank.csv');
$('sample').onclick = () => { $('msg').textContent = ''; load(sample(), 'A cafe launch', true); $('avg').value = 300; worth(); };
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('msg').textContent = ''; try { if (f.size > 5e6) throw 'This file is larger than 5 MB.'; load(parse(await f.text()), f.name.replace(/\.[^.]+$/, '').slice(0, 80), false); $('cName').scrollIntoView({ block: 'center' }); } catch (x) { $('msg').textContent = typeof x === 'string' ? x : 'This file could not be read. Please use the CSV file from UQA.'; } };
let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 150); } });
load(sample(), 'A cafe launch', true); $('avg').value = 300; worth();
