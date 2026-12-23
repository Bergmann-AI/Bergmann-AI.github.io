/* Vorlage "Handyreparatur" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Glas tauschen und Preis.
   Reines JavaScript, keine Bibliothek. */
(function () {
  'use strict';

  var html = document.documentElement;
  var weniger = html.classList.contains('rm');
  var statisch = html.classList.contains('statisch');

  /* ------------------------------------------------------------------
     Öffnungszeiten (Beispielwerte, für den Kunden anpassen).
     Tag 0 = Sonntag … 6 = Samstag; null = geschlossen; 9.5 = 9:30 Uhr.
     Die Liste in index.html gleich halten.
     ------------------------------------------------------------------ */
  var ZEITEN = [null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 15]];
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function uhr(z) { var m = Math.round((z % 1) * 60); return Math.floor(z) + (m ? ':' + (m < 10 ? '0' : '') + m : ''); }

  function heuteText() {
    var jetzt = new Date(), tag = jetzt.getDay(), std = jetzt.getHours() + jetzt.getMinutes() / 60;
    var z = ZEITEN[tag], text = '';
    var el = document.querySelector('[data-heute]');
    if (el) {
      if (z && std >= z[0] && std < z[1]) { text = 'Heute geöffnet bis ' + uhr(z[1]) + ' Uhr'; el.classList.add('ist-offen'); }
      else if (z && std < z[0]) text = 'Heute geöffnet ab ' + uhr(z[0]) + ' Uhr';
      else for (var i = 1; i <= 7; i++) {
        var t = (tag + i) % 7;
        if (ZEITEN[t]) { text = 'Wieder geöffnet: ' + (i === 1 ? 'morgen' : TAGE[t]) + ' ab ' + uhr(ZEITEN[t][0]) + ' Uhr'; break; }
      }
      if (text) el.textContent = text;
    }
    /* Heutigen Tag in der Liste hervorheben: data-tage="1 2 3" */
    document.querySelectorAll('.zeiten [data-tage]').forEach(function (d) {
      if (d.dataset.tage.split(' ').indexOf(String(tag)) > -1) d.classList.add('ist-heute');
    });
  }

  /* Reiter mit gleitender Markierung und Pfeiltasten */
  function reiter() {
    document.querySelectorAll('[data-reiter]').forEach(function (liste) {
      var knoepfe = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
      var marke = liste.querySelector('.reiter__marke');
      var tafeln = knoepfe.map(function (k) { return document.getElementById(k.getAttribute('aria-controls')); });
      var box = tafeln[0].parentNode, uhrwerk = null;
      function aktiv() { return knoepfe.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; }); }
      function markeSetzen() {
        var k = knoepfe[aktiv()];
        marke.style.setProperty('--x', k.offsetLeft + 'px');
        marke.style.setProperty('--w', k.offsetWidth + 'px');
        marke.style.setProperty('--y', k.offsetTop + 'px');
        marke.style.setProperty('--h', k.offsetHeight + 'px');
      }
      function waehlen(i, fokus) {
        if (i === aktiv()) return;
        clearTimeout(uhrwerk);
        box.style.height = box.offsetHeight + 'px';
        box.classList.add('wechselt');
        tafeln[i].classList.remove('ist-weg');
        knoepfe.forEach(function (k, n) {
          var an = n === i;
          k.setAttribute('aria-selected', an ? 'true' : 'false');
          k.tabIndex = an ? 0 : -1;
          tafeln[n].classList.toggle('ist-aktiv', an);
          tafeln[n].classList.toggle('geht-links', n < i);
          tafeln[n].toggleAttribute('inert', !an);
        });
        markeSetzen();
        liste.scrollTo({ left: Math.max(0, knoepfe[i].offsetLeft - 40), behavior: weniger ? 'auto' : 'smooth' });
        if (fokus) knoepfe[i].focus({ preventScroll: true });
        var ziel = tafeln[i].offsetHeight;
        requestAnimationFrame(function () { box.style.height = ziel + 'px'; });
        uhrwerk = setTimeout(function () {
          tafeln.forEach(function (t, n) { if (n !== i) t.classList.add('ist-weg'); });
          box.style.height = ''; box.classList.remove('wechselt');
        }, weniger ? 20 : 320);
      }
      knoepfe.forEach(function (k, i) {
        k.addEventListener('click', function () { waehlen(i, false); });
        k.addEventListener('keydown', function (e) {
          var n = { ArrowRight: (i + 1) % knoepfe.length, ArrowDown: (i + 1) % knoepfe.length, ArrowLeft: (i - 1 + knoepfe.length) % knoepfe.length, ArrowUp: (i - 1 + knoepfe.length) % knoepfe.length, Home: 0, End: knoepfe.length - 1 }[e.key];
          if (n !== undefined) { e.preventDefault(); waehlen(n, true); }
        });
      });
      tafeln.forEach(function (t, n) { if (n !== 0) { t.setAttribute('inert', ''); t.classList.add('ist-weg'); } });
      markeSetzen();
      window.addEventListener('resize', markeSetzen);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(markeSetzen);
    });
  }

  /* Einblenden nacheinander, einmal beim Hereinscrollen */
  function einblenden() {
    var els = document.querySelectorAll('[data-zeigen]');
    if (statisch || weniger || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('da'); }); return; }
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Kopf: fester Grund nach dem Einstieg, aktueller Menüpunkt */
  function kopf() {
    var k = document.querySelector('[data-kopf]'), held = document.querySelector('.held');
    if (!k) return;
    function pruefen() { k.classList.toggle('ist-fest', window.scrollY > (held ? window.innerHeight * 0.6 : 24)); }
    window.addEventListener('scroll', pruefen, { passive: true });
    pruefen();
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!('IntersectionObserver' in window)) return;
    var ziele = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var i = ziele.indexOf(e.target);
        if (i > -1) { if (e.isIntersecting) links[i].setAttribute('aria-current', 'true'); else links[i].removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    ziele.forEach(function (z) { if (z) io.observe(z); });
  }

  /* Handy-Menü (Dialog) und Handy-Leiste */
  function menue() {
    var d = document.querySelector('[data-menue]'), auf = document.querySelector('[data-menue-auf]'), zu = document.querySelector('[data-menue-zu]');
    if (d && auf && typeof d.showModal === 'function') {
      auf.addEventListener('click', function () { d.showModal(); auf.setAttribute('aria-expanded', 'true'); });
      zu.addEventListener('click', function () { d.close(); });
      d.addEventListener('close', function () { auf.setAttribute('aria-expanded', 'false'); });
      d.addEventListener('click', function (e) { if (e.target.closest('a')) d.close(); });
    }
    var l = document.querySelector('[data-handyleiste]');
    if (!l) return;
    /* Bildschirmtastatur offen: Leiste weg, damit sie nichts verdeckt */
    document.addEventListener('focusin', function (e) { if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="range"]), textarea')) l.classList.add('ist-weg'); });
    document.addEventListener('focusout', function () { l.classList.remove('ist-weg'); });
  }

  /* ------------------------------------------------------------------
     Formular: sanfte Prüfung beim Verlassen des Felds, dann öffnet sich
     das E-Mail-Programm mit der fertigen Nachricht (data-empfaenger).
     ------------------------------------------------------------------ */
  var TIPPFEHLER = { 'gmial.com': 'gmail.com', 'gmail.de': 'gmail.com', 'gmx.der': 'gmx.de', 'gmx.ed': 'gmx.de', 'web.d': 'web.de', 'wbe.de': 'web.de', 'hotmial.com': 'hotmail.com', 't-online.d': 't-online.de' };

  function formular() {
    var f = document.querySelector('[data-form]');
    if (!f) return;
    var danke = f.querySelector('[data-danke]');
    function meldung(input) {
      var v = input.value.trim();
      if (!v) {
        if (!input.required) return '';
        return input.dataset.leer || 'Bitte füllen Sie dieses Feld aus.';
      }
      if (input.type === 'email') {
        if (v.indexOf('@') < 0) return 'Bitte die E-Mail-Adresse prüfen: Es fehlt das @.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return 'Bitte die E-Mail-Adresse prüfen: Hinter dem @ fehlt etwas, zum Beispiel web.de.';
      }
      if (input.type === 'tel' && (/[^\d\s()+\/-]/.test(v) || v.replace(/\D/g, '').length < 6)) return 'Bitte die Telefonnummer prüfen: Vorwahl und Nummer.';
      return '';
    }
    function pruefen(input, zeigen) {
      var feld = input.closest('.feld'), ziel = feld.querySelector('.fehler'), text = meldung(input);
      if (!text) {
        feld.classList.remove('ungueltig');
        feld.classList.toggle('gueltig', input.value.trim() !== '');
        input.removeAttribute('aria-invalid');
        if (ziel) ziel.textContent = '';
        if (zeigen && ziel && input.type === 'email' && input.value) {
          var teile = input.value.trim().split('@'), besser = TIPPFEHLER[teile[1].toLowerCase()];
          if (besser) {
            ziel.textContent = 'Meinten Sie ' + teile[0] + '@' + besser + '? ';
            var b = document.createElement('button');
            b.type = 'button'; b.textContent = 'Übernehmen';
            b.addEventListener('click', function () { input.value = teile[0] + '@' + besser; pruefen(input, true); input.focus(); });
            ziel.appendChild(b);
          }
        }
        return true;
      }
      feld.classList.remove('gueltig');
      if (zeigen) { feld.classList.add('ungueltig'); input.setAttribute('aria-invalid', 'true'); if (ziel) ziel.textContent = text; }
      return false;
    }
    var felder = Array.prototype.slice.call(f.querySelectorAll('[data-pruefen]'));
    felder.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) pruefen(input, true); });
      input.addEventListener('input', function () { pruefen(input, input.closest('.feld').classList.contains('ungueltig')); });
    });
    /* Pflicht-Haken: mindestens einer muss gesetzt sein */
    function hakenPruefen(g) {
      var an = !!g.querySelector('input:checked');
      g.classList.toggle('ungueltig', !an);
      g.querySelector('.fehler').textContent = an ? '' : 'Bitte setzen Sie diesen Haken.';
      return an;
    }
    var haken = Array.prototype.slice.call(f.querySelectorAll('[data-haken-pflicht]'));
    haken.forEach(function (g) { g.addEventListener('change', function () { hakenPruefen(g); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = felder.filter(function (i) { return !pruefen(i, true); });
      haken.forEach(function (g) { if (!hakenPruefen(g)) falsch.push(g.querySelector('input')); });
      if (falsch.length) { falsch[0].focus(); return; }
      var zeilen = [], schon = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        if (!el.name || schon[el.name]) return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        var werte = el.type === 'checkbox'
          ? Array.prototype.filter.call(f.elements, function (x) { return x.name === el.name && x.checked; }).map(function (x) { return x.value; }).join(', ')
          : el.value.trim();
        schon[el.name] = true;
        if (werte) zeilen.push(el.name + ': ' + werte);
      });
      window.location.href = 'mailto:' + f.dataset.empfaenger + '?subject=' + encodeURIComponent(f.dataset.betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      danke.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-haken"/></svg><p></p>';
      danke.lastChild.textContent = f.dataset.danke;
    });
    /* Links mit data-setze="Feldname=Wert" füllen das Formular vor */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-setze]');
      if (!a) return;
      a.dataset.setze.split('|').forEach(function (paar) {
        var t = paar.split('='), el = f.elements[t[0]];
        if (!el) return;
        if (el.length && !el.options) Array.prototype.forEach.call(el, function (x) { if (x.value === t[1]) x.checked = true; });
        else el.value = t[1];
        f.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  /* Umschalter: genau ein Knopf ist an */
  function wahl(box, name, fn) { var k = Array.prototype.slice.call(box.querySelectorAll('[data-wahl="' + name + '"] button')); k.forEach(function (z) { z.addEventListener('click', function () { k.forEach(function (q) { q.setAttribute('aria-pressed', String(q === z)); }); fn(z.dataset.wert, z); }); }); }
  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Glas: Scherben zeigen das Foto leicht versetzt. Klick auf das Bild macht einen neuen Sprung, der Knopf setzt neues Glas ein */
  function glas() {
    var box = document.querySelector('[data-glas]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), k = box.querySelector('[data-tauschen]'), im = box.querySelector('.held__bild img'), kante = box.querySelector('.kante'), w = 0, h = 0, heil = false, punkt = [0.66, 0.36], saat = 7, lauf = 0;
    function z(a, b) { var s = Math.sin(a * 91.7 + b * 47.3 + saat * 13.1) * 43758.5; return s - Math.floor(s); }
    function sprung() {
      var d = Math.min(2, window.devicePixelRatio || 1), N = 17, K = 9, i, j, r = [], q; w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); if (!im.complete || !im.naturalWidth) return; var px = punkt[0] * w, py = punkt[1] * h, e = Math.hypot(w, h), s = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
      for (j = 0; j <= K; j++) r[j] = j ? 26 * Math.pow(e / 26, j / K) * 1.02 : 0;
      function P(a, b) { a = (a + N) % N; var wi = (a + (z(a, 1) - 0.5) * 0.75) / N * 6.2832 + (z(a, b) - 0.5) * 0.09, ra = r[b] * (b && b < K ? 0.76 + z(a, b + 30) * 0.5 : 1); return [px + Math.cos(wi) * ra, py + Math.sin(wi) * ra]; }
      for (j = 0; j < K; j++) for (i = 0; i < N; i++) { var a = P(i, j), b = P(i + 1, j), m = P(i + 1, j + 1), n = P(i, j + 1), v = z(i, j + 60), st = 12 * (1 - j / K) + 3; x.save(); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(m[0], m[1]); x.lineTo(n[0], n[1]); x.closePath(); x.clip(); x.drawImage(im, (w - iw) / 2 + (z(i, j + 9) - 0.5) * st * 2, (h - ih) / 2 + (z(i, j + 19) - 0.5) * st * 2, iw, ih); x.fillStyle = v > 0.62 ? 'rgba(255,255,255,' + (v - 0.62) * 0.42 + ')' : 'rgba(0,0,0,' + (0.62 - v) * 0.36 + ')'; x.fillRect(0, 0, w, h); x.restore(); }
      x.lineCap = 'round'; for (i = 0; i < N; i++) for (j = 0; j < K; j++) { a = P(i, j); n = P(i, j + 1); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2.4 - j * 0.16; x.beginPath(); x.moveTo(a[0] + 1.5, a[1] + 1.5); x.lineTo(n[0] + 1.5, n[1] + 1.5); x.stroke(); x.strokeStyle = 'rgba(255,255,255,' + (0.92 - j * 0.055) + ')'; x.lineWidth = 2 - j * 0.14; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(n[0], n[1]); x.stroke(); if (j && z(i, j + 80) > 0.12 + j * 0.05) { q = P(i + 1, j); x.lineWidth = 1.5 - j * 0.1; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(q[0], q[1]); x.stroke(); } }
      for (i = 0; i < 46; i++) { var wi = z(i, 3) * 6.2832, ra = 6 + z(i, 4) * z(i, 5) * 90; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(px + Math.cos(wi) * ra * 0.3, py + Math.sin(wi) * ra * 0.3); x.lineTo(px + Math.cos(wi + 0.2) * ra, py + Math.sin(wi + 0.2) * ra); x.stroke(); }
    }
    function stand(p) { c.style.clipPath = 'inset(0 0 0 ' + p * 100 + '%)'; kante.style.transform = 'translateX(' + p * 100 + 'vw)'; kante.style.opacity = p > 0 && p < 1 ? 1 : 0; }
    function kaputt() { lauf++; heil = false; stand(0); sprung(); k.textContent = 'Glas tauschen'; }
    k.addEventListener('click', function () { if (heil) { saat++; kaputt(); return; } heil = true; k.textContent = 'Noch mal fallen lassen'; if (RUHIG) { stand(1); return; } var n = ++lauf, t0 = 0; requestAnimationFrame(function s(t) { if (n !== lauf) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / 1300); stand(p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); if (p < 1) requestAnimationFrame(s); }); });
    box.addEventListener('click', function (e) { if (e.target.closest('a, button')) return; var r = box.getBoundingClientRect(); punkt = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; saat++; kaputt(); });
    sprung(); im.addEventListener('load', sprung); window.addEventListener('resize', sprung);
  }

  /* Preise und Gebrauchtwerte stehen als data-modelle in index.html: Wert, Display, Akku, Buchse, Kamera, Rueckglas */
  var DAUER = ['etwa eine Stunde', 'etwa 30 Minuten', 'etwa eine Stunde', 'etwa 45 Minuten', 'etwa 90 Minuten'];
  function wert() {
    var box = document.querySelector('[data-wert-box]');
    if (!box) return;
    var M = JSON.parse(box.dataset.modelle), m = 'iPhone 13', t = 0, q = function (n) { return box.querySelector(n); }, N = ['Display', 'Akku', 'Ladebuchse', 'Kamera', 'Rückglas'];
    function rechnen() { var a = M[m], p = a[t + 1], g = a[0], v = p / g, mx = Math.max(p, g); q('[data-p]').textContent = p + ' €'; q('[data-d]').textContent = 'mit Teil und Einbau, ' + DAUER[t]; q('[data-b1]').style.width = p / mx * 100 + '%'; q('[data-b2]').style.width = g / mx * 100 + '%'; q('[data-w]').textContent = 'rund ' + g + ' €'; q('[data-u]').textContent = v < 0.5 ? 'Ja.' : v < 0.72 ? 'Kommt darauf an.' : 'Eher nicht.'; q('[data-ut]').textContent = v < 0.5 ? 'Sie zahlen ' + Math.round(v * 100) + ' Prozent von dem, was ein gleiches Handy kostet.' : v < 0.72 ? 'Es rechnet sich, wenn Akku und Rest noch gut sind. Das prüfen wir vorher.' : 'Ein gleiches gebrauchtes kostet kaum mehr. Wir sichern Ihnen gern die Daten.'; q('[data-weiter]').dataset.setze = 'Modell=' + m + '|Schaden=' + N[t]; }
    wahl(box, 'modell', function (v) { m = v; rechnen(); }); wahl(box, 'teil', function (v) { t = +v; box.dataset.teil = v; var f = q('.telefon'); f.classList.remove('neu'); void f.offsetWidth; f.classList.add('neu'); rechnen(); }); rechnen(); if (RUHIG) return;
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); q('.telefon').classList.add('neu'); } }, { threshold: 0.5 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  glas();
  wert();
})();
