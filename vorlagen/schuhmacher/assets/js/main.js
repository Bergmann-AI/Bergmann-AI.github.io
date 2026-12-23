/* Vorlage "Schuhmacher" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schuhe blank polieren.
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
  var ZEITEN = [null, null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 13]];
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

  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Polieren: das matte Bild liegt auf einer Leinwand, das Tuch radiert es weich weg. Der Glanzstand wird in einem groben Raster ueber den Schuhen gezaehlt. */
  function putzen() {
    var box = document.querySelector('[data-putz]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), tuch = box.querySelector('.putz__tuch'), stand = box.querySelector('[data-stand]'), bild = box.querySelector('.putz__matt img') || box.querySelector('img.putz__matt') || box.querySelectorAll('img')[1], W, H, d, R, felder = [], von = null, lauf = 0, fertig = false, hand = false;
    function lage() { var iw = bild.naturalWidth || 16, ih = bild.naturalHeight || 9, s = Math.max(W / iw, H / ih), p = getComputedStyle(bild).objectPosition.split(' '), a = parseFloat(p[0]) / 100, b = parseFloat(p[1]) / 100; return [(W - iw * s) * a, (H - ih * s) * b, iw * s, ih * s]; }
    function neu() { W = box.clientWidth; H = box.clientHeight; d = Math.min(1.5, devicePixelRatio || 1); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); var l = lage(); x.globalCompositeOperation = 'source-over'; x.drawImage(bild, l[0], l[1], l[2], l[3]); box.classList.add('ist-bereit'); R = Math.max(46, Math.min(W, H) * 0.095); felder = []; var hoch = bild.naturalHeight > bild.naturalWidth, F = hoch ? [[0.30, 0.52, 0.2, 0.13], [0.66, 0.6, 0.26, 0.15]] : [[0.36, 0.52, 0.12, 0.2], [0.57, 0.56, 0.14, 0.26]]; F.forEach(function (f) { for (var i = -3; i <= 3; i++) for (var j = -3; j <= 3; j++) if (i * i + j * j < 11) felder.push([l[0] + l[2] * (f[0] + f[2] * i / 3.4), l[1] + l[3] * (f[1] + f[3] * j / 3.4), 0]); }); fertig = false; }
    function wisch(a, b) { var g, i, n, v = von || [a, b], w = Math.hypot(a - v[0], b - v[1]); n = Math.max(1, Math.ceil(w / (R * 0.22))); x.globalCompositeOperation = 'destination-out'; for (i = 1; i <= n; i++) { var p = v[0] + (a - v[0]) * i / n, q = v[1] + (b - v[1]) * i / n; g = x.createRadialGradient(p, q, 0, p, q, R); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(0.55, 'rgba(0,0,0,.17)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(p, q, R, 0, 6.3); x.fill(); felder.forEach(function (f) { var k = Math.hypot(f[0] - p, f[1] - q); if (k < R * 0.8) f[2] += 0.2 * (1 - k / R); }); } von = [a, b]; zahl(); }
    function zahl() { var n = 0; felder.forEach(function (f) { n += Math.min(1, f[2]); }); n = Math.min(100, Math.round(n / felder.length * 112)); if (n < 5) return; if (n >= 96 && !fertig) { fertig = true; c.style.transition = 'opacity .7s'; c.style.opacity = 0; stand.textContent = 'Blank. So sieht Leder aus, das wieder Fett bekommen hat.'; } else if (!fertig) stand.textContent = n + ' % Glanz'; }
    function zeig(a, b, dreh) { tuch.style.transform = 'translate(' + a + 'px,' + b + 'px) translate(-50%,-50%) rotate(' + (14 * Math.sin(dreh * 0.05)) + 'deg)'; tuch.style.opacity = 1; }
    function start() { if (!bild.complete || !bild.naturalWidth) { bild.addEventListener('load', start, { once: true }); bild.loading = 'eager'; return; } neu(); if (RUHIG) { var l = lage(), hoch = bild.naturalHeight > bild.naturalWidth; for (var i = 0; i < 60; i++) { von = null; wisch(l[0] + l[2] * ((hoch ? 0.66 : 0.57) + (hoch ? 0.22 : 0.11) * Math.sin(i * 1.3)), l[1] + l[3] * ((hoch ? 0.58 : 0.54) + (hoch ? 0.12 : 0.24) * Math.cos(i * 0.71))); } } }
    box.addEventListener('pointermove', function (e) { if (e.target.closest('a,button') || RUHIG && e.pointerType !== 'mouse') return; var b = box.getBoundingClientRect(), a = e.clientX - b.left, q = e.clientY - b.top; hand = true; lauf = 0; zeig(a, q, (a + q) * 0.12); wisch(a, q); });
    box.addEventListener('pointerdown', function (e) { var b = box.getBoundingClientRect(); von = null; if (!e.target.closest('a,button')) wisch(e.clientX - b.left, e.clientY - b.top); }); box.addEventListener('pointerleave', function () { von = null; tuch.style.opacity = 0; });
    function allein(ende) { var l = lage(), t0 = performance.now(), hoch = bild.naturalHeight > bild.naturalWidth, mein = lauf = t0; von = null; (function s(t) { if (lauf !== mein) return; var k = (t - t0) / 1000; if (k > ende) { lauf = 0; tuch.style.opacity = 0; von = null; return; } var u = (k % 4) / 4, links = Math.floor(k / 4) % 2 === 0, m = hoch ? (links ? [0.66, 0.6, 0.26, 0.14] : [0.3, 0.52, 0.2, 0.12]) : (links ? [0.57, 0.56, 0.13, 0.25] : [0.36, 0.52, 0.11, 0.2]), a = l[0] + l[2] * (m[0] + m[2] * Math.sin(u * 6.28 * 5) * (0.3 + 0.8 * u)), b = l[1] + l[3] * (m[1] + m[3] * Math.cos(u * 6.28 * 5) * (0.3 + 0.8 * Math.abs(1 - 2 * u))); zeig(a, b, k * 90); wisch(a, b); requestAnimationFrame(s); })(t0); }
    box.querySelector('[data-allein]').addEventListener('click', function () { if (fertig) { c.style.transition = 'none'; c.style.opacity = 1; neu(); } if (RUHIG) { c.style.opacity = 0; fertig = true; stand.textContent = 'Blank. So sieht Leder aus, das wieder Fett bekommen hat.'; } else allein(16); });
    start(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; c.style.opacity = 1; start(); } });
    if (!RUHIG) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); setTimeout(function () { if (!hand) allein(2.6); }, 500); } }, { threshold: 0.6 }).observe(box);
  }
  function wo() {
    var box = document.querySelector('[data-wo]');
    if (!box) return;
    var D = JSON.parse(box.dataset.wo), B = Array.prototype.slice.call(box.querySelectorAll('[data-stelle]')), weiter = box.querySelector('[data-wweiter]');
    function neu(b) { var v = D[b.dataset.stelle], n = b.textContent.trim(); B.forEach(function (e) { e.setAttribute('aria-pressed', String(e === b)); }); box.querySelector('[data-t]').textContent = v[0]; box.querySelector('[data-x]').textContent = v[1]; box.querySelector('[data-p]').textContent = v[2]; box.querySelector('[data-d]').textContent = v[3]; weiter.dataset.setze = 'Was=' + ({ Absatz: 'Absatz', Sohle: 'Sohle', Naht: 'Naht' }[n] || 'Anderes') + '|Nachricht=' + v[0] + ', ' + v[2] + ' laut Seite.'; }
    B.forEach(function (b) { b.addEventListener('click', function () { neu(b); }); }); neu(B[0]);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  putzen();
  wo();
})();
