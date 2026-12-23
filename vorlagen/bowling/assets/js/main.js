/* Vorlage "Bowling" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Probewurf und Preis.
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
  var ZEITEN = [[13, 22], null, [15, 23], [15, 23], [15, 23], [15, 24], [13, 24]];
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

  /* Probewurf: von oben gerechnet (Kugel und Pins als Kreise), schraeg von hinten gezeichnet */
  function wurf() {
    var box = document.querySelector('[data-wurf]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), w = 0, h = 0, H = 0, f = 0, cx = 0, sicht = false, laeuft = false, vor = 0, T = 0, zustand = 'zielen', kugel = null, pins = [], wuerfe = 0, warten = 0, gesamt = 0;
    var B = 0.53, L = 5.7, PR = 0.06, KR = 0.108, stand = box.querySelector('[data-stand]'), spruch = box.querySelector('[data-spruch]'), los = box.querySelector('[data-los]');
    function aufstellen() { pins = []; for (var z = 0; z < 4; z++) for (var i = 0; i <= z; i++) pins.push({ x: (i - z / 2) * 0.305, z: L + z * 0.264, vx: 0, vz: 0, um: 0, ri: 0, lag: false }); wuerfe = 0; }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); cx = w / 2; H = h * (w < 760 ? 0.3 : 0.24); f = Math.max(h * 1.4, w * 0.62); }
    function P(px, y, z) { var t = z + 1.9, k = f / t; return [cx + px * k * 1.18, H + (0.95 - y) * k, k]; }
    function poly(a, farbe) { x.fillStyle = farbe; x.beginPath(); a.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fill(); }
    function boden() {
      x.fillStyle = '#0b1d1e'; x.fillRect(0, 0, w, h); var E = L + 1.5, g, i, a, b;
      poly([P(-7, 0, -1.2), P(7, 0, -1.2), P(7, 0, E), P(-7, 0, E)], '#0f2c2d');
      [-2, 2].forEach(function (s) { var m = s * 0.9; g = x.createLinearGradient(0, P(0, 0, E)[1], 0, h); g.addColorStop(0, '#3a2513'); g.addColorStop(1, '#7a4d24'); poly([P(m - B, 0, -1.2), P(m + B, 0, -1.2), P(m + B, 0, E), P(m - B, 0, E)], g); });
      poly([P(-B - 0.26, -0.04, -1.2), P(B + 0.26, -0.04, -1.2), P(B + 0.26, -0.04, E), P(-B - 0.26, -0.04, E)], '#071415');
      for (i = 0; i < 20; i++) { a = -B + i * B / 10; b = a + B / 10; g = x.createLinearGradient(0, P(0, 0, E)[1], 0, h); var n = (i * 37 % 11) / 11; g.addColorStop(0, 'rgb(' + [150 + n * 26, 96 + n * 20, 46 + n * 12].map(Math.round) + ')'); g.addColorStop(0.35, 'rgb(' + [206 + n * 24, 142 + n * 22, 78 + n * 16].map(Math.round) + ')'); g.addColorStop(1, 'rgb(' + [176 + n * 26, 112 + n * 20, 56 + n * 14].map(Math.round) + ')'); poly([P(a, 0, -1.2), P(b + 0.002, 0, -1.2), P(b + 0.002, 0, E), P(a, 0, E)], g); }
      for (i = -3; i <= 3; i++) { var q = P(i * 0.14, 0, 2.7 - Math.abs(i) * 0.24), r = q[2] * 0.03; poly([[q[0], q[1] - r * 1.7], [q[0] - r, q[1] + r], [q[0] + r, q[1] + r]], '#7c1512'); }
      var u = P(0, 0, E)[1], o = P(0, 0.62, E)[1]; x.fillStyle = '#040a0b'; x.fillRect(0, o, w, u - o); g = x.createLinearGradient(0, 0, 0, o); g.addColorStop(0, '#0b6a6c'); g.addColorStop(1, '#0f7f80'); x.fillStyle = g; x.fillRect(0, 0, w, o);
    }
    function pin(p, spiegel) {
      var q = P(p.x, 0, p.z), s = q[2] * 0.4; if (p.weg) return; x.save(); x.translate(q[0], q[1]); if (spiegel) { x.globalAlpha = 0.2 * (1 - p.um); x.scale(1, -0.8); } x.rotate(p.ri * p.um * 1.5); x.scale(s, s * (1 - 0.25 * p.um * Math.abs(Math.cos(p.ri))));
      var g = x.createLinearGradient(-0.16, 0, 0.16, 0); g.addColorStop(0, '#9fb0b2'); g.addColorStop(0.3, '#ffffff'); g.addColorStop(0.62, '#e9eeee'); g.addColorStop(1, '#7f9294'); x.fillStyle = g; x.beginPath(); x.moveTo(-0.07, 0); x.bezierCurveTo(-0.15, -0.16, -0.17, -0.34, -0.11, -0.52); x.bezierCurveTo(-0.07, -0.64, -0.06, -0.68, -0.07, -0.78); x.bezierCurveTo(-0.11, -0.94, -0.06, -1, 0, -1); x.bezierCurveTo(0.06, -1, 0.11, -0.94, 0.07, -0.78); x.bezierCurveTo(0.06, -0.68, 0.07, -0.64, 0.11, -0.52); x.bezierCurveTo(0.17, -0.34, 0.15, -0.16, 0.07, 0); x.closePath(); x.fill(); x.fillStyle = '#d8271f'; x.fillRect(-0.064, -0.735, 0.128, 0.03); x.fillRect(-0.066, -0.685, 0.132, 0.03); x.restore();
    }
    function ball(k) { var q = P(k.x, 0, k.z), r = q[2] * KR * 1.05, y = q[1] - r + (k.rinne ? r * 0.5 : 0), g; x.fillStyle = 'rgba(20,8,0,.35)'; x.beginPath(); x.ellipse(q[0], q[1], r, r * 0.26, 0, 0, 6.2832); x.fill(); g = x.createRadialGradient(q[0] - r * 0.36, y - r * 0.42, r * 0.06, q[0], y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.14, '#f2736d'); g.addColorStop(0.5, '#d42a24'); g.addColorStop(1, '#5e0906'); x.fillStyle = g; x.beginPath(); x.arc(q[0], y, r, 0, 6.2832); x.fill(); x.fillStyle = '#2a0302'; [0, 0.55, 2.4].forEach(function (d) { var a = -k.roll + d, s = Math.sin(a), co = Math.cos(a); if (co > 0.1) { x.beginPath(); x.ellipse(q[0] + (d === 0.55 ? 0.26 : d ? 0.1 : -0.06) * r, y - s * r * 0.8, r * 0.1, r * 0.1 * co, 0, 0, 6.2832); x.fill(); } }); }
    function pfeil() { var a = winkel(), i; x.strokeStyle = '#fff'; x.lineCap = 'round'; for (i = 0; i < 8; i++) { var z = 1 + i * 0.42, z2 = z + 0.26, p = P(Math.tan(a) * z, 0.01, z), q = P(Math.tan(a) * z2, 0.01, z2); x.globalAlpha = 0.95 - i * 0.09; x.lineWidth = Math.max(2, p[2] * 0.018); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); } x.globalAlpha = 1; }
    function Z0() { return w < 760 ? 0.85 : 0.35; }
    function winkel() { return Math.sin(T * 1.7) * 0.085; }
    function malen() { boden(); var a = pins.slice().sort(function (p, q) { return q.z - p.z; }), k = kugel || { x: 0, z: Z0(), roll: 0 }, da = false; a.forEach(function (p) { pin(p, true); }); if (zustand === 'zielen') pfeil(); a.forEach(function (p) { if (!da && k.z > p.z) { da = true; if (k.z < L + 1.4) ball(k); } pin(p, false); }); if (!da) ball(k); }
    function stoss(a, b, ma, mb, R) { var dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= R || d === 0) return false; dx /= d; dz /= d; var rel = (a.vx - b.vx) * dx + (a.vz - b.vz) * dz; if (rel <= 0) return false; var i = 1.72 * rel / (1 / ma + 1 / mb); a.vx -= i / ma * dx; a.vz -= i / ma * dz; b.vx += i / mb * dx; b.vz += i / mb * dz; return true; }
    function rechnen(dt) {
      var n = 4, s; for (s = 0; s < n; s++) { var t = dt / n, k = kugel; if (k) { k.x += k.vx * t; k.z += k.vz * t; k.roll += k.vz * t / KR * 0.35; if (!k.rinne && Math.abs(k.x) > B && k.z < L - 0.3) { k.rinne = true; k.x = (k.x > 0 ? 1 : -1) * (B + 0.13); k.vx = 0; } if (!k.rinne) pins.forEach(function (p) { if (!p.weg && !p.lag && stoss(k, p, 6.5, 1.5, PR + KR)) fallen(p); }); }
        pins.forEach(function (p, i) { if (p.weg) return; p.x += p.vx * t; p.z += p.vz * t; p.vx *= 1 - 1.5 * t; p.vz *= 1 - 1.5 * t; if (p.lag) p.um = Math.min(1, p.um + t * 3.4); if (Math.abs(p.vx) + Math.abs(p.vz) > 0.25) pins.forEach(function (q, j) { if (i !== j && !q.weg && !q.lag && stoss(p, q, 1.5, 1.5, PR * 2 + (p.lag ? 0.07 : 0))) fallen(q); }); }); }
    }
    function fallen(p) { p.lag = true; p.ri = p.vx >= 0 ? 1 : -1; }
    function schluss() {
      var n = pins.filter(function (p) { return p.lag; }).length, voll = n === 10; wuerfe++; stand.textContent = n; spruch.textContent = voll ? (wuerfe === 1 ? 'Strike! Alle zehn im ersten Wurf.' : 'Spare! Der zweite Wurf hat aufgeräumt.') : kugel.rinne ? 'Rinne. Passiert auch Profis.' : wuerfe === 1 ? (10 - n === 1 ? 'Einer steht noch.' : (10 - n) + ' stehen noch. Zweiter Wurf.') : n + ' von zehn. Noch eine Runde?'; kugel = null;
      if (voll || wuerfe === 2) { aufstellen(); if (voll) box.classList.add('strike'); } else pins.forEach(function (p) { if (p.lag) p.weg = true; }); zustand = 'zielen'; los.disabled = false;
    }
    function werfen() { if (zustand !== 'zielen') return; if (wuerfe === 0) stand.textContent = '0'; box.classList.remove('strike'); var a = winkel(); kugel = { x: 0, z: Z0(), vx: Math.sin(a) * 6.4, vz: Math.cos(a) * 6.4, roll: 0 }; zustand = 'rollt'; warten = 0; spruch.textContent = 'Sie rollt.'; los.disabled = true; if (RUHIG) { for (var i = 0; i < 180; i++) rechnen(1 / 60); schluss(); malen(); } }
    function schritt(t) { if (!sicht) { laeuft = false; return; } var dt = Math.min(0.034, (t - vor) / 1000); vor = t; if (zustand === 'zielen') T += dt; else { rechnen(dt); if (kugel.z > L + 1.4) { warten += dt; if (warten > 1.5) schluss(); } } malen(); requestAnimationFrame(schritt); }
    los.addEventListener('click', werfen); c.addEventListener('click', werfen); aufstellen(); mass(); T = 0.09; malen(); if (document.fonts) document.fonts.ready.then(malen); window.addEventListener('resize', function () { mass(); malen(); }); if (RUHIG) return;
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(schritt); } }).observe(box);
  }

  /* Preise je Bahn und Stunde stehen an den Knoepfen (data-wert), Leihschuhe hier */
  var SCHUHE = 2.5, JE_BAHN = 8;
  function preise() {
    var box = document.querySelector('[data-preise]');
    if (!box) return;
    var r = box.querySelector('input'), tag = 24, std = 2, schuhe = 1, q = function (n) { return box.querySelector(n); }, E = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    function rechnen() { var p = +r.value, b = Math.ceil(p / JE_BAHN), g = b * tag * std + p * schuhe * SCHUHE; r.style.setProperty('--voll', (p - 1) / 23 * 100 + '%'); q('[data-leute]').textContent = p; q('[data-gesamt]').textContent = g.toLocaleString('de-DE', g % 1 ? E : {}) + ' €'; q('[data-aus]').textContent = (b === 1 ? 'eine Bahn' : b + ' Bahnen') + ', ' + (std === 1 ? 'eine Stunde' : std + ' Stunden') + (schuhe ? ', Schuhe für alle' : ''); q('[data-kopf]').textContent = (g / p).toLocaleString('de-DE', E) + ' €'; q('[data-weiter]').dataset.setze = 'Personen=' + p + '|Dauer=' + std + (std === 1 ? ' Stunde' : ' Stunden'); }
    wahl(box, 'tag', function (v) { tag = +v; rechnen(); }); wahl(box, 'std', function (v) { std = +v; rechnen(); }); wahl(box, 'schuhe', function (v) { schuhe = +v; rechnen(); }); r.addEventListener('input', rechnen); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  wurf();
  preise();
})();
