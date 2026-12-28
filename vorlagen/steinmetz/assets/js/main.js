/* Vorlage "Steinmetz und Steinbildhauer" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schrift in Stein gehauen.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 14], null];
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

  /* Gravur: Schrift als Keilschnitt. Aus dem Abstand jedes Punkts zum Buchstabenrand entsteht die Neigung
     der Flanken, das Licht kommt von links oben. Ergebnis ist eine durchsichtige Leinwand fuer jeden Stein. */
  function keil(zeilen, d, hell) {
    var pad = 6, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, mess = document.createElement('canvas').getContext('2d');
    zeilen.forEach(function (z) { mess.font = z.font; var m = mess.measureText(z.text); z.b = m.width; x0 = Math.min(x0, z.x - m.actualBoundingBoxLeft); x1 = Math.max(x1, z.x + m.actualBoundingBoxRight); y0 = Math.min(y0, z.y - m.actualBoundingBoxAscent); y1 = Math.max(y1, z.y + m.actualBoundingBoxDescent); });
    x0 = Math.floor(x0) - pad; y0 = Math.floor(y0) - pad; var w = Math.max(4, Math.ceil((x1 + pad - x0) * d)), h = Math.max(4, Math.ceil((y1 + pad - y0) * d)), c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true }); x.scale(d, d); x.translate(-x0, -y0); zeilen.forEach(function (z) { x.font = z.font; x.fillText(z.text, z.x, z.y); });
    var a = x.getImageData(0, 0, w, h).data, n = w * h, D = new Float32Array(n), G = 1e9, i, j;
    for (i = 0; i < n; i++) D[i] = a[i * 4 + 3] > 127 ? G : 0;
    function lauf(len, o, s) { var v = new Int32Array(len), z = new Float32Array(len + 1), g = new Float32Array(len), k = 0, q, t; for (q = 0; q < len; q++) g[q] = D[o + q * s]; z[0] = -G; z[1] = G; for (q = 1; q < len; q++) { t = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (t <= z[k]) { k--; t = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = t; z[k + 1] = G; } k = 0; for (q = 0; q < len; q++) { while (z[k + 1] < q) k++; D[o + q * s] = (q - v[k]) * (q - v[k]) + g[v[k]]; } }
    for (i = 0; i < w; i++) lauf(h, i, w); for (j = 0; j < h; j++) lauf(w, j * w, 1); for (i = 0; i < n; i++) D[i] = Math.sqrt(D[i]);
    var aus = x.createImageData(w, h), p = aus.data;
    for (j = 1; j < h - 1; j++) for (i = 1; i < w - 1; i++) {
      var q = j * w + i; if (D[q] <= 0) continue;
      var gx = (D[q + 1] - D[q - 1]) / 2, gy = (D[q + w] - D[q - w]) / 2, licht = gx * 0.5 + gy * 0.76 + (Math.random() - 0.5) * 0.16 + Math.sin(i * 0.9 / d + j * 0.35 / d) * 0.04, al = Math.min(1, a[q * 4 + 3] / 255), o = q * 4;
      if (hell) { var g = 178 - licht * 62; p[o] = g + 6; p[o + 1] = g + 4; p[o + 2] = g; p[o + 3] = 255 * al * 0.94; } else if (licht < -0.1) { p[o] = 255; p[o + 1] = 232; p[o + 2] = 214; p[o + 3] = 255 * al * Math.min(0.62, -licht * 0.62); } else { p[o] = 22; p[o + 1] = 9; p[o + 2] = 6; p[o + 3] = 255 * al * Math.min(0.86, 0.5 + licht * 0.42); }
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.putImageData(aus, 0, 0);
    return { bild: c, x: x0, y: y0, w: w / d, h: h / d, zeilen: zeilen };
  }
  /* Schlagen: legt die Gravur Hieb fuer Hieb frei, dazu fliegt etwas Steinstaub */
  function schlagen(cx, k, d, farbe, ms, fertig) {
    var t0 = 0, staub = [], letzter = 0, gesamt = k.zeilen.reduce(function (s, z) { return s + z.b; }, 0), tot = false;
    requestAnimationFrame(function schritt(t) {
      if (tot) return; t0 = t0 || t; var weg = Math.min(1, (t - t0) / ms) * gesamt, x = 0, y = 0, rest = weg; cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, cx.canvas.width, cx.canvas.height);
      k.zeilen.forEach(function (z) { if (rest <= 0) return; var teil = Math.min(z.b, rest), g = z.hoehe, l; rest -= z.b; cx.save(); cx.beginPath(); cx.moveTo(z.x - 8, z.y - g * 1.1); l = z.x + teil + (teil >= z.b ? g * 0.3 : 0); for (var i = 0; i <= 9; i++) cx.lineTo(l - (i % 2) * g * 0.05 + (i / 9) * -g * 0.12, z.y - g * 1.1 + g * 1.3 * i / 9); cx.lineTo(z.x - 8, z.y + g * 0.2); cx.closePath(); cx.clip(); cx.drawImage(k.bild, k.x, k.y, k.w, k.h); cx.restore(); x = l; y = z.y - g * 0.38; });
      if (weg < gesamt && t - letzter > 62) { letzter = t; for (var i = 0; i < 7; i++) staub.push({ x: x, y: y + (Math.random() - 0.5) * k.zeilen[0].hoehe * 0.7, u: 30 + Math.random() * 190, v: -60 - Math.random() * 170, r: 0.7 + Math.random() * 2.6, t: t }); }
      if (weg >= gesamt) cx.drawImage(k.bild, k.x, k.y, k.w, k.h);
      cx.fillStyle = farbe; staub = staub.filter(function (s) { var a = (t - s.t) / 1000; if (a > 0.9) return false; cx.globalAlpha = 1 - a / 0.9; cx.fillRect(s.x + s.u * a, s.y + s.v * a + 520 * a * a, s.r, s.r); return true; }); cx.globalAlpha = 1;
      if (weg < gesamt || staub.length) requestAnimationFrame(schritt); else if (fertig) fertig();
    });
    return function () { tot = true; };
  }
  function ruhig() { return navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* Einstieg: erst wird eine Flaeche glatt gestockt, dann die Ueberschrift hineingehauen */
  /* Mitmach-Abschnitt: selbst startende Bewegungen warten, bis er zu sehen ist */
  var SP = (function () {
    var s = document.getElementById('ausprobieren'), w = window, q = [], z = 0;
    var da = !s || !('IntersectionObserver' in w) || document.documentElement.classList.contains('statisch');
    if (!da) new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); da = true; q.forEach(function (a) { if (!a.weg) a.n = a.r ? w.requestAnimationFrame(a.f) : w.setTimeout(a.f, a.ms); }); }, { threshold: 0.35 }).observe(s);
    function spaeter(f, ms, r) { var a = { f: f, ms: ms, r: r, id: --z }; q.push(a); return a.id; }
    return {
      t: function (f, ms) { return da ? w.setTimeout(f, ms) : spaeter(f, ms); },
      r: function (f) { return da ? w.requestAnimationFrame(f) : spaeter(f, 0, true); },
      c: function (id) { if (id < 0) { var a = q[-id - 1]; a.weg = true; w.clearTimeout(a.n); } else w.clearTimeout(id); }
    };
  })();
  function einstieg() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-stein]');
    if (!box) return;
    var h1 = box.querySelector('[data-gravur]'), lagen = box.querySelectorAll('canvas'), glatt = box.querySelector('.stein__glatt img'), stopp = null, breite = 0;
    function bauen(bewegt) {
      var r = box.getBoundingClientRect(), d = Math.min(1.6, window.devicePixelRatio || 1), cs = getComputedStyle(h1), g = parseFloat(cs.fontSize), zeilen = Array.prototype.map.call(h1.querySelectorAll('span'), function (s) { var b = s.getBoundingClientRect(); return { text: s.textContent, x: b.left - r.left, y: b.top - r.top + b.height / 2 + g * 0.35, font: cs.fontWeight + ' ' + g + 'px Cinzel', hoehe: g }; });
      breite = r.width; Array.prototype.forEach.call(lagen, function (c) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); });
      var a = lagen[0].getContext('2d'), b = lagen[1].getContext('2d'), k = keil(zeilen, d), hr = h1.getBoundingClientRect(), rand = Math.min(46, r.width * 0.035), P = { x: Math.max(10, hr.left - r.left - rand), y: hr.top - r.top - rand * 0.7, w: 0, h: hr.height + rand * 1.7 }; P.w = Math.min(r.width - P.x - 10, Math.max.apply(null, zeilen.map(function (z) { return z.b; })) + rand * 2.1);
      var bw = glatt.naturalWidth, bh = glatt.naturalHeight, f = Math.max(r.width / bw, r.height / bh), W = bw * f, H = bh * f, zacken = [], i, s;
      var zk = Math.min(9, P.w / 62); function rnd(q) { s = Math.sin(q * 127.1) * 43758.5453; return s - Math.floor(s); }
      for (i = 0; i < 40; i++) zacken.push([P.x + P.w * i / 40, P.y + (rnd(i) - 0.5) * zk]); for (i = 0; i < 14; i++) zacken.push([P.x + P.w + (rnd(i + 50) - 0.5) * zk, P.y + P.h * i / 14]); for (i = 0; i < 40; i++) zacken.push([P.x + P.w * (1 - i / 40), P.y + P.h + (rnd(i + 80) - 0.5) * zk]); for (i = 0; i < 14; i++) zacken.push([P.x + (rnd(i + 140) - 0.5) * zk, P.y + P.h * (1 - i / 14)]);
      function feld() { a.beginPath(); zacken.forEach(function (z, n) { if (n) a.lineTo(z[0], z[1]); else a.moveTo(z[0], z[1]); }); a.closePath(); }
      function flaeche(p) {
        a.setTransform(d, 0, 0, d, 0, 0); a.clearRect(0, 0, r.width, r.height); if (p <= 0) return; a.save(); feld(); a.clip();
        var reihen = 7, rh = P.h / reihen, vor = p * reihen; a.beginPath(); for (var n = 0; n < reihen; n++) { var q = Math.max(0, Math.min(1, vor - n)); if (q) a.rect(P.x - 12, P.y - 8 + rh * n, (P.w + 24) * q, rh + 9); } a.clip();
        a.drawImage(glatt, (r.width - W) / 2, (r.height - H) / 2, W, H);
        a.shadowColor = 'rgba(38,10,4,.85)'; a.shadowBlur = 16 * d; a.shadowOffsetX = 7 * d; a.shadowOffsetY = 9 * d; a.strokeStyle = 'rgba(60,20,10,.7)'; a.lineWidth = 3; feld(); a.stroke(); a.shadowColor = 'rgba(255,226,206,.7)'; a.shadowBlur = 4 * d; a.shadowOffsetX = -2 * d; a.shadowOffsetY = -3 * d; a.stroke(); a.restore();
      }
      h1.classList.add('ist-gehauen');
      if (!bewegt) { flaeche(1); b.setTransform(d, 0, 0, d, 0, 0); b.drawImage(k.bild, k.x, k.y, k.w, k.h); return; }
      var t0 = 0, aus = false; stopp = function () { aus = true; };
      setTimeout(function () { requestAnimationFrame(function schritt(t) { if (aus) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / 1500); flaeche(p); if (p < 1) requestAnimationFrame(schritt); else stopp = schlagen(b, k, d, '#f0c8b4', 2600); }); }, 450);
    }
    Promise.all([document.fonts.load('700 60px Cinzel'), glatt.decode ? glatt.decode().catch(function () {}) : null]).then(function () { bauen(!ruhig()); var w; window.addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { if (Math.abs(box.getBoundingClientRect().width - breite) > 1) { if (stopp) stopp(); bauen(false); } }, 160); }); });
  }

  /* Inschrift: Name, Jahr, Stein und Schrift waehlen; gezaehlt werden nur Zeichen, keine Leerstellen */
  function inschrift() {
    var box = document.querySelector('[data-inschrift]');
    if (!box) return;
    var flaeche = box.querySelector('.schrift__stein'), cv = flaeche.querySelector('canvas'), cx = cv.getContext('2d'), pult = box.querySelector('.schrift__pult'), wort = box.querySelector('#wort'), jahr = box.querySelector('#jahr'), sorten = box.querySelectorAll('.sorte'), sk = Array.prototype.slice.call(box.querySelectorAll('[data-sorte]')), fk = Array.prototype.slice.call(box.querySelectorAll('[data-schrift]')), an = fk[0], stein = 0, stopp = null, w = 0, STAUB = ['#f0c8b4', '#cfd8c4', '#ffffff', '#8b9096'];
    function preis() { var n = (wort.value + jahr.value).replace(/\s/g, '').length, p = Number(an.dataset.preis); box.querySelector('[data-summe]').textContent = (n * p).toLocaleString('de-DE') + ' €'; box.querySelector('[data-satz]').textContent = n + ' Zeichen zu ' + p + ' €, von Hand vertieft gehauen'; box.querySelector('[data-weiter]').dataset.setze = 'Anliegen=Grabmal|Nachricht=Inschrift: ' + (wort.value + (jahr.value ? ' / ' + jahr.value : '')).replace(/[|=]/g, ' ') + '. ' + sk[stein].textContent + ', ' + an.textContent + '.'; }
    function malen(bewegt) {
      preis(); if (stopp) stopp(); stopp = null;
      var r = flaeche.getBoundingClientRect(), pr = pult.getBoundingClientRect(), d = Math.min(1.6, window.devicePixelRatio || 1), neben = pr.left - r.left > r.width * 0.4, frei = neben ? { x: r.width * 0.045, w: pr.left - r.left - r.width * 0.09, y: 0, h: r.height } : { x: 20, w: r.width - 40, y: 0, h: r.height }, m = document.createElement('canvas').getContext('2d'), texte = [wort.value.trim(), jahr.value.trim()], fam = an.dataset.schrift;
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); if (!texte[0] && !texte[1]) return;
      function gr(t, max) { m.font = fam.replace('1px', '100px'); return Math.min(max, frei.w / Math.max(1, m.measureText(t).width) * 100); }
      var g1 = texte[0] ? gr(texte[0], neben ? 190 : 76) : 0, g2 = texte[1] ? gr(texte[1], Math.max(34, (g1 || 90) * 0.62)) : 0, ab = g1 && g2 ? g1 * 0.42 : 0, hoch = g1 * 0.72 + ab + g2 * 0.72, y = frei.y + (frei.h - hoch) / 2, z = [];
      [[texte[0], g1], [texte[1], g2]].forEach(function (e, i) { if (!e[0]) return; var f = fam.replace('1px', e[1] + 'px'); m.font = f; y += e[1] * 0.72 + (i && g1 ? ab : 0); z.push({ text: e[0], x: frei.x + (frei.w - m.measureText(e[0]).width) / 2, y: y, font: f, hoehe: e[1] }); });
      var k = keil(z, d, stein === 3); if (bewegt && !ruhig()) stopp = schlagen(cx, k, d, STAUB[stein], Math.min(2600, 700 + k.zeilen.reduce(function (s, q) { return s + q.text.length; }, 0) * 90)); else { cx.setTransform(d, 0, 0, d, 0, 0); cx.drawImage(k.bild, k.x, k.y, k.w, k.h); }
    }
    [wort, jahr].forEach(function (f) { f.addEventListener('input', function () { preis(); clearTimeout(w); w = setTimeout(function () { malen(true); }, 420); }); });
    sk.forEach(function (b, i) { b.addEventListener('click', function () { stein = i; sk.forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); Array.prototype.forEach.call(sorten, function (s, n) { s.classList.toggle('ist-an', n === i); }); malen(false); }); });
    fk.forEach(function (b) { b.addEventListener('click', function () { an = b; fk.forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); document.fonts.load(b.dataset.schrift.replace('1px', '60px')).then(function () { malen(true); }); }); });
    window.addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { malen(false); }, 200); });
    document.fonts.load('600 60px Cinzel').then(function () { if (ruhig() || !('IntersectionObserver' in window)) { malen(false); return; } preis(); var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); malen(true); } }, { threshold: 0.35 }); io.observe(flaeche); });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  einstieg();
  inschrift();
})();
