/* Kukur's chat. It is a file of its own and loads first, so a problem anywhere else on the page can never stop it. */
{
const CHAT_URL = 'https://uqa-kukur.uqa-chat.workers.dev/'; // Kukur's free AI chat server; blank uses prepared answers only
const $ = id => document.getElementById(id);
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
const past = []; let waiting = false, offUntil = 0;
const ask = async q => {
  if (waiting) return; waiting = true; say(q, true); past.push({ role: 'user', content: q });
  if (!CHAT_URL || Date.now() < offUntil) await new Promise(r => setTimeout(r, 350));
  else {
    const dots = document.createElement('p'); dots.textContent = 'Kukur is thinking…'; $('log').append(dots); $('log').scrollTop = 1e6;
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 12000);
    try {
      const res = await fetch(CHAT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: past.slice(-6) }), signal: stop.signal });
      if (!res.ok) throw new Error(res.status);
      const { reply } = await res.json(); if (!reply) throw new Error('empty');
      dots.remove(); say(reply); past.push({ role: 'assistant', content: reply }); dispatchEvent(new Event('kukur-answered')); waiting = false; return;
    } catch { dots.remove(); past.pop(); offUntil = Date.now() + 60000; } finally { clearTimeout(late); } // no answer: use the prepared ones for a minute, so nobody waits twice
  }
  prepared(q); dispatchEvent(new Event('kukur-answered')); waiting = false;
};
say(CHAT_URL ? 'Bhow! I am Kukur, UQA’s AI guide. Ask me about advertising with us. I can make mistakes, so please confirm details with the team. Questions are processed by Cloudflare, so do not share private information.' : 'Bhow! I am Kukur, UQA’s guide. I give quick prepared answers about advertising with us.');
$('quick').innerHTML = ['I have a shop', 'I run a startup', 'How does tracking work?', 'What will it cost?'].map(q => `<button type="button">${q}</button>`).join('');
$('quick').onclick = e => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); };
$('cForm').onsubmit = e => { e.preventDefault(); const v = $('cIn').value.trim(); if (v && !waiting) { $('cIn').value = ''; ask(v); } };
const box = $('chat'), touch = matchMedia('(hover:none) and (pointer:coarse)').matches;
/* Phones: when the keyboard is up, fit the chat into the space that is left above it */
const vv = window.visualViewport, room = () => { const up = vv && !box.hidden && vv.scale < 1.05 && innerHeight - vv.height > 120; box.classList.toggle('typing', !!up); box.style.top = up ? vv.offsetTop + 8 + 'px' : ''; box.style.height = up ? vv.height - 16 + 'px' : ''; if (up) $('log').scrollTop = 1e6; };
if (vv) { vv.addEventListener('resize', room); vv.addEventListener('scroll', room); }
const open = o => { box.hidden = !o; $('chatBtn').setAttribute('aria-expanded', o); room(); if (!o) $('chatBtn').focus(); else if (!touch) $('cIn').focus(); else $('chatX').focus({ preventScroll: true }); }; // on a phone the keyboard waits until they tap the box
$('chatBtn').onclick = () => open(box.hidden); $('chatX').onclick = () => open(false); addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) open(false); });
}
