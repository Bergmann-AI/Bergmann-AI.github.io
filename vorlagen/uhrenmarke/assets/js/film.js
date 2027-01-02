/* ==========================================================================
   Scroll-Film: Das Scrollen ist die Zeit.
   Ein Wert u (0 bis 5) steuert alles. Fünf Szenen:
     0 bis 1  Clip 1: Untertauchen, endet in Luftblasen
     1 bis 2  Clip 2: der Sturz, rückwärts – am Ende steht der Mann trocken am Beckenrand
     2 bis 3  Clip 3: Blick zur Uhr, Kamera fährt ans Handgelenk
     3 bis 4  Halt: Licht von Abend zu Nacht (Bild 3 und Bild 4 liegen übereinander)
     4 bis 5  Clip 4: ganz nah an die Uhr
   Zeitmarken, Dateien und Hinweise stehen in index.html im Block „medien“ (schreibt _werkzeuge/medien/einbauen.py).
   Ohne Film (Klasse film-an fehlt) stehen dieselben Stationen als Standbilder untereinander; dann läuft hier nur der Lichtregler.
   Prüfen: ?debug legt window.__film an, z. B. __film.setze(2.5). ?statisch zeigt die Fassung ohne Film.
   ========================================================================== */
(function () {
  'use strict';
  var film = document.querySelector('[data-film]'); if (!film) return;
  var H = document.documentElement, M = {};
  try { M = JSON.parse(document.getElementById('medien').textContent) || {}; } catch (e) { console.error('Block „medien“ ist kein gültiges JSON', e); }
  var licht = film.querySelector('[data-licht]'), nacht = film.querySelector('[data-nacht]');

  function zeigeLicht(v) {                       // v 0 bis 1
    nacht.style.setProperty('--nacht', v.toFixed(3));
    licht.style.setProperty('--d', (v * 300 - 150).toFixed(1) + 'deg');
    licht.setAttribute('aria-valuetext', v < .25 ? 'Abend' : v > .75 ? 'Nacht' : 'Dämmerung');
  }
  zeigeLicht(licht.value / 100);

  var F = M.film;
  if (!H.classList.contains('film-an') || !F || !F.marken) {
    H.classList.remove('film-an');
    licht.addEventListener('input', function () { zeigeLicht(licht.value / 100); });
    return;
  }

  /* ---------- Bühne ---------- */
  var buehne = film.querySelector('.film__buehne'), video = film.querySelector('.film__video');
  var st = [].slice.call(film.querySelectorAll('[data-station]')), uhrzeit = film.querySelector('[data-filmzeit]'), hinweis = film.querySelector('[data-film-hinweis]'), weiter = film.querySelector('.film__weiter');
  var LAENGE = [1.3, 1.45, 1.3, 1.0, .85], SUMME = LAENGE.reduce(function (a, b) { return a + b; });   // Länge je Szene in Bildschirmen
  var ANFANG = LAENGE.map(function (_, i) { return LAENGE.slice(0, i).reduce(function (a, b) { return a + b; }, 0); });
  film.style.setProperty('--film-laenge', SUMME);
  film.hidden = false;

  var klemm = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var rampe = function (x, a, b) { x = klemm((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var fenster = function (x, a, b, c, d) { return rampe(x, a, b) * (1 - rampe(x, c, d)); };

  function ziel() {                              // Scrollstand -> u
    var r = film.getBoundingClientRect(), weg = r.height - buehne.offsetHeight, s = klemm(-r.top / weg, 0, 1) * SUMME;
    for (var i = LAENGE.length - 1; i > 0; i--) if (s >= ANFANG[i]) break;
    return Math.min(5, i + (s - ANFANG[i]) / LAENGE[i]);
  }
  function stelle(u) {                           // u -> Scrollstand der Seite
    var i = Math.min(4, Math.floor(u)), r = film.getBoundingClientRect();
    return r.top + scrollY + (ANFANG[i] + (u - i) * LAENGE[i]) / SUMME * (r.height - buehne.offsetHeight);
  }
  function filmzeit(u) {                         // u -> Sekunde im Film; am Beckenrand und am Handgelenk steht das Bild
    var m = F.marken;
    if (u < 1) return m[0] + (m[1] - m[0]) * u;
    if (u < 2) return m[1] + (m[2] - m[1]) * klemm((u - 1) / .84, 0, 1);
    if (u < 3) return m[2] + (m[3] - m[2]) * klemm((u - 2.1) / .82, 0, 1);
    if (u < 4.04) return u < 3.6 ? m[3] - .01 : m[3] + .02;
    return m[3] + .02 + (m[4] - m[3] - .06) * klemm((u - 4.04) / .92, 0, 1);
  }

  /* ---------- Film laden: ganze Datei vorab, dann ist jede Stelle sofort da ---------- */
  var bereit = false, hoch = matchMedia('(orientation: portrait)'), adresse = null, lauf = 0;
  function lade() {
    var nr = ++lauf, datei = hoch.matches ? F.hoch : F.quer; if (!datei) return;
    bereit = false; film.classList.remove('film-bereit');
    fetch(datei).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) { return URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' })); }, function () { return datei; })
      .then(function (quelle) {
        if (nr !== lauf) return;
        if (adresse) URL.revokeObjectURL(adresse);
        adresse = quelle.indexOf('blob:') === 0 ? quelle : null;
        video.preload = 'auto'; video.src = quelle; video.load();
      });
  }
  function wecke() { var p = video.play(); if (p && p.then) p.then(function () { video.pause(); suche(); }, function () {}); }   // iPhone zeigt Einzelbilder erst nach einem Start
  video.addEventListener('loadeddata', function () { wecke(); suche(); });
  video.addEventListener('seeked', function () { if (!bereit) { bereit = true; film.classList.add('film-bereit'); } suche(); });
  addEventListener('touchstart', function eins() { removeEventListener('touchstart', eins); if (video.src) wecke(); }, { passive: true });
  var soll = 0;
  function suche() { if (video.readyState < 1 || video.seeking) return; if (Math.abs(video.currentTime - soll) > .5 / (F.fps || 24) || !bereit) video.currentTime = Math.min(soll, (video.duration || 99) - .04) + (bereit ? 0 : .001); }

  /* ---------- Zeichnen ---------- */
  var u = ziel(), aktiv = false, letzte = 0, hand = null, alt = {};
  function setze(el, n, v) { v = v.toFixed(3); var k = n + st.indexOf(el); if (alt[k] !== v) { alt[k] = v; el.style.setProperty(n, v); } }
  function male() {
    var t = [1 - rampe(u, .2, .5), fenster(u, 1.74, 1.9, 2.14, 2.34), fenster(u, 2.9, 3.08, 4.02, 4.22)];
    st.forEach(function (s, i) { setze(s, '--t', t[i]); var da = t[i] > .02; if (s._da !== da) { s._da = da; s.style.setProperty('--v', da ? 'visible' : 'hidden'); } s.classList.toggle('ist-da', t[i] > .5); });
    // Standbilder: ersetzen den Film, solange er lädt; Bild 3 und 4 tragen außerdem den Halt am Handgelenk
    var ohne = bereit ? 0 : 1;
    setze(st[0], '--b', ohne ? 1 : 0); setze(st[1], '--b', ohne * rampe(u, .8, 1.15));
    setze(st[2], '--b', Math.max(ohne * rampe(u, 2.5, 2.9), fenster(u, 2.88, 3, 4.03, 4.12)));
    // Licht: folgt dem Scrollen, bis jemand die Krone anfasst; am Ende passt es zum Anfang von Clip 4
    var auto = rampe(u, 3.16, 3.62), ende = F.lichtEnde === 'abend' ? 0 : 1; if (!ende) auto *= 1 - rampe(u, 3.72, 3.98);
    if (hand !== null && (u < 2.85 || u > 4.2)) hand = null;
    var w = hand === null ? auto : hand + (ende - hand) * rampe(u, 3.82, 3.99);
    if (hand === null || u > 3.82) licht.value = Math.round(w * 100);
    zeigeLicht(w);
    // Uhrzeit läuft rückwärts, bis die Uhr am Arm die gleiche Zeit zeigt: 22:09:36
    var s = 36 + Math.round(36 * (1 - klemm(u / 1.84, 0, 1))), min = 9 + Math.floor(s / 60); s %= 60;
    var z = '22:' + (min < 10 ? '0' : '') + min + ':' + (s < 10 ? '0' : '') + s; if (uhrzeit.textContent !== z) uhrzeit.textContent = z;
    var sicht = (1 - rampe(u, 2.3, 2.5)).toFixed(2); if (alt.z !== sicht) { alt.z = sicht; uhrzeit.style.setProperty('--z', sicht); }
    // Hinweis am Bild: Platzhalter oder „mit KI erstellt“
    var h = F.hinweise || [], n = bereit && !(u > 2.98 && u < 4.06) ? h[Math.min(3, u < 3 ? Math.floor(u) : 3)] : u < 1 ? h[4] : u < 2.6 ? h[5] : w > .5 ? h[7] : h[6];
    if (alt.h !== n) { alt.h = n; hinweis.textContent = n || ''; hinweis.hidden = !n; }
    soll = filmzeit(u); suche();
  }
  function schritt(jetzt) {
    aktiv = false; var dt = Math.min(.05, (jetzt - letzte) / 1000 || .016); letzte = jetzt; var z = ziel(), d = z - u;
    if (Math.abs(d) > 1.6) u = z - (d > 0 ? 1.6 : -1.6);              // ein Sprung spielt höchstens 1,6 Szenen ab
    u += (z - u) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(z - u) < .0008) u = z;
    male(); if (u !== z) weiterlaufen();
  }
  function weiterlaufen() { if (aktiv) return; aktiv = true; if (performance.now() - letzte > 120) letzte = performance.now() - 16; requestAnimationFrame(schritt); }
  addEventListener('scroll', weiterlaufen, { passive: true });
  addEventListener('resize', weiterlaufen);
  hoch.addEventListener('change', function () { lade(); weiterlaufen(); });
  licht.addEventListener('input', function () { hand = licht.value / 100; zeigeLicht(hand); weiterlaufen(); });

  /* ---------- Tastatur: Wer mit Tab in eine Station kommt, sieht sie auch ---------- */
  var HALT = [0, 1.98, 3.4];
  film.addEventListener('focusin', function (e) {
    var i = st.findIndex(function (s) { return s.contains(e.target); });
    if (i > -1 && !st[i].classList.contains('ist-da')) scrollTo({ top: stelle(HALT[i]), behavior: 'instant' });
  });
  // Browser scrollen beim Fokus die Bühne selbst: immer zurücksetzen
  buehne.addEventListener('scroll', function () { buehne.scrollTop = 0; buehne.scrollLeft = 0; });

  male();
  if (document.readyState === 'complete') lade(); else addEventListener('load', lade);
  if (/[?&]debug\b/.test(location.search)) window.__film = { setze: function (x) { scrollTo({ top: stelle(x), behavior: 'instant' }); u = ziel(); male(); }, stand: function () { return { u: u, ziel: ziel(), bereit: bereit, zeit: video.currentTime, soll: soll, laenge: video.duration, sucht: video.seeking }; } };
})();
