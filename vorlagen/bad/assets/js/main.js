/* Vorlage "Bad und Heizung" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Badplaner.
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
  var ZEITEN = [null, [7, 16.5], [7, 16.5], [7, 16.5], [7, 16.5], [7, 13], null];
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

  /* Badplaner: zeichnet einen groben Grundriss. Maße der Möbel in Zentimetern (Breite an der Wand, Tiefe). */
  var MOEBEL = { Dusche: [90, 90], Wanne: [170, 75], WC: [40, 60], Waschtisch: [60, 48], Doppelwaschtisch: [120, 48], Waschmaschine: [60, 62] };
  function planer() {
    var box = document.querySelector('[data-planer]');
    if (!box) return;
    var svg = box.querySelector('[data-plan]'), rb = box.querySelector('[data-breite]'), rl = box.querySelector('[data-laenge]');
    function formen(n, w, h) {
      if (n === 'Dusche') return '<rect class="m" width="' + w + '" height="' + h + '"/><path class="d" d="M0 0L' + w + ' ' + h + 'M' + w + ' 0L0 ' + h + '"/>';
      if (n === 'Wanne') return '<rect class="m" width="' + w + '" height="' + h + '"/><rect class="d" x="7" y="7" width="' + (w - 14) + '" height="' + (h - 14) + '" rx="24"/>';
      if (n === 'WC') return '<rect class="m" width="' + (w > h ? 16 : w) + '" height="' + (w > h ? h : 16) + '"/>' + (w > h ? '<ellipse class="m" cx="38" cy="' + h / 2 + '" rx="22" ry="17"/>' : '<ellipse class="m" cx="' + w / 2 + '" cy="38" rx="17" ry="22"/>');
      if (n === 'Waschmaschine') return '<rect class="m" width="' + w + '" height="' + h + '"/><circle class="d" cx="' + w / 2 + '" cy="' + h / 2 + '" r="18"/>';
      var zwei = Math.max(w, h) > 100, s = '<rect class="m" width="' + w + '" height="' + h + '"/>';
      (zwei ? [0.27, 0.73] : [0.5]).forEach(function (t) { s += h > w ? '<ellipse class="d" cx="' + w / 2 + '" cy="' + h * t + '" rx="15" ry="20"/>' : '<ellipse class="d" cx="' + w * t + '" cy="' + h / 2 + '" rx="20" ry="15"/>'; });
      return s;
    }
    function zeichnen() {
      var B = Number(rb.value), L = Number(rl.value), an = Array.prototype.map.call(box.querySelectorAll('.chips input:checked'), function (x) { return x.value; });
      var teile = [], eng = false, oben = 0, x = 0;
      /* Rückwand: Wanne und Dusche nebeneinander, sonst geht die Dusche an die linke Wand */
      var links = [], rechts = [];
      if (an.indexOf('Wanne') > -1) { if (B >= 170) { teile.push(['Wanne', 0, 0, 170, 75]); x = 170; oben = 75; } else links.push(['Wanne', 75, 170]); }
      if (an.indexOf('Dusche') > -1) { if (B - x >= 90) { teile.push(['Dusche', B - 90, 0, 90, 90]); oben = Math.max(oben, 90); } else links.push(['Dusche', 90, 90]); }
      var wt = an.indexOf('Doppelwaschtisch') > -1 ? 'Doppelwaschtisch' : 'Waschtisch';
      rechts.push([wt, MOEBEL[wt][1], MOEBEL[wt][0]]);
      links.push(['WC', 60, 40]);
      if (an.indexOf('Waschmaschine') > -1) links.push(['Waschmaschine', 62, 60]);
      var yl = oben + 15, yr = oben + 25, tl = 0, tr = 0;
      links.forEach(function (m) { teile.push([m[0], 0, yl, m[1], m[2]]); yl += m[2] + 20; tl = Math.max(tl, m[1]); });
      rechts.forEach(function (m) { teile.push([m[0], B - m[1], yr, m[1], m[2]]); yr += m[2] + 20; tr = Math.max(tr, m[1]); });
      var gang = B - tl - tr, passt = yl - 20 <= L && yr - 20 <= L && gang >= 45;
      eng = passt && (gang < 70 || yl > L - 10 || yr - 20 > L - 85);
      var f = Math.min(440 / B, 470 / L), ox = (520 - B * f) / 2 + 10, oy = 40;
      var s = '<g transform="translate(' + ox + ' ' + oy + ') scale(' + f + ')"><rect class="raum" width="' + B + '" height="' + L + '"/>';
      teile.forEach(function (t) { var raus = t[2] + t[4] > L; s += '<g transform="translate(' + t[1] + ' ' + t[2] + ')" class="' + (raus ? 'raus' : '') + '">' + formen(t[0], t[3], t[4]) + '</g>'; });
      s += '<path class="tuer" d="M' + (B - 85) + ' ' + L + 'v-80a80 80 0 0 1 80 80"/></g>';
      s += '<text x="' + (ox + B * f / 2) + '" y="26" text-anchor="middle">' + B + ' cm</text><text x="' + (ox - 14) + '" y="' + (oy + L * f / 2) + '" text-anchor="middle" transform="rotate(-90 ' + (ox - 14) + ' ' + (oy + L * f / 2) + ')">' + L + ' cm</text>';
      svg.innerHTML = s;
      box.querySelector('[data-b]').textContent = B + ' cm'; box.querySelector('[data-l]').textContent = L + ' cm';
      var u = box.querySelector('[data-urteil]'), qm = (B * L / 1e4).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' m²';
      u.textContent = qm + ': ' + (!passt ? 'So wird es nichts. Eine Idee weniger, oder wir versetzen eine Wand.' : eng ? 'Das geht, wird aber eng. Schmalere Möbel oder eine Schiebetür helfen.' : 'Das passt gut.');
      u.classList.toggle('ist-voll', !passt);
      box.querySelector('[data-p-link]').dataset.setze = 'Anliegen=Neues Bad|Nachricht=Bad ' + B + ' × ' + L + ' cm, gewünscht: ' + (an.join(', ') || 'noch offen');
    }
    box.addEventListener('input', zeichnen);
    zeichnen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  planer();
})();
