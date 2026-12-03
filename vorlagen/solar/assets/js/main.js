/* Vorlage „Solar“: Menü am Handy, Interesse aus den Kacheln ins Formular übernehmen, Anfrage als fertige E-Mail. */
(function () {
  'use strict';
  var EMPFAENGER = 'anfrage@example.com';   // Für den Kunden: echte Adresse eintragen (oder Formular an den eigenen Dienst senden)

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

  // Interesse aus Kachel-Knöpfen vormerken
  var form = document.getElementById('form');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-interesse]');
    if (!a || !form) return;
    var box = form.querySelector('input[name="interesse"][value="' + a.getAttribute('data-interesse') + '"]');
    if (box) box.checked = true;
  });

  // Anfrage: prüfen, dann E-Mail mit allen Angaben öffnen
  if (!form) return;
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
    var felder = Array.prototype.slice.call(form.querySelectorAll('[data-pflicht]'));
    var falsch = felder.filter(function (f) { return !pruefe(f); });
    if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
    var d = new FormData(form);
    var themen = d.getAll('interesse');
    var zeilen = [
      'Name: ' + d.get('name'),
      'Ort: ' + (d.get('ort') || '-'),
      'E-Mail: ' + d.get('email'),
      'Telefon: ' + (d.get('telefon') || '-'),
      'Interesse: ' + (themen.length ? themen.join(', ') : '-'),
      '',
      d.get('nachricht') || ''
    ];
    var betreff = 'Beratung anfragen' + (themen.length ? ': ' + themen.join(', ') : '');
    window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
    status.classList.add('an');
  });
})();
