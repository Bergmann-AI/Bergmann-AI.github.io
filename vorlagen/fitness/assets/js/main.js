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

  // Handy-Leiste unten: immer da, nur beim Ausfüllen des Formulars weg (Bildschirmtastatur)
  var leiste = document.querySelector('.aktion');
  var felder = document.getElementById('form');
  if (leiste && felder) {
    felder.addEventListener('focusin', function (e) { if (e.target.matches('input, textarea, select')) leiste.classList.add('weg'); });
    felder.addEventListener('focusout', function () { leiste.classList.remove('weg'); });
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
  // NEU 11.12.2026: Ziel und Mitgliedschaft. Ein Ziel hebt die passenden Kurse im Kursplan hervor, nennt sie unter
  // dem Feld und stellt die Tageszeit ein. Der Chat setzt beides über "berater:aktion" (ziel, tarif).
  // Per Link: ?ziel=Rücken%20stärken&tarif=12%20Monate. Kurse je Ziel nur aus dem Kursplan der Seite.
  var ZIELE = {
    'Muskeln aufbauen': { kurse: ['Langhantel-Technik', 'Functional'], zeit: 'abends' },
    'Ausdauer verbessern': { kurse: ['Indoor Cycling', 'Zirkel'], zeit: 'abends' },
    'Rücken stärken': { kurse: ['Rücken fit', 'Mobility'], zeit: 'morgens' },
    'Beweglicher werden': { kurse: ['Mobility', 'Yoga'], zeit: 'morgens' },
    'Boxen lernen': { kurse: ['Boxen'], zeit: 'abends' },
    'Einfach fitter werden': { kurse: ['Functional', 'Zirkel'], zeit: 'abends' }
  };
  var KURZ = { Montag: 'Mo', Dienstag: 'Di', Mittwoch: 'Mi', Donnerstag: 'Do', Freitag: 'Fr', Samstag: 'Sa', Sonntag: 'So' };
  var zielFeld = document.getElementById('f-ziel');
  var tarifFeld = document.getElementById('f-tarif');
  var zielHinweis = form.querySelector('[data-ziel-hinweis]');
  function zeigeZiel(wert, zeitSetzen) {
    var z = ZIELE[wert];
    if (zielFeld && zielFeld.value !== wert) zielFeld.value = z ? wert : '';
    var termine = {};
    document.querySelectorAll('.plan .tag').forEach(function (tag) {
      var tagName = tag.querySelector('h3').textContent.trim();
      tag.querySelectorAll('li').forEach(function (li) {
        var zeit = li.querySelector('time'), kurs = li.textContent.replace(zeit ? zeit.textContent : '', '').trim();
        var passt = !!z && z.kurse.indexOf(kurs) > -1;
        li.classList.toggle('is-match', passt);
        if (passt) (termine[kurs] = termine[kurs] || []).push((KURZ[tagName] || tagName) + ' ' + (zeit ? zeit.textContent.replace(/^0/, '') : ''));
      });
    });
    if (zielHinweis) {
      zielHinweis.hidden = !z;
      zielHinweis.textContent = z ? 'Passende Kurse: ' + z.kurse.map(function (k) { return k + ' (' + (termine[k] || []).join(', ') + ')'; }).join(' und ') + '. Im Kursplan sind sie markiert.' : '';
    }
    if (z && zeitSetzen) { var r = form.querySelector('input[name="zeit"][value="' + z.zeit + '"]'); if (r) r.checked = true; }
    try { sessionStorage.setItem('fitness-ziel', z ? wert : ''); } catch (e) {}
  }
  function setzeTarif(wert) { if (tarifFeld && Array.prototype.some.call(tarifFeld.options, function (o) { return o.value === wert; })) tarifFeld.value = wert; }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-tarif]'); if (a) setzeTarif(a.getAttribute('data-tarif')); });
  if (zielFeld) zielFeld.addEventListener('change', function () { zeigeZiel(zielFeld.value, true); });
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'ziel') zeigeZiel(d.wert, true);
    if (d.name === 'tarif') setzeTarif(d.wert);
  });
  (function () {
    var q = new URLSearchParams(location.search), ziel = q.get('ziel') || '';
    if (!ziel) { try { ziel = sessionStorage.getItem('fitness-ziel') || ''; } catch (e) {} }
    if (ziel) zeigeZiel(ziel, true);
    if (q.get('tarif')) setzeTarif(q.get('tarif'));
  })();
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
    if (d.get('ziel')) zeilen.push('Ziel: ' + d.get('ziel'));
    if (d.get('tarif')) zeilen.push('Interesse an: ' + d.get('tarif'));
    if (d.get('nachricht')) zeilen.push('', d.get('nachricht'));
    window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent('Probetraining buchen') + '&body=' + encodeURIComponent(zeilen.join('\n'));
    status.classList.add('an');
  });

  /* Handy: Chat-Knopf erst nach dem Einstieg zeigen, dort liegt er sonst auf „Probetraining buchen“ */
  function ganzOben() { document.documentElement.classList.toggle('ganz-oben', window.scrollY < 300);
    document.documentElement.classList.toggle('menue-offen', !!document.querySelector('.nav__menu[aria-expanded="true"]')); }
  window.addEventListener('scroll', ganzOben, { passive: true }); ganzOben();
  document.addEventListener('click', function () { setTimeout(ganzOben, 0); }); document.addEventListener('keyup', ganzOben);
})();
