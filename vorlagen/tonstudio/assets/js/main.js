/* Vorlage "Tonstudio" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Mischpult.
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
  var ZEITEN = [[], [], [12, 22], [12, 22], [12, 22], [12, 22], [11, 20]];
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

  /* Mischpult: vier Spuren werden im Browser erzeugt, die Wellenform zeigt den echten Ton. */
  function misch() {
    var box = document.querySelector('[data-misch]');
    if (!box) return;
    var SP = ['drum', 'bass', 'keys', 'git'], FA = ['#ff5d4d', '#ffc93d', '#5db8ff', '#7fdc7a'], w = box.querySelector('.misch__wellen'), y = w.getContext('2d'), vu = box.querySelector('.misch__vu'), z = vu.getContext('2d'), los = box.querySelector('[data-los]'), BPM = 92, S = 60 / BPM, LEN = 32 * S, SR = 22050, lied = null, spitzen = null, laut = [0.75, 0.75, 0.75, 0.75], stumm = [false, false, false, false], fassung = 'mix', raum = 'zimmer', ac = null, kn = null, spielt = false, t0 = 0, zeiger = [0, 0], W, H, d;
    var AO = window.OfflineAudioContext || window.webkitOfflineAudioContext, AK = window.AudioContext || window.webkitAudioContext;
    function rausch(c, l) { var b = c.createBuffer(1, SR * l, SR), D = b.getChannelData(0), s = 7; for (var i = 0; i < D.length; i++) { s = (s * 16807) % 2147483647; D[i] = s / 1073741823 - 1; } return b; }
    function huelle(g, t, a, v, r) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r); }
    var AK4 = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 261.63, 329.63, 392], [196, 246.94, 293.66, 392]], GR = [55, 43.65, 65.41, 49];
    var BAU = {
      drum: function (c) { var n = rausch(c, 1); function kick(t, v) { var o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.09); huelle(g, t, 0.002, v, 0.30); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.4); } function ger(t, typ, f, q, v, r) { var s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; k.type = typ; k.frequency.value = f; k.Q.value = q; huelle(g, t, 0.001, v, r); s.connect(k).connect(g).connect(c.destination); s.start(t, (t * 0.37) % 0.6); s.stop(t + r + 0.05); } function snare(t, v) { ger(t, 'bandpass', 1900, 0.6, v, 0.17); var o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(215, t); o.frequency.exponentialRampToValueAtTime(165, t + 0.06); huelle(g, t, 0.001, v * 0.55, 0.11); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.2); } for (var b = 0; b < 8; b++) { var a = b * 4 * S; kick(a, 0.95); kick(a + 1.5 * S + 0.02, 0.6); kick(a + 2.5 * S, 0.85); if (b % 2) kick(a + 3.75 * S, 0.5); snare(a + S, 0.7); snare(a + 3 * S, 0.75); if (b === 7) { snare(a + 3.33 * S, 0.45); snare(a + 3.5 * S, 0.5); snare(a + 3.75 * S, 0.7); } for (var i = 0; i < 8; i++) ger(a + i * 0.5 * S + (i % 2 ? 0.024 : 0), 'highpass', 7200, 0.5, i % 2 ? 0.13 : 0.22, i === 7 && b % 4 === 3 ? 0.3 : 0.045); } },
      bass: function (c) { for (var b = 0; b < 8; b++) { var f = GR[b % 4], a = b * 4 * S; [[0, 1, 1.3], [1.5, 1, 0.4], [2, 1.5, 0.4], [2.5, 1, 0.9], [3.5, b % 2 ? 1.335 : 1.122, 0.42]].forEach(function (q) { var t = a + q[0] * S, o = c.createOscillator(), o2 = c.createOscillator(), k = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = f * q[1]; o2.frequency.value = f * q[1]; k.type = 'lowpass'; k.frequency.setValueAtTime(900, t); k.frequency.exponentialRampToValueAtTime(190, t + 0.28); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55, t + 0.008); g.gain.setTargetAtTime(0.0001, t + q[2] * S * 0.75, 0.05); o.connect(k); o2.connect(k); k.connect(g).connect(c.destination); o.start(t); o2.start(t); o.stop(t + q[2] * S + 0.3); o2.stop(t + q[2] * S + 0.3); }); } },
      keys: function (c) { function ton(f, t, l, v) { var o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); o.frequency.value = f; m.frequency.value = f * 2; mg.gain.setValueAtTime(f * 1.5 * v * 6, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.5); m.connect(mg).connect(o.frequency); huelle(g, t, 0.005, v, l); o.connect(g).connect(c.destination); o.start(t); m.start(t); o.stop(t + l + 0.1); m.stop(t + l + 0.1); } for (var b = 0; b < 8; b++) { var a = b * 4 * S, A = AK4[b % 4]; A.forEach(function (f, i) { ton(f, a + i * 0.012, 2.1 * S, 0.17); ton(f, a + 1.5 * S + i * 0.008, 0.6 * S, 0.11); ton(f, a + 2.5 * S + i * 0.01, 1.6 * S, 0.14); }); if (b % 2) ton(A[3] * 2, a + 3.25 * S, 0.8, 0.10); } },
      git: function (c) { function zupf(f, t, l, v) { var N = Math.round(SR / f), n = Math.floor(SR * l), b = c.createBuffer(1, n, SR), D = b.getChannelData(0), R = new Float32Array(N), s = Math.round(f * 13) + 5, i, p = 0; for (i = 0; i < N; i++) { s = (s * 16807) % 2147483647; R[i] = s / 1073741823 - 1; } for (i = 1; i < N; i++) R[i] = R[i] * 0.55 + R[i - 1] * 0.45; for (i = 0; i < n; i++) { D[i] = R[p]; var q = (p + 1) % N; R[p] = (R[p] * 0.5 + R[q] * 0.5) * 0.9962; p = q; } var q2 = c.createBufferSource(), g = c.createGain(); q2.buffer = b; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + l * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + l); q2.connect(g).connect(c.destination); q2.start(t); } var M = [[0.5, 659.3], [1, 587.3], [1.5, 523.3], [2.5, 440], [4.5, 523.3], [5, 587.3], [5.5, 523.3], [6.5, 440], [8, 392], [8.5, 440], [9, 523.3], [10.5, 659.3], [11, 587.3], [12.5, 493.9], [13, 523.3], [13.5, 587.3], [14.5, 493.9], [16.5, 659.3], [17, 784], [17.5, 659.3], [18.5, 587.3], [20, 523.3], [20.5, 587.3], [21, 659.3], [22.5, 523.3], [24, 784], [25, 659.3], [25.5, 587.3], [26.5, 523.3], [28, 587.3], [29, 493.9], [30, 440]]; M.forEach(function (q) { zupf(q[1], q[0] * S + 0.012, 1.5, 0.50); }); for (var b = 0; b < 8; b++) [0, 1, 2, 3].forEach(function (i) { zupf(AK4[b % 4][i], b * 4 * S + 3 * S + i * 0.03, 0.9, 0.17); }); } };
    function rechnen() { if (!AO) return Promise.reject(); return Promise.all(SP.map(function (k) { var c = new AO(1, Math.floor(LEN * SR), SR); BAU[k](c); return new Promise(function (ok) { var p = c.startRendering(); c.oncomplete = function (e) { ok(e.renderedBuffer); }; if (p && p.catch) p.catch(function () { }); }); })).then(function (b) { lied = b; spitzen = b.map(function (q) { var D = q.getChannelData(0), n = 1400, s = Math.floor(D.length / n), A = []; for (var i = 0; i < n; i++) { var hi = 0, r = 0; for (var j = i * s; j < (i + 1) * s; j += 2) { var v = Math.abs(D[j]); if (v > hi) hi = v; r += v * v; } A.push([hi, Math.sqrt(r / s * 2)]); } var m = Math.max.apply(null, A.map(function (x) { return x[0]; })); return A.map(function (x) { return [x[0] / m, x[1] / m]; }); }); }); }
    function mass() { W = w.clientWidth; H = w.clientHeight; d = Math.min(2, devicePixelRatio || 1); w.width = W * d; w.height = H * d; y.setTransform(d, 0, 0, d, 0, 0); }
    var ROH = [1.45, 0.5, 0.42, 1.25], PAN = [0, 0, -0.38, 0.42];
    function pegel(i) { return stumm[i] ? 0 : Math.pow(laut[i] / 0.75, 1.7) * (fassung === 'roh' ? ROH[i] : 1); }
    function wellen(zeit) { y.clearRect(0, 0, W, H); var z4 = H / 4, sp = W < 700 ? 4 : 5, n = Math.floor(W / sp), pos = zeit / LEN, i, j; for (i = 0; i < 4; i++) { var m = z4 * (i + 0.5), k = Math.min(1.25, pegel(i)); y.fillStyle = 'rgba(255,255,255,.05)'; y.fillRect(0, z4 * i + 3, W, z4 - 6); for (j = 0; j < n; j++) { var q = spitzen ? spitzen[i][Math.floor(j / n * 1400)] : [0.02, 0.02], h = Math.max(1, q[0] * k * z4 * 0.42), da = j / n <= pos; y.globalAlpha = da ? 1 : 0.38; y.fillStyle = FA[i]; y.fillRect(j * sp, m - h, sp - 2, h * 2); } y.globalAlpha = 1; } y.fillStyle = 'rgba(255,255,255,.12)'; for (i = 1; i < 8; i++) y.fillRect(Math.round(W * i / 8), 0, 1, H); y.fillStyle = '#fff'; y.fillRect(Math.round(pos * W) - 1, 0, 2, H); y.beginPath(); y.moveTo(pos * W - 7, 0); y.lineTo(pos * W + 7, 0); y.lineTo(pos * W, 10); y.fill(); }
    function uhr() { z.clearRect(0, 0, 640, 250); [0, 1].forEach(function (k) { var x = k * 325, cx = x + 157, cy = 262, r = 168; z.save(); z.beginPath(); z.roundRect ? z.roundRect(x, 0, 315, 250, 14) : z.rect(x, 0, 315, 250); z.clip(); var g = z.createRadialGradient(cx, 250, 20, cx, 150, 240); g.addColorStop(0, '#fff3d3'); g.addColorStop(0.6, '#f3d99f'); g.addColorStop(1, '#c79b50'); z.fillStyle = g; z.fillRect(x, 0, 315, 250); z.lineWidth = 3; z.strokeStyle = '#1b1712'; z.beginPath(); z.arc(cx, cy, r, -2.33, -1.12); z.stroke(); z.strokeStyle = '#c4221a'; z.lineWidth = 9; z.beginPath(); z.arc(cx, cy, r + 3, -1.12, -0.80); z.stroke(); z.font = '600 19px "Mada", sans-serif'; z.textAlign = 'center'; [[-20, 0], [-10, 0.24], [-7, 0.36], [-5, 0.46], [-3, 0.58], [-1, 0.72], [0, 0.79], [1, 0.87], [3, 1]].forEach(function (q) { var a = -2.33 + q[1] * 1.53, co = Math.cos(a), si = Math.sin(a); z.strokeStyle = z.fillStyle = q[0] > 0 ? '#c4221a' : '#1b1712'; z.lineWidth = 2.5; z.beginPath(); z.moveTo(cx + co * r, cy + si * r); z.lineTo(cx + co * (r + 13), cy + si * (r + 13)); z.stroke(); z.fillText(Math.abs(q[0]), cx + co * (r + 29), cy + si * (r + 29) + 6); }); z.fillStyle = '#1b1712'; z.font = '700 30px "Advent Pro", sans-serif'; z.fillText('VU', cx, 178); var a = -2.36 + Math.min(1.06, zeiger[k]) * 1.53; z.strokeStyle = 'rgba(0,0,0,.18)'; z.lineWidth = 5; z.beginPath(); z.moveTo(cx + 5, cy + 5); z.lineTo(cx + 5 + Math.cos(a) * (r + 8), cy + 5 + Math.sin(a) * (r + 8)); z.stroke(); z.strokeStyle = '#16120d'; z.lineWidth = 3; z.beginPath(); z.moveTo(cx, cy); z.lineTo(cx + Math.cos(a) * (r + 12), cy + Math.sin(a) * (r + 12)); z.stroke(); z.fillStyle = '#16120d'; z.beginPath(); z.arc(cx, 252, 30, 0, 7); z.fill(); z.restore(); }); }
    function hall(l, dunkel) { var b = ac.createBuffer(2, ac.sampleRate * l, ac.sampleRate); for (var k = 0; k < 2; k++) { var D = b.getChannelData(k), a = 0; for (var i = 0; i < D.length; i++) { var q = i / D.length; a += ((Math.random() * 2 - 1) - a) * (dunkel ? 0.55 - 0.4 * q : 0.8); D[i] = a * Math.pow(1 - q, dunkel ? 2.4 : 3.2); } } return b; }
    function aufbauen() { ac = new AK(); kn = { g: [], p: [], an: [] }; kn.bus = ac.createGain(); kn.komp = ac.createDynamicsCompressor(); kn.komp.threshold.value = -16; kn.komp.ratio.value = 3; kn.hoch = ac.createBiquadFilter(); kn.hoch.type = 'highshelf'; kn.hoch.frequency.value = 4200; kn.mid = ac.createBiquadFilter(); kn.mid.type = 'peaking'; kn.mid.frequency.value = 420; kn.aus = ac.createGain(); kn.aus.gain.value = 0; kn.hz = ac.createConvolver(); kn.hk = ac.createConvolver(); kn.hz.buffer = hall(0.5, false); kn.hk.buffer = hall(3.4, true); kn.sz = ac.createGain(); kn.sk = ac.createGain(); kn.send = ac.createGain(); kn.nz = ac.createGain(); var r = ac.createBufferSource(), rb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), D = rb.getChannelData(0); for (var i = 0; i < D.length; i++) D[i] = (Math.random() * 2 - 1) * 0.5; r.buffer = rb; r.loop = true; r.connect(kn.nz).connect(kn.bus); r.start(); lied.forEach(function (b, i) { var g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); g.connect(p); p.connect(kn.bus); if (i !== 1) p.connect(kn.send); kn.g.push(g); kn.p.push(p); }); kn.send.connect(kn.sz).connect(kn.hz).connect(kn.bus); kn.send.connect(kn.sk).connect(kn.hk).connect(kn.bus); kn.bus.connect(kn.mid).connect(kn.hoch).connect(kn.komp).connect(kn.aus).connect(ac.destination); var sp = ac.createChannelSplitter(2); kn.aus.connect(sp); [0, 1].forEach(function (k) { var a = ac.createAnalyser(); a.fftSize = 1024; sp.connect(a, k); kn.an.push(a); }); }
    function stellen() { if (!ac) return; var n = ac.currentTime, mix = fassung === 'mix', T = 0.05; lied.forEach(function (b, i) { kn.g[i].gain.setTargetAtTime(pegel(i) * 0.75, n, T); if (kn.p[i].pan) kn.p[i].pan.setTargetAtTime(mix ? PAN[i] : 0, n, T); }); kn.sz.gain.setTargetAtTime(mix && raum === 'zimmer' ? 0.55 : 0, n, T); kn.sk.gain.setTargetAtTime(mix && raum === 'kirche' ? 0.42 : 0, n, T); kn.hoch.gain.setTargetAtTime(mix ? 3.5 : -7, n, T); kn.mid.gain.setTargetAtTime(mix ? -2.5 : 6, n, T); kn.komp.threshold.setTargetAtTime(mix ? -18 : 0, n, T); kn.nz.gain.setTargetAtTime(mix ? 0 : 0.012, n, T); kn.aus.gain.setTargetAtTime(spielt ? (mix ? 0.95 : 0.62) : 0, n, 0.04); }
    var quellen = [], stand = 0;
    function start() { if (!lied || !AK) return; if (!ac) aufbauen(); if (ac.resume) ac.resume(); quellen = lied.map(function (b, i) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(kn.g[i]); s.start(ac.currentTime + 0.06, stand); return s; }); t0 = ac.currentTime + 0.06 - stand; spielt = true; stellen(); knopf(); requestAnimationFrame(lauf); }
    function halt() { stand = zeit(); spielt = false; stellen(); var q = quellen; setTimeout(function () { q.forEach(function (s) { try { s.stop(); } catch (e) { } }); }, 220); knopf(); }
    function zeit() { return spielt ? (((ac.currentTime - t0) % LEN) + LEN) % LEN : stand; }
    function knopf() { los.textContent = spielt ? 'Anhalten' : 'Lied abspielen'; los.setAttribute('aria-pressed', String(spielt)); }
    var P = new Float32Array(1024), ruhe = 0;
    function lauf() { if (spielt) { kn.an.forEach(function (a, k) { a.getFloatTimeDomainData(P); var s = 0; for (var i = 0; i < 1024; i++) s += P[i] * P[i]; var db = 20 * Math.log10(Math.sqrt(s / 1024) + 1e-5) + 15, z2 = Math.max(0, Math.min(1.05, Math.pow(10, (db - 3) / 26))); zeiger[k] += (z2 - zeiger[k]) * 0.14; }); ruhe = 0; } else { zeiger[0] *= 0.9; zeiger[1] *= 0.9; ruhe++; } wellen(zeit()); uhr(); if (spielt || ruhe < 70) requestAnimationFrame(lauf); }
    function neu() { stellen(); if (!spielt) { wellen(stand); uhr(); } }
    los.addEventListener('click', function () { if (spielt) halt(); else start(); });
    w.addEventListener('pointerdown', function (e) { var r = w.getBoundingClientRect(); stand = (e.clientX - r.left) / r.width * LEN; if (spielt) { var q = quellen; q.forEach(function (s) { try { s.stop(); } catch (x) { } }); spielt = false; start(); } else neu(); });
    wahl(box, 'fassung', function (k) { fassung = k; box.dataset.fassung = k; neu(); }); wahl(box, 'raum', function (k) { raum = k; neu(); });
    SP.forEach(function (k, i) { var zug = box.querySelector('[data-spur=' + k + ']'), s = zug.querySelector('.schieb'), m = zug.querySelector('[data-stumm]'); function setz(v) { laut[i] = Math.max(0, Math.min(1, v)); s.style.setProperty('--v', laut[i]); s.setAttribute('aria-valuenow', Math.round(laut[i] * 100)); neu(); } function maus(e) { var r = s.getBoundingClientRect(), h = 46; setz(1 - (e.clientY - r.top - h / 2) / (r.height - h)); } var zieht = false; s.addEventListener('pointerdown', function (e) { zieht = true; try { s.setPointerCapture(e.pointerId); } catch (x) { } maus(e); }); s.addEventListener('pointermove', function (e) { if (zieht) maus(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { s.addEventListener(n, function () { zieht = false; }); }); s.addEventListener('keydown', function (e) { var q = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key]; if (e.key === 'Home') setz(0); else if (e.key === 'End') setz(1); else if (q) setz(laut[i] + q); else return; e.preventDefault(); }); m.addEventListener('click', function () { stumm[i] = !stumm[i]; m.setAttribute('aria-pressed', String(stumm[i])); zug.classList.toggle('stumm', stumm[i]); neu(); }); setz([0.78, 0.72, 0.64, 0.75][i]); });
    mass(); stand = RUHIG ? LEN * 0.36 : 0; neu(); function laden() { rechnen().then(function () { neu(); box.dataset.fertig = '1'; }).catch(function () { los.disabled = true; los.textContent = 'Ton nicht verfügbar'; }); } if (RUHIG) laden(); else new IntersectionObserver(function (e, b) { if (e[0].isIntersecting) { b.disconnect(); laden(); } }, { rootMargin: '600px' }).observe(box); new IntersectionObserver(function (e) { if (!e[0].isIntersecting && spielt) halt(); }).observe(box); document.addEventListener('visibilitychange', function () { if (document.hidden && spielt) halt(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(uhr);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); neu(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  misch();
})();
