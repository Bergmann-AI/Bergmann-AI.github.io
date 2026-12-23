/* Vorlage "Italiener, Pasta" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Nudeln in 3D.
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
  var ZEITEN = [[12, 21], null, null, [17, 22], [17, 22], [17, 23], [12, 23]];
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

  /* Nudeln als Flaeche aus einem Gitter (U x V), gezeichnet mit WebGL. Jede Form ist eine Formel, alle haben gleich viele Punkte,
     deshalb kann eine in die andere uebergehen. Die Flaeche bekommt eine Aussen- und eine Innenseite, damit sie dick wirkt. */
  function nudel() {
    var box = document.querySelector('[data-nudel]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }), preis = box.querySelector('[data-preis]'), PREIS = {}, PI = Math.PI;
    preis.dataset.preise.split('|').forEach(function (p) { p = p.split('='); PREIS[p[0]] = p[1]; });
    function zeigen(k, b) { box.style.setProperty('--grund', b.dataset.grund); box.style.setProperty('--schrift', b.dataset.schrift); box.querySelectorAll('[data-gericht]').forEach(function (e) { e.hidden = e.dataset.gericht !== k; }); preis.textContent = PREIS[k]; }
    if (!gl) { wahl(box, 'nudel', zeigen); return; }
    var U = 150, V = 168, n = U * V, FORM = {
      rigatoni: function (a, b) { var t = b * 2 * PI, r = 0.82 + 0.032 * Math.cos(t * 22), y = (a - 0.5) * 3.3; return [r * Math.cos(t) + 0.1 * y * y, y, r * Math.sin(t)]; },
      fusilli: function (a, b) { var s = (b - 0.5) * 2, t = a * 2 * PI * 2.6 + 0.55 * s * s; return [0.92 * s * Math.cos(t), (a - 0.5) * 3.9 + 0.22 * Math.abs(s), 0.92 * s * Math.sin(t)]; },
      farfalle: function (a, b) { var x = (a - 0.5) * 2, y = (b - 0.5) * 2, z = Math.abs(((b * 11) % 1) - 0.5) * 2, k = 1 - Math.exp(-x * x * 7), p = Math.exp(-x * x * 16); return [y * (0.34 + 0.86 * k), x * (1.62 + 0.1 * z * Math.abs(x)), 0.36 * p * Math.cos(y * PI * 2.4) + 0.24 * k * Math.sin(x * 2.4) * y + 0.12 * k * y * y]; },
      conchiglie: function (a, b) { var t = (b - 0.5) * 4.7, l = 2 * a - 1, R = 1.22 * Math.pow(Math.max(0, 1 - 0.985 * l * l), 0.62), r = R * (1 - 0.055 * t * t) + 0.045 * Math.cos(t * 11); return [r * Math.sin(t) * 0.96, l * 1.7 * (1 - 0.03 * t * t), -r * Math.cos(t) + 0.22 * l * l]; },
      orecchiette: function (a, b) { var t = b * 2 * PI, r = 0.004 + a * 1.55, w = 1 + 0.05 * Math.sin(3 * t + 1) + 0.035 * Math.sin(5 * t); return [r * w * Math.cos(t), r * w * 0.92 * Math.sin(t), 0.5 * r * r - 0.75 - 0.2 * Math.pow(a, 9) + 0.07 * Math.sin(t * 2 + 0.6) * a]; }
    }, DICK = { rigatoni: 0.13, fusilli: 0.13, farfalle: 0.085, conchiglie: 0.12, orecchiette: 0.24 }, BLICK = { rigatoni: [0.62, 0.5, 0.95], fusilli: [0.25, 0.5, 1.05], farfalle: [0.42, 0.25, 1.35], conchiglie: [0.3, 0.42, 0.9], orecchiette: [-0.5, 0.5, 0.35] }, fertig = {};
    function bauen(k) {
      if (fertig[k]) return fertig[k]; var P = new Float32Array(n * 3), f = FORM[k], d = DICK[k], e = 0.0015, i, j, o = 0;
      for (i = 0; i < U; i++) { var rand = i < 2 || i > U - 3, a = Math.min(1, Math.max(0, (i - 2) / (U - 5))); for (j = 0; j < V; j++) { var v = j / (V - 1) * 2, innen = v > 1, b = innen ? 2 - v : v; b = Math.min(1, Math.max(0, b)); var zu = k === 'rigatoni' || k === 'orecchiette', ende = zu ? Math.min(b, 1 - b) : 1; if (zu) b = b * 1.05 - 0.025; var p = f(a, b), q = f(a + (a > 0.5 ? -e : e), b), r = f(a, b + (b > 0.5 ? -e : e)), sa = a > 0.5 ? -1 : 1, sb = b > 0.5 ? -1 : 1, ux = (q[0] - p[0]) * sa, uy = (q[1] - p[1]) * sa, uz = (q[2] - p[2]) * sa, vx = (r[0] - p[0]) * sb, vy = (r[1] - p[1]) * sb, vz = (r[2] - p[2]) * sb, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1, t = d / 2 * (innen ? -1 : 1) * (i === 0 || i === U - 1 ? 0 : rand ? 0.75 : 1) * (!zu ? Math.min(1, 0.55 + 26 * Math.min(b, 1 - b)) : ende < 0.004 ? 0.35 : ende < 0.016 ? 0.86 : 1) * (k === 'conchiglie' ? Math.min(1, 0.2 + 12 * Math.min(a, 1 - a)) : 1); P[o++] = p[0] + nx / l * t; P[o++] = p[1] + ny / l * t; P[o++] = p[2] + nz / l * t; } }
      return (fertig[k] = P);
    }
    var IDX = new Uint16Array((U - 1) * V * 6), z = 0, i, j; for (i = 0; i < U - 1; i++) for (j = 0; j < V; j++) { var a = i * V + j, b = i * V + (j + 1) % V, d = a + V, e = b + V; IDX[z++] = a; IDX[z++] = d; IDX[z++] = b; IDX[z++] = b; IDX[z++] = d; IDX[z++] = e; }
    function sch(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sch(gl.VERTEX_SHADER, 'attribute vec3 p,q;uniform mat3 R;uniform vec4 S;varying vec3 N,O,W;void main(){vec3 w=R*p;N=R*q;O=p;W=w;float z=6.4-w.z;gl_Position=vec4((w.x*S.x+S.z*z),(w.y*S.y+S.w*z),(z-3.)/8.*2.*z-z,z);}'));
    gl.attachShader(pr, sch(gl.FRAGMENT_SHADER, 'precision highp float;varying vec3 N,O,W;uniform vec3 G;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}float r(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 n=normalize(N);n=normalize(n+.1*(vec3(r(O*34.),r(O*34.+7.),r(O*34.+13.))-.5));vec3 l=normalize(vec3(-.55,.8,.75)),v=normalize(vec3(0.,0.,6.4)-W);float d=clamp(dot(n,l)*.72+.28,0.,1.),b=clamp(dot(n,normalize(vec3(.8,-.3,.35)))*.5+.5,0.,1.),s=pow(max(dot(n,normalize(l+v)),0.),26.)*.2,f=pow(1.-max(dot(n,v),0.),3.);vec3 k=mix(vec3(.93,.68,.24),vec3(1.,.84,.47),r(O*5.)*.6+r(O*22.)*.4);k+=smoothstep(.8,.95,r(O*48.))*.1;vec3 c=k*(d*1.02+.1)+k*vec3(1.,.6,.25)*b*.17+G*f*.4*(1.-d*.5)+s;c=mix(c,c*vec3(.78,.5,.25),(1.-d)*.55);gl_FragColor=vec4(pow(c,vec3(.94)),1.);}')); gl.linkProgram(pr); gl.useProgram(pr);
    var bp = gl.createBuffer(), bn = gl.createBuffer(), bi = gl.createBuffer(), lp = gl.getAttribLocation(pr, 'p'), lq = gl.getAttribLocation(pr, 'q'), uR = gl.getUniformLocation(pr, 'R'), uS = gl.getUniformLocation(pr, 'S'), uG = gl.getUniformLocation(pr, 'G'); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IDX, gl.STATIC_DRAW); gl.enable(gl.DEPTH_TEST);
    var ist = new Float32Array(bauen('rigatoni')), von = ist, nach = ist, nor = new Float32Array(n * 3), m = 1, W, H, art = 'rigatoni', dx = 0, dy = 0, vx = 0, schau = BLICK.rigatoni.slice(), zug = null, an = false, sicht = false, letzt = 0;
    function laden() {
      nor.fill(0); for (var i = 0; i < IDX.length; i += 3) { var a = IDX[i] * 3, b = IDX[i + 1] * 3, c = IDX[i + 2] * 3, ux = ist[b] - ist[a], uy = ist[b + 1] - ist[a + 1], uz = ist[b + 2] - ist[a + 2], wx = ist[c] - ist[a], wy = ist[c + 1] - ist[a + 1], wz = ist[c + 2] - ist[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; nor[a] += x; nor[a + 1] += y; nor[a + 2] += z; nor[b] += x; nor[b + 1] += y; nor[b + 2] += z; nor[c] += x; nor[c + 1] += y; nor[c + 2] += z; }
      var s = 0, k = ((U >> 1) * V + (V >> 2)) * 3; gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, ist, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferData(gl.ARRAY_BUFFER, nor, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 3, gl.FLOAT, false, 0, 0);
    }
    function mass() { var d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); }
    function malen(t) {
      var s = W < 760, a = schau[0] + dx, b = schau[1] + dy, g = schau[2], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g), f = (s ? 1.5 : 1.02) * 6.4 / 2.05 * (s ? W / H * 0.56 : 0.7), R = [cg * ca, cb * sg * ca + sb * sa * 1 - 0, 0, 0, 0, 0, 0, 0, 0];
      /* Rz(g), dann Ry(a), dann Rx(b) */ var r00 = ca * cg, r01 = -ca * sg, r02 = sa, r10 = sg, r11 = cg, r12 = 0, r20 = -sa * cg, r21 = sa * sg, r22 = ca; R = [r00, cb * r10 - sb * r20, sb * r10 + cb * r20, r01, cb * r11 - sb * r21, sb * r11 + cb * r21, r02, cb * r12 - sb * r22, sb * r12 + cb * r22];
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix3fv(uR, false, R); gl.uniform4f(uS, f * H / W, f, s ? 0 : 0.3, s ? 0.06 : 0.05); var k = box.style.getPropertyValue('--grund') || '#c4231a', v = parseInt(k.slice(1), 16); gl.uniform3f(uG, (v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255); gl.drawElements(gl.TRIANGLES, IDX.length, gl.UNSIGNED_SHORT, 0);
    }
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (t - letzt) / 1000), i, e; letzt = t; if (m < 1) { m = Math.min(1, m + dt / 1.1); e = m < 0.5 ? 4 * m * m * m : 1 - Math.pow(2 - 2 * m, 3) / 2; for (i = 0; i < ist.length; i++) ist[i] = von[i] + (nach[i] - von[i]) * e; laden(); } var B = BLICK[art]; for (i = 0; i < 3; i++) schau[i] += (B[i] - schau[i]) * 0.045; if (!zug) { vx += (0.28 - vx) * 0.03; dx += vx * dt; dy += -dy * 0.03; } malen(t); requestAnimationFrame(lauf); }
    mass(); laden(); malen(0); window.addEventListener('resize', function () { mass(); malen(0); });
    wahl(box, 'nudel', function (k, b) { zeigen(k, b); if (k === art) return; art = k; if (RUHIG) { ist.set(bauen(k)); schau = BLICK[k].slice(); laden(); malen(0); return; } von = new Float32Array(ist); nach = bauen(k); m = 0; vx = 3.4; }); if (RUHIG) return;
    c.addEventListener('pointerdown', function (e) { zug = [e.clientX, e.clientY, dx, dy]; }); window.addEventListener('pointermove', function (e) { if (!zug) return; var a = zug[2] + (e.clientX - zug[0]) * 0.009; vx = (a - dx) * 30; dx = a; dy = zug[3] + (e.clientY - zug[1]) * 0.007; }); ['pointerup', 'pointercancel'].forEach(function (k) { window.addEventListener(k, function () { zug = null; vx = Math.max(-6, Math.min(6, vx)); }); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.1 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  nudel();
})();
