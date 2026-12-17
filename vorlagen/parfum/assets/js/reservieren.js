/* ==========================================================================
   NEU (11.12.2026): Duftfinder und Reservierung mit Live-Vorschau
   - Duftfinder „Was mögen Sie?“ (Kollektion, per Link ?duft=noir oder aus dem Chat): hebt den passenden Flakon
     hervor und legt ihn in der Reservierung bereit. Gespeichert nur in diesem Tab (sessionStorage).
   - Reservierung: Vorschau mit Flakon, Noten, Menge und Summe. Alle Angaben zu einem Duft (Name, Noten, Preis,
     Grundpreis, Bild) kommen aus seiner Karte in der Kollektion. Preise also nur dort ändern.
   - „Für wen?“ (auch ?fuer=geschenk) ändert die Zeile über der Reservierung und die Vorschau.
   - Senden per E-Mail-Programm (data-mail) oder, wenn eingetragen, an einen Webhook (data-endpoint, z. B. n8n).
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var form = $('[data-reserve]');
  if (!form) return;
  var KEY = 'parfum-wahl';
  var MAX = 10;

  function text(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function euro(n) { return n.toLocaleString('de-DE') + ' €'; }
  function liste(s) {                       // "A · B · C" -> "A, B und C"
    var t = s.split('·').map(function (x) { return x.trim(); }).filter(Boolean);
    return t.length > 1 ? t.slice(0, -1).join(', ') + ' und ' + t[t.length - 1] : (t[0] || '');
  }

  /* ---------- Düfte aus der Kollektion lesen ---------- */
  var DUFT = {};
  $$('.card[data-duft]').forEach(function (c) {
    var price = $('.card__price', c), base = $('.card__base', c), img = $('.card__img', c);
    var preisText = price && price.firstChild ? price.firstChild.textContent.trim() : '';
    var baseText = base ? base.textContent.trim() : '';
    DUFT[c.getAttribute('data-duft')] = {
      karte: c,
      name: $('.card__name', c).textContent.trim(),
      noten: $('.card__notes', c).textContent.trim(),
      preis: parseFloat(preisText.replace(/\./g, '').replace(',', '.')) || 0,
      preisText: preisText,
      ml: (/(\d+)\s*ml/.exec(baseText) || [])[1] || '',
      grund: (baseText.split('·')[1] || '').trim(),
      src: img ? img.getAttribute('src') : '',
      srcset: img ? img.getAttribute('srcset') : ''
    };
  });

  var out = {};
  ['img', 'for', 'name', 'notes', 'menge', 'preis', 'base', 'summe'].forEach(function (k) { out[k] = $('[data-res-' + k + ']', form); });
  var kicker = $('[data-res-kicker]', form);
  var KICKER = kicker ? kicker.textContent : '';
  var hint = $('[data-geschenk-hint]', form);
  var nIn = form.elements.anzahl;
  var stepBtns = $$('[data-step]', form);
  var touched = { duft: false };
  var wahl = { duft: null, fuer: 'selbst' };

  function speichern() { try { sessionStorage.setItem(KEY, JSON.stringify(wahl)); } catch (e) {} }

  /* ---------- Duftfinder in der Kollektion ---------- */
  var finderNote = $('[data-finder-note]');
  var FINDER_NOTE = finderNote ? finderNote.textContent : '';

  function markiere(slug) {
    Object.keys(DUFT).forEach(function (k) {
      var c = DUFT[k].karte, on = k === slug;
      c.classList.toggle('is-match', on);
      var tag = $('.card__match', c);
      if (on && !tag) {
        tag = document.createElement('p');
        tag.className = 'card__match';
        tag.textContent = 'Ihre Richtung';
        c.insertBefore(tag, c.firstChild);
      }
      if (tag) tag.hidden = !on;
    });
  }

  function waehleRichtung(slug, from) {
    var d = DUFT[slug];
    if (!d) return;
    $$('input[name="richtung"]').forEach(function (r) { r.checked = r.value === slug; });
    markiere(slug);
    text(finderNote, 'Passend dazu: ' + d.name + ' mit ' + liste(d.noten) + '. Er liegt unten für die Reservierung bereit.');
    setDuft(slug);
    wahl.duft = slug;
    speichern();
    if (from !== 'start') touched.duft = false;
  }
  $$('input[name="richtung"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) waehleRichtung(r.value, 'finder'); });
  });

  /* ---------- Auswahl in der Reservierung ---------- */
  function setDuft(slug) {
    if (!DUFT[slug]) return;
    $$('input[name="duft"]', form).forEach(function (r) { r.checked = r.value === slug; });
    update();
  }
  $$('input[name="duft"]', form).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { touched.duft = true; wahl.duft = r.value; speichern(); } });
  });

  // „In den Warenkorb“ legt den Duft auch hier bereit, solange der Besucher hier nichts gewählt hat
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = b.closest('.card[data-duft]');
      if (card && !touched.duft) setDuft(card.getAttribute('data-duft'));
    });
  });

  function setFuer(v) {
    if (v !== 'geschenk') v = 'selbst';
    $$('input[name="fuer"]', form).forEach(function (r) { r.checked = r.value === v; });
    wahl.fuer = v;
    speichern();
    update();
  }
  $$('input[name="fuer"]', form).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) setFuer(r.value); });
  });

  /* ---------- Anzahl ---------- */
  function setAnzahl(n) {
    n = Math.max(1, Math.min(MAX, Math.round(+n) || 1));
    nIn.value = n;
    stepBtns.forEach(function (b) {
      var d = +b.getAttribute('data-step');
      b.disabled = (d < 0 && n <= 1) || (d > 0 && n >= MAX);
    });
  }
  stepBtns.forEach(function (b) {
    b.addEventListener('click', function () { setAnzahl(+nIn.value + +b.getAttribute('data-step')); update(); });
  });
  nIn.addEventListener('change', function () { setAnzahl(nIn.value); update(); });

  /* ---------- Vorschau live ---------- */
  var shownSlug = null;
  function aktuell() { var r = $('input[name="duft"]:checked', form); return r && DUFT[r.value] ? r.value : Object.keys(DUFT)[0]; }

  function update() {
    var slug = aktuell(), d = DUFT[slug];
    if (!d) return;
    var n = +nIn.value || 1;
    var geschenk = wahl.fuer === 'geschenk';
    if (slug !== shownSlug && out.img) {
      shownSlug = slug;
      out.img.classList.remove('is-in');
      out.img.setAttribute('srcset', d.srcset);
      out.img.setAttribute('src', d.src);
      out.img.alt = 'Flakon ' + d.name;
      void out.img.offsetWidth;
      out.img.classList.add('is-in');
    }
    text(out['for'], geschenk ? 'Zum Verschenken' : 'Für Sie');
    text(out.name, d.name);
    text(out.notes, d.noten);
    text(out.menge, n + ' × ' + (d.ml ? d.ml + ' ml' : 'Flakon'));
    text(out.preis, d.preisText);
    text(out.base, d.grund);
    text(out.summe, d.preis ? euro(d.preis * n) : '–');
    text(kicker, geschenk ? 'Ein Geschenk reservieren' : KICKER);
    if (hint) hint.hidden = !geschenk;
  }
  form.addEventListener('change', update);

  /* ---------- Prüfen: Fehler am Feld, nach dem Verlassen ---------- */
  var checked = [form.elements.name, form.elements.email];
  function showError(inp) {
    var err = document.getElementById(inp.getAttribute('aria-describedby'));
    var bad = !inp.validity.valid || (inp.required && !inp.value.trim());
    inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (err) err.hidden = !bad;
    return !bad;
  }
  checked.forEach(function (inp) {
    inp.addEventListener('blur', function () { if (inp.value || inp.getAttribute('aria-invalid')) showError(inp); });
    inp.addEventListener('input', function () { if (inp.getAttribute('aria-invalid') === 'true') showError(inp); });
  });

  /* ---------- Senden ---------- */
  var sendBtn = $('button[type="submit"]', form);
  var sendLabel = $('[data-send-label]', form);
  var sendNote = $('[data-send-note]', form);
  var status = $('[data-status]', form);
  var mail = form.getAttribute('data-mail') || '';
  var endpoint = (form.getAttribute('data-endpoint') || '').trim();
  if (endpoint && sendNote) sendNote.innerHTML = 'Die Maison meldet sich bei Ihnen. Ihre Angaben nutzen wir nur für diese Reservierung (<a href="datenschutz.html">Datenschutz</a>).';

  function collect() {
    var f = form.elements, d = DUFT[aktuell()], n = +nIn.value || 1;
    return {
      duft: d.name,
      noten: d.noten,
      anzahl: n,
      menge: n + ' × ' + d.ml + ' ml',
      preis: d.preisText,
      summe: d.preis ? euro(d.preis * n) : '',
      fuer: wahl.fuer === 'geschenk' ? 'Als Geschenk' : 'Für mich',
      beratung: f.beratung.checked,
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      telefon: f.telefon.value.trim(),
      nachricht: f.nachricht.value.trim(),
      quelle: 'Reservierung'
    };
  }

  function mailText(d) {
    var rows = [
      ['Duft', d.duft + ' (' + d.noten + ')'], ['Menge', d.menge], ['Preis je Flakon', d.preis], ['Summe', d.summe],
      ['Für', d.fuer], ['Vorher beraten', d.beratung ? 'ja, bitte' : ''],
      ['Name', d.name], ['E-Mail', d.email], ['Telefon', d.telefon]
    ];
    var body = 'Guten Tag,\n\nich möchte einen Flakon reservieren.\n\n' +
      rows.filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    if (d.nachricht) body += '\n\n' + d.nachricht;
    return body + '\n';
  }

  function say(html) { status.innerHTML = html; status.hidden = false; }
  function busy(on, label) {
    sendBtn.disabled = on;
    sendBtn.setAttribute('aria-busy', on ? 'true' : 'false');
    if (label) text(sendLabel, label);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = checked.map(showError);
    var firstBad = checked[ok.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }
    var d = collect();
    var mailLink = '<a href="mailto:' + mail + '">' + mail + '</a>';

    if (!endpoint) {
      var subject = 'Reservierung' + (wahl.fuer === 'geschenk' ? ' (Geschenk)' : '') + ': ' + d.duft;
      busy(true);
      window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(mailText(d));
      say('Ihr E-Mail-Programm sollte sich jetzt mit Ihrer Reservierung öffnen. Falls nicht, schreiben Sie direkt an ' + mailLink + '.');
      setTimeout(function () { busy(false); }, 2500);   // doppeltes Öffnen verhindern
      return;
    }

    busy(true, 'Wird gesendet …');
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        text(sendLabel, 'Gesendet');
        sendBtn.classList.add('is-done');
        say('Danke, Ihre Reservierung ist angekommen. Die Maison meldet sich bei Ihnen.');
      })
      .catch(function () {
        busy(false, 'Reservierung senden');
        say('Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an ' + mailLink + '.');
      });
  });

  /* ---------- Chat (assets/js/berater.js) kann Duft, Empfänger und Beratung setzen ---------- */
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'duft') waehleRichtung(d.wert, 'berater');
    if (d.name === 'fuer') setFuer(d.wert);
    if (d.name === 'beratung') { form.elements.beratung.checked = true; update(); }
  });

  /* ---------- Start: Wahl aus dem Link oder aus diesem Tab ---------- */
  setAnzahl(nIn.value);
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  var qDuft = (/[?&]duft=([a-z]+)/.exec(location.search) || [])[1];
  var qFuer = (/[?&]fuer=([a-z]+)/.exec(location.search) || [])[1];
  var startDuft = DUFT[qDuft] ? qDuft : (DUFT[saved.duft] ? saved.duft : null);
  if (qFuer || saved.fuer) setFuer(qFuer || saved.fuer);
  if (startDuft) waehleRichtung(startDuft, 'start'); else update();
})();
