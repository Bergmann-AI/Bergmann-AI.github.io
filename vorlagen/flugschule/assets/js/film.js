/* Filme im Hintergrund: ohne Ton, in Schleife, erst laden wenn sie gleich zu sehen sind.
   Bei weniger Bewegung, Datensparmodus und Prüfungen (?statisch) bleibt das Standbild stehen. */
(function () {
  'use strict';
  var html = document.documentElement;
  if (html.classList.contains('statisch') || html.classList.contains('rm') || /[?&]statisch\b/.test(location.search)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var alle = Array.prototype.slice.call(document.querySelectorAll('video[data-film]'));
  if (!alle.length || !('IntersectionObserver' in window)) return;
  var hoch = window.matchMedia('(max-width: 760px) and (orientation: portrait)');

  alle.forEach(function (v) {
    var knopf = v.parentNode.querySelector('[data-film-knopf]') || v.closest('section').querySelector('[data-film-knopf]');
    var gewollt = true, sichtbar = false, bereit = false;
    v.muted = true;
    function laden() { if (bereit) return; bereit = true; v.src = hoch.matches && v.dataset.hoch ? v.dataset.hoch : v.dataset.quer; v.load(); }
    function zeigeKnopf(laeuft) {
      if (!knopf) return;
      knopf.classList.add('da');
      knopf.toggleAttribute('data-steht', !laeuft);
      knopf.setAttribute('aria-label', laeuft ? 'Video anhalten' : 'Video abspielen');
    }
    function starten() {
      laden();
      var p = v.play();
      if (p && p.catch) p.catch(function () { if (v.paused) zeigeKnopf(false); });
    }
    function regeln() { if (sichtbar && gewollt && !document.hidden) starten(); else if (!v.paused) v.pause(); }
    v.addEventListener('playing', function () { v.classList.add('laeuft'); zeigeKnopf(true); });
    v.addEventListener('pause', function () { zeigeKnopf(false); });
    if (knopf) knopf.addEventListener('click', function () { gewollt = v.paused; if (gewollt) starten(); else v.pause(); });
    /* Energiesparmodus am iPhone: Start beim ersten Tippen */
    document.addEventListener('touchend', function () { if (sichtbar && gewollt && v.paused) starten(); }, { once: true, passive: true });
    document.addEventListener('visibilitychange', regeln);
    new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) laden(); }, { rootMargin: '60% 0px' }).observe(v);
    new IntersectionObserver(function (e) { sichtbar = e[e.length - 1].isIntersecting; regeln(); }, { threshold: 0.12 }).observe(v);
    /* Steht der Start fest hinter der Seite, zaehlt die Scroll-Stelle */
    if (document.body.classList.contains('b-vorhang') && v.closest('.held')) {
      window.addEventListener('scroll', function () {
        var da = window.scrollY < window.innerHeight * 0.95;
        if (da !== sichtbar) { sichtbar = da; regeln(); }
      }, { passive: true });
    }
  });
})();
