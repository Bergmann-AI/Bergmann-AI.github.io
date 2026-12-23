/* Vorlage "Druckerei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Visitenkarte in 3D.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 15], null];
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

  /* Visitenkarte: Papier, Praegung und Folie werden auf eine Leinwand gezeichnet, die Karte selbst ist ein Stapel
     aus Schichten in 3D (die Kante zeigt die Randfarbe). Der Folienglanz haengt am Neigungswinkel. */
  function karte() {
    var box = document.querySelector('[data-karte]');
    if (!box) return;
    var tisch = box.querySelector('[data-tisch]'), k3 = box.querySelector('[data-3d]'), c = k3.querySelector('canvas'), x = c.getContext('2d'), P = JSON.parse(box.dataset.papier), V = JSON.parse(box.dataset.vered), name = box.querySelector('#k-name'), beruf = box.querySelector('#k-beruf'), menge = box.querySelector('#k-menge'), weiter = box.querySelector('[data-kweiter]'), papier = 'weiss', vered = 'tief', kante = '#fe5000', kname = 'Orange', rx = 14, ry = -24, zx = rx, zy = ry, an = false, sicht = false, maus = 0, i, W = c.width, H = c.height, korn = document.createElement('canvas'), lage = document.createElement('canvas');
    lage.width = W; lage.height = H; korn.width = korn.height = 340; (function () { var k = korn.getContext('2d'), d = k.createImageData(340, 340), n; for (var i = 0; i < d.data.length; i += 4) { n = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 16; } k.putImageData(d, 0, 0); for (i = 0; i < 150; i++) { k.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(40,30,20,.1)'; k.lineWidth = 1; k.beginPath(); var a = Math.random() * 340, b = Math.random() * 340; k.moveTo(a, b); k.quadraticCurveTo(a + 9, b + Math.random() * 14 - 7, a + Math.random() * 26 - 8, b + Math.random() * 22 - 11); k.stroke(); } })();
    for (i = 1; i <= 14; i++) { var s = document.createElement('i'); s.style.transform = 'translateZ(' + -i + 'px)'; k3.insertBefore(s, c); }
    function schrift(k) { var n = (name.value || 'Ihr Name').trim(), t = 190; k.textBaseline = 'alphabetic'; k.font = '800 ' + t + 'px "Syne"'; var m = k.measureText(n).width; if (m > W - 200) { t = t * (W - 200) / m; k.font = '800 ' + t + 'px "Syne"'; } if ('letterSpacing' in k) k.letterSpacing = -t * 0.04 + 'px'; k.fillText(n, 92, H - 250); if ('letterSpacing' in k) k.letterSpacing = '0px'; k.font = '500 46px "Rubik"'; k.fillText((beruf.value || 'Ihr Beruf').trim(), 98, H - 168); k.font = '400 34px "Rubik"'; k.fillText('hallo@' + (n.toLowerCase().split(/\s+/).pop().replace(/[^a-zäöüß0-9-]/g, '') || 'name') + '.example', 98, H - 98); k.lineWidth = 11; k.beginPath(); k.arc(W - 168, 168, 44, 0, 6.3); k.moveTo(W - 168, 88); k.lineTo(W - 168, 248); k.moveTo(W - 248, 168); k.lineTo(W - 88, 168); k.stroke(); }
    function ebene(farbe) { var k = lage.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H); k.fillStyle = k.strokeStyle = farbe; schrift(k); return k; }
    function malen() {
      var p = P[papier], dunkel = papier === 'schwarz', g, k; x.globalCompositeOperation = 'source-over'; x.fillStyle = p[0]; x.fillRect(0, 0, W, H); x.fillStyle = x.createPattern(korn, 'repeat'); x.fillRect(0, 0, W, H);
      var sx = -ry / 14, sy = rx / 14;
      if (vered === 'farbe') { ebene(p[1]); x.drawImage(lage, 0, 0); }
      if (vered === 'tief') { ebene(dunkel ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.95)'); x.drawImage(lage, 2.6 + sx, 3.4 + sy); ebene(p[1]); x.drawImage(lage, 0, 0); k = ebene(p[1]); k.globalCompositeOperation = 'source-in'; g = k.createLinearGradient(0, H * 0.4, 0, H); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, W, H); x.drawImage(lage, 0, 0); }
      if (vered === 'blind') { ebene(dunkel ? 'rgba(0,0,0,.95)' : 'rgba(60,50,40,.62)'); x.filter = 'blur(2.5px)'; x.drawImage(lage, -4 + sx, -4.5 + sy); ebene(dunkel ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,1)'); x.drawImage(lage, 4 + sx, 4.500 + sy); x.filter = 'none'; ebene(p[0]); x.drawImage(lage, 0, 0); k = ebene(dunkel ? 'rgba(0,0,0,.25)' : 'rgba(90,75,60,.13)'); x.drawImage(lage, 0, 0); }
      if (vered === 'gold') { ebene('rgba(30,18,0,.4)'); x.drawImage(lage, 1.500, 2.500); k = ebene('#b8862b'); k.globalCompositeOperation = 'source-in'; var v = (ry + rx * 0.7) * 26; g = k.createLinearGradient(-300 + v, 0, W + 100 + v, H); [[0, '#7a4e12'], [0.16, '#d9a94a'], [0.27, '#fff3c4'], [0.36, '#c98f2e'], [0.52, '#8a5a16'], [0.63, '#f3d07a'], [0.7, '#fffbe6'], [0.8, '#cf9836'], [1, '#6e4510']].forEach(function (q) { g.addColorStop(q[0], q[1]); }); k.fillStyle = g; k.fillRect(0, 0, W, H); x.drawImage(lage, 0, 0); }
      g = x.createLinearGradient(W * (0.2 - ry / 60), 0, W * (0.9 - ry / 60), H); g.addColorStop(0, 'rgba(255,255,255,' + (dunkel ? 0.09 : 0.2) + ')'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (dunkel ? 0.3 : 0.1) + ')'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    function drehen() { k3.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; k3.style.setProperty('--sx', (-ry * 1.4).toFixed(1) + 'px'); k3.style.setProperty('--sy', (26 + rx).toFixed(1) + 'px'); }
    function preis() { var m = +menge.value, p = (P[papier][2] + V[vered][1] + (kante ? 25 : 0)) * (1 + (m / 100 - 1) * 0.31); p = Math.round(p); menge.style.setProperty('--voll', (m - 100) / 9 + '%'); box.querySelector('[data-menge]').textContent = m.toLocaleString('de-DE') + ' Stück'; box.querySelector('[data-preis]').textContent = p.toLocaleString('de-DE') + ' €'; weiter.dataset.setze = 'Was=Visitenkarten|Auflage=' + m + '|Nachricht=Karte für ' + (name.value || '') + ', ' + (beruf.value || '') + '. ' + box.querySelector('[data-wert=' + papier + ']').textContent + ', ' + V[vered][0] + ', Rand ' + kname + ', ' + p + ' € laut Rechner.'; }
    function neu() { k3.style.setProperty('--kante', kante || P[papier][0]); malen(); preis(); }
    wahl(box.querySelector('[data-wahl=papier]'), 'papier', function (k) { papier = k; neu(); }); wahl(box.querySelector('[data-wahl=vered]'), 'vered', function (k) { vered = k; neu(); }); [name, beruf].forEach(function (e) { e.addEventListener('input', neu); }); menge.addEventListener('input', preis);
    var K = Array.prototype.slice.call(box.querySelectorAll('[data-kante]')); K.forEach(function (b) { b.addEventListener('click', function () { K.forEach(function (e) { e.setAttribute('aria-pressed', String(e === b)); }); kante = b.dataset.kante; kname = b.textContent; if (!RUHIG) { zx = 22; zy = -46; maus = performance.now() + 900; } neu(); }); });
    neu(); drehen(); if (document.fonts) Promise.all([document.fonts.load('800 40px "Syne"'), document.fonts.load('500 40px "Rubik"')]).then(neu); if (RUHIG) return;
    function lauf(t) { if (!sicht) { an = false; return; } if (t - maus > 2200) { zx = 13 + 7 * Math.sin(t / 1900); zy = -16 + 24 * Math.sin(t / 2600); } var a = rx, b = ry; rx += (zx - rx) * 0.07; ry += (zy - ry) * 0.07; drehen(); if (Math.abs(a - rx) + Math.abs(b - ry) > 0.02) malen(); requestAnimationFrame(lauf); }
    tisch.addEventListener('pointermove', function (e) { var b = tisch.getBoundingClientRect(); maus = performance.now(); zy = ((e.clientX - b.left) / b.width - 0.5) * 74; zx = -((e.clientY - b.top) / b.height - 0.5) * 54; });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; requestAnimationFrame(lauf); } }, { threshold: 0.1 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  karte();
})();
