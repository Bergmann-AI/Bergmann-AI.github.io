/* Vorlage "Eisdiele" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Eistüte.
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
  var ZEITEN = [[11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 21], [11, 21]];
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

  /* Datumsfelder: frühestens heute */
  function tage() {
    var h = new Date(), text = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2);
    document.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = text; });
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


  /* Eistüte: jede Sorte legt eine Kugel oben drauf. Preis pro Kugel hier ändern. */
  var KUGEL = 1.7;
  function tuete() {
    var box = document.querySelector('[data-tuete]');
    if (!box) return;
    var text = box.querySelector('[data-text]'), sb = box.querySelector('[data-sosse]'), wahl = [], fa = new Float32Array(15), art = new Float32Array(5), yo = new Float32Array(5), vy = new Float32Array(5), so = 0, soll = 0, tropf = 0, hoch = 2, B;
    var EX = { Schokolade: 3, Erdbeere: 4, Pistazie: 2, Minze: 1, Haselnuss: 2, Stracciatella: 1, Heidelbeere: 4 };
    function lin(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
    var CODE = '#define SF .72\n#define LR normalize(vec3(-.62,.80,.62))\n#define HE .98\nuniform vec3 fa[5];uniform float ex[5],yo[5],nu,so,tr;vec3 mi(int i){return vec3(i==1?.06:i==2?-.05:i==3?.045:i==4?-.03:0.,.36+float(i)*.70+yo[i],i==1?-.03:i==3?.04:0.);}'
      + 'float kugel(vec3 p,int i){vec3 q=p-mi(i);float l=length(q);if(l>1.05)return l-.86;float a=atan(q.z,q.x),k=float(i);float d=length(q*vec3(1.,1.06,1.))-.60;if(d<-.3)return d;if(q.y>.05&&d>.09)return d-.05;vec3 w=q;w.xy=dr(.5+k*1.3)*w.xy;d+=.050*(fb(w*vec3(2.6,7.5,2.6)+k*7.)-.5)+.030*(n3(w*vec3(9.,17.,9.)+k*3.)-.5)+.010*(n3(q*46.)-.5);float ra=.585+.055*n3(vec3(a*3.2,k*5.,1.))+.03*n3(vec3(a*9.,k,4.));vec2 r=vec2(length(q.xz)-ra,q.y+.335-.05*n3(vec3(a*2.6,k*3.,8.)));float sk=length(r*vec2(.80,1.15))-.105+.05*(fb(q*vec3(6.,8.,6.)+k)-.5);d=smi(d,sk,.10);for(int j=0;j<3;j++){float b=float(j)*2.2+k*1.7+.5;float L=(.08+.42*tr*(.4+.6*h1(vec3(b,k,2.))));vec3 e=vec3(cos(b)*.655,-.36,sin(b)*.655);d=smi(d,kap(q,e,e+vec3(-cos(b)*.07*L,-L,-sin(b)*.07*L),.055,.068),.07);}return d;}'
      + 'float waffel(vec3 p){float l=length(p.xz),y=p.y;float a=atan(p.z,p.x);float ry=.60*(y+2.25)/2.25;float d=(l-ry)*.965;float u1=a*6./3.14159*1.5+y*3.6,u2=a*6./3.14159*1.5-y*3.6;float g=max(smoothstep(.36,.50,abs(fract(u1)-.5)),smoothstep(.36,.50,abs(fract(u2)-.5)));d-=.020*g*smoothstep(-2.2,-1.6,y);d=sma(d,y-.02,.03);d=max(d,-(l-ry+.07));d=max(d,-y-2.2);float ri=max(abs(l-.60-.02*sin(a*3.))-.045,abs(y+.06)-.15);ri=length(max(vec2(abs(l-.615)-.028,abs(y+.05)-.13),0.))-.028;return min(d,ri);}'
      + 'float karte(vec3 p,out float m){float d=waffel(p);m=1.;for(int i=0;i<5;i++){if(float(i)>=nu)break;float k=kugel(p,i);if(k<d){d=k;m=2.+float(i);}}if(so>.01&&nu>.5){int i=int(nu)-1;vec3 q=p-mi(i);float l=length(q*vec3(1.,1.04,1.)),a=atan(q.z,q.x);if(l<1.1){float gr=.62-so*(.62+.10*sin(a*3.+.6)+.24*pow(.5+.5*sin(a*5.+1.),3.)+.12*sin(a*2.));float s=sma(l-.648+.012*(n3(q*5.)-.5),gr-q.y,.09);if(s<d){d=s;m=9.;}else d=d;}}return d;}'
      + 'void stoff(vec3 p,inout vec3 n,float m,inout S s){if(m<1.5){float a=atan(p.z,p.x);float u1=a*6./3.14159*1.5+p.y*3.6,u2=a*6./3.14159*1.5-p.y*3.6;float g=max(smoothstep(.34,.50,abs(fract(u1)-.5)),smoothstep(.34,.50,abs(fract(u2)-.5)));s.a=mix(vec3(.40,.175,.050),vec3(.66,.36,.125),g)*(.70+.55*fb(p*5.));s.a*=mix(1.,.72,smoothstep(-.6,-2.2,p.y));s.g=.10;s.h=18.;s.f=.02;s.w=.15;return;}if(m>8.5){s.a=vec3(.030,.010,.004);s.g=.85;s.h=160.;s.f=.055;return;}int i=int(m-1.5);vec3 q=p-mi(i),f=fa[i];float e=ex[i];s.a=f*(.90+.22*fb(q*4.+m));float z=n3(q*vec3(16.,16.,16.)+m*9.),y=n3(q*vec3(24.,11.,24.)+m*4.);if(e>.5&&e<1.5)s.a=mix(s.a,vec3(.035,.013,.006),smoothstep(.76,.80,n3(q*vec3(9.,30.,12.)+m*9.)));else if(e>1.5&&e<2.5)s.a=mix(s.a,mix(vec3(.42,.22,.07),vec3(.22,.28,.05),step(.5,h1(floor(q*9.)))),smoothstep(.74,.79,z)*.9);else if(e>2.5&&e<3.5)s.a=mix(s.a,s.a*.35,smoothstep(.72,.80,y)*.8);else if(e>3.5)s.a=mix(s.a,s.a*vec3(.75,.18,.28),smoothstep(.55,.80,fb(q*vec3(4.,11.,4.)+m)));s.a=min(s.a,vec3(.93));s.g=.16;s.h=26.;s.f=.022;s.w=.45;s.g+=.5*step(.93,h1(floor(p*70.)))*.4;}';
    function zahl() { fa.fill(0.5); art.fill(0); wahl.forEach(function (k, i) { lin(k[1]).forEach(function (v, j) { fa[i * 3 + j] = v; }); art[i] = EX[k[0]] || 0; }); }
    function zeigen(neu) {
      zahl(); if (neu) { yo[wahl.length - 1] = RUHIG ? 0 : 2.6; vy[wahl.length - 1] = 0; } if (!wahl.length) soll = 0;
      sb.setAttribute('aria-pressed', String(soll === 1)); sb.disabled = !wahl.length;
      text.textContent = !wahl.length ? 'Noch leer. Womit fangen wir an?' : wahl.map(function (k) { return k[0]; }).join(', ') + ': ' + (wahl.length * KUGEL + soll * 0.5).toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €' + (wahl.length === 5 ? '. Jetzt schnell essen.' : '');
      if (B) { if (RUHIG) so = soll; B.frisch(); }
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sorte]');
      if (b && wahl.length < 5) { wahl.push([b.dataset.sorte, b.dataset.farbe]); tropf *= 0.4; zeigen(true); }
      if (e.target.closest('[data-leer]')) { wahl = []; tropf = 0; zeigen(false); }
      if (e.target.closest('[data-sosse]') && wahl.length) { soll = 1 - soll; zeigen(false); }
    });
    ['Mango', 'Erdbeere', 'Stracciatella'].forEach(function (n) { var b = box.querySelector('[data-sorte="' + n + '"]'); wahl.push([n, b.dataset.farbe]); });
    B = G3.szene(box, box.querySelector('canvas'), CODE, { bg: [0.769, 0.933, 0.878], dreh: [-9, 9], ruhe: function () { tropf = 0.5; hoch = 0.36 + 3 * 0.70 + 0.3; }, lage: function (b) { var o = (hoch - 2.25) / 2; return { sx: innerWidth <= 1120 ? 0 : 0.17, gi: 0.4, ni: 0.16, di: 7.6 + Math.max(0, hoch - 2) * 0.95, fo: innerWidth <= 1120 ? 3 : 2.55, zi: [0, o, 0], hu: [0, 1.4, 0, 4.4] }; }, mehr: function (gl, u) { gl.uniform3fv(u('fa[0]'), fa); gl.uniform1fv(u('ex[0]'), art); gl.uniform1fv(u('yo[0]'), yo); gl.uniform1f(u('nu'), wahl.length); gl.uniform1f(u('so'), so); gl.uniform1f(u('tr'), tropf); }, schritt: function (dt) { var a = false, i, z = 0.36 + Math.max(2, wahl.length) * 0.70 + 0.3; for (i = 0; i < 5; i++) if (yo[i] !== 0 || vy[i] !== 0) { vy[i] -= 26 * dt; yo[i] += vy[i] * dt; if (yo[i] < 0) { yo[i] = 0; vy[i] = vy[i] < -1.2 ? -vy[i] * 0.22 : 0; } a = true; } if (Math.abs(z - hoch) > 0.004) { hoch += (z - hoch) * Math.min(1, dt * 5); a = true; } if (Math.abs(soll - so) > 0.004) { so += (soll - so) * Math.min(1, dt * 1.7); a = true; } else so = soll; if (wahl.length && tropf < 1) { tropf = Math.min(1, tropf + dt * 0.05); a = true; } return a; } });
    zeigen(false); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  tuete();
})();
