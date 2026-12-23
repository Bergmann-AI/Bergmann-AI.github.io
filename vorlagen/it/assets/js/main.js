/* Vorlage "IT-Service" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Kabel aufräumen.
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
  var ZEITEN = [null, [7.5, 17], [7.5, 17], [7.5, 17], [7.5, 17], [7.5, 15], null];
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

  /* Kabel als Seile aus Punkten (Verlet): oben fest in der Buchse, unten im Geraet. Beim Aufraeumen wandern die Buchsen in Reihenfolge,
     die Seile werden kuerzer und laufen durch zwei Kabelbinder. */
  function kabel() {
    var box = document.querySelector('[data-kabel]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), knopf = box.querySelector('[data-auf]'), stand = box.querySelector('[data-stand]'), FARB = ['#2f7bff', '#ffb51f', '#e9edf2', '#22b573', '#ff5a4a', '#8f9aa8'], W, H, d, K = [], n, zeigt = null, ord = 0, zo = 0, sicht = false, an = false, letzt = 0, seed = 7, blink = 0;
    function z() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function buchse(i) { var k = W < 760, b = Math.min(W * 0.94, 1240); return [(W - b) / 2 + b * (i + 0.5) / n, k ? 92 : 112]; }
    function unten(i) { var k = W < 760, b = Math.min(W * 0.94, 1240); return [(W - b) / 2 + b * (i + 0.5) / n, H * (k ? 0.52 : 0.64)]; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; n = W < 760 ? 10 : 18; }
    function saat() { K = []; seed = 11; var i, j, r = [], m = 22; for (i = 0; i < n; i++) r.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(z() * (i + 1)); var q = r[i]; r[i] = r[j]; r[j] = q; } for (i = 0; i < n; i++) { var a = buchse(i), b = unten(r[i]), p = [], quer = (z() - 0.5) * W * 0.5; for (j = 0; j < m; j++) { var u = j / (m - 1), X = a[0] + (b[0] - a[0]) * u + Math.sin(u * 3.14) * quer + Math.sin(u * 14 + i) * 30, Y = a[1] + (b[1] - a[1]) * u + Math.sin(u * 9 + i * 2) * 34; p.push({ x: X, y: Y, a: X, b: Y }); } K.push({ p: p, von: i, nach: r[i], uo: r[i], f: FARB[i % 6], l: (H * (W < 760 ? 0.42 : 0.52)) * (1.06 + z() * (W < 760 ? 0.36 : 0.5)) / (m - 1), t: z() * 9, dick: W < 760 ? 7 : 9.5 }); } K.forEach(function (k, i) { k.rang = i; }); }
    function schritt(dt) {
      ord += (zo - ord) * Math.min(1, dt * 1.9); var e = ord * ord * (3 - 2 * ord), k = W < 760, sp = k ? 9 : 12;
      K.forEach(function (q, i) {
        var p = q.p, m = p.length, A = buchse(q.von), B0 = unten(q.uo), B1 = unten(q.von), B = [B0[0] + (B1[0] - B0[0]) * e, B0[1] + (B1[1] - B0[1]) * e], j, r, g = 900 * dt * dt, lg = q.l * (1 - e) + e * (H * (W < 760 ? 0.44 : 0.54)) / (m - 1);
        for (j = 1; j < m - 1; j++) { var o = p[j], vx = (o.x - o.a) * 0.965, vy = (o.y - o.b) * 0.965; o.a = o.x; o.b = o.y; o.x += vx; o.y += vy + g; if (zeigt) { var dx = o.x - zeigt.x, dy = o.y - zeigt.y, ab = Math.hypot(dx, dy); if (zeigt.griff === i && Math.abs(j - zeigt.j) < 2) { o.x += (zeigt.x - o.x) * 0.4; o.y += (zeigt.y - o.y) * 0.4; } else if (ab < 46 && ab > 0.1 && zeigt.griff == null) { o.x += dx / ab * (46 - ab) * 0.22 + zeigt.vx * 0.12; o.y += dy / ab * (46 - ab) * 0.22 + zeigt.vy * 0.12; } } if (e > 0.02) { var u = j / (m - 1), mitte = W / 2 + (q.von - (n - 1) / 2) * sp, br = Math.min(1, Math.min(u, 1 - u) / 0.2), sx = (u < 0.5 ? A[0] : B1[0]) * (1 - br * br * (3 - 2 * br)) + mitte * br * br * (3 - 2 * br), sy = A[1] + (B1[1] - A[1]) * u, kr = 0.16 * e * e; o.x += (sx - o.x) * kr; o.y += (sy - o.y) * kr; } }
        for (r = 0; r < 9; r++) { p[0].x = p[0].a = A[0]; p[0].y = p[0].b = A[1]; p[1].x += (A[0] - p[1].x) * 0.5; p[m - 1].x = p[m - 1].a = B[0]; p[m - 1].y = p[m - 1].b = B[1]; p[m - 2].x += (B[0] - p[m - 2].x) * 0.5; for (j = 0; j < m - 1; j++) { var a = p[j], b = p[j + 1], ex = b.x - a.x, ey = b.y - a.y, le = Math.hypot(ex, ey) || 1, s = (le - lg) / le * 0.5; if (e > 0.5 && s < 0) s *= 0.2; ex *= s; ey *= s; if (j) { a.x += ex; a.y += ey; } if (j < m - 2) { b.x -= ex; b.y -= ey; } } }
      });
    }
    function linie(p) { x.beginPath(); x.moveTo(p[0].x, p[0].y); for (var j = 1; j < p.length - 1; j++) x.quadraticCurveTo(p[j].x, p[j].y, (p[j].x + p[j + 1].x) / 2, (p[j].y + p[j + 1].y) / 2); x.lineTo(p[p.length - 1].x, p[p.length - 1].y); }
    function rr(a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
    function leiste(y, oben) { var b = Math.min(W * 0.94, 1240) + 24, l = (W - b) / 2, h = W < 760 ? 34 : 46, i, q = b / n, g; g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#39434f'); g.addColorStop(0.15, '#1f2731'); g.addColorStop(1, '#141a22'); x.fillStyle = g; rr(l, y, b, h, 5); x.fill(); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.stroke(); for (i = 0; i < n; i++) { var p = oben ? buchse(i) : unten(i), w = W < 760 ? 18 : 28; x.fillStyle = '#05080d'; rr(p[0] - w / 2, y + h * 0.28, w, h * 0.5, 2); x.fill(); x.fillStyle = ord > 0.86 || (Math.sin(blink * (3 + i % 4) + i * 2.4) > 0.75) ? '#5dff9c' : '#174a2c'; x.fillRect(p[0] - w / 2, y + 5, 5, 4); x.fillStyle = ord > 0.86 ? '#5dff9c' : (i % 5 === 1 ? '#ff5a4a' : '#3b2a12'); x.fillRect(p[0] + w / 2 - 5, y + 5, 5, 4); if (W >= 760) { x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '600 11px "Recursive"'; x.textAlign = 'center'; x.fillText(oben ? i + 1 : (ord > 0.86 ? i + 1 : '?'), p[0], oben ? y - 7 : y + h + 15); } } }
    function malen() {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; var h = W < 760 ? 34 : 46, o = buchse(0)[1], u = unten(0)[1]; leiste(o - h * 0.55, true); leiste(u - h * 0.45, false);
      K.forEach(function (q) { var p = q.p, w = q.dick; x.save(); x.translate(5, 9); linie(p); x.strokeStyle = 'rgba(0,0,0,.34)'; x.lineWidth = w + 2; x.stroke(); x.restore(); linie(p); x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = w + 1.6; x.stroke(); x.strokeStyle = q.f; x.lineWidth = w; x.stroke(); x.save(); x.translate(-w * 0.2, -w * 0.2); linie(p); x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = w * 0.24; x.stroke(); x.restore(); [0, p.length - 1].forEach(function (j) { var a = p[j], s = W < 760 ? 0.72 : 1, unt = j > 0; x.fillStyle = 'rgba(214,226,238,.92)'; rr(a.x - 8 * s, a.y + (unt ? -12 : -10) * s, 16 * s, 22 * s, 2); x.fill(); x.fillStyle = q.f; rr(a.x - 7 * s, a.y + (unt ? -30 : 10) * s, 14 * s, 20 * s, 4); x.fill(); x.fillStyle = '#c9a34a'; for (var k = 0; k < 4; k++) x.fillRect(a.x + (-6 + k * 3.5) * s, a.y + (unt ? 5 : -10) * s, 1.8 * s, 5 * s); }); });
      if (ord > 0.55) { var al = Math.min(1, (ord - 0.55) * 4), sp = (W < 760 ? 9 : 12) * n; [0.36, 0.5, 0.64].forEach(function (k) { var yy = o + (u - o) * k; x.globalAlpha = al; x.fillStyle = '#0b0f16'; rr(W / 2 - sp / 2 - 5, yy - 6, sp + 10, 12, 3); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(W / 2 - sp / 2 - 4, yy - 5, sp + 8, 2); x.fillStyle = '#e9edf2'; rr(W / 2 + sp / 2 - 2, yy - 9, 14, 18, 3); x.fill(); x.globalAlpha = 1; }); }
    }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.02, (t - letzt) / 1000); letzt = t; blink += dt; schritt(dt); malen(); if (zeigt) { zeigt.vx *= 0.8; zeigt.vy *= 0.8; } requestAnimationFrame(lauf); }
    function ort(e) { var b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    mass(); saat(); for (var i = 0; i < 160; i++) schritt(0.016); malen();
    knopf.addEventListener('click', function () { zo = zo ? 0 : 1; knopf.textContent = zo ? 'Wieder Chaos' : 'Einmal aufräumen'; stand.textContent = zo ? n + ' Kabel, beschriftet und gebündelt. Beim nächsten Fehler finden wir das richtige in Sekunden.' : n + ' Kabel. Welches ist das Internet? Ziehen Sie ruhig mal.'; if (RUHIG) { ord = zo; for (var i = 0; i < 260; i++) schritt(0.016); malen(); } });
    stand.textContent = n + ' Kabel. Welches ist das Internet? Ziehen Sie ruhig mal.'; var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); saat(); malen(); } }); if (RUHIG) return;
    box.addEventListener('pointermove', function (e) { var p = ort(e); if (e.pointerType !== 'mouse' && (!zeigt || zeigt.griff == null)) return; if (!zeigt) zeigt = { x: p[0], y: p[1], vx: 0, vy: 0, griff: null }; zeigt.vx = p[0] - zeigt.x; zeigt.vy = p[1] - zeigt.y; zeigt.x = p[0]; zeigt.y = p[1]; });
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; var p = ort(e), best = 40, g = null, jj = 0; K.forEach(function (q, i) { q.p.forEach(function (o, j) { var a = Math.hypot(o.x - p[0], o.y - p[1]); if (a < best) { best = a; g = i; jj = j; } }); }); zeigt = { x: p[0], y: p[1], vx: 0, vy: 0, griff: g, j: jj }; if (g !== null) { K.push(K.splice(g, 1)[0]); zeigt.griff = K.length - 1; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { box.addEventListener(n, function (e) { if (n === 'pointerup' && e.pointerType === 'mouse' && zeigt) zeigt.griff = null; else zeigt = null; }); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.05 }).observe(box);
  }

  /* Ausfall: jedes Blatt steht fuer Dateien. Erst sperrt eine rote Welle alles, dann kommt zurueck, was gesichert war. */
  function ausfall() {
    var box = document.querySelector('[data-aus]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), art = 'woche', t0 = 0, an = false, S = 30, Z = 16, D = { stunde: [1, 'Eine Stunde', 'Arbeit fehlt. Kaffee kochen, Rechner zurückspielen, weiter geht’s gegen 10 Uhr.'], nacht: [0.97, 'Nichts', 'von gestern fehlt. Bis mittags läuft wieder alles.'], woche: [0.66, '14 Tage', 'Rechnungen, Mails und Aufträge fehlen und müssen neu getippt werden.'], nie: [0, 'Alles', 'Kunden, Rechnungen, Fotos. Ob es wiederkommt, kann Ihnen niemand versprechen.'] };
    D.stunde[0] = 0.99;
    function hh(i) { var q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); }
    function malen(t) { var w = c.width / S, h = c.height / Z, i, j, k, zu, auf, u; x.clearRect(0, 0, c.width, c.height); for (j = 0; j < Z; j++) for (i = 0; i < S; i++) { k = j * S + i; zu = t > (Math.hypot(i - 4, j - 11) / 26 + hh(k) * 0.12) * 1.3; u = (i + hh(k) * 1.5) / (S + 1.5); auf = u < D[art][0] && t > 2.1 + u * 1.7 + hh(k + 9) * 0.15; var bx = i * w + w * 0.16, by = j * h + h * 0.13, bw = w * 0.68, bh = h * 0.74; x.fillStyle = auf || !zu ? '#fff' : '#d63324'; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + bw * 0.68, by); x.lineTo(bx + bw, by + bh * 0.26); x.lineTo(bx + bw, by + bh); x.lineTo(bx, by + bh); x.fill(); if (auf || !zu) { x.fillStyle = '#5aa2ff'; x.fillRect(bx + bw * 0.16, by + bh * 0.38, bw * (0.4 + hh(k) * 0.28), 2.5); x.fillRect(bx + bw * 0.16, by + bh * 0.56, bw * (0.3 + hh(k + 3) * 0.38), 2.5); x.fillRect(bx + bw * 0.16, by + bh * 0.74, bw * (0.25 + hh(k + 5) * 0.4), 2.5); } else { x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.arc(bx + bw / 2, by + bh * 0.48, bw * 0.15, Math.PI, 0); x.stroke(); x.fillStyle = '#fff'; x.fillRect(bx + bw * 0.27, by + bh * 0.48, bw * 0.46, bh * 0.28); } } }
    function lauf(t) { var k = (t - t0) / 1000; malen(k); if (k < 4.4) requestAnimationFrame(lauf); else an = false; }
    function los() { var v = D[art]; box.querySelector('[data-weg]').textContent = v[1]; box.querySelector('[data-was]').textContent = v[2]; if (RUHIG) { malen(9); return; } t0 = performance.now(); if (!an) { an = true; requestAnimationFrame(lauf); } }
    wahl(box.querySelector('[data-wahl=sich]'), 'sich', function (k) { art = k; los(); }); malen(RUHIG ? 9 : 0); box.querySelector('[data-weg]').textContent = D.woche[1]; box.querySelector('[data-was]').textContent = D.woche[2];
    if (!RUHIG) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); los(); } }, { threshold: 0.45 }).observe(c);
  }
  function preis() {
    var box = document.querySelector('[data-preis]');
    if (!box) return;
    var r = box.querySelector('#plaetze'), art = 'voll', weiter = box.querySelector('[data-iweiter]');
    function neu() { var n = +r.value, e = art === 'voll' ? 49 + Math.max(0, 10 - n) * 2 : 19, p = n * e; r.style.setProperty('--voll', (n - 2) / 28 * 100 + '%'); box.querySelector('[data-n]').textContent = n; box.querySelector('[data-p]').textContent = p.toLocaleString('de-DE') + ' €'; box.querySelector('[data-x]').textContent = e + ' € je Platz im Monat, netto, monatlich kündbar'; box.classList.toggle('nur-basis', art !== 'voll'); weiter.dataset.setze = 'Was=Feste Betreuung|Plätze=' + n + '|Nachricht=' + (art === 'voll' ? 'Alles, auch Hilfe' : 'Sicherung und Updates') + ' für ' + n + ' Plätze, ' + p.toLocaleString('de-DE') + ' € im Monat laut Seite.'; }
    r.addEventListener('input', neu); wahl(box.querySelector('[data-wahl=paket]'), 'paket', function (k) { art = k; neu(); }); neu();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  kabel();
  ausfall();
  preis();
})();
