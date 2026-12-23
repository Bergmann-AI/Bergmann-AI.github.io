/* Vorlage "Schädlingsbekämpfung" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Küche mit Taschenlampe.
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
  var ZEITEN = [null, [7, 19], [7, 19], [7, 19], [7, 19], [7, 19], [8, 16]];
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

  /* Kueche bei Nacht: Der Lichtkegel ist ein Verlauf, die Tiere laufen auf einer Leinwand darunter. Schaben und Maeuse fliehen,
     Ameisen halten ihre Strasse und suchen neu, wenn man sie stoert, Wespen kreisen um das Licht. */
  function nacht() {
    var box = document.querySelector('[data-nacht]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), D = JSON.parse(box.dataset.tiere), weiter = box.querySelector('[data-nweiter]'), W, H, d, R, art = 'schabe', T = [], L = { x: 0, y: 0, zx: 0, zy: 0 }, hand = 0, sicht = false, an = false, letzt = 0;
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); R = Math.min(W, H) * (W < 760 ? 0.36 : 0.31); }
    function pfad(u) { return [W * (W < 760 ? 1.05 : 1.03) - W * (W < 760 ? 0.9 : 0.55) * u, H * (0.2 + 0.34 * u) + Math.sin(u * 9) * H * 0.045 + Math.sin(u * 23) * 9]; }
    function saat() { T = []; var n = { schabe: W < 760 ? 34 : 80, ameise: W < 760 ? 34 : 62, wespe: W < 760 ? 6 : 9, maus: W < 760 ? 4 : 7 }[art], i, a; for (i = 0; i < n; i++) { a = Math.random() * 6.28; T.push({ x: Math.random() * W, y: H * (art === 'maus' ? 0.5 : 0.08) + Math.random() * H * (art === 'maus' ? 0.4 : 0.84), a: a, v: 0, s: (0.8 + Math.random() * 0.45) * (art === 'ameise' ? 1.35 : art === 'wespe' ? 1.5 : 1), z: 0, p: Math.random() * 9, u: i / n, o: Math.random() * 14 - 7, w: Math.random() * 6 }); } }
    function beine(n, l, b, p, dick) { x.lineWidth = dick; x.beginPath(); for (var i = 0; i < n; i++) { var q = (i - (n - 1) / 2) * l, s = Math.sin(p + i * 2.1) * l * 0.4; [-1, 1].forEach(function (e) { var w = e * s + (i - (n - 1) / 2) * l * 0.55; x.moveTo(q, 0); x.lineTo(q + w * 0.5, e * b * 0.62); x.lineTo(q + w, e * b); }); } x.stroke(); }
    function male(t) {
      x.save(); x.translate(t.x, t.y); x.rotate(t.a); x.scale(t.s, t.s); x.lineCap = 'round'; x.lineJoin = 'round';
      if (art === 'schabe') { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(-1, 5, 17, 8, 0, 0, 7); x.fill(); x.strokeStyle = '#2a1206'; beine(3, 9, 15, t.p, 1.500); x.lineWidth = 0.9; x.beginPath(); x.moveTo(14, -2); x.quadraticCurveTo(26, -9 + Math.sin(t.p * 0.4) * 3, 36, -8); x.moveTo(14, 2); x.quadraticCurveTo(26, 9 + Math.cos(t.p * 0.5) * 3, 36, 8); x.stroke(); var g = x.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, '#6e3312'); g.addColorStop(0.4, '#a9562a'); g.addColorStop(1, '#4a1d08'); x.fillStyle = g; x.beginPath(); x.ellipse(-3, 0, 15, 6.600, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(40,14,4,.8)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(7, 0); x.lineTo(-17, 0); x.stroke(); x.fillStyle = '#54230d'; x.beginPath(); x.ellipse(9, 0, 4.600, 5.800, 0, 0, 7); x.fill(); x.fillStyle = '#2a1005'; x.beginPath(); x.ellipse(14, 0, 2.400, 3, 0, 0, 7); x.fill(); }
      if (art === 'ameise') { x.strokeStyle = '#120a05'; beine(3, 2.400, 7, t.p, 0.9); x.fillStyle = '#1a0e07'; x.beginPath(); x.ellipse(-6, 0, 4.200, 2.900, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, 0, 2.600, 1.600, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(5, 0, 2.600, 2.200, 0, 0, 7); x.fill(); x.lineWidth = 0.7; x.beginPath(); x.moveTo(7, -1); x.lineTo(10, -4); x.lineTo(13, -4); x.moveTo(7, 1); x.lineTo(10, 4); x.lineTo(13, 4); x.stroke(); }
      if (art === 'wespe') { x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(-20, 34, 16, 5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,240,210,.34)'; [-1, 1].forEach(function (e) { for (var k = 0; k < 3; k++) { x.save(); x.rotate(e * (1.25 + k * 0.28 + Math.sin(t.p * 3) * 0.1)); x.beginPath(); x.ellipse(15, 0, 16, 4.500, 0, 0, 7); x.fill(); x.restore(); } }); x.save(); x.beginPath(); x.ellipse(-14, 0, 14, 6.500, 0, 0, 7); x.clip(); x.fillStyle = '#ffb515'; x.fillRect(-30, -9, 34, 18); x.fillStyle = '#1a1004'; for (var k = 0; k < 5; k++) { x.beginPath(); x.moveTo(-26 + k * 5.600, -9); x.lineTo(-23.600 + k * 5.600, -9); x.lineTo(-21.500 + k * 5.600, 0); x.lineTo(-23.600 + k * 5.600, 9); x.lineTo(-26 + k * 5.600, 9); x.lineTo(-24.600 + k * 5.600, 0); x.fill(); } x.restore(); x.fillStyle = '#1a1004'; x.beginPath(); x.ellipse(4, 0, 6.500, 5.200, 0, 0, 7); x.fill(); x.fillStyle = '#ffb515'; x.beginPath(); x.ellipse(12, 0, 3.400, 4.400, 0, 0, 7); x.fill(); x.fillStyle = '#1a1004'; x.beginPath(); x.ellipse(12, -3.400, 2.200, 1.700, 0.4, 0, 7); x.ellipse(12, 3.400, 2.200, 1.700, -0.4, 0, 7); x.fill(); x.strokeStyle = '#1a1004'; x.lineWidth = 1.100; x.beginPath(); x.moveTo(14, -2); x.quadraticCurveTo(20, -6, 24, -5); x.moveTo(14, 2); x.quadraticCurveTo(20, 6, 24, 5); x.stroke(); }
      if (art === 'maus') { x.scale(1.5, 1.5); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(-2, 7, 26, 12, 0, 0, 7); x.fill(); x.strokeStyle = '#a7817b'; x.lineWidth = 2.200; x.beginPath(); x.moveTo(-22, 0); x.bezierCurveTo(-36, Math.sin(t.p * 0.5) * 12, -46, -Math.sin(t.p * 0.5) * 12, -60, Math.sin(t.p * 0.5 + 1) * 7); x.stroke(); var m = x.createRadialGradient(-6, -4, 2, -4, 0, 28); m.addColorStop(0, '#8f8378'); m.addColorStop(1, '#4b423a'); x.fillStyle = m; x.beginPath(); x.moveTo(33, 0); x.bezierCurveTo(24, -10, 12, -9, 2, -13); x.bezierCurveTo(-14, -16, -25, -9, -25, 0); x.bezierCurveTo(-25, 9, -14, 16, 2, 13); x.bezierCurveTo(12, 9, 24, 10, 33, 0); x.fill(); x.fillStyle = '#b08d85'; x.strokeStyle = '#4b423a'; x.lineWidth = 1.500; [-1, 1].forEach(function (e) { x.beginPath(); x.ellipse(13, e * 9.500, 5.500, 6, 0, 0, 7); x.fill(); x.stroke(); }); x.fillStyle = '#0c0805'; [-1, 1].forEach(function (e) { x.beginPath(); x.arc(24, e * 4.400, 1.600, 0, 7); x.fill(); }); x.fillStyle = '#c78f88'; x.beginPath(); x.arc(33, 0, 1.800, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 0.5; x.beginPath(); [-1, 1].forEach(function (e) { for (var k = 0; k < 3; k++) { x.moveTo(30, e * 2); x.lineTo(32 + k * 3, e * (11 + k * 2)); } }); x.stroke(); }
      x.restore();
    }
    function schritt(t, dt, z) {
      var dx = t.x - L.x, dy = t.y - L.y, e = Math.hypot(dx, dy) || 1, soll, w, D2;
      if (art === 'ameise') { t.w = Math.max(0, t.w - dt); if (e < R * 0.24 && hand && z - hand < 1500) t.w = 1.6; if (t.w > 0) { t.a += (Math.random() - 0.5) * 9 * dt * 3; t.v = 46; t.x += Math.cos(t.a) * t.v * dt; t.y += Math.sin(t.a) * t.v * dt; t.weg = 1; } else { t.u = (t.u + dt * 0.035 * t.s) % 1; var p = pfad(t.u), q = pfad(t.u + 0.004), zx = p[0], zy = p[1] + t.o; if (t.weg > 0.02) { t.weg *= 1 - dt * 1.6; t.a = Math.atan2(zy - t.y, zx - t.x); t.x += (zx - t.x) * dt * 1.8; t.y += (zy - t.y) * dt * 1.8; } else { t.x = zx; t.y = zy; t.a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.sin(z / 200 + t.w + t.u * 90) * 0.16; } t.v = 40; } t.p += t.v * dt * 0.7; return; }
      if (art === 'wespe') { soll = Math.atan2(-dy, -dx) + (e < R * 0.85 ? 1.9 * (t.o > 0 ? 1 : -1) : 0) + Math.sin(z / 260 + t.p) * 0.9; t.v = 190 * t.s; w = 4.200; t.p += dt * 22; }
      else { t.z = e < R * 1.05 ? t.z + dt : 0; var flucht = t.z > 0.16 + (t.s - 0.8) * 1.5; t.w -= dt; if (flucht) { soll = Math.atan2(dy, dx) + Math.sin(t.p * 0.7 + t.o) * 0.5; t.v += ((art === 'maus' ? 520 : 340) * t.s - t.v) * Math.min(1, dt * 12); w = 12; t.w = 0.4 + Math.random(); } else { if (t.w < 0) { t.ziel = t.w < -0.02 && Math.random() < 0.45 ? 0 : 60 + Math.random() * 60; t.dreh = (Math.random() - 0.5) * 2.4; t.w = 0.5 + Math.random() * 1.6; } soll = t.a + (t.dreh || 0) * 0.6; t.v += ((t.ziel || 0) - t.v) * Math.min(1, dt * 5); w = 3; } t.p += t.v * dt * (art === 'maus' ? 0.1 : 0.28); }
      D2 = Math.atan2(Math.sin(soll - t.a), Math.cos(soll - t.a)); t.a += D2 * Math.min(1, dt * w); t.x += Math.cos(t.a) * t.v * dt; t.y += Math.sin(t.a) * t.v * dt;
      if (art === 'maus' && t.y < H * 0.42) { t.y = H * 0.42; t.a = -t.a; } var r = 60; if (t.x < -r) t.x = W + r; if (t.x > W + r) t.x = -r; if (t.y < -r) t.y = H + r; if (t.y > H + r) t.y = art === 'maus' ? H * 0.5 : -r;
    }
    function licht() { box.style.setProperty('--x', L.x.toFixed(1) + 'px'); box.style.setProperty('--y', L.y.toFixed(1) + 'px'); box.style.setProperty('--r', R.toFixed(0) + 'px'); }
    function bild() { x.clearRect(0, 0, W, H); T.forEach(male); }
    function ruhe() { L.x = W * (W < 760 ? 0.55 : 0.68); L.y = H * (W < 760 ? 0.3 : 0.42); licht(); for (var i = 0; i < 90; i++) T.forEach(function (t) { schritt(t, 0.02, i * 20); }); T.forEach(function (t, i) { if (art !== 'ameise' && i < (art === 'schabe' ? 9 : 3)) { var a = i * 2.4 + 0.5, q = R * (art === 'wespe' ? 0.5 : 0.62 + (i % 3) * 0.13); t.x = L.x + Math.cos(a) * q; t.y = L.y + Math.sin(a) * q; t.a = a + (art === 'wespe' ? 1.7 : 0.2); } }); bild(); }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.04, (t - letzt) / 1000); letzt = t; if (!hand || t - hand > 3500) { var n = Math.floor(t / 2600), O = W < 760 ? [[0.3, 0.22], [0.72, 0.36], [0.55, 0.18], [0.25, 0.4]] : [[0.82, 0.3], [0.62, 0.7], [0.9, 0.62], [0.72, 0.52], [0.88, 0.26]], o = O[n % O.length]; L.zx = W * o[0] + Math.sin(t / 700) * 14; L.zy = H * o[1] + Math.cos(t / 560) * 10; } L.x += (L.zx - L.x) * Math.min(1, dt * (hand && t - hand < 3500 ? 16 : 7)); L.y += (L.zy - L.y) * Math.min(1, dt * (hand && t - hand < 3500 ? 16 : 7)); licht(); T.forEach(function (q) { schritt(q, dt, t); }); bild(); requestAnimationFrame(lauf); }
    function karte() { var v = D[art]; box.querySelector('[data-t]').textContent = v[0]; box.querySelector('[data-x]').textContent = v[1]; box.querySelector('[data-p]').textContent = v[2]; box.querySelector('[data-d]').textContent = v[3]; var n = { schabe: 'Schaben', ameise: 'Ameisen', wespe: 'Wespen', maus: 'Mäuse' }[art]; weiter.dataset.setze = 'Tier=' + n + '|Wo=Küche|Nachricht=' + n + ', ' + v[2] + ' laut Seite.'; }
    wahl(box.querySelector('[data-wahl=tier]'), 'tier', function (k) { art = k; saat(); karte(); if (RUHIG) ruhe(); });
    mass(); saat(); karte(); L.x = L.zx = W * 0.7; L.y = L.zy = H * 0.4; licht(); if (RUHIG) ruhe();
    var bw = W; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); saat(); if (RUHIG) ruhe(); } });
    box.addEventListener('pointermove', function (e) { var b = box.getBoundingClientRect(); hand = performance.now(); L.zx = e.clientX - b.left; L.zy = e.clientY - b.top; if (RUHIG) { L.x = L.zx; L.y = L.zy; licht(); } }); if (RUHIG) return;
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.05 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  nacht();
})();
