/* Vorlage "Tanzschule" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schritte im Takt.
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
  var ZEITEN = [[17, 21], [16, 22], [16, 22], [16, 22], [16, 22], [16, 23], [11, 18]];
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

  /* Spiegelkugel: Lichtflecken wandern ueber das Foto. Ziehen dreht die Kugel. */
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
  function kugel() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-kugel]');
    if (!box) return;
    var cv = box.querySelector('canvas'), x = cv.getContext('2d'), w = 0, h = 0, dreh = 0.4, tempo = 0.00011, schub = 0, px = null, sicht = true, laeuft = false, letzt = 0, ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function mass() { var r = box.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.round(w); cv.height = Math.round(h); }
    function malen() {
      x.clearRect(0, 0, w, h); var R = Math.max(w, h) * 0.62, reihen = 13;
      for (var j = 0; j < reihen; j++) { var phi = (j - 6) * 0.17 + 0.05, n = Math.round(34 * Math.cos(phi)); for (var i = 0; i < n; i++) {
        var a = i / n * 6.2832 + dreh + j * 0.37, l = ((a + 3.1416) % 6.2832 + 6.2832) % 6.2832 - 3.1416; if (Math.abs(l) > 1.12) continue;
        var X = w * 0.5 + Math.tan(l) * R * 0.62, Y = h * 0.42 + Math.tan(phi) / Math.cos(l) * R * 0.78; if (X < -60 || X > w + 60 || Y < -60 || Y > h + 60) continue;
        var g = Math.max(9, w * 0.0105) / Math.cos(l), t = (Math.sin(i * 12.9 + j * 78.2) + 1) / 2; x.save(); x.translate(X, Y); x.rotate(l * phi * 0.9); x.transform(1, 0, Math.sin(l) * 0.4, 1, 0, 0); x.globalAlpha = 0.34 + 0.6 * t; x.fillStyle = t > 0.72 ? '#ffd9df' : '#ffffff'; x.beginPath(); x.roundRect ? x.roundRect(-g, -g * 0.8, g * 2, g * 1.6, g * 0.55) : x.rect(-g, -g * 0.8, g * 2, g * 1.6); x.fill(); x.restore(); } }
      x.globalAlpha = 1;
    }
    function schritt(t) { if (!sicht) { laeuft = false; return; } var dt = Math.min(50, t - letzt || 16); letzt = t; dreh += dt * tempo + schub; schub *= 0.95; malen(); requestAnimationFrame(schritt); }
    function los() { if (!laeuft && !ruhig) { laeuft = true; letzt = 0; requestAnimationFrame(schritt); } }
    box.addEventListener('pointermove', function (e) { if (px !== null) schub = Math.max(-0.03, Math.min(0.03, (e.clientX - px) * 0.0006)); px = e.clientX; }); box.addEventListener('pointerleave', function () { px = null; });
    window.addEventListener('resize', function () { mass(); malen(); }); mass(); malen(); box.classList.add('dreht'); if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) los(); }).observe(box); los();
  }

  /* Schritte: [Fuss, x, y, Drehung, Schlag]. Angaben fuer die fuehrende Person, Folgen wird gespiegelt. */
  var TAENZE = {
    walzer: { takt: 3, bpm: 88, text: 'Ein Quadrat: vor, seit, schließen, rück, seit, schließen. Dreivierteltakt, betont wird die Eins.', start: [[0, -1, 1.6], [1, 1, 1.6]], s: [[0, -1, -1.6, 0, 1], [1, 3.2, -1.6, 0, 2], [0, 1.2, -1.6, 0, 3], [1, 3.2, 1.6, 0, 1], [0, -1, 1.6, 0, 2], [1, 1, 1.6, 0, 3]] },
    fox: { takt: 3, bpm: 124, text: 'Zwei Schritte, ein Tipp. Beim Tipp bleibt das Gewicht, wo es ist. Geht zu fast jedem Lied.', start: [[0, -1, 1.2], [1, 1, 1.2]], s: [[0, -1, -0.6, 0, 1], [1, 1, -1.4, 0, 2], [0, -1, -1.4, 0, 3, 1], [0, -1, 0.2, 0, 1], [1, 1, 1.2, 0, 2], [0, -1, 1.2, 0, 3, 1]] },
    salsa: { takt: 8, bpm: 176, text: 'Acht Schläge, auf vier und acht ist Pause. Vor, Platz, schließen, rück, Platz, schließen.', start: [[0, -1, 0], [1, 1, 0]], s: [[0, -1, -2, 0, 1], [1, 1, 0, 0, 2], [0, -1, 0, 0, 3], null, [1, 1, 2, 0, 5], [0, -1, 0, 0, 6], [1, 1, 0, 0, 7], null] }
  };
  function schritte() {
    var box = document.querySelector('[data-schritte]');
    if (!box) return;
    var spur = box.querySelector('[data-spur]'), z = box.querySelector('[data-zaehler]'), start = box.querySelector('[data-start]'), ton = box.querySelector('[data-ton]'), rolle = box.querySelector('[data-rolle]'), knoepfe = Array.prototype.slice.call(box.querySelectorAll('[data-tanz]')), t = TAENZE.walzer, folgt = false, i = 0, uhr = 0, an = false, ak = null, hoert = false, sicht = false, gewollt = true, ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches, alt = [null, null];
    function fuss(n, x, y, tipp, blass) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); if (folgt) { n = 1 - n; y = -y; x = -x; x = t === TAENZE.walzer ? x + 2.2 : x; } u.setAttribute('href', '#schuh'); e.setAttribute('class', 'fuss-ab' + (n ? ' rechts' : ' links') + (tipp ? ' tipp' : '') + (blass ? ' steht' : '')); e.style.setProperty('--x', x - (t === TAENZE.walzer ? 1.1 : 0)); e.style.setProperty('--y', y); e.appendChild(u); if (alt[n]) { var v = alt[n]; v.classList.add('weg'); setTimeout(function () { v.remove(); }, 1500); } alt[n] = e; spur.appendChild(e); }
    function neu() { spur.textContent = ''; alt = [null, null]; i = 0; t.start.forEach(function (s) { fuss(s[0], s[1], s[2], 0, true); }); z.textContent = '1'; box.querySelector('[data-text]').textContent = t.text; }
    function klick(eins) { if (!hoert || !ak) return; var o = ak.createOscillator(), g = ak.createGain(), n = ak.currentTime; o.type = 'triangle'; o.frequency.value = eins ? 330 : 220; g.gain.setValueAtTime(eins ? 0.32 : 0.16, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.16); o.connect(g); g.connect(ak.destination); o.start(n); o.stop(n + 0.18); }
    function schlag() { var s = t.s[i % t.s.length], c = i % t.s.length, wort = t.takt === 8 ? c + 1 : c % t.takt + 1; if (s) fuss(s[0], s[1], s[2], s[5]); z.textContent = s ? wort : '–'; z.classList.remove('schlaegt'); void z.offsetWidth; z.classList.add('schlaegt'); klick(wort === 1); i++; uhr = setTimeout(schlag, 60000 / t.bpm); }
    function laufen(w) { clearTimeout(uhr); an = w; start.textContent = an ? 'Anhalten' : 'Tanzen'; if (an) uhr = setTimeout(schlag, 350); }
    start.addEventListener('click', function () { gewollt = !an; laufen(!an); }); ton.addEventListener('click', function () { hoert = !hoert; ton.setAttribute('aria-pressed', String(hoert)); ton.textContent = hoert ? 'Takt aus' : 'Takt hören'; if (hoert && !ak) { var A = window.AudioContext || window.webkitAudioContext; if (A) ak = new A(); } if (ak && ak.resume) ak.resume(); });
    rolle.addEventListener('click', function () { folgt = !folgt; rolle.textContent = folgt ? 'Folgen' : 'Führen'; neu(); laufen(an); }); rolle.setAttribute('aria-label', 'Rolle wechseln: Führen oder Folgen');
    knoepfe.forEach(function (k) { k.addEventListener('click', function () { t = TAENZE[k.dataset.tanz]; knoepfe.forEach(function (q) { q.setAttribute('aria-pressed', String(q === k)); }); neu(); if (gewollt && !ruhig) laufen(true); }); });
    neu(); laufen(false); if (ruhig) { t.s.slice(0, 2).forEach(function (s) { fuss(s[0], s[1], s[2]); }); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (gewollt) laufen(sicht); else if (!sicht) laufen(false); }, { threshold: 0.35 }).observe(box);
  }

  /* Hochzeit: Wochen bis zum Tag, passender Umfang */
  function hochzeit() {
    var box = document.querySelector('[data-hochzeit]');
    if (!box) return;
    var f = box.querySelector('input'), heute = new Date(); heute.setHours(12, 0, 0, 0); function iso(d) { return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); } f.min = iso(heute); var v = new Date(heute); v.setDate(v.getDate() + 84); f.value = iso(v);
    function los() { if (!f.value) return; var tag = new Date(f.value + 'T12:00:00'), n = Math.round((tag - heute) / 864e5), w = Math.floor(n / 7), rat = n < 0 ? 'Der Tag liegt in der Vergangenheit. Dann üben wir für den Hochzeitstag.' : w < 3 ? 'Knapp, aber es geht: zwei Einzelstunden, ein Schritt, ein Ende, das sitzt. 130 € für beide.' : w < 10 ? 'Drei Stunden zu 75 Minuten reichen für Walzer und einen Auftritt. 140 € für beide.' : 'Zeit genug für den Grundkurs. Dann tanzen Sie den ganzen Abend, nicht nur das erste Lied. 198 € für beide.'; box.querySelector('[data-wochen]').textContent = n < 0 ? '0' : n < 14 ? n : w; box.querySelector('[data-einheit]').textContent = n >= 0 && n < 14 ? (n === 1 ? 'Tag' : 'Tage') : 'Wochen'; box.querySelector('[data-rat]').textContent = rat; box.querySelector('[data-weiter]').dataset.setze = 'Kurs=Hochzeitstanz|Personen=Paar|Nachricht=Hochzeit am ' + tag.toLocaleDateString('de-DE') + '.'; }
    f.addEventListener('change', los); los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  kugel();
  schritte();
  hochzeit();
})();
