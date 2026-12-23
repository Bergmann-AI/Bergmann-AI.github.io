/* Vorlage "Physiotherapie" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Gliederpuppe, Übung mit Zeitanzeige.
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
  var ZEITEN = [null, [7.5, 19], [7.5, 19], [7.5, 19], [7.5, 19], [7.5, 15], null];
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

  /* Koerper aus Formeln mit Licht und Schatten. Gerechnet wird nur, wenn sich etwas aendert; in Ruhe kommt ein geglaettetes Bild. */
  G3.szene = function (box, c, code, o) {
    var gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), P, V, B, neu = 3, aa = RUHIG ? (navigator.webdriver ? 1 : 4) : 1, dz = 0, zug = null, nah = false, s = { gi: 0 };
    var DEF = (code.match(/^#define .*$/mg) || []).join('\n') + '\n#ifndef LI\n#define LI vec3(2.25,2.15,1.98)\n#endif\n#ifndef AM\n#define AM vec3(.36,.38,.42)\n#endif\n#ifndef LR\n#define LR normalize(vec3(-.5,.92,.55))\n#endif\n#ifndef SF\n#define SF .85\n#endif\n#ifndef HE\n#define HE .92\n#endif\n'; code = code.replace(/^#define .*\n?/mg, '');
    var KOPF = '\n' + DEF + G3.glsl + 'in vec2 u;out vec4 aus;uniform vec2 sz;uniform float sx,sy,fo,gi,ni,di,t,aa,by;uniform vec3 zi,bg;uniform vec4 hu;mat2 dr(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return n3(p)*.52+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.20;}float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}float sma(float a,float b,float k){return -smi(-a,-b,k);}float kasten(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}float kap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(ra,rb,h);}float zyl(vec3 p,float r,float h,float k){vec2 q=vec2(length(p.xz)-r+k,abs(p.y)-h+k);return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}struct S{vec3 a;vec3 e;float g;float h;float f;float w;};vec3 umg(vec3 d);float karte(vec3 p,out float m);void stoff(vec3 p,inout vec3 n,float m,inout S s);';
    var FUSS = 'vec3 umg(vec3 d){vec3 c=mix(vec3(.05,.052,.058),vec3(.40,.42,.45),smoothstep(-.4,.9,d.y));vec3 l=LR,x=normalize(cross(vec3(0.,1.,0.),l)),y=cross(l,x);float k=dot(d,l);if(k>0.){vec2 q=vec2(dot(d,x),dot(d,y))/k;c+=vec3(2.6,2.5,2.3)*smoothstep(.62,.50,abs(q.x))*smoothstep(.40,.30,abs(q.y));}c+=vec3(.55,.60,.68)*smoothstep(.75,.95,dot(d,normalize(vec3(.95,.18,-.35))));return c;}float scha(vec3 p,vec3 l){float r=1.,t=.035,m;for(int i=0;i<36;i++){float h=karte(p+l*t,m);r=min(r,8.*h/t);t+=clamp(h,.025,.28);if(r<.004||t>6.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}float ao(vec3 p,vec3 n){float s=0.,m,w=1.;for(int i=1;i<6;i++){float h=.055*float(i);s+=(h-karte(p+n*h,m))*w;w*=.78;}return clamp(1.-1.35*s,0.,1.);}vec3 punkt(vec2 u2){vec2 as=vec2(sz.x/sz.y,1.);vec2 e2=(u2+vec2(sx,sy))*as/fo;vec3 ro=zi+di*vec3(sin(gi)*cos(ni),sin(ni),cos(gi)*cos(ni)),f=normalize(zi-ro),r=normalize(cross(f,vec3(0.,1.,0.))),h=cross(r,f),rd=normalize(f+r*e2.x+h*e2.y);vec3 oc=ro-hu.xyz;float b=dot(oc,rd),dd=b*b-dot(oc,oc)+hu.w*hu.w,t=0.,ma=0.,m;bool ob=false,fl=false;if(dd>0.){float q=sqrt(dd),te=-b+q;t=max(-b-q,0.);for(int i=0;i<140;i++){float d=karte(ro+rd*t,ma);if(d<.0005*max(t,1.)){ob=true;break;}t+=d*SF;if(t>te)break;}}vec3 p=ro+rd*t,n=vec3(0.,1.,0.);float e=9.,sh=1.,o=1.;if(ob){n=vec3(0.);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*karte(p+k*.0032,m);}n=normalize(n);}else if(by>-50.&&rd.y<-.001){p=ro+rd*(by-ro.y)/rd.y;e=distance(p.xz,hu.xz)/hu.w;fl=true;}S s=S(vec3(.5),vec3(0.),.25,40.,.04,0.);if(ob)stoff(p,n,ma,s);if(ob||(fl&&e<1.9)){sh=scha(p+n*(ob?.02:.012),LR);o=ao(p,n);}if(ob){float nl=dot(n,LR),li=max((nl+s.w)/(1.+s.w),0.);sh=mix(sh,max(sh,.35),s.w);vec3 v=-rd,hv=normalize(LR+v);float fr=s.f+(1.-s.f)*pow(1.-max(dot(n,v),0.),5.)*min(s.g*1.6,1.);vec3 rf=reflect(rd,n);vec3 c=s.a*(LI*li*sh+AM*o*(.62+.38*n.y)+vec3(.20,.19,.17)*max(dot(n,normalize(vec3(.7,.05,.55))),0.)*o);c+=s.g*LI*pow(max(dot(n,hv),0.),s.h)*sh*(s.h+8.)/48.;c+=umg(rf)*fr*mix(o,1.,.25)*min(s.g*2.2,1.);return ton((c+s.e)*HE);}vec3 grund=bg;if(fl){\n#ifdef BODEN\nreturn boden(p,sh,o,e,rd);\n#else\nfloat w=smoothstep(1.9,1.2,e);grund=bg*mix(vec3(1.),mix(vec3(.60,.63,.70),vec3(1.),sh)*mix(vec3(.72,.74,.80),vec3(1.),o),w);\n#endif\n}\n#ifdef HIMMEL\nelse grund=himmel(rd,e2);\n#endif\nreturn grund;}void main(){vec3 c=vec3(0.);vec2 px=2./sz;int na=aa<1.5?1:aa<3.?2:4;for(int i=0;i<4;i++){if(i>=na)break;vec2 k=na==1?vec2(0.):na==2?vec2(i==0?.25:-.25):i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(-.125,-.375):vec2(.375,-.125);c+=punkt(u+px*k);}c/=float(na);aus=vec4(c+(hr(gl_FragCoord.xy)-.5)*.006,1.);}';
    function bauen() { if (gl) { try { P = G3.prog(gl, 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}', KOPF + '\n' + code + FUSS, ['p']); V = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2'; }
    function male() { if (!gl || !nah) return; var L = o.lage(B), U = { sz: [c.width, c.height], aa: aa, t: B.t, bg: o.bg || [1, 1, 1], ni: 0.2, di: 8, fo: 2.6, sx: 0, sy: 0, zi: [0, 0, 0], hu: [0, 0, 0, 3], by: -99, gi: 0 }; Object.keys(L).forEach(function (k) { U[k] = L[k]; }); U.gi += s.gi; gl.viewport(0, 0, c.width, c.height); G3.setze(gl, P, U); if (o.mehr) o.mehr(gl, function (n) { return G3.u(gl, P, n); }); gl.bindVertexArray(V); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    B = G3.buehne(c, { dicht: navigator.webdriver ? 0.9 : o.dicht || 1.25, handy: navigator.webdriver ? 1 : 1.5, ruhe: o.ruhe, start: o.start, schritt: function (dt) { if (o.schritt(dt, B)) neu = 3; if (!zug) dz *= Math.exp(-dt * 4); if (Math.abs(dz) > 0.02) { s.gi += dz * dt; neu = 3; } else if (!zug) dz = 0; if (o.dreh) s.gi = Math.max(o.dreh[0], Math.min(o.dreh[1], s.gi)); if (neu > 0) { neu--; aa = neu ? 1 : 4; return true; } return false; }, male: male });
    if (o.dreh) { c.style.touchAction = 'pan-y'; c.style.cursor = 'grab'; c.addEventListener('pointerdown', function (e) { zug = [e.clientX]; }); addEventListener('pointermove', function (e) { if (!zug) return; dz = (zug[0] - e.clientX) * 0.30; zug[0] = e.clientX; }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); }); }
    B.frisch = function () { neu = 3; B.neu(); }; new IntersectionObserver(function (e) { if (e[0].isIntersecting && !nah) { bauen(); nah = true; B.frisch(); } }, { rootMargin: '400px 0px' }).observe(c); return B;
  };

  /* Gliederpuppe: macht zu jeder Stelle eine Uebung vor. Gelenkwinkel in POSE, Texte hier anpassen und fachlich freigeben. */
  function puppe() {
    var box = document.querySelector('[data-puppe]');
    if (!box) return;
    var B, RUH = { t: 0, r: 0, n: 0, a: 0.14, f: 0.02, e: 0.18, hl: 0.03, kl: 0.05, hr: 0.03, kr: 0.05, z: 0 }, POSE = {
      nacken: [{ n: 0.62 }, 'Ohr zur Schulter', 'Kopf langsam zur Seite neigen, drei Atemzüge halten, Seite wechseln. Die Schultern bleiben unten.', 1],
      schulter: [{ a: 2.85, e: 0.05 }, 'Arme weit hoch', 'Beide Arme seitlich heben, bis sie sich oben fast berühren. Langsam wieder senken, nicht schwingen.', 0],
      ruecken: [{ t: 0.75, r: 0.55, f: 0.62, e: 0.1, a: 0.05, kl: 0.28, kr: 0.28, hl: 0.14, hr: 0.14 }, 'Abrollen', 'Kinn zur Brust, dann Wirbel für Wirbel nach vorn rollen. Knie bleiben weich. Genauso langsam zurück.', 0],
      huefte: [{ hl: 1.12, kl: 1.18, hr: -0.42, kr: 0.62, a: 0.3, e: 0.9 }, 'Ausfallschritt', 'Einen großen Schritt nach vorn, dann absenken. Der Oberkörper bleibt aufrecht. Danach das andere Bein.', 0],
      knie: [{ hl: 1.28, kl: 1.55, hr: 1.28, kr: 1.55, t: 0.42, f: 1.45, e: 0.04, a: 0.05 }, 'Langsam setzen', 'Als stünde ein Stuhl hinter Ihnen. Nur so tief, wie es gut geht. Die Knie zeigen über die Füße.', 0],
      fuss: [{ z: 0.86 }, 'Auf die Zehen', 'Mit einer Hand am Türrahmen festhalten. Hoch auf die Zehen, kurz stehen, langsam absenken.', 0]
    }, NR = { nacken: 1, schulter: 2, ruecken: 3, huefte: 4, knie: 5, fuss: 6 }, was = 'nacken', uhr = 0, stand = Object.assign({}, RUH), P = new Float32Array(66);
    var CODE = '#define SF .9\n#define LR normalize(vec3(-.60,.70,.62))\n#define LI vec3(1.85,1.74,1.58)\n#define AM vec3(.34,.36,.39)\nuniform vec3 pu[22];uniform float zo;float bst;int naht;void k(vec3 p,int a,int b,float ra,float rb){float d=kap(p,pu[a],pu[b],ra,rb);if(d<bst){bst=d;naht=a;}}void ku(vec3 p,int a,float r,float zn,inout float m){float d=length(p-pu[a])-r;if(d<bst){bst=d;naht=a;m=abs(zn-zo)<.5?3.:2.;}}'
      + 'float karte(vec3 p,out float m){bst=1e3;naht=0;m=1.;float br=smi(kap(p,pu[1],pu[3],.215,.155),kap(p,pu[2],pu[4],.215,.155),.12);if(br<bst){bst=br;naht=1;}k(p,5,6,.205,.205);k(p,21,8,.185,.235);k(p,9,11,.092,.074);k(p,10,12,.092,.074);k(p,11,13,.074,.052);k(p,12,14,.074,.052);k(p,15,17,.135,.095);k(p,16,18,.135,.095);k(p,17,19,.100,.060);k(p,18,20,.100,.060);'
      + 'vec3 h=normalize(pu[13]-pu[11]);float ha=kap(p,pu[13]+h*.10,pu[13]+h*.27,.062,.040);h=normalize(pu[14]-pu[12]);ha=min(ha,kap(p,pu[14]+h*.10,pu[14]+h*.27,.062,.040));if(ha<bst){bst=ha;naht=13;}float fu=min(kap(p,pu[19]+vec3(0.,-.045,-.05),fz[0],.075,.052),kap(p,pu[20]+vec3(0.,-.045,-.05),fz[1],.075,.052));if(fu<bst){bst=fu;naht=19;}'
      + 'ku(p,0,.165,3.,m);ku(p,7,.108,1.,m);ku(p,9,.122,2.,m);ku(p,10,.122,2.,m);ku(p,11,.086,9.,m);ku(p,12,.086,9.,m);ku(p,13,.060,9.,m);ku(p,14,.060,9.,m);ku(p,15,.150,4.,m);ku(p,16,.150,4.,m);ku(p,17,.112,5.,m);ku(p,18,.112,5.,m);ku(p,19,.076,6.,m);ku(p,20,.076,6.,m);return bst;}'
      + 'void stoff(vec3 p,inout vec3 n,float m,inout S s){float mm;karte(p,mm);vec3 o=pu[naht],e=naht==1?pu[3]:naht==5?pu[6]:naht==21?pu[8]:naht==9?pu[11]:naht==10?pu[12]:naht==11?pu[13]:naht==12?pu[14]:naht==15?pu[17]:naht==16?pu[18]:naht==17?pu[19]:naht==18?pu[20]:o+vec3(0.,1.,.01);vec3 ax=normalize(e-o),q=p-o;float l=dot(q,ax);vec3 r=q-ax*l;vec3 gs=vec3(r.x*9.+float(naht),l*1.1,r.z*9.);float g=n3(gs)*.6+n3(gs*vec3(3.,1.6,3.)+4.)*.4;float ri=smoothstep(.35,.65,abs(fract(g*4.)-.5)*2.);s.a=mix(vec3(.60,.405,.225),vec3(.70,.51,.315),ri*.5+.5*g);s.g=.30;s.h=36.;s.f=.035;s.w=.12;if(m>1.5)s.a*=.80;if(m>2.5){s.a=vec3(.60,.075,.045);s.g=.55;s.h=70.;}}';
    CODE = CODE.replace('uniform float zo;', 'uniform float zo;uniform vec3 fz[2];');
    function setz(i, v) { P[i * 3] = v[0]; P[i * 3 + 1] = v[1]; P[i * 3 + 2] = v[2]; }
    function plus(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
    var FZ = new Float32Array(6);
    function stellen() {
      var s = stand, U = 0.98, V = 0.94, knoe = [];
      function bein(h, k) { var kn = [0, -U * Math.cos(h), U * Math.sin(h)], kn2 = [0, kn[1] - V * Math.cos(h - k), kn[2] + V * Math.sin(h - k)]; return [kn, kn2]; }
      var bl = bein(s.hl, s.kl), br = bein(s.hr, s.kr), tief = Math.min(bl[1][1], br[1][1]), y = -tief + 0.125 + 0.36 * Math.sin(s.z);
      var fw = [0, -Math.sin(s.t), Math.cos(s.t)], au = [0, Math.cos(s.t), Math.sin(s.t)], t2 = s.t + s.r, au2 = [0, Math.cos(t2), Math.sin(t2)], vz = -(bl[1][2] + br[1][2]) / 2, M = [0, y, vz];
      setz(5, [-0.17, y + 0.03, vz]); setz(6, [0.17, y + 0.03, vz]); setz(15, [-0.225, y - 0.06, vz]); setz(16, [0.225, y - 0.06, vz]);
      [[bl, 15, 17, 19, -0.225, 0], [br, 16, 18, 20, 0.225, 1]].forEach(function (b) {
        var kn = plus([b[4], y - 0.06, vz], b[0][0], 1), an = plus([b[4], y - 0.06, vz], b[0][1], 1); an[1] += 0.06; kn[1] += 0.03; setz(b[2], kn); setz(b[3], an);
        var hub = Math.max(0, Math.min(1, (an[1] - 0.125) / 0.36)); FZ[b[5] * 3] = b[4] * 1.18; FZ[b[5] * 3 + 1] = 0.055; FZ[b[5] * 3 + 2] = an[2] + 0.34 * Math.sqrt(1 - hub * hub) + 0.02;
      });
      var W = plus(M, au, 0.27), O = plus(W, au2, 0.80); setz(0, W);
      setz(1, plus([O[0] - 0.20, O[1], O[2]], au2, -0.12)); setz(2, plus([O[0] + 0.20, O[1], O[2]], au2, -0.12)); setz(3, plus([-0.10, W[1], W[2]], au2, 0.24)); setz(4, plus([0.10, W[1], W[2]], au2, 0.24));
      var tk = t2 * 1.15, N = plus(O, au2, 0.20), kd = [Math.sin(s.n), Math.cos(s.n) * Math.cos(tk), Math.sin(tk)]; setz(7, N); setz(21, plus(N, kd, 0.27)); setz(8, plus(N, kd, 0.50));
      [[-1, 9, 11, 13], [1, 10, 12, 14]].forEach(function (a) {
        var S0 = plus([a[0] * 0.445, O[1], O[2]], au2, -0.04), arm = function (f) { return [a[0] * Math.sin(s.a), -Math.cos(s.a) * Math.cos(f), Math.cos(s.a) * Math.sin(f)]; }, E = plus(S0, arm(s.f), 0.70), H = plus(E, arm(s.f + s.e), 0.62); setz(a[1], S0); setz(a[2], E); setz(a[3], H);
      });
    }
    function mischen(k, seite) { var z = POSE[was][0]; Object.keys(RUH).forEach(function (n) { var q = z[n] === undefined ? RUH[n] : z[n]; if (n === 'n') q *= seite; stand[n] = RUH[n] + (q - RUH[n]) * k; }); stellen(); }
    function sanft(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function takt() { var D = 3.6, i = Math.floor(uhr / D), x = uhr - i * D; if (i > 1) { mischen(RUHIG ? 1 : 0, 1); return false; } mischen(sanft(x / 1.35) * sanft((D - 0.25 - x) / 1.35), POSE[was][3] && i % 2 ? -1 : 1); return true; }
    function setze(k) { was = k; uhr = 0; box.querySelector('[data-pname]').textContent = POSE[k][1]; box.querySelector('[data-ptext]').textContent = POSE[k][2]; if (B) { if (RUHIG) mischen(1, 1); B.frisch(); } }
    B = G3.szene(box, box.querySelector('canvas'), CODE, { bg: [0.875, 0.898, 0.922], dreh: [-1.2, 1.2], ruhe: function () { mischen(1, 1); }, start: function () { mischen(0, 1); }, lage: function (b) { var k = b.W <= 900, o = 3.9, i; for (i = 1; i < 66; i += 3) o = Math.max(o, P[i] + 0.24); return { gi: 0.52, ni: 0.10, di: 13, fo: (k ? Math.min(5.2, 5.6 * b.W / b.H) : 4.95) * 4.05 / o, sx: k ? 0 : -0.40, sy: k ? 0 : 0.05, zi: [0, o / 2 + 0.04, 0], hu: [0, 2.25, 0.1, 2.85], by: 0 }; }, mehr: function (gl, u) { gl.uniform3fv(u('pu[0]'), P); gl.uniform3fv(u('fz[0]'), FZ); gl.uniform1f(u('zo'), NR[was]); }, schritt: function (dt) { if (uhr > 7.3) return false; uhr += Math.min(dt, 0.05); takt(); return true; } });
    wahl(box, 'puppe', setze); box.querySelector('[data-nochmal]').addEventListener('click', function () { uhr = 0; B.frisch(); }); setze('nacken'); B.los();
  }

  /* Kurze Pause: drei Übungen mit Zeitanzeige. Texte und Sekunden hier anpassen. */
  var UEBUNGEN = [
    ['Schultern kreisen', 'Langsam nach hinten, Arme hängen locker.', 20],
    ['Kinn zurück', 'Den Kopf gerade nach hinten schieben, drei Sekunden halten, lösen.', 20],
    ['Aufstehen und strecken', 'Hände ineinander, Arme nach oben, ruhig weiteratmen.', 20]
  ];
  function uebung() {
    var box = document.querySelector('[data-uebung]');
    if (!box) return;
    var zahl = box.querySelector('[data-zahl]'), kreis = box.querySelector('.uhr__lauf'), knopf = box.querySelector('[data-start]'), takt = null, nr = 0, rest = 0;
    function zeigen() { box.querySelector('[data-name]').textContent = UEBUNGEN[nr][0]; box.querySelector('[data-text]').textContent = UEBUNGEN[nr][1]; }
    function stand() { zahl.textContent = rest; kreis.style.strokeDashoffset = 100 - 100 * rest / UEBUNGEN[nr][2]; }
    function halt(text) { clearInterval(takt); takt = null; knopf.textContent = text; }
    knopf.addEventListener('click', function () {
      if (takt) { halt('Weiter'); return; }
      if (!rest) { nr = 0; rest = UEBUNGEN[0][2]; zeigen(); stand(); }
      knopf.textContent = 'Pause';
      takt = setInterval(function () {
        rest -= 1;
        if (rest <= 0) {
          if (nr === UEBUNGEN.length - 1) { rest = 0; stand(); halt('Noch einmal'); box.querySelector('[data-name]').textContent = 'Geschafft'; box.querySelector('[data-text]').textContent = 'Am besten in zwei Stunden noch einmal.'; return; }
          nr += 1; rest = UEBUNGEN[nr][2]; zeigen();
        }
        stand();
      }, 1000);
    });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  puppe();
  uebung();
})();
