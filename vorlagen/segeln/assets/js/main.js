/* Vorlage "Segelschule" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Boot steuern.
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
  var ZEITEN = [[9, 18], [], [13, 18], [13, 18], [13, 18], [13, 18], [9, 18]];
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

  /* Segelboot: Wasser im Shader, Boot und Segel als Netz, das sich nach Kurs und Schot formt. */
  function see() {
    var box = document.querySelector('[data-see]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), rK = box.querySelector('#kurs'), rS = box.querySelector('#schot'), satz = box.querySelector('[data-satz]'), kn = box.querySelector('[data-kn]'), W, H, d, fein = 1, t = 12, sicht = false, an = false, letzt = 0, beta = 82, soll = 82, sch = 44, schS = 44, bd = 0.3, bw2 = 0, v = 0, heel = 0, hv = 0, pos = [0, 0], wort = '', takt = [], fl = 0;
    var RAD = Math.PI / 180;
    var KOPF = 'precision highp float;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.03)*.27+ns(p*4.1)*.15+ns(p*8.3)*.08;}const vec3 SO=vec3(.62,.30,-.72);vec3 ton(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(c,vec3(.4545));}'
      + 'vec3 him(vec3 r){vec3 l=normalize(SO);float y=max(r.y,0.);vec3 c=mix(vec3(.62,.60,.54),vec3(.16,.27,.36),smoothstep(0.,.55,y));vec2 u=r.xz/(y+.16);float w=fb(u*.9+vec2(3.,1.));w=smoothstep(.40,.72,w);c=mix(c,mix(vec3(.34,.38,.41),vec3(.80,.76,.68),fb(u*2.3+5.)),w*.62*smoothstep(.0,.12,y));float s=max(dot(r,l),0.);c+=vec3(1.,.72,.40)*(pow(s,6.)*.22+pow(s,60.)*.5+pow(s,900.)*4.);return c;}';
    var VW = 'attribute vec2 a;void main(){gl_Position=vec4(a,.9999,1.);}';
    var FW = KOPF + 'uniform vec2 g,po,fw;uniform vec3 au,ri,ho,vo;uniform float t,fo,vy,v,sx,sy;'
      + 'float wel(vec2 p){float h=0.;vec2 q=p;h+=sin(dot(q,vec2(.80,.26))*.95+t*1.25+ns(q*.3)*2.)*.10;h+=sin(dot(q,vec2(.95,-.42))*1.7+t*1.9+ns(q*.5+4.)*2.6)*.055;h+=(ns(q*1.6-vec2(t*.9,0.))-.5)*.16;h+=(ns(q*vec2(3.6,4.4)-vec2(t*1.4,t*.3))-.5)*.075;h+=(ns(q*9.+vec2(-t*2.2,t*.7))-.5)*.026;return h;}'
      + 'void main(){vec2 u=(gl_FragCoord.xy*2.-g)/g.y;vec3 r=normalize(vo*fo+ri*(u.x-sx)+ho*(u.y-sy));vec3 c;float ho2=-.004;if(r.y>ho2){c=him(r);float az=atan(r.x,-r.z);float b=.012+.010*fb(vec2(az*14.,2.))+.006*ns(vec2(az*90.,1.));if(r.y<b)c=mix(vec3(.075,.105,.105),c,.42)*.9;}else{float s=au.y/-r.y;vec3 p=au+r*s;vec2 w=p.xz+po;float e=.02+s*.0016;float k=1./(1.+s*.030);float h0=wel(w),hx=wel(w+vec2(e,0.)),hz=wel(w+vec2(0.,e));vec3 n=normalize(vec3(-(hx-h0)/e*k,1.,-(hz-h0)/e*k));vec3 q=reflect(r,n);q.y=abs(q.y)+.02;float f=.03+.97*pow(1.-max(dot(-r,n),0.),5.);vec3 ti=mix(vec3(.010,.045,.050),vec3(.030,.115,.110),smoothstep(-.12,.2,h0));c=mix(ti,him(normalize(q)),clamp(f*1.05+.05,0.,1.));float gl2=pow(max(dot(normalize(q),normalize(SO)),0.),240.);c+=vec3(1.,.80,.52)*gl2*2.6;'
      + 'vec2 b=vec2(dot(p.xz,fw),dot(p.xz,vec2(-fw.y,fw.x)));float hi=-b.x+1.2;float A=v/6.;float wa=0.;if(hi>0.){float br=.55+hi*.30;float ka=exp(-pow((abs(b.y)-br)/(.16+hi*.035),2.));wa=ka*exp(-hi*.16)*.95;wa+=exp(-pow(b.y/(.42+hi*.04),2.))*step(1.6,hi)*exp(-(hi-1.6)*.11)*.75;}float bu=exp(-pow((length(vec2((b.x-2.6)*.8,b.y))-.55)/.30,2.))*.9;wa=max(wa,bu);float sm=fb(w*3.4+vec2(-t*.3,0.))*.6+ns(w*11.)*.4;wa*=smoothstep(.95-1.05*min(1.,A)*min(1.,wa*1.2),1.15-.7*A,sm+.30)*A*1.5;c=mix(c,vec3(.80,.84,.83),clamp(wa,0.,.92));float sk=smoothstep(.215,.275,h0+.05*ns(w*7.))*smoothstep(.45,.7,ns(w*3.))*exp(-s*.02);c=mix(c,vec3(.72,.77,.77),sk*.55);float sh=exp(-pow(length(vec2(b.x*.42,b.y*1.15))/1.15,4.));c*=1.-.45*sh;c=mix(c,vec3(.55,.55,.51),1.-exp(-s*.0042));}c=ton(c);gl_FragColor=vec4(c+(hr(gl_FragCoord.xy+t)-.5)*.012,1.);}';
    var VB = 'precision highp float;attribute vec3 p,n;attribute vec3 k;uniform mat4 m,w;uniform float sp,t;varying vec3 P,N;varying vec3 K;varying vec3 L;void main(){vec4 q=w*vec4(p,1.);N=mat3(w[0].xyz,w[1].xyz,w[2].xyz)*n;L=p;P=q.xyz;if(sp>.5){q.y=-q.y;q.x+=sin(q.y*5.+t*3.+q.z*2.)*.05*min(2.,-q.y);}K=k;gl_Position=m*q;}';
    var FB = KOPF + 'uniform vec3 au;uniform float sp;varying vec3 P,N,K,L;void main(){if(P.y<.0+.03*ns(P.xz*4.))discard;vec3 n=normalize(N),e=normalize(au-P);if(dot(n,e)<0.)n=-n;vec3 l=normalize(SO);vec3 al=vec3(.7);float gz=.1,du=0.;float k=K.x;if(k<.5){al=L.y<.30?vec3(.36,.045,.03):vec3(.80,.81,.80);if(L.y>.30&&L.y<.36)al=vec3(1.,.54,.01);gz=.6;}else if(k<1.5){al=vec3(.72,.735,.73);if(L.x<-.15&&L.x>-2.7&&abs(L.z)<.62){float f=fract(L.z*11.);al=mix(vec3(.20,.105,.045),vec3(.36,.205,.095),ns(vec2(L.x*3.,floor(L.z*11.)*7.)))*(.45+.55*smoothstep(.0,.10,f));}gz=.15;}else if(k<2.5){al=vec3(.86,.855,.82);float s1=smoothstep(.012,.0,abs(fract(K.z*6.+K.y*.10)-.5)*.17-.0);al*=1.-.16*s1;al*=.96+.05*ns(vec2(K.y*9.,K.z*40.));if(K.y>.93||K.z<.012)al*=.86;du=1.;gz=.05;}else if(k<3.5){al=vec3(.30,.31,.32);gz=1.;}else if(k<4.5){al=vec3(.36,.19,.075);gz=.3;}else if(k<5.5){al=vec3(.12,.13,.14);}else{al=vec3(1.,.52,.01);du=.6;}'
      + 'float di=max(dot(n,l),0.);vec3 c=al*(vec3(1.75,1.42,1.02)*di+vec3(.34,.42,.48)*(.60+.40*n.y)+vec3(.10,.13,.13)*(1.-n.y)*.5);if(du>.0){float hi=max(dot(-n,l),0.);c+=al*du*vec3(1.35,1.02,.62)*hi*.62;}c+=gz*pow(max(dot(reflect(-e,n),l),0.),40.)*vec3(1.,.8,.55)*.8+gz*him(reflect(-e,n))*pow(1.-max(dot(n,e),0.),3.)*.35;gl_FragColor=vec4(ton(c),sp>.5?.42*exp(-P.y*.20):1.);}';
    var PW, PB, bq, bm;
    function prog(a, b, na) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); na.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); return p; }
    if (gl) { try { PW = prog(VW, FW, ['a']); PB = prog(VB, FB, ['p', 'n', 'k']); bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); bm = gl.createBuffer(); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } }
    var V, nv;
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function netz(M, NU, NV, f, K) { var Nn = [], i, j; for (j = 0; j <= NV; j++) { Nn[j] = []; for (i = 0; i <= NU; i++) { var a = M[j][Math.min(NU, i + 1)], b = M[j][Math.max(0, i - 1)], e = M[Math.min(NV, j + 1)][i], g = M[Math.max(0, j - 1)][i]; Nn[j][i] = norm(kreuz(sub(a, b), sub(e, g))); } } function v(j, i) { var p = M[j][i], n = Nn[j][i]; V.push(p[0], p[1], p[2], n[0], n[1], n[2], f, i / NU, j / NV); } for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { v(j, i); v(j, i + 1); v(j + 1, i + 1); v(j, i); v(j + 1, i + 1); v(j + 1, i); } }
    function rohr(a, b, r, r2, f) { var t0 = norm(sub(b, a)), u = Math.abs(t0[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], s = norm(kreuz(u, t0)), i, N = 7; u = kreuz(t0, s); function p(k, e, q, rr) { var w = k / N * 6.2832, n = [0, 1, 2].map(function (j) { return s[j] * Math.cos(w) + u[j] * Math.sin(w); }); V.push(e[0] + n[0] * rr, e[1] + n[1] * rr, e[2] + n[2] * rr, n[0], n[1], n[2], f, 0, 0); } for (i = 0; i < N; i++) { p(i, a, 0, r); p(i + 1, a, 0, r); p(i + 1, b, 0, r2); p(i, a, 0, r); p(i + 1, b, 0, r2); p(i, b, 0, r2); } }
    var fest = null;
    function rumpf() { V = []; var X0 = -3.0, X1 = 3.25, NS = 22, NQ = 14, M = [], D = [], i, j; function halb(x) { var q = x > -0.4 ? (x + 0.4) / 3.65 : (x + 0.4) / -6.6; return 1.08 * Math.pow(Math.max(0, 1 - Math.pow(q, 2.1)), 0.72); } function rand(x) { return 0.66 + 0.26 * Math.pow((x - X0) / (X1 - X0), 2); } for (j = 0; j <= NS; j++) { var x = X0 + (X1 - X0) * j / NS, b = halb(x), y = rand(x), ti = 0.30 * Math.sqrt(Math.max(0, 1 - Math.pow((x + 0.2) / 3.5, 2))) + 0.02; M[j] = []; for (i = 0; i <= NQ; i++) { var w = (i / NQ - 0.5) * Math.PI, s = Math.sin(w), cc = Math.cos(w); M[j][i] = [x, y - (y + ti) * Math.pow(cc, 0.72), b * Math.sign(s) * Math.pow(Math.abs(s), 0.62)]; } D[j] = [-1, -0.62, -0.58, -0.2, 0.2, 0.58, 0.62, 1].map(function (q) { return [x, y + 0.05 * (1 - q * q), b * q]; }); } netz(M, NQ, NS, 0); netz(D, 7, NS, 1); /* Heck */ var y0 = rand(X0), b0 = halb(X0); [[M[0]]].forEach(function () { for (i = 0; i < NQ; i++) { var a = M[0][i], bb = M[0][i + 1], cc2 = [X0, y0 * 0.6, 0]; [a, bb, cc2].forEach(function (p) { V.push(p[0], p[1], p[2], -1, 0.1, 0, 0, 0, 0); }); } });
      [[-0.66, 1], [0.66, -1]].forEach(function (q) { rohr([-2.75, 0.79, q[0] * 0.92], [-0.1, 0.80, q[0]], 0.035, 0.035, 4); }); rohr([-0.1, 0.80, -0.66], [-0.1, 0.80, 0.66], 0.05, 0.05, 4); rohr([-1.5, 0.78, -0.6], [-1.5, 0.78, 0.6], 0.05, 0.05, 4);
      rohr([0.55, 0.7, 0], [0.42, 8.5, 0], 0.062, 0.040, 3); rohr([3.0, 0.95, 0], [0.47, 7.0, 0], 0.012, 0.012, 3); [[1], [-1]].forEach(function (q) { rohr([0.35, 0.78, q[0] * 1.02], [0.46, 6.9, 0], 0.012, 0.012, 3); rohr([0.50, 4.2, 0], [0.42, 4.25, q[0] * 0.52], 0.02, 0.015, 3); }); rohr([-3.0, 0.72, 0], [-0.45, 7.9, 0], 0.001, 0.001, 3); rohr([-3.02, 0.85, 0], [-3.05, -0.5, 0], 0.09, 0.06, 4); fest = V; }
    function segel(delta, killt, bauch) { var NU = 12, NV = 18, i, j, M = [], J = [], lee = 1; function tuch(ax, ay, bx, by, L0, unten, tw, rund, faktor, ph) { var Q = []; for (j = 0; j <= NV; j++) { var q = j / NV, x0 = ax + (bx - ax) * q, y0 = ay + (by - ay) * q, ch = L0 * (rund ? Math.pow(1 - q, 0.78) + 0.10 * Math.sin(q * 3.1416) + 0.045 : Math.max(0.012, 1 - q)), dv = (unten + tw * q) * RAD, cx = -Math.cos(dv), cz = Math.sin(dv), nx = Math.sin(dv), nz = Math.cos(dv); Q[j] = []; for (i = 0; i <= NU; i++) { var u = i / NU, ba = bauch * faktor * ch * 3.1 * Math.pow(u, 0.75) * (1 - u) * (0.55 + 0.45 * Math.sin(Math.min(1, q * 1.4 + 0.25) * 3.1416)), fla = killt * ch * u * (0.10 + 0.10 * q) * Math.sin(u * 7.5 - t * 15 + q * 5 + ph) * 1.1, s = ba + fla; Q[j][i] = [x0 + cx * u * ch + nx * s, y0 + (rund ? 0 : 0.28 * u * (1 - q)) , cz * u * ch + nz * s]; } } return Q; } M = tuch(0.50, 1.55, 0.43, 8.35, 2.95, delta, 7, true, 1, 0); J = tuch(2.92, 1.10, 0.62, 6.75, 2.35, Math.max(6, delta * 0.86 + 5), 8, false, 1.15, 1.7); netz(M, NU, NV, 2); netz(J, NU, NV, 2); var de = delta * RAD, be = [0.5 - Math.cos(de) * 3.02, 1.50, Math.sin(de) * 3.02]; rohr([0.5, 1.50, 0], be, 0.045, 0.04, 3); rohr([be[0] * 0.55 + 0.22, 1.47, be[2] * 0.55], [-1.5, 0.84, 0], 0.013, 0.013, 5); var ra = (soll - beta) * 0.4 * RAD; rohr([-3.0, 0.92, 0], [-1.9, 0.98, -Math.sin(ra) * 1.1], 0.026, 0.02, 4); /* Verklicker */ var wb = beta * RAD, wx = -Math.cos(wb), wz = Math.sin(wb), fx = 0.42, fy = 8.72, fk = Math.sin(t * 9) * 0.05; [[fx, fy + 0.10, 0], [fx, fy - 0.10, 0], [fx + wx * 0.62 + wz * fk, fy, wz * 0.62 - wx * fk]].forEach(function (p) { V.push(p[0], p[1], p[2], wz, 0.2, -wx, 6, 0, 0); }); rohr([0.42, 8.5, 0], [0.42, 8.82, 0], 0.012, 0.012, 3); }
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 900 ? 1.6 : 1.25, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    function male() { if (!gl) return; var schmal = W < 900, as = W / H, fo = schmal ? 2.0 : 2.15, dist = schmal ? 28 : 16.5, wa = 0.40, e = [Math.sin(wa) * dist, 2.7, Math.cos(wa) * dist], z = [0, 3.35, 0], f = norm(sub(z, e)), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f), sx = schmal ? 0 : 0.34 * as * 0.5, sy = schmal ? 0.40 : 0.13; gl.viewport(0, 0, c.width, c.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(PW); function L(n) { return gl.getUniformLocation(PW, n); } var b = beta * RAD, fw = [-Math.cos(b), -Math.sin(b)]; gl.uniform2f(L('g'), c.width, c.height); gl.uniform2f(L('po'), pos[0] % 4000, pos[1] % 4000); gl.uniform2f(L('fw'), fw[0], fw[1]); gl.uniform3fv(L('au'), e); gl.uniform3fv(L('ri'), r); gl.uniform3fv(L('ho'), u); gl.uniform3fv(L('vo'), f); gl.uniform1f(L('t'), t); gl.uniform1f(L('fo'), fo); gl.uniform1f(L('v'), v); gl.uniform1f(L('sx'), sx); gl.uniform1f(L('sy'), sy); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      V = fest.slice(); segel(bd / RAD, fl, 0.16 * (1 - fl) * (0.6 + 0.4 * Math.min(1, v / 4))); nv = V.length / 9; var h = heel * RAD, ni = Math.sin(t * 1.3) * 0.022, hu = Math.sin(t * 1.25) * 0.05 - 0.04, ch = Math.cos(h), sh = Math.sin(h), F = [fw[0], 0, fw[1]], Z = [-fw[1], 0, fw[0]], Y2 = [Z[0] * sh, ch, Z[2] * sh], Z2 = [Z[0] * ch, -sh, Z[2] * ch], F2 = [F[0], ni, F[2]], w = [F2[0], F2[1], F2[2], 0, Y2[0] - F[0] * ni, Y2[1], Y2[2] - F[2] * ni, 0, Z2[0], Z2[1], Z2[2], 0, 0, hu, 0, 1], P = [fo / as, 0, 0, 0, 0, fo, 0, 0, -sx / as, -sy, -1.005, -1, 0, 0, -1, 0], S = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; gl.useProgram(PB); function B(n) { return gl.getUniformLocation(PB, n); } gl.uniformMatrix4fv(B('m'), false, mul(P, S)); gl.uniformMatrix4fv(B('w'), false, w); gl.uniform3fv(B('au'), e); gl.uniform1f(B('t'), t); gl.bindBuffer(gl.ARRAY_BUFFER, bm); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(B('sp'), 1); gl.drawArrays(gl.TRIANGLES, 0, nv); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(B('sp'), 0); gl.drawArrays(gl.TRIANGLES, 0, nv); }
    /* Segeln, vereinfacht: bester Winkel, Killen, Stroemungsabriss */
    function best(b) { return Math.max(6, Math.min(84, (b - 30) * 0.58)); }
    function grenze(s) { return 5 + s * 0.80; }
    function kraft(b, s) { var boom = Math.min(grenze(s), Math.max(0, b - 2)), aw = b - boom, op = b - best(b), k; if (b < 28) return [0, boom, 1]; k = aw < op ? Math.max(0, 1 - Math.pow((op - aw) / 16, 1.5)) : Math.max(0.28, 1 - Math.pow((aw - op) / 62, 1.25)); return [k, boom, Math.max(0, Math.min(1, (op - 6 - aw) / 12))]; }
    function grund(b) { return b < 28 ? 0 : b < 45 ? (b - 28) / 17 * 4.6 : b < 100 ? 4.6 + (b - 45) / 55 * 1.9 : 6.5 - (b - 100) / 80 * 2.1; }
    function name(b) { return b < 28 ? 'Im Wind' : b < 65 ? 'Am Wind' : b < 105 ? 'Halbwind' : b < 160 ? 'Raumer Wind' : 'Vor dem Wind'; }
    function de(z) { return z.toFixed(1).replace('.', ','); }
    function sagen() { var k = kraft(soll, schS), g = grenze(schS), b = best(soll), s; if (soll < 28) s = 'Direkt gegen den Wind geht es nicht. Drehen Sie weiter ab.'; else if (k[0] > 0.93) s = soll >= 88 && soll <= 112 ? 'Schneller wird es heute nicht. So fühlt sich Halbwind an.' : 'Gut gestellt. Das Segel steht ruhig und zieht.'; else if (g > b) s = 'Das Segel flattert. Ziehen Sie die Schot etwas dichter.'; else s = 'Zu dicht. Lassen Sie die Schot raus, bis das Segel gerade noch steht.'; if (s !== wort) { wort = s; satz.textContent = s; } box.querySelector('[data-kurs]').textContent = name(soll); box.querySelector('[data-schot]').textContent = schS < 12 ? 'ganz dicht' : schS < 40 ? 'dicht' : schS < 70 ? 'halb offen' : 'weit offen'; rK.style.setProperty('--voll', soll / 1.8 + '%'); rS.style.setProperty('--voll', schS + '%'); }
    function schritt(dt) { var k; beta += (soll - beta) * (1 - Math.exp(-dt * 1.7)); sch += (schS - sch) * (1 - Math.exp(-dt * 5)); k = kraft(beta, sch); var bo = k[1] * RAD; bw2 += ((bo - bd) * 34 - bw2 * 6.5) * dt; bd += bw2 * dt; fl += (k[2] - fl) * (1 - Math.exp(-dt * 5)); var z = grund(beta) * k[0]; v += (z - v) * (1 - Math.exp(-dt * 0.85)); var hz = beta < 28 ? 1 : (26 * Math.max(0.05, Math.cos((beta - 30) * 0.60 * RAD) - 0.10)) * k[0] + (k[0] < 0.7 && grenze(sch) < best(beta) ? 5 : 0); hv += ((hz + Math.sin(t * 0.9) * 1.6 * k[0] - heel) * 7 - hv * 3.4) * dt; heel += hv * dt; var b = beta * RAD; pos[0] += -Math.cos(b) * v * 0.62 * dt; pos[1] += -Math.sin(b) * v * 0.62 * dt; kn.textContent = de(Math.max(0, v)); }
    function setzen() { soll = +rK.value; schS = +rS.value; sagen(); if (RUHIG) { ruhe(); male(); } }
    function ruhe() { beta = soll; sch = schS; var i; bd = kraft(beta, sch)[1] * RAD; for (i = 0; i < 500; i++) schritt(0.02); t = 12; }
    rK.addEventListener('input', setzen); rS.addEventListener('input', setzen); box.querySelector('[data-trimm]').addEventListener('click', function () { if (+rK.value < 40) rK.value = 95; rS.value = Math.round((best(+rK.value) - 5) / 0.80); setzen(); });
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; schritt(dt); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    rumpf(); mass(); setzen(); if (RUHIG) return; bd = 0.4; male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.1 }).observe(box);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  see();
})();
