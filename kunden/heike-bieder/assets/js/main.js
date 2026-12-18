/* Heike Bieder – Mobile Fußpflege: Menü, Einblenden (H4), Handy-Leiste (H10), aktiver Menüpunkt */
(function () {
  'use strict';
  var root = document.documentElement;
  var statisch = root.classList.contains('statisch');
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menü (Tablet und Handy) ---------- */
  var menue = document.getElementById('menue');
  var oeffner = document.querySelector('.kopf .menue-knopf');
  function menueZu(fokusZurueck) {
    menue.classList.remove('ist-offen');
    oeffner.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (fokusZurueck) oeffner.focus();
  }
  function menueAuf() {
    menue.classList.add('ist-offen');
    oeffner.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var erster = menue.querySelector('a');
    if (erster) setTimeout(function () { erster.focus(); }, 50);
  }
  if (menue && oeffner) {
    oeffner.addEventListener('click', menueAuf);
    menue.querySelector('[data-zu]').addEventListener('click', function () { menueZu(true); });
    menue.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menueZu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menue.classList.contains('ist-offen')) menueZu(true);
      if (e.key === 'Tab' && menue.classList.contains('ist-offen')) {
        var f = menue.querySelectorAll('a, button');
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }

  /* ---------- Einblenden: erster Bildschirm gestaffelt, weiter unten beim Hineinscrollen, je einmal ---------- */
  var teile = Array.prototype.slice.call(document.querySelectorAll('[data-auftritt]'));
  if (statisch || !('IntersectionObserver' in window)) {
    teile.forEach(function (el) { el.classList.add('ist-da'); });
  } else {
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('ist-da'); beob.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    teile.forEach(function (el) { beob.observe(el); });
  }

  /* ---------- Handy-Leiste: gleitet einmal herein ---------- */
  var leiste = document.querySelector('.anruf-leiste');
  if (leiste) {
    if (statisch || ruhig) leiste.classList.add('ist-da');
    else setTimeout(function () { leiste.classList.add('ist-da'); }, 600);
  }

  /* ---------- Aktiver Menüpunkt ---------- */
  var links = document.querySelectorAll('.nav__liste a');
  if ('IntersectionObserver' in window && links.length) {
    var karte = {};
    links.forEach(function (a) { karte[a.getAttribute('href').slice(1)] = a; });
    var aktiv = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var a = karte[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(karte).forEach(function (id) { var s = document.getElementById(id); if (s) aktiv.observe(s); });
  }
})();
