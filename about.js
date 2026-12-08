/* About me: the terminal types itself, the LED panel lights up, the stickers can be dragged,
 * and the footer links come from content.js (side.links) so they are always the same as the menu.
 * (side.js adds the menu and chat; case.js does the scroll reveal and the "soon" toasts.) */
(function () {
  'use strict';
  const S = window.SITE || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- the LED panel: a pixel "S" ---------- */
  const led = document.getElementById('led');
  if (led) {
    const S8 = ['.XXXXX..', 'XX...XX.', 'XX......', '.XXXXX..', '.....XX.', 'XX...XX.', '.XXXXX..', '........'];
    led.innerHTML = S8.join('').split('').map((c, i) => '<i' + (c === 'X' ? ' class="on" style="--d:-' + ((i * 0.37) % 3.6).toFixed(2) + 's"' : '') + '></i>').join('');
  }

  /* ---------- the terminal ---------- */
  const term = document.getElementById('term');
  if (term) {
    const lines = Array.from(term.querySelectorAll('.line'));
    if (reduce || !('IntersectionObserver' in window)) lines.forEach((l) => l.classList.add('show'));
    else {
      term.classList.add('is-typing');
      const caret = document.createElement('i'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
      const run = async () => {
        for (const l of lines) {
          if (l.classList.contains('cmd')) {
            const t = l.querySelector('.typ'), text = t.textContent; t.textContent = '';
            l.classList.add('show'); l.appendChild(caret);
            await wait(260);
            for (const ch of text) { t.textContent += ch; await wait(55 + Math.random() * 45); }
            await wait(320);
          } else { l.classList.add('show'); await wait(620); }
        }
        const last = lines[lines.length - 1]; last.appendChild(caret);
      };
      let started = false;
      new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting && !started) { started = true; io.disconnect(); setTimeout(run, 450); } }), { threshold: .6 }).observe(term);
    }
  }

  /* ---------- drag the stickers (mouse and pen only, laptop and up) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)').matches) {
    document.querySelectorAll('.stk').forEach((el) => {
      let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
      const num = (v) => parseFloat(v) || 0;
      el.addEventListener('pointerdown', (e) => {
        on = true; el.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY;
        ox = num(el.style.getPropertyValue('--dx')); oy = num(el.style.getPropertyValue('--dy')); el.classList.add('grab');
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        el.style.setProperty('--dx', (ox + e.clientX - sx) + 'px'); el.style.setProperty('--dy', (oy + e.clientY - sy) + 'px');
      });
      const end = () => { on = false; el.classList.remove('grab'); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  }

  /* ---------- footer links, the same ones as the menu ---------- */
  const box = document.getElementById('abLinks');
  if (box && S.side && S.side.links) {
    box.innerHTML = S.side.links.map((it) => {
      const out = /^https?:/.test(it.href);
      return '<li><a href="' + esc(it.href) + '"' + (it.soon ? ' data-soon' : '') + (out ? ' target="_blank" rel="noopener"' : '') + '>' + esc(it.label) + '</a></li>';
    }).join('');
  }
})();
