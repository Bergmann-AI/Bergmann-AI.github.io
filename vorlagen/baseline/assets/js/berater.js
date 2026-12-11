/* ==========================================================================
   Berater: kleiner Chat-Assistent für die Vorlagen (Bergmann AI, NEU 11.12.2026)
   Gleiche Datei in jeder Vorlage. Was er sagt, steht nur in index.html im Block
   <script type="application/json" id="berater-daten">; diese Datei bleibt für jeden Kunden gleich.

   Zwei Betriebsarten:
   - Ohne Zwischenstelle ("endpoint" leer): feste Antworten aus dem Block, gefunden über Stichworte.
     Er sagt in der Begrüßung, dass er keine KI ist. Nichts verlässt den Browser, nichts wird gespeichert.
   - Mit Zwischenstelle ("endpoint" = Adresse eines n8n-Webhooks oder Cloudflare Workers): freie Fragen gehen
     dorthin, der Server fragt die KI und antwortet mit JSON {"antwort": "…"}. Dann sagt die Begrüßung, dass
     es eine KI ist (Pflicht seit 2. August 2026, EU-KI-Verordnung Artikel 50). Der Schlüssel des KI-Anbieters
     liegt nur auf dem Server, nie in dieser Datei. Ist der Server nicht erreichbar, antworten die festen Texte.

   Stichworte: Wortanfänge, klein, Umlaute als ae, oe, ue, ss ("kost" findet "kostet" und "Kosten").
   Aktionen einer Antwort (Knöpfe im Chat): springen (Abschnitt zeigen), fokus (Feld danach fokussieren),
   link (z. B. mailto:), frage (letzte offene Frage ins Nachrichtenfeld der Anfrage übernehmen),
   ereignis + wert (meldet der Seite "berater:aktion", z. B. Reiseanlass oder Duft wählen).
   Vor jedem Sprung meldet der Chat "berater:ziel" (detail.ziel), damit die Seite das Ziel zeigen kann.
   Ein Thema mit "ereignis" löst es sofort aus, wenn es beantwortet wird.
   Öffnen: jedes Element mit data-berater-open; gibt es keins, legt diese Datei einen eigenen Knopf an
   ("eigener_knopf": true legt ihn auch dann an, z. B. wenn nur ein Kontakt-Knopf oben den Chat öffnet).
   Seiten ohne Formular: "link" darf {frage} enthalten, z. B. "mailto:…?body={frage}" gibt die offene Frage weiter.
   Feste Wörter der Oberfläche (für Seiten in anderer Sprache) im Block unter "texte": schliessen, vorschlaege,
   frage_label, senden, gast, tippt, datenschutz. Fehlt einer, gilt das deutsche Wort.
   ========================================================================== */
