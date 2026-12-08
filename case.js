/* =====================================================================
 * Case study pages
 *   · Pinned chapters: while you scroll through the chapter section the screen
 *     stays put; the tab, the video or picture on the left and the text on the
 *     right change chapter by chapter, and the text lights up line by line.
 *     (On smaller screens the chapters simply stack.)
 *   · Videos play only while they're on screen (never with reduced motion).
 *   · "Reset my game" clears the playable game's one-game-per-tab memory.
 *   · Rulers, a gentle reveal, the toast and the Inspect toggles.
 * (side.js adds the side menu and the chat.)
 * ===================================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => matchMedia('(min-width: 1001px)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- toast, soon links, inspect ---------- */
  const toast = $('toast');
  let toastT = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 1800); };
  document.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); say('Coming in the next step'); }));
  const inspects = document.querySelectorAll('[data-inspect]');
  inspects.forEach((b) => b.addEventListener('click', () => {
    const on = document.body.classList.toggle('inspect');
    inspects.forEach((x) => x.setAttribute('aria-pressed', on));
  }));

  /* ---------- rulers ---------- */
  function ruler() {
    const H = Math.max(document.documentElement.scrollHeight, innerHeight);
    ['rulerL', 'rulerR'].forEach((id) => {
      const box = $(id); if (!box) return;
      let h = '';
      for (let y = 0; y <= H; y += 100) h += '<span class="lab" style="top:' + y + 'px">' + y + '</span><i class="tk" style="top:' + y + 'px"></i>';
      box.innerHTML = h; box.style.height = H + 'px';
    });
  }

  /* ---------- videos: play while on screen ---------- */
  const vids = Array.from(document.querySelectorAll('video'));
  if (reduce) vids.forEach((v) => { v.controls = true; });
  const want = (v) => {
    if (reduce || !v._in) return false;
    const ch = v.closest('.ch');
    return !ch || !wide() || ch.classList.contains('on');
  };
  const sync = (v) => { if (want(v)) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.target._in = e.isIntersecting; sync(e.target); }), { threshold: .15 });
  vids.forEach((v) => io.observe(v));

  /* ---------- pinned chapters ---------- */
  const pin = document.querySelector('.pin');
  if (pin) {
    const chs = Array.from(pin.querySelectorAll('.ch'));
    const tabs = pin.querySelector('.pin__tabs');
    pin.style.setProperty('--n', chs.length);
    tabs.innerHTML = chs.map((c, i) => '<a href="#' + c.id + '"><b>' + String(i + 1).padStart(2, '0') + '</b>' + c.dataset.tab + '</a>').join('');
    const links = Array.from(tabs.children);
    let cur = -1;

    function setChapter(i) {
      if (i === cur) return;
      cur = i;
      chs.forEach((c, k) => c.classList.toggle('on', k === i));
      links.forEach((a, k) => a.setAttribute('aria-current', k === i ? 'true' : 'false'));
      const a = links[i], x = tabs.scrollLeft + a.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
      if (x < tabs.scrollLeft || x + a.offsetWidth > tabs.scrollLeft + tabs.clientWidth) tabs.scrollTo({ left: Math.max(0, x - 60), behavior: reduce ? 'auto' : 'smooth' });
      chs.forEach((c, k) => c.querySelectorAll('video').forEach((v) => { if (k === i) v.currentTime = 0; sync(v); }));
    }
    function update() {
      if (!wide()) { pin.classList.remove('reveal'); chs.forEach((c) => c.classList.add('on')); cur = -1; return; }
      if (!reduce) pin.classList.add('reveal');
      const top = pin.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar') || 52);
      const f = clamp(-top / Math.max(1, pin.offsetHeight - innerHeight), 0, .9999) * chs.length;
      const i = Math.floor(f), q = f - i;
      setChapter(i);
      // the text lights up over the first two thirds of each chapter's scroll
      const lines = chs[i].querySelectorAll('.ln');
      lines.forEach((ln, k) => ln.classList.toggle('lit', k === 0 || q * 1.5 >= k / lines.length));
    }
    links.forEach((a, i) => a.addEventListener('click', (e) => {
      if (!wide()) return;
      e.preventDefault();
      const y = pin.getBoundingClientRect().top + scrollY - 52 + (i + .02) / chs.length * (pin.offsetHeight - innerHeight);
      scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }));
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
    addEventListener('resize', update);
    update();
    // a link to one step (case-study.html#too-close, from the home page) lands on that step
    const target = location.hash && chs.find((c) => '#' + c.id === location.hash);
    if (target && wide()) {
      const go = () => { const i = chs.indexOf(target); scrollTo(0, pin.getBoundingClientRect().top + scrollY - 52 + (i + .05) / chs.length * (pin.offsetHeight - innerHeight)); update(); };
      requestAnimationFrame(go);
      addEventListener('load', go, { once: true });
    }
  }

  /* ---------- the timeline under the whole-flow video ---------- */
  const hv = $('heroVideo'), tl = $('timeline'), ht = $('heroTime');
  if (hv && tl) {
    const items = Array.from(tl.querySelectorAll('li'));
    const starts = items.map((li) => +li.querySelector('button').dataset.t);
    const stats = Array.from(document.querySelectorAll('.hs[data-at]'));
    const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    const paint = () => {
      const t = hv.currentTime, d = hv.duration || 58;
      items.forEach((li, i) => {
        const a = starts[i], b = i + 1 < starts.length ? starts[i + 1] : d;
        li.classList.toggle('on', t >= a && t < b);
        li.querySelector('.bar i').style.width = (t <= a ? 0 : t >= b ? 100 : (t - a) / (b - a) * 100) + '%';
      });
      if (ht) ht.textContent = mmss(t) + ' / ' + mmss(d);
      stats.forEach((el) => el.classList.toggle('on', t >= +el.dataset.at));   // the numbers light up as the video reaches them
    };
    hv.addEventListener('timeupdate', paint);
    hv.addEventListener('loadedmetadata', paint);
    items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => {
      hv.currentTime = starts[i]; paint();
      const p = hv.play(); if (p) p.catch(() => {});
      const r = hv.getBoundingClientRect();
      if (r.top < 52 || r.bottom > innerHeight) hv.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });   // bring the video into view if needed
    }));
  }

  /* ---------- play it yourself: reset this tab's game ---------- */
  const frame = $('playFrame'), reset = $('playReset');
  if (frame && reset) reset.addEventListener('click', () => {
    try { sessionStorage.removeItem('mrun-session'); } catch (e) { /* storage blocked */ }
    try { frame.contentWindow.location.reload(); } catch (e) { frame.src = frame.src; }
    say('Your game is reset. Three fresh lives!');
  });

  /* ---------- gentle reveal, rulers ---------- */
  const rv = document.querySelectorAll('.rvl');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('in'));
  else {
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach((el) => ro.observe(el));
  }
  ruler();
  addEventListener('load', ruler);
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(ruler, 200); });
})();
