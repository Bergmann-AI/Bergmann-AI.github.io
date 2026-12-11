/* =====================================================================
   Adaptive Seite (NEU 11.12.2026, Bergmann AI)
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

   Woran die Seite die Absicht erkennt (nur im Browser, nichts wird verschickt oder gespeichert,
   nur der gewählte Weg für diesen Besuch in sessionStorage):
   1. Der Besucher wählt eine Startkarte (oder im Menü „Ansicht“).
   2. Herkunft: ?weg=stoerung oder Wörter in utm_campaign, utm_term, utm_content. Baut sofort um, mit Hinweis.
   3. Verhalten: Verweilen in Abschnitten und Klicks geben Punkte. Ab der Schwelle nur ein Vorschlag, nie ein Sprung.
   4. Chat: berater.js meldet "weg" (aus einem Satz wie „Meine Anlage zeigt einen Fehler“).

   Für die KI später: window.adaptiv.plan({ weg, bausteine: [...] }) nimmt einen Bauplan an.
   Unbekannte Bausteine werden verworfen. So kann eine KI nur zusammenstellen, nie Inhalte erfinden.
   Die Seite meldet jeden Umbau als Ereignis "adaptiv:weg" (detail: weg, titel, quelle, bausteine).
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
    ja: 'Ja, gern', nein: 'Nein, danke', link: 'Passend zu Ihrem Link zeigen wir Ihnen die Ansicht', ok: 'Gut so', schliessen: 'Schließen'
  };
  Object.keys(cfg.texte || {}).forEach(function (k) { T[k] = cfg.texte[k]; });
  var KEY = cfg.speicher || 'adaptiv-weg';
  var SCHWELLE = cfg.schwelle || 3;
  var VERWEILEN = (cfg.verweilen_sekunden || 6) * 1000;
  function rm() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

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
    return { el: el, text: el.textContent, href: el.getAttribute('href') };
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
        n.el.appendChild(item);
      });
    });
    ctas.forEach(function (c) {
      c.el.textContent = w && w.cta ? w.cta.text : c.text;
      c.el.setAttribute('href', w && w.cta ? w.cta.ziel : c.href);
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
      el.scrollIntoView({ behavior: rm() ? 'auto' : 'smooth', block: 'start' });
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

  // ---------------------------------------------------------------- Sichtbarer Aufbau
  var bau = null, bauTimer = 0;
  function aufbauen(els, mitLeiste, titel) {
    if (rm()) return;
    els.forEach(function (el, i) {
      if (!el.animate) return;
      el.animate([
        { opacity: 0, transform: 'translateY(56px) scale(0.98)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 640, delay: Math.min(i, 6) * 120, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' });
    });
    if (!mitLeiste) return;
    if (!bau) {
      bau = document.createElement('div');
      bau.className = 'adaptiv-bau';
      bau.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bau);
    }
    clearTimeout(bauTimer);
    bau.innerHTML = '';
    var kopf = document.createElement('p');
    kopf.className = 'adaptiv-bau__kopf';
    kopf.textContent = T.bau;
    var reiheEl = document.createElement('div');
    reiheEl.className = 'adaptiv-bau__reihe';
    els.forEach(function (el, i) {
      var c = document.createElement('span');
      c.className = 'adaptiv-bau__teil';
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

  // ---------------------------------------------------------------- Weg wählen
  // optionen: quelle (karte, menue, link, chat, vorschlag, speicher, ki), scrollen, animieren
  function waehle(weg, optionen) {
    var o = optionen || {};
    if (weg && !wege[weg]) return;
    var gleich = bereit && (weg || null) === aktuell && !o.bausteine;
    bereit = true;
    aktuell = weg || null;
    var namen = o.bausteine ? gepruefte(o.bausteine) : liste(aktuell);
    if (!namen.length) namen = liste(aktuell);
    if (!gleich) {
      ordne(namen);
      texte(aktuell);
      mehrLeiste();
    }
    if (aktuell) html.setAttribute('data-weg', aktuell); else html.removeAttribute('data-weg');
    html.classList.add('adaptiv-bereit');
    try { if (aktuell) sessionStorage.setItem(KEY, aktuell); else sessionStorage.removeItem(KEY); } catch (e) {}
    var titel = aktuell ? (wege[aktuell].titel || aktuell) : T.alles;
    ansage.textContent = T.ansicht + ' „' + titel + '“: ' + sichtbar.map(name).join(', ') + '.';

    var animieren = o.animieren !== false;
    var scrollen = o.scrollen !== false;
    var ziel = sichtbar[0];
    if (scrollen && ziel) {
      ziel.scrollIntoView({ behavior: rm() ? 'auto' : 'smooth', block: 'start' });
      if (o.quelle === 'karte' || o.quelle === 'menue' || o.quelle === 'vorschlag' || o.quelle === 'mehr') fokus(ziel);
    }
    if (animieren && !gleich) requestAnimationFrame(function () { aufbauen(sichtbar, true, titel); });
    if (!gleich || o.bausteine) {
      document.dispatchEvent(new CustomEvent('adaptiv:weg', { detail: { weg: aktuell, titel: aktuell ? titel : '', quelle: o.quelle || '', bausteine: sichtbar.map(function (el) { return el.getAttribute('data-baustein'); }) } }));
    }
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
  document.addEventListener('berater:ziel', function (e) { sichtbarMachen(e.detail && e.detail.ziel); });

  // Links auf Abschnitte, die gerade nicht zur Ansicht gehören (Fußzeile, Texte): Abschnitt dazuholen
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var ziel = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    sichtbarMachen(ziel);
  }, true);
  window.addEventListener('hashchange', function () { if (location.hash.length > 1) sichtbarMachen(document.getElementById(decodeURIComponent(location.hash.slice(1)))); });

  // Startkarten
  karten.forEach(function (k) {
    k.addEventListener('click', function () { waehle(k.getAttribute('data-weg-wahl'), { quelle: 'karte' }); });
  });

  // ---------------------------------------------------------------- Start: Link, sonst gewählter Weg dieses Besuchs
  var vonLink = ausLink(), gemerkt = null;
  try { gemerkt = sessionStorage.getItem(KEY); } catch (e) {}
  if (vonLink) {
    waehle(vonLink, { quelle: 'link', scrollen: false, animieren: false });
    zeigeToast(T.link + ' „' + (wege[vonLink].titel || vonLink) + '“.', [
      { text: T.ok },
      { text: T.alles, tun: function () { waehle(null, { quelle: 'mehr', scrollen: false }); } }
    ]);
  } else if (gemerkt && wege[gemerkt]) {
    waehle(gemerkt, { quelle: 'speicher', scrollen: false, animieren: false });
  } else {
    waehle(null, { quelle: 'start', scrollen: false, animieren: false });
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
    wege: function () { return reihe.slice(); },
    bausteine: function () { return alle.map(function (el) { return el.getAttribute('data-baustein'); }); }
  };
})();
