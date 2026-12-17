/* =====================================================================
   Adaptive Seite (NEU 11.12.2026, Bergmann AI; Kopie aus der Vorlage Solar, für die eigene Seite erweitert 12.12.2026)
   Die Seite stellt ihre Mitte je nach Absicht des Besuchers neu zusammen: Reihenfolge, Navigation,
   Knopf in der Kopfzeile, Texte und Funktionen. Sie baut dabei nur aus geprüften Bausteinen, die schon
   im HTML stehen. Es entsteht nie neuer Code. Kopfzeile, Einstieg und Fußzeile bleiben (Rahmen).

   So wird es eingebaut (Anleitung mit Beispiel: README.md der Vorlage):
   - Abschnitte in <main> bekommen data-baustein="name" und data-baustein-name="Name für Besucher".
   - Der Einstieg bekommt data-adaptiv-start. Darunter setzt die Seite die Bausteine ein.
   - Startkarten:  <button data-weg-wahl="planen">        Kopfzeile: <span data-adaptiv-anzeige></span>
   - Navigation:   data-adaptiv-nav an jeder Linkliste,     Knopf: data-adaptiv-cta
   - Texte je Weg: data-weg-text='{"planen":"…"}'           Nur in bestimmten Wegen: data-nur-weg="planen stoerung"
   - Abschnitte, die JavaScript brauchen: data-braucht-js (ohne JavaScript ausgeblendet)
   - Rezepte und Signale: <script type="application/json" id="adaptiv-daten">
   - Sperre bis zur Wahl (NEU 11.12.2026): "tor": true in den Rezepten. Beim ersten Besuch ohne Ziel endet die Seite
     unter der Auswahl. Das Snippet im <head> setzt html.adaptiv-tor früh, damit nichts aufblitzt.
     Fußzeile: data-adaptiv-nach-tor (erscheint erst nach der Wahl), Ersatz-Links solange: data-adaptiv-nur-tor.
     Links auf Abschnitte hinter der Sperre öffnen die Seite und springen hin; data-tor-weg="planen" wählt dabei einen Weg.
     Knopf „Ganze Seite“: data-weg-alles. Text im Knopf, der sich je Weg ändert: <span data-cta-text>.
   - Sichtbarer Aufbau: Karten und Links an der Sperre zeigen einen Bauplan über den ganzen Bildschirm, danach fliegen
     die Teile des ersten Abschnitts an ihren Platz. Andere Wege (Menü, Vorschlag, Chat) bauen leichter auf.

   Woran die Seite die Absicht erkennt (nur im Browser, nichts wird verschickt oder gespeichert,
   nur der gewählte Weg für diesen Besuch in sessionStorage):
   1. Der Besucher wählt eine Startkarte (oder im Menü „Ansicht“).
   2. Herkunft: ?weg=stoerung oder Wörter in utm_campaign, utm_term, utm_content. Baut sofort um, mit Hinweis.
   3. Verhalten: Verweilen in Abschnitten und Klicks geben Punkte. Ab der Schwelle nur ein Vorschlag, nie ein Sprung.
   4. Chat: berater.js meldet "weg" (aus einem Satz wie „Meine Anlage zeigt einen Fehler“).

   Erweiterungen vom 12.12.2026 (gelten auch für die Vorlagen):
   - Knopf je Weg mit Daten: "cta": {"text": "…", "ziel": "#…", "daten": {"anfrage": "…", "demo": null}} setzt data-anfrage
     und entfernt data-demo, solange der Weg gilt (null = Attribut entfernen). Ohne Weg kehren die alten Werte zurück.
   - "stuecke" und "flaechen" in den Rezepten ersetzen die Auswahl, was beim Aufbau anfliegt (CSS-Selektoren).
   - Kurz vor dem Anfliegen meldet die Seite "adaptiv:aufbau" (detail: bausteine). So kann ein eigenes
     Scroll-Einblenden die Teile im Bild sofort fertig stellen, damit nichts doppelt animiert.

   Für die KI später: window.adaptiv.plan({ weg, bausteine: [...] }) nimmt einen Bauplan an.
   Unbekannte Bausteine werden verworfen. So kann eine KI nur zusammenstellen, nie Inhalte erfinden.
   Die Seite meldet jeden Umbau als Ereignis "adaptiv:weg" (detail: weg, titel, quelle, bausteine).
   Mit „Bewegung reduzieren“ im System gibt es keinen Aufbau: Die Seite wechselt sofort.
   ===================================================================== */
