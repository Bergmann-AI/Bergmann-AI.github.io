/* Vorlage "Autohaus" – Filme, Film zum Scrollen, Fahrzeug-Reiter, Formular, Öffnungszeiten, Menü.
   Reines JavaScript, keine Bibliothek. */
(function () {
  'use strict';

  var html = document.documentElement;
  var weniger = html.classList.contains('rm');
  var statisch = html.classList.contains('statisch');
  var klein = window.matchMedia('(max-aspect-ratio: 4/5)');

  /* ------------------------------------------------------------------
     Öffnungszeiten (Beispielwerte, für den Kunden anpassen).
     Tag 0 = Sonntag … 6 = Samstag; null = geschlossen. Uhrzeiten volle Stunden.
     Die Liste im Abschnitt "Öffnungszeiten" in index.html gleich halten.
     ------------------------------------------------------------------ */
  var ZEITEN = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] };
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
          text = (z ? 'Jetzt geschlossen, ' : 'Heute geschlossen, ') +
            (i === 1 ? 'morgen' : TAGE[t]) + ' ab ' + ZEITEN[t][0] + ' Uhr';
          break;
        }
      }
    }
    if (text) el.textContent = text;

    /* Heutigen Tag in der Liste hervorheben */
    var zeilen = document.querySelectorAll('.zeiten > div');
    var gruppe = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 1, 0: 2 }[tag];
    if (zeilen[gruppe]) zeilen[gruppe].classList.add('ist-heute');
  }

  /* Passende Datei setzen: Querformat für breite, Hochformat für hochkante Bildschirme */
  function quelleSetzen(video) {
    var src = klein.matches ? video.dataset.klein : video.dataset.gross;
    if (video.dataset.aktuell === src) return;
    video.dataset.aktuell = src;
    video.src = src;
    video.load();
  }

  /* Film für das Scrollen ganz vorladen und aus dem Speicher abspielen: Das Spulen klappt dann
     auf jedem Server, auch ohne Teil-Auslieferung (Range). Klappt das Laden nicht: direkter Weg. */
  function ganzLaden(adresse, fertig) {
    function direkt() { fertig(adresse); }
    if (!window.fetch || !window.URL || !URL.createObjectURL) return direkt();
    fetch(adresse).then(function (a) {
      if (!a.ok) throw new Error(a.status);
      return a.blob();
    }).then(function (b) {
      fertig(URL.createObjectURL(b.type.indexOf('video') === 0 ? b : new Blob([b], { type: 'video/mp4' })));
    }).catch(direkt);
  }

  /* ------------------------------------------------------------------
     1 · Einstieg: Video läuft einmal, bleibt kurz auf dem fertigen Auto
     stehen, blendet weich in den leeren Raum über und beginnt von vorn.
     Pause-Knopf (WCAG 2.2.2).
     ------------------------------------------------------------------ */
  function heldVideo() {
    var v = document.querySelector('[data-held-video]');
    var knopf = document.querySelector('[data-video-knopf]');
    if (!v || !knopf) return;

    var vomNutzerAngehalten = weniger; // bei weniger Bewegung startet nichts von selbst
    var sichtbar = true;
    var warte = null;

    function knopfZeigen(pausiert) {
      knopf.classList.toggle('ist-pause', pausiert);
      knopf.setAttribute('aria-label', pausiert ? 'Film abspielen' : 'Film anhalten');
    }

    function abspielen() {
      var p = v.play();
      if (p && p.catch) p.catch(function () { knopfZeigen(true); });
    }

    v.addEventListener('playing', function () { v.classList.add('laeuft'); knopfZeigen(false); });
    v.addEventListener('ended', function () {
      if (vomNutzerAngehalten || statisch) return;
      clearTimeout(warte);
      /* Das fertige Auto bleibt stehen. Dann blendet der Film aus, darunter liegt das
         Startbild (gleiches Bild wie Filmanfang): kein Schwarz, kein Sprung. */
      warte = setTimeout(function () {
        v.classList.remove('laeuft');
        warte = setTimeout(function () {
          v.currentTime = 0;
          abspielen();
        }, 760);
      }, 5000);
    });

    knopf.addEventListener('click', function () {
      if (v.paused || v.ended) {
        vomNutzerAngehalten = false;
        if (!v.dataset.aktuell) {
          quelleSetzen(v);
          abspielen();
        } else {
          if (v.ended) v.currentTime = 0;
          abspielen();
        }
      } else {
        vomNutzerAngehalten = true;
        clearTimeout(warte);
        v.pause();
        knopfZeigen(true);
      }
    });

    knopf.hidden = false;
    knopfZeigen(true);
    if (statisch) return;
    if (weniger) return; // erst auf Knopfdruck laden

    quelleSetzen(v);
    abspielen();
    klein.addEventListener('change', function () {
      quelleSetzen(v);
      if (!vomNutzerAngehalten && sichtbar) abspielen();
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
     3 · Probefahrt: Der Film folgt dem Scrollen (dichte Schlüsselbilder,
     darum ruckelfrei). Drei Takte: Ansehen, Einsteigen, Losfahren.
     ------------------------------------------------------------------ */
  function scrubVideo() {
    var sektion = document.querySelector('[data-fahrt]');
    if (!sektion) return;
    var bahn = sektion.querySelector('[data-bahn]');
    var v = sektion.querySelector('[data-scrub-video]');
    var takte = sektion.querySelectorAll('[data-takt]');
    var balken = sektion.querySelectorAll('.takte__leiste span');
    if (weniger || statisch) {
      takte.forEach(function (t) { t.classList.add('ist-aktiv'); });
      return;
    }

    var ziel = 0, ist = 0, laeuft = false, zuletzt = 0, geladen = false, offen = null, aktiv = -1;
    /* Schwellen passend zum Film: Heck bis 0,26 (die Tür geht auf), Einsteigen bis 0,72, danach am Lenkrad */
    var GRENZEN = [0.26, 0.72];

    function laden() {
      if (geladen) return;
      geladen = true;
      v.addEventListener('loadeddata', function () { v.classList.add('bereit'); setzen(); });
      v.addEventListener('seeked', function () {
        if (offen !== null) { var t = offen; offen = null; v.currentTime = t; }
      });
      filmHolen();
    }

    /* Hochkant und quer haben eigene Filme; beim Drehen des Geräts kommt der andere */
    function filmHolen() {
      var adresse = klein.matches ? v.dataset.klein : v.dataset.gross;
      if (v.dataset.aktuell === adresse) return;
      v.dataset.aktuell = adresse;
      ganzLaden(adresse, function (quelle) {
        if (v.dataset.aktuell !== adresse) return;
        offen = null;
        v.preload = 'auto';
        v.src = quelle;
        /* iOS lädt und zeigt Bilder beim Spulen erst nach einem ersten Abspielen */
        var p = v.play();
        if (p && p.then) p.then(function () { v.pause(); setzen(); }).catch(setzen);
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
      if (Math.abs(v.currentTime - t) < 1 / 120) return;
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

    /* Nachlauf nach Zeit statt nach Bildern: gleich weich bei 60 und 120 Hz */
    function tick(jetzt) {
      var dt = Math.min(50, Math.max(0, jetzt - zuletzt));
      zuletzt = jetzt;
      ist += (ziel - ist) * (1 - Math.exp(-dt / 90));
      if (Math.abs(ziel - ist) < 0.0005) ist = ziel;
      setzen();
      takteZeigen();
      if (ist !== ziel) requestAnimationFrame(tick); else laeuft = false;
    }

    function beiScroll() {
      ziel = fortschritt();
      if (!laeuft) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(tick); }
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
    klein.addEventListener('change', function () { if (geladen) filmHolen(); });
    ist = ziel = fortschritt();
    takteZeigen();
  }

  /* ------------------------------------------------------------------
     2 · Fahrzeuge: Reiter mit gleitender Markierung (H3), Pfeiltasten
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
        if (!e.isIntersecting) return;
        e.target.classList.add('da');
        io.unobserve(e.target);
        setTimeout(function () { e.target.classList.add('fertig'); }, 1200);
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
    var form = document.querySelector('[data-form], .form');
    function pruefen() {
      var grenze = held ? held.offsetHeight - k.offsetHeight - 8 : 24;
      var fest = window.scrollY > Math.min(grenze, window.innerHeight * 0.6);
      k.classList.toggle('ist-fest', fest);
      html.classList.toggle('im-einstieg', !!held && !fest);
      /* Am Handy läge der Chat-Knopf sonst auf den Feldern des Formulars */
      var f = form && form.getBoundingClientRect();
      html.classList.toggle('im-formular', !!f && f.top < window.innerHeight * 0.8 && f.bottom > window.innerHeight * 0.75);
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
      if (e.target.matches('input:not([type="radio"]), textarea')) l.classList.add('ist-weg');
    });
    document.addEventListener('focusout', function () { l.classList.remove('ist-weg'); });
  }

  /* ------------------------------------------------------------------
     7 · Termin: Anliegen und Fahrzeug vormerken, Felder sanft prüfen (H5),
     Anfrage im E-Mail-Programm öffnen. Später an einen eigenen Dienst (n8n).
     ------------------------------------------------------------------ */
  var AUTO_FRAGE = {
    Probefahrt: 'Welches Auto möchten Sie fahren?',
    Ankauf: 'Ihr Auto: Marke, Modell, Baujahr, Kilometer',
    Werkstatt: 'Ihr Auto: Marke, Modell, Baujahr',
    Finanzierung: 'Welches Auto möchten Sie finanzieren?',
    Suchauftrag: 'Welches Auto suchen Sie?'
  };
  var TIPPFEHLER = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.de': 'gmail.com', 'gmail.con': 'gmail.com',
    'gmx.dee': 'gmx.de', 'gxm.de': 'gmx.de', 'wbe.de': 'web.de', 'web.dee': 'web.de', 'outlok.de': 'outlook.de', 'outlook.con': 'outlook.com',
    't-onlin.de': 't-online.de', 'tonline.de': 't-online.de', 'hotmial.com': 'hotmail.com', 'icloud.con': 'icloud.com'
  };

  function formular() {
    var f = document.querySelector('[data-form]');
    if (!f) return;
    var auto = f.querySelector('#f-auto');
    var autoLabel = f.querySelector('[data-auto-label]');
    var danke = f.querySelector('[data-danke]');
    var empfaenger = document.querySelector('[data-empfaenger]').dataset.empfaenger;
    var gemerkt = ''; // Fahrzeug, das ein Klick auf eine Karte eingetragen hat

    function wahl() { return f.querySelector('[name="anliegen"]:checked').value; }
    function labelSetzen() { autoLabel.textContent = AUTO_FRAGE[wahl()]; }
    function anliegenSetzen(wert) {
      var r = f.querySelector('[name="anliegen"][value="' + wert + '"]');
      if (r) { r.checked = true; labelSetzen(); }
      /* Vorgemerktes Auto passt nur zu Probefahrt und Finanzierung */
      if (gemerkt && auto.value === gemerkt && wert !== 'Probefahrt' && wert !== 'Finanzierung') auto.value = '';
    }

    f.addEventListener('change', function (e) { if (e.target.name === 'anliegen') anliegenSetzen(e.target.value); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-anliegen]');
      if (!a) return;
      anliegenSetzen(a.dataset.anliegen);
      if (a.dataset.fahrzeug) { gemerkt = a.dataset.fahrzeug; auto.value = gemerkt; }
    });
    document.addEventListener('berater:aktion', function (e) {
      if (e.detail && e.detail.name === 'anliegen') anliegenSetzen(e.detail.wert);
    });

    function meldung(input) {
      var v = input.value.trim();
      if (!v) {
        if (!input.required) return '';
        return input.type === 'email' ? 'Bitte tragen Sie Ihre E-Mail-Adresse ein, damit wir antworten können.' : 'Bitte tragen Sie Ihren Namen ein.';
      }
      if (input.type === 'email') {
        if (v.indexOf('@') < 0) return 'Bitte die E-Mail-Adresse prüfen: Es fehlt das @.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return 'Bitte die E-Mail-Adresse prüfen: Hinter dem @ fehlt etwas, zum Beispiel web.de.';
      }
      if (input.type === 'tel' && (/[^\d\s()+\/-]/.test(v) || v.replace(/\D/g, '').length < 6)) {
        return 'Bitte die Telefonnummer prüfen: Vorwahl und Nummer, zum Beispiel 05201 und dann die Rufnummer.';
      }
      return '';
    }

    function zeile(ziel, text) {
      ziel.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-hinweis"/></svg><span></span>';
      ziel.lastChild.textContent = text;
    }

    function pruefen(input, zeigen) {
      var feld = input.closest('.feld');
      var ziel = feld.querySelector('.fehler');
      var text = meldung(input);
      if (!text) {
        feld.classList.remove('ungueltig');
        feld.classList.toggle('gueltig', input.value.trim() !== '');
        input.removeAttribute('aria-invalid');
        ziel.textContent = '';
        if (zeigen && input.type === 'email' && input.value) {
          var teile = input.value.trim().split('@');
          var besser = TIPPFEHLER[teile[1].toLowerCase()];
          if (besser) {
            zeile(ziel, 'Meinten Sie ' + teile[0] + '@' + besser + '? ');
            var b = document.createElement('button');
            b.type = 'button'; b.textContent = 'Übernehmen';
            b.addEventListener('click', function () { input.value = teile[0] + '@' + besser; pruefen(input, true); input.focus(); });
            ziel.lastChild.appendChild(b);
          }
        }
        return true;
      }
      feld.classList.remove('gueltig');
      if (zeigen) {
        feld.classList.add('ungueltig');
        input.setAttribute('aria-invalid', 'true');
        if (ziel.textContent !== text) zeile(ziel, text);
      }
      return false;
    }

    var felder = ['#f-name', '#f-mail', '#f-tel'].map(function (s) { return f.querySelector(s); });
    felder.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) pruefen(input, true); });
      input.addEventListener('input', function () { pruefen(input, input.closest('.feld').classList.contains('ungueltig')); });
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = felder.filter(function (i) { return !pruefen(i, true); });
      if (falsch.length) { falsch[0].focus(); return; }
      var d = new FormData(f);
      var betreff = d.get('anliegen') + (d.get('auto') ? ': ' + d.get('auto') : '');
      var text = [['Anliegen', 'anliegen'], ['Auto', 'auto'], ['Wunschtermin', 'wann'], ['Name', 'name'], ['E-Mail', 'email'], ['Telefon', 'telefon'], ['Nachricht', 'nachricht']]
        .filter(function (z) { return String(d.get(z[1]) || '').trim(); })
        .map(function (z) { return z[0] + ': ' + String(d.get(z[1])).trim(); }).join('\n');
      window.location.href = 'mailto:' + empfaenger + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
      danke.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-haken"/></svg><p><strong>Ihre Anfrage ist fertig.</strong> Bitte senden Sie die E-Mail in Ihrem E-Mail-Programm ab. Danach melden wir uns und bestätigen den Termin.</p>';
    });
    labelSetzen();
  }

  heuteText();
  heldVideo();
  scrubVideo();
  reiter();
  formular();
  einblenden();
  kopf();
  menue();
  handyleiste();
})();
