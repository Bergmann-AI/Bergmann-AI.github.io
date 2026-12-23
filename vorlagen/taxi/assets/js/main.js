/* Vorlage "Taxi und Krankenfahrten" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Nachtfahrt mit Taxameter.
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
  var ZEITEN = [[0, 24], [0, 24], [0, 24], [0, 24], [0, 24], [0, 24], [0, 24]];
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

  /* Nachtfahrt: Strasse, Leitpfosten, Laternen und Gegenverkehr rechnet der Shader, das Ortsschild kommt auf eine zweite Leinwand. */
  function fahrt() {
    var box = document.querySelector('[data-fahrt]');
    if (!box) return;
    var c = box.querySelector('.fahrt__strasse'), o = box.querySelector('.fahrt__schild'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), y = o.getContext('2d'), led = box.querySelector('.uhr__led'), e = led.getContext('2d'), satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-tweiter]'), U = {}, W, H, d, fein = 1, S = 0, v = 0, t = 4, ziel = 'bahnhof', nachts = true, f = 0, laeuft = false, km = 0, sicht = false, an = false, letzt = 0, takt = [], gegen = 160;
    var Z = { bahnhof: ['Lemgo', 14, 17, 'Bahnhof Lemgo'], klinik: ['Detmold', 24, 29, 'Klinikum Detmold'], fest: ['Bösingfeld', 4, 6, 'Schützenfest Bösingfeld'], flug: ['Hannover', 72, 62, 'Flughafen Hannover'] };
    var F = 'precision highp float;uniform vec2 g;uniform float s,t,k,st,gg,hz;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.03)*.28+ns(p*4.1)*.15+ns(p*8.3)*.07;}'
      + 'float cu(float z){return k*z*z*.0011;}float li(float x,float z){float a=x/(2.4+z*.30);return (exp(-a*a)*(1.05*exp(-z/34.)+.55*exp(-z/90.)))*smoothstep(1.2,6.,z);}'
      + 'void main(){float B=max(g.x,g.y*1.15);vec2 p=(gl_FragCoord.xy-vec2(.5*g.x,hz*g.y))/B*1.55;vec3 co;float ky=p.y;'
      + 'vec3 sky=mix(vec3(.055,.075,.105),vec3(.010,.016,.028),smoothstep(0.,.5,ky));sky+=vec3(.30,.17,.07)*exp(-max(ky,0.)*13.)*(.25+.75*st);sky+=vec3(.05,.06,.075)*smoothstep(.45,.75,fb(vec2(p.x*1.6+t*.004,ky*4.+3.)))*smoothstep(.0,.2,ky);vec2 sg=floor(p*150.);float sr=hr(sg);sky+=vec3(.8,.85,1.)*step(.9965,sr)*smoothstep(.06,.3,ky)*(.35+.35*sin(t*2.+sr*90.));'
      + 'float tx=p.x*5.-k*1.9;float bh=.030+.055*fb(vec2(tx*1.1+20.,1.))+.018*ns(vec2(tx*9.,3.));float tr=smoothstep(.004,-.004,ky-bh);sky=mix(sky,vec3(.010,.017,.017),tr);co=sky;'
      + 'if(ky<0.){float z=1.3/(-ky);float x=p.x*z-cu(z)+.0;float w=z+s;float L=li(x-.4,z);float near=1./(1.+z*.012);float as=.72+.5*(ns(vec2(x*26.,w*26.))-.5)*smoothstep(26.,3.,z)+.30*(fb(vec2(x*1.4,w*.35))-.5);vec3 st1=vec3(.125,.128,.132)*as;float fl=smoothstep(.0,.6,abs(abs(x)-.85)-.32);st1*=mix(.84,1.05,fl);float rd=step(-5.35,x)*step(x,1.95);vec3 gr=mix(vec3(.020,.034,.018),vec3(.085,.115,.045),fb(vec2(x*5.,w*3.2))*ns(vec2(x*18.,w*9.)));co=mix(gr,st1,smoothstep(1.95,1.82,x)*smoothstep(-5.35,-5.22,x));float aw=.05+z*.0016;float m1=smoothstep(aw+.03,aw,abs(x-1.62));float m2=smoothstep(aw+.03,aw,abs(x+5.02));float m3=smoothstep(aw+.03,aw,abs(x+1.70))*step(fract(w/12.),.36);float ma=max(max(m1,m2),m3)*(.72+.28*ns(vec2(x*40.,w*20.)));co=mix(co,vec3(.80,.81,.78),ma);vec3 amb=vec3(.10,.13,.17)+vec3(.42,.26,.12)*st;co*=amb+vec3(1.55,1.48,1.32)*L*2.1;co=mix(vec3(.022,.032,.042)+vec3(.10,.06,.025)*st,co,exp(-z*.0085));}'
      + 'for(int i=0;i<9;i++){float f=float(i);float z=(f+1.)*24.-mod(s,24.);if(z>1.5){float oz=1./z;for(int q=0;q<2;q++){float wx=q==0?2.75:-6.1;float sx=(wx+cu(z))*oz,sy=-1.3*oz;vec2 r=(p-vec2(sx,sy))*z;float bo=smoothstep(.075,.055,abs(r.x))*step(0.,r.y)*step(r.y,1.02);float L=li(wx,z);vec3 pc=vec3(.85)*(.10+L*1.9);float sch=step(abs(r.y-.80-r.x*.8),.125);pc=mix(pc,vec3(.02),sch);float re=step(abs(r.y-.80),.075)*step(abs(r.x),.032);pc=mix(pc,vec3(1.,.93,.80)*(.35+3.2*exp(-z/80.)),re);co=mix(co,pc,bo*step(1.5,z));co+=vec3(1.,.86,.62)*.0011*exp(-z/90.)/(dot(p-vec2(sx,sy+.80*oz),p-vec2(sx,sy+.80*oz))*90.+.0025);}}}'
      + 'if(st>.01){for(int i=0;i<7;i++){float f=float(i);float z=(f+1.)*38.-mod(s,38.);if(z>4.){float oz=1./z;float wx=mod(f+floor(s/38.),2.)<1.?3.6:-7.2;vec2 a=vec2((wx+cu(z))*oz,4.9*oz);vec2 r=p-a;float ma=smoothstep(.055,.03,abs(r.x*z))*step(r.y*z,0.)*step(-6.2,r.y*z);co=mix(co,vec3(.05,.045,.04),ma*.9*st);float D=dot(r,r);co+=st*vec3(1.,.62,.26)*(.00075/(D+.000035*(1.+60.*oz))+.10*exp(-D*60.))*exp(-z/150.);}}}'
      + 'if(gg>3.){float oz=1./gg;for(int q=0;q<2;q++){vec2 a=vec2((-3.4+(q==0?-.62:.62)+cu(gg))*oz,-.62*oz);vec2 r=p-a;float D=dot(r,r);co+=vec3(1.,.96,.88)*(.0012/(D+.00005+.012*oz*oz)*min(1.,40.*oz+.25)+.10*exp(-D*40.)*min(1.,16.*oz));co+=vec3(.7,.8,1.)*.010*exp(-abs(r.y)*70.)*exp(-abs(r.x)*4.)*min(1.,30.*oz);}}'
      + 'vec2 q=gl_FragCoord.xy/g;co*=.62+.38*pow(16.*q.x*(1.-q.x)*q.y*(1.-q.y),.28);co=1.-exp(-co*1.75);gl_FragColor=vec4(pow(co,vec3(.86))+(hr(gl_FragCoord.xy+t)-.5)*.018,1.);}';
    function sch(a, q) { var h = gl.createShader(a); gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }
    if (gl) { try { var P = gl.createProgram(); gl.attachShader(P, sch(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sch(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var ort = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(ort); gl.vertexAttribPointer(ort, 2, gl.FLOAT, false, 0, 0); ['g', 's', 't', 'k', 'st', 'gg', 'hz'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } }
    function hz() { return W < 760 ? 0.715 : 0.56; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 760 ? 1.4 : 1, devicePixelRatio || 1, 1600 / Math.max(W, H)) * fein; c.width = W * d; c.height = H * d; o.width = W; o.height = H; }
    function kurve() { return Math.sin(S * 0.0042) * 0.9 + Math.sin(S * 0.0101 + 1) * 0.5; }
    function bild() { if (gl) { gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.g, c.width, c.height); gl.uniform1f(U.s, S % 9120); gl.uniform1f(U.t, t % 600); gl.uniform1f(U.k, kurve()); gl.uniform1f(U.st, stadt()); gl.uniform1f(U.gg, gegen); gl.uniform1f(U.hz, hz()); gl.drawArrays(gl.TRIANGLES, 0, 3); } schild(); }
    function stadt() { return laeuft || f > 0 ? Math.max(0, 1 - f / 0.14) + Math.max(0, Math.min(1, (f - 0.8) / 0.12)) : 1; }
    function schild() { y.clearRect(0, 0, W, H); if (f < 0.55 || f >= 1.0001) return; var z = 4 + (1 - f) * 380, B = Math.max(W, H * 1.15) / 1.55, k = kurve(), sx = W / 2 + (3.9 + k * z * z * 0.0011) / z * B, sy = H * (1 - hz()) - (2.35 - 1.3) / z * B, m = B / z, hell = Math.min(1, 0.25 + 50 / z), b = 1.75 * m, h = 0.95 * m; if (z > 260) return; y.save(); y.globalAlpha = Math.min(1, (260 - z) / 60); y.fillStyle = 'rgba(70,72,74,' + hell + ')'; y.fillRect(sx - b * 0.36, sy, m * 0.07, m * 2.4); y.fillRect(sx + b * 0.32, sy, m * 0.07, m * 2.4); y.fillStyle = 'rgb(' + Math.round(250 * hell) + ',' + Math.round(200 * hell) + ',' + Math.round(20 * hell) + ')'; y.beginPath(); y.roundRect ? y.roundRect(sx - b / 2, sy - h / 2, b, h, m * 0.07) : y.rect(sx - b / 2, sy - h / 2, b, h); y.fill(); y.strokeStyle = '#0c0c0a'; y.lineWidth = Math.max(0.6, m * 0.03); y.beginPath(); y.roundRect ? y.roundRect(sx - b / 2 + m * 0.05, sy - h / 2 + m * 0.05, b - m * 0.1, h - m * 0.1, m * 0.05) : 0; y.stroke(); y.fillStyle = '#0c0c0a'; y.textAlign = 'center'; y.textBaseline = 'middle'; var g = m * 0.36; y.font = '700 ' + g + 'px "Nunito", sans-serif'; var w = y.measureText(Z[ziel][0]).width; if (w > b * 0.84) { g *= b * 0.84 / w; y.font = '700 ' + g + 'px "Nunito", sans-serif'; } y.fillText(Z[ziel][0], sx, sy + m * 0.02); y.restore(); }
    var SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
    function ziffer(n, X, Y, b, h) { var s = 9, l = [[X + s, Y, b - 2 * s, 0], [X, Y + s, 0, h / 2 - 1.5 * s], [X + b, Y + s, 0, h / 2 - 1.5 * s], [X + s, Y + h / 2, b - 2 * s, 0], [X, Y + h / 2 + s * 0.6, 0, h / 2 - 1.5 * s], [X + b, Y + h / 2 + s * 0.6, 0, h / 2 - 1.5 * s], [X + s, Y + h, b - 2 * s, 0]]; l.forEach(function (q, i) { var hell = n !== null && SEG[n][i] === '1'; e.strokeStyle = hell ? '#ff4a24' : 'rgba(255,74,36,.07)'; e.shadowColor = hell ? 'rgba(255,70,30,.8)' : 'transparent'; e.shadowBlur = hell ? 12 : 0; e.beginPath(); e.moveTo(q[0], q[1]); e.lineTo(q[0] + q[2], q[1] + q[3]); e.stroke(); }); e.shadowBlur = 0; }
    function de(z, n) { return z.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }); }
    function anzeige(k) { var p = preis(k), t = ('   ' + Math.floor(p)).slice(-3) + ('0' + Math.round(p * 100) % 100).slice(-2), i; e.setTransform(1, 0, -0.07, 1, 10, 0); e.clearRect(-20, 0, 560, 150); e.lineWidth = 12; e.lineCap = 'round'; for (i = 0; i < 5; i++) ziffer(t[i] === ' ' ? null : +t[i], 14 + i * 100 + (i > 2 ? 16 : 0), 14, 62, 118); e.fillStyle = '#ff4a24'; e.shadowColor = 'rgba(255,70,30,.8)'; e.shadowBlur = 10; e.beginPath(); e.arc(302, 134, 8, 0, 7); e.fill(); e.shadowBlur = 0; box.querySelector('[data-km]').textContent = de(k, 1) + ' km'; }
    function preis(k) { return Math.round((9.7 + Math.max(0, k - 2) * (nachts ? 3.05 : 2.75)) * 10) / 10; }
    function ende() { var z = Z[ziel], p = Math.round(preis(z[1])); satz.innerHTML = '<b>Rund ' + p + ' €</b>' + (ziel === 'flug' ? '<span>nach Taxameter.</span> Fragen Sie nach dem Festpreis, der ist meist günstiger.' : '<span>für ' + z[1] + ' km, etwa ' + z[2] + ' Minuten.</span> Warten an Ampeln kommt dazu.'); }
    function los() { var z = Z[ziel]; box.querySelector('[data-tarif]').textContent = nachts ? 'Tarif 2' : 'Tarif 1'; weiter.dataset.setze = 'Ziel=' + z[3] + '|Fahrt=' + (ziel === 'flug' ? 'Flughafen' : 'Normale Fahrt'); if (RUHIG) { f = 0.93; km = z[1]; S = 500; gegen = 46; anzeige(km); ende(); bild(); return; } satz.textContent = 'Unterwegs nach ' + z[0] + ' …'; f = 0; km = 0; laeuft = true; }
    wahl(box.querySelector('[data-wahl=ziel]'), 'ziel', function (k) { ziel = k; los(); }); wahl(box.querySelector('[data-wahl=zeit]'), 'zeit', function (k) { nachts = k === 'nacht'; los(); });
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; var soll = laeuft ? (f < 0.9 ? 34 : 34 * Math.max(0.12, (1 - f) / 0.1)) : 0; v += (soll - v) * Math.min(1, dt * (laeuft ? 1.1 : 2.4)); S += v * dt; gegen -= (v + 24) * dt; if (gegen < 2) gegen = 190 + Math.random() * 260; if (laeuft) { f = Math.min(1, f + v * dt / 270); km = Z[ziel][1] * f; anzeige(km); if (f >= 1) { laeuft = false; ende(); } } bild(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.42) { fein *= 0.8; mass(); bild(); } } requestAnimationFrame(lauf); }
    mass(); anzeige(0); if (RUHIG) los(); bild(); weiter.dataset.setze = 'Ziel=' + Z[ziel][3]; var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); bild(); } }); if (RUHIG) return; var erst = true;
    new IntersectionObserver(function (q) { sicht = q[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); if (erst && q[0].intersectionRatio > 0.05) { erst = false; setTimeout(los, 500); } } }, { threshold: 0.15 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  fahrt();
})();
