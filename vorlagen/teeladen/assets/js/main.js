/* Vorlage "Teeladen" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Teeglas.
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
  var ZEITEN = [[], [], [10, 18], [10, 18], [10, 18], [10, 18], [10, 16]];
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

  /* Teeglas: Strahlen laufen durch Glas und Wasser. Je mehr Tee auf dem Weg liegt, desto dunkler wird das Licht. */
  function ziehen() {
    var box = document.querySelector('[data-ziehen]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), r = box.querySelector('#minuten'), P, V, m = 0, ziel = 3, auto = true, art = 'assam', F = [0, 0, 0], D = 1, B, rx = 0, rz = 0, ruehr = 0;
    var FS = G3.glsl + 'in vec2 u;uniform vec2 sz;uniform float t,m,ex,ru,sx,sy,fo,di;uniform vec3 ab;out vec4 o;const float R=1.,HO=2.25,WL=1.84,BO=.17;'
      + 'float ns3(vec3 p){float z=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);return mix(ns(p.xy+z*17.3),ns(p.xy+(z+1.)*17.3),f);}'
      + 'vec3 raum(vec3 d){float y=d.y;vec3 c=mix(vec3(.70,.77,.72),vec3(.50,.60,.55),smoothstep(-.1,.75,y));float fe=smoothstep(.34,.30,abs(d.x+.62))*smoothstep(.42,.38,abs(d.y-.42));fe*=1.-.85*smoothstep(.02,.012,abs(d.x+.62))-.0;c+=fe*vec3(1.15,1.12,1.02);return c;}'
      + 'float konz(vec3 p){float a=ru*(1.5-length(p.xz));p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;float w=1.-exp(-m*.95);float f=smoothstep(.0,1.,m*1.25-(1.0-p.y)*.95);float s=ns3(vec3(p.xz*5.2+vec2(sin(p.y*3.+t*.12),cos(p.y*2.4))*.35,p.y*1.15+t*.10+m*.5));float s2=ns3(vec3(p.xz*11.,p.y*2.3+t*.16+m));float st=smoothstep(.46,.80,s*.72+s2*.28)*(1.-smoothstep(.45,.95,length(p.xz)));float g=smoothstep(3.6,1.2,m);return ex*mix(.75+.25*w+.10*(s-.5),(.22*w+2.6*st*f),g);}'
      + 'float sieb(vec3 p){vec2 q=vec2(length(p.xz)-.50,abs(p.y-1.62)-.62);return min(max(q.x,q.y),0.)+length(max(q,0.))-.03;}'
      + 'vec3 tisch(vec3 p){float n=ns(vec2(p.x*.7,p.z*9.))*.5+ns(vec2(p.x*2.,p.z*31.))*.3+ns(vec2(p.x*7.,p.z*80.))*.2;vec3 c=mix(vec3(.50,.55,.52),vec3(.66,.71,.68),n);vec2 q=p.xz-vec2(.0,.0);float r=length(q);c*=1.-.62*smoothstep(1.32,.92,r);vec2 l=normalize(vec2(.86,-.50));float a=dot(q,l),b=abs(dot(q,vec2(-l.y,l.x)));float wi=mix(.98,.70,clamp(a/2.8,0.,1.));float sh=smoothstep(wi+.05+.05*a,wi-.05-.05*a,b)*smoothstep(0.,.5,a)*smoothstep(3.0,2.5,a);float ka=exp(-b*b*9.)*smoothstep(.6,1.4,a)*smoothstep(2.95,2.2,a);vec3 fa=exp(-ab*ex*(.75+.25*exp(-m))*1.5);c*=mix(vec3(1.),fa*.70+.10,sh);c+=ka*fa*vec3(.75,.72,.66);return c;}'
      + 'vec3 hint(vec3 p,vec3 d){vec3 c=raum(d);if(d.y<-.001){float k=-p.y/d.y;vec3 q=p+d*k;float e=length(q.xz);c=mix(tisch(q),c,smoothstep(5.,13.,e));}return c;}'
      + 'vec2 zyl(vec3 p,vec3 d,float r){float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-r*r,h=b*b-a*c;if(h<0.)return vec2(1e5,-1e5);h=sqrt(h);return vec2(-b-h,-b+h)/a;}'
      + 'vec3 metall(vec3 p,vec3 d){vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(sieb(p+e.xyy)-sieb(p-e.xyy),sieb(p+e.yxy)-sieb(p-e.yxy),sieb(p+e.yyx)-sieb(p-e.yyx)));float a=atan(p.z,p.x);vec2 g=vec2(a*13.,p.y*26.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float lo=smoothstep(.36,.26,length(f*vec2(1.,1.)))*step(1.02,p.y)*step(p.y,2.02);vec3 re=reflect(d,n);vec3 c=mix(vec3(.10,.115,.11),vec3(.95,.98,.96),smoothstep(-.35,.75,re.y+.55*re.x*-1.))*.62+.12;vec3 bl=mix(vec3(.05,.035,.02),vec3(.17,.11,.05),ns(vec2(a*9.,p.y*13.)));c=mix(c,bl,lo);return c;}'
      + 'vec3 strahl(vec3 ro,vec3 rd){vec2 z=zyl(ro,rd,R);float ya=(HO-ro.y)/rd.y,yb=(0.-ro.y)/rd.y;float ein=max(z.x,min(ya,yb)),aus=min(z.y,max(ya,yb));vec3 bg=hint(ro,rd);if(aus<=ein||ein<0.)return bg;vec3 p=ro+rd*ein;bool oben=ein>z.x+.0001;vec3 n=oben?vec3(0.,1.,0.):normalize(vec3(p.x,0.,p.z));vec3 ref=vec3(0.);float fr=0.;vec3 d2=rd;if(!oben){fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);ref=raum(reflect(rd,n));float rand=length(p.xz-rd.xz*0.);d2=normalize(refract(rd,n,p.y<WL?1./1.30:1./1.07));}else{float w=length(p.xz);if(w>.935){fr=.35;ref=vec3(1.05,1.1,1.07);}}'
      + 'vec3 tau=vec3(0.),c;float ko=0.;vec3 q=p+d2*.002;vec2 zi=zyl(q,d2,R);float ae=min(zi.y,d2.y<0.?(0.-q.y)/d2.y:(HO-q.y)/d2.y);float dl=ae/44.,h0=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*dl;bool tr=false;vec3 hell=vec3(0.);float lic=0.;vec3 x=q;float vy=q.y;float s=h0;for(int i=0;i<44;i++){x=q+d2*s;if(sieb(x)<0.){tr=true;break;}if((vy-WL)*(x.y-WL)<0.&&length(x.xz)<.93){float f2=.06+.6*pow(1.-abs(d2.y),4.);vec3 r2=reflect(d2,vec3(0.,1.,0.));hell+=exp(-tau)*raum(r2)*f2;lic=1.;}vy=x.y;if(x.y<WL&&x.y>BO&&length(x.xz)<.93)tau+=ab*konz(x)*dl;s+=dl;}'
      + 'if(tr){for(int i=0;i<5;i++){float e=sieb(x);x+=d2*e;}c=metall(x,d2);if(x.y<WL)c*=.80;}else{vec3 y=q+d2*ae;if(y.y<.004)c=tisch(vec3(y.x*.9,0.,y.z*.9))*.72;else if(y.y>HO-.004)c=raum(d2);else{vec3 no=-normalize(vec3(y.x,0.,y.z));vec3 d3=refract(d2,no,y.y<WL?1.30:1.07);if(dot(d3,d3)<.01)d3=reflect(d2,no);c=hint(y,normalize(d3));}}'
      + 'c=c*exp(-tau)+hell;c+=(1.-exp(-tau))*exp(-ab*.55)*.10;if(!oben){float b=abs(p.y-WL);c=mix(c,vec3(1.)*exp(-ab*ex*.25),.55*smoothstep(.022,.006,b));if(p.y<BO+.05){float k=smoothstep(BO+.05,BO-.03,p.y);c=mix(c,raum(normalize(vec3(rd.x*2.,.45,rd.z)))*(.55+.35*sin(p.y*32.)),k*.62);}float kante=1.-abs(dot(rd,n));c*=1.-.45*smoothstep(.80,.97,kante);c+=smoothstep(.90,1.,kante)*.18;c+=exp(-pow((p.y-(HO-.02))/.018,2.))*.5;float az=atan(p.x,p.z);c+=vec3(.95,.93,.86)*(smoothstep(.075,.05,abs(az+.80))*.55+smoothstep(.022,.012,abs(az+.62))*.35)*smoothstep(.18,.5,p.y)*smoothstep(HO,HO-.35,p.y);}return mix(c,ref,fr);}'
      + 'void main(){vec2 as=vec2(sz.x/sz.y,1.);vec2 q=(u+vec2(sx,sy))*as/fo;float w=.0;vec3 ro=vec3(sin(w)*di,2.75,cos(w)*di),z=vec3(0.,1.08,0.),f=normalize(z-ro),r=normalize(cross(f,vec3(0,1,0))),h=cross(r,f);vec3 rd=normalize(f+r*q.x+h*q.y);vec3 c=strahl(ro,rd);vec2 g=vec2(q.x*fo*.9,q.y*fo);float da=ns(vec2(g.x*2.4+.35*sin(g.y*3.-t*.7),g.y*1.4-t*.42))*ns(vec2(g.x*5.+2.,g.y*2.2-t*.62));c+=da*.20*smoothstep(.62,.12,abs(g.x))*smoothstep(.36,.62,g.y)*smoothstep(1.25,.7,g.y);c*=.86;o=vec4(ton(c*.80)+(hr(gl_FragCoord.xy+t)-.5)*.010,1.);}';
    if (gl) { try { P = G3.prog(gl, 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}', FS, ['p']); V = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    var T = { sencha: { n: 'Sencha', ab: [0.42, 0.20, 1.45], gut: [1.5, 2.5], tau: 2.0, gr: '75 °C', g: '10 g', p: '6,80 €', t: ['Noch heißes Wasser mit Duft.', 'Jetzt raus damit. So bleibt er frisch und leicht süß.', 'Zu lange. Grüner Tee wird schnell bitter.'] }, assam: { n: 'Assam', ab: [0.34, 1.35, 3.60], gut: [2.75, 4.5], tau: 2.6, gr: '95 °C', g: '12 g', p: '5,40 €', t: ['Noch hell und dünn.', 'Genau richtig. Kräftig, mit Malz und ohne Pelz auf der Zunge.', 'Jetzt kommt das Bittere. Milch hilft noch.'] }, hagebutte: { n: 'Hagebutte', ab: [0.16, 2.90, 1.90], gut: [7.5, 10], tau: 4.2, gr: '100 °C', g: '20 g', p: '4,20 €', t: ['Die Farbe ist schon da, der Geschmack noch nicht.', 'Fertig. Sauer, rot und auch kalt sehr gut.', ''] }, kamille: { n: 'Kamille', ab: [0.12, 0.34, 1.75], gut: [5, 7.5], tau: 3.2, gr: '100 °C', g: '8 g', p: '4,90 €', t: ['Noch ein bisschen. Mit Deckel, dann bleibt das Öl drin.', 'Gut so. Mild und rund.', 'Geht noch, schmeckt aber nach Heu.'] } };
    function zeig(v) { var q = T[art], i = v < q.gut[0] ? 0 : v <= q.gut[1] ? 1 : 2, s = Math.round(v * 60); r.style.setProperty('--voll', v * 10 + '%'); r.style.setProperty('--g0', q.gut[0] * 10 + '%'); r.style.setProperty('--g1', q.gut[1] * 10 + '%'); box.querySelector('[data-min]').textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); var e = box.querySelector('[data-urteil]'), x = v < 0.3 ? 'Das Sieb ist gerade erst drin.' : q.t[i]; if (e.textContent !== x) e.textContent = x; }
    function waehle(k) { art = k; var q = T[k]; box.querySelector('[data-grad]').textContent = q.gr; box.querySelector('[data-gramm]').textContent = q.g; box.querySelector('[data-preis]').textContent = q.p; box.querySelector('[data-zweiter]').dataset.setze = 'Wunsch=Tee zurücklegen|Tee=' + q.n + ', 100 Gramm'; ziel = (q.gut[0] + Math.min(q.gut[1], q.gut[0] + 2)) / 2; ziel = Math.round(ziel * 4) / 4; auto = true; if (B && !RUHIG) { m = 0; } else { m = ziel; F = q.ab.slice(); } r.value = m; zeig(m); }
    B = G3.buehne(c, { dicht: 1, handy: 1.25, ab: 0.3, start: function () { if (auto) m = 0; }, ruhe: function () { m = ziel; F = T[art].ab.slice(); r.value = m; zeig(m); }, schritt: function (dt) { if (auto) { m = Math.min(ziel, m + dt * Math.max(0.25, ziel / 7)); r.value = m; zeig(m); } else { var v = +r.value; m += (v - m) * (1 - Math.exp(-dt * 5)); } ruehr *= Math.exp(-dt * 0.8); rx += ruehr * dt; [0, 1, 2].forEach(function (i) { F[i] += (T[art].ab[i] - F[i]) * (1 - Math.exp(-dt * 6)); }); }, male: function () { if (!gl) return; var s = B.W < 900, as = B.W / B.H; gl.viewport(0, 0, c.width, c.height); G3.setze(gl, P, { sz: [c.width, c.height], t: B.t, m: m, ex: 1 - Math.exp(-m / T[art].tau * 1.1), ru: rx, ab: F, sx: s ? 0 : -0.40, sy: s ? -0.10 : -0.02, fo: s ? 2.5 : 2.55, di: s ? 6.4 : 6.2 }); gl.bindVertexArray(V); gl.drawArrays(gl.TRIANGLES, 0, 3); } });
    wahl(box, 'tee', function (k) { waehle(k); B.neu(); }); waehle('assam'); F = T.assam.ab.slice(); r.addEventListener('input', function () { auto = false; zeig(+r.value); if (RUHIG) { m = +r.value; B.neu(); } }); var lx = null; c.addEventListener('pointermove', function (e) { if (lx !== null) ruehr = Math.max(-2.2, Math.min(2.2, ruehr + (e.clientX - lx) * 0.006)); lx = e.clientX; }); c.addEventListener('pointerleave', function () { lx = null; }); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  ziehen();
})();
