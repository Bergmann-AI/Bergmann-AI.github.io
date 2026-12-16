/* Vorlage "Burger" – Videos, Scroll-Video, Speisekarte, Öffnungszeiten, Menü.
   Reines JavaScript, keine Bibliothek. */
(function () {
  'use strict';

  var html = document.documentElement;
  var weniger = html.classList.contains('rm');
  var statisch = html.classList.contains('statisch');
  var klein = window.matchMedia('(max-width: 600px)');

  /* ------------------------------------------------------------------
     Öffnungszeiten (Beispielwerte, für den Kunden anpassen).
     Tag 0 = Sonntag … 6 = Samstag; null = Ruhetag. Uhrzeiten volle Stunden.
     Die Liste im Abschnitt "Öffnungszeiten" in index.html gleich halten.
     ------------------------------------------------------------------ */
  var ZEITEN = { 0: [12, 21], 1: null, 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 23], 6: [12, 23] };
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function heuteText() {
    var el = document.querySelector('[data-heute]');
    if (!el) return;
    var jetzt = new Date();
    var tag = jetzt.getDay();
    var std = jetzt.getHours() + jetzt.getMinutes() / 60;
    var z = ZEITEN[tag];
    var text;
    if (z && std >= z[0] && std < z[1]) {
      text = 'Heute geöffnet bis ' + z[1] + ' Uhr';
      el.classList.add('ist-offen');
    } else if (z && std < z[0]) {
      text = 'Heute geöffnet ab ' + z[0] + ' Uhr';
    } else {
      for (var i = 1; i <= 7; i++) {
        var t = (tag + i) % 7;
        if (ZEITEN[t]) {
          text = (z ? 'Jetzt geschlossen. ' : 'Heute Ruhetag. ') +
            (i === 1 ? 'Morgen' : TAGE[t]) + ' ab ' + ZEITEN[t][0] + ' Uhr';
          break;
        }
      }
    }
    if (text) el.textContent = text;

    /* Heutigen Tag in der Liste hervorheben */
    var zeilen = document.querySelectorAll('.zeiten > div');
    var gruppe = { 1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 0: 3 }[tag];
    if (zeilen[gruppe]) zeilen[gruppe].classList.add('ist-heute');
  }

  /* ------------------------------------------------------------------
     Videoquellen: Handy (Hochformat-Ausschnitt) oder groß; AV1, wo es
     sparsam abgespielt werden kann, sonst H.264.
     ------------------------------------------------------------------ */
  var av1Cache = {};
  function av1Gut(w, h, profil) {
    var key = w + 'x' + h;
    if (key in av1Cache) return av1Cache[key];
    var typ = 'video/mp4; codecs="av01.0.' + profil + 'M.08"';
    var v = document.createElement('video');
    if (!v.canPlayType || v.canPlayType(typ) !== 'probably' || !navigator.mediaCapabilities) {
      av1Cache[key] = Promise.resolve(false);
      return av1Cache[key];
    }
    av1Cache[key] = navigator.mediaCapabilities.decodingInfo({
      type: 'file',
      video: { contentType: typ, width: w, height: h, bitrate: 2000000, framerate: 24 }
    }).then(function (r) { return !!(r.supported && (r.powerEfficient || !klein.matches)); })
      .catch(function () { return false; });
    return av1Cache[key];
  }

  function quelleSetzen(video) {
    var istKlein = klein.matches;
    var h264 = istKlein ? video.dataset.klein : video.dataset.gross;
    var av1 = istKlein ? video.dataset.kleinAv1 : video.dataset.grossAv1;
    var fertig = function (src) {
      if (video.dataset.aktuell === src) return;
      video.dataset.aktuell = src;
      video.src = src;
      video.load();
    };
    if (!av1) { fertig(h264); return Promise.resolve(); }
    return av1Gut(istKlein ? 768 : 1920, istKlein ? 960 : 1080, istKlein ? '05' : '08')
      .then(function (ok) { fertig(ok ? av1 : h264); });
  }

  /* ------------------------------------------------------------------
     1 · Einstieg: Video läuft einmal, bleibt kurz auf dem fertigen Burger
     stehen, blendet über Schwarz und beginnt von vorn. Pause-Knopf (WCAG 2.2.2).
     ------------------------------------------------------------------ */
  function heldVideo() {
    var v = document.querySelector('[data-held-video]');
    var knopf = document.querySelector('[data-video-knopf]');
    var vorhang = document.querySelector('[data-vorhang]');
    if (!v || !knopf) return;

    var vomNutzerAngehalten = weniger; // bei weniger Bewegung startet nichts von selbst
    var sichtbar = true;
    var warte = null;

    function knopfZeigen(pausiert) {
      knopf.classList.toggle('ist-pause', pausiert);
      knopf.setAttribute('aria-label', pausiert ? 'Video abspielen' : 'Video anhalten');
    }

    function abspielen() {
      var p = v.play();
      if (p && p.catch) p.catch(function () { knopfZeigen(true); });
    }

    v.addEventListener('playing', function () { v.classList.add('laeuft'); knopfZeigen(false); });
    v.addEventListener('ended', function () {
      if (vomNutzerAngehalten || statisch) return;
      clearTimeout(warte);
      /* Der fertige Burger bleibt stehen, dann Schwarzblende und von vorn */
      warte = setTimeout(function () {
        vorhang.classList.add('zu');
        warte = setTimeout(function () {
          v.currentTime = 0;
          abspielen();
          vorhang.classList.remove('zu');
        }, 560);
      }, 3600);
    });

    knopf.addEventListener('click', function () {
      if (v.paused || v.ended) {
        vomNutzerAngehalten = false;
        if (!v.dataset.aktuell) {
          quelleSetzen(v).then(abspielen);
        } else {
          if (v.ended) v.currentTime = 0;
          abspielen();
        }
      } else {
        vomNutzerAngehalten = true;
        clearTimeout(warte);
        vorhang.classList.remove('zu');
        v.pause();
        knopfZeigen(true);
      }
    });

    knopf.hidden = false;
    knopfZeigen(true);
    if (statisch) return;
    if (weniger) return; // erst auf Knopfdruck laden

    quelleSetzen(v).then(function () { if (!vomNutzerAngehalten) abspielen(); });
    klein.addEventListener('change', function () {
      quelleSetzen(v).then(function () { if (!vomNutzerAngehalten && sichtbar) abspielen(); });
    });

    /* Außerhalb des Bildschirms anhalten (spart Akku), zurück: weiter */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        sichtbar = e[0].isIntersecting;
        if (!sichtbar && !v.paused) { v.pause(); }
        else if (sichtbar && v.paused && !v.ended && !vomNutzerAngehalten) { abspielen(); }
      }, { threshold: 0.05 }).observe(v.closest('.held'));
    }
  }

  /* ------------------------------------------------------------------
     2 · Zubereitung: Das Video folgt dem Scrollen (jedes zweite Bild ein
     Schlüsselbild, darum ruckelfrei). Drei Takte: Rund, Flach, Knusprig.
     ------------------------------------------------------------------ */
  function scrubVideo() {
    var sektion = document.querySelector('[data-kruste]');
    if (!sektion) return;
    var bahn = sektion.querySelector('[data-bahn]');
    var v = sektion.querySelector('[data-scrub-video]');
    var takte = sektion.querySelectorAll('[data-takt]');
    var balken = sektion.querySelectorAll('.takte__leiste span');
    if (weniger || statisch) {
      takte.forEach(function (t) { t.classList.add('ist-aktiv'); });
      return;
    }

    var ziel = 0, ist = 0, laeuft = false, geladen = false, offen = null, aktiv = -1;
    /* Schwellen passend zum Video: Kugel bis 0,22, Drücken bis 0,64, danach Kruste */
    var GRENZEN = [0.22, 0.64];

    function laden() {
      if (geladen) return;
      geladen = true;
      v.preload = 'auto';
      quelleSetzen(v);
      v.addEventListener('loadeddata', function () {
        /* iOS zeigt Bilder beim Spulen erst nach einem ersten Abspielen */
        var p = v.play();
        if (p && p.then) p.then(function () { v.pause(); setzen(); }).catch(setzen);
        else setzen();
        v.classList.add('bereit');
      }, { once: true });
      v.addEventListener('seeked', function () {
        if (offen !== null) { var t = offen; offen = null; v.currentTime = t; }
      });
    }

    function fortschritt() {
      var r = bahn.getBoundingClientRect();
      var lang = r.height - window.innerHeight;
      if (lang <= 0) return 0;
      return Math.min(1, Math.max(0, -r.top / lang));
    }

    function setzen() {
      if (!v.duration || v.readyState < 1) return;
      /* kurzer Halt am Anfang und am Ende der Bahn */
      var p = Math.min(1, Math.max(0, (ist - 0.04) / 0.88));
      var t = p * (v.duration - 0.05);
      if (Math.abs(v.currentTime - t) < 1 / 60) return;
      if (v.seeking) { offen = t; return; }
      v.currentTime = t;
    }

    function takteZeigen() {
      var i = ist < GRENZEN[0] ? 0 : ist < GRENZEN[1] ? 1 : 2;
      if (i !== aktiv) {
        aktiv = i;
        takte.forEach(function (t, n) { t.classList.toggle('ist-aktiv', n === i); });
      }
      var start = [0, GRENZEN[0], GRENZEN[1]], ende = [GRENZEN[0], GRENZEN[1], 1];
      balken.forEach(function (b, n) {
        var f = Math.min(1, Math.max(0, (ist - start[n]) / (ende[n] - start[n])));
        b.style.setProperty('--f', f.toFixed(3));
      });
    }

    function tick() {
      ist += (ziel - ist) * 0.22;
      if (Math.abs(ziel - ist) < 0.0005) ist = ziel;
      setzen();
      takteZeigen();
      if (ist !== ziel) requestAnimationFrame(tick); else laeuft = false;
    }

    function beiScroll() {
      ziel = fortschritt();
      if (!laeuft) { laeuft = true; requestAnimationFrame(tick); }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) laden();
      }, { rootMargin: '150% 0px 150% 0px' }).observe(sektion);
    } else {
      laden();
    }
    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll);
    klein.addEventListener('change', function () { if (geladen) quelleSetzen(v); });
    ist = ziel = fortschritt();
    takteZeigen();
  }

  /* ------------------------------------------------------------------
     5 · Abschluss: Das Schnitt-Video läuft einmal, sobald es zu sehen ist,
     und bleibt auf dem aufgeschnittenen Burger stehen.
     ------------------------------------------------------------------ */
  function schnittVideo() {
    var v = document.querySelector('[data-schnitt-video]');
    if (!v || weniger || statisch || !('IntersectionObserver' in window)) return;
    var geladen = false;
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !geladen) {
        geladen = true; v.preload = 'auto'; quelleSetzen(v);
      }
    }, { rootMargin: '100% 0px' }).observe(v);
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) {
        if (v.ended || v.currentTime === 0) {
          v.currentTime = 0;
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      } else if (!v.paused) {
        v.pause();
      } else if (v.ended) {
        v.currentTime = 0; // beim nächsten Hereinscrollen wieder von vorn
      }
    }, { threshold: 0.6 }).observe(v);
    v.addEventListener('playing', function () { v.classList.add('laeuft'); });
  }

  /* ------------------------------------------------------------------
     4 · Speisekarte: Reiter mit gleitender Markierung (H3), Pfeiltasten
     ------------------------------------------------------------------ */
  function reiter() {
    var liste = document.querySelector('[data-reiter]');
    if (!liste) return;
    var knoepfe = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
    var marke = liste.querySelector('.reiter__marke');
    var tafeln = knoepfe.map(function (k) { return document.getElementById(k.getAttribute('aria-controls')); });

    function markeSetzen() {
      var k = knoepfe.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0];
      if (!k) return;
      marke.style.setProperty('--x', k.offsetLeft + 'px');
      marke.style.setProperty('--w', k.offsetWidth + 'px');
    }

    var box = tafeln[0].parentNode;
    var uhr = null;

    function waehlen(i, fokus) {
      var alt = knoepfe.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      if (i === alt) return;
      /* Höhe gleitet von der alten zur neuen Tafel, statt zu springen (H3) */
      clearTimeout(uhr);
      box.style.height = box.offsetHeight + 'px';
      box.classList.add('wechselt');
      tafeln[i].classList.remove('ist-weg');
      knoepfe.forEach(function (k, n) {
        var an = n === i;
        k.setAttribute('aria-selected', an ? 'true' : 'false');
        k.tabIndex = an ? 0 : -1;
        tafeln[n].classList.toggle('ist-aktiv', an);
        tafeln[n].classList.toggle('geht-links', n < i);
        tafeln[n].setAttribute('aria-hidden', an ? 'false' : 'true');
        if (an) tafeln[n].removeAttribute('inert'); else tafeln[n].setAttribute('inert', '');
      });
      markeSetzen();
      if (fokus) knoepfe[i].focus();
      var ziel = tafeln[i].offsetHeight;
      requestAnimationFrame(function () { box.style.height = ziel + 'px'; });
      uhr = setTimeout(function () {
        tafeln.forEach(function (t, n) { if (n !== i) t.classList.add('ist-weg'); });
        box.style.height = '';
        box.classList.remove('wechselt');
      }, weniger ? 160 : 320);
    }

    knoepfe.forEach(function (k, i) {
      k.addEventListener('click', function () { waehlen(i, false); });
      k.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % knoepfe.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + knoepfe.length) % knoepfe.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = knoepfe.length - 1;
        if (n !== null) { e.preventDefault(); waehlen(n, true); }
      });
    });
    tafeln.forEach(function (t, n) {
      if (n !== 0) { t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); t.classList.add('ist-weg'); }
    });
    markeSetzen();
    window.addEventListener('resize', markeSetzen);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(markeSetzen);
  }

  /* ------------------------------------------------------------------
     Einblenden nacheinander (H4): einmal, beim Hereinscrollen
     ------------------------------------------------------------------ */
  function einblenden() {
    var els = document.querySelectorAll('[data-zeigen]');
    if (statisch || weniger || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('da'); });
      return;
    }
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     Kopf: fester Grund nach dem Einstieg; aktueller Menüpunkt
     ------------------------------------------------------------------ */
  function kopf() {
    var k = document.querySelector('[data-kopf]');
    var held = document.querySelector('.held');
    if (!k) return;
    function pruefen() {
      var grenze = held ? held.offsetHeight - k.offsetHeight - 8 : 24;
      k.classList.toggle('ist-fest', window.scrollY > Math.min(grenze, window.innerHeight * 0.6));
    }
    window.addEventListener('scroll', pruefen, { passive: true });
    pruefen();

    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!('IntersectionObserver' in window)) return;
    var ziele = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var i = ziele.indexOf(e.target);
        if (i > -1 && e.isIntersecting) {
          links.forEach(function (a, n) {
            if (n === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ziele.forEach(function (z) { if (z) io.observe(z); });
  }

  /* ------------------------------------------------------------------
     Handy-Menü (Dialog) und Handy-Leiste (H10)
     ------------------------------------------------------------------ */
  function menue() {
    var d = document.querySelector('[data-menue]');
    var auf = document.querySelector('[data-menue-auf]');
    var zu = document.querySelector('[data-menue-zu]');
    if (!d || !auf || typeof d.showModal !== 'function') return;
    auf.addEventListener('click', function () { d.showModal(); auf.setAttribute('aria-expanded', 'true'); });
    zu.addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { auf.setAttribute('aria-expanded', 'false'); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a) d.close();
    });
  }

  function handyleiste() {
    var l = document.querySelector('[data-handyleiste]');
    if (!l) return;
    /* Bildschirmtastatur offen: Leiste weg, damit sie nichts verdeckt */
    document.addEventListener('focusin', function (e) {
      if (e.target.matches('input, textarea, select')) l.classList.add('ist-weg');
    });
    document.addEventListener('focusout', function () { l.classList.remove('ist-weg'); });
  }

  heuteText();
  heldVideo();
  scrubVideo();
  schnittVideo();
  reiter();
  einblenden();
  kopf();
  menue();
  handyleiste();
})();
