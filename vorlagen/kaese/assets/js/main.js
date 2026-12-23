/* Vorlage "Käseladen" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Käselaib.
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
  var ZEITEN = [[], [], [9, 18], [9, 18], [9, 18], [8, 18], [8, 14]];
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

  /* Kaeselaib: Loecher, Rinde, Kristalle und Risse kommen aus Formeln und haengen vom Alter ab. Gerechnet wird nur, wenn sich etwas aendert. */
  function reife() {
    var box = document.querySelector('[data-reife]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), r = box.querySelector('#monate'), P, V, B, m = 8, neu = 3, dreh = 0, dz = 0, zug = null;
    var FS = G3.glsl + 'in vec2 u;uniform vec2 sz;uniform float sx,sy,fo,di,al,dr;out vec4 o;mat2 ro2(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.1)*.08;}'
      + 'const float WI=.62;float laib(vec3 p,float R,float H){float r=length(p.xz);float b=.075*(1.-pow(abs(p.y/H),2.))*(1.-al*.55);vec2 q=vec2(r-(R+b-.16),abs(p.y)-(H-.16));return length(max(q,0.))+min(max(q.x,q.y),0.)-.16;}float keil(vec3 p,float w){vec2 q=vec2(p.x,abs(p.z));return dot(q,vec2(-sin(w),cos(w)));}'
      + 'float augen(vec3 p){float d=9.;float gr=mix(.100,.050,al);for(int k=0;k<2;k++){float s=k==0?.42:.27;vec3 g=p/s+float(k)*11.3,i=floor(g);for(int a=0;a<8;a++){vec3 z=i+vec3(a&1,(a>>1)&1,(a>>2)&1)-.0;z=floor(g-.5)+vec3(a&1,(a>>1)&1,(a>>2)&1);float h=h1(z+3.7);if(h>.62)continue;vec3 c=(z+.5+(vec3(h1(z+1.),h1(z+5.),h1(z+9.))-.5)*.7-float(k)*11.3)*s;float ra=(k==0?gr:gr*.55)*(.45+1.5*h);vec3 q=p-c;q.y*=1.22;d=min(d,length(q)-ra);}}return d;}'
      + 'float RR(){return 1.62-.11*al;}float HH(){return .56-.075*al;}'
      + 'float karte(vec3 p,out float ma){float R=RR(),H=HH();ma=1.;vec3 q=p-vec3(0.,H,0.);q.xz=ro2(dr)*q.xz;float a=laib(q,R,H);float ri=al*.010*(n3(q*13.)-.5)+.004*(n3(q*34.)-.5);a+=ri;float k=keil(q,WI);float d=max(a,-k);float e=augen(q);d=max(d,-(e+smoothstep(.0,-.10,a+.13)*0.));d=max(d,-(e));if(-a<.15)d=max(max(a,-k),-(e+(.15+a)));vec3 w=q-vec3(.86+.10*al,0.,.0);w.xz=ro2(-.30)*w.xz;w.x+=.0;float b=laib(w,R,H)+ri;float k2=keil(w,WI*.80);float s=max(b,k2);float e2=augen(w+vec3(5.,.2,1.));s=max(s,-(e2));if(-b<.15)s=max(max(b,k2),-(e2+(.15+b)));if(s<d){d=s;ma=2.;}return d;}'
      + 'vec3 innen(vec3 q,float ob){float R=RR(),H=HH();float tie=-ob;float f=fbm(q*2.6);vec3 ju=vec3(.84,.62,.235),mi=vec3(.80,.47,.105),at=vec3(.665,.330,.060);vec3 c=al<.4?mix(ju,mi,al/.4):mix(mi,at,(al-.4)/.6);c*=.90+.20*f;float ra=smoothstep(.34,.0,tie);c=mix(c,c*vec3(.80,.60,.42),ra*(.35+.55*al));float rb=.018+.050*al;c=mix(c,mix(vec3(.62,.42,.17),vec3(.235,.120,.050),al),smoothstep(rb+.016,rb-.006,tie));if(al>.34){vec3 z=floor(q*21.);float h=h1(z);vec3 w=fract(q*21.)-.5-(vec3(h1(z+2.),h1(z+4.),h1(z+6.))-.5)*.5;float k=smoothstep(.27,.10,length(w))*step(1.-.34*smoothstep(.34,1.,al),h)*smoothstep(rb,.10,tie);c=mix(c,vec3(.96,.90,.76),k*.85);}float g=n3(q*vec3(30.,30.,30.));c*=.965+.07*g;return c;}'
      + 'vec3 rinde(vec3 q){vec3 n=vec3(fbm(q*2.2));float a=atan(q.z,q.x);vec3 ju=vec3(.80,.55,.17),at=vec3(.27,.155,.075);vec3 c=mix(ju,at,smoothstep(0.,.85,al))*(.62+.75*n.x);float sp=smoothstep(.52,.70,fbm(q*5.+9.));c=mix(c,mix(vec3(.72,.60,.38),vec3(.50,.46,.38),al),sp*(.18+.55*al));float r=length(q.xz);if(q.y>0.){float y=smoothstep(.012,.004,abs(r-1.18))+smoothstep(.012,.004,abs(r-.60));c*=1.-.30*y*(1.-.4*al);float l=smoothstep(.030,.020,abs(r-.89))*step(.35,fract(a*9.))*step(.18,fract(a*2.2));c*=1.-.34*l*(1.-.5*al);}float ge=smoothstep(.485,.5,abs(fract(a*7.+q.y*0.)-.5))*step(abs(q.y),.4);c*=1.-.22*ge;return c;}'
      + 'float scha(vec3 p,vec3 l){float r=1.,t=.03,m;for(int i=0;i<34;i++){float h=karte(p+l*t,m);r=min(r,11.*h/t);t+=clamp(h,.02,.2);if(r<.004||t>4.)break;}return clamp(r,0.,1.);}float ao(vec3 p,vec3 n){float s=0.,m,w=1.;for(int i=1;i<5;i++){float h=.06*float(i);s+=(h-karte(p+n*h,m))*w;w*=.75;}return clamp(1.-1.5*s,0.,1.);}'
      + 'void main(){vec2 as=vec2(sz.x/sz.y,1.);vec2 e=(u+vec2(sx,sy))*as/fo;vec3 ro=vec3(di*.60,di*.50,di*.68),z=vec3(.12,.36,0.),f=normalize(z-ro),r=normalize(cross(f,vec3(0,1,0))),h=cross(r,f),rd=normalize(f+r*e.x+h*e.y);float tb=-ro.y/rd.y;float t=(1.25-ro.y)/rd.y,ma=0.;t=max(t,0.);bool ob=false;for(int i=0;i<120;i++){float d=karte(ro+rd*t,ma);if(d<.0010){ob=true;break;}t+=d*.82;if(t>tb||t>30.)break;}vec3 l=normalize(vec3(-.42,.86,.40)),co;vec3 LI=vec3(2.35,2.15,1.80),AM=vec3(.26,.29,.31);if(ob&&t<tb){vec3 p=ro+rd*t;float m;vec2 g=vec2(.003,0.);vec3 n=normalize(vec3(karte(p+g.xyy,m)-karte(p-g.xyy,m),karte(p+g.yxy,m)-karte(p-g.yxy,m),karte(p+g.yyx,m)-karte(p-g.yyx,m)));vec3 q=p-vec3(0.,HH(),0.);q.xz=ro2(dr)*q.xz;if(ma>1.5){q-=vec3(.86+.10*al,0.,0.);q.xz=ro2(-.30)*q.xz;}float la=laib(q,RR(),HH());vec3 q2=ma>1.5?q+vec3(5.,.2,1.):q;bool in2=la<-.012;vec3 a=in2?innen(q2,la):rinde(q);if(in2){vec3 bu=vec3(n3(q2*26.),n3(q2*26.+5.),n3(q2*26.+9.))-.5;n=normalize(n+bu*(.10+.55*al*smoothstep(.3,1.,n3(q2*3.))));}float s=scha(p+n*.015,l),oc=ao(p,n);float di2=max(dot(n,l),0.);vec3 ss=in2?a*vec3(1.,.72,.40)*.20*(1.-al*.6):vec3(0.);co=a*(LI*di2*s+AM*oc*(.65+.35*n.y)+vec3(.20,.13,.06)*max(dot(n,normalize(vec3(.6,.1,-.5))),0.))+ss*oc*(.3+.7*s);vec3 hv=normalize(l-rd);float sp=max(dot(n,hv),0.);co+=(in2?vec3(.30)*(1.-al*.65)*pow(sp,34.):vec3(.18)*pow(sp,18.))*s;float fr=pow(1.-max(dot(n,-rd),0.),4.);co+=vec3(.10,.115,.12)*fr*oc;}'
      + 'else{vec3 p=ro+rd*tb;float s=scha(p+vec3(0.,.01,0.),l),oc=ao(p,vec3(0.,1.,0.));vec2 q=ro2(.38)*p.xz;float br=floor(q.y/.92+.5);float fu=abs(fract(q.y/.92+.5)-.5);float w=ns(vec2(q.x*.9+br*5.,q.y*8.))*.5+ns(vec2(q.x*2.3+br*9.,q.y*27.))*.3+ns(vec2(q.x*8.,q.y*90.))*.2;vec3 a=mix(vec3(.045,.041,.038),vec3(.150,.133,.115),w)*(.80+.35*hr(vec2(br,2.)));a*=1.-.8*smoothstep(.485,.498,fu);a*=1.-.35*smoothstep(.55,.8,ns(p.xz*1.7))*.6;co=a*(LI*l.y*s+AM*oc);co*=mix(1.,.10,smoothstep(3.6,11.,length(p.xz-vec2(.4,.2))));}co*=sx<-.1?mix(1.,.62,smoothstep(.05,-.6,u.x)):1.;co*=1.-.35*smoothstep(.7,1.6,length(u));o=vec4(ton(co*.90)+(hr(gl_FragCoord.xy)-.5)*.010,1.);}';
    if (gl) { try { P = G3.prog(gl, 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}', FS, ['p']); V = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    var ST = [[5, 'Jung', 'Mild und milchig. Er biegt sich noch und schmilzt gut auf Brot.', 2.2, 'Gurke und Brot'], [11, 'Mittelalt', 'Nussig, ein bisschen süß. Den mögen fast alle.', 2.7, 'Apfel und Senf'], [18, 'Alt', 'Kräftig. Die ersten weißen Punkte sind kein Salz, sondern Eiweiß.', 3.3, 'Birne und Rotwein'], [27, 'Sehr alt', 'Er bricht, statt sich schneiden zu lassen. Schmeckt nach Karamell und Brühe.', 4.1, 'dunklem Bier'], [99, 'Uralt', 'Ein kleines Stück reicht. Bitte nicht reiben, sondern lutschen.', 5.4, 'gar nichts']];
    function lies() { var v = +r.value, q = ST.filter(function (a) { return v <= a[0]; })[0], pr = (Math.round((q[3] + (v % 7) * 0.05) * 20) / 20).toFixed(2).replace('.', ',') + ' €'; r.style.setProperty('--voll', (v - 2) / 0.34 + '%'); box.querySelector('[data-mon]').textContent = v + ' Monaten'; box.querySelector('[data-name]').textContent = q[1]; box.querySelector('[data-satz]').textContent = q[2]; box.querySelector('[data-preis]').textContent = pr; box.querySelector('[data-dazu]').textContent = q[4]; box.querySelector('[data-rweiter]').dataset.setze = 'Wunsch=Stück zurücklegen|Käse=Laib aus dem Keller, ' + v + ' Monate, 200 Gramm'; }
    function male() { if (!gl) return; var s = B.W < 900, as = B.W / B.H; gl.viewport(0, 0, c.width, c.height); G3.setze(gl, P, { sz: [c.width, c.height], sx: s ? 0.05 : -0.33, sy: s ? 0.02 : 0.03, fo: s ? Math.min(2.4, 2.3 * as) : 2.2, di: 5.6, al: Math.max(0, Math.min(1, (m - 2) / 34)), dr: 0.42 + dreh }); gl.bindVertexArray(V); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    B = G3.buehne(c, { dicht: 1, handy: 1.25, ruhe: function () { m = +r.value; }, start: function () { m = 2; neu = 3; }, schritt: function (dt) { var v = +r.value, a = m, b = dreh; m += Math.max(-dt * 22, Math.min(dt * 22, (v - m) * dt * 3)); if (Math.abs(v - m) < 0.05) m = v; if (!zug) dz *= Math.exp(-dt * 4); dreh += dz * dt; if (Math.abs(dz) < 0.01) dz = 0; if (a !== m || b !== dreh || zug) neu = 2; return neu-- > 0; }, male: male });
    r.addEventListener('input', function () { lies(); if (RUHIG) { m = +r.value; B.neu(); } }); c.addEventListener('pointerdown', function (e) { zug = e.clientX; }); addEventListener('pointermove', function (e) { if (zug !== null) { dz = (e.clientX - zug) * 0.35; zug = e.clientX; dreh = Math.max(-0.75, Math.min(0.75, dreh)); } }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); }); lies(); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  reife();
})();
