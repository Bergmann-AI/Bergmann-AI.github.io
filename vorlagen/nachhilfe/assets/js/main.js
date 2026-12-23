/* Vorlage "Nachhilfe und Lernstudio" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Tafel.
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
  var ZEITEN = [null, [13, 19], [13, 19], [13, 19], [13, 19], [13, 18], [10, 13]];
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

  /* Tafel: Schrift wird Zeile fuer Zeile mit Kreide geschrieben, Koernung wird aus der Schrift herausgekratzt. Am Ende faellt die Muenze. */
  function kreide() {
    var box = document.querySelector('[data-kreide]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), ant = box.querySelector('[data-antwort]'), frage = box.querySelector('[data-frage]'), erkl = box.querySelector('[data-erklaert]'), W, H, d, brett, korn, mal, mx, Z = null, zeit = 0, an = false, sicht = false, letzt = 0, neu = 0, muenze = null, art = 'bruch', schwamm = 0, staub = [];
    var A = { bruch: { f: '1/2 + 1/3 = ?', a: ['2/5', '5/6', '2/6'], r: 1, e: ['Erst gleich große Stücke:', '3/6 + 2/6 = 5/6'], nein: 'So rechnen die meisten.' }, dass: { f: 'Ich glaube, ___ es regnet.', a: ['das', 'dass'], r: 1, e: ['Probe mit „dieses“:', 'Ich glaube, dieses es regnet?', 'Passt nicht, also dass.'] }, since: { f: 'I ___ here since 2020.', a: ['live', 'have lived', 'am living'], r: 1, e: ['since = es hält noch an', 'I have lived here since 2020.'] }, prozent: { f: '100 € + 20 %, dann − 20 % = ?', a: ['100 €', '104 €', '96 €'], r: 2, e: ['100 € + 20 % = 120 €', '120 € − 20 % = 96 €', 'Die 20 % sind jetzt größer.'] } };
    function h(n) { var q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q); }
    function leer(w, k) { var e = document.createElement('canvas'); e.width = w; e.height = k; return e; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; brett = leer(W, H); var b = brett.getContext('2d'), i, g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#24483f'); g.addColorStop(0.5, '#1c3b34'); g.addColorStop(1, '#17322c'); b.fillStyle = g; b.fillRect(0, 0, W, H); b.lineCap = 'round'; for (i = 0; i < 60; i++) { b.strokeStyle = 'rgba(220,236,228,' + (0.008 + h(i) * 0.02) + ')'; b.lineWidth = 40 + h(i + 5) * 90; b.beginPath(); var a = h(i + 1) * W, e = h(i + 2) * H; b.moveTo(a, e); b.quadraticCurveTo(a + 120, e - 90 + h(i + 3) * 60, a + 260 + h(i + 4) * 240, e + 30); b.stroke(); } for (i = 0; i < W * H / 260; i++) { b.fillStyle = 'rgba(235,245,240,' + h(i + 11) * 0.09 + ')'; b.fillRect(h(i * 1.7) * W, h(i * 2.3 + 4) * H, 1.2, 1.2); }
      korn = leer(400, 400); var k = korn.getContext('2d'); for (i = 0; i < 15000; i++) { k.fillStyle = 'rgba(0,0,0,' + (0.25 + h(i) * 0.75) + ')'; k.fillRect(h(i * 3.1 + 1) * 400, h(i * 5.3 + 2) * 400, 0.6 + h(i + 9) * 1.5, 0.6 + h(i + 7) * 1.1); }
      var alt = mal; mal = leer(W * d, H * d); mx = mal.getContext('2d'); if (alt) mx.drawImage(alt, 0, 0); mx.scale(d, d); }
    function feld() { return W < 900 ? { l: 24, b: W - 48, o: 262, g: Math.min(42, W * 0.098) } : { l: W * 0.45, b: W * 0.55 - Math.max(40, W * 0.04), o: H * 0.25, g: Math.min(76, W * 0.047) }; }
    /* Eine Zeile als eigene Leinwand; 1/2 wird als Bruch gesetzt */
    function zeile(txt, g, farbe, strich, maxb) {
      var e = leer(10, 10), y = e.getContext('2d'), teile = txt.split(/(\d+\/\d+)/).filter(Boolean), f = '700 ' + g + 'px "Kalam", cursive', kl = '700 ' + g * 0.8 + 'px "Kalam", cursive', b = 0, bruch = teile.some(function (t) { return /^\d+\/\d+$/.test(t); }), hoch = g * (bruch ? 2.1 : 1.45); y.font = f;
      teile = teile.map(function (t) { var m = /^(\d+)\/(\d+)$/.exec(t), w; if (m) { y.font = kl; w = Math.max(y.measureText(m[1]).width, y.measureText(m[2]).width) + g * 0.24; y.font = f; } else w = y.measureText(t).width; var o = { t: t, m: m, x: b, b: w }; b += w; return o; }); if (b > maxb) return zeile(txt, g * maxb / b * 0.985, farbe, strich, maxb);
      e.width = (b + 20) * d; e.height = hoch * d; y.scale(d, d); y.fillStyle = y.strokeStyle = farbe; y.lineCap = 'round'; y.textBaseline = 'middle'; teile.forEach(function (o) { if (o.m) { y.font = kl; y.textAlign = 'center'; y.fillText(o.m[1], o.x + o.b / 2 + 4, hoch * 0.27); y.fillText(o.m[2], o.x + o.b / 2 + 4, hoch * 0.80); y.lineWidth = g * 0.075; y.beginPath(); y.moveTo(o.x + 5, hoch * 0.505); y.lineTo(o.x + o.b, hoch * 0.485); y.stroke(); y.textAlign = 'left'; } else { y.font = f; y.fillText(o.t, o.x + 4, hoch * 0.54); } });
      if (strich) { y.strokeStyle = '#ff8f7a'; y.lineWidth = g * 0.085; y.beginPath(); if (bruch) { y.moveTo(2, hoch * 0.9); y.lineTo(b + 12, hoch * 0.12); } else { y.moveTo(0, hoch * 0.62); y.quadraticCurveTo(b * 0.5, hoch * 0.36, b + 12, hoch * 0.46); } y.stroke(); } y.globalCompositeOperation = 'destination-out'; y.setTransform(1, 0, 0, 1, 0, 0); y.fillStyle = y.createPattern(korn, 'repeat'); y.fillRect(0, 0, e.width, e.height); return { e: e, b: b + 16, h: hoch };
    }
    function bauen() { var q = A[art], f = feld(), y = f.o, L = [], t0 = 0; function dazu(t, g, fa, st, x0) { var z = zeile(t, g, fa, st, f.b - (x0 || 0)); L.push({ z: z, x: f.l + (x0 || 0), y: y, t: t0, d: Math.max(0.35, z.b / (W < 900 ? 420 : 780)) }); t0 += L[L.length - 1].d + 0.18; y += z.h * (W < 900 ? 0.98 : 1.04); } dazu(q.f, f.g, '#f6f8f2'); if (Z && Z.wahl != null) { var richtig = Z.wahl === q.r; if (!richtig) dazu(q.a[Z.wahl], f.g * 0.8, '#f6f8f2', true, W < 900 ? 0 : f.g * 0.4); q.e.forEach(function (e, i) { dazu(e, f.g * (/[=.?]/.test(e) && i ? 0.86 : 0.66), i === q.e.length - 1 || /\d\/\d/.test(e) ? '#f3ea6d' : '#cfe6ff'); }); } return { L: L, ende: t0, wahl: Z ? Z.wahl : null }; }
    function schreiben(w) { Z = { wahl: w }; Z = bauen(); neu = 0; muenze = null; if (w != null) { Z.L[0].t = -9; var ab = Z.L[1].t; Z.L.forEach(function (l, i) { if (i) l.t -= ab - 0.15; }); Z.ende -= ab - 0.15; } if (RUHIG) { neu = 99; if (w != null) muenze = { x: ziel(), y: H - rand() - 12 - (W < 760 ? 27 : 44), a: 0, liegt: true, r: W < 760 ? 27 : 44 }; malen(); } }
    function rand() { return W < 760 ? 88 : 30; }
    function ziel() { return W < 900 ? W - 64 : W * 0.86; }
    function knoepfe() { var q = A[art]; frage.textContent = 'Aufgabe: ' + q.f; erkl.textContent = ''; ant.innerHTML = ''; q.a.forEach(function (t, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'knopf knopf--neben'; b.textContent = t; b.addEventListener('click', function () { [].forEach.call(ant.children, function (k, j) { k.classList.toggle('richtig', j === q.r); k.classList.toggle('falsch', j === i && i !== q.r); }); erkl.textContent = (i === q.r ? 'Richtig. ' : 'Leider nicht. ') + q.e.join(' '); schreiben(i); }); ant.appendChild(b); }); }
    function malen() {
      x.setTransform(d, 0, 0, d, 0, 0); x.drawImage(brett, 0, 0, W, H); x.drawImage(mal, 0, 0, W, H); if (Z) Z.L.forEach(function (l) { var u = Math.min(1, (neu - l.t) / l.d); if (u <= 0) return; var b = l.z.b * u; x.save(); x.beginPath(); x.rect(l.x - 12, l.y - 10, b + 12, l.z.h + 20); x.clip(); x.drawImage(l.z.e, l.x, l.y, l.z.e.width / d, l.z.e.height / d); x.restore(); if (u < 1) { var yy = l.y + l.z.h * (0.5 + Math.sin(u * 46) * 0.2); x.save(); x.translate(l.x + b, yy); x.rotate(-0.9); x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(0, -6, 52, 12, 4) : x.rect(0, -6, 52, 12); x.fill(); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(4, 1, 46, 4); x.restore(); if (staub.length < 60 && !RUHIG) staub.push({ x: l.x + b, y: yy, v: 10 + Math.random() * 30, s: (Math.random() - 0.5) * 24, l: 1 }); } });
      staub.forEach(function (s) { x.fillStyle = 'rgba(255,255,255,' + s.l * 0.6 + ')'; x.fillRect(s.x, s.y, 1.8, 1.8); });
      var r = rand(), y0 = H - r, g = x.createLinearGradient(0, y0 - 12, 0, y0 + 26); g.addColorStop(0, '#b98d5a'); g.addColorStop(0.3, '#9a6f41'); g.addColorStop(1, '#5e4023'); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, y0 - 20, W, 9); x.fillStyle = g; x.fillRect(0, y0 - 12, W, r + 12); [[0.06, 64, '#fff'], [0.14, 44, '#ff8f7a'], [0.21, 52, '#f3ea6d'], [0.27, 36, '#9fd0ff']].forEach(function (k) { x.fillStyle = k[2]; x.beginPath(); var px = W * k[0] + 10; x.roundRect ? x.roundRect(px, y0 - 24, k[1], 12, 4) : x.rect(px, y0 - 24, k[1], 12); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(px + 3, y0 - 17, k[1] - 6, 5); });
      if (muenze) { var m = muenze, br = m.liegt ? 1 : Math.abs(Math.cos(m.a)), q = m.r; x.save(); x.translate(m.x, m.y - (m.liegt ? 0 : 0)); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, y0 - 10 - m.y, q * (0.6 + br * 0.4), 5, 0, 0, 7); x.fill(); x.scale(Math.max(0.07, br), 1); g = x.createLinearGradient(-q, -q, q, q); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.45, '#e5c84a'); g.addColorStop(1, '#9d7d1c'); x.fillStyle = '#80651a'; x.beginPath(); x.arc(2, 1, q, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill(); x.strokeStyle = 'rgba(110,84,14,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, q * 0.82, 0, 7); x.stroke(); x.fillStyle = '#6d530f'; x.font = '700 ' + q * 1.05 + 'px "Kreon", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('10', 0, q * 0.06); x.restore(); }
      if (schwamm > 0 && schwamm < 1) { var sx = W * schwamm * 1.15 - 60, sy = H * 0.5 + Math.sin(schwamm * 26) * H * 0.34; x.fillStyle = '#e7c15a'; x.beginPath(); x.roundRect ? x.roundRect(sx - 60, sy - 36, 120, 72, 12) : x.rect(sx - 60, sy - 36, 120, 72); x.fill(); x.fillStyle = 'rgba(120,84,10,.3)'; for (var i = 0; i < 26; i++) { x.beginPath(); x.arc(sx - 52 + h(i) * 104, sy - 28 + h(i + 40) * 56, 1.5 + h(i + 80) * 3.4, 0, 7); x.fill(); } }
    }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.04, (t - letzt) / 1000); letzt = t; neu += dt; if (Z && Z.wahl != null && !muenze && neu > Z.ende + 0.15) muenze = { x: ziel(), y: -50, v: 0, a: 0, w: 15, r: W < 760 ? 27 : 44, liegt: false }; if (muenze && !muenze.liegt) { var m = muenze, b = H - rand() - 12 - m.r; m.v += 2300 * dt; m.y += m.v * dt; m.a += m.w * dt; if (m.y > b) { m.y = b; m.v *= -0.46; m.w *= 0.8; if (Math.abs(m.v) < 90) { m.v = 0; m.liegt = true; m.y = b; } } } staub = staub.filter(function (s) { s.l -= dt * 1.6; s.y += s.v * dt; s.x += s.s * dt; return s.l > 0; }); if (schwamm > 0) { schwamm += dt * 1.5; if (schwamm >= 0.55 && Z && Z.wahl != null) { } if (schwamm >= 1) schwamm = 0; mx.clearRect(0, 0, W * schwamm * 1.15 || W, H); } malen(); requestAnimationFrame(lauf); }
    function los(k) { art = k; knoepfe(); schreiben(null); }
    wahl(box.querySelector('[data-wahl=fach]'), 'fach', los); box.querySelector('[data-wisch]').addEventListener('click', function () { muenze = null; if (RUHIG) { mx.clearRect(0, 0, W, H); los(art); return; } schwamm = 0.01; setTimeout(function () { los(art); }, 420); });
    mass(); knoepfe(); if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Kalam"').then(function () { schreiben(null); if (!RUHIG) neu = sicht ? 0 : -0.3; }); schreiben(null);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); var w = Z && Z.wahl; schreiben(w); neu = 99; malen(); } }); if (RUHIG) return;
    var v = null; c.addEventListener('pointerdown', function (e) { var r = c.getBoundingClientRect(); v = [e.clientX - r.left, e.clientY - r.top]; }); addEventListener('pointerup', function () { v = null; }); addEventListener('pointercancel', function () { v = null; });
    c.addEventListener('pointermove', function (e) { if (!v) return; var r = c.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top], n = Math.hypot(p[0] - v[0], p[1] - v[1]), i, k; for (i = 0; i < n; i += 1.1) for (k = 0; k < 4; k++) { mx.fillStyle = 'rgba(246,248,242,' + (0.25 + Math.random() * 0.5) + ')'; mx.fillRect(v[0] + (p[0] - v[0]) * i / n + (Math.random() - 0.5) * 7, v[1] + (p[1] - v[1]) * i / n + (Math.random() - 0.5) * 7, 1.7, 1.7); } v = p; });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); if (neu < 0 || !zeit) { zeit = 1; neu = -0.2; } requestAnimationFrame(lauf); } }, { threshold: 0.25 }).observe(box);
  }
  function plan() {
    var box = document.querySelector('[data-plan]');
    if (!box) return;
    var r = box.querySelector('#wochen'), liste = box.querySelector('[data-tage]'), weiter = box.querySelector('[data-pweiter]'), S = ['Lücke suchen, letzte Arbeit durchgehen', 'Grundlage nachholen', 'Thema der Arbeit, leichte Aufgaben', 'Thema der Arbeit, schwere Aufgaben', 'Textaufgaben lesen lernen', 'Probearbeit mit Uhr', 'Fehler aus der Probearbeit', 'Am Tag vorher: nur noch Mut machen'];
    function neu() { var w = +r.value, n = w === 1 ? 3 : w <= 3 ? w * 2 : Math.min(12, w + 2), T = w === 1 ? [2, 5, 7] : w === 2 ? [0, 2, 5, 7] : w <= 4 ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7], p = n * 28; r.style.setProperty('--voll', (w - 1) / 9 * 100 + '%'); box.querySelector('[data-w]').textContent = w === 1 ? 'eine Woche' : w + ' Wochen'; box.querySelector('[data-text]').textContent = w === 1 ? 'Knapp, aber machbar. Drei Termine, nur das Thema der Arbeit. Grundlagen kommen danach.' : w <= 3 ? 'Reicht für das Thema der Arbeit. Zwei Termine in der Woche.' : 'Genug Zeit, um auch die alte Lücke zu schließen. Ein Termin in der Woche, vor der Arbeit zwei.'; liste.innerHTML = T.map(function (i) { return '<li>' + S[i] + '</li>'; }).join(''); box.querySelector('[data-p]').textContent = p + ' €'; box.querySelector('[data-x]').textContent = n + ' Termine zu 45 Minuten, allein mit der Lehrkraft'; weiter.dataset.setze = 'Nachricht=Arbeit in ' + (w === 1 ? 'einer Woche' : w + ' Wochen') + ', ' + n + ' Termine, ' + p + ' € laut Seite.'; }
    r.addEventListener('input', neu); neu();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  kreide();
  plan();
})();
