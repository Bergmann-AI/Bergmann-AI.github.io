/* Vorlage "Personal Training" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Langhantel.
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
  var ZEITEN = [[], [6, 21], [6, 21], [6, 21], [6, 21], [6, 18], [8, 13]];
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
  /* kleine 3D-Werkzeugkiste */
  var G3 = {
    norm: function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    kreuz: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    mul: function (A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; },
    schau: function (e, z) { var f = G3.norm([z[0] - e[0], z[1] - e[1], z[2] - e[2]]), r = G3.norm(G3.kreuz(f, [0, 1, 0])), u = G3.kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -G3.dot(r, e), -G3.dot(u, e), G3.dot(f, e), 1]; },
    linse: function (fo, as, n, f, sx, sy) { return [fo / as, 0, 0, 0, 0, fo, 0, 0, sx || 0, sy || 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]; },
    kiste: function (g, t) { return [1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / t, 0, 0, 0, 0, 1]; },
    prog: function (gl, v, f, at) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;' + q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); p.u = {}; return p; },
    u: function (gl, p, n) { return p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); },
    setze: function (gl, p, w) { gl.useProgram(p); Object.keys(w).forEach(function (n) { var x = w[n], l = G3.u(gl, p, n); if (l === null) return; if (typeof x === 'number') gl.uniform1f(l, x); else if (x.length === 16) gl.uniformMatrix4fv(l, false, x); else gl['uniform' + x.length + 'fv'](l, x); }); },
    netz: function (gl, geo, gt, inst, it, dyn) { var v = gl.createVertexArray(), nr = 0; gl.bindVertexArray(v); function lade(a, t, d) { var b = gl.createBuffer(), s = t.reduce(function (x, y) { return x + y; }, 0), o = 0; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), d && dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); t.forEach(function (n) { gl.enableVertexAttribArray(nr); gl.vertexAttribPointer(nr, n, gl.FLOAT, false, s * 4, o * 4); if (d) gl.vertexAttribDivisor(nr, 1); nr++; o += n; }); return [b, a.length / s]; } v.n = lade(geo, gt, false)[1]; if (inst) { var q = lade(inst, it, true); v.b = q[0]; v.m = q[1]; } gl.bindVertexArray(null); return v; },
    tiefe: function (gl, n) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; },
    schatten: function (gl, n) { var s = { n: n, leer: G3.tiefe(gl, 1), tx: G3.tiefe(gl, n), fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, s.tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return s; },
    wuerfel: function () { var o = []; [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]].forEach(function (f) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { [0, 1, 2].forEach(function (j) { o.push((f[0][j] + f[1][j] * q[0] + f[2][j] * q[1]) * 0.5); }); o.push(f[0][0], f[0][1], f[0][2]); }); }); return o; },
    glsl: 'float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}vec3 ton(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}',
    /* Buehne: laeuft nur, solange sie zu sehen ist, und wird auf langsamen Geraeten groeber */
    buehne: function (c, o) { var s = { W: 0, H: 0, t: 0, an: false }, sicht = false, letzt = 0, fein = 1, takt = []; function mass() { s.W = c.clientWidth; s.H = c.clientHeight; s.d = Math.min(s.W < 900 ? o.handy || 1.8 : o.dicht || 1.4, devicePixelRatio || 1) * fein; c.width = s.W * s.d; c.height = s.H * s.d; } function lauf(n) { if (!sicht) { s.an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; s.t += dt; if (o.schritt(dt) !== false) { o.male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.45) { fein *= 0.82; mass(); o.male(); } } } else takt = []; requestAnimationFrame(lauf); } s.neu = function () { if (!s.an) o.male(); }; s.los = function () { mass(); if (RUHIG) { s.t = 3; if (o.ruhe) o.ruhe(); o.male(); return; } o.male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !s.an) { s.an = true; letzt = performance.now(); if (o.start) o.start(); requestAnimationFrame(lauf); } }, { threshold: o.ab || 0.25 }).observe(c); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); o.male(); } }); }; return s; }
  };

  /* Langhantel im Massstab 4 zu 1 Meter: Scheiben rutschen auf die Stange, beim Fallen federn Stange und Gummi. */
  function plan() {
    var box = document.querySelector('[data-plan]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), r = box.querySelector('#woche'), P = {}, V = {}, SH, TX, B, UE = 'knie', dreh = 0.34, zug = null, y = 0.9, vy = 0, hub = 0, bi = 0, bv = 0, stoss = -9, wackel = 0, kg = 20, soll = 20, PL = [], BL = document.createElement('canvas'), roll = 0;
    var AR = [[25, 0.90, 0.264, [0.62, 0.012, 0.016]], [20, 0.90, 0.216, [0.015, 0.075, 0.42]], [15, 0.90, 0.170, [0.86, 0.50, 0.010]], [10, 0.90, 0.136, [0.010, 0.22, 0.075]], [5, 0.46, 0.104, [0.62, 0.63, 0.62]], [2.5, 0.38, 0.076, [0.62, 0.012, 0.016]], [1.25, 0.32, 0.064, [0.12, 0.13, 0.14]]];
    var KO = G3.glsl + 'uniform mat4 vp,sm;uniform vec3 au,so;uniform float t,nur,be,hy;uniform sampler2DShadow sh;float scha(vec3 P,float b){vec4 S=sm*vec4(P,1.);vec3 q=S.xyz*.5+.5;if(any(greaterThan(abs(q.xy-.5),vec2(.495))))return 1.;float s=0.;q.z-=b;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.5/2048.,q.z));return s/25.;}vec3 raum(vec3 d){float a=smoothstep(.10,.16,d.y)*smoothstep(.60,.52,d.y)*smoothstep(.06,.10,abs(fract(d.x*1.6+.2)-.5));float o=smoothstep(.62,.72,d.y)*smoothstep(.18,.12,abs(d.z-.1));return mix(vec3(.10,.105,.11),vec3(.42,.44,.46),smoothstep(-.4,.9,d.y))+a*vec3(.62,.66,.70)+o*vec3(2.2,2.2,2.1);}';
    var VK = KO + 'in vec3 p,n;in vec4 a,b;out vec3 P,N,L;flat out vec4 F;flat out float A;void main(){vec3 q=vec3(p.x*a.y,p.yz*a.z);L=vec3(p.x,p.yz);N=normalize(vec3(n.x/a.y,n.yz/a.z));q.x+=a.x;q.y+=hy-be*(q.x*q.x*.055-.30);N.x+=be*q.x*.11*N.y;P=q;F=b;A=a.w;gl_Position=vp*vec4(q,1.);}';
    var FK = KO + 'in vec3 P,N,L;flat in vec4 F;flat in float A;uniform float ro;out vec4 o;void main(){if(nur>.5){o=vec4(1.);return;}vec3 n=normalize(N),v=normalize(au-P);float r=length(L.yz),w=atan(L.z,L.y)+ro;vec3 c=F.rgb;float g=.10,po=26.,me=0.;if(A<.5){float gr=smoothstep(1.35,1.32,abs(P.x))*smoothstep(.32,.36,abs(P.x));gr=max(gr,smoothstep(2.40,2.37,abs(P.x))*smoothstep(1.62,1.66,abs(P.x)));float kr=.75+.5*step(.5,fract((P.x+w*.02)*46.))*step(.5,fract((P.x-w*.02)*46.));c=mix(vec3(.55,.56,.57),vec3(.34,.35,.36)*kr,gr);me=1.-.6*gr;g=.9;po=90.;}else if(A<1.5){float rad=F.w;float m=smoothstep(.255,.245,r*rad);c=mix(c,vec3(.50,.51,.52),m);me=m*.9;g=mix(.07,.8,m);float se=step(.8,abs(n.x));if(rad>.6){float ri=smoothstep(.012,.004,abs(r-.80))+smoothstep(.012,.004,abs(r-.47));c*=1.-.35*ri*se;float x=r*cos(w),z=r*sin(w);float bk=step(.10,abs(fract(w/6.28318*2.)-.5))*0.;float a2=abs(mod(w+.75,3.14159)-1.5708);float st=smoothstep(.030,.022,abs(r-.635)-.052)*smoothstep(.46,.44,a2)*step(.32,fract(w*5.2+.5*step(.5,fract(r*9.))));c=mix(c,vec3(.86),st*se*(1.-m)*.92);c*=1.+(ns(vec2(w*30.,r*60.))-.5)*.10;c+=vec3(.18,.17,.16)*smoothstep(.60,.85,ns(vec2(w*3.,r*4.)))*.12;}else{c*=1.+(ns(vec2(w*20.,r*40.))-.5)*.12;}}else{c=vec3(.035);me=.0;g=.35;po=60.;}float s=scha(P+n*.03,.0011),di=max(dot(n,so),0.);vec3 li=vec3(1.32,1.28,1.20)*di*s+mix(vec3(.24,.24,.24),vec3(.52,.54,.57),n.y*.5+.5);float ao=mix(.55,1.,smoothstep(0.,.9,P.y));vec3 co=c*li*(1.-me*.75)*ao+c*raum(reflect(-v,n))*me*1.25*mix(.5,1.,s);co+=g*pow(max(dot(normalize(so+v),n),0.),po)*s*.7+(1.-me)*g*raum(reflect(-v,n))*(.10+.8*pow(1.-max(dot(n,v),0.),4.));o=vec4(ton(co),1.);}';
    var VG = KO + 'in vec3 p,n;out vec3 P,N;void main(){P=p;N=n;gl_Position=vp*vec4(p,1.);}', FG = KO + 'in vec3 P,N;uniform sampler2D tx;uniform float st,wz,hoz;uniform vec2 gr;out vec4 o;void main(){vec3 c;float g=0.;vec3 n=normalize(N);if(N.y>.5){float x=P.x,z=P.z;if(abs(x)<2.15&&abs(z)<4.6){float br=floor(z/.42);float w=ns(vec2(x*1.1+br*7.,z*16.))*.55+ns(vec2(x*3.+br*3.,z*52.))*.45;c=mix(vec3(.36,.215,.115),vec3(.56,.375,.215),w)*(.86+.24*hr(vec2(br,3.)));c*=1.-.5*smoothstep(.020,.006,abs(fract(z/.42)-.5)*.42-.20+.0)*0.-.35*smoothstep(.488,.497,abs(fract(z/.42)-.5));g=.22;}else if(abs(x)<5.0&&abs(z)<4.6){float sp=step(.955,hr(floor(P.xz*42.)));c=vec3(.030,.032,.034)*(.8+.5*ns(P.xz*90.))+sp*vec3(.13,.14,.16);g=.05;}else{float q=ns(P.xz*1.4)*.5+ns(P.xz*6.)*.3+ns(P.xz*30.)*.2;c=vec3(.37,.385,.39)*(.80+.36*q);g=.10;}float e=max(abs(x)-5.,abs(z)-4.6);c*=1.-.6*smoothstep(.05,.0,abs(e));}else{float q=ns(P.xy*.9)*.5+ns(P.xy*4.)*.3+ns(P.xy*22.)*.2;c=vec3(.60,.625,.635)*(.90+.16*q);vec2 f=abs(fract(vec2(P.x/3.4+.5,(P.y+.0)/3.1))-.5);c*=1.-.28*smoothstep(.496,.4995,max(f.x,f.y));vec2 w=vec2((P.x-wz)/gr.x+.5,(P.y-hoz)/gr.y);if(all(greaterThan(w,vec2(0.)))&&all(lessThan(w,vec2(1.)))){float m=texture(tx,vec2(w.x,1.-w.y)).r;m*=smoothstep(.16,.34,ns(P.xy*3.)*.5+ns(P.xy*19.)*.5+.06);c=mix(c,vec3(.022,.025,.030),m*.94);}c*=mix(.62,1.,smoothstep(0.,1.4,P.y));}float s=scha(P+n*.02,.0009);vec3 v=normalize(au-P);vec3 co=c*(vec3(1.32,1.28,1.20)*max(dot(n,so),0.)*s+mix(vec3(.30),vec3(.52,.54,.57),n.y*.5+.5));co+=g*raum(reflect(-v,n))*.5*pow(1.-max(dot(n,v),0.),3.);if(N.y>.5){float d=0.;for(int i=-1;i<2;i+=2){vec2 q=P.xz-vec2(float(i)*3.05,0.);d+=exp(-dot(q*vec2(1.3,.75),q*vec2(1.3,.75))*1.4);}co*=1.-.42*d*smoothstep(3.,.8,hy);}co=mix(co,vec3(.60,.63,.65),smoothstep(9.,22.,length(P.xz)));o=vec4(ton(co),1.);}';
    var VS = KO + 'in vec2 p;in vec4 a;uniform float st;out vec2 u;out float al;void main(){float s=a.x<.5?-1.:1.;float k=st/(.7+.6*a.w);float w=a.y*6.28318;vec3 q=vec3(s*3.05+cos(w)*(.35+k*2.1*(1.-.45*k))*(.4+a.z),.06+k*(.55+.8*a.w)*(1.-.55*k),sin(w)*(.75+k*2.4*(1.-.45*k))*(.4+a.z));al=k<0.||k>1.?0.:pow(1.-k,1.6)*.30;u=p;vec3 f=normalize(au-q),x=normalize(cross(vec3(0.,1.,0.),f)),y=cross(f,x);q+=(x*p.x+y*p.y)*(.16+.62*k);gl_Position=al<=0.?vec4(2.,2.,2.,1.):vp*vec4(q,1.);}', FS = 'in vec2 u;in float al;out vec4 o;void main(){float k=max(1.-dot(u,u),0.);k=k*k*al;o=vec4(vec3(.90,.90,.89)*k,k);}';
    /* Drehkoerper um die Stange: Liste aus [x, Radius] */
    function dreher(K, N) { var o = [], i, j; for (i = 0; i < K.length - 1; i++) { var a = K[i], b = K[i + 1]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 1e-6) continue; var nx = -(b[1] - a[1]), nr = b[0] - a[0], l = Math.hypot(nx, nr) || 1; nx /= l; nr /= l; for (j = 0; j < N; j++) { var u = j / N * 6.2832, w = (j + 1) / N * 6.2832; [[a, u], [b, u], [b, w], [a, u], [b, w], [a, w]].forEach(function (q) { o.push(q[0][0], Math.cos(q[1]) * q[0][1], Math.sin(q[1]) * q[0][1], nx, Math.cos(q[1]) * nr, Math.sin(q[1]) * nr); }); } } return o; }
    if (gl) { try { P.k = G3.prog(gl, VK, FK, ['p', 'n', 'a', 'b']); P.g = G3.prog(gl, VG, FG, ['p', 'n']); P.s = G3.prog(gl, VS, FS, ['p', 'a']); var stab = dreher([[-2.62, 0.056], [2.62, 0.056]], 24).concat(dreher([[-4.40, 0], [-4.40, 0.092], [-4.37, 0.10], [-2.78, 0.10], [-2.78, 0.155], [-2.62, 0.155], [-2.62, 0.056]], 28), dreher([[2.62, 0.056], [2.62, 0.155], [2.78, 0.155], [2.78, 0.10], [4.37, 0.10], [4.40, 0.092], [4.40, 0]], 28)); var gross = dreher([[-0.5, 0.115], [-0.5, 0.27], [-0.40, 0.30], [-0.36, 0.44], [-0.36, 0.82], [-0.44, 0.86], [-0.5, 0.94], [-0.42, 0.985], [-0.30, 1], [0.30, 1], [0.42, 0.985], [0.5, 0.94], [0.44, 0.86], [0.36, 0.82], [0.36, 0.44], [0.40, 0.30], [0.5, 0.27], [0.5, 0.115]], 72), klein = dreher([[-0.5, 0.24], [-0.5, 0.94], [-0.42, 1], [0.42, 1], [0.5, 0.94], [0.5, 0.24]], 44); V.b = G3.netz(gl, stab, [3, 3], [0, 1, 1, 0, 0.5, 0.5, 0.5, 1], [4, 4]); V.g = G3.netz(gl, gross, [3, 3], new Array(8 * 24).fill(0), [4, 4], true); V.k = G3.netz(gl, klein, [3, 3], new Array(8 * 24).fill(0), [4, 4], true); var W = 40, T = -4.7, bo = [], q; [[-W, 0, 16], [W, 0, 16], [W, 0, T], [-W, 0, 16], [W, 0, T], [-W, 0, T]].forEach(function (q) { bo.push(q[0], q[1], q[2], 0, 1, 0); }); [[-W, 0, T], [W, 0, T], [W, 22, T], [-W, 0, T], [W, 22, T], [-W, 22, T]].forEach(function (q) { bo.push(q[0], q[1], q[2], 0, 0, 1); }); V.w = G3.netz(gl, bo, [3, 3]); var st = []; for (q = 0; q < 220 * 4; q++) st.push(Math.random()); V.s = G3.netz(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [2], st, [4]); SH = G3.schatten(gl, 2048); TX = gl.createTexture(); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    var alt = '';
    function zahl(z) { if (!gl || z === alt) return; alt = z; var x = BL.getContext('2d'); BL.width = 1024; BL.height = 512; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '600 560px Teko, Impact, sans-serif'; x.fillText(z, 512, 452); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, BL); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0); }
    function scheiben(g) { var m = (g - 20) / 2, l = []; AR.forEach(function (a, i) { while (m >= a[0] - 0.01) { l.push(i); m -= a[0]; } }); return l; }
    function lege(sofort) { var l = scheiben(soll), i, alt2 = PL.filter(function (q) { return !q.weg; }); for (i = 0; i < Math.max(l.length, alt2.length); i++) { if (alt2[i] && (l[i] === undefined || alt2[i].a !== l[i])) { alt2[i].weg = true; if (l[i] !== undefined) PL.push({ a: l[i], u: sofort ? 1 : -0.55 - 0.16 * i, i: i }); } else if (!alt2[i]) PL.push({ a: l[i], u: sofort ? 1 : -0.16 * i, i: i }); } if (sofort) PL = PL.filter(function (q) { return !q.weg; }); }
    function ruheh() { var m = 0.105; PL.forEach(function (q) { if (q.u > 0.8) m = Math.max(m, AR[q.a][1]); }); return m; }
    function male() { if (!gl) return; zahl(String(soll).replace('.', ',')); var s = B.W < 900, as = B.W / B.H, so = G3.norm([-0.42, 0.95, 0.72]), sm = G3.mul(G3.kiste(7.2, 34), G3.schau([so[0] * 22, so[1] * 22, so[2] * 22], [0, 0, 0])), sk = Math.exp(-(B.t - stoss) * 9) * Math.sin((B.t - stoss) * 70) * 0.05 * (stoss > 0 ? 1 : 0), ho = s ? 5.4 : 4.9, fo = 2.9, di = Math.max(ho * fo / 1.5, (s ? 4.9 : 7.0) * fo / as), wi = s ? dreh + 0.42 : dreh, e = [Math.sin(wi) * di, 2.35 + sk, Math.cos(wi) * di], A = G3.mul(G3.linse(fo, as, 1, 80, 0, s ? 0.08 : 0.16), G3.schau(e, [0, 1.35 + sk, 0])), U = { vp: A, sm: sm, au: e, so: so, t: B.t, be: bi, hy: y, ro: roll, st: B.t - stoss, wz: s ? -0.9 : 0.15, hoz: s ? 1.1 : 0.55, gr: s ? [6.4, 3.4] : [11.4, 6.0] }, G = [], K = [], x = 2.80;
      function kern(p, M, nur) { U.vp = M; U.nur = nur; G3.setze(gl, p, U); gl.uniform1i(G3.u(gl, p, 'sh'), 0); gl.uniform1i(G3.u(gl, p, 'tx'), 1); } var akt = PL.slice().sort(function (a, b) { return a.i - b.i || (a.weg ? -1 : 1); }); akt.forEach(function (q) { var a = AR[q.a], u = Math.max(0, Math.min(1, q.u)), k = 1 - Math.pow(1 - u, 3), px = x + a[2] / 2 + (1 - k) * 2.6 + wackel * 0.02 * Math.sin(B.t * 40 + q.i); if (q.u > 0) [-1, 1].forEach(function (s2) { (a[1] > 0.6 ? G : K).push(s2 * px, a[2] * (s2), a[1], 1, a[3][0], a[3][1], a[3][2], a[1]); }); if (!q.weg) x += a[2] * k + 0.006; }); [-1, 1].forEach(function (s2) { K.push(s2 * (x + 0.05), 0.09, 0.17, 2, 0, 0, 0, 0.17); }); function lad(v, L) { v.m = L.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, v.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.length ? L : 8), gl.DYNAMIC_DRAW); } lad(V.g, G); lad(V.k, K); function hantel(M, nur) { kern(P.k, M, nur); [V.b, V.g, V.k].forEach(function (v) { if (!v.m) return; gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLES, 0, v.n, v.m); }); }
      gl.bindTexture(gl.TEXTURE_2D, SH.leer); gl.bindFramebuffer(gl.FRAMEBUFFER, SH.fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); hantel(sm, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, SH.tx); gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); hantel(A, 0); kern(P.g, A, 0); gl.bindVertexArray(V.w); gl.drawArrays(gl.TRIANGLES, 0, V.w.n); if (B.t - stoss < 1.4 && stoss > 0) { kern(P.s, A, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(V.s); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, V.s.m); gl.depthMask(true); gl.disable(gl.BLEND); } gl.bindVertexArray(null); }
    var PLAN = { knie: { n: 'Kniebeuge', w: [20, 25, 30, 32.5, 35, 40, 42.5, 47.5, 50, 55, 57.5, 60], a: 'Tief genug? Erst wenn die Hüfte tiefer ist als das Knie, kommt mehr drauf.' }, bank: { n: 'Bankdrücken', w: [20, 20, 22.5, 25, 27.5, 30, 32.5, 35, 35, 37.5, 40, 42.5], a: 'Die Stange berührt die Brust, die Füße bleiben am Boden.' }, heben: { n: 'Kreuzheben', w: [40, 40, 45, 50, 55, 60, 60, 65, 70, 75, 77.5, 80], a: 'Der Rücken bleibt gerade. Wir filmen jeden ersten Satz.' } };
    function lies(sofort) { var w = +r.value, q = PLAN[UE], g = q.w[w - 1]; soll = g; r.style.setProperty('--voll', (w - 1) / 0.11 + '%'); box.querySelector('[data-woche]').textContent = w; box.querySelector('[data-satz]').textContent = (w < 4 ? '3 mal 8. Die Bewegung zählt, nicht das Gewicht. ' : w < 9 ? '3 mal 6. ' + q.a + ' ' : '4 mal 5. Jetzt wird es schwer, und Sie wissen, wie es geht. ') + 'So kann ein Plan für Anfänger aussehen, Ihr Tempo zählt.'; box.querySelector('[data-pweiter]').dataset.setze = 'Plan=' + q.n + ', Woche ' + w + ' mit ' + String(g).replace('.', ',') + ' kg|Ziel=Kräftiger werden'; lege(sofort); if (sofort) y = ruheh(); }
    B = G3.buehne(c, { ruhe: function () { lies(true); bi = 0; }, schritt: function (dt) { PL.forEach(function (q) { q.u += q.weg ? -dt * 2.6 : q.u < 1 ? dt * 1.6 : 0; if (!q.weg) q.u = Math.min(1, q.u); else q.u = Math.min(q.u, 1); }); PL = PL.filter(function (q) { return !(q.weg && q.u <= 0); }); var ru = ruheh(), n, h = dt / 4; if (hub > 0) { hub += dt; var k = Math.min(1, hub / 0.9); k = k * k * (3 - 2 * k); y = ru + (3.3 - ru) * k; bi += (0.05 + soll * 0.0022 - bi) * Math.min(1, dt * 8); bv = 0; if (hub > 1.25) { hub = 0; vy = 0; } } else for (n = 0; n < 4; n++) { vy -= 26 * h; y += vy * h; if (y < ru) { y = ru; if (vy < -1.2) { stoss = vy < -5 ? B.t : stoss; bv += -vy * (0.10 + soll * 0.0012); wackel = Math.min(1, -vy / 8); vy = -vy * 0.42; } else vy = 0; } bv += (-bi * 900 - bv * 5.5) * h; bi += bv * h; } wackel *= Math.exp(-dt * 5); if (!zug) dreh += (0.34 + Math.sin(B.t * 0.16) * 0.10 - dreh) * (1 - Math.exp(-dt * 0.8)); }, male: male });
    wahl(box, 'uebung', function (k) { UE = k; lies(RUHIG); B.neu(); }); r.addEventListener('input', function () { lies(RUHIG); if (RUHIG) B.neu(); }); box.querySelector('[data-fall]').addEventListener('click', function () { if (!hub && !RUHIG) hub = 0.001; }); c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh]; }); addEventListener('pointermove', function (e) { if (zug) dreh = Math.max(-0.9, Math.min(0.9, zug[1] - (e.clientX - zug[0]) * 0.005)); }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); }); lies(RUHIG); y = 2.6; (document.fonts ? document.fonts.load('600 200px Teko') : Promise.resolve()).then(function () { alt = ''; B.neu(); }); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  plan();
})();
