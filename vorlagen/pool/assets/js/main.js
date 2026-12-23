/* Vorlage "Poolbau" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Becken planen.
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
  var ZEITEN = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 17], null];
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

  /* Pool von oben: Das Wellenfeld wird auf dem Prozessor gerechnet und als kleine Textur an den Shader gegeben, der Fliesen,
     Lichtnetz, Brechung und den Schwimmring zeichnet. */
  function becken() {
    var box = document.querySelector('[data-becken]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), L = box.querySelector('#lang'), B = box.querySelector('#breit'), weiter = box.querySelector('[data-bweiter]'), art = 'gfk', artn = 'Fertigbecken', PREIS = { gfk: 780, folie: 690, beton: 1250 }, U = {}, W, H, d, M, cx, cy, l = 8, b = 4, zl = 8, zb = 4, NX = 176, NY = 88, h = new Float32Array(NX * NY), h1 = new Float32Array(NX * NY), roh = new Uint8Array(NX * NY * 4), px = new Uint8ClampedArray(roh.buffer), ring = { x: 1.6, y: -0.6, vx: 0, vy: 0, a: 0.4 }, zeit = 3, sicht = false, an = false, letzt = 0, tropf = 0, takt = [], fein = 1, alt = null;
    var F = 'precision highp float;uniform vec2 g,m;uniform vec3 r;uniform vec2 s;uniform float M,t,q;uniform sampler2D w;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}'
      + 'vec2 welle(vec2 p){vec2 o=vec2(0.);for(int i=0;i<6;i++){float f=float(i),a=f*2.4+.7,k=1.5+f*.85;vec2 e=vec2(cos(a),sin(a));o+=e*cos(dot(p,e)*k+t*(.9+f*.27)+f*3.1)/k*(.030+.010*f);}return o;}'
      + 'float netz(vec2 p){vec2 i=p*2.3;float c=0.;mat2 R=mat2(.8,-.6,.6,.8);for(int n=0;n<4;n++){float f=float(n);i=R*i+vec2(sin(i.y*1.1+t*(.55+f*.13)+f),cos(i.x*1.1-t*(.5+f*.11)+f*2.))*.85;c+=1./max(.10,abs(sin(i.x+t*.2)*1.15+sin(i.y-t*.17))*2.6);}return c*.25;}'
      + 'float kiste(vec2 p,vec2 e){vec2 k=abs(p)-e;return length(max(k,0.))+min(max(k.x,k.y),0.);}'
      + 'void main(){vec2 p=(gl_FragCoord.xy-m)/M;vec2 e=s*.5;float D=kiste(p,e);vec3 co;vec2 so=normalize(vec2(-.62,.78));'
      + 'if(D<0.){vec4 x=texture2D(w,(p+e)/s);vec2 n=(x.xy-.5)*1.15+welle(p);float la=(x.z-.5);vec2 fp=p-n*1.05;vec2 in2=e-.42;float wd=kiste(fp*(1.+0.*t),in2);float tief=wd<0.?1.:1.-smoothstep(0.,.42,wd);float gr=wd<0.?.25:.25;vec2 tq=fp/gr;vec2 z=fract(tq);float fu=min(min(z.x,1.-z.x),min(z.y,1.-z.y));float ka=smoothstep(.02,.075,fu);vec3 ti=mix(vec3(.80,.90,.91),vec3(.93,.985,.98),hr(floor(tq)))*(.94+.08*ns(fp*30.));ti=mix(vec3(.66,.80,.82),ti,ka);if(wd>0.){ti*=.80+.12*step(0.,fp.y*0.+fp.x*so.x*-1.);}float li=netz(fp*1.15+n*2.)*.52+la*2.4;float sch=smoothstep(-.10,.30,-kiste(p+so*.34,e));ti*=mix(.46,1.,sch)*(.70+.62*clamp(li,0.,2.4));vec2 rd=p+so*.42-r.xy;float rs=abs(length(rd-n*.6)-.37)-.15;ti*=mix(.55,1.,smoothstep(-.06,.16,rs));vec3 ab=exp(-(.35+1.25*tief)*vec3(.80,.15,.07));co=ti*ab+vec3(.0,.05,.095)*tief;vec3 N=normalize(vec3(-n*2.2,1.));float sp=pow(max(0.,dot(N,normalize(vec3(so*.33,1.)))),900.);co+=vec3(1.,.98,.9)*sp*1.1;co+=vec3(.55,.78,.9)*clamp(dot(n,so)*1.1,0.,.5);co=mix(co,vec3(.9,.97,.98),smoothstep(.05,.0,-D)*.35);}'
      + 'else{vec2 pl=p/vec2(.9,.6);pl.x+=mod(floor(pl.y),2.)*.5;vec2 z=fract(pl);vec2 id=floor(pl);float fu=min(min(z.x,1.-z.x)*.9,min(z.y,1.-z.y)*.6);vec3 st=vec3(.80,.815,.80)*(.93+.10*hr(id))*(.91+.15*fb(p*9.+hr(id)*30.));st*=mix(.66,1.,smoothstep(.004,.018,fu));if(D<.34){float u=abs(p.x)-e.x>abs(p.y)-e.y?p.y:p.x;float f2=abs(fract(u/.75)-.5)*.75;st=vec3(.90,.905,.89)*(.94+.10*fb(p*11.+4.))*mix(.72,1.,smoothstep(.372,.355,f2));st*=mix(.80,1.,smoothstep(.34,.31,D));st*=mix(.72,1.,smoothstep(.0,.035,D));}else{st*=mix(.76,1.,smoothstep(.34,.46,D));}float na=smoothstep(.62,.0,D+(fb(p*3.+t*.0)-.5)*1.1)*step(.34,D);st*=1.-na*.20;vec2 bl=p*.95+vec2(sin(t*.35)*.05,cos(t*.28)*.05);float sh=smoothstep(.47,.63,fb(bl*1.5+11.)*.62+ns(bl*6.+t*.04)*.38+smoothstep(6.5,1.5,length(p-vec2(-e.x-2.4,e.y+2.6)))*.22-.10);st=mix(st,st*vec3(.50,.58,.64),sh*.80*smoothstep(9.5,3.5,length(p-vec2(-e.x-2.4,e.y+2.6))));co=st*vec3(1.03,1.01,.97);}'
      + 'vec2 k=p-r.xy;float R=length(k);float ab2=abs(R-.37);if(ab2<.155){float a=atan(k.y,k.x)+r.z;float hh=sqrt(max(0.,1.-ab2*ab2/.024));vec2 ri=k/max(R,.001);vec3 N=normalize(vec3(ri*(R-.37)/.155,hh+.05));float se=step(.5,fract(a*.9549));vec3 f=mix(vec3(1.,.46,.58),vec3(1.,.985,.97),se);float df=max(0.,dot(N,normalize(vec3(so*.62,.9))));vec3 rc=f*(.50+.62*df)+vec3(1.)*pow(max(0.,dot(N,normalize(vec3(so*.36,1.)))),70.)*.75;co=mix(co,rc,smoothstep(.155,.14,ab2));}'
      + 'gl_FragColor=vec4(pow(clamp(co,0.,1.),vec3(.94)),1.);}';
    function sch(a, q) { var s = gl.createShader(a); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    if (gl) { try { var P = gl.createProgram(); gl.attachShader(P, sch(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sch(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var o = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, 2, gl.FLOAT, false, 0, 0); ['g', 'm', 'r', 's', 'M', 't', 'w'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k[0]], k[1]); }); } catch (e) { box.dataset.fehler = String(e.message).slice(0, 400); gl = null; } }
    function mass() { W = box.clientWidth; H = box.clientHeight; var k = W < 760; d = Math.min(k ? 1.5 : 1.15, devicePixelRatio || 1, 1700 / Math.max(W, H)) * fein; c.width = W * d; c.height = H * d; mess2(); } function mess2() { var k = W < 760, frei = k ? W : W - Math.max(0, (W - 1400) / 2) - 560; M = k ? W / 12.9 * Math.sqrt(12.9 / (l + 1.4)) : Math.min(frei / 13 * Math.sqrt(13 / (l + 1.2)) * 1.0, frei / (l + 0.9), H * 0.78 / (b + 1)); cx = k ? W / 2 : W - frei / 2 - 6; cy = k ? 60 + W * 0.245 : H * 0.54; }
    function stoss(mx, my, kraft, rad) { var gx = (mx / l + 0.5) * NX, gy = (my / b + 0.5) * NY, rx = rad / l * NX, ry = rad / b * NY, i, j, q; for (j = Math.max(1, Math.floor(gy - ry * 2)); j < Math.min(NY - 1, gy + ry * 2); j++) for (i = Math.max(1, Math.floor(gx - rx * 2)); i < Math.min(NX - 1, gx + rx * 2); i++) { q = (i - gx) * (i - gx) / rx / rx + (j - gy) * (j - gy) / ry / ry; if (q < 4) h[j * NX + i] += kraft * (Math.exp(-q * 1.6) - 0.25 * Math.exp(-q * 0.5)); } }
    function wellen(n) { var i, j, k, s, a = NX / l, bq = NY / b, kx = Math.min(0.24, 0.24 * a * a / Math.max(a * a, bq * bq)), ky = Math.min(0.24, 0.24 * bq * bq / Math.max(a * a, bq * bq)); while (n--) { for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { k = j * NX + i; s = h[k]; h1[k] = (2 * s - h1[k] + kx * 1.0 * ((i ? h[k - 1] : s) + (i < NX - 1 ? h[k + 1] : s) - 2 * s) + ky * ((j ? h[k - NX] : s) + (j < NY - 1 ? h[k + NX] : s) - 2 * s)) * 0.9935; } var z = h; h = h1; h1 = z; } }
    function laden() { var i, j, k, s, x, y, q; for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { k = j * NX + i; s = h[k]; x = (i < NX - 1 ? h[k + 1] : s) - (i ? h[k - 1] : s); y = (j < NY - 1 ? h[k + NX] : s) - (j ? h[k - NX] : s); q = (i ? h[k - 1] : s) + (i < NX - 1 ? h[k + 1] : s) + (j ? h[k - NX] : s) + (j < NY - 1 ? h[k + NX] : s) - 4 * s; k *= 4; px[k] = 128 + x * 520; px[k + 1] = 128 + y * 520; px[k + 2] = 128 - q * 760; px[k + 3] = 255; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, roh); }
    function bild() { if (!gl) return; laden(); gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.g, c.width, c.height); gl.uniform2f(U.m, cx * d, (H - cy) * d); gl.uniform1f(U.M, M * d); gl.uniform2f(U.s, l, b); gl.uniform3f(U.r, ring.x, ring.y, ring.a); gl.uniform1f(U.t, zeit); gl.uniform1i(U.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function treiben(dt) { var gx = Math.max(1, Math.min(NX - 2, Math.round((ring.x / l + 0.5) * NX))), gy = Math.max(1, Math.min(NY - 2, Math.round((ring.y / b + 0.5) * NY))), k = gy * NX + gx; ring.vx += -(h[k + 1] - h[k - 1]) * 34 * dt + Math.sin(zeit * 0.31) * 0.02 * dt; ring.vy += -(h[k + NX] - h[k - NX]) * 34 * dt + Math.cos(zeit * 0.23) * 0.016 * dt; ring.vx *= 1 - 0.5 * dt; ring.vy *= 1 - 0.5 * dt; ring.x += ring.vx * dt; ring.y += ring.vy * dt; ring.a += (ring.vx - ring.vy) * dt * 0.5 + 0.03 * dt; var ex = l / 2 - 0.54, ey = b / 2 - 0.54; if (Math.abs(ring.x) > ex) { ring.x = ex * Math.sign(ring.x); ring.vx *= -0.5; } if (Math.abs(ring.y) > ey) { ring.y = ey * Math.sign(ring.y); ring.vy *= -0.5; } }
    function de(z, n) { return z.toLocaleString('de-DE', { minimumFractionDigits: n || 0, maximumFractionDigits: n || 0 }); }
    function rechnen() { var a = +L.value, q = +B.value, p = Math.round(a * q * PREIS[art] * (1 + Math.max(0, 28 - a * q) * 0.008) / 100) * 100, m3 = a * q * 1.45; if (a === 8 && q === 4 && art === 'gfk') p = 24900; zl = a; zb = q; L.style.setProperty('--voll', (a - 5) / 7 * 100 + '%'); B.style.setProperty('--voll', (q - 2.5) / 2.5 * 100 + '%'); box.querySelector('[data-l]').textContent = de(a, a % 1 ? 1 : 0) + ' m'; box.querySelector('[data-b]').textContent = de(q, q % 1 ? 1 : 0) + ' m'; box.querySelector('[data-p]').textContent = 'ab ' + de(p) + ' €'; box.querySelector('[data-x]').textContent = 'mit Aushub, Technik und Rand. ' + de(m3) + ' m³ Wasser, das sind rund ' + de(m3 * 1000 / 150) + ' Badewannen.'; weiter.dataset.setze = 'Was=Neuer Pool|Nachricht=Becken ' + de(a, 1) + ' mal ' + de(q, 1) + ' m, ' + artn + ', ab ' + de(p) + ' € laut Seite.'; if (RUHIG && gl) { l = zl; b = zb; mess2(); bild(); } }
    L.addEventListener('input', rechnen); B.addEventListener('input', rechnen); wahl(box.querySelector('[data-wahl=art]'), 'art', function (k, e) { art = k; artn = (e && e.textContent || k).trim(); rechnen(); });
    function lauf(t) { if (!sicht) { an = false; return; } var dt = Math.min(0.04, (t - letzt) / 1000); letzt = t; zeit += dt; var a = l, q = b; l += (zl - l) * Math.min(1, dt * 5); b += (zb - b) * Math.min(1, dt * 5); mess2(); if (Math.abs(a - l) + Math.abs(q - b) > 0.004) { stoss(l / 2 - 0.1, (Math.random() - 0.5) * b, 0.05, 0.3); stoss((Math.random() - 0.5) * l, b / 2 - 0.1, 0.05, 0.3); } if (t > tropf) { tropf = t + 1500 + Math.random() * 1600; stoss((Math.random() - 0.5) * l * 0.9, (Math.random() - 0.5) * b * 0.9, 0.24, 0.13); } wellen(2); treiben(dt); bild(); takt.push(t); if (takt.length > 24) { var z = (t - takt[0]) / 24; takt = []; if (z > 30 && fein > 0.45) { fein *= 0.8; mass(); bild(); } } requestAnimationFrame(lauf); }
    function ort(e) { var r = box.getBoundingClientRect(); return [(e.clientX - r.left - cx) / M, -(e.clientY - r.top - cy) / M]; }
    mass(); rechnen(); if (RUHIG) { stoss(-1.7, 0.5, 0.7, 0.2); wellen(46); stoss(2.6, -0.9, 0.5, 0.16); wellen(24); } bild(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); bild(); } }); if (RUHIG || !gl) return;
    box.addEventListener('pointermove', function (e) { var p = ort(e); if (Math.abs(p[0]) < l / 2 && Math.abs(p[1]) < b / 2) { var v = alt ? Math.min(1, Math.hypot(p[0] - alt[0], p[1] - alt[1]) * 4) : 0; stoss(p[0], p[1], -0.1 * v, 0.16); var q = Math.hypot(ring.x - p[0], ring.y - p[1]); if (q < 0.6 && q > 0.01) { ring.vx += (ring.x - p[0]) / q * v * 0.5; ring.vy += (ring.y - p[1]) / q * v * 0.5; } alt = p; } else alt = null; });
    box.addEventListener('pointerdown', function (e) { var p = ort(e); if (!e.target.closest('.becken__box') && Math.abs(p[0]) < l / 2 && Math.abs(p[1]) < b / 2) stoss(p[0], p[1], 0.9, 0.2); });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.05 }).observe(box);
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  becken();
})();
