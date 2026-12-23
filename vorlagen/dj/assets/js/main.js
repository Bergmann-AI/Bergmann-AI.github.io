/* Vorlage "DJ" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Tanzfläche.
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
  var ZEITEN = [[], [10, 18], [10, 18], [10, 18], [10, 18], [10, 15], []];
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

  /* Tanzflaeche: Bassdrum laesst springen, Klatschen blitzt, Becken zittert, Bass fuellt die Wand. Die Lichtwand zeigt genau das Muster der Knoepfe. */
  function takt() {
    var box = document.querySelector('[data-takt]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), P = {}, V = {}, B, NP = innerWidth < 900 ? 230 : 460, K = [].slice.call(box.querySelectorAll('.takt__raster button')), M = new Float32Array(32), E = [0, 0, 0, 0], bpm = 118, pos = 0, spalte = -1, ener = 0.8, LI = new Float32Array(24), ZI = new Float32Array(24), ton = null;
    var KO = G3.glsl + 'uniform mat4 vp;uniform vec3 au;uniform float t,en;uniform vec4 ev;uniform vec3 lo[8],ld[8];const vec3 DU=vec3(.0030,.0036,.0060);vec3 fb(int i){int k=i%4;return k==0?vec3(1.,.20,.12):k==1?vec3(1.,.58,.16):k==2?vec3(.10,.85,.72):vec3(1.,.93,.82);}vec3 pfutze(vec3 p){vec3 s=vec3(0.);for(int i=0;i<8;i++){vec3 q=p-lo[i];float h=dot(q,ld[i]);float r=length(q-ld[i]*h),w=.10+h*.085;s+=fb(i)*exp(-r*r/(w*w)*1.6)*smoothstep(0.,2.,h);}return s*(.55+.9*ev.x);}vec3 punkte(vec3 p){vec3 d=normalize(p-vec3(0.,5.4,-1.5));float a=atan(d.z,d.x)+t*.22,b=asin(clamp(d.y,-1.,1.));vec2 g=vec2(a*7.*max(cos(b),.15),b*8.);vec2 i=floor(g);float h=hr(i+3.);vec2 f=fract(g)-.5;return vec3(1.,.95,.86)*smoothstep(.17,.09,length(f))*step(.42,h)*.55;}vec3 nebel(vec3 c,vec3 P){float e=length(P-au);return mix(c,DU+vec3(.0045,.0022,.0026)*(1.+2.6*ev.x),1.-exp(-e*.030));}';
    var VM = KO + 'in vec3 p,n;in float te;in vec4 a;out vec3 P,N;out float H;void main(){vec3 q=p,m=n;float ph=a.z;float ar=te>.5?clamp((ev.x*.8+.65*en)*step(.38,fract(ph*7.3))*(.7+.5*fract(ph*3.1)),0.,1.)*2.75+.18:0.;if(te>.5){float s=te<1.5?-1.:1.;vec2 o=vec2(.215*s,1.40);float w=ar*s+sin(t*5.+ph*20.)*.10;vec2 r=q.xy-o;float C=cos(w),S=sin(w);q.xy=o+vec2(r.x*C-r.y*S,r.x*S+r.y*C);m.xy=vec2(m.x*C-m.y*S,m.x*S+m.y*C);}float g=a.w;q*=g;float sp=ev.x*en*(.10+.22*fract(ph*5.7));q.y+=sp;q.x+=sin(t*2.6+ph*30.)*.045*q.y;float dw=(fract(ph*9.1)-.5)*.9;float C=cos(dw),S=sin(dw);q.xz=mat2(C,-S,S,C)*q.xz;m.xz=mat2(C,-S,S,C)*m.xz;q.xz+=a.xy;P=q;N=m;H=ph;gl_Position=vp*vec4(q,1.);}';
    var FM = KO + 'in vec3 P,N;in float H;out vec4 o;void main(){vec3 n=normalize(N),v=normalize(au-P);float f=fract(H*11.3);vec3 k=f<.3?vec3(.10,.11,.13):f<.55?vec3(.55,.54,.52):f<.75?vec3(.16,.045,.035):vec3(.05,.08,.12);if(P.y>1.46)k=mix(vec3(.10,.06,.04),vec3(.30,.20,.12),fract(H*17.));vec3 st=normalize(vec3(-P.x*.4,1.2,-9.5-P.z));vec3 wl=mix(vec3(1.,.24,.14),vec3(1.,.62,.25),fract(H*3.))*(.45+1.1*ev.x+.5*ev.w);float ri=pow(1.-max(dot(n,v),0.),2.2);vec3 c=k*(wl*max(dot(n,st),0.)*.55+pfutze(P)*(.25+.6*max(n.y,0.))+vec3(.012,.014,.020)+vec3(.9)*ev.y*.10)+wl*ri*max(dot(n,st)+.25,0.)*.55+punkte(P)*k*.6;o=vec4(ton(nebel(c,P)),1.);}';
    var VW = KO + 'in vec3 p,n;in float te;out vec3 P,N;flat out float T;void main(){P=p;N=n;T=te;gl_Position=vp*vec4(p,1.);}', FW = KO + 'in vec3 P,N;flat in float T;uniform float mu[32],sp;out vec4 o;void main(){vec3 n=normalize(N),v=normalize(au-P),c=vec3(0.);if(T<.5){float g=ns(P.xz*3.)*.5+ns(P.xz*14.)*.5;c=vec3(.040,.042,.046)*(.8+.4*g)*(pfutze(P)*3.6+vec3(.25,.27,.32)+vec3(1.)*ev.y*.7);c+=punkte(P)*.16;float wz=exp(-pow((P.z+7.)*.32,2.))*exp(-pow(P.x*.18,2.));c+=vec3(1.,.27,.15)*wz*(.05+.14*ev.x+.05*ev.w);}else if(T<1.5){vec2 w=vec2((P.x+5.6)/11.2,(P.y-1.5)/4.6);vec2 g=w*vec2(8.,4.);int i=int(clamp(floor(g.x),0.,7.)),j=3-int(clamp(floor(g.y),0.,3.));vec2 f=abs(fract(g)-.5);float on=mu[j*8+i],ak=step(abs(float(i)-sp),.1);float ka=smoothstep(.45,.42,max(f.x*1.02,f.y*1.02+.0));vec3 fa=fb(j);float en2=j==0?ev.x:j==1?ev.y:j==2?ev.z:ev.w;vec2 px=fract(P.xy*13.);float led=smoothstep(.48,.30,length(px-.5));c=vec3(.006);c+=ka*led*(on*fa*(.42+2.2*en2*ak+.25*ak)+(1.-on)*vec3(.035,.038,.045)*(1.+3.*ak));c*=1.35;}else if(T<2.5){c=vec3(.020,.021,.024)*(pfutze(P)+.6)+.03*pow(1.-max(dot(n,v),0.),3.);}else if(T<3.5){vec2 g=vec2((P.x+1.7)/3.4*24.,(P.y-.95)/1.1);float h=.18+.75*(.5+.5*sin(floor(g.x)*1.7+t*3.))*(.35+.65*ev.w)+.2*ev.x;float z=step(g.y,h)*step(.18,fract(g.x))*step(.25,fract(g.y*9.));c=vec3(.012)+z*mix(vec3(1.,.25,.14),vec3(1.,.72,.25),g.y)*1.1;}else if(T<4.5){float a=atan(n.z,n.x)+t*.22,b=asin(clamp(n.y,-1.,1.));vec2 g=vec2(a*5.5,b*9.);vec2 f=abs(fract(g)-.5);float h=hr(floor(g)+floor(t*6.));c=mix(vec3(.10,.11,.12),vec3(1.2,1.1,1.),step(.72,h)*(.5+.5*ev.x))*smoothstep(.49,.43,max(f.x,f.y))*(.35+.75*h);}else{c=vec3(1.3,1.2,1.05)*(.6+ev.x);}o=vec4(ton(T>.5&&T<1.5||T>3.5?c:nebel(c,P)),1.);}';
    var VB = KO + 'in vec2 p;in float a;out vec2 u;out vec3 P;flat out int I;void main(){int i=int(a+.5);vec3 d=ld[i],m=lo[i]+d*p.y*13.;vec3 s=normalize(cross(d,normalize(au-m)));P=m+s*p.x*(.07+p.y*1.25);u=p;I=i;gl_Position=vp*vec4(P,1.);}', FB = KO + 'in vec2 u;in vec3 P;flat in int I;out vec4 o;void main(){float k=pow(max(1.-u.x*u.x,0.),2.2)*pow(1.-u.y,1.35)*smoothstep(0.,.02,u.y);k*=.55+.75*ns(vec2(P.x*.7+t*.25,P.y*.9-t*.10)+P.z*.5);k*=.20+.42*ev.x+.10*ev.w;o=vec4(fb(I)*k,0.);}';
    var VS = 'in vec2 p;void main(){gl_Position=vec4(p,.99999,1.);}', FS = G3.glsl + 'uniform vec4 ev;out vec4 o;void main(){o=vec4(ton(vec3(.0030,.0036,.0060)+vec3(.0045,.0022,.0026)*(1.+2.6*ev.x)),1.);}';
    function teil(o, a, b, r1, r2, te) { var v = G3.norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = G3.norm(G3.kreuz(v, [0.31, 0.2, 0.9])), w = G3.kreuz(s, v), R = [[-1, 0], [-0.7, 0.72], [0, 1], [1, 1], [1.7, 0.72], [2, 0]], N = 7, i, j; function q(i, j) { var k = R[i], l = k[0] <= 0 ? 0 : k[0] >= 1 ? 1 : k[0], r = r1 + (r2 - r1) * l, x = (k[0] <= 0 ? k[0] : k[0] >= 1 ? k[0] - 1 : 0) * r, g = j / N * 6.2832, e = [0, 1, 2].map(function (m) { return s[m] * Math.cos(g) + w[m] * Math.sin(g); }), n = G3.norm([0, 1, 2].map(function (m) { return e[m] * k[1] + v[m] * (k[0] <= 0 ? k[0] : k[0] >= 1 ? k[0] - 1 : 0); })); return [0, 1, 2].map(function (m) { return a[m] + (b[m] - a[m]) * l + e[m] * k[1] * r + v[m] * x; }).concat(n, te); } for (i = 0; i < 5; i++) for (j = 0; j < N; j++) [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].forEach(function (z) { o.push.apply(o, q(z[0], z[1])); }); }
    function mensch() { var o = []; teil(o, [-0.09, 0.05, 0], [-0.10, 0.80, 0], 0.065, 0.095, 0); teil(o, [0.09, 0.05, 0], [0.10, 0.80, 0], 0.065, 0.095, 0); teil(o, [0, 0.90, 0], [0, 1.32, 0], 0.150, 0.165, 0); teil(o, [0, 1.42, 0], [0, 1.50, 0], 0.055, 0.055, 0); teil(o, [0, 1.60, 0.0], [0, 1.655, 0.01], 0.098, 0.112, 0); [-1, 1].forEach(function (s) { teil(o, [0.215 * s, 1.40, 0], [0.24 * s, 1.12, 0], 0.056, 0.046, s < 0 ? 1 : 2); teil(o, [0.24 * s, 1.12, 0], [0.22 * s, 0.84, 0.05], 0.044, 0.036, s < 0 ? 1 : 2); }); return o; }
    function welt() { var o = []; function q(x, y, z, a, b, d, te) { var W = G3.wuerfel(), i; for (i = 0; i < W.length; i += 6) o.push(x + W[i] * a, y + W[i + 1] * b, z + W[i + 2] * d, W[i + 3], W[i + 4], W[i + 5], te); } q(0, -0.05, 0, 60, 0.1, 40, 0); q(0, 0.45, -8.4, 13, 0.9, 3.6, 2); q(0, 3.8, -10.05, 11.5, 4.9, 0.2, 2); [[-5.6, 1.5], [5.6, 1.5], [5.6, 6.1], [-5.6, 1.5], [5.6, 6.1], [-5.6, 6.1]].forEach(function (k) { o.push(k[0], k[1], -9.93, 0, 0, 1, 1); }); q(0, 1.48, -7.6, 3.5, 1.14, 0.7, 2); [[-1.7, 0.95], [1.7, 0.95], [1.7, 2.05], [-1.7, 0.95], [1.7, 2.05], [-1.7, 2.05]].forEach(function (k) { o.push(k[0], k[1], -7.23, 0, 0, 1, 3); }); [-6.6, 6.6].forEach(function (x) { q(x, 3.2, -7.0, 0.28, 6.4, 0.28, 2); [0, 1].forEach(function (i) { q(x, 1.5 + i * 1.02, -6.9, 1.0, 1.0, 0.8, 2); }); }); q(0, 6.55, -7.0, 13.6, 0.05, 0.05, 2); q(0, 6.25, -7.0, 13.6, 0.05, 0.05, 2); for (var i = 0; i < 40; i++) q(-6.6 + i * 0.338, 6.4, -7.0, 0.035, 0.34, 0.035, 2); for (i = 0; i < 8; i++) { q(-5.95 + i * 1.7, 6.02, -7.0, 0.30, 0.36, 0.30, 2); q(-5.95 + i * 1.7, 5.86, -6.93, 0.2, 0.08, 0.2, 5); } var K2 = 18, L = 28, j; function k(i, j) { var a = i / K2 * Math.PI, b = j / L * 6.2832, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return [n[0] * 0.42, 5.4 + n[1] * 0.42, -1.5 + n[2] * 0.42].concat(n, 4); } for (i = 0; i < K2; i++) for (j = 0; j < L; j++) [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].forEach(function (z) { o.push.apply(o, k(z[0], z[1])); }); q(0, 7.4, -1.5, 0.015, 3.3, 0.015, 2); return o; }
    if (gl) { try { P.m = G3.prog(gl, VM, FM, ['p', 'n', 'te', 'a']); P.w = G3.prog(gl, VW, FW, ['p', 'n', 'te']); P.b = G3.prog(gl, VB, FB, ['p', 'a']); P.s = G3.prog(gl, VS, FS, ['p']); var L = [[0, -8.35, 0.71, 1]], i, s0 = 7; function zu() { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; } var RE = Math.ceil(Math.sqrt(NP / 1.9)); for (i = 0; i < NP; i++) { var ze = Math.floor(i / (NP / RE)), x = ((i % (NP / RE)) / (NP / RE) - 0.5) * 17 + (zu() - 0.5) * 0.9, z = -5.4 + ze / RE * 11.4 + (zu() - 0.5) * 0.5; if (z > 4.6 && Math.abs(x) < 1.6) continue; L.push([x, z, zu(), 0.92 + zu() * 0.16]); } V.m = G3.netz(gl, mensch(), [3, 3, 1], [].concat.apply([], L), [4]); V.w = G3.netz(gl, welt(), [3, 3, 1]); V.b = G3.netz(gl, [-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1], [2], [0, 1, 2, 3, 4, 5, 6, 7], [1]); V.s = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function licht(dt) { var k = Math.floor(pos / 16) % 3; for (var i = 0; i < 8; i++) { var x = -5.95 + i * 1.7, w = B.t * 0.7, zx = k === 0 ? x * 0.4 + Math.sin(w + i * 0.8) * 4 : k === 1 ? -x * 0.9 + Math.cos(w * 1.3) * 2 : (i % 2 ? -1 : 1) * (3 + 3 * Math.sin(w)), zz = k === 0 ? 1 + Math.cos(w * 0.8 + i) * 4 : k === 1 ? 0 : 3 + 2.5 * Math.sin(w * 1.2 + i), d = G3.norm([zx - x, -5.85 + (k === 2 ? 3.2 : 0.5), zz + 7]); [x, 5.85, -6.93].forEach(function (v, j) { LI[i * 3 + j] = v; ZI[i * 3 + j] += (d[j] - ZI[i * 3 + j]) * Math.min(1, dt * 3); }); } }
    function male() { if (!gl) return; var s = B.W < 900, as = B.W / B.H, e = [Math.sin(B.t * 0.09) * 0.9, 3.05 + E[0] * 0.02, 9.6], A = G3.mul(G3.linse(s ? 2.35 : Math.max(2.1, 1.28 * as), as, 0.3, 90, s ? 0 : -0.20, s ? 0.20 : 0.04), G3.schau(e, [0, s ? 2.7 : 2.75, -7])), U = { vp: A, au: e, t: B.t, en: ener, ev: E }; function kern(p) { G3.setze(gl, p, U); gl.uniform3fv(G3.u(gl, p, 'lo[0]'), LI); gl.uniform3fv(G3.u(gl, p, 'ld[0]'), ZI); } gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); kern(P.m); gl.bindVertexArray(V.m); gl.drawArraysInstanced(gl.TRIANGLES, 0, V.m.n, V.m.m); kern(P.w); gl.uniform1fv(G3.u(gl, P.w, 'mu[0]'), M); gl.uniform1f(G3.u(gl, P.w, 'sp'), spalte); gl.bindVertexArray(V.w); gl.drawArrays(gl.TRIANGLES, 0, V.w.n); kern(P.s); gl.bindVertexArray(V.s); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); kern(P.b); gl.bindVertexArray(V.b); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 8); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
    /* Klang: erst nach Klick auf Ton an */
    var TO = box.querySelector('[data-ton]'), BA = [36, 36, 39, 36, 41, 36, 39, 34]; function klang(a, spur, wann, sp) { var x = a.x, g = x.createGain(), o, f; g.connect(a.m); if (spur === 0) { o = x.createOscillator(); o.frequency.setValueAtTime(135, wann); o.frequency.exponentialRampToValueAtTime(44, wann + 0.11); g.gain.setValueAtTime(0.95, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + 0.32); o.connect(g); o.start(wann); o.stop(wann + 0.34); } else if (spur === 3) { o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (BA[sp] - 69) / 12); f = x.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(700, wann); f.frequency.exponentialRampToValueAtTime(140, wann + 0.2); g.gain.setValueAtTime(0.34, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + 0.26); o.connect(f); f.connect(g); o.start(wann); o.stop(wann + 0.28); } else { o = x.createBufferSource(); o.buffer = a.r; f = x.createBiquadFilter(); f.type = spur === 1 ? 'bandpass' : 'highpass'; f.frequency.value = spur === 1 ? 1700 : 7600; f.Q.value = spur === 1 ? 0.9 : 0.5; var l = spur === 1 ? 0.17 : 0.05; g.gain.setValueAtTime(spur === 1 ? 0.55 : 0.20, wann); g.gain.exponentialRampToValueAtTime(0.001, wann + l); o.connect(f); f.connect(g); o.start(wann); o.stop(wann + l + 0.02); } }
    function an() { var X = window.AudioContext || window.webkitAudioContext; if (!X) return; if (!ton) { var x = new X(), k = x.createDynamicsCompressor(), m = x.createGain(), r = x.createBuffer(1, x.sampleRate * 0.4, x.sampleRate), d = r.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; m.gain.value = 0.55; m.connect(k); k.connect(x.destination); ton = { x: x, m: m, r: r, an: false, n: 0 }; } ton.an = !ton.an; if (ton.an) { ton.x.resume(); ton.z = ton.x.currentTime + 0.06; ton.n = Math.ceil(pos); ton.uhr = setInterval(function () { var st = 30 / bpm; while (ton.z < ton.x.currentTime + 0.12) { var sp = ton.n % 8; for (var s = 0; s < 4; s++) if (M[s * 8 + sp]) klang(ton, s, ton.z, sp); ton.folge = [ton.n, ton.z]; ton.n++; ton.z += st; } }, 25); } else { clearInterval(ton.uhr); ton.x.suspend(); } TO.textContent = ton.an ? 'Ton aus' : 'Ton an'; TO.setAttribute('aria-pressed', String(ton.an)); }
    TO.addEventListener('click', an);
    var FE = { hochzeit: { b: 118, m: ['10101010', '00100010', '01010101', '10011010'], s: 'Eröffnungstanz, dann alles, wozu Tante und Trauzeuge gleichzeitig tanzen.', w: 'Hochzeit' }, geburtstag: { b: 126, m: ['10101010', '00100011', '11011101', '10110110'], s: 'Hits aus dem Geburtsjahr. Sagen Sie uns nur, welches.', w: 'Geburtstag' }, firma: { b: 104, m: ['10010010', '00100010', '10101010', '10000100'], s: 'Erst reden, dann tanzen. Das Mikrofon für die Chefin bringen wir mit.', w: 'Firmenfest' } };
    function lies() { var n = 0; K.forEach(function (k) { var a = k.getAttribute('aria-pressed') === 'true' ? 1 : 0; M[k.dataset.s * 8 + +k.dataset.z] = a; if (k.dataset.s === '0') n += a; }); return n; }
    function schlag(sp) { for (var s = 0; s < 4; s++) if (M[s * 8 + sp]) E[s] = 1; K.forEach(function (k) { k.classList.toggle('dran', +k.dataset.z === sp); }); }
    function waehle(k) { var f = FE[k]; bpm = f.b; K.forEach(function (q) { q.setAttribute('aria-pressed', f.m[q.dataset.s][q.dataset.z] === '1' ? 'true' : 'false'); }); lies(); box.querySelector('[data-satz]').textContent = f.b + ' Schläge pro Minute. ' + f.s; box.querySelector('[data-tweiter]').dataset.setze = 'Anlass=' + f.w; }
    B = G3.buehne(c, { ruhe: function () { spalte = 0; E = [0.8, 0.1, 0.4, 0.7]; licht(1); licht(1); }, schritt: function (dt) { if (ton && ton.an && ton.folge) pos = ton.folge[0] - (ton.folge[1] - ton.x.currentTime) / (30 / bpm); else pos += dt * bpm / 30; var sp = ((Math.floor(pos) % 8) + 8) % 8; if (sp !== spalte) { spalte = sp; schlag(sp); } var kn = 0, i; for (i = 0; i < 8; i++) kn += M[i]; ener += ((kn ? 0.55 + 0.1 * Math.min(4, kn) : 0.05) - ener) * Math.min(1, dt * 1.5); E[0] *= Math.exp(-dt * 6.5); E[1] *= Math.exp(-dt * 11); E[2] *= Math.exp(-dt * 14); E[3] *= Math.exp(-dt * 5); licht(dt); }, male: male });
    wahl(box, 'fest', function (k) { waehle(k); B.neu(); }); waehle('hochzeit'); K.forEach(function (k) { k.addEventListener('click', function () { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); lies(); B.neu(); }); }); new IntersectionObserver(function (e) { if (!e[0].isIntersecting && ton && ton.an) an(); }).observe(box); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  takt();
})();
