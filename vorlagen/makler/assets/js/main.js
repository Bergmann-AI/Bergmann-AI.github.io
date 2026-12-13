/* Vorlage „Makler“ (13.12.2026): Menü, Platz für die Animation, Anliegen vormerken, Anfragen als fertige E-Mail.
   Alles bleibt im Browser. Anfragen gehen vorerst per E-Mail-Programm (mailto), später an einen eigenen Dienst (z. B. n8n). */
(function () {
  'use strict';
  // Für den Kunden: echte Adresse in <main data-empfaenger="…"> eintragen
  var mainEl = document.querySelector('main');
  var EMPFAENGER = (mainEl && mainEl.getAttribute('data-empfaenger')) || 'anfrage@example.com';
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- Menü (unter 1060px)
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
    window.matchMedia('(min-width: 1060px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // ---------------------------------------------------------------- Animation ganz oben (sobald sie da ist)
  // Bis dahin steht dort ein Foto. Wird es durch <video class="film__video" muted playsinline preload="auto">
  // und einen Knopf <button class="film__knopf" type="button" aria-label="Ton" hidden> ersetzt, läuft der Film
  // einmal stumm, bleibt auf dem letzten Bild stehen, und der Ton-Knopf verschwindet danach (wie bei Solar).
  var film = document.querySelector('.film__video');
  var tonKnopf = document.querySelector('.film__knopf');
  if (film && tonKnopf) {
    var spielen = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
    film.muted = true;
    film.loop = false;
    tonKnopf.hidden = false;
    var tonZeig = function () {
      tonKnopf.setAttribute('aria-pressed', String(!film.muted));
      var use = tonKnopf.querySelector('use');
      if (use) use.setAttribute('href', film.muted ? '#i-ton-aus' : '#i-ton-an');
    };
    film.addEventListener('ended', function () {
      if (tonKnopf.contains(document.activeElement)) tonKnopf.blur();
      tonKnopf.hidden = true;
    });
    tonKnopf.addEventListener('click', function () {
      film.muted = !film.muted;
      if (film.paused && !film.muted) spielen();
      tonZeig();
    });
    if (!reduziert) spielen();
    tonZeig();
  }

  // ---------------------------------------------------------------- Abschnitte abwechselnd hell und Fläche
  // Die adaptive Seite ordnet die Abschnitte je Anliegen neu. Damit nie zwei gleiche Töne aneinanderstoßen,
  // bekommt jeder sichtbare Abschnitt den Ton nach seiner Stelle. Nach dem dunklen Kosten-Band folgt immer Hell.
  var tonGeplant = false;
  function toene() {
    tonGeplant = false;
    var flaeche = true;
    Array.prototype.forEach.call(document.querySelectorAll('main > .section[data-baustein]'), function (s) {
      if (s.hidden) return;
      if (s.classList.contains('kosten')) { flaeche = false; return; }
      s.classList.toggle('ton-flaeche', flaeche);
      flaeche = !flaeche;
    });
  }
  if (mainEl && 'MutationObserver' in window) {
    new MutationObserver(function (liste) {
      var noetig = liste.some(function (m) { return m.type === 'childList' || m.target.parentNode === mainEl; });
      if (noetig && !tonGeplant) { tonGeplant = true; requestAnimationFrame(toene); }
    }).observe(mainEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  toene();

  // ---------------------------------------------------------------- Anliegen vormerken (Kontaktformular)
  // Wer einen Weg wählt, findet im Formular das passende Anliegen schon angekreuzt. Was der Besucher selbst
  // ankreuzt, bleibt stehen. Der Chat meldet "anliegen", Exposé-Knöpfe tragen data-anliegen.
  var form = document.getElementById('form');
  var such = document.getElementById('such-form');
  var chips = form ? Array.prototype.slice.call(form.querySelectorAll('input[name="anliegen"]')) : [];
  var WEG_ANLIEGEN = { verkaufen: 'Verkaufen', wert: 'Wert erfahren', kaufen: 'Kaufen', mieten: 'Mieten',
    vermieten: 'Vermieten', lebenslage: 'Erbe, Trennung oder Umzug', anlage: 'Kapitalanlage' };
  var vonSelbst = '';   // Anliegen, das die Seite gesetzt hat (nicht der Besucher)
  function anliegen(wert, zusaetzlich) {
    chips.forEach(function (c) {
      if (c.value === wert) c.checked = true;
      else if (!zusaetzlich && c.value === vonSelbst) c.checked = false;
    });
  }
  chips.forEach(function (c) { c.addEventListener('change', function () { vonSelbst = ''; }); });
  document.addEventListener('adaptiv:weg', function (e) {
    var weg = e.detail && e.detail.weg;
    var neu = WEG_ANLIEGEN[weg] || '';
    var selbst = chips.some(function (c) { return c.checked && c.value !== vonSelbst; });
    if (!selbst) {
      chips.forEach(function (c) { if (c.value === vonSelbst) c.checked = false; });
      if (neu) { anliegen(neu, true); vonSelbst = neu; } else vonSelbst = '';
    }
    // Suchauftrag: Kaufen oder Mieten passend zum Weg vorwählen
    if (such && (weg === 'mieten' || weg === 'kaufen' || weg === 'anlage')) {
      var r = such.querySelector('input[name="suche"][value="' + (weg === 'mieten' ? 'Mieten' : 'Kaufen') + '"]');
      if (r) r.checked = true;
    }
  });
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'anliegen' && d.wert) { anliegen(d.wert, true); vonSelbst = ''; }
  });
  // Exposé anfordern: Objekt in die Anfrage schreiben, Anliegen ankreuzen
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-objekt]');
    if (!a || !form) return;
    var f = form.querySelector('[data-zeile="Objekt"]');
    if (f) f.value = 'Exposé gewünscht: ' + a.getAttribute('data-objekt');
    if (a.getAttribute('data-anliegen')) { anliegen(a.getAttribute('data-anliegen'), true); vonSelbst = ''; }
  });
  // Für die Bausteine (bausteine.js)
  window.vorlage = { anliegen: function (wert) { anliegen(wert, true); vonSelbst = ''; }, empfaenger: EMPFAENGER };

  // ---------------------------------------------------------------- Anfragen: prüfen, dann E-Mail mit allen Angaben öffnen
  // Gilt für jedes Formular mit data-mail-form (Rückruf und Suchauftrag). Betreff aus data-betreff und Anliegen.
  var NAMEN = { name: 'Name', telefon: 'Telefon', email: 'E-Mail', ort: 'Ort der Immobilie', anliegen: 'Anliegen',
    zeit: 'Erreichbar', suche: 'Suche', objektart: 'Objektart', orte: 'Orte', zimmer: 'Zimmer mindestens', preis_bis: 'Preis bis' };
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function pruefe(feld) {
    var input = feld.querySelector('input');
    var v = input.value.trim();
    var pflicht = feld.hasAttribute('data-pflicht');
    var ok = (v !== '' || !pflicht) && (input.type !== 'email' || v === '' || MAIL.test(v));
    feld.classList.toggle('ungueltig', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  Array.prototype.forEach.call(document.querySelectorAll('form[data-mail-form]'), function (f) {
    var status = f.querySelector('.form__status');
    var zuPruefen = Array.prototype.filter.call(f.querySelectorAll('.feld'), function (feld) {
      var i = feld.querySelector('input');
      return i && (feld.hasAttribute('data-pflicht') || i.type === 'email');
    });
    zuPruefen.forEach(function (feld) {
      var input = feld.querySelector('input');
      input.addEventListener('blur', function () { if (input.value) pruefe(feld); });
      input.addEventListener('input', function () { if (feld.classList.contains('ungueltig')) pruefe(feld); });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = zuPruefen.filter(function (feld) { return !pruefe(feld); });
      if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
      var d = new FormData(f);
      var zeilen = [], gesehen = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        var n = el.name;
        if (!n || gesehen[n] || n === 'nachricht' || el.hasAttribute('data-zeile') || !NAMEN[n]) return;
        gesehen[n] = true;
        var w = d.getAll(n).map(function (x) { return String(x).trim(); }).filter(Boolean);
        if (!w.length) return;
        var titel = NAMEN[n];
        if (n === 'preis_bis') { titel = d.get('suche') === 'Mieten' ? 'Kaltmiete bis' : 'Kaufpreis bis'; w = [new Intl.NumberFormat('de-DE').format(Number(w[0]) || 0) + ' Euro']; }
        zeilen.push(titel + ': ' + w.join(', '));
      });
      f.querySelectorAll('[data-zeile]').forEach(function (z) { if (z.value) zeilen.push(z.getAttribute('data-zeile') + ': ' + z.value); });
      if (d.get('nachricht')) zeilen.push('', String(d.get('nachricht')));
      var themen = d.getAll('anliegen').concat(d.getAll('suche'));
      var betreff = (f.getAttribute('data-betreff') || 'Anfrage') + (themen.length ? ': ' + themen.join(', ') : '');
      window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      if (status) status.classList.add('an');
    });
  });
})();
