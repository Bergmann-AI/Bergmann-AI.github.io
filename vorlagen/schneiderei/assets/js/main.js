/* Vorlage "Änderungsschneiderei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, gestickter Name.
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
  var ZEITEN = [null, [9, 18], [9, 18], [9, 13], [9, 18], [9, 18], [9, 13]];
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

  /* Sticken: Einlinien-Schrift „EMS Allure“ (Sheldon B. Michaels nach „Allura“ von Rob Leuschke, SIL Open Font License).
     Jeder Buchstabe: [Breite, [Linienzuege]]. Die Linien werden in Stiche zerlegt und einzeln gemalt. */
  var STICH = {" ":[378,[]],"!":[359,[[444,665,403,592,295,362,232,214],[204,63,182,41]]],"&":[828,[[602,658,573,646,542,595,526,561,526,520],[548,621,510,662,457,690,359,680,280,652,249,567,274,488,321,410,387,340,274,328,164,315,66,239,25,145,57,60,120,3,224,-16,343,-3,450,25,539,72,598,142,636,214,646,280,639,321,621,375],[728,491,728,463,696,428,570,350,472,309,384,265,340,192,343,154,372,110]]],"'":[173,[[98,551,79,400]]],",":[211,[[104,57,123,22,101,-9,28,-117]]],"-":[444,[[161,236,387,243]]],".":[224,[[145,63,129,38]]],"0":[662,[[466,583,432,608,343,611,293,589,189,520,132,463,85,387,47,265,41,164,82,63,151,16,230,-6,318,9,422,63,520,161,576,268,608,384,608,479,583,558,532,608,479,649,425,665,350,668]]],"1":[378,[[170,450,261,523,315,589,356,646,384,646,287,428,192,211,154,101,145,38],[6,9,69,32,132,32,205,38,284,35]]],"2":[702,[[198,491,195,501,195,536,287,602,372,630,472,643,573,621,621,586,649,510,617,432,539,346,435,265,350,205,261,148,198,113,170,98,123,66,104,47,57,16,57,47,82,82,120,94,186,91,255,66,299,38,403,-3,513,-6,570,19,617,57,630,85]]],"3":[665,[[239,498,255,567,321,617,406,639,479,643,558,624,605,564,608,498,589,460,545,422,510,394,438,378,362,365,312,346,299,356,293,384,369,378,482,356,536,337,567,290,576,208,554,145,495,79,428,32,353,0,220,-19,148,-9,104,19,76,72,85,110,101,132]]],"4":[558,[[243,-6,268,94,321,249,419,463,504,636,372,526,239,422,104,340,38,284,-3,224,50,252,88,268,183,268,261,265,334,249,410,249,491,280,529,306,554,337]]],"5":[643,[[318,608,220,460,164,362,220,397,312,428,387,432,460,416,523,378,548,321,548,255,523,183,457,101,378,50,284,13,192,-3,117,-3,50,9,3,32,-25,79,-35,129,-16,154],[280,614,422,624,570,630,652,624]]],"6":[602,[[551,507,554,576,523,624,450,636,337,614,214,520,145,432,88,312,60,186,69,98,120,32,195,6,274,6,334,35,406,91,454,154,479,252,463,324,406,365,337,372,271,359,227,321]]],"7":[501,[[110,507,148,592,208,630,318,636,447,621,523,617,576,611,617,633,435,438,293,261,189,139,126,32,113,25]]],"8":[592,[[384,662,268,611,195,536,202,460,227,406,293,375,359,375,435,350,482,280,479,195,444,145,343,76,255,25,173,16,94,22,38,54,25,132,69,214,170,290,422,428,501,469,554,513,573,589,548,643,491,668,384,662]]],"9":[605,[[369,328,318,293,243,284,164,309,126,359,126,454,170,551,239,611,299,643,403,658,485,630,539,558,551,482,529,369,498,284,435,183,359,110,284,50,227,22,158,9,104,9,47,54,35,88,38,158]]],"A":[1062,[[-9,41,9,-16,66,-57,154,-66,274,-25,406,79,529,205,662,359,737,463,813,558,882,636,939,699,958,706,876,570,797,346,753,189,750,98,775,19,819,3,910,54,986,126,1030,180],[129,161,132,246,167,302,249,331,324,334,441,312,513,296,652,280,813,261,901,261,929,274,958,293]]],"B":[860,[[94,328,22,369,3,419,25,510,117,583,328,680,548,712,696,709,781,677,819,627,816,561,788,520,737,479,598,435,529,425,469,416,428,410,542,324,633,246,668,158,652,72,605,13,532,-38,438,-44,375,-44,318,-25,290,32,277,82,208,32,161,0,148,25,186,148,324,406,372,510,419,561,479,573,517,570]]],"C":[690,[[296,362,403,372,526,441,617,526,658,608,639,680,564,712,375,662,249,576,110,419,41,280,13,132,60,25,189,-32,346,-16,476,35,595,113,668,189]]],"D":[1033,[[652,554,545,507,472,403,454,334,387,186,350,107,302,9,265,-44,236,-38,205,32,202,113,214,208,233,145,375,35,510,-9,728,25,863,113,976,220,1033,372,1021,532,951,627,828,680,608,706,413,671,261,614,154,548,94,460,85,384,126,321,189,293]]],"E":[850,[[662,580,668,504,589,662,501,718,400,706,324,621,328,526,365,428,406,372,444,321,504,306,507,337,466,350,359,346,180,321,41,217,-3,107,44,9,170,-50,318,-47,498,-22,643,38,756,113,803,180,810,205,806,252]]],"F":[624,[[517,576,435,551,369,479,331,384,277,296,217,170,164,76,158,25,176,0,224,9,252,47,268,66],[72,372,25,403,-6,476,44,589,145,652,346,690,513,674,630,658,709,658,791,655,828,677,813,680,740,605,718,554,721,507],[230,309,195,287,570,331]]],"G":[951,[[825,639,781,696,731,718,621,718,454,677,328,608,208,517,135,419,88,337,66,246,79,161,126,94,214,44,324,32,472,72,580,142,699,233,753,284,775,312,835,353,854,372,822,362,769,271,677,-41,573,-208,466,-353,365,-406,271,-413,227,-375,227,-302,265,-220,365,-117,495,-32,608,28,731,69,762,76,847,91]]],"H":[939,[[290,539,302,539,400,592,447,652,482,699,444,589],[444,589,324,255,211,57,110,-72,6,-126,-50,-126,-123,-94,-129,-72],[939,680,854,643,810,567,759,447,712,337,665,211,633,107,643,41,671,9,728,6,794,57,869,132,907,183],[41,198,32,293,82,353,236,372,315,359,441,343,614,306,759,290,832,306,850,321]]],"I":[548,[[501,693,410,413,334,224,280,126,220,50,167,28,98,19,9,25,-6,50,22,72,66,41,117,32,447,38],[233,450,176,523,202,602,277,665,394,684,523,677,598,674,665,649]]],"J":[687,[[643,715,614,687,567,586,501,400,428,202,328,41,258,-35,145,-94,54,-72,28,9,82,110,214,243,309,302,428,356,529,384,624,403],[268,438,217,476,211,567,265,633,397,674,523,684,636,668,684,646]]],"K":[759,[[132,532,255,592,334,699,208,359,154,208,110,132,41,32,-25,-50,-126,-120,-211,-129,-258,-113,-293,-57],[756,699,564,583,381,435,236,293,145,180],[296,403,350,189,435,41,529,-9,595,3,624,50,611,72,595,98]]],"L":[617,[[230,126,239,126,425,202,589,337,687,510,702,624],[709,624,671,702,605,721,498,680,410,567,346,369,249,88,214,-6,176,-69,145,-107,126,-120],[123,82,6,50,19,82,135,41,302,-76,435,-151,583,-211,750,-202,819,-151,838,-120,841,-57]]],"M":[1351,[[224,536,302,570,343,605,378,646,406,693,428,699,365,529,287,315,205,148,129,19,63,-41,0,-60,-38,-16,-19,47,94,186,249,356,447,542,570,614,649,633,721,605,756,513,740,315,721,189,687,76,712,82,784,198,961,463,1036,570,1106,621,1156,614,1175,589,1188,539,1150,428,1112,350,1068,255,1046,180,1046,101,1084,22,1181,38,1285,129,1320,183]]],"N":[932,[[-230,-38,-211,-91,-154,-126,-66,-107,38,-35,129,107,214,271,274,432,321,561,350,658,359,328,381,189,447,35,507,-19,573,-35,643,0,731,129,788,274,825,472,832,589,819,646,797,709,844,643,873,605,898,586,926,570],[158,513,170,517,258,558,293,595,328,658],[158,513,170,517,258,558,293,595,328,658]]],"O":[850,[[38,328,38,334,88,491,186,598,334,680,444,715,551,712,652,696,737,627,778,526,791,454,775,324,728,198,636,79,542,0,447,-44,290,-54,180,0,117,129,129,296,183,400,268,501,353,545,419,576,460,576,504,570]]],"P":[639,[[504,576,441,561,387,526,346,479,331,416,306,362,246,265,198,173,170,98,161,63,154,32,170,0,205,13,243,57],[101,359,41,394,22,463,44,545,132,611,230,658,324,687,450,702,624,693,740,649,803,595,810,523,775,441,718,378,639,340,504,296,375,274,299,261,214,271]]],"Q":[800,[[699,715,775,680,816,608,813,463,759,287,646,123,532,35,447,-3,337,-25,211,-3,113,54,54,167,50,353,117,513,214,614,296,668,384,715,479,740,573,724,646,677,684,595,687,469,668,356,598,239,513,151,438,104,384,85,274,47,230,63,236,85,296,79,397,32,498,-38,605,-107,734,-183,898,-214],[895,-214,1036,-189,1080,-132,1084,-104,1080,-38]]],"R":[639,[[498,573,419,564,356,501,340,438,293,334,208,198,154,85,142,35,161,3,198,19,220,38,227,44],[82,369,28,419,22,495,54,561,161,636,274,671,406,696,558,693,671,680,772,617,813,536,788,447,677,365,554,321,432,284,334,280,202,293,198,315,312,230,381,117,498,-22,627,-117,762,-176,882,-176,945,-139,970,-101,976,-66]]],"S":[706,[[693,580,721,621,721,668,665,709,520,690,350,636,268,558,265,485,362,438,517,391,617,337,658,277,652,224,617,170,523,98,372,35,167,-6,63,9,28,47,19,129,54,202,117,255,189,293,293,324]]],"T":[554,[[57,378,9,425,-3,501,38,592,113,646,198,677,287,690,466,687,639,665,806,662,860,674,825,690,743,580,734,539,728,485,743,463],[529,570,450,539,391,476,324,353,239,205,180,66,180,25,198,0,230,22,268,63]]],"U":[671,[[9,476,19,482,104,520,167,570,233,630,249,662,280,662,208,558,104,331,54,220,35,117,57,32,129,9,224,41,343,123,504,277,621,419,702,548,743,646,737,709,696,731,646,712,595,684,548,602,513,498,479,359,444,186,422,47,425,-57,441,-139,463,-180,498,-195,529,-198,558,-183]]],"V":[737,[[54,454,0,529,25,611,72,646,189,668,302,677,391,677,447,655,469,649],[331,718,337,586,299,482,258,410,211,290,164,167,142,82,145,-9,186,-38,277,-38,400,32,532,154,677,343,784,507,844,598,895,662,939,696,983,724,1002,724]]],"W":[1206,[[69,444,35,476,9,545,47,614,145,662,265,680,391,677,460,665,488,652],[416,709,387,592,328,501,220,353,135,217,91,145,54,66,41,6,47,-38,63,-57,98,-66,148,-60,233,-28,328,28,394,85,495,167,586,268,684,394,712,469,721,529,712,586,677,570,665,507,668,416,662,299,687,176,731,91,788,41,876,3,939,13,986,32,1052,126,1096,224,1118,324,1128,387,1115,517,1084,598,1017,649,945,668,898,662,876,643]]],"X":[806,[[66,457,16,491,3,554,25,621,104,665,195,687,268,696,378,684,441,674,469,665,485,662],[419,699,397,561,410,410,432,284,488,148,558,54,621,16,702,50,775,113,816,158],[778,696,696,583,570,419,469,287,350,173,243,63,135,-16,32,-88,-101,-132,-192,-120,-246,-101,-268,-60,-271,-41]]],"Y":[627,[[28,482,35,485,120,523,195,583,252,646,277,665,287,668,230,554,142,394,69,230,57,154,50,76,85,16,158,16,233,54,334,145,403,220,463,306,542,416,595,510,621,586,662,649,715,674,759,680,684,633,633,576,583,400,526,205,457,-6,406,-113,346,-211,296,-284,233,-346,148,-400,69,-413,32,-400,3,-350,6,-296,38,-233,107,-151,205,-60,331,9,416,41,570,91,598,91]]],"Z":[627,[[145,554,135,611,180,662,255,693,381,699,501,690,595,674,674,649,734,633,788,649,822,668,835,702,803,709,759,684,721,646,595,539,457,400,362,290,302,224,227,148,164,104,107,63,57,38,19,28,0,54,16,72,63,54,145,22,243,-50,378,-135,513,-205,671,-205,747,-167,781,-98,775,-69,769,-41],[239,340,236,321,621,340]]],"a":[526,[[495,183,457,132,406,79,331,32,271,19,243,63,255,142,296,274,277,243,176,145,69,57,-19,19,-63,66,-57,154,35,261,148,331,230,356,312,356,324,343]]],"b":[416,[[-32,183,47,252,132,328,233,406,312,476,394,583,416,674,372,721,284,680,195,564,98,359,38,202,28,72,38,54,50,145,132,243,249,315,334,334,365,296,369,252,328,183,287,120,189,41,135,19,-13,-9]]],"c":[346,[[243,306,239,350,198,365,101,328,-16,208,-47,170,-72,110,-66,66,-47,25,57,16,186,57,268,123,315,183]]],"d":[381,[[328,312,302,356,258,369,151,334,47,265,-38,176,-63,107,-57,50,13,16,79,63,176,148,277,252,387,334,532,457,668,592,693,668,690,709,639,721,561,684,510,633,441,523,387,425,293,217,246,66,233,-44,258,-98,302,-113,340,-101]]],"e":[346,[[66,170,148,211,217,249,252,306,239,350,180,356,63,287,16,252,-35,192,-66,139,-72,88,-50,44,32,9,170,44,214,82,277,135,315,183]]],"f":[334,[[-110,-365,-60,-321,9,-94,104,154,198,369,277,517,328,617,419,696,466,718,523,696,507,598,406,444,290,321,220,261,173,220,117,192,25,183,28,208,208,205,306,217]]],"g":[469,[[306,350,195,353,69,287,-16,205,-57,164,-79,110,-60,57,-19,19,91,69,176,158,265,252,287,274,318,274,164,-85,35,-331,-22,-381,-72,-410,-117,-416,-167,-381,-148,-280,-79,-220,22,-132,85,-88,258,22,369,110,438,183]]],"h":[561,[[-32,183,113,315,343,482,447,605,469,702,394,718,324,662,255,586,180,457,101,309,13,32,110,148,192,252,287,315,328,334,350,312,340,261,290,183,261,76,284,19,350,19,413,63,482,129,529,183]]],"i":[249,[[-32,183,38,236,60,328,-38,85,-19,22,54,6,132,69,183,129,217,183],[123,476,94,438]]],"j":[258,[[-32,183,66,287,104,312,113,299,-82,-145,-173,-309,-243,-391,-306,-416,-365,-406,-387,-353,-359,-287,-252,-183,-69,-60,57,32,151,107,227,183],[205,482,167,444,186,428]]],"k":[356,[[-32,183,32,252,98,337],[72,356,158,356,271,428,381,542,438,627,450,696,406,728,318,696,249,617,183,498,126,394,19,139,-19,13,25,54,113,173,214,284,290,343,340,346],[139,249,186,44,258,-85,362,-148,428,-148,457,-120,460,-101,457,-66]]],"l":[261,[[-25,176,91,265,239,428,346,589,394,662,381,709,312,718,243,674,148,532,41,340,-28,198,-50,85,-22,25,44,19,120,54,195,132,230,183]]],"m":[687,[[-32,183,47,255,76,321,-35,28,38,104,167,252,233,309,280,337,302,340,309,312,296,274,208,107,318,195,403,261,491,293,447,230,400,94,413,38,472,19,561,69,655,183]]],"n":[580,[[148,328,41,25,183,186,271,280,334,318,381,337,394,312,331,195,290,101,293,47,328,16,387,25,450,69,513,132,548,183]]],"o":[391,[[195,337,142,365,66,315,-6,233,-41,161,-57,76,13,9,101,41,183,110,230,208,239,246,239,284,220,284],[167,158,183,101,214,72,255,76,296,110,359,183]]],"p":[356,[[25,359,-72,57,-176,-192,-227,-350,-255,-369,-91,38,-44,13,85,63,208,135,258,227,268,299,227,346,139,321,72,274,16,198,-25,148,-91,32]]],"q":[542,[[324,334,224,359,88,293,-35,180,-60,120,-54,69,-32,28,35,25,120,76,186,154,315,284,422,416,372,406,255,91,139,-205,129,-350,161,-403,246,-403,280,-356,293,-249,280,-110,246,35,321,28,413,79,476,135,507,183]]],"r":[369,[[-32,183,35,287,154,463,47,391,47,365,60,356,258,353,145,214,82,101,98,22,186,28,296,132,337,183]]],"s":[302,[[-32,183,9,217,35,261,66,328,117,394,249,447,293,454,343,444,350,413,343,381,328,365],[54,274,72,233,161,183,198,135,195,88,151,35,79,-6,32,-28,-25,-32,-35,-19,-35,16,-16,35]]],"t":[290,[[-32,183,19,224,54,261,110,337,183,457,217,510,183,517,9,151,-6,66,19,22,98,28,192,110,258,183],[54,346,258,356]]],"u":[495,[[47,309,-19,217,-54,123,-57,57,-9,28,79,54,145,139,227,239,293,353,324,343,214,164,205,98,202,54,255,22,321,41,413,120,463,183]]],"v":[321,[[-32,183,57,274,72,312,69,337,35,356,0,356],[41,334,28,170,0,85,0,9,126,186,224,299,318,381,403,432,447,419]]],"w":[554,[[69,346,-13,227,-57,120,-63,69,-50,32,-3,19,57,41,120,113,195,227,236,290,265,287,205,176,195,85,224,32,280,16,391,82,501,205,551,312,551,369,529,422,476,435]]],"x":[488,[[-32,183,60,306,126,321,142,277,158,202,180,117,202,41,271,13,340,41,397,101,457,183],[400,346,362,343,227,236,110,135,-3,6,-82,-101,-98,-132,-117,-183]]],"y":[488,[[88,312,3,233,-32,186,-47,132,-54,85,-38,47,13,32,69,47,176,151,280,277,334,334,369,331,274,139,183,-98,107,-230,28,-346,-28,-397,-135,-394,-167,-346,-123,-252,-16,-167,123,-66,265,9,406,123,457,183]]],"z":[551,[[35,202,85,277,145,331,214,340,302,315,384,296,447,318,457,340,432,356,397,334,340,280,126,85,60,22,3,9,-13,38,19,66,66,66,117,41,220,-16,315,-19,384,28,469,117,520,183]]],"²":[351,[[257,876,255,880,255,898,301,931,343,945,394,951,444,940,468,923,482,885,466,846,427,803,375,762,332,732,288,704,257,687,243,679,219,663,209,654,186,638,186,654,198,671,217,677,250,676,285,663,307,649,359,628,414,627,443,639,466,658,472,673]]],"³":[332,[[277,879,285,914,318,939,361,950,397,951,436,942,460,912,461,879,452,860,430,841,413,827,376,819,339,813,313,803,307,808,304,822,342,819,398,808,425,799,441,775,446,734,435,702,405,669,372,646,334,630,268,621,232,625,209,639,195,666,200,685,208,696]]],"¹":[189,[[243,855,288,891,315,925,335,953,350,953,301,844,254,736,235,680,230,649],[161,635,192,646,224,646,260,649,299,647]]],"¼":[505,[[102,648,157,692,189,731,214,765,231,765,172,635,115,505,93,438,87,401],[4,384,42,397,79,397,123,401,170,399],[639,655,410,356,284,183,183,22],[618,-4,633,57,665,149,724,278,775,382,696,316,616,253,535,204,495,170,471,134,503,151,525,161,582,161,629,159,673,149,718,149,767,168,790,183,805,202]]],"½":[583,[[102,648,157,692,189,731,214,765,231,765,172,635,115,505,93,438,87,401],[4,384,42,397,79,397,123,401,170,399],[639,655,410,356,284,183,183,22],[592,295,590,301,590,321,644,361,696,378,756,386,816,372,845,352,862,306,843,259,796,208,733,159,682,123,629,89,592,68,575,59,546,40,535,28,507,9,507,28,522,49,544,57,584,55,626,40,652,23,714,-2,781,-4,815,11,843,34,850,51]]],"¾":[660,[[144,677,153,718,193,748,244,762,287,764,335,752,363,716,365,677,353,654,327,631,306,614,263,605,217,597,187,586,180,592,176,609,221,605,289,592,321,580,340,552,346,503,333,465,297,425,257,397,212,378,132,367,89,372,62,389,45,421,51,444,60,457],[639,655,410,356,284,183,183,22],[618,-4,633,57,665,149,724,278,775,382,696,316,616,253,535,204,495,170,471,134,503,151,525,161,582,161,629,159,673,149,718,149,767,168,790,183,805,202]]],"Ä":[1062,[[-9,41,9,-16,66,-57,154,-66,274,-25,406,79,529,205,662,359,737,463,813,558,882,636,939,699,958,706,876,570,797,346,753,189,750,98,775,19,819,3,910,54,986,126,1030,180],[129,161,132,246,167,302,249,331,324,334,441,312,513,296,652,280,813,261,901,261,929,274,958,293],[737,889,721,864],[993,924,977,899]]],"Ö":[850,[[38,328,38,334,88,491,186,598,334,680,444,715,551,712,652,696,737,627,778,526,791,454,775,324,728,198,636,79,542,0,447,-44,290,-54,180,0,117,129,129,296,183,400,268,501,353,545,419,576,460,576,504,570],[507,913,491,888],[806,930,790,905]]],"Ü":[671,[[9,476,19,482,104,520,167,570,233,630,249,662,280,662,208,558,104,331,54,220,35,117,57,32,129,9,224,41,343,123,504,277,621,419,702,548,743,646,737,709,696,731,646,712,595,684,548,602,513,498,479,359,444,186,422,47,425,-57,441,-139,463,-180,498,-195,529,-198,558,-183],[454,944,438,919],[690,908,674,883]]],"ä":[526,[[495,183,457,132,406,79,331,32,271,19,243,63,255,142,296,274,277,243,176,145,69,57,-19,19,-63,66,-57,154,35,261,148,331,230,356,312,356,324,343],[239,526,223,501],[508,501,493,476]]],"è":[346,[[66,170,148,211,217,249,252,306,239,350,180,356,63,287,16,252,-35,192,-66,139,-72,88,-50,44,32,9,170,44,214,82,277,135,315,183],[-21,577,108,498]]],"é":[346,[[66,170,148,211,217,249,252,306,239,350,180,356,63,287,16,252,-35,192,-66,139,-72,88,-50,44,32,9,170,44,214,82,277,135,315,183],[274,608,144,529]]],"ê":[346,[[66,170,148,211,217,249,252,306,239,350,180,356,63,287,16,252,-35,192,-66,139,-72,88,-50,44,32,9,170,44,214,82,277,135,315,183],[59,459,168,518,229,457]]],"ñ":[580,[[148,328,41,25,183,186,271,280,334,318,381,337,394,312,331,195,290,101,293,47,328,16,387,25,450,69,513,132,548,183],[143,488,170,515,209,515,267,495,316,476,333,493,345,503]]],"ö":[391,[[195,337,142,365,66,315,-6,233,-41,161,-57,76,13,9,101,41,183,110,230,208,239,246,239,284,220,284],[167,158,183,101,214,72,255,76,296,110,359,183],[149,534,133,508],[470,532,454,507]]],"ü":[495,[[47,309,-19,217,-54,123,-57,57,-9,28,79,54,145,139,227,239,293,353,324,343,214,164,205,98,202,54,255,22,321,41,413,120,463,183],[204,514,189,488],[492,505,476,479]]],"ß":[416,[[76,200,76,200,-35,-59,-5,-13,45,65,44,199,112,379,157,501,230,614,258,678,309,794,403,681,381,567,360,452,58,304,197,358,337,411,519,319,306,84,92,-150,-27,175,-27,175]]],"ç":[346,[[99,28,99,5,99,-3,99,-12,98,-20,96,-33,80,-70,70,-80,59,-93,24,-108,3,-103],[243,306,239,350,198,365,101,328,-16,208,-47,170,-72,110,-66,66,-47,25,57,16,186,57,268,123,315,183]]]};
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
  function sticken() {
    var setTimeout = SP.t, clearTimeout = SP.c, requestAnimationFrame = SP.r;
    var box = document.querySelector('[data-sticken]');
    if (!box) return;
    var cv = box.querySelector('canvas'), x = cv.getContext('2d'), feld = box.querySelector('#name-garn'), rollen = Array.prototype.slice.call(box.querySelectorAll('[data-garn]')), farbe = rollen[0].dataset.garn, lauf = 0, w = 0, ruhig = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ton(f, m) { var n = parseInt(f.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(Math.max(0, Math.min(255, m < 0 ? v * (1 + m) : v + (255 - v) * m))); }).join(',') + ')'; }
    function stiche(text, breit, hoch) {
      var adv = 0, zuege = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; text.split('').forEach(function (b) { var g = STICH[b]; if (!g) return; g[1].forEach(function (l) { var p = []; for (var i = 0; i < l.length; i += 2) { var a = l[i] + adv, c = -l[i + 1]; p.push([a, c]); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, c); y1 = Math.max(y1, c); } zuege.push(p); }); adv += g[0]; }); if (!zuege.length) return null;
      var f = Math.min(breit / (x1 - x0), hoch / (y1 - y0)), L = Math.max(8, f * 36), aus = [];
      zuege.forEach(function (p) { p = p.map(function (q) { return [(q[0] - (x0 + x1) / 2) * f, (q[1] - (y0 + y1) / 2) * f]; }); var pos = p[0], rest = L; for (var i = 1; i < p.length; i++) { var z = p[i], d = Math.hypot(z[0] - pos[0], z[1] - pos[1]); while (d >= rest) { var t = rest / d; pos = [pos[0] + (z[0] - pos[0]) * t, pos[1] + (z[1] - pos[1]) * t]; aus.push([aus.neu || p[0], pos]); aus.neu = pos; d = Math.hypot(z[0] - pos[0], z[1] - pos[1]); rest = L; } rest -= d; pos = z; } if (aus.neu && Math.hypot(pos[0] - aus.neu[0], pos[1] - aus.neu[1]) > L * 0.35) aus.push([aus.neu, pos]); aus.neu = null; });
      return { s: aus, dick: Math.max(4.6, L * 0.6) };
    }
    function stich(s, dick, mx, my) {
      var ax = s[0][0] + mx, ay = s[0][1] + my, bx = s[1][0] + mx, by = s[1][1] + my, l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l, k = dick * 0.42; ax += ux * k; ay += uy * k; bx -= ux * k * 0.7; by -= uy * k * 0.7; x.lineCap = 'round';
      x.strokeStyle = 'rgba(0,0,0,.62)'; x.lineWidth = dick * 1.35; x.beginPath(); x.moveTo(ax + dick * 0.22, ay + dick * 0.42); x.lineTo(bx + dick * 0.22, by + dick * 0.42); x.stroke();
      x.strokeStyle = ton(farbe, -0.34); x.lineWidth = dick; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.strokeStyle = farbe; x.lineWidth = dick * 0.74; x.beginPath(); x.moveTo(ax - dick * 0.07, ay - dick * 0.1); x.lineTo(bx - dick * 0.07, by - dick * 0.1); x.stroke();
      x.lineWidth = Math.max(0.6, dick * 0.13); x.strokeStyle = ton(farbe, -0.42); for (var i = 0.18; i < 0.95; i += 0.26) { var cx = ax + (bx - ax) * i, cy = ay + (by - ay) * i; x.beginPath(); x.moveTo(cx - uy * dick * 0.34 - ux * dick * 0.22, cy + ux * dick * 0.34 - uy * dick * 0.22); x.lineTo(cx + uy * dick * 0.34 + ux * dick * 0.22, cy - ux * dick * 0.34 + uy * dick * 0.22); x.stroke(); }
      x.strokeStyle = ton(farbe, 0.55); x.globalAlpha = 0.75; x.lineWidth = dick * 0.16; x.beginPath(); x.moveTo(ax + uy * dick * 0.16 + ux * dick * 0.2, ay - ux * dick * 0.16 + uy * dick * 0.2); x.lineTo(bx + uy * dick * 0.16 - ux * dick * 0.2, by - ux * dick * 0.16 - uy * dick * 0.2); x.stroke(); x.globalAlpha = 1;
    }
    function los(bewegt) {
      var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), n = ++lauf, a = stiche(feld.value.trim(), r.width * 0.92, r.height * 0.86); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); x.setTransform(d, 0, 0, d, 0, 0); if (!a) return;
      var mx = r.width / 2, my = r.height / 2, i = 0; if (!bewegt || ruhig) { a.s.forEach(function (s) { stich(s, a.dick, mx, my); }); return; }
      var t0 = 0, ms = Math.min(4200, 900 + a.s.length * 14); requestAnimationFrame(function schritt(t) { if (n !== lauf) return; t0 = t0 || t; var bis = Math.min(a.s.length, Math.ceil((t - t0) / ms * a.s.length)); while (i < bis) stich(a.s[i++], a.dick, mx, my); if (i < a.s.length) requestAnimationFrame(schritt); });
    }
    feld.addEventListener('input', function () { clearTimeout(w); w = setTimeout(function () { los(true); }, 260); }); rollen.forEach(function (k) { k.addEventListener('click', function () { farbe = k.dataset.garn; rollen.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); los(true); }); });
    window.addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { los(false); }, 160); }); if (ruhig) los(false); else setTimeout(function () { if (!lauf) los(true); }, 700);
  }

  /* Massband */
  function band() {
    var box = document.querySelector('[data-band]');
    if (!box) return;
    var r = box.querySelector('input'), arten = Array.prototype.slice.call(box.querySelectorAll('[data-preis]')), an = arten[0];
    function los() { var c = Number(r.value), t = String(c).replace('.', ','), jeans = an.textContent === 'Jeans', rat = c < 3 ? 'So wenig? Oft reicht es, den Saum auszubügeln und neu umzulegen.' : c < 11 ? (jeans ? 'Der Originalsaum bleibt. Wir trennen ihn ab und nähen ihn wieder an.' : 'Der Normalfall. Der neue Saum wird blind genäht, man sieht ihn von außen nicht.') : 'Ab 11 cm verschiebt sich die Weite am Bein. Wir stecken das lieber mit Ihnen ab.'; r.style.setProperty('--voll', (c - 1) / 19 * 100 + '%'); r.setAttribute('aria-valuetext', t + ' Zentimeter'); box.querySelector('[data-cm]').textContent = t + ' cm'; box.querySelector('[data-rat]').textContent = rat; box.querySelector('[data-preis-zahl]').textContent = an.dataset.preis + ' €'; box.querySelector('[data-weiter]').dataset.setze = 'Stück=Hose|Nachricht=' + an.textContent + ' ' + t + ' cm kürzen.'; }
    r.addEventListener('input', los); arten.forEach(function (k) { k.addEventListener('click', function () { an = k; arten.forEach(function (z) { z.setAttribute('aria-pressed', String(z === k)); }); los(); }); }); los();
  }

  /* Liste: Summe und laengste Dauer */
  function liste() {
    var box = document.querySelector('[data-korb-box]');
    if (!box) return;
    box.addEventListener('change', function () { var s = 0, t = 0, n = []; Array.prototype.forEach.call(box.querySelectorAll('input:checked'), function (i) { s += Number(i.value); t = Math.max(t, Number(i.dataset.tage)); n.push(i.dataset.name); }); box.querySelector('[data-summe]').textContent = s + ' €'; box.querySelector('[data-dauer]').textContent = n.length ? 'fertig nach etwa ' + t + ' Werktagen' : 'Noch nichts angekreuzt'; box.querySelector('[data-liste]').dataset.setze = 'Nachricht=' + n.join('; ') + (n.length ? '.' : ''); });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  sticken();
  band();
  liste();
})();
