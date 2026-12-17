/* Fatos Softa – Seitenverhalten. Kein Framework, nichts von fremden Servern. */
(function () {
  'use strict';

  var root = document.documentElement;
  var statisch = root.classList.contains('statisch');
  var wenigBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var handy = window.matchMedia('(max-width: 819px)');

  /* ---------- Öffnungszeiten ----------
     Gleich halten mit der Tabelle in index.html (#besuch).
     0 = Sonntag, null = geschlossen. */
  var NORMAL = { 0: null, 1: ['11:00', '18:30'], 2: null, 3: ['09:30', '18:30'], 4: ['09:30', '18:30'], 5: ['09:30', '18:30'], 6: ['09:00', '16:00'] };
  var DEZEMBER = { 0: null, 1: ['08:30', '20:00'], 2: ['08:30', '20:00'], 3: ['08:30', '20:00'], 4: ['08:30', '20:00'], 5: ['08:30', '20:00'], 6: ['09:00', '18:00'] };
  var DEZ_VON = '2026-12-01';
  var DEZ_BIS = '2026-12-31';
  /* Tage ohne gesicherte Zeiten (Heiligabend, Silvester, Feiertage in NRW): kein „heute geöffnet“ */
  var UNKLAR = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-03-26', '2027-03-29',
    '2027-05-01', '2027-05-06', '2027-05-17', '2027-05-27', '2027-10-03', '2027-11-01', '2027-12-24', '2027-12-25', '2027-12-26', '2027-12-31'];
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function iso(d) {
    var m = d.getMonth() + 1, t = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (t < 10 ? '0' : '') + t;
  }
  function imDezember(d) { var s = iso(d); return s >= DEZ_VON && s <= DEZ_BIS; }
  function zeitenAm(d) {
    if (UNKLAR.indexOf(iso(d)) > -1) return 'unklar';
    return (imDezember(d) ? DEZEMBER : NORMAL)[d.getDay()];
  }
  function minuten(hhmm) { var p = hhmm.split(':'); return +p[0] * 60 + +p[1]; }
  function uhr(hhmm) { return hhmm.replace(/^0/, ''); }

  function statusText(jetzt) {
    var z = zeitenAm(jetzt);
    if (z === 'unklar') return null;
    var min = jetzt.getHours() * 60 + jetzt.getMinutes();
    if (z && min < minuten(z[0])) return 'Heute geöffnet ab ' + uhr(z[0]) + ' Uhr';
    if (z && min < minuten(z[1])) return 'Jetzt geöffnet bis ' + uhr(z[1]) + ' Uhr';
    for (var i = 1; i <= 7; i++) {
      var tag = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + i);
      var zz = zeitenAm(tag);
      if (zz === 'unklar') return null;
      if (zz) return 'Wieder geöffnet ' + (i === 1 ? 'morgen' : 'am ' + TAGE[tag.getDay()]) + ' ab ' + uhr(zz[0]) + ' Uhr';
    }
    return null;
  }

  var heute = new Date();
  var status = document.querySelector('[data-status]');
  var text = statusText(heute);
  if (status && text) status.textContent = text;
  /* Nach Dezember ohne sicheren Status: Zeile ausblenden statt alte Dezember-Zeiten zeigen */
  else if (status && iso(heute) > DEZ_BIS && status.parentElement) status.parentElement.hidden = true;

  var dez = document.querySelector('[data-dezember]');
  if (dez && !imDezember(heute) && iso(heute) > DEZ_BIS) dez.hidden = true;
  if (!imDezember(heute)) {
    var zeile = document.querySelector('.tabelle tr[data-tag="' + heute.getDay() + '"]');
    if (zeile) zeile.classList.add('ist-heute');
  }

  /* Abschnitte mit Ablaufdatum (Weihnachts-Gutscheine) */
  document.querySelectorAll('[data-bis]').forEach(function (el) {
    if (iso(heute) > el.getAttribute('data-bis')) el.hidden = true;
  });

  var jahr = document.querySelector('[data-jahr]');
  if (jahr) jahr.textContent = heute.getFullYear();

  /* ---------- Kopfzeile ---------- */
  var kopf = document.getElementById('kopf');
  function kopfPruefen() { if (kopf) kopf.classList.toggle('ist-fest', window.scrollY > 24); }
  kopfPruefen();
  window.addEventListener('scroll', kopfPruefen, { passive: true });

  /* ---------- Menü am Handy ---------- */
  var menue = document.getElementById('menue');
  var menueAuf = document.querySelector('.kopf .menue-knopf');
  var menueZu = menue && menue.querySelector('.menue__zu');
  var leiste = document.getElementById('leiste');
  function menueSetzen(offen) {
    if (!menue) return;
    menue.classList.toggle('ist-offen', offen);
    menueAuf.setAttribute('aria-expanded', String(offen));
    document.body.style.overflow = offen ? 'hidden' : '';
    if (leiste) leiste.classList.toggle('ist-weg', offen);
    if (offen) { menueZu.focus(); } else { menueAuf.focus({ preventScroll: true }); }
  }
  if (menueAuf) menueAuf.addEventListener('click', function () { menueSetzen(true); });
  if (menueZu) menueZu.addEventListener('click', function () { menueSetzen(false); });
  if (menue) {
    menue.addEventListener('click', function (e) { if (e.target.closest('a')) { menue.classList.remove('ist-offen'); menueAuf.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; if (leiste) leiste.classList.remove('ist-weg'); } });
    menue.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { menueSetzen(false); return; }
      if (e.key !== 'Tab') return;
      var f = menue.querySelectorAll('a, button');
      var erst = f[0], letzt = f[f.length - 1];
      if (e.shiftKey && document.activeElement === erst) { e.preventDefault(); letzt.focus(); }
      else if (!e.shiftKey && document.activeElement === letzt) { e.preventDefault(); erst.focus(); }
    });
  }

  /* ---------- Handy-Leiste: gleitet einmal herein ---------- */
  if (leiste) {
    if (statisch || wenigBewegung) leiste.classList.add('ist-da');
    else setTimeout(function () { leiste.classList.add('ist-da'); }, 500);
  }

  /* ---------- Aktueller Menüpunkt ---------- */
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var ziele = {};
    navLinks.forEach(function (a) { ziele[a.getAttribute('href').slice(1)] = a; });
    var spion = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var a = ziele[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          navLinks.forEach(function (x) { x.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(ziele).forEach(function (id) { var s = document.getElementById(id); if (s) spion.observe(s); });
  }

  /* ---------- Inhalte kommen nacheinander (H4) ---------- */
  var rein = document.querySelectorAll('.kommt-rein');
  if (statisch || wenigBewegung || !('IntersectionObserver' in window)) {
    rein.forEach(function (el) { el.classList.add('ist-da'); });
  } else {
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('ist-da'); beob.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rein.forEach(function (el) { beob.observe(el); });
  }

  /* Team-Band am Handy: Bilder rechts außerhalb des Bildschirms laden sonst erst beim Wischen */
  var team = document.querySelector('.team__raster');
  if (team && 'IntersectionObserver' in window) {
    var teamBeob = new IntersectionObserver(function (eintraege) {
      if (!eintraege[0].isIntersecting) return;
      team.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
      teamBeob.disconnect();
    }, { rootMargin: '600px 0px' });
    teamBeob.observe(team);
  }

  /* ---------- Videos ---------- */
  function knopfSetzen(knopf, laeuft) {
    if (!knopf) return;
    knopf.setAttribute('data-zustand', laeuft ? 'laeuft' : 'steht');
    knopf.setAttribute('aria-label', laeuft ? 'Video: Pause' : 'Video abspielen');
  }
  function laden(video) {
    if (!video.getAttribute('src')) { video.src = video.getAttribute('data-src'); }
  }
  function abspielen(video, knopf) {
    laden(video);
    var p = video.play();
    if (p && p.catch) p.catch(function () { knopfSetzen(knopf, false); });
  }
  function filmVerbinden(video, knopf) {
    video.addEventListener('playing', function () { video.classList.add('laeuft'); knopfSetzen(knopf, true); });
    video.addEventListener('pause', function () { knopfSetzen(knopf, false); });
    if (knopf) knopf.addEventListener('click', function () {
      if (video.paused) { video.dataset.angehalten = ''; abspielen(video, knopf); }
      else { video.dataset.angehalten = '1'; video.pause(); }
    });
  }

  /* Einstieg: das Video nur am Handy laden (Wunsch: Handy Video, PC Foto).
     Es läuft dauerhaft ohne Knopf (Wunsch des Nutzers); wer am Handy Bewegung
     reduziert hat, sieht das Standbild. */
  var heldVideo = document.querySelector('.held__film video');
  if (heldVideo) {
    heldVideo.addEventListener('playing', function () { heldVideo.classList.add('laeuft'); });
    var heldStart = function () {
      if (handy.matches && !wenigBewegung) abspielen(heldVideo, null);
      else if (!handy.matches) heldVideo.pause();
    };
    heldStart();
    if (handy.addEventListener) handy.addEventListener('change', heldStart);
    /* Stromsparmodus blockt Autoplay: beim ersten Tippen starten; nach Tab-Wechsel weiter */
    document.addEventListener('touchstart', function () { if (heldVideo.paused) heldStart(); }, { once: true, passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && heldVideo.paused) heldStart(); });
  }

  /* Videos in den Abschnitten: laufen, solange sie zu sehen sind */
  var filme = document.querySelectorAll('[data-film]');
  filme.forEach(function (box) {
    var video = box.querySelector('video');
    var knopf = box.querySelector('[data-film-knopf]');
    filmVerbinden(video, knopf);
    if (wenigBewegung || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting && video.dataset.angehalten !== '1') abspielen(video, knopf);
        else if (!e.isIntersecting && !video.paused) video.pause();
      });
    }, { threshold: 0.4 }).observe(box);
  });

  /* ---------- Reiter Damen / Herren (H3) ---------- */
  var liste = document.querySelector('[role="tablist"]');
  if (liste) {
    var reiter = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
    var pille = liste.querySelector('.reiter__pille');
    var pillePlatzieren = function () {
      var aktiv = liste.querySelector('[aria-selected="true"]');
      if (!aktiv || !pille) return;
      pille.style.width = aktiv.offsetWidth + 'px';
      pille.style.transform = 'translateX(' + aktiv.offsetLeft + 'px)';
    };
    var waehlen = function (neu, fokus) {
      var alt = liste.querySelector('[aria-selected="true"]');
      if (alt === neu) return;
      var richtung = reiter.indexOf(neu) > reiter.indexOf(alt) ? '6px' : '-6px';
      reiter.forEach(function (t) {
        var an = t === neu;
        t.setAttribute('aria-selected', String(an));
        t.tabIndex = an ? 0 : -1;
        var feld = document.getElementById(t.getAttribute('aria-controls'));
        feld.hidden = !an;
        feld.classList.remove('kommt');
        if (an) { feld.style.setProperty('--von', richtung); void feld.offsetWidth; feld.classList.add('kommt'); }
      });
      if (fokus) neu.focus();
      pillePlatzieren();
    };
    reiter.forEach(function (t, i) {
      t.addEventListener('click', function () { waehlen(t, false); });
      t.addEventListener('keydown', function (e) {
        var ziel = null;
        if (e.key === 'ArrowRight') ziel = reiter[(i + 1) % reiter.length];
        if (e.key === 'ArrowLeft') ziel = reiter[(i - 1 + reiter.length) % reiter.length];
        if (e.key === 'Home') ziel = reiter[0];
        if (e.key === 'End') ziel = reiter[reiter.length - 1];
        if (ziel) { e.preventDefault(); waehlen(ziel, true); }
      });
    });
    pillePlatzieren();
    window.addEventListener('resize', pillePlatzieren);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pillePlatzieren);
  }
})();