(function () {
  'use strict';
  var datenEl = document.getElementById('adaptiv-daten');
  var main = document.querySelector('main');
  if (!datenEl || !main) return;
  var cfg;
  try { cfg = JSON.parse(datenEl.textContent); } catch (e) { console.error('adaptiv-daten: kein gültiges JSON', e); return; }

  var html = document.documentElement;
  var T = {
    ansicht: 'Ansicht', waehlen: 'Ansicht wählen', alles: 'Ganze Seite ansehen', bau: 'Ihre Seite wird zusammengestellt',
    fertig: 'Zusammengestellt', mehr: 'Weitere Themen', mehr_text: 'Diese Abschnitte gehören nicht zu Ihrer Ansicht. Sie können sie dazuholen.',
    ja: 'Ja, gern', nein: 'Nein, danke', link: 'Passend zu Ihrem Link zeigen wir Ihnen die Ansicht', ok: 'Gut so', schliessen: 'Schließen',
    ganze: 'Ganze Seite', vorhang: 'Ihre Seite wird gebaut', vorhang_fertig: 'Ihre Seite steht', weitere: 'weitere Abschnitte',
    ueberspringen: 'Klicken oder eine Taste drücken, um zu überspringen', ueberspringen_touch: 'Tippen, um zu überspringen'
  };
  Object.keys(cfg.texte || {}).forEach(function (k) { T[k] = cfg.texte[k]; });
  var KEY = cfg.speicher || 'adaptiv-weg';
  var SCHWELLE = cfg.schwelle || 3;
  var VERWEILEN = (cfg.verweilen_sekunden || 6) * 1000;
  function rm() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function neu(tag, klasse, text) { var e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; }

  // Sperre bis zur Wahl: erst wenn der Besucher gewählt hat, steht mehr als Einstieg und Auswahl auf der Seite
  var TOR = !!cfg.tor;
  var torOffen = !TOR;
  function torZu() { return !torOffen; }
  function torAuf() { if (torOffen) return; torOffen = true; html.classList.remove('adaptiv-tor'); }
  function hinterTor(el) {
    return !!(el && el.closest && (el.closest('main > [data-baustein]') || el.closest('[data-adaptiv-nach-tor]') || el.closest('.adaptiv-mehr')));
  }

  var wege = {}, reihe = [];
  (cfg.wege || []).forEach(function (w) { if (w && w.id) { wege[w.id] = w; reihe.push(w.id); } });

  // ---------------------------------------------------------------- Bausteine einsammeln
  var start = main.querySelector('[data-adaptiv-start]');
  var alle = Array.prototype.filter.call(main.children, function (el) { return el.hasAttribute('data-baustein'); });
  var urOrdnung = alle.slice();
  var nach = {};
  alle.forEach(function (el) { nach[el.getAttribute('data-baustein')] = el; });
  function name(el) { return el.getAttribute('data-baustein-name') || el.getAttribute('data-baustein'); }
  function nurWeg(el) { var v = el.getAttribute('data-nur-weg'); return v ? v.split(/\s+/) : null; }
  function gepruefte(liste) {   // nur Bausteine, die es auf der Seite gibt, jeder nur einmal
    var gesehen = {};
    return (liste || []).filter(function (n) { if (!nach[n] || gesehen[n]) return false; gesehen[n] = true; return true; });
  }

  // ---------------------------------------------------------------- Texte, Navigation, Knöpfe merken
  var wegTexte = Array.prototype.slice.call(document.querySelectorAll('[data-weg-text]')).map(function (el) {
    var karte = {};
    try { karte = JSON.parse(el.getAttribute('data-weg-text')); } catch (e) { console.error('data-weg-text: kein gültiges JSON', el); }
    return { el: el, ur: el.textContent, karte: karte };
  });
  var navs = Array.prototype.slice.call(document.querySelectorAll('[data-adaptiv-nav]')).map(function (el) {
    return { el: el, ur: el.innerHTML, vorlage: el.firstElementChild ? el.firstElementChild.cloneNode(true) : null };
  });
  var ctas = Array.prototype.slice.call(document.querySelectorAll('[data-adaptiv-cta]')).map(function (el) {
    var t = el.querySelector('[data-cta-text]') || el;   // Text in einem eigenen <span>, damit ein Pfeil im Knopf bleibt
    return { el: el, t: t, text: t.textContent, href: el.getAttribute('href'), ur: {} };
  });
  var nurWegEls = Array.prototype.filter.call(document.querySelectorAll('[data-nur-weg]'), function (el) { return !el.hasAttribute('data-baustein'); });
  var karten = Array.prototype.slice.call(document.querySelectorAll('[data-weg-wahl]'));

  // ---------------------------------------------------------------- Bedienteile der Engine
  var ansage = document.createElement('p');
  ansage.className = 'adaptiv-sr';
  ansage.setAttribute('aria-live', 'polite');
  document.body.appendChild(ansage);

  var slot = document.querySelector('[data-adaptiv-anzeige]');
  var chip = null, menue = null;
  if (slot) {
    chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'adaptiv-chip';
    chip.setAttribute('aria-haspopup', 'true');
    chip.setAttribute('aria-expanded', 'false');
    chip.hidden = true;
    menue = document.createElement('div');
    menue.className = 'adaptiv-menue';
    menue.hidden = true;
    menue.setAttribute('role', 'group');
    menue.setAttribute('aria-label', T.waehlen);
    slot.appendChild(chip);
    slot.appendChild(menue);
    chip.addEventListener('click', function () { menueAuf(chip.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', function (e) { if (!slot.contains(e.target)) menueAuf(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menue.hidden) { menueAuf(false); chip.focus(); } });
  }
  function menueAuf(auf) {
    if (!menue) return;
    if (auf && bau) { clearTimeout(bauTimer); bau.classList.remove('an', 'fertig'); }
    if (auf) {
      menue.textContent = '';
      reihe.concat(['']).forEach(function (id) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'adaptiv-menue__punkt';
        b.textContent = id ? (wege[id].titel || id) : T.alles;
        b.setAttribute('aria-pressed', String((id || null) === aktuell));
        b.addEventListener('click', function () { menueAuf(false); waehle(id || null, { quelle: 'menue' }); });
        menue.appendChild(b);
      });
    }
    menue.hidden = !auf;
    chip.setAttribute('aria-expanded', String(auf));
    if (auf) { var erstes = menue.querySelector('[aria-pressed="true"]') || menue.firstChild; if (erstes) erstes.focus(); }
  }

  var mehr = document.createElement('section');
  mehr.className = 'adaptiv-mehr';
  mehr.hidden = true;
  mehr.setAttribute('aria-labelledby', 'adaptiv-mehr-titel');
  main.appendChild(mehr);

  // ---------------------------------------------------------------- Ansicht anwenden
  var aktuell = null;      // Id des Wegs oder null für die ganze Seite
  var bereit = false;      // erst nach dem ersten Aufbau gilt „gleiche Ansicht, nichts tun“
  var sichtbar = [];       // Bausteine der aktuellen Ansicht in Reihenfolge

  function liste(weg) {
    if (!weg) return urOrdnung.filter(function (el) { var n = nurWeg(el); return !n || n.indexOf('standard') > -1; })
      .map(function (el) { return el.getAttribute('data-baustein'); });
    return gepruefte(wege[weg].bausteine);
  }

  function ordne(namen) {
    var els = namen.map(function (n) { return nach[n]; });
    var ref = start ? start.nextSibling : main.firstChild;
    els.forEach(function (el) { main.insertBefore(el, ref); ref = el.nextSibling; el.hidden = false; });
    alle.forEach(function (el) { if (els.indexOf(el) < 0) { el.hidden = true; main.insertBefore(el, mehr); } });
    main.appendChild(mehr);
    sichtbar = els;
  }

  function texte(weg) {
    wegTexte.forEach(function (t) {
      var neu = weg && Object.prototype.hasOwnProperty.call(t.karte, weg) ? t.karte[weg] : t.ur;
      if (t.el.textContent !== neu) t.el.textContent = neu;
    });
    nurWegEls.forEach(function (el) { var n = nurWeg(el); el.hidden = n.indexOf(weg || 'standard') < 0; });
    var w = weg && wege[weg];
    navs.forEach(function (n) {
      if (!w || !w.nav || !n.vorlage) { n.el.innerHTML = n.ur; return; }
      n.el.textContent = '';
      w.nav.forEach(function (p) {
        var item = n.vorlage.cloneNode(true);
        var a = item.tagName === 'A' ? item : item.querySelector('a');
        if (!a) return;
        a.textContent = p.text;
        a.setAttribute('href', p.ziel);
        a.removeAttribute('data-tor-weg');
        n.el.appendChild(item);
      });
    });
    ctas.forEach(function (c) {
      c.t.textContent = w && w.cta ? w.cta.text : c.text;
      c.el.setAttribute('href', w && w.cta ? w.cta.ziel : c.href);
      datenSetzen(c, w && w.cta ? w.cta.daten : null);
    });
    karten.forEach(function (k) { k.setAttribute('aria-pressed', String(k.getAttribute('data-weg-wahl') === weg)); });
    if (chip) {
      chip.hidden = !weg;
      chip.innerHTML = '';
      if (weg) {
        var vor = document.createElement('span');
        vor.className = 'adaptiv-chip__vor';
        vor.textContent = T.ansicht + ': ';
        chip.appendChild(vor);
        var s = document.createElement('strong');
        s.textContent = w.kurz || w.titel || weg;
        chip.appendChild(s);
        chip.insertAdjacentHTML('beforeend', '<svg class="adaptiv-chip__pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');
        chip.setAttribute('aria-label', T.ansicht + ': ' + (w.titel || weg) + '. ' + T.waehlen);
      }
    }
  }

  // data-* eines Knopfs je Weg: erst die alten Werte zurück, dann die des Wegs (null entfernt das Attribut)
  function datenSetzen(c, d) {
    Object.keys(c.ur).forEach(function (k) {
      if (c.ur[k] === null) c.el.removeAttribute('data-' + k); else c.el.setAttribute('data-' + k, c.ur[k]);
    });
    if (!d) return;
    Object.keys(d).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(c.ur, k)) c.ur[k] = c.el.hasAttribute('data-' + k) ? c.el.getAttribute('data-' + k) : null;
      if (d[k] === null) c.el.removeAttribute('data-' + k); else c.el.setAttribute('data-' + k, d[k]);
    });
  }

  function mehrLeiste() {
    var fehlt = alle.filter(function (el) { return el.hidden && !nurWeg(el); });
    mehr.hidden = !aktuell;
    if (!aktuell) return;
    mehr.innerHTML = '';
    var inner = document.createElement('div');
    inner.className = 'adaptiv-mehr__in';
    var h = document.createElement('h2');
    h.id = 'adaptiv-mehr-titel';
    h.textContent = T.mehr;
    var p = document.createElement('p');
    p.textContent = T.mehr_text;
    var reiheEl = document.createElement('div');
    reiheEl.className = 'adaptiv-mehr__reihe';
    fehlt.forEach(function (el) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'adaptiv-mehr__chip';
      b.textContent = '+ ' + name(el);
      b.addEventListener('click', function () { dazu(el, true); });
      reiheEl.appendChild(b);
    });
    var alles = document.createElement('button');
    alles.type = 'button';
    alles.className = 'adaptiv-mehr__alles';
    alles.textContent = T.alles;
    alles.addEventListener('click', function () { waehle(null, { quelle: 'mehr' }); });
    reiheEl.appendChild(alles);
    inner.appendChild(h);
    if (fehlt.length) inner.appendChild(p);
    inner.appendChild(reiheEl);
    mehr.appendChild(inner);
  }

  // Einen ausgeblendeten Baustein in die aktuelle Ansicht holen (Chip, Link, Chat)
  function dazu(el, springen) {
    if (!el.hidden) return el;
    main.insertBefore(el, mehr);
    el.hidden = false;
    sichtbar.push(el);
    mehrLeiste();
    if (springen) {
      springe(el, false);
      aufbauen([el], false);
      fokus(el);
    }
    return el;
  }
  function sichtbarMachen(ziel) {
    if (!ziel) return;
    var b = ziel.closest ? ziel.closest('[data-baustein]') : null;
    if (b && b.hidden) dazu(b, false);
  }

  function fokus(el) {
    var h = el.querySelector('h2, h3');
    if (!h) return;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }

  function springe(el, weich) { el.scrollIntoView({ behavior: weich && !rm() ? 'smooth' : 'auto', block: 'start' }); }
  function titelVon(weg) { return weg ? (wege[weg].titel || weg) : T.ganze; }

  // ---------------------------------------------------------------- Sichtbarer Aufbau
  // 1) Teile: Was vom Abschnitt gerade im Bild ist, fliegt in Stücken an seinen Platz (Überschriften, Absätze,
  //    Listenpunkte, Bilder, Knöpfe, Felder). Karten und Flächen blenden vorher kurz auf. Nur transform und opacity.
  //    Jede Animation hat nur ein Startbild mit offset: 0; das Ziel ist der normale Zustand (ohne offset wäre es umgekehrt).
  var STUECK = cfg.stuecke || 'h2, h3, p, li, summary, img, .btn, .link, label, legend, .option, .chip, input, textarea, .umschalter, .tag__uhr, .zahl, .wahl';
  var FLAECHE = cfg.flaechen || '.ware, .paket, .karte-gross, .karte-info, .nach__karte, .check__ergebnis, .rechner__karte, .form, .tag__karte, .ui-card, .warnung';
  function zufall(i) { var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function stuecke(els, start) {
    if (rm() || !document.body.animate) return;
    document.dispatchEvent(new CustomEvent('adaptiv:aufbau', { detail: { bausteine: els.slice() } }));
    var vh = window.innerHeight, vw = window.innerWidth;
    var kopf = document.querySelector('.nav');
    var oben = kopf ? Math.max(0, kopf.getBoundingClientRect().bottom) : 0;
    function imBild(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > oben && r.top < vh; }
    var flaechen = [], teile = [];
    els.forEach(function (b) {
      if (b.hidden || !imBild(b)) return;
      Array.prototype.forEach.call(b.querySelectorAll(FLAECHE), function (f) { if (imBild(f)) flaechen.push(f); });
      Array.prototype.forEach.call(b.querySelectorAll(STUECK), function (t) {
        if (teile.length >= 44) return;
        for (var p = t.parentElement; p && p !== b; p = p.parentElement) { if (teile.indexOf(p) > -1) return; }   // gehört zu einem größeren Stück
        if (!imBild(t) || getComputedStyle(t).display === 'inline') return;
        teile.push(t);
      });
    });
    var n = teile.length, schritt = Math.min(40, 600 / Math.max(n, 1)), t0 = start || 0;
    flaechen.forEach(function (f, i) {
      f.animate([{ opacity: 0, transform: 'scale(0.95)', offset: 0 }], { duration: 460, delay: t0 + i * 60, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
    });
    teile.forEach(function (t, i) {
      var r = t.getBoundingClientRect(), kf;
      if (r.width > vw * 0.55 || r.height > vh * 0.5) {
        kf = [{ opacity: 0, transform: 'scale(0.94)', offset: 0 }];   // große Bilder und Flächen fliegen nicht, sie setzen sich
      } else {
        var links = r.left + r.width / 2 < vw / 2;
        var dx = (links ? -1 : 1) * (50 + zufall(i) * 90);
        var dy = (zufall(i + 7) - 0.4) * 120;
        var dreh = (zufall(i + 13) - 0.5) * 16;
        kf = [{ opacity: 0, transform: 'translate(' + dx.toFixed(0) + 'px, ' + dy.toFixed(0) + 'px) rotate(' + dreh.toFixed(1) + 'deg) scale(0.9)', offset: 0 }];
      }
      t.animate(kf, { duration: 660, delay: t0 + 80 + i * schritt, easing: 'cubic-bezier(0.22, 1.18, 0.36, 1)', fill: 'backwards' });
    });
  }

  // 2) Leiste unten: listet die Abschnitte der Ansicht (Menü, Vorschlag, Chat, „Weitere Themen“)
  var bau = null, bauTimer = 0;
  function aufbauen(els, mitLeiste, titel) {
    if (rm()) return;
    stuecke(els, 0);
    if (!mitLeiste) return;
    if (!bau) {
      bau = document.createElement('div');
      bau.className = 'adaptiv-bau';
      bau.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bau);
    }
    clearTimeout(bauTimer);
    bau.innerHTML = '';
    var kopf = neu('p', 'adaptiv-bau__kopf', T.bau);
    var reiheEl = neu('div', 'adaptiv-bau__reihe');
    els.forEach(function (el, i) {
      var c = neu('span', 'adaptiv-bau__teil');
      c.style.setProperty('--i', i);
      c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      c.appendChild(document.createTextNode(name(el)));
      reiheEl.appendChild(c);
    });
    bau.appendChild(kopf);
    bau.appendChild(reiheEl);
    bau.classList.remove('an', 'fertig');
    void bau.offsetWidth;   // Neustart der Übergänge
    bau.classList.add('an');
    var dauer = Math.min(els.length, 8) * 90 + 420;
    bauTimer = setTimeout(function () {
      kopf.textContent = T.fertig + ': ' + titel;
      bau.classList.add('fertig');
      bauTimer = setTimeout(function () { bau.classList.remove('an', 'fertig'); }, 900);
    }, dauer);
  }

  // 3) Vorhang (Wahl einer Karte, Links an der Sperre): Nachtblau öffnet sich vom Klick aus über den ganzen Bildschirm,
  //    der Bauplan der Ansicht setzt sich Stein für Stein zusammen, darunter wird die Seite umgebaut. Dann hebt sich
  //    der Vorhang und die Teile des ersten Abschnitts fliegen an ihren Platz. Klick, Taste oder Scrollen überspringt.
  var vorhangEl = null, vorhangLauf = 0;
  var STEIN = 70, MAX_STEINE = 8;
  function vorhang(weg, o) {
    var lauf = ++vorhangLauf;
    var titel = titelVon(weg);
    var namen = o.bausteine ? gepruefte(o.bausteine) : liste(weg);
    if (!namen.length) namen = liste(weg);
    if (!vorhangEl) {
      vorhangEl = neu('div', 'adaptiv-vorhang');
      vorhangEl.setAttribute('aria-hidden', 'true');
      vorhangEl.hidden = true;
      document.body.appendChild(vorhangEl);
    }
    var v = vorhangEl;
    v.innerHTML = '';
    var innen = neu('div', 'adaptiv-vorhang__in');
    var kopf = neu('p', 'adaptiv-vorhang__kopf', T.vorhang);
    var plan = neu('ol', 'adaptiv-vorhang__plan');
    var steine = namen.length > MAX_STEINE ? namen.slice(0, MAX_STEINE - 1) : namen;
    steine.forEach(function (n, i) {
      var li = neu('li');
      li.style.setProperty('--i', i);
      li.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
      li.appendChild(neu('span', '', name(nach[n])));
      var skizze = neu('i');
      skizze.style.setProperty('--w', (30 + Math.round(zufall(i + 3) * 40)) + '%');
      li.appendChild(skizze);
      plan.appendChild(li);
    });
    if (steine.length < namen.length) {
      var rest = neu('li', 'adaptiv-vorhang__rest');
      rest.style.setProperty('--i', steine.length);
      rest.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
      rest.appendChild(neu('span', '', '+ ' + (namen.length - steine.length) + ' ' + T.weitere));
      plan.appendChild(rest);
    }
    var zahl = plan.children.length;
    var balken = neu('div', 'adaptiv-vorhang__balken');
    balken.appendChild(neu('i'));
    innen.appendChild(kopf);
    innen.appendChild(neu('p', 'adaptiv-vorhang__titel', titel));
    innen.appendChild(plan);
    innen.appendChild(balken);
    var tippen = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;
    innen.appendChild(neu('p', 'adaptiv-vorhang__tipp', tippen ? T.ueberspringen_touch : T.ueberspringen));
    v.appendChild(innen);
    v.style.setProperty('--n', zahl);
    var x = window.innerWidth / 2, y = window.innerHeight / 2;
    if (o.von && o.von.getBoundingClientRect) {
      var r = o.von.getBoundingClientRect();
      if (r.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
    }
    v.style.setProperty('--x', Math.round(x) + 'px');
    v.style.setProperty('--y', Math.round(y) + 'px');
    v.className = 'adaptiv-vorhang';
    v.hidden = false;
    void v.offsetWidth;
    v.classList.add('adaptiv-vorhang--auf');
    if (bau) { clearTimeout(bauTimer); bau.classList.remove('an', 'fertig'); }
    toastZu();
    ansage.textContent = T.vorhang + ': ' + titel + '.';

    var phase = 0, uhren = [];
    function ziel() { return o.ziel && !o.ziel.hidden ? o.ziel : sichtbar[0]; }
    function umbau() {
      if (phase > 0) return;
      phase = 1;
      anwenden(weg, o);
      var z = ziel();
      if (z) springe(z, false);
      if (o.hash && o.ziel && o.ziel.id) { try { history.pushState(null, '', '#' + o.ziel.id); } catch (e) {} }
      v.classList.add('adaptiv-vorhang--bauen');
    }
    function heben() {
      if (phase > 1 || lauf !== vorhangLauf) return;
      umbau();
      phase = 2;
      uhren.forEach(clearTimeout);
      hoeren(false);
      kopf.textContent = T.vorhang_fertig;
      v.classList.add('adaptiv-vorhang--fertig', 'adaptiv-vorhang--hoch');
      var z = ziel();
      if (z) fokus(z);
      requestAnimationFrame(function () { stuecke(sichtbar, 160); });
      setTimeout(function () { if (lauf === vorhangLauf) { v.hidden = true; v.className = 'adaptiv-vorhang'; } }, 640);
    }
    function weiter(e) {
      if (e.type === 'keydown') {
        if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
        if ([' ', 'Enter', 'Escape', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].indexOf(e.key) > -1) e.preventDefault();
      }
      heben();
    }
    function hoeren(an) {
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) {
        if (an) window.addEventListener(t, weiter, { capture: true, passive: t !== 'keydown' });
        else window.removeEventListener(t, weiter, { capture: true });
      });
    }
    hoeren(true);
    var bauzeit = zahl * STEIN + 420;
    uhren.push(setTimeout(umbau, 440));
    uhren.push(setTimeout(function () { if (phase === 1) { kopf.textContent = T.vorhang_fertig; v.classList.add('adaptiv-vorhang--fertig'); } }, 440 + bauzeit));
    uhren.push(setTimeout(heben, 440 + bauzeit + 320));
  }

  // ---------------------------------------------------------------- Weg wählen
  // optionen: quelle (karte, anker, menue, link, chat, vorschlag, mehr, speicher, start, ki, skript), scrollen, animieren,
  //           bausteine (Bauplan), vorhang (großer Aufbau), von (Element, von dem der Aufbau ausgeht), ziel (Sprungziel), hash
  function fokusNachWahl(o) { return ['karte', 'menue', 'vorschlag', 'mehr', 'anker'].indexOf(o.quelle) > -1; }
  function waehle(weg, optionen) {
    var o = optionen || {};
    if (weg && !wege[weg]) return;
    weg = weg || null;
    var amTor = torZu() && o.quelle !== 'start';
    var gleich = bereit && !amTor && weg === aktuell && !o.bausteine;
    if (gleich) {   // nichts umzubauen: nur zum Ziel
      var z0 = o.ziel || sichtbar[0];
      if (o.scrollen !== false && z0) { springe(z0, true); if (fokusNachWahl(o)) fokus(z0); }
      return;
    }
    if (o.vorhang && !rm()) { vorhang(weg, o); return; }
    anwenden(weg, o);
    var animieren = o.animieren !== false;
    var ziel = o.ziel && !o.ziel.hidden ? o.ziel : sichtbar[0];
    if (o.scrollen !== false && ziel) {
      springe(ziel, !animieren);   // mit Aufbau sofort hin, damit die Teile im Bild zusammenfliegen
      if (fokusNachWahl(o)) fokus(ziel);
    }
    if (animieren) requestAnimationFrame(function () { aufbauen(sichtbar, true, titelVon(aktuell)); });
  }

  // Ansicht herstellen: Reihenfolge, Texte, Navigation, Speicher, Ansage, Ereignis
  function anwenden(weg, o) {
    if (o.quelle !== 'start') torAuf();
    bereit = true;
    aktuell = weg || null;
    var namen = o.bausteine ? gepruefte(o.bausteine) : liste(aktuell);
    if (!namen.length) namen = liste(aktuell);
    ordne(namen);
    texte(aktuell);
    mehrLeiste();
    if (aktuell) html.setAttribute('data-weg', aktuell); else html.removeAttribute('data-weg');
    html.classList.add('adaptiv-bereit');
    try {
      if (aktuell) sessionStorage.setItem(KEY, aktuell);
      else if (TOR && torOffen) sessionStorage.setItem(KEY, '*');   // ganze Seite gewählt: beim Neuladen keine Sperre mehr
      else sessionStorage.removeItem(KEY);
    } catch (e) {}
    var titel = titelVon(aktuell);
    ansage.textContent = T.ansicht + ' „' + titel + '“: ' + sichtbar.map(name).join(', ') + '.';
    document.dispatchEvent(new CustomEvent('adaptiv:weg', { detail: { weg: aktuell, titel: aktuell ? titel : '', quelle: o.quelle || '', bausteine: sichtbar.map(function (el) { return el.getAttribute('data-baustein'); }) } }));
  }

  // ---------------------------------------------------------------- Hinweis und Vorschlag (eine Leiste unten)
  var toast = null;
  function zeigeToast(text, knoepfe) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'adaptiv-toast';
      toast.setAttribute('role', 'region');
      toast.setAttribute('aria-label', T.ansicht);
      document.body.appendChild(toast);
    }
    toast.innerHTML = '';
    var p = document.createElement('p');
    p.setAttribute('aria-live', 'polite');
    p.textContent = text;
    var r = document.createElement('div');
    r.className = 'adaptiv-toast__knoepfe';
    knoepfe.forEach(function (k, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = i === 0 ? 'adaptiv-toast__ja' : 'adaptiv-toast__nein';
      b.textContent = k.text;
      b.addEventListener('click', function () { toastZu(); if (k.tun) k.tun(); });
      r.appendChild(b);
    });
    toast.appendChild(p);
    toast.appendChild(r);
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add('an'); });
  }
  function toastZu() {
    if (!toast) return;
    toast.classList.remove('an');
    setTimeout(function () { if (!toast.classList.contains('an')) toast.hidden = true; }, rm() ? 0 : 260);
  }

  // ---------------------------------------------------------------- Signale
  function norm(s) {
    return ' ' + String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, ' ') + ' ';
  }
  // 1) Herkunft: ?weg=… oder Wörter aus der Werbeanzeige (utm_*)
  function ausLink() {
    var p;
    try { p = new URLSearchParams(location.search); } catch (e) { return null; }
    var direkt = p.get('weg');
    if (direkt && wege[direkt]) return direkt;
    var text = norm(['utm_campaign', 'utm_term', 'utm_content', 'kw'].map(function (k) { return p.get(k) || ''; }).join(' '));
    if (!text.trim()) return null;
    var best = null, punkte = 0;
    reihe.forEach(function (id) {
      var s = wege[id].signale || {}, n = 0;
      (s.worte || []).forEach(function (w) { var x = norm(w).trim(); if (x && text.indexOf(' ' + x) > -1) n += x.length; });
      if (n > punkte) { punkte = n; best = id; }
    });
    return best;
  }

  // 2) Verhalten: Verweilen und Klicks geben Punkte, ab der Schwelle ein Vorschlag (einmal je Besuch)
  var punkte = {}, vorgeschlagen = false;
  try { vorgeschlagen = sessionStorage.getItem(KEY + '-vorschlag') === '1'; } catch (e) {}
  function plus(id, n) {
    if (aktuell || vorgeschlagen || !n) return;
    punkte[id] = (punkte[id] || 0) + n;
    if (punkte[id] >= SCHWELLE) schlageVor(id);
  }
  function schlageVor(id) {
    vorgeschlagen = true;
    try { sessionStorage.setItem(KEY + '-vorschlag', '1'); } catch (e) {}
    if (html.classList.contains('berater-offen')) return;   // nicht über den offenen Chat legen
    var w = wege[id];
    zeigeToast(w.vorschlag || (T.ansicht + ' „' + w.titel + '“?'), [
      { text: T.ja, tun: function () { waehle(id, { quelle: 'vorschlag' }); } },
      { text: T.nein }
    ]);
  }
  var klickRegeln = [];
  reihe.forEach(function (id) {
    var k = (wege[id].signale || {}).klicks || {};
    Object.keys(k).forEach(function (sel) { klickRegeln.push({ weg: id, sel: sel, n: k[sel], zaehler: 0 }); });
  });
  document.addEventListener('click', function (e) {
    if (aktuell || !e.target.closest) return;
    klickRegeln.forEach(function (r) {
      if (r.zaehler < 2 && e.target.closest(r.sel)) { r.zaehler++; plus(r.weg, r.n); }
    });
  });
  if ('IntersectionObserver' in window) {
    var zeit = {};   // Baustein -> { seit, summe, fertig }
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var n = e.target.getAttribute('data-baustein'), z = zeit[n] || (zeit[n] = { seit: 0, summe: 0, fertig: false });
        if (e.isIntersecting) z.seit = Date.now();
        else if (z.seit) { z.summe += Date.now() - z.seit; z.seit = 0; }
      });
    }, { rootMargin: '-35% 0px -35% 0px' });
    alle.forEach(function (el) { io.observe(el); });
    setInterval(function () {
      if (aktuell || vorgeschlagen || document.hidden) return;
      Object.keys(zeit).forEach(function (n) {
        var z = zeit[n];
        if (z.fertig) return;
        var summe = z.summe + (z.seit ? Date.now() - z.seit : 0);
        if (summe < VERWEILEN) return;
        z.fertig = true;
        reihe.forEach(function (id) { var v = (wege[id].signale || {}).verweilen || {}; plus(id, v[n] || 0); });
      });
    }, 1000);
  }

  // 3) Chat: berater.js meldet "weg" und springt zu Zielen, die gerade ausgeblendet sein können
  document.addEventListener('berater:aktion', function (e) {
    var d = e.detail || {};
    if (d.name === 'weg' && wege[d.wert]) waehle(d.wert, { quelle: 'chat', scrollen: false });
  });
  document.addEventListener('berater:ziel', function (e) {
    var z = e.detail && e.detail.ziel;
    if (torZu()) { if (hinterTor(z)) waehle(null, { quelle: 'chat', scrollen: false }); return; }
    sichtbarMachen(z);
  });

  // Links auf Abschnitte, die gerade nicht zur Ansicht gehören (Fußzeile, Texte): Abschnitt dazuholen
  // An der Sperre: Link öffnet die Seite mit Aufbau und springt zum Ziel (Kopfzeile, Knöpfe, Menü)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var ziel = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!ziel) return;
    if (torZu() && hinterTor(ziel)) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var w = a.getAttribute('data-tor-weg');
      waehle(w && wege[w] ? w : null, { quelle: 'anker', vorhang: true, von: a, ziel: ziel, hash: true });
      return;
    }
    sichtbarMachen(ziel);
  }, true);
  window.addEventListener('hashchange', function () {
    if (location.hash.length < 2) return;
    var z = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!z) return;
    if (torZu() && hinterTor(z)) { waehle(null, { quelle: 'anker', ziel: z, animieren: false }); return; }
    sichtbarMachen(z);
  });

  // Startkarten
  karten.forEach(function (k) {
    k.addEventListener('click', function () { waehle(k.getAttribute('data-weg-wahl'), { quelle: 'karte', vorhang: true, von: k }); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-weg-alles]'), function (b) {
    b.addEventListener('click', function () { waehle(null, { quelle: 'karte', vorhang: true, von: b }); });
  });

  // ---------------------------------------------------------------- Start: Link, sonst gewählter Weg dieses Besuchs
  var vonLink = ausLink(), gemerkt = null;
  try { gemerkt = sessionStorage.getItem(KEY); } catch (e) {}
  var hashZiel = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  // Sperre nur beim ersten Besuch ohne Ziel: Wer mit Weg, Werbelink, Sprungziel oder schon gewählt kommt, sieht die Seite
  if (vonLink || hashZiel || gemerkt === '*' || (gemerkt && wege[gemerkt])) torAuf();
  if (TOR && torZu()) html.classList.add('adaptiv-tor');
  if (vonLink) {
    waehle(vonLink, { quelle: 'link', scrollen: false, animieren: false });
    zeigeToast(T.link + ' „' + (wege[vonLink].titel || vonLink) + '“.', [
      { text: T.ok },
      { text: T.alles, tun: function () { waehle(null, { quelle: 'mehr', scrollen: false }); } }
    ]);
  } else if (gemerkt && wege[gemerkt]) {
    waehle(gemerkt, { quelle: 'speicher', scrollen: false, animieren: false });
  } else {
    waehle(null, { quelle: gemerkt === '*' ? 'speicher' : 'start', scrollen: false, animieren: false });
  }
  if (location.hash.length > 1) {
    var h = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (h) { sichtbarMachen(h); h.scrollIntoView(); }
  }

  window.adaptiv = {
    waehle: function (weg) { waehle(weg || null, { quelle: 'skript' }); },
    // Bauplan von außen, z. B. später von einer KI: { weg: "planen", bausteine: ["dach-check", "vergleich"] }
    plan: function (p) {
      if (!p || (p.weg && !wege[p.weg])) return false;
      var namen = gepruefte(p.bausteine);
      if (!namen.length) return false;
      waehle(p.weg || aktuell, { quelle: p.quelle || 'ki', bausteine: namen, scrollen: p.scrollen !== false });
      return true;
    },
    zeige: function (id) { var el = nach[id] || document.getElementById(id); if (el) sichtbarMachen(el); },
    weg: function () { return aktuell; },
    tor: function () { return torZu(); },
    wege: function () { return reihe.slice(); },
    bausteine: function () { return alle.map(function (el) { return el.getAttribute('data-baustein'); }); }
  };
})();
