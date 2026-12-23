/* Vorlage "Weinhandlung" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Weinglas zum Essen.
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
  var ZEITEN = [null, null, [11, 18.5], [11, 18.5], [11, 18.5], [11, 20], [10, 16]];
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
  /* Mengen wählen: Summe mitrechnen und ins Formularfeld „Bestellung“ schreiben.
     Name und Preis stehen in index.html am Element (data-name, data-preis). */
  function korb() {
    var zeilen = Array.prototype.slice.call(document.querySelectorAll('[data-menge]'));
    if (!zeilen.length) return;
    var f = document.querySelector('[data-form]'), feld = f && f.elements['Bestellung'];
    var summen = document.querySelectorAll('[data-korb-summe]'), zahlen = document.querySelectorAll('[data-korb-zahl]');
    function euro(x) { return x.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
    function rechnen() {
      var s = 0, n = 0, text = [];
      zeilen.forEach(function (z) {
        var m = Number(z.querySelector('output').value);
        z.classList.toggle('ist-gewaehlt', m > 0);
        z.querySelector('[data-weniger]').disabled = m === 0;
        if (m) { s += m * Number(z.dataset.preis); n += m; text.push(m + ' × ' + z.dataset.name); }
      });
      summen.forEach(function (x) { x.textContent = euro(s); });
      zahlen.forEach(function (x) { x.textContent = n === 1 ? '1 Flasche' : n + ' Flaschen'; });
      if (feld) feld.value = text.length ? text.join('\n') + '\nZusammen ' + euro(s) : '';
    }
    zeilen.forEach(function (z) {
      var o = z.querySelector('output');
      z.querySelector('[data-weniger]').addEventListener('click', function () { o.value = Math.max(0, Number(o.value) - 1); rechnen(); });
      z.querySelector('[data-mehr]').addEventListener('click', function () { o.value = Math.min(20, Number(o.value) + 1); rechnen(); });
    });
    rechnen();
  }

  /* Weinglas: Kontur als Kurve, der Wein ist die Flaeche unter einer gekippten Oberflaeche. Die Neigung folgt einem gedaempften Pendel,
     das vom Zeiger und vom Einschenken angestossen wird. */
  function glas() {
    var box = document.querySelector('[data-glas]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), D = JSON.parse(box.dataset.g), W, H, d, S, X, Y, wahl1 = 'lamm', farbe = [160, 28, 54], ziel = farbe.slice(), dicht = 0.86, zd = 0.86, voll = 0, soll = 0.4, neig = 0, nv = 0, hoch = 0, hv = 0, giess = 0, gv = 0, leer = false, kipp = 0, zk = 0, mx = null, sicht = false, an = false, letzt = 0, bl = [], tr = [];
    function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    function f(k, a) { return 'rgba(' + farbe.map(function (v) { return Math.round(Math.min(255, v * k)); }).join(',') + ',' + a + ')'; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; var k = W < 760; S = k ? Math.min(W * 0.27, H * 0.125) : Math.min(H * 0.235, W * 0.17); X = k ? W * 0.5 : W * 0.75; Y = k ? H * 0.088 : H * 0.17; }
    /* Halbe Breite des Kelchs auf Hoehe u (0 = Boden, 1 = Rand) */
    function br(u) { u = Math.max(0, Math.min(1, u)); return S * (Math.pow(Math.sin(Math.min(1, u / 0.44) * 1.5708), 0.62) - Math.max(0, u - 0.44) * Math.max(0, u - 0.44) * 0.98); }
    var KH = 2.05;
    function y(u) { return Y + S * KH * (1 - u); }
    function kelch(von, bis, off) { var i, n = 46, u; for (i = 0; i <= n; i++) { u = bis + (von - bis) * i / n; x[i ? 'lineTo' : 'moveTo'](br(u) - off, y(u)); } for (i = n; i >= 0; i--) { u = bis + (von - bis) * i / n; x.lineTo(-br(u) + off, y(u)); } }
    function malen(t) {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.translate(X, y(0)); x.rotate(kipp); x.translate(0, -y(0));
      var stiel = S * 1.42, fy = y(0) + stiel, g, i, u, b, sy, nb, ell;
      /* Lichtfleck auf dem Tisch */
      g = x.createRadialGradient(0, fy, 0, 0, fy, S * 1.5); g.addColorStop(0, f(1.3, 0.34 * Math.min(1, voll * 3))); g.addColorStop(1, f(1, 0)); x.save(); x.translate(0, fy); x.scale(1, 0.2); x.translate(0, -fy); x.fillStyle = g; x.beginPath(); x.arc(0, fy, S * 1.5, 0, 7); x.fill(); x.restore();
      /* Fuss und Stiel */
      g = x.createLinearGradient(-S * 0.7, 0, S * 0.7, 0); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.2, 'rgba(255,255,255,.1)'); g.addColorStop(0.6, 'rgba(255,255,255,.05)'); g.addColorStop(0.86, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,.6)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, fy, S * 0.7, S * 0.115, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1.2; x.stroke();
      x.beginPath(); x.moveTo(-S * 0.1, y(0) - 1); x.bezierCurveTo(-S * 0.03, y(0) + S * 0.16, -S * 0.036, fy - S * 0.4, -S * 0.05, fy - S * 0.16); x.quadraticCurveTo(-S * 0.09, fy - S * 0.05, -S * 0.3, fy - S * 0.01); x.lineTo(S * 0.3, fy - S * 0.01); x.quadraticCurveTo(S * 0.09, fy - S * 0.05, S * 0.05, fy - S * 0.16); x.bezierCurveTo(S * 0.036, fy - S * 0.4, S * 0.03, y(0) + S * 0.16, S * 0.1, y(0) - 1); g = x.createLinearGradient(-S * 0.07, 0, S * 0.07, 0); g.addColorStop(0, 'rgba(255,255,255,.72)'); g.addColorStop(0.3, 'rgba(255,255,255,.12)'); g.addColorStop(0.7, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); x.fillStyle = g; x.fill();
      /* Rueckwand */
      x.beginPath(); kelch(0, 1, 0); x.closePath(); g = x.createLinearGradient(-S, 0, S, 0); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(0.22, 'rgba(255,255,255,.03)'); g.addColorStop(0.8, 'rgba(255,255,255,.02)'); g.addColorStop(1, 'rgba(255,255,255,.2)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, y(1), br(1), S * 0.105, 0, Math.PI, 0); x.stroke();
      /* Wein */
      if (voll > 0.015) {
        sy = y(voll); b = br(voll); var w = neig - kipp, ta = Math.tan(w); nb = b * 1.04; ell = Math.max(2, S * 0.105 * b / S + Math.abs(hoch) * S * 0.12);
        x.save(); x.beginPath(); kelch(0.012, 1, S * 0.03); x.closePath(); x.clip();
        x.beginPath(); x.moveTo(-S * 1.2, sy - ta * -S * 1.2); x.lineTo(-nb, sy + ta * nb); for (i = -10; i <= 10; i++) { u = i / 10; x.lineTo(u * nb, sy - ta * u * nb + Math.sqrt(Math.max(0, 1 - u * u)) * ell + Math.sin(u * 5 + t / 90) * hoch * S * 0.05); } x.lineTo(S * 1.2, sy - ta * S * 1.2); x.lineTo(S * 1.2, y(0) + 4); x.lineTo(-S * 1.2, y(0) + 4); x.closePath();
        g = x.createLinearGradient(0, sy, 0, y(0)); g.addColorStop(0, f(1.12, dicht)); g.addColorStop(0.55, f(0.8, Math.min(1, dicht + 0.1))); g.addColorStop(1, f(0.62, Math.min(1, dicht + 0.12))); x.fillStyle = g; x.fill();
        g = x.createRadialGradient(-S * 0.3, sy + S * 0.4, 0, -S * 0.3, sy + S * 0.4, S * 0.85); var hell = farbe[1] > 100 ? 0.34 : 0.13; g.addColorStop(0, f(1.9, hell)); g.addColorStop(1, f(1.4, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fill(); x.globalCompositeOperation = 'source-over'; g = x.createLinearGradient(-nb, 0, nb, 0); var dk = farbe[1] > 100 ? 0.16 : 0.42; g.addColorStop(0, 'rgba(20,0,6,0)'); g.addColorStop(0.16, 'rgba(20,0,6,' + dk * 0.5 + ')'); g.addColorStop(0.5, 'rgba(20,0,6,' + dk + ')'); g.addColorStop(0.86, 'rgba(20,0,6,' + dk * 0.45 + ')'); g.addColorStop(1, 'rgba(20,0,6,0)'); x.fillStyle = g; x.fill();
        x.save(); x.translate(0, sy); x.rotate(-w); x.beginPath(); x.ellipse(0, 0, nb / Math.cos(w), ell, 0, 0, 7); g = x.createLinearGradient(-nb, 0, nb, 0); g.addColorStop(0, f(1.5, 0.95)); g.addColorStop(0.3, f(1.02, 0.92)); g.addColorStop(0.72, f(0.86, 0.92)); g.addColorStop(1, f(1.55, 0.95)); x.fillStyle = g; x.fill(); x.strokeStyle = f(2.6, 0.75); x.lineWidth = 1.4; x.stroke(); x.restore();
        x.fillStyle = 'rgba(255,255,255,.4)'; bl.forEach(function (q) { x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); }); x.restore();
      }
      /* Strahl aus der Flasche */
      if (giess > 0.01) { var ty = y(Math.max(0.02, voll)), sx = S * 0.42, oy = -30; g = x.createLinearGradient(-6, 0, 10, 0); g.addColorStop(0, f(1.7, 0.95)); g.addColorStop(0.5, f(1.1, 0.95)); g.addColorStop(1, f(0.8, 0.95)); x.fillStyle = g; x.beginPath(); var br1 = S * 0.05 * giess, w1 = Math.sin(t / 60) * 1.4; x.moveTo(sx - br1, oy); x.quadraticCurveTo(sx - br1 * 1.2, ty * 0.5, sx * 0.28 - br1 * 0.55 + w1, ty); x.lineTo(sx * 0.28 + br1 * 0.55 + w1, ty); x.quadraticCurveTo(sx + br1 * 1.2, ty * 0.5, sx + br1, oy); x.closePath(); x.fill(); }
      /* Vorderwand, Rand, Glanz */
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(1.3, S * 0.012); x.beginPath(); kelch(0, 1, 0); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(0, y(1), br(1), S * 0.105, 0, 0, Math.PI); x.stroke();
      x.save(); x.beginPath(); kelch(0.02, 0.985, S * 0.02); x.closePath(); x.clip(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); for (i = 0; i <= 20; i++) { u = 0.94 - i * 0.03; x[i ? 'lineTo' : 'moveTo'](-br(u) * 0.86, y(u)); } for (i = 20; i >= 0; i--) { u = 0.94 - i * 0.03; x.lineTo(-br(u) * (0.86 - 0.13 * Math.sin(i / 20 * 3.14)), y(u)); } x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); for (i = 0; i <= 20; i++) { u = 0.8 - i * 0.026; x[i ? 'lineTo' : 'moveTo'](br(u) * 0.9, y(u)); } for (i = 20; i >= 0; i--) { u = 0.8 - i * 0.026; x.lineTo(br(u) * (0.9 - 0.07 * Math.sin(i / 20 * 3.14)), y(u)); } x.fill(); x.restore(); x.restore();
    }
    function schritt(dt, t) {
      var i, a;
      if (leer) { voll -= dt * 0.95; if (voll <= 0) { voll = 0; leer = false; farbe = ziel.slice(); dicht = zd; bl = []; } } else if (voll < soll - 0.004) { gv += (1 - gv) * Math.min(1, dt * 6); voll += dt * 0.2 * gv * (0.45 + 1.2 * voll) * 1.7; hv += (Math.random() - 0.35) * dt * 9; nv += (Math.random() - 0.4) * dt * 5; if (Math.random() < 0.5) bl.push({ x: S * 0.1 + (Math.random() - 0.5) * S * 0.24, y: y(voll) + Math.random() * S * 0.22, r: 0.8 + Math.random() * 2.4, l: 1 }); } else gv += (0 - gv) * Math.min(1, dt * 12);
      giess = leer ? 0 : gv; kipp += (zk - kipp) * Math.min(1, dt * 7); a = -42 * neig - 1.5 * nv; nv += a * dt; neig += nv * dt; neig = Math.max(-0.42, Math.min(0.42, neig)); a = -70 * hoch - 3.5 * hv; hv += a * dt; hoch += hv * dt;
      bl.forEach(function (q) { q.y -= dt * 26; q.l -= dt * 0.8; }); bl = bl.filter(function (q) { return q.l > 0 && q.y > y(voll) + 3; });
    }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.033, (t - letzt) / 1000); letzt = t; schritt(dt, t); malen(t); requestAnimationFrame(lauf); }
    function karte(k) { var v = D[k]; wahl1 = k; box.querySelector('[data-w]').textContent = v[0]; box.querySelector('[data-t]').textContent = v[1]; box.querySelector('[data-p]').textContent = v[2]; box.querySelector('[data-c]').textContent = 'die Flasche, am besten bei ' + v[3]; ziel = rgb(v[4]); zd = v[5]; if (RUHIG) { farbe = ziel.slice(); dicht = zd; voll = soll; malen(0); } else if (voll < 0.02) { farbe = ziel.slice(); dicht = zd; } else leer = true; }
    wahl(box.querySelector('[data-wahl=essen]'), 'essen', karte); mass(); karte('lamm'); malen(0); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); malen(0); } }); if (RUHIG) return;
    box.addEventListener('pointermove', function (e) { if (mx !== null) { var v = Math.max(-60, Math.min(60, e.clientX - mx)); nv += v * 0.012; hv += Math.abs(v) * 0.004; zk = Math.max(-0.13, Math.min(0.13, v * 0.006)); } mx = e.clientX; clearTimeout(tr.z); tr.z = setTimeout(function () { zk = 0; mx = null; }, 90); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.3 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  korb();
  glas();
})();
