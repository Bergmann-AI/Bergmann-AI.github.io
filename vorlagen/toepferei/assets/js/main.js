/* Vorlage "Töpferei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Drehscheibe.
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
  var ZEITEN = [null, null, [14, 21], [14, 21], [14, 21], [14, 21], [10, 17]];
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

  /* Drehscheibe: das Gefaess besteht aus 90 Ringen, jeder mit eigenem Radius. Ziehen verschiebt die Ringe in der Naehe */
  function scheibe() {
    var box = document.querySelector('[data-scheibe]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), N = 90, w = 0, h = 0, e = 1, cx = 0, boden = 0, K = 0.27, dreh = 0, sicht = true, laeuft = false, vor = 0, zieht = null, nass = 0;
    var F = { becher: [1.35, [0.44, 0.47, 0.48, 0.48, 0.48, 0.49, 0.5]], schale: [0.78, [0.3, 0.46, 0.64, 0.78, 0.88, 0.95, 1]], vase: [2, [0.4, 0.6, 0.74, 0.7, 0.46, 0.33, 0.46]], flasche: [2.15, [0.5, 0.6, 0.62, 0.55, 0.28, 0.19, 0.24]] };
    var G = { roh: null, seladon: [146, 196, 176], kobalt: [38, 74, 158], rot: [138, 26, 30], weiss: [238, 238, 232] }, TON = [164, 138, 120];
    var r = [], ziel = [], hoch = 1, zhoch = 1, glasur = null, alt = null, lauf = 1;
    function form(n, sofort) { var f = F[n]; zhoch = f[0]; for (var i = 0; i < N; i++) { var p = i / (N - 1) * 6, a = Math.floor(p), b = Math.min(6, a + 1), t = p - a; t = t * t * (3 - 2 * t); ziel[i] = f[1][a] + (f[1][b] - f[1][a]) * t; if (sofort) r[i] = ziel[i]; } if (sofort) hoch = zhoch; }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); cx = w / 2; e = Math.min(h * 0.245, w * 0.29); boden = h * (w < 760 ? 0.6 : 0.69); }
    function farbe(f, l) { return 'rgb(' + f.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * l + (l > 1 ? (l - 1) * 60 : 0)))); }).join() + ')'; }
    function ring(f, y, R, q, glanz) { var g = x.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, farbe(f, 0.34 * q)); g.addColorStop(0.16, farbe(f, 0.74 * q)); g.addColorStop(0.34, farbe(f, (glanz ? 1.5 : 1.06) * q)); g.addColorStop(0.44, farbe(f, 1.02 * q)); g.addColorStop(0.72, farbe(f, 0.6 * q)); g.addColorStop(0.93, farbe(f, 0.3 * q)); g.addColorStop(1, farbe(f, 0.42 * q)); x.fillStyle = g; x.beginPath(); x.ellipse(cx, y, R, R * K, 0, 0, 6.2832); x.fill(); }
    function koerper(f, glanz) { for (var i = 0; i < N; i++) { var s = i ? r[i] - r[i - 1] : 0, q = 1 + Math.max(-0.35, Math.min(0.3, -s * 9)) + (glanz ? 0.014 : 0.03) * Math.sin(i * 0.9 + dreh); ring(f, boden - i / (N - 1) * hoch * e, r[i] * e * (1 + 0.004 * Math.sin(dreh * 2 + i / 14)), q, glanz); } }
    function malen() {
      x.clearRect(0, 0, w, h); var S = e * 1.62, y = boden + e * 0.05, i;
      x.fillStyle = '#0e0c0a'; x.beginPath(); x.ellipse(cx, y + e * 0.17, S, S * K, 0, 0, 6.2832); x.fill(); x.fillRect(cx - S, y, S * 2, e * 0.17);
      var g = x.createLinearGradient(cx - S, 0, cx + S, 0); g.addColorStop(0, '#4d463f'); g.addColorStop(0.35, '#8c837a'); g.addColorStop(0.6, '#5d554d'); g.addColorStop(1, '#2c2722'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, y, S, S * K, 0, 0, 6.2832); x.fill();
      x.lineWidth = 1.5; for (i = 0; i < 7; i++) { x.strokeStyle = 'rgba(20,16,12,' + (0.25 + i * 0.02) + ')'; x.beginPath(); x.ellipse(cx, y, S * (0.5 + i * 0.08), S * (0.5 + i * 0.08) * K, 0, dreh * (0.4 + i * 0.02), dreh * (0.4 + i * 0.02) + 4.2); x.stroke(); }
      x.fillStyle = 'rgba(150,126,108,.9)'; for (i = 0; i < 9; i++) { var a = dreh + i * 0.71, R = S * (0.62 + (i * 37 % 30) / 100); x.beginPath(); x.ellipse(cx + Math.cos(a) * R, y + Math.sin(a) * R * K, 7 + i % 4 * 3, 3, 0, 0, 6.2832); x.fill(); }
      x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(cx + r[0] * e * 0.2, y + 2, r[0] * e * 1.25, r[0] * e * 1.25 * K, 0, 0, 6.2832); x.fill();
      koerper(alt || TON, !!alt);
      var oben = boden - hoch * e, Ro = r[N - 1] * e, unten = boden - hoch * e * 0.13;
      if (glasur && lauf > 0) { x.save(); x.beginPath(); var tief = oben - Ro * K - 4 + (unten - oben + Ro * K) * lauf; x.moveTo(cx - w, oben - Ro * K - 40); for (i = 0; i <= 60; i++) { var t = i / 60 * 2 - 1, wx = cx + t * e * 1.15, bogen = Math.sqrt(Math.max(0, 1 - t * t * 0.9)) * r[8] * e * K, tropf = (Math.sin(i * 0.8) + Math.sin(i * 1.7 + 2)) * e * 0.035; x.lineTo(wx, tief + bogen + tropf); } x.lineTo(cx + w, oben - Ro * K - 40); x.closePath(); x.clip(); koerper(glasur, true); x.restore(); }
      var f = glasur && lauf > 0.02 ? glasur : alt || TON, D = Ro * 0.9; x.fillStyle = farbe(f, 1.12); x.beginPath(); x.ellipse(cx, oben, Ro, Ro * K, 0, 0, 6.2832); x.fill(); g = x.createLinearGradient(cx - D, 0, cx + D, 0); g.addColorStop(0, farbe(f, 0.22)); g.addColorStop(0.6, farbe(f, 0.42)); g.addColorStop(1, farbe(f, 0.72)); x.fillStyle = g; x.beginPath(); x.ellipse(cx, oben + 1, D, D * K, 0, 0, 6.2832); x.fill();
      if (zieht && nass > 0) { x.strokeStyle = 'rgba(255,255,255,' + 0.5 * nass + ')'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, zieht.y, zieht.r * e + 5, (zieht.r * e + 5) * K, 0, 0, Math.PI); x.stroke(); }
    }
    function mass2() { var v = 0, cm = 8, i; for (i = 1; i < N; i++) { var q = r[i] * cm * 0.93; v += Math.PI * q * q * (hoch * cm / N); } box.querySelector('[data-hoehe]').textContent = Math.round(hoch * cm) + ' cm'; box.querySelector('[data-inhalt]').textContent = (v / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' l'; }
    function schritt(t) { if (!sicht) { laeuft = false; return; } var dt = Math.min(50, t - vor); vor = t; dreh += dt * 0.011; for (var i = 0; i < N; i++) r[i] += (ziel[i] - r[i]) * 0.1; hoch += (zhoch - hoch) * 0.1; if (lauf < 1) { lauf = Math.min(1, lauf + dt / 1900); if (lauf === 1) alt = null; } malen(); mass2(); requestAnimationFrame(schritt); }
    function druecken(ev) { var b = c.getBoundingClientRect(), px = ev.clientX - b.left, py = ev.clientY - b.top, u = (boden - py) / (hoch * e); if (zieht.rand) { zhoch = Math.max(0.55, Math.min(2.35, (boden - py) / e)); } else { var i, k = Math.max(0, Math.min(1, u)) * (N - 1), neu = Math.max(0.16, Math.min(1.08, Math.abs(px - cx) / e - zieht.v)); for (i = 0; i < N; i++) { var q = Math.exp(-Math.pow((i - k) / 11, 2)); ziel[i] = Math.max(0.15, Math.min(1.08, ziel[i] + (neu - ziel[i]) * q * 0.4)); } ziel[0] = Math.min(ziel[0], 0.85); zieht.y = py; zieht.r = r[Math.round(k)]; nass = 1; } }
    c.addEventListener('pointerdown', function (ev) { var b = c.getBoundingClientRect(), px = ev.clientX - b.left, py = ev.clientY - b.top, u = (boden - py) / (hoch * e), k = Math.round(Math.max(0, Math.min(1, u)) * (N - 1)); if (Math.abs(px - cx) > e * 1.5 || u > 1.5 || u < -0.15) return; ev.preventDefault(); try { c.setPointerCapture(ev.pointerId); } catch (f) {} zieht = { rand: u > 0.93, v: Math.abs(px - cx) / e - r[k], y: py, r: r[k] }; box.classList.add('ist-dran'); });
    c.addEventListener('pointermove', function (ev) { if (zieht) druecken(ev); }); ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { zieht = null; }); });
    var F2 = { becher: 'Becher', schale: 'Schale', vase: 'Vase', flasche: 'Flasche' }, m1 = 'Becher', m2 = '';
    function merken() { box.querySelector('[data-weiter]').dataset.setze = 'Stück=' + m1 + (m2 ? ', ' + m2 : ''); }
    wahl(box, 'form', function (n) { m1 = F2[n]; form(n, RUHIG); merken(); if (RUHIG) { malen(); mass2(); } });
    wahl(box, 'glasur', function (n, z) { alt = lauf >= 1 ? glasur : null; glasur = G[n]; lauf = RUHIG ? 1 : 0; if (RUHIG) alt = null; if (!glasur) { alt = null; lauf = 1; } m2 = n === 'roh' ? '' : 'Glasur ' + z.textContent; merken(); if (RUHIG) { malen(); mass2(); } });
    mass(); form('becher', true); merken(); if (RUHIG) { malen(); mass2(); window.addEventListener('resize', function () { mass(); malen(); }); return; }
    hoch = zhoch = 0.6; for (var i = 0; i < N; i++) r[i] = ziel[i] = 0.62 - 0.12 * i / N; window.addEventListener('resize', mass);
    var erst = true; new IntersectionObserver(function (a) { sicht = a[0].isIntersecting; if (sicht && !laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(schritt); } if (sicht && erst && a[0].intersectionRatio > 0.5) { erst = false; setTimeout(function () { if (!zieht) form('becher'); }, 900); } }, { threshold: [0, 0.55] }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  scheibe();
})();
