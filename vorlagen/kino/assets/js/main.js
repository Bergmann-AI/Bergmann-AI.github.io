/* Vorlage "Kino" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Vorspann, Leuchttafel, Saalplan.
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
  var ZEITEN = [[14, 23], [17, 23], [17, 23], [17, 23], [17, 23], [17, 24], [14, 24]];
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
  /* Umschalter: genau ein Knopf ist an */
  function wahl(box, name, fn) { var k = Array.prototype.slice.call(box.querySelectorAll('[data-wahl="' + name + '"] button')); k.forEach(function (z) { z.addEventListener('click', function () { k.forEach(function (q) { q.setAttribute('aria-pressed', String(q === z)); }); fn(z.dataset.wert, z); }); }); }
  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Vorspann: 3, 2, 1, dann steht der Titel auf der Leinwand */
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
  function vorspann() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-vorspann]');
    if (!box) return;
    var z = box.querySelector('[data-zahl]'), uhr = 0;
    function los() { clearTimeout(uhr); var n = 3; box.classList.remove('laeuft'); box.classList.add('zaehlt'); function tick() { if (!n) { box.classList.remove('zaehlt'); box.classList.add('laeuft'); return; } z.textContent = n; var u = box.querySelector('.zeiger'); u.style.animation = 'none'; void u.offsetWidth; u.style.animation = ''; n--; uhr = setTimeout(tick, 780); } tick(); }
    box.querySelector('[data-nochmal]').addEventListener('click', function () { if (RUHIG) return; los(); });
    if (RUHIG) box.classList.add('laeuft', 'still'); else uhr = setTimeout(los, 500);
  }

  /* Programm: je Wochentag [Uhrzeit, Titel, Zusatz]. 0 = Sonntag */
  var FILME = {
    0: [['14.30', 'Krokodil im Stadtpark', 'Kinderfilm, 78 Min.'], ['17.15', 'Tante Rike fährt ans Meer', '102 Min.'], ['20.00', 'Der letzte Fährmann', '131 Min.']],
    1: [['17.30', 'Tante Rike fährt ans Meer', '102 Min.'], ['20.15', 'Der letzte Fährmann', '131 Min.']],
    2: [['17.30', 'Der letzte Fährmann', '131 Min.'], ['20.15', 'Nachtschicht für zwei', 'Kinotag, 7 €']],
    3: [['17.30', 'Nachtschicht für zwei', '96 Min.'], ['20.15', 'Das Haus am Kanal', 'Original mit Untertiteln']],
    4: [['17.30', 'Tante Rike fährt ans Meer', '102 Min.'], ['20.15', 'Schotter', 'Neu im Programm']],
    5: [['17.30', 'Schotter', '118 Min.'], ['20.15', 'Nachtschicht für zwei', '96 Min.'], ['22.30', 'Das Haus am Kanal', 'ab 16']],
    6: [['14.30', 'Krokodil im Stadtpark', 'Kinderfilm, 78 Min.'], ['17.30', 'Tante Rike fährt ans Meer', '102 Min.'], ['20.15', 'Schotter', '118 Min.'], ['22.30', 'Das Haus am Kanal', 'ab 16']]
  };
  var WAHL = { film: '', tag: null, plaetze: [] };
  function feldFuellen() { var f = document.querySelector('[data-form]'); if (!f) return; var t = f.elements['Film und Plätze'], d = f.elements.Tag; if (t) t.value = [WAHL.film, WAHL.plaetze.map(function (p) { return 'Reihe ' + p[0] + ' Platz ' + p[1]; }).join(', ')].filter(Boolean).join('\n'); if (d && WAHL.tag) d.value = WAHL.tag; }
  function tafel() {
    var box = document.querySelector('[data-tafel]');
    if (!box) return;
    var l = box.querySelector('[data-filme]'), kn = box.querySelector('[data-tage-knoepfe]'), namen = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    function iso(d) { return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
    function buchstaben(e, wort) { wort.split(' ').forEach(function (w, i) { if (i) e.appendChild(document.createTextNode(' ')); var o = document.createElement('span'); o.className = 'wort'; w.split('').forEach(function (c) { var s = document.createElement('span'); s.textContent = c; s.style.setProperty('--d', Math.round(Math.random() * 420) + 'ms'); s.style.setProperty('--k', ((Math.random() - 0.5) * 2.4).toFixed(1) + 'deg'); o.appendChild(s); }); e.appendChild(o); }); }
    function zeigen(d) { l.textContent = ''; FILME[d.getDay()].forEach(function (f) { var li = document.createElement('li'), a = document.createElement('a'), z = document.createElement('span'), t = document.createElement('span'), u = document.createElement('span'); a.href = '#plaetze'; a.setAttribute('aria-label', f[0] + ' Uhr, ' + f[1] + ', ' + f[2]); z.className = 'zeit'; t.className = 'film'; u.className = 'zusatz'; [z, t, u].forEach(function (x) { x.setAttribute('aria-hidden', 'true'); a.appendChild(x); }); buchstaben(z, f[0]); buchstaben(t, f[1].toUpperCase()); u.textContent = f[2]; a.addEventListener('click', function () { WAHL.film = f[1] + ', ' + d.toLocaleDateString('de-DE', { weekday: 'long' }) + ' ' + f[0] + ' Uhr'; WAHL.tag = iso(d); feldFuellen(); }); li.appendChild(a); l.appendChild(li); }); }
    for (var i = 0; i < 7; i++) (function (i) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); var b = document.createElement('button'); b.type = 'button'; b.textContent = i ? namen[d.getDay()] : 'Heute'; b.setAttribute('aria-pressed', String(!i)); b.addEventListener('click', function () { Array.prototype.forEach.call(kn.children, function (q) { q.setAttribute('aria-pressed', String(q === b)); }); zeigen(d); }); kn.appendChild(b); if (!i) zeigen(d); })(i);
  }

  /* Saalplan: Platz antippen, die Leinwand rueckt so ins Bild, wie man sie von dort sieht */
  function plaetze() {
    var box = document.querySelector('[data-plaetze]');
    if (!box) return;
    var l = box.querySelector('.leinwand'), s = box.querySelector('[data-sicht]'), b = Array.prototype.slice.call(box.querySelectorAll('[data-r]'));
    function blick(r, p) { var x = p - 6.5; l.style.transform = 'perspective(760px) translateX(' + (-x * 1.6) + '%) rotateY(' + (x * (7.4 - r * 0.42)) + 'deg) rotateX(' + ((9 - r) * -1.6) + 'deg) scale(' + (1.34 - r * 0.082) + ')'; s.textContent = 'Reihe ' + r + ', Platz ' + p; }
    function rechnen() { var g = b.filter(function (k) { return k.getAttribute('aria-pressed') === 'true'; }), e = 0; WAHL.plaetze = g.map(function (k) { var r = +k.dataset.r; e += r > 7 ? 11 : 9; return [r, +k.dataset.p]; }); box.querySelector('[data-summe]').textContent = e + ' €'; box.querySelector('[data-gewaehlt]').textContent = g.length ? g.length + (g.length === 1 ? ' Platz' : ' Plätze') + ': ' + WAHL.plaetze.map(function (p) { return p.join('/'); }).join(', ') : 'Noch kein Platz gewählt'; feldFuellen(); }
    b.forEach(function (k) { k.addEventListener('click', function () { k.setAttribute('aria-pressed', String(k.getAttribute('aria-pressed') !== 'true')); blick(+k.dataset.r, +k.dataset.p); rechnen(); }); k.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') blick(+k.dataset.r, +k.dataset.p); }); k.addEventListener('focus', function () { blick(+k.dataset.r, +k.dataset.p); }); });
    [[5, 7], [5, 8]].forEach(function (w) { var k = box.querySelector('[data-r="' + w[0] + '"][data-p="' + w[1] + '"]'); if (k && !k.disabled) k.setAttribute('aria-pressed', 'true'); }); blick(5, 7); rechnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  vorspann();
  tafel();
  plaetze();
})();
