/* Vorlage "Escape Room" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schloss mit UV-Lampe.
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
  var ZEITEN = [[11, 20], null, null, [15, 22], [15, 22], [14, 23], [11, 23]];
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

  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Das Schloss: Leinwand 1 legt Nacht ueber das Foto (multiply), Leinwand 2 zeigt die Tinte, die nur im Lampenlicht leuchtet. */
  function schloss() {
    var box = document.querySelector('[data-schloss]');
    if (!box) return;
    var CODE = [7, 2, 9, 4], n = box.querySelector('.schloss__nacht'), l = box.querySelector('.schloss__leucht'), a = n.getContext('2d'), b = l.getContext('2d'), burg = box.querySelector('[data-burg]'), R = [].slice.call(box.querySelectorAll('[data-rad]')), hin = box.querySelector('[data-hinweis]'), zieh = box.querySelector('[data-zieh]'), W, H, d, p = { x: 0, y: 0 }, z = { x: 0, y: 0 }, P = [], werte = [0, 0, 0, 0], auf = false, licht = 0, sicht = false, an = false, letzt = 0, selbst = true, t0 = 0, KR = [];
    function h(i) { var q = Math.sin(i * 91.3) * 43758.5; return q - Math.floor(q); }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(1.5, devicePixelRatio || 1); n.width = Math.round(W / 2); n.height = Math.round(H / 2); l.width = W * d; l.height = H * d; var k = W < 760; P = k ? [[0.84, 0.53, 9], [0.2, 0.42, 7], [0.14, 0.565, 4], [0.76, 0.405, 2]] : [[0.13, 0.27, 9], [0.47, 0.2, 7], [0.36, 0.83, 4], [0.52, 0.55, 2]]; P = P.map(function (o, i) { return { x: o[0] * W, y: o[1] * H, z: o[2], nr: CODE.indexOf(o[2]) + 1, r: (h(i + 3) - 0.5) * 0.7 }; }); KR = []; for (var i = 0; i < (k ? 26 : 70); i++) KR.push([h(i) * W, h(i + 60) * H, h(i + 120)]); }
    function malen(t) {
      var r = Math.max(130, Math.min(W * 0.17, 230)) * (0.9 + 0.1 * licht), g, q = auf ? 1 : licht; a.setTransform(0.5, 0, 0, 0.5, 0, 0); a.globalCompositeOperation = 'source-over'; a.fillStyle = auf ? '#5a6a78' : '#141d2b'; a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'lighter'; g = a.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.7); g.addColorStop(0, 'rgba(96,150,255,' + 0.95 * q + ')'); g.addColorStop(0.42, 'rgba(60,112,240,' + 0.72 * q + ')'); g.addColorStop(1, 'rgba(20,40,120,0)'); a.fillStyle = g; a.fillRect(0, 0, W, H);
      b.setTransform(d, 0, 0, d, 0, 0); b.clearRect(0, 0, W, H); b.textAlign = 'center'; b.textBaseline = 'middle'; function hell(x, y) { return Math.max(0, 1 - Math.pow(Math.hypot(x - p.x, y - p.y) / (r * 1.15), 2)) * q; }
      KR.forEach(function (k) { var e = hell(k[0], k[1]); if (e > 0.02) { b.fillStyle = 'rgba(212,255,95,' + e * (0.3 + k[2] * 0.6) + ')'; b.beginPath(); b.arc(k[0], k[1], 0.8 + k[2] * 2.2, 0, 7); b.fill(); } });
      P.forEach(function (o) { var e = hell(o.x, o.y), gr = W < 760 ? 92 : 148, i; if (auf) e = Math.max(e, 0.9); if (e < 0.02) return; b.save(); b.translate(o.x, o.y); b.rotate(o.r); b.globalAlpha = e; b.font = '800 ' + gr + 'px "Stick No Bills", sans-serif'; b.fillStyle = '#d9ff6e'; b.shadowColor = '#b9ff2e'; b.shadowBlur = 26 * d; b.fillText(o.z, 0, 0); b.shadowBlur = 10 * d; for (i = 0; i < o.nr; i++) { b.beginPath(); b.arc((i - (o.nr - 1) / 2) * gr * 0.17, gr * 0.52, gr * 0.05, 0, 7); b.fill(); } b.restore(); });
      if (!auf && q > 0.1) { b.strokeStyle = 'rgba(170,200,255,' + 0.22 * q + ')'; b.lineWidth = 1.5; b.beginPath(); b.arc(p.x, p.y, r * 1.12, 0, 7); b.stroke(); }
    }
    function rad(i, w) { werte[i] = w; var m = ((w % 10) + 10) % 10, e = R[i]; e.style.setProperty('--w', w); e.setAttribute('aria-valuenow', m); clearTimeout(e.ruhe); e.ruhe = setTimeout(function () { e.classList.add('ruck'); werte[i] = m; e.style.setProperty('--w', m); void e.offsetWidth; e.classList.remove('ruck'); }, 420); }
    function pruefen(laut) { var gut = werte.every(function (w, i) { return ((w % 10) + 10) % 10 === CODE[i]; }), r = werte.filter(function (w, i) { return ((w % 10) + 10) % 10 === CODE[i]; }).length; if (gut && !auf) { auf = true; burg.classList.add('auf'); zieh.textContent = 'Raum buchen'; hin.textContent = 'Offen. Für einen Raum haben wir uns allerdings mehr als vier Zahlen ausgedacht. Codewort für die Kasse: Bügel. Damit gibt es das Foto in groß.'; if (RUHIG) malen(0); } else if (laut && !auf) { burg.classList.remove('klemmt'); void burg.offsetWidth; burg.classList.add('klemmt'); hin.textContent = r === 0 ? 'Klemmt. Keine Zahl stimmt. Fahren Sie langsam mit der Lampe über die Schlüssel.' : 'Klemmt. ' + (r === 1 ? 'Eine Zahl sitzt' : r + ' Zahlen sitzen') + ' schon richtig.'; } }
    R.forEach(function (e, i) { var y = null, w0 = 0, weit = false; e.style.setProperty('--w', 0); e.addEventListener('click', function () { if (weit) { weit = false; return; } rad(i, werte[i] + 1); pruefen(); }); e.addEventListener('keydown', function (k) { var s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[k.key]; if (s) { k.preventDefault(); rad(i, werte[i] + s); pruefen(); } else if (/^[0-9]$/.test(k.key)) { rad(i, +k.key); pruefen(); if (R[i + 1]) R[i + 1].focus(); } }); e.addEventListener('pointerdown', function (k) { y = k.clientY; w0 = werte[i]; weit = false; e.setPointerCapture(k.pointerId); }); e.addEventListener('pointermove', function (k) { if (y === null) return; var s = Math.round((y - k.clientY) / 26); if (s) weit = true; if (w0 + s !== werte[i] && weit) rad(i, Math.max(-9, Math.min(18, w0 + s))); }); e.addEventListener('pointerup', function () { y = null; pruefen(); }); e.addEventListener('pointercancel', function () { y = null; }); });
    zieh.addEventListener('click', function () { if (auf) { location.hash = '#buchen'; document.querySelector('#buchen').scrollIntoView(); } else pruefen(true); });
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (t - letzt) / 1000); letzt = t; if (selbst) { var u = (t - t0) / 1000; z.x = W * (W < 760 ? 0.5 + Math.sin(u * 0.7) * 0.36 : 0.32 + Math.sin(u * 0.62) * 0.24); z.y = H * (W < 760 ? 0.44 + Math.sin(u * 1.13) * 0.1 : 0.5 + Math.sin(u * 1.03) * 0.3); } p.x += (z.x - p.x) * Math.min(1, dt * 9); p.y += (z.y - p.y) * Math.min(1, dt * 9); licht += ((Math.random() < 0.02 ? 0.55 : 1) - licht) * Math.min(1, dt * 8); malen(t); requestAnimationFrame(lauf); }
    mass(); p.x = z.x = P[3].x - 20; p.y = z.y = P[3].y + 20; licht = 1; if (document.fonts && document.fonts.load) document.fonts.load('800 90px "Stick No Bills"').then(function () { malen(0); }); malen(0); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); malen(0); } }); if (RUHIG) return;
    function hin2(e) { var r = box.getBoundingClientRect(); if (e.target.closest && e.target.closest('.burg')) return; selbst = false; z.x = e.clientX - r.left; z.y = e.clientY - r.top - (e.pointerType === 'mouse' ? 0 : 60); } box.addEventListener('pointermove', hin2); box.addEventListener('pointerdown', hin2);
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = t0 = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.1 }).observe(box);
  }
  function preis() {
    var box = document.querySelector('[data-preis]');
    if (!box) return;
    var K = [].slice.call(box.querySelectorAll('[data-n]')), P = { 2: 39, 3: 33, 4: 29, 5: 27, 6: 25 };
    function neu(n) { n = Math.max(2, n); K.forEach(function (k, i) { k.classList.toggle('an', i < n); k.setAttribute('aria-checked', String(i + 1 === n)); k.tabIndex = i + 1 === n ? 0 : -1; }); box.querySelector('[data-p]').textContent = P[n] + ' €'; box.querySelector('[data-x]').textContent = 'pro Person, zu ' + ['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][n] + ' also ' + P[n] * n + ' € für den Raum.'; }
    K.forEach(function (k, i) { k.addEventListener('click', function () { neu(i + 1); }); k.addEventListener('keydown', function (e) { var s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); var m = Math.max(1, Math.min(5, i + s)); neu(m + 1); K[m].focus(); } }); }); neu(4);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  schloss();
  preis();
})();
