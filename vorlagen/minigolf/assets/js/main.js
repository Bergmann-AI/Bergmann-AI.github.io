/* Vorlage "Minigolf" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, spielbare Bahnen.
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
  var ZEITEN = [[11, 20], null, [14, 20], [14, 20], [14, 20], [14, 21], [11, 21]];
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

  /* Minigolf: Bahnen als Vielecke in eigenen Einheiten (100 lang), am Handy um 90 Grad gedreht. */
  function bahn() {
    var box = document.querySelector('[data-bahn]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), zahl = box.querySelector('[data-schlag]'), text = box.querySelector('[data-text]'), W, H, d, S, X0, Y0, hoch, grund, art = 'winkel', b, n = 0, zug = null, drin = 0, t = 0, sicht = false, an = false, letzt = 0, muehle = 0.5, funken = [], spur = [], R = 1.5, LR = 2.7;
    var B = { winkel: { rand: [[2, 26], [2, 44], [82, 44], [98, 28], [98, 2], [80, 2], [80, 26]], start: [9, 35], loch: [89, 9], par: 'Über die Schräge spielen, dann reicht ein Schlag.' }, muehle: { rand: [[2, 9], [2, 37], [98, 37], [98, 9]], start: [9, 23], loch: [87, 23], muehle: [52, 23], w: [[[48, 9], [48, 18.6]], [[48, 27.4], [48, 37]], [[57, 9], [57, 18.6]], [[57, 27.4], [57, 37]], [[48, 18.6], [57, 18.6]], [[48, 27.4], [57, 27.4]]], par: 'Warten, bis der Flügel vorbei ist.' }, slalom: { rand: [[2, 5], [2, 41], [98, 41], [98, 5]], start: [9, 23], loch: [90, 12], w: [[[28, 5], [28, 26]], [[46, 41], [46, 20]], [[64, 5], [64, 26]]], stift: [[80, 30], [80, 20]], par: 'Die Banden sind Ihre Freunde.' } };
    function h(i) { var q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); }
    function pt(p) { return hoch ? [X0 + (p[1]) * S, Y0 + (100 - p[0]) * S] : [X0 + p[0] * S, Y0 + p[1] * S]; }
    function rueck(X, Y) { return hoch ? [100 - (Y - Y0) / S, (X - X0) / S] : [(X - X0) / S, (Y - Y0) / S]; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; hoch = W < 760; var o = hoch ? 176 : 172, u = hoch ? 206 : 150; S = hoch ? Math.min((W - 28) / 46, (H - o - u) / 100) : Math.min((W - 120) / 100, (H - o - u) / 46); X0 = hoch ? (W - 46 * S) / 2 : (W - 100 * S) / 2; Y0 = o + (H - o - u - (hoch ? 100 : 46) * S) / 2; malegrund(); }
    function malegrund() {
      grund = document.createElement('canvas'); grund.width = W * d; grund.height = H * d; var g = grund.getContext('2d'), i, q = B[art]; g.scale(d, d); g.fillStyle = '#1d5b2c'; g.fillRect(0, 0, W, H); for (i = 0; i < W * H / 34; i++) { var a = h(i) * W, e = h(i + 0.37) * H, l = 3 + h(i + 0.7) * 6; g.strokeStyle = ['rgba(14,58,26,.6)', 'rgba(64,140,70,.5)', 'rgba(110,170,80,.28)', 'rgba(24,84,40,.6)'][i % 4]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(a, e); g.lineTo(a + (h(i + 0.9) - 0.5) * 4, e - l); g.stroke(); }
      function weg() { g.beginPath(); q.rand.forEach(function (p, j) { var z = pt(p); j ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1]); }); g.closePath(); } g.lineJoin = 'round'; weg(); g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26 * d; g.shadowOffsetY = 12 * d; g.strokeStyle = '#8c8f88'; g.lineWidth = S * 8; g.stroke(); g.restore(); g.strokeStyle = '#b9bcb4'; g.lineWidth = S * 7.4; g.stroke(); for (i = 0; i < 2600; i++) { var r = q.rand, j = Math.floor(h(i) * r.length), p1 = r[j], p2 = r[(j + 1) % r.length], u = h(i + 0.3), z = pt([p1[0] + (p2[0] - p1[0]) * u + (h(i + 0.5) - 0.5) * 7, p1[1] + (p2[1] - p1[1]) * u + (h(i + 0.8) - 0.5) * 7]); g.fillStyle = h(i + 0.2) > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(40,44,38,.16)'; g.fillRect(z[0], z[1], 1.6, 1.6); }
      weg(); g.strokeStyle = '#7d2f1b'; g.lineWidth = S * 3; g.stroke(); g.strokeStyle = '#c25634'; g.lineWidth = S * 2.3; g.stroke(); g.save(); weg(); g.clip(); g.fillStyle = '#2fcf49'; g.fillRect(0, 0, W, H); for (i = 0; i < W * H / 12; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,70,20,.10)'; g.fillRect(h(i + 0.11) * W, h(i + 0.55) * H, 1.4, 1.4); } weg(); g.shadowColor = 'rgba(0,40,10,.75)'; g.shadowBlur = 9 * d; g.shadowOffsetX = 3 * d; g.shadowOffsetY = 6 * d; g.strokeStyle = '#c25634'; g.lineWidth = S * 1.1; g.stroke(); g.restore();
      var s = pt(q.start); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1.5, S * 0.3); g.beginPath(); g.arc(s[0], s[1], S * 3.6, 0, 7); g.stroke(); (q.w || []).forEach(function (w) { var a = pt(w[0]), e = pt(w[1]); g.save(); g.shadowColor = 'rgba(0,40,10,.6)'; g.shadowBlur = 8 * d; g.shadowOffsetX = 3 * d; g.shadowOffsetY = 6 * d; g.lineCap = 'butt'; g.strokeStyle = '#7d2f1b'; g.lineWidth = S * 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.stroke(); g.restore(); g.strokeStyle = '#d06541'; g.lineWidth = S * 1.3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.stroke(); }); (q.stift || []).forEach(function (p) { var a = pt(p); g.save(); g.shadowColor = 'rgba(0,40,10,.6)'; g.shadowBlur = 8 * d; g.shadowOffsetX = 4 * d; g.shadowOffsetY = 7 * d; g.fillStyle = '#c25634'; g.beginPath(); g.arc(a[0], a[1], S * 1.9, 0, 7); g.fill(); g.restore(); g.fillStyle = '#e88964'; g.beginPath(); g.arc(a[0] - S * 0.4, a[1] - S * 0.4, S * 1.1, 0, 7); g.fill(); });
      var o = pt(q.loch); g.fillStyle = '#9fa49b'; g.beginPath(); g.arc(o[0], o[1], S * (LR + 0.45), 0, 7); g.fill(); var v = g.createRadialGradient(o[0], o[1] + S * 0.9, S * 0.4, o[0], o[1], S * LR); v.addColorStop(0, '#1d211c'); v.addColorStop(1, '#050705'); g.fillStyle = v; g.beginPath(); g.arc(o[0], o[1], S * LR, 0, 7); g.fill();
    }
    function malen() {
      var q = B[art], p, i; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(grund, 0, 0); x.setTransform(d, 0, 0, d, 0, 0); if (!b) return; p = pt([b.x, b.y]); var r = S * R * (1 - drin * 0.4);
      if (zug) { var dx = zug.sx - zug.x, dy = zug.sy - zug.y, l = Math.min(150, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), k = l / 150; if (l > 8) { for (i = 1; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,' + (1 - i / 13) * 0.9 + ')'; x.beginPath(); x.arc(p[0] + Math.cos(a) * i * (6 + k * S * 2.1), p[1] + Math.sin(a) * i * (6 + k * S * 2.1), Math.max(1.6, 4.4 - i * 0.26), 0, 7); x.fill(); } x.save(); x.translate(p[0] - Math.cos(a) * (r + 10 + l * 0.5), p[1] - Math.sin(a) * (r + 10 + l * 0.5)); x.rotate(a); x.shadowColor = 'rgba(0,30,10,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 8; x.fillStyle = '#d9dedb'; x.beginPath(); x.roundRect ? x.roundRect(-9, -S * 3.6, 13, S * 7.2, 4) : x.rect(-9, -S * 3.6, 13, S * 7.2); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#aab2ad'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-4, 0); x.lineTo(-Math.max(120, S * 14), -S * 4); x.stroke(); x.restore(); } }
      spur.forEach(function (s, i) { var z = pt(s); x.fillStyle = 'rgba(255,255,255,' + i / spur.length * 0.2 + ')'; x.beginPath(); x.arc(z[0], z[1], r * 0.5 * i / spur.length, 0, 7); x.fill(); });
      if (drin < 1) { x.fillStyle = 'rgba(0,40,12,' + 0.45 * (1 - drin) + ')'; x.beginPath(); x.ellipse(p[0] + r * 0.45, p[1] + r * 0.62, r * 1.02, r * 0.85, 0.5, 0, 7); x.fill(); var g = x.createRadialGradient(p[0] - r * 0.38, p[1] - r * 0.42, r * 0.1, p[0], p[1], r); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#aef3ff'); g.addColorStop(0.75, '#21bcd2'); g.addColorStop(1, '#0f7f96'); x.globalAlpha = 1 - Math.max(0, drin - 0.6) * 2.5; x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (q.muehle) { var m = pt(q.muehle), D = S; x.save(); x.translate(m[0], m[1]); x.shadowColor = 'rgba(0,30,10,.55)'; x.shadowBlur = 16; x.shadowOffsetX = 5; x.shadowOffsetY = 12; x.fillStyle = '#f4f1ea'; if (hoch) x.rect(-D * 9.2, -D * 5.2, D * 18.4, D * 10.4); else x.rect(-D * 5.2, -D * 9.2, D * 10.4, D * 18.4); x.beginPath(); x.moveTo(-D * 6, D * 5); x.lineTo(-D * 4.4, -D * 8); x.lineTo(D * 4.4, -D * 8); x.lineTo(D * 6, D * 5); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#a5391c'; x.beginPath(); x.moveTo(-D * 5.6, -D * 7.6); x.lineTo(0, -D * 13); x.lineTo(D * 5.6, -D * 7.6); x.fill(); x.fillStyle = '#173a26'; x.beginPath(); x.arc(0, D * 1.6, D * 2.6, Math.PI, 0); x.lineTo(D * 2.6, D * 5); x.lineTo(-D * 2.6, D * 5); x.fill(); x.translate(0, -D * 5.4); x.rotate(muehle); for (i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.shadowColor = 'rgba(0,30,10,.4)'; x.shadowBlur = 6; x.shadowOffsetY = 5; x.fillStyle = '#fff'; x.fillRect(D * 0.4, -D * 1.35, D * 10.4, D * 2.7); x.shadowColor = 'transparent'; x.strokeStyle = '#c25634'; x.lineWidth = Math.max(1.5, D * 0.32); x.strokeRect(D * 1.4, -D * 1.35, D * 9.4, D * 2.7); for (var j = 1; j < 5; j++) { x.beginPath(); x.moveTo(D * (1.4 + j * 1.9), -D * 1.35); x.lineTo(D * (1.4 + j * 1.9), D * 1.35); x.stroke(); } } x.fillStyle = '#a5391c'; x.beginPath(); x.arc(0, 0, D * 1.1, 0, 7); x.fill(); x.restore(); }
      var o = pt(q.loch), fh = Math.max(74, S * 13), hb = drin ? 14 : 0; x.strokeStyle = 'rgba(0,30,10,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(o[0], o[1]); x.lineTo(o[0] + fh * 0.5, o[1] + fh * 0.2); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(o[0], o[1] - hb); x.lineTo(o[0], o[1] - fh - hb); x.stroke(); var w = Math.sin(t * 3) * 4; x.fillStyle = '#ff5a36'; x.beginPath(); x.moveTo(o[0] + 1, o[1] - fh - hb); x.quadraticCurveTo(o[0] + fh * 0.25, o[1] - fh * 0.98 - hb + w, o[0] + fh * 0.5, o[1] - fh * 0.82 - hb + w * 0.5); x.quadraticCurveTo(o[0] + fh * 0.25, o[1] - fh * 0.76 - hb - w, o[0] + 1, o[1] - fh * 0.64 - hb); x.fill();
      funken.forEach(function (f) { x.save(); x.translate(f.x, f.y); x.rotate(f.r); x.globalAlpha = Math.min(1, f.l); x.fillStyle = f.f; x.fillRect(-4, -7, 8, 14); x.restore(); });
    }
    function legen() { var q = B[art]; b = { x: q.start[0], y: q.start[1], vx: 0, vy: 0 }; n = 0; drin = 0; zug = null; spur = []; zahl.textContent = '0'; text.textContent = q.par; }
    function wand(p, q, dick) { var ex = q[0] - p[0], ey = q[1] - p[1], l2 = ex * ex + ey * ey, u = Math.max(0, Math.min(1, ((b.x - p[0]) * ex + (b.y - p[1]) * ey) / l2)), nx = b.x - p[0] - ex * u, ny = b.y - p[1] - ey * u, a = Math.hypot(nx, ny), r = R + dick; if (a < r && a > 0.0001) { nx /= a; ny /= a; b.x += nx * (r - a); b.y += ny * (r - a); var v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.78 * v * nx; b.vy -= 1.78 * v * ny; } } }
    function schritt(dt) { var q = B[art], i, r = q.rand; b.x += b.vx * dt; b.y += b.vy * dt; var v = Math.hypot(b.vx, b.vy), br = Math.max(0, v - (11 + v * 0.42) * dt); if (v > 0) { b.vx *= br / v; b.vy *= br / v; } for (i = 0; i < r.length; i++) wand(r[i], r[(i + 1) % r.length], 0.5); (q.w || []).forEach(function (w) { wand(w[0], w[1], 0.9); }); (q.stift || []).forEach(function (s) { wand(s, [s[0] + 0.01, s[1]], 1.9); }); if (q.muehle) { var zu = Math.abs(Math.sin(muehle * 2 + 0)) < 0.34; if (zu && Math.abs(b.y - 23) < 5 && Math.abs(b.x - 47.2) < R + 0.6 && b.vx > 0) { b.vx *= -0.6; b.x = 47.2 - R - 0.7; text.textContent = 'Der Flügel war schneller. Noch mal.'; } }
      var lx = q.loch[0] - b.x, ly = q.loch[1] - b.y, l = Math.hypot(lx, ly); v = Math.hypot(b.vx, b.vy); if (l < LR && v < 62) { drin = 0.01; b.vx = b.vy = 0; b.lx = b.x; b.ly = b.y; fertig(); } else if (l < LR + 0.8 && v < 90) { b.vx += lx / l * 40 * dt; b.vy += ly / l * 40 * dt; } }
    function fertig() { text.textContent = n === 1 ? 'Ass! An der Kasse sagen, dann geht der erste Kaffee auf uns.' : n < 4 ? 'Eingelocht. ' + n + ' Schläge, damit kann man sich sehen lassen.' : 'Drin ist drin. Ab dem siebten Schlag zählt bei uns keiner mehr.'; var o = pt(B[art].loch); for (var i = 0; i < 46; i++) funken.push({ x: o[0], y: o[1] - 20, vx: (Math.random() - 0.5) * 460, vy: -160 - Math.random() * 420, r: Math.random() * 6, l: 1.7, f: ['#ff5a36', '#fff', '#21bcd2', '#ffd23a'][i % 4] }); setTimeout(function () { legen(); if (n === 0) text.textContent = 'Noch ein Versuch oder die nächste Bahn.'; }, 3400); }
    function lauf(z) { if (!sicht) { an = false; return; } var dt = Math.min(0.033, (z - letzt) / 1000); letzt = z; t += dt; muehle += dt * 0.95; var geht = Math.hypot(b.vx, b.vy) > 0.4; if (drin) { drin = Math.min(1, drin + dt * 4); var o = B[art].loch; b.x += (o[0] - b.x) * Math.min(1, dt * 16); b.y += (o[1] - b.y) * Math.min(1, dt * 16); } else if (geht) for (var i = 0; i < 8 && !drin; i++) schritt(dt / 8); else b.vx = b.vy = 0; if (geht && !drin) { spur.push([b.x, b.y]); if (spur.length > 16) spur.shift(); } else if (spur.length) spur.shift(); funken = funken.filter(function (f) { f.l -= dt; f.vy += 900 * dt; f.vx *= 0.985; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 6; return f.l > 0; }); malen(); requestAnimationFrame(lauf); }
    function ort(e) { var r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function nah(p) { var a = pt([b.x, b.y]); return !drin && Math.hypot(b.vx, b.vy) < 0.5 && Math.hypot(p[0] - a[0], p[1] - a[1]) < 84; }
    wahl(box.querySelector('[data-wahl=bahn]'), 'bahn', function (k) { art = k; malegrund(); legen(); malen(); });
    mass(); legen(); text.textContent = 'Ball nach hinten ziehen, zielen, loslassen.'; if (RUHIG) { var p0 = pt([b.x, b.y]); zug = { sx: p0[0], sy: p0[1], x: p0[0] - (hoch ? 6 : 96), y: p0[1] + (hoch ? 80 : 4) }; } malen(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); malen(); } }); if (RUHIG) return;
    c.addEventListener('touchstart', function (e) { var r = box.getBoundingClientRect(), f = e.touches[0]; if (nah([f.clientX - r.left, f.clientY - r.top])) e.preventDefault(); }, { passive: false });
    c.addEventListener('pointerdown', function (e) { var p = ort(e); if (!nah(p)) return; zug = { sx: p[0], sy: p[1], x: p[0], y: p[1] }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', function (e) { var p = ort(e); if (zug) { zug.x = p[0]; zug.y = p[1]; } else c.style.cursor = nah(p) ? 'grab' : ''; });
    c.addEventListener('pointerup', function () { if (!zug) return; var dx = zug.sx - zug.x, dy = zug.sy - zug.y, l = Math.hypot(dx, dy); zug = null; if (l < 9) return; var k = Math.min(150, l) / 150 * 128 / l; if (hoch) { b.vx = -dy * k; b.vy = dx * k; } else { b.vx = dx * k; b.vy = dy * k; } n++; zahl.textContent = n; text.textContent = n === 1 ? 'Erster Schlag.' : n + ' Schläge bisher.'; }); c.addEventListener('pointercancel', function () { zug = null; });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.1 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  bahn();
})();
