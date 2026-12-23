/* Vorlage "Brauhaus und Gasthausbrauerei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Bier zapfen.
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
  var ZEITEN = [[11, 22], null, [17, 23], [17, 23], [17, 23], [17, 24], [11, 24]];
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

  /* Zapfen: Bier steigt auf der Leinwand, solange der Hahn gehalten wird. Eichstrich = 0,5 l. */
  function zapfen() {
    var box = document.querySelector('[data-zapfen]');
    if (!box) return;
    var cv = box.querySelector('canvas'), x = cv.getContext('2d'), hahn = box.querySelector('[data-hahn]'), sorten = Array.prototype.slice.call(box.querySelectorAll('[data-bier]')), eich = box.querySelector('.eich'), satz = box.querySelector('[data-satz]'), ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var an = sorten[0], stand = 0, schaum = 0, auf = false, fertig = false, leert = false, summe = 0, zahl = 0, blasen = [], w = 0, h = 0, d = 1, laeuft = false, zuletzt = 0, ziel = 0, sicht = true;
    var MARKE = 0.56; eich.style.bottom = MARKE * 100 + '%';
    function mass() { var r = box.getBoundingClientRect(); w = r.width; h = r.height; d = Math.min(1.5, window.devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    function rgb(f) { var n = parseInt(f.slice(1), 16); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); }
    function kante(px, t, y, s) { return y + Math.sin(px * 0.011 + t * 0.0021) * s + Math.sin(px * 0.023 - t * 0.0014) * s * 0.6; }
    var KOPF = []; for (var q = 0; q < 260; q++) KOPF.push([Math.random(), Math.random(), 0.3 + Math.random() * 0.7]);
    function malen(t) {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); if (stand <= 0.002) return;
      var y = h - stand * h, s = auf ? 9 : 3, f = Math.min(schaum, 1) * Math.min(h * 0.1, 88), v = x.createLinearGradient(0, y, 0, h), i, px; v.addColorStop(0, 'rgba(' + rgb(an.dataset.hell) + ',' + an.dataset.dicht + ')'); v.addColorStop(1, 'rgba(' + rgb(an.dataset.tief) + ',' + Math.min(0.97, Number(an.dataset.dicht) + 0.08) + ')');
      x.fillStyle = v; x.beginPath(); x.moveTo(0, h); for (px = 0; px <= w + 24; px += 24) x.lineTo(px, kante(px, t, y, s)); x.lineTo(w, h); x.fill();
      blasen.forEach(function (b) { var by = b.y; if (by < y + 6) return; x.globalAlpha = 0.5 * b.a; x.strokeStyle = '#fff6dc'; x.lineWidth = 1.1; x.beginPath(); x.arc(b.x + Math.sin(by * 0.03 + b.p) * 3, by, b.r, 0, 6.3); x.stroke(); }); x.globalAlpha = 1;
      if (f > 1) { var n = Math.min(260, Math.round(w / 6)); x.fillStyle = '#f4e8cf'; x.beginPath(); x.moveTo(0, y + 10); for (px = 0; px <= w + 24; px += 24) x.lineTo(px, kante(px, t, y + 7, s)); for (px = w + 24; px >= 0; px -= 24) x.lineTo(px, kante(px, t, y - f * 0.72, s * 0.7)); x.fill();
        for (i = 0; i < n; i++) { var k = KOPF[i], kx = k[0] * w, kr = (8 + 26 * k[2]) * (0.45 + 0.55 * Math.min(1, schaum)), ky = kante(kx, t, y - f * 0.68 + (k[1] - 0.45) * f * 0.36, s * 0.7); x.fillStyle = k[1] < 0.35 ? '#fffaf0' : k[1] < 0.7 ? '#f8eed9' : '#eedfc0'; x.beginPath(); x.arc(kx, ky, kr, 0, 6.3); x.fill(); }
        x.fillStyle = 'rgba(190,150,90,.28)'; for (i = 0; i < n; i += 2) { var c = KOPF[i]; x.beginPath(); x.arc(c[1] * w, y - f * 0.55 * c[2] + 2, 1.6 + c[0] * 3, 0, 6.3); x.fill(); } }
    }
    function schritt(t) {
      if (!laeuft) return; var dt = Math.min(50, t - zuletzt || 16); zuletzt = t;
      if (leert) { stand -= dt / 700; schaum = Math.max(0, schaum - dt / 900); if (stand <= 0) { stand = 0; leert = false; fertig = false; } }
      else if (auf || ziel > stand) { stand = Math.min(0.665, stand + dt / 4600); schaum = Math.min(1, schaum + dt / 900); if (!auf && stand >= ziel) { ziel = 0; wertung(false); } if (stand >= 0.66 && auf) los(false); }
      else schaum += (0.42 - schaum) * dt / 2600 * (stand > 0 ? 1 : 0);
      if (stand > 0.03 && blasen.length < (auf ? 130 : 60) && Math.random() < (auf ? 0.9 : 0.35)) blasen.push({ x: Math.random() * w, y: h + 8, r: 1 + Math.random() * 3.4, a: 0.4 + Math.random() * 0.6, v: 0.05 + Math.random() * 0.12, p: Math.random() * 6 });
      blasen = blasen.filter(function (b) { b.y -= b.v * dt * (1 + b.r * 0.25); return b.y > h - stand * h; }); malen(t); if (sicht) requestAnimationFrame(schritt); else laeuft = false;
    }
    function an_() { if (ruhig) { malen(0); return; } if (!laeuft && sicht) { laeuft = true; zuletzt = 0; requestAnimationFrame(schritt); } }
    function geld(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €'; }
    function strich() { var s = box.querySelector('[data-striche]'), i = zahl++, g = Math.floor(i / 5), n = i % 5, X = 8 + g * 58, p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); if (g > 3) return; p.setAttribute('d', n < 4 ? 'M' + (X + n * 10) + ' 5c1.500 11-1 22 .5 34' : 'M' + (X - 6) + ' 33c14-6 28-16 44-24'); p.setAttribute('pathLength', '1'); s.appendChild(p); }
    function wertung(echt) { var a = stand - MARKE; if (a < -0.025) { satz.textContent = echt ? 'Da fehlt noch was. Weiter halten.' : 'Bis zum Strich fehlt noch etwas. Jetzt Sie.'; return; } fertig = true; if (a <= 0.035) { summe += Number(an.dataset.eur.replace(',', '.')); satz.textContent = 'Genau auf den Strich. ' + an.dataset.bier + ', ' + an.dataset.eur + ' €.'; strich(); box.querySelector('[data-summe]').textContent = geld(summe); } else satz.textContent = 'Übergelaufen. Das geht aufs Haus.'; hahn.textContent = 'Neues Glas'; }
    function los(z) { if (z) { if (fertig) { leert = true; hahn.textContent = 'Halten und zapfen'; satz.textContent = 'Frisches Glas. Hahn auf.'; an_(); return; } if (leert) return; ziel = 0; auf = true; if (ruhig) { stand = MARKE; schaum = 0.6; } hahn.classList.add('ist-auf'); an_(); } else if (auf) { auf = false; hahn.classList.remove('ist-auf'); wertung(true); } }
    hahn.addEventListener('pointerdown', function (e) { if (e.button) return; try { hahn.setPointerCapture(e.pointerId); } catch (f) { /* ohne Zeiger */ } los(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { hahn.addEventListener(n, function () { los(false); }); }); hahn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    hahn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); los(true); } }); hahn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); los(false); } });
    sorten.forEach(function (k) { k.addEventListener('click', function () { an = k; sorten.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); auf = false; fertig = false; hahn.textContent = 'Halten und zapfen'; satz.textContent = k.dataset.bier + ', 0,5 l für ' + k.dataset.eur + ' €. Hahn auf.'; if (ruhig) malen(0); else { if (stand > 0.02) { leert = true; } ziel = 0; an_(); } }); });
    window.addEventListener('resize', function () { mass(); malen(0); }); mass();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && stand > 0) an_(); }).observe(box);
    if (ruhig) { stand = 0.4; schaum = 0.6; for (var i = 0; i < 60; i++) blasen.push({ x: Math.random() * w, y: h - Math.random() * h * 0.38, r: 1 + Math.random() * 3, a: 0.7, v: 0, p: i }); malen(0); }
    else setTimeout(function () { if (!stand && !auf) { ziel = 0.4; an_(); } }, 1100);
  }

  /* Passt dazu: Bier waehlen, passende Teller nach vorn */
  function passt() {
    var box = document.querySelector('[data-passt]');
    if (!box) return;
    var k = Array.prototype.slice.call(box.querySelectorAll('[data-nr]')), l = Array.prototype.slice.call(box.querySelectorAll('[data-zu]'));
    function los(n) { k.forEach(function (z) { z.setAttribute('aria-pressed', String(z.dataset.nr === n)); if (z.dataset.nr === n) box.style.setProperty('--bier', z.style.getPropertyValue('--b')); }); l.forEach(function (z) { z.classList.toggle('ist-passend', z.dataset.zu === n); }); }
    k.forEach(function (z) { z.addEventListener('click', function () { los(z.dataset.nr); }); }); los('0');
  }

  /* Gruppe: Personen mal Preis */
  function gruppe() {
    var box = document.querySelector('[data-gruppe]');
    if (!box) return;
    var r = box.querySelector('[type="range"]');
    function los() { var n = Number(r.value), u = box.querySelector('[type="radio"]:checked'), p = Number(u.value); r.style.setProperty('--voll', (n - 6) / 34 * 100 + '%'); box.querySelector('[data-leute]').textContent = n; box.querySelector('[data-gesamt]').textContent = (n * p).toLocaleString('de-DE') + ' €'; box.querySelector('[data-text]').textContent = n + ' Personen zu ' + p + ' €'; box.querySelector('[data-weiter]').dataset.setze = 'Anlass=Brauereiführung|Personen=' + n + '|Nachricht=' + u.dataset.n + ', ' + n + ' Personen.'; }
    box.addEventListener('input', los); box.addEventListener('change', los); los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  zapfen();
  passt();
  gruppe();
})();
