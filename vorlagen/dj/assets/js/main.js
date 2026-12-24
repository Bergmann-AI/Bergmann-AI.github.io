/* Vorlage "DJ" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Tanzfläche.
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
  var ZEITEN = [[], [10, 18], [10, 18], [10, 18], [10, 18], [10, 15], []];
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
  /* Fotos umschalten: Das neue Foto wischt über das alte, vorwärts von links, zurück von rechts. */
  function fotos(box) {
    var l = Array.prototype.slice.call(box.querySelector('[data-fotos]').children), jetzt = l[0], z = 1;
    return function (k, von) {
      var n = l.filter(function (e) { return e.dataset.foto === String(k); })[0]; if (!n || n === jetzt) return;
      var start = typeof von === 'string' ? von : (l.indexOf(n) > l.indexOf(jetzt) ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)');
      jetzt.setAttribute('aria-hidden', 'true'); n.removeAttribute('aria-hidden'); n.style.zIndex = ++z; jetzt = n;
      if (RUHIG || !n.animate) return;
      n.animate([{ clipPath: start }, { clipPath: 'inset(0 0 0 0)' }], { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)' });
      n.firstElementChild.animate([{ transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  }
  /* Takt mit vier Klängen und acht Schlägen. Tempo b und Muster m je Anlass in FE. */
  function takt() {
    var box = document.querySelector('[data-takt]');
    if (!box) return;
    var foto = fotos(box);
    var puls = box.querySelector('[data-fotos]'), K = [].slice.call(box.querySelectorAll('.takt__raster button')), M = new Float32Array(32), bpm = 118, pos = 0, spalte = -1, ton = null, sichtbar = false, letzt = 0;
    var TO = box.querySelector('[data-ton]'), BA = [36, 36, 39, 36, 41, 36, 39, 34]; function klang(a, spur, wann, sp) { var x = a.x, g = x.createGain(), o, f; g.connect(a.m); if (spur === 0) { o = x.createOscillator(); o.frequency.setValueAtTime(135, wann); o.frequency.exponentialRampToValueAtTime(44, wann + 0.11); g.gain.setValueAtTime(0.95, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + 0.32); o.connect(g); o.start(wann); o.stop(wann + 0.34); } else if (spur === 3) { o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (BA[sp] - 69) / 12); f = x.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(700, wann); f.frequency.exponentialRampToValueAtTime(140, wann + 0.2); g.gain.setValueAtTime(0.34, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + 0.26); o.connect(f); f.connect(g); o.start(wann); o.stop(wann + 0.28); } else { o = x.createBufferSource(); o.buffer = a.r; f = x.createBiquadFilter(); f.type = spur === 1 ? 'bandpass' : 'highpass'; f.frequency.value = spur === 1 ? 1700 : 7600; f.Q.value = spur === 1 ? 0.9 : 0.5; var l = spur === 1 ? 0.17 : 0.05; g.gain.setValueAtTime(spur === 1 ? 0.55 : 0.20, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + l); o.connect(f); f.connect(g); o.start(wann); o.stop(wann + l + 0.02); } }
    function an() { var X = window.AudioContext || window.webkitAudioContext; if (!X) return; if (!ton) { var x = new X(), k = x.createDynamicsCompressor(), m = x.createGain(), r = x.createBuffer(1, x.sampleRate * 0.4, x.sampleRate), d = r.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; m.gain.value = 0.55; m.connect(k); k.connect(x.destination); ton = { x: x, m: m, r: r, an: false, n: 0 }; } ton.an = !ton.an; if (ton.an) { ton.x.resume(); ton.z = ton.x.currentTime + 0.06; ton.n = Math.ceil(pos); ton.uhr = setInterval(function () { var st = 30 / bpm; while (ton.z < ton.x.currentTime + 0.12) { var sp = ton.n % 8; for (var s = 0; s < 4; s++) if (M[s * 8 + sp]) klang(ton, s, ton.z, sp); ton.folge = [ton.n, ton.z]; ton.n++; ton.z += st; } }, 25); } else { clearInterval(ton.uhr); ton.x.suspend(); } TO.textContent = ton.an ? 'Ton aus' : 'Ton an'; TO.setAttribute('aria-pressed', String(ton.an)); }
    TO.addEventListener('click', an);
    var FE = { hochzeit: { b: 118, m: ['10101010', '00100010', '01010101', '10011010'], s: 'Eröffnungstanz, dann alles, wozu Tante und Trauzeuge gleichzeitig tanzen.', w: 'Hochzeit' }, geburtstag: { b: 126, m: ['10101010', '00100011', '11011101', '10110110'], s: 'Hits aus dem Geburtsjahr. Sagen Sie uns nur, welches.', w: 'Geburtstag' }, firma: { b: 104, m: ['10010010', '00100010', '10101010', '10000100'], s: 'Erst reden, dann tanzen. Das Mikrofon für die Chefin bringen wir mit.', w: 'Firmenfest' } };
    function lies() { var n = 0; K.forEach(function (k) { var a = k.getAttribute('aria-pressed') === 'true' ? 1 : 0; M[k.dataset.s * 8 + +k.dataset.z] = a; if (k.dataset.s === '0') n += a; }); return n; }
    function schlag(sp) { if (M[sp] && !RUHIG && puls.animate) puls.animate([{ transform: 'scale(1.018)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); K.forEach(function (k) { k.classList.toggle('dran', +k.dataset.z === sp); }); }
    function waehle(k) { foto(k); var f = FE[k]; bpm = f.b; K.forEach(function (q) { q.setAttribute('aria-pressed', f.m[q.dataset.s][q.dataset.z] === '1' ? 'true' : 'false'); }); lies(); box.querySelector('[data-satz]').textContent = f.b + ' Schläge pro Minute. ' + f.s; box.querySelector('[data-tweiter]').dataset.setze = 'Anlass=' + f.w; }
    function lauf(t) { var dt = Math.min(0.1, (t - (letzt || t)) / 1000); letzt = t; if (ton && ton.an && ton.folge) pos = ton.folge[0] - (ton.folge[1] - ton.x.currentTime) / (30 / bpm); else pos += dt * bpm / 30; var sp = ((Math.floor(pos) % 8) + 8) % 8; if (sp !== spalte) { spalte = sp; schlag(sp); } if (sichtbar) requestAnimationFrame(lauf); }
    wahl(box, 'fest', waehle); waehle('hochzeit'); K.forEach(function (k) { k.addEventListener('click', function () { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); lies(); }); });
    new IntersectionObserver(function (e) { var da = e[0].isIntersecting; if (!da && ton && ton.an) an(); if (da && !sichtbar && !RUHIG) { letzt = 0; requestAnimationFrame(lauf); } sichtbar = da; }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  takt();
})();
