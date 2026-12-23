/* Vorlage "Motorradwerkstatt" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Drehzahl und Kilometerstand.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 14], [9, 12]];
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

  /* Gas: Drehzahl hat Schwung. Griff halten treibt sie hoch, loslassen faellt zurueck auf den gewaehlten Bereich.
     Helligkeit der Halle, Zittern und Motorklang haengen an derselben Zahl. Ton nur auf Knopfdruck. */
  function gas() {
    var box = document.querySelector('[data-gas]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), bild = box.querySelector('.gas__bild'), F = JSON.parse(box.dataset.fehler), griff = box.querySelector('[data-griff]'), ton = box.querySelector('[data-ton]'), w, soll = 1100, n = RUHIG ? 1100 : 0, zu = false, an = false, sicht = false, art = 'leerlauf', letzt = 0, halt = 0, A = null, laut = false, voll = 11000;
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; c.width = w * d; c.height = w * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function winkel(v) { return Math.PI * (0.75 + 1.5 * v / voll); }
    function malen(v) {
      var R = w * 0.48, i, a, g; x.clearRect(0, 0, w, w); x.save(); x.translate(w / 2, w / 2); g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#1b2b24'); g.addColorStop(1, '#0a120f'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.fill(); x.lineWidth = w * 0.016; x.strokeStyle = '#d8e2dc'; x.stroke(); x.lineWidth = w * 0.004; x.strokeStyle = '#4a5f55'; x.beginPath(); x.arc(0, 0, R * 0.955, 0, 6.3); x.stroke();
      x.lineWidth = w * 0.026; x.strokeStyle = '#ff5a3c'; x.beginPath(); x.arc(0, 0, R * 0.87, winkel(9500), winkel(11000)); x.stroke(); x.fillStyle = '#eef7f2'; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (i = 0; i <= 44; i++) { a = winkel(i * 250); var gz = i % 4 === 0; x.strokeStyle = i >= 38 ? '#ffd9d0' : '#eef7f2'; x.lineWidth = w * (gz ? 0.009 : 0.004); x.beginPath(); x.moveTo(Math.cos(a) * R * 0.91, Math.sin(a) * R * 0.91); x.lineTo(Math.cos(a) * R * (gz ? 0.79 : 0.85), Math.sin(a) * R * (gz ? 0.79 : 0.85)); x.stroke(); if (gz) { x.font = '400 ' + w * 0.068 + 'px "Fugaz One"'; x.fillText(String(i / 4), Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66); } }
      x.fillStyle = '#eef7f2'; x.font = '400 ' + w * 0.085 + 'px "Fugaz One"'; x.fillText((Math.round(v / 50) * 50).toLocaleString('de-DE'), 0, R * 0.5); x.font = '500 ' + w * 0.036 + 'px "Chivo"'; x.fillStyle = '#a9bfb4'; x.fillText('Umdrehungen je Minute', 0, R * 0.66);
      a = winkel(v); x.save(); x.rotate(a); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.moveTo(-R * 0.16, R * 0.045); x.lineTo(R * 0.82, R * 0.03); x.lineTo(-R * 0.16, R * 0.075); x.fill(); x.fillStyle = '#ff5a3c'; x.beginPath(); x.moveTo(-R * 0.17, -R * 0.026); x.lineTo(R * 0.84, -R * 0.006); x.lineTo(R * 0.84, R * 0.006); x.lineTo(-R * 0.17, R * 0.026); x.closePath(); x.fill(); x.restore(); g = x.createLinearGradient(0, -R * 0.1, 0, R * 0.1); g.addColorStop(0, '#dfe8e3'); g.addColorStop(1, '#5c6d64'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 0.085, 0, 6.3); x.fill(); x.restore();
      var h = v / voll; bild.style.filter = 'brightness(' + (0.5 + 1.75 * h).toFixed(3) + ')';
    }
    function zeigen(k) { if (k === art) return; art = k; box.querySelectorAll('[data-rat]').forEach(function (e) { e.hidden = e.dataset.rat !== k; }); box.querySelectorAll('[data-wert]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.wert === k)); }); }
    function bereich(v) { return v < 2200 ? 'leerlauf' : v < 4500 ? 'anfahren' : v < 7500 ? 'landstrasse' : 'oben'; }
    /* Motorklang: Pulsfolge eines Zweizylinders, durch Verzerrer und Tiefpass */
    function klang() { var K = window.AudioContext || window.webkitAudioContext; if (!K || A) return; var k = new K(), o = k.createOscillator(), o2 = k.createOscillator(), v = k.createWaveShaper(), t = k.createBiquadFilter(), g = k.createGain(), m = k.createGain(), s = new Float32Array(256), i, len = k.sampleRate, b = k.createBuffer(1, len, len), d = b.getChannelData(0), r = k.createBufferSource(), rg = k.createGain(); for (i = 0; i < 256; i++) { var u = i / 128 - 1; s[i] = Math.tanh(u * 3.2) * 0.8 + 0.2 * Math.sin(u * 9); } v.curve = s; o.type = 'sawtooth'; o2.type = 'square'; t.type = 'lowpass'; t.Q.value = 2.5; for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; r.buffer = b; r.loop = true; rg.gain.value = 0.05; m.gain.value = 0.5; g.gain.value = 0; o.connect(v); o2.connect(m); m.connect(v); r.connect(rg); rg.connect(v); v.connect(t); t.connect(g); g.connect(k.destination); o.start(); o2.start(); r.start(); A = { k: k, o: o, o2: o2, t: t, g: g }; }
    function hoeren() { if (!A) return; var t = A.k.currentTime, f = Math.max(9, n / 60) * (0.99 + 0.02 * Math.random()); A.o.frequency.setTargetAtTime(f, t, 0.02); A.o2.frequency.setTargetAtTime(f * 0.5, t, 0.02); A.t.frequency.setTargetAtTime(170 + n * 0.16, t, 0.03); A.g.gain.setTargetAtTime(laut && sicht ? 0.05 + 0.1 * n / voll : 0, t, 0.06); }
    function lauf(t) { if (!sicht) { an = false; hoeren(); return; } var dt = Math.min(0.05, (t - letzt) / 1000); letzt = t; if (zu) { n += (12600 - n) * dt * 1.15; if (n > 10700) n -= 900 + 300 * Math.random(); halt = t; } else if (t - halt > 900 || halt === 0) n += (soll - n) * dt * 2.6; else n += -n * dt * 0.12; if (zu) zeigen(bereich(n)); else if (halt) { soll = F[art]; } var v = n + Math.sin(t / 43) * 28 + Math.sin(t / 17) * 14; malen(Math.max(0, v)); var z = zu ? n / voll * 2.2 : 0; box.style.setProperty('--zx', (Math.random() - 0.5) * z + 'px'); box.style.setProperty('--zy', (Math.random() - 0.5) * z + 'px'); hoeren(); requestAnimationFrame(lauf); }
    mass(); malen(n); window.addEventListener('resize', function () { mass(); malen(n); }); if (document.fonts) document.fonts.load('400 40px "Fugaz One"').then(function () { malen(n); });
    wahl(box, 'fehler', function (k) { zeigen(k); soll = F[k]; halt = 0; if (RUHIG) { n = soll; malen(n); } });
    ton.addEventListener('click', function () { klang(); laut = !laut; if (A) A.k.resume(); ton.setAttribute('aria-pressed', String(laut)); ton.textContent = laut ? 'Ton aus' : 'Ton an'; if (laut && !zu) n = Math.max(n, 2600); hoeren(); });
    if (RUHIG) { griff.addEventListener('click', function () { var K = Object.keys(F), k = K[(K.indexOf(art) + 1) % K.length]; zeigen(k); n = F[k]; malen(n); }); return; }
    function an_(e) { if (e.type === 'keydown' && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return; e.preventDefault(); zu = true; griff.classList.add('ist-zu'); } function ab() { zu = false; griff.classList.remove('ist-zu'); }
    griff.addEventListener('pointerdown', an_); griff.addEventListener('keydown', an_); window.addEventListener('pointerup', ab); window.addEventListener('pointercancel', ab); window.addEventListener('keyup', ab); griff.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.15 }).observe(box);
  }

  /* Kilometerstand: Intervalle durchrechnen. Faellig heisst: in den letzten 2000 km ueberschritten oder genau erreicht */
  function kilometer() {
    var box = document.querySelector('[data-km]'); if (!box) return; var r = box.querySelector('input'), T = JSON.parse(box.dataset.teile), W = Array.prototype.slice.call(box.querySelectorAll('.walze i')), L = Array.prototype.slice.call(box.querySelectorAll('[data-teil]')), knopf = box.querySelector('[data-km-weiter]');
    function setzen() { var k = +r.value, s = 0, z = String(k).padStart(5, '0'), da = []; r.style.setProperty('--voll', (k - 1000) / 59000 * 100 + '%'); W.forEach(function (e, i) { e.style.transform = 'translateY(' + -z[i] / 11 * 100 + '%)'; }); L.forEach(function (e, i) { var t = T[i], rest = k % t[1], f = k >= t[1] && rest < 2000; e.classList.toggle('ist-dran', f); e.querySelector('[data-wann]').textContent = f ? t[2] + ' €' : 'in ' + (t[1] - rest).toLocaleString('de-DE') + ' km'; if (f) { s += t[2]; da.push(t[0]); } }); box.querySelector('[data-summe]').textContent = s ? s.toLocaleString('de-DE') + ' €' : 'nichts'; knopf.dataset.setze = 'Worum geht es=Inspektion|Kilometerstand=' + k + '|Nachricht=' + (da.length ? 'Fällig laut Rechner: ' + da.join(', ') : 'Laut Rechner ist nichts fällig. Bitte einmal durchsehen.'); }
    r.addEventListener('input', setzen); setzen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  gas();
  kilometer();
})();
