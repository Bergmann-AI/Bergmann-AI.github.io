/* Vorlage "Versicherungsmakler" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schirm.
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
  var ZEITEN = [[], [9, 17], [9, 17], [9, 17], [9, 18.5], [9, 13], []];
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

  /* Schirm: jede Bahn steht fuer eine Versicherung. Ist sie zu, bleiben die Tropfen oben und der Boden darunter trocken. */
  function schirm() {
    var box = document.querySelector('[data-schirm]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), P = {}, V = {}, SH, B, dreh = 0.42, zug = null, AUF = new Float32Array(8), SOLL = [0, 0, 0, 0, 0, 0, 0, 0], NR = innerWidth < 900 ? 2600 : 5200;
    var KO = G3.glsl + 'uniform mat4 vp,sm;uniform vec3 au,so;uniform float t,nur;uniform float auf[8];uniform sampler2DShadow sh;const float R=3.55,TO=5.45;float bahn(vec2 p){float a=atan(p.y,p.x);if(a<0.)a+=6.28318;a/=.785398;int i=int(min(floor(a),7.));return step(fract(a),auf[i]);}float dach(float r){r/=R;return TO-1.62*r*r-.28*r;}float rand(vec2 p){float a=atan(p.y,p.x);if(a<0.)a+=6.28318;return R*(1.-.085*sin(3.14159*fract(a/.785398)));}float grund(vec2 p){vec2 h=p-vec2(-1.30,-.05);if(abs(h.x)<1.32&&abs(h.y)<1.05)return 1.55+1.12*(1.-abs(h.y)/1.05);vec2 w=p-vec2(1.62,.45);if(abs(w.x)<.95&&abs(w.y)<.42)return abs(w.x+.05)<.5?.80:.52;return 0.;}float halt(vec2 p){float r=length(p);return r<rand(p)&&bahn(p)>.5?dach(r):grund(p);}float scha(vec3 P,float b){vec4 S=sm*vec4(P,1.);vec3 q=S.xyz*.5+.5;if(any(greaterThan(abs(q.xy-.5),vec2(.495))))return 1.;float s=0.;q.z-=b;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*2.6/2048.,q.z));return s/25.;}const vec3 NE=vec3(.605,.690,.735);vec3 dunst(vec3 c,vec3 P){float e=length(P.xz);return mix(c,NE,smoothstep(5.,13.,e));}vec3 licht(vec3 n,float s){return vec3(.78,.80,.80)*max(dot(n,so),0.)*s+mix(vec3(.20,.23,.25),vec3(.62,.70,.76),n.y*.5+.5)*mix(.72,1.,s);}';
    var VK = KO + 'in vec3 p,n;in vec4 f;out vec3 P,N;out vec4 F;void main(){P=p;N=n;F=f;gl_Position=vp*vec4(p,1.);}', FK = KO + 'in vec3 P,N;in vec4 F;out vec4 o;void main(){if(nur>.5){o=vec4(1.);return;}vec3 n=normalize(N),v=normalize(au-P),c=F.rgb;float s=scha(P+n*.05,.0012),g=.08,na=1.-step(length(P.xz),rand(P.xz))*bahn(P.xz)*step(P.y,dach(length(P.xz))-.02);if(F.w>5.5){c*=.75+.5*ns(P.xz*7.+P.y*9.);}else if(F.w>4.5){g=.5;}else if(F.w>3.5){c*=.86+.18*step(.12,fract(P.y*7.5+.02))*(.8+.4*hr(floor(vec2(P.x*4.+.5*floor(P.y*7.5),P.y*7.5))));}else if(F.w>2.5){vec3 w=vec3(1.5,1.02,.48);o=vec4(ton(dunst(w*(.75+.3*ns(P.xy*5.)),P)),1.);return;}else if(F.w>1.5){g=1.2;c=mix(c,NE*.9,.25+.6*pow(1.-max(dot(n,v),0.),2.));}c*=mix(1.,.70,na*step(.2,n.y));g+=na*.45*step(.2,n.y);vec3 li=licht(n,s);vec3 co=c*li+g*pow(max(dot(normalize(so+v),n),0.),50.)*.5+g*NE*.35*pow(1.-max(dot(n,v),0.),3.);o=vec4(ton(dunst(co,P)),1.);}';
    var VD = KO + 'in vec3 p;out vec3 P,N;out vec2 U;out float I;vec3 ort(float i,float s,float r){float a=(i+s*max(auf[int(i)],.045))*.785398;float w=max(auf[int(i)],.045);float bo=sin(3.14159*s)*w;float q=r*R*(1.-.085*bo*r);float fl=sin(t*2.1+i*1.7+r*3.)*.018*r*w;return vec3(cos(a)*q,dach(q)+bo*.10*r*(1.-r)+fl*bo-(1.-w)*.10*r*sin(s*18.)*s,sin(a)*q);}void main(){vec3 a=ort(p.x,p.y,p.z),b=ort(p.x,p.y+.02,p.z),q=ort(p.x,p.y,p.z+.02);if(p.z<.02){N=vec3(0.,1.,0.);}else N=normalize(cross(b-a,q-a));if(N.y<0.)N=-N;P=a;U=p.yz;I=p.x;gl_Position=vp*vec4(a,1.);}', FD = KO + 'in vec3 P,N;in vec2 U;in float I;out vec4 o;void main(){if(nur>.5){o=vec4(1.);return;}vec3 v=normalize(au-P),n=normalize(N);bool un=dot(n,v)<0.;vec3 c=vec3(.80,.060,.022);float na=smoothstep(.030,.012,min(U.x,1.-U.x)*U.y+.004);c*=1.-.35*na;float w=ns(vec2(U.x*3.,U.y*5.));vec3 co;if(un){n=-n;co=c*(vec3(.42,.36,.34)*(.8+.3*n.y*-1.)+vec3(.62,.60,.58)*.55*max(so.y,0.));}else{float tr=smoothstep(.62,.70,ns(U*vec2(26.,34.)+vec2(I*7.,-t*.35)))*.7;co=c*licht(n,scha(P+n*.06,.0015))*1.25;vec3 r=reflect(-v,n);co+=NE*(.10+.5*pow(1.-max(dot(n,v),0.),3.))*(.45+.4*w)+vec3(1.)*pow(max(dot(normalize(so+v),n),0.),90.)*.8+tr*.10;}o=vec4(ton(dunst(co,P)),1.);}';
    var VG = KO + 'in vec2 p;out vec3 P;void main(){P=vec3(p.x*26.,0.,p.y*26.);gl_Position=vp*vec4(P,1.);}', FG = KO + 'in vec3 P;out vec4 o;void main(){vec2 p=P.xz;float r=length(p),s=scha(P+vec3(0.,.02,0.),.0010);float ab=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 q=p+vec2(cos(a),sin(a))*(.05+.06*float(i%3));ab+=step(length(q),rand(q))*bahn(q);}ab/=12.;ab*=smoothstep(.0,.0001,ab);float n=ns(p*3.)*.5+ns(p*11.)*.3+ns(p*37.)*.2;vec3 we=vec3(.30,.33,.34)*(.8+.4*n);float weg=smoothstep(.62,.58,abs(p.y-1.75+.0*p.x))*step(-9.,p.x);vec3 gr=mix(vec3(.16,.21,.09),vec3(.27,.33,.15),n);float pf=smoothstep(.06,-.02,max(abs(p.x-1.62)-1.25,abs(p.y-.9)-1.35));pf=max(pf,smoothstep(.04,-.02,max(abs(p.x+.62)-.32,abs(p.y-1.6)-.65)));vec2 g=p*2.6;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float fu=smoothstep(.44,.49,max(f.x,f.y));vec3 st=vec3(.46,.45,.43)*(.86+.22*hr(floor(g)))*(1.-.38*fu);vec3 c=mix(gr,st,pf);float na=1.-ab;vec3 v=normalize(au-P);c*=mix(1.12,.60,na);vec3 co=c*licht(vec3(0.,1.,0.),s);float pu=smoothstep(.42,.62,ns(p*1.1+3.))*na;vec2 rp=vec2(ns(p*9.+t*1.7)-ns(p*9.-t*1.3),ns(p*9.+4.+t*1.5)-ns(p*9.+4.-t*1.6));co=mix(co,NE*(.82+.35*rp.x),na*(.14+.42*pu*pf+.5*pow(1.-max(v.y,0.),4.)));o=vec4(ton(dunst(co,P)),1.);}';
    var VR = KO + 'in vec2 p;in vec4 a;uniform float art;out vec2 u;out float al;void main(){float r=sqrt(a.x)*7.4,w=a.y*6.28318;vec2 q=vec2(cos(w),sin(w))*r;float H=9.,v=8.5+2.5*a.w,st=halt(q),c=fract(a.z+t*v/H),y=H*(1.-c);if(art>1.5){int i=int(a.x*8.);float w2=(float(i)+step(.5,a.y)*.96+.02)*.785398;float ra=R*.985;q=vec2(cos(w2),sin(w2))*ra;float y0=dach(ra);float c2=fract(a.z+t*(.8+.5*a.w));y=y0-4.9*c2*c2*1.1;st=grund(q);if(auf[i]<.6||y<st)y=-50.;}u=p;al=1.;vec3 P;if(art<.5||art>1.5){float L=art>1.5?.07:.34;if(y-L*.5<st&&art<.5){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 f=normalize(vec3(au.x-q.x,0.,au.z-q.y));vec3 s=vec3(f.z,0.,-f.x);P=vec3(q.x,y,q.y)+s*p.x*(art>1.5?.018:.0075)+vec3(.035,1.,0.)*p.y*L*.5;}else{float d=(st-y)/v;if(d<0.||d>.34){gl_Position=vec4(2.,2.,2.,1.);return;}float k=d/.34;al=1.-k;float ra=.02+.17*k;P=vec3(q.x,st+.025,q.y)+vec3(p.x,0.,p.y)*ra;}gl_Position=vp*vec4(P,1.);}', FR = 'in vec2 u;in float al;uniform float art;out vec4 o;void main(){float k;if(art<.5||art>1.5)k=(1.-u.x*u.x)*(1.-u.y*u.y)*(art>1.5?.95:.62);else{float r=length(u);k=smoothstep(.62,.80,r)*smoothstep(1.,.88,r)*al*.75;}o=vec4(vec3(.94,.975,1.)*k,k);}';
    var VS = 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.99999,1.);}', FS = G3.glsl + 'in vec2 u;uniform float t;out vec4 o;void main(){vec3 c=vec3(.605,.690,.735);float n=ns(vec2(u.x*1.6+t*.02,u.y*2.6))*.6+ns(vec2(u.x*4.+t*.03,u.y*6.))*.4;c*=mix(1.,.80+.34*n,smoothstep(-.1,.7,u.y));o=vec4(ton(c),1.);}';
    function modell() { var o = []; function tri(a, b, d, f) { var n = G3.norm(G3.kreuz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])); [a, b, d].forEach(function (q) { o.push(q[0], q[1], q[2], n[0], n[1], n[2], f[0], f[1], f[2], f[3]); }); } function vier(a, b, d, e, f) { tri(a, b, d, f); tri(a, d, e, f); }
      function quader(x, y, z, a, b, d, f) { var W = G3.wuerfel(), i; for (i = 0; i < W.length; i += 6) o.push(x + W[i] * a, y + (W[i + 1] + 0.5) * b, z + W[i + 2] * d, W[i + 3], W[i + 4], W[i + 5], f[0], f[1], f[2], f[3]); }
      function rohr(pts, r, f) { var N = 9, ri = pts.map(function (q, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], v = G3.norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = G3.norm(G3.kreuz(v, Math.abs(v[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), w = G3.kreuz(s, v), l = [], j; for (j = 0; j <= N; j++) { var k = j / N * 6.2832, n = [0, 1, 2].map(function (m) { return s[m] * Math.cos(k) + w[m] * Math.sin(k); }); l.push([q[0] + n[0] * r, q[1] + n[1] * r, q[2] + n[2] * r].concat(n)); } return l; }), i, j; for (i = 0; i < ri.length - 1; i++) for (j = 0; j < N; j++) [ri[i][j], ri[i + 1][j], ri[i + 1][j + 1], ri[i][j], ri[i + 1][j + 1], ri[i][j + 1]].forEach(function (q) { o.push.apply(o, q.concat(f)); }); }
      var WA = [0.80, 0.80, 0.76, 1], ZI = [0.25, 0.095, 0.065, 4], WE = [0.86, 0.86, 0.84, 1], ST = [0.16, 0.18, 0.20, 5], hx = -1.30, hz = -0.05, i, j; quader(hx, 0, hz, 2.40, 1.55, 1.86, WA); quader(hx, 0, hz, 2.44, 0.16, 1.90, [0.36, 0.36, 0.35, 1]);
      [-1, 1].forEach(function (s) { var a = [hx - 1.34, 1.47, hz + 1.10 * s], b = [hx + 1.34, 1.47, hz + 1.10 * s], d = [hx + 1.34, 2.68, hz], e = [hx - 1.34, 2.68, hz], u = function (q) { return [q[0], q[1] - 0.09, q[2]]; }; if (s > 0) vier(a, b, d, e, ZI); else vier(b, a, e, d, ZI); vier(u(a), u(b), b, a, WE); if (s > 0) vier(u(b), u(a), u(e), u(d), WE); [[a, e], [b, d]].forEach(function (q) { vier(u(q[0]), u(q[1]), q[1], q[0], WE); vier(u(q[1]), u(q[0]), q[0], q[1], WE); }); }); [-1, 1].forEach(function (s) { var x = hx + 1.2 * s, p = [[x, 1.55, hz - 0.93], [x, 1.55, hz + 0.93], [x, 2.55, hz]]; if (s < 0) tri(p[0], p[1], p[2], WA); else tri(p[1], p[0], p[2], WA); });
      quader(hx + 0.55, 2.05, hz - 0.35, 0.28, 0.95, 0.28, [0.42, 0.17, 0.11, 4]); quader(hx + 0.55, 3.0, hz - 0.35, 0.34, 0.06, 0.34, ST); [[-0.72, 0.62], [0.02, 0.62]].forEach(function (q) { quader(hx + q[0], q[1], hz + 0.93, 0.46, 0.56, 0.05, WE); quader(hx + q[0], q[1] + 0.04, hz + 0.945, 0.38, 0.48, 0.05, [1, 0.8, 0.4, 3]); quader(hx + q[0], q[1] + 0.04, hz + 0.955, 0.025, 0.48, 0.05, WE); quader(hx + q[0], q[1] - 0.05, hz + 0.97, 0.52, 0.04, 0.12, WE); }); quader(hx + 0.68, 0.05, hz + 0.93, 0.44, 1.12, 0.06, [0.06, 0.13, 0.17, 5]); quader(hx + 0.68, 0.84, hz + 0.94, 0.26, 0.24, 0.06, [1, 0.8, 0.4, 3]); quader(hx + 0.68, 0, hz + 1.06, 0.6, 0.07, 0.3, [0.5, 0.5, 0.48, 1]); [-0.35, 0.35].forEach(function (z) { quader(hx + 1.2, 0.66, hz + z, 0.05, 0.5, 0.36, WE); quader(hx + 1.215, 0.70, hz + z, 0.05, 0.42, 0.28, [1, 0.8, 0.4, 3]); });
      /* Auto: Seitenriss, in die Breite gezogen */
      var wx = 1.62, wz = 0.45, KA = [[-0.98, 0.17], [0.98, 0.17], [1.0, 0.34], [0.94, 0.47], [0.52, 0.52], [-0.90, 0.54], [-0.98, 0.42]], GL = [[-0.80, 0.53], [0.52, 0.51], [0.20, 0.80], [-0.60, 0.82]], BL = [0.045, 0.16, 0.24, 5], GS = [0.03, 0.05, 0.06, 2]; function zug2(K, b, f, dz) { K.forEach(function (q, i) { var p = K[(i + 1) % K.length]; vier([wx + p[0], p[1], wz + b], [wx + q[0], q[1], wz + b], [wx + q[0], q[1], wz - b], [wx + p[0], p[1], wz - b], f); }); for (i = 1; i < K.length - 1; i++) { [1, -1].forEach(function (s) { var a = K[0], p = K[i], q = K[i + 1], m = function (k) { return [wx + k[0], k[1], wz + s * b]; }; if (s > 0) tri(m(a), m(p), m(q), f); else tri(m(q), m(p), m(a), f); }); } } zug2(KA, 0.42, BL); zug2(GL, 0.36, GS); vier([wx + 0.18, 0.825, wz + 0.35], [wx + 0.18, 0.825, wz - 0.35], [wx - 0.58, 0.838, wz - 0.35], [wx - 0.58, 0.838, wz + 0.35], BL); quader(wx - 0.14, 0.52, wz, 0.06, 0.30, 0.735, BL); [-0.60, 0.60].forEach(function (x) { [-0.36, 0.36].forEach(function (z) { rohr([[wx + x, 0.185, wz + z - 0.075], [wx + x, 0.185, wz + z + 0.075]], 0.185, [0.03, 0.03, 0.035, 1]); for (j = 0; j < 12; j++) { var a = j / 12 * 6.2832, b = (j + 1) / 12 * 6.2832, zz = wz + z + 0.078 * Math.sign(z), p1 = [wx + x, 0.185, zz], p2 = [wx + x + Math.cos(a) * 0.115, 0.185 + Math.sin(a) * 0.115, zz], p3 = [wx + x + Math.cos(b) * 0.115, 0.185 + Math.sin(b) * 0.115, zz]; if (z > 0) tri(p1, p2, p3, [0.5, 0.52, 0.54, 5]); else tri(p1, p3, p2, [0.5, 0.52, 0.54, 5]); } }); }); quader(wx + 0.97, 0.36, wz + 0.27, 0.05, 0.07, 0.16, [1, 0.8, 0.4, 3]); quader(wx + 0.97, 0.36, wz - 0.27, 0.05, 0.07, 0.16, [1, 0.8, 0.4, 3]); quader(wx - 0.96, 0.36, wz + 0.30, 0.04, 0.08, 0.13, [0.6, 0.02, 0.02, 5]);
      /* Gestell */
      rohr([[0, 0, 0], [0, 5.72, 0]], 0.055, ST); rohr([[0, 5.45, 0], [0, 5.85, 0]], 0.03, ST); function dachh(r) { r /= 3.55; return 5.45 - 1.62 * r * r - 0.28 * r; } for (i = 0; i < 8; i++) { var a = i * 0.785398, L = []; for (j = 0; j <= 14; j++) { var r = j / 14 * 3.60; L.push([Math.cos(a) * r, dachh(r) - 0.035, Math.sin(a) * r]); } rohr(L, 0.020, ST); rohr([[0, 3.65, 0], [Math.cos(a) * 1.75, dachh(1.75) - 0.05, Math.sin(a) * 1.75]], 0.016, ST); } rohr([[0, 3.55, 0], [0, 3.75, 0]], 0.10, ST);
      /* Hecke und Baum */
      function busch(x, y, z, r) { var N = 9, M = 12; function k(i, j) { var a = i / N * Math.PI, b = j / M * 6.2832, d = r * (0.86 + 0.2 * Math.sin(i * 2.3 + (j % M) * 1.7 + x * 5) * Math.sin(a)); return [x + Math.sin(a) * Math.cos(b) * d, y + Math.cos(a) * d, z + Math.sin(a) * Math.sin(b) * d]; } for (var i = 0; i < N; i++) for (var j = 0; j < M; j++) vier(k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j), [0.13, 0.20, 0.075, 6]); } for (i = 0; i < 9; i++) busch(-2.9 + 0.02 * i, 0.30, -1.5 + i * 0.36, 0.33); busch(4.6, 2.0, -2.2, 1.0); busch(4.1, 1.6, -1.7, 0.7); busch(5.2, 1.6, -2.4, 0.75); rohr([[4.6, 0, -2.2], [4.6, 1.5, -2.2]], 0.10, [0.15, 0.10, 0.07, 1]); return o; }
    if (gl) { try { P.k = G3.prog(gl, VK, FK, ['p', 'n', 'f']); P.d = G3.prog(gl, VD, FD, ['p']); P.g = G3.prog(gl, VG, FG, ['p']); P.r = G3.prog(gl, VR, FR, ['p', 'a']); P.s = G3.prog(gl, VS, FS, ['p']); V.k = G3.netz(gl, modell(), [3, 3, 4]); var da = [], i, j, k, S = 14, Q = 14; for (k = 0; k < 8; k++) for (i = 0; i < S; i++) for (j = 0; j < Q; j++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (q) { da.push(k, (i + q[0]) / S, (j + q[1]) / Q); }); V.d = G3.netz(gl, da, [3]); var qu = [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], re = []; for (i = 0; i < NR * 4; i++) re.push(Math.random()); V.g = G3.netz(gl, qu, [2]); V.r = G3.netz(gl, qu, [2], re, [4]); V.s = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); SH = G3.schatten(gl, 2048); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function male() { if (!gl) return; var s = B.W < 900, as = B.W / B.H, so = G3.norm([-0.35, 1, 0.45]), sm = G3.mul(G3.kiste(7.5, 24), G3.schau([so[0] * 18, so[1] * 18, so[2] * 18], [0, 1, 0])), di = s ? 14.5 : 14.2, z = [0, s ? 2.75 : 2.62, 0], e = [Math.sin(dreh) * di, 4.3, Math.cos(dreh) * di], fo = s ? Math.min(2.9, 3.35 * as) : 3.0, A = G3.mul(G3.linse(fo, as, 1, 60, s ? 0 : -0.40, s ? 0 : 0.06), G3.schau(e, z)), W = { vp: A, sm: sm, au: e, so: so, t: B.t, nur: 0 };
      function kern(p, M, nur) { W.vp = M; W.nur = nur; G3.setze(gl, p, W); gl.uniform1fv(G3.u(gl, p, 'auf[0]') || G3.u(gl, p, 'auf'), AUF); gl.uniform1i(G3.u(gl, p, 'sh'), 0); } function netz(v, m) { gl.bindVertexArray(v); if (m) gl.drawArraysInstanced(gl.TRIANGLES, 0, v.n, m); else gl.drawArrays(gl.TRIANGLES, 0, v.n); }
      gl.bindTexture(gl.TEXTURE_2D, SH.leer); gl.bindFramebuffer(gl.FRAMEBUFFER, SH.fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); kern(P.k, sm, 1); netz(V.k); kern(P.d, sm, 1); netz(V.d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, SH.tx); gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); kern(P.k, A, 0); netz(V.k); kern(P.d, A, 0); netz(V.d); kern(P.g, A, 0); netz(V.g); kern(P.s, A, 0); netz(V.s); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); [1, 0, 2].forEach(function (a) { kern(P.r, A, 0); gl.uniform1f(G3.u(gl, P.r, 'art'), a); netz(V.r, a === 2 ? 130 : NR); }); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
    var K = [].slice.call(box.querySelectorAll('.schirm__felder button')), RAT = ['Die Privathaftpflicht fehlt. Sie kostet wenig und sollte zuerst kommen.', 'Offen ist, wovon Sie leben, wenn Sie nicht mehr arbeiten können.', 'Das Haus selbst ist nicht geschützt. Mieter brauchen das nicht.', 'Möbel und Kleidung sind noch offen. Lohnt sich, wenn der Verlust wehtut.', 'Wer ein Auto fährt, braucht mindestens die Haftpflicht. Kein Auto? Dann passt es.', 'Unfall ist offen. Eine gute Berufsunfähigkeit deckt vieles davon ab.', 'Jetzt fehlt nur noch, was man haben kann, aber nicht muss.', 'Nur die Zähne sind offen. Das ist Geschmackssache.'];
    function lies() { var offen = []; K.forEach(function (k, i) { SOLL[i] = k.getAttribute('aria-pressed') === 'true' ? 1 : 0; if (!SOLL[i]) offen.push(i); }); box.querySelector('[data-satz]').textContent = offen.length ? RAT[offen[0]] : 'Alles zu. Dann prüfen wir, ob Sie zu viel bezahlen.'; box.querySelector('[data-sweiter]').dataset.setze = 'Offen=' + (offen.length ? offen.map(function (i) { return K[i].textContent; }).join(', ') : 'nichts, bitte Beiträge prüfen'); }
    B = G3.buehne(c, { ruhe: function () { AUF.set(SOLL); }, schritt: function (dt) { if (!zug) dreh += (0.42 + Math.sin(B.t * 0.13) * 0.16 - dreh) * (1 - Math.exp(-dt * 0.8)); SOLL.forEach(function (v, i) { AUF[i] += Math.max(-dt * 1.7, Math.min(dt * 1.7, (v - AUF[i]) * 6 * dt + Math.sign(v - AUF[i]) * dt * 0.05)); if (Math.abs(v - AUF[i]) < 0.01) AUF[i] = v; }); }, male: male });
    K.forEach(function (k) { k.addEventListener('click', function () { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); lies(); if (RUHIG) { AUF.set(SOLL); B.neu(); } }); }); c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh]; }); addEventListener('pointermove', function (e) { if (zug) dreh = Math.max(-0.7, Math.min(1.35, zug[1] - (e.clientX - zug[0]) * 0.006)); }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); }); lies(); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  schirm();
})();
