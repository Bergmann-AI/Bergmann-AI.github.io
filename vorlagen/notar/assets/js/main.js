/* Vorlage "Notariat" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Urkunde und Siegel.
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
  var ZEITEN = [[], [8, 17.5], [8, 17.5], [8, 13], [8, 18.5], [8, 13], []];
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

  /* Schreibtisch: Papier, Tinte, Wachs und Petschaft werden Strahl fuer Strahl gerechnet. Bei jeder neuen Sache wird unterschrieben und gesiegelt. */
  function gebuehr() {
    var box = document.querySelector('[data-gebuehr]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), rW = box.querySelector('#wert'), P, V, TX, B, z = 99, ALT = '', BL = document.createElement('canvas'), SIG = [], neu = true;
    var FS = G3.glsl + 'in vec2 u;uniform vec2 sz;uniform float sx,sy,fo,di,an,un,wx,dr,bl;uniform vec3 st,fe,fd;uniform sampler2D tx;out vec4 o;const vec2 SI=vec2(-.56,.90);mat2 ro2(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}'
      + 'float bild(vec2 q){float r=length(q);float h=0.;h+=smoothstep(.016,.004,abs(r-.455))*.8;float a=atan(q.y,q.x);float k=6.28318/46.;float am=mod(a+k*.5,k)-k*.5;h+=smoothstep(.019,.006,length(vec2(am*.405,r-.405)));h+=smoothstep(.010,.002,abs(r-.358))*.6;vec2 p=q;float t=max(abs(p.x)-.085,abs(p.y+.02)-.155);float zi=max(max(abs(p.x)-.115,abs(p.y-.165)-.035),-max(abs(abs(p.x)-.045)-.020,.150-p.y));float da=max(abs(p.x)-.075*(1.-clamp((p.y-.2)/.10,0.,1.)),abs(p.y-.25)-.05);float w1=max(abs(abs(p.x)-.165)-.075,abs(p.y+.100)-.075);float wz=max(w1,-max(abs(mod(abs(p.x)+.02,.05)-.025)-.010,-.045-p.y));float to=max(abs(p.x)-.032,abs(p.y+.135)-.045);to=min(to,length(p-vec2(0.,-.09))-.032);float fe2=max(abs(p.x)-.012,abs(p.y-.05)-.035);float e=min(min(t,zi),min(da,wz));e=max(e,-min(to,fe2));h+=smoothstep(.007,-.005,e)*1.15;return h;}'
      + 'float wachs(vec2 q){float a=atan(q.y,q.x);float ra=(.60+.035*sin(a*3.+1.)+.022*sin(a*5.+.4)+.014*sin(a*9.))*wx*(1.+.10*dr);float r=length(q)/max(ra,.001);if(r>1.)return -.03*min((r-1.)*12.,1.);float dom=.150*pow(1.-r*r,.42);float fl=.060+bild(q)*.026;float w=.142*pow(max(1.-pow(abs(r-.86)/.17,2.2),0.),.5);float mi=smoothstep(.505,.475,length(q));float ge=mix(max(w,.05*(1.-smoothstep(.95,1.,r))),fl,mi);return mix(dom,ge,dr)*min(wx*1.6,1.);}'
      + 'float lathe(vec3 p,out float ma){float r=length(p.xz),y=p.y;ma=2.;float d=max(r-.50,abs(y-.10)-.10);d=min(d,length(vec2(max(r-.50,0.),y-.20))-.030);float k=max(r-(.19+.31*exp(-max(y-.2,0.)*9.)),abs(y-.45)-.27);d=min(d,k*.7);float rw=.19+.115*exp(-pow((y-1.42)/.36,2.))-.035*exp(-pow((y-.90)/.12,2.));float w=max(r-rw,abs(y-1.22)-.50);w=min(w,length(vec3(p.x,y-1.66,p.z)*vec3(1.,1.25,1.))-.235);w*=.72;float ri=length(vec2(r-.205,y-.735))-.034;if(w<d){d=w;ma=3.;}if(ri<d){d=ri;ma=2.;}return d;}'
      + 'float stift(vec3 p,out float ma){vec3 q=p-fe;float h=dot(q,fd);float r=length(q-fd*h);ma=4.;float ra=h<.30?.006+.20*h*.62:.078+.010*smoothstep(.3,1.1,h)-.045*smoothstep(1.75,2.05,h);float d=max(r-ra,max(-h,h-2.02));if(h<.30)ma=2.;if(abs(h-.33)<.022||abs(h-1.22)<.03)ma=2.;return d*.72;}'
      + 'float karte(vec3 p,out float ma){float m2,d,e;vec2 q=ro2(-.055)*p.xz-vec2(an,0.);ma=1.;float hh=wachs(q-SI);d=(p.y-.012-hh)*.55;d=max(d,length(q-SI)-.76);e=lathe(p-st,m2);if(e<d){d=e;ma=m2;}e=stift(p,m2);if(e<d){d=e;ma=m2;}return d;}'
      + 'vec3 raum(vec3 d){float fe2=smoothstep(.50,.42,abs(d.x+.55))*smoothstep(.10,.18,d.y)*smoothstep(.95,.86,d.y);fe2*=1.-.8*smoothstep(.022,.012,abs(d.x+.55))-.0;return mix(vec3(.030,.034,.042),vec3(.12,.135,.16),smoothstep(-.2,1.,d.y))+fe2*vec3(1.9,1.95,2.05)+vec3(.30,.20,.11)*pow(max(dot(d,normalize(vec3(.75,.45,-.4))),0.),14.)*2.4;}'
      + 'float scha(vec3 p,vec3 l){float r=1.,t=.02,m;for(int i=0;i<34;i++){float h=karte(p+l*t,m);r=min(r,13.*h/t);t+=clamp(h,.012,.16);if(r<.004||t>4.)break;}return clamp(r,0.,1.);}'
      + 'vec3 licht(vec3 a,vec3 n,vec3 v,vec3 p,float s){vec3 l=normalize(vec3(-.58,.80,-.14));return a*(vec3(2.25,2.2,2.12)*max(dot(n,l),0.)*s+vec3(.24,.27,.32)*(.6+.4*n.y)+vec3(.34,.23,.13)*max(dot(n,normalize(vec3(.75,.45,-.4))),0.));}'
      + 'void main(){vec2 as=vec2(sz.x/sz.y,1.);vec2 e=(u+vec2(sx,sy))*as/fo;vec3 ro=vec3(.35,di*.90,di*.62),z=vec3(0.,0.,.22),f=normalize(z-ro),r=normalize(cross(f,vec3(0,1,0))),h=cross(r,f),rd=normalize(f+r*e.x+h*e.y);float t=(2.6-ro.y)/rd.y,ma=0.,tm=-ro.y/rd.y;t=max(t,0.);bool ob=false;for(int i=0;i<110;i++){vec3 p=ro+rd*t;float d=karte(p,ma);if(d<.0009*t*.5){ob=true;break;}t+=d;if(t>tm)break;}vec3 l=normalize(vec3(-.58,.80,-.14)),co;if(ob&&t<tm){vec3 p=ro+rd*t;float m;vec2 g=vec2(.0032,0.);vec3 n=normalize(vec3(karte(p+g.xyy,m)-karte(p-g.xyy,m),karte(p+g.yxy,m)-karte(p-g.yxy,m),karte(p+g.yyx,m)-karte(p-g.yyx,m)));float s=scha(p+n*.012,l);vec3 re=reflect(rd,n);float fr=pow(1.-max(dot(-rd,n),0.),5.);vec3 hv=normalize(l-rd);float sp=max(dot(n,hv),0.);if(ma<1.5){vec3 a=vec3(.40,.010,.014);co=licht(a,n,rd,p,mix(.35,1.,s))+vec3(.16,.006,.004)*(.5+.5*s);co+=raum(re)*(.045+.75*fr)+pow(sp,60.)*vec3(.9,.8,.75)*s+pow(sp,14.)*vec3(.16,.05,.045)*s;}else if(ma<2.5){vec3 a=vec3(.86,.60,.27);co=raum(re)*a*1.25+a*.10+pow(sp,80.)*a*2.*s;}else if(ma<3.5){float w=ns(vec2(atan(p.z-st.z,p.x-st.x)*3.,p.y*1.5)*vec2(3.,1.))*.5+ns(vec2(atan(p.z-st.z,p.x-st.x)*16.,p.y*3.))*.5;co=licht(mix(vec3(.075,.026,.014),vec3(.20,.080,.036),w),n,rd,p,s)+raum(re)*(.05+.7*fr)+pow(sp,90.)*s*.9;}else{co=licht(vec3(.012,.014,.022),n,rd,p,s)+raum(re)*(.055+.8*fr)+pow(sp,140.)*s*1.2;}}'
      + 'else{vec3 p=ro+rd*tm;vec2 q=ro2(-.055)*p.xz-vec2(an,0.);float s=scha(vec3(p.x,.014,p.z),l);vec2 k=abs(q-vec2(0.,-.05))-vec2(1.02,1.44);float pa=max(k.x,k.y);vec3 n=vec3(0.,1.,0.);if(pa<0.){vec2 w=vec2(q.x/2.04+.5,(q.y+.05)/2.88+.5);vec4 x=texture(tx,w);float fa=ns(q*vec2(46.,9.))*.5+ns(q*vec2(11.,60.))*.5;vec3 a=vec3(.80,.80,.775)*(.95+.07*fa);a=mix(a,vec3(.035,.038,.055),pow(x.r,.65));float ti=x.b*step(x.g,un)*step(.004,un);a=mix(a,vec3(.018,.030,.17),ti*.95);float wa=smoothstep(.95,.60,length(q-SI))*wx;a*=1.-.10*wa;co=licht(a,n,rd,p,s);co*=.96+.04*smoothstep(0.,-.02,pa);}else{float ld=ns(p.xz*26.)*.5+ns(p.xz*61.)*.5;vec3 a=vec3(.017,.025,.046)*(.75+.5*ld);float nah=abs(max(abs(p.x)-2.45,abs(p.z+.1)-1.86));float na2=step(.45,fract((abs(p.x)>2.42?p.z:p.x)*9.))*smoothstep(.014,.006,nah);a=mix(a,vec3(.30,.05,.05),na2);a*=1.-.5*smoothstep(.03,.0,abs(nah-.02))*(1.-na2);float hz=max(abs(p.x)-2.62,abs(p.z+.1)-2.02);if(hz>0.){float w=ns(vec2(p.x*.8,p.z*7.))*.55+ns(vec2(p.x*2.,p.z*24.))*.45;a=mix(vec3(.024,.011,.007),vec3(.062,.028,.015),w)*(1.-.6*smoothstep(.07,.0,hz));}s*=1.-.75*smoothstep(.075,-.0,pa)*smoothstep(-.6,.4,(q.x-q.y*.3)/1.2);co=licht(a,vec3(0.,1.,0.),rd,p,s);vec3 re=reflect(rd,normalize(vec3((ld-.5)*.16,1.,(ld-.5)*.12)));vec2 rq=(re.xy-vec2(-.55,.52))*vec2(1.5,2.2);co+=vec3(.20,.22,.25)*exp(-dot(rq,rq))*(hz>0.?.30:.20)*(.7+.6*ld);}}co*=mix(1.,.42,smoothstep(.55,1.75,length(u*vec2(.85,1.)+vec2(sx,0.)*.55)));co*=sx<-.1?mix(1.,.50,smoothstep(.05,-.55,u.x)):1.;o=vec4(ton(co*.92)+(hr(gl_FragCoord.xy)-.5)*.010,1.);}';
    if (gl) { try { P = G3.prog(gl, 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}', FS, ['p']); V = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); TX = gl.createTexture(); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    /* Unterschrift als Linienzug, dazu ihr Fortschritt */
    (function () { var K = [[[-0.02, 0], [0.02, -0.20], [0.07, -0.27], [0.10, -0.16], [0.05, 0.02], [0.03, 0.05], [0.13, -0.10], [0.17, -0.04], [0.16, 0.0], [0.21, -0.07], [0.24, 0.0], [0.28, -0.06], [0.30, 0.0], [0.34, -0.05], [0.37, 0.0], [0.42, -0.20], [0.45, -0.22], [0.43, 0.0], [0.48, -0.05], [0.53, -0.01], [0.62, -0.04], [0.74, -0.02], [0.86, -0.07]], [[0.30, -0.13], [0.56, -0.17]]]; K.forEach(function (k, n) { for (var i = 0; i < k.length - 1; i++) { var a = k[Math.max(0, i - 1)], b = k[i], d = k[i + 1], e = k[Math.min(k.length - 1, i + 2)]; for (var j = 0; j < 9; j++) { var t = j / 9, f = function (m) { return 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t * t * t); }; SIG.push([f(0), f(1), n]); } } }); })();
    function blatt(titel, zeilen) { if (!gl) return; var W = 1024, H = 1446, x = BL.getContext('2d'), y = 250, i; BL.width = W; BL.height = H; function sch(f) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); f(); return x.getImageData(0, 0, W, H); } var A = sch(function () { x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '500 26px "EB Garamond", Georgia, serif'; x.fillText('Urkundenverzeichnis Nummer 214', W / 2, 110); x.font = '500 72px "EB Garamond", Georgia, serif'; x.fillText(titel, W / 2, 215); x.textAlign = 'left'; x.font = '400 27px "EB Garamond", Georgia, serif'; zeilen.forEach(function (a) { var w = a.split(' '), l = ''; y += 22; w.forEach(function (q, j) { if (x.measureText(l + q).width > W - 250) { var wo = l.trim().split(' '), br = wo.reduce(function (s, k) { return s + x.measureText(k).width; }, 0), lu = (W - 250 - br) / (wo.length - 1), px = 125; wo.forEach(function (k) { x.fillText(k, px, y); px += x.measureText(k).width + lu; }); l = ''; y += 37; } l += q + ' '; }); x.fillText(l, 125, y); y += 37; }); x.fillRect(545, 1215, 360, 2); x.font = '400 21px "EB Garamond", Georgia, serif'; x.fillText('Unterschrift', 545, 1246); }), S = 440, sx = 555, sy = 1198; var G = sch(function () { x.lineCap = x.lineJoin = 'round'; for (i = 1; i < SIG.length; i++) if (SIG[i][2] === SIG[i - 1][2]) { x.strokeStyle = 'rgb(' + Math.round(i / SIG.length * 250) + ',0,0)'; x.lineWidth = 14; x.beginPath(); x.moveTo(sx + SIG[i - 1][0] * S, sy + SIG[i - 1][1] * S); x.lineTo(sx + SIG[i][0] * S, sy + SIG[i][1] * S); x.stroke(); } }), D = sch(function () { x.strokeStyle = '#fff'; for (i = 1; i < SIG.length; i++) if (SIG[i][2] === SIG[i - 1][2]) { x.lineWidth = 3.2 + 2.6 * Math.max(0, SIG[i][1] - SIG[i - 1][1]) * 30; x.beginPath(); x.moveTo(sx + SIG[i - 1][0] * S, sy + SIG[i - 1][1] * S); x.lineTo(sx + SIG[i][0] * S, sy + SIG[i][1] * S); x.stroke(); } }); for (i = 0; i < A.data.length; i += 4) { A.data[i + 1] = G.data[i]; A.data[i + 2] = D.data[i]; } gl.bindTexture(gl.TEXTURE_2D, TX); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, A); gl.generateMipmap(gl.TEXTURE_2D); var af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    function w(a, b) { var k = Math.max(0, Math.min(1, (z - a) / (b - a))); return k * k * (3 - 2 * k); }
    function male() { if (!gl) return; var s = B.W < 900, as = B.W / B.H, an = 5.2 * (1 - w(0, 0.9)), un = Math.max(0, Math.min(1, (z - 1.1) / 1.5)), wx = w(2.6, 3.5), run = w(3.3, 3.8), ab = w(3.8, 4.15), hoch = w(4.5, 4.9), weg = w(4.9, 5.7), RU = [1.72, 0, 0.62], SP = [-0.51, 0, 0.93], st = run < 1 ? [RU[0] + (SP[0] - RU[0]) * run, 0.02 + Math.sin(run * 3.1416) * 1.1 + 0.75 * run, RU[2] + (SP[2] - RU[2]) * run] : ab < 1 || hoch <= 0 ? [SP[0], 0.77 - 0.70 * ab, SP[2]] : hoch < 1 ? [SP[0], 0.07 + 0.85 * hoch, SP[2]] : [SP[0] + (RU[0] - SP[0]) * weg, 0.02 + 0.90 * (1 - weg) + Math.sin(weg * 3.1416) * 0.5, SP[2] + (RU[2] - SP[2]) * weg], i = Math.min(SIG.length - 1, Math.floor(un * SIG.length)), q = SIG[i], p = [((555 + q[0] * 440) / 1024 - 0.5) * 2.04, ((1198 + q[1] * 440) / 1446 - 0.5) * 2.88 - 0.05], ca = Math.cos(0.055), sa = Math.sin(0.055), sp = [p[0] * ca - p[1] * sa, 0.02 + (SIG[Math.min(SIG.length - 1, i + 3)][2] !== q[2] ? 0.1 : 0), p[0] * sa + p[1] * ca], fr = Math.min(w(0.6, 1.1), 1 - w(2.6, 3.2)), lp = [1.36, 0.095, 1.30], ld = [0.10, 0.004, -0.99], sd = [0.42, 0.78, 0.46], fe = [0, 1, 2].map(function (j) { return lp[j] + (sp[j] - lp[j]) * fr + (j === 1 ? Math.sin(fr * 3.1416) * 0.4 : 0); }), fd = G3.norm([0, 1, 2].map(function (j) { return ld[j] + (sd[j] - ld[j]) * fr; }));
      gl.viewport(0, 0, c.width, c.height); G3.setze(gl, P, { sz: [c.width, c.height], sx: s ? 0.02 : -0.37, sy: s ? 0.02 : 0.02, fo: s ? Math.min(2.4, 2.75 * as) : 2.2, di: 5.0, an: an, un: un, wx: wx, dr: ab, bl: 0, st: st, fe: fe, fd: fd }); gl.bindTexture(gl.TEXTURE_2D, TX); gl.bindVertexArray(V); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    var ST = [15000, 20000, 25000, 30000, 40000, 50000, 65000, 80000, 100000, 125000, 150000, 180000, 200000, 230000, 260000, 290000, 320000, 350000, 380000, 410000, 440000, 470000, 500000, 550000, 600000, 650000, 700000, 750000, 800000, 850000, 900000, 950000, 1000000, 1200000, 1400000, 1600000, 1800000, 2000000, 2500000, 3000000];
    /* Tabelle B nach Paragraf 34 GNotKG */
    function tab(x) { var g = 15, w0 = 500; [[2000, 500, 4], [10000, 1000, 6], [25000, 3000, 8], [50000, 5000, 10], [200000, 15000, 27], [500000, 30000, 50], [5000000, 50000, 80]].forEach(function (q) { if (x > w0) g += Math.ceil((Math.min(x, q[0]) - w0) / q[1]) * q[2]; w0 = q[0]; }); return g; }
    var SA = { haus: { t: 'Kaufvertrag', a: 'Kaufpreis', f: function (x) { return tab(x) * 3; }, s: 'Vertrag 2,0, dazu Vollzug und Betreuung mit je 0,5. So ist es beim üblichen Hauskauf.', v: 14, c: 'Hauskauf', z: ['Verhandelt zu Warburg. Vor dem unterzeichnenden Notar erschienen heute die Beteiligten, ausgewiesen durch ihre Personalausweise.', 'Der Verkäufer ist Eigentümer des Grundstücks mit aufstehendem Wohnhaus. Er verkauft es mit allen Rechten und Bestandteilen an die Käufer zu gleichen Teilen.', 'Der Kaufpreis ist fällig, sobald die Vormerkung im Grundbuch eingetragen ist und alle Genehmigungen vorliegen. Der Notar teilt den Beteiligten die Fälligkeit mit.', 'Besitz, Nutzungen und Lasten gehen am Tag der vollständigen Zahlung über. Der Verkäufer räumt das Haus bis zu diesem Tag.'] }, testament: { t: 'Testament', a: 'Vermögen, Schulden abgezogen', f: tab, s: 'Eine einzelne Gebühr, Satz 1,0. Ein Testament für zwei hat den Satz 2,0.', v: 12, c: 'Testament', z: ['Verhandelt zu Warburg. Vor dem unterzeichnenden Notar erschien heute die testierende Person und erklärte ihren letzten Willen mündlich.', 'Ich bin durch kein früheres Testament und durch keinen Erbvertrag gebunden. Vorsorglich hebe ich alle früheren Verfügungen auf.', 'Zu meinen Erben setze ich meine Kinder zu gleichen Teilen ein. Fällt ein Kind weg, treten dessen Abkömmlinge an seine Stelle.', 'Die Uhr meines Großvaters soll mein ältestes Enkelkind bekommen. Das Haus soll in der Familie bleiben, solange jemand darin wohnen möchte.'] }, ehe: { t: 'Ehevertrag', a: 'Vermögen beider zusammen', f: function (x) { return tab(x) * 2; }, s: 'Satz 2,0 auf das gemeinsame Vermögen, weil zwei einen Vertrag schließen.', v: 10, c: 'Ehevertrag', z: ['Verhandelt zu Warburg. Vor dem unterzeichnenden Notar erschienen heute die Verlobten, beide ausgewiesen durch ihre Personalausweise.', 'Wir wollen heiraten. Für unsere Ehe behalten wir den gesetzlichen Güterstand bei, ändern ihn aber wie folgt ab.', 'Der Betrieb bleibt beim Ausgleich des Zugewinns außer Betracht. Das gilt auch für seine Wertsteigerung während der Ehe.', 'Der Notar hat uns über die Folgen belehrt. Den Entwurf haben wir vier Wochen vor dem heutigen Tag erhalten.'] }, vorsorge: { t: 'Vorsorgevollmacht', a: 'Vermögen', f: function (x) { return Math.max(60, tab(Math.min(x / 2, 1000000))); }, s: 'Satz 1,0. Gerechnet wird höchstens mit dem halben Vermögen.', v: 11, c: 'Vorsorge', z: ['Verhandelt zu Warburg. Vor dem unterzeichnenden Notar erschien heute die vollmachtgebende Person.', 'Ich bevollmächtige meine Tochter, mich in allen persönlichen und vermögensrechtlichen Angelegenheiten zu vertreten, soweit das gesetzlich zulässig ist.', 'Die Vollmacht gilt auch, wenn ich selbst nicht mehr entscheiden kann. Sie umfasst Fragen der Gesundheit, des Aufenthalts und der Post.', 'Ist meine Tochter verhindert, tritt mein Sohn an ihre Stelle. Die Vollmacht wird im Vorsorgeregister eingetragen.'] }, firma: { t: 'Gründung einer GmbH', a: 'Stammkapital', f: function (x) { return tab(Math.max(30000, x)) * 2; }, s: 'Satz 2,0 bei mehreren Gründern, gerechnet mit mindestens 30.000 €. Die Anmeldung zum Register kommt dazu.', v: 2, c: 'Firma', z: ['Verhandelt zu Warburg. Vor dem unterzeichnenden Notar erschienen heute die Gründerinnen und Gründer der Gesellschaft.', 'Wir errichten eine Gesellschaft mit beschränkter Haftung mit Sitz in Warburg. Gegenstand ist der Betrieb einer Tischlerei.', 'Jede Person übernimmt Geschäftsanteile in gleicher Höhe. Die Hälfte der Einlage ist sofort einzuzahlen, der Rest auf Anforderung.', 'Zur Geschäftsführung wird bestellt, wer die Meisterprüfung abgelegt hat. Die Vertretung geschieht einzeln.'] } }, S;
    function eu(x) { return Math.round(x).toLocaleString('de-DE') + ' €'; } function lies() { var x = ST[+rW.value]; rW.style.setProperty('--voll', rW.value / 0.39 + '%'); box.querySelector('[data-betrag]').textContent = eu(x); box.querySelector('[data-summe]').textContent = eu(S.f(x)); }
    function waehle(k) { S = SA[k]; rW.value = S.v; box.querySelector('[data-art]').textContent = S.a; box.querySelector('[data-satz]').textContent = S.s; box.querySelector('[data-gweiter]').dataset.setze = 'Sache=' + S.c; lies(); blatt(S.t, S.z); z = RUHIG ? 99 : 0; neu = true; }
    B = G3.buehne(c, { dicht: 1.1, handy: 1.3, ab: 0.35, start: function () { if (neu) z = 0; }, schritt: function (dt) { if (z > 6 && !neu) return false; neu = z <= 6; z += dt; }, male: male });
    wahl(box, 'sache', function (k) { waehle(k); B.neu(); }); rW.addEventListener('input', lies); c.addEventListener('click', function () { z = RUHIG ? 99 : 0.95; neu = true; }); waehle('haus'); (document.fonts ? document.fonts.load('500 72px "EB Garamond"') : Promise.resolve()).then(function () { blatt(S.t, S.z); neu = true; B.neu(); }); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  gebuehr();
})();
