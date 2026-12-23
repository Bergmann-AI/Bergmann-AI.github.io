/* Vorlage "Gerüstbau" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Gerüst in 3D.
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
  var ZEITEN = [[], [6.5, 16], [6.5, 16], [6.5, 16], [6.5, 16], [6.5, 13], []];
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

  /* Haus und Geruest in 3D: jedes Rohr und jeder Belag ist ein eigenes Teil mit eigenem Zeitpunkt, dazu echte Schatten. */
  function planen() {
    var box = document.querySelector('[data-planen]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), R = { L: box.querySelector('#lang'), h: box.querySelector('#hoch'), w: box.querySelector('#woche') }, satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-gweiter]'), W, H, d, az = 0.62, zug = null, t = 0, seiten = 'drei', zweck = 'maler', T = 9, teile = [], geb = {}, haus = [], dachNetz = null, sicht = false, an = false, letzt = 0, erst = true, m2 = 0, sL = 11, sh = 6;
    var VS = '#version 300 es\nprecision highp float;in vec3 p,n;in vec4 a,b;in float k;uniform mat4 m,sm;out vec3 P,N;out vec4 S;flat out float K;void main(){vec3 D=b.xyz-a.xyz;float l=length(D);vec3 t=D/l,u=abs(t.y)>.99?vec3(0,0,1):vec3(0,1,0);vec3 s=normalize(cross(u,t));u=cross(t,s);P=a.xyz+t*(p.z*l)+s*p.x*a.w+u*p.y*b.w;N=s*n.x+u*n.y+t*n.z;K=k;S=sm*vec4(P,1.);gl_Position=m*vec4(P,1.);}';
    var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 P,N;in vec4 S;flat in float K;uniform sampler2DShadow sh;uniform vec3 au,ho;uniform float nur;out vec4 o;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}void main(){vec3 n=normalize(N);vec3 al=vec3(.5);float gl=0.;vec2 w=abs(n.x)>.7?P.zy:P.xy;if(K<.5){al=vec3(.42,.45,.47);gl=.7;}else if(K<1.5){al=mix(vec3(.46,.33,.19),vec3(.58,.43,.26),ns(vec2(P.x+P.z,P.y)*vec2(3.,40.)));if(n.y>.5)al*=.8+.2*step(.08,fract((abs(P.x)+abs(P.z))*3.));}else if(K<2.5){al=vec3(.78,.77,.74)*(.96+.07*ns(w*30.));if(P.y<.45)al=vec3(.34,.35,.36);}else if(K<3.5){float r=P.y*4.4;float q=fract(P.x*3.6+.5*mod(floor(r),2.));al=mix(vec3(.30,.075,.040),vec3(.42,.125,.065),hr(vec2(floor(P.x*3.6+.5*mod(floor(r),2.)),floor(r))));al*=(.55+.45*smoothstep(.0,.22,fract(r)))*(.78+.22*sin(q*3.1416));}else if(K<4.5){al=vec3(.035,.055,.075);gl=1.4;}else if(K<5.5){vec2 g=fract(vec2(P.x+P.z,P.y)*9.);if(min(g.x,g.y)>.20)discard;al=vec3(.02,.17,.34);}else if(K<6.5){al=vec3(.40,.43,.42)*(.92+.12*ns(P.xz*9.));}else if(K<7.5)al=vec3(.70,.075,.012);else if(K<8.5)al=vec3(.80);else if(K<9.5){al=vec3(.055,.12,.17);}else al=vec3(.30,.32,.34);if(nur>.5){o=vec4(1.);return;}vec3 l=normalize(vec3(-.34,.60,.74));float di=max(dot(n,l),0.),s=0.;vec3 q=S.xyz/S.w*.5+.5;q.z-=.0009+.0016*(1.-di);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)/2048.,q.z));s/=9.;if(any(greaterThan(abs(q.xy-.5),vec2(.495))))s=1.;vec3 v=normalize(au-P);vec3 co=al*(vec3(1.95,1.82,1.60)*di*s+vec3(.42,.52,.64)*(.62+.38*n.y)+vec3(.12,.10,.08)*max(0.,-n.y));vec3 r=reflect(-v,n);co+=gl*(pow(max(dot(r,l),0.),30.)*s*vec3(1.,.95,.85)*.7+vec3(.30,.42,.55)*pow(1.-max(dot(n,v),0.),3.)*.6+vec3(.10,.14,.18)*step(.5,gl-.8));if(K>5.5&&K<6.5){float f=smoothstep(9.,30.,length(P.xz));co=mix(co,ho,f);}co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14);co=pow(co,vec3(.4545));if(K>5.5&&K<6.5)co=mix(co,vec3(.851,.898,.929),smoothstep(12.,34.,length(P.xz)));o=vec4(co,1.);}';
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function blick(e, z) { var f = norm(sub(z, e)), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; }
    var pr, B = {}, U = {}, fb, tx, SM = 2048;
    if (gl) { try { pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(pr, k); }); ['p', 'n', 'a', 'b', 'k'].forEach(function (n, i) { gl.bindAttribLocation(pr, i, n); }); gl.linkProgram(pr); gl.useProgram(pr); ['m', 'sm', 'sh', 'au', 'ho', 'nur'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      var rohr = [], kiste = [], i, N = 8; for (i = 0; i < N; i++) { var x = i / N * 6.2832, y = (i + 1) / N * 6.2832, A = [Math.cos(x), Math.sin(x)], C = [Math.cos(y), Math.sin(y)]; [[A, 0], [C, 0], [C, 1], [A, 0], [C, 1], [A, 1]].forEach(function (q) { rohr.push(q[0][0], q[0][1], q[1], q[0][0], q[0][1], 0); }); } [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]].forEach(function (f) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { var v = [0, 1, 2].map(function (j) { return f[0][j] + f[1][j] * q[0] + f[2][j] * q[1]; }); kiste.push(v[0], v[1], v[2] * 0.5 + 0.5, f[0][0], f[0][1], f[0][2]); }); });
      B.rohr = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.rohr); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rohr), gl.STATIC_DRAW); B.kiste = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.kiste); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(kiste), gl.STATIC_DRAW); B.haus = gl.createBuffer(); B.inst = gl.createBuffer(); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.CULL_FACE); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function dachH(z, h) { return h + (T / 2 + 0.5 - Math.abs(z)) * 0.78 - 0.39; }
    /* Bauteile: [Schluessel, Art 0 Rohr / 1 Kiste, A, B, w1, w2, Farbe, Reihenfolge] */
    function bauen() { var L = +R.L.value, h = +R.h.value, l = [], g = [], ab = 0.32, br = 0.73, rot = 0.052, F = 0; sL = L; sh = h;
      function r(k, a, b, w, f, o) { l.push([k, 0, a, b, w, w, f, o]); } function q(k, a, b, w1, w2, f, o) { l.push([k, 1, a, b, w1, w2, f, o]); }
      function wand(name, laenge, ort, hoehe) { var n = Math.max(2, Math.round(laenge / 2.57)), s = laenge / n, i, e, maxE = []; for (i = 0; i < n; i++) { var lo = Math.min(hoehe(-laenge / 2 + i * s), hoehe(-laenge / 2 + (i + 1) * s)), hi = Math.max(hoehe(-laenge / 2 + i * s), hoehe(-laenge / 2 + (i + 1) * s)); maxE.push(Math.max(1, Math.round(((lo + hi) / 2 - 1.75) / 2) + (zweck === 'dach' && name.length < 2 ? 1 : 0))); F += s * (maxE[i] * 2 + 2); } function hoch(i) { return Math.max(maxE[i - 1] || 0, maxE[i] || 0); }
        for (i = 0; i <= n; i++) { var u = -laenge / 2 + i * s; for (e = 0; e <= hoch(i); e++) { var y0 = e * 2 + (e ? 0 : 0.12), y1 = e * 2 + (e === hoch(i) ? 1.12 : 2), or = e * 10 + i * 0.6; if (e < hoch(i) || true) { r(name + 'pi' + i + '_' + e, ort(u, 0, y0), ort(u, 0, e === hoch(i) ? e * 2 + 0.1 : y1), rot, 0, or); r(name + 'pa' + i + '_' + e, ort(u, br, y0), ort(u, br, y1), rot, 0, or + 0.2); } if (e) r(name + 'q' + i + '_' + e, ort(u, 0, e * 2 - 0.02), ort(u, br, e * 2 - 0.02), rot * 0.8, 0, or - 5); if (e && i % 2 === 0) r(name + 'an' + i + '_' + e, ort(u, -ab, e * 2 - 0.12), ort(u, br * 0.4, e * 2 - 0.12), rot * 0.7, 7, or); } q(name + 'f0' + i, ort(u - 0.13, 0, 0.03), ort(u + 0.13, 0, 0.03), 0.13, 0.03, 10, i * 0.2); q(name + 'f1' + i, ort(u - 0.13, br, 0.03), ort(u + 0.13, br, 0.03), 0.13, 0.03, 10, i * 0.2); if (i === 0 || i === n) for (e = 1; e <= hoch(i); e++) [0.5, 1].forEach(function (z) { r(name + 's' + i + '_' + e + z, ort(u, 0, e * 2 + z), ort(u, br, e * 2 + z), rot * 0.7, 7, e * 10 + 8); }); }
        for (i = 0; i < n; i++) { var a = -laenge / 2 + i * s, b = a + s; for (e = 1; e <= maxE[i]; e++) { var o = e * 10 + i * 0.6 + 2; q(name + 'b1' + i + '_' + e, ort(a + 0.03, br * 0.27, e * 2 + 0.03), ort(b - 0.03, br * 0.27, e * 2 + 0.03), 0.155, 0.03, 1, o); q(name + 'b2' + i + '_' + e, ort(a + 0.03, br * 0.74, e * 2 + 0.03), ort(b - 0.03, br * 0.74, e * 2 + 0.03), 0.155, 0.03, 1, o + 0.3); [0.5, 1].forEach(function (z) { r(name + 'g' + i + '_' + e + z, ort(a, br, e * 2 + z), ort(b, br, e * 2 + z), rot * 0.7, 7, o + 1); }); q(name + 'bb' + i + '_' + e, ort(a, br - 0.03, e * 2 + 0.13), ort(b, br - 0.03, e * 2 + 0.13), 0.015, 0.075, 1, o + 1.4); } r(name + 'l' + i, ort(a, 0, 0.32), ort(b, 0, 0.32), rot * 0.7, 0, 1 + i * 0.4); r(name + 'm' + i, ort(a, br, 0.32), ort(b, br, 0.32), rot * 0.7, 0, 1.3 + i * 0.4); if (i % 3 === 0) for (e = 0; e < maxE[i]; e++) r(name + 'd' + i + '_' + e, ort(e % 2 ? b : a, br + 0.03, e * 2 + 0.2), ort(e % 2 ? a : b, br + 0.03, e * 2 + 2), rot * 0.7, 0, e * 10 + 6); if (zweck === 'dach' && name.length < 2) { q(name + 'n' + i, ort(a, br + 0.01, maxE[i] * 2 + 1), ort(b, br + 0.01, maxE[i] * 2 + 1), 0.006, 0.98, 5, 60 + i); r(name + 'no' + i, ort(a, br, maxE[i] * 2 + 1.98), ort(b, br, maxE[i] * 2 + 1.98), rot * 0.7, 0, 58 + i); r(name + 'np' + i, ort(a, br, maxE[i] * 2 + 1), ort(a, br, maxE[i] * 2 + 1.98), rot, 0, 57 + i); if (i === n - 1) r(name + 'nq', ort(b, br, maxE[i] * 2 + 1), ort(b, br, maxE[i] * 2 + 1.98), rot, 0, 57 + i); } } if (n > 2) { var e2, u0 = -laenge / 2 + 1.5 * s; for (e2 = 0; e2 < maxE[1]; e2++) { [-0.17, 0.17].forEach(function (z) { r(name + 'le' + e2 + z, ort(u0 - 0.5 + z, br * 0.5 - 0.1, e2 * 2 + 0.05), ort(u0 + 0.3 + z, br * 0.5 - 0.1, e2 * 2 + 2.6 - 0.55), rot * 0.55, 0, e2 * 10 + 7); }); for (i = 1; i < 7; i++) r(name + 'ls' + e2 + i, ort(u0 - 0.67 + i * 0.8 / 7, br * 0.5 - 0.1, e2 * 2 + 0.05 + i * 2 / 7), ort(u0 - 0.33 + i * 0.8 / 7, br * 0.5 - 0.1, e2 * 2 + 0.05 + i * 2 / 7), rot * 0.45, 0, e2 * 10 + 7.3); } } }
      var z0 = T / 2 + ab, x0 = L / 2 + ab, ganz = function () { return h; }; wand('v', L + 0.2, function (u, o, y) { return [u, y, z0 + o]; }, ganz); if (seiten !== 'vorn') { wand('rr', T + 0.2, function (u, o, y) { return [x0 + o, y, u]; }, function (z) { return dachH(z, h); }); wand('ll', T + 0.2, function (u, o, y) { return [-x0 - o, y, u]; }, function (z) { return dachH(z, h); }); } if (seiten === 'rund') wand('h', L + 0.2, function (u, o, y) { return [u, y, -z0 - o]; }, ganz);
      m2 = Math.round(F); var neu = {}, mx = 0; l.forEach(function (x) { mx = Math.max(mx, x[7]); }); l.forEach(function (x) { neu[x[0]] = geb[x[0]] !== undefined ? geb[x[0]] : t + (erst ? 0.25 : 0) + x[7] / mx * (erst ? 4.6 : 1.5); }); geb = neu; teile = l;
      /* Haus */ var K = []; function ki(x0, y0, z0, x1, y1, z1, f) { K.push([[x0, (y0 + y1) / 2, (z0 + z1) / 2], [x1, (y0 + y1) / 2, (z0 + z1) / 2], (z1 - z0) / 2, (y1 - y0) / 2, f]); } ki(-L / 2, 0, -T / 2, L / 2, h, T / 2, 2); ki(-60, -0.2, -60, 60, 0, 60, 6); ki(-L / 2 - 0.1, h - 0.08, T / 2 + 0.42, L / 2 + 0.1, h + 0.06, T / 2 + 0.56, 10); ki(-L / 2 - 0.1, h - 0.08, -T / 2 - 0.56, L / 2 + 0.1, h + 0.06, -T / 2 - 0.42, 10); ki(L * 0.22, h + 2.2, -0.9, L * 0.22 + 0.7, h + 4.6, -0.2, 3);
      var st = Math.max(1, Math.floor((h + 0.2) / 2.8)), nf = Math.max(2, Math.round(L / 2.9)), a, b2; for (a = 0; a < st; a++) for (b2 = 0; b2 < nf; b2++) { var xm = -L / 2 + (b2 + 0.5) * L / nf, tu = a === 0 && b2 === Math.floor(nf / 2), y0 = a * 2.8 + (tu ? 0.15 : 0.95), y1 = a * 2.8 + 2.25, bw = tu ? 0.55 : 0.6; [1, -1].forEach(function (v) { var zz = v * T / 2; ki(xm - bw - 0.08, y0 - 0.08, zz - 0.03, xm + bw + 0.08, y1 + 0.08, zz + 0.035, 8); ki(xm - bw, y0, zz - 0.045, xm + bw, y1, zz + 0.045, tu && v > 0 ? 9 : 4); if (!(tu && v > 0)) ki(xm - 0.03, y0, zz - 0.05, xm + 0.03, y1, zz + 0.055, 8); }); } for (a = 0; a < st + 1; a++) [-T * 0.22, T * 0.22].forEach(function (zm) { var y0 = a * 2.8 + 0.95, y1 = y0 + 1.3; if (a === st && y1 > dachH(Math.abs(zm) + 0.7, h) - 0.3) { y1 = dachH(Math.abs(zm) + 0.7, h) - 0.35; } if (y1 - y0 < 0.7) return; [1, -1].forEach(function (v) { var xx = v * L / 2; ki(xx - 0.035, y0 - 0.08, zm - 0.66, xx + 0.035, y1 + 0.08, zm + 0.66, 8); ki(xx - 0.045, y0, zm - 0.58, xx + 0.045, y1, zm + 0.58, 4); ki(xx - 0.055, y0, zm - 0.03, xx + 0.055, y1, zm + 0.03, 8); }); });
      haus = K; var V = [], sp = dachH(0, h), au = T / 2 + 0.5, yt = h - 0.02, dx = L / 2 + 0.35; function tri(p, q2, r2, f) { var n = norm(kreuz(sub(q2, p), sub(r2, p))); [p, q2, r2].forEach(function (v) { V.push(v[0], v[1], v[2], n[0], n[1], n[2], f); }); } function vier(a, b, c2, d2, f) { tri(a, b, c2, f); tri(a, c2, d2, f); } [1, -1].forEach(function (v) { var A = [-dx * v, yt - 0.36, au * v], Bb = [dx * v, yt - 0.36, au * v], Cc = [dx * v, sp + 0.03, 0], Dd = [-dx * v, sp + 0.03, 0], o = 0.17; vier(A, Bb, Cc, Dd, 3); vier([A[0], A[1] - o, A[2]], [Dd[0], Dd[1] - o, 0], [Cc[0], Cc[1] - o, 0], [Bb[0], Bb[1] - o, Bb[2]], 8); vier([A[0], A[1] - o, A[2]], [Bb[0], Bb[1] - o, Bb[2]], Bb, A, 8); [-1, 1].forEach(function (s) { var x = dx * s; vier([x, A[1] - o, au * v], [x, A[1], au * v], [x, sp + 0.03, 0], [x, sp + 0.03 - o, 0], 8); }); tri([L / 2 * v, h - 0.01, T / 2 * v], [L / 2 * v, h - 0.01, -T / 2 * v], [L / 2 * v, h + T / 2 * 0.78 - 0.01, 0], 2); }); B.hn = V.length / 7; if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, B.haus); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); } }
    var D = new Float32Array(9 * 5000);
    function fuellen(art, li, hausT) { var j = 0; li.forEach(function (x) { var y = 0, A, Bb, w1, w2, f; if (hausT) { A = x[0]; Bb = x[1]; w1 = x[2]; w2 = x[3]; f = x[4]; } else { if (x[1] !== art) return; var q = (t - geb[x[0]]) / 0.42; if (q <= 0) return; q = Math.min(1, q); y = (1 - q) * (1 - q) * 2.4 * (1 - 0.0); A = x[2]; Bb = x[3]; w1 = x[4]; w2 = x[5]; f = x[6]; } var o = j * 9; D[o] = A[0]; D[o + 1] = A[1] + y; D[o + 2] = A[2]; D[o + 3] = w1; D[o + 4] = Bb[0]; D[o + 5] = Bb[1] + y; D[o + 6] = Bb[2]; D[o + 7] = w2; D[o + 8] = f; j++; }); return j; }
    function zeichnen(art, li, hausT) { var n = fuellen(art, li, hausT); if (!n) return; var b = art ? B.kiste : B.rohr; gl.bindBuffer(gl.ARRAY_BUFFER, b); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, B.inst); gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, n * 9), gl.DYNAMIC_DRAW); [[2, 4, 0], [3, 4, 16], [4, 1, 32]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 36, q[2]); gl.vertexAttribDivisor(q[0], 1); }); gl.drawArraysInstanced(gl.TRIANGLES, 0, art ? 36 : 48, n); }
    function alles() { zeichnen(1, haus, true); gl.bindBuffer(gl.ARRAY_BUFFER, B.haus); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribDivisor(4, 0); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 28, 24); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3); gl.vertexAttrib4f(2, 0, 0, 0, 1); gl.vertexAttrib4f(3, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, B.hn); zeichnen(0, teile); zeichnen(1, teile); }
    var kL = 11, kh = 6;
    function male() { if (!gl) return; var sm = mul([1 / 15, 0, 0, 0, 0, 1 / 13, 0, 0, 0, 0, -1 / 34, 0, 0, 0, -0.1, 1], blick([-8.500, 18, 18.500], [0, 3, 0])); gl.useProgram(pr); gl.uniformMatrix4fv(U.sm, false, sm); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, sm); gl.uniform1f(U.nur, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.uniform1i(U.sh, 0); gl.bindTexture(gl.TEXTURE_2D, RUHIG ? tx : tx); schatten(); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, c.width, c.height); gl.clearColor(0.851, 0.898, 0.929, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); var schmal = W < 900, ho = kh + 4, fo = 1 / Math.tan(schmal ? 0.30 : 0.27), as = W / H, dist = Math.max(ho * 0.62 * fo * (schmal ? H / 400 : 1.12), (kL + 7) * 0.5 * fo / as * (schmal ? 1.02 : 1.62)) + 4, el = 0.20, z = [0, kh * 0.5 + 0.9, 0], e = [z[0] + Math.sin(az) * Math.cos(el) * dist, z[1] + Math.sin(el) * dist, z[2] + Math.cos(az) * Math.cos(el) * dist], P = [fo / as, 0, 0, 0, 0, fo, 0, 0, schmal ? 0 : -0.36, schmal ? 1 - 400 / H : 0.02, -1.01, -1, 0, 0, -2, 0]; gl.uniformMatrix4fv(U.m, false, mul(P, blick(e, z))); gl.uniform3fv(U.au, e); gl.uniform3f(U.ho, 0.6, 0.72, 0.8); gl.uniform1f(U.nur, 0); alles(); }
    function schatten() { /* waehrend die Tiefe geschrieben wird, darf die Textur nicht gelesen werden */ gl.bindTexture(gl.TEXTURE_2D, leer()); alles(); gl.bindTexture(gl.TEXTURE_2D, tx); }
    var lt; function leer() { if (!lt) { lt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1, 1, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); } return lt; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 900 ? 2 : 1.5, devicePixelRatio || 1); c.width = W * d; c.height = H * d; }
    var PR = { maler: 8.5, dach: 10.5, mauer: 11.5 }, NZ = { maler: 'Maler', dach: 'Dach', mauer: 'Maurer' }, NS = { vorn: 'eine Seite', drei: 'drei Seiten', rund: 'rundum' };
    function rechnen() { var L = +R.L.value, h = +R.h.value, w = +R.w.value, p = Math.max(690, m2 * PR[zweck]) + m2 * 0.55 * (w - 4), hs = String(h).replace('.', ','); [['L', 6, 20], ['h', 3, 9], ['w', 4, 16]].forEach(function (q) { R[q[0]].style.setProperty('--voll', (R[q[0]].value - q[1]) / (q[2] - q[1]) * 100 + '%'); }); box.querySelector('[data-lang]').textContent = L + ' m'; box.querySelector('[data-hoch]').textContent = hs + ' m'; box.querySelector('[data-woche]').textContent = w + ' Wochen'; satz.innerHTML = '<b>rund ' + (Math.round(p / 50) * 50).toLocaleString('de-DE') + ' €</b>' + m2 + ' m² Gerüst mit Aufbau, Abbau und ' + w + ' Wochen Standzeit.' + (zweck === 'dach' ? ' Das Netz oben ist dabei.' : zweck === 'mauer' ? ' Trägt auch schwere Steine.' : ''); weiter.dataset.setze = 'Haus=' + L + ' m lang, ' + hs + ' m hoch, ' + NS[seiten] + ', ' + w + ' Wochen|Zweck=' + NZ[zweck]; }
    function neu() { bauen(); rechnen(); if (RUHIG) { t = 99; Object.keys(geb).forEach(function (k) { geb[k] = 0; }); kL = sL; kh = sh; male(); } else wecken(); }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000), k = 1 - Math.exp(-dt * 5); letzt = n; t += dt; if (!zug) az += dt * 0.055; kL += (sL - kL) * k; kh += (sh - kh) * k; male(); requestAnimationFrame(lauf); }
    function wecken() { if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    [R.L, R.h].forEach(function (r) { r.addEventListener('input', neu); }); R.w.addEventListener('input', rechnen); wahl(box, 'seiten', function (k) { seiten = k; neu(); }); wahl(box, 'zweck', function (k) { zweck = k; neu(); });
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('.planen__text')) return; zug = [e.clientX, az]; box.classList.add('zieht'); }); addEventListener('pointermove', function (e) { if (zug) az = zug[1] - (e.clientX - zug[0]) * 0.008; }); addEventListener('pointerup', function () { zug = null; box.classList.remove('zieht'); }); addEventListener('pointercancel', function () { zug = null; box.classList.remove('zieht'); });
    mass(); bauen(); rechnen(); if (RUHIG) neu(); else { var alt = teile; teile = []; male(); teile = alt; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { if (erst) { geb = {}; bauen(); erst = false; } wecken(); } }, { threshold: 0.2 }).observe(box); }
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  planen();
})();
