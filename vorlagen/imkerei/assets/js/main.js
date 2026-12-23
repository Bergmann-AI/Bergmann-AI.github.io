/* Vorlage "Imkerei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Waben nach Monat und Honigkorb.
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
  var ZEITEN = [null, null, null, null, null, [15, 18], [10, 13]];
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
      zahlen.forEach(function (x) { x.textContent = n === 1 ? '1 Glas' : n + ' Gläser'; });
      if (feld) feld.value = text.length ? text.join('\n') + '\nZusammen ' + euro(s) : '';
    }
    zeilen.forEach(function (z) {
      var o = z.querySelector('output');
      z.querySelector('[data-weniger]').addEventListener('click', function () { o.value = Math.max(0, Number(o.value) - 1); rechnen(); });
      z.querySelector('[data-mehr]').addEventListener('click', function () { o.value = Math.min(20, Number(o.value) + 1); rechnen(); });
    });
    rechnen();
  }

  /* Bienenjahr: Text je Monat, Farbe oben und unten in der Zelle, Fuellstand 0 bis 1 */
  var MONAT = { 5: ['Mai', 'Es blüht: Raps, Apfel, Löwenzahn', 'Im Glas: Frühling, hell und cremig', '#fff0b8', '#efcf6e', 0.82], 6: ['Juni', 'Es blüht: Robinie, Himbeere, Klee', 'Schwarmzeit: Ein Volk zieht aus und sucht ein neues Haus', '#ffdf73', '#eeb22c', 0.6], 7: ['Juli', 'Es blüht: Linde, Brombeere, Phacelia', 'Im Glas: Linde und Sommer', '#ffcb4a', '#e08f0e', 0.97], 8: ['August', 'Es blüht wenig, im Wald tropft es', 'Im Glas: Wald, dunkel und malzig', '#c56a24', '#6b2c08', 0.9], 12: ['Winter', 'Es blüht nichts', 'Die Bienen sitzen eng zusammen und leben von ihrem Vorrat', '#d9a03c', '#a8660f', 0.3] };
  function jahr() {
    var box = document.querySelector('[data-jahr]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), w, h, Z = [], m = '7', t0 = 0, n = 0;
    function zu(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); }
    function sechs(px, py, r) { x.beginPath(); for (var i = 0; i < 6; i++) x.lineTo(px + r * Math.cos(i * 1.0472 + 0.5236), py + r * Math.sin(i * 1.0472 + 0.5236)); x.closePath(); }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1), r, i, j; w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); r = w < 760 ? 30 : Math.max(38, w / 31); Z = []; for (j = -1; j * r * 1.5 < h + r * 2; j++) for (i = -1; i * r * 1.732 < w + r * 2; i++) Z.push({ x: (i + (j & 1 ? 0.5 : 0)) * r * 1.732 + (zu(i, j) - 0.5) * r * 0.07, y: j * r * 1.5 + (zu(j, i) - 0.5) * r * 0.07, r: r, z: zu(i + 3, j + 7), v: 0 }); }
    function malen(p, jetzt) {
      var M = MONAT[m], g; g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e9a51e'); g.addColorStop(0.5, '#d2850e'); g.addColorStop(1, '#a95f08'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      Z.forEach(function (o) {
        var r = o.r * 0.875, mitte = Math.hypot(o.x - w * 0.62, o.y - h * 0.5) / Math.hypot(w, h), s = m === '12' ? (o.y < h * 0.42 ? 0.92 : 0.05) : M[5], ziel = Math.max(0, Math.min(1, s + (o.z - 0.55) * (s > 0.9 ? 0.06 : 0.42))), q = Math.max(0, Math.min(1, (p - mitte * 1.1 - o.z * 0.22) * 1.9)); q = 1 - Math.pow(1 - q, 3); var v = ziel * q;
        x.save(); sechs(o.x, o.y, r); x.clip(); g = x.createRadialGradient(o.x + r * 0.1, o.y + r * 0.2, r * 0.1, o.x, o.y, r * 1.05); g.addColorStop(0, '#2a1203'); g.addColorStop(0.7, '#5a2c07'); g.addColorStop(1, '#a5660f'); x.fillStyle = g; x.fillRect(o.x - r, o.y - r, r * 2, r * 2);
        if (v > 0.01) { var y = o.y + r - v * r * 2, k = Math.sin(jetzt / 260 + o.z * 9) * r * 0.05 * (1 - q); g = x.createLinearGradient(0, y, 0, o.y + r); g.addColorStop(0, M[3]); g.addColorStop(0.4, M[4]); g.addColorStop(1, M[4]); x.fillStyle = g; x.beginPath(); x.moveTo(o.x - r, y + k); x.quadraticCurveTo(o.x, y - k * 2 + r * 0.05, o.x + r, y + k); x.lineTo(o.x + r, o.y + r); x.lineTo(o.x - r, o.y + r); x.closePath(); x.fill(); x.fillStyle = 'rgba(40,16,0,.2)'; x.beginPath(); x.moveTo(o.x + r, o.y - r); x.lineTo(o.x + r, o.y + r); x.lineTo(o.x - r * 0.3, o.y + r); x.quadraticCurveTo(o.x + r * 0.7, o.y + r * 0.5, o.x + r * 0.62, o.y - r); x.fill(); }
        var deckel = ziel > 0.86 && o.z > 0.62 ? Math.max(0, Math.min(1, (p - 1.15 - o.z * 0.4) * 2.6)) : 0; if (deckel) { x.globalAlpha = deckel; g = x.createRadialGradient(o.x - r * 0.3, o.y - r * 0.35, r * 0.1, o.x, o.y, r * 1.1); g.addColorStop(0, '#ffdf94'); g.addColorStop(0.6, '#e9ae42'); g.addColorStop(1, '#b87314'); x.fillStyle = g; x.fillRect(o.x - r, o.y - r, r * 2, r * 2); x.fillStyle = 'rgba(120,64,4,.22)'; for (var i = 0; i < 7; i++) { x.beginPath(); x.arc(o.x + (zu(i, o.z * 99) - 0.5) * r * 1.3, o.y + (zu(o.z * 77, i) - 0.5) * r * 1.3, r * 0.05, 0, 6.3); x.fill(); } x.globalAlpha = 1; } else if (v > 0.3) { x.fillStyle = 'rgba(255,255,255,.72)'; x.beginPath(); x.ellipse(o.x - r * 0.36, o.y + r - v * r * 2 + r * 0.3, r * 0.17, r * 0.07, -0.5, 0, 6.3); x.fill(); }
        x.restore(); sechs(o.x, o.y, r); x.lineWidth = o.r * 0.05; x.strokeStyle = 'rgba(255,214,120,.6)'; x.stroke();
      });
    }
    function lauf(t) { t0 = t0 || t; var p = (t - t0) / 1500; malen(p, t); if (p < 2.1) { var k = n; requestAnimationFrame(function (z) { if (k === n) lauf(z); }); } }
    function start() { var M = MONAT[m]; box.querySelector('[data-monat]').textContent = M[0]; box.querySelector('[data-blueht]').textContent = M[1]; box.querySelector('[data-glas]').textContent = M[2]; n++; t0 = 0; if (RUHIG) malen(3, 0); else { malen(0, 0); requestAnimationFrame(lauf); } }
    mass(); start(); window.addEventListener('resize', function () { mass(); n++; malen(3, 0); }); wahl(box, 'monat', function (v) { m = v; start(); }); if (RUHIG) return; n++; malen(0, 0);
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); start(); } }, { threshold: 0.35 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  korb();
  jahr();
})();
