/* Vorlage "Metzgerei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Ladenwaage.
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
  var ZEITEN = [null, null, [7, 18], [7, 13], [7, 18], [7, 18], [7, 13]];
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

  /* Ware auf dem Teller der Waage, gerechnet aus Formeln. art: 0 Kochschinken, 1 Salami, 2 Gehacktes, 3 Rouladen, 4 Bratwurst, 5 Schnitzel */
  function teller(box) {
    var N = 12, L = new Float32Array(N * 4), G = [], art = 1, zahl = 0, druck = 0, B, WO = [[0, 0], [-0.62, 0.22], [0.62, 0.22], [0.02, -0.42], [-0.60, -0.40], [0.62, -0.42]];
    var CODE = '#define SF .72\n#define LR normalize(vec3(-.50,.80,.45))\n#define LI vec3(1.72,1.60,1.48)\n#define AM vec3(.36,.345,.345)\nuniform vec4 la[12];uniform float ar,zl,dk;int nr;'
      + 'float tuer(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x+k,d.y+k),0.)+length(max(d+k,0.))-k;}'
      + 'float eins(vec3 q,float i){if(ar<.5){q.y+=.035*sin(q.x*3.+i)*sin(q.z*2.6+i*2.);float a=atan(q.z,q.x);return tuer(q*vec3(1.,1.,1.18),.62+.02*sin(a*3.+1.),.022,.014)*.8;}if(ar<1.5){q.y+=.02*sin(q.x*3.4+i*1.7);return tuer(q,.50,.017,.010)*.85;}'
      + 'if(ar<2.5){float d=length(q*vec3(1.,1.75,1.))-.44;if(d>.12)return d*.55;float s=sin(q.x*31.+sin(q.z*9.+i)*2.6)*sin(q.z*17.+sin(q.x*8.)*2.2+q.y*22.);return (d+.030*s)*.45;}'
      + 'if(ar<3.5){float d=length(vec2(length(q.yz)-.001,0.))-.215;float e=abs(q.x)-.40;float a=atan(q.z,q.y);float r=length(q.yz);d=r-.215-.018*sin(a*1.+.5)-.010*n3(q*7.+i);d=max(d,e+.03*sin(a*2.));float sp=abs(fract(r/.074-a/6.2832)-.5)*.074;d=max(d,-max(max(-(abs(q.x)-.33),.012-sp-.0)*1.,-.02)*0.+d);return d*.8;}'
      + 'if(ar<4.5){vec2 c=vec2(q.x,q.z+1.25);float r=length(c),a=atan(c.x,c.y);float x=clamp(a,-.50,.50);vec3 o=vec3(sin(x)*1.25,0.,cos(x)*1.25-1.25);float d=length(q-o)-.135-.006*n3(q*9.+i);float e=abs(abs(a)-.0);vec3 z=vec3(sin(.60)*1.25*sign(a),0.,cos(.60)*1.25-1.25);d=smi(d,length(q-z)-.020,.05);return d*.9;}'
      + 'float w=.05*sin(q.x*5.+i)*sin(q.z*4.);float d=length((q+vec3(0.,w,0.))/vec3(.60,.075,.42))-1.;d*=.075;if(d>.1)return d;return (d+.014*(n3(q*24.+i)-.5)+.02*(n3(q*7.)-.5))*.55;}'
      + 'vec3 ort(vec3 p,int i){vec4 l=la[i];vec3 q=p-l.xyz;q.xz=dr(l.w)*q.xz;return q;}'
      + 'float karte(vec3 p,out float m){p.y+=dk;m=1.;vec3 t=p;float d=kasten(t-vec3(0.,-.045,0.),vec3(1.32,.045,.92),.04);d=max(d,-(kasten(t-vec3(0.,.05,0.),vec3(1.24,.07,.84),.05)));d=min(d,zyl(p-vec3(0.,-.36,0.),.30,.30,.03));nr=0;if(zl<.5)return d;for(int i=0;i<12;i++){if(float(i)>=zl)break;vec3 q=p-la[i].xyz;float g=max(length(q)-.72,abs(q.y)-(ar<1.5?.085:.50));if(g>d)continue;float e=g;if(g<.12){q.xz=dr(la[i].w)*q.xz;e=eins(q,float(i));}if(e<d){d=e;m=2.;nr=i;}}return d;}'
      + 'void stoff(vec3 p,inout vec3 n,float m,inout S s){if(m<1.5){s.a=vec3(.52,.54,.55);s.g=.9;s.h=60.;s.f=.30;s.a*=.92+.12*n3(vec3(p.x*3.,1.,p.z*60.));return;}float mm;karte(p,mm);int k=nr;vec3 q=ort(p+vec3(0.,dk,0.),k);float i=float(k),r=length(q.xz);'
      + 'if(ar<.5){vec3 u=vec3(q.x,0.,q.z*1.18);float f=smoothstep(.36,.66,fb(u*3.+i*3.));s.a=mix(vec3(.72,.33,.32),vec3(.80,.46,.43),f);float z=fb(vec3(q.x*2.,i,q.z*2.)+9.);s.a=mix(s.a,vec3(.86,.68,.62),smoothstep(.012,.0,abs(z-.5))*.7);s.a=mix(s.a,vec3(.86,.74,.68),smoothstep(.555,.575,length(u.xz)));s.g=.55;s.h=60.;s.f=.04;s.w=.35;}'
      + 'else if(ar<1.5){vec3 u=vec3(q.x*15.,i*5.,q.z*15.);vec3 c=floor(u);float best=9.;for(int x=-1;x<2;x++)for(int z=-1;z<2;z++){vec3 o=c+vec3(float(x),0.,float(z));vec2 j=vec2(h1(o),h1(o+31.));float sz=.62+.5*h1(o+57.);best=min(best,length(u.xz-(o.xz+j))/sz);}float fe=smoothstep(.46,.36,best);s.a=mix(vec3(.44,.055,.045),vec3(.52,.10,.075),n3(q*20.+i));s.a=mix(s.a,vec3(.84,.66,.58),fe);s.a=mix(s.a,vec3(.55,.44,.38),smoothstep(.478,.488,r));s.g=.75;s.h=70.;s.f=.045;s.w=.22;}'
      + 'else if(ar<2.5){float z=sin(q.x*31.+sin(q.z*9.+i)*2.6)*sin(q.z*17.+sin(q.x*8.)*2.2+q.y*22.);s.a=mix(vec3(.36,.05,.045),vec3(.62,.16,.13),smoothstep(.4,-.6,z));s.a=mix(s.a,vec3(.82,.62,.55),smoothstep(.62,.72,n3(q*13.+i*4.))*.8);s.g=.6;s.h=50.;s.f=.045;s.w=.25;}'
      + 'else if(ar<3.5){float a=atan(q.z,q.y),rr=length(q.yz);s.a=mix(vec3(.38,.060,.045),vec3(.52,.13,.095),fb(vec3(q.x*4.,a*2.,i)*2.));s.a=mix(s.a,vec3(.80,.60,.50),smoothstep(.60,.70,n3(vec3(q.x*3.+a*2.4,a*5.,i*3.)))*.55);if(abs(n.x)>.6||abs(q.x)>.39){float sp=abs(fract(rr/.085-a/6.2832)-.5);s.a=mix(s.a,vec3(.78,.42,.33),smoothstep(.38,.47,sp));}float b=min(abs(q.x-.17),abs(q.x+.17));s.a=mix(vec3(.80,.77,.70),s.a,smoothstep(.010,.018,b));s.g=.5;s.h=46.;s.f=.04;s.w=.18;}'
      + 'else if(ar<4.5){s.a=mix(vec3(.70,.40,.34),vec3(.82,.60,.52),smoothstep(.35,.65,fb(q*9.+i)));s.a=mix(s.a,vec3(.24,.27,.12),smoothstep(.76,.80,n3(q*30.+i))*.7);s.g=.8;s.h=90.;s.f=.05;s.w=.4;}'
      + 'else{float z=n3(q*24.+i);s.a=mix(vec3(.58,.30,.085),vec3(.74,.47,.18),z);s.a=mix(s.a,vec3(.40,.17,.045),smoothstep(.55,.78,fb(q*4.+i*2.)));s.g=.16;s.h=20.;s.f=.03;}}';
    function platz(i) {
      var z = function (k) { var x = Math.sin((i + 1) * 127.1 + k * 311.7 + art * 74.7) * 43758.5; return x - Math.floor(x); };
      if (art < 2) { var a = i * 2.399 + art, r = i ? 0.10 + 0.16 * Math.sqrt(i / 3) : 0, reihe = art ? 0.036 : 0.048; return [Math.cos(a) * r * 1.5, 0.02 + i * reihe, Math.sin(a) * r, z(3) * 6]; }
      var p = WO[i % 6], e = Math.floor(i / 6), h = [0, 0, 0.24, 0.215, 0.135, 0.07][art];
      if (art === 4) return [(i % 2 ? 0.07 : -0.07), h + Math.floor(i / 5) * 0.23, [0.04, 0.36, -0.28, 0.66, -0.58][i % 5], 0.12 * (z(1) - 0.5)];
      if (art === 5) return [p[0] * 0.95, h + e * 0.15 + (i % 6 > 2 ? 0.09 : 0) + (i % 6 === 0 ? 0.03 : 0), p[1], z(2) * 1.2 - 0.6];
      if (art === 3) return [(i % 2 ? 0.46 : -0.46), h + e * 0.4, -0.5 + Math.floor((i % 6) / 2) * 0.48, 0.12 * (z(2) - 0.5)];
      return [p[0], h + e * 0.36, p[1], z(2) * 6];
    }
    function setzen() { var i; for (i = 0; i < N; i++) { var p = platz(i); L[i * 4] = p[0]; L[i * 4 + 1] = p[1] + (G[i] ? G[i].y : 0); L[i * 4 + 2] = p[2]; L[i * 4 + 3] = p[3]; } }
    B = G3.szene(box, box.querySelector('canvas'), CODE, { bg: [0.965, 0.863, 0.859], dreh: [-0.5, 0.5], ruhe: function () { G.forEach(function (g) { g.y = 0; }); setzen(); }, lage: function (b) { return { gi: 0, ni: 0.50, di: 9, fo: Math.min(8.6, 5.7 * b.W / b.H), zi: [0, 0.36, 0], hu: [0, 0.35, 0, 1.95] }; }, mehr: function (gl, u) { gl.uniform4fv(u('la[0]'), L); gl.uniform1f(u('ar'), art); gl.uniform1f(u('zl'), zahl); gl.uniform1f(u('dk'), druck); }, schritt: function (dt) { var a = false, z = 0.012 * Math.min(8, zahl); G.forEach(function (g) { if (g.y > 0 || g.v < 0) { g.v -= 16 * dt; g.y += g.v * dt; if (g.y <= 0) { g.y = 0; g.v = 0; druck += 0.035; } a = true; } }); if (Math.abs(z - druck) > 0.0008) { druck += (z - druck) * Math.min(1, dt * 9); a = true; } if (a) setzen(); return a; } });
    B.los();
    return function (a, n) { n = Math.min(N, n); if (a !== art) { art = a; G = []; } while (G.length > n) G.pop(); while (G.length < n) G.push({ y: RUHIG ? 0 : 1.6 + 0.35 * (n - G.length - 1), v: 0 }); zahl = n; if (RUHIG) druck = 0.012 * Math.min(8, n); setzen(); B.frisch(); };
  }

  /* Ladenwaage: Ware auflegen, Gewicht schwankt wie in echt, alles kommt auf den Zettel */
  function waage() {
    var box = document.querySelector('[data-waage]');
    if (!box) return;
    var waren = Array.prototype.slice.call(box.querySelectorAll('[data-ware]')), T = teller(box), bon = box.querySelector('[data-bon]'), gewichte = [], zettel = [], ware = waren[0], gezeigt = 0, lauf = 0, ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function komma(v, n) { return v.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }); }
    function summe() { return gewichte.reduce(function (a, b) { return a + b; }, 0); }
    function zeigen(g) { gezeigt = g; box.querySelector('[data-gewicht]').textContent = komma(g / 1000, 3); box.querySelector('[data-preis]').textContent = komma(g / 1000 * Number(ware.dataset.kilo), 2); }
    function pendeln() {
      var ziel = summe(), von = gezeigt, t0 = performance.now(), nr = ++lauf;
      if (ruhig) { zeigen(ziel); return; }
      (function schritt(t) { if (nr !== lauf) return; var p = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - p, 3); zeigen(p < 1 ? Math.max(0, Math.round(von + (ziel - von) * e + Math.sin(p * 14) * (1 - p) * 9)) : ziel); if (p < 1) requestAnimationFrame(schritt); })(t0);
    }
    function malen() {
      T(waren.indexOf(ware), gewichte.length); box.querySelector('[data-weg]').disabled = !gewichte.length; box.querySelector('[data-mehr]').disabled = !gewichte.length; box.querySelector('[data-zettel]').disabled = !gewichte.length; pendeln();
    }
    function stueck() { var g = Number(ware.dataset.gramm); return Math.max(2, Math.round(g * (0.93 + Math.random() * 0.14))); }
    function leeren(k) { ware = k; gewichte = []; waren.forEach(function (w) { w.setAttribute('aria-pressed', String(w === k)); }); box.querySelector('[data-kilo-an]').textContent = komma(Number(k.dataset.kilo), 2); malen(); }
    function bonMalen() {
      bon.textContent = '';
      zettel.forEach(function (z, i) { var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'), x = document.createElement('button'); s.textContent = z.g + ' g ' + z.name; b.textContent = komma(z.preis, 2) + ' €'; x.type = 'button'; x.textContent = 'Weg damit'; x.setAttribute('aria-label', z.name + ' vom Zettel nehmen'); x.addEventListener('click', function () { zettel.splice(i, 1); bonMalen(); }); li.appendChild(s); li.appendChild(x); li.appendChild(b); bon.appendChild(li); });
      if (!zettel.length) { var l = document.createElement('li'); l.className = 'bon__leer'; l.textContent = 'Noch leer. Wiegen Sie etwas ab.'; bon.appendChild(l); }
      box.querySelector('[data-summe]').textContent = komma(zettel.reduce(function (a, z) { return a + z.preis; }, 0), 2) + ' €';
      box.querySelector('[data-w-link]').dataset.setze = 'Bestellung=' + zettel.map(function (z) { return 'etwa ' + z.g + ' g ' + z.name; }).join(', ');
    }
    waren.forEach(function (w) { w.addEventListener('click', function () { leeren(w); }); });
    box.querySelector('[data-drauf]').addEventListener('click', function () { if (gewichte.length < 24) gewichte.push(stueck()); malen(); });
    box.querySelector('[data-weg]').addEventListener('click', function () { gewichte.pop(); malen(); });
    box.querySelector('[data-mehr]').addEventListener('click', function () { gewichte[gewichte.length - 1] += 12 + Math.round(Math.random() * 28); malen(); });
    box.querySelector('[data-zettel]').addEventListener('click', function () { var g = summe(), da = zettel.filter(function (z) { return z.name === ware.dataset.ware; })[0], p = Math.round(g / 1000 * Number(ware.dataset.kilo) * 100) / 100; if (da) { da.g += g; da.preis += p; } else zettel.push({ name: ware.dataset.ware, g: g, preis: p }); leeren(ware); bonMalen(); });
    gewichte = [18, 17, 19, 18, 18]; malen();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  tage();
  waage();
})();
