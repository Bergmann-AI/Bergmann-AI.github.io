/* ==========================================================================
   Seite: Kopfzeile, Umschalter, Uhr gestalten (mit 3D aus uhr3d.js), Größen-Check, Auswahl und Anfrage.
   Namen, Farben und Preise der Uhren stehen nur in index.html an den Karten der Kollektion (data-uhr, data-name, data-farbe, data-preis).
   Die Auswahl bleibt nur in diesem Browser-Tab (sessionStorage). Es gibt keinen Kauf, nur eine Anfrage.
   ========================================================================== */
(function () {
  'use strict';
  var H = document.documentElement, $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var bewegt = H.classList.contains('bewegt'), M = {};
  try { M = JSON.parse($('#medien').textContent) || {}; } catch (e) {}
  function merke(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hole(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function text(el, t) { if (el && el.textContent !== t) el.textContent = t; }

  /* ---------- Kopfzeile: über dem Film durchsichtig, danach hell ---------- */
  var kopf = $('[data-kopf]'), film = $('[data-film]'), farbe = $('meta[name="theme-color"]');
  if (film) {
    var pruefeKopf = function () { var auf = film.getBoundingClientRect().bottom > kopf.offsetHeight; if (kopf.classList.contains('auf-film') !== auf) { kopf.classList.toggle('auf-film', auf); farbe.content = auf ? '#061a1f' : '#f6f9f9'; } };
    addEventListener('scroll', pruefeKopf, { passive: true }); addEventListener('resize', pruefeKopf); pruefeKopf();
  }

  /* ---------- Menü am Handy ---------- */
  var menue = $('#menue');
  if (menue) {
    $('[data-menue-auf]').addEventListener('click', function () { menue.showModal(); });
    $$('[data-menue-zu], a', menue).forEach(function (b) { b.addEventListener('click', function () { menue.close(); }); });
  }

  /* ---------- Sprünge: nah gleitet, weit springt (sonst rauscht der ganze Film durch) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var z = document.getElementById(a.getAttribute('href').slice(1)); if (!z) return;
    e.preventDefault(); var weit = Math.abs(z.getBoundingClientRect().top) > innerHeight * 2.4;
    z.scrollIntoView({ behavior: weit || !bewegt ? 'instant' : 'smooth', block: 'start' });
    try { history.pushState(null, '', a.getAttribute('href')); } catch (f) {}
    if (!z.hasAttribute('tabindex')) z.setAttribute('tabindex', '-1'); z.style.outline = 'none'; z.focus({ preventScroll: true });
  });

  /* ---------- Umschalter: die Marke gleitet zur Wahl ---------- */
  var wahlen = $$('.wahl').map(function (w) {
    var m = document.createElement('i'); m.className = 'wahl__marke'; m.setAttribute('aria-hidden', 'true'); w.appendChild(m); w.classList.add('hat-marke');
    var setze = function () { var s = $(':checked + span', w); if (!s || !s.offsetWidth) return; var l = s.parentNode; m.style.width = s.offsetWidth + 'px'; m.style.height = s.offsetHeight + 'px'; m.style.transform = 'translate(' + (l.offsetLeft + s.offsetLeft) + 'px,' + (l.offsetTop + s.offsetTop) + 'px)'; if (!w._an) { w._an = 1; void m.offsetWidth; m.classList.add('gleitet'); } };
    w.addEventListener('change', setze); if (window.ResizeObserver) new ResizeObserver(setze).observe(w); setze(); return setze;
  });
  function stelle(name, wert) { $$('input[name="' + name + '"]').forEach(function (r) { r.checked = r.value === String(wert); }); wahlen.forEach(function (f) { f(); }); }

  /* ---------- Uhren aus der Kollektion ---------- */
  var UHR = {};
  $$('[data-uhr]').forEach(function (k) { UHR[k.dataset.uhr] = { name: k.dataset.name, farbe: k.dataset.farbe, preis: +k.dataset.preis }; });
  var stand = Object.assign({ sorte: 'petrol', groesse: 42, gravur: '' }, hole('uhr-stand')); if (!UHR[stand.sorte]) stand.sorte = Object.keys(UHR)[0];
  var euro = function (n) { return n.toLocaleString('de-DE') + '\u00a0€'; };

  /* ---------- Bühne mit 3D-Uhr ---------- */
  var buehne = $('[data-buehne]'), leinwand = $('[data-3d]'), still = $('[data-still]'), u3 = null, blick = 'dreid';
  function wechsle(b) { blick = b; stelle('blick', b); if (u3) u3.blick(b); }
  function darf3d() {
    if (navigator.webdriver && !/[?&]effekt\b/.test(location.search) || /[?&]no3d\b/.test(location.search) || (navigator.connection || {}).saveData) return false;
    try { return !!(window.WebGL2RenderingContext && document.createElement('canvas').getContext('webgl2')); } catch (e) { return false; }
  }
  function lade3d() {
    import('./uhr3d.js').then(function (m) {
      return m.starten(leinwand, { sorte: stand.sorte, gravur: stand.gravur, name: UHR[stand.sorte].name, masz: stand.groesse + ' mm', verloren: function () { buehne.classList.remove('ist-3d'); u3 = null; } });
    }).then(function (u) { u3 = u; u.groesse(stand.groesse); u.blick(blick); buehne.classList.add('ist-3d'); wahlen.forEach(function (f) { f(); }); if (/[?&]debug\b/.test(location.search)) window.__uhr = u; })
      .catch(function (e) { console.warn('3D-Uhr nicht verfügbar, Standbild bleibt stehen.', e); });
  }
  if (buehne && darf3d() && window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); lade3d(); } }, { rootMargin: '90% 0px' }); io.observe(buehne);
  } else H.classList.add('no-3d');
  $$('input[name="blick"]').forEach(function (r) { r.addEventListener('change', function () { wechsle(r.value); }); });

  /* ---------- Kulisse: ruhiger Clip hinter der Uhr, mit Pause-Knopf ---------- */
  var kulisse = $('[data-kulisse]'), pause = $('[data-pause]');
  if (kulisse && M.kulisse && bewegt && !(navigator.connection || {}).saveData) {
    var hoch = matchMedia('(max-width: 999px)').matches, aus = false, sieht = false;
    var spiele = function () { if (aus || !sieht) { kulisse.pause(); return; } var p = kulisse.play(); if (p && p.then) p.then(function () { kulisse.classList.add('laeuft'); pause.hidden = false; }, function () {}); };
    new IntersectionObserver(function (es) { sieht = es[es.length - 1].isIntersecting; if (sieht && !kulisse.src) kulisse.src = (hoch && M.kulisse.hoch) || M.kulisse.quer; spiele(); }, { threshold: .15 }).observe(buehne);
    pause.addEventListener('click', function () { aus = !aus; pause.setAttribute('aria-label', aus ? 'Hintergrund abspielen' : 'Hintergrund anhalten'); $('use', pause).setAttribute('href', aus ? '#i-start' : '#i-pause'); spiele(); });
  }

  /* ---------- Gestalten ---------- */
  var gForm = $('[data-gestalten]'), gravur = $('[data-gravur]'), rest = $('[data-gravur-rest]'), REST = rest ? rest.textContent : '', dazu = $('[data-dazu]'), DAZU = dazu.textContent, meldung = $('[data-meldung]'), armUhr = $('[data-arm-uhr]'), endeUhr = $('[data-ende-uhr]');
  function male(was) {
    var u = UHR[stand.sorte]; merke('uhr-stand', stand);
    text($('[data-farbname]'), u.farbe); text($('[data-summe]'), euro(u.preis));
    still.src = 'assets/img/uhr-' + stand.sorte + '-800.webp'; still.alt = u.name + ': Stahluhr mit Zifferblatt in ' + u.farbe;
    armUhr.src = 'assets/img/oben-' + stand.sorte + '-600.webp';
    text(rest, stand.gravur ? 'Noch ' + (20 - stand.gravur.length) + ' Zeichen frei' : REST);
    if (u3) { if (was === 'sorte') u3.sorte(stand.sorte); if (was === 'groesse') u3.groesse(stand.groesse); if (was) u3.gravur(stand.gravur, u.name, stand.groesse + ' mm'); }
    if (was) { text(meldung, ''); zurueck(); }
    maleEnde();
  }
  function sorte(s) { if (!UHR[s]) return; stand.sorte = s; stelle('sorte', s); if (blick === 'rueck') wechsle('dreid'); male('sorte'); }
  function groesse(g) { stand.groesse = +g; stelle('groesse', g); male('groesse'); }
  $$('input[name="sorte"]').forEach(function (r) { r.addEventListener('change', function () { sorte(r.value); }); });
  $$('input[name="groesse"]').forEach(function (r) { r.addEventListener('change', function () { groesse(r.value); stelle('check', r.value); pruefe(); }); });
  $$('[data-waehle]').forEach(function (a) { a.addEventListener('click', function () { sorte(a.dataset.waehle); wechsle('dreid'); }); });
  gravur.addEventListener('focus', function () { wechsle('rueck'); });
  gravur.addEventListener('input', function () { stand.gravur = gravur.value.replace(/\s+/g, ' ').slice(0, 20); male('gravur'); });

  /* ---------- Größen-Check: Uhr im richtigen Verhältnis zum Arm ---------- */
  var arm = $('[data-arm]'), umfang = $('[data-umfang]'), wert = $('[data-umfang-wert]'), rat = $('[data-rat]'), nimm = $('[data-uebernehmen]');
  if (M.arm) ['oben', 'unten', 'mitte'].forEach(function (k) { if (M.arm[k] != null) arm.style.setProperty('--arm-' + k, M.arm[k]); });
  function pruefe() {
    var cm = +umfang.value, g = +($('input[name="check"]:checked') || {}).value || 42, breit = cm * 10 * .365, lang = g === 38 ? 46.2 : 51, r = lang / breit, zahl = cm.toLocaleString('de-DE', { minimumFractionDigits: 1 });
    arm.style.setProperty('--arm-mm', breit.toFixed(1)); arm.style.setProperty('--uhr-faktor', g === 38 ? .95 : 1.05);
    text(wert, zahl + '\u00a0cm'); umfang.setAttribute('aria-valuetext', zahl + ' Zentimeter'); umfang.style.setProperty('--d', ((cm - 17.5) * 60) + 'deg');
    var satz = r > .94 ? (g === 42 ? 'Das ist zu groß. Nehmen Sie lieber 38 mm.' : 'Auch 38 mm wirken hier groß.') : r > .81 ? 'Sie wirkt kräftig, steht aber nicht über.' : r >= .64 ? 'Sie sitzt ausgewogen.' : g === 38 ? 'Sie wirkt zierlich. 42 mm sitzen ausgewogener.' : 'Sie wirkt zierlich.';
    text(rat, 'Mit ' + g + ' mm deckt die Uhr ' + Math.round(r * 100) + '\u00a0% der Breite Ihres Handgelenks. ' + satz);
    text(nimm, 'Mit ' + g + ' mm weitergestalten'); armUhr.alt = 'Uhr mit ' + g + ' mm Durchmesser auf einem Handgelenk mit ' + zahl + ' cm Umfang';
  }
  umfang.addEventListener('input', pruefe); $$('input[name="check"]').forEach(function (r) { r.addEventListener('change', pruefe); });
  nimm.addEventListener('click', function () { groesse($('input[name="check"]:checked').value); wechsle('dreid'); });

  /* ---------- Auswahl ---------- */
  var liste = hole('uhr-auswahl') || [], feld = $('[data-liste]'), leer = feld.innerHTML, zahlen = $$('[data-wahl-zahl]'), uhrZeit = 0;
  var satzZu = function (w) { return UHR[w.sorte].farbe + ', ' + w.groesse + ' mm' + (w.gravur ? ', Gravur „' + w.gravur + '“' : ''); };
  function maleEnde() { var l = liste[liste.length - 1]; endeUhr.src = 'assets/img/schraeg-' + (l ? l.sorte : stand.sorte) + '-800.webp'; }
  function maleListe() {
    merke('uhr-auswahl', liste); zahlen.forEach(function (z) { text(z, String(liste.length)); z.parentNode.setAttribute('aria-label', 'Auswahl, ' + (liste.length === 1 ? 'eine Uhr' : liste.length ? liste.length + ' Uhren' : 'noch leer')); });
    if (!liste.length) feld.innerHTML = leer; else {
      var ul = document.createElement('ul');
      liste.forEach(function (w, i) {
        var li = document.createElement('li'), d = document.createElement('div'), s = document.createElement('strong'), k = document.createElement('small'), b = document.createElement('button');
        s.textContent = UHR[w.sorte].name; k.textContent = satzZu(w); d.append(s, k); b.type = 'button'; b.setAttribute('aria-label', UHR[w.sorte].name + ' entfernen'); b.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-weg"/></svg>';
        b.addEventListener('click', function () { liste.splice(i, 1); maleListe(); var n = $('button, a', feld); if (n) n.focus(); }); li.append(d, b); ul.append(li);
      }); feld.replaceChildren(ul);
    }
    maleEnde();
  }
  function zurueck() { clearTimeout(uhrZeit); if (dazu.textContent !== DAZU) text(dazu, DAZU); }
  gForm.addEventListener('submit', function (e) {
    e.preventDefault(); var w = { sorte: stand.sorte, groesse: stand.groesse, gravur: stand.gravur.trim() };
    var da = liste.some(function (x) { return x.sorte === w.sorte && x.groesse === w.groesse && x.gravur === w.gravur; });
    if (!da) { liste.push(w); maleListe(); }
    clearTimeout(uhrZeit); text(dazu, 'Liegt in der Auswahl'); uhrZeit = setTimeout(zurueck, 2600);
    meldung.innerHTML = ''; var a = document.createElement('a'); a.href = '#anfrage'; a.textContent = 'Zur Anfrage'; meldung.append(UHR[w.sorte].name + (da ? ' liegt schon in Ihrer Auswahl. ' : ', ' + w.groesse + ' mm, ist vorgemerkt. '), a);
  });

  /* ---------- Anfrage: prüfen, wenn man ein Feld verlässt ---------- */
  var form = $('[data-anfrage]'), status = $('[data-status]'), senden = $('[data-senden]'), knopf = senden.parentNode, felder = [form.elements.name, form.elements.email];
  var TIPP = { 'gmial.com': 'gmail.com', 'gmail.de': 'gmail.com', 'gmai.com': 'gmail.com', 'gmx.d': 'gmx.de', 'web.d': 'web.de', 'wed.de': 'web.de', 'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com', 't-onlin.de': 't-online.de' };
  function pruefeFeld(f) {
    var gut = f.validity.valid && !!f.value.trim() && (f.type !== 'email' || /\.[a-z]{2,}$/i.test(f.value.trim())), h = document.getElementById(f.getAttribute('aria-describedby')); if (!h._t) h._t = h.textContent;
    var dom = f.type === 'email' && TIPP[(f.value.split('@')[1] || '').trim().toLowerCase()];
    f.setAttribute('aria-invalid', gut ? 'false' : 'true'); f.classList.toggle('gut', gut && !dom); h.classList.toggle('feld__tipp', !!(gut && dom)); h.hidden = gut && !dom;
    if (gut && dom) { var neu = f.value.split('@')[0] + '@' + dom, k = document.createElement('button'); k.type = 'button'; k.className = 'link'; k.textContent = neu; k.addEventListener('click', function () { f.value = neu; pruefeFeld(f); f.focus(); }); h.replaceChildren('Meinten Sie ', k, '?'); } else text(h, h._t);
    return gut;
  }
  felder.forEach(function (f) {
    f.addEventListener('blur', function () { if (f.value || f.hasAttribute('aria-invalid')) pruefeFeld(f); });
    f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true' || f.classList.contains('gut')) pruefeFeld(f); });
  });
  var mail = form.dataset.mail || '', ziel = (form.dataset.endpoint || '').trim();
  function melde(t, mitMail) { status.textContent = t; if (mitMail && mail) { var a = document.createElement('a'); a.href = 'mailto:' + mail; a.textContent = mail; status.append(' ', a, '.'); } }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var falsch = felder.filter(function (f) { return !pruefeFeld(f); })[0]; if (falsch) { falsch.focus(); return; }
    var d = { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), nachricht: form.elements.nachricht.value.trim(), uhren: liste.map(function (w) { return { name: UHR[w.sorte].name, zifferblatt: UHR[w.sorte].farbe, durchmesser: w.groesse + ' mm', gravur: w.gravur, preis: euro(UHR[w.sorte].preis) }; }), quelle: 'Uhren-Anfrage' };
    var zeilen = liste.length ? liste.map(function (w) { return '- ' + UHR[w.sorte].name + ': ' + satzZu(w); }).join('\n') : 'Ich habe noch keine Uhr gewählt und bitte um Beratung.';
    knopf.disabled = true;
    if (!ziel) {
      location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Anfrage: Uhr') + '&body=' + encodeURIComponent('Guten Tag,\n\nich interessiere mich für:\n' + zeilen + '\n\nName: ' + d.name + '\nE-Mail: ' + d.email + (d.nachricht ? '\n\n' + d.nachricht : '') + '\n');
      melde('Danke, ' + d.name + '. Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Falls nicht, schreiben Sie an', true); setTimeout(function () { knopf.disabled = false; }, 2500); return;
    }
    text(senden, 'Wird gesendet …');
    fetch(ziel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () { text(senden, 'Gesendet'); melde('Danke, ' + d.name + '. Ihre Anfrage ist angekommen. Wir melden uns bei Ihnen.'); liste = []; maleListe(); })
      .catch(function () { knopf.disabled = false; text(senden, 'Anfrage senden'); melde('Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an', true); });
  });

  /* ---------- Chat (berater.js) kann Zifferblatt und Ansicht einstellen ---------- */
  document.addEventListener('berater:aktion', function (e) { var d = e.detail || {}; if (d.name === 'sorte') sorte(d.wert); if (d.name === 'blick') wechsle(d.wert); });

  /* ---------- Abschnitte erscheinen einmal, nacheinander ---------- */
  if (bewegt && window.IntersectionObserver) {
    var auf = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); auf.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    ['.kopfzeile > *', '.uhr', '.groesse__text > *'].forEach(function (s) { $$(s).forEach(function (el, i) { el.setAttribute('data-auf', ''); el.style.setProperty('--n', Math.min(i, 4)); auf.observe(el); }); });
  }

  if (M.fuss) text($('[data-fuss-medien]'), M.fuss);
  var q = /[?&]uhr=([a-z]+)/.exec(location.search); if (q && UHR[q[1]]) stand.sorte = q[1];
  liste = liste.filter(function (w) { return UHR[w.sorte]; }); gravur.value = stand.gravur;
  stelle('sorte', stand.sorte); stelle('groesse', stand.groesse); stelle('check', stand.groesse); maleListe(); male(); pruefe();
})();
