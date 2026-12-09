/* Brands I've worked with: a slim strip under the hero, the logos drifting past.
 * Fills <section id="brands"> from content.js (brands). Hover or focus pauses it; with reduced motion
 * the logos just sit in a row. */
(function () {
  'use strict';
  const S = window.SITE, B = S && S.brands, sec = document.getElementById('brands');
  if (!sec) return;
  if (!B || B.show === false || !B.items || !B.items.length) { sec.remove(); return; }
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const logo = (b) => '<li class="bd__i"><img src="' + esc(b.src) + '" alt="' + esc(b.name) + '" style="--h:' + (+b.h || 34) + 'px" loading="lazy" decoding="async" draggable="false"></li>';
  // the row is written twice, so it can slide half its length and loop without a jump; the second copy is hidden from screen readers
  const row = B.items.map(logo).join('');
  sec.innerHTML =
    '<div class="bd">' +
      '<p class="bd__lab"><i class="sq"></i>' + esc(B.label || 'Brands I’ve worked with') + '</p>' +
      '<div class="bd__win"><div class="bd__track">' +
        '<ul class="bd__row" aria-label="' + esc(B.label || 'Brands') + '">' + row + '</ul>' +
        '<ul class="bd__row" aria-hidden="true">' + row.replace(/ alt="[^"]*"/g, ' alt=""') + '</ul>' +
      '</div></div>' +
    '</div>';
})();
