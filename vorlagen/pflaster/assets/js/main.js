/* Vorlage "Pflasterbau und Außenanlagen" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Hof pflastern.
   Reines JavaScript, keine Bibliothek. */
(function () {
  'use strict';

  var html = document.documentElement;
  var weniger = html.classList.contains('rm');
  var statisch = html.classList.contains('statisch');

  /* ------------------------------------------------------------------
     Öffnungszeiten (Beispielwerte, für den Kunden anpassen).
     Tag 0 = Sonntag … 6 = Samstag; null = geschlossen; 9.5 = 9:30 Uhr.
     Die Liste in index.html gleich halten.
     ------------------------------------------------------------------ */
  var ZEITEN = [[], [7, 16.5], [7, 16.5], [7, 16.5], [7, 16.5], [7, 13], []];
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function uhr(z) { var m = Math.round((z % 1) * 60); return Math.floor(z) + (m ? ':' + (m < 10 ? '0' : '') + m : ''); }

  function heuteText() {
    var jetzt = new Date(), tag = jetzt.getDay(), std = jetzt.getHours() + jetzt.getMinutes() / 60;
    var z = ZEITEN[tag], text = '';
    var el = document.querySelector('[data-heute]');
    if (el) {
      if (z && std >= z[0] && std < z[1]) { text = 'Heute geöffnet bis ' + uhr(z[1]) + ' Uhr'; el.classList.add('ist-offen'); }
      else if (z && std < z[0]) text = 'Heute geöffnet ab ' + uhr(z[0]) + ' Uhr';
      else for (var i = 1; i <= 7; i++) {
        var t = (tag + i) % 7;
        if (ZEITEN[t]) { text = 'Wieder geöffnet: ' + (i === 1 ? 'morgen' : TAGE[t]) + ' ab ' + uhr(ZEITEN[t][0]) + ' Uhr'; break; }
      }
      if (text) el.textContent = text;
    }
    /* Heutigen Tag in der Liste hervorheben: data-tage="1 2 3" */
    document.querySelectorAll('.zeiten [data-tage]').forEach(function (d) {
      if (d.dataset.tage.split(' ').indexOf(String(tag)) > -1) d.classList.add('ist-heute');
    });
  }

  /* Reiter mit gleitender Markierung und Pfeiltasten */
  function reiter() {
    document.querySelectorAll('[data-reiter]').forEach(function (liste) {
      var knoepfe = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
      var marke = liste.querySelector('.reiter__marke');
      var tafeln = knoepfe.map(function (k) { return document.getElementById(k.getAttribute('aria-controls')); });
      var box = tafeln[0].parentNode, uhrwerk = null;
      function aktiv() { return knoepfe.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; }); }
      function markeSetzen() {
        var k = knoepfe[aktiv()];
        marke.style.setProperty('--x', k.offsetLeft + 'px');
        marke.style.setProperty('--w', k.offsetWidth + 'px');
        marke.style.setProperty('--y', k.offsetTop + 'px');
        marke.style.setProperty('--h', k.offsetHeight + 'px');
      }
      function waehlen(i, fokus) {
        if (i === aktiv()) return;
        clearTimeout(uhrwerk);
        box.style.height = box.offsetHeight + 'px';
        box.classList.add('wechselt');
        tafeln[i].classList.remove('ist-weg');
        knoepfe.forEach(function (k, n) {
          var an = n === i;
          k.setAttribute('aria-selected', an ? 'true' : 'false');
          k.tabIndex = an ? 0 : -1;
          tafeln[n].classList.toggle('ist-aktiv', an);
          tafeln[n].classList.toggle('geht-links', n < i);
          tafeln[n].toggleAttribute('inert', !an);
        });
        markeSetzen();
        liste.scrollTo({ left: Math.max(0, knoepfe[i].offsetLeft - 40), behavior: weniger ? 'auto' : 'smooth' });
        if (fokus) knoepfe[i].focus({ preventScroll: true });
        var ziel = tafeln[i].offsetHeight;
        requestAnimationFrame(function () { box.style.height = ziel + 'px'; });
        uhrwerk = setTimeout(function () {
          tafeln.forEach(function (t, n) { if (n !== i) t.classList.add('ist-weg'); });
          box.style.height = ''; box.classList.remove('wechselt');
        }, weniger ? 20 : 320);
      }
      knoepfe.forEach(function (k, i) {
        k.addEventListener('click', function () { waehlen(i, false); });
        k.addEventListener('keydown', function (e) {
          var n = { ArrowRight: (i + 1) % knoepfe.length, ArrowDown: (i + 1) % knoepfe.length, ArrowLeft: (i - 1 + knoepfe.length) % knoepfe.length, ArrowUp: (i - 1 + knoepfe.length) % knoepfe.length, Home: 0, End: knoepfe.length - 1 }[e.key];
          if (n !== undefined) { e.preventDefault(); waehlen(n, true); }
        });
      });
      tafeln.forEach(function (t, n) { if (n !== 0) { t.setAttribute('inert', ''); t.classList.add('ist-weg'); } });
      markeSetzen();
      window.addEventListener('resize', markeSetzen);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(markeSetzen);
    });
  }

  /* Einblenden nacheinander, einmal beim Hereinscrollen */
  function einblenden() {
    var els = document.querySelectorAll('[data-zeigen]');
    if (statisch || weniger || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('da'); }); return; }
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Kopf: fester Grund nach dem Einstieg, aktueller Menüpunkt */
  function kopf() {
    var k = document.querySelector('[data-kopf]'), held = document.querySelector('.held');
    if (!k) return;
    function pruefen() { k.classList.toggle('ist-fest', window.scrollY > (held ? window.innerHeight * 0.6 : 24)); }
    window.addEventListener('scroll', pruefen, { passive: true });
    pruefen();
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!('IntersectionObserver' in window)) return;
    var ziele = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var i = ziele.indexOf(e.target);
        if (i > -1) { if (e.isIntersecting) links[i].setAttribute('aria-current', 'true'); else links[i].removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    ziele.forEach(function (z) { if (z) io.observe(z); });
  }

  /* Handy-Menü (Dialog) und Handy-Leiste */
  function menue() {
    var d = document.querySelector('[data-menue]'), auf = document.querySelector('[data-menue-auf]'), zu = document.querySelector('[data-menue-zu]');
    if (d && auf && typeof d.showModal === 'function') {
      auf.addEventListener('click', function () { d.showModal(); auf.setAttribute('aria-expanded', 'true'); });
      zu.addEventListener('click', function () { d.close(); });
      d.addEventListener('close', function () { auf.setAttribute('aria-expanded', 'false'); });
      d.addEventListener('click', function (e) { if (e.target.closest('a')) d.close(); });
    }
    var l = document.querySelector('[data-handyleiste]');
    if (!l) return;
    /* Bildschirmtastatur offen: Leiste weg, damit sie nichts verdeckt */
    document.addEventListener('focusin', function (e) { if (e.target.matches('input:not([type="radio"]):not([type="checkbox"]):not([type="range"]), textarea')) l.classList.add('ist-weg'); });
    document.addEventListener('focusout', function () { l.classList.remove('ist-weg'); });
  }

  /* ------------------------------------------------------------------
     Formular: sanfte Prüfung beim Verlassen des Felds, dann öffnet sich
     das E-Mail-Programm mit der fertigen Nachricht (data-empfaenger).
     ------------------------------------------------------------------ */
  var TIPPFEHLER = { 'gmial.com': 'gmail.com', 'gmail.de': 'gmail.com', 'gmx.der': 'gmx.de', 'gmx.ed': 'gmx.de', 'web.d': 'web.de', 'wbe.de': 'web.de', 'hotmial.com': 'hotmail.com', 't-online.d': 't-online.de' };

  function formular() {
    var f = document.querySelector('[data-form]');
    if (!f) return;
    var danke = f.querySelector('[data-danke]');
    function meldung(input) {
      var v = input.value.trim();
      if (!v) {
        if (!input.required) return '';
        return input.dataset.leer || 'Bitte füllen Sie dieses Feld aus.';
      }
      if (input.type === 'email') {
        if (v.indexOf('@') < 0) return 'Bitte die E-Mail-Adresse prüfen: Es fehlt das @.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return 'Bitte die E-Mail-Adresse prüfen: Hinter dem @ fehlt etwas, zum Beispiel web.de.';
      }
      if (input.type === 'tel' && (/[^\d\s()+\/-]/.test(v) || v.replace(/\D/g, '').length < 6)) return 'Bitte die Telefonnummer prüfen: Vorwahl und Nummer.';
      return '';
    }
    function pruefen(input, zeigen) {
      var feld = input.closest('.feld'), ziel = feld.querySelector('.fehler'), text = meldung(input);
      if (!text) {
        feld.classList.remove('ungueltig');
        feld.classList.toggle('gueltig', input.value.trim() !== '');
        input.removeAttribute('aria-invalid');
        if (ziel) ziel.textContent = '';
        if (zeigen && ziel && input.type === 'email' && input.value) {
          var teile = input.value.trim().split('@'), besser = TIPPFEHLER[teile[1].toLowerCase()];
          if (besser) {
            ziel.textContent = 'Meinten Sie ' + teile[0] + '@' + besser + '? ';
            var b = document.createElement('button');
            b.type = 'button'; b.textContent = 'Übernehmen';
            b.addEventListener('click', function () { input.value = teile[0] + '@' + besser; pruefen(input, true); input.focus(); });
            ziel.appendChild(b);
          }
        }
        return true;
      }
      feld.classList.remove('gueltig');
      if (zeigen) { feld.classList.add('ungueltig'); input.setAttribute('aria-invalid', 'true'); if (ziel) ziel.textContent = text; }
      return false;
    }
    var felder = Array.prototype.slice.call(f.querySelectorAll('[data-pruefen]'));
    felder.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) pruefen(input, true); });
      input.addEventListener('input', function () { pruefen(input, input.closest('.feld').classList.contains('ungueltig')); });
    });
    /* Pflicht-Haken: mindestens einer muss gesetzt sein */
    function hakenPruefen(g) {
      var an = !!g.querySelector('input:checked');
      g.classList.toggle('ungueltig', !an);
      g.querySelector('.fehler').textContent = an ? '' : 'Bitte setzen Sie diesen Haken.';
      return an;
    }
    var haken = Array.prototype.slice.call(f.querySelectorAll('[data-haken-pflicht]'));
    haken.forEach(function (g) { g.addEventListener('change', function () { hakenPruefen(g); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var falsch = felder.filter(function (i) { return !pruefen(i, true); });
      haken.forEach(function (g) { if (!hakenPruefen(g)) falsch.push(g.querySelector('input')); });
      if (falsch.length) { falsch[0].focus(); return; }
      var zeilen = [], schon = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        if (!el.name || schon[el.name]) return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        var werte = el.type === 'checkbox'
          ? Array.prototype.filter.call(f.elements, function (x) { return x.name === el.name && x.checked; }).map(function (x) { return x.value; }).join(', ')
          : el.value.trim();
        schon[el.name] = true;
        if (werte) zeilen.push(el.name + ': ' + werte);
      });
      window.location.href = 'mailto:' + f.dataset.empfaenger + '?subject=' + encodeURIComponent(f.dataset.betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      danke.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-haken"/></svg><p></p>';
      danke.lastChild.textContent = f.dataset.danke;
    });
    /* Links mit data-setze="Feldname=Wert" füllen das Formular vor */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-setze]');
      if (!a) return;
      a.dataset.setze.split('|').forEach(function (paar) {
        var t = paar.split('='), el = f.elements[t[0]];
        if (!el) return;
        if (el.length && !el.options) Array.prototype.forEach.call(el, function (x) { if (x.value === t[1]) x.checked = true; });
        else el.value = t[1];
        f.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  /* Umschalter: genau ein Knopf ist an */
  function wahl(box, name, fn) { var k = Array.prototype.slice.call(box.querySelectorAll('[data-wahl="' + name + '"] button')); k.forEach(function (z) { z.addEventListener('click', function () { k.forEach(function (q) { q.setAttribute('aria-pressed', String(q === z)); }); fn(z.dataset.wert, z); }); }); }
  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hof: jeder Stein ist ein eigener Koerper. Beim Musterwechsel fliegt er an seinen neuen Platz. */
  function legen() {
    var box = document.querySelector('[data-legen]');
    if (!box) return;
    var hof = box.querySelector('.legen__hof'), c = hof.querySelector('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), I = gl && gl.getExtension('ANGLE_instanced_arrays'), regler = box.querySelector('#qm'), satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-lweiter]'), W, H, d, VP, t = 0, muster = 'fisch', stein = 'granit', last = 'auto', MAX = 3400, n = 0, alt = [], neu = [], start = 0, flug = false, wellen = [], sicht = false, an = false, letzt = 0, gras = 0, erst = true;
    var FA = { granit: [[0.135, 0.14, 0.148], [0.32, 0.325, 0.33]], basalt: [[0.022, 0.024, 0.028], [0.075, 0.078, 0.085]], klinker: [[0.125, 0.030, 0.020], [0.31, 0.090, 0.050]], sand: [[0.34, 0.225, 0.115], [0.56, 0.42, 0.245]] }, fa = FA.granit.map(function (q) { return q.slice(); });
    function front(x) { return 1.28 + 0.34 * Math.sin(x * 0.9 + 0.6) - 0.12 * x; }
    var hr = function (i) { var s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
    function plan(m) { var L = [], g = 0.006, a = 0.24, b = 0.12, X = 4.6, Z0 = -5.5, i, j, k; function put(x, z, r, sx, sz) { if (z < front(x) && z > Z0 - 0.2 && Math.abs(x) < X && Math.abs(x) < 2.3 + (1.6 - z) * 0.62) L.push([x, z, r, sx, sz]); }
      if (m === 'reihe') for (j = -20; j < 60; j++) for (i = -22; i < 22; i++) put((i + (j % 2 ? 0.5 : 0)) * a, Z0 + j * b, 0, a - g, b - g);
      if (m === 'parkett') for (j = -4; j < 34; j++) for (i = -22; i < 22; i++) for (k = 0; k < 2; k++) { var q = (i + j) % 2 !== 0; put(i * a + (q ? 0 : (k - 0.5) * b), Z0 + j * a + (q ? (k - 0.5) * b : 0), q ? 0 : Math.PI / 2, a - g, b - g); }
      if (m === 'fisch') { var w = Math.PI / 4, cs = Math.cos(w), sn = Math.sin(w); for (j = -48; j < 48; j++) for (i = -26; i < 26; i++) { var u = i * 4 * b + j * b, v = j * b; [[u + b, v + b / 2, 0], [u - b / 2, v + b, Math.PI / 2]].forEach(function (p) { var x = p[0], y = p[1]; put(x * cs - y * sn, x * sn + y * cs - 1.4, p[2] - w, a - g, b - g); }); } }
      if (m === 'rasen') for (j = -3; j < 20; j++) for (i = -14; i < 14; i++) put((i + (j % 2 ? 0.5 : 0)) * 0.44, Z0 + j * 0.34, 0, 0.385, 0.285);
      if (m === 'bogen') { var R = 0.84, N = 9, dz = 0.142; for (i = -5; i < 6; i++) for (j = -8; j < 52; j++) for (k = 0; k < N; k++) { var th = (k + 0.5) / N * Math.PI / 2 - Math.PI / 4, cx = i * R * 1.4142; put(cx + R * Math.sin(th), Z0 + j * dz - R * (Math.cos(th) - 0.7071), -th, R * Math.PI / 2 / N - 0.012, dz * Math.cos(th) - 0.012); } }
      L.sort(function (p, q) { return Math.round(p[1] * 3) - Math.round(q[1] * 3) || p[0] - q[0]; }); return L.slice(0, MAX); }
    var D = new Float32Array(MAX * 8 + 8);
    function sanft(q) { return q < 0 ? 0 : q > 1 ? 1 : q * q * (3 - 2 * q); }
    function stellen(jetzt) { var i, m = Math.max(neu.length, alt.length), fertig = true, j = 0; for (i = 0; i < m; i++) { var z = neu.length > alt.length ? i : Math.floor(i * neu.length / m), zi = neu[neu.length >= alt.length ? i : z], ueber = neu.length < alt.length && i > 0 && Math.floor((i - 1) * neu.length / m) === z, al = alt.length ? alt[alt.length >= neu.length ? i : Math.floor(i * alt.length / m)] : null, von = al || [zi[0] + (hr(i) - 0.5) * 0.3, zi[1], zi[2] + (hr(i + 9) - 0.5) * 2, zi[3], zi[4]], wart = (front(zi[0]) - zi[1]) * (al ? 0.15 : 0.42) + Math.abs(zi[0] - 0.4) * (al ? 0.10 : 0.16) + hr(i + 5) * 0.3, q = (jetzt - start - wart) / (al ? 0.75 : 0.42), e = sanft(q), y, kipp = 0; if (q < 1.6) fertig = false; if (al) { y = Math.sin(Math.PI * Math.min(1, Math.max(0, q))) * (0.45 + 0.4 * hr(i)); kipp = Math.sin(Math.PI * Math.min(1, Math.max(0, q))) * (hr(i + 2) - 0.5) * 2.2; } else { y = q <= 0 ? 9 : (1 - Math.min(1, q) * Math.min(1, q)) * 1.7; kipp = (1 - e) * (hr(i + 2) - 0.5) * 1.6; } if (q > 1 && q < 1.6) y += Math.abs(Math.sin((q - 1) / 0.6 * Math.PI)) * 0.018 * (1.6 - q) / 0.6; var o = j * 8, dr = zi[2] - von[2], s = ueber ? 1 - e : 1; if (Math.abs(dr) > Math.PI / 2 && Math.abs(dr) < 4 && al) dr -= Math.sign(dr) * Math.PI; var X = von[0] + (zi[0] - von[0]) * e, Z = von[1] + (zi[1] - von[1]) * e; for (var w = 0; w < wellen.length; w++) { var r = Math.hypot(X - wellen[w][0], Z - wellen[w][1]), dt = jetzt - wellen[w][2] - r * 0.42; if (dt > 0 && dt < 1.2 && r < 2.6) y += Math.max(0, Math.sin(dt * 11)) * Math.exp(-dt * 5.5) * 0.24 * Math.exp(-r * 0.75); } if (s <= 0.01 || y > 8) continue; D[o] = X; D[o + 1] = y + (hr(i + 1) - 0.5) * 0.005; D[o + 2] = Z; D[o + 3] = von[2] + dr * e; D[o + 4] = (von[3] + (zi[3] - von[3]) * e) * s; D[o + 5] = (von[4] + (zi[4] - von[4]) * e) * s; D[o + 6] = kipp; D[o + 7] = 1 + hr(i + 3); j++; } n = j; wellen = wellen.filter(function (w) { return jetzt - w[2] < 2.6; }); return fertig && !wellen.length; }
    var KOPF = 'precision highp float;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.03)*.27+ns(p*4.1)*.15+ns(p*8.3)*.08;}';
    var VS = 'attribute vec4 a;attribute vec3 b;attribute vec4 i0,i1;uniform mat4 m;uniform float sc;varying vec3 P,N,L;varying vec2 K;varying float Y;void main(){float t=a.w;float be=.0075;vec3 l=vec3(a.x*max(0.,i1.x*.5-t*be),a.y*.08,a.z*max(0.,i1.y*.5-t*be));vec3 n=b;float k=i1.z;float c=cos(k),s=sin(k);l.y-=.04;l=vec3(l.x*c-l.y*s,l.x*s+l.y*c,l.z);n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);l.y+=.04;float r=i0.w,q=cos(r),w=sin(r);L=vec3(a.x*i1.x*.5,a.y,a.z*i1.y*.5);K=vec2(i1.w,min(i1.x*.5-abs(a.x*max(0.,i1.x*.5-t*be)),i1.y*.5-abs(a.z*max(0.,i1.y*.5-t*be))));l=vec3(l.x*q+l.z*w,l.y,-l.x*w+l.z*q);n=vec3(n.x*q+n.z*w,n.y,-n.x*w+n.z*q);P=l+i0.xyz;Y=i0.y;if(sc>.5){float h=max(0.,P.y-.082);P=vec3(P.x+h*.62,.083,P.z+h*.30);if(Y<.02)P.y=-9.;}N=n;gl_Position=m*vec4(P,1.);}';
    var FS = KOPF + 'uniform vec3 f0,f1,au;uniform float sc;varying vec3 P,N,L;varying vec2 K;varying float Y;void main(){if(sc>.5){gl_FragColor=vec4(.02,.02,.03,.34*exp(-Y*.9));return;}if(K.x<.5){gl_FragColor=vec4(1.,.36,.62,1.);return;}float se=fract(K.x);vec2 u=L.xz+vec2(se*91.,se*37.);vec3 n=normalize(N);vec3 al=mix(f0,f1,clamp(.12+.62*se+.55*(fb(u*7.)-.42),0.,1.));float gr=ns(u*230.)*.6+ns(u*470.)*.4;al*=.74+.52*gr;al=mix(al,al*.35,smoothstep(.74,.80,ns(u*165.+9.))*.6);if(n.y>.5){float e=.0035;float h0=fb(u*26.),hx=fb((u+vec2(e,0.))*26.),hz=fb((u+vec2(0.,e))*26.);n=normalize(n+vec3(h0-hx,0.,h0-hz)*1.5);}vec3 l=normalize(vec3(-.62,1.,-.30));float di=max(dot(n,l),0.);float ao=mix(.10,1.,smoothstep(-.0,1.,L.y));if(Y>.03)ao=max(ao,.6);vec3 co=al*(vec3(1.62,1.52,1.34)*di*ao+vec3(.34,.39,.47)*ao*(.6+.4*n.y));vec3 v=normalize(au-P),hh=normalize(l+v);co+=vec3(1.,.95,.86)*pow(max(dot(n,hh),0.),22.)*.10*ao;float ra=length(P.xz-vec2(0.,-.4));co*=1.-.38*smoothstep(2.4,5.6,ra);co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14);gl_FragColor=vec4(pow(co,vec3(.4545)),1.);}';
    var VG = 'attribute vec4 a;uniform mat4 m;uniform float yy;varying vec3 P;void main(){P=vec3(a.x*9.,yy,a.y*9.-1.);gl_Position=m*vec4(P,1.);}';
    var FG = KOPF + 'uniform float yy,gn;varying vec3 P;void main(){vec2 u=P.xz;float fr=1.28+.34*sin(u.x*.9+.6)-.12*u.x;vec3 co;if(yy>.01){if(gn<.02||u.y>fr-.20)discard;float h=ns(u*vec2(170.,90.))*.55+ns(u*330.)*.45;vec3 g=mix(vec3(.045,.085,.012),vec3(.30,.40,.07),h*h);g*=.75+.6*ns(u*9.);co=g*1.5;if(h<1.-gn*1.05)discard;}else{float k=ns(u*150.)*.5+ns(u*300.)*.5;vec3 s=mix(vec3(.40,.335,.25),vec3(.62,.545,.43),k);s*=.80+.34*fb(u*2.1);float w=sin((u.x+.05*fb(u*3.))*88.)*.5+.5;s*=.95+.07*w*smoothstep(.3,.7,ns(vec2(u.x*3.,u.y*.4)));s=mix(s,s*.45,smoothstep(.80,.86,ns(u*62.))*.55);co=s*1.42;co*=mix(.30,1.,smoothstep(-.02,.16,u.y-fr+.10));}float ra=length(P.xz-vec2(0.,-.4));co*=1.-.38*smoothstep(2.4,5.6,ra);co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14);gl_FragColor=vec4(pow(co,vec3(.4545)),1.);}';
    function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, (q[0] === gl.VERTEX_SHADER ? 'precision highp float;' : '') + q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p; }
    var S, G, bv, bi, bg, vz = 0, lo = {};
    if (gl && I) { try { S = prog(VS, FS); G = prog(VG, FG); var V = []; (function () { function f(p, q, r, s, N) { [p, q, r, p, r, s].forEach(function (v) { V.push(v[0], v[1], v[2], v[3], N[0], N[1], N[2]); }); } var A = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; f([-1, 1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, 1], [1, 1, -1, 1], [0, 1, 0]); for (var i = 0; i < 4; i++) { var p = A[i], q = A[(i + 1) % 4], nx = (p[0] + q[0]) / 2, nz = (p[1] + q[1]) / 2; f([p[0], 0.9, p[1], 0], [q[0], 0.9, q[1], 0], [q[0], 1, q[1], 1], [p[0], 1, p[1], 1], [nx * 0.6, 0.8, nz * 0.6]); f([p[0], 0, p[1], 0], [q[0], 0, q[1], 0], [q[0], 0.9, q[1], 0], [p[0], 0.9, p[1], 0], [nx, 0, nz]); } })(); vz = V.length / 7; bv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); bi = gl.createBuffer(); bg = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bg); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 1, -1, 0, 0, 1, 1, 0, 0, -1, -1, 0, 0, 1, 1, 0, 0, -1, 1, 0, 0]), gl.STATIC_DRAW); ['b', 'i0', 'i1'].forEach(function (k) { lo[k] = gl.getAttribLocation(S, k); }); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else gl = null;
    var AU = [0, 3.5, 3.35];
    function mass() { W = hof.clientWidth; H = hof.clientHeight; d = Math.min(1.5, devicePixelRatio || 1); c.width = W * d; c.height = H * d; var zi = [0, 0, -0.55], f = [zi[0] - AU[0], zi[1] - AU[1], zi[2] - AU[2]], l = Math.hypot(f[0], f[1], f[2]); f = f.map(function (q) { return q / l; }); var r = [1, 0, 0], u = [0, -f[2], f[1]], fo = 1 / Math.tan((W / H > 1.15 ? 44 : 50) * Math.PI / 360), as = W / H, V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(AU[0]), -(u[1] * AU[1] + u[2] * AU[2]), f[1] * AU[1] + f[2] * AU[2], 1], P = [fo / as, 0, 0, 0, 0, fo, 0, 0, 0, 0, -1.02, -1, 0, 0, -0.2, 0], M = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += P[k * 4 + j] * V[i * 4 + k]; M[i * 4 + j] = s; } VP = new Float32Array(M); box.halb = [f, u, fo, as]; }
    function male() { if (!gl) return; gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); function grund(y, g) { gl.useProgram(G); gl.uniformMatrix4fv(gl.getUniformLocation(G, 'm'), false, VP); gl.uniform1f(gl.getUniformLocation(G, 'yy'), y); gl.uniform1f(gl.getUniformLocation(G, 'gn'), g); gl.bindBuffer(gl.ARRAY_BUFFER, bg); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); I.vertexAttribDivisorANGLE(0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); } grund(0, 0); if (gras > 0.02) { grund(0.058, gras * 0.98); grund(0.066, gras * 0.8); grund(0.074, gras * 0.6); }
      gl.useProgram(S); gl.uniformMatrix4fv(gl.getUniformLocation(S, 'm'), false, VP); gl.uniform3fv(gl.getUniformLocation(S, 'f0'), fa[0]); gl.uniform3fv(gl.getUniformLocation(S, 'f1'), fa[1]); gl.uniform3fv(gl.getUniformLocation(S, 'au'), AU); gl.bindBuffer(gl.ARRAY_BUFFER, bv); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(lo.b); gl.vertexAttribPointer(lo.b, 3, gl.FLOAT, false, 28, 16); I.vertexAttribDivisorANGLE(lo.b, 0); var o = n * 8; D.set([0, 0.035, 1.86, 0.10, 14, 0.0042, 0, 0], o); gl.bindBuffer(gl.ARRAY_BUFFER, bi); gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, o + 8), gl.DYNAMIC_DRAW); [['i0', 0], ['i1', 16]].forEach(function (q) { gl.enableVertexAttribArray(lo[q[0]]); gl.vertexAttribPointer(lo[q[0]], 4, gl.FLOAT, false, 32, q[1]); I.vertexAttribDivisorANGLE(lo[q[0]], 1); }); var sc = gl.getUniformLocation(S, 'sc'); gl.uniform1f(sc, 0); I.drawArraysInstancedANGLE(gl.TRIANGLES, 0, vz, n + 1); if (flug || wellen.length) { gl.uniform1f(sc, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); I.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); gl.depthMask(true); gl.disable(gl.BLEND); } ['i0', 'i1'].forEach(function (q) { I.vertexAttribDivisorANGLE(lo[q], 0); gl.disableVertexAttribArray(lo[q]); }); gl.disableVertexAttribArray(lo.b); }
    function lauf(nn) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (nn - letzt) / 1000), k = 1 - Math.exp(-dt * 4), rest = 0; letzt = nn; t += dt; for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++) { var q = FA[stein][i][j] - fa[i][j]; fa[i][j] += q * k; rest += Math.abs(q); } var g = (muster === 'rasen' && t - start > 1.3 ? 1 : 0) - gras; gras += g * k; if (muster === 'rasen' || gras > 0.02) rest += Math.abs(g) * 0.5 + (t - start < 1.4 ? 1 : 0); var fertig = stellen(t); flug = !fertig; male(); if (fertig && rest < 0.01) { an = false; return; } requestAnimationFrame(lauf); }
    function wecken() { if (RUHIG) { alt = neu; start = -99; gras = muster === 'rasen' ? 1 : 0; fa = FA[stein].map(function (q) { return q.slice(); }); stellen(0); flug = false; male(); return; } if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    var PS = { granit: 54, basalt: 58, klinker: 44, sand: 63 }, PM = { fisch: 46, reihe: 36, parkett: 39, bogen: 64, rasen: 31 }, PL = { fuss: [34, 25], auto: [52, 40], lkw: [68, 55] }, NM = { fisch: 'Fischgrät', reihe: 'Reihe', parkett: 'Parkett', bogen: 'Bogen', rasen: 'Rasenfuge' }, NS = { granit: 'Granit', basalt: 'Basalt', klinker: 'Klinker', sand: 'Sandstein' };
    function rechnen() { var q = +regler.value, m = PS[stein] + PM[muster] + PL[last][0], s = Math.round(q * m / 50) * 50, to = Math.round(q * PL[last][1] / 100 * 2); regler.style.setProperty('--voll', (q - 15) / 235 * 100 + '%'); box.querySelector('[data-qm]').textContent = q + ' m²'; satz.innerHTML = '<b>rund ' + s.toLocaleString('de-DE') + ' €</b>' + m + ' €/m² mit Aushub. Darunter: ' + PL[last][1] + ' cm Schotter, etwa ' + to + ' Tonnen.'; weiter.dataset.setze = 'Wunsch=' + NM[muster] + ' in ' + NS[stein] + ', ' + q + ' m²'; }
    wahl(box, 'muster', function (k) { alt = neu; muster = k; neu = plan(k); start = t; rechnen(); wecken(); }); wahl(box, 'stein', function (k) { stein = k; rechnen(); wecken(); }); wahl(box, 'last', function (k) { last = k; rechnen(); }); regler.addEventListener('input', rechnen);
    hof.addEventListener('pointerdown', function (e) { if (RUHIG || !gl) return; var r = c.getBoundingClientRect(), nx = (e.clientX - r.left) / W * 2 - 1, ny = 1 - (e.clientY - r.top) / H * 2, b = box.halb, x = nx * b[3] / b[2], y = ny / b[2], v = [b[0][0] + x, b[0][1] + b[1][1] * y, b[0][2] + b[1][2] * y], s = -AU[1] / v[1]; if (s > 0) { wellen.push([v[0] * s, AU[2] + v[2] * s, t]); if (wellen.length > 4) wellen.shift(); wecken(); } });
    neu = plan('fisch'); mass(); rechnen(); if (RUHIG) { wecken(); } else { new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { if (erst) { erst = false; start = t + 0.2; } wecken(); } }, { threshold: 0.25 }).observe(hof); stellen(-99); male(); }
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  legen();
})();
