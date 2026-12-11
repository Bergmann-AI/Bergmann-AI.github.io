/* ==========================================================================
   NEU (10.12.2026): Anpassung an den Reiseanlass und Flugplaner
   - Wahl „Wofür reisen Sie?“ (im Erlebnis-Abschnitt, im Planer oder per Link ?anlass=…):
     öffnet unter „Leben an Bord“ das passende Thema, ändert die Zeile über dem Abschluss
     und bereitet den Planer vor (Gäste, Wichtiges). Gespeichert nur in diesem Tab (sessionStorage).
   - Flugplaner: Bordkarte und Kabinenplan füllen sich live. Senden per E-Mail-Programm
     (data-mail) oder, wenn eingetragen, an einen Webhook (data-endpoint, z. B. n8n).
   Texte für einen neuen Kunden: unten in ANLASS und in index.html anpassen.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var form = $('[data-planer]');
  if (!form) return;

  /* acc = Nummer des Themas unter „Leben an Bord“ (0 = erstes). gaeste und wichtig nur als Vorschlag,
     solange der Besucher diese Felder noch nicht selbst geändert hat. */
  var ANLASS = {
    geschaeft: { label: 'Geschäftlich', acc: 1, kicker: 'Wohin geht der nächste Termin?', gaeste: 2, wichtig: 'Ruhe zum Arbeiten' },
    urlaub:    { label: 'Urlaub', acc: 3, kicker: 'Wohin geht die nächste Reise?', gaeste: 2, wichtig: 'Entspannt ankommen' },
    familie:   { label: 'Mit Familie oder Freunden', acc: 0, kicker: 'Wohin reisen Sie gemeinsam?', gaeste: 4, wichtig: 'Zeit für Gespräche' },
    feier:     { label: 'Ein besonderer Anlass', acc: 2, kicker: 'Was gibt es zu feiern?', gaeste: 6, wichtig: 'Etwas zu feiern' }
  };
  var MAX = 12;
  var KEY = 'marke-anlass';

  var accBtns = $$('[data-accordion] button');
  var kicker = $('[data-anlass-kicker]');
  var tripNote = $('[data-trip-note]');
  var NOTE = tripNote ? tripNote.textContent : '';
  var out = {};
  $$('[data-out]', form).forEach(function (el) { out[el.getAttribute('data-out')] = el; });
  var seats = $$('.cabin .seat', form);
  var gIn = form.elements.gaeste;
  var stepBtns = $$('[data-step]', form);
  var rueckField = $('[data-rueck]', form);
  var touched = { gaeste: false, wichtig: false };

  function text(el, v) { if (el && el.textContent !== v) el.textContent = v; }

  /* ---------- Reiseanlass ---------- */
  function setRadio(name, value) {
    $$('input[name="' + name + '"]').forEach(function (r) { r.checked = r.value === value; });
  }

  function applyAnlass(key, from) {
    var a = ANLASS[key];
    if (!a) return;
    setRadio('anlass-wahl', key);
    setRadio('anlass', key);
    text(kicker, a.kicker);
    // Das Thema oben nur öffnen, wenn die Wahl nicht unten im Planer fiel: sonst verschiebt sich die Seite über dem Besucher
    if (from === 'planer') text(tripNote, NOTE);
    else {
      var btn = accBtns[a.acc];
      if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click();
      if (tripNote && btn) {
        text(tripNote, 'Passend dazu zeigt „Leben an Bord“ zuerst „' + btn.textContent.trim() + '“, und der Flugplaner unten ist vorbereitet.');
      }
    }
    if (!touched.gaeste) setGaeste(a.gaeste);
    if (!touched.wichtig) {
      $$('input[name="wichtig"]', form).forEach(function (c) { c.checked = c.value === a.wichtig; });
    }
    try { sessionStorage.setItem(KEY, key); } catch (e) {}
    update();
  }

  $$('input[name="anlass-wahl"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) applyAnlass(r.value, 'wahl'); });
  });
  $$('input[name="anlass"]', form).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) applyAnlass(r.value, 'planer'); });
  });

  /* ---------- Gäste ---------- */
  function setGaeste(n) {
    n = Math.max(1, Math.min(MAX, Math.round(+n) || 1));
    gIn.value = n;
    stepBtns.forEach(function (b) {
      var d = +b.getAttribute('data-step');
      b.disabled = (d < 0 && n <= 1) || (d > 0 && n >= MAX);
    });
  }
  stepBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      touched.gaeste = true;
      setGaeste(+gIn.value + +b.getAttribute('data-step'));
      update();
    });
  });
  gIn.addEventListener('change', function () { touched.gaeste = true; setGaeste(gIn.value); update(); });
  $$('input[name="wichtig"]', form).forEach(function (c) { c.addEventListener('change', function () { touched.wichtig = true; }); });

  /* ---------- Datum ---------- */
  function iso(d) {
    var m = d.getMonth() + 1, t = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (t < 10 ? '0' : '') + t;
  }
  function parse(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function fmt(d, opts) { return d.toLocaleDateString('de-DE', opts); }
  var today = iso(new Date());
  form.elements.abflug.min = today;
  form.elements.rueckflug.min = today;

  /* ---------- Bordkarte live ---------- */
  function weg() { var r = $('input[name="weg"]:checked', form); return r ? r.value : 'hin'; }

  function update() {
    var f = form.elements;
    text(out.von, f.von.value.trim() || 'Hier.');
    text(out.nach, f.nach.value.trim() || 'Überall.');

    var back = weg() === 'hin-zurueck';
    rueckField.hidden = !back;
    var ab = parse(f.abflug.value), rk = back ? parse(f.rueckflug.value) : null;
    if (ab) f.rueckflug.min = f.abflug.value;
    var when = 'Datum offen';
    if (ab && rk) when = fmt(ab, { day: 'numeric', month: 'short' }) + ' – ' + fmt(rk, { day: 'numeric', month: 'short', year: 'numeric' });
    else if (ab) when = fmt(ab, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    text(out.abflug, when);

    var n = +gIn.value || 1;
    text(out.gaeste, String(n));
    text(out.plaetze, n === 1 ? '1 von 12 Sesseln für Sie' : n + ' von 12 Sesseln für Ihre Gäste');
    seats.forEach(function (s) { s.classList.toggle('is-taken', +s.getAttribute('data-seat') <= n); });

    var a = $('input[name="anlass"]:checked', form);
    text(out.anlass, a ? ANLASS[a.value].label : 'Offen');
    text(out.weg, (back ? 'Hin und zurück' : 'Nur Hinflug') + ' · Ihr Weg');
  }
  form.addEventListener('input', function (e) { if (e.target !== gIn) update(); });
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
  if (endpoint && sendNote) sendNote.innerHTML = 'Wir melden uns mit einem Vorschlag. Ihre Angaben nutzen wir nur für diese Anfrage (<a href="datenschutz.html">Datenschutz</a>).';

  function collect() {
    var f = form.elements, a = $('input[name="anlass"]:checked', form);
    var dmy = function (v) { var d = parse(v); return d ? fmt(d, { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''; };
    return {
      anlass: a ? ANLASS[a.value].label : '',
      von: f.von.value.trim(),
      nach: f.nach.value.trim(),
      weg: weg() === 'hin-zurueck' ? 'Hin und zurück' : 'Nur Hinflug',
      abflug: dmy(f.abflug.value),
      rueckflug: weg() === 'hin-zurueck' ? dmy(f.rueckflug.value) : '',
      gaeste: +gIn.value,
      wichtig: $$('input[name="wichtig"]:checked', form).map(function (c) { return c.value; }),
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      telefon: f.telefon.value.trim(),
      nachricht: f.nachricht.value.trim(),
      quelle: 'Flugplaner'
    };
  }

  function mailText(d) {
    var rows = [
      ['Anlass', d.anlass], ['Von', d.von], ['Nach', d.nach], ['Weg', d.weg], ['Abflug', d.abflug],
      ['Rückflug', d.rueckflug], ['Gäste', String(d.gaeste)], ['Wichtig', d.wichtig.join(', ')],
      ['Name', d.name], ['E-Mail', d.email], ['Telefon', d.telefon]
    ];
    var body = 'Guten Tag,\n\nich möchte einen Flug anfragen.\n\n' +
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
      var subject = 'Flugplanung' + (d.von || d.nach ? ': ' + (d.von || 'offen') + ' – ' + (d.nach || 'offen') : '');
      busy(true);
      window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(mailText(d));
      say('Ihr E-Mail-Programm sollte sich jetzt mit Ihrer Anfrage öffnen. Falls nicht, schreiben Sie direkt an ' + mailLink + '.');
      setTimeout(function () { busy(false); }, 2500);   // doppeltes Öffnen verhindern
      return;
    }

    busy(true, 'Wird gesendet …');
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        text(sendLabel, 'Gesendet');
        sendBtn.classList.add('is-done');
        say('Danke, Ihre Anfrage ist angekommen. Wir melden uns mit einem Vorschlag.');
      })
      .catch(function () {
        busy(false, 'Anfrage senden');
        say('Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an ' + mailLink + '.');
      });
  });

  /* ---------- Schwebenden Button ausblenden, solange der Planer zu sehen ist ---------- */
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) { root.classList.toggle('is-planning', es[0].isIntersecting); }, { rootMargin: '0px 0px -15% 0px' }).observe(form);
  }

  /* ---------- Berater (Chat) kann den Anlass setzen, NEU 11.12.2026 ---------- */
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'anlass') applyAnlass(d.wert, 'berater');
  });

  /* ---------- Start: Anlass aus dem Link oder aus diesem Tab ---------- */
  setGaeste(gIn.value);
  var fromUrl = (/[?&]anlass=([a-z]+)/.exec(location.search) || [])[1];
  var saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch (e) {}
  var start = ANLASS[fromUrl] ? fromUrl : (ANLASS[saved] ? saved : null);
  if (start) applyAnlass(start, 'start'); else update();
})();
