/* Vorlage "Sauna" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, beschlagene Scheibe.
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
  var ZEITEN = [[10, 21], [14, 23], [14, 23], [14, 23], [14, 23], [14, 24], [10, 24]];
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
  /* Umschalter: genau ein Knopf ist an */
  function wahl(box, name, fn) { var k = Array.prototype.slice.call(box.querySelectorAll('[data-wahl="' + name + '"] button')); k.forEach(function (z) { z.addEventListener('click', function () { k.forEach(function (q) { q.setAttribute('aria-pressed', String(q === z)); }); fn(z.dataset.wert, z); }); }); }
  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Beschlagene Scheibe: Maus oder Finger wischt sie frei, sie beschlaegt langsam wieder. Tropfen laufen vom Rand der Wischspur nach unten. */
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
  function scheibe() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-scheibe]');
    if (!box) return;
    var cv = box.querySelector('canvas'), x = cv.getContext('2d'), bild = box.querySelector('.scheibe__dampf img'), stoss = box.querySelector('[data-stoss]'), w = 0, h = 0, alt = null, tropfen = [], sicht = true, laeuft = false, n = 0, voll = 0;
    function nebel(a, unter) { if (!bild.naturalWidth) return; var s = Math.max(w / bild.naturalWidth, h / bild.naturalHeight), b = bild.naturalWidth * s, q = bild.naturalHeight * s; x.globalCompositeOperation = unter ? 'destination-over' : 'source-over'; x.globalAlpha = a; x.drawImage(bild, (w - b) / 2, (h - q) / 2, b, q); x.globalAlpha = 1; }
    function mass() { var r = box.getBoundingClientRect(); w = Math.round(r.width); h = Math.round(r.height); cv.width = w; cv.height = h; nebel(1); }
    function strich(a, b, d) { x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; [[1, 0.22], [0.86, 0.35], [0.7, 0.9]].forEach(function (z) { x.globalAlpha = z[1]; x.lineWidth = d * z[0]; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }); x.globalAlpha = 1; if (Math.random() < 0.14 && tropfen.length < 40) tropfen.push([b[0] + (Math.random() - 0.5) * d * 0.9, b[1] + d * 0.42, 0, 1.6 + Math.random() * 2.6, 60 + Math.random() * h * 0.4]); }
    function breite() { return Math.max(74, w * 0.085); }
    function schritt() {
      if (!sicht) { laeuft = false; return; }
      n++; if (voll > 0) { nebel(0.12, true); voll--; } else if (n % 9 === 0) nebel(0.016, true);
      tropfen = tropfen.filter(function (t) { t[2] += 0.04 + Math.random() * 0.05; var v = Math.min(t[2], 2.4) * (Math.random() < 0.08 ? 0 : 1); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.85; x.beginPath(); x.arc(t[0], t[1], t[3], 0, 6.3); x.fill(); x.globalAlpha = 1; t[1] += v; t[0] += (Math.random() - 0.5) * 0.5; t[4] -= v; return t[4] > 0 && t[1] < h; });
      requestAnimationFrame(schritt);
    }
    function los() { if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); } }
    function punkt(p) { return [w * (0.5 + 0.33 * Math.sin(p * 9.4 - 1.5)), h * (0.24 + 0.36 * p)]; }
    function hand() { if (RUHIG) { for (var i = 1; i < 90; i++) strich(punkt((i - 1) / 90), punkt(i / 90), breite() * 1.2); return; } var t0 = 0, v = punkt(0); requestAnimationFrame(function z(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 2100), q = punkt(p); if (alt === null) strich(v, q, breite() * 1.2); v = q; if (p < 1) requestAnimationFrame(z); }); }
    function start() { mass(); cv.classList.add('an'); setTimeout(hand, RUHIG ? 0 : 900); if (!RUHIG) los(); }
    box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; if (alt) strich(alt, p, breite()); alt = p; }); box.addEventListener('pointerleave', function () { alt = null; }); box.addEventListener('pointerdown', function (e) { var r = box.getBoundingClientRect(); alt = [e.clientX - r.left, e.clientY - r.top]; });
    box.querySelector('[data-aufguss]').addEventListener('click', function () { tropfen = []; if (RUHIG) { nebel(1); return; } voll = 60; stoss.classList.remove('zischt'); void stoss.offsetWidth; stoss.classList.add('zischt'); });
    var br = 0; window.addEventListener('resize', function () { if (box.clientWidth !== br) { br = box.clientWidth; mass(); } }); br = box.clientWidth;
    if (bild.complete && bild.naturalWidth) start(); else bild.addEventListener('load', start, { once: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !RUHIG && cv.classList.contains('an')) los(); }).observe(box);
  }

  /* Saunagang: Temperatur ueber die Zeit. Phasen: [Minuten, Grad, Name, was man tut] */
  var VOR = [5, 32, 'Duschen und abtrocknen', 'Trockene Haut schwitzt schneller.'];
  var RUNDE = [[12, 90, 'In der Hitze', 'Acht bis fünfzehn Minuten. Die letzten zwei sitzen, nicht liegen.'], [3, 14, 'An die Luft', 'Raus in den Garten, ruhig durchatmen.'], [2, 12, 'Kaltes Wasser', 'Erst Füße und Arme, dann der Rest.'], [20, 25, 'Ausruhen', 'Bademantel, Liege, Wasser trinken. Nichts tun.']];
  function gang() {
    var box = document.querySelector('[data-gang]');
    if (!box) return;
    var r = box.querySelector('input'), q = function (s) { return box.querySelector(s); }, P = [], G = 0, phase = '', lauf = 0;
    function bauen(n) { P = [VOR]; for (var i = 0; i < n; i++) P = P.concat(RUNDE); G = P.reduce(function (s, p) { return s + p[0]; }, 0); r.max = G; var d = '', i2 = 0; for (var m = 0; m <= 200; m++) { d += (m ? 'L' : 'M') + (m * 5) + ' ' + (190 - grad(m / 200 * G) * 1.9).toFixed(1); } q('.kurve__linie').setAttribute('d', d); q('.kurve__flaeche').setAttribute('d', d + 'L1000 200L0 200Z'); }
    function finde(m) { var s = 0; for (var i = 0; i < P.length; i++) { if (m < s + P[i][0] || i === P.length - 1) return [i, m - s]; s += P[i][0]; } }
    function grad(m) { var f = finde(m), p = P[f[0]], v = f[0] ? P[f[0] - 1][1] : 26, t = Math.min(1, f[1] / 1.6); t = t * t * (3 - 2 * t); return v + (p[1] - v) * t; }
    function zeigen(m) { var f = finde(m), p = P[f[0]], g = grad(m), waerme = Math.max(0, Math.min(100, (g - 12) / 78 * 100)); r.value = m; r.style.setProperty('--voll', m / G * 100 + '%'); q('[data-grad]').textContent = Math.round(g); box.style.setProperty('--w', waerme.toFixed(1) + '%'); box.classList.toggle('heiss', g > 46); if (p[2] !== phase) { phase = p[2]; q('[data-phase]').textContent = p[2]; q('[data-tun]').textContent = p[3]; } var pt = q('.kurve__punkt'); pt.style.left = m / G * 100 + '%'; pt.style.top = (190 - g * 1.9) / 2 + '%'; q('[data-minute]').textContent = 'Minute ' + Math.round(m) + ' von ' + G; r.setAttribute('aria-valuetext', 'Minute ' + Math.round(m) + ', ' + p[2] + ', ' + Math.round(g) + ' Grad'); }
    function karte(n) { q('[data-karte]').textContent = n < 3 ? 'Dafür reicht die Karte für 2 Stunden, 18 €.' : 'Ohne Eile mit der Karte für 4 Stunden, 24 €.'; }
    wahl(box, 'gaenge', function (w) { lauf++; bauen(+w); karte(+w); zeigen(Math.min(+r.value, G)); if (!RUHIG) spielen(0); });
    r.addEventListener('input', function () { lauf++; zeigen(+r.value); });
    function spielen(von) { var n = ++lauf, t0 = 0; requestAnimationFrame(function z(t) { if (n !== lauf) return; t0 = t0 || t; var m = von + (t - t0) / 1000 * 4.5; if (m >= G) { zeigen(G); return; } zeigen(m); requestAnimationFrame(z); }); }
    bauen(2); karte(2); zeigen(12); if (!RUHIG) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); spielen(0); } }, { threshold: 0.45 }).observe(box);
  }

  /* Naechster Aufguss nach der Uhr */
  function plan() {
    var box = document.querySelector('[data-plan]');
    if (!box) return;
    var l = Array.prototype.slice.call(box.querySelectorAll('[data-stunde]')), d = new Date(), h = d.getHours(), m = d.getMinutes(), n = l.filter(function (x) { return +x.dataset.stunde > h; })[0]; if (h < 10) n = l[0]; if (!n) return;
    n.classList.add('ist-naechster'); var min = (+n.dataset.stunde - h) * 60 - m; if (h >= 13) box.querySelector('[data-naechster]').textContent = 'Der nächste beginnt in ' + (min < 60 ? min + ' Minuten' : 'gut einer Stunde') + ': ' + n.dataset.duft + '. Die Tür schließt pünktlich.';
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  scheibe();
  gang();
  plan();
})();
