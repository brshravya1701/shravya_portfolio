/* =====================================================================
 * Side menu + the ant + "Chat with Shravya"
 * The menu is filled from content.js (side). A small pixel ant walks along a line in it,
 * stops now and then, and shows a "!" bubble. Click the ant: a chat panel slides in
 * from the right. Answers come from content.js (chat.replies), or from chat.endpoint
 * if you connect one.
 * Runs before main.js, so main.js can wire up the "soon" links and Inspect buttons.
 * Other pages (like a case study) get the same menu and chat: if the page doesn't have the
 * markup, it's added here. <body data-home="../"> tells it where the home page is.
 * ===================================================================== */
(function () {
  'use strict';
  const S = window.SITE, $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = S.chat || {}, SIDE = S.side || {};
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const HOME = document.body.dataset.home || '';
  const home = (href) => (HOME && !/^(https?:|mailto:)/.test(href) ? HOME + href : href);   // '#projects' → '../#projects', 'about.html' → '../about.html' on other pages

  if (!$('side')) {
    document.body.insertAdjacentHTML('afterbegin', `
  <aside class="side" id="side" aria-label="Menu">
    <button type="button" class="side__close" id="sideClose" aria-label="Close menu"><span></span></button>
    <a class="side__logo" href="${HOME || '#top'}" aria-label="Home"><img src="${HOME}about/avatar.jpg" width="52" height="52" alt=""></a>
    <h2 class="side__name" id="sideName"></h2>
    <p class="side__role" id="sideRole"></p>
    <p class="side__blurb" id="sideBlurb"></p>
    <div class="anttrack" id="antTrack">
      <button type="button" class="ant" id="ant" aria-label="Chat with ${esc(S.name)}">
        <span class="ant__say" aria-hidden="true">!</span>
        <span class="ant__tip" aria-hidden="true">Chat with ${esc(S.name)}</span>
        <svg class="ant__svg" viewBox="0 0 20 10" width="40" height="20" aria-hidden="true" shape-rendering="crispEdges"></svg>
      </button>
    </div>
    <p class="side__lab">Sections</p>
    <ol class="side__list" id="sideSections"></ol>
    <p class="side__lab">Links</p>
    <ol class="side__list" id="sideLinks"></ol>
    <button type="button" class="side__inspect" data-inspect aria-pressed="false">Inspect <i></i></button>
  </aside>
  <div class="scrim" id="scrim" hidden></div>`);
    document.body.insertAdjacentHTML('beforeend', `
  <aside class="chat" id="chat" role="dialog" aria-modal="false" aria-labelledby="chatTitle" aria-hidden="true">
    <header class="chat__head">
      <span class="chat__ant" id="chatAnt" aria-hidden="true"></span>
      <div><h2 id="chatTitle"></h2><p class="chat__sub" id="chatSub"></p></div>
      <button type="button" class="chat__close" id="chatClose" aria-label="Close chat"><span></span></button>
    </header>
    <div class="chat__msgs" id="chatMsgs" aria-live="polite"></div>
    <div class="chat__chips" id="chatChips"></div>
    <form class="chat__compose" id="chatForm">
      <label class="sr" for="chatInput">Your message</label>
      <textarea id="chatInput" rows="1" placeholder="Ask something…"></textarea>
      <button type="submit" aria-label="Send"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg></button>
    </form>
  </aside>`);
  }

  /* ---------- menu ---------- */
  $('sideName').textContent = S.name;
  $('sideRole').textContent = S.role;
  $('sideBlurb').textContent = SIDE.blurb || '';
  let n = 0;
  const row = (it, ext) => {
    n++;
    const outside = /^(https?:|mailto:)/.test(it.href) || /\.pdf$/i.test(it.href);
    return '<li><a href="' + esc(home(it.href)) + '"' + (it.soon ? ' data-soon' : '') + (outside && !it.href.startsWith('mailto:') ? ' target="_blank" rel="noopener"' : '') + '>' +
      '<span class="n">' + pad(n) + '.</span><span class="l">' + esc(it.label) + '</span>' +
      '<svg class="arr" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">' + (ext ? '<path d="M3 9l6-6M4 3h5v5"/>' : '<path d="M1.5 6h8.5M7 3l3 3-3 3"/>') + '</svg></a></li>';
  };
  // leave out links to sections that are switched off (like the arcade)
  const off = (it) => { const k = { '#arcade': S.arcade, '#polaroids': S.polaroids, '#note': S.note }[it.href]; return !!k && k.show === false; };
  $('sideSections').innerHTML = (SIDE.sections || []).filter((it) => !off(it)).map((it) => row(it, false)).join('');
  $('sideLinks').innerHTML = (SIDE.links || []).map((it) => row(it, true)).join('');

  // drawer on smaller screens
  const side = $('side'), scrim = $('scrim'), menuBtn = $('menuBtn');
  const drawer = () => matchMedia('(max-width: 1199px)').matches;
  function openSide(on) {
    side.classList.toggle('open', on);
    scrim.hidden = !on && !chatOpen;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', on);
    if (on) side.querySelector('a, button').focus({ preventScroll: true });
  }
  if (menuBtn) menuBtn.addEventListener('click', () => openSide(!side.classList.contains('open')));
  $('sideClose').addEventListener('click', () => openSide(false));
  side.addEventListener('click', (e) => { if (drawer() && e.target.closest('.side__list a[href^="#"]:not([data-soon])')) openSide(false); });

  /* ---------- the ant ---------- */
  // 20 × 10 pixel ant facing right: body + two leg poses for walking
  const BODY = [[1, 3, 5], [0, 4, 7], [0, 5, 7], [0, 6, 7], [1, 7, 5], [7, 5, 1], [8, 4, 3], [8, 5, 4], [9, 6, 2], [12, 5, 1], [14, 3, 2], [13, 4, 4], [13, 5, 4], [14, 6, 2], [16, 2, 1], [17, 1, 1], [18, 0, 1], [14, 2, 1], [14, 1, 1], [15, 0, 1]];
  const LEGS = [
    [[12, 7], [13, 8], [13, 9], [10, 7], [10, 8], [10, 9], [8, 7], [7, 8], [6, 9]],
    [[12, 7], [12, 8], [11, 9], [10, 7], [11, 8], [11, 9], [8, 7], [8, 8], [8, 9]],
  ];
  const rects = (list) => list.map(([x, y, w]) => '<rect x="' + x + '" y="' + y + '" width="' + (w || 1) + '" height="1"/>').join('');
  const antSVG = '<g fill="currentColor">' + rects(BODY) + '</g><g class="legs a" fill="currentColor">' + rects(LEGS[0]) + '</g><g class="legs b" fill="currentColor">' + rects(LEGS[1]) + '</g><rect class="eye" x="15" y="4" width="1" height="1"/>';
  document.querySelectorAll('.ant__svg').forEach((s) => { s.innerHTML = antSVG; });
  $('chatAnt').innerHTML = '<svg viewBox="0 0 20 10" width="30" height="15" shape-rendering="crispEdges">' + antSVG + '</svg>';

  const ant = $('ant'), track = $('antTrack');
  let x = 40, dir = 1, pauseUntil = 0, last = 0, chatOpen = false;
  function walk(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const max = Math.max(0, track.clientWidth - ant.offsetWidth);
    const moving = !chatOpen && !reduce && now > pauseUntil && !ant.matches(':hover');
    if (moving) {
      x += dir * 18 * dt;
      if (x <= 0 || x >= max) { x = Math.max(0, Math.min(max, x)); dir = -dir; pauseUntil = now + 900; }
      else if (Math.random() < dt * .22) pauseUntil = now + 1200 + Math.random() * 2200;   // stops to look around
    }
    ant.classList.toggle('walk', moving);
    ant.classList.toggle('flip', dir < 0);
    ant.style.transform = 'translateX(' + Math.round(x) + 'px)';
    requestAnimationFrame(walk);
  }
  requestAnimationFrame(walk);

  /* ---------- chat ---------- */
  const chat = $('chat'), msgs = $('chatMsgs'), form = $('chatForm'), input = $('chatInput'), chips = $('chatChips');
  $('chatTitle').textContent = C.title || 'Chat';
  $('chatSub').textContent = C.sub || '';
  const history = [];

  // [label](url) → a link (only #, mailto: and https: links), everything else as plain text
  const rich = (t) => esc(t).replace(/\[([^\]]+)\]\((#[^)\s]*|mailto:[^)\s]+|https:\/\/[^)\s]+)\)/g, (m, l, u) => '<a href="' + home(u) + '"' + (u.startsWith('https:') ? ' target="_blank" rel="noopener"' : '') + '>' + l + '</a>');
  function bubble(who, html) {
    const el = document.createElement('div');
    el.className = 'msg msg--' + who;
    el.innerHTML = html;
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
    return el;
  }
  function localReply(q) {
    const words = q.toLowerCase().split(/[^a-z']+/).filter(Boolean);
    let best = null, top = 0;
    (C.replies || []).forEach((r) => {
      const score = r.keys.reduce((s, k) => s + (words.some((w) => w === k || (k.length > 3 && w.startsWith(k))) ? 1 : 0), 0);
      if (score > top) { top = score; best = r; }
    });
    return best ? best.a : (C.fallback || "I don't know that one yet.");
  }
  async function getReply(q) {
    if (C.endpoint) {
      try {
        const r = await fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history }) });
        const j = await r.json();
        if (j && j.reply) return String(j.reply);
      } catch (e) { /* fall back to the written replies */ }
    }
    return localReply(q);
  }
  let busy = false;
  async function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true;
    chips.hidden = true;
    bubble('me', esc(q));
    history.push({ role: 'user', content: q });
    const think = bubble('bot', '<span class="dots"><i></i><i></i><i></i></span>');
    chat.classList.add('thinking');
    const [reply] = await Promise.all([getReply(q), new Promise((r) => setTimeout(r, reduce ? 0 : 650 + Math.random() * 500))]);
    history.push({ role: 'assistant', content: reply });
    chat.classList.remove('thinking');
    // type the answer out quickly, then swap in the version with links
    if (reduce) think.innerHTML = rich(reply);
    else {
      think.textContent = '';
      let i = 0;
      await new Promise((done) => { const step = () => { i = Math.min(reply.length, i + 3); think.textContent = reply.slice(0, i).replace(/\[([^\]]+)\]\([^)]*\)?/g, '$1'); msgs.scrollTop = msgs.scrollHeight; if (i < reply.length) setTimeout(step, 16); else done(); }; step(); });
      think.innerHTML = rich(reply);
    }
    busy = false;
  }
  function openChat(on) {
    chatOpen = on;
    chat.classList.toggle('open', on);
    chat.setAttribute('aria-hidden', !on);
    document.body.classList.toggle('chatting', on);
    scrim.hidden = !on && !side.classList.contains('open');
    if (on) {
      if (drawer()) openSide(false);
      if (!msgs.childElementCount) {
        bubble('bot', rich(C.hello || 'Hi!'));
        chips.innerHTML = (C.chips || []).map((c) => '<button type="button">' + esc(c) + '</button>').join('');
      }
      setTimeout(() => input.focus({ preventScroll: true }), reduce ? 0 : 280);
    } else ant.focus({ preventScroll: true });
  }
  ant.addEventListener('click', () => openChat(true));
  $('chatClose').addEventListener('click', () => openChat(false));
  chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value; input.value = ''; input.style.height = ''; ask(q); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  input.addEventListener('input', () => { input.style.height = ''; input.style.height = Math.min(120, input.scrollHeight) + 'px'; });
  msgs.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && drawer()) openChat(false); });
  scrim.addEventListener('click', () => { if (chatOpen) openChat(false); openSide(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (chatOpen) openChat(false); else if (side.classList.contains('open')) openSide(false);
  });
})();
