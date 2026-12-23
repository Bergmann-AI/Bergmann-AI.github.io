/* Vorlage "Metallbau" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schweißnaht.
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
  var ZEITEN = [null, [7, 17], [7, 17], [7, 17], [7, 17], [7, 14], null];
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

  /* Schweissen: Naht glueht, kuehlt ab, Funken fallen. Solange der Lichtbogen brennt, dunkelt der Helm ab. */
  function naht() {
    var box = document.querySelector('[data-naht]');
    if (!box) return;
    var cv = box.querySelector('canvas'), x = cv.getContext('2d'), fest = document.createElement('canvas'), f = fest.getContext('2d'), w = 0, h = 0, glut = [], funken = [], an = false, p = null, laeuft = false, dpr = Math.min(window.devicePixelRatio || 1, 2), B = 12;
    function mass() { var r = box.getBoundingClientRect(); w = r.width; h = r.height; [cv, fest].forEach(function (c) { c.width = w * dpr; c.height = h * dpr; }); x.setTransform(dpr, 0, 0, dpr, 0, 0); f.setTransform(dpr, 0, 0, dpr, 0, 0); B = Math.max(9, Math.min(15, w * 0.0095)); glut = []; }
    function schuppe(c, g, hell) { c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.beginPath(); c.ellipse(0, 0, B * 0.62, B * g.b, 0, 0, 6.3); c.fillStyle = hell || '#8b9597'; c.fill(); if (!hell) { c.lineWidth = 1.5; c.strokeStyle = '#2a3132'; c.beginPath(); c.ellipse(0, 0, B * 0.62, B * g.b, 0, 1.75, 4.53); c.stroke(); c.strokeStyle = 'rgba(235,244,246,0.75)'; c.beginPath(); c.ellipse(B * 0.12, 0, B * 0.6, B * g.b * 0.86, 0, 3.3, 4.4); c.stroke(); } c.restore(); }
    function farbe(t) { if (t < 0.25) return 'rgb(255,' + Math.round(250 - t * 120) + ',' + Math.round(235 - t * 420) + ')'; if (t < 1.6) { var q = (t - 0.25) / 1.35; return 'rgb(' + Math.round(255 - q * 95) + ',' + Math.round(200 - q * 160) + ',' + Math.round(100 - q * 90) + ')'; } var z = Math.min(1, (t - 1.6) / 1.2); return 'rgb(' + Math.round(160 - z * 35) + ',' + Math.round(40 + z * 94) + ',' + Math.round(10 + z * 126) + ')'; }
    function setzen(a, b, t) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / (B * 0.44))); for (var i = 1; i <= n; i++) glut.push({ x: a[0] + dx * i / n, y: a[1] + dy * i / n + (Math.random() - 0.5) * 1.6, a: Math.atan2(dy, dx), b: 0.88 + Math.random() * 0.2, t: t }); for (i = 0; i < 6 && funken.length < 420; i++) { var r = -1.57 + (Math.random() - 0.5) * 2.7, v = 120 + Math.random() * 620; funken.push([b[0], b[1], Math.cos(r) * v, Math.sin(r) * v, 0.35 + Math.random() * 0.95, 1]); } }
    function licht(w2) { an = w2; box.classList.toggle('brennt', w2); }
    var letzt = 0;
    function schritt(t) {
      var dt = Math.min(0.04, (t - letzt) / 1000 || 0.016); letzt = t; x.clearRect(0, 0, w, h); x.drawImage(fest, 0, 0, w, h);
      glut = glut.filter(function (g) { var a = (t - g.t) / 1000; if (a > 2.8) { schuppe(f, g); return false; } schuppe(x, g, farbe(Math.max(0, a))); return true; });
      x.globalCompositeOperation = 'lighter';
      if (an && p) { var r = B * (9 + Math.random() * 7), g2 = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 2.2); g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.08, 'rgba(226,243,255,0.95)'); g2.addColorStop(0.3, 'rgba(120,186,255,0.34)'); g2.addColorStop(1, 'rgba(60,120,255,0)'); x.fillStyle = g2; x.fillRect(p[0] - r * 2.3, p[1] - r * 2.3, r * 4.6, r * 4.6); if (funken.length < 420) for (var i = 0; i < 4; i++) { var q = -1.57 + (Math.random() - 0.5) * 2.9, v = 90 + Math.random() * 560; funken.push([p[0], p[1], Math.cos(q) * v, Math.sin(q) * v, 0.3 + Math.random() * 0.9, 1]); } }
      x.lineCap = 'round'; funken = funken.filter(function (s) { var ox = s[0], oy = s[1]; s[3] += 980 * dt; s[0] += s[2] * dt; s[1] += s[3] * dt; s[4] -= dt; if (s[1] > h - 6 && s[5]) { s[1] = h - 6; s[3] *= -0.35; s[2] *= 0.6; s[5] = 0; } var k = Math.max(0, Math.min(1, s[4] * 2)); x.strokeStyle = 'rgba(255,' + Math.round(120 + 120 * k) + ',' + Math.round(40 + 150 * k * k) + ',' + k + ')'; x.lineWidth = 1 + k * 1.3; x.beginPath(); x.moveTo(ox - s[2] * 0.012, oy - s[3] * 0.012); x.lineTo(s[0], s[1]); x.stroke(); return s[4] > 0; });
      x.globalCompositeOperation = 'source-over'; if (an || glut.length || funken.length) requestAnimationFrame(schritt); else laeuft = false;
    }
    function los() { if (!laeuft) { laeuft = true; letzt = performance.now(); requestAnimationFrame(schritt); } }
    function ort(e) { var r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    var warte = 0, start = null;
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button') || RUHIG) return; auto = 0; start = p = ort(e); if (e.pointerType === 'mouse') { e.preventDefault(); licht(true); los(); } else warte = setTimeout(function () { licht(true); los(); box.setPointerCapture(e.pointerId); }, 180); });
    box.addEventListener('pointermove', function (e) { if (!an || auto) return; var q = ort(e); if (Math.hypot(q[0] - p[0], q[1] - p[1]) < B * 0.44) return; setzen(p, q, performance.now()); p = q; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { box.addEventListener(n, function () { clearTimeout(warte); if (!auto) licht(false); }); });
    box.addEventListener('touchmove', function (e) { if (an) e.preventDefault(); }, { passive: false });
    var auto = 0; function unterstrich() { var t = box.querySelector('.held__titel').getBoundingClientRect(), b = box.getBoundingClientRect(), y = t.bottom - b.top + B * 1.5, bis = Math.min(t.left - b.left + t.width, w * 0.94), von = t.left - b.left; return { y: y, von: von, bis: bis }; }
    mass(); var br = box.clientWidth; window.addEventListener('resize', function () { if (box.clientWidth !== br) { br = box.clientWidth; mass(); } });
    if (RUHIG) { document.fonts.ready.then(function () { var u = unterstrich(); for (var i = u.von; i < u.bis; i += B * 0.44) schuppe(f, { x: i, y: u.y, a: 0, b: 0.96 }); x.drawImage(fest, 0, 0, w, h); }); return; }
    window.addEventListener('load', function () { setTimeout(function () { if (an || window.scrollY > 100) return; var u = unterstrich(), t0 = performance.now(), D = 2300; auto = 1; p = [u.von, u.y]; licht(true); los(); (function zug(t) { if (!auto) return; var k = Math.min(1, (t - t0) / D), q = [u.von + (u.bis - u.von) * k, u.y]; if (q[0] - p[0] > B * 0.44 || k === 1) { setzen(p, q, performance.now()); p = q; } if (k < 1) requestAnimationFrame(zug); else { auto = 0; licht(false); } })(t0); }, 700); });
  }

  /* Gelaender: Preise je Meter mit Montage [von, bis], Aufschlag fuer die Fuellung */
  var METER = { zink: [200, 350], grau: [240, 420], edel: [350, 600] }, FUELL = { staebe: [0, 0], seile: [20, 50], glas: [100, 200], blech: [40, 90] };
  var TON = { zink: ['#9aa5a8', '#c9d1d3'], grau: ['#2f3638', '#59646766'], edel: ['#b9c2c5', '#f2f6f7'] };
  function gelaender() {
    var box = document.querySelector('[data-gelaender]');
    if (!box) return;
    var svg = box.querySelector('[data-zeichnung]'), r = box.querySelector('input'), fu = 'staebe', fa = 'zink', q = function (s) { return box.querySelector(s); };
    var WORT = { staebe: 'mit Stäben', seile: 'mit Seilen', glas: 'mit Glas', blech: 'mit Lochblech', zink: 'verzinkt', grau: 'anthrazit gepulvert', edel: 'aus Edelstahl' };
    function malen() {
      var L = +r.value, W = svg.clientWidth || 1200, H = svg.clientHeight || 300, m = Math.min((W - 24) / L, H * 0.86), x0 = 12, hoch = Math.min(H * 0.84, m * 1.0), boden = H - 18, oben = boden - hoch, c = TON[fa][0], s = '', felder = Math.max(1, Math.round(L / 1.25)), fb = L * m / felder, d = Math.max(2.5, m * 0.04), i, j;
      s += '<rect x="0" y="' + boden + '" width="' + W + '" height="18" fill="#aeb9b7"/>';
      for (i = 0; i < felder; i++) { var a = x0 + i * fb, b = a + fb, y1 = oben + hoch * 0.12, y2 = boden - hoch * 0.1;
        if (fu === 'staebe') { var n = Math.round(fb / (m * 0.125)); for (j = 1; j < n; j++) s += '<path d="M' + (a + fb * j / n) + ' ' + y1 + 'V' + y2 + '" stroke="' + c + '" stroke-width="' + Math.max(1.2, m * 0.014) + '"/>'; s += '<path d="M' + a + ' ' + y1 + 'H' + b + 'M' + a + ' ' + y2 + 'H' + b + '" stroke="' + c + '" stroke-width="' + d * 0.6 + '"/>'; }
        if (fu === 'seile') for (j = 0; j < 7; j++) s += '<path d="M' + a + ' ' + (y1 + (y2 - y1) * j / 6) + 'H' + b + '" stroke="' + c + '" stroke-width="' + Math.max(1, m * 0.008) + '"/>';
        if (fu === 'glas') s += '<rect x="' + (a + d * 1.6) + '" y="' + y1 + '" width="' + (fb - d * 3.2) + '" height="' + (y2 - y1) + '" fill="#bfe0dc" fill-opacity="0.6" stroke="#6fa39c" stroke-width="1.2"/><path d="M' + (a + fb * 0.26) + ' ' + y2 + 'L' + (a + fb * 0.52) + ' ' + y1 + 'h' + fb * 0.1 + 'L' + (a + fb * 0.36) + ' ' + y2 + 'z" fill="#fff" fill-opacity="0.55"/>';
        if (fu === 'blech') s += '<rect x="' + (a + d * 1.4) + '" y="' + y1 + '" width="' + (fb - d * 2.8) + '" height="' + (y2 - y1) + '" fill="' + c + '"/><rect x="' + (a + d * 1.4) + '" y="' + y1 + '" width="' + (fb - d * 2.8) + '" height="' + (y2 - y1) + '" fill="url(#loch)"/>'; }
      for (i = 0; i <= felder; i++) s += '<path d="M' + (x0 + i * fb) + ' ' + oben + 'V' + boden + '" stroke="' + c + '" stroke-width="' + d + '"/>';
      s += '<path d="M' + (x0 - d) + ' ' + oben + 'H' + (x0 + L * m + d) + '" stroke="' + c + '" stroke-width="' + d * 1.5 + '" stroke-linecap="round"/><path d="M' + (x0 - d) + ' ' + (oben - d * 0.34) + 'H' + (x0 + L * m + d) + '" stroke="' + TON[fa][1] + '" stroke-width="' + d * 0.34 + '" stroke-linecap="round"/>';
      var o = Math.max(5, m * 0.05); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = '<defs><pattern id="loch" width="' + o + '" height="' + o + '" patternUnits="userSpaceOnUse"><circle cx="' + o / 2 + '" cy="' + o / 2 + '" r="' + o * 0.28 + '" fill="#e9eded"/></pattern></defs>' + s;
    }
    function rechnen() { var L = +r.value, p = METER[fa], z = FUELL[fu], von = Math.round(L * (p[0] + z[0]) / 50) * 50, bis = Math.round(L * (p[1] + z[1]) / 50) * 50, lt = L.toLocaleString('de-DE') + ' Meter'; r.style.setProperty('--voll', (L - 1) / 15 * 100 + '%'); r.setAttribute('aria-valuetext', lt); q('[data-laenge]').textContent = lt; q('[data-preis]').textContent = von.toLocaleString('de-DE') + ' bis ' + bis.toLocaleString('de-DE') + ' €'; q('[data-preistext]').textContent = 'mit Montage, ohne Treppe'; q('[data-weiter]').dataset.setze = 'Bauteil=Geländer|Nachricht=Geländer, ' + lt + ', ' + WORT[fu] + ', ' + WORT[fa] + '.'; malen(); }
    wahl(box, 'fuellung', function (w) { fu = w; rechnen(); }); wahl(box, 'farbe', function (w) { fa = w; rechnen(); }); r.addEventListener('input', rechnen); window.addEventListener('resize', malen); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  naht();
  gelaender();
})();
