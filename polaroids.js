/* A few polaroids: four small photos along a timeline.
 * Drag the blue marker (or click a label, or use the arrow keys) to flip through the eras. The line is a row of
 * square cells like the landscape, with a hump of cells that follows the marker. Photos and captions come from
 * content.js (polaroids). Until a photo `src` is set, a little pixel picture fills the frame.
 * Adds <section id="polaroids"> to the end of <main>. */
(function () {
  'use strict';
  const S = window.SITE, P = S.polaroids, main = document.querySelector('main');
  if (!P || P.show === false || !P.eras || !P.eras.length || !main) {
    document.querySelectorAll('.nav a[href="#polaroids"]').forEach((a) => a.remove());
    return;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eras = P.eras, n = eras.length;
  const TILT = [-2.2, 1.5, -1.1, 2], LIFT = [6, -10, 4, -6];

  /* ---------- markup ---------- */
  const sec = document.createElement('section');
  sec.className = 'pz'; sec.id = 'polaroids'; sec.setAttribute('aria-labelledby', 'pz-title');
  sec.innerHTML =
    '<div class="wrap"><div class="rowlab"><span><i class="sq"></i><span>' + esc(P.eyebrow || 'Polaroids') + '</span></span><span>' + esc(P.meta || '') + '</span></div>'
    + '<h2 class="wtitle" id="pz-title">' + esc(P.title || 'A few polaroids') + '</h2>'
    + (P.sub ? '<p class="wsub">' + esc(P.sub) + '</p>' : '') + '</div>'
    + '<div class="pz__row" role="tabpanel" aria-live="polite"></div>'
    + '<div class="pz__line"><div class="pz__track"><canvas class="pz__cv" aria-hidden="true"></canvas><span class="pz__knob" aria-hidden="true"></span></div>'
    + '<div class="pz__tabs" role="tablist" aria-label="Eras">'
    + eras.map((e, i) => '<button type="button" class="pz__tab" role="tab" id="pz-tab-' + i + '" aria-selected="false" tabindex="-1" style="left:' + ((i + .5) / n * 100) + '%">' + esc(e.label) + (e.year ? '<small>' + esc(e.year) + '</small>' : '') + '</button>').join('')
    + '</div></div>';
  main.appendChild(sec);
  const row = sec.querySelector('.pz__row'), line = sec.querySelector('.pz__line'), track = sec.querySelector('.pz__track');
  const cv = sec.querySelector('.pz__cv'), ctx = cv.getContext('2d'), knob = sec.querySelector('.pz__knob');
  const tabs = [...sec.querySelectorAll('.pz__tab')];

  /* ---------- placeholder pictures: little mosaic landscapes ---------- */
  const PAL = {
    peach: { sky: ['#fde3d3', '#fbf3e6'], sun: '#ffd166', hills: ['#f7c5ba', '#eaa99b', '#d98f82'] },
    mint: { sky: ['#d7efeb', '#f1faf8'], sun: '#fff0b0', hills: ['#a8dbd4', '#82c8be', '#62b1a4'] },
    blue: { sky: ['#dbe6fb', '#f4f7fe'], sun: '#ffe6a6', hills: ['#a9bdee', '#86a0e2', '#6685d2'] },
  };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function paint(c, seed, pal) {
    const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), cs = 6, g = c.getContext('2d');
    c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.ceil(w / cs), rows = Math.ceil(h / cs), r = rng(seed);
    const cell = (i, j, col) => { g.fillStyle = col; g.fillRect(i * cs, j * cs, cs - 1, cs - 1); };
    for (let j = 0; j < rows; j++) { const col = mix(pal.sky[0], pal.sky[1], Math.min(1, j / (rows * .7))); for (let i = 0; i < cols; i++) cell(i, j, col); }
    const sx = Math.round(cols * (.2 + r() * .6)), sy = Math.round(rows * (.16 + r() * .14)), R = 2 + Math.round(r() * 1.4);
    for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { const d = Math.hypot(i, j); if (d <= R + .3) cell(sx + i, sy + j, pal.sun); }
    pal.hills.forEach((col, k) => {
      const base = rows * (.5 + k * .13), amp = 2 + r() * 3, f = .07 + r() * .1, ph = r() * 6;
      for (let i = 0; i < cols; i++) { const top = Math.round(base + Math.sin(i * f + ph) * amp); for (let j = top; j < rows; j++) cell(i, j, col); }
    });
    const trees = 2 + Math.round(r() * 3);
    for (let t = 0; t < trees; t++) {                                       // a few tiny trees on the nearest hill
      const i = 2 + Math.round(r() * (cols - 5)), top = Math.round(rows * (.5 + 2 * .13) + Math.sin(i * .1) * 2) - 1, hh = 3 + Math.round(r() * 2);
      for (let j = 0; j < hh; j++) { cell(i, top - j, pal.hills[2]); if (j > 0 && j < hh - 1) { cell(i - 1, top - j, pal.hills[2]); cell(i + 1, top - j, pal.hills[2]); } }
    }
  }
  const paintAll = () => row.querySelectorAll('canvas[data-seed]').forEach((c) => paint(c, +c.dataset.seed, PAL[c.dataset.pal] || PAL.blue));

  /* ---------- the four polaroids ---------- */
  let era = 0, swapT = 0;
  const cards = (i) => (eras[i].photos || []).slice(0, 4).map((p, k) =>
    '<figure class="pz__card" style="--i:' + k + ';--r:' + TILT[k] + 'deg;--y:' + LIFT[k] + 'px"><div class="pz__ph">'
    + (p.src ? '<img src="' + esc(p.src) + '" alt="' + esc(p.caption) + '" loading="lazy" draggable="false">' : '<canvas data-seed="' + (i * 40 + k * 7 + 3) + '" data-pal="' + esc(eras[i].palette || 'blue') + '" aria-hidden="true"></canvas>')
    + '</div><figcaption class="pz__cap"><i>' + String(k + 1).padStart(2, '0') + '</i>' + esc(p.caption || '') + '</figcaption></figure>').join('');
  function showCards(first) {
    const put = () => { row.innerHTML = cards(era); paintAll(); row.setAttribute('aria-labelledby', 'pz-tab-' + era); };
    clearTimeout(swapT);
    if (first || reduce) { put(); return; }
    row.classList.add('is-out');
    swapT = setTimeout(() => { put(); requestAnimationFrame(() => requestAnimationFrame(() => row.classList.remove('is-out'))); }, 210);
  }

  /* ---------- the timeline: a row of cells, a hump that follows the marker ---------- */
  const CS = 6, ROWS = 13, HUMP = 7, SIGMA = 74;
  let W = 0, cols = 0, kx = 0, tx = 0, raf = 0, drag = false, last = 0;
  const stopX = (i) => (i + .5) / n * W;
  const cell = (i, j, col, a) => { if (i < 0 || j < 0 || i >= cols || j >= ROWS) return; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(i * CS, j * CS, CS - 1, CS - 1); };
  function size() {
    W = line.clientWidth; cols = Math.ceil(W / CS);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cols * CS * dpr; cv.height = ROWS * CS * dpr; cv.style.width = cols * CS + 'px'; cv.style.height = ROWS * CS + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tabs.forEach((t, i) => { t.style.left = stopX(i) + 'px'; });
    kx = tx = stopX(era);
  }
  function render() {
    ctx.clearRect(0, 0, cols * CS, ROWS * CS);
    const base = ROWS - 2;
    for (let i = 0; i < cols; i++) {
      cell(i, base, '#d5dae4');
      const x = i * CS + CS / 2, h = Math.round(Math.exp(-Math.pow((x - kx) / SIGMA, 2)) * HUMP);
      if (h > 0) { cell(i, base - h, '#4e80d8'); for (let r = 1; r < h; r++) cell(i, base - r, (i + r) % 2 ? '#d6e2f8' : '#ecf1fc'); }
    }
    for (let k = 0; k < n; k++) {                                            // a small hollow square at every stop
      const c = Math.round(stopX(k) / CS - .5);
      if (Math.abs(stopX(k) - kx) < 9) continue;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) cell(c + di, base + dj, di === 0 && dj === 0 ? '#ffffff' : '#aeb6c6');
    }
    const sc = Math.round(kx / CS - .5), sr = base - HUMP - 3;               // a little pixel sparkle above the hump
    [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([di, dj]) => cell(sc + di, sr + dj, '#4e80d8', di || dj ? .6 : 1));
    ctx.globalAlpha = 1;
    knob.style.left = kx + 'px'; knob.style.top = (base * CS + CS / 2) + 'px';
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const k = reduce ? 1 : Math.min(1, dt * (drag ? 22 : 11));
    kx += (tx - kx) * k;
    if (Math.abs(tx - kx) < .4) kx = tx;
    render();
    if (kx !== tx) raf = requestAnimationFrame(tick);
  }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  function select(i, opts) {
    i = Math.max(0, Math.min(n - 1, i));
    const moved = i !== era; era = i;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    if (!opts || opts.move !== false) tx = stopX(i);
    if (moved) showCards(false);
    go();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: era + 1, ArrowDown: era + 1, ArrowLeft: era - 1, ArrowUp: era - 1, Home: 0, End: n - 1 }[e.key];
      if (to == null) return;
      e.preventDefault(); select(to); tabs[Math.max(0, Math.min(n - 1, to))].focus();
    });
  });
  const nearest = (x) => Math.max(0, Math.min(n - 1, Math.round(x / W * n - .5)));
  const lo = () => stopX(0), hi = () => stopX(n - 1);
  const px = (e) => e.clientX - track.getBoundingClientRect().left;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = true; line.classList.add('is-drag'); try { track.setPointerCapture(e.pointerId); } catch (err) { /* no active pointer */ }
    const x = Math.max(lo(), Math.min(hi(), px(e))); tx = x; select(nearest(x), { move: false });
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const x = Math.max(lo(), Math.min(hi(), px(e))); tx = x; select(nearest(x), { move: false });
  });
  const release = () => { if (!drag) return; drag = false; line.classList.remove('is-drag'); tx = stopX(era); go(); };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  /* ---------- go ---------- */
  size(); select(0); showCards(true); render();
  if ('ResizeObserver' in window) {
    let t = 0, lw = line.clientWidth;
    new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => { const w = line.clientWidth; if (w === lw) { paintAll(); return; } lw = w; size(); render(); paintAll(); }, 140);
    }).observe(sec);
  }
})();
