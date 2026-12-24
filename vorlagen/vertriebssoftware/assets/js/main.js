/* Zuruf: Tafel mit Anfragen, Zeitrechnung, Formular, Einblenden */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var statisch = navigator.webdriver || /[?&]statisch/.test(location.search);

  /* Kopf bekommt nach dem Einstieg einen festen Grund */
  var kopf = $('#kopf');
  function oben() { kopf.classList.toggle('fest', scrollY > 40); }
  addEventListener('scroll', oben, { passive: true }); oben();

  /* Einblenden beim Hineinscrollen */
  var auf = document.querySelectorAll('[data-auf]');
  if (!statisch && !ruhig && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    auf.forEach(function (e) { io.observe(e); });
  }

  /* Tafel: ein Tipp schiebt die Anfrage eine Spalte weiter (Beispieldaten) */
  var SPALTEN = ['Neu', 'Angebot raus', 'Rückfrage', 'Zugesagt'];
  var NAECHSTES = ['Angebot verschickt', 'Rückfrage offen', 'Zusage bekommen'];
  var START = [
    { t: 'Praxisräume streichen', q: 'Formular, heute 8:14', s: 0 },
    { t: 'Wartung für zwei Anlagen', q: 'E-Mail, heute 9:02', s: 0 },
    { t: 'Angebot für neue Küche', q: 'Telefonnotiz, gestern', s: 0 },
    { t: 'Firmenschild erneuern', q: 'E-Mail, Montag', s: 1 },
    { t: 'Grünpflege fürs Bürohaus', q: 'Formular, Montag', s: 2 },
    { t: 'Umzug der Kanzlei', q: 'Telefonnotiz, Freitag', s: 3 }
  ];
  var liste, box = $('#spalten'), stand = $('#tafel-stand');
  function zeichne(fokus) {
    var alt = {};
    box.querySelectorAll('[data-nr]').forEach(function (e) { alt[e.dataset.nr] = e.getBoundingClientRect(); });
    box.innerHTML = '';
    SPALTEN.forEach(function (name, i) {
      var in_ = liste.filter(function (a) { return a.s === i; });
      var sp = document.createElement('div'); sp.className = 'spalte';
      sp.innerHTML = '<h3>' + name + '<span>' + in_.length + '</span></h3>';
      in_.sort(function (a, b) { return (b.z || 0) - (a.z || 0); }).forEach(function (a) {
        var k = document.createElement(i < 3 ? 'button' : 'div'); k.className = 'anfrage'; k.dataset.nr = a.nr;
        if (i < 3) k.type = 'button'; else k.style.cursor = 'default';
        k.innerHTML = '<b>' + a.t + '</b><small>' + a.q + '</small>' + (i < 3 ? '<i>' + NAECHSTES[i] + '</i>' : '');
        if (i < 3) k.addEventListener('click', function () { a.s++; a.z = Date.now(); zeichne(a.nr); stand.textContent = '„' + a.t + '“ steht jetzt unter „' + SPALTEN[a.s] + '“'; });
        sp.appendChild(k);
      });
      box.appendChild(sp);
    });
    box.querySelectorAll('[data-nr]').forEach(function (e) {
      var v = alt[e.dataset.nr], n = e.getBoundingClientRect();
      if (v && !ruhig && e.animate && (v.left !== n.left || v.top !== n.top)) e.animate([{ transform: 'translate(' + (v.left - n.left) + 'px,' + (v.top - n.top) + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,.8,.3,1)' });
      if (fokus != null && e.dataset.nr === String(fokus) && e.tagName === 'BUTTON') e.focus({ preventScroll: true });
    });
  }
  function neu() { liste = START.map(function (a, i) { return { t: a.t, q: a.q, s: a.s, nr: i }; }); stand.textContent = 'Beispieldaten zum Ausprobieren'; zeichne(); }
  $('#tafel-neu').addEventListener('click', neu); neu();

  /* Zeit im Monat: Anfragen × Minuten × 4,33 Wochen */
  var a = $('#r-anfragen'), m = $('#r-minuten');
  function rechne() {
    var min = Math.round(a.value * m.value * 4.33 / 5) * 5, h = Math.floor(min / 60), r = min % 60;
    $('#o-anfragen').textContent = a.value; $('#o-minuten').textContent = m.value + ' Min.';
    $('#summe').textContent = (h ? h + ' Std. ' : '') + (r || !h ? r + ' Min.' : '');
  }
  a.addEventListener('input', rechne); m.addEventListener('input', rechne); rechne();

  /* Formular: prüft beim Verlassen des Felds, danach live */
  var form = $('#form');
  function pruefe(f, streng) {
    var w = f.value.trim(), box = f.closest('.feld'), ok = f.type === 'email' ? /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(w) : w.length > 1;
    if (!w && !streng) { box.classList.remove('gut', 'falsch'); return false; }
    box.classList.toggle('gut', ok); box.classList.toggle('falsch', !ok);
    f.setAttribute('aria-invalid', String(!ok));
    if (!ok) f.setAttribute('aria-describedby', box.querySelector('.meldung').id); else f.removeAttribute('aria-describedby');
    return ok;
  }
  var pflicht = [$('#f-name'), $('#f-mail')];
  pflicht.forEach(function (f) {
    f.addEventListener('blur', function () { pruefe(f); });
    f.addEventListener('input', function () { if (f.closest('.feld').matches('.gut,.falsch')) pruefe(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = pflicht.map(function (f) { return pruefe(f, true); }), i = ok.indexOf(false);
    if (i > -1) { pflicht[i].focus(); return; }
    var t = 'Name: ' + $('#f-name').value + '\nE-Mail: ' + $('#f-mail').value + '\n\n' + $('#f-text').value;
    location.href = 'mailto:kontakt@zuruf.example?subject=' + encodeURIComponent('Vorführung von Zuruf') + '&body=' + encodeURIComponent(t);
    form.hidden = true; var d = $('#danke'); d.hidden = false; d.focus({ preventScroll: true });
  });

  /* Handy-Leiste macht Platz, solange getippt wird oder das Formular im Bild ist */
  var leiste = $('#leiste'), tippt = false, imForm = false;
  function l() { leiste.classList.toggle('weg', tippt || imForm); }
  addEventListener('focusin', function (e) { tippt = e.target.matches('input:not([type=range]),textarea'); l(); });
  addEventListener('focusout', function () { tippt = false; l(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { imForm = e[0].isIntersecting; l(); }, { threshold: .35 }).observe(form.parentNode);

  /* Der Chat markiert passende Funktionen; auch per Link: ?ziel=Rechte je Person */
  function markiere(w) {
    var n = String(w || '').split(',').map(function (x) { return x.trim(); });
    document.querySelectorAll('.feature-grid .card').forEach(function (k) { k.classList.toggle('is-match', n.indexOf($('h3', k).textContent.trim()) > -1); });
  }
  document.addEventListener('berater:aktion', function (e) { if (e.detail && e.detail.name === 'feature') markiere(e.detail.wert); });
  var z = new URLSearchParams(location.search).get('ziel'); if (z) markiere(z);
})();

/* Handy: Chat-Knopf erst nach dem Einstieg zeigen */
(function(){function o(){document.documentElement.classList.toggle('ganz-oben',scrollY<300)}addEventListener('scroll',o,{passive:true});o()})();
