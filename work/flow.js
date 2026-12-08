/* A live phone: one phone on the page that moves through a flow's real screens.
 * Each step is a button in the list: data-img (the screen) or data-vid (a short video, played from its start),
 * data-fx (how it arrives: fade, pop, up, push), data-tap ("x y" in %, where the user taps on THIS screen to reach the next one).
 * It plays while on screen, pauses off screen or on request, and a tap on a step jumps there.
 *
 * [data-vplay] is the one-shot version: a phone that plays a video once when it scrolls into view, then settles on a still. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = 3800, LAST = 4600, TAP_AT = .74;
  const play = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

  document.querySelectorAll('[data-flow]').forEach((root) => {
    const scr = root.querySelector('.fscr'), tap = root.querySelector('.tap'), pp = root.querySelector('.flow__pp');
    const btns = Array.from(root.querySelectorAll('.fstep')), n = btns.length;
    const taps = btns.map((b) => (b.dataset.tap || '').split(/\s+/).map(Number)).map((a) => (a.length === 2 && !a.some(isNaN) ? a : null));
    const els = [scr.querySelector('.fs')];
    let cur = 0, t = 0, tapped = false, vis = false, paused = reduce, raf = 0, last = 0, hideT = 0, made = false, started = false;

    els[0].dataset.i = 0;
    const title = (k) => (btns[k].querySelector('strong') || btns[k]).textContent.trim();
    const vid = (k) => (els[k] && els[k].tagName === 'VIDEO' ? els[k] : null);

    function build(k) {
      let el;
      if (btns[k].dataset.vid) {
        el = document.createElement('video'); el.muted = true; el.playsInline = true; el.preload = 'auto'; el.src = btns[k].dataset.vid; el.setAttribute('aria-label', title(k));
      } else {
        el = document.createElement('img'); el.src = btns[k].dataset.img; el.alt = title(k); el.width = 720; el.height = 1600; el.loading = 'lazy'; el.decoding = 'async';
      }
      el.className = 'fs'; el.dataset.i = k; el.setAttribute('aria-hidden', 'true');
      return el;
    }

    function ensure() {                                   // add the other screens once the flow is near the viewport
      if (made) return; made = true;
      for (let k = 1; k < n; k++) { const el = build(k); scr.insertBefore(el, tap); els.push(el); }
    }

    function mark() {
      btns.forEach((b, k) => { const on = k === cur; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.style.setProperty('--p', 0); });
      els.forEach((el, k) => el.setAttribute('aria-hidden', k === cur ? 'false' : 'true'));
    }

    function sync() {                                     // a video step plays only while the flow is playing, on screen and in view
      const v = vid(cur); if (!v) return;
      if (paused || !vis || document.hidden) v.pause(); else if (v.paused && !v.ended) play(v);
    }

    function restart(v) { try { v.currentTime = 0; } catch (e) { /* not ready yet: it starts at 0 anyway */ } if (!paused && vis) play(v); }

    function go(k, fx) {
      if (k === cur) return;
      ensure();
      const el = els[k], old = els[cur];
      els.forEach((m, j) => { if (j !== k && j !== cur) m.className = 'fs'; });
      el.dataset.fx = fx; old.dataset.out = fx;
      el.className = 'fs is-in'; void el.offsetWidth; el.className = 'fs is-on';
      old.className = 'fs is-prev';
      clearTimeout(hideT); hideT = setTimeout(() => { old.className = 'fs'; if (old.tagName === 'VIDEO') old.pause(); }, 760);
      cur = k; t = 0; tapped = false; tap.classList.remove('go'); mark();
      const v = vid(cur); if (v) restart(v);
    }

    function fire(p) { tap.style.left = p[0] + '%'; tap.style.top = p[1] + '%'; tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go'); }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(now - last, 100); last = now;
      if (paused || document.hidden) return;
      t += dt;
      const d = cur === n - 1 ? LAST : STEP, p = t / d;
      btns[cur].style.setProperty('--p', Math.min(p, 1).toFixed(3));
      if (!tapped && taps[cur] && p >= TAP_AT) { tapped = true; fire(taps[cur]); }
      if (t >= d) { const k = (cur + 1) % n; go(k, k === 0 ? 'fade' : (btns[k].dataset.fx || 'fade')); }
    }

    btns.forEach((b, k) => b.addEventListener('click', () => {
      ensure();
      if (k === cur) { const v = vid(k); if (v) { t = 0; tapped = false; restart(v); } return; }
      go(k, btns[k].dataset.fx || 'fade');
    }));
    if (pp) {
      const sy = () => { pp.setAttribute('aria-pressed', paused ? 'true' : 'false'); pp.setAttribute('aria-label', paused ? 'Play the flow' : 'Pause the flow'); };
      pp.addEventListener('click', () => {
        paused = !paused; sy();
        const v = vid(cur); if (v && !paused && v.duration && v.currentTime > v.duration - .1) v.currentTime = 0;
        sync();
      });
      sy();
    }
    document.addEventListener('visibilitychange', sync);

    const v0 = vid(0);                                    // reduced motion: a video that opens the flow rests on its last frame
    if (v0 && reduce) v0.addEventListener('loadedmetadata', () => { if (paused && cur === 0 && v0.duration) v0.currentTime = Math.max(0, v0.duration - .05); });

    mark();
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        ensure();
        if (!vis) { vis = true; last = performance.now(); raf = requestAnimationFrame(loop); }
        if (!started) { started = true; const v = vid(cur); if (v && !paused) { try { v.currentTime = 0; } catch (x) { /* ok */ } } }
        sync();
      } else { vis = false; cancelAnimationFrame(raf); sync(); }
    }), { threshold: .35, rootMargin: '300px 0px' }).observe(root);
  });

  /* one-shot: plays when about half of it is on screen, then settles on the still; "Replay" runs it again */
  document.querySelectorAll('[data-vplay]').forEach((root) => {
    const v = root.querySelector('video'), btn = root.querySelector('.vreplay');
    let timer = 0, ran = false;
    const run = () => { clearTimeout(timer); root.classList.remove('is-done'); try { v.currentTime = 0; } catch (e) { /* ok */ } play(v); };
    v.addEventListener('ended', () => { timer = setTimeout(() => root.classList.add('is-done'), 1500); });
    if (btn) btn.addEventListener('click', run);
    if (reduce) { root.classList.add('is-done'); return; }
    new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting && !ran) { ran = true; io.disconnect(); run(); } }), { threshold: .55 }).observe(root);
  });
})();
