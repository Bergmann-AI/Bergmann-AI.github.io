/* Vorlage "Café" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Milchkunst und Kuchenplan.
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
  var ZEITEN = [[9, 18], null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 18]];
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

  /* Milch in Crema: jeder Tropfen ist ein Vieleck. Ein neuer Tropfen schiebt alle alten nach aussen (Flaeche bleibt gleich),
     ein Strich zieht alles in der Naehe mit. So entstehen Herz, Tulpe und Blatt wie in der Kanne. */
  function tasse() {
    var box = document.querySelector('[data-tasse]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), satz = box.querySelector('[data-satz]'), w, h, cx, cy, R, T = [], plan = [], strahl = null, sicht = false, an = false, maus = null, menge = 0, korn, SATZ = { herz: 'Ein dicker Klecks, dann einmal quer durch. Fertig ist das Herz.', tulpe: 'Vier Kleckse hintereinander, jeder schiebt den letzten weiter.', blatt: 'Wackeln, dabei zurückziehen, am Ende durch die Mitte.', frei: 'Finger auf die Tasse, langsam wackeln, dann einmal durchziehen.' };
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); var s = w < 900; R = s ? Math.min(w * 0.36, h * 0.18) : Math.min(h * 0.345, w * 0.235); cx = s ? w * 0.47 : w * 0.7; cy = s ? h * 0.455 : h * 0.54; korn = document.createElement('canvas'); korn.width = korn.height = 600; var k = korn.getContext('2d'), i; for (i = 0; i < 5200; i++) { var a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 296, z = Math.random(); k.fillStyle = z > 0.5 ? 'rgba(250,196,120,' + (0.05 + 0.16 * z) + ')' : 'rgba(58,22,6,' + (0.05 + 0.2 * z) + ')'; k.beginPath(); k.arc(300 + Math.cos(a) * r + z * 9, 300 + Math.sin(a) * r, 0.7 + z * 1.900, 0, 6.3); k.fill(); } }
    function halten(p, i) { var l = Math.hypot(p[i], p[i + 1]); if (l > 0.985) { p[i] *= 0.985 / l; p[i + 1] *= 0.985 / l; } }
    function tropfen(u, v, r, braun) { var i, j, p, dx, dy, d, f, n = Math.max(26, Math.round(r * 420)); for (j = 0; j < T.length; j++) { p = T[j]; for (i = 0; i < p.length; i += 2) { dx = p[i] - u; dy = p[i + 1] - v; d = dx * dx + dy * dy + 1e-7; f = Math.sqrt(1 + r * r / d); p[i] = u + dx * f; p[i + 1] = v + dy * f; halten(p, i); } } p = new Float32Array(n * 2); for (i = 0; i < n; i++) { p[i * 2] = u + Math.cos(i / n * 6.28319) * r; p[i * 2 + 1] = v + Math.sin(i / n * 6.28319) * r; halten(p, i * 2); } p.braun = braun; T.push(p); if (T.length > 420) T.shift(); }
    function ziehen(u, v, du, dv, b) { for (var j = 0; j < T.length; j++) { var p = T[j]; for (var i = 0; i < p.length; i += 2) { var dx = p[i] - u, dy = p[i + 1] - v, f = Math.exp(-(dx * dx + dy * dy) / (2 * b * b)); p[i] += du * f; p[i + 1] += dv * f; halten(p, i); } } }
    /* Ablauf: Liste kleiner Schritte, je Bild einer */
    function giessen(art) {
      var P = [], i, k; T = []; strahl = null;
      function klecks(u, v, n, r, wa) { for (var i = 0; i < n; i++) P.push(['t', u + Math.sin(i * 0.9) * (wa || 0), v, r]); } function strich(v0, v1, n, b, k0) { for (var i = 0; i < n; i++) { var a = v0 + (v1 - v0) * i / n; P.push(['z', 0, a, 0, (v1 - v0) / n * k0, b]); } } function pause(n) { for (var i = 0; i < n; i++) P.push(['p']); }
      if (art === 'herz') { klecks(0, 0.02, 62, 0.082, 0.16); pause(12); strich(-0.95, 0.95, 40, 0.17, 0.42); }
      if (art === 'tulpe') { [[-0.05, 22, 0.085], [0.2, 16, 0.078], [0.42, 12, 0.07], [0.62, 8, 0.062]].forEach(function (b) { P.push(['b', 0, b[0], 0.2]); klecks(0, b[0], b[1], b[2], 0.07); pause(8); }); strich(0.95, -0.7, 40, 0.09, 0.5); }
      if (art === 'blatt') { for (i = 0; i < 330; i++) { k = i / 329; P.push(['t', Math.sin(i * 0.15) * (0.46 - 0.26 * k) * Math.min(1, i / 20), -0.34 + 1.02 * k, 0.036 - 0.008 * k]); } pause(8); strich(0.95, -0.85, 46, 0.055, 0.62); }
      plan = P; satz.textContent = SATZ[art]; if (RUHIG) { while (plan.length) schritt(); strahl = null; malen(); }
    }
    function schritt() { var s = plan.shift(); if (!s) { strahl = null; return; } if (s[0] === 'b') tropfen(s[1], s[2], s[3], true); else if (s[0] === 't') { tropfen(s[1], s[2], s[3]); strahl = [s[1], s[2], s[3]]; } else if (s[0] === 'z') { ziehen(s[1], s[2], s[3], s[4], s[5]); strahl = [s[1], s[2], 0.018]; } else strahl = null; }
    function malen() {
      var g, i, j, p, n, G = 1.36 * R; x.clearRect(0, 0, w, h); x.save(); x.translate(cx, cy);
      /* Untertasse */ x.fillStyle = 'rgba(60,72,20,.28)'; x.beginPath(); x.arc(R * 0.05, R * 0.11, R * 1.72, 0, 6.3); x.fill(); g = x.createLinearGradient(-R * 1.6, -R * 1.6, R * 1.6, R * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe5cd'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.68, 0, 6.3); x.fill(); x.lineWidth = R * 0.035; x.strokeStyle = '#7d9140'; x.beginPath(); x.arc(0, 0, R * 1.6, 0, 6.3); x.stroke(); x.lineWidth = R * 0.012; x.strokeStyle = 'rgba(90,96,60,.35)'; x.beginPath(); x.arc(0, 0, R * 1.34, 0, 6.3); x.stroke();
      /* Schatten und Henkel */ x.fillStyle = 'rgba(70,74,44,.3)'; x.beginPath(); x.arc(R * 0.05, R * 0.1, R * 1.17, 0, 6.3); x.fill(); x.save(); x.rotate(0.62); x.fillStyle = 'rgba(70,74,44,.26)'; x.beginPath(); x.roundRect(R * 0.98, -R * 0.02, R * 0.78, R * 0.26, R * 0.12); x.fill(); g = x.createLinearGradient(0, -R * 0.13, 0, R * 0.13); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f3f4ea'); g.addColorStop(1, '#c9ceb8'); x.fillStyle = g; x.beginPath(); x.roundRect(R * 0.94, -R * 0.12, R * 0.78, R * 0.24, R * 0.12); x.fill(); x.restore();
      g = x.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d6dac6'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.12, 0, 6.3); x.fill(); g = x.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#b9bca9'); g.addColorStop(1, '#fbfbf4'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.055, 0, 6.3); x.fill();
      /* Kaffee */ x.save(); x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.clip(); g = x.createRadialGradient(0, 0, R * 0.1, 0, 0, R); g.addColorStop(0, '#a75c26'); g.addColorStop(0.72, '#8c4517'); g.addColorStop(0.95, '#5f2a0c'); g.addColorStop(1, '#3d1806'); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); x.drawImage(korn, -R, -R, 2 * R, 2 * R);
      x.lineWidth = Math.max(0.6, R * 0.0035); x.lineJoin = 'round'; for (j = 0; j < T.length; j++) { p = T[j]; n = p.length; x.fillStyle = x.strokeStyle = p.braun ? '#8f4719' : '#fff3df'; x.beginPath(); x.moveTo((p[n - 2] + p[0]) / 2 * R, (p[n - 1] + p[1]) / 2 * R); for (i = 0; i < n; i += 2) { var q = (i + 2) % n; x.quadraticCurveTo(p[i] * R, p[i + 1] * R, (p[i] + p[q]) / 2 * R, (p[i + 1] + p[q + 1]) / 2 * R); } x.closePath(); x.fill(); x.stroke(); }
      x.globalAlpha = 0.28; x.globalCompositeOperation = 'multiply'; x.drawImage(korn, -R, -R, 2 * R, 2 * R); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; g = x.createRadialGradient(R * 0.1, R * 0.12, R * 0.72, 0, 0, R); g.addColorStop(0, 'rgba(50,18,4,0)'); g.addColorStop(1, 'rgba(50,18,4,.42)'); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
      if (strahl) { var a = strahl[0] * R, b = strahl[1] * R, r = Math.max(3, strahl[2] * R * 0.5); x.fillStyle = 'rgba(70,30,8,.25)'; x.beginPath(); x.ellipse(a + r * 0.9, b + r * 0.7, r * 1.3, r * 1.1, 0, 0, 6.3); x.fill(); g = x.createRadialGradient(a - r * 0.3, b - r * 0.4, 0, a, b, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f2dfc2'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 6.3); x.fill(); } x.restore(); x.restore();
    }
    function lauf() { if (!sicht) { an = false; return; } if (maus) { var dx = maus.x - maus.a, dy = maus.y - maus.b, l = Math.hypot(dx, dy), n = Math.min(6, Math.ceil(l / 0.04)) || 1, i; if (l > 0.075) for (i = 1; i <= n; i++) ziehen(maus.a + dx * i / n, maus.b + dy * i / n, dx / n, dy / n, 0.075); else if (Math.hypot(maus.x, maus.y) < 0.96) tropfen(maus.x, maus.y, 0.056); strahl = [maus.x, maus.y, l > 0.075 ? 0.018 : 0.06]; maus.a = maus.x; maus.b = maus.y; malen(); } else if (plan.length) { schritt(); if (plan.length > 60) schritt(); if (plan.length > 160) schritt(); malen(); } else if (strahl) { strahl = null; malen(); } requestAnimationFrame(lauf); }
    function ort(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left - cx) / R, (e.clientY - b.top - cy) / R]; }
    mass(); malen(); window.addEventListener('resize', function () { mass(); malen(); });
    var gewaehlt = 'herz'; wahl(box, 'muster', function (k) { gewaehlt = k; giessen(k); malen(); }); if (RUHIG) { giessen('herz'); return; }
    c.addEventListener('pointerdown', function (e) { var p = ort(e); if (Math.hypot(p[0], p[1]) > 1.05) return; e.preventDefault(); if (gewaehlt !== 'frei' && !plan.length) { T = []; gewaehlt = 'frei'; satz.textContent = SATZ.frei; box.querySelectorAll('[data-wert]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); } plan = []; maus = { x: p[0], y: p[1], a: p[0], b: p[1] }; try { c.setPointerCapture(e.pointerId); } catch (f) {} });
    c.addEventListener('pointermove', function (e) { var p = ort(e); c.style.cursor = Math.hypot(p[0], p[1]) < 1 ? 'crosshair' : ''; if (maus) { maus.x = p[0]; maus.y = p[1]; } }); c.addEventListener('touchmove', function (e) { if (maus) e.preventDefault(); }, { passive: false }); ['pointerup', 'pointercancel'].forEach(function (k) { window.addEventListener(k, function () { maus = null; }); });
    var los = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (e[0].intersectionRatio > 0.5 && !los) { los = true; giessen('herz'); } if (sicht && !an) { an = true; requestAnimationFrame(lauf); } }, { threshold: [0.05, 0.52] }).observe(box);
  }

  /* Kuchenplan: heutiger Tag ist vorgewaehlt */
  function kuchen() {
    var box = document.querySelector('[data-kuchen]'); if (!box) return; var K = Array.prototype.slice.call(box.querySelectorAll('.tag')), B = Array.prototype.slice.call(box.querySelectorAll('.kbild')), N = ['kaese', 'schoko', 'quark'];
    function setzen(k) { K.forEach(function (b) { b.setAttribute('aria-pressed', String(b === k)); }); B.forEach(function (b, i) { b.classList.toggle('ist-an', N[i] === k.dataset.bild); }); }
    K.forEach(function (b) { b.addEventListener('click', function () { setzen(b); }); }); var heute = new Date().getDay(), h = K.filter(function (b) { return +b.dataset.tag === heute; })[0]; if (h) h.querySelector('span').textContent = 'Heute'; setzen(h || K[0]);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tasse();
  kuchen();
})();
