/* About page: the rulers, the scroll reveal, the Resume link, and the paintings viewer.
 * (side.js adds the menu and chat, footer.js adds the meadow; the text is plain HTML in about.html.) */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const S = window.SITE || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- LinkedIn and Resume links: the same ones as the side menu (content.js, side.links) ---------- */
  const menuLinks = (S.side && S.side.links) || [];
  document.querySelectorAll('[data-link]').forEach((a) => {
    const l = menuLinks.find((x) => x.label.toLowerCase() === a.dataset.link);
    const home = document.body.dataset.home || '';
    if (l && l.href && l.href !== '#') a.href = /^(https?:|mailto:)/.test(l.href) ? l.href : home + l.href; else a.hidden = true;
  });

  /* ---------- toast, soon links, inspect (same as the home page) ---------- */
  const toast = $('toast');
  let toastT = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 1600); };
  document.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); say('Coming in the next step'); }));
  const inspects = document.querySelectorAll('[data-inspect]');
  inspects.forEach((b) => b.addEventListener('click', () => {
    const on = document.body.classList.toggle('inspect');
    inspects.forEach((x) => x.setAttribute('aria-pressed', on));
  }));

  /* ---------- ruler with ticks ---------- */
  function ruler() {
    ['rulerL', 'rulerR'].forEach((id) => { $(id).innerHTML = ''; $(id).style.height = '0'; });
    const H = Math.max(document.documentElement.scrollHeight, innerHeight);
    ['rulerL', 'rulerR'].forEach((id) => {
      const box = $(id); let h = '';
      for (let y = 0; y <= H - 40; y += 100) h += '<span class="lab" style="top:' + y + 'px">' + y + '</span><i class="tk" style="top:' + y + 'px"></i>';
      box.innerHTML = h; box.style.height = H + 'px';
    });
  }
  ruler();
  addEventListener('load', ruler);
  addEventListener('resize', () => setTimeout(ruler, 200));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ruler);
  // images change the page height as they load
  document.querySelectorAll('img').forEach((im) => { if (!im.complete) im.addEventListener('load', ruler, { once: true }); });

  /* ---------- reveal on scroll ---------- */
  const rv = Array.from(document.querySelectorAll('.rv'));
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach((el) => io.observe(el));
  }

  /* ---------- paintings, enlarged ---------- */
  const lb = $('lb'), lbImg = $('lbImg');
  const imgs = Array.from(document.querySelectorAll('#gal img'));
  let cur = -1, opener = null;
  const show = (i) => {
    cur = (i + imgs.length) % imgs.length;
    lbImg.src = imgs[cur].currentSrc || imgs[cur].src;
    lbImg.alt = imgs[cur].alt;
  };
  const open = (i, from) => { opener = from; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('lbX').focus(); };
  const close = () => { if (lb.hidden) return; lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = ''; if (opener) opener.focus(); };
  imgs.forEach((im, i) => im.closest('button').addEventListener('click', (e) => open(i, e.currentTarget)));
  lb.addEventListener('click', (e) => { if (e.target !== lbImg && !e.target.closest('.lb__n')) close(); });
  $('lbP').addEventListener('click', () => show(cur - 1));
  $('lbN').addEventListener('click', () => show(cur + 1));
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
