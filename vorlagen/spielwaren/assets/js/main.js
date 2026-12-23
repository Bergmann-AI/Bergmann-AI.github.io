/* Vorlage "Spielzeugladen" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Dominosteine.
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
  var ZEITEN = [[], [9.5, 18], [9.5, 18], [9.5, 18], [9.5, 18], [9.5, 18], [9.5, 14]];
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

  /* Dominosteine: jeder Stein faellt erst, wenn sein Vorgaenger ihn beruehrt. Schatten kommen aus einer eigenen Tiefenkarte. */
  function dom() {
    var box = document.querySelector('[data-dom]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), los = box.querySelector('[data-los]'), titel = box.querySelector('[data-titel]'), ideen = box.querySelector('[data-ideen]'), weiter = box.querySelector('[data-dweiter]'), W, H, d, alter = '3', S = [], t = 0, kugel = null, stoss = -1, sicht = false, an = false, letzt = 0, frei = false, spur = [], legt = false, M, IM, auge, gemerkt = 0;
    var HO = 0.86, BR = 0.56, DI = 0.12, AB = 0.355, D0 = 0.24;
    var ID = { 1: ['Nachziehente aus Buche, 24 €', 'Stapelturm mit acht Bechern, 14 €', 'Fühlbuch zum Kauen, 9 €'], 2: ['Hammerbank mit sechs Stiften, 22 €', 'Lastwagen zum Beladen, 29 €', 'Tierpuzzle mit Griffen, 12 €'], 3: ['Segelwagen mit Matrose, 18 €', 'Kaufladen-Obst zum Schneiden, 21 €', 'Dicke Wachsstifte, 11 €'], 4: ['Arztkoffer aus Holz, 32 €', 'Murmelbahn mit vierzig Teilen, 45 €', 'Erstes Würfelspiel, 13 €'], 5: ['Steckperlen mit Vorlagen, 16 €', 'Schatzsuche-Spiel, 24 €', 'Springseil mit Holzgriff, 9 €'], 6: ['Lupe und Becher für Käfer, 14 €', 'Webrahmen mit Wolle, 27 €', 'Erstes Lesebuch, 11 €'], 7: ['Zauberkasten mit zwanzig Tricks, 26 €', 'Jojo aus Ahorn, 12 €', 'Kartenspiel für vier, 9 €'], 8: ['Schnitzmesser mit runder Spitze, 24 €', 'Kreisel zum Selbstbauen, 15 €', 'Detektivbuch, 13 €'], 9: ['Dominosteine, zweihundert Stück, 34 €', 'Brettspiel für lange Abende, 32 €', 'Kurbelradio zum Bauen, 29 €'] };
    var FA = [[0.96, 0.60, 0.03], [0.90, 0.90, 0.86], [0.05, 0.42, 0.66], [0.08, 0.46, 0.28], [0.96, 0.60, 0.03], [0.95, 0.30, 0.22]];
    /* Ziffern als Linien, je Punkt [x, y], y nach oben */
    function bo(cx, cy, rx, ry, a, b) { var o = [], n = 22, i, w; for (i = 0; i <= n; i++) { w = (a + (b - a) * i / n) * Math.PI / 180; o.push([cx + rx * Math.cos(w), cy + ry * Math.sin(w)]); } return o; }
    var ZI = { 1: [[-1.5, 1.9], [0.35, 3.3], [0.35, -3.3]], 2: bo(0, 1.55, 1.85, 1.75, 165, -38).concat([[-1.9, -3.1], [2.1, -3.1]]), 3: bo(-0.1, 1.60, 1.70, 1.62, 145, -72).concat(bo(-0.1, -1.60, 1.95, 1.78, 74, -150)), 4: [[0.7, 3.3], [-2.1, -0.9], [2.3, -0.9]], 5: [[1.75, 3.2], [-1.35, 3.2], [-1.6, 0.55]].concat(bo(-0.05, -1.10, 2.0, 2.0, 122, -140)), 6: [[1.2, 3.3], [-0.6, 2.0]].concat(bo(0, -1.25, 1.95, 1.95, 160, 500)), 7: [[-2.0, 3.1], [2.0, 3.1], [0.6, 0.2], [-0.7, -3.3]], 8: bo(0, 1.65, 1.55, 1.55, -40, 220).concat(bo(0, -1.60, 1.95, 1.75, 125, 410)), 9: bo(0, 1.25, 1.9, 1.95, -20, 325).concat([[1.75, -0.6], [0.3, -3.3]]) };
    function reihe(P, z) { var o = [], rest = 0, i; for (i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (rest <= l) { var k = rest / l; o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); rest += z; } rest -= l; } return o; }
    function glatt(P) { var o = P, r, i; for (r = 0; r < 3; r++) { var q = [o[0]]; for (i = 0; i < o.length - 1; i++) { var a = o[i], b = o[i + 1]; q.push([a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2], [a[0] * 0.2 + b[0] * 0.8, a[1] * 0.2 + b[1] * 0.8]); } q.push(o[o.length - 1]); o = q; } return o; }
    function setzen(P) { var L = reihe(P, AB), n = L.length, i, alt = S; S = L.map(function (p, i) { var q = L[Math.min(n - 1, i + 1)], v = L[Math.max(0, i - 1)], w = Math.atan2(q[1] - v[1], q[0] - v[0]), a = alt[i] || (alt.length ? alt[i % alt.length] : null); return { x: p[0], y: p[1], w: w, f: FA[Math.floor(i / 3) % 6], th: 0, ax: a ? a.x : p[0], ay: a ? a.y : p[1], aw: a ? a.w : w, ath: a ? a.th : 0, t0: t + i * 0.012, neu: !alt[i] }; }); stoss = -1; kugel = null; }
    function fall(u) { u = Math.max(0, Math.min(1, u)); return Math.pow(u, 1.85) * 1.38; }
    var CK = Math.asin((AB - DI) / HO), TK = D0 * Math.pow(CK / 1.38, 1 / 1.85);
    function winkel() { if (stoss < 0) return; var n = S.length, i, u; for (i = n - 1; i >= 0; i--) { u = (t - stoss - i * TK) / D0; var w = i === n - 1 ? Math.min(Math.PI / 2, fall(u) * 1.14) : Math.min(fall(u), S[i + 1].th + Math.asin(Math.max(0, Math.min(1, (AB - DI) * Math.cos(S[i + 1].th) / HO + 0.02)))); S[i].th = Math.max(0, w); } if (t - stoss > n * TK + 0.5) { stoss = -2; knopf(); } }
    var VS = '#version 300 es\nprecision highp float;in vec3 p,n;in vec4 a,b;in vec3 f;uniform mat4 m,sm;uniform float ku;out vec3 P,N,F;out vec4 S;out vec3 L;void main(){vec3 q=p,k=n;if(ku<.5){float c=cos(b.x),s=sin(b.x);q.x-=.5*'+DI.toFixed(2)+';q=vec3(q.x*c+q.y*s,-q.x*s+q.y*c,q.z);k=vec3(k.x*c+k.y*s,-k.x*s+k.y*c,k.z);q.x+=.5*'+DI.toFixed(2)+';c=cos(a.w);s=sin(a.w);q=vec3(q.x*c-q.z*s,q.y,-(q.x*s+q.z*c));q.z=-q.z;k=vec3(k.x*c-k.z*s,k.y,k.x*s+k.z*c);q.z=-q.z;k.z=-k.z;}q+=a.xyz;L=p;F=f;P=q;N=k;S=sm*vec4(q,1.);gl_Position=m*vec4(q,1.);}';
    var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 P,N,F,L;in vec4 S;uniform sampler2DShadow sh;uniform vec3 au;uniform float nur,bo,ku;out vec4 o;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}void main(){if(nur>.5){o=vec4(1.);return;}vec3 n=normalize(N),al=F;float g=.35;if(bo>.5){al=vec3(.585,.022,.012)*(.985+.03*ns(P.xz*3.));g=.0;}else if(ku>.5){al=mix(vec3(.60,.36,.16),vec3(.72,.47,.24),ns(vec2(P.y*22.,P.x*3.)));}else{vec3 ho=mix(vec3(.62,.39,.19),vec3(.76,.53,.29),ns(vec2(L.z*30.,L.y*3.+F.r*9.)));if(abs(L.x)<.058)al=ho;}vec3 l=normalize(vec3(-.45,.86,.42)),v=normalize(au-P);float di=max(dot(n,l),0.),s=0.;vec3 q=S.xyz/S.w*.5+.5;q.z-=.0012+.0022*(1.-di);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.3/2048.,q.z));s/=9.;if(any(greaterThan(abs(q.xy-.5),vec2(.495)))||q.z>.995||q.z<.005)s=1.;vec3 c=al*(vec3(.86,.82,.76)*di*s+vec3(.34,.33,.35)*(.72+.28*n.y))+al*vec3(.30,.02,.01)*max(0.,.5-P.y)*(1.-bo);c+=g*pow(max(dot(reflect(-l,n),v),0.),36.)*s*vec3(1.,.97,.9)*.55;c=mix(c,c*c*(3.-2.*c),.25);o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}';
    var pr, U = {}, B = {}, fb, tx, lt, SM = 2048;
    if (gl) { try { pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(pr, k); }); ['p', 'n', 'a', 'b', 'f'].forEach(function (n, i) { gl.bindAttribLocation(pr, i, n); }); gl.linkProgram(pr); gl.useProgram(pr); ['m', 'sm', 'sh', 'au', 'nur', 'bo', 'ku'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      var st = stein(DI / 2, HO, BR / 2, 0.028), ku2 = [], i, j; function kp(i, j) { var a = i / 16 * Math.PI, b = j / 24 * 2 * Math.PI, v = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; ku2.push(v[0] * 0.42, v[1] * 0.42, v[2] * 0.42, v[0], v[1], v[2]); } for (i = 0; i < 16; i++) for (j = 0; j < 24; j++) { kp(i, j); kp(i + 1, j); kp(i + 1, j + 1); kp(i, j); kp(i + 1, j + 1); kp(i, j + 1); } var bod = [-60, 0, -60, 0, 1, 0, 60, 0, -60, 0, 1, 0, 60, 0, 60, 0, 1, 0, -60, 0, -60, 0, 1, 0, 60, 0, 60, 0, 1, 0, -60, 0, 60, 0, 1, 0];
      [['st', st], ['ku', ku2], ['bo', bod]].forEach(function (q) { B[q[0]] = gl.createBuffer(); B[q[0]].n = q[1].length / 6; gl.bindBuffer(gl.ARRAY_BUFFER, B[q[0]]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[1]), gl.STATIC_DRAW); }); B.inst = gl.createBuffer(); function karte(n) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; } lt = karte(1); tx = karte(SM); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    /* Quader mit gefasten Kanten */
    function stein(a, h, b, r) { var o = [], E = [a, h / 2, b], ax, s; function v(p, n) { o.push(p[0], p[1] + h / 2, p[2], n[0], n[1], n[2]); } function vier(P, n) { [0, 1, 2, 0, 2, 3].forEach(function (i) { v(P[i], n); }); } for (ax = 0; ax < 3; ax++) [1, -1].forEach(function (s) { var u = (ax + 1) % 3, w = (ax + 2) % 3, n = [0, 0, 0]; n[ax] = s; vier([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) { var p = [0, 0, 0]; p[ax] = s * E[ax]; p[u] = q[0] * (E[u] - r); p[w] = q[1] * (E[w] - r); return p; }), n); }); for (ax = 0; ax < 3; ax++) [1, -1].forEach(function (s) { [1, -1].forEach(function (z) { var u = (ax + 1) % 3, w = (ax + 2) % 3, n = [0, 0, 0]; n[u] = s * 0.7071; n[w] = z * 0.7071; vier([[-1, 0], [1, 0], [1, 1], [-1, 1]].map(function (q) { var p = [0, 0, 0]; p[ax] = q[0] * (E[ax] - r); p[u] = s * (E[u] - (q[1] ? 0 : 0) - (q[1] ? r : 0)); p[w] = z * (E[w] - (q[1] ? 0 : r)); return p; }), n); }); }); [1, -1].forEach(function (x) { [1, -1].forEach(function (y) { [1, -1].forEach(function (z) { var n = [x * 0.577, y * 0.577, z * 0.577]; v([x * E[0], y * (E[1] - r), z * (E[2] - r)], n); v([x * (E[0] - r), y * E[1], z * (E[2] - r)], n); v([x * (E[0] - r), y * (E[1] - r), z * E[2]], n); }); }); }); return o; }
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function blick(e, z, o) { var f = norm(sub(z, e)), r = norm(kreuz(f, o)), u = kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; }
    var X = new Float32Array(11 * 400), kam = {};
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 900 ? 2 : 1.6, devicePixelRatio || 1); c.width = W * d; c.height = H * d; var s = W < 900, as = W / H, fo = 3.2, bh = s ? 470 : H, dist = s ? 9.6 * fo * H / bh * 0.50 : 5.1 * fo, el = 0.98, e = [0, Math.sin(el) * dist, Math.cos(el) * dist], P = [fo / as, 0, 0, 0, 0, fo, 0, 0, s ? 0 : -0.40, s ? 1 - bh / H - 0.03 : 0.045, -1.01, -1, 0, 0, -1, 0]; auge = e; M = mul(P, blick(e, [0, 0.1, 0], [0, 1, 0])); kam = { e: e, f: norm(sub([0, 0.1, 0], e)), as: as, fo: fo, sx: s ? 0 : 0.40, sy: s ? -(1 - bh / H - 0.03) : -0.045 }; kam.r = norm(kreuz(kam.f, [0, 1, 0])); kam.u = kreuz(kam.r, kam.f); }
    function boden(e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2, a = (x - kam.sx) * kam.as / kam.fo, b = (y - kam.sy) / kam.fo, v = [0, 1, 2].map(function (i) { return kam.f[i] + kam.r[i] * a + kam.u[i] * b; }), s = -kam.e[1] / v[1]; return [kam.e[0] + v[0] * s, -(kam.e[2] + v[2] * s)]; }
    function weich(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    function szene() { var n = Math.min(400, S.length), i; gl.uniform1f(U.ku, 0); gl.uniform1f(U.bo, 0); for (i = 0; i < n; i++) { var s = S[i], u = (t - s.t0) / 0.5, k = weich(u), hop = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * (s.neu && !s.ath ? 1.2 : 0.75), o = i * 11, dw = s.w - s.aw; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); X[o] = s.ax + (s.x - s.ax) * k; X[o + 1] = hop; X[o + 2] = -(s.ay + (s.y - s.ay) * k); X[o + 3] = s.aw + dw * k; X[o + 4] = stoss === -1 ? s.ath * (1 - k) : s.th; X[o + 5] = X[o + 6] = X[o + 7] = 0; X[o + 8] = s.f[0]; X[o + 9] = s.f[1]; X[o + 10] = s.f[2]; }
      function netz(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); } if (n) { netz(B.st); gl.bindBuffer(gl.ARRAY_BUFFER, B.inst); gl.bufferData(gl.ARRAY_BUFFER, X.subarray(0, n * 11), gl.DYNAMIC_DRAW); [[2, 4, 0], [3, 4, 16], [4, 3, 32]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 44, q[2]); gl.vertexAttribDivisor(q[0], 1); }); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.st.n, n); } [2, 3, 4].forEach(function (i) { gl.disableVertexAttribArray(i); }); gl.vertexAttrib4f(3, 0, 0, 0, 0); gl.vertexAttrib3f(4, 1, 1, 1); if (kugel) { netz(B.ku); gl.uniform1f(U.ku, 1); gl.vertexAttrib4f(2, kugel[0], 0.42, -kugel[1], 0); gl.drawArrays(gl.TRIANGLES, 0, B.ku.n); } netz(B.bo); gl.uniform1f(U.ku, 1); gl.uniform1f(U.bo, 1); gl.vertexAttrib4f(2, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, B.bo.n); }
    function male() { if (!gl) return; var g = 7.5, sm = mul([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / 14, 0, 0, 0, 0, 1], blick([-4.5, 8.6, 4.2], [0, 0, 0], [0, 1, 0])); gl.useProgram(pr); gl.uniform1i(U.sh, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lt); gl.uniformMatrix4fv(U.sm, false, sm); gl.uniformMatrix4fv(U.m, false, sm); gl.uniform1f(U.nur, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); szene(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tx); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0.78, 0.16, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.nur, 0); gl.uniformMatrix4fv(U.m, false, M); gl.uniform3fv(U.au, auge); szene(); }
    function knopf() { los.textContent = stoss === -2 ? 'Nochmal aufstellen' : 'Anstoßen'; los.disabled = frei && S.length < 3; }
    function text() { frei = alter === 'frei'; box.classList.toggle('dom--frei', frei); if (frei) { titel.textContent = 'Malen Sie eine Linie'; ideen.innerHTML = '<li>Mit Finger oder Maus über den roten Boden ziehen.</li><li>Dann anstoßen.</li>'; weiter.dataset.setze = 'Was=Ein Geschenk'; } else { titel.textContent = 'Passt gut zum ' + alter + '. Geburtstag'; ideen.innerHTML = ID[alter].map(function (x) { var k = x.lastIndexOf(', '); return '<li><span>' + x.slice(0, k) + '</span><b>' + x.slice(k + 2) + '</b></li>'; }).join(''); weiter.dataset.setze = 'Was=Geburtstagskiste|Alter=' + alter + ' Jahre'; } knopf(); }
    function legen() { if (frei) { S = []; stoss = -1; kugel = null; } else setzen(ZI[alter]); }
    function start() { if (stoss === -2) { S.forEach(function (s, i) { s.ax = s.x; s.ay = s.y; s.aw = s.w; s.ath = s.th; s.th = 0; s.t0 = t + (S.length - i) * 0.02; s.neu = false; }); stoss = -1; kugel = null; knopf(); wecken(); return; } if (stoss >= 0 || !S.length) return; var a = S[0], w = a.w; kugel = [a.x - Math.cos(w) * 5, a.y - Math.sin(w) * 5, w]; kugel.t = t; stoss = t + 0.62; wecken(); }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.04, (n - letzt) / 1000); letzt = n; t += dt; if (kugel) { var a = S[0], u = Math.min(1, (t - kugel.t) / 0.62), l = 5 - (5 - 0.50) * u; if (u >= 1) l = 0.50 + 0.9 * (1 - Math.exp(-(t - kugel.t - 0.62) * 2.2)); kugel[0] = a.x - Math.cos(a.w) * l; kugel[1] = a.y - Math.sin(a.w) * l; } winkel(); male(); if (stoss === -2 && t - gemerkt > 1.5) { an = false; return; } if (stoss !== -2) gemerkt = t; if (stoss === -1 && !legt && t > 2.2 && t - Math.max(0, S.length ? S[S.length - 1].t0 : 0) > 1.6) { an = false; return; } requestAnimationFrame(lauf); }
    function wecken() { if (RUHIG) return; if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    function fertig() { S.forEach(function (s) { s.t0 = -9; }); stoss = 0; t = 60; winkel(); stoss = -2; knopf(); male(); }
    los.addEventListener('click', function () { if (RUHIG) { if (stoss === -2) { S.forEach(function (s) { s.th = 0; s.ath = 0; }); stoss = -1; knopf(); male(); } else fertig(); } else start(); });
    wahl(box, 'alter', function (k) { alter = k; legen(); text(); if (RUHIG) { if (frei) male(); else fertig(); } else { wecken(); if (!frei) { var m = k; setTimeout(function () { if (alter === m && stoss === -1) start(); }, 1700); } } });
    box.addEventListener('pointerdown', function (e) { if (!frei || e.target !== c) return; legt = true; spur = [boden(e)]; try { c.setPointerCapture(e.pointerId); } catch (x) { } S = []; stoss = -1; kugel = null; wecken(); }); c.addEventListener('pointermove', function (e) { if (!legt) return; var p = boden(e), l = spur[spur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.12) return; spur.push(p); var g = reihe(glatt(spur), AB).slice(0, 260), k = S.length; S = g.map(function (q, i) { var a = g[Math.max(0, i - 1)], b = g[Math.min(g.length - 1, i + 1)], w = Math.atan2(b[1] - a[1], b[0] - a[0]); return { x: q[0], y: q[1], w: w, ax: q[0], ay: q[1], aw: w, ath: 0, th: 0, f: FA[Math.floor(i / 3) % 6], t0: i < k ? S[i].t0 : t, neu: true }; }); if (RUHIG) { S.forEach(function (s) { s.t0 = -9; }); male(); } knopf(); }); function ab() { legt = false; } c.addEventListener('pointerup', ab); c.addEventListener('pointercancel', ab);
    mass(); legen(); text(); if (RUHIG) { fertig(); return; } S.forEach(function (s) { s.t0 = -9; }); male(); var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { wecken(); if (!gez && e[0].intersectionRatio > 0.55) { gez = true; setTimeout(function () { if (stoss === -1 && !frei) start(); }, 700); } } }, { threshold: [0.1, 0.6] }).observe(box);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  dom();
})();
