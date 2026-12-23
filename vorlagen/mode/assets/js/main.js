/* Vorlage "Modeboutique" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Kleiderstange.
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
  var ZEITEN = [null, null, [10, 18], [10, 18], [10, 21], [10, 18], [10, 15]];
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

  /* Die Stange: das Foto wird in 30 Teile geschnitten, jedes haengt als Pendel an der Holzstange und stoesst seine Nachbarn an. */
  function stange() {
    var box = document.querySelector('[data-stange]');
    if (!box) return;
    var c = box.querySelector('canvas'), x = c.getContext('2d'), img = box.querySelector('img'), schild = box.querySelector('[data-schild]'), kopf = box.querySelector('[data-kopf]'), satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-sweiter]'), W, H, d, s, ox = 0, oy, vx = 0, farbe = null, ziel = null, an = false, sicht = false, letzt = 0, zug = null, alt = null, warm = 0;
    var N = [[0,0,0],[36,22,20],[97,92,90],[232,218,150],[285,228,205],[318,278,262],[335,308,290],[395,340,335],[440,410,405],[467,430,415],[540,518,512],[605,575,585],[628,640,612],[655,704,730],[745,745,755],[788,800,800],[832,834,832],[855,880,886],[900,920,922],[1047,1042,1042],[1080,1085,1092],[1113,1115,1115],[1140,1145,1150],[1188,1215,1222],[1262,1282,1290],[1295,1328,1332],[1345,1368,1372],[1375,1388,1390],[1415,1422,1422],[1462,1480,1483],[1500,1500,1500]],
      F = ' blau blau gelb rosa gelb gruen weiss gelb gruen blau rosa gelb gruen rot x weiss rot weiss x gruen rot rosa x x gruen x rosa blau blau'.split(' '),
      T = { rot: ['Rot', 'ab 69 €', 'Mutiger, als man denkt. Geht zu Dunkelblau, Grau und sogar zu Rosé.', 1], rosa: ['Rosé', 'ab 59 €', 'Weicher als Rot, wärmer als Weiß. Schön zu Olivgrün.', 1], gelb: ['Ocker', 'ab 69 €', 'Holt Sonne ins Gesicht. Am besten zu Dunkelblau oder Jeans.', 1], gruen: ['Grün', 'ab 79 €', 'Das neue Beige. Passt zu fast allem, was Sie schon haben.', 1], blau: ['Blau', 'ab 79 €', 'Streckt und bleibt ruhig. Unsere meistverkaufte Farbe.', 1], weiss: ['Weiß', 'ab 59 €', 'Fester Stoff, scheint nicht durch. Trägt sich auch im Winter.', 1] };
    T.blau[2] = 'Streckt und bleibt ruhig. Dazu Weiß oder Ocker.';
    var P = F.map(function (f, i) { return { f: f, a: 0, v: 0, n: 0, k: 1, vor: 0, m: (N[i][0] + N[i + 1][0]) / 2 }; });
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 760 ? 2 : 1.6, devicePixelRatio || 1); c.width = W * d; c.height = H * d; var ry = W < 760 ? 292 : 274; s = Math.max(W / 1500, (H - ry) / 716); if (W >= 760) ry = Math.max(ry, 275 * s * 0.98); oy = ry - 275 * s; if (oy > 60) oy = 60; ox = Math.min(0, Math.max(W - 1500 * s, ox)); }
    function form(i, rand) { var a = N[i], b = N[i + 1]; x.beginPath(); x.moveTo(a[0] - rand, 291); x.lineTo(b[0] + rand, 291); x.quadraticCurveTo((b[0] * 0.4 + b[1] * 0.6) + rand, 560, b[1] + rand, 800); x.lineTo(b[2] + rand, 1002); x.lineTo(a[2] - rand, 1002); x.lineTo(a[1] - rand, 800); x.quadraticCurveTo((a[0] * 0.4 + a[1] * 0.6) - rand, 560, a[0] - rand, 291); x.closePath(); }
    function malen() {
      if (!img.complete || !img.naturalWidth) return; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#e9eaee'; x.fillRect(0, 0, W, H); x.setTransform(d * s, 0, 0, d * s, d * ox, d * oy); if (oy > 0) { x.save(); x.beginPath(); x.rect(0, -oy / s, 1500, oy / s + 1); x.clip(); x.drawImage(img, 0, -oy / s, 1500, 1002 * (oy / s + 1) / 24); x.restore(); } x.drawImage(img, 0, 0, 1500, 1002);
      var ruhe = P.every(function (p) { return Math.abs(p.a) < 0.0006 && p.vor < 0.01 && p.k > 0.99; }); if (ruhe) return;
      var gr = x.createLinearGradient(0, 300, 0, 430); gr.addColorStop(0, 'rgba(14,14,16,0)'); gr.addColorStop(1, 'rgba(14,14,16,.62)'); x.fillStyle = gr; x.fillRect(0, 300, 1500, 702);
      P.map(function (p, i) { return i; }).sort(function (a, e) { return P[a].vor - P[e].vor; }).forEach(function (i) {
        var p = P[i], z = 1 + p.vor * 0.045; x.save(); x.translate(p.m, 275); x.rotate(p.a); x.scale(z, z); x.translate(-p.m, -275 + p.vor * 7);
        if (p.vor > 0.05) { x.save(); form(i, 0); x.shadowColor = 'rgba(0,0,0,' + 0.75 * p.vor + ')'; x.shadowBlur = 34 * s * d; x.shadowOffsetY = 8 * d; x.fillStyle = '#222'; x.fill(); x.restore(); }
        x.save(); form(i, 1.6); x.clip(); x.drawImage(img, 0, 0, 1500, 1002); if (p.k < 0.99) { var g = x.createLinearGradient(0, 300, 0, 440); g.addColorStop(0, 'rgba(16,17,20,0)'); g.addColorStop(1, 'rgba(16,17,20,' + (1 - p.k) * 0.58 + ')'); x.fillStyle = g; x.fillRect(p.m - 200, 291, 400, 712); } x.restore(); x.restore(); });
    }
    function ziele() { P.forEach(function (p, i) { var an = farbe && p.f === farbe, l = i, r = i; p.zv = an ? 1 : 0; p.zk = !farbe || an ? 1 : 0; p.n = 0; if (farbe && !an) { for (var k = 1; k < 4; k++) { if (P[i + k] && P[i + k].f === farbe) { p.n += 0.05 / k; break; } } for (k = 1; k < 4; k++) if (P[i - k] && P[i - k].f === farbe) { p.n -= 0.05 / k; break; } } }); }
    function schritt(dt) { for (var i = 0; i < P.length; i++) { var p = P[i], l = P[i - 1], r = P[i + 1], kraft = -34 * (p.a - p.n) - 1.9 * p.v; if (l) kraft += 26 * (l.a - l.n - p.a + p.n); if (r) kraft += 26 * (r.a - r.n - p.a + p.n); p.v += kraft * dt; p.a += p.v * dt; if (Math.abs(p.a) > 0.3) { p.a = 0.3 * Math.sign(p.a); p.v *= -0.3; } p.vor += ((p.zv || 0) - p.vor) * Math.min(1, dt * 6); p.k += ((p.zk == null ? 1 : p.zk) - p.k) * Math.min(1, dt * 6); } }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.03, (t - letzt) / 1000); letzt = t; if (!zug) { if (ziel !== null) { var w = (ziel - ox) * 3.4; if (Math.abs(w - vx) > 6) stoss((vx - w) * 0.0009); vx = w; if (Math.abs(ziel - ox) < 1) { ziel = null; vx = 0; } } else vx *= 1 - 3 * dt; var o = ox; ox = Math.min(0, Math.max(W - 1500 * s, ox + vx * dt)); if (ox !== o + vx * dt && Math.abs(vx) > 40) { stoss(vx * 0.0016); vx = 0; } } schritt(dt / 2); schritt(dt / 2); malen(); requestAnimationFrame(lauf); }
    function stoss(v) { P.forEach(function (p) { p.v += v * (0.8 + Math.sin(p.m) * 0.2); }); }
    function waehle(f) { farbe = f; var t = T[f], teile = P.filter(function (p) { return p.f === f; }); ziele(); teile.forEach(function (p, i) { p.v += (i % 2 ? 1 : -1) * 0.5; }); kopf.textContent = t[0] + ', ' + t[1]; satz.textContent = t[2]; weiter.dataset.setze = 'Anlass=Teil zurücklegen|Nachricht=Bitte Hosen in ' + t[0] + ' zurücklegen.'; schild.classList.add('an'); if (1500 * s > W + 4) { var m = teile[Math.floor(teile.length / 2)].m * s; if (f === 'rot' || f === 'weiss') m = 900 * s; if (f === 'gelb') m = 500 * s; ziel = Math.min(0, Math.max(W - 1500 * s, W / 2 - m)); if (RUHIG) { ox = ziel; ziel = null; } } if (RUHIG) { for (var i = 0; i < 300; i++) schritt(0.016); P.forEach(function (p) { p.v = 0; }); malen(); } }
    var setz = wahl(box.querySelector('[data-wahl=farbe]'), 'farbe', waehle);
    mass(); if (img.complete) malen(); img.addEventListener('load', malen); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); malen(); } });
    c.addEventListener('click', function (e) { if (zug && zug.weit) return; var r = box.getBoundingClientRect(), mx = (e.clientX - r.left - ox) / s, i; if ((e.clientY - r.top - oy) / s < 300) return; for (i = 0; i < P.length; i++) if (mx < (N[i + 1][0] + N[i + 1][1]) / 2) break; if (T[F[i]]) box.querySelector('[data-wert=' + F[i] + ']').click(); }); if (RUHIG) return;
    box.addEventListener('pointerdown', function (e) { if (e.target !== c) return; zug = { x: e.clientX, o: ox, t: performance.now(), weit: false }; ziel = null; vx = 0; });
    box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(), mx = (e.clientX - r.left - ox) / s, my = (e.clientY - r.top - oy) / s, t = performance.now(); if (alt && t - alt.t < 90) { var v = (e.clientX - alt.x) / Math.max(8, t - alt.t); if (zug && 1500 * s > W + 4) { var o = ox; ox = Math.min(0, Math.max(W - 1500 * s, zug.o + e.clientX - zug.x)); vx = v * 1000; if (Math.abs(e.clientX - zug.x) > 8) zug.weit = true; stoss((ox - o) * -0.006); } else if (my > 280 && e.pointerType === 'mouse') P.forEach(function (p) { var q = (p.m - mx) / 60; p.v -= Math.max(-3, Math.min(3, v)) * Math.exp(-q * q) * 0.62; }); } alt = { x: e.clientX, t: t }; });
    ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { if (zug) setTimeout(function () { zug = null; }, 0); }); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); if (!warm) { warm = 1; P.forEach(function (p, i) { setTimeout(function () { p.v += 0.75; }, 500 + i * 34); }); } } }, { threshold: 0.3 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  stange();
})();
