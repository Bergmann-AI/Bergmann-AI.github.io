/* Vorlage "Dach & Solar" – der Dachplaner.
   Rechnet aus Länge, Tiefe, Neigung und Richtung einer Dachseite, wie viele Solarmodule passen und wann die Sonne darauf scheint.
   Bewusst ohne Stromertrag und ohne Preis: Beides hängt vom Haus ab und gehört ins Angebot. */
(function () {
  'use strict';
  var box = document.querySelector('[data-planer]'); if (!box) return;
  /* ---- Diese Werte an den Betrieb anpassen */
  var MODUL = { lang: 1.762, kurz: 1.134, watt: 440 }, RAND = .3, FUGE = .02, FENSTER = { b: .78, h: 1.4, rand: .15 };
  var ORT = { breite: 52.06, laenge: 8.37 };                                  // Werther (Westf.)
  /* Tag: Sonnenstand in Grad über dem Äquator, Zeitgleichung in Minuten, Stunden vor Weltzeit (Sommerzeit 2, sonst 1) */
  var TAGE = { 172: { name: '21. Juni', d: 23.44, zg: -1.8, zone: 2 }, 79: { name: '20. März', d: -.1, zg: -7.4, zone: 1 }, 355: { name: '21. Dezember', d: -23.43, zg: 1.9, zone: 1 } };

  function $(s, w) { return (w || box).querySelector(s); }
  function $$(s, w) { return Array.prototype.slice.call((w || box).querySelectorAll(s)); }
  var G = Math.PI / 180, bild = $('[data-zeichnung]'), laenge = $('#p-l'), tiefe = $('#p-s'), anzahl = 1, vorher = 0, drehung = 180;
  function komma(z, n) { return z.toFixed(n).replace('.', ','); }
  function meter(z) { return komma(z, z % 1 ? (z * 10 % 1 ? 2 : 1) : 0) + ' m'; }
  function wert(name) { return +$('input[name="' + name + '"]:checked').value; }

  /* ---------- Module: beide Richtungen und mehrere Startpunkte probieren, die beste Anordnung nehmen */
  function fensterPlaetze(l, s, n) { var a = []; for (var i = 0; i < n; i++) a.push({ x: l * (i + .5) / n - FENSTER.b / 2, y: Math.max(.9, s * .40 - FENSTER.h / 2) }); return a; }
  function belege(l, s, luecken) {
    var beste = [];
    [[MODUL.kurz, MODUL.lang], [MODUL.lang, MODUL.kurz]].forEach(function (m) {
      var b = m[0], h = m[1], nx = Math.floor((l - 2 * RAND + FUGE) / (b + FUGE)), ny = Math.floor((s - 2 * RAND + FUGE) / (h + FUGE)); if (nx < 1 || ny < 1) return;
      var freiX = l - 2 * RAND - nx * (b + FUGE) + FUGE, freiY = s - 2 * RAND - ny * (h + FUGE) + FUGE, SX = luecken.length ? 7 : 1, SY = luecken.length ? 5 : 1;
      for (var i = 0; i < SX; i++) for (var j = 0; j < SY; j++) {
        var x0 = RAND + freiX * (SX > 1 ? [.5, 0, 1, .25, .75, .12, .88][i] : .5), y0 = RAND + freiY * (SY > 1 ? [1, .5, 0, .75, .25][j] : .6), liste = [];
        for (var y = ny - 1; y >= 0; y--) for (var x = 0; x < nx; x++) {
          var px = x0 + x * (b + FUGE), py = y0 + y * (h + FUGE), frei = luecken.every(function (f) { return px + b < f.x - FENSTER.rand || px > f.x + FENSTER.b + FENSTER.rand || py + h < f.y - FENSTER.rand || py > f.y + FENSTER.h + FENSTER.rand; });
          if (frei) liste.push([px, py, b, h]);
        }
        if (liste.length > beste.length) beste = liste;
      }
    });
    return beste;
  }

  /* ---------- Sonne: Höhe und Richtung zu einer Uhrzeit, und ob sie auf die Dachseite scheint */
  function sonne(tag, uhr) {
    var wahr = uhr - tag.zone + ORT.laenge / 15 + tag.zg / 60, w = (wahr - 12) * 15 * G, d = tag.d * G, b = ORT.breite * G;
    var hoch = Math.sin(b) * Math.sin(d) + Math.cos(b) * Math.cos(d) * Math.cos(w), ost = -Math.cos(d) * Math.sin(w), nord = Math.cos(b) * Math.sin(d) - Math.sin(b) * Math.cos(d) * Math.cos(w);
    return { hoch: hoch, ost: ost, nord: nord, grad: Math.asin(hoch) / G };
  }
  function trifft(s, neigung, richtung) { var n = neigung * G, r = richtung * G; return s.hoch * Math.cos(n) + (s.ost * Math.sin(r) + s.nord * Math.cos(r)) * Math.sin(n); }
  function tageslauf(tag, neigung, richtung) {
    var punkte = [], zeiten = [], an = null, best = 0, wann = 0;
    for (var m = 240; m <= 1350; m += 2) {
      var s = sonne(tag, m / 60), t = trifft(s, neigung, richtung), scheint = s.hoch > .012 && t > .02;
      if (s.hoch > -.02) punkte.push([m / 60, Math.max(0, s.grad), scheint]);
      if (scheint && an === null) an = m; if (!scheint && an !== null) { zeiten.push([an, m]); an = null; }
      if (scheint && t > best) { best = t; wann = m; }
    }
    return { punkte: punkte, zeiten: zeiten, wann: wann };
  }
  function uhrzeit(m, rund) { m = Math.round(m / rund) * rund; return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  function satz(tag, lauf) {
    if (!lauf.zeiten.length) return 'Am ' + tag.name + ' scheint die Sonne gar nicht direkt auf diese Seite.';
    return 'Am ' + tag.name + ' scheint die Sonne etwa von ' + lauf.zeiten.map(function (z) { return uhrzeit(z[0], 5) + ' bis ' + uhrzeit(z[1], 5); }).join(' und von ') + ' Uhr auf diese Seite, am stärksten gegen ' + uhrzeit(lauf.wann, 5) + ' Uhr.';
  }

  /* ---------- Zeichnung: ein Haus im richtigen Maßstab, schräg von vorn gesehen, darüber der Lauf der Sonne */
  var W = 960, H = 660, M = 39, DREH = 27 * G, KIPP = 17 * G, WAND = 2.7, UEBER = .45, GRUND = 604;
  function zeichne() {
    var l = +laenge.value, s = +tiefe.value, n = wert('neigung'), r = wert('richtung'), tag = TAGE[wert('tag')];
    var fenster = fensterPlaetze(l, s, anzahl), module = belege(l, s, fenster), lauf = tageslauf(tag, n, r);
    $('#o-l').textContent = meter(l); $('#o-s').textContent = meter(s); $('#p-f').textContent = anzahl; $('[data-weniger]').disabled = anzahl < 1; $('[data-mehr]').disabled = anzahl > 3;
    [laenge, tiefe].forEach(function (e) { e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min) * 100 + '%'); });
    $('[data-module]').textContent = module.length; $('[data-kwp]').textContent = komma(module.length * MODUL.watt / 1000, 1); $('[data-richtung]').textContent = $('input[name="richtung"]:checked').dataset.name; $('[data-sonnenzeit]').textContent = satz(tag, lauf);

    var c = Math.cos(n * G), si = Math.sin(n * G), innen = 2 * (s * c - UEBER), first = WAND + s * si - UEBER * si / c, breite = l * Math.cos(DREH) + innen * Math.sin(DREH);
    /* Raum: x nach rechts entlang der Traufe, y nach hinten, z nach oben */
    var ox = (W - breite * M) / 2, senke = l * Math.sin(DREH) * Math.sin(KIPP) * M;
    function P(x, y, z) { return [ox + (x * Math.cos(DREH) + y * Math.sin(DREH)) * M, GRUND - z * Math.cos(KIPP) * M - (y * Math.cos(DREH) - x * Math.sin(DREH)) * Math.sin(KIPP) * M - senke]; }
    function D(x, t, h) { h = h || 0; return P(x, -UEBER + t * c - h * si, WAND - UEBER * si / c + t * si + h * c); }      // Punkt auf der Dachseite: x entlang, t von der Rinne nach oben, h darüber
    function F(p, k) { return '<path class="' + k + '" d="M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z"/>'; }
    function R(x, t, b, h, k, hoch) { return F([D(x, t, hoch), D(x + b, t, hoch), D(x + b, t + h, hoch), D(x, t + h, hoch)], k); }
    function V(x, z, b, h, k) { return F([P(x, 0, z), P(x + b, 0, z), P(x + b, 0, z + h), P(x, 0, z + h)], k); }
    function T(p, t, a, k) { return '<text class="' + (k || 'z-text') + '" x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="' + (a || 'middle') + '">' + t + '</text>'; }
    function L(p, q, k) { return '<path class="' + k + '" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '"/>'; }
    var skala = bild.clientWidth ? Math.min(bild.clientWidth / W, bild.clientHeight / H) : .72, zs = Math.max(20, Math.min(38, 14.6 / skala)), klein = zs > 30; bild.style.setProperty('--zs', zs.toFixed(1) + 'px');      // Schrift: auf dem Bildschirm nie unter 14 px
    var a = '', i, W0 = .35;                                                    // Dachüberstand am Giebel

    /* Himmel */
    var HB = 214, zx = function (h) { return 44 + (h - 4.5) / 18 * (W - 88); }, zy = function (g) { return HB - g * 3.05; };
    ['172', '79', '355'].forEach(function (t) {
      var an = TAGE[t] === tag, la = an ? lauf : tageslauf(TAGE[t], n, r), d = la.punkte.map(function (p, j) { return (j ? 'L' : 'M') + zx(p[0]).toFixed(1) + ' ' + zy(p[1]).toFixed(1); }).join('');
      a += '<path class="z-bogen' + (an ? ' ist-an' : '') + '" d="' + d + '"/>';
      if (an) { var g = '', offen = false; la.punkte.forEach(function (p) { if (p[2]) { g += (offen ? 'L' : 'M') + zx(p[0]).toFixed(1) + ' ' + zy(p[1]).toFixed(1); offen = true; } else offen = false; }); if (g) { var so = sonne(tag, la.wann / 60); a += '<path class="z-sonne" d="' + g + '"/><circle class="z-scheibe" r="15" cx="' + zx(la.wann / 60).toFixed(1) + '" cy="' + zy(so.grad).toFixed(1) + '"/>'; } }
    });
    a += '<path class="z-horizont" d="M44 ' + HB + 'H' + (W - 44) + '"/>'; for (i = 6; i <= 21; i += klein ? 6 : 3) a += '<path class="z-horizont" d="M' + zx(i).toFixed(1) + ' ' + HB + 'v6"/>' + T([zx(i), HB + zs + 6], i + ' Uhr');

    /* Haus: Giebelwand rechts, Vorderwand, Dach, darauf Fenster und Module */
    var dick = .22, hinten = innen + UEBER, unten = WAND - UEBER * si / c;
    a += F([P(-W0, -.45, 0), P(l + W0 + .5, -.45, 0), P(l + W0 + .5, innen + .45, 0), P(-W0, innen + .45, 0)], 'z-boden');
    a += F([P(l, 0, 0), P(l, innen, 0), P(l, innen, WAND), P(l, innen / 2, first - .12), P(l, 0, WAND)], 'z-giebel') + F([P(l, innen * .5 - .6, 0 + WAND + .35), P(l, innen * .5 + .6, WAND + .35), P(l, innen * .5 + .6, WAND + 1.5), P(l, innen * .5 - .6, WAND + 1.5)], 'z-loch');
    a += F([P(0, 0, 0), P(l, 0, 0), P(l, 0, WAND), P(0, 0, WAND)], 'z-wand') + V(l * .46, 0, 1.05, 2.12, 'z-tuer'); [.12, .28, .68, .84].forEach(function (f) { a += V(l * f - .1, .9, Math.min(1.25, l * .1), 1.2, 'z-loch'); });
    a += F([D(l + W0, 0), D(l + W0, s), P(l + W0, hinten, unten), P(l + W0, hinten, unten - dick), D(l + W0, s, -dick / c), D(l + W0, 0, -dick)], 'z-ortgang');      // Ortgang: Kante der beiden Dachhälften
    a += R(-W0, 0, l + 2 * W0, s, 'z-dach'); var reihen = ''; for (i = .345; i < s - .1; i += .345) { var p = D(-W0, i), q = D(l + W0, i); reihen += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } a += '<path class="z-reihe" d="' + reihen + '"/>';
    fenster.forEach(function (f) { a += R(f.x, f.y, FENSTER.b, FENSTER.h, 'z-glas', .06); });
    module.forEach(function (m, j) { var neu = j >= vorher && vorher; a += R(m[0], m[1], m[2], m[3], 'z-modul' + (neu ? ' neu' : ''), .1).replace('"/>', '"' + (neu ? ' style="animation-delay:' + (j - vorher) * 22 + 'ms"' : '') + '/>'); });
    /* Maße wie auf einer Bauzeichnung */
    var u1 = P(-W0, -.9, 0), u2 = P(l + W0, -.9, 0), m1 = P(l / 2, -.9, 0); a += L(u1, u2, 'z-horizont') + L([u1[0], u1[1] - 6], [u1[0], u1[1] + 6], 'z-horizont') + L([u2[0], u2[1] - 6], [u2[0], u2[1] + 6], 'z-horizont') + T([m1[0] - 14, m1[1] + zs + 8], meter(l), 'middle', 'z-tag');
    var s1 = D(-W0 - .5, 0), s2 = D(-W0 - .5, s), sm = D(-W0 - .8, s / 2); a += L(s1, s2, 'z-horizont') + L([s1[0] - 6, s1[1]], [s1[0] + 6, s1[1]], 'z-horizont') + L([s2[0] - 6, s2[1]], [s2[0] + 6, s2[1]], 'z-horizont') + T(sm, meter(s), 'end', 'z-tag');
    bild.innerHTML = a; vorher = module.length; box.style.setProperty('--bild-h', bild.parentNode.offsetHeight + 'px');      // am Handy bleibt die Zeichnung oben stehen: Regler mit Fokus rutschen darunter hervor
    return { l: l, s: s, n: n, module: module.length, richtung: $('input[name="richtung"]:checked').dataset.name };
  }

  /* ---------- Bedienung */
  function gleite() { $$('[data-gleitet]').forEach(function (g) { var k = $('input:checked', g); if (!k) return; k = k.closest('label'); g.style.setProperty('--gx', k.offsetLeft + 'px'); g.style.setProperty('--gb', k.offsetWidth + 'px'); }); }
  function zeiger() { var z = wert('richtung'), d = ((z - drehung) % 360 + 540) % 360 - 180; drehung += d; $('[data-zeiger]').style.setProperty('--w', drehung + 'deg'); }      // immer den kürzeren Weg drehen
  function alles() { gleite(); zeiger(); zeichne(); }
  box.addEventListener('input', function (e) { if (e.target.type === 'range') zeichne(); });
  box.addEventListener('change', function (e) { if (e.target.type === 'radio') alles(); });
  $('[data-weniger]').addEventListener('click', function () { if (anzahl > 0) { anzahl--; zeichne(); } });
  $('[data-mehr]').addEventListener('click', function () { if (anzahl < 4) { anzahl++; zeichne(); } });
  $('[data-masse]').addEventListener('click', function () {
    var z = zeichne(), text = 'Dachplaner: Dachseite ' + meter(z.l) + ' × ' + meter(z.s) + ', Neigung etwa ' + z.n + '°, zeigt nach ' + z.richtung + ', ' + (anzahl === 1 ? '1 Dachfenster' : anzahl + ' Dachfenster') + '. Platz für ' + z.module + ' Module (' + komma(z.module * MODUL.watt / 1000, 1) + ' kWp).';
    document.dispatchEvent(new CustomEvent('masse', { detail: text }));
  });
  /* Hochformat und Handy quer: Nur Zahl und Zeichnung bleiben stehen. Der Tag und der Satz zur Sonne stehen dann bei den
     Reglern, sonst bliebe auf kleinen Handys kein Platz für sie. */
  var knapp = matchMedia('(max-aspect-ratio: 4/5), (max-height: 540px)'), tage = $('.tage'), sonnensatz = $('[data-sonnenzeit]');
  function sortiere() {
    if (knapp.matches) { $('[data-masse]').before(tage, sonnensatz); } else { $('.planer__oben').append(tage); bild.after(sonnensatz); }
    $('legend', tage).classList.toggle('nur-vorlesen', !knapp.matches); alles();
  }
  knapp.addEventListener('change', sortiere); addEventListener('resize', alles); if (document.fonts) document.fonts.ready.then(gleite);
  sortiere();
})();
