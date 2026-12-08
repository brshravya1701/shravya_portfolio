/* =====================================================================
 * Arcade: three little games in cabinets, played right in the page.
 *   Ant Run      the ant runs; jump over pebbles, leaves and mushrooms, grab petals
 *   Petal Catch  catch falling cherry petals in a basket, dodge the bees
 *   Pixel Pairs  flip cards to find the matching pairs in as few moves as you can
 * Each screen is a tiny 128 × 80 canvas scaled up crisply. When nobody's playing, every
 * cabinet runs a demo of itself. Best scores are kept in this browser (localStorage).
 * The cabinets come from content.js (arcade.games).
 * ===================================================================== */
(function () {
  'use strict';
  const S = window.SITE, A = S.arcade;
  if (!A || !document.getElementById('cabs')) return;
  // switched off in content.js: hide the section and the links that point to it
  if (A.show === false) {
    document.getElementById('arcade').hidden = true;
    document.querySelectorAll('.nav a[href="#arcade"]').forEach((a) => a.remove());
    return;
  }
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 128, H = 80;
  const pad = (n, l) => String(Math.max(0, Math.floor(n))).padStart(l || 4, '0');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const store = {
    get: (k) => { try { const v = localStorage.getItem('arcade.' + k); return v == null ? null : +v; } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem('arcade.' + k, String(v)); } catch (e) { /* private mode: keep it for this visit */ } },
  };

  /* ---------- drawing helpers ---------- */
  const COL = { bg: '#1c2230', ink: '#1f2937', text: '#f4f1ea', dim: '#7d8798', mint: '#9fd6cf', pink: '#f7a8c4', blue: '#9db4ea', peach: '#f7c5ba', sun: '#ffd166' };
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  // sprite from rows of characters; each character picks a colour from the palette ('.' = empty)
  function sprite(c, rows, pal, x, y, flip, sx) {
    sx = sx || 1;
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[flip ? r.length - 1 - i : i];
        if (ch !== '.' && pal[ch]) rect(c, x + i * sx, y + j * sx, sx, sx, pal[ch]);
      }
    }
  }
  // 3 × 5 pixel font
  const F = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111101101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101101111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    ' ': '000000000000000', '!': '010010010000010', '.': '000000000000010', ':': '000010000010000', '-': '000000111000000', '/': '001001010100100',
  };
  function text(c, s, x, y, col, align, k) {
    k = k || 1; s = String(s).toUpperCase();
    const w = s.length * 4 * k - k;
    let cx = align === 'c' ? Math.round(x - w / 2) : align === 'r' ? x - w : x;
    for (const ch of s) {
      const g = F[ch] || F[' '];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') rect(c, cx + i * k, y + j * k, k, k, col);
      cx += 4 * k;
    }
  }
  const STARS = Array.from({ length: 22 }, (_, n) => [(n * 37) % W, 3 + ((n * 17) % 30), n]);
  function sky(c, t) {
    rect(c, 0, 0, W, H, COL.bg);
    STARS.forEach(([x, y, n]) => { if (Math.sin(t * 1.3 + n * 2.1) > -.2) rect(c, x, y, 1, 1, n % 3 ? '#4a5670' : '#8d99b3'); });
  }

  /* ---------- sprites ---------- */
  // the same ant as in the side menu (20 × 10), built from its pixel runs
  const ANT_BODY = [[1, 3, 5], [0, 4, 7], [0, 5, 7], [0, 6, 7], [1, 7, 5], [7, 5, 1], [8, 4, 3], [8, 5, 4], [9, 6, 2], [12, 5, 1], [14, 3, 2], [13, 4, 4], [13, 5, 4], [14, 6, 2], [16, 2, 1], [17, 1, 1], [18, 0, 1], [14, 2, 1], [14, 1, 1], [15, 0, 1]];
  const ANT_LEGS = [[[12, 7], [13, 8], [13, 9], [10, 7], [10, 8], [10, 9], [8, 7], [7, 8], [6, 9]], [[12, 7], [12, 8], [11, 9], [10, 7], [11, 8], [11, 9], [8, 7], [8, 8], [8, 9]]];
  const antRows = (leg) => {
    const g = Array.from({ length: 10 }, () => Array(20).fill('.'));
    ANT_BODY.forEach(([x, y, w]) => { for (let i = 0; i < (w || 1); i++) g[y][x + i] = 'a'; });
    ANT_LEGS[leg].forEach(([x, y]) => { g[y][x] = 'a'; });
    g[4][15] = 'e';
    return g.map((r) => r.join(''));
  };
  const ANT = [antRows(0), antRows(1)];
  const ANT_PAL = { a: '#f4f1ea', e: '#1c2230' };
  const OBST = {
    pebble: { rows: ['.gggg.', 'gGgggg', 'gggggg', 'gggggg'], pal: { g: '#7c879a', G: '#b8c0cc' } },
    leaf: { rows: ['...l...', '..lll..', '.lllLl.', '.llLll.', 'lllLlll', '..lLl..', '...s...', '...s...'], pal: { l: '#7bc47f', L: '#4f9a5a', s: '#a0714d' } },
    shroom: { rows: ['..rrr..', '.rwrrr.', 'rrrrwrr', 'rrrrrrr', '..www..', '..www..', '..www..'], pal: { r: '#e9573f', w: '#f6e7cf' } },
    grass: { rows: ['..g..', '.gg..', '.g.g.', 'gg.g.', 'g..gg', 'gggg.', 'ggggg'], pal: { g: '#5fae6e' } },
  };
  const PETAL = [['.p.', 'php', '.p.'], ['pp.', 'php', '.pp']];
  const PETAL_PAL = { p: '#f7a8c4', h: '#fde0ea' }, GOLD_PAL = { p: '#ffd166', h: '#fff2c2' };
  const BEE = [['.w.w.', 'ykyky', '.kyk.'], ['w...w', 'ykyky', '.kyk.']];
  const BEE_PAL = { w: '#cfe3ff', y: '#ffd166', k: '#2f2f3a' };
  const HEART = ['.h.h.', 'hhhhh', '.hhh.', '..h..'];

  /* =====================================================================
   * Game 1 — Ant Run
   * ===================================================================== */
  function AntRun() {
    const G = 66, AX = 18;
    let ant, obs, petals, sparks, speed, dist, bonus, gap, deadT;
    const g = {
      key: 'ant', higher: true, over: false, score: 0,
      reset() { ant = { y: G - 10, vy: 0, ground: true }; obs = []; petals = []; sparks = []; speed = 44; dist = 0; bonus = 0; gap = 50; deadT = 0; g.over = false; g.score = 0; },
      auto(inp) {
        const o = obs.find((q) => q.x + q.w > AX + 4);
        if (o && ant.ground && o.x - (AX + 16) < 10 + speed * .06 && o.x - (AX + 16) > 0) inp.jump = true;
      },
      update(dt, inp) {
        if (g.over) { deadT += dt; ant.vy += 300 * dt; ant.y = Math.min(G - 4, ant.y + ant.vy * dt); return; }
        speed = Math.min(104, 44 + dist / 55);
        dist += speed * dt;
        if (inp.jump && ant.ground) { ant.vy = -122; ant.ground = false; }
        inp.jump = false;
        ant.vy += 400 * dt; ant.y += ant.vy * dt;
        if (ant.y >= G - 10) { ant.y = G - 10; ant.vy = 0; ant.ground = true; }
        gap -= speed * dt;
        if (gap <= 0) {
          const kinds = dist < 300 ? ['pebble', 'grass'] : ['pebble', 'grass', 'leaf', 'shroom'];
          const k = kinds[Math.floor(Math.random() * kinds.length)], o = OBST[k];
          obs.push({ k, x: W + 4, w: o.rows[0].length, h: o.rows.length });
          if (Math.random() < .45) petals.push({ x: W + 4 + rnd(18, 34), y: G - rnd(20, 27) });
          gap = rnd(42, 92) + speed * .35;
        }
        obs.forEach((o) => { o.x -= speed * dt; });
        obs = obs.filter((o) => o.x > -12);
        const ax = AX + 4, ay = ant.y + 3, aw = 13, ah = 6;
        if (obs.some((o) => ax < o.x + o.w - 1 && ax + aw > o.x + 1 && ay < G && ay + ah > G - o.h + 1)) { g.over = true; ant.vy = -60; }
        petals.forEach((p) => { p.x -= speed * dt; if (!p.got && Math.abs(p.x + 1 - (AX + 10)) < 9 && Math.abs(p.y + 1 - (ant.y + 5)) < 7) { p.got = true; bonus += 10; for (let n = 0; n < 6; n++) sparks.push({ x: p.x, y: p.y, vx: rnd(-30, 30), vy: rnd(-40, -5), life: .5 }); } });
        petals = petals.filter((p) => p.x > -4 && !p.got);
        sparks.forEach((s) => { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 120 * dt; });
        sparks = sparks.filter((s) => s.life > 0);
        g.score = Math.floor(dist / 5) + bonus;
      },
      draw(c, t) {
        sky(c, t);
        rect(c, 104, 8, 5, 5, '#fff6d6'); rect(c, 103, 9, 7, 3, '#fff6d6'); rect(c, 105, 7, 3, 7, '#fff6d6'); rect(c, 106, 9, 2, 2, '#e9e1c3');
        // far mountains and near hills slide by at different speeds
        const m = dist * .15, h = dist * .4;
        for (let x = 0; x < W; x++) {
          const mh = 14 + Math.round(6 * Math.sin((x + m) * .07) + 4 * Math.sin((x + m) * .023));
          rect(c, x, G - mh, 1, mh, '#283448');
          const hh = 5 + Math.round(3 * Math.sin((x + h) * .11) + 2 * Math.sin((x + h) * .05));
          rect(c, x, G - hh, 1, hh, '#2b4440');
        }
        rect(c, 0, G, W, 1, COL.mint);
        for (let x = 0; x < W; x += 1) { const k = Math.floor(x + dist) % 9; if (k === 0) rect(c, x, G + 3, 1, 1, '#3c4a5a'); if (k === 4) rect(c, x, G + 7, 2, 1, '#323e4e'); }
        obs.forEach((o) => sprite(c, OBST[o.k].rows, OBST[o.k].pal, o.x, G - o.h));
        petals.forEach((p) => sprite(c, PETAL[Math.floor(t * 4) % 2], PETAL_PAL, p.x, p.y + Math.round(Math.sin(t * 4 + p.x) * 1)));
        sparks.forEach((s) => rect(c, s.x, s.y, 1, 1, '#fde0ea'));
        const leg = g.over ? 0 : ant.ground ? Math.floor(dist / 6) % 2 : 1;
        if (g.over) sprite(c, ANT[0].slice().reverse(), ANT_PAL, AX, ant.y);
        else sprite(c, ANT[leg], ANT_PAL, AX, ant.y);
        text(c, pad(g.score, 5), W - 3, 3, COL.text, 'r');
      },
    };
    return g;
  }

  /* =====================================================================
   * Game 2 — Petal Catch
   * ===================================================================== */
  function PetalCatch() {
    const BY = 70;
    let bx, items, lives, t, spawn, flash, sparks;
    const g = {
      key: 'petals', higher: true, over: false, score: 0,
      reset() { bx = W / 2; items = []; lives = 3; t = 0; spawn = .4; flash = 0; sparks = []; g.over = false; g.score = 0; },
      auto(inp) {
        const target = items.filter((i) => i.type !== 'bee').sort((a, b) => b.y - a.y)[0];
        inp.pointerX = target ? target.x + 1 : W / 2;
      },
      update(dt, inp) {
        t += dt; flash = Math.max(0, flash - dt);
        if (g.over) return;
        if (inp.pointerX != null) bx += (inp.pointerX - bx) * Math.min(1, dt * 12);
        else bx += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 100 * dt;
        bx = Math.max(9, Math.min(W - 9, bx));
        spawn -= dt;
        if (spawn <= 0) {
          const r = Math.random();
          const type = r < .08 ? 'gold' : g.score > 6 && r < .24 ? 'bee' : 'petal';
          items.push({ type, x: rnd(8, W - 10), y: 10, vy: Math.min(44, 15 + g.score * .55) + rnd(0, 6), ph: rnd(0, 6.28) });
          spawn = Math.max(.32, .95 - g.score * .014);
        }
        items.forEach((i) => { i.y += i.vy * dt; i.x += Math.sin(t * 2.2 + i.ph) * (i.type === 'bee' ? 22 : 7) * dt; });
        items = items.filter((i) => {
          const cx = i.x + (i.type === 'bee' ? 2 : 1);
          if (i.y + 2 >= BY && i.y <= BY + 3 && Math.abs(cx - bx) <= 9) {
            if (i.type === 'bee') { lives--; flash = .35; }
            else { g.score += i.type === 'gold' ? 5 : 1; for (let n = 0; n < 5; n++) sparks.push({ x: cx, y: BY, vx: rnd(-25, 25), vy: rnd(-45, -15), life: .45, col: i.type === 'gold' ? '#ffd166' : '#fde0ea' }); }
            return false;
          }
          if (i.y > H) { if (i.type !== 'bee') { lives--; flash = .25; } return false; }
          return true;
        });
        sparks.forEach((s) => { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 140 * dt; });
        sparks = sparks.filter((s) => s.life > 0);
        if (lives <= 0) g.over = true;
      },
      draw(c, tt) {
        sky(c, tt);
        // a cherry branch along the top
        for (let x = 0; x < W; x++) { const y = 9 + Math.round(Math.sin(x * .06) * 2); rect(c, x, y, 1, 1, '#7a5440'); if (x % 9 === 3) rect(c, x, y + 1, 1, 2, '#7a5440'); }
        for (let n = 0; n < 16; n++) { const x = (n * 23 + 5) % (W - 6), y = 8 + Math.round(Math.sin(x * .06) * 2) - 1; sprite(c, PETAL[n % 2], PETAL_PAL, x, y); }
        rect(c, 0, H - 4, W, 4, '#2b4440'); for (let x = 0; x < W; x += 3) rect(c, x, H - 5 - (x % 2), 1, 1, '#3f6a5b');
        items.forEach((i) => {
          if (i.type === 'bee') sprite(c, BEE[Math.floor(tt * 12) % 2], BEE_PAL, i.x, i.y);
          else sprite(c, PETAL[Math.floor(tt * 3 + i.ph) % 2], i.type === 'gold' ? GOLD_PAL : PETAL_PAL, i.x, i.y);
        });
        sparks.forEach((s) => rect(c, s.x, s.y, 1, 1, s.col));
        // basket
        const x0 = Math.round(bx - 8);
        rect(c, x0, BY, 16, 1, '#d9a273');
        for (let j = 1; j < 5; j++) for (let i = (j === 4 ? 2 : 1); i < (j === 4 ? 14 : 15); i++) rect(c, x0 + i, BY + j, 1, 1, (i + j) % 2 ? '#a8714a' : '#8b5a3c');
        if (flash > 0 && Math.floor(flash * 20) % 2) rect(c, 0, 0, W, H, 'rgba(240,143,176,.18)');
        for (let n = 0; n < 3; n++) sprite(c, HEART, { h: n < lives ? '#f08fb0' : '#3b4558' }, 3 + n * 7, 2);
        text(c, pad(g.score, 3), W - 3, 2, COL.text, 'r');
      },
    };
    return g;
  }

  /* =====================================================================
   * Game 3 — Pixel Pairs
   * ===================================================================== */
  const ICONS = [
    { rows: ['..rrrrr..', '.rryyyrr.', '.ryyyyyr.', '.rryyyrr.', '..rryrr..', '...r.r...', '....l....', '...bbb...', '...bbb...'], pal: { r: '#f08a5d', y: '#ffd166', l: '#c7ccd6', b: '#8b5a3c' } },
    { rows: ['.........', '...oww...', '..owwoo.o', '.oowoooo.', '..ooowwoo', '...ooo..o', '.........', '.........', '.........'], pal: { o: '#f08a3c', w: '#ffffff' } },
    { rows: ['pp.....pp', 'ppp.k.ppp', 'pdppkppdp', '.pppkppp.', '..ppkpp..', '.pp.k.pp.', 'pp.....pp', '.........', '.........'], pal: { p: '#c9a7f2', d: '#8a5fd0', k: '#3b3b48' } },
    { rows: ['...ss....', '..ssss...', 'ss.ss.ss.', 'sssccsss.', '.sccccs..', 'sssccsss.', 'ss.ss.ss.', '..ssss...', '...ss....'], pal: { s: '#f7a8c4', c: '#ffd166' } },
    { rows: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', 'rrrrrrrrr', '.wwwwwww.', '.wywdwyw.', '.wwwdwww.', '.wwwdwww.'], pal: { r: '#e9573f', w: '#f6e7cf', y: '#ffd166', d: '#8b5a3c' } },
    { rows: ['y...y...y', '.y..y..y.', '..yyyyy..', '..yoooy..', 'yyyoooyyy', '..yoooy..', '..yyyyy..', '.y..y..y.', 'y...y...y'], pal: { y: '#ffd166', o: '#f6a04d' } },
  ];
  function PixelPairs() {
    const CW = 24, CH = 20, GX = 6, GY = 4, X0 = Math.round((W - (4 * CW + 3 * GX)) / 2), Y0 = 6;
    let cards, first, second, lock, moves, t, demoT;
    const at = (i) => ({ x: X0 + (i % 4) * (CW + GX), y: Y0 + Math.floor(i / 4) * (CH + GY) });
    const g = {
      key: 'pairs', higher: false, over: false, score: 0,
      reset() {
        const ids = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
        for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
        cards = ids.map((id) => ({ id, open: false, done: false, f: 0 }));
        first = second = null; lock = 0; moves = 0; t = 0; demoT = .8; g.over = false; g.score = 0;
      },
      auto(inp, dt) {
        demoT -= dt;
        if (demoT > 0 || lock > 0) return;
        demoT = .55;
        const closed = cards.map((c, i) => (!c.open && !c.done ? i : -1)).filter((i) => i >= 0);
        if (!closed.length) return;
        const i = closed[Math.floor(Math.random() * closed.length)], p = at(i);
        inp.tap = { x: p.x + 4, y: p.y + 4 };
      },
      update(dt, inp) {
        t += dt;
        cards.forEach((c) => { const to = c.open || c.done ? 1 : 0; c.f += Math.sign(to - c.f) * Math.min(Math.abs(to - c.f), dt * 6); });
        if (lock > 0) { lock -= dt; if (lock <= 0) { cards[first].open = cards[second].open = false; first = second = null; } }
        if (inp.tap) g.press(inp.tap);
        inp.tap = null;
        g.score = moves;
        if (!g.over && cards.every((c) => c.done)) g.over = true;
      },
      // a tap flips a card straight away (not on the next frame), so quick taps are never lost
      press(pt) {
        if (lock > 0 || g.over) return;
        const i = cards.findIndex((c, k) => { const p = at(k); return pt.x >= p.x && pt.x < p.x + CW && pt.y >= p.y && pt.y < p.y + CH; });
        const c = cards[i];
        if (!c || c.open || c.done) return;
        c.open = true;
        if (first == null) { first = i; return; }
        second = i; moves++; g.score = moves;
        if (cards[first].id === c.id) { cards[first].done = c.done = true; cards[first].open = c.open = false; first = second = null; }
        else lock = .75;
      },
      draw(c) {
        sky(c, t);
        cards.forEach((cd, i) => {
          const p = at(i), s = Math.abs(1 - 2 * cd.f), w = Math.max(1, Math.round(CW * s)), x = p.x + Math.round((CW - w) / 2), face = cd.f >= .5;
          if (!face) {
            rect(c, x, p.y, w, CH, '#2d3a52');
            rect(c, x, p.y, w, 1, '#9db4ea'); rect(c, x, p.y + CH - 1, w, 1, '#9db4ea');
            if (w > 8) { const cx = p.x + CW / 2 - 3, cy = p.y + CH / 2 - 3; rect(c, cx, cy, 3, 3, '#f7c5ba'); rect(c, cx + 4, cy, 3, 3, '#9fd6cf'); rect(c, cx, cy + 4, 3, 3, '#9db4ea'); rect(c, cx + 4, cy + 4, 3, 3, '#f4f1ea'); }
          } else {
            rect(c, x, p.y, w, CH, cd.done ? '#e9f6f1' : '#f4f1ea');
            if (cd.done) { rect(c, x, p.y, w, 1, COL.mint); rect(c, x, p.y + CH - 1, w, 1, COL.mint); }
            const ic = ICONS[cd.id], k = 2;
            for (let j = 0; j < 9; j++) for (let ii = 0; ii < 9; ii++) {
              const ch = ic.rows[j][ii];
              if (ch === '.' || !ic.pal[ch]) continue;
              const ox = (ii * k - 9) * s, px = p.x + CW / 2 + ox;
              rect(c, px, p.y + 1 + j * k, Math.max(1, Math.ceil(k * s)), k, ic.pal[ch]);
            }
          }
        });
        text(c, 'MOVES ' + pad(moves, 2), 4, H - 7, COL.dim);
        text(c, 'PAIRS ' + cards.filter((x) => x.done).length / 2 + '/6', W - 4, H - 7, COL.dim, 'r');
      },
    };
    return g;
  }

  const GAMES = { ant: AntRun, petals: PetalCatch, pairs: PixelPairs };

  /* =====================================================================
   * Cabinets: the frame around each game (demo → play → game over)
   * ===================================================================== */
  $('a-eyebrow').textContent = A.eyebrow || 'Arcade';
  $('a-meta').textContent = pad(A.games.length, 2) + ' games · ' + (A.meta || '');
  $('a-name').textContent = A.title || 'Arcade';
  $('a-count').textContent = pad(A.games.length, 2);
  $('a-sub').textContent = A.sub || '';

  const cabs = [];
  $('cabs').innerHTML = A.games.map((gm, i) =>
    '<article class="cab" style="--c:' + gm.color + '">' +
      '<header class="cab__top"><span class="cab__no">' + pad(i + 1, 2) + '</span><h3>' + gm.title + '</h3><span class="cab__best">Best <b>----</b></span></header>' +
      '<div class="cab__screen" tabindex="0" role="button" aria-label="Play ' + gm.title + '. ' + gm.how + '."><canvas width="' + W + '" height="' + H + '"></canvas></div>' +
      '<footer class="cab__panel"><span class="cab__btns" aria-hidden="true"><i></i><i></i></span><span class="cab__how">' + gm.how + '</span></footer>' +
    '</article>').join('');

  Array.from(document.querySelectorAll('.cab')).forEach((el, i) => {
    const def = A.games[i], make = GAMES[def.id];
    if (!make) return;
    const screen = el.querySelector('.cab__screen'), ctx = el.querySelector('canvas').getContext('2d');
    const game = make(); game.reset();
    const fresh = () => ({ jump: false, left: false, right: false, pointerX: null, tap: null });
    let state = 'demo', t = 0, overT = 0, inp = fresh(), demo = fresh(), visible = false, paused = false;
    let best = store.get(game.key);
    const showBest = () => { el.querySelector('.cab__best b').textContent = best == null ? '----' : pad(best, game.higher ? 4 : 2); };
    showBest();

    function start() {
      cabs.forEach((o) => { if (o !== cab && o.state() === 'play') o.toDemo(); });
      game.reset(); inp = fresh(); state = 'play'; paused = false; t = 0;
      el.classList.add('playing');
    }
    function toDemo() { state = 'demo'; paused = false; game.reset(); demo = fresh(); el.classList.remove('playing'); }
    function finish() {
      state = 'over'; overT = 0; el.classList.remove('playing');
      const better = best == null || (game.higher ? game.score > best : game.score < best);
      if (better && (game.higher ? game.score > 0 : true)) { best = game.score; store.set(game.key, best); showBest(); game.newBest = true; } else game.newBest = false;
    }
    function band(lines) {
      const h = lines.length * 9 + 7, y = Math.round((H - h) / 2);
      ctx.fillStyle = 'rgba(17,22,33,.82)'; ctx.fillRect(0, y, W, h);
      lines.forEach(([s, col, k], n) => text(ctx, s, W / 2, y + 5 + n * 9 - (k === 2 ? 2 : 0), col, 'c', k));
    }
    function step(dt) {
      t += dt;
      if (state === 'demo') {
        game.auto(demo, dt); game.update(dt, demo);
        if (game.over) game.reset();
      } else if (state === 'play' && !paused) {
        game.update(dt, inp);
        if (game.over) finish();
      } else if (state === 'over') { overT += dt; game.update(dt, inp); }
    }
    function draw() {
      game.draw(ctx, t);
      const blink = reduce || Math.floor(t * 2) % 2 === 0;
      if (state === 'demo') band([[def.title, COL.text, 2], [blink ? 'PRESS START' : '', def.color]]);
      else if (state === 'play' && paused) band([['PAUSED', COL.text], ['CLICK TO GO ON', COL.dim]]);
      else if (state === 'over') {
        const win = game.key === 'pairs';
        band([[win ? 'ALL PAIRS!' : 'GAME OVER', COL.text], [(win ? 'MOVES ' : 'SCORE ') + game.score, def.color], [game.newBest ? 'NEW BEST!' : overT > .6 && blink ? 'PRESS TO PLAY AGAIN' : '', game.newBest ? COL.sun : COL.dim]]);
      }
    }
    const toLogical = (e) => { const b = screen.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; };
    screen.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      screen.focus({ preventScroll: true });
      if (state === 'demo' || (state === 'over' && overT > .6)) { start(); return; }
      if (state !== 'play') return;
      if (paused) { paused = false; return; }
      const p = toLogical(e);
      if (game.press) game.press(p); else { inp.jump = true; inp.pointerX = p.x; }
      e.preventDefault();
    });
    screen.addEventListener('pointermove', (e) => { if (state === 'play' && game.key === 'petals' && (e.pointerType === 'mouse' || e.buttons)) inp.pointerX = toLogical(e).x; });
    screen.addEventListener('pointerleave', () => { inp.pointerX = null; });
    screen.addEventListener('keydown', (e) => {
      const k = e.key;
      const mine = [' ', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'w', 'a', 'd', 'Escape'].includes(k);
      if (!mine) return;
      if (k === 'Escape') { if (state !== 'demo') toDemo(); return; }
      e.preventDefault();
      if (state === 'demo' || (state === 'over' && overT > .6)) { if (k === ' ' || k === 'Enter') start(); return; }
      if (state !== 'play') return;
      if (paused) { paused = false; return; }
      if (k === ' ' || k === 'ArrowUp' || k === 'w') inp.jump = true;
      if (k === 'ArrowLeft' || k === 'a') { inp.left = true; inp.pointerX = null; }
      if (k === 'ArrowRight' || k === 'd') { inp.right = true; inp.pointerX = null; }
      if (game.key === 'pairs' && (k === ' ' || k === 'Enter')) { /* cards are played with the mouse or touch */ }
    });
    screen.addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') inp.left = false; if (e.key === 'ArrowRight' || e.key === 'd') inp.right = false; });
    screen.addEventListener('blur', () => { if (state === 'play') { paused = true; inp.left = inp.right = false; } });
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (!visible && state === 'play') paused = true; }).observe(screen);

    const cab = { el, step, draw, state: () => state, toDemo, visible: () => visible };
    cabs.push(cab);
    draw();
  });

  // one loop for all cabinets; only the ones on screen run
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    cabs.forEach((c) => { if (c.visible() && (!reduce || c.state() !== 'demo')) { c.step(dt); c.draw(); } });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // dev: open the page with ?capture to step every cabinet by hand (used for testing)
  if (/[?&]capture\b/.test(location.search)) window.__arcade = (dt) => cabs.forEach((c) => { c.step(dt); c.draw(); });
})();
