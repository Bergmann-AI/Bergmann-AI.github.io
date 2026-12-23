/* Vorlage "Theater" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Vorhang und Spielplan.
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
  var ZEITEN = [null, null, [16, 18], null, null, [18, 20], [18, 20]];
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

  /* Buehne: Titel als Buchstaben im Gegenlicht, davor das Vorhangfoto in senkrechten Streifen.
     Beim Oeffnen schiebt die vordere Kante den Stoff zusammen, der Rest haengt still, bis er an der Reihe ist. */
  function buehne() {
    var box = document.querySelector('[data-buehne]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), im = box.querySelector('.buehne__bild img'), S = Array.prototype.slice.call(box.querySelectorAll('[data-stueck]')), karte = box.querySelector('[data-karte]'), w, h, auf = 0, zug = 0, titel = S[0].dataset.buehnentitel.split('|'), an = false, folge = 0, N = 90, staub = [];
    for (var i = 0; i < 46; i++) staub.push([Math.random(), Math.random(), Math.random()]);
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function licht(t) {
      var g, s = w < 760, fy = h * (s ? 0.52 : 0.6), mx = w / 2, i; x.fillStyle = '#0d0504'; x.fillRect(0, 0, w, h);
      g = x.createRadialGradient(mx, fy, 0, mx, fy, w * (s ? 0.9 : 0.5)); g.addColorStop(0, '#ffcf9c'); g.addColorStop(0.3, '#c2723c'); g.addColorStop(0.68, '#4a1d10'); g.addColorStop(1, '#0d0504'); x.save(); x.beginPath(); x.rect(0, fy, w, h - fy); x.clip(); x.translate(0, fy); x.scale(1, 0.55); x.translate(0, -fy); x.fillStyle = g; x.fillRect(0, fy, w, (h - fy) * 2); x.restore();
      x.strokeStyle = 'rgba(20,6,2,.5)'; for (i = -22; i <= 22; i++) { x.lineWidth = 1.5; x.beginPath(); x.moveTo(mx + i * w * 0.028, fy); x.lineTo(mx + i * w * 0.115, h); x.stroke(); }
      var n = titel.length, z = 0.94, gr = 200, L; x.font = '400 200px "Yeseva One"'; L = Math.max.apply(0, titel.map(function (v) { return x.measureText(v).width; })); gr = Math.min(200 * w * (s ? 0.86 : 0.66) / L, h * (n > 1 ? 0.185 : 0.3)); x.font = '400 ' + gr + 'px "Yeseva One"'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      g = x.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, 'rgba(255,214,170,.5)'); g.addColorStop(1, 'rgba(255,190,130,.1)'); x.fillStyle = g; x.beginPath(); x.moveTo(mx - w * 0.012, 0); x.lineTo(mx + w * 0.012, 0); x.lineTo(mx + w * (s ? 0.5 : 0.36), fy); x.lineTo(mx - w * (s ? 0.5 : 0.36), fy); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,232,206,.7)'; staub.forEach(function (o) { var k = (o[1] + t / 60000 * (0.4 + o[2])) % 1, px = mx + (o[0] - 0.5) * w * 0.7 * k + Math.sin(t / 2400 + o[2] * 9) * 9; x.globalAlpha = 0.16 + 0.4 * o[2] * Math.sin(k * 3.14); x.beginPath(); x.arc(px, k * fy, 0.7 + o[2] * 1.2, 0, 6.3); x.fill(); }); x.globalAlpha = 1;
      titel.forEach(function (v, i) { var y = (n - 1 - i) * gr * z; x.save(); x.translate(mx, fy); x.transform(1, 0, 0, -0.95, 0, 0); x.fillStyle = 'rgba(16,4,1,.78)'; x.fillText(v, 0, -y); x.restore(); });
      titel.forEach(function (v, i) { var y = fy - (n - 1 - i) * gr * z, k; for (k = 7; k > 0; k--) { x.fillStyle = '#6b2f17'; x.fillText(v, mx, y - k * gr * 0.006); } g = x.createLinearGradient(0, y - gr * 0.75, 0, y); g.addColorStop(0, '#fff3e4'); g.addColorStop(1, '#f2a867'); x.fillStyle = g; x.fillText(v, mx, y); });
    }
    function stoff(p, t) {
      if (!im.naturalWidth) { x.fillStyle = '#6d0d14'; x.fillRect(0, 0, w, h); return; } var iw = im.naturalWidth, ih = im.naturalHeight, m = Math.max(w / iw, h / ih), sw = w / m, sh = h / m, sx = (iw - sw) / 2, sy = (ih - sh) / 2, W = w / 2, R = w < 760 ? 0.13 : 0.19, E = W * (1 - p * (1 - R)), i, a, b, u, H = h + 6;
      function ort(u) { var A = u * W, B = E - (1 - u) * W * R * 1, d = B - A, k = w * 0.02; return A + (d - Math.sqrt(d * d + k * k)) / 2 + k / 2; }
      [0, 1].forEach(function (r) { x.save(); if (r) { x.translate(w, 0); x.scale(-1, 1); } for (i = 0; i < N; i++) { u = i / N; a = ort(u); b = ort((i + 1) / N); var eng = Math.max(0, 1 - (b - a) / (W / N)), fal = Math.sin(i * 1.900), lag = zug * eng * 26, saum = 5 * Math.sin(i * 0.9) * eng; x.save(); x.transform(1, 0, -lag / h, 1, 0, 0); x.drawImage(im, r ? iw - sx - (u + 1 / N) * sw / 2 : sx + u * sw / 2, sy, sw / 2 / N, sh, a, -3, b - a + 0.8, H - saum - 10 * p); x.fillStyle = 'rgba(10,0,1,' + (0.5 * eng * (0.5 + 0.5 * fal)).toFixed(3) + ')'; x.fillRect(a, -3, b - a + 0.8, H); x.restore(); } if (p > 0.01) { var g = x.createLinearGradient(E, 0, E + w * 0.05, 0); g.addColorStop(0, 'rgba(6,1,1,' + 0.75 * Math.min(1, p * 4) + ')'); g.addColorStop(1, 'rgba(6,1,1,0)'); x.fillStyle = g; x.fillRect(E, 0, w * 0.05, h); } x.restore(); });
    }
    function malen(t) { if (auf > 0.002) licht(t); stoff(auf, t); }
    function lauf(t) { if (!an) return; malen(t); requestAnimationFrame(lauf); }
    function ziehen(zu, dauer, fertig) { var a = auf, t0 = performance.now(), nr = ++folge; (function s(t) { if (nr !== folge) return; var p = Math.min(1, Math.max(0, (t - t0) / dauer)), v = auf; auf = a + (zu - a) * (p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); zug += ((auf - v) * 70 - zug) * 0.2; if (p < 1) requestAnimationFrame(s); else if (fertig) fertig(); })(t0); }
    function setzen(k) { S.forEach(function (e) { e.hidden = e.dataset.stueck !== k; if (!e.hidden) { titel = e.dataset.buehnentitel.split('|'); karte.dataset.setze = 'Stück=' + e.querySelector('h3').textContent; } }); }
    box.classList.add('mit-stoff'); mass(); window.addEventListener('resize', function () { mass(); malen(performance.now()); });
    wahl(box, 'stueck', function (k) { if (RUHIG) { setzen(k); malen(0); return; } ziehen(0, 750, function () { setzen(k); setTimeout(function () { ziehen(1, 1700); }, 260); }); });
    function still() { malen(0); } if (RUHIG) { auf = 1; still(); im.addEventListener('load', still); if (document.fonts) { document.fonts.load('400 40px "Yeseva One"').then(still); document.fonts.ready.then(still); } return; }
    if (document.fonts) document.fonts.load('400 40px "Yeseva One"'); malen(0); im.addEventListener('load', function () { malen(0); });
    var los = false; new IntersectionObserver(function (e) { var s = e[0].isIntersecting; if (s && !an) { an = true; requestAnimationFrame(lauf); } if (!s) an = false; if (e[0].intersectionRatio > 0.55 && !los) { los = true; setTimeout(function () { ziehen(1, 2300); }, 350); } }, { threshold: [0, 0.56] }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  buehne();
})();