(function () {
  'use strict';

  var quelle = document.getElementById('berater-daten');
  if (!quelle) return;
  var cfg;
  try { cfg = JSON.parse(quelle.textContent); } catch (e) { console.error('Berater: Daten im Block berater-daten sind kein gültiges JSON.', e); return; }

  var themen = cfg.themen || {};
  var T = cfg.texte || {};
  function w(k, d) { return T[k] || d; }
  var ki = !!(cfg.endpoint && String(cfg.endpoint).trim());
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var verlauf = [];
  var offeneFrage = '';
  var gestartet = false;
  var opener = null;

  var ICON_CHAT = '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>';
  var ICON_X = '<path d="M6 6l12 12M18 6 6 18"/>';
  var ICON_SEND = '<path d="M5 12h13M13 6l6 6-6 6"/>';
  function svg(paths) { return '<svg class="berater-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths + '</svg>'; }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  /* ---------- Aufbau ---------- */
  var openers = Array.prototype.slice.call(document.querySelectorAll('[data-berater-open]'));
  if (!openers.length || cfg.eigener_knopf) {
    var knopf = el('button', 'berater-btn');
    knopf.type = 'button';
    knopf.setAttribute('data-berater-open', '');
    knopf.innerHTML = svg(ICON_CHAT) + '<span class="berater-btn__text"></span>';
    knopf.lastChild.textContent = cfg.knopf || 'Frage stellen';
    document.body.appendChild(knopf);
    openers.push(knopf);
  }

  var panel = el('section', 'berater');
  panel.id = 'berater';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'berater-name');
  panel.innerHTML =
    '<header class="berater__head">' +
      '<div class="berater__who"><p class="berater__name" id="berater-name"></p><p class="berater__sub"></p></div>' +
      '<button class="berater__close" type="button" aria-label="' + w('schliessen', 'Chat schließen') + '">' + svg(ICON_X) + '</button>' +
    '</header>' +
    '<div class="berater__log" role="log" aria-live="polite" tabindex="-1"></div>' +
    '<div class="berater__chips" role="group" aria-label="' + w('vorschlaege', 'Vorschläge') + '"></div>' +
    '<form class="berater__form" autocomplete="off">' +
      '<label class="berater__sr" for="berater-frage">' + w('frage_label', 'Ihre Frage') + '</label>' +
      '<input class="berater__input" id="berater-frage" type="text" maxlength="300" enterkeyhint="send">' +
      '<button class="berater__send" type="submit" aria-label="' + w('senden', 'Frage senden') + '">' + svg(ICON_SEND) + '</button>' +
    '</form>' +
    '<p class="berater__note"></p>';
  document.body.appendChild(panel);

  var log = panel.querySelector('.berater__log');
  var chips = panel.querySelector('.berater__chips');
  var form = panel.querySelector('.berater__form');
  var input = panel.querySelector('.berater__input');
  var closeBtn = panel.querySelector('.berater__close');
  panel.querySelector('.berater__name').textContent = cfg.name || 'Assistent';
  panel.querySelector('.berater__sub').textContent = ki ? (cfg.untertitel_ki || 'KI-Assistent') : (cfg.untertitel || 'Automatischer Assistent · keine KI');
  input.placeholder = cfg.platzhalter || 'Ihre Frage …';
  var note = panel.querySelector('.berater__note');
  note.textContent = ki ? (cfg.hinweis_ki || '') : (cfg.hinweis || '');
  if (ki && cfg.datenschutz) {
    var dl = el('a', null, w('datenschutz', 'Datenschutz'));
    dl.href = cfg.datenschutz;
    note.appendChild(document.createTextNode(' '));
    note.appendChild(dl);
  }

  openers.forEach(function (b) {
    b.setAttribute('aria-controls', 'berater');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (panel.hidden) oeffnen(b); else schliessen(true);
    });
  });

  /* ---------- Öffnen und Schließen ---------- */
  var zuTimer = 0;

  function oeffnen(von) {
    opener = von || openers[0];
    clearTimeout(zuTimer);
    panel.hidden = false;
    document.documentElement.classList.add('berater-offen');
    openers.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    void panel.offsetWidth;            // Startzustand zeichnen, damit der Übergang läuft
    panel.classList.add('is-open');
    if (!gestartet) {
      gestartet = true;
      sage({ antwort: ki ? (cfg.begruessung_ki || cfg.begruessung) : cfg.begruessung, weiter: cfg.start });
    }
    // Mit Maus und Tastatur gleich ins Eingabefeld; am Handy nicht, sonst springt die Tastatur auf
    if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    else log.focus({ preventScroll: true });
  }

  function schliessen(fokusZurueck) {
    panel.classList.remove('is-open');
    document.documentElement.classList.remove('berater-offen');
    openers.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    zuTimer = setTimeout(function () { panel.hidden = true; }, rm ? 0 : 220);
    if (fokusZurueck && opener) opener.focus({ preventScroll: true });
  }

  closeBtn.addEventListener('click', function () { schliessen(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || panel.hidden) return;
    schliessen(panel.contains(document.activeElement));
  });

  /* ---------- Nachrichten ---------- */
  function nachUnten() { log.scrollTop = log.scrollHeight; }

  function zeileGast(text) {
    var m = el('div', 'berater-msg berater-msg--gast');
    m.appendChild(el('span', 'berater__sr', w('gast', 'Sie') + ': '));
    m.appendChild(el('p', null, text));
    log.appendChild(m);
    verlauf.push({ rolle: 'gast', text: text });
    nachUnten();
  }

  function sage(a) {
    var m = el('div', 'berater-msg berater-msg--bot');
    m.appendChild(el('span', 'berater__sr', (cfg.name || 'Assistent') + ': '));
    String(a.antwort || '').split(/\n+/).forEach(function (abs) { if (abs.trim()) m.appendChild(el('p', null, abs.trim())); });
    var akt = (a.aktionen || []).filter(Boolean);
    if (akt.length) {
      var reihe = el('div', 'berater-msg__acts');
      akt.forEach(function (ak) {
        var b = el('button', 'berater-msg__act', ak.text);
        b.type = 'button';
        b.addEventListener('click', function () { ausfuehren(ak); });
        reihe.appendChild(b);
      });
      m.appendChild(reihe);
    }
    log.appendChild(m);
    verlauf.push({ rolle: 'berater', text: a.antwort || '' });
    zeigeChips(a.weiter && a.weiter.length ? a.weiter : cfg.start);
    nachUnten();
  }

  function zeigeChips(ids) {
    chips.textContent = '';
    (ids || []).forEach(function (id) {
      var t = themen[id];
      if (!t) return;
      var b = el('button', 'berater-chip', t.frage || id);
      b.type = 'button';
      b.addEventListener('click', function () {
        zeileGast(t.frage || id);
        antworteThema(id);
      });
      chips.appendChild(b);
    });
  }

  function antworteThema(id) {
    var t = themen[id];
    if (!t) return;
    if (t.ereignis) melde(t.ereignis, t.wert);
    offeneFrage = t.frage || offeneFrage;
    sage({ antwort: ki && t.antwort_ki ? t.antwort_ki : t.antwort, aktionen: t.aktionen, weiter: t.weiter });
  }

  /* ---------- Freie Fragen: Stichworte suchen ---------- */
  function norm(s) {
    return ' ' + String(s).toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[éèê]/g, 'e').replace(/[àâ]/g, 'a')
      .replace(/[^a-z0-9]+/g, ' ') + ' ';
  }
  function finde(text) {
    var t = norm(text), best = null, punkte = 0;
    Object.keys(themen).forEach(function (id) {
      var p = 0;
      (themen[id].stichworte || []).forEach(function (w) {
        var n = norm(w).trim();
        if (!n) return;
        // Stichworte passen am Wortanfang ("kost" zu "kostet", aber "hell" nicht zu "schnell"),
        // kurze nur als ganzes Wort ("ki" nicht zu "Kinder"). Längere Treffer zählen mehr.
        if (t.indexOf(n.length <= 3 ? ' ' + n + ' ' : ' ' + n) > -1) p += n.length;
      });
      if (p > punkte) { punkte = p; best = id; }
    });
    return best;
  }

  function antworteFrei(text, vorweg) {
    var id = finde(text);
    offeneFrage = text;
    if (id) {
      var t = themen[id];
      if (t.ereignis) melde(t.ereignis, t.wert);
      sage({ antwort: (vorweg || '') + (ki && t.antwort_ki ? t.antwort_ki : t.antwort), aktionen: t.aktionen, weiter: t.weiter });
      return;
    }
    var u = cfg.unbekannt || {};
    sage({ antwort: (vorweg || '') + (u.antwort || 'Dazu kann ich nichts sagen.'), aktionen: u.aktionen, weiter: u.weiter });
  }

  /* ---------- Mit Zwischenstelle: KI fragen ---------- */
  function wissen() {
    return Object.keys(themen).map(function (id) { return { frage: themen[id].frage, antwort: themen[id].antwort }; });
  }
  function frageKI(text) {
    var tippt = el('div', 'berater-msg berater-msg--bot berater-msg--tippt');
    tippt.appendChild(el('p', null, w('tippt', 'schreibt …')));
    log.appendChild(tippt);
    nachUnten();
    input.disabled = true;
    var ctrl = window.AbortController ? new AbortController() : null;
    var uhr = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frage: text, verlauf: verlauf.slice(-12), wissen: wissen(), seite: location.pathname, titel: document.title }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        tippt.remove();
        if (!d || !d.antwort) throw new Error('leer');
        offeneFrage = text;
        var akt = d.aktionen || [];
        if (d.weitergeben) akt = akt.concat((cfg.unbekannt || {}).aktionen || []);
        sage({ antwort: d.antwort, aktionen: akt, weiter: d.weiter });
      })
      .catch(function () {
        if (tippt.parentNode) tippt.remove();
        antworteFrei(text, (cfg.ki_fehler || 'Die KI ist gerade nicht erreichbar. Hier die Angaben der Seite:') + '\n');
      })
      .then(function () {
        clearTimeout(uhr);
        input.disabled = false;
        if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    zeileGast(text);
    if (ki) frageKI(text); else antworteFrei(text);
  });

  /* ---------- Aktionen ---------- */
  function melde(name, wert) {
    document.dispatchEvent(new CustomEvent('berater:aktion', { detail: { name: name, wert: wert } }));
  }

  function ausfuehren(a) {
    if (a.ereignis) melde(a.ereignis, a.wert);
    if (a.frage && cfg.frage_feld && offeneFrage) {
      var f = document.querySelector(cfg.frage_feld);
      if (f && f.value.indexOf(offeneFrage) === -1) {
        f.value = (f.value.trim() ? f.value.trim() + '\n' : '') + offeneFrage;
        f.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    if (a.link) { window.location.href = a.link.replace('{frage}', encodeURIComponent(offeneFrage || '')); return; }
    if (a.springen) {
      var ziel = document.querySelector(a.springen);
      if (!ziel) return;
      // Die Seite kann ein Ziel vorher sichtbar machen (adaptive Seite: Abschnitt gehört nicht zur Ansicht)
      document.dispatchEvent(new CustomEvent('berater:ziel', { detail: { ziel: ziel } }));
      schliessen(false);              // der Besucher will jetzt dorthin; der Chat bleibt beim Öffnen erhalten
      ziel.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
      var fokus = a.fokus && document.querySelector(a.fokus);
      if (fokus) setTimeout(function () { fokus.focus({ preventScroll: true }); }, rm ? 0 : 900);
    }
    if (a.danach) sage({ antwort: a.danach });
  }

  /* ---------- Öffnen per Link: #berater oder ?berater ---------- */
  if (location.hash === '#berater' || /[?&]berater\b/.test(location.search)) oeffnen();
  window.berater = { oeffnen: oeffnen, schliessen: schliessen };
})();
