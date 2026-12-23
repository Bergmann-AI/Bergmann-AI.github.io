/* Vorlage "Autopflege" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Regen auf dem Lack und Preis.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 17], null];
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

  /* Regen: jeder Tropfen ist ein Kreis mit Radius. Ohne Schutz wird er breit und bleibt, mit Schutz rund und rollt ab */
  var SCHICHT = [{ t: 'Wasser steht', s: 'Es trocknet auf dem Lack und lässt Kalkränder zurück.', breit: 1.75, hoch: 0.24, roll: 999, tempo: 0 }, { t: 'Wasser perlt', s: 'Große Tropfen laufen ab. Wachs hält etwa drei Monate.', breit: 1.12, hoch: 0.7, roll: 27, tempo: 2.4 }, { t: 'Wasser flieht', s: 'Schon kleine Perlen rollen ab und nehmen Staub mit. Hält rund drei Jahre.', breit: 0.94, hoch: 1, roll: 15, tempo: 6.4 }];
  function regen() {
    var box = document.querySelector('[data-regen]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), w, h, T = [], art = 2, guss = 0, sicht = false, laeuft = false, saat = 5, letzt = 0, muster = [];
    function z() { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }
    /* Tropfenbilder vorher zeichnen: 3 Formen je Schicht */
    function stempel(s, n) { var k = document.createElement('canvas'), g = k.getContext('2d'), L = 128, i, e, a; k.width = k.height = L * 2; g.translate(L, L); g.beginPath(); for (i = 0; i <= 40; i++) { a = i / 40 * 6.2832; e = L * 0.9 * (1 + (s.hoch < 0.5 ? 0.17 * Math.sin(a * 2 + n * 2) + 0.12 * Math.sin(a * 3 + n * 5) : 0.035 * Math.sin(a * 2 + n)) - (s.hoch < 0.5 ? 0.17 : 0)); g.lineTo(Math.cos(a) * e, Math.sin(a) * e); } g.closePath(); g.save(); g.clip(); var v = g.createLinearGradient(0, -L, 0, L); v.addColorStop(0, 'rgba(2,8,14,' + (0.5 * s.hoch + 0.1) + ')'); v.addColorStop(0.5, 'rgba(30,70,92,' + (0.22 * s.hoch + 0.05) + ')'); v.addColorStop(1, 'rgba(196,232,246,' + (0.62 * s.hoch + 0.1) + ')'); g.fillStyle = v; g.fillRect(-L, -L, L * 2, L * 2); v = g.createRadialGradient(0, -L * 0.16, L * 0.62, 0, 0, L * 0.96); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,6,10,' + 0.62 * s.hoch + ')'); g.fillStyle = v; g.fillRect(-L, -L, L * 2, L * 2); g.restore(); g.lineWidth = 5; g.strokeStyle = 'rgba(210,238,250,' + (0.18 + 0.2 * s.hoch) + ')'; g.stroke(); g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.68 * s.hoch) + ')'; g.beginPath(); g.ellipse(-L * 0.3, -L * 0.42, L * (0.1 + 0.1 * s.hoch), L * (0.06 + 0.05 * s.hoch), -0.6, 0, 6.2832); g.fill(); g.beginPath(); g.ellipse(L * 0.26, L * 0.56, L * 0.3, L * 0.07 * s.hoch, -0.42, 0, 6.2832); g.fillStyle = 'rgba(255,255,255,' + 0.5 * s.hoch + ')'; g.fill(); return k; }
    function neu() { muster = [0, 1, 2].map(function (n) { return stempel(SCHICHT[art], n); }); }
    function rein(px, py, r) { for (var i = 0; i < T.length; i++) { var t = T[i], d = Math.hypot(t.x - px, t.y - py); if (d < (t.r + r) * 0.82) { var a = t.r * t.r * t.r, b = r * r * r; t.x = (t.x * a + px * b) / (a + b); t.y = (t.y * a + py * b) / (a + b); t.r = Math.min(art ? 60 : 74, Math.cbrt(a + b)); return; } } if (T.length < 900) T.push({ x: px, y: py, r: r, f: Math.floor(z() * 3), v: 0 }); }
    function groesse() { return art === 0 ? 7 + z() * 13 : art === 1 ? 4 + z() * 11 : 2.5 + Math.pow(z(), 2.4) * 13; }
    function bewegen(dt) {
      var s = SCHICHT[art], i, j, n = guss > 0 ? 16 : 1.6; for (i = 0; i < n; i++) if (i < Math.floor(n) || z() < n % 1) rein(z() * w, z() * h, groesse() * (guss > 0 ? 1.35 : 1)); guss = Math.max(0, guss - dt);
      for (i = T.length - 1; i >= 0; i--) { var t = T[i]; if (!t) continue; if (t.r > s.roll || t.v > 0) { t.v = Math.min(s.tempo * (1 + t.r / 24), t.v + s.tempo * 0.06); t.y += t.v; t.x += Math.sin(t.y * 0.03 + t.f) * 0.35; for (j = T.length - 1; j >= 0; j--) { var u = T[j]; if (u === t || !u) continue; if (Math.abs(u.x - t.x) < t.r + u.r * 0.7 && Math.abs(u.y - t.y) < t.r + u.r) { t.r = Math.min(44, Math.cbrt(t.r * t.r * t.r + u.r * u.r * u.r * 0.7)); T.splice(j, 1); if (j < i) i--; } } if (t.y > h + 80) T.splice(T.indexOf(t), 1); } }
    }
    function malen() { var s = SCHICHT[art]; x.clearRect(0, 0, w, h); T.forEach(function (t) { var r = t.r * s.breit * 1.1, l = t.v > 0 ? Math.min(0.5, t.v * 0.05) : 0; x.drawImage(muster[t.f], t.x - r * (1 - l * 0.3), t.y - r * (1 + l), r * 2 * (1 - l * 0.3), r * 2 * (1 + l * 0.9)); }); }
    function mass() { var d = Math.min(1.5, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function lauf(t) { if (!sicht) { laeuft = false; return; } var dt = Math.min(50, t - letzt); letzt = t; bewegen(dt); malen(); requestAnimationFrame(lauf); }
    function start() { mass(); neu(); T = []; saat = 5; var i; for (i = 0; i < (art === 0 ? 260 : art === 1 ? 420 : 760) * w * h / 1296000; i++) rein(z() * w, z() * h, groesse()); if (RUHIG) for (i = 0; i < 40; i++) bewegen(16); box.querySelector('[data-rt]').textContent = SCHICHT[art].t; box.querySelector('[data-rs]').textContent = SCHICHT[art].s; malen(); }
    wahl(box, 'schicht', function (v) { art = +v; start(); guss = 700; }); box.querySelector('[data-giessen]').addEventListener('click', function () { guss = 1500; if (RUHIG) { for (var i = 0; i < 30; i++) bewegen(16); malen(); } }); start(); window.addEventListener('resize', start); if (RUHIG) return;
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !laeuft) { laeuft = true; letzt = performance.now(); requestAnimationFrame(lauf); } }).observe(box);
  }

  /* Preis: Grundpreis und Stunden stehen an den Knoepfen in index.html */
  function preis() {
    var box = document.querySelector('[data-preis]');
    if (!box) return;
    var f = 1, k = Array.prototype.slice.call(box.querySelectorAll('[data-euro]')), an = function (b) { return b.getAttribute('aria-pressed') === 'true'; }, setz = function (b, v) { b.setAttribute('aria-pressed', String(v)); }, rund = function (v) { return Math.round(v / 5) * 5 - 1; };
    function rechnen() { var s = 0, h = 0, n = []; k.forEach(function (b) { var p = rund(b.dataset.euro * f + 1); b.querySelector('em').textContent = p + ' €'; if (an(b)) { s += p; h += b.dataset.std * f; n.push(b.querySelector('b').textContent); } }); box.querySelector('[data-summe]').textContent = s ? s.toLocaleString('de-DE') + ' €' : '0 €'; box.querySelector('[data-dauer]').textContent = !s ? 'Bitte etwas auswählen' : h <= 4 ? 'fertig am selben Tag' : h <= 8 ? 'ein ganzer Tag' : 'zwei bis drei Tage'; box.querySelector('[data-weiter]').dataset.setze = 'Arbeiten=' + n.join(', '); }
    k.forEach(function (b, i) { b.addEventListener('click', function () { setz(b, !an(b)); if (i === 3 && an(b)) setz(k[2], true); if (i === 2 && !an(b)) setz(k[3], false); rechnen(); }); }); wahl(box, 'wagen', function (v) { f = +v; rechnen(); }); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  regen();
  preis();
})();
