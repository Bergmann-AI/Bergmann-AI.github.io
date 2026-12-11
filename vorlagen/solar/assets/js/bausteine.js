/* =====================================================================
   Bausteine der adaptiven Solar-Seite (NEU 11.12.2026, Bergmann AI)
   Dach-Check, Lohnt-sich-Rechner, Störungs-Assistent, Nachrüst-Auswahl.
   Jeder Baustein schreibt sein Ergebnis in eine Zusatzzeile der Anfrage (input[data-zeile]),
   damit der Betrieb sieht, was der Besucher schon angegeben hat.
   Alles bleibt im Browser. Anfragen gehen vorerst per E-Mail-Programm (mailto), später an n8n.
   ===================================================================== */
(function () {
  'use strict';
  var form = document.getElementById('form');
  function zeile(name, wert) {
    var f = form && form.querySelector('[data-zeile="' + name + '"]');
    if (f) f.value = wert || '';
  }
  function wert(scope, name) {
    var x = scope.querySelector('input[name="' + name + '"]:checked');
    return x ? x.value : '';
  }
  function werte(scope, name) {
    return Array.prototype.map.call(scope.querySelectorAll('input[name="' + name + '"]:checked'), function (x) { return x.value; });
  }
  function interesse(liste) { if (window.vorlage && window.vorlage.interesse) window.vorlage.interesse(liste, true); }
  var zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });

  // ---------------------------------------------------------------- Ansicht in der Anfrage vermerken
  document.addEventListener('adaptiv:weg', function (e) {
    zeile('Ansicht', (e.detail && e.detail.titel) || '');
  });

  // ---------------------------------------------------------------- Dach-Check
  (function () {
    var check = document.querySelector('[data-dach-check]');
    if (!check) return;
    var offen = document.querySelector('[data-check-offen]');
    var fertig = document.querySelector('[data-check-fertig]');
    var paketEl = document.querySelector('[data-check-paket]');
    var warumEl = document.querySelector('[data-check-warum]');
    var hinweiseEl = document.querySelector('[data-check-hinweise]');
    var knopf = document.querySelector('[data-check-anfrage]');
    // Vorschlag aus den Paketen der Seite. Texte nur aus Angaben, die auf der Seite stehen.
    var PAKETE = {
      tag: { name: 'Solar', interesse: 'Photovoltaik', warum: 'Eigener Strom tagsüber. Einen Speicher können Sie später nachrüsten.' },
      abend: { name: 'Solar und Speicher', interesse: 'Photovoltaik,Speicher', warum: 'Der Speicher hebt den Strom vom Tag für den Abend auf.' },
      auto: { name: 'Solar und Speicher mit Wallbox', interesse: 'Photovoltaik,Speicher,Wallbox', warum: 'Die Wallbox lädt Ihr Auto bevorzugt mit Strom vom eigenen Dach.' },
      komplett: { name: 'Komplett', interesse: 'Photovoltaik,Speicher,Wallbox,Wärmepumpe', warum: 'Strom, Auto und Heizung aus einer Planung.' }
    };
    var NAMEN = { dach: { Satteldach: 'Satteldach', Flachdach: 'Flachdach', Pultdach: 'Pultdach', unklar: 'Dachform unklar' },
      richtung: { sued: 'Süden', ostwest: 'Osten und Westen', nord: 'Norden', unklar: 'Ausrichtung unklar' } };
    var fragen = ['dach', 'richtung', 'nutzung'];

    function zeigen() {
      var a = {};
      fragen.forEach(function (n) { a[n] = wert(check, n); });
      var fehlen = fragen.filter(function (n) { return !a[n]; }).length;
      if (fehlen) {
        offen.textContent = fehlen === 1 ? 'Noch eine Frage.' : (fehlen === 2 ? 'Noch zwei Fragen.' : 'Noch drei Fragen.');
        offen.hidden = false;
        fertig.hidden = true;
        return;
      }
      var p = PAKETE[a.nutzung];
      paketEl.textContent = p.name;
      warumEl.textContent = p.warum;
      var h = [];
      if (a.richtung === 'nord') h.push('Eine Nordseite bringt weniger Ertrag. Ob sich Module dort lohnen, prüfen wir vor dem Angebot mit Ihnen.');
      if (a.richtung === 'ostwest') h.push('Mit Osten und Westen verteilt sich der Strom gut über den Tag.');
      if (a.dach === 'Flachdach') h.push('Auf dem Flachdach stehen die Module auf einem Gestell.');
      if (a.dach === 'unklar' || a.richtung === 'unklar') h.push('Kein Problem: Dach und Ausrichtung sehen wir uns beim Termin an.');
      h.push('Wie viele Module es werden, rechnen wir mit Ihrem Verbrauch aus.');
      hinweiseEl.textContent = '';
      h.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; hinweiseEl.appendChild(li); });
      knopf.setAttribute('data-interesse', p.interesse);   // main.js kreuzt beim Klick die Ausstattung an
      offen.hidden = true;
      fertig.hidden = false;
      zeile('Dach-Check', [NAMEN.dach[a.dach], NAMEN.richtung[a.richtung], 'Vorschlag ' + p.name].join(', '));
    }
    check.addEventListener('change', zeigen);
    check.addEventListener('submit', function (e) { e.preventDefault(); });
  })();

  // ---------------------------------------------------------------- Lohnt-sich-Rechner
  (function () {
    var box = document.querySelector('[data-rechner]');
    if (!box) return;
    var p = {};
    try { p = JSON.parse(box.getAttribute('data-rechner')); } catch (e) { console.error('data-rechner: kein gültiges JSON'); return; }
    var verbrauch = box.querySelector('#r-verbrauch');
    var preis = box.querySelector('#r-preis');
    var knoepfe = Array.prototype.slice.call(box.querySelectorAll('[data-speicher]'));
    var heuteEl = box.querySelector('[data-r-heute]');
    var sparEl = box.querySelector('[data-r-spar]');
    var sparText = box.querySelector('[data-r-spar-text]');
    var artEl = box.querySelector('[data-r-art]');
    var balken = box.querySelector('[data-r-balken]');
    var anteilEl = box.querySelector('[data-r-anteil]');
    var netzEl = box.querySelector('[data-r-netz]');
    var hinweis = box.querySelector('[data-r-hinweis]');
    var mitSpeicher = false;
    if (!p.beispiel && hinweis) hinweis.querySelector('strong').textContent = 'Werte von Firstwerk.';
    artEl.textContent = p.beispiel ? 'Beispielrechnung' : 'Rechnung';

    function zahlAus(input, max) {
      var v = parseFloat(String(input.value).replace(',', '.'));
      if (!isFinite(v) || v < 0) return 0;
      return Math.min(v, max);
    }
    var gerechnet = false;   // die Zeile kommt erst in die Anfrage, wenn der Besucher selbst etwas eingibt
    function rechnen() {
      var kwh = zahlAus(verbrauch, 100000), ct = zahlAus(preis, 200);
      var anteil = mitSpeicher ? (p.anteil_mit || 0) : (p.anteil_ohne || 0);
      var heute = kwh * ct / 100;
      var spar = heute * anteil;
      var prozent = Math.round(anteil * 100);
      heuteEl.textContent = zahl.format(Math.round(heute / 10) * 10) + ' €';
      sparEl.textContent = 'rund ' + zahl.format(Math.round(spar / 10) * 10) + ' €';
      sparText.textContent = 'weniger im Jahr, wenn das Dach ' + prozent + ' % Ihres Stroms liefert.';
      balken.style.width = prozent + '%';
      anteilEl.textContent = prozent + ' %';
      netzEl.textContent = (100 - prozent) + ' %';
      if (gerechnet) zeile('Rechner', zahl.format(kwh) + ' kWh im Jahr, ' + String(ct).replace('.', ',') + ' Cent je kWh, ' + (mitSpeicher ? 'mit' : 'ohne') + ' Speicher');
    }
    function eingabe() { gerechnet = true; rechnen(); }
    function setze(btn, fokus) {
      mitSpeicher = btn.getAttribute('data-speicher') === 'mit';
      knoepfe.forEach(function (b) {
        var an = b === btn;
        b.setAttribute('aria-checked', String(an));
        b.tabIndex = an ? 0 : -1;
      });
      if (fokus) btn.focus();
      eingabe();
    }
    knoepfe.forEach(function (b, i) {
      b.addEventListener('click', function () { setze(b, false); });
      b.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!n) return;
        e.preventDefault();
        setze(knoepfe[(i + n + knoepfe.length) % knoepfe.length], true);
      });
    });
    verbrauch.addEventListener('input', eingabe);
    preis.addEventListener('input', eingabe);
    box.querySelector('[data-rechner-form]').addEventListener('submit', function (e) { e.preventDefault(); });
    rechnen();
  })();

  // ---------------------------------------------------------------- Störungs-Assistent
  (function () {
    var sf = document.getElementById('stoerung-form');
    if (!sf) return;
    var empf = (window.vorlage && window.vorlage.empfaenger) || 'anfrage@example.com';
    var status = sf.querySelector('.form__status');
    var knopf = sf.querySelector('[data-stoerung-knopf]');
    var gruppe = sf.querySelector('[data-gruppe-pflicht]');
    function umschalten() {
      var wartung = wert(sf, 'problem') === 'Wartung vereinbaren';
      sf.querySelectorAll('[data-nur-problem]').forEach(function (el) {
        el.hidden = el.getAttribute('data-nur-problem') !== (wartung ? 'wartung' : 'stoerung');
      });
      knopf.textContent = wartung ? 'Wartung anfragen' : 'Rückruf anfordern';
      if (wert(sf, 'problem')) gruppe.classList.remove('ungueltig');
    }
    sf.addEventListener('change', umschalten);
    document.addEventListener('berater:aktion', function (e) {
      var d = e.detail || {};
      if (d.name !== 'problem') return;
      var r = sf.querySelector('input[name="problem"][value="' + String(d.wert).replace(/"/g, '') + '"]');
      if (r) { r.checked = true; umschalten(); }
    });
    function pruefe(feld) {
      var input = feld.querySelector('input');
      var ok = input.value.trim() !== '';
      feld.classList.toggle('ungueltig', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    sf.querySelectorAll('[data-pflicht] input').forEach(function (input) {
      input.addEventListener('input', function () { var f = input.closest('.feld'); if (f.classList.contains('ungueltig')) pruefe(f); });
    });
    sf.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = Array.prototype.filter.call(sf.querySelectorAll('[data-pflicht]'), function (f) { return !pruefe(f); });
      var problem = wert(sf, 'problem');
      gruppe.classList.toggle('ungueltig', !problem);
      if (!problem) { sf.querySelector('input[name="problem"]').focus(); return; }
      if (falsch.length) { falsch[0].querySelector('input').focus(); return; }
      var d = new FormData(sf);
      var wartung = problem === 'Wartung vereinbaren';
      var z = ['Worum geht es: ' + problem];
      if (wartung) {
        var tage = d.getAll('tag'), zeiten = d.getAll('zeit');
        z.push('Wunschtermin: ' + ((tage.join(', ') || 'Tag egal') + (zeiten.length ? ', ' + zeiten.join(' oder ') : '')));
      } else {
        z.push('Seit wann: ' + (d.get('seit') || '-'));
        z.push('Anzeige: ' + (d.get('meldung') || '-'));
      }
      z.push('Name: ' + d.get('name'), 'Telefon: ' + d.get('telefon'), 'Ort der Anlage: ' + (d.get('ort') || '-'), 'E-Mail: ' + (d.get('email') || '-'), '', d.get('nachricht') || '');
      var betreff = (wartung ? 'Wartung anfragen' : 'Störung: ' + problem);
      window.location.href = 'mailto:' + empf + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(z.join('\n'));
      status.classList.add('an');
    });
  })();

  // ---------------------------------------------------------------- Nachrüst-Auswahl
  (function () {
    var nf = document.querySelector('[data-nachruesten]');
    if (!nf) return;
    var hinweis = nf.querySelector('[data-nach-hinweis]');
    function lesen() {
      var dazu = werte(nf, 'dazu');
      var teile = dazu.length ? [dazu.join(', ')] : [];
      var erbauer = wert(nf, 'erbauer'), alter = wert(nf, 'alter');
      if (erbauer) teile.push(erbauer);
      if (alter) teile.push(alter);
      zeile('Nachrüsten', dazu.length ? 'Bestehende Anlage, dazu: ' + teile.join(', ') : '');
      if (dazu.length) interesse(dazu);
      hinweis.textContent = dazu.length ? 'Gewählt: ' + dazu.join(', ') + '.' : 'Wählen Sie mindestens einen Baustein.';
      return dazu;
    }
    nf.addEventListener('change', lesen);
    nf.addEventListener('submit', function (e) {
      e.preventDefault();
      var dazu = lesen();
      if (!dazu.length) { hinweis.classList.add('fehlt'); nf.querySelector('input[name="dazu"]').focus(); return; }
      hinweis.classList.remove('fehlt');
      // Bauplan: Auswahl, dann nur die gewählten Produkte, dann Ablauf, Fragen und Anfrage
      var ziele = Array.prototype.map.call(nf.querySelectorAll('input[name="dazu"]:checked'), function (x) { return x.getAttribute('data-ziel'); });
      if (window.adaptiv) window.adaptiv.plan({ weg: 'nachruesten', bausteine: ['nachruesten'].concat(ziele, ['ablauf', 'fragen', 'anfrage']), quelle: 'auswahl', scrollen: false });
      var erstes = document.getElementById(ziele[0]);
      if (erstes) erstes.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  })();
})();
