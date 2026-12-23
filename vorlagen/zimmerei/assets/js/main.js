/* Vorlage "Zimmerei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Dachstuhl zum Aufrichten.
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
  var ZEITEN = [null, [7, 16], [7, 16], [7, 16], [7, 16], [7, 12], null];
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

  /* Dachstuhl: Balken als Quader, in Stuecke geteilt und von hinten nach vorn gezeichnet. Preis je m2 Dachflaeche */
  var SATZ = { sattel: 95, walm: 135, pult: 80 };
  function dach() {
    var box = document.querySelector('[data-dach]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), M = { b: 9, l: 12, n: 40 }, form = 'sattel', B = [], w, h, dreh = -0.62, zeit = 0, alt = 0, sicht = false, an = false, zug = null, frei = 0, q = function (n) { return box.querySelector(n); };
    function bal(a, b, br, ho, t) { B.push({ a: a, b: b, w: br, h: ho, t: t }); }
    function bauen() {
      B = []; var b = M.b / 2, L = M.l, l = L / 2, n = Math.max(6, Math.round(L / 0.8)), i, z, g = Math.min(M.n, form === 'pult' ? 25 : 55) * Math.PI / 180, k = Math.tan(g), H = form === 'pult' ? 2 * b * k : b * k, u = 0.55, s = Math.floor(b / 0.85);
      [-1, 1].forEach(function (v) { bal([v * b, 0, -l], [v * b, 0, l], 0.18, 0.18, 0); });
      if (form === 'pult') { for (i = 0; i <= 4; i++) bal([b, 0.1, -l + L * i / 4], [b, H - 0.2, -l + L * i / 4], 0.16, 0.16, 1 + i * 0.1); bal([b, H - 0.1, -l], [b, H - 0.1, l], 0.18, 0.2, 2); }
      for (i = 0; i <= n; i += form === 'pult' ? 2 : 1) bal([-b, 0.12, -l + L * i / n], [b, 0.12, -l + L * i / n], 0.12, 0.2, 0.4 + i / n);
      if (form === 'sattel') {
        bal([0, H, -l - 0.4], [0, H, l + 0.4], 0.16, 0.24, 2.2); if (M.b > 7.5) [-1, 1].forEach(function (v) { bal([v * b * 0.5, H * 0.5, -l - 0.4], [v * b * 0.5, H * 0.5, l + 0.4], 0.16, 0.2, 1.9); for (i = 0; i <= 3; i++) bal([v * b * 0.5, 0.2, -l + L * i / 3], [v * b * 0.5, H * 0.5 - 0.1, -l + L * i / 3], 0.14, 0.14, 1.4 + i * 0.1); });
        for (i = 0; i <= n; i++) { z = -l + L * i / n; [-1, 1].forEach(function (v) { bal([v * (b + u), -u * k + 0.22, z], [0, H + 0.22, z], 0.1, 0.2, 2.8 + i / n * 1.6); }); if (H > 1.8) bal([-b * 0.5, H * 0.5 + 0.1, z], [b * 0.5, H * 0.5 + 0.1, z], 0.07, 0.16, 4.5 + i / n * 0.6); }
      } else if (form === 'walm') {
        var e = Math.max(0.3, l - b), d; bal([0, H, -e], [0, H, e], 0.16, 0.24, 2.2); [-1, 1].forEach(function (v) { [-1, 1].forEach(function (o) { bal([v * (b + u), -u * k + 0.22, o * (l + u)], [0, H + 0.22, o * e], 0.14, 0.24, 2.6); }); });
        for (i = 0; i <= n; i++) { z = -l + L * i / n; d = Math.max(0, Math.abs(z) - e) / (l - e); [-1, 1].forEach(function (v) { if (d < 0.94) bal([v * (b + u), -u * k + 0.22, z], [v * b * d, H * (1 - d) + 0.22, z], 0.1, 0.2, 2.9 + i / n * 1.4); }); }
        for (i = -s; i <= s; i++) { d = Math.abs(i) / (s + 1); [-1, 1].forEach(function (o) { bal([i * b / (s + 1), -u * k + 0.22, o * (l + u)], [i * b / (s + 1), H * (1 - d) + 0.22, o * (l - (l - e) * (1 - d))], 0.1, 0.2, 3.9 + (i + s) / (2 * s + 1)); }); }
      } else for (i = 0; i <= n; i++) { z = -l + L * i / n; bal([-b - u, -u * k + 0.22, z], [b + u, H + u * k + 0.22, z], 0.1, 0.24, 2.6 + i / n * 1.8); }
      var F = (M.b + 2 * u) * (L + (form === 'walm' ? 2 * u : 0.8)) / Math.cos(g), V = 0; B.forEach(function (o) { V += Math.hypot(o.a[0] - o.b[0], o.a[1] - o.b[1], o.a[2] - o.b[2]) * o.w * o.h; });
      var de = function (v, s) { return v.toLocaleString('de-DE', { maximumFractionDigits: s || 0 }); }; q('[data-euro]').textContent = de(Math.round(F * SATZ[form] * 0.85 / 500) * 500) + ' bis ' + de(Math.round(F * SATZ[form] * 1.2 / 500) * 500) + ' €'; q('[data-flaeche]').textContent = de(F) + ' m²'; q('[data-holz]').textContent = de(V, 1) + ' m³'; q('[data-balken]').textContent = B.length;
      box.dataset.H = H;
    }
    function malen(t) {
      x.clearRect(0, 0, w, h); var s = w < 760, H = +box.dataset.H, R = Math.max(M.b * 1.15, M.l, 8), co = Math.cos(dreh), si = Math.sin(dreh), ne = 0.2, cn = Math.cos(ne), sn = Math.sin(ne), D = R * 2.6, f = Math.min(w * (s ? 1.72 : 1.42), h * (s ? 1.5 : 2.1)), F = [], Y = Math.max(1.2, H * 0.48), cy = h * (s ? 0.5 : 0.51), cx = w * 0.5;
      function P(p) { var a = p[0] * co + p[2] * si, b = -p[0] * si + p[2] * co, y = p[1] - Y, z = b * cn - y * sn + D, v = y * cn + b * sn; return [cx + a * f / z, cy - v * f / z, z]; }
      B.forEach(function (o) {
        var e = Math.min(1, Math.max(0, (t - o.t) * 2.2)); if (e <= 0) return; e = 1 - Math.pow(1 - e, 3); var ab = (1 - e) * 2.4, a = o.a, b = o.b, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]); d = d.map(function (v) { return v / L; }); var up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], S = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]], sl = Math.hypot(S[0], S[1], S[2]); S = S.map(function (v) { return v / sl; }); var U = [S[1] * d[2] - S[2] * d[1], S[2] * d[0] - S[0] * d[2], S[0] * d[1] - S[1] * d[0]], N = Math.ceil(L / 1.1), i;
        function E(k, v, r) { return P([a[0] + d[0] * k + S[0] * v * o.w / 2 + U[0] * r * o.h / 2, a[1] + ab + d[1] * k + S[1] * v * o.w / 2 + U[1] * r * o.h / 2, a[2] + d[2] * k + S[2] * v * o.w / 2 + U[2] * r * o.h / 2]); }
        function flaeche(p, n) { var ar = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]); if (ar <= 0) return; var li = 0.5 + 0.34 * n[1] + 0.26 * (n[0] * -0.55 + n[2] * 0.6), zz = (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4, nah = Math.max(0, Math.min(1, (zz - D + R * 0.75) / (R * 1.5))); F.push([zz, p, li, nah, e]); }
        for (i = 0; i < N; i++) { var k = L * i / N, m = L * (i + 1) / N, A = [E(k, -1, -1), E(k, 1, -1), E(k, 1, 1), E(k, -1, 1)], C = [E(m, -1, -1), E(m, 1, -1), E(m, 1, 1), E(m, -1, 1)], neg = function (v) { return v.map(function (z) { return -z; }); }; flaeche([A[3], A[2], C[2], C[3]], U); flaeche([A[1], A[0], C[0], C[1]], neg(U)); flaeche([A[2], A[1], C[1], C[2]], S); flaeche([A[0], A[3], C[3], C[0]], neg(S)); if (!i) flaeche([A[0], A[1], A[2], A[3]], neg(d)); if (i === N - 1) flaeche([C[1], C[0], C[3], C[2]], d); }
      });
      F.sort(function (a, b) { return b[0] - a[0]; }); F.forEach(function (g) { var l = Math.max(0.2, g[2]), n = g[3] * 0.42, r = [246, 200, 134], hi = [217, 232, 245], k = r.map(function (v, i) { return Math.round((v * (0.42 + l * 0.68)) * (1 - n) + hi[i] * n); }); x.globalAlpha = g[4]; x.fillStyle = x.strokeStyle = 'rgb(' + Math.min(255, k[0]) + ',' + Math.min(255, k[1]) + ',' + Math.min(255, k[2]) + ')'; x.lineWidth = 0.7; x.beginPath(); g[1].forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fill(); x.stroke(); }); x.globalAlpha = 1;
      if (t > 6) { var e = Math.min(1, (t - 6) * 1.6), fz = form === 'walm' ? Math.max(0.3, M.l / 2 - M.b / 2) : M.l / 2, p = P([form === 'pult' ? M.b / 2 : 0, H + 0.55, -fz]), r = 0.85 * f / p[2] * e, i; if (r > 1) { ['#c8332b', '#ffffff', '#2456a6'].forEach(function (v, j) { x.strokeStyle = v; x.lineWidth = r * 0.13; x.beginPath(); x.moveTo(p[0] + (j - 1) * r * 0.3, p[1] - r * 0.3); x.quadraticCurveTo(p[0] + (j - 1) * r * 0.9 + Math.sin(t * 1.4 + j) * r * 0.2, p[1] + r * 0.5, p[0] + (j - 1) * r * 0.75 + Math.sin(t * 1.4 + j) * r * 0.35, p[1] + r * 1.25); x.stroke(); }); for (i = 0; i < 46; i++) { var a = i / 46 * 6.2832, z = Math.sin(i * 12.9898) * 43758.5; z -= Math.floor(z); x.strokeStyle = z > 0.5 ? '#2f6b3a' : '#1d4d2a'; x.lineWidth = r * 0.12; x.beginPath(); x.moveTo(p[0] + Math.cos(a) * r * 0.42, p[1] - r * 0.7 + Math.sin(a) * r * 0.42); x.lineTo(p[0] + Math.cos(a + 0.5) * r * (0.66 + z * 0.16), p[1] - r * 0.7 + Math.sin(a + 0.5) * r * (0.66 + z * 0.16)); x.stroke(); } } }
    }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function neu() { box.querySelectorAll('[data-r]').forEach(function (r) { var k = r.dataset.r, v = +r.value; M[k] = v; r.style.setProperty('--voll', (v - r.min) / (r.max - r.min) * 100 + '%'); q('[data-o="' + k + '"]').textContent = k === 'n' ? Math.min(v, form === 'pult' ? 25 : 55) + '°' : v.toLocaleString('de-DE') + ' m'; }); bauen(); if (!an) malen(RUHIG ? 9 : zeit); }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (t - alt) / 1000); alt = t; zeit += dt; if (!zug && t - frei > 1800) dreh += dt * 0.1; malen(zeit); requestAnimationFrame(lauf); }
    mass(); neu(); window.addEventListener('resize', function () { mass(); if (!an) malen(9); }); box.querySelectorAll('[data-r]').forEach(function (r) { r.addEventListener('input', function () { zeit = Math.max(zeit, 9); neu(); }); }); wahl(box, 'form', function (v) { form = v; zeit = 0; neu(); }); q('[data-richten]').addEventListener('click', function () { zeit = 0; }); if (RUHIG) return;
    box.addEventListener('pointerdown', function (e) { if (!e.target.closest('input, button, label')) zug = [e.clientX, dreh]; }); window.addEventListener('pointermove', function (e) { if (zug) dreh = zug[1] - (e.clientX - zug[0]) * 0.006; }); ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (zug) { zug = null; frei = performance.now(); } }); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; alt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.25 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  dach();
})();
