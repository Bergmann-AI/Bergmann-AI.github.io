/* =====================================================================
   Bausteine der Makler-Seite (13.12.2026, Bergmann AI)
   Wert-Check, Unterlagen-Liste, Nebenkosten-Rechner, Rendite-Rechner.
   Jeder Baustein schreibt sein Ergebnis in eine Zusatzzeile der Anfrage (input[data-zeile]),
   damit das Büro sieht, was der Besucher schon angegeben hat. Alles bleibt im Browser.
   ===================================================================== */
(function () {
  'use strict';
  var form = document.getElementById('form');
  function zeile(name, wert) {
    var f = form && form.querySelector('[data-zeile="' + name + '"]');
    if (f) f.value = wert || '';
  }
  function gewaehlt(scope, name) {
    var x = scope.querySelector('input[name="' + name + '"]:checked');
    return x ? x.value : '';
  }
  function zahl(text) {
    var n = parseFloat(String(text || '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }
  var ganz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
  var eineStelle = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var zweiStellen = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
  function euro(n) { return ganz.format(Math.round(n)) + ' €'; }

  // ---------------------------------------------------------------- Ansicht in der Anfrage vermerken
  document.addEventListener('adaptiv:weg', function (e) {
    zeile('Ansicht', (e.detail && e.detail.titel) || '');
  });

  // ---------------------------------------------------------------- Wert-Check: fünf Fragen, dann Telefon oder Termin vor Ort
  // Bewusst ohne geschätzten Preis: Eine Zahl ohne Besichtigung wäre nur geraten.
  (function () {
    var check = document.querySelector('[data-wert-check]');
    if (!check) return;
    var offen = document.querySelector('[data-wert-offen]');
    var fertig = document.querySelector('[data-wert-fertig]');
    var liste = document.querySelector('[data-wert-liste]');
    var felder = [
      { titel: 'Objekt', wert: function () { return gewaehlt(check, 'objektart'); } },
      { titel: 'Wohnfläche', feld: 'wohnflaeche', einheit: ' m²' },
      { titel: 'Grundstück', feld: 'grundstueck', einheit: ' m²' },
      { titel: 'Baujahr', feld: 'baujahr', einheit: '' },
      { titel: 'Zustand', wert: function () { return gewaehlt(check, 'zustand'); } },
      { titel: 'Lage', wert: function () { var i = check.querySelector('[name="ort"]'); return i ? i.value.trim() : ''; } },
      { titel: 'Anlass', wert: function () { return gewaehlt(check, 'anlass'); } }
    ];
    function sichtbar(el) { return !el.closest('.aus'); }
    function zeigen() {
      var art = gewaehlt(check, 'objektart');
      // Felder, die zur Objektart nicht passen, ausblenden (Grundstück hat keine Wohnfläche, Wohnung kein eigenes Grundstück)
      check.querySelectorAll('[data-ohne]').forEach(function (el) { el.classList.toggle('aus', el.getAttribute('data-ohne') === art); });
      if (!art) { offen.hidden = false; fertig.hidden = true; zeile('Wert-Check', ''); return; }
      var paare = [];
      felder.forEach(function (f) {
        var w = '';
        if (f.feld) {
          var i = check.querySelector('[name="' + f.feld + '"]');
          if (i && sichtbar(i) && i.value.trim() !== '') w = (f.feld === 'baujahr' ? i.value.trim() : ganz.format(zahl(i.value))) + f.einheit;
        } else {
          w = f.wert();
          if (f.titel === 'Zustand' && !sichtbar(check.querySelector('[name="zustand"]'))) w = '';
        }
        if (w) paare.push([f.titel, w]);
      });
      liste.textContent = '';
      paare.forEach(function (p) {
        var li = document.createElement('li');
        var a = document.createElement('span'), b = document.createElement('span');
        a.textContent = p[0]; b.textContent = p[1];
        li.appendChild(a); li.appendChild(b);
        liste.appendChild(li);
      });
      offen.hidden = true;
      fertig.hidden = false;
      zeile('Wert-Check', paare.map(function (p) { return p[0] + ' ' + p[1]; }).join(', '));
    }
    check.addEventListener('change', zeigen);
    check.addEventListener('input', zeigen);
    check.addEventListener('submit', function (e) { e.preventDefault(); });
    // Telefon oder Termin vor Ort: Wunsch vermerken, Anliegen und Ort im Kontaktformular vorbelegen
    document.querySelectorAll('[data-wert-weg]').forEach(function (a) {
      a.addEventListener('click', function () {
        zeile('Wunsch', a.getAttribute('data-wert-weg'));
        if (window.vorlage) window.vorlage.anliegen('Wert erfahren');
        var ort = check.querySelector('[name="ort"]'), ziel = document.getElementById('f-ort');
        if (ort && ziel && !ziel.value && ort.value.trim()) ziel.value = ort.value.trim();
      });
    });
    zeigen();
  })();

  // ---------------------------------------------------------------- Unterlagen-Liste zum Abhaken (bleibt für diesen Besuch gespeichert)
  (function () {
    var liste = document.querySelector('[data-unterlagen]');
    if (!liste) return;
    var boxen = Array.prototype.slice.call(liste.querySelectorAll('input[type="checkbox"]'));
    var zahlEl = document.querySelector('[data-unterlagen-zahl]');
    var balken = document.querySelector('[data-unterlagen-balken]');
    var SPEICHER = 'makler-unterlagen';
    function name(b) { var s = b.closest('label').querySelector('strong'); return s ? s.textContent.trim() : b.value; }
    function stand() {
      var an = boxen.filter(function (b) { return b.checked; });
      zahlEl.textContent = an.length + ' von ' + boxen.length;
      balken.style.width = (an.length / boxen.length * 100) + '%';
      var fehlt = boxen.filter(function (b) { return !b.checked; }).map(name);
      zeile('Unterlagen', an.length ? an.length + ' von ' + boxen.length + ' bereit' + (fehlt.length ? '; fehlt noch: ' + fehlt.join(', ') : '') : '');
      try { sessionStorage.setItem(SPEICHER, boxen.map(function (b) { return b.checked ? 1 : 0; }).join('')); } catch (e) {}
    }
    try {
      var alt = sessionStorage.getItem(SPEICHER) || '';
      boxen.forEach(function (b, i) { if (alt.charAt(i) === '1') b.checked = true; });
    } catch (e) {}
    liste.addEventListener('change', stand);
    stand();
    var drucken = document.querySelector('[data-drucken]');
    if (drucken) {
      drucken.addEventListener('click', function () {
        document.documentElement.classList.add('druck-liste');
        window.print();
      });
      window.addEventListener('afterprint', function () { document.documentElement.classList.remove('druck-liste'); });
    }
  })();

  // ---------------------------------------------------------------- Nebenkosten-Rechner
  // Sätze aus data-nebenkosten am Abschnitt. "provision": null heißt: Feld leer, der Besucher trägt den Satz aus dem Exposé ein.
  (function () {
    var abschnitt = document.querySelector('[data-nebenkosten]');
    var f = document.querySelector('[data-nebenkosten-form]');
    if (!abschnitt || !f) return;
    var satz = { grunderwerbsteuer: 6.5, notar: 1.5, grundbuch: 0.5, provision: null };
    try { var s = JSON.parse(abschnitt.getAttribute('data-nebenkosten')); for (var k in s) satz[k] = s[k]; } catch (e) {}
    var preisEl = document.getElementById('n-preis');
    var provEl = document.getElementById('n-provision');
    if (satz.provision != null && provEl && !provEl.value) provEl.value = String(satz.provision);
    function setze(n, text) { var el = abschnitt.querySelector('[data-n="' + n + '"]'); if (el) el.textContent = text; }
    function rechnen() {
      var preis = Math.max(0, zahl(preisEl.value));
      var prov = Math.min(10, Math.max(0, zahl(provEl.value)));
      var steuer = preis * satz.grunderwerbsteuer / 100;
      var notar = preis * (satz.notar + satz.grundbuch) / 100;
      var provision = preis * prov / 100;
      var summe = steuer + notar + provision;
      setze('steuer', euro(steuer));
      setze('notar', euro(notar));
      setze('prov-satz', prov ? zweiStellen.format(prov) + ' % laut Exposé' : 'nicht eingetragen');
      setze('provision', euro(provision));
      setze('summe', euro(summe));
      setze('gesamt', euro(preis + summe));
    }
    f.addEventListener('input', rechnen);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    rechnen();
  })();

  // ---------------------------------------------------------------- Rendite-Rechner (Kapitalanlage)
  // Bruttomietrendite = Jahreskaltmiete / Kaufpreis × 100. Kaufpreisfaktor = Kaufpreis / Jahreskaltmiete.
  (function () {
    var f = document.querySelector('[data-rendite-form]');
    if (!f) return;
    var karte = f.closest('.rechner__karte') || document;
    var preisEl = document.getElementById('r-preis');
    var mieteEl = document.getElementById('r-miete');
    function setze(n, text) { var el = karte.querySelector('[data-r="' + n + '"]'); if (el) el.textContent = text; }
    function rechnen() {
      var preis = Math.max(0, zahl(preisEl.value));
      var jahr = Math.max(0, zahl(mieteEl.value)) * 12;
      setze('rendite', preis && jahr ? eineStelle.format(jahr / preis * 100) + ' %' : '–');
      setze('faktor', preis && jahr ? eineStelle.format(preis / jahr) : '–');
      setze('jahresmiete', euro(jahr) + ' Kaltmiete im Jahr');
    }
    f.addEventListener('input', rechnen);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    rechnen();
  })();
})();
