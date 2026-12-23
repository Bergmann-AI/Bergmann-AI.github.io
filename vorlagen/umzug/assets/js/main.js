/* Vorlage "Umzugsfirma" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Laderaum.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 14], null];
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

  /* Laderaum: Möbel wählen, der kleinste passende Wagen wird beladen. Ein Kästchen sind 0,125 m³.
     Preis: 190 € Anfahrt plus 38 € je m³ (Beispielwerte) */
  var WAGEN = [{ name: 'den Transporter', b: 16, h: 6 }, { name: 'den Lkw mit 20 m³', b: 20, h: 8 }, { name: 'den großen Lkw mit 35 m³', b: 28, h: 10 }];
  function laden() {
    var box = document.querySelector('[data-laden]');
    if (!box) return;
    var svg = box.querySelector('[data-wagen]'), S = 20, NS = 'http://www.w3.org/2000/svg', stuecke = {}, zeilen = Array.prototype.slice.call(box.querySelectorAll('[data-teil]'));
    var karosse = document.createElementNS(NS, 'g'), ladung = document.createElementNS(NS, 'g'); svg.appendChild(karosse); svg.appendChild(ladung);
    function packen(liste, w) {
      var hoehe = [], i, erg = [];
      for (i = 0; i < w.b; i++) hoehe.push(0);
      for (i = 0; i < liste.length; i++) {
        var t = liste[i], beste = null;
        [[t.b, t.h], [t.h, t.b]].forEach(function (m) {
          for (var x = 0; x + m[0] <= w.b; x++) { var y = Math.max.apply(null, hoehe.slice(x, x + m[0])); if (y + m[1] <= w.h && (!beste || y + m[1] < beste.oben || (y + m[1] === beste.oben && x < beste.x))) beste = { x: x, y: y, b: m[0], h: m[1], oben: y + m[1] }; }
        });
        if (!beste) return null;
        for (var k = beste.x; k < beste.x + beste.b; k++) hoehe[k] = beste.oben;
        erg.push({ id: t.id, farbe: t.farbe, p: beste });
      }
      return erg;
    }
    function fahrzeug(w) {
      var b = w.b * S, h = w.h * S, u = 236, r = 26, f = b + 24;
      karosse.innerHTML = '<path d="M' + f + ' ' + u + 'V' + (u - 128) + 'h62l44 58v70z" fill="#fff" stroke="#1c1510" stroke-width="4" stroke-linejoin="round"/><path d="M' + (f + 14) + ' ' + (u - 114) + 'h42l33 46h-75z" fill="#1c1510"/><rect x="14" y="' + (u - h - 8) + '" width="' + (b + 10) + '" height="' + (h + 8) + '" fill="#fff" stroke="#1c1510" stroke-width="4"/><path d="M8 ' + (u + 4) + 'h' + (b + 124) + '" stroke="#1c1510" stroke-width="9"/>' + [70, b - 20 > 150 ? b - 40 : 0, b + 76].map(function (x) { return x ? '<circle cx="' + x + '" cy="' + (u + 12) + '" r="' + r + '" fill="#1c1510"/><circle cx="' + x + '" cy="' + (u + 12) + '" r="11" fill="#d79a55"/>' : ''; }).join('');
      return { x: 19, y: u - 2 };
    }
    function rechnen() {
      var liste = [], zellen = 0, text = [];
      zeilen.forEach(function (z) {
        var n = Number(z.dataset.zahl), b = Number(z.dataset.b), h = Number(z.dataset.h);
        z.querySelector('[data-stand]').textContent = n; z.querySelector('[data-minus]').disabled = n === 0; zellen += n * b * h;
        if (n) text.push(n + ' ' + z.querySelector('span').textContent);
        for (var i = 0; i < n; i++) liste.push({ id: z.dataset.teil + i, b: b, h: h, farbe: z.dataset.farbe });
      });
      liste.sort(function (a, b) { return b.b * b.h - a.b * a.h; });
      var erg = null, w = null;
      WAGEN.some(function (x) { erg = packen(liste, x); w = x; return erg; });
      var kubik = zellen / 8, passt = !!erg;
      if (!passt) { var voll = liste.slice(); while (!erg) { voll.pop(); erg = packen(voll, w); } }
      var o = fahrzeug(w), da = {};
      erg.forEach(function (e) {
        var r = stuecke[e.id];
        if (!r) { r = document.createElementNS(NS, 'rect'); r.setAttribute('fill', e.farbe); r.setAttribute('stroke', '#1c1510'); r.setAttribute('stroke-width', '2'); r.style.transform = 'translate(' + (o.x + e.p.x * S) + 'px,-60px)'; ladung.appendChild(r); stuecke[e.id] = r; r.getBoundingClientRect(); }
        r.setAttribute('width', e.p.b * S - 1); r.setAttribute('height', e.p.h * S - 1); r.style.transform = 'translate(' + (o.x + e.p.x * S) + 'px,' + (o.y - (e.p.y + e.p.h) * S) + 'px)'; da[e.id] = true;
      });
      Object.keys(stuecke).forEach(function (k) { if (!da[k]) { stuecke[k].remove(); delete stuecke[k]; } });
      box.querySelector('[data-kubik]').textContent = kubik.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' m³';
      box.querySelector('[data-euro]').textContent = kubik ? 'ab ' + (Math.round((190 + kubik * 38) / 10) * 10).toLocaleString('de-DE') + ' €' : '–';
      box.querySelector('[data-text]').textContent = !kubik ? 'Noch leer. Was kommt mit?' : passt ? 'Das passt in ' + w.name + '.' : 'Dafür fahren wir zweimal oder kommen mit zwei Wagen.';
      box.querySelector('[data-l-link]').dataset.setze = 'Nachricht=' + (text.length ? 'Ladung: ' + text.join(', ') + ' (etwa ' + Math.round(kubik) + ' m³)' : 'Ladung noch offen');
    }
    box.addEventListener('click', function (e) {
      var k = e.target.closest('[data-plus],[data-minus]');
      if (!k) return;
      var z = k.closest('[data-teil]'), s = Number(z.dataset.schritt) * (k.hasAttribute('data-plus') ? 1 : -1);
      z.dataset.zahl = Math.max(0, Math.min(95, Number(z.dataset.zahl) + s)); rechnen();
    });
    rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  laden();
})();
