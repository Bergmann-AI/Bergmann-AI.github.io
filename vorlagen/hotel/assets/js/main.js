/* Vorlage "Hotel" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Aufenthalt, Schnee.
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
  var ZEITEN = [[7, 21], [7, 21], [7, 21], [7, 21], [7, 21], [7, 21], [7, 21]];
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

  /* Datumsfelder: frühestens heute */
  function tage() {
    var h = new Date(), text = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2);
    document.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = text; });
  }
  /* Schnee im Einstieg: Flocken fallen, bleiben auf der Ueberschrift und der Buchungsleiste liegen. Mit Maus oder Finger wegwischen. */
  function schnee() {
    var held = document.querySelector('[data-schnee]'), h1 = held && held.querySelector('h1'), leiste = held && held.querySelector('.leiste');
    if (!held) return;
    var ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches, c = document.createElement('canvas'), x = c.getContext('2d'), W = 0, H = 0, d = 1, ZEILEN = [], F = [], P = [], an = true, t0 = 0, wind = 0;
    c.className = 'schnee'; c.setAttribute('aria-hidden', 'true'); held.appendChild(c);
    /* je Textzeile: obere Kante der Buchstaben als Hoehenlinie */
    function kante() {
      var r0 = held.getBoundingClientRect(), txt = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), zeilen = {}, n, i;
      while ((n = txt.nextNode())) for (i = 0; i < n.length; i++) { var g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); var q = g.getClientRects()[0]; if (!q || !q.width) continue; var k = Math.round(q.top); zeilen[k] = zeilen[k] || []; zeilen[k].st = getComputedStyle(n.parentElement); zeilen[k].push([n.data[i], q.left - r0.left, q.top - r0.top, q.height, q.width]); }
      ZEILEN = Object.keys(zeilen).map(function (k) {
        var l = zeilen[k], st = l.st, x0 = Math.floor(l[0][1]) - 4, x1 = Math.ceil(l[l.length - 1][1] + l[l.length - 1][4]) + 4, y0 = Math.floor(l[0][2]) - 10, w = x1 - x0, h = Math.ceil(l[0][3]) + 20, m = document.createElement('canvas'), z = m.getContext('2d', { willReadFrequently: true }), o = new Float32Array(w), a, b;
        m.width = w; m.height = h; z.font = st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; z.textBaseline = 'alphabetic'; if ('letterSpacing' in z) z.letterSpacing = st.letterSpacing;
        var mt = z.measureText('H'), grund = l[0][3] / 2 + (mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2; l.forEach(function (e) { z.fillText(e[0], e[1] - x0, e[2] - y0 + grund); });
        var px = z.getImageData(0, 0, w, h).data; for (a = 0; a < w; a++) { o[a] = -1; for (b = 0; b < h; b++) if (px[(b * w + a) * 4 + 3] > 130) { o[a] = b; break; } }
        return zeile(x0, y0, w, o, l[0][3] * 0.085);
      });
      if (leiste) { var q = leiste.getBoundingClientRect(), w = Math.round(q.width), o = new Float32Array(w); ZEILEN.push(zeile(q.left - r0.left, q.top - r0.top, w, o, 13)); }
    }
    function zeile(x0, y0, w, o, max) { var z = { x: x0, y: y0, w: w, o: o, s: new Float32Array(w), m: new Float32Array(w) }, i, l = -1; for (i = 0; i <= w; i++) { var frei = i === w || o[i] < 0 || (i && o[i - 1] >= 0 && Math.abs(o[i] - o[i - 1]) > 3); if (frei) { if (l >= 0) rand(z, l, i, max); l = i < w && o[i] >= 0 ? i : -1; } else if (l < 0) l = i; } return z; }
    function rand(z, a, b, max) { var n = b - a; if (n < 5) return; for (var i = a; i < b; i++) { var e = Math.min(i - a + 0.5, b - i - 0.5), f = Math.min(max, n * 0.30), k = Math.min(1, e / Math.max(3, f * 0.9)); z.m[i] = f * Math.sqrt(1 - (1 - k) * (1 - k)) * (0.82 + 0.09 * Math.sin(i * 0.031 + a) + 0.06 * Math.sin(i * 0.083 + 2 * a) + 0.03 * Math.sin(i * 0.21)); } }
    function legen(z, i, m) { for (var k = -4; k < 5; k++) { var j = i + k; if (j >= 0 && j < z.w && z.o[j] >= 0) z.s[j] = Math.min(z.m[j], z.s[j] + m * (1 - Math.abs(k) / 5)); } }
    function groesse() { d = Math.min(2, devicePixelRatio || 1); W = held.clientWidth; H = held.clientHeight; c.width = W * d; c.height = H * d; kante(); if (ruhig) { ZEILEN.forEach(function (z) { for (var i = 0; i < z.w; i++) z.s[i] = z.m[i]; }); malen(); } }
    function flocke(f, oben) { f.x = Math.random() * (W + 200) - 100; f.y = oben ? -10 : Math.random() * H; f.r = 0.8 + Math.pow(Math.random(), 2.2) * 2.9; f.v = 26 + f.r * 19; f.p = Math.random() * 6; return f; }
    function malen() {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      ZEILEN.forEach(function (z) { var i = 0; while (i < z.w) { if (z.o[i] < 0 || z.s[i] < 0.4) { i++; continue; } var a = i; while (i < z.w && z.o[i] >= 0 && z.s[i] >= 0.4 && (i === a || Math.abs(z.o[i] - z.o[i - 1]) <= 3)) i++; if (i - a < 2) continue; x.beginPath(); x.moveTo(z.x + a, z.y + z.o[a] + 1.2); for (var j = a; j < i; j++) x.lineTo(z.x + j, z.y + z.o[j] - z.s[j]); for (j = i - 1; j >= a; j--) x.lineTo(z.x + j, z.y + z.o[j] + Math.min(2.5, z.s[j] * 0.35)); x.closePath(); x.fillStyle = '#fbfdff'; x.fill(); x.beginPath(); for (j = a; j < i; j++) { var u = z.y + z.o[j] + Math.min(1.6, z.s[j] * 0.3); if (j === a) x.moveTo(z.x + j, u); else x.lineTo(z.x + j, u); } x.strokeStyle = 'rgba(126,150,186,.55)'; x.lineWidth = 1; x.stroke(); } });
      x.fillStyle = '#fff'; F.forEach(function (f) { x.globalAlpha = f.r > 2.6 ? 0.8 : 0.92; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill(); }); P.forEach(function (p) { x.globalAlpha = Math.max(0, p.l); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }); x.globalAlpha = 1;
    }
    function takt(t) {
      if (!an) return; var dt = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t; wind = Math.sin(t / 5200) * 16 + Math.sin(t / 1900) * 5;
      F.forEach(function (f) { var y = f.y; f.p += dt; f.x += (wind + Math.sin(f.p * 1.4) * 14) * dt; f.y += f.v * dt; for (var k = 0; k < ZEILEN.length; k++) { var z = ZEILEN[k], i = Math.round(f.x - z.x); if (i < 0 || i >= z.w || z.o[i] < 0 || z.m[i] < 0.5) continue; var g = z.y + z.o[i] - z.s[i]; if (y <= g && f.y >= g && z.s[i] < z.m[i] * 0.98) { legen(z, i, 1.1 + f.r * 0.8); flocke(f, true); break; } } if (f.y > H + 8) flocke(f, true); });
      P = P.filter(function (p) { p.v += 520 * dt; p.x += p.u * dt; p.y += p.v * dt; p.l -= dt * 1.1; return p.l > 0; });
      malen(); requestAnimationFrame(takt);
    }
    function wischen(e) { var r = held.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; ZEILEN.forEach(function (z) { for (var i = Math.max(0, Math.round(px - z.x) - 20); i < Math.min(z.w, Math.round(px - z.x) + 20); i++) { if (z.o[i] < 0 || z.s[i] < 1 || Math.abs(z.y + z.o[i] - py) > 26) continue; if (P.length < 260 && Math.random() < 0.5) P.push({ x: z.x + i, y: z.y + z.o[i] - z.s[i] * Math.random(), r: 0.8 + Math.random() * 2.2, u: (e.movementX || 0) * 7 + (Math.random() - 0.5) * 60, v: -30 - Math.random() * 70, l: 0.9 }); z.s[i] = 0; } }); }
    document.fonts.ready.then(function () {
      groesse(); var alt = W; addEventListener('resize', function () { if (held.clientWidth !== alt) { alt = held.clientWidth; groesse(); } }); if (ruhig) return;
      for (var i = 0; i < Math.min(230, W / 5); i++) F.push(flocke({}, false)); ZEILEN.forEach(function (z) { for (var i = 0; i < z.w; i++) z.s[i] = z.m[i] * (0.42 + 0.16 * Math.sin(i * 0.05 + z.y)); });
      held.addEventListener('pointermove', wischen); new IntersectionObserver(function (e) { var s = e[0].isIntersecting; if (s && !an) { an = true; t0 = 0; requestAnimationFrame(takt); } an = s; }).observe(held); requestAnimationFrame(takt);
    });
  }

  /* Aufenthalt: Leiste im Einstieg füllt das Formular, Nächte mal Zimmerpreis ergibt die Summe.
     PREISE ist der Zimmerpreis pro Nacht für zwei Personen mit Frühstück. */
  var PREISE = { Fichte: 119, Lichtung: 149, Hochsitz: 189 };
  function aufenthalt() {
    var f = document.querySelector('[data-form]'), aus = document.querySelector('[data-aufenthalt]'), l = document.querySelector('[data-leiste]');
    if (!f || !aus) return;
    var an = f.elements['Anreise'], ab = f.elements['Abreise'];
    function tag(d, n) { var x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
    function rechnen() {
      var z = f.elements['Zimmer'].value;
      var n = an.value && ab.value ? Math.round((new Date(ab.value) - new Date(an.value)) / 864e5) : 0;
      if (!an.value || !ab.value) aus.textContent = 'Wählen Sie An- und Abreise, dann steht hier der Preis.';
      else if (n < 1) aus.textContent = 'Die Abreise liegt vor der Anreise. Bitte ein späteres Datum wählen.';
      else aus.textContent = (n === 1 ? '1 Nacht' : n + ' Nächte') + ' im Zimmer ' + z + ': ' + (n * PREISE[z]).toLocaleString('de-DE') + ' € für zwei mit Frühstück';
      aus.classList.toggle('ist-preis', n > 0);
    }
    function folge(a, b) { a.addEventListener('change', function () { if (a.value) { b.min = tag(a.value, 1); if (!b.value || b.value <= a.value) b.value = tag(a.value, 2); } rechnen(); }); }
    folge(an, ab);
    f.addEventListener('change', rechnen);
    document.addEventListener('click', function (e) { if (e.target.closest('[data-setze]')) setTimeout(rechnen, 0); });
    if (l) {
      folge(l.elements.an, l.elements.ab);
      l.addEventListener('submit', function (e) {
        e.preventDefault();
        an.value = l.elements.an.value; ab.value = l.elements.ab.value; f.elements['Personen'].value = l.elements.p.value;
        rechnen();
        document.getElementById('aufenthalt').scrollIntoView();
      });
    }
    rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  aufenthalt();
  schnee();
})();
