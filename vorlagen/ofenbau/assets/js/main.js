/* Vorlage "Ofenbau und Kamine" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Ofen anzünden.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 13], null];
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

  /* Feuer: das warme Foto wächst vom Brennraum aus über das kalte, danach flackert die helle Fassung */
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
  function feuer() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-feuer]');
    if (!box) return;
    var knopf = box.querySelector('[data-zuenden]'), hell = box.querySelector('.flamme--hell'), bilder = Array.prototype.slice.call(box.querySelectorAll('.flamme img')), an = false, sichtbar = true, wert = 0, ziel = 0.4, still = navigator.webdriver || /[?&]statisch/.test(location.search), ruhig = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function flackern() { if (!an || !sichtbar || ruhig) return; if (Math.random() < 0.09) ziel = 0.08 + Math.random() * 0.86; wert += (ziel - wert) * 0.16; hell.style.opacity = wert.toFixed(3); requestAnimationFrame(flackern); }
    function brennen(ja) { an = ja; box.classList.toggle('brennt', ja); knopf.textContent = ja ? 'Feuer ausmachen' : 'Ofen anzünden'; if (ja) { if (ruhig) hell.style.opacity = 0.35; else setTimeout(flackern, 1500); } else hell.style.opacity = 0; }
    function zuenden() {
      bilder.forEach(function (b) { b.loading = 'eager'; });
      Promise.all(bilder.map(function (b) { return b.decode ? b.decode().catch(function () {}) : null; })).then(function () { if (ruhig) { brennen(true); return; } box.classList.add('zuendet'); setTimeout(function () { brennen(true); }, 950); setTimeout(function () { box.classList.remove('zuendet'); }, 1500); });
    }
    knopf.addEventListener('click', function () { if (box.classList.contains('zuendet')) return; if (an) brennen(false); else zuenden(); });
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !sichtbar) { sichtbar = true; flackern(); } sichtbar = v; }).observe(box);
    if (still) zuenden(); else setTimeout(function () { if (!an) zuenden(); }, 700);
  }

  /* Typenschild: Fristen aus § 26 der 1. BImSchV für Einzelraumfeuerungen mit Holz */
  function schild() {
    var box = document.querySelector('[data-schild]');
    if (!box) return;
    var r = box.querySelector('input');
    function rechnen() {
      var j = Number(r.value), frist = j < 1975 ? '2014' : j < 1985 ? '2017' : j < 1995 ? '2020' : '2024', titel, text;
      if (j < 1950) { titel = 'Ja, wenn er seitdem dort steht'; text = 'Öfen, die nachweislich vor 1950 gebaut oder aufgestellt wurden, sind ausgenommen. Der Nachweis geht zum Schornsteinfeger.'; }
      else if (j < 2010) { titel = 'Nur mit Nachweis'; text = 'Die Frist lief Ende ' + frist + ' ab. Weiter heizen dürfen Sie nur, wenn höchstens 0,15 g Staub und 4 g Kohlenmonoxid je m³ belegt sind, per Hersteller oder Messung.'; }
      else if (j === 2010) { titel = 'Kommt auf den Monat an'; text = 'Ab dem 22. März 2010 aufgestellt: ja. Davor gilt die Frist von Ende 2024, dann brauchen Sie einen Nachweis über Staub und Kohlenmonoxid.'; }
      else { titel = 'Ja'; text = 'Öfen ab diesem Baujahr mussten die neuen Grenzwerte schon beim Kauf einhalten. Lassen Sie Dichtungen und Rohr trotzdem alle paar Jahre prüfen.'; }
      r.style.setProperty('--voll', (j - 1940) / 86 * 100 + '%'); r.setAttribute('aria-valuetext', String(j));
      box.querySelector('[data-jahr]').textContent = j; box.querySelector('[data-staub]').textContent = j > 2014 ? '0,04 g' : j > 2010 ? '0,075 g' : '?'; box.querySelector('[data-co]').textContent = j > 2014 ? '1,25 g' : j > 2010 ? '2,0 g' : '?';
      box.querySelector('[data-urteil]').textContent = titel; box.querySelector('[data-grund]').textContent = text;
      box.querySelector('[data-j-link]').dataset.setze = 'Nachricht=Mein Ofen hat das Baujahr ' + j + '. Darf er noch brennen?';
    }
    r.addEventListener('input', rechnen); rechnen();
  }

  /* Ofengröße: Watt je m² nach Dämmung, 1 kg trockenes Holz bringt im Ofen etwa 3,2 kWh */
  function groesse() {
    var box = document.querySelector('[data-groesse]');
    if (!box) return;
    var r = box.querySelector('input'), knoepfe = Array.prototype.slice.call(box.querySelectorAll('[data-watt]')), an = knoepfe[0];
    function rechnen() {
      var qm = Number(r.value), kw = Math.max(2, Math.round(qm * Number(an.dataset.watt) / 500) / 2), kg = kw / 3.2, s = Math.max(1, Math.round(kg / 0.5));
      r.style.setProperty('--voll', (qm - 12) / 78 * 100 + '%'); box.querySelector('[data-qm]').textContent = qm + ' m²'; box.querySelector('[data-kw]').textContent = kw.toLocaleString('de-DE');
      box.querySelector('[data-holz]').textContent = 'Das sind etwa ' + kg.toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' kg trockenes Holz in der Stunde' + (s > 1 ? ', rund ' + s + ' Scheite.' : ', rund ein Scheit.') + (kw < 4 ? ' So kleine Öfen sind selten. Ein Speicherofen verteilt die Wärme über den Tag.' : '');
      var h = ''; for (var i = 0; i < Math.min(8, s); i++) h += '<i></i>'; box.querySelector('[data-scheite]').innerHTML = h;
    }
    r.addEventListener('input', rechnen); knoepfe.forEach(function (k) { k.addEventListener('click', function () { an = k; knoepfe.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); rechnen(); }); }); rechnen();
    var raum = document.querySelector('[data-form]').elements.Raum; r.addEventListener('change', function () { if (raum && !raum.dataset.selbst) raum.value = r.value + ' m², ' + an.textContent; }); if (raum) raum.addEventListener('input', function () { raum.dataset.selbst = '1'; });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  feuer();
  schild();
  groesse();
})();
