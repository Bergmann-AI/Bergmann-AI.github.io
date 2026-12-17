/* Vorlage „Solar“: Menü, Highlights zum Blättern, Tag-Szene beim Scrollen, Speicher-Wähler, Anfrage als fertige E-Mail. */
(function () {
  'use strict';

  /* Vollbild-Bilder (17.12.2026): Breite der Bildlaufleiste, damit 100vw-Bilder nicht seitlich abgeschnitten werden */
  function leiste() { document.documentElement.style.setProperty('--sbw', Math.max(0, window.innerWidth - document.documentElement.clientWidth) + 'px'); }
  leiste(); window.addEventListener('resize', leiste);
  // Für den Kunden: echte Adresse in <main data-empfaenger="…"> eintragen (oder Formular an den eigenen Dienst senden)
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

  // ---------------------------------------------------------------- Kopfzeile: über dem Einstieg durchsichtig, ab dem ersten Scrollen fest
  var kopfzeile = document.querySelector('.nav--klar');
  if (kopfzeile) {
    var festLaeuft = false;
    var fest = function () { festLaeuft = false; kopfzeile.classList.toggle('nav--fest', window.scrollY > 8); };
    window.addEventListener('scroll', function () { if (!festLaeuft) { festLaeuft = true; requestAnimationFrame(fest); } }, { passive: true });
    fest();
  }

  // ---------------------------------------------------------------- Film ganz oben: läuft einmal, dann bleibt er auf dem letzten Bild stehen.
  // Der Knopf schaltet nur den Ton (Browser lassen Ton erst nach einem Klick zu, darum startet der Film stumm) und verschwindet,
  // sobald der Film einmal durchgelaufen ist. Bleibt auch nach der Auswahl oben stehen.
  var film = document.querySelector('.film__video');
  var tonKnopf = document.querySelector('.film__knopf');
  if (film && tonKnopf) {
    var spielen = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
    film.muted = true;
    film.loop = false;
    tonKnopf.hidden = false;
    var tonZeig = function () {
      tonKnopf.setAttribute('aria-pressed', String(!film.muted));
      tonKnopf.querySelector('use').setAttribute('href', film.muted ? '#i-ton-aus' : '#i-ton-an');
    };
    film.addEventListener('ended', function () {
      if (tonKnopf.contains(document.activeElement)) tonKnopf.blur();
      tonKnopf.hidden = true;
    });
    // Bei „Bewegung reduzieren“ startet der Film nicht von selbst: Ton an spielt ihn dann einmal ab
    tonKnopf.addEventListener('click', function () {
      film.muted = !film.muted;
      if (film.paused && !film.muted) spielen();
      tonZeig();
    });
    if (!reduziert) spielen();
    tonZeig();
  }

  // ---------------------------------------------------------------- Highlights: Pfeilknöpfe und Pfeiltasten
  var leiste = document.querySelector('.leiste');
  if (leiste) {
    var zurueck = document.querySelector('[data-leiste="-1"]');
    var vor = document.querySelector('[data-leiste="1"]');
    var schritt = function () { var k = leiste.querySelector('.hl'); return k ? k.getBoundingClientRect().width + 20 : 400; };
    var blaettern = function (r) { leiste.scrollBy({ left: r * schritt(), behavior: reduziert ? 'auto' : 'smooth' }); };
    var stand = function () {
      zurueck.disabled = leiste.scrollLeft < 8;
      vor.disabled = leiste.scrollLeft > leiste.scrollWidth - leiste.clientWidth - 8;
    };
    zurueck.addEventListener('click', function () { blaettern(-1); });
    vor.addEventListener('click', function () { blaettern(1); });
    leiste.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); blaettern(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); blaettern(-1); }
    });
    leiste.addEventListener('scroll', function () { requestAnimationFrame(stand); }, { passive: true });
    // Die Bilder der Leiste stehen als „lazy“ im HTML. Der Browser würde sie erst laden, wenn eine Karte ins Bild
    // gewischt wird (dann ist sie kurz leer). Deshalb nach dem Laden der Seite im Hintergrund holen.
    var nachLaden = function () { leiste.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; }); };
    if (document.readyState === 'complete') nachLaden(); else window.addEventListener('load', nachLaden);
    window.addEventListener('resize', stand);
    stand();
  }

  // ---------------------------------------------------------------- Ein Tag am Haus: Bildfolge folgt dem Scrollen
  // Jede Karte hat eine Uhrzeit (data-stunde). Liegt ihre Mitte auf der Leselinie, zeigt die Bühne genau diese Uhrzeit;
  // dazwischen wird gleichmäßig weitergezählt und zwischen zwei Nachbarbildern überblendet.
  var tag = document.getElementById('tag');
  var fenster = document.querySelector('[data-tag]');
  if (tag && fenster) {
    // Uhrzeiten und Breiten der Bilder (müssen zu _werkzeuge/tag_fotos.py und bilder_einsetzen.py passen)
    var STUNDEN = [6.5, 12, 17, 19.5, 21.5];   // 5 Fotos, eins je Karte; dazwischen wird überblendet
    var BREITEN = [960, 1536];   // 1536 = Breite der Fotos
    var buehne = tag.querySelector('.tag__buehne');
    var uhr = tag.querySelector('[data-uhr]');
    var schritte = Array.prototype.slice.call(tag.querySelectorAll('.tag__schritte li'));
    // Das Mittagsbild im HTML steht in <noscript> (nur ohne JavaScript). Die Beschreibung trägt die Bühne selbst
    // (role="img"), die zwei Ebenen zum Überblenden sind reine Darstellung.
    var a = document.createElement('img'), b = document.createElement('img');
    a.alt = ''; b.alt = ''; a.decoding = 'async'; b.decoding = 'async';
    a.width = b.width = 1536; a.height = b.height = 1024;   // 3:2 wie die Bilder; die Größe setzt das CSS
    a.loading = b.loading = 'lazy';   // die Bilder selbst lädt laden(), erst wenn die Szene näher kommt
    a.style.opacity = '1'; b.style.opacity = '0';   // a ist ohne Bild unsichtbar; kein Einblenden beim Hineinscrollen
    fenster.appendChild(a); fenster.appendChild(b);
    var bilder = [], geladen = [], format = 'webp', gestartet = false;
    var probe = new Image();
    probe.onload = function () { format = 'avif'; };
    probe.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
    function breite() {
      // Das Bild füllt die Bühne (cover, 3:2): sichtbare Breite = größere von Bühnenbreite und Bühnenhöhe mal 3/2
      var r = buehne.getBoundingClientRect();
      var noetig = Math.max(r.width, r.height * 3 / 2) * Math.min(window.devicePixelRatio || 1, 2);
      var sparen = navigator.connection && navigator.connection.saveData;
      if (sparen) return BREITEN[0];
      for (var i = 0; i < BREITEN.length; i++) if (BREITEN[i] >= noetig * 0.85) return BREITEN[i];
      return BREITEN[BREITEN.length - 1];
    }
    function laden() {
      if (gestartet) return;
      gestartet = true;
      var w = breite();
      STUNDEN.forEach(function (_, i) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () { geladen[i] = true; if (!laufend) zeichnen(); };
        im.src = 'assets/img/tag/tag-' + (i < 10 ? '0' : '') + i + '-' + w + '.' + format;
        bilder[i] = im;
      });
    }
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) setTimeout(laden, 60); }, { rootMargin: '150% 0px' }).observe(tag);

    // Position der Kartenmitten im Dokument und Leselinie; neu messen, wenn sich die Seite ändert (nicht beim Scrollen)
    var marken = [], linie = 0, laufend = false;
    function messen() {
      var y = window.scrollY, h = window.innerHeight;
      marken = schritte.map(function (li) {
        var r = (li.firstElementChild || li).getBoundingClientRect();
        return { y: r.top + y + r.height / 2, h: parseFloat(li.getAttribute('data-stunde')) };
      });
      var rb = buehne.getBoundingClientRect(), oben = parseFloat(getComputedStyle(buehne).top) || 0;
      // Großer Bildschirm: Karten laufen über das Bild, Leselinie bei 60 %. Schmal: Karten laufen unter dem Bild durch.
      linie = window.matchMedia('(max-width: 899px)').matches ? oben + rb.height + (h - oben - rb.height) * 0.4 : h * 0.6;
    }
    function stunde() {
      var m = window.scrollY + linie, n = marken.length;
      if (!n) return 12;
      if (m <= marken[0].y) return marken[0].h;
      for (var k = 0; k < n - 1; k++) {
        if (m < marken[k + 1].y) return marken[k].h + (m - marken[k].y) / (marken[k + 1].y - marken[k].y) * (marken[k + 1].h - marken[k].h);
      }
      return marken[n - 1].h;
    }
    function zeit(h) { var s = Math.floor(h), m = Math.round((h - s) * 60 / 15) * 15; if (m === 60) { s++; m = 0; } return s + ':' + (m < 10 ? '0' : '') + m; }
    function zeichnen() {
      laufend = false;
      var h = stunde();
      var i = 0;
      while (i < STUNDEN.length - 2 && h > STUNDEN[i + 1]) i++;
      var t = Math.min(1, Math.max(0, (h - STUNDEN[i]) / (STUNDEN[i + 1] - STUNDEN[i])));
      // Ebene a zeigt die geraden Bilder, b (liegt oben) die ungeraden. So bekommt beim Weiterzählen nur die Ebene
      // ein neues Bild, die gerade nicht zu sehen ist, und nichts flackert. Deckkraft von b = Anteil ihres Bildes.
      if (geladen[i] && geladen[i + 1]) {
        var gerade = i % 2 === 0, ia = gerade ? i : i + 1, ib = gerade ? i + 1 : i;
        if (a.getAttribute('data-i') !== String(ia)) { a.src = bilder[ia].src; a.setAttribute('data-i', ia); }
        if (b.getAttribute('data-i') !== String(ib)) { b.src = bilder[ib].src; b.setAttribute('data-i', ib); }
        a.style.opacity = '1';
        b.style.opacity = String(gerade ? t : 1 - t);
      }
      uhr.textContent = zeit(h);
      var m = window.scrollY + linie, jetzt = 0, best = Infinity;
      marken.forEach(function (mk, k) { var d = Math.abs(m - mk.y); if (d < best) { best = d; jetzt = k; } });
      schritte.forEach(function (li, k) { li.classList.toggle('jetzt', k === jetzt); });
    }
    function neu() { messen(); zeichnen(); }
    window.addEventListener('scroll', function () { if (!laufend) { laufend = true; requestAnimationFrame(zeichnen); } }, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(neu); });
    window.addEventListener('load', neu);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(neu);
    if ('ResizeObserver' in window) new ResizeObserver(function () { requestAnimationFrame(neu); }).observe(document.body);
    neu();
  }

  // ---------------------------------------------------------------- Speicher-Wähler: Bild wechselt mit der Größe
  var wahl = document.querySelector('.wahl');
  if (wahl) {
    var knoepfe = Array.prototype.slice.call(wahl.querySelectorAll('button'));
    var setze = function (btn, fokus) {
      knoepfe.forEach(function (k) { var an = k === btn; k.setAttribute('aria-checked', String(an)); k.tabIndex = an ? 0 : -1; });
      document.querySelectorAll('.speicherbild picture').forEach(function (p) {
        p.classList.toggle('aktiv', p.dataset.motiv === 'speicher-' + btn.dataset.module);
      });
      if (fokus) btn.focus();
    };
    knoepfe.forEach(function (k, i) {
      k.addEventListener('click', function () { setze(k); });
      k.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (n) { e.preventDefault(); setze(knoepfe[(i + n + knoepfe.length) % knoepfe.length], true); }
      });
    });
    setze(wahl.querySelector('[aria-checked="true"]') || knoepfe[0]);
  }

  // ---------------------------------------------------------------- Ausstattung vormerken (Pakete, Chat, Link)
  // NEU 11.12.2026: Ein Paket-Knopf kreuzt alle seine Bausteine an. Der Chat meldet "interesse" (Liste ersetzen)
  // oder "interesse_plus" (Baustein dazu). Das passende Paket bekommt die Marke "Ihre Auswahl".
  // Per Link: ?interesse=Photovoltaik,Speicher
  var form = document.getElementById('form');
  var boxen = form ? Array.prototype.slice.call(form.querySelectorAll('input[name="interesse"]')) : [];
  function liste(wert) { return String(wert || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function markierePaket() {
    var an = boxen.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }).sort().join(',');
    document.querySelectorAll('.paket').forEach(function (p) {
      var btn = p.querySelector('[data-interesse]');
      var passt = !!btn && an !== '' && liste(btn.getAttribute('data-interesse')).sort().join(',') === an;
      p.classList.toggle('is-match', passt);
      var marke = p.querySelector('.paket__marke');
      if (passt && !marke) { marke = document.createElement('p'); marke.className = 'paket__marke'; marke.textContent = 'Ihre Auswahl'; p.insertBefore(marke, p.firstChild); }
      if (!passt && marke) marke.remove();
    });
  }
  function setzeInteresse(werte, ersetzen) {
    if (!boxen.length) return;
    boxen.forEach(function (b) {
      if (werte.indexOf(b.value) > -1) b.checked = true;
      else if (ersetzen) b.checked = false;
    });
    markierePaket();
    try { sessionStorage.setItem('solar-interesse', boxen.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }).join(',')); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-interesse]');
    if (a) setzeInteresse(liste(a.getAttribute('data-interesse')), true);
  });
  boxen.forEach(function (b) { b.addEventListener('change', function () { setzeInteresse([], false); }); });
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'interesse') setzeInteresse(liste(d.wert), true);
    if (d.name === 'interesse_plus') setzeInteresse(liste(d.wert), false);
  });
  (function () {
    var m = /[?&]interesse=([^&]+)/.exec(location.search), wert = m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
    if (!wert) { try { wert = sessionStorage.getItem('solar-interesse') || ''; } catch (e) {} }
    if (wert) setzeInteresse(liste(wert), true);
  })();
  // Für die Bausteine der adaptiven Seite (bausteine.js): Ausstattung ankreuzen und Empfänger lesen
  window.vorlage = { interesse: function (werte, ersetzen) { setzeInteresse(liste(werte), ersetzen !== false); }, empfaenger: EMPFAENGER };

  // ---------------------------------------------------------------- Anfrage: prüfen, dann E-Mail mit allen Angaben öffnen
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
    var falsch = Array.prototype.filter.call(form.querySelectorAll('[data-pflicht]'), function (f) { return !pruefe(f); });
    if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
    var d = new FormData(form);
    var themen = d.getAll('interesse');
    var zeilen = ['Name: ' + d.get('name'), 'Ort: ' + (d.get('ort') || '-'), 'E-Mail: ' + d.get('email'),
      'Telefon: ' + (d.get('telefon') || '-'), 'Interesse: ' + (themen.length ? themen.join(', ') : '-')];
    // NEU 11.12.2026: Wunschtermin und Angaben aus den Bausteinen (Ansicht, Dach-Check, Rechner, Nachrüsten)
    var tage = d.getAll('termin_tag'), zeiten = d.getAll('termin_zeit');
    if (tage.length || zeiten.length) zeilen.push('Wunschtermin: ' + (tage.join(', ') || 'Tag egal') + (zeiten.length ? ', ' + zeiten.join(' oder ') : ''));
    form.querySelectorAll('[data-zeile]').forEach(function (f) { if (f.value) zeilen.push(f.getAttribute('data-zeile') + ': ' + f.value); });
    zeilen.push('', d.get('nachricht') || '');
    var knopfText = (form.querySelector('[type="submit"]') || {}).textContent || 'Beratung anfragen';
    var betreff = knopfText.trim() + (themen.length ? ': ' + themen.join(', ') : '');
    window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
    status.classList.add('an');
  });

  // NEU 13.12.2026: Einstieg je Bereich (eigenes Bild und eigener Text, data-nur-weg). Der Abschnitt trägt den Namen der
  // sichtbaren Überschrift; das Bild eines Bereichs lädt schon, wenn die Maus auf seine Karte zeigt oder sie den Fokus hat.
  var startB = document.querySelector('[data-start-bereiche]');
  if (startB) {
    var benenne = function () {
      var h = Array.prototype.filter.call(startB.querySelectorAll('.start__titel'), function (t) { return !t.closest('[hidden]'); })[0];
      if (h) startB.setAttribute('aria-labelledby', h.id);
    };
    document.addEventListener('adaptiv:weg', benenne);
    var vorladen = function (e) {
      var karte = e.target.closest && e.target.closest('[data-weg-wahl]');
      if (!karte) return;
      var img = startB.querySelector('[data-nur-weg="' + karte.getAttribute('data-weg-wahl') + '"] img[loading="lazy"]');
      if (img) img.loading = 'eager';
    };
    ['pointerover', 'focusin', 'touchstart'].forEach(function (art) { document.addEventListener(art, vorladen, { passive: true }); });
  }
})();
