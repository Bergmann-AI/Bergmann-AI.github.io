/* Vorlage "Architekturbüro" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Sonnenstand am Modell und Honorar.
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
  var ZEITEN = [null, [9, 17], [9, 17], [9, 17], [9, 17], [9, 14], null];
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

  /* Sonnenstand: Haeuser und Baeume sind geschlossene Koerper aus Flaechen. Schatten = Umriss aller Ecken, entlang der Sonnenstrahlen geworfen.
     x = Osten, y = Norden, z = oben, Masse in Metern. Breitengrad 52, Laengengrad 8.4 */
  function sonne() {
    var box = document.querySelector('[data-sonne]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), w, h, uhr = box.querySelector('[data-zeit]'), dreh = box.querySelector('[data-dreh]'), dekl = 0, K = [], BR = 52 * Math.PI / 180, ich, fenster, laeuft = null, q = function (n) { return box.querySelector(n); };
    function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function minus(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function mal(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function eins(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
    function koerper(P, F, art) { return { P: P, F: F.map(function (f) { var p = f.map(function (i) { return P[i]; }); return { p: p, n: eins(kreuz(minus(p[1], p[0]), minus(p[2], p[0]))) }; }), art: art, m: [P.reduce(function (s, p) { return s + p[0]; }, 0) / P.length, P.reduce(function (s, p) { return s + p[1]; }, 0) / P.length] }; }
    /* Haus mit Satteldach (r > 0) oder Flachdach: Mitte, Breite, Tiefe, Traufe, Dachhoehe, Drehung in Grad im Uhrzeigersinn */
    function haus(mx, my, b, t, ho, r, g, art) { var a = -g * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), e = function (u, v, z) { return [mx + u * co - v * si, my + u * si + v * co, z]; }, B = b / 2, T = t / 2, P = [e(-B, -T, 0), e(B, -T, 0), e(B, T, 0), e(-B, T, 0), e(-B, -T, ho), e(B, -T, ho), e(B, T, ho), e(-B, T, ho)]; if (!r) return koerper(P, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], art); P.push(e(-B, 0, ho + r), e(B, 0, ho + r)); return koerper(P, [[0, 1, 5, 4], [1, 2, 6, 9, 5], [2, 3, 7, 6], [3, 0, 4, 8, 7], [4, 5, 9, 8], [6, 7, 8, 9]], art); }
    function baum(mx, my, r, ho) { var P = [], F = [], i, n = 9; for (i = 0; i < n; i++) P.push([mx + r * Math.cos(i / n * 6.2832), my + r * Math.sin(i / n * 6.2832), 0.6]); P.push([mx, my, ho]); for (i = 0; i < n; i++) F.push([i, (i + 1) % n, n]); return koerper(P, F, 'baum'); }
    function aufstellen() { ich = haus(0, 0, 13, 9, 3.4, 0, +dreh.value, 'ich'); K = [ich, haus(-23, 5, 9, 10, 5.5, 4, 12), haus(24, 9, 10, 9, 5.8, 4, -18), haus(-17, -21, 10, 8.5, 4, 4, 82), haus(19, -23, 9, 9, 5.6, 4, 8), haus(1, 25, 15, 9, 6, 4.5, 4), haus(-28, 27, 10, 9, 5.4, 4, 70), haus(30, 32, 11, 9, 5.6, 4.2, -30), haus(44, -8, 9, 12, 5.5, 4.2, -4), haus(-45, -9, 9, 11, 5.6, 4.4, 10), haus(41, -31, 10, 9, 5.4, 4, 12), haus(-42, -33, 9, 9, 5.4, 4, -10), haus(-52, 21, 9, 12, 5.6, 4, 0), haus(56, 16, 9, 11, 5.6, 4, -12), haus(60, -24, 10, 9, 5.4, 4, 20), haus(-64, -20, 10, 9, 5.4, 4, 5), haus(-4, 45, 9, 10, 5.4, 4, 20), haus(20, 50, 10, 9, 5.4, 4, -10), haus(-26, 52, 9, 9, 5.4, 4, 10), baum(-10.5, 13, 2.4, 8), baum(11, -11.500, 2.1, 7), baum(-7, -31, 2.4, 8), baum(33, -4, 2.2, 7.5), baum(-33, -13, 2.3, 8), baum(13, 34, 2.3, 8), baum(-14, 36, 2, 7), baum(29, -14, 1.900, 6.500), baum(-36, 11, 2, 7), baum(48, 5, 2, 7), baum(-54, 4, 2.2, 7.5)]; var f = ich.F[0], a = f.p[0], b = f.p[1]; fenster = [(a[0] + b[0]) / 2 + f.n[0] * 0.05, (a[1] + b[1]) / 2 + f.n[1] * 0.05, 1.5]; }
    function stand(t) { var H = (t - 0.44 - (dekl > 0 ? 1 : 0) - 12) * 15 * Math.PI / 180, d = dekl * Math.PI / 180; return [-Math.cos(d) * Math.sin(H), Math.cos(BR) * Math.sin(d) - Math.sin(BR) * Math.cos(d) * Math.cos(H), Math.sin(BR) * Math.sin(d) + Math.cos(BR) * Math.cos(d) * Math.cos(H)]; }
    function verdeckt(p, s) { return K.some(function (k) { if (k === ich) return false; var a = 0, b = 1e9; for (var i = 0; i < k.F.length; i++) { var f = k.F[i], n = mal(f.n, s), d = mal(f.n, minus(f.p[0], p)); if (Math.abs(n) < 1e-6) { if (d < 0) return false; } else if (n < 0) a = Math.max(a, d / n); else b = Math.min(b, d / n); if (a > b) return false; } return b > 0; }); }
    function trifft(t) { var s = stand(t); return s[2] > 0.03 && mal(s, ich.F[0].n) > 0.06 && !verdeckt(fenster, s); }
    function huelle(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function halb(L) { var r = []; L.forEach(function (p) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(p); }); r.pop(); return r; } return halb(P).concat(halb(P.slice().reverse())); }
    function malen() {
      var s = stand(+uhr.value), schmal = w < 760, az = -0.42, el = 0.68, m = schmal ? w / 38 : Math.min(w / 74, h / 41), cx = w * (schmal ? 0.5 : 0.56), cy = h * (schmal ? 0.5 : 0.53), ca = Math.cos(az), sa = Math.sin(az), se = Math.sin(el), ce = Math.cos(el), tief = Math.max(0, Math.min(1, s[2] / 0.5)), warm = 1 - tief;
      function P(p) { var a = p[0] * ca - p[1] * sa, b = p[0] * sa + p[1] * ca; return [cx + a * m, cy - (b * se + p[2] * ce) * m]; }
      function form(L) { x.beginPath(); L.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); }
      function ton(l) { var A = [104, 122, 141], B = [255, 255 - 16 * warm, 255 - 44 * warm]; return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * l); }).join(',') + ')'; }
      var blick = [sa * ce, -ca * ce, se], boden = ton(0.5 + 0.42 * Math.pow(Math.max(0, s[2]), 0.5)), schat = ton(0.36);
      x.fillStyle = boden; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(18,20,23,.11)'; x.lineWidth = 1; for (var i = -9; i <= 9; i++) { [[[i * 10, -90, 0], [i * 10, 90, 0]], [[-90, i * 10, 0], [90, i * 10, 0]]].forEach(function (l) { var a = P(l[0]), b = P(l[1]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }); }
      if (s[2] > 0.012) { x.fillStyle = schat; x.beginPath(); K.forEach(function (k) { var L = huelle(k.P.map(function (p) { var t = p[2] / s[2]; return [p[0] - s[0] * t, p[1] - s[1] * t]; })); L.forEach(function (p, i) { p = P([p[0], p[1], 0]); x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); }); x.fill('nonzero'); }
      K.slice().sort(function (a, b) { return (b.m[0] * sa + b.m[1] * ca) - (a.m[0] * sa + a.m[1] * ca); }).forEach(function (k) {
        k.F.forEach(function (f, nr) {
          if (mal(f.n, blick) <= 0) return; var l = mal(f.n, s), hell = l > 0 && s[2] > 0, F = f.p.map(P); form(F); x.fillStyle = ton(hell ? 0.52 + 0.46 * Math.pow(l, 0.6) : 0.3 + 0.07 * f.n[2] + 0.04 * f.n[0]); x.fill(); x.strokeStyle = x.fillStyle; x.lineWidth = 0.8; x.stroke();
          if (hell) { x.save(); form(F); x.clip(); x.fillStyle = ton(0.34); K.forEach(function (o) { if (o === k) return; var L = []; o.P.forEach(function (p) { var t = mal(minus(p, f.p[0]), f.n) / l; if (t > 0) L.push(P([p[0] - s[0] * t, p[1] - s[1] * t, p[2] - s[2] * t])); }); if (L.length > 2) { form(huelle(L)); x.fill(); } }); x.restore(); }
          if (k === ich && nr === 0) { var a = f.p[0], b = f.p[1], e = function (u, z) { return P([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z]); }, an = trifft(+uhr.value); [[0.06, 0.33], [0.36, 0.64], [0.67, 0.94]].forEach(function (u) { form([e(u[0], 0.15), e(u[1], 0.15), e(u[1], 2.7), e(u[0], 2.7)]); x.fillStyle = an ? '#ffb52e' : '#39424c'; x.fill(); }); }
        });
      });
      var n0 = P([0, 0, 0]);
    }
    function de(t) { var a = Math.floor(t), b = Math.round((t - a) * 60); if (b === 60) { a++; b = 0; } return a + ':' + (b < 10 ? '0' : '') + b; }
    function tag() { var t = 3, a = 0, b = 0; for (; t < 23; t += 1 / 60) if (stand(t)[2] > 0.015) { a = a || t; b = t; } uhr.min = (Math.ceil(a * 20) / 20).toFixed(2); uhr.max = (Math.floor(b * 20) / 20).toFixed(2); }
    function neu() { uhr.style.setProperty('--voll', (uhr.value - uhr.min) / (uhr.max - uhr.min) * 100 + '%'); dreh.style.setProperty('--voll', (+dreh.value + 135) / 2.7 + '%'); q('[data-uhr]').textContent = de(+uhr.value); uhr.setAttribute('aria-valuetext', de(+uhr.value) + ' Uhr'); malen(); }
    function rechnen() { aufstellen(); var N = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden'], g = +dreh.value + 180, t, L = [], n = 0; q('[data-richtung]').textContent = N[Math.round(g / 45) % 8]; for (t = 3; t < 23; t += 1 / 12) if (trifft(t)) { n++; if (L.length && t - L[L.length - 1][1] < 0.1) L[L.length - 1][1] = t; else L.push([t, t]); } L = L.filter(function (a) { return a[1] - a[0] > 0.2; }); var min = n * 5; q('[data-dauer]').textContent = min < 15 ? 'Keine Sonne' : Math.floor(min / 60) + ' h ' + (min % 60 < 10 ? '0' : '') + min % 60 + ' min'; q('[data-von]').textContent = L.length ? 'von ' + L.map(function (a) { return de(a[0]) + ' bis ' + de(a[1]); }).join(' und ') + ' Uhr' : 'Drehen Sie das Haus.'; neu(); }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function halt() { if (laeuft) cancelAnimationFrame(laeuft); laeuft = null; }
    mass(); tag(); rechnen(); window.addEventListener('resize', function () { mass(); malen(); }); uhr.addEventListener('input', function () { halt(); neu(); }); dreh.addEventListener('input', function () { halt(); rechnen(); }); wahl(box, 'tag', function (v) { halt(); dekl = +v; var u = +uhr.value; tag(); uhr.value = Math.min(uhr.max, Math.max(uhr.min, u)); rechnen(); }); if (RUHIG) return;
    new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); var a = +uhr.min + 0.6, b = 16.4, t0 = performance.now(); (function lauf(t) { var p = Math.min(1, Math.max(0, (t - t0) / 6500)); uhr.value = a + (b - a) * (p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); neu(); laeuft = p < 1 ? requestAnimationFrame(lauf) : null; })(t0); }, { threshold: 0.45 }).observe(box);
  }

  /* Honorar: Beispielsatz 13,3 % bei 300.000 Euro, sinkt mit den Baukosten. Anteile der Phasen nach HOAI */
  function honorar() {
    var box = document.querySelector('[data-honorar]');
    if (!box) return;
    var r = box.querySelector('input'), P = Array.prototype.slice.call(box.querySelectorAll('[data-phase]')), bis = 9;
    function rechnen() { var k = r.value * 1000, satz = 13.3 * Math.pow(k / 300000, -0.2), teil = 0; P.forEach(function (p, i) { var an = i < bis; p.classList.toggle('ist-aus', !an); if (an) teil += parseFloat(p.style.getPropertyValue('--p')); }); r.style.setProperty('--voll', (r.value - 100) / 8 + '%'); box.querySelector('[data-kosten]').textContent = k.toLocaleString('de-DE') + ' €'; box.querySelector('[data-euro]').textContent = (Math.round(k * satz / 100 * teil / 100 / 100) * 100).toLocaleString('de-DE') + ' €'; box.querySelector('[data-satz]').textContent = 'Richtwert netto. ' + (teil === 100 ? 'Alle neun Phasen.' : teil + ' % des vollen Honorars.'); }
    r.addEventListener('input', rechnen); wahl(box, 'bis', function (v) { bis = +v; rechnen(); }); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  sonne();
  honorar();
})();
