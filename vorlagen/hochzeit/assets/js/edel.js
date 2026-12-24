/* Foto waechst beim Scrollen vom kleinen Ausschnitt zum Vollbild. Reines JavaScript, keine Bibliothek. */
(function () {
  'use strict';
  var html = document.documentElement;
  if (html.classList.contains('statisch') || html.classList.contains('rm')) return;
  var alle = Array.prototype.slice.call(document.querySelectorAll('.wachs'));
  if (!alle.length) return;
  var wartet = false;
  alle.forEach(function (s) { s.classList.add('laeuft'); });
  function messen() {
    var h = window.innerHeight;
    alle.forEach(function (s) {
      var wort = s.querySelector('.wachs__wort'), text = s.querySelector('.wachs__text');
      s.classList.remove('passt');
      s.classList.add('passt');
      var unter = wort.offsetTop + wort.offsetHeight, leiste = document.querySelector('.handyleiste'), frei = h - unter;
      s.style.setProperty('--oben', unter + 'px');
      s.style.setProperty('--frei', (frei - (leiste ? leiste.offsetHeight : 0)) + 'px');
      s.classList.toggle('passt', window.innerWidth > 760 && text.scrollHeight < frei);
    });
    setzen();
  }
  function setzen() {
    wartet = false;
    var h = window.innerHeight;
    alle.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top > h || r.bottom < 0) return;
      var weg = s.querySelector('.wachs__lauf').offsetHeight;
      var x = Math.max(0, Math.min(1, (-r.top - h * 0.06) / (weg * 0.86)));
      var p = x * x * (3 - 2 * x);
      s.style.setProperty('--p', p.toFixed(4));
      var w = s.classList.contains('passt') ? 0 : Math.max(0, Math.min(1, (-r.top - weg * 0.9) / (h * 0.3)));
      s.style.setProperty('--w', w.toFixed(3));
    });
  }
  function bald() { if (!wartet) { wartet = true; requestAnimationFrame(setzen); } }
  window.addEventListener('scroll', bald, { passive: true });
  window.addEventListener('resize', messen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(messen);
  messen();
})();