/* Vorlage "Landtechnik" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Weizenfeld.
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
  var ZEITEN = [[], [7.5, 18], [7.5, 18], [7.5, 18], [7.5, 18], [7.5, 17], [8, 12]];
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

  /* Weizenfeld: jeder Halm ist ein eigenes Teil. Eine Karte merkt sich, wo schon gedroschen ist. */
  function feld() {
    var box = document.querySelector('[data-feld]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), rg = box.querySelector('#hektar'), W, H, d, t = 0, br = 9, brz = 9, sicht = false, an = false, letzt = 0, fein = 1, takt = [], FX = 100, FZ = 60, Z0 = -42, KX = 512, KZ = 308, K = new Uint8Array(KX * KZ * 2), m = { x: -14, z: 5, w: 0, v: 7 }, ziel = null, bahn = 5, ri = 1, wach = 0, ende = 0, S = [-0.62, 0.52, 0.42], as = 1.6, FO = 2.15, staub = [], roll = 0;
    var KO = '#version 300 es\nprecision highp float;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}uniform mat4 vp;uniform vec3 au,so;uniform vec4 ma;uniform float t,hb;uniform sampler2D ka;const vec3 HI=vec3(1.02,1.02,.98);vec2 kk(vec2 p){return vec2(p.x/100.+.5,(p.y+42.)/60.);}'
      + 'float bx(vec3 o,vec3 r,vec3 c,vec3 h,float w){vec3 a=(c-h-o)/r,b=(c+h-o)/r,n=min(a,b),f=max(a,b);float i=max(max(n.x,n.y),n.z),j=min(min(f.x,f.y),f.z);return smoothstep(-w*.2,w,j-max(i,0.));}float sch(vec3 P){vec2 q=P.xz-ma.xy;q=vec2(q.x*ma.z+q.y*ma.w,-q.x*ma.w+q.y*ma.z);vec3 o=vec3(q.x,P.y,q.y),r=vec3(so.x*ma.z+so.z*ma.w,so.y,-so.x*ma.w+so.z*ma.z)+1e-4;float a=bx(o,r,vec3(-.6,2.2,0.),vec3(3.2,1.5,1.5),.9);a=max(a,bx(o,r,vec3(3.9,.75,0.),vec3(.7,.55,hb),.7));return 1.-a*.72;}vec3 neb(vec3 c,vec3 P){float e=length(P-au);return mix(c,HI*vec3(1.02,.98,.88),1.-exp(-max(e-30.,0.)*.0052));}vec3 ton(vec3 c){c*=.60;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(c,vec3(.4545));}';
    var VH = KO + 'in vec2 p;in vec4 a;out vec3 C,P;void main(){vec2 g=texture(ka,kk(a.xy)).rg;float cu=g.r,h=mix(.92+a.z*.26,.13+a.z*.07,smoothstep(.35,.7,cu));vec3 b=vec3(a.x,0.,a.y);vec3 z=au-b;vec2 s=normalize(vec2(z.z,-z.x));float wi=sin(a.x*.20+a.y*.13+t*1.5)*.5+sin(a.x*.07-a.y*.21+t*.9)*.5;float hh=p.y*p.y;vec3 q=b;q.xz+=s*p.x*mix(.115,.07,cu);q.y=p.y*h;q.x+=(wi*.24+(a.w-.5)*.35)*hh*h;q.z+=wi*.08*hh*h;P=q;float n=ns(a.xy*.16+vec2(t*.12,0.));vec3 hal=mix(vec3(.30,.175,.050),vec3(.80,.52,.155),smoothstep(.05,.95,p.y));hal*=.74+.30*a.z+.34*n+.10*wi;hal=mix(hal,vec3(.86,.66,.27)*(.75+.5*a.w),p.y*.35);vec3 st=mix(vec3(.42,.29,.12),vec3(.86,.70,.40),p.y)*(.75+.4*a.w);C=mix(hal,st,smoothstep(.35,.7,cu));C*=sch(q)*vec3(1.42,1.30,1.10);gl_Position=vp*vec4(q,1.);}';
    var FH = KO + 'in vec3 C,P;out vec4 o;void main(){o=vec4(ton(neb(C,P)),1.);}';
    var VB = KO + 'in vec3 p;out vec3 P;void main(){P=vec3(p.x*400.,0.,p.z*330.-300.);gl_Position=vp*vec4(P,1.);}';
    var FB = KO + 'in vec3 P;out vec4 o;void main(){vec2 u=kk(P.xz);float dr=step(max(abs(u.x-.5),abs(u.y-.5)),.5);vec2 g=texture(ka,u).rg*dr;float zi=P.z+.05*ns(P.xz*3.),re=.5+.5*sin(zi*26.);float f=ns(P.xz*5.);vec3 sto=mix(vec3(.38,.27,.13),vec3(.86,.69,.38),re*.55+f*.35)*(.82+.3*ns(P.xz*.4));float sw=g.g;sto=mix(sto,vec3(.98,.80,.43)*(.62+.6*ns(P.xz*vec2(4.,14.))),sw*.85);vec3 un=vec3(.33,.20,.07)*(.8+.4*f);vec3 fe=mix(vec3(.72,.46,.14),vec3(.93,.66,.24),ns(P.xz*vec2(.05,.16))*.6+.4*ns(P.xz*vec2(.6,2.)));fe*=.86+.18*ns(P.xz*vec2(.02,.4));fe*=1.-.25*smoothstep(.35,.0,abs(fract(P.z/24.)-.5)*24.-.4);if(P.z<-120.)fe=mix(vec3(.40,.50,.20),vec3(.56,.60,.28),ns(P.xz*vec2(.01,.05)));vec3 c=mix(fe,mix(un,sto,smoothstep(.3,.7,g.r)),dr);c*=sch(P)*vec3(1.35,1.24,1.06);o=vec4(ton(neb(c,P)),1.);}';
    var VM = KO + 'in vec3 p,n;uniform mat4 M;uniform vec3 sk;out vec3 P,N,L;void main(){vec4 q=M*vec4(p,1.);P=q.xyz;N=mat3(M)*(n/(sk*sk));L=p*sk;gl_Position=vp*q;}';
    var FM = KO + 'in vec3 P,N,L;uniform vec4 fa;out vec4 o;void main(){vec3 n=normalize(N),v=normalize(au-P);float di=max(dot(n,so),0.),k=fa.w;vec3 a=fa.rgb;if(k>1.5&&k<2.5){float w=atan(L.y,L.x),r=length(L.xy);a*=.7+.5*step(.5,fract(w*4.456+abs(L.z)*2.2));}vec3 c=a*(vec3(1.75,1.55,1.24)*di+mix(vec3(.42,.30,.16),vec3(.50,.58,.68),n.y*.5+.5));vec3 h=normalize(so+v);float sp=k>.5&&k<1.5?.9:.18;c+=sp*pow(max(dot(n,h),0.),50.);vec3 r=reflect(-v,n);if(k>.5&&k<1.5)c+=mix(vec3(.62,.44,.18),vec3(.70,.80,.90),smoothstep(-.1,.4,r.y))*(.05+.5*pow(1.-max(dot(n,v),0.),4.));if(k>2.5)c=mix(vec3(.05,.07,.09),mix(vec3(.55,.38,.16),vec3(.66,.78,.90),smoothstep(-.15,.5,r.y+.15*ns(L.xy*2.))),.30+.6*pow(1.-max(dot(n,v),0.),3.))+.5*pow(max(dot(n,h),0.),90.);c*=mix(.62,1.,smoothstep(0.,1.6,P.y));o=vec4(ton(neb(c,P)),1.);}';
    var VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.9999,1.);}', FS = KO + 'in vec2 u;uniform vec2 sz;uniform float ho;out vec4 o;void main(){float y=(u.y-ho)/(1.-ho),x=u.x*sz.x/sz.y;vec3 c=mix(HI*vec3(1.05,1.,.90),vec3(.30,.62,1.02),pow(clamp(y,0.,1.),.55)*.95);c+=vec3(.42,.28,.10)*exp(-length(vec2(x+1.7,(u.y-ho)*1.6))*1.6);float w=ns(vec2(x*2.1+t*.010,y*9.))*.6+ns(vec2(x*5.+t*.02,y*22.))*.4;c=mix(c,vec3(1.6,1.55,1.46),smoothstep(.52,.95,w)*smoothstep(.05,.5,y)*.5);float b=.030+.020*ns(vec2(x*9.,1.))+.012*ns(vec2(x*42.,3.))+.018*smoothstep(.55,.9,ns(vec2(x*2.3,7.)));vec3 wd=mix(vec3(.10,.17,.10),HI,.20);c=mix(c,wd*(.86+.2*ns(vec2(x*60.,y*160.))),smoothstep(b+.004,b-.004,u.y-ho));o=vec4(ton(c*.98),1.);}';
    var VD = KO + 'in vec4 a;uniform float gr;out float A;void main(){gl_Position=vp*vec4(a.xyz,1.);A=a.w;gl_PointSize=gr*(2.6-a.w*1.7)/gl_Position.w;}', FD = '#version 300 es\nprecision highp float;in float A;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,r)*A*.16;o=vec4(vec3(.96,.86,.64)*k,k);}';
    var P = {}, B = {}, V = {};
    function prog(v, f, at) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); p.u = {}; return p; }
    function u(p, n) { return p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); }
    function vao(teile) { var v = gl.createVertexArray(); gl.bindVertexArray(v); teile.forEach(function (q, i) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[0]), q[3] ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q[1], gl.FLOAT, false, 0, 0); if (q[2]) gl.vertexAttribDivisor(i, 1); v.b = b; }); gl.bindVertexArray(null); return v; }
    function wuerfel() { var p = [], n = []; [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]].forEach(function (f) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { for (var j = 0; j < 3; j++) { p.push((f[0][j] + f[1][j] * q[0] + f[2][j] * q[1]) / 2); n.push(f[0][j]); } }); }); return [p, n]; }
    function rolle() { var p = [], n = [], i, N = 24; for (i = 0; i < N; i++) { var a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [Math.cos(a), Math.sin(a)], C = [Math.cos(b), Math.sin(b)]; [[A, -0.5], [C, -0.5], [C, 0.5], [A, -0.5], [C, 0.5], [A, 0.5]].forEach(function (q) { p.push(q[0][0], q[0][1], q[1]); n.push(q[0][0], q[0][1], 0); }); [0.5, -0.5].forEach(function (z) { [A, C, [0, 0]].forEach(function (q) { p.push(q[0], q[1], z); n.push(0, 0, z * 2); }); }); } return [p, n]; }
    var NH = 0;
    if (gl) { try { P.h = prog(VH, FH, ['p', 'a']); P.b = prog(VB, FB, ['p']); P.m = prog(VM, FM, ['p', 'n']); P.s = prog(VS, FS, ['p']); P.d = prog(VD, FD, ['a']); var ha = [], x, z, s0 = 7, zf = function () { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }, eng = innerWidth < 900 ? 0.46 : 0.36; for (z = Z0 + 0.2; z < Z0 + FZ; z += eng) for (x = -FX / 2; x < FX / 2; x += eng) { var gr = (18.5 - z) * 1.35 + 9; if (Math.abs(x) > gr) continue; ha.push(x + (zf() - 0.5) * eng, z + (zf() - 0.5) * eng * 0.7, zf(), zf()); } NH = ha.length / 4; V.h = vao([[[-0.35, 0, 0.35, 0, -0.55, 0.62, 0.55, 0.62, -0.10, 1, 0.10, 1], 2], [ha, 4, 1]]); V.b = vao([[[-1, 0, 1, 1, 0, 1, -1, 0, -1, 1, 0, -1], 3]]); var w0 = wuerfel(), r0 = rolle(); V.w = vao([[w0[0], 3], [w0[1], 3]]); V.r = vao([[r0[0], 3], [r0[1], 3]]); V.s = vao([[[-1, -1, 3, -1, -1, 3], 2]]); V.d = vao([[new Array(160 * 4).fill(0), 4, 0, 1]]); B.k = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, B.k); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, KX, KZ, 0, gl.RG, gl.UNSIGNED_BYTE, K); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.enable(gl.DEPTH_TEST); } catch (x1) { box.dataset.fehler = String(x1.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    S = norm(S); var AU = [0, 10.5, 21.5], ZI = [0, 1.0, -6], f0, r0v, u0, VP, ho;
    function schau() { as = W / H; var s = W < 900; FO = s ? 2.1 * Math.min(1, as * 1.5) + 0.55 : 2.0; AU = s ? [0, 10.2, 22] : [0, 9.6, 21.5]; ZI = s ? [0, 1.5, -6] : [0, 2.6, -4]; f0 = norm([ZI[0] - AU[0], ZI[1] - AU[1], ZI[2] - AU[2]]); r0v = norm(kreuz(f0, [0, 1, 0])); u0 = kreuz(r0v, f0); var sh = s ? 0.04 : 0.15, Pm = [FO / as, 0, 0, 0, 0, FO, 0, 0, 0, sh, -1.004, -1, 0, 0, -1.6, 0]; VP = mul(Pm, [r0v[0], u0[0], -f0[0], 0, r0v[1], u0[1], -f0[1], 0, r0v[2], u0[2], -f0[2], 0, -dot(r0v, AU), -dot(u0, AU), dot(f0, AU), 1]); ho = FO * u0[2] * -1 / (-f0[2]) - sh; schau.sh = sh; }
    function boden(e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2, a = [0, 1, 2].map(function (i) { return f0[i] + r0v[i] * x * as / FO + u0[i] * (y + schau.sh) / FO; }); if (a[1] > -0.02) return null; var k = -AU[1] / a[1], q = [AU[0] + a[0] * k, AU[2] + a[2] * k]; return q[1] < Z0 + 4 ? null : q; }
    /* Dreschen: Schneidwerk malt in die Karte */
    function malen(x, z, w, h, r, g) { var co = Math.cos(w), si = Math.sin(w), R = Math.hypot(h, r) + 0.4, i0 = Math.max(0, Math.floor((x - R + FX / 2) / FX * KX)), i1 = Math.min(KX - 1, Math.ceil((x + R + FX / 2) / FX * KX)), j0 = Math.max(0, Math.floor((z - R - Z0) / FZ * KZ)), j1 = Math.min(KZ - 1, Math.ceil((z + R - Z0) / FZ * KZ)), i, j; for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { var dx = (i + 0.5) / KX * FX - FX / 2 - x, dz = (j + 0.5) / KZ * FZ + Z0 - z, a = dx * co + dz * si, b = -dx * si + dz * co; if (Math.abs(a) < r && Math.abs(b) < h) { var o = (j * KX + i) * 2; if (g) K[o + 1] = 255; else { K[o] = 255; K[o + 1] = 0; } } } }
    function schnitt() { var co = Math.cos(m.w), si = Math.sin(m.w); malen(m.x + co * 3.9, m.z + si * 3.9, m.w, brz / 2, 0.55, 0); malen(m.x - co * 4.3, m.z - si * 4.3, m.w, 0.62, 0.4, 1); }
    function halb(z) { return (21.5 - z) * as / FO + 5; }
    function schritt(dt) { brz += (br - brz) * Math.min(1, dt * 3); var zx, zz; if (ziel) { zx = ziel[0]; zz = ziel[1]; if (Math.hypot(zx - m.x, zz - m.z) < 3.5) { if (!ziel.halt) { wach += dt; } if (wach > 0.8) { ziel = null; wach = 0; } } } else { var ra = Math.min(46, halb(bahn)); if (m.x * ri > ra) { ri = -ri; bahn -= br * 0.94; if (bahn < Z0 + 9) { ende = 1.4; bahn = 5; } } zx = m.x + ri * 9; zz = bahn; } if (ende > 0) { ende -= dt; var k = Math.max(1, Math.round(255 * dt / 1.2)); for (var i = 0; i < K.length; i++) K[i] = K[i] > k ? K[i] - k : 0; m.v += (0 - m.v) * dt * 4; if (ende <= 0) K.fill(0); } else m.v += ((ziel && Math.hypot(zx - m.x, zz - m.z) < 3 ? 0.5 : 7) - m.v) * dt * 2.5; var a = Math.atan2(zz - m.z, zx - m.x) - m.w; a = Math.atan2(Math.sin(a), Math.cos(a)); m.w += Math.max(-1.35, Math.min(1.35, a * 2.4)) * dt * Math.min(1, m.v / 4); m.x += Math.cos(m.w) * m.v * dt; m.z += Math.sin(m.w) * m.v * dt; m.x = Math.max(-49, Math.min(49, m.x)); roll += m.v * dt; if (ende <= 0) schnitt(); staub.forEach(function (q) { q[3] -= dt * 0.55; q[0] += q[4] * dt; q[1] += q[5] * dt; q[2] += q[6] * dt; }); staub = staub.filter(function (q) { return q[3] > 0; }); for (var j = 0; j < 2; j++) if (staub.length < 155 && m.v > 2) { var co = Math.cos(m.w), si = Math.sin(m.w), h = (Math.random() - 0.5) * (j ? brz : 1.6), v = j ? 3.6 : -4.2; staub.push([m.x + co * v - si * h, j ? 0.9 : 1.6, m.z + si * v + co * h, 1, (Math.random() - 0.2) * 1.4, 0.5 + Math.random() * 0.9, (Math.random() - 0.5) * 1.2]); } }
    var BL = [0.018, 0.085, 0.40, 1], WE = [0.80, 0.81, 0.80, 1], DU = [0.045, 0.048, 0.052, 0], GU = [0.030, 0.030, 0.032, 2], GE = [0.86, 0.56, 0.06, 1], GL = [0, 0, 0, 3], ST = [0.40, 0.41, 0.42, 1];
    function teil(v, f, x, y, z, a, b, e, r) { var co = Math.cos(m.w), si = Math.sin(m.w), cr = Math.cos(r || 0), sr = Math.sin(r || 0), M = mul([co, 0, si, 0, 0, 1, 0, 0, -si, 0, co, 0, m.x, 0, m.z, 1], mul([cr, sr, 0, 0, -sr, cr, 0, 0, 0, 0, 1, 0, x, y, z, 1], [a, 0, 0, 0, 0, b, 0, 0, 0, 0, e, 0, 0, 0, 0, 1])); gl.uniformMatrix4fv(u(P.m, 'M'), false, M); gl.uniform3f(u(P.m, 'sk'), a, b, e); gl.uniform4fv(u(P.m, 'fa'), f); gl.bindVertexArray(V[v]); gl.drawArrays(gl.TRIANGLES, 0, v === 'w' ? 36 : 24 * 12); }
    function drescher() { var b = brz, i, r = -roll; teil('w', BL, -1.0, 1.95, 0, 5.6, 1.5, 2.7); teil('w', BL, -2.9, 2.35, 0, 2.6, 1.3, 2.6, 0.10); teil('w', DU, -0.6, 1.12, 0, 4.8, 0.5, 2.2); teil('w', WE, -1.0, 2.02, 0, 4.4, 0.22, 2.74); teil('w', GE, -1.0, 1.80, 0, 4.4, 0.07, 2.75); teil('w', BL, -0.9, 3.15, 0, 3.0, 0.9, 2.5); teil('w', DU, -0.9, 3.56, 0, 2.7, 0.12, 2.2); teil('w', [0.80, 0.52, 0.14, 0], -0.9, 3.62, 0, 2.5, 0.10, 2.0); teil('w', GL, 1.62, 2.98, 0, 1.55, 1.65, 2.0, 0.06); teil('w', BL, 1.5, 2.16, 0, 1.9, 0.30, 2.15); teil('w', WE, 1.55, 3.92, 0, 1.95, 0.20, 2.2, 0.03); [-0.98, 0.98].forEach(function (z) { teil('w', DU, 0.92, 3.0, z, 0.10, 1.7, 0.08); teil('w', DU, 2.32, 3.0, z, 0.08, 1.7, 0.08, 0.06); teil('w', GE, 2.4, 4.02, z * 0.8, 0.10, 0.10, 0.24); }); teil('w', DU, 2.55, 1.18, 0, 2.2, 0.75, 1.3, -0.36);
      [-1.62, 1.62].forEach(function (z) { teil('r', GU, 1.05, 1.02, z, 1.02, 1.02, 0.72, r / 1.02); teil('r', GE, 1.05, 1.02, z * 1.03, 0.52, 0.52, 0.70, r); teil('r', DU, 1.05, 1.02, z * 1.05, 0.18, 0.18, 0.72, r); teil('r', GU, -2.9, 0.68, z * 0.92, 0.68, 0.68, 0.46, r / 0.68); teil('r', GE, -2.9, 0.68, z * 0.94, 0.33, 0.33, 0.46, r); });
      teil('w', ST, -1.6, 3.66, -1.42, 5.2, 0.28, 0.28, 0.02); teil('w', BL, 3.35, 0.78, 0, 0.12, 1.05, b); teil('w', DU, 3.9, 0.24, 0, 1.1, 0.14, b); teil('r', ST, 3.72, 0.52, 0, 0.24, 0.24, b * 0.98, -t * 9); [-1, 1].forEach(function (s) { teil('w', BL, 4.0, 0.55, s * b / 2, 1.9, 0.75, 0.10, -0.12); teil('w', ST, 3.9, 1.35, s * b / 2, 1.3, 0.09, 0.08, -0.05); }); for (i = 0; i < 6; i++) { var a = -t * 2.6 * (m.v / 7 > 0.2 ? 1 : 0.4) + i * 1.0472, X = 4.35 + Math.cos(a) * 0.62, Y = 1.18 + Math.sin(a) * 0.62; teil('w', GE, X, Y, 0, 0.07, 0.07, b * 0.97); [-0.49, -0.165, 0.165, 0.49].forEach(function (q) { teil('w', DU, 4.35 + Math.cos(a) * 0.31, 1.18 + Math.sin(a) * 0.31, q * b, 0.62, 0.05, 0.05, a); }); } }
    function kern(p) { gl.useProgram(p); gl.uniformMatrix4fv(u(p, 'vp'), false, VP); gl.uniform3fv(u(p, 'au'), AU); gl.uniform3fv(u(p, 'so'), S); gl.uniform4f(u(p, 'ma'), m.x, m.z, Math.cos(m.w), Math.sin(m.w)); gl.uniform1f(u(p, 't'), t); gl.uniform1f(u(p, 'hb'), brz / 2); gl.uniform1i(u(p, 'ka'), 0); }
    function male() { if (!gl) return; gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, B.k); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, KX, KZ, gl.RG, gl.UNSIGNED_BYTE, K); kern(P.b); gl.bindVertexArray(V.b); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); kern(P.h); gl.bindVertexArray(V.h); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 6, NH); kern(P.m); drescher(); kern(P.s); gl.uniform2f(u(P.s, 'sz'), c.width, c.height); gl.uniform1f(u(P.s, 'ho'), ho); gl.bindVertexArray(V.s); gl.drawArrays(gl.TRIANGLES, 0, 3); if (staub.length) { kern(P.d); gl.uniform1f(u(P.d, 'gr'), c.height * FO * 0.55); gl.bindVertexArray(V.d); gl.bindBuffer(gl.ARRAY_BUFFER, V.d.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([].concat.apply([], staub.map(function (q) { return q.slice(0, 4); })))); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, staub.length); gl.depthMask(true); gl.disable(gl.BLEND); } gl.bindVertexArray(null); }
    function mass() { W = c.clientWidth; H = c.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; schau(); }
    var LE = { 6: 2.2, 9: 3.4, 12: 4.6 }, PR = { 6: 150, 9: 145, 12: 145 };
    function rechnen() { var h = +rg.value, st = h / LE[br], te, G = st < 1.5 ? Math.max(1, Math.round(st * 60 / 5) * 5) + ' Minuten' : (Math.round(st * 2) / 2).toLocaleString('de-DE') + ' Stunden'; te = st > 10 ? 'Das sind ' + Math.ceil(st / 10) + ' Erntetage. ' : ''; rg.style.setProperty('--voll', (h - 2) / 1.48 + '%'); box.querySelector('[data-ha]').textContent = h + ' ha'; box.querySelector('[data-zeit]').textContent = G; box.querySelector('[data-erg]').textContent = te + 'Mit Fahrer und Diesel rund ' + (h * PR[br]).toLocaleString('de-DE') + ' €.'; box.querySelector('[data-fweiter]').dataset.setze = 'Anliegen=Lohndrusch|Hektar=' + h + '|Maschine=Mähdrescher, ' + br + ' m'; }
    function vor() { var i; for (i = 0; i < 2; i++) { var z = 14 - i * 9; malen(0, z, 0, 5.2, 50, 0); malen(0, z, 0, 0.62, 50, 1); } bahn = -3.6; m.z = bahn; m.x = -halb(bahn) + 3; }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; schritt(dt); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    rg.addEventListener('input', rechnen); wahl(box, 'breite', function (k) { br = +k; rechnen(); if (RUHIG) { brz = br; male(); } });
    var zug = false; c.addEventListener('pointerdown', function (e) { var q = boden(e); if (q) { ziel = q; wach = 0; zug = true; } }); c.addEventListener('pointermove', function (e) { if (zug) { var q = boden(e); if (q) { ziel = q; wach = 0; } } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { c.addEventListener(k, function () { zug = false; }); });
    mass(); rechnen(); vor(); if (RUHIG) { t = 3; for (var i = 0; i < 300 && m.x < (W < 900 ? 0 : 3.5); i++) schritt(0.033); male(); return; } male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.2 }).observe(c);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  feld();
})();
