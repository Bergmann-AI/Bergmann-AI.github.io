/* Vorlage "Autohaus hell" – Film im Einstieg, runder Film zum Scrollen, Kabinett, Formular, Menü.
   Reines JavaScript, keine Bibliothek. Texte der Seite stehen in index.html. */
(function () {
  'use strict';

  var html = document.documentElement;
  var weniger = html.classList.contains('rm');
  var statisch = html.classList.contains('statisch');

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
     1 · Einstieg: Der Film läuft einmal und bleibt kurz auf dem fertigen
     Auto stehen. Dann blendet er weich in die leere Scheibe (Startbild)
     und beginnt von vorn. Pause-Knopf (WCAG 2.2.2).
     ------------------------------------------------------------------ */
  function heldVideo() {
    var v = document.querySelector('[data-held-video]');
    var knopf = document.querySelector('[data-video-knopf]');
    if (!v || !knopf) return;

    var angehalten = weniger; // bei weniger Bewegung startet nichts von selbst
    var sichtbar = true;
    var warte = null;

    function knopfZeigen(pausiert) {
      knopf.classList.toggle('ist-pause', pausiert);
      knopf.setAttribute('aria-label', pausiert ? 'Film abspielen' : 'Film anhalten');
    }
    function abspielen() {
      if (!v.getAttribute('src')) v.src = v.dataset.film;
      var p = v.play();
      if (p && p.catch) p.catch(function () { knopfZeigen(true); });
    }

    v.addEventListener('playing', function () { v.classList.add('laeuft'); knopfZeigen(false); });
    v.addEventListener('ended', function () {
      if (angehalten || statisch) return;
      clearTimeout(warte);
      warte = setTimeout(function () {
        v.classList.remove('laeuft');
        warte = setTimeout(function () { v.currentTime = 0; if (sichtbar) abspielen(); }, 900);
      }, 6000);
    });
    knopf.addEventListener('click', function () {
      if (v.paused || v.ended) {
        angehalten = false;
        if (v.ended) v.currentTime = 0;
        abspielen();
      } else {
        angehalten = true;
        clearTimeout(warte);
        v.pause();
        knopfZeigen(true);
      }
    });

    knopf.hidden = false;
    knopfZeigen(true);
    if (statisch || weniger) return;
    abspielen();

    /* Außerhalb des Bildschirms anhalten (spart Akku), zurück: weiter */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        sichtbar = e[0].isIntersecting;
        if (!sichtbar && !v.paused) v.pause();
        else if (sichtbar && v.paused && !v.ended && !angehalten) abspielen();
      }, { threshold: 0.05 }).observe(v);
    }
  }

  /* ------------------------------------------------------------------
     2 · Kabinett: sechs Namen links und rechts der Fotobühne.
     Am großen Bildschirm Reiter (Pfeiltasten), am Handy alle untereinander.
     ------------------------------------------------------------------ */
  function kabinett() {
    var k = document.querySelector('[data-kabinett]');
    if (!k) return;
    var liste = k.querySelector('[data-namen]');
    var knoepfe = Array.prototype.slice.call(liste.querySelectorAll('button'));
    var tafeln = knoepfe.map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); });
    var breit = window.matchMedia('(min-width: 1000px)');
    var aktiv = 0, z = 1;

    function waehlen(i, fokus) {
      if (i !== aktiv) {
        z += 1;
        tafeln[i].style.zIndex = z;
        tafeln[aktiv].classList.remove('ist-aktiv');
        tafeln[aktiv].classList.add('war-aktiv');
        tafeln.forEach(function (t, n) { if (n !== aktiv) t.classList.remove('war-aktiv'); });
        aktiv = i;
      }
      zustand();
      if (fokus) knoepfe[i].focus();
    }
    function zustand() {
      knoepfe.forEach(function (b, n) {
        var an = n === aktiv;
        b.setAttribute('aria-selected', an ? 'true' : 'false');
        b.tabIndex = an ? 0 : -1;
        tafeln[n].classList.toggle('ist-aktiv', an);
        if (breit.matches && !an) tafeln[n].setAttribute('inert', ''); else tafeln[n].removeAttribute('inert');
        if (breit.matches) { tafeln[n].setAttribute('role', 'tabpanel'); tafeln[n].setAttribute('aria-labelledby', b.id); }
        else { tafeln[n].removeAttribute('role'); tafeln[n].removeAttribute('aria-labelledby'); }
      });
    }
    knoepfe.forEach(function (b, i) {
      b.addEventListener('click', function () { waehlen(i, false); });
      b.addEventListener('keydown', function (e) {
        var n = null, l = knoepfe.length;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % l;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + l) % l;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = l - 1;
        if (n !== null) { e.preventDefault(); waehlen(n, true); }
      });
    });
    breit.addEventListener('change', zustand);
    zustand();

    /* Fotos der Bühne laden, sobald sie in die Nähe kommt: Der Wechsel zeigt dann nie eine leere Fläche */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting || !breit.matches) return;
        tafeln.forEach(function (t) { t.querySelector('img').loading = 'eager'; });
        io.disconnect();
      }, { rootMargin: '60% 0px' });
      io.observe(k);
    }
  }

  /* ------------------------------------------------------------------
     4 · Probefahrt: Der runde Film folgt dem Scrollen (dichte Schlüssel-
     bilder, darum ruckelfrei). Der Messingreif schließt sich dabei.
     ------------------------------------------------------------------ */
  function rundgang() {
    var bahn = document.querySelector('[data-bahn]');
    if (!bahn) return;
    var v = bahn.querySelector('[data-scrub-video]');
    var reif = bahn.querySelector('[data-reif]');
    if (weniger || statisch) return;

    var ziel = 0, ist = 0, laeuft = false, zuletzt = 0, geladen = false, offen = null;

    function laden() {
      if (geladen) return;
      geladen = true;
      v.addEventListener('loadeddata', function () { v.classList.add('bereit'); setzen(); }, { once: true });
      v.addEventListener('seeked', function () {
        if (offen !== null) { var t = offen; offen = null; v.currentTime = t; }
      });
      ganzLaden(v.dataset.film, function (quelle) {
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
      return lang <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / lang));
    }
    function setzen() {
      /* kurzer Halt am Anfang und am Ende der Bahn */
      var p = Math.min(1, Math.max(0, (ist - 0.04) / 0.86));
      reif.style.strokeDashoffset = ((1 - p) * 1.01).toFixed(4);
      if (!v.duration || v.readyState < 1) return;
      var t = p * (v.duration - 0.05);
      if (Math.abs(v.currentTime - t) < 1 / 120) return;
      if (v.seeking) { offen = t; return; }
      v.currentTime = t;
    }
    /* Nachlauf nach Zeit statt nach Bildern: gleich weich bei 60 und 120 Hz */
    function tick(jetzt) {
      var dt = Math.min(50, Math.max(0, jetzt - zuletzt));
      zuletzt = jetzt;
      ist += (ziel - ist) * (1 - Math.exp(-dt / 90));
      if (Math.abs(ziel - ist) < 0.0005) ist = ziel;
      setzen();
      if (ist !== ziel) requestAnimationFrame(tick); else laeuft = false;
    }
    function beiScroll() {
      ziel = fortschritt();
      if (!laeuft) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(tick); }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) laden(); }, { rootMargin: '150% 0px 150% 0px' }).observe(bahn);
    } else laden();
    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll);
    ist = ziel = fortschritt();
    setzen();
  }

  /* ------------------------------------------------------------------
     Einblenden nacheinander (H4): einmal, beim Hereinscrollen
     ------------------------------------------------------------------ */
  function einblenden() {
    var els = document.querySelectorAll('[data-zeigen], [data-vorhang]');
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
     Kopf: feine Linie nach dem ersten Scrollen; aktueller Menüpunkt
     ------------------------------------------------------------------ */
  function kopf() {
    var k = document.querySelector('[data-kopf]');
    var held = document.querySelector('.held');
    if (!k) return;
    var form = document.querySelector('[data-form], .form');
    function pruefen() {
      var grenze = held ? held.offsetHeight - k.offsetHeight - 8 : 24;
      var fest = window.scrollY > Math.min(grenze, window.innerHeight * 0.6);
      k.classList.toggle('ist-gescrollt', window.scrollY > 8);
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
        if (i > -1 && !e.isIntersecting) links[i].removeAttribute('aria-current');
        if (i > -1 && e.isIntersecting) {
          links.forEach(function (a, n) {
            if (n === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ziele.forEach(function (z) { if (z) io.observe(z); });
  }

  /* Handy-Menü (Dialog) und Handy-Leiste (H10) */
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
     7 · Termin: Anliegen und Auto vormerken, Felder sanft prüfen (H5),
     Anfrage im E-Mail-Programm öffnen. Später an einen eigenen Dienst (n8n).
     ------------------------------------------------------------------ */
  var AUTO_FRAGE = {
    Besichtigung: 'Welches Auto möchten Sie sehen?',
    Probefahrt: 'Welches Auto möchten Sie fahren?',
    Suchauftrag: 'Welches Auto suchen Sie?',
    Verkauf: 'Ihr Auto: Marke, Modell, Baujahr, Kilometer',
    Service: 'Ihr Auto: Marke, Modell, Baujahr'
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
      /* Vorgemerktes Auto passt nur zu Besichtigung und Probefahrt */
      if (gemerkt && auto.value === gemerkt && wert !== 'Besichtigung' && wert !== 'Probefahrt') auto.value = '';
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

  heldVideo();
  kabinett();
  rundgang();
  einblenden();
  kopf();
  menue();
  handyleiste();
  formular();
})();
