/* Vorlage "Hörakustiker" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Satz ohne hohe Töne und Eigenanteil.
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
  var ZEITEN = [null, [9, 18], [9, 18], [9, 13], [9, 18], [9, 18], null];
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

  /* Hoeren: jede Lautgruppe hat Tonhoehe und Lautstaerke. Liegt sie ueber der Hoerkurve, verschwindet sie */
  var LAUT = { s: [5500, 29], 'ß': [5500, 29], z: [5500, 31], x: [5500, 31], f: [5000, 26], v: [4600, 27], t: [3500, 33], k: [2800, 34], c: [2800, 34], q: [2800, 34], p: [2200, 31], h: [2100, 29], g: [2000, 37], d: [1200, 39], b: [600, 38], r: [1000, 43], l: [800, 43], j: [600, 41], m: [400, 41], n: [500, 41], w: [500, 39], a: [1000, 52], e: [1500, 50], i: [1800, 48], o: [600, 52], u: [400, 50], 'ä': [1300, 50], 'ö': [1200, 50], 'ü': [1500, 48] };
  function hoeren() {
    var box = document.querySelector('[data-hoeren]');
    if (!box) return;
    var q = function (n) { return box.querySelector(n); }, r = q('input'), satz = q('[data-satz]'), stellen = [], laute = Array.prototype.slice.call(box.querySelectorAll('[data-hz]')), kurve = q('.kurve');
    function schwelle(f, v) { var o = Math.log2(f / 125) / 6; return v * (0.16 + 1.02 / (1 + Math.exp(-(o - 0.6) * 11))); }
    function setzen(t) { satz.innerHTML = ''; stellen = []; var alt = document.createElement('span'); alt.className = 'nur-vorlesen'; alt.textContent = t; satz.appendChild(alt); t.split(' ').forEach(function (w, n, alle) { var b = document.createElement('span'); b.className = 'wort'; b.setAttribute('aria-hidden', 'true'); for (var i = 0; i < w.length; i++) { var z = w[i].toLowerCase(), s = document.createElement('span'), p = LAUT[z], e = w.toLowerCase(); if (p && ((z === 's' && e.substr(i, 3) === 'sch') || (z === 'c' && e[i + 1] === 'h') || (z === 'h' && e[i - 1] === 'c'))) p = [3200, 34]; s.textContent = w[i]; if (p) stellen.push([s, p[0], p[1]]); b.appendChild(s); } satz.appendChild(b); if (n < alle.length - 1) satz.appendChild(document.createTextNode(' ')); }); }
    function zeichnen() {
      var v = +r.value, d = '', i; r.style.setProperty('--voll', v / 70 * 100 + '%'); q('[data-stufe]').textContent = v < 8 ? 'keiner' : v < 26 ? 'leicht' : v < 46 ? 'mittel' : 'stark'; r.setAttribute('aria-valuetext', q('[data-stufe]').textContent);
      stellen.forEach(function (s) { var a = Math.max(0, Math.min(1, (schwelle(s[1], v) - s[2] + 6) / 17)); s[0].style.opacity = 1 - a * 0.96; });
      laute.forEach(function (s) { var a = Math.max(0, Math.min(1, (schwelle(+s.dataset.hz, v) - s.dataset.db + 5) / 12)); s.style.opacity = 1 - a * 0.84; });
      for (i = 0; i <= 60; i++) d += (i ? 'L' : 'M') + (i / 60 * 1000).toFixed(1) + ' ' + (schwelle(125 * Math.pow(2, i / 10), v) / 85 * 300).toFixed(1); q('[data-linie]').setAttribute('d', d); q('[data-flaeche]').setAttribute('d', d + 'L1000 0L0 0z'); klang();
    }
    /* Ton: Voegel, Klingel und eine tiefe Stimme aus Tongeneratoren, dahinter Filter nach der Hoerkurve */
    var ac = null, f1, f2, aus, taste = q('[data-ton]'), uhr = 0;
    function klang() { if (!ac) return; var v = +r.value, t = ac.currentTime; f1.gain.setTargetAtTime(-schwelle(1500, v) * 0.8, t, 0.06); f2.frequency.setTargetAtTime(9000 * Math.pow(0.055, v / 70), t, 0.06); }
    function ton(f0, f3, dauer, laut, wann, typ) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wann; o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f3, t + dauer); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + dauer * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(f1); o.start(t); o.stop(t + dauer + 0.05); }
    function runde() { var i, a = Math.random() * 0.3; for (i = 0; i < 5; i++) ton(3600 + Math.random() * 1400, 4800 + Math.random() * 1200, 0.09, 0.07, a + i * 0.13); for (i = 0; i < 6; i++) ton(118 + Math.random() * 34, 104 + Math.random() * 22, 0.2, 0.16, 0.1 + i * 0.27, 'sawtooth'); if (Math.random() > 0.55) { ton(2100, 2090, 0.5, 0.06, 1.1); ton(1660, 1650, 0.7, 0.06, 1.45); } }
    function stopp() { clearInterval(uhr); if (ac) { ac.close(); ac = null; } taste.setAttribute('aria-pressed', 'false'); taste.textContent = 'Geräusche anhören'; }
    taste.addEventListener('click', function () { var A = window.AudioContext || window.webkitAudioContext; if (ac || !A) { stopp(); return; } ac = new A(); f1 = ac.createBiquadFilter(); f1.type = 'highshelf'; f1.frequency.value = 1400; f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; aus = ac.createGain(); aus.gain.value = 0.7; f1.connect(f2); f2.connect(aus); aus.connect(ac.destination); klang(); runde(); uhr = setInterval(runde, 2000); taste.setAttribute('aria-pressed', 'true'); taste.textContent = 'Ton aus'; });
    new IntersectionObserver(function (e) { if (!e[0].isIntersecting && ac) stopp(); }).observe(box);
    var lauf = 0; r.addEventListener('input', function () { lauf++; zeichnen(); }); wahl(box, 'satz', function (v) { setzen(v); zeichnen(); }); setzen(satz.textContent); zeichnen(); if (RUHIG) return; r.value = 0; zeichnen();
    new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); setTimeout(function () { var n = ++lauf, t0 = 0; if (n > 1) return; requestAnimationFrame(function s(t) { if (n !== lauf) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / 2600); r.value = 42 * (p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); zeichnen(); if (p < 1) requestAnimationFrame(s); }); }, 900); }, { threshold: 0.5 }).observe(box);
  }

  /* Kosten: Zuzahlung 10 Euro je Geraet, Aufpreis je Geraet steht am Knopf */
  function kosten() {
    var box = document.querySelector('[data-kosten]');
    if (!box) return;
    var k = Array.prototype.slice.call(box.querySelectorAll('[data-klasse]')), n = 2, frei = 0, a = 0, eur = function (z) { return z.toLocaleString('de-DE') + ' €'; };
    function rechnen() { var z = frei ? 0 : 10; k.forEach(function (b) { b.querySelector('[data-k]').textContent = eur((+b.dataset.klasse + z) * n); }); box.querySelector('[data-summe]').textContent = eur((a + z) * n); box.querySelector('[data-satz2]').textContent = n > 1 ? 'für beide Ohren, einmalig' : 'für ein Ohr, einmalig'; }
    k.forEach(function (b) { b.addEventListener('click', function () { a = +b.dataset.klasse; k.forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); rechnen(); }); }); wahl(box, 'ohren', function (v) { n = +v; rechnen(); }); wahl(box, 'frei', function (v) { frei = +v; rechnen(); }); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  hoeren();
  kosten();
})();
