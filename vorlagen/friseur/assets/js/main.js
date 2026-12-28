/* Vorlage "Friseursalon" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Haarfarbe zum Auftragen.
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
  var ZEITEN = [null, null, [9, 18], [9, 18], [9, 20], [9, 18], [8, 14]];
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

  /* Haarfarbe auftragen: der Pinsel malt mit dem fertig umgefärbten Foto, deshalb bleibt die Wand sauber */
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
  function faerben() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-faerben]'), c = box && box.querySelector('canvas');
    if (!c || !c.getContext) return;
    var x = c.getContext('2d'), pinsel = box.querySelector('.pinsel'), toene = Array.prototype.slice.call(box.querySelectorAll('[data-ton]')), bilder = Array.prototype.slice.call(box.querySelectorAll('[hidden] img')), nr = 0, lauf = 0, W = 0, H = 0, M = 1, S = 1, muster = null, voll = null, letzte = null, still = navigator.webdriver || /[?&]statisch/.test(location.search), ruhig = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches, borsten = [];
    /* Bildausschnitt im Originalfoto (Pixel): quer und hochkant, passend zu den Dateien natur und natur-hoch */
    var QUER = [235.6, 559, 3272.8, 1841], HOCH = [1215, 0, 1350, 2400], A = QUER;
    var STRICHE = [[2020, 1210, 1560, 1480, 1880, 1830, 420], [1860, 1780, 1330, 1900, 1080, 2420, 430], [1820, 1800, 1560, 2050, 1440, 2430, 420], [1860, 1790, 1830, 2100, 1800, 2430, 400], [1900, 1790, 2180, 2050, 2180, 2430, 400], [1900, 1760, 2400, 1900, 2660, 2420, 460], [1500, 1380, 1560, 1500, 1800, 1600, 260]];
    for (var i = 0; i < 46; i++) borsten.push([i / 45 - 0.5 + (Math.random() - 0.5) * 0.02, 0.012 + Math.random() * 0.05]);
    function punkt(px, py) { return [(px - A[0]) * S + (W - A[2] * S) / 2, (py - A[1]) * S + H - A[3] * S]; }
    function laden(n) {
      var b = bilder[n]; b.loading = 'eager';
      return (b.decode ? b.decode().catch(function () {}) : Promise.resolve()).then(function () {
        if (!b.naturalWidth) return false;
        A = b.naturalWidth > b.naturalHeight ? QUER : HOCH; S = Math.max(W / A[2], H / A[3]);
        voll = document.createElement('canvas'); voll.width = W; voll.height = H; voll.getContext('2d').drawImage(b, (W - A[2] * S) / 2, H - A[3] * S, A[2] * S, A[3] * S); muster = x.createPattern(voll, 'no-repeat'); return true;
      });
    }
    function strich(a, b, breit) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      x.strokeStyle = muster; x.lineCap = 'round';
      borsten.forEach(function (o) { x.lineWidth = Math.max(1, o[1] * breit); x.beginPath(); x.moveTo(a[0] + nx * o[0] * breit, a[1] + ny * o[0] * breit); x.lineTo(b[0] + nx * o[0] * breit, b[1] + ny * o[0] * breit); x.stroke(); });
      halten(b, Math.atan2(dy, dx));
    }
    function halten(p, w) { pinsel.style.transform = 'translate(' + (p[0] / M - 30) + 'px,' + (p[1] / M - 6) + 'px) rotate(' + Math.max(-0.7, Math.min(0.7, Math.cos(w) * 0.6)) + 'rad)'; }
    function kurve(s, p) { var a = punkt(s[0], s[1]), m = punkt(s[2], s[3]), e = punkt(s[4], s[5]), q = 1 - p; return [q * q * a[0] + 2 * q * p * m[0] + p * p * e[0], q * q * a[1] + 2 * q * p * m[1] + p * p * e[1]]; }
    function malen(liste, ms) {
      var n = ++lauf;
      if (ruhig) { liste.forEach(function (s) { for (var k = 0; k < 24; k++) strich(kurve(s, k / 24), kurve(s, (k + 1) / 24), s[6] * S); }); return; }
      (function naechster(i) { if (i >= liste.length || n !== lauf) return; var s = liste[i], t0 = 0, vor = kurve(s, 0); requestAnimationFrame(function schritt(t) { if (n !== lauf) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / ms), e = p * (2 - p), jetzt = kurve(s, e); if (e > 0) strich(vor, jetzt, s[6] * S); vor = jetzt; if (p < 1) requestAnimationFrame(schritt); else naechster(i + 1); }); })(0);
    }
    function ganz() { malen(STRICHE, 230); setTimeout(function () { var k = 0; (function decken() { if (voll) { x.globalAlpha = 0.16; x.drawImage(voll, 0, 0); x.globalAlpha = 1; } if (++k < 26) requestAnimationFrame(decken); })(); }, ruhig ? 0 : STRICHE.length * 230); }
    function los() { M = Math.min(2, window.devicePixelRatio || 1); W = c.width = Math.round(box.clientWidth * M); H = c.height = Math.round(box.clientHeight * M); letzte = null; waehlen(nr, true); }
    function waehlen(n, anfang) {
      nr = n; toene.forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === n)); }); pinsel.style.color = getComputedStyle(toene[n]).getPropertyValue('--f');
      laden(n).then(function (da) { if (!da || nr !== n) return; box.classList.add('ist-bereit'); malen(anfang ? STRICHE.slice(0, 4) : [STRICHE[0], STRICHE[4], STRICHE[5]], anfang ? 420 : 340); });
    }
    function ziehen(e) {
      if (!muster || e.target.closest('a, button') || (e.pointerType === 'touch' && !letzte && e.type !== 'pointerdown')) { letzte = null; return; }
      var r = box.getBoundingClientRect(), p = [(e.clientX - r.left) * M, (e.clientY - r.top) * M];
      if (!letzte) { letzte = p; return; } if (Math.hypot(p[0] - letzte[0], p[1] - letzte[1]) < 4) return;
      lauf++; strich(letzte, p, (e.pointerType === 'touch' ? 84 : 110) * M); letzte = p;
    }
    toene.forEach(function (t, k) { t.addEventListener('click', function () { waehlen(k); }); });
    box.querySelector('[data-ganz]').addEventListener('click', ganz);
    box.addEventListener('pointerdown', ziehen); box.addEventListener('pointermove', ziehen); ['pointerleave', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { letzte = null; }); }); box.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') letzte = null; });
    var alt = box.clientWidth; window.addEventListener('resize', function () { if (Math.abs(box.clientWidth - alt) > 2) { alt = box.clientWidth; los(); } });
    los();
  }

  /* Preise nach Haarlänge: Auswahl, Summe, Dauer */
  function termin() {
    var box = document.querySelector('[data-termin]');
    if (!box) return;
    var laengen = Array.prototype.slice.call(box.querySelectorAll('[data-laenge]')), haken = Array.prototype.slice.call(box.querySelectorAll('input')), l = 1;
    function rechnen() {
      var s = 0, m = 0, text = [];
      haken.forEach(function (h) {
        var p = Number(h.dataset.p.split(',')[l]); h.disabled = !p; if (!p) h.checked = false;
        h.closest('label').querySelector('output').textContent = p ? p + ' €' : 'ab Kinnlänge';
        if (h.checked) { s += p; m += Number(h.dataset.m.split(',')[l]); text.push(h.dataset.n); }
      });
      var std = Math.floor(m / 60), rest = m % 60;
      box.querySelector('[data-summe]').textContent = s + ' €'; box.querySelector('[data-dauer]').textContent = m ? 'etwa ' + (std ? std + ' Std.' : '') + (std && rest ? ' ' : '') + (rest ? rest + ' Min.' : '') : 'noch nichts gewählt';
      box.querySelector('[data-t-link]').dataset.setze = 'Nachricht=' + (text.length ? text.join(', ') + '. Haarlänge: ' + laengen[l].textContent.trim().toLowerCase() + '.' : '');
    }
    laengen.forEach(function (k, i) { k.addEventListener('click', function () { l = i; laengen.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); rechnen(); }); });
    haken.forEach(function (h) { h.addEventListener('change', rechnen); });
    rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  faerben();
  termin();
})();
