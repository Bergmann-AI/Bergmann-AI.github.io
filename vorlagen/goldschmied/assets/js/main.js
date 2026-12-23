/* Vorlage "Goldschmied" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Ring mit Gravur und Ringmaß.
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
  var ZEITEN = [null, null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 14]];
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

  /* Preise fuer das Paar bei 3 mm und je Millimeter mehr */
  var PAAR = { gelb: [1290, 260], rose: [1290, 260], weiss: [1490, 290], platin: [1890, 380], silber: [390, 60] };
  /* Ring: Band aus Flaechen, Glanz haengt am Raum, Gravur und Hammerschlag drehen mit */
  function ring() {
    var box = document.querySelector('[data-ring]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), t = box.querySelector('#gravur'), w = 0, h = 0, d = 1, cx = 0, cy = 0, R = 0, dreh = 0, sicht = false, laeuft = false, vor = 0, metall = 'gelb', fl = 'glanz', br = 5, b = 5, e = 0.58, halt = 0, M = { gelb: [232, 180, 74], rose: [222, 150, 118], weiss: [206, 204, 196], platin: [188, 194, 202], silber: [220, 224, 228] }, f = M.gelb.slice();
    function mass() { d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; var s = w < 760; cx = w * (s ? 0.5 : 0.63); cy = s ? 372 : h * 0.44; R = s ? w * 0.4 : Math.min(w * 0.255, h * 0.4); malen(); }
    function licht(a, innen) { var q = Math.sin(a * 2 + 0.6) * 0.5 + 0.5, s = Math.pow(Math.max(0, Math.cos(a - 1.95)), 40) * 1 + Math.pow(Math.max(0, Math.cos(a - 1.1)), 90) * 0.7 + Math.pow(Math.max(0, Math.cos(a + 0.9)), 30) * 0.45; var v = fl === 'matt' ? 0.5 + q * 0.32 + s * 0.12 : 0.24 + q * q * 0.62 + s * 0.85; return innen ? v * 0.72 : v; }
    function ton(v) { return 'rgb(' + f.map(function (k) { return Math.round(Math.max(0, Math.min(255, v < 1 ? k * v : k + (255 - k) * (v - 1) * 1.3))); }).join() + ')'; }
    function zufall(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); }
    function band(innen) {
      var N = 220, H = R * b * 0.092, r = innen ? R * 0.9 : R, ce = Math.cos(e), se = Math.sin(e), i, j, J = 1; for (i = 0; i < N; i++) { var a = i / N * 6.2832, a2 = (i + 1.35) / N * 6.2832, m = a + 0.014; if (innen ? Math.sin(m) > 0.12 : Math.sin(m) < -0.02) continue; for (j = 0; j < J; j++) { var y1 = -H / 2 + H * j / J, y2 = -H / 2 + H * (j + 1) / J, v = licht(m, innen); if (!innen && fl === 'hammer') v = 0.3 + v * 0.55;  x.fillStyle = ton(v); x.beginPath(); x.moveTo(cx + r * Math.cos(a), cy + y1 * ce + r * Math.sin(a) * se); x.lineTo(cx + r * Math.cos(a2), cy + y1 * ce + r * Math.sin(a2) * se); x.lineTo(cx + r * Math.cos(a2), cy + y2 * ce + r * Math.sin(a2) * se + 0.6); x.lineTo(cx + r * Math.cos(a), cy + y2 * ce + r * Math.sin(a) * se + 0.6); x.closePath(); x.fill(); } }
    }
    function gravur() {
      var s = (t.value || ' ').trim() || ' ', H = R * b * 0.092, r = R * 0.9, ce = Math.cos(e), se = Math.sin(e), g = Math.min(H * 0.62, r * 0.2), i; x.font = g + 'px "Italiana", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; var br2 = s.split('').map(function (z) { return x.measureText(z).width + g * 0.07; }), ges = br2.reduce(function (p, q) { return p + q; }, 0), st = Math.min(1, r * 5.4 / ges), a = -Math.PI / 2 + dreh - ges * st / r / 2;
      for (i = 0; i < s.length; i++) { a += br2[i] * st / r / 2; var m = ((a % 6.2832) + 6.2832) % 6.2832, si = Math.sin(m), co = Math.cos(m); if (si < -0.06) { x.save(); x.translate(cx + r * co, cy + r * si * se); x.transform(-si * st, co * se * st, 0, ce, 0, 0); x.globalAlpha = Math.min(1, -si * 2.4); x.fillStyle = 'rgba(255,255,255,.42)'; x.fillText(s[i], 0, 1.8); x.fillStyle = x.strokeStyle = 'rgba(30,16,2,.95)'; x.lineWidth = g * 0.026; x.fillText(s[i], 0, 0); x.strokeText(s[i], 0, 0); x.restore(); } a += br2[i] * st / r / 2; }
    }
    function hammer() {
      if (fl !== 'hammer') return; var H = R * b * 0.092, ce = Math.cos(e), se = Math.sin(e), zl = Math.max(2, Math.round(b * 0.6)), i, k, z; x.save(); x.beginPath(); for (i = 0; i <= 60; i++) { var a = i / 60 * Math.PI; x.lineTo(cx + R * Math.cos(a), cy - H / 2 * ce + R * Math.sin(a) * se); } for (i = 60; i >= 0; i--) { a = i / 60 * Math.PI; x.lineTo(cx + R * Math.cos(a), cy + H / 2 * ce + R * Math.sin(a) * se); } x.closePath(); x.clip();
      for (z = 0; z < zl; z++) for (k = 0; k < 40; k++) { var q = zufall(k, z), m = (k + z * 0.5 + q * 0.35) * 0.157 + dreh, si = Math.sin(m), co = Math.cos(m); if (si < 0.03) continue; var ry = H / zl * 0.62 * ce, rx = R * 0.1 * si + 1; x.save(); x.translate(cx + R * co, cy + (-H / 2 + H * (z + 0.5 + (q - 0.5) * 0.3) / zl) * ce + R * si * se); x.transform(1, co * se / Math.max(0.3, si) * -0.6, 0, 1, 0, 0); var l = 0.42 + licht(m, false) * 0.3 + (q - 0.5) * 0.2, g = x.createLinearGradient(-rx, -ry, rx, ry); g.addColorStop(0, ton(l * 0.5)); g.addColorStop(0.45, ton(l)); g.addColorStop(0.85, ton(l + 0.62)); g.addColorStop(1, ton(l + 0.2)); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 6.2832); x.fill(); x.restore(); }
      x.restore();
    }
    function kante(oben) { var H = R * b * 0.092, y = cy + (oben ? -1 : 1) * H / 2 * Math.cos(e), se = Math.sin(e), i, N = 160; for (i = 0; i < N; i++) { var a = i / N * 6.2832, a2 = (i + 1.3) / N * 6.2832; x.fillStyle = ton(0.5 + licht(a + 0.7) * 0.72); x.beginPath(); x.moveTo(cx + R * Math.cos(a), y + R * Math.sin(a) * se); x.lineTo(cx + R * Math.cos(a2), y + R * Math.sin(a2) * se); x.lineTo(cx + R * 0.9 * Math.cos(a2), y + R * 0.9 * Math.sin(a2) * se); x.lineTo(cx + R * 0.9 * Math.cos(a), y + R * 0.9 * Math.sin(a) * se); x.closePath(); x.fill(); } }
    function malen() { x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); var H = R * b * 0.092; x.save(); x.filter = 'blur(' + Math.round(R * 0.05) + 'px)'; x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = R * 0.12; x.beginPath(); x.ellipse(cx + R * 0.03, cy + H * 0.62, R * 0.97, R * 0.97 * Math.sin(e), 0, 0, 6.2832); x.stroke(); x.restore(); band(true); gravur(); band(false); hammer(); kante(true); }
    function preis() { var p = PAAR[metall], v = p[0] + (br - 3) * p[1]; box.querySelector('[data-preis]').textContent = 'ab ' + v.toLocaleString('de-DE') + ' €'; var n = function (k) { return box.querySelector('[data-wahl="' + k + '"] [aria-pressed="true"]').textContent; }; box.querySelector('[data-weiter]').dataset.setze = 'Anlass=Trauringe|Ring=' + n('metall') + ', ' + n('flaeche').toLowerCase() + ', ' + n('breite') + '|Gravur=' + t.value.replace(/[|=]/g, ' '); }
    function schritt(z) { if (!sicht) { laeuft = false; return; } var dt = Math.min(50, z - vor); vor = z; if (halt > 0) { halt -= dt; var q = Math.round(dreh / 6.2832) * 6.2832; dreh += (q - dreh) * 0.12; } else dreh += dt * 0.00034; b += (br - b) * 0.12; M[metall].forEach(function (v, i) { f[i] += (v - f[i]) * 0.1; }); malen(); requestAnimationFrame(schritt); }
    function neu() { preis(); if (RUHIG) { b = br; f = M[metall].slice(); malen(); } }
    wahl(box, 'metall', function (v) { metall = v; neu(); }); wahl(box, 'flaeche', function (v) { fl = v; neu(); }); wahl(box, 'breite', function (v) { br = +v; neu(); }); t.addEventListener('input', function () { halt = 2600; neu(); });
    preis(); mass(); if (document.fonts) document.fonts.ready.then(malen); window.addEventListener('resize', mass); if (RUHIG) return; dreh = -0.9; halt = 0;
    new IntersectionObserver(function (a) { sicht = a[0].isIntersecting; if (sicht && !laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(schritt); } }).observe(box);
  }

  /* Ringmass: ein 1-Euro-Stueck hat immer 23,25 mm Durchmesser, daraus folgt die Groesse des Kreises. Ringgroesse = Innenumfang in mm */
  function ringmass() {
    var box = document.querySelector('[data-mass]');
    if (!box) return;
    var k = box.querySelector('#muenze'), r = box.querySelector('#weite'), q = function (n) { return box.querySelector(n); };
    function rechnen() { var mm = +k.value / 23.25, dm = +r.value / Math.PI; k.style.setProperty('--voll', (k.value - 56) / 124 * 100 + '%'); r.style.setProperty('--voll', (r.value - 44) / 28 * 100 + '%'); q('.muenze').style.width = k.value + 'px'; q('.kreis').style.width = dm * mm + 'px'; q('[data-gr]').textContent = r.value; q('[data-mm]').textContent = 'Innen ' + dm.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mm im Durchmesser'; q('[data-weiter]').dataset.setze = 'Größe=' + r.value; }
    if (window.innerWidth < 760) k.value = 140; k.addEventListener('input', rechnen); r.addEventListener('input', rechnen); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  ring();
  ringmass();
})();
