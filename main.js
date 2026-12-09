(function () {
  'use strict';
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- fill text ---------- */
  document.title = S.name + ' · ' + S.role;
  $('who-name').textContent = S.name;
  $('who-role').textContent = '· ' + S.role;
  $('h-lead').textContent = S.hero.lead;
  $('h-tail').textContent = S.hero.tail;
  $('h-muted').textContent = S.hero.muted;
  if (S.work && $('w-title')) {
    const n = (S.work.projects || []).length, two = (v) => (v < 10 ? '0' : '') + v;
    $('w-eyebrow').textContent = S.work.eyebrow;
    $('w-range').textContent = S.work.range + ' · ' + two(n) + (n === 1 ? ' project' : ' projects');
    $('w-title').textContent = S.work.title;
    $('w-count').textContent = two(n);
    $('w-sub').textContent = S.work.sub;
    // a card per project; the ones with a case study link to it. A project with a video gets a
    // compact feature card: the video in a small phone, the story in a line, four numbers, the link.
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const card = (p, i) =>
      '<a class="proj" href="' + esc(p.href || '#') + '"' + (p.href ? '' : ' data-soon') + '>' +
        '<span class="proj__img">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.alt || '') + '" loading="lazy">' : '') + '</span>' +
        '<span class="proj__body">' +
          '<span class="proj__meta"><span>' + two(i + 1) + '</span><span>' + esc(p.client) + ' · ' + esc(p.year) + '</span></span>' +
          '<span class="proj__title">' + esc(p.title) + '</span>' +
          '<span class="proj__kind">' + esc(p.kind || '') + '</span>' +
          '<span class="proj__sum">' + esc(p.summary || '') + '</span>' +
          '<span class="proj__tags">' + (p.tags || []).map((t) => '<span>' + esc(t) + '</span>').join('') + '</span>' +
          '<span class="proj__more">' + (p.href ? 'Read the case study' : 'Coming soon') + ' <span aria-hidden="true">→</span></span>' +
        '</span></a>';
    // a desktop product (wide) in the stacked layout gets its four numbers in a strip along the bottom of the card
    const strip = (p) => !!p.wide && S.work.layout === 'stack';
    const glance = (p, extra) => (p.glance ? '<dl class="feat__glance' + (extra ? ' ' + extra : '') + '">' + p.glance.map((x) => '<div class="fs" data-at="' + (+x.at || 0) + '"><dt>' + esc(x.label) + '</dt><dd>' + esc(x.value) + '</dd></div>').join('') + '</dl>' : '');
    const feature = (p, i) =>
      '<article class="feat' + (p.wide ? ' feat--wide' : '') + (strip(p) ? ' feat--strip' : '') + '" style="' + (p.accent ? '--acc:' + esc(p.accent) + ';' : '') + (p.media ? '--media:' + esc(p.media) + ';' : '') + (p.ratio ? '--ratio:' + esc(p.ratio) : '') + '">' +
        '<div class="feat__media"><span class="feat__frame"><video muted loop playsinline preload="metadata"' + (p.poster ? ' poster="' + esc(p.poster) + '"' : '') +
          ' aria-label="' + esc(p.title) + ', preview video"><source src="' + esc(p.video) + '" type="video/mp4"></video></span>' +
          '<p class="feat__time" aria-hidden="true">0:00</p></div>' +
        // the strip card splits its text in two: title on the left, teaser and button on the right
        '<div class="feat__body">' +
          (strip(p) ? '<div class="fc__head">' : '') +
          '<p class="fc__kicker">Case study · ' + two(i + 1) + ' · ' + [p.client, p.year].filter(Boolean).map(esc).join(' · ') + '</p>' +
          '<h3 class="fc__title">' + esc(p.title) + '</h3>' +
          (p.subtitle ? '<p class="fc__sub">' + esc(p.subtitle) + '</p>' : '') +
          (strip(p) ? '</div><div class="fc__side">' : '') +
          (p.teaser ? '<p class="fc__teaser">' + esc(p.teaser) + '</p>' : '') +
          // the numbers light up as the video reaches their moment (at, in seconds)
          (strip(p) ? '' : glance(p)) +
          // this link covers the whole card, so a click anywhere opens the case study
          '<a class="fc__cta" href="' + esc(p.href || '#') + '"' + (p.href ? '' : ' data-soon') + '>' + (p.href ? 'Read the case study' : 'Coming soon') + ' <span aria-hidden="true">→</span></a>' +
          (strip(p) ? '</div>' : '') +
        '</div>' +
        (strip(p) ? glance(p) : '') +
      '</article>';
    // one line per project, for the index layout (the list on the left)
    const row = (p, i) =>
      '<a class="idx__row" href="' + esc(p.href || '#') + '"' + (p.href ? '' : ' data-soon') + ' style="--n:' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' +
        '<span class="idx__no">' + two(i + 1) + '</span>' +
        '<span class="idx__t">' + esc(p.title) + '</span>' +
        '<span class="idx__m">' + [p.client, p.year].filter(Boolean).map(esc).join(' · ') + '</span>' +
        '<span class="idx__k">' + esc(p.kind || '') + '</span>' +
        '<span class="idx__arr" aria-hidden="true">→</span></a>';
    /* the rails layout: a big media panel with corner marks, the story under it. On wide screens an Index (left)
       and a Spec panel (right) sit in the margins and follow the project you are looking at. */
    const tint = (p) => esc(p.accent || '#4e80d8');
    const pj = (p, i) =>
      '<article class="pj' + (p.wide ? ' pj--wide' : '') + '" style="--acc:' + tint(p) + ';--ratio:' + esc(p.ratio || '360 / 800') + '">' +
        '<div class="pj__media"><span class="pj__marks" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          '<div class="pj__stage">' + (p.video
            ? '<span class="' + (p.wide ? 'pj__screen' : 'pj__phone') + '"><video muted loop playsinline preload="metadata"' + (p.poster ? ' poster="' + esc(p.poster) + '"' : '') +
              ' aria-label="' + esc(p.title) + ', preview video"><source src="' + esc(p.video) + '" type="video/mp4"></video></span>'
            : '<span class="pj__soon">Coming soon</span>') + '</div>' +
          '<p class="pj__time" aria-hidden="true">0:00</p><span class="pj__open" aria-hidden="true">Open case study →</span></div>' +
        '<div class="pj__cap">' +
          '<p class="pj__kick"><i></i><b>N°' + two(i + 1) + '</b> ' + [p.client, p.year, p.kind].filter(Boolean).map(esc).join(' · ') + '</p>' +
          '<div class="pj__txt"><div><h3 class="pj__title"><a class="pj__a" href="' + esc(p.href || '#') + '"' + (p.href ? '' : ' data-soon') + '>' + esc(p.title) + '</a></h3>' +
            (p.subtitle ? '<p class="pj__sub">' + esc(p.subtitle) + '</p>' : '') + '</div>' +
            (p.teaser ? '<p class="pj__teaser">' + esc(p.teaser) + '</p>' : '') + '</div>' +
        '</div>' +
        glance(p, 'pj__stats') +   // shown when there is no room for the Spec panel
      '</article>';
    const railIndex = (ps) =>
      '<aside class="rail rail--l" aria-label="Project index"><div class="rail__in">' +
        '<div class="rail__lab"><span>Index</span><span class="rail__ct">01 / ' + two(ps.length) + '</span></div>' +
        '<ol class="ridx"><span class="ridx__hl" aria-hidden="true"></span>' + ps.map((p, i) =>
          '<li><button type="button" data-i="' + i + '" style="--c:' + tint(p) + '"><i></i><span>N°' + two(i + 1) + '</span><span>' + esc(p.title) + '</span></button></li>').join('') + '</ol>' +
        '<div class="rail__prog" aria-hidden="true"><i></i></div>' +
      '</div></aside>';
    const railSpec = (ps) =>
      '<aside class="rail rail--r" aria-label="Project facts"><div class="rail__in">' +
        '<div class="rail__lab"><span>Spec</span><span>As shipped</span></div>' + ps.map((p, i) => {
          const rows = [['Client', p.client], ['Year', p.year], ['Type', p.kind]].filter((r) => r[1]).concat((p.glance || []).map((x) => [x.label, x.value]));
          return '<div class="spec' + (i === 0 ? ' is-on' : '') + '" style="--c:' + tint(p) + '"><p class="spec__head"><i></i>N°' + two(i + 1) + ' · ' + esc(p.title) + '</p><dl>' +
            rows.map((r, k) => '<div style="--k:' + k + '"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl></div>';
        }).join('') +
      '</div></aside>';
    const list = $('projectList');
    if (list) {
      const projects = S.work.projects || [], layout = S.work.layout || 'stack', index = layout === 'index', rails = layout === 'rails';
      if (rails) {
        list.classList.add('projects--rails');
        list.innerHTML = railIndex(projects) + projects.map((p, i) => (p.video ? pj(p, i) : card(p, i))).join('') + railSpec(projects);
      } else if (index) {
        list.classList.add('projects--index');
        list.style.setProperty('--cnt', projects.length);
        list.innerHTML = projects.map((p, i) => row(p, i) + (p.video ? feature(p, i) : card(p, i))).join('');
      } else list.innerHTML = projects.map((p, i) => (p.video ? feature(p, i) : card(p, i))).join('');
      // featured videos play only while on screen, and their numbers light up as the video reaches them
      list.querySelectorAll('.feat, .pj').forEach((f) => {
        const v = f.querySelector('video'), stats = f.querySelectorAll('.fs'), time = f.querySelector('.feat__time, .pj__time');
        if (!v) return;
        const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
        const paint = () => { stats.forEach((el) => el.classList.toggle('on', v.currentTime >= +el.dataset.at)); time.textContent = mmss(v.currentTime) + (v.duration ? ' / ' + mmss(v.duration) : ''); };
        v.addEventListener('timeupdate', paint); v.addEventListener('loadedmetadata', paint); paint();
        if (reduce) { v.controls = true; return; }
        if (!index) new IntersectionObserver((es) => { if (es[0].isIntersecting) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause(); }, { threshold: .25 }).observe(v);
      });

      /* rails: the Index and the Spec follow the project nearest the middle of the screen; the Index buttons scroll to a project */
      if (rails) {
        const cards = [...list.querySelectorAll('.pj')], btns = [...list.querySelectorAll('.ridx button')], specs = [...list.querySelectorAll('.spec')];
        const hl = list.querySelector('.ridx__hl'), ct = list.querySelector('.rail__ct'), prog = list.querySelector('.rail__prog i');
        let cur = -1, queued = false;
        const setCur = (i) => {
          if (i === cur) return;
          cur = i;
          btns.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
          specs.forEach((s, k) => s.classList.toggle('is-on', k === i));
          ct.textContent = two(i + 1) + ' / ' + two(cards.length);
          const li = btns[i].parentNode;
          hl.style.setProperty('--c', btns[i].style.getPropertyValue('--c'));
          hl.style.top = li.offsetTop + 'px'; hl.style.height = li.offsetHeight + 'px';
        };
        const update = () => {
          queued = false;
          const r = list.getBoundingClientRect();
          if (r.bottom < -200 || r.top > innerHeight + 200) return;
          const line = innerHeight * 0.45;
          let best = 0, bs = Infinity;
          cards.forEach((c, k) => {
            const b = c.getBoundingClientRect();
            const off = line < b.top ? b.top - line : line > b.bottom ? line - b.bottom : 0;   // 0 when the middle line crosses the card
            const s = off * 1000 + Math.abs((b.top + b.bottom) / 2 - line);
            if (s < bs) { bs = s; best = k; }
          });
          setCur(best);
          prog.style.width = Math.max(0, Math.min(1, (line - r.top) / r.height)) * 100 + '%';
        };
        const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
        addEventListener('scroll', queue, { passive: true });
        addEventListener('resize', () => { cur = -1; queue(); });
        btns.forEach((b, i) => b.addEventListener('click', () => cards[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })));
        setCur(0); queue();
      }

      /* the index layout: point at a project (or focus it) and it shows on the right; click opens the case study.
         On touch screens, or when the list is narrow, it works as an accordion: tap a project to open it, tap again to go to it. */
      if (index) {
        const rows = [...list.querySelectorAll('.idx__row')], panels = [...list.querySelectorAll(':scope > .feat, :scope > .proj')];
        const vids = panels.map((p) => p.querySelector('video')), seen = new Set();
        let cur = 0;
        panels.forEach((p, k) => { p.classList.toggle('is-active', k === 0); p.setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); });
        rows[0] && rows[0].classList.add('is-active');
        const sync = () => vids.forEach((v, k) => { if (!v || reduce) return; if (k === cur && seen.has(v)) { const pr = v.play(); if (pr) pr.catch(() => {}); } else v.pause(); });
        vids.forEach((v) => { if (v && !reduce) new IntersectionObserver((es) => { if (es[0].isIntersecting) seen.add(v); else seen.delete(v); sync(); }, { threshold: .25 }).observe(v); });
        const select = (i) => {
          if (i === cur) return;
          cur = i;
          rows.forEach((r, k) => { r.classList.toggle('is-active', k === i); if (k === i) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
          panels.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
          if (vids[i]) { try { vids[i].currentTime = 0; } catch (e) { /* not loaded yet */ } }
          sync();
        };
        rows.forEach((r, i) => {
          r.addEventListener('pointerenter', (e) => { if (list.dataset.mode === 'index' && e.pointerType === 'mouse') select(i); });
          r.addEventListener('focus', () => { if (list.dataset.mode === 'index') select(i); });
          r.addEventListener('click', (e) => { if (list.dataset.mode === 'accordion' && i !== cur) { e.preventDefault(); select(i); } });
        });
        const hover = matchMedia('(hover: hover)');
        const setMode = () => { list.dataset.mode = list.clientWidth >= 800 && hover.matches ? 'index' : 'accordion'; };
        setMode();
        if ('ResizeObserver' in window) new ResizeObserver(setMode).observe(list);
        if (hover.addEventListener) hover.addEventListener('change', setMode);
      }
    }
  }

  /* ---------- typing headline word ---------- */
  (function () {
    const el = $('word'), words = S.hero.words;
    let wi = 0, ci = words[0].length, dir = 0;
    el.textContent = words[0];
    if (reduce) return;
    function tick() {
      const w = words[wi];
      if (dir === 1) {
        ci++; el.textContent = w.slice(0, ci);
        if (ci === w.length) { dir = 0; return setTimeout(tick, 1800); }
        return setTimeout(tick, 75);
      }
      if (dir === 0) dir = -1;
      ci--; el.textContent = w.slice(0, ci);
      if (ci <= 0) { dir = 1; wi = (wi + 1) % words.length; return setTimeout(tick, 280); }
      setTimeout(tick, 38);
    }
    setTimeout(tick, 2600);
  })();

  /* ---------- typewriter intro + TL;DR ---------- */
  const intro = $('intro');
  let introTimer = 0;
  function typeInto(html) {
    clearInterval(introTimer);
    intro.innerHTML = html;
    const spans = [];
    (function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          Array.from(n.textContent).forEach((c) => {
            const s = document.createElement('span');
            s.className = 'ch'; s.textContent = c; frag.appendChild(s); spans.push(s);
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    })(intro);
    if (reduce) { spans.forEach((s) => s.classList.add('on')); return; }
    let i = 0;
    introTimer = setInterval(() => {
      for (let k = 0; k < 2 && i < spans.length; k++) spans[i++].classList.add('on');
      if (i >= spans.length) clearInterval(introTimer);
    }, 16);
  }
  // keep room for the longer of the two texts (no more), so nothing below jumps while it types
  function fitIntro() {
    const row = intro.parentNode, tl = $('tldr').parentNode;
    const w = getComputedStyle(row).flexDirection === 'column' ? row.clientWidth : Math.min(566, row.clientWidth - tl.offsetWidth - 28);
    const probe = intro.cloneNode(false);
    probe.removeAttribute('id');
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', minHeight: '0', width: w + 'px' });
    row.appendChild(probe);
    let h = 0;
    [S.hero.intro, S.hero.tldr].forEach((html) => { probe.innerHTML = html; h = Math.max(h, probe.offsetHeight); });
    probe.remove();
    intro.style.minHeight = h + 'px';
  }
  fitIntro();
  setTimeout(() => typeInto(S.hero.intro), 500);
  $('tldr').addEventListener('change', (e) => typeInto(e.target.checked ? S.hero.tldr : S.hero.intro));

  /* ---------- reveal on load ---------- */
  document.querySelectorAll('.rv').forEach((el, i) => {
    el.style.transitionDelay = (i * 90) + 'ms';
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
  });

  /* ---------- toast, soon links, inspect ---------- */
  const toast = $('toast');
  let toastT = 0;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 1600); }
  document.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); say('Coming in the next step'); }));
  // Inspect toggles live in the top nav and in the side menu; they stay in step
  const inspects = document.querySelectorAll('[data-inspect]');
  inspects.forEach((b) => b.addEventListener('click', () => {
    const on = document.body.classList.toggle('inspect');
    inspects.forEach((x) => x.setAttribute('aria-pressed', on));
  }));

  /* ---------- ruler with ticks ---------- */
  function ruler() {
    // empty the rulers first, so the page is measured without them (or an old, taller height sticks)
    ['rulerL', 'rulerR'].forEach((id) => { $(id).innerHTML = ''; $(id).style.height = '0'; });
    const H = Math.max(document.documentElement.scrollHeight, innerHeight);
    ['rulerL', 'rulerR'].forEach((id) => {
      const box = $(id); let h = '';
      for (let y = 0; y <= H - 40; y += 100) h += '<span class="lab" style="top:' + y + 'px">' + y + '</span><i class="tk" style="top:' + y + 'px"></i>';
      box.innerHTML = h; box.style.height = H + 'px';
    });
  }

  /* =====================================================================
   * Pixel landscape, like an LED wall
   * Your pictures (landscapes/*.png) are turned into a grid of 330 × 60 small cells by
   * landscapes/prep_cells.py, so every picture gets the same full-width strip, its ground
   * on the bottom edge and its top fading into the page. Everything moves in whole cells.
   *   Calm by default: flowers sway now and then, a breeze crosses each picture once,
   *     koi glide, the girl waves, smoke rises.
   *   Hover: a soft light follows the cursor, moving it blows the flowers like wind, flowers
   *     shiver, blossom and leaves fall from touched trees, water rings spread, animals move
   *     away, the girl waves faster and sends hearts.
   *   Click (or every few seconds): the next picture fades in cell by cell, like LEDs dimming.
   * Pick the pictures and their order in content.js (hero.scenes).
   * Dev: ?art=lake shows one picture, ?capture exposes window.__frame(ms).
   * ===================================================================== */
  const hash = (n) => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const mod = (v, m) => ((v % m) + m) % m;
  const CELLS_V = 'led6'; // change after re-running prep_cells.py so browsers fetch the new cells
  const BAND_COLS = 330, BAND_ROWS = 60;
  let _cells = null;
  const loadCells = () => _cells || (_cells = fetch('landscapes/cells/manifest.json?v=' + CELLS_V).then((r) => r.json()).catch(() => ({})));
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const HEART = [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]];

  // little sprites, in cells: koi seen from above (facing right) and a butterfly (wings open / closed)
  const KOI = [[2, 0, 1], [3, 0, 2], [4, 0, 1], [1, 1, 1], [2, 1, 1], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 1], [2, 2, 1], [3, 2, 1], [4, 2, 2]];
  const KOI_PAL = [['#f08a3c', '#ffffff'], ['#ffffff', '#e9573f'], ['#e9573f', '#f6d7b0'], ['#ffd166', '#f08a3c'], ['#f6a04d', '#2f2f3a']];
  const BF_OPEN = [[-1, -3, 0], [1, -3, 0], [-3, -2, 2], [-2, -2, 2], [2, -2, 2], [3, -2, 2], [-3, -1, 2], [-2, -1, 1], [-1, -1, 1], [1, -1, 1], [2, -1, 1], [3, -1, 2],
    [-2, 0, 1], [-1, 0, 1], [0, 0, 0], [1, 0, 1], [2, 0, 1], [-2, 1, 2], [-1, 1, 1], [0, 1, 0], [1, 1, 1], [2, 1, 2], [-1, 2, 2], [1, 2, 2], [0, -1, 0]];
  const BF_SHUT = [[-1, -3, 0], [1, -3, 0], [-1, -2, 2], [1, -2, 2], [-1, -1, 1], [0, -1, 0], [1, -1, 1], [-1, 0, 1], [0, 0, 0], [1, 0, 1], [0, 1, 0]];
  const BF_PAL = [['#f6c343', '#e8892c'], ['#9cc8ff', '#4a7fe0'], ['#f7a8c4', '#e0628f'], ['#ffffff', '#b9bfd0'], ['#c9a7f2', '#8a5fd0']];
  const PETAL = ['#f7b6cf', '#fbd3e1', '#f39abb', '#ffe4ee'];

  // opts (from content.js scenes): butterflies, fish = how many to add
  function cellScene(name, opts) {
    opts = opts || {};
    return (env) => {
      const { ctx } = env;
      let M = null, ready = false, grid = null, base = null, cols = BAND_COLS, rows = BAND_ROWS, U = 1.5;
      let W = 0, H = 0, gap = 1, X = [], Y = [], FADE = [], NF = null, WET = null;
      let lastT = 0, lastRip = -9, lastSpawn = 0, lastAmb = 0, lastHeart = 0;
      const ptr = { in: false, x: -99, y: -99, vx: 0, px: 0, pt: 0 };
      let water = [], sparkle = [], ripples = [], fall = [], hearts = [], trail = [], fish = [], flies = [];

      loadCells().then(async (all) => {
        M = all[name];
        if (!M) return;
        const img = await loadImg('landscapes/cells/' + name + '.png?v=' + CELLS_V);
        if (!img) return;
        cols = M.cols; rows = M.rows; U = cols / 220;
        const c = document.createElement('canvas'); c.width = cols; c.height = rows;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        grid = x.getImageData(0, 0, cols, rows).data;
        // the top of every picture fades softly into the page
        FADE = []; for (let j = 0; j < rows; j++) { const f = Math.min(1, j / (rows * .34)); FADE.push(f * f * (3 - 2 * f)); }
        // ...except where something must stay crisp (the girl)
        NF = new Uint8Array(cols * rows);
        (M.nofade || []).forEach((r) => { for (let j = Math.max(0, r[1]); j < Math.min(rows, r[1] + r[3]); j++) for (let i = Math.max(0, r[0]); i < Math.min(cols, r[0] + r[2]); i++) NF[j * cols + i] = 1; });
        WET = new Uint8Array(cols * rows);
        if (M.water) {
          const [wx, wy, ww, wh] = M.water;
          for (let j = Math.max(0, wy); j < Math.min(rows, wy + wh); j++) for (let i = Math.max(0, wx); i < Math.min(cols, wx + ww); i++) {
            const k = (j * cols + i) * 4, r = grid[k], g = grid[k + 1], b = grid[k + 2];
            if (grid[k + 3] > 0 && b > r && b >= g - 6) { water.push([i, j]); WET[j * cols + i] = 1; }
          }
          sparkle = water.filter((w, n) => hash(n * 7 + 3) < .1).map((w, n) => ({ i: w[0], j: w[1], ph: hash(n * 11) * 6.28 }));
        }
        // koi: each swims back and forth along a stretch of open water
        const wet = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows && WET[j * cols + i] === 1;
        for (let n = 0, tries = 0; n < (opts.fish || 0) && water.length && tries < 400; tries++) {
          const [i, j] = water[Math.floor(hash(tries * 31 + 7) * water.length)];
          if (!wet(i, j + 1) || !wet(i, j + 2)) continue;
          let L = i, R = i;
          while (wet(L - 1, j + 1) && wet(L - 1, j + 2)) L--;
          while (wet(R + 1, j + 1) && wet(R + 1, j + 2)) R++;
          if (R - L < 16 * U || fish.some((f) => Math.abs(f.cy - j) < 3 && Math.abs(f.cx - (L + R) / 2) < 14 * U)) continue;
          fish.push({ cx: (L + R) / 2 - 3, cy: j, A: Math.min(26 * U, (R - L) / 2 - 8), sp: .12 + hash(n * 5 + 1) * .14, ph: hash(n * 9 + 2) * 6.28, pal: KOI_PAL[n % KOI_PAL.length], k: 0 });
          n++;
        }
        // butterflies wander over the lower part of the picture
        for (let n = 0; n < (opts.butterflies || 0); n++) {
          flies.push({ cx: cols * (.15 + .7 * hash(n * 13 + 5)), cy: rows * (.5 + .22 * hash(n * 17 + 3)), Ax: (26 + 26 * hash(n * 3 + 9)) * U, Ay: (2 + 2 * hash(n * 7 + 1)) * U,
            w1: .08 + .06 * hash(n * 11), w2: .3 + .25 * hash(n * 19), ph: hash(n * 23) * 6.28, pal: BF_PAL[(n + name.length) % BF_PAL.length], ox: 0, oy: 0 });
        }
        ready = true;
        if (env.onReady) env.onReady();
      });

      const has = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows && grid[(j * cols + i) * 4 + 3] > 127;
      // raw = no top fade (things that move in front: balloons, birds, hearts, the cursor light)
      const cell = (i, j, col, a, raw) => {
        if (i < 0 || j < 0 || i >= cols || j >= rows) return;
        ctx.globalAlpha = (a == null ? 1 : a) * (raw || NF[j * cols + i] ? 1 : FADE[j]);
        ctx.fillStyle = col;
        ctx.fillRect(X[i], Y[j], X[i + 1] - X[i] - gap, Y[j + 1] - Y[j] - gap);
      };
      const inRect = (r, i, j) => i >= r[0] && i < r[0] + r[2] && j >= r[1] && j < r[1] + r[3];

      // Cells line up with whole device pixels, so the grid stays sharp at any width
      function build() {
        W = env.W; H = env.H;
        if (!ready || !W) return;
        const d = env.dpr, cs = W / cols;
        X = []; Y = [];
        for (let i = 0; i <= cols; i++) X.push(Math.round(i * cs * d) / d);
        for (let j = 0; j <= rows; j++) Y.push(Math.round(j * cs * d) / d);
        gap = Math.max(1, Math.round(cs * d * .16)) / d;
        base = env.layer();
        const b = base.c;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4;
          if (grid[k + 3] < 128) continue;
          b.globalAlpha = NF[j * cols + i] ? 1 : FADE[j];
          b.fillStyle = 'rgb(' + grid[k] + ',' + grid[k + 1] + ',' + grid[k + 2] + ')';
          b.fillRect(X[i], Y[j], X[i + 1] - X[i] - gap, Y[j + 1] - Y[j] - gap);
        }
        b.globalAlpha = 1;
      }

      function spawn(z, ci, cj, n, near) {
        const pool = near ? z.cells.filter((c) => Math.abs(c[0] - ci) < 8 * U && Math.abs(c[1] - cj) < 6 * U) : z.cells;
        if (!pool.length) return;
        const rise = z.kind === 'pollen';
        for (let k = 0; k < n && fall.length < 360; k++) {
          const c = pool[Math.floor(Math.random() * pool.length)];
          fall.push({ x: c[0], y: c[1], vx: ((Math.random() - .35) * 2.2 + ptr.vx * .05 / U) * U, vy: (rise ? -(1.5 + Math.random() * 2) : .6 + Math.random() * 1.2) * U, ph: Math.random() * 6.28, life: rise ? 2.4 + Math.random() : 4 + Math.random() * 3, col: c[2], rise });
        }
      }
      // x, y in css px inside the band; w, h the band's size
      function pointer(type, x, y, w, h) {
        const now = performance.now() / 1000;
        const inside = type !== 'leave' && x >= 0 && y >= 0 && x <= w && y <= h;
        const cx = x / (w / cols), cy = y / (h / rows);
        if (inside && ptr.in && now > ptr.pt) ptr.vx = ptr.vx * .6 + ((cx - ptr.px) / Math.max(.008, now - ptr.pt)) * .4;
        if (inside && ptr.in && Math.hypot(cx - ptr.px, cy - ptr.y) > .8) trail.push({ x: cx, y: cy, t0: lastT });
        ptr.px = cx; ptr.pt = now;
        ptr.in = ready && inside; ptr.x = cx; ptr.y = cy;
        if (!ptr.in) return;
        const onWater = M.water && inRect(M.water, Math.floor(cx), Math.floor(cy));
        if (onWater && lastT - lastRip > .22) { ripples.push({ x: cx, y: cy, t0: lastT }); lastRip = lastT; }
        if (type === 'down' && onWater) ripples.push({ x: cx, y: cy, t0: lastT });
      }

      function frame(t) {
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, W, H);
        if (!ready || !base) return;
        const dt = Math.min(.1, Math.max(0, t - lastT)); lastT = t;
        if (lastRip > t) lastRip = -9;
        if (lastSpawn > t) lastSpawn = 0;
        if (lastAmb > t) lastAmb = 0;
        if (lastHeart > t) lastHeart = 0;
        ptr.vx *= Math.exp(-dt * 3);
        const pi = ptr.x, pj = ptr.y;

        // clouds drift behind the hills, one cell at a time
        M.actors.forEach((a) => {
          if (a.type !== 'cloud') return;
          a.off = (a.off || 0) + dt * a.sp * U;
          const x0 = mod(a.x + a.w + Math.floor(a.off), cols + a.w + 4) - a.w;
          for (const [dx, dy, col] of a.cells) cell(x0 + dx, a.y + dy, col, .95);
        });

        ctx.globalAlpha = 1;
        ctx.drawImage(base.cv, 0, 0, W, H);

        // warm glow around the sun, moon and lamps
        M.glows.forEach((g, n) => {
          const k = .55 + .45 * Math.sin(t * 1.4 + n * 1.9), r = g[2];
          for (let j = Math.floor(g[1] - r); j <= g[1] + r; j++) for (let i = Math.floor(g[0] - r); i <= g[0] + r; i++) {
            const d = Math.hypot(i - g[0], (j - g[1]) * 1.1) / r;
            if (d < 1) cell(i, j, '#ffe3a0', .32 * k * Math.pow(1 - d, 1.4));
          }
        });

        // water sparkles, and rings where the pointer moves
        sparkle.forEach((s) => {
          const a = Math.pow(Math.max(0, Math.sin(t * 1.2 + s.ph + s.i * .14)), 4);
          if (a > .05) cell(s.i, s.j, '#ffffff', .55 * a);
        });
        ripples = ripples.filter((r) => t - r.t0 < 1.8 && t >= r.t0);
        ripples.forEach((r) => {
          const age = t - r.t0, R = (1 + age * 9) * U, fade = 1 - age / 1.8;
          for (const [i, j] of water) {
            const d = Math.hypot(i - r.x, (j - r.y) * 2.4);
            if (Math.abs(d - R) < 1.2) cell(i, j, '#ffffff', .85 * fade);
            else if (R > 3 * U && Math.abs(d - R * .55) < .8) cell(i, j, '#ffffff', .45 * fade);
          }
        });

        // koi swim under the surface (only drawn on water cells), turn at the ends, dart away from the cursor
        fish.forEach((f, n) => {
          const near = ptr.in && Math.hypot(f.cx + f.A * Math.sin(t * f.sp + f.ph) - pi, (f.cy - pj) * 2) < 10 * U;
          f.k += ((near ? 1 : 0) - f.k) * Math.min(1, dt * 3);
          f.ph += dt * f.sp * f.k * 2.5;                       // a touch makes it swim faster
          const ang = t * f.sp + f.ph, x = Math.round(f.cx + f.A * Math.sin(ang)), y = f.cy + (Math.sin(t * .6 + n) > .7 ? 1 : 0);
          const right = Math.cos(ang) >= 0, wag = Math.floor(t * 6 + n) % 2;
          const put = (dx, dy, col, a) => { const i = right ? x + dx : x + 6 - dx, j = y + dy; if (j >= 0 && j < rows && WET[j * cols + i]) cell(i, j, col, a, true); };
          for (const [dx, dy, c] of KOI) put(dx, dy, f.pal[c === 2 ? 1 : 0], .95);
          put(0, wag * 2, f.pal[0], .7); put(0, 1, f.pal[0], .5);   // the tail flicks
        });

        // flowers and pines: sway in the breeze, bend as a gust crosses the picture,
        // lean with the cursor's wind, and shiver when touched
        const lean = Math.max(-2 * U, Math.min(2 * U, ptr.vx * .05));
        const gust = (t * 95) % (cols + 600) - 140;   // one breeze crosses while the picture is up
        M.blobs.forEach((b) => {
          const d = Math.hypot(b.cx - pi, (b.cy - pj) * 1.4), near = ptr.in && d < 7 * U;
          b.k = (b.k || 0) + ((near ? 1 : 0) - (b.k || 0)) * Math.min(1, dt * 7);
          const flower = b.kind !== 'pines' && b.kind !== 'trees';
          let ox = flower ? Math.round(Math.sin(t * 1.15 + b.cx * .37 + b.cy) * .62) : 0, oy = 0;
          if (Math.abs(b.cx - gust) < 9 * U) ox += 1;
          if (ptr.in && d < 12 * U) ox += Math.round(lean * (1 - d / (12 * U)));
          if (b.k > .15) { ox += Math.round(Math.sin(t * 30 + b.cx * 1.7) * 1.2 * U * b.k); oy = Math.sin(t * 23 + b.cy) > .6 ? -1 : 0; }
          for (const [i, j, col] of b.cells) cell(i + ox, j + oy, col);
        });

        // the things that live in the picture
        const girl = M.actors.find((a) => a.type === 'girl'), m4 = 4 * U;
        const girlNear = !!girl && ptr.in && inRect([girl.x - m4, girl.y - m4, girl.w + 2 * m4, girl.h + 2 * m4], pi, pj);
        const waveF = girlNear ? 7.5 : 3.8;
        M.actors.forEach((a) => {
          if (a.type === 'cloud' || a.type === 'girl') return;
          if (a.type === 'wave') {
            // the hand turns about the wrist: the cell grid is rotated with a nearest-cell lookup so it stays solid
            if (!a.map) {
              a.map = new Map(); let sx = 0, by = 0;
              for (const [dx, dy, col] of a.cells) { a.map.set(dx * 512 + dy, col); sx += dx; by = Math.max(by, dy); }
              a.pv = [sx / a.cells.length + .5, by + 1];
            }
            const sw = Math.sin(t * waveF), ang = sw * (girlNear ? .45 : .3), c = Math.cos(ang), s = Math.sin(ang), [px, py] = a.pv;
            const mx = Math.ceil(6 * U), my = Math.ceil(5 * U);
            for (let v = -my; v < a.h + 1; v++) for (let u = -mx; u < a.w + mx; u++) {
              const ux = u + .5 - px, vy = v + .5 - py;
              const si = Math.floor(c * ux + s * vy + px), sj = Math.floor(-s * ux + c * vy + py);
              if (si < 0 || sj < 0) continue;
              const col = a.map.get(si * 512 + sj);
              if (col) cell(a.x + u, a.y + v, col, 1, true);
            }
            // little motion marks beside the hand at the end of each swing
            if (girlNear && Math.abs(sw) > .72) {
              const side = sw > 0 ? 1 : -1, ex = side > 0 ? a.x + a.w + 2 : a.x - 3, ey = a.y + 1;
              [[0, 0], [side, -1], [0, 3], [side, 2], [side * 2, 1]].forEach(([dx, dy], q) => cell(ex + dx, ey + dy, q === 4 ? '#f39abb' : '#f6c343', .95, true));
            }
            return;
          }
          if (a.type === 'chimney') {
            // smoke puffs rise from the chimney, drift with the wind and fade
            for (let k = 0; k < 4; k++) {
              const p = (t * .2 + k / 4) % 1, r = 1 + p * 2.2 * U;
              const sx = a.x + a.w / 2 + p * 6 * U + Math.sin(p * 6 + k) * U, sy = a.y - p * 11 * U;
              for (let j = Math.floor(sy - r); j <= sy + r; j++) for (let i = Math.floor(sx - r); i <= sx + r; i++) {
                const d = Math.hypot(i + .5 - sx, j + .5 - sy);
                if (d < r) cell(i, j, d < r * .55 ? '#eef0f5' : '#dde1e9', .6 * (1 - p));
              }
            }
            return;
          }
          if (a.type === 'blink') {
            if (Math.sin(t * waveF * 2) > -.2) for (const [dx, dy, col] of a.cells) cell(a.x + dx, a.y + dy, col, 1, true);
            return;
          }
          if (a.type === 'smoke') {
            const span = 10 * U;
            for (let k = 0; k < 2; k++) {
              const o = (t * 1.6 * U + k * span / 2) % span;
              for (const [dx, dy, col] of a.cells) cell(a.x + dx + Math.round(Math.sin(t * .8 + dy * .35 + k) * .7 * U), a.y + dy - Math.round(o), col, .9 * (1 - o / span));
            }
            return;
          }
          const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
          const near = ptr.in && Math.hypot(cx - pi, cy - pj) < 8 * U;
          a.k = (a.k || 0) + ((near ? 1 : 0) - (a.k || 0)) * Math.min(1, dt * 4);
          const away = cx >= pi ? 1 : -1;
          let x = a.x, y = a.y, flip = false, flap = false;
          if (a.type === 'balloon') {
            a.off = (a.off || 0) + dt * a.sp * U;
            x = mod(a.x + a.w + Math.floor(a.off), cols + a.w + 6) - a.w;
            y = a.y + Math.round(Math.sin(t * a.bs + a.ph) * a.bob * U) - Math.round(a.k * 4 * U);
          } else if (a.type === 'bird') {
            a.off = (a.off || 0) + dt * a.sp * U * (1 + a.k * 3);
            x = mod(a.x + a.w + Math.floor(a.off), cols + a.w + 6) - a.w;
            y = a.y + Math.round(Math.sin(t * a.bs + a.ph) * a.bob * U);
            flap = Math.floor(t * 5 + a.ph) % 2 === 0;
          } else if (a.type === 'koi' || a.type === 'duck') {
            const ang = t * a.sw + a.ph;
            x = a.x + Math.round((a.A * Math.sin(ang) + away * a.k * 5) * U);
            flip = Math.cos(ang) < 0;
          } else if (a.type === 'butterfly') {
            x = a.x + Math.round((a.A * Math.sin(t * .22 + a.ph) + away * a.k * 9) * U);
            y = a.y + Math.round((3 * Math.sin(t * .5) + 1.3 * Math.sin(t * 3.1) - a.k * 3) * U);
            flap = Math.floor(t * 8) % 2 === 0;
          }
          const mid = (a.w - 1) / 2;
          for (const [dx, dy, col] of a.cells) {
            if (a.type === 'butterfly' && flap && Math.abs(dx - mid) > 1.6 * U) continue;
            const ddx = flip ? a.w - 1 - dx : dx;
            const edge = a.type === 'bird' && (dx <= 0 || dx >= a.w - 1);
            cell(x + ddx, y + dy + (edge && flap ? -1 : 0), col, 1, true);
          }
        });

        // hearts float up from her hand when you say hi
        const hand = M.actors.find((a) => a.type === 'wave');
        if (girlNear && hand && t - lastHeart > .28) { lastHeart = t; hearts.push({ x: hand.x + Math.random() * (hand.w - 4), y: hand.y - 4 * U, t0: t, col: Math.random() < .5 ? '#f08fb0' : '#f7a8c4' }); }
        hearts = hearts.filter((hh) => t - hh.t0 < 2 && t >= hh.t0);
        hearts.forEach((hh) => {
          const age = t - hh.t0, y = Math.round(hh.y - age * 6 * U), x = Math.round(hh.x + Math.sin(age * 4) * U);
          for (const [dx, dy] of HEART) cell(x + dx, y + dy, hh.col, Math.min(1, 2 * (1 - age / 2)), true);
        });

        // butterflies: flutter along looping paths, flap their wings, fly off when the cursor comes close
        flies.forEach((b) => {
          let x = b.cx + b.Ax * Math.sin(t * b.w1 + b.ph) + .25 * b.Ax * Math.sin(t * b.w1 * 2.7 + b.ph * 2);
          let y = b.cy + b.Ay * Math.sin(t * b.w2 + b.ph) + .5 * U * Math.sin(t * 2.6 + b.ph);
          const dx = x - pi, dy = y - pj, d = Math.hypot(dx, dy * 1.5), push = ptr.in && d < 14 * U ? (1 - d / (14 * U)) * 18 * U : 0;
          b.ox += ((push ? dx / (d || 1) * push : 0) - b.ox) * Math.min(1, dt * 3);
          b.oy += ((push ? (dy / (d || 1) * push - 6 * U) : 0) - b.oy) * Math.min(1, dt * 3);
          x = Math.max(3, Math.min(cols - 4, x + b.ox)); y = Math.max(rows * .28, Math.min(rows - 3, y + b.oy));
          const shut = Math.floor(t * (push ? 12 : 5) + b.ph * 3) % 2 === 1;
          for (const [ex, ey, c] of shut ? BF_SHUT : BF_OPEN) cell(Math.round(x) + ex, Math.round(y) + ey, c === 0 ? '#4b3a34' : b.pal[c - 1], 1, true);
        });

        // blossom and leaves drift down where a tree is touched; in blossom pictures petals fall all the time
        const ci = Math.floor(pi), cj = Math.floor(pj);
        const z = ptr.in ? (M.fall || []).find((f) => inRect(f.rect, ci, cj)) : null;
        if (z && t - lastSpawn > .04) { lastSpawn = t; spawn(z, ci, cj, 4, true); }
        if (opts.petals && t - lastAmb > .45) {
          lastAmb = t;
          const zz = (M.fall || [])[Math.floor(Math.random() * (M.fall || []).length)];
          const c = zz && zz.cells.length ? zz.cells[Math.floor(Math.random() * zz.cells.length)] : null;
          if (c && c[1] >= 0 && !WET[c[1] * cols + c[0]]) fall.push({ x: c[0], y: c[1], vx: (.6 + Math.random()) * U, vy: (.4 + Math.random() * .6) * U, ph: Math.random() * 6.28, life: 6, col: PETAL[Math.floor(Math.random() * 4)], petal: true });
        }
        fall = fall.filter((f) => f.life > 0 && f.y < rows + 2 && f.y > -4 && f.x < cols + 4 && !(f.petal && WET[Math.round(f.y) * cols + Math.round(f.x)]));
        fall.forEach((f) => {
          f.life -= dt;
          f.vy = f.rise ? Math.min(f.vy + 1.2 * U * dt, -.3 * U) : Math.min(f.vy + (f.petal ? .5 : 2.2) * U * dt, (f.petal ? 2.4 : 4.5) * U);
          f.x += (f.vx + Math.sin(t * 2 + f.ph) * 1.4 * U) * dt; f.y += f.vy * dt;
          const i = Math.round(f.x), j = Math.round(f.y), a = Math.min(1, f.life);
          cell(i, j, f.col, a, true);
          if (f.petal) { const tw = Math.sin(t * 5 + f.ph) > 0; cell(i + (tw ? 1 : 0), j + (tw ? 0 : 1), f.col, a * .45, true); } // a petal tumbles
        });

        // stars and fireflies
        (M.stars || []).forEach((s, n) => {
          const a = .2 + .8 * Math.max(0, Math.sin(t * 1.3 + n * 2.1)), i = Math.round(s[0]), j = Math.round(s[1]);
          cell(i, j, '#fff6d6', a); cell(i - 1, j, '#fff6d6', a * .6); cell(i + 1, j, '#fff6d6', a * .6); cell(i, j - 1, '#fff6d6', a * .6); cell(i, j + 1, '#fff6d6', a * .6);
        });
        if (M.fx === 'fireflies') for (let n = 0; n < 22; n++) {
          const i = Math.round(cols * (.2 + .75 * hash(n * 7)) + Math.sin(t * .3 + n) * 3 * U), j = Math.round(rows * (.45 + .45 * hash(n * 13)) + Math.sin(t * .5 + n * 2) * 2 * U);
          const a = Math.max(0, Math.sin(t * 2 + n * 1.3)) * .9;
          cell(i, j, '#fff2a8', a, true); cell(i + 1, j, '#fff2a8', a * .5, true);
        }

        // the cursor: a soft light on the cells under it, and a short trail of lit cells behind it
        trail = trail.filter((p) => t - p.t0 < .45 && t >= p.t0);
        trail.forEach((p) => {
          const a = .32 * (1 - (t - p.t0) / .45), i = Math.floor(p.x), j = Math.floor(p.y);
          if (has(i, j)) cell(i, j, '#ffffff', a, true);
          if (has(i + 1, j)) cell(i + 1, j, '#ffffff', a * .45, true);
        });
        if (ptr.in) {
          const R = 4.5 * U;
          for (let j = Math.floor(pj - R); j <= pj + R; j++) for (let i = Math.floor(pi - R); i <= pi + R; i++) {
            const d = Math.hypot(i + .5 - pi, j + .5 - pj);
            if (d < R && has(i, j)) cell(i, j, '#ffffff', .28 * Math.pow(1 - d / R, 1.3), true);
          }
        }

        ctx.globalAlpha = 1;
      }

      return { build, frame, pointer, art: name };
    };
  }

  /* ---------------------------------------------------------------------
   * Landscape runner: one canvas per picture, all the same full-width strip
   * (330 × 60 cells) under the intro. A click on it, the hint button or a dot
   * changes the picture; otherwise it moves on hero.sceneSeconds after the last change.
   * The change is a soft fade, cell by cell: the new picture's cells dim up in a loose
   * sweep (from the left, or from where you clicked) while the old ones dim down.
   * --------------------------------------------------------------------- */
  function Landscape(canvas0) {
    const hero = document.querySelector('.hero');
    const onlyArt = new URLSearchParams(location.search).get('art');
    let list = onlyArt ? [{ art: onlyArt }] : (S.hero.scenes || []).filter((s) => s && s.art);
    if (!list.length) list = [{ art: 'girl' }];
    const dwell = (S.hero.sceneSeconds || 4) * 1000;
    let capT = null;                                      // dev: ?capture drives the clock
    const clock = () => (capT != null ? capT : performance.now());

    const runners = list.map((item, i) => {
      const canvas = i === 0 ? canvas0 : canvas0.cloneNode(false);
      if (i > 0) { canvas.removeAttribute('id'); canvas0.parentNode.insertBefore(canvas, canvas0.nextSibling); }
      const ctx = canvas.getContext('2d');
      const env = { ctx, canvas, W: 0, H: 0, dpr: 1 };
      env.layer = () => {
        const cv = document.createElement('canvas');
        cv.width = canvas.width; cv.height = canvas.height;
        const c = cv.getContext('2d'); c.setTransform(env.dpr, 0, 0, env.dpr, 0, 0);
        return { cv, c };
      };
      env.onReady = () => { build(r); if (r.live && !tr) frame(r, clock()); };
      const r = { item, canvas, ctx, env, scene: cellScene(item.art, item)(env), live: false, t0: performance.now(), last: 0 };
      return r;
    });

    // the hint under the strip: "click the view" button, the picture's name, a dot per picture
    const next = $('lnext'), nameEl = $('lname'), countEl = $('lcount'), dotsEl = $('ldots');
    const pad = (n) => (n < 10 ? '0' : '') + n;
    if (dotsEl) dotsEl.innerHTML = runners.map((r, i) => '<button type="button" aria-label="Show view ' + (i + 1) + '"></button>').join('');
    const dots = dotsEl ? Array.from(dotsEl.children) : [];
    function setHint() {
      if (nameEl) nameEl.textContent = runners[cur].item.title || '';
      if (countEl) countEl.textContent = pad(cur + 1) + ' / ' + pad(runners.length);
      dots.forEach((d, i) => d.setAttribute('aria-current', i === cur ? 'true' : 'false'));
    }
    if (runners.length < 2) document.getElementById('lhint')?.classList.add('single');

    // Same size for every picture: the full width between the guides, height from the grid.
    function layoutAll() {
      fitIntro();
      const row = $('intro').parentNode, hb = hero.getBoundingClientRect();
      const top = Math.round(row.getBoundingClientRect().bottom - hb.top + 26);
      const w = canvas0.getBoundingClientRect().width, h = w * BAND_ROWS / BAND_COLS;
      runners.forEach((r) => { r.canvas.style.top = top + 'px'; r.canvas.style.height = h + 'px'; });
      const hint = $('lhint');
      if (hint) hint.style.top = Math.round(top + h + 16) + 'px';
      hero.style.height = Math.round(top + h + 62) + 'px';
    }
    function build(r) {
      const rect = r.canvas.getBoundingClientRect();
      if (!rect.width) return;
      const e = r.env;
      e.dpr = Math.min(2, window.devicePixelRatio || 1);
      e.W = rect.width; e.H = rect.height;
      r.canvas.width = Math.round(e.W * e.dpr); r.canvas.height = Math.round(e.H * e.dpr);
      r.ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
      r.scene.build();
    }
    function relayout() {
      layoutAll();
      runners.forEach(build);
      render(clock(), true);
      ruler();
    }
    const frame = (r, now) => r.scene.frame((now - r.t0) / 1000);
    const show = (r) => { r.t0 = r.last = clock(); r.live = true; r.canvas.classList.add('on'); frame(r, r.t0); };
    const hide = (r) => { r.live = false; r.canvas.classList.remove('on'); r.canvas.style.zIndex = ''; r.scene.pointer('leave', -1, -1, 1, 1); };

    // ---- the soft change: a per-cell alpha mask, laid over each canvas right after it's drawn
    const mk = () => { const c = document.createElement('canvas'); c.width = BAND_COLS; c.height = BAND_ROWS; const x = c.getContext('2d'); return { c, x, img: x.createImageData(BAND_COLS, BAND_ROWS) }; };
    const mIn = mk(), mOut = mk();
    let tr = null;                                        // { a: old, b: new, t0, dur, N }
    function startFade(a, b, fx, fy, dur) {
      const N = new Float32Array(BAND_COLS * BAND_ROWS);
      const ox = (fx == null ? -.08 : fx) * BAND_COLS, oy = (fy == null ? .55 : fy) * BAND_ROWS;
      let max = 0;
      for (let j = 0; j < BAND_ROWS; j++) for (let i = 0; i < BAND_COLS; i++) { const d = Math.hypot(i - ox, (j - oy) * 1.6); N[j * BAND_COLS + i] = d; if (d > max) max = d; }
      for (let k = 0; k < N.length; k++) N[k] = .74 * N[k] / max + .26 * hash(k * 7 + 1);
      tr = { a, b, t0: clock(), dur, N };
    }
    function applyFade(now) {
      const p = Math.min(1, Math.max(0, (now - tr.t0) / tr.dur)), N = tr.N, di = mIn.img.data, dq = mOut.img.data;
      for (let k = 0; k < N.length; k++) {
        let a = (p * 1.6 - N[k]) / .6; a = a < 0 ? 0 : a > 1 ? 1 : a; a = a * a * (3 - 2 * a);   // each cell dims over a long stretch
        di[k * 4 + 3] = a * 255; dq[k * 4 + 3] = (1 - a) * 255;
      }
      mIn.x.putImageData(mIn.img, 0, 0); mOut.x.putImageData(mOut.img, 0, 0);
      const mask = (r, m) => { const c = r.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.imageSmoothingEnabled = false; c.drawImage(m.c, 0, 0, r.canvas.width, r.canvas.height); c.restore(); };
      mask(tr.b, mIn); mask(tr.a, mOut);
      if (p >= 1) { const a = tr.a; tr = null; hide(a); lastSwitch = now; }
    }
    // draw what's showing; during a change both pictures are drawn every frame (then masked)
    function render(now, force) {
      if (tr) { frame(tr.a, now); frame(tr.b, now); tr.a.last = tr.b.last = now; applyFade(now); return; }
      runners.forEach((r) => { if (r.live && (force || now - r.last > 33)) { r.last = now; frame(r, now); } });
    }

    // lastPlay: when the cursor last moved over the strip. Only active play pauses the
    // automatic change; a cursor just resting on the strip doesn't hold it up.
    let cur = 0, lastSwitch = performance.now(), lastPlay = -1e9, inView = true;
    function go(to, fx, fy) {
      if (runners.length < 2) return;
      to = mod(to, runners.length);
      if (to === cur) return;
      if (tr) { const a0 = tr.a; tr = null; hide(a0); }  // a click mid-change finishes it at once
      const a = runners[cur], b = runners[to];
      cur = to; lastSwitch = clock(); setHint();
      a.canvas.style.zIndex = 2; b.canvas.style.zIndex = 3;
      show(b);
      if (reduce) { hide(a); return; }
      startFade(a, b, fx, fy, fx == null ? 1200 : 1000);
      render(clock(), true);
    }

    layoutAll();
    runners.forEach(build);
    show(runners[0]);
    runners[0].canvas.style.zIndex = 3;
    setHint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    if (/[?&]capture\b/.test(location.search)) window.__frame = (now) => { capT = now; render(now, true); };

    if (next) next.addEventListener('click', () => go(cur + 1, null, null));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i, null, null)));

    const where = (e) => {
      const bb = canvas0.getBoundingClientRect();
      return { x: e.clientX - bb.left, y: e.clientY - bb.top, w: bb.width, h: bb.height, in: e.clientX >= bb.left && e.clientX <= bb.right && e.clientY >= bb.top && e.clientY <= bb.bottom };
    };
    document.addEventListener('pointermove', (e) => {
      const p = where(e);
      if (p.in && e.pointerType !== 'touch') lastPlay = performance.now();
      runners[cur].scene.pointer('move', p.x, p.y, p.w, p.h);
      hero.classList.toggle('over-land', p.in);
    });
    document.addEventListener('pointerdown', (e) => {
      const p = where(e);
      if (!p.in || e.button > 0) return;
      go(cur + 1, p.x / p.w, p.y / p.h);
      runners[cur].scene.pointer('down', p.x, p.y, p.w, p.h);
    });
    document.documentElement.addEventListener('mouseleave', () => { lastPlay = -1e9; hero.classList.remove('over-land'); runners[cur].scene.pointer('leave', -1, -1, 1, 1); });
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }).observe(canvas0);

    if (!reduce) {
      const loop = (now) => {
        if (capT == null) {
          if (runners.length > 1 && !tr) {
            if (now - lastPlay < 1500) lastSwitch = Math.max(lastSwitch, now - dwell + 1500);
            else if (inView && !document.hidden && now - lastSwitch > dwell) go(cur + 1, null, null);
          }
          if (inView) render(now, false);
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relayout, 150); });
  }

  Landscape($('landscape'));
  ruler();
  addEventListener('load', ruler);
  addEventListener('resize', () => setTimeout(ruler, 200));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ruler);
})();
