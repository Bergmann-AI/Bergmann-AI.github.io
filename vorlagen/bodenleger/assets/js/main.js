/* Vorlage "Bodenleger und Parkett" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Boden verlegen im Bild.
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
  var ZEITEN = [null, [7, 17], [7, 17], [7, 17], [7, 17], [7, 14], [10, 13]];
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

  /* Verlegemuster in Metern (x quer, z Tiefe), danach in die Perspektive des Fotos gerechnet (1200 × 800) */
  function muster(art) {
    var P = [], w = Math.SQRT1_2, L, B, i, k, m;
    function zeigt(e) { var s = e.map(function (p) { return p[1] < 0.9 ? null : [623 + 620 * p[0] / p[1], 366.5 + 744 / p[1]]; }); if (s.indexOf(null) > -1) return; var x = s.map(function (p) { return p[0]; }), y = s.map(function (p) { return p[1]; }), ax = Math.min.apply(0, x), bx = Math.max.apply(0, x), ay = Math.min.apply(0, y), by = Math.max.apply(0, y); if (bx < 0 || ax > 1200 || by < 428 || ay > 802 || (by < 474 && (bx < 425 || ax > 530))) return; P.push({ e: e, s: s, y: by, x: (ax + bx) / 2 }); }
    if (art === 'schach') { for (i = -14; i < 18; i++) for (k = 0; k < 26; k++) zeigt([[i * 0.5, k * 0.5], [i * 0.5 + 0.5, k * 0.5], [i * 0.5 + 0.5, k * 0.5 + 0.5], [i * 0.5, k * 0.5 + 0.5]]); }
    else if (art === 'fisch') { L = 0.75; B = 0.15; var d = function (x, z) { return [(x - z) * w, (x + z) * w + 1]; };
      for (m = -9; m < 12; m++) for (k = -30; k < 90; k++) { var x = k * B + m * L, z = k * B - m * L; zeigt([d(x, z), d(x + L, z), d(x + L, z + B), d(x, z + B)]); zeigt([d(x, z + B), d(x, z + B + L), d(x + B, z + B + L), d(x + B, z + B)].slice(0)); } }
    else { L = art === 'dunkel' ? 1.7 : 2.3; B = art === 'dunkel' ? 0.16 : 0.24; for (i = -34; i < 46; i++) { var o = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 * L; for (k = -1; k < 9; k++) { var a = Math.max(0.95, k * L + o), e = (k + 1) * L + o; if (e > a) zeigt([[i * B, a], [i * B, e], [(i + 1) * B, e], [(i + 1) * B, a]]); } } }
    return P;
  }

  /* Verlegen: Brett für Brett wird aus dem fertigen Foto ausgeschnitten und fällt an seinen Platz */
  var belagwechsel = [], belagAn = null;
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
  function boden() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-boden]');
    if (!box) return;
    var raum = box.querySelector('.raum'), bilder = {}, lagen = raum.querySelectorAll('canvas'), unten = lagen[0].getContext('2d'), oben = lagen[1].getContext('2d'), knoepfe = Array.prototype.slice.call(box.querySelectorAll('[data-belag]')), lauf = 0;
    Array.prototype.forEach.call(raum.querySelectorAll('.raum__belag'), function (p, i) { bilder[knoepfe[i].dataset.belag] = p; });
    var ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function zeigen(k) { Object.keys(bilder).forEach(function (n) { bilder[n].classList.toggle('ist-an', n === k); }); }
    function legen(k) {
      var art = k.dataset.belag, bild = bilder[art].querySelector('img'), n = ++lauf;
      belagAn = k; knoepfe.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); belagwechsel.forEach(function (f) { f(k); });
      bild.loading = 'eager';
      (bild.decode ? bild.decode().catch(function () {}) : Promise.resolve()).then(function () {
        if (n !== lauf) return;
        if (ruhig) { zeigen(art); return; }
        var r = raum.getBoundingClientRect(), d = Math.min(1.75, window.devicePixelRatio || 1), f = r.width / 1200, teile = muster(art).filter(function (p) { var my = (p.s[0][1] + p.s[1][1] + p.s[2][1] + p.s[3][1]) / 4, mx = (p.s[0][0] + p.s[1][0] + p.s[2][0] + p.s[3][0]) / 4; return my > 700 - 0.5485 * (mx - 48) || (my < 480 && mx > 425) ? my > 478 + 0.266 * (mx - 1042) || mx < 1042 : false; }), W = Math.round(r.width * d), H = Math.round(r.height * d), t0 = 0;
        [lagen[0], lagen[1]].forEach(function (c) { c.width = W; c.height = H; });
        teile.forEach(function (p) { p.t = Math.max(0, (p.y - 430) / 370) * 1150 + p.x / 1200 * 520 + Math.random() * 130; });
        teile.sort(function (a, b) { return a.t - b.t; });
        function pfad(c, p, dy, auf) { var mx = 0, my = 0; p.s.forEach(function (q) { mx += q[0] / 4; my += q[1] / 4; }); p.s.forEach(function (q, i) { var x = (mx + (q[0] - mx) * auf) * f * d, y = (my + (q[1] - my) * auf + dy) * f * d; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); }
        var fertig = 0;
        requestAnimationFrame(function schritt(t) {
          if (n !== lauf) return;
          t0 = t0 || t; var z = t - t0, aktiv = [], neu = [];
          for (var i = fertig; i < teile.length && teile[i].t <= z; i++) { var p = (z - teile[i].t) / 240; if (p >= 1 && i === fertig) { neu.push(teile[i]); fertig++; } else aktiv.push([teile[i], Math.min(1, p)]); }
          if (neu.length) { unten.save(); unten.beginPath(); neu.forEach(function (p) { pfad(unten, p, 0, 1.025); }); unten.clip(); unten.drawImage(bild, 0, 0, W, H); unten.restore(); }
          oben.clearRect(0, 0, W, H);
          aktiv.forEach(function (a) { var e = 1 - Math.pow(1 - a[1], 3), dy = -(1 - e) * 26 * (0.4 + a[0].y / 800); oben.save(); oben.globalAlpha = Math.min(1, a[1] * 3); oben.beginPath(); pfad(oben, a[0], dy, 1.01); oben.shadowColor = 'rgba(20,14,8,.5)'; oben.shadowBlur = 14 * (1 - e) * d; oben.shadowOffsetY = 18 * (1 - e) * d; oben.fillStyle = '#6b5138'; oben.fill(); oben.shadowColor = 'transparent'; oben.clip(); oben.clearRect(0, 0, W, H); oben.drawImage(bild, 0, dy * f * d, W, H); oben.restore(); });
          if (fertig < teile.length) requestAnimationFrame(schritt);
          else { zeigen(art); setTimeout(function () { if (n === lauf) { unten.clearRect(0, 0, W, H); oben.clearRect(0, 0, W, H); } }, 90); }
        });
      });
    }
    knoepfe.forEach(function (k) { k.addEventListener('click', function () { legen(k); }); });
    window.addEventListener('resize', function () { if (belagAn) { lauf++; zeigen(belagAn.dataset.belag); lagen[0].width = lagen[0].width; lagen[1].width = lagen[1].width; } });
    belagAn = knoepfe[0]; if (ruhig) legen(knoepfe[0]); else setTimeout(function () { if (!lauf) legen(knoepfe[0]); }, 900);
  }

  /* Preis: Material mit Verschnitt, Verlegen, Leisten nach Umfang, Extras je m² */
  function rechnen() {
    var box = document.querySelector('[data-rechnen]');
    if (!box) return;
    var l = box.querySelector('#laenge'), b = box.querySelector('#breite'), extras = Array.prototype.slice.call(box.querySelectorAll('[data-extra]')), k = document.querySelector('[data-belag]');
    function geld(z) { return Math.round(z).toLocaleString('de-DE') + ' €'; }
    function meter(z) { return z.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    function los() {
      var L = Number(l.value), B = Number(b.value), qm = L * B, s = Number(k.dataset.s), mat = qm * (1 + s / 100) * Number(k.dataset.m), leg = qm * Number(k.dataset.v), lei = 2 * (L + B) * 11, zu = 0, liste = [['Material, ' + s + ' % Verschnitt', mat], ['Verlegen', leg], ['Leisten, ' + meter(2 * (L + B)) + ' m', lei]], dazu = [];
      extras.forEach(function (e) { if (e.checked) { zu += qm * Number(e.dataset.extra); liste.push([e.dataset.text.charAt(0).toUpperCase() + e.dataset.text.slice(1), qm * Number(e.dataset.extra)]); dazu.push(e.dataset.text); } });
      [l, b].forEach(function (r) { r.style.setProperty('--voll', (r.value - r.min) / (r.max - r.min) * 100 + '%'); });
      box.querySelector('[data-l]').textContent = meter(L) + ' m'; box.querySelector('[data-b]').textContent = meter(B) + ' m';
      box.querySelector('[data-belagname]').textContent = k.dataset.name + ', ' + meter(qm) + ' m²'; box.querySelector('[data-summe]').textContent = geld(mat + leg + lei + zu);
      box.querySelector('[data-posten]').innerHTML = liste.map(function (z) { return '<div><dt>' + z[0] + '</dt><dd>' + geld(z[1]) + '</dd></div>'; }).join('');
      box.querySelector('[data-b-link]').dataset.setze = 'Vorhaben=Neuer Boden|Nachricht=' + k.dataset.name + ', ' + meter(L) + ' × ' + meter(B) + ' m' + (dazu.length ? ', ' + dazu.join(', ') : '') + '.';
    }
    [l, b].concat(extras).forEach(function (e) { e.addEventListener('input', los); });
    belagwechsel.push(function (n) { k = n; los(); }); los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  rechnen();
  boden();
})();
