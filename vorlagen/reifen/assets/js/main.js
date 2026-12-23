/* Vorlage "Reifenservice" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Bremsweg nach Profiltiefe.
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
  var ZEITEN = [null, [8, 18], [8, 18], [8, 18], [8, 18], [8, 18], [9, 13]];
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

  var RUHIG = navigator.webdriver || /[?&]statisch/.test(location.search) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Bremsprobe: Der Reifen wird im Fragment-Shader berechnet (Strahl gegen Zylinder, dann in kleinen Schritten in das Profil hinein),
     deshalb verschwinden die Rillen wirklich, wenn der Regler sinkt. Bremsweg nach Messwerten: 42 m bei 8 mm, 61 m bei 1,6 mm. */
  function probe() {
    var box = document.querySelector('[data-probe]');
    if (!box) return;
    var c = box.querySelector('.probe__rad'), gc = box.querySelector('.probe__gischt'), G = gc.getContext('2d'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), r = box.querySelector('#mm'), weiter = box.querySelector('[data-pweiter]'), knopf = box.querySelector('[data-brems]'), W, H, U = {}, mm = 3, zeigmm = 3, weg = 0, v = 1, brems = 0, sicht = false, an = false, letzt = 0, start = 0, T = [], takt = [], fein = 1, d;
    function lang(p) { return 42 + 19 * Math.pow((8 - p) / 6.4, 2.7); }
    var F = 'precision highp float;uniform vec2 g;uniform float w,p,s,b,h,z0;float hr(float x){return fract(sin(x*127.1)*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(hr(n),hr(n+1.),f.x),mix(hr(n+57.),hr(n+58.),f.x),f.y);}'
      + 'float rille(float x,float m,float w2){return smoothstep(w2,w2-.012,abs(x-m));}'
      + 'float tief(float a,float x){float ax=abs(x),n=a*5.73;float l=max(rille(ax,.13,.034),rille(ax,.36,.030));float q=fract(n+ax*1.5+(x>0.?.5:0.));float i=step(ax,.13);float k=smoothstep(.0,.03,q)*smoothstep(.2,.17,q);k*=1.-i*.999*step(.05,ax*0.+.1);float z=fract(n*1.+ax*1.5+.55+(x>0.?.5:0.)+.03*sin(ax*110.));float y=smoothstep(.0,.015,z)*smoothstep(.055,.04,z)*(1.-i);float mq=fract(n*1.+.25+x*1.2);float mk=i*smoothstep(.0,.02,mq)*smoothstep(.1,.08,mq)*step(.045,ax);float bl=clamp(s*1.1,0.,.93);k=mix(k,.2,bl);y=mix(y,.05,bl);mk=mix(mk,.1,bl);float t=max(l,max(k*.92,max(y*.8,mk*.7)));float twi=l*step(.93,fract(a*.95));t=min(t,1.-twi*clamp(.2/max(p/8.,.2),0.,1.));return t;}'
      + 'float rad(float a,float x){float sch=smoothstep(.40,.62,abs(x));float e=.128*p/8.;return 1.-sch*sch*.2-.012*x*x-tief(a,x)*e*(1.-smoothstep(.5,.58,abs(x))*.7);}'
      + 'vec3 himmel(vec3 q){float y=q.y;vec3 c=mix(vec3(.30,.35,.38),vec3(.80,.88,.93),smoothstep(-.05,.6,y));c+=vec3(1.)*smoothstep(.93,.99,dot(q,normalize(vec3(-.55,.75,.5))))*1.2;c+=vec3(.5,.56,.6)*smoothstep(.8,.96,dot(q,normalize(vec3(.8,.4,.3))))*.8;return c;}'
      + 'vec4 reifen(vec3 o,vec3 q){float A=dot(q.yz,q.yz),B=dot(o.yz,q.yz),C=dot(o.yz,o.yz)-1.0;float D=B*B-A*C;if(D<0.)return vec4(-1.);float t=(-B-sqrt(D))/A;float x=0.;for(int i=0;i<56;i++){vec3 k=o+q*t;float rr=length(k.yz);float a=atan(k.y,k.z)+w;float e=rr-(abs(k.x)>.64?.0:rad(a,k.x));if(e<.0012){return vec4(k,t);}t+=max(.0035,e*.42);if(k.z<-.35)break;}return vec4(-1.);}'
      + 'vec3 farbe(vec3 k,vec3 q){float a=atan(k.y,k.z),e=.006;float A=a+w;float h0=rad(A,k.x),ha=(rad(A+e,k.x)-rad(A-e,k.x))/(2.*e),hx=(rad(A,k.x+e)-rad(A,k.x-e))/(2.*e);vec3 rr=vec3(0.,sin(a),cos(a)),tt=vec3(0.,cos(a),-sin(a));vec3 n=normalize(rr-tt*ha*.9-vec3(1.,0.,0.)*hx*.9);float ti=tief(A,k.x)*p/8.;float ao=1.-clamp(ti*1.05,0.,.9);float li=max(0.,dot(n,normalize(vec3(-.55,.75,.5))));vec3 rf=reflect(q,n);float fr=pow(1.-max(0.,dot(n,-q)),4.);float korn=ns(vec2(A*160.,k.x*160.))*.25+.87;vec3 co=vec3(.062,.066,.070)*korn*(.7+3.4*li);co+=himmel(rf)*(.075+.6*fr)*ao;co+=vec3(1.)*pow(max(0.,dot(rf,normalize(vec3(-.55,.75,.5)))),22.)*.5*ao;return co*mix(.25,1.,ao)*smoothstep(-1.12,-.35,k.y+.25);}'
      + 'void main(){vec2 u=(gl_FragCoord.xy*2.-g)/g.y;u*=z0;u.x-=h;u.y+=b;vec3 o=vec3(.62,.30,3.5),z=vec3(0.,-.03,0.),f=normalize(z-o),re=normalize(cross(f,vec3(0.,1.,0.))),up=cross(re,f);vec3 q=normalize(f*2.35+re*u.x+up*u.y);vec3 co;float bod=-1.0;vec4 k=reifen(o,q);if(k.w>0.){co=farbe(k.xyz,q);}else if(q.y<-.002){float t=(bod-o.y)/q.y;vec3 s1=o+q*t;float lauf=w;vec2 as=vec2(s1.x*26.,(s1.z+lauf)*26.);float gr=ns(as)*.6+ns(as*2.7)*.4;gr=mix(gr,.5,clamp(s*1.2,0.,.9));vec2 wl=vec2(ns(vec2(s1.x*5.,(s1.z+lauf*1.)*5.+3.)),ns(vec2(s1.x*5.+9.,(s1.z+lauf)*5.)))-.5;vec3 n=normalize(vec3(wl.x*.10,1.,wl.y*.10));vec3 rf=reflect(q,n);vec4 k2=reifen(s1+vec3(0.,.003,0.),rf);vec3 sp=k2.w>0.?farbe(k2.xyz,rf):himmel(rf);float fr=.12+.88*pow(1.-max(0.,dot(n,-q)),4.);co=vec3(.035,.038,.041)*(.5+gr)+sp*fr*(.55+.45*gr);float sch=length(vec2(s1.x/.62,(s1.z)/.42));co*=mix(.14,1.,smoothstep(.55,1.75,sch));float st=smoothstep(.05,.03,abs(s1.x-1.9))*step(.5,fract((s1.z+lauf)*.12+.2*0.));co=mix(co,vec3(.72,.74,.75),st*.55*step(s,.35)+st*.22*step(.35,s));co=mix(co,himmel(vec3(0.,.02,-1.)),smoothstep(6.,26.,-s1.z));}else{co=himmel(q);co*=.9+.1*ns(u*2.);}co=mix(co,co*co*(3.-2.*co),.4);gl_FragColor=vec4(pow(co,vec3(.80)),1.);}';
    function schale(art, q) { var s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    if (gl) { try { var P = gl.createProgram(); gl.attachShader(P, schale(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, schale(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); var ort = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(ort); gl.vertexAttribPointer(ort, 2, gl.FLOAT, false, 0, 0); ['g', 'w', 'p', 's', 'b', 'h', 'z0'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); } catch (e) { box.dataset.fehler = String(e.message).slice(0, 300); gl = null; } }
    if (!gl) box.classList.add('ohne-3d');
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(1, 1500 / Math.max(W, H)) * (W < 760 ? 1.25 : 1) * fein; c.width = W * d; c.height = H * d; gc.width = W; gc.height = H; }
    function bild() { if (!gl) return; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.g, c.width, c.height); gl.uniform1f(U.w, weg % 628.318); gl.uniform1f(U.p, zeigmm); gl.uniform1f(U.s, v); gl.uniform1f(U.b, W < 760 ? -0.5 : 0.02); gl.uniform1f(U.h, W < 760 ? 0 : W / H * 0.42); gl.uniform1f(U.z0, W < 760 ? 1.62 : 1.06); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function gischt(dt) { G.clearRect(0, 0, W, H); if (RUHIG) return; var klein = W < 760, mx = klein ? W / 2 : W / 2 + 0.42 * W / 2, my = H * (klein ? 0.5 : 0.8), k = H * (klein ? 0.2 : 0.24), n = v * (1.5 + (8 - mm) * 0.75), i, t; for (i = 0; i < n; i++) T.push({ x: mx + (Math.random() < 0.5 ? -1 : 1) * k * (0.9 + Math.random() * 0.45), y: my + Math.random() * 14, s: 0, l: 0.35 + Math.random() * 0.5, g: 0.6 + Math.random() * 2.2 }); G.lineCap = 'round'; T = T.filter(function (t) { return t.s < t.l; }); T.forEach(function (t) { if (!t.vx) { var e = t.x > mx ? 1 : -1; t.vx = e * (120 + Math.random() * 420) * (0.35 + v); t.vy = -(120 + Math.random() * 520) * (0.3 + v); } var a = t.x, q = t.y; t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.s += dt; G.strokeStyle = 'rgba(226,236,241,' + (0.5 * (1 - t.s / t.l)).toFixed(2) + ')'; G.lineWidth = t.g; G.beginPath(); G.moveTo(a - t.vx * 0.012, q - t.vy * 0.012); G.lineTo(t.x, t.y); G.stroke(); }); }
    function de(z, n) { return z.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }); }
    function zahl(m, k) { box.querySelector('[data-m]').textContent = Math.round(m); box.querySelector('[data-e]').textContent = ' m'; box.querySelector('[data-v]').textContent = k; }
    function rest() { var s = lang(mm); return Math.round(80 * Math.sqrt(Math.max(0, 1 - 42 / s))); }
    function text() { r.style.setProperty('--voll', (mm - 1.6) / 6.4 * 100 + '%'); box.querySelector('[data-mm]').textContent = de(mm, 1) + ' mm'; var q = rest(); box.querySelector('[data-rat]').textContent = mm > 7.5 ? 'Neuer Reifen. Die Rillen schaffen das Wasser weg, bevor es bremst.' : mm >= 4 ? 'Reicht noch. Ein neuer Reifen steht schon, da rollen Sie noch mit ' + q + ' km/h.' : mm >= 3 ? 'Zeit für neue, im Winter sofort. Wo ein neuer Reifen steht, haben Sie noch ' + q + ' km/h.' : mm > 1.7 ? 'Erlaubt, aber gefährlich. Wo ein neuer Reifen steht, haben Sie noch ' + q + ' km/h.' : 'Die Grenze des Erlaubten. Wo ein neuer Reifen steht, schlagen Sie mit ' + q + ' km/h ein.'; weiter.dataset.setze = 'Was=' + (mm < 4 ? 'Neue Reifen' : 'Profil messen') + '|Nachricht=Profil etwa ' + de(mm, 1) + ' mm, bitte nachmessen.'; }
    function stand() { zahl(lang(mm), 'Bremsweg aus 80 km/h'); }
    r.addEventListener('input', function () { mm = +r.value; text(); if (!brems) { stand(); if (RUHIG) { zeigmm = mm; bild(); } } });
    knopf.addEventListener('click', function () { if (RUHIG || !gl) { v = 0; stand(); bild(); return; } if (brems === 1) return; if (brems === 2) { brems = 0; v = 1; knopf.textContent = 'Bremsen'; stand(); return; } brems = 1; start = performance.now(); box.classList.add('ist-bremse'); });
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.04, (t - letzt) / 1000); letzt = t; zeigmm += (mm - zeigmm) * Math.min(1, dt * 10); if (brems === 1) { var s = lang(mm), a = 22.2 * 22.2 / 2 / s, z = (t - start) / 1000, vv = 22.2 - a * z; if (vv <= 0) { v = 0; brems = 2; knopf.textContent = 'Noch einmal'; box.classList.remove('ist-bremse'); zahl(s, 'dann stehen Sie'); } else { v = vv / 22.2; zahl(22.2 * z - a * z * z / 2, Math.round(vv * 3.6) + ' km/h'); } } weg += v * dt * 11; bild(); takt.push(t); if (takt.length > 24) { var q = (t - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.45) { fein *= 0.78; mass(); bild(); } } gischt(dt); requestAnimationFrame(lauf); }
    mass(); text(); stand(); if (RUHIG) { v = 0; weg = 0.4; } bild(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); bild(); } }); if (RUHIG) return;
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an && gl) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.05 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  probe();
})();
