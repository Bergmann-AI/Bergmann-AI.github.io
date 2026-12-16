/* Vorlage „Makler“ (13.12.2026): Menü, Platz für die Animation, Anliegen vormerken, Anfragen als fertige E-Mail.
   Alles bleibt im Browser. Anfragen gehen vorerst per E-Mail-Programm (mailto), später an einen eigenen Dienst (z. B. n8n). */
(function () {
  'use strict';
  // Für den Kunden: echte Adresse in <main data-empfaenger="…"> eintragen
  var mainEl = document.querySelector('main');
  var EMPFAENGER = (mainEl && mainEl.getAttribute('data-empfaenger')) || 'anfrage@example.com';
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- Menü (unter 1060px)
  var knopf = document.querySelector('.nav__menu');
  var menu = document.getElementById('menu');
  function setMenu(offen) {
    knopf.setAttribute('aria-expanded', String(offen));
    if (offen) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('offen'); }); }
    else { menu.classList.remove('offen'); setTimeout(function () { if (!menu.classList.contains('offen')) menu.hidden = true; }, 240); }
    document.documentElement.style.overflow = offen ? 'hidden' : '';
  }
  if (knopf && menu) {
    knopf.addEventListener('click', function () { setMenu(knopf.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') { setMenu(false); knopf.focus(); } });
    window.matchMedia('(min-width: 1060px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // ---------------------------------------------------------------- Animation ganz oben (sobald sie da ist)
  // Bis dahin steht dort ein Foto. Wird es durch <video class="film__video" muted playsinline preload="auto">
  // und einen Knopf <button class="film__knopf" type="button" aria-label="Ton" hidden> ersetzt, läuft der Film
  // einmal stumm, bleibt auf dem letzten Bild stehen, und der Ton-Knopf verschwindet danach (wie bei Solar).
  var film = document.querySelector('.film__video');
  var tonKnopf = document.querySelector('.film__knopf');
  if (film && tonKnopf) {
    var spielen = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
    film.muted = true;
    film.loop = false;
    tonKnopf.hidden = false;
    var tonZeig = function () {
      tonKnopf.setAttribute('aria-pressed', String(!film.muted));
      var use = tonKnopf.querySelector('use');
      if (use) use.setAttribute('href', film.muted ? '#i-ton-aus' : '#i-ton-an');
    };
    film.addEventListener('ended', function () {
      if (tonKnopf.contains(document.activeElement)) tonKnopf.blur();
      tonKnopf.hidden = true;
    });
    tonKnopf.addEventListener('click', function () {
      film.muted = !film.muted;
      if (film.paused && !film.muted) spielen();
      tonZeig();
    });
    tonZeig();
    // 16.12.2026: Der Film steht jetzt bei „Verfügbare Immobilien“ und startet einmal, sobald er gut zu sehen ist.
    if (!reduziert && 'IntersectionObserver' in window) {
      var filmBeob = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { filmBeob.disconnect(); film.preload = 'auto'; spielen(); }
      }, { threshold: 0.45 });
      filmBeob.observe(film);
    }
  }

  // ---------------------------------------------------------------- Abschnitte abwechselnd hell und Fläche
  // Die adaptive Seite ordnet die Abschnitte je Anliegen neu. Damit nie zwei gleiche Töne aneinanderstoßen,
  // bekommt jeder sichtbare Abschnitt den Ton nach seiner Stelle. Nach dem dunklen Kosten-Band folgt immer Hell.
  var tonGeplant = false;
  function toene() {
    tonGeplant = false;
    var flaeche = false;   // nach dem Übergang in Creme beginnt der erste Baustein ebenfalls in Creme
    Array.prototype.forEach.call(document.querySelectorAll('main > .section[data-baustein]'), function (s) {
      if (s.hidden) return;
      s.classList.toggle('ton-flaeche', flaeche);
      flaeche = !flaeche;
    });
  }
  if (mainEl && 'MutationObserver' in window) {
    new MutationObserver(function (liste) {
      var noetig = liste.some(function (m) { return m.type === 'childList' || m.target.parentNode === mainEl; });
      if (noetig && !tonGeplant) { tonGeplant = true; requestAnimationFrame(toene); }
    }).observe(mainEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }
  toene();

  // ---------------------------------------------------------------- Anliegen vormerken (Kontaktformular)
  // Wer einen Weg wählt, findet im Formular das passende Anliegen schon angekreuzt. Was der Besucher selbst
  // ankreuzt, bleibt stehen. Der Chat meldet "anliegen", Exposé-Knöpfe tragen data-anliegen.
  var form = document.getElementById('form');
  var such = document.getElementById('such-form');
  var chips = form ? Array.prototype.slice.call(form.querySelectorAll('input[name="anliegen"]')) : [];
  var WEG_ANLIEGEN = { verkaufen: 'Verkaufen', wert: 'Wert erfahren', kaufen: 'Kaufen', mieten: 'Mieten',
    vermieten: 'Vermieten', lebenslage: 'Erbe, Trennung oder Umzug', anlage: 'Kapitalanlage' };
  var vonSelbst = '';   // Anliegen, das die Seite gesetzt hat (nicht der Besucher)
  function anliegen(wert, zusaetzlich) {
    chips.forEach(function (c) {
      if (c.value === wert) c.checked = true;
      else if (!zusaetzlich && c.value === vonSelbst) c.checked = false;
    });
  }
  chips.forEach(function (c) { c.addEventListener('change', function () { vonSelbst = ''; }); });
  document.addEventListener('adaptiv:weg', function (e) {
    var weg = e.detail && e.detail.weg;
    var neu = WEG_ANLIEGEN[weg] || '';
    var selbst = chips.some(function (c) { return c.checked && c.value !== vonSelbst; });
    if (!selbst) {
      chips.forEach(function (c) { if (c.value === vonSelbst) c.checked = false; });
      if (neu) { anliegen(neu, true); vonSelbst = neu; } else vonSelbst = '';
    }
    // Suchauftrag: Kaufen oder Mieten passend zum Weg vorwählen
    if (such && (weg === 'mieten' || weg === 'kaufen' || weg === 'anlage')) {
      var r = such.querySelector('input[name="suche"][value="' + (weg === 'mieten' ? 'Mieten' : 'Kaufen') + '"]');
      if (r) r.checked = true;
    }
  });
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'anliegen' && d.wert) { anliegen(d.wert, true); vonSelbst = ''; }
  });
  // Exposé anfordern: Objekt in die Anfrage schreiben, Anliegen ankreuzen
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-objekt]');
    if (!a || !form) return;
    var f = form.querySelector('[data-zeile="Objekt"]');
    if (f) f.value = 'Exposé gewünscht: ' + a.getAttribute('data-objekt');
    if (a.getAttribute('data-anliegen')) { anliegen(a.getAttribute('data-anliegen'), true); vonSelbst = ''; }
  });
  // Für die Bausteine (bausteine.js)
  window.vorlage = { anliegen: function (wert) { anliegen(wert, true); vonSelbst = ''; }, empfaenger: EMPFAENGER };

  // ---------------------------------------------------------------- Anfragen: prüfen, dann E-Mail mit allen Angaben öffnen
  // Gilt für jedes Formular mit data-mail-form (Rückruf und Suchauftrag). Betreff aus data-betreff und Anliegen.
  // Hausregel H5: geprüft beim Verlassen des Felds, nach einem Fehler live beim Tippen. Richtig: Haken im Feld.
  // Falsch: ein Satz, wie es richtig geht. E-Mail: Vorschlag bei Tippfehlern im Anbieter (gmial.com → gmail.com).
  var NAMEN = { name: 'Name', telefon: 'Telefon', email: 'E-Mail', ort: 'Ort der Immobilie', anliegen: 'Anliegen',
    zeit: 'Erreichbar', suche: 'Suche', objektart: 'Objektart', orte: 'Orte', zimmer: 'Zimmer mindestens', preis_bis: 'Preis bis' };
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var ANBIETER = ['gmail.com', 'googlemail.com', 'gmx.de', 'gmx.net', 'web.de', 't-online.de', 'outlook.de', 'outlook.com',
    'hotmail.com', 'hotmail.de', 'yahoo.de', 'yahoo.com', 'icloud.com', 'freenet.de', 'aol.com', 'posteo.de', 'mail.de'];
  function abstand(a, b) {   // Tippfehler-Abstand (Levenshtein), klein gehalten
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function vorschlagFuer(v) {
    var at = v.lastIndexOf('@');
    if (at < 1) return '';
    var dom = v.slice(at + 1).toLowerCase();
    if (!dom || ANBIETER.indexOf(dom) >= 0) return '';
    var best = '', bestD = 3;
    ANBIETER.forEach(function (a) { var x = abstand(dom, a); if (x < bestD) { bestD = x; best = a; } });
    return best && bestD <= 2 ? v.slice(0, at + 1) + best : '';
  }
  function meldungFuer(input, v, grund) {
    if (v === '') return grund;
    if (input.type === 'email') {
      if (v.indexOf('@') < 0) return 'Bitte prüfen Sie die E-Mail-Adresse: Es fehlt das @.';
      if (!/@[^@]+\.[^.@]{2,}$/.test(v)) return 'Bitte prüfen Sie die E-Mail-Adresse: Nach dem @ fehlt die Endung, zum Beispiel .de.';
      return 'Bitte prüfen Sie die E-Mail-Adresse, zum Beispiel name@anbieter.de.';
    }
    if (input.type === 'tel') {
      if (/[^0-9+()\/\-\s]/.test(v)) return 'Bitte nur Ziffern eingeben. Leerzeichen und +49 sind erlaubt.';
      return 'Die Nummer ist zu kurz. Bitte mit Vorwahl eingeben, zum Beispiel 05201 …';
    }
    if (input.name === 'name') return 'Bitte geben Sie Ihren vollen Namen an.';
    return grund;
  }
  function istOk(input, v, pflicht) {
    if (v === '') return !pflicht;
    if (input.type === 'email') return MAIL.test(v);
    if (input.type === 'tel') return !/[^0-9+()\/\-\s]/.test(v) && v.replace(/\D/g, '').length >= 6;
    if (input.name === 'name') return v.length >= 2;
    return true;
  }
  function vorbereiten(feld) {
    var input = feld.querySelector('input');
    if (feld.querySelector('.feld__eingabe')) return;
    var huelle = document.createElement('span');
    huelle.className = 'feld__eingabe';
    input.parentNode.insertBefore(huelle, input);
    huelle.appendChild(input);
    huelle.insertAdjacentHTML('beforeend', '<svg class="icon feld__ok" aria-hidden="true"><use href="#i-haken"/></svg>');
    var fehler = feld.querySelector('.fehler');
    if (!fehler) {
      fehler = document.createElement('span');
      fehler.className = 'fehler';
      fehler.id = (input.id || 'f') + '-meldung';
      feld.appendChild(fehler);
      input.setAttribute('aria-describedby', fehler.id);
    }
    feld._grund = fehler.textContent.trim() || 'Bitte füllen Sie dieses Feld aus.';
    fehler.textContent = '';
    fehler.setAttribute('aria-live', 'polite');
    if (input.type === 'email') {
      var vs = document.createElement('span');
      vs.className = 'feld__vorschlag';
      vs.setAttribute('aria-live', 'polite');
      feld.appendChild(vs);
      vs.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        input.value = b.getAttribute('data-wert');
        vs.textContent = '';
        pruefe(feld, true);
        input.focus();
      });
    }
  }
  // zeigen: true = Fehler anzeigen (Verlassen, Absenden, Tippen nach Fehler); false = nur Haken nachführen
  function pruefe(feld, zeigen) {
    var input = feld.querySelector('input');
    var v = input.value.trim();
    var ok = istOk(input, v, feld.hasAttribute('data-pflicht'));
    var fehler = feld.querySelector('.fehler');
    var vs = feld.querySelector('.feld__vorschlag');
    if (ok) {
      feld.classList.remove('ungueltig');
      feld.classList.toggle('gueltig', v !== '');
      input.removeAttribute('aria-invalid');
      if (fehler.textContent) fehler.textContent = '';
      if (vs) {
        var neu = v ? vorschlagFuer(v) : '';
        if (neu && zeigen) {
          vs.innerHTML = '<span></span><button type="button"></button>';
          vs.firstChild.textContent = 'Meinten Sie ' + neu + '?';
          vs.lastChild.textContent = 'Übernehmen';
          vs.lastChild.setAttribute('data-wert', neu);
        } else if (!neu) vs.textContent = '';
      }
    } else if (zeigen) {
      feld.classList.remove('gueltig');
      feld.classList.add('ungueltig');
      input.setAttribute('aria-invalid', 'true');
      var text = meldungFuer(input, v, feld._grund);
      if (fehler.textContent !== text) {
        fehler.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-fehler"/></svg><span></span>';
        fehler.lastChild.textContent = text;
      }
      if (vs) vs.textContent = '';
    } else {
      feld.classList.remove('gueltig');
    }
    return ok;
  }
  Array.prototype.forEach.call(document.querySelectorAll('form[data-mail-form]'), function (f) {
    var status = f.querySelector('.form__status');
    var zuPruefen = Array.prototype.filter.call(f.querySelectorAll('.feld'), function (feld) {
      var i = feld.querySelector('input');
      return i && !feld.matches('fieldset') && (feld.hasAttribute('data-pflicht') || i.type === 'email' || i.type === 'tel');
    });
    zuPruefen.forEach(function (feld) {
      vorbereiten(feld);
      var input = feld.querySelector('input');
      input.addEventListener('input', function () { feld._beruehrt = true; pruefe(feld, feld.classList.contains('ungueltig')); });
      input.addEventListener('blur', function () { if (feld._beruehrt || input.value) pruefe(feld, true); });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = zuPruefen.filter(function (feld) { return !pruefe(feld, true); });
      if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
      var d = new FormData(f);
      var zeilen = [], gesehen = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        var n = el.name;
        if (!n || gesehen[n] || n === 'nachricht' || el.hasAttribute('data-zeile') || !NAMEN[n]) return;
        gesehen[n] = true;
        var w = d.getAll(n).map(function (x) { return String(x).trim(); }).filter(Boolean);
        if (!w.length) return;
        var titel = NAMEN[n];
        if (n === 'preis_bis') { titel = d.get('suche') === 'Mieten' ? 'Kaltmiete bis' : 'Kaufpreis bis'; w = [new Intl.NumberFormat('de-DE').format(Number(w[0]) || 0) + ' Euro']; }
        zeilen.push(titel + ': ' + w.join(', '));
      });
      f.querySelectorAll('[data-zeile]').forEach(function (z) { if (z.value) zeilen.push(z.getAttribute('data-zeile') + ': ' + z.value); });
      if (d.get('nachricht')) zeilen.push('', String(d.get('nachricht')));
      var themen = d.getAll('anliegen').concat(d.getAll('suche'));
      var betreff = (f.getAttribute('data-betreff') || 'Anfrage') + (themen.length ? ': ' + themen.join(', ') : '');
      window.location.href = 'mailto:' + EMPFAENGER + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      if (status) { status.classList.remove('an'); void status.offsetWidth; status.classList.add('an'); }
    });
  });
  // ---------------------------------------------------------------- Telefon (Hausregeln H9, H10)
  // Eine Nummer in <main data-telefon="05201 123456"> schaltet „Anrufen“ in der Handy-Leiste und die Nummer im Kopf frei.
  var tel = mainEl ? (mainEl.getAttribute('data-telefon') || '').trim() : '';
  if (tel) {
    var ziffern = tel.replace(/[^\d+]/g, '');
    if (ziffern.indexOf('+') !== 0) ziffern = ziffern.indexOf('00') === 0 ? '+' + ziffern.slice(2) : '+49' + ziffern.replace(/^0/, '');
    Array.prototype.forEach.call(document.querySelectorAll('[data-telefon-link]'), function (a) {
      a.setAttribute('href', 'tel:' + ziffern);
      a.hidden = false;
      var t = a.querySelector('[data-telefon-text]');
      if (t) t.textContent = tel;
    });
  }

  // ---------------------------------------------------------------- Handy-Leiste (H10)
  // Gleitet einmal sanft herein und bleibt dann stehen. Solange ein Eingabefeld den Fokus hat, gleitet sie weg.
  var leiste = document.querySelector('[data-leiste-handy]');
  if (leiste) {
    setTimeout(function () { leiste.classList.remove('vor'); }, 500);
    var TIPPEN = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, select';
    document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(TIPPEN)) leiste.classList.add('tastatur'); });
    document.addEventListener('focusout', function () {
      setTimeout(function () { var a = document.activeElement; if (!(a && a.matches && a.matches(TIPPEN))) leiste.classList.remove('tastatur'); }, 60);
    });
  }

  // ---------------------------------------------------------------- Umschalter Kaufen / Mieten (H3)
  // Die Pille gleitet unter die gewählte Möglichkeit. Pfeiltasten gehen wie bei Radioknöpfen.
  Array.prototype.forEach.call(document.querySelectorAll('[data-umschalter]'), function (u) {
    var pille = document.createElement('span');
    pille.className = 'umschalter__pille';
    pille.setAttribute('aria-hidden', 'true');
    u.insertBefore(pille, u.firstChild);
    function setzen() {
      var an = u.querySelector('input:checked');
      if (!an) { pille.style.setProperty('--w', '0px'); return; }
      var r = an.nextElementSibling.getBoundingClientRect(), ru = u.getBoundingClientRect();
      pille.style.setProperty('--x', Math.round(r.left - ru.left - u.clientLeft) + 'px');
      pille.style.setProperty('--w', Math.round(r.width) + 'px');
    }
    u.addEventListener('change', setzen);
    if (window.ResizeObserver) new ResizeObserver(setzen).observe(u); else window.addEventListener('resize', setzen);
    document.addEventListener('adaptiv:weg', function () { requestAnimationFrame(setzen); });
    setzen();
  });

  // ---------------------------------------------------------------- Menü: aktueller Abschnitt markiert (H9)
  // Die Links baut die adaptive Seite je Anliegen neu, deshalb wird bei jeder Änderung frisch gesucht.
  var aktuell = '';
  function markieren() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-adaptiv-nav] a'), function (a) {
      if (aktuell && a.getAttribute('href') === '#' + aktuell) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && mainEl) {
    var spy = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) aktuell = e.target.id; });
      markieren();
    }, { rootMargin: '-40% 0px -55% 0px' });
    Array.prototype.forEach.call(mainEl.querySelectorAll(':scope > section[id]'), function (sec) { spy.observe(sec); });
    document.addEventListener('adaptiv:weg', function () { requestAnimationFrame(markieren); });
  }

  // ---------------------------------------------------------------- Inhalte kommen nacheinander (H4)
  // Teile des ersten Bildschirms gestaffelt, weiter unten beim Hineinscrollen, jedes Teil nur einmal.
  // Die Hauptüberschrift und der Film stehen sofort. Ohne JavaScript, bei „weniger Bewegung“, in Prüf-Browsern
  // (navigator.webdriver) und mit ?statisch in der Adresse steht alles sofort da.
  var statisch = reduziert || navigator.webdriver || /[?&]statisch\b/.test(location.search) || !('IntersectionObserver' in window);
  if (!statisch) {
    var TEILE = '.wegwahl__kopf > .t-lead, .wege__raster > *, .wegwahl__fuss, .bereich__in > *, .section__kopf,' +
      ' .leistungen__liste > *, .ablauf > *, .kosten__raster > *, .lagen > *, .objekte__raster > *, .leiste > *, .platz__raster > *,' +
      ' .fragen > *, .anfrage > *, .wertcheck__in > *, .unterlagen__in > *, .zwei > *, .rechner__karte, .objekte__fuss,' +
      ' .anlage__links, .vermieten__fuss, .kosten__fuss';
    var teile = Array.prototype.slice.call(mainEl.querySelectorAll(TEILE));
    teile = teile.filter(function (el) { return !teile.some(function (o) { return o !== el && o.contains(el); }); });
    teile.forEach(function (el) { el.setAttribute('data-kommt', ''); });
    document.documentElement.classList.add('kommt-an');
    var kommt = new IntersectionObserver(function (eintraege) {
      var neu = eintraege.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      neu.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      neu.forEach(function (el, i) {
        kommt.unobserve(el);
        var v = Math.min(i, 10) * 70;
        el.style.setProperty('--kommt-v', v + 'ms');
        el.setAttribute('data-kommt', 'da');
        setTimeout(function () { el.removeAttribute('data-kommt'); el.style.removeProperty('--kommt-v'); }, v + 480);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    teile.forEach(function (el) { kommt.observe(el); });
  }

  // ---------------------------------------------------------------- Kopfzeile: durchsichtig auf dem Startbild, sonst dunkel oder hell
  // Je nach Fläche direkt unter der Kopfzeile (.dunkel oder hell). Nur bei Bedarf und höchstens einmal pro Bild (requestAnimationFrame).
  var navEl = document.querySelector('.nav');
  var startEl = document.querySelector('.start');
  if (navEl) {
    var navGeplant = false;
    var navStand = function () {
      navGeplant = false;
      var h = navEl.offsetHeight;
      var klar = !!startEl && !startEl.hidden && startEl.getBoundingClientRect().bottom > h + 1 && !document.querySelector('.menu.offen');
      var dunkel = true;
      if (!klar) {
        var y = h + 2;
        var el = document.elementFromPoint(Math.round(window.innerWidth / 2), y);
        var fl = el && el.closest ? el.closest('.dunkel, main > section, footer, .adaptiv-mehr') : null;
        while (fl && fl.closest('.nav')) fl = null;
        dunkel = !fl || fl.classList.contains('dunkel');
        if (fl && fl.classList.contains('bereich')) dunkel = fl.getBoundingClientRect().bottom - y > fl.offsetHeight * 0.35;
      }
      navEl.classList.toggle('nav--klar', klar);
      navEl.classList.toggle('dunkel', dunkel);
    };
    var navPlan = function () { if (!navGeplant) { navGeplant = true; requestAnimationFrame(navStand); } };
    window.addEventListener('scroll', navPlan, { passive: true });
    window.addEventListener('resize', navPlan);
    document.addEventListener('adaptiv:weg', function () { setTimeout(navPlan, 60); });
    if (knopf) knopf.addEventListener('click', function () { setTimeout(navPlan, 30); });
    navStand();
  }
})();
