/* Leave a note: a letter on a pixel windowsill.
 * The window is drawn in the same square cells as the landscape: sky, hills, tiny houses, sunflowers, a bee,
 * a sleeping cat and a steaming mug on the sill. The note has ruled lines, a draw-it-yourself signature with
 * three pens (or "Type it instead"), and a "Let it fly" button.
 * There is no server: "Let it fly" folds the note away and opens the visitor's mail app, with the note filled in,
 * addressed to SITE.email. Text comes from content.js (note). Adds <section id="note"> to the end of <main>. */
(function () {
  'use strict';
  const S = window.SITE, N = S.note, main = document.querySelector('main');
  if (!N || N.show === false || !main) {
    document.querySelectorAll('.nav a[href="#note"]').forEach((a) => a.remove());
    return;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const first = String(S.name || '').split(' ')[0] || 'there';
  const MAX = N.max || 240;
  const PENS = [{ name: 'Blue pen', c: '#4e80d8', d: '#3a63ad' }, { name: 'Ink pen', c: '#1f2937', d: '#0f1620' }, { name: 'Sunflower pen', c: '#e0a526', d: '#bd8815' }];
  const penSvg = (p) => {
    const rows = ['..ccc..', '.ccccc.', '.ccccc.', '.ccccc.', '.ddddd.', '.ccccc.', '..ccc..', '..kkk..', '...k...'];
    let r = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + (ch === 'c' ? p.c : ch === 'd' ? p.d : '#3a2e24') + '"/>'; }));
    return '<svg viewBox="0 0 7 9" width="21" height="27" aria-hidden="true">' + r + '</svg>';
  };
  const PLANE = (() => {
    const cells = [[0, 3], [1, 2], [1, 3], [1, 4], [2, 1], [2, 3], [2, 5], [3, 0], [3, 3], [3, 6], [4, 3], [4, 4], [5, 3], [5, 5], [6, 3], [6, 6]];
    return '<svg viewBox="0 0 8 8" width="16" height="16" aria-hidden="true">' + cells.map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="currentColor"/>').join('') + '</svg>';
  })();

  /* ---------- markup ---------- */
  const sec = document.createElement('section');
  sec.className = 'nt'; sec.id = 'note'; sec.setAttribute('aria-labelledby', 'nt-title');
  sec.innerHTML =
    '<div class="wrap"><div class="rowlab"><span><i class="sq"></i><span>' + esc(N.eyebrow || 'Say hi') + '</span></span><span>' + esc(N.meta || '') + '</span></div>'
    + '<h2 class="wtitle" id="nt-title">' + esc(N.title || 'Leave a note') + '</h2>'
    + (N.sub ? '<p class="wsub">' + esc(N.sub) + '</p>' : '') + '</div>'
    + '<div class="nt__stage">'
    + '<div class="nt__win" aria-hidden="true"><canvas></canvas></div>'
    + '<form class="nt__paper" novalidate>'
    + '<p class="nt__dear">Dear ' + esc(first) + ',</p>'
    + '<textarea class="nt__text" maxlength="' + MAX + '" placeholder="' + esc(N.placeholder || '') + '" aria-label="Your note"></textarea>'
    + '<p class="nt__left" aria-live="polite">' + MAX + ' left</p>'
    + '<div class="nt__from"><b>From</b><span class="nt__x" aria-hidden="true">×</span>'
    + '<div class="nt__sig"><canvas aria-label="Sign here with your pointer or finger" role="img"></canvas><span class="ph">Sign here</span><input class="nt__typed" type="text" maxlength="40" placeholder="Your name" aria-label="Your name" autocomplete="name"></div></div>'
    + '<div class="nt__tools">'
    + PENS.map((p, i) => '<button type="button" class="nt__pen" data-pen="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + p.name + '" title="' + p.name + '">' + penSvg(p) + '</button>').join('')
    + '<button type="button" class="nt__lnk nt__clear" hidden>Clear</button>'
    + '<button type="button" class="nt__lnk nt__swap">Type it instead</button>'
    + '</div>'
    + '</form>'
    + '<div class="nt__send"><button type="button" class="nt__go">' + PLANE + '<span>' + esc(N.button || 'Let it fly') + '</span></button><span class="nt__hint">Enter sends it · Shift + Enter for a new line</span></div>'
    + '</div>';
  main.appendChild(sec);
  const $ = (s) => sec.querySelector(s);
  const paper = $('.nt__paper'), ta = $('.nt__text'), left = $('.nt__left'), sigBox = $('.nt__sig'), sig = $('.nt__sig canvas'), typed = $('.nt__typed');
  const tools = $('.nt__tools'), swap = $('.nt__swap'), clearBtn = $('.nt__clear'), go = $('.nt__go');
  const pens = [...sec.querySelectorAll('.nt__pen')];

  /* ---------- the window: pixel scene ---------- */
  const CS = 6, R = 36;
  const win = $('.nt__win'), cv = win.querySelector('canvas'), ctx = cv.getContext('2d');
  const stat = document.createElement('canvas'), sctx = stat.getContext('2d');
  let C = 0, G = null, clock = 0, lastT = 0, raf = 0, visible = false, started = false;
  const SKY = ['#9fc1f0', '#b3cef3', '#c8dcf6', '#dae8f9', '#e9f1fc'];
  const PAL = { o: '#e39a4d', d: '#c47a31', w: '#f6e1bb', k: '#3a2e24', p: '#f2a7b0', r: '#d4572f', m: '#7a3a1e', y: '#f6c343', c: '#f7a8c4' };
  const put = (g, i, j, col, a) => { if (i < 0 || j < 0 || i >= C || j >= R) return; g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.fillRect(i * CS, j * CS, CS - 1, CS - 1); };
  const sprite = (g, rows, x, y, flip, clip) => rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.' || !PAL[ch]) return;
    const xx = x + (flip ? row.length - 1 - i : i), yy = y + j;
    if (clip && (xx < clip.x0 || xx > clip.x1 || yy < clip.y0 || yy > clip.y1)) return;
    put(g, xx, yy, PAL[ch]);
  }));
  const HOUSE = ['..rr..', '.rrrr.', 'rrrrrr', '.wwkw.', '.wwww.'];
  const CAT_HEAD = ['o....o', 'oo..oo', 'oooooo', 'okooko', 'oooppo', '.oooo.'];
  const MUG = ['kkkk..', 'rrrrrr', 'rrrr.r', 'rrrrrr', 'rrrr..'];
  const BEE_BODY = [[0, 3, '#3a2e24'], [1, 2, '#f6c343'], [2, 2, '#3a2e24'], [3, 2, '#f6c343'], [4, 2, '#3a2e24'], [5, 2, '#f6c343'], [6, 2, '#3a2e24'], [1, 3, '#f6c343'], [2, 3, '#3a2e24'], [3, 3, '#f6c343'], [4, 3, '#3a2e24'], [5, 3, '#f6c343'], [6, 3, '#3a2e24']];
  const WING_UP = [[2, 0, '#ffffff'], [3, 0, '#ffffff'], [2, 1, '#ffffff'], [3, 1, '#ffffff']], WING_DN = [[1, 1, '#ffffff'], [2, 1, '#ffffff'], [3, 1, '#ffffff']];
  const CLOUD = ['..www....', '.wwwwww..', 'wwwwwwwww'];

  function geometry() {
    const x0 = Math.max(3, Math.round(C * .08)), x1 = C - 1 - x0;
    const g = { x0, x1, gx0: x0 + 2, gx1: x1 - 2, gy0: 2, gy1: 30, wy1: 31, sx0: Math.max(0, x0 - 6), sx1: Math.min(C - 1, x1 + 6) };
    g.gw = g.gx1 - g.gx0 + 1; g.cx = Math.round((g.gx0 + g.gx1) / 2); g.my = g.gy0 + 13;
    const top = (i) => ({
      m: Math.round(20 - Math.max(0, 9 - Math.abs(i - (g.gx0 + g.gw * .3)) * .55, 7 - Math.abs(i - (g.gx0 + g.gw * .74)) * .6)),
      a: 17 + Math.round(2 * Math.sin(i * .08)), b: 22 + Math.round(1.5 * Math.sin(i * .13 + 2)), c: 26 + Math.round(Math.sin(i * .2)),
    });
    g.top = top;
    return g;
  }
  function drawStatic() {
    const g = G, s = sctx;
    s.clearRect(0, 0, C * CS, R * CS);
    for (let j = 0; j <= g.wy1; j++) for (let i = g.x0; i <= g.x1; i++) {   // window frame
      if (j === 0 || j === g.wy1 || i === g.x0 || i === g.x1) put(s, i, j, '#1f2937');
      else if (j === 1 || i === g.x0 + 1 || i === g.x1 - 1) put(s, i, j, '#f1f3f7');
    }
    for (let j = g.gy0; j <= g.gy1; j++) for (let i = g.gx0; i <= g.gx1; i++) {   // the view
      const t = g.top(i), band = Math.min(4, Math.floor((j - g.gy0) / (g.gy1 - g.gy0 + 1) * 5));
      let col = SKY[band];
      if (band < 4 && (j - g.gy0) % 6 === 5 && (i + j) % 2) col = SKY[band + 1];
      if (j >= t.m) col = j <= t.m + 1 && t.m < 14 ? '#f4f7fd' : '#b8c6e0';
      if (j >= t.a) col = '#b6d7a6';
      if (j >= t.b) col = '#8fc482';
      if (j >= t.c) col = j >= t.c + 3 ? '#5e9d5b' : '#6aa860';
      put(s, i, j, col);
    }
    [.2, .45, .66].forEach((f, k) => { const i = Math.round(g.gx0 + g.gw * f), t = g.top(i).a; sprite(s, HOUSE, i, t - (k === 1 ? 3 : 4), false); });
    for (let j = g.gy0; j <= g.gy1; j++) { put(s, g.cx, j, '#eef0f4'); }          // mullions
    for (let i = g.gx0; i <= g.gx1; i++) put(s, i, g.my, '#eef0f4');
    for (let i = g.sx0; i <= g.sx1; i++) {                                           // the sill
      put(s, i, 32, '#e6c79d'); put(s, i, 33, '#c79a68'); put(s, i, 34, '#c79a68');
      if (i !== g.sx0 && i !== g.sx1) put(s, i, 35, '#a9814f');
    }
    s.globalAlpha = 1;
  }
  function size() {
    const W = win.clientWidth; if (!W) return false;
    C = Math.floor(W / CS); G = geometry();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    [cv, stat].forEach((c) => { c.width = C * CS * dpr; c.height = R * CS * dpr; });
    cv.style.width = C * CS + 'px'; cv.style.height = R * CS + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStatic();
    return true;
  }
  function frame() {
    const g = G, s = ctx, dpr = cv.width / (C * CS);
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, cv.width, cv.height); s.drawImage(stat, 0, 0); s.setTransform(dpr, 0, 0, dpr, 0, 0);
    const clip = { x0: g.gx0, x1: g.gx1, y0: g.gy0, y1: g.gy1 };
    // sun: a yellow disc, and rays that blink
    const sx = g.gx1 - Math.round(g.gw * .16), sy = g.gy0 + 7;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d <= 3.4) put(s, sx + i, sy + j, '#ffd166'); else if (d <= 4.6 && (Math.floor(clock * 1.2) + i + j) % 2 === 0) put(s, sx + i, sy + j, '#ffe9a8', .8); }
    [[g.gx0 + (clock * 1.1 + 8) % (g.gw + 18) - 9, g.gy0 + 4], [g.gx0 + (clock * .7 + 46) % (g.gw + 18) - 9, g.gy0 + 10]].forEach(([x, y]) => sprite(s, CLOUD, Math.round(x), y, false, clip));
    const fl = [.12, .55, .86];                                                        // sunflowers on the front hill
    fl.forEach((f, k) => {
      const i = Math.round(g.gx0 + g.gw * f), t = g.top(i).c, sw = Math.round(Math.sin(clock * 1.2 + k * 2) * .6), hh = 5 + (k % 2) * 2;
      for (let j = 0; j < hh; j++) put(s, i + Math.round(sw * j / hh), t - j, '#4f8a52');
      const hx = i + sw, hy = t - hh - 1;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) put(s, hx + di, hy + dj, di === 0 && dj === 0 ? '#6b4423' : '#f6c343');
    });
    // a bee wanders across the window
    const bx = Math.round(g.gx0 + g.gw * (.5 + .42 * Math.sin(clock * .33))), by = Math.round(g.gy0 + 15 + 3 * Math.sin(clock * 1.7)), face = Math.cos(clock * .33) >= 0;
    const up = Math.floor(clock * 11) % 2 === 0;
    BEE_BODY.concat(up ? WING_UP : WING_DN).forEach(([x, y, c]) => put(s, bx + (face ? x : 6 - x) - 3, by + y, c));
    // the cat sleeps on the sill, the mug steams
    const cx = g.gx0 + 1, cy = 25, bx0 = cx + 5;
    sprite(s, CAT_HEAD, cx, cy, false);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
      if (j === 0 && (i < 2 || i > 9)) continue; if (j === 1 && (i < 1 || i > 10)) continue;
      const stripe = (i + j) % 4 === 1 && j < 3, belly = j === 3 && i > 1 && i < 9;
      put(s, bx0 + i, cy + 2 + j, belly ? PAL.w : stripe ? PAL.d : PAL.o);
    }
    [[bx0 + 12, cy + 4], [bx0 + 12, cy + 5], [bx0 + 11, cy + 5]].forEach(([x, y]) => put(s, x, y, PAL.d));
    const zph = Math.floor(clock * .8) % 4;
    [[0, 3, 0], [1, 5, -3]].forEach(([k, dx, dy]) => { if (zph > k) [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([i, j]) => put(s, cx + 6 + dx * 1 + i + k * 2, cy - 5 - k * 3 + dy + j - 0, '#8b93a1', .85)); });
    const mx = g.gx1 - 8;
    sprite(s, MUG, mx, 27, false);
    for (let k = 0; k < 3; k++) { const ph = (clock * .9 + k * .33) % 1; put(s, mx + 1 + Math.round(Math.sin(clock * 2 + k * 2) * 1) + (k % 2), Math.round(26 - ph * 7), '#ffffff', (1 - ph) * .9); }
    s.globalAlpha = 1;
  }
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(loop);
    if (now - lastT < 80) return;                                                    // about 12 frames a second
    clock += Math.min(.25, (now - lastT) / 1000 || 0); lastT = now;
    frame();
  }
  const run = () => { if (!raf && visible && !document.hidden && !reduce) { lastT = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible && !started) { started = size(); if (started) frame(); }
    if (visible) run();
  }, { rootMargin: '120px' }).observe(win);
  document.addEventListener('visibilitychange', run);
  if ('ResizeObserver' in window) {
    let t = 0, lw = 0;
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { const w = win.clientWidth; if (!started || w === lw) { lw = w; return; } lw = w; size(); frame(); }, 140); }).observe(win);
  }

  /* ---------- the note ---------- */
  const upd = () => { const k = MAX - ta.value.length; left.textContent = k + ' left'; left.classList.toggle('low', k <= 20); };
  ta.addEventListener('input', upd);
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && fine.matches) { e.preventDefault(); send(); }
  });

  /* ---------- the signature: drawn in pixels ---------- */
  const SC = 2;                                                                     // size of one drawn pixel
  const sg = sig.getContext('2d');
  let pen = 0, inking = false, lx = 0, ly = 0, hasInk = false, sw = 0, sh = 0;
  function sigSize() {
    sw = sig.clientWidth; sh = sig.clientHeight; if (!sw) return;
    const old = hasInk ? sig.toDataURL() : null, dpr = Math.min(2, window.devicePixelRatio || 1);
    sig.width = sw * dpr; sig.height = sh * dpr; sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (old) { const im = new Image(); im.onload = () => sg.drawImage(im, 0, 0, sw, sh); im.src = old; }
  }
  const dot = (cx, cy) => { sg.fillStyle = PENS[pen].c; sg.fillRect(cx * SC, cy * SC, SC * 2, SC * 2); };
  function stroke(x0, y0, x1, y1) {                                                 // Bresenham, so a quick drag leaves no gaps
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
    for (;;) { dot(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  const at = (e) => { const r = sig.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / SC), Math.floor((e.clientY - r.top) / SC)]; };
  sig.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); try { sig.setPointerCapture(e.pointerId); } catch (err) { /* no active pointer */ } inking = true;
    [lx, ly] = at(e); dot(lx, ly); setInk(true);
  });
  sig.addEventListener('pointermove', (e) => { if (!inking) return; const [x, y] = at(e); stroke(lx, ly, x, y); lx = x; ly = y; });
  const lift = () => { inking = false; };
  sig.addEventListener('pointerup', lift); sig.addEventListener('pointercancel', lift);
  function setInk(on) { hasInk = on; sigBox.classList.toggle('has-ink', on); clearBtn.hidden = !on; }
  function clearSig() { sg.clearRect(0, 0, sw, sh); setInk(false); }
  clearBtn.addEventListener('click', clearSig);
  pens.forEach((b, i) => b.addEventListener('click', () => { pen = i; pens.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); }));
  let isTyped = false;
  swap.addEventListener('click', () => {
    isTyped = !isTyped;
    sigBox.classList.toggle('is-typed', isTyped);
    pens.forEach((b) => { b.hidden = isTyped; });
    clearBtn.hidden = isTyped || !hasInk;
    swap.textContent = isTyped ? 'Draw it instead' : 'Type it instead';
    if (isTyped) typed.focus(); else sigSize();
  });
  sigSize();
  if ('ResizeObserver' in window) { let t = 0, lw = sw; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (sig.clientWidth && sig.clientWidth !== lw) { lw = sig.clientWidth; sigSize(); } }, 160); }).observe(sigBox); }

  /* ---------- let it fly ---------- */
  const toast = document.getElementById('toast');
  let toastT = 0;
  const say = (m) => { if (!toast) return; toast.textContent = m; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 3200); };
  let sending = false;
  function send() {
    if (sending) return;
    const msg = ta.value.trim();
    if (!msg) {
      paper.classList.remove('is-shake'); void paper.offsetWidth; paper.classList.add('is-shake');
      say('Write a line first'); ta.focus(); return;
    }
    sending = true; go.disabled = true;
    const name = isTyped ? typed.value.trim() : '';
    const body = msg + '\n\n— ' + (name || (hasInk ? 'a visitor (signed by hand on the page)' : 'a visitor'));
    const to = S.email || 'brshravya170@gmail.com';
    const href = 'mailto:' + to + '?subject=' + encodeURIComponent(N.subject || 'A note from your portfolio') + '&body=' + encodeURIComponent(body);
    paper.classList.remove('is-shake', 'is-back'); paper.classList.add('is-fly');
    setTimeout(() => { const a = document.createElement('a'); a.href = href; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); say('Your mail app should open with the note. If not, write to ' + to + '.'); }, reduce ? 0 : 700);
    setTimeout(() => {
      ta.value = ''; typed.value = ''; upd(); clearSig();
      paper.classList.remove('is-fly'); paper.classList.add('is-back');
      sending = false; go.disabled = false;
    }, reduce ? 400 : 2300);
  }
  go.addEventListener('click', send);
  paper.addEventListener('submit', (e) => { e.preventDefault(); send(); });
})();
