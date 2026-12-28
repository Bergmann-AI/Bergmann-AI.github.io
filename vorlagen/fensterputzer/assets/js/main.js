/* Vorlage "Fensterputzer und Gebäudereinigung" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Scheibe zum Wischen.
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
  var ZEITEN = [null, [7, 17], [7, 17], [7, 17], [7, 17], [7, 15], null];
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

  /* Wisch zwischen zwei Bildern: Regler (Maus, Finger, Pfeiltasten) setzt die Kante, beim ersten Blick laeuft sie einmal von selbst */
  function wisch(box, start, ende, dauer) {
    var regler = box.querySelector('.wisch__regler'), ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver || /[?&]statisch/.test(location.search), nr = 0;
    function setzen(v) { regler.value = v; box.style.setProperty('--x', v + '%'); }
    function laufen(von, bis, ms, fertig) {
      var n = ++nr, t0 = 0;
      if (ruhig) { setzen(bis); if (fertig) fertig(); return; }
      setzen(von);
      requestAnimationFrame(function schritt(t) { if (n !== nr) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; setzen(von + (bis - von) * e); if (p < 1) requestAnimationFrame(schritt); else if (fertig) fertig(); });
    }
    regler.addEventListener('input', function () { nr++; box.style.setProperty('--x', regler.value + '%'); });
    if (ruhig) setzen(ende); else { setzen(start); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); laufen(start, ende, dauer); } }, { threshold: 0.35 }).observe(box); }
    return laufen;
  }

  function vergleichen() { var b = document.querySelector('.vergleich[data-wisch]'); if (b) wisch(b, 0, 62, 1900); }

  /* Schmutzige Scheibe: Staub wird gezeichnet, der Abzieher nimmt ihn mit. Zwei Bahnen laufen beim Laden von selbst. */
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
    var box = document.querySelector('[data-scheibe]'), c = box && box.querySelector('canvas');
    if (!c || !c.getContext) return;
    var x = c.getContext('2d'), geraet = box.querySelector('.abzieher'), rest = box.querySelector('[data-rest]'), W = 0, H = 0, M = 0.6, breit = 0, letzte = null, winkel = 0, fertig = false, gewischt = false, probe = document.createElement('canvas'), still = navigator.webdriver || /[?&]statisch/.test(location.search), ruhig = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    probe.width = 48; probe.height = 30;
    var px = probe.getContext('2d', { willReadFrequently: true });
    function zufall(a, b) { return a + Math.random() * (b - a); }
    function schmutz() {
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(132,122,102,0.6)'; x.fillRect(0, 0, W, H);
      for (var i = 0; i < 46; i++) { var cx = zufall(0, W), cy = zufall(0, H), r = zufall(W * 0.05, W * 0.2), g = x.createRadialGradient(cx, cy, 0, cx, cy, r), f = i % 2 ? '96,86,66' : '186,176,152'; g.addColorStop(0, 'rgba(' + f + ',0.26)'); g.addColorStop(1, 'rgba(' + f + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      for (i = 0; i < W / 9; i++) { var sx = zufall(0, W), l = zufall(H * 0.15, H * 0.9), sy = zufall(-H * 0.2, H * 0.5), v = x.createLinearGradient(0, sy, 0, sy + l); v.addColorStop(0, 'rgba(84,74,56,0)'); v.addColorStop(0.8, 'rgba(84,74,56,0.3)'); v.addColorStop(1, 'rgba(70,62,46,0.55)'); x.fillStyle = v; x.fillRect(sx, sy, zufall(0.8, 3.2), l); }
      for (i = 0; i < W * 2.2; i++) { x.fillStyle = Math.random() > 0.4 ? 'rgba(66,58,42,0.42)' : 'rgba(222,214,194,0.4)'; x.beginPath(); x.arc(zufall(0, W), zufall(0, H), zufall(0.3, 1.7), 0, 7); x.fill(); }
    }
    function schrift() { var s = W > H ? H * 0.17 : W * 0.17; x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.78; x.font = '500 ' + s + 'px Finger'; x.textAlign = 'center'; x.translate(W > H ? W * 0.8 : W * 0.66, W > H ? H * 0.36 : H * 0.3); x.rotate(-0.09); x.fillText('Putz', 0, 0); x.fillText('mich!', s * 0.2, s * 0.95); x.restore(); }
    function kante(p, w) { var dx = Math.cos(w) * breit / 2, dy = Math.sin(w) * breit / 2; return [[p[0] - dx, p[1] - dy], [p[0] + dx, p[1] + dy]]; }
    function wischen(a, b, wa, wb) {
      var k = kante(a, wa), l = kante(b, wb);
      x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 5; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(k[0][0], k[0][1]); x.lineTo(k[1][0], k[1][1]); x.lineTo(l[1][0], l[1][1]); x.lineTo(l[0][0], l[0][1]); x.closePath(); x.fill(); x.stroke();
      /* Wasserrand an den Enden der Gummilippe */
      x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(226,236,250,0.34)'; x.lineWidth = 1.6; [0, 1].forEach(function (i) { x.beginPath(); x.moveTo(k[i][0], k[i][1]); x.lineTo(l[i][0], l[i][1]); x.stroke(); });
    }
    function halten(p, w) { geraet.style.transform = 'translate(' + (p[0] / M - 100) + 'px,' + p[1] / M + 'px) rotate(' + w + 'rad)'; geraet.style.width = breit / M + 'px'; geraet.style.marginLeft = 100 - breit / M / 2 + 'px'; }
    function messen() { if (fertig) return; px.clearRect(0, 0, 48, 30); px.drawImage(c, 0, 0, 48, 30); var d = px.getImageData(0, 0, 48, 30).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i] > 60) n++; var p = Math.round(n / 1440 * 100); if (gewischt) { if (p < 4) { fertig = true; c.classList.add('ist-weg'); rest.textContent = 'Sauber. Die nächsten machen wir.'; } else rest.textContent = 'Noch ' + p + ' % schmutzig.'; } }
    function bahn(sx, y0, y1, ms, danach) { var t0 = 0, vor = [sx, y0]; function schritt(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, jetzt = [sx + Math.sin(e * 5) * breit * 0.03, y0 + (y1 - y0) * e]; if (gewischt) return; wischen(vor, jetzt, 0, 0); halten(jetzt, 0); vor = jetzt; if (p < 1) requestAnimationFrame(schritt); else danach(); } requestAnimationFrame(schritt); }
    function los() {
      W = c.width = Math.round(box.clientWidth * M); H = c.height = Math.round(box.clientHeight * M); breit = Math.max(120, Math.min(W * 0.24, 300 * M * 1.15)); letzte = null; fertig = false; gewischt = false; winkel = 0; c.classList.remove('ist-weg'); schmutz(); schrift();
      var bahnen = [], ende = W > H ? W * 0.62 : W * 0.36; for (var s = breit * 0.46; s < ende; s += breit * 0.9) bahnen.push(s);
      if (ruhig) { bahnen.forEach(function (s) { wischen([s, -10], [s, H + 20], 0, 0); }); winkel = Math.PI / 2; halten([bahnen[bahnen.length - 1] + breit * 0.5, H * 0.3], winkel); return; }
      halten([bahnen[0], -breit], 0);
      (function naechste(i) { if (i < bahnen.length) bahn(bahnen[i], -20, H + 30, 620, function () { naechste(i + 1); }); else if (!gewischt) { winkel = Math.PI / 2; geraet.classList.add('ist-ruhig'); halten([bahnen[i - 1] + breit * 0.5, H * 0.3], winkel); setTimeout(function () { geraet.classList.remove('ist-ruhig'); }, 600); } })(0);
    }
    function ort(e) { var r = box.getBoundingClientRect(); return [(e.clientX - r.left) * M, (e.clientY - r.top) * M]; }
    function ziehen(e) {
      if (fertig || e.target.closest('a, button') || (e.pointerType === 'touch' && !letzte && e.type !== 'pointerdown')) return;
      var p = ort(e);
      if (!letzte) { letzte = [p, winkel]; gewischt = true; halten(p, winkel); return; }
      var dx = p[0] - letzte[0][0], dy = p[1] - letzte[0][1], weg = Math.hypot(dx, dy); if (weg < 3) return;
      var ziel = Math.atan2(dy, dx) - Math.PI / 2, d = Math.atan2(Math.sin(ziel - winkel), Math.cos(ziel - winkel)), alt = winkel; if (Math.abs(d) > Math.PI / 2) d = Math.atan2(Math.sin(d + Math.PI), Math.cos(d + Math.PI)); winkel += d * Math.min(1, weg / 60);
      wischen(letzte[0], p, alt, winkel); halten(p, winkel); letzte = [p, winkel];
    }
    box.addEventListener('pointerdown', ziehen); box.addEventListener('pointermove', ziehen); box.addEventListener('pointerleave', function () { letzte = null; }); box.addEventListener('pointercancel', function () { letzte = null; }); box.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') letzte = null; });
    setInterval(function () { if (gewischt) messen(); }, 350);
    var alt = 0; window.addEventListener('resize', function () { if (Math.abs(box.clientWidth - alt) > 2) { alt = box.clientWidth; los(); } }); alt = box.clientWidth;
    (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('500 60px Finger', 'Putz'), new Promise(function (r) { setTimeout(r, 900); })]) : Promise.resolve()).then(function () { box.classList.add('ist-bereit'); los(); });
  }

  /* Fenster zählen: Summe mit Anfahrt, mindestens 59 €, Rabatt bei festem Takt */
  function zaehlen() {
    var box = document.querySelector('[data-zaehlen]');
    if (!box) return;
    var zeilen = Array.prototype.slice.call(box.querySelectorAll('[data-teil]')), takte = Array.prototype.slice.call(box.querySelectorAll('[data-takt]')), takt = takte[0];
    function rechnen() {
      var s = 0, text = [];
      zeilen.forEach(function (z) { var n = Number(z.dataset.zahl); z.querySelector('[data-stand]').textContent = n; z.querySelector('[data-minus]').disabled = !n; s += n * Number(z.dataset.preis); if (n) text.push(n + ' × ' + z.dataset.teil); });
      var voll = s * Number(takt.dataset.takt), preis = Math.max(59, voll);
      box.querySelector('[data-summe]').textContent = preis.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
      box.querySelector('[data-satz]').textContent = voll < 59 ? 'Das ist der Mindestpreis. Es passen noch Fenster für ' + (59 - voll).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' € hinein.' : (takt === takte[0] ? 'Mit Anfahrt und Mehrwertsteuer.' : 'Je Termin, mit Anfahrt und Mehrwertsteuer.');
      box.querySelector('[data-z-link]').dataset.setze = 'Nachricht=' + (text.join(', ') || 'Fenster noch nicht gezählt') + '. ' + takt.textContent.replace(/, .*/, '') + '.';
    }
    box.addEventListener('click', function (e) {
      var k = e.target.closest('[data-plus],[data-minus],[data-takt]'); if (!k) return;
      if (k.dataset.takt) { takt = k; takte.forEach(function (t) { t.setAttribute('aria-pressed', String(t === k)); }); } else { var z = k.closest('[data-teil]'); z.dataset.zahl = Math.max(0, Math.min(99, Number(z.dataset.zahl) + (k.hasAttribute('data-plus') ? 1 : -1))); }
      rechnen();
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
  scheibe();
  zaehlen();
  vergleichen();
})();
