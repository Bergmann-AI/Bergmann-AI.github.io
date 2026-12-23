/* Vorlage "Schornsteinfeger" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Haus im Schnitt.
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
  var ZEITEN = [[], [7, 16], [7, 16], [7, 16], [7, 16], [7, 13], []];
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

  /* Haus im Schnitt: Rauch, Russ und Buerste haengen an Holz und Wochen. Rauch sind weiche Kugeln, die in der Reihenfolge der Tiefe gemischt werden. */
  function haus() {
    var box = document.querySelector('[data-haus]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), P = {}, V = {}, S, B, r = box.querySelector('#wochen'), nass = 0, nz = 0, ru = 0.6, buerste = -1, kehrt = 0, NR = 150, RA = [], i, FL = 0;
    var KO = G3.glsl + 'uniform vec3 au,so,la;uniform float t,nz,ru,by,fl;const vec3 SK=vec3(.30,.40,.52);vec3 himmel(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.50,.52,.53),vec3(.115,.185,.300),pow(h,.55));c+=vec3(.34,.24,.13)*pow(max(dot(d,so),0.),6.);return c;}';
    var VW = KO + 'uniform mat4 vp,lp;in vec3 p,n;in float te;out vec3 P,N;out vec4 L;flat out float T;void main(){vec3 q=p;if(te>18.5){q.y+=by;float a=t*3.*step(-90.,by);if(te>19.5){float C=cos(a),S=sin(a);vec2 o=vec2(1.95,-1.2);q.xz=o+mat2(C,-S,S,C)*(q.xz-o);}}P=q;N=n;T=te;L=lp*vec4(q,1.);gl_Position=vp*vec4(q,1.);}';
    var FW = KO + 'uniform sampler2DShadow sm;in vec3 P,N;in vec4 L;flat in float T;out vec4 o;float sch(){vec3 q=L.xyz/L.w*.5+.5;if(q.z>1.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float s=0.,d=1./2048.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)s+=texture(sm,vec3(q.xy+vec2(x,y)*d*1.5,q.z-.0020));return s/9.;}vec2 zie(vec2 u,vec2 g,float v){vec2 q=u/g;q.x+=.5*mod(floor(q.y),2.)*v;vec2 f=abs(fract(q)-.5)*g;float k=min(g.x*.5-f.x,g.y*.5-f.y);return vec2(k,hr(floor(q)+7.));}'
      + 'void main(){vec3 n=normalize(N),v=normalize(au-P);vec3 a=vec3(.5),e=vec3(0.);float gl2=0.;int k=int(T+.5);if(k>18)k=12;vec2 u=abs(n.y)>.7?P.xz:abs(n.x)>.7?P.zy:P.xy;if(k==0){float g=ns(P.xz*1.4)*.5+ns(P.xz*9.)*.3+ns(P.xz*40.)*.2;a=mix(vec3(.060,.090,.028),vec3(.130,.150,.060),g);}else if(k==1){float g=ns(u*3.)*.5+ns(u*26.)*.5;a=vec3(.52,.50,.45)*(.84+.24*g);if(P.y<.45)a=mix(vec3(.20,.20,.20),vec3(.30,.30,.29),g);}else if(k==2){vec2 z=zie(u,vec2(.44,.16),1.);a=mix(vec3(.30,.090,.050),vec3(.42,.155,.085),z.y)*(.8+.3*ns(u*30.));a=mix(vec3(.38,.36,.33),a,smoothstep(.008,.016,z.x));}else if(k==3){float l=length(vec2(P.x-0.,0.));vec2 w=vec2(P.z,(6.9-P.y)*1.41);vec2 q=w/vec2(.30,.34);q.x+=0.;float ro=floor(q.y),wx=fract(q.x)*2.-1.;float run=fract(q.y);a=mix(vec3(.070,.066,.068),vec3(.120,.112,.112),hr(vec2(floor(q.x),ro)))*(.72+.45*run)*(.80+.34*(1.-wx*wx));a*=1.-.55*smoothstep(.10,.0,run);n=normalize(n+vec3(0.,0.,wx*.42));float mo=smoothstep(.55,.75,ns(w*1.6)*.6+ns(w*7.)*.4);a=mix(a,vec3(.075,.090,.038),mo*.55);}else if(k==4){float br=floor(P.x/.17);float w=ns(vec2(br*5.+P.x*3.,P.z*2.)*vec2(1.,1.4))*.6+ns(vec2(P.x*30.+br,P.z*3.))*.4;a=mix(vec3(.25,.145,.070),vec3(.40,.255,.130),w)*(.82+.3*hr(vec2(br,2.)));a*=1.-.5*smoothstep(.47,.49,abs(fract(P.x/.17)-.5));}else if(k==5){a=vec3(.64,.62,.57)*(.95+.08*ns(u*20.));}else if(k==6){float g=ns(vec2(P.x*3.+P.z*3.,P.y*24.+P.z*1.));a=mix(vec3(.30,.19,.10),vec3(.46,.31,.17),g);}else if(k==7){a=vec3(.030,.031,.034);gl2=.5;}else if(k==8){float x=P.x*1.;float zu=clamp((P.y-.7)/7.,0.,1.);float g=ns(vec2(atan(P.z+1.2,P.x-1.95)*4.,P.y*5.))*.6+ns(vec2(atan(P.z+1.2,P.x-1.95)*11.,P.y*17.))*.4;float s=clamp(ru,0.,1.);float unten=smoothstep(by-.25,by+.05,P.y+.0);float se=by<-90.?s:mix(s,0.,step(by,P.y)*.95);a=mix(vec3(.52,.33,.20),vec3(.62,.42,.27),g);a=mix(a,vec3(.018,.016,.015),smoothstep(0.,.55,se*1.25-.45*g+.05*zu)*step(.01,se));float glz=smoothstep(.55,.8,g)*nz*se;a=mix(a,vec3(.10,.050,.012),glz*.8);gl2=glz*1.2;}else if(k==9){float g=ns(u*7.)*.5+ns(u*22.)*.5;a=vec3(.32,.30,.27)*(.9+.2*g);}else if(k==10){float f=ns(P.xy*vec2(9.,5.)-vec2(0.,t*2.2))*.6+ns(P.xy*vec2(21.,11.)-vec2(0.,t*4.1))*.4;float h=clamp((P.y-.95)/.62,0.,1.);float m=smoothstep(h*.95-.12,h*.95+.28,f+.16-nz*.22);e=mix(vec3(.10,.018,.004),mix(vec3(2.6,.62,.08),vec3(2.9,1.7,.55),smoothstep(.5,.0,h)),m)*(1.-.42*nz);a=vec3(.01);}else if(k==11){a=vec3(.40,.41,.42);gl2=.6;}else if(k==12){a=vec3(.055,.056,.060);gl2=.35;}else if(k==13){a=mix(vec3(.16,.095,.05),vec3(.44,.31,.18),ns(P.xy*24.));if(abs(n.z)>.7){float ri=length(fract(P.xy*vec2(5.5,5.5))-.5);a=mix(vec3(.55,.40,.24),vec3(.36,.24,.13),smoothstep(.1,.42,ri));}a*=1.-.35*nz;}else if(k==14){a=vec3(.095,.120,.150);a*=.85+.3*ns(u*50.);}else if(k==15){a=vec3(.70,.68,.63);}else if(k==16){vec3 h=reflect(-v,n);a=vec3(.05,.06,.07);e=himmel(h)*.35;gl2=.8;}else if(k==17){a=vec3(.42,.10,.05)*(.85+.3*ns(P.xz*8.))*mix(1.,.75,step(.5,fract(P.x*1.7))*.0);}else if(k==18){a=vec3(.045,.075,.035)*(.6+.9*ns(P.xy*9.+P.z*7.));}'
      + 'float s=sch(),li=max(dot(n,so),0.);bool innen=abs(P.x)<3.05&&P.z<.02&&P.z>-3.25&&P.y<6.5;vec3 am=mix(vec3(.20,.18,.15),SK*1.05,n.y*.5+.5);if(innen)am=vec3(.40,.34,.27)*(.58+.18*n.y)+vec3(.14,.17,.20)*max(n.z,0.);vec3 c=a*(vec3(2.35,1.95,1.45)*li*s+am);vec3 fo=vec3(1.05,1.25,-1.0)-P;float fd=length(fo);if(innen&&k!=8)c+=a*vec3(1.9,.70,.16)*fl*(1.-.35*nz)*max(dot(n,fo/fd)*.6+.4,0.)/(1.+fd*fd*1.5)*step(P.y,3.05);vec3 hv=normalize(so+v);c+=gl2*vec3(1.1,1.0,.85)*pow(max(dot(n,hv),0.),50.)*s;float fr=pow(1.-max(dot(n,v),0.),4.);c+=gl2*himmel(reflect(-v,n))*(.05+.35*fr);c+=e;float d=length(au-P);c=mix(c,vec3(.50,.52,.53),smoothstep(26.,80.,d)*.9);o=vec4(ton(c*.92),1.);}';
    var VS = 'in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.99999,1.);}', FS = KO + 'uniform vec3 rx,ry,rz;in vec2 u;out vec4 o;void main(){vec3 d=normalize(rz+rx*u.x+ry*u.y);vec3 c=himmel(d);vec2 q=d.xz/max(d.y+.10,.05);float w=ns(q*.8+t*.006)*.5+ns(q*2.1+t*.01)*.3+ns(q*5.3)*.2;c=mix(c,vec3(.68,.66,.62),smoothstep(.45,.85,w)*.55*smoothstep(-.02,.18,d.y));float hu=.055+.030*ns(vec2(d.x*5./max(-d.z,.2),1.))+.014*ns(vec2(d.x*30./max(-d.z,.2),4.));c=mix(c,mix(vec3(.17,.21,.21),vec3(.30,.34,.34),.4),smoothstep(hu+.004,hu-.004,d.y));o=vec4(ton(c*.92),1.);}';
    var VR = KO + 'uniform mat4 vp;uniform vec3 rx,ry;in vec2 p;in vec4 a;in vec3 b;out vec2 u;out vec3 K;out vec3 P;void main(){u=p;K=b;P=a.xyz+(normalize(rx)*p.x+normalize(ry)*p.y)*a.w;gl_Position=vp*vec4(P,1.);}', FR = KO + 'in vec2 u;in vec3 K,P;out vec4 o;void main(){float r=length(u);float n=ns(u*1.7+K.y*31.)*.6+ns(u*4.3+K.y*17.-t*.25)*.4;float d=smoothstep(1.,.15,r+(n-.5)*.75);vec3 m=normalize(vec3(u.x,u.y,sqrt(max(.04,1.-r*r))));float li=.5+.5*dot(normalize(vec3(.55,.62,.45)),m);vec3 f=mix(vec3(.62,.64,.67),vec3(.235,.225,.215),K.z);vec3 c=f*(.42+.85*li*(.6+.6*n));float al=d*K.x;o=vec4(ton(c)*al,al);}';
    function bau() { var o = [], W = G3.wuerfel(); function q(x, y, z, a, b, d, te, dr) { var C = Math.cos(dr || 0), S = Math.sin(dr || 0); for (var i = 0; i < W.length; i += 6) { var X = W[i] * a, Y = W[i + 1] * b; o.push(x + X * C - Y * S, y + X * S + Y * C, z + W[i + 2] * d, W[i + 3] * C - W[i + 4] * S, W[i + 3] * S + W[i + 4] * C, W[i + 5], te); } } function rohr(x, z, y0, y1, r, te, a0, a1, inn) { var N = 30, k; for (k = 0; k < N; k++) { var a = a0 + (a1 - a0) * k / N, b = a0 + (a1 - a0) * (k + 1) / N, f = inn ? -1 : 1, A = [x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a) * f, Math.sin(a) * f], D = [x + Math.cos(b) * r, z + Math.sin(b) * r, Math.cos(b) * f, Math.sin(b) * f]; [[A, y0], [D, y0], [D, y1], [A, y0], [D, y1], [A, y1]].forEach(function (m) { o.push(m[0][0], m[1], m[0][1], m[0][2], 0, m[0][3], te); }); } }
      q(0, -0.05, 0, 160, 0.1, 160, 0);
      /* Waende: hinten, links, rechts, Boden, Decke, Giebel im Schnitt */
      q(0, 2.05, -3.4, 6.7, 4.1, 0.3, 1); q(0, 1.6, -3.24, 6.1, 2.9, 0.02, 5); q(0, 3.75, -3.24, 6.1, 1.0, 0.02, 5); q(-3.2, 2.05, -1.7, 0.3, 4.1, 3.4, 1); q(3.2, 2.05, -1.7, 0.3, 4.1, 3.4, 1); q(-3.04, 2.05, -1.65, 0.02, 4.1, 3.2, 5); q(3.04, 2.05, -1.65, 0.02, 4.1, 3.2, 5);
      q(0, 0.10, -1.65, 6.1, 0.2, 3.3, 4); q(0, 3.12, -1.65, 6.1, 0.22, 3.3, 6); q(0, 3.24, -1.65, 6.1, 0.03, 3.28, 4); q(0, 2.99, -1.65, 6.1, 0.03, 3.28, 5);
      /* Dach: zwei Platten, First bei y 6.9, 45 Grad flacher */
      var L = 4.55, w = 0.72, hx = Math.cos(w) * L / 2, hy = Math.sin(w) * L / 2; q(-hx, 7.0 - hy, -1.72, L, 0.16, 3.9, 3, w); q(hx, 7.0 - hy, -1.72, L, 0.16, 3.9, 3, -w); q(-hx, 6.84 - hy, -1.72, L, 0.12, 3.8, 6, w); q(hx, 6.84 - hy, -1.72, L, 0.12, 3.8, 6, -w); q(0, 7.06, -1.72, 0.26, 0.16, 3.94, 3, 0.785); for (i = 0; i < 4; i++) { var z = -0.12 - i * 1.02; q(-hx * 0.94, 6.66 - hy, z, L * 0.93, 0.2, 0.12, 6, w); q(hx * 0.94, 6.66 - hy, z, L * 0.93, 0.2, 0.12, 6, -w); q(0, 5.35, z, 3.3, 0.14, 0.1, 6); }
      var G = [[-3.05, 4.1], [3.05, 4.1], [0, 6.72]]; G.forEach(function (g) { o.push(g[0], g[1], -3.24, 0, 0, 1, 5); }); G.slice().reverse().forEach(function (g) { o.push(g[0], g[1], -3.5, 0, 0, -1, 1); });
      /* Schornstein: Ziegelmantel vorn offen, Rohr innen halb */
      var X = 1.95, Z = -1.2; q(X - 0.40, 4.35, Z, 0.16, 8.3, 0.96, 2); q(X + 0.40, 4.35, Z, 0.16, 8.3, 0.96, 2); q(X, 4.35, Z - 0.40, 0.96, 8.3, 0.16, 2); q(X, 0.55, Z + 0.40, 0.96, 0.7, 0.16, 2); rohr(X, Z, 0.75, 8.5, 0.29, 8, Math.PI, 2 * Math.PI, true); rohr(X, Z, 0.75, 8.5, 0.335, 9, Math.PI, 2 * Math.PI, false); q(X - 0.312, 4.62, Z, 0.045, 7.75, 0.02, 9); q(X + 0.312, 4.62, Z, 0.045, 7.75, 0.02, 9); q(X, 7.90, Z + 0.40, 0.96, 1.2, 0.16, 2); q(X - 0.46, 8.55, Z, 0.26, 0.12, 1.2, 9); q(X + 0.46, 8.55, Z, 0.26, 0.12, 1.2, 9); q(X, 8.55, Z - 0.46, 1.2, 0.12, 0.26, 9); q(X, 8.55, Z + 0.46, 1.2, 0.12, 0.26, 9); rohr(X, Z, 8.5, 8.92, 0.30, 17, 0, 6.2832, false); rohr(X, Z, 8.5, 8.92, 0.25, 7, 0, 6.2832, true);
      /* Ofen mit Rohr */
      q(0.65, 0.26, -1.15, 1.35, 0.05, 1.3, 16); q(0.65, 0.43, -1.2, 0.86, 0.32, 0.66, 7); q(0.65, 0.76, -1.2, 0.86, 0.06, 0.66, 7); q(0.65, 1.68, -1.2, 0.92, 0.07, 0.72, 7); q(0.25, 1.22, -1.2, 0.06, 0.9, 0.66, 7); q(1.05, 1.22, -1.2, 0.06, 0.9, 0.66, 7); q(0.65, 1.22, -1.5, 0.86, 0.9, 0.06, 7); q(0.65, 0.85, -0.89, 0.86, 0.12, 0.05, 7); q(0.65, 1.62, -0.89, 0.86, 0.1, 0.05, 7); [[0.28, 0.9], [1.02, 0.9], [1.02, 1.58], [0.28, 0.9], [1.02, 1.58], [0.28, 1.58]].forEach(function (g) { o.push(g[0], g[1], -0.98, 0, 0, 1, 10); }); q(0.55, 0.93, -0.96, 0.5, 0.09, 0.1, 13, 0.1); q(0.76, 0.96, -0.955, 0.42, 0.08, 0.1, 13, -0.24); rohr(0.65, -1.2, 1.7, 2.35, 0.10, 7, 0, 6.2832, false); q(1.10, 2.35, -1.2, 1.1, 0.2, 0.2, 7);
      /* Wohnzimmer */
      q(-1.75, 0.50, -2.35, 1.9, 0.34, 0.85, 14); q(-1.75, 0.92, -2.72, 1.9, 0.62, 0.2, 14); q(-2.62, 0.68, -2.35, 0.2, 0.56, 0.9, 14); q(-0.88, 0.68, -2.35, 0.2, 0.56, 0.9, 14); q(-1.6, 0.22, -1.2, 2.3, 0.02, 1.4, 17); q(-1.6, 0.52, -1.15, 1.0, 0.05, 0.5, 6); [[-2, -1.3], [-1.2, -1.3], [-2, -1.0], [-1.2, -1.0]].forEach(function (g) { q(g[0], 0.36, g[1], 0.05, 0.3, 0.05, 6); }); q(-1.75, 2.0, -3.21, 1.2, 0.8, 0.03, 15); q(-1.75, 2.0, -3.19, 1.08, 0.68, 0.03, 14); for (i = 0; i < 4; i++) for (var j = 0; j < 4 - (i % 2); j++) q(-0.28 + j * 0.15 + (i % 2) * 0.075, 0.28 + i * 0.135, -2.9, 0.135, 0.125, 0.45, 13, (i * 3 + j) * 0.5);
      q(-1.7, 3.6, -2.5, 0.7, 0.62, 0.6, 6); q(-0.85, 3.5, -2.6, 0.6, 0.45, 0.5, 9); q(-1.65, 4.05, -2.5, 0.5, 0.3, 0.45, 9); q(0.4, 3.55, -2.7, 1.0, 0.5, 0.45, 14);
      /* Hecke und Baeume grob */
      for (i = 0; i < 26; i++) q(-26 + i * 2.1, 0.5 + (i * 7 % 5) * 0.09, -11 - (i % 3) * 0.3, 2.4, 1.2 + (i * 7 % 5) * 0.18, 1.3, 18);
      /* Buerste: 11 fahren mit, 12 drehen sich */
      q(X, 6.5, Z + 0.02, 0.022, 13, 0.022, 19); for (i = 0; i < 26; i++) { var a = i / 26 * 6.2832, C = Math.cos(a), D = Math.sin(a), e = 0.28, y = (i % 3 - 1) * 0.07; [[0, 0.012], [e, 0.02], [e, -0.02], [0, 0.012], [e, -0.02], [0, -0.012]].forEach(function (g) { o.push(X + C * g[0], y + g[1], Z + D * g[0], 0, 0.7, 0.7, 20); }); } q(X, -0.14, Z, 0.10, 0.12, 0.10, 20); return o; }
    if (gl) { try { P.w = G3.prog(gl, VW, FW, ['p', 'n', 'te']); P.s = G3.prog(gl, VS, FS, ['p']); P.r = G3.prog(gl, VR, FR, ['p', 'a', 'b']); P.t = G3.prog(gl, 'uniform mat4 lp;uniform float by;in vec3 p,n;in float te;void main(){vec3 q=p;if(te>18.5)q.y+=by;gl_Position=lp*vec4(q,1.);}', 'out vec4 o;void main(){o=vec4(1.);}', ['p', 'n', 'te']); V.w = G3.netz(gl, bau(), [3, 3, 1]); V.s = G3.netz(gl, [-1, -1, 3, -1, -1, 3], [2]); V.r = G3.netz(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [2], new Float32Array(NR * 7), [4, 3], true); S = G3.schatten(gl, 2048); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    for (i = 0; i < NR; i++) RA.push({ l: i / NR, h: (i * 0.618) % 1, k: (i * 0.377) % 1 });
    function satz() { var w = +r.value, n = nass, s = box.querySelector('[data-satz]'), v = w * (n ? 1.7 : 0.75); r.style.setProperty('--voll', w / 30 * 100 + '%'); box.querySelector('[data-w]').textContent = w === 0 ? 'gerade eben' : w === 1 ? '1 Woche' : w + ' Wochen'; s.textContent = v < 3 ? 'Frei. Der Rauch zieht glatt durch, der Ofen braucht weniger Holz.' : v < 16 ? 'Ein dünner Belag. Das ist normal und kein Grund zur Sorge.' : v < 30 ? 'Die Schicht wird dick. Jetzt zieht der Ofen schlechter.' : 'So entsteht Glanzruß. Er kann im Schornstein Feuer fangen.'; if (n && v >= 3) s.textContent += ' Feuchtes Holz qualmt und rußt viel mehr.'; }
    function ziel() { return Math.min(1, r.value / 30 * (nass ? 1.25 : 0.55)); }
    function lage() { var a = new Float32Array(NR * 7), L = RA.map(function (q) { var y, x, z, g, al, e; if (q.l < 0.42) { e = q.l / 0.42; y = 2.4 + e * 6.5; x = 1.95 + Math.sin(e * 14 + q.k * 6) * 0.06; z = -1.2 + (q.h - 0.5) * 0.1; g = 0.14 + q.h * 0.06; al = 0.30 + 0.45 * nz; } else { e = (q.l - 0.42) / 0.58; y = 8.9 + 3.6 * Math.pow(e, 0.8) + Math.sin(e * 5 + q.k * 6) * 0.12 * e; x = 1.95 + 5.2 * Math.pow(e, 1.55) + (q.h - 0.5) * 0.5 * e; z = -1.2 - 1.2 * e + (q.k - 0.5) * 0.7 * e; g = 0.26 + e * (0.7 + 0.85 * nz) * (0.7 + 0.6 * q.h); al = (0.13 + 0.50 * nz) * Math.pow(1 - e, 1.15) * Math.min(1, e * 9 + 0.35); } return [x, y, z, g, al * (kehrt > 0 ? 0.15 : 1), q.k, nz]; }); L.sort(function (m, n) { return m[2] - n[2]; }); L.forEach(function (m, i) { a.set(m, i * 7); }); return a; }
    function male() { if (!gl) return; var s = B.W < 900, as = B.W / B.H, au = s ? [3.2, 5.6, 17.0] : [5.2, 5.9, 15.8], zi = s ? [0.9, 5.3, -1.6] : [0.7, 5.05, -1.6], fo = s ? Math.min(2.7, 2.75 * as) : 2.42, sx = s ? 0 : -0.40, VI = G3.schau(au, zi), PR = G3.linse(fo, as, 0.5, 200, sx, 0), A = G3.mul(PR, VI), so = G3.norm([0.62, 0.62, 0.72]), LV = G3.schau([so[0] * 26, 4 + so[1] * 26, so[2] * 26 - 1.6], [0, 4, -1.6]), LP = G3.mul(G3.kiste(7.5, 60), LV), f = G3.norm([zi[0] - au[0], zi[1] - au[1], zi[2] - au[2]]), rx = G3.norm(G3.kreuz(f, [0, 1, 0])), ry = G3.kreuz(rx, f), U = { au: au, so: so, t: B.t, nz: nz, ru: ru, by: kehrt > 0 ? buerste : -99, fl: FL }; gl.bindFramebuffer(gl.FRAMEBUFFER, S.fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); G3.setze(gl, P.t, { lp: LP, by: U.by }); gl.bindVertexArray(V.w); gl.drawArrays(gl.TRIANGLES, 0, V.w.n); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); G3.setze(gl, P.w, U); G3.setze(gl, P.w, { vp: A, lp: LP }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tx); gl.uniform1i(G3.u(gl, P.w, 'sm'), 0); gl.bindVertexArray(V.w); gl.drawArrays(gl.TRIANGLES, 0, V.w.n); G3.setze(gl, P.s, U); G3.setze(gl, P.s, { rx: rx.map(function (v) { return v * as / fo; }), ry: ry.map(function (v) { return v / fo; }), rz: f.map(function (v, i) { return v + rx[i] * sx * as / fo; }) }); gl.bindVertexArray(V.s); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); G3.setze(gl, P.r, U); G3.setze(gl, P.r, { vp: A, rx: rx, ry: ry }); gl.bindVertexArray(V.r); gl.bindBuffer(gl.ARRAY_BUFFER, V.r.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lage()); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, NR); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
    var KB = box.querySelector('[data-kehr]'); function fertig() { kehrt = 0; r.value = 0; ru = 0; satz(); KB.disabled = false; KB.textContent = 'Jetzt kehren'; box.querySelector('[data-satz]').textContent = 'Sauber. Der Ruß geht mit uns nach Hause, der Zug stimmt wieder.'; }
    B = G3.buehne(c, { ruhe: function () { nz = nass; ru = ziel(); FL = 1; }, schritt: function (dt) { nz += (nass - nz) * Math.min(1, dt * 1.6); FL = 0.9 + 0.12 * Math.sin(B.t * 11) + 0.08 * Math.sin(B.t * 23.7); if (kehrt > 0) { kehrt += dt; var k = kehrt / 4.2, e = k < 0.62 ? k / 0.62 : 1 - (k - 0.62) / 0.38; buerste = 9.6 - 8.2 * (e - Math.sin(e * 25) * 0.018); if (k >= 1) fertig(); } else ru += (ziel() - ru) * Math.min(1, dt * 3); RA.forEach(function (q) { q.l = (q.l + dt * (kehrt > 0 ? 0.02 : 0.115 - 0.035 * ru)) % 1; }); }, male: male });
    wahl(box, 'holz', function (k) { nass = k === 'feucht' ? 1 : 0; satz(); B.neu(); }); r.addEventListener('input', function () { satz(); B.neu(); }); KB.addEventListener('click', function () { if (RUHIG) { fertig(); B.neu(); return; } if (kehrt > 0) return; kehrt = 0.001; KB.disabled = true; KB.textContent = 'Bürste läuft'; }); nass = 1; satz(); B.los();
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  haus();
})();
