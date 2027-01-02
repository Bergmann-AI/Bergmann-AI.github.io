/* Vorlage "Dach & Solar" – Menü, die fünf Buchstaben, Formular, Einblenden. Reines JavaScript, keine Bibliothek.
   Der Film steht in film.js, der Dachplaner in planer.js. Die Dateien reden nur über Ereignisse miteinander:
   haus:wahl (Buchstabe oder null), haus:zurueck, licht (nr, an), thema (Wert), masse (Text). */
(function () {
  'use strict';
  var html = document.documentElement, weniger = html.classList.contains('rm'), statisch = html.classList.contains('statisch');
  function $(s, w) { return (w || document).querySelector(s); }
  function $$(s, w) { return Array.prototype.slice.call((w || document).querySelectorAll(s)); }
  function melde(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }

  /* Der Name taucht aus dem Nebel auf, sobald das Bild da ist */
  function standbild() {
    var b = $('[data-standbild] img'); if (!b) return;
    var los = function () { requestAnimationFrame(function () { b.classList.add('da'); }); };
    if (b.decode) b.decode().then(los, los); else los();
  }

  /* Einblenden nacheinander, einmal beim Hereinscrollen */
  function einblenden() {
    var els = $$('[data-zeigen]'), gemeldet = false, alle = function () { els.forEach(function (el) { el.classList.add('da'); }); };
    if (statisch || weniger || !('IntersectionObserver' in window)) { alle(); return; }
    setTimeout(function () { if (!gemeldet) alle(); }, 2500);                       // der Browser meldet sich sonst sofort: Bleibt er stumm, steht trotzdem alles da
    var io = new IntersectionObserver(function (eintraege) {
      gemeldet = true;
      eintraege.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Handy-Menü (Dialog) und Handy-Leiste */
  function menue() {
    var d = $('[data-menue]'), auf = $('[data-menue-auf]'), zu = $('[data-menue-zu]');
    if (d && auf && typeof d.showModal === 'function') {
      auf.addEventListener('click', function () { d.showModal(); auf.setAttribute('aria-expanded', 'true'); });
      zu.addEventListener('click', function () { d.close(); });
      d.addEventListener('close', function () { auf.setAttribute('aria-expanded', 'false'); });
      d.addEventListener('click', function (e) { if (e.target.closest('a')) d.close(); });
    }
    var l = $('[data-handyleiste]'), form = $('[data-form]'); if (!l) return;
    var tippt = false, imFormular = false, setze = function () { l.classList.toggle('ist-weg', tippt || imFormular); };
    /* Bildschirmtastatur offen: Leiste weg, damit sie nichts verdeckt. Im Formular ebenso: Dort steht schon ein Knopf. */
    document.addEventListener('focusin', function (e) { if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="range"]), textarea')) { tippt = true; setze(); } });
    document.addEventListener('focusout', function () { tippt = false; setze(); });
    if (form && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { imFormular = e[e.length - 1].isIntersecting; setze(); }, { rootMargin: '-40% 0px -10% 0px' }).observe(form);
  }

  /* Steht der Knopf "Frage stellen" selbst im Bild, tritt der schwebende zurück: nie zwei gleiche auf einmal */
  function frage() {
    var b = $('.fragen__chat'); if (!b || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (e) { html.classList.toggle('frage-im-bild', e[e.length - 1].isIntersecting); }).observe(b);
  }

  /* Fünf Buchstaben, fünf Arbeiten: immer höchstens eine Zeile offen, der rote Ziegel gleitet zum gewählten Buchstaben.
     Mit 3D fährt die Kamera an die Stelle am Haus (film.js), sonst wechselt das Bild dahinter. */
  function haus() {
    var box = $('[data-haus]'); if (!box) return;
    var zeilen = $$('.wort__zeile', box), marke = $('[data-wortmarke]', box), offen = null;
    var knopf = function (z) { return $('.wort__knopf', z); };
    function schiebe() {
      if (!offen) { marke.classList.remove('da'); return; }
      var x = 0, y = 0, quer = getComputedStyle(offen).display === 'contents', kopf = $('h3', offen), ziegel = $('.wort__ziegel', offen);
      if (quer) x = kopf.offsetLeft + (kopf.offsetWidth - ziegel.offsetWidth) / 2;
      else for (var i = 0; i < zeilen.length; i++) { var h = $('h3', zeilen[i]).offsetHeight + 1; if (zeilen[i] === offen) { y += 1 + (h - 1 - ziegel.offsetHeight) / 2; break; } y += h; }      // Zeilen darüber sind am Ende immer zu
      if (!marke.classList.contains('da')) { marke.style.transition = 'opacity 160ms ease-out'; requestAnimationFrame(function () { requestAnimationFrame(function () { marke.style.transition = ''; }); }); }
      marke.style.setProperty('--mx', x + 'px'); marke.style.setProperty('--my', y + 'px'); marke.classList.add('da');
    }
    function waehle(z) {
      if (z === offen) z = null; offen = z;
      zeilen.forEach(function (x) { x.classList.toggle('ist-offen', x === z); knopf(x).setAttribute('aria-expanded', x === z ? 'true' : 'false'); });
      box.classList.toggle('hat-wahl', !!z); schiebe();
      var b = z ? z.dataset.zeile : null; melde('haus:wahl', b);
      if (html.classList.contains('film-an')) return;
      $$('[data-hausbild]').forEach(function (h) {
        var an = h.dataset.hausbild === b; if (an) { h.hidden = false; var i = $('img', h), zeig = function () { requestAnimationFrame(function () { if (offen && offen.dataset.zeile === b) h.classList.add('da'); }); }; i.loading = 'eager'; if (i.decode) i.decode().then(zeig, zeig); else zeig(); } else h.classList.remove('da');
      });
    }
    zeilen.forEach(function (z, i) {
      var k = knopf(z); k.addEventListener('click', function () { waehle(z); });
      k.addEventListener('keydown', function (e) {
        var s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n = e.key === 'Home' ? 0 : e.key === 'End' ? zeilen.length - 1 : s ? (i + s + zeilen.length) % zeilen.length : -1;
        if (n >= 0) { e.preventDefault(); knopf(zeilen[n]).focus(); }
      });
    });
    document.addEventListener('haus:zurueck', function () { if (offen) waehle(offen); });
    addEventListener('resize', schiebe);
  }

  /* Thema im Formular setzen: aus den Buchstaben, dem Dachplaner und dem Chat */
  function waehleThema(wert) {
    $$('input[name="Thema"]').forEach(function (r) { if (r.value === wert && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } });
  }

  /* Formular: sanfte Prüfung beim Verlassen des Felds, dann öffnet sich das E-Mail-Programm mit der fertigen Nachricht (data-empfaenger).
     Jede gültige Angabe schaltet im Haus ein Licht ein: Thema Küche, Name Wohnzimmer, Telefon Schlafzimmer, Ort Kinderzimmer, Nachricht Bad. */
  function formular() {
    var f = $('[data-form]'); if (!f) return;
    var danke = $('[data-danke]', f), text = $('#f-text'), LICHT = { 'f-name': 0, 'f-tel': 2, 'f-ort': 4 }, an = {};
    function licht(nr, da) { if (!!an[nr] === da) return; an[nr] = da; melde('licht', { nr: nr, an: da }); var r = $('[data-licht="' + nr + '"]'); if (r) r.classList.toggle('an', da); }
    function meldung(input) {
      var v = input.value.trim(); if (!v) return input.required ? input.dataset.leer : '';
      if (input.type === 'tel' && (/[^\d\s()+\/-]/.test(v) || v.replace(/\D/g, '').length < 6)) return 'Bitte prüfen Sie die Nummer: Vorwahl und Rufnummer.';
      return '';
    }
    function pruefen(input, zeigen) {
      var feld = input.closest('.feld'), ziel = $('.fehler', feld), fehler = meldung(input), ok = !fehler;
      feld.classList.toggle('gueltig', ok && input.value.trim() !== ''); licht(LICHT[input.id], ok && input.value.trim().length > 1);
      if (ok) { feld.classList.remove('ungueltig'); input.removeAttribute('aria-invalid'); ziel.textContent = ''; }
      else if (zeigen) { feld.classList.add('ungueltig'); input.setAttribute('aria-invalid', 'true'); ziel.textContent = fehler; }
      return ok;
    }
    var felder = $$('[data-pruefen]', f);
    felder.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) pruefen(input, true); });
      input.addEventListener('input', function () { pruefen(input, input.closest('.feld').classList.contains('ungueltig')); });
    });
    f.addEventListener('input', function () { f._benutzt = true; });
    text.addEventListener('input', function () { licht(3, text.value.trim().length > 2); });
    f.addEventListener('change', function (e) { if (e.target.name === 'Thema') { f._benutzt = true; licht(1, true); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = felder.filter(function (i) { return !pruefen(i, true); });
      if (falsch.length) { falsch[0].focus(); return; }
      var zeilen = [], schon = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        if (!el.name || schon[el.name] || (el.type === 'radio' && !el.checked)) return;
        var wert = el.value.trim(); schon[el.name] = true; if (wert) zeilen.push(el.name + ': ' + (el.type === 'radio' ? wert.replace(/: (.+)/, ' ($1)') : wert));      // „Licht (Solar und Dachfenster)“ liest sich in der Mail besser
      });
      location.href = 'mailto:' + f.dataset.empfaenger + '?subject=' + encodeURIComponent(f.dataset.betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      [0, 1, 2, 3, 4, 5].forEach(function (nr, i) { setTimeout(function () { licht(nr, true); }, i * 110); });
      danke.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-haken"/></svg><p></p>'; danke.lastChild.textContent = f.dataset.danke; danke.scrollIntoView({ block: 'nearest', behavior: weniger ? 'auto' : 'smooth' });
    });

    /* Knöpfe auf der Seite, die das Formular vorbereiten */
    document.addEventListener('click', function (e) { var a = e.target.closest('[data-thema]'); if (a) waehleThema(a.dataset.thema); });
    document.addEventListener('masse', function (e) {
      waehleThema('Licht: Solar und Dachfenster');
      var alt = text.value.split('\n').filter(function (z) { return z.indexOf('Dachplaner:') !== 0; }).join('\n').trim();
      text.value = (alt ? alt + '\n' : '') + e.detail; text.dispatchEvent(new Event('input', { bubbles: true }));
    });
    document.addEventListener('berater:aktion', function (e) { if (e.detail.name === 'thema') waehleThema(e.detail.wert); });
  }

  /* Fragen, bevor das Gerüst steht: Mit jeder Frage, die jemand zum ersten Mal öffnet, wächst das Gerüst links um eine Stufe. Zuletzt landet die Amsel darauf. */
  function geruest() {
    var stufen = $$('[data-geruest] [data-stufe]'), steht = 0;
    function weiter() { if (stufen[steht]) stufen[steht].classList.add('da'); steht++; }
    $$('.frage').forEach(function (f) { var gelesen = f.open; if (gelesen) weiter(); f.addEventListener('toggle', function () { if (f.open && !gelesen) { gelesen = true; weiter(); } }); });
  }

  /* Link auf eine Frage: die Antwort öffnen und genau dorthin. Weil dabei die erste Frage zuklappt, stimmt das Ziel des Browsers nicht mehr. */
  function anker() {
    var f = location.hash.indexOf('#frage-') === 0 && document.getElementById(location.hash.slice(1)); if (!f) return;
    html.classList.add('springt'); f.open = true; f.scrollIntoView(); html.classList.remove('springt');
  }

  if (statisch) $$('img[loading="lazy"]').forEach(function (b) { if (!b.closest('[data-hausbild]')) b.loading = 'eager'; });
  standbild(); einblenden(); menue(); frage(); haus(); formular(); geruest(); anker(); addEventListener('hashchange', anker);
  addEventListener('load', function () { setTimeout(function () { html.style.scrollBehavior = ''; }, 120); });      // im Kopf der Seite gesetzt: Wer über einen Link mit # kommt, startet gleich am Ziel
})();
