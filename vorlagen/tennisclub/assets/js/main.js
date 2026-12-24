/* Vorlage "Tennisclub" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Training, freie Stunde.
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
  var ZEITEN = [[9, 20], [14, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 20]];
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
  /* Fotos umschalten: Das neue Foto wischt über das alte, vorwärts von links, zurück von rechts. */
  function fotos(box) {
    var l = Array.prototype.slice.call(box.querySelector('[data-fotos]').children), jetzt = l[0], z = 1;
    return function (k, von) {
      var n = l.filter(function (e) { return e.dataset.foto === String(k); })[0]; if (!n || n === jetzt) return;
      var start = typeof von === 'string' ? von : (l.indexOf(n) > l.indexOf(jetzt) ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)');
      jetzt.setAttribute('aria-hidden', 'true'); n.removeAttribute('aria-hidden'); n.style.zIndex = ++z; jetzt = n;
      if (RUHIG || !n.animate) return;
      n.animate([{ clipPath: start }, { clipPath: 'inset(0 0 0 0)' }], { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)' });
      n.firstElementChild.animate([{ transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  }

  /* Training finden: Foto, Gruppe, Zeit und Preis wechseln. Adresse: ?training=wieder */
  function training() {
    var box = document.querySelector('[data-training]');
    if (!box) return;
    var foto = fotos(box);
    var T = {
      kind: ['Mit weichen Bällen und kleinem Feld. Nach drei Stunden fliegt der erste Ball sicher zurück.', '4 bis 6 Kinder, ab 5 Jahren', 'Mi und Fr, 15 Uhr', '9 € je Stunde', 'Kindertraining'],
      anfang: ['Griff, Vorhand, Rückhand, erster Aufschlag. Schläger und Bälle liegen bereit.', '4 Erwachsene', 'Di, 18 Uhr oder Sa, 10 Uhr', '14 € je Stunde', 'Einsteigerkurs'],
      wieder: ['Zwanzig Jahre Pause sind kein Problem. Der Schlag kommt schneller zurück als die Kondition.', '2 bis 4 Erwachsene', 'Do, 19 Uhr', '16 € je Stunde', 'Wiedereinstieg'],
      mannschaft: ['Aufschlag unter Druck, Doppel, Laufwege. Punktspiele sind sonntags.', '6 bis 8 Spieler je Team', 'Di und Do, 20 Uhr', 'im Beitrag enthalten', 'Mannschaftstraining']
    };
    function waehle(k) { var t = T[k]; if (!t) return; foto(k); box.querySelector('[data-satz]').textContent = t[0]; box.querySelector('[data-gruppe]').textContent = t[1]; box.querySelector('[data-zeit]').textContent = t[2]; box.querySelector('[data-preis]').textContent = t[3]; box.querySelector('[data-anfragen]').dataset.setze = 'Wunsch=Probetraining|Auswahl=' + t[4] + ', ' + t[2]; }
    function druecke(k) { var b = box.querySelector('[data-wert="' + k + '"]'); if (b) b.click(); return b; }
    wahl(box, 'stufe', waehle); waehle('kind');
    var q = (location.search.match(/[?&]training=(\w+)/) || [])[1]; if (q) druecke(q);
    document.addEventListener('berater:aktion', function (e) { if (e.detail && e.detail.name === 'training' && druecke(e.detail.wert)) box.scrollIntoView({ behavior: RUHIG ? 'auto' : 'smooth' }); });
  }

  /* Freie Stunde: Tage ab heute, Beispielbelegung je Tag und Platz. Fuer den echten Betrieb belegt() durch die Daten des Buchungssystems ersetzen. */
  function stunde() {
    var box = document.querySelector('[data-stunde]');
    if (!box) return;
    var tage = box.querySelector('[data-tage-wahl]'), plan = box.querySelector('[data-plan]'), TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], heute = new Date(), tag, an = null;
    function belegt(d, h, p) { var x = Math.sin(d.getDate() * 12.9 + h * 78.2 + p * 37.7) * 43758.5; x -= Math.floor(x); return x < (h > 16 ? 0.62 : 0.34); }
    function stand() { box.querySelector('[data-stand]').textContent = LANG[tag.getDay()] + ', ' + tag.getDate() + '. ' + (tag.getMonth() + 1) + '., ' + an.h + ' Uhr, Platz ' + an.p + (an.p < 5 ? ' (Sand)' : ' (Hartplatz)'); box.querySelector('[data-anfragen]').dataset.setze = 'Wunsch=Platz buchen|Auswahl=' + box.querySelector('[data-stand]').textContent; }
    function zeig() {
      plan.textContent = ''; an = null;
      for (var h = 13; h <= 20; h++) {
        var tr = document.createElement('tr'), th = document.createElement('th'); th.scope = 'row'; th.textContent = h; tr.appendChild(th);
        for (var p = 1; p <= 6; p++) { var td = document.createElement('td'), b = document.createElement('button'), zu = belegt(tag, h, p); b.type = 'button'; b.disabled = zu; b.dataset.h = h; b.dataset.p = p; b.setAttribute('aria-label', h + ' Uhr, Platz ' + p + (zu ? ', belegt' : ', frei')); if (!zu) { b.setAttribute('aria-pressed', 'false'); if (!an && h > 16) { an = { h: h, p: p }; b.setAttribute('aria-pressed', 'true'); } } td.appendChild(b); tr.appendChild(td); }
        plan.appendChild(tr);
      }
      stand();
    }
    plan.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; plan.querySelectorAll('[aria-pressed="true"]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); an = { h: +b.dataset.h, p: +b.dataset.p }; stand(); });
    for (var i = 0; i < 6; i++) (function (i) { var d = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + i + 1), b = document.createElement('button'); b.type = 'button'; b.textContent = TAGE[d.getDay()] + ' ' + d.getDate() + '.'; b.setAttribute('aria-pressed', String(!i)); b.addEventListener('click', function () { tage.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); tag = d; zeig(); }); tage.appendChild(b); if (!i) tag = d; })(i);
    zeig();
  }

  /* Chat-Knopf erst nach dem Einstieg zeigen, dort stehen schon zwei Buttons */
  function chatOben() { var h = document.documentElement; function f() { h.classList.toggle('ganz-oben', scrollY < innerHeight * 0.5 && !/[?&]berater/.test(location.search + location.hash)); } addEventListener('scroll', f, { passive: true }); f(); }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  chatOben();
  training();
  stunde();
})();
