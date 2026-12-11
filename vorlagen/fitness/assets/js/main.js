/* Vorlage „Fitness“: Menü am Handy, „heute geöffnet“ aus den Öffnungszeiten, Probetraining als fertige E-Mail. */
(function () {
  'use strict';
  var EMPFAENGER = 'probetraining@example.com';   // Für den Kunden: echte Adresse eintragen

  // Menü (unter 1000px)
  var knopf = document.querySelector('.nav__menu');
  var menu = document.getElementById('menu');
  function setMenu(offen) {
    knopf.setAttribute('aria-expanded', String(offen));
    if (offen) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('offen'); }); }
    else { menu.classList.remove('offen'); setTimeout(function () { if (!menu.classList.contains('offen')) menu.hidden = true; }, 240); }
    document.documentElement.style.overflow = offen ? 'hidden' : '';
  }
  if (knopf && menu) {
    knopf.addEventListener('click', function () { setMenu(knopf.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') { setMenu(false); knopf.focus(); } });
    window.matchMedia('(min-width: 1000px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // Handy-Leiste unten erst zeigen, wenn die Knöpfe im Einstieg aus dem Bild sind (sonst stünde derselbe Knopf doppelt da)
  var leiste = document.querySelector('.aktion');
  var heroKnoepfe = document.querySelector('.hero .ctas');
  if (leiste && heroKnoepfe && 'IntersectionObserver' in window) {
    leiste.classList.add('weg');
    new IntersectionObserver(function (e) { leiste.classList.toggle('weg', e[0].isIntersecting); }).observe(heroKnoepfe);
  }

  // Öffnungszeiten: heutigen Tag fett, oben „Heute geöffnet bis …“ (Zeiten stehen im HTML, Zeitzone Berlin)
  var liste = document.querySelector('[data-zeiten]');
  var anzeige = document.querySelector('[data-offen]');
  if (liste) {
    var jetzt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
    var tag = jetzt.getDay();
    liste.querySelectorAll('dt').forEach(function (dt) {
      var tage = dt.getAttribute('data-tage').split(',').map(Number);
      if (tage.indexOf(tag) === -1) return;
      var dd = dt.nextElementSibling;
      dt.classList.add('heute'); dd.classList.add('heute');
      var m = dd.textContent.match(/(\d+)–(\d+)/);
      if (!m || !anzeige) return;
      var h = jetzt.getHours() + jetzt.getMinutes() / 60, von = +m[1], bis = +m[2];
      anzeige.textContent = h >= von && h < bis ? 'Jetzt geöffnet, heute bis ' + bis + ' Uhr'
        : h < von ? 'Heute ab ' + von + ' Uhr geöffnet' : 'Jetzt geschlossen, heute ' + von + '–' + bis + ' Uhr';
    });
  }

  // Probetraining: prüfen, dann E-Mail mit allen Angaben öffnen
  var form = document.getElementById('form');
  if (!form) return;
  var tarif = '';
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-tarif]'); if (a) tarif = a.getAttribute('data-tarif'); });
  var status = form.querySelector('.form__status');
  function pruefe(feld) {
    var input = feld.querySelector('input');
    var ok = input.value.trim() !== '' && (input.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
    feld.classList.toggle('ungueltig', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  form.querySelectorAll('[data-pflicht] input').forEach(function (input) {
    input.addEventListener('blur', function () { if (input.value) pruefe(input.closest('.feld')); });
    input.addEventListener('input', function () { var f = input.closest('.feld'); if (f.classList.contains('ungueltig')) pruefe(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var falsch = Array.prototype.filter.call(form.querySelectorAll('[data-pflicht]'), function (f) { return !pruefe(f); });
    if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
    var d = new FormData(form);
    var zeilen = ['Name: ' + d.get('name'), 'E-Mail: ' + d.get('email'), 'Telefon: ' + (d.get('telefon') || '-'),
      'Wunschtag: ' + d.get('tag'), 'Tageszeit: ' + (d.get('zeit') || '-')];
    if (tarif) zeilen.push('Interesse an: ' + tarif);
    window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent('Probetraining buchen') + '&body=' + encodeURIComponent(zeilen.join('\n'));
    status.classList.add('an');
  });
})();
