/* Footer: a pixel meadow of sunflowers, with bees and a net to catch them.
 * Adds <footer class="mf"> after <main> on every page that loads this script (footer.css styles it).
 * Everything is drawn on one canvas in the same cell grid as the home page landscape (small square cells with a thin gap),
 * so grass sways, bees fly and the net swings in whole cells.
 *  - Bees fly about, rest on sunflowers for a moment, and dodge a little when the net comes close.
 *  - "Pick up the net": the net follows the pointer; click or tap near a bee to swing and catch it.
 *    With the keyboard: focus the meadow and press Enter or Space to swing at the nearest bee.
 *  - "Add a bee" brings one more. "Pause motion" stops everything; with reduced motion the bees start resting on flowers. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  if (!main || document.querySelector('.mf')) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SITE = window.SITE || {};
  const links = (SITE.side && SITE.side.links) || [];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HOME = document.body.dataset.home || '';   // '../' on case studies, so a relative file like the resume still works
  const ext = (h) => /^https?:/.test(h) || /\.pdf$/i.test(h);
  const href = (h) => (HOME && !/^(https?:|mailto:|#)/.test(h) ? HOME + h : h);
  const MAX = 24;

  /* ---------- sprites, in cells ---------- */
  const Y = '#f6c343', K = '#3a2e24', WG = '#e6eef9';
  const BEE_W = 7, BEE_H = 4;
  const BEE_BODY = [[0, 3, K], [1, 2, Y], [2, 2, K], [3, 2, Y], [4, 2, K], [5, 2, Y], [6, 2, K], [1, 3, Y], [2, 3, K], [3, 3, Y], [4, 3, K], [5, 3, Y], [6, 3, K]];
  const WING_UP = [[2, 0, WG], [3, 0, WG], [2, 1, WG], [3, 1, WG]];
  const WING_DOWN = [[1, 1, WG], [2, 1, WG], [3, 1, WG]];
  const rects = (cells, flip) => cells.map(([x, y, c]) => '<rect x="' + (flip ? BEE_W - 1 - x : x) + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>').join('');
  const BEE_ICON = '<svg viewBox="0 0 ' + BEE_W + ' ' + BEE_H + '" width="28" height="16" aria-hidden="true">' + rects(WING_UP.concat(BEE_BODY)) + '</svg>';
  const NET_ICON = (() => {
    let r = ''; const c = 4.5, R = 3.9;
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
      const d = Math.hypot(i - c, j - c);
      if (Math.abs(d - R) < .75) r += '<rect x="' + i + '" y="' + j + '" width="1" height="1" fill="#8d6b43"/>';
      else if (d < R - .7 && (i + j) % 2 === 0) r += '<rect x="' + i + '" y="' + j + '" width="1" height="1" fill="#c9b79a"/>';
      else if (i + j >= 11 && i + j <= 12 && i > 7 && j > 7) r += '<rect x="' + i + '" y="' + j + '" width="1" height="1" fill="#b08a5c"/>';
    }
    return '<svg viewBox="0 0 12 12" width="24" height="24" aria-hidden="true">' + r + '</svg>';
  })();

  /* ---------- markup ---------- */
  const linkHtml = links.map((l) => '<li><a href="' + esc(href(l.href)) + '"' + (ext(l.href) ? ' target="_blank" rel="noopener"' : '') + (l.soon ? ' data-soon' : '') + '>' + esc(l.label) + '</a></li>').join('');
  const foot = document.createElement('footer');
  foot.className = 'mf' + (document.querySelector('.guide--l') ? ' mf--ruled' : '');
  foot.setAttribute('aria-label', 'Footer');
  foot.innerHTML =
    '<div class="mf__in">'
    + '<p class="mf__lab"><i></i>Made with care by</p>'
    + '<h2 class="mf__name">' + esc(SITE.name || '') + '<span class="cur" aria-hidden="true"></span></h2>'
    + (linkHtml ? '<ul class="mf__links">' + linkHtml + '</ul>' : '')
    + '<p class="mf__hint"></p>'
    + '<div class="mf__small">'
    + '<button type="button" class="mf__pause" aria-pressed="false"><svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="2" width="2.5" height="8"/><rect x="7" y="2" width="2.5" height="8"/></svg><span>Pause motion</span></button>'
    + '<a href="#top">Back to top <span aria-hidden="true">↑</span></a>'
    + '</div></div>'
    + '<div class="mf__field" role="group" aria-label="A small meadow of sunflowers with bees" data-net="off">'
    + '<canvas class="mf__cv" aria-hidden="true"></canvas>'
    + '<div class="mf__bar">'
    + '<button type="button" class="mf__btn mf__add" aria-label="Add a bee" title="Add a bee">' + BEE_ICON + '<span class="plus" aria-hidden="true">+</span></button>'
    + '<button type="button" class="mf__btn mf__netbtn" aria-pressed="false" aria-label="Pick up the net" title="Pick up the net">' + NET_ICON + '</button>'
    + '<span class="mf__count" role="status" aria-live="polite"></span>'
    + '</div></div>';
  main.after(foot);

  const $ = (sel) => foot.querySelector(sel);
  const field = $('.mf__field'), cv = $('.mf__cv'), ctx = cv.getContext('2d');
  const addBtn = $('.mf__add'), netBtn = $('.mf__netbtn'), pill = $('.mf__count'), hint = $('.mf__hint'), pauseBtn = $('.mf__pause');
  const HINT_OFF = 'psst, there are <b>bees</b> down here. pick up the net and see if you can catch one.';
  const HINT_ON = 'click or tap a bee to catch it. the net goes to the closest one. on a keyboard: focus the meadow, then press enter.';
  hint.innerHTML = HINT_OFF;

  foot.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const t = document.getElementById('toast');
    if (t) { t.textContent = 'Coming in the next step'; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800); }
  }));

  /* ---------- the cell grid ---------- */
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const BACK = ['#cfe6c2', '#c2dfb4', '#b6d7a6'], MID = ['#9ccb8d', '#8fc482', '#82bb77'], FRONT = ['#6aa860', '#5e9d5b', '#72ad66', '#58935a'], GROUND = '#4f8a52';
  const PETAL = ['#f6c343', '#fbd35c', '#eeae2c'], TIP = '#fde28a', SEED = ['#6b4423', '#7d5230', '#52331b'], STEM = '#5a9a5a', LEAF = '#6fae6c';
  let cs = 7, gap = 1, cols = 0, rows = 0, W = 0, H = 0, dpr = 1;
  let layers = [], flowers = [], GRND = 0;

  const cell = (i, j, col, a) => {
    if (i < 0 || j < 0 || i >= cols || j >= rows) return;
    ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col;
    ctx.fillRect(i * cs, j * cs, cs - gap, cs - gap);
  };

  function layer(rnd, lo, hi, cols_, amp, skip) {
    const L = { amp, ph: rnd() * 6, cells: [] };
    for (let i = 0; i < cols; i++) L.cells.push(rnd() < skip ? null : { h: Math.round(rows * (lo + rnd() * (hi - lo))), c: cols_[(rnd() * cols_.length) | 0] });
    return L;
  }
  function sunflower(i, rnd) {
    const R = rnd() < .5 ? 4 : 3, stem = Math.round(rows * (.34 + rnd() * .28));
    const seeds = [], petals = [];
    for (let dy = -R - 2; dy <= R + 2; dy++) for (let dx = -R - 2; dx <= R + 2; dx++) {
      const d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), sect = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 12);
      if (d <= R * .5 + .6) seeds.push([dx, dy, SEED[(dx * 3 + dy * 5 + 9) % 3 | 0]]);
      else if (d <= R + .6) petals.push([dx, dy, PETAL[(sect + (d > R - .6 ? 1 : 0)) % 3], 1]);
      else if (d <= R + 1.5 && sect % 2 === 0) petals.push([dx, dy, TIP, .85]);
    }
    return { i, R, stem, seeds, petals, ph: rnd() * 6, leafA: .38 + rnd() * .1, leafB: .6 + rnd() * .1 };
  }
  function build() {
    cs = W < 640 ? 6 : 7; gap = 1;
    cols = Math.ceil(W / cs); rows = Math.floor(H / cs); GRND = rows - 3;
    const rnd = rng(11 + Math.round(W / 40));
    layers = [layer(rnd, .3, .5, BACK, 1.6, .14), layer(rnd, .18, .34, MID, 1.3, .1), layer(rnd, .06, .2, FRONT, 1, .06)];
    flowers = [];
    const n = Math.max(3, Math.min(8, Math.round(W / 170)));
    for (let k = 0; k < n; k++) flowers.push(sunflower(Math.round(((k + .5) * cols) / n + (rnd() - .5) * 8), rnd));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cols * cs * dpr; cv.height = rows * cs * dpr; cv.style.width = cols * cs + 'px'; cv.style.height = rows * cs + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const bendOf = (f, t, clock) => Math.round(Math.sin(clock * 1.1 + f.ph) * 1.6 * t * t);
  const headOf = (f, clock) => ({ x: f.i + bendOf(f, 1, clock), y: GRND - f.stem });

  function drawLayer(L, clock) {
    for (let i = 0; i < cols; i++) {
      const b = L.cells[i]; if (!b) continue;
      for (let y = 0; y < b.h; y++) {
        const t = y / b.h, dx = Math.round(Math.sin(clock * 1.4 + i * .35 + L.ph) * L.amp * t * t + Math.sin(clock * .8 - i * .07) * .6 * t);
        const tip = y >= b.h - 2;
        if (tip && (i + y) % 2) continue;                                   // a dithered tip, like the top of the landscape
        cell(i + dx, GRND - 1 - y, b.c, tip ? .6 : 1);
      }
    }
  }
  function drawFlower(f, clock) {
    const h = headOf(f, clock);
    for (let y = 0; y <= f.stem; y++) cell(f.i + bendOf(f, y / f.stem, clock), GRND - y, STEM);
    for (const p of [f.leafA, f.leafB]) {
      const y = Math.round(f.stem * p), x = f.i + bendOf(f, y / f.stem, clock), s = p === f.leafA ? -1 : 1;
      cell(x + s, GRND - y + 1, LEAF); cell(x + 2 * s, GRND - y, LEAF); cell(x + 3 * s, GRND - y - 1, LEAF, .8);
    }
    for (const [dx, dy, c, a] of f.petals) cell(h.x + dx, h.y + dy, c, a);
    for (const [dx, dy, c] of f.seeds) cell(h.x + dx, h.y + dy, c);
  }
  function drawGround() {
    for (let i = 0; i < cols; i++) { cell(i, GRND, GROUND); cell(i, GRND + 1, GROUND); cell(i, GRND + 2, GROUND); if (i % 3 === 0) cell(i, GRND - 1, GROUND, .8); }
  }

  /* ---------- bees ---------- */
  const bees = [];
  let total = 0, paused = reduce, visible = false, clock = 0, respawn = 0, dirty = true, lastDraw = 0, lastFrame = 0;
  const net = { on: false, x: -99, y: -99, inside: false, swing: -1 };
  const AIM = 13, AIM_TOUCH = 18;                                           // how far (in cells) the net will reach for a bee
  function nearestBee(px, py, r) {
    let best = null, bd = r;
    for (const b of bees) if (b.caught < 0) { const d = Math.hypot(b.x - px, b.y - py); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  function drawAim() {                                                      // blue corners round the bee a click would catch
    if (!net.on || !net.inside || net.swing >= 0) return;
    const b = nearestBee(net.x, net.y, AIM); if (!b) return;
    const x0 = Math.round(b.x - BEE_W / 2) - 1, y0 = Math.round(b.y - BEE_H / 2) - 1, x1 = x0 + BEE_W + 1, y1 = y0 + BEE_H + 1;
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, sx, sy]) => { cell(x, y, '#4e80d8'); cell(x + sx, y, '#4e80d8'); cell(x, y + sy, '#4e80d8'); });
  }

  function pick(b) {
    if (flowers.length && Math.random() < .5) { const f = flowers[(Math.random() * flowers.length) | 0], h = headOf(f, clock); b.tx = h.x; b.ty = h.y; b.land = true; }
    else { b.tx = 3 + Math.random() * (cols - 6); b.ty = 2 + Math.random() * rows * .55; b.land = false; }
  }
  function addBee(x, y, rest) {
    const b = { x, y, vx: 0, vy: 0, tx: x, ty: y, rest: 0, face: Math.random() < .5 ? 1 : -1, ph: Math.random() * 6.28, sp: 9 + Math.random() * 7, land: false, age: paused ? 1 : 0, caught: -1 };
    if (rest && flowers.length) { const h = headOf(flowers[(Math.random() * flowers.length) | 0], clock); b.x = b.tx = h.x; b.y = b.ty = h.y; b.rest = 1e9; } else pick(b);
    bees.push(b); sync(); dirty = true;
  }
  const fromEdge = () => addBee(Math.random() < .5 ? -4 : cols + 4, 3 + Math.random() * rows * .4);
  function sync() { addBtn.disabled = bees.length >= MAX; addBtn.title = bees.length >= MAX ? 'The meadow is full' : 'Add a bee'; }

  function step(dt) {
    clock += dt;
    for (const b of bees) {
      b.age += dt;
      if (b.caught >= 0) continue;
      if (b.lock) continue;                                                 // held still while the net swings
      if (b.rest > 0) { b.rest -= dt; if (b.rest <= 0) pick(b); continue; }
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
      if (d < 1.2) { if (b.land) { b.rest = 1.4 + Math.random() * 2.6; b.vx = b.vy = 0; } else pick(b); continue; }
      const want = b.sp * (net.on ? .5 : 1) * (b.land ? Math.max(.35, Math.min(1, d / 8)) : 1), k = Math.min(1, dt * 2.6);
      b.vx += ((dx / d) * want - b.vx) * k; b.vy += ((dy / d) * want - b.vy) * k;
      b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(clock * 9 + b.ph) * .05;
      b.y = Math.max(1, Math.min(GRND - 3, b.y));
      if (b.x < -8 || b.x > cols + 8) pick(b);
      if (b.vx > .8) b.face = 1; else if (b.vx < -.8) b.face = -1;
    }
  }
  function drawBee(b) {
    const a = b.caught >= 0 ? 1 - (clock - b.caught) / .28 : Math.min(1, b.age / .3);
    if (a <= 0) return;
    const ox = Math.round(b.x - BEE_W / 2), oy = Math.round(b.y - BEE_H / 2), up = Math.floor((clock * 11 + b.ph) % 2) === 0;
    for (const [x, y, c] of (up ? WING_UP : WING_DOWN).concat(BEE_BODY)) cell(ox + (b.face > 0 ? x : BEE_W - 1 - x), oy + y, c, a);
    if (b.caught >= 0) { const R = 2 + ((clock - b.caught) / .28) * 4; for (let k = 0; k < 12; k++) { const t = (k / 12) * 6.283; cell(Math.round(b.x + Math.cos(t) * R), Math.round(b.y + Math.sin(t) * R), '#ffffff', a); } }
  }

  /* ---------- the net ---------- */
  const SW = [[0, -8], [.22, 20], [.55, -46], [.7, -40], [1, -8]], SW_MS = 460, RR = 3.3, LEN = 10;
  const ease = (u) => u * u * (3 - 2 * u);
  function swingDeg(ms) {
    const u = Math.min(1, ms / SW_MS);
    for (let k = 1; k < SW.length; k++) if (u <= SW[k][0]) { const [u0, a0] = SW[k - 1], [u1, a1] = SW[k]; return a0 + (a1 - a0) * ease((u - u0) / (u1 - u0)); }
    return -8;
  }
  function drawNet() {
    if (!net.on || (!net.inside && net.swing < 0)) return;
    const psi = ((net.swing >= 0 ? swingDeg(performance.now() - net.swing) : -8) + 8) * Math.PI / 180;
    const a0 = Math.PI / 4, gx = net.x + Math.cos(a0) * LEN, gy = net.y + Math.sin(a0) * LEN;
    const rx = net.x - gx, ry = net.y - gy, cx = gx + rx * Math.cos(psi) - ry * Math.sin(psi), cy = gy + rx * Math.sin(psi) + ry * Math.cos(psi);
    const dir = a0 + psi;
    for (let s = RR; s <= LEN; s += .5) cell(Math.round(cx + Math.cos(dir) * s), Math.round(cy + Math.sin(dir) * s), '#b08a5c');
    for (let j = Math.floor(cy - RR - 1); j <= Math.ceil(cy + RR + 1); j++) for (let i = Math.floor(cx - RR - 1); i <= Math.ceil(cx + RR + 1); i++) {
      const d = Math.hypot(i - cx, j - cy);
      if (Math.abs(d - RR) < .62) cell(i, j, '#8d6b43');
      else if (d < RR - .6) cell(i, j, (i + j) % 2 ? '#ffffff' : '#c9b79a', .55);
    }
  }
  function setNet(on) {
    net.on = on; dirty = true;
    netBtn.setAttribute('aria-pressed', on);
    netBtn.setAttribute('aria-label', on ? 'Put the net down' : 'Pick up the net');
    netBtn.title = on ? 'Put the net down' : 'Pick up the net';
    field.dataset.net = on ? 'on' : 'off';
    if (on) field.setAttribute('tabindex', '0'); else { field.removeAttribute('tabindex'); net.inside = false; }
    hint.innerHTML = on ? HINT_ON : HINT_OFF;
  }
  function popup(i, j, txt) {
    const s = document.createElement('span');
    s.className = 'mf__plus'; s.textContent = txt; s.style.left = (i * cs) + 'px'; s.style.top = (j * cs - 14) + 'px';
    field.appendChild(s); setTimeout(() => s.remove(), 950);
  }
  function catchAt(px, py, t) {
    let n = 0;
    if (t && t.caught < 0) { t.caught = clock; n++; }
    for (const b of bees) if (b.caught < 0 && Math.hypot(b.x - px, b.y - py) <= 6) { b.caught = clock; n++; }
    if (!n) return;
    total += n; pill.textContent = 'Caught ' + total; pill.setAttribute('data-on', '');
    popup(px, py, '+' + n); dirty = true;
    setTimeout(() => {
      for (let i = bees.length - 1; i >= 0; i--) if (bees[i].caught >= 0) bees.splice(i, 1);
      sync(); dirty = true;
      if (!bees.length) { clearTimeout(respawn); respawn = setTimeout(() => { if (!bees.length) fromEdge(); }, 2500); }
    }, 300);
  }
  function swingAt(px, py, reach) {
    const t = nearestBee(px, py, reach || AIM);                              // the closest bee within reach is the one caught
    if (t) { t.lock = true; net.x = px = t.x; net.y = py = t.y; }
    net.swing = performance.now(); dirty = true;
    setTimeout(() => catchAt(px, py, t), 240);
    setTimeout(() => { net.swing = -1; dirty = true; }, SW_MS + 40);
  }
  const toCell = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / cs, (e.clientY - r.top) / cs]; };
  const onBar = (e) => !!(e.target.closest && e.target.closest('.mf__bar'));

  field.addEventListener('pointermove', (e) => {
    if (!net.on || e.pointerType !== 'mouse') return;
    if (onBar(e)) { net.inside = false; dirty = true; return; }
    [net.x, net.y] = toCell(e); net.inside = true; dirty = true;
  });
  field.addEventListener('pointerleave', () => { net.inside = false; dirty = true; });
  field.addEventListener('pointerdown', (e) => {
    if (!net.on || onBar(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const [x, y] = toCell(e);
    net.x = x; net.y = y;
    if (e.pointerType !== 'mouse') { net.inside = true; setTimeout(() => { net.inside = false; dirty = true; }, 900); }
    swingAt(x, y, e.pointerType === 'mouse' ? AIM : AIM_TOUCH);
  });
  field.addEventListener('keydown', (e) => {
    if (!net.on) return;
    if (e.key === 'Escape') { setNet(false); netBtn.focus(); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    let best = null, bd = 1e9;
    for (const b of bees) if (b.caught < 0) { const d = Math.hypot(b.x - cols / 2, b.y - rows / 2); if (d < bd) { bd = d; best = b; } }
    if (!best) return;
    net.x = best.x; net.y = best.y; net.inside = true;
    swingAt(best.x, best.y);
    setTimeout(() => { net.inside = false; dirty = true; }, 800);
  });
  netBtn.addEventListener('click', () => setNet(!net.on));
  addBtn.addEventListener('click', () => { if (bees.length < MAX) fromEdge(); });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', paused);
    pauseBtn.querySelector('span').textContent = paused ? 'Play motion' : 'Pause motion';
    lastFrame = performance.now();
  });
  if (paused) { pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.querySelector('span').textContent = 'Play motion'; }

  /* ---------- draw loop: about 20 frames a second, only while on screen ---------- */
  function render() {
    ctx.clearRect(0, 0, cols * cs, rows * cs);
    drawLayer(layers[0], clock); drawLayer(layers[1], clock);
    flowers.forEach((f) => drawFlower(f, clock));
    bees.forEach(drawBee);
    drawLayer(layers[2], clock); drawGround();
    drawAim(); drawNet();
    ctx.globalAlpha = 1;
  }
  let raf = 0;
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - lastFrame) / 1000 || 0);
    if (!paused) { step(dt); dirty = true; }
    lastFrame = now;
    if (dirty && now - lastDraw > 48) { lastDraw = now; dirty = false; render(); }
  }
  const run = () => { if (!raf && visible && !document.hidden) { lastFrame = performance.now(); raf = requestAnimationFrame(frame); } };

  let started = false;
  function start() {
    W = field.clientWidth; H = field.clientHeight;
    if (started || W < 50) return;
    started = true; build();
    const count = W < 640 ? 4 : 6;
    for (let i = 0; i < count; i++) addBee(4 + Math.random() * (cols - 8), 3 + Math.random() * rows * .45, reduce);
    dirty = true; render();
  }
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) { start(); run(); } }, { rootMargin: '120px' }).observe(field);
  document.addEventListener('visibilitychange', run);
  if ('ResizeObserver' in window) {
    let t = 0;
    new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        const w = field.clientWidth;
        if (!started) { start(); return; }
        if (Math.abs(w - W) < 24) return;
        W = w; build();
        bees.forEach((b) => { b.x = Math.min(b.x, cols - 2); if (b.rest > 0 && b.rest < 1e8) b.rest = 0; pick(b); });
        dirty = true; render();
      }, 160);
    }).observe(field);
  }
})();
