/* Vorlage "Stuckateur" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Wand verputzen.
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
  var ZEITEN = [[], [7, 16.5], [7, 16.5], [7, 16.5], [7, 16.5], [7, 14], []];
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

  /* Putzwand: eine Hoehenkarte merkt sich jeden Kellenzug, das Streiflicht wird daraus gerechnet. */
  function wand() {
    var box = document.querySelector('[data-wand]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), kelle = box.querySelector('.glaette'), qm = box.querySelector('#qm'), satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-wweiter]'), W, H, d, A = 1.6, putz = 'glatt', ton = 0, T = [], F = [], ri = 0, P, Z, fl, t = 0, t0 = performance.now(), an = false, wach = 0, zug = null, win = 0, br = 0.12, demo = null, sicht = false, ART = { glatt: 0, reibe: 1, besen: 2, lehm: 3 }, tauschen = 0;
    var KO = '#version 300 es\nprecision highp float;out vec4 o;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*8.7)*.08;}';
    var FP = KO + 'uniform sampler2D h;uniform vec2 a,b,g;uniform float w,t,A;void main(){vec2 uv=gl_FragCoord.xy/g,p=vec2(uv.x*A,uv.y);vec4 s=texture(h,uv);vec2 v=b-a;float l=length(v);vec2 dr=v/max(l,1e-5),n=vec2(-dr.y,dr.x);float x=dot(p-a,dr),u=dot(p-a,n);float q=clamp(x,0.,l);float e=length(vec2(x-q,u));float ra=ns(vec2(u*34.,p.x*7.+p.y*9.))*.5+ns(p*46.)*.5;float in1=smoothstep(w,w-.007,e+(ra-.5)*.020);if(in1>0.){float rf=(ns(vec2(u*210.,dot(p,dr)*2.5))-.5)*.10+(ns(vec2(u*60.,dot(p,dr)*4.))-.5)*.10;float la=smoothstep(.16,.42,ns(vec2(u*17.+3.,dot(p,dr)*5.))*.65+fb(p*9.)*.55-(s.r<.2?.06:-.35));float z=.78+rf;float al=in1*la*.92;s.r=mix(s.r,z,al);s.r+=.20*exp(-pow((abs(u)-w+.006)/.0055,2.))*in1*smoothstep(.35,.7,ra)*step(0.,x)*step(x,l);s.g=mix(s.g,t,step(.25,al));}o=s;}';
    var FZ = KO + 'uniform sampler2D h;uniform vec2 g;uniform float t,A,ar,fl;uniform vec3 fa;vec2 zi(vec2 p,out vec2 id){vec2 q=p/vec2(.1130,.0375);id.y=floor(q.y);q.x+=.5*mod(id.y,2.)+(hr(vec2(id.y,3.))-.5)*.10;id.x=floor(q.x);return abs(fract(q)-.5)*vec2(.1130,.0375);}'
      + 'float hz(vec2 p){vec2 id,m=zi(p+(vec2(ns(p*30.),ns(p*30.+9.))-.5)*.0035,id);float k=min(.0535-m.x,.0163-m.y);float s=smoothstep(-.0012,.0028,k);return s*(.42+.10*hr(id))+(fb(p*70.)-.5)*.16*s+(fb(p*110.)-.5)*.13;}'
      + 'float st(vec2 p){if(ar<.5)return (fb(p*vec2(7.,10.))-.5)*.05;if(ar<1.5){vec2 q=p*62.;float w1=ns(q+vec2(ns(p*14.),ns(p*14.+5.))*3.);float r=smoothstep(.62,.78,ns(vec2(q.x*.35+w1,q.y*2.4)))*.30;return -r+(ns(p*220.)-.5)*.17;}if(ar<2.5)return (ns(vec2(p.x*3.5,p.y*150.+ns(p*vec2(3.,8.))*5.))-.5)*.34+(ns(vec2(p.x*9.,p.y*330.))-.5)*.16;return (fb(p*42.)-.5)*.20+(ns(p*170.)-.5)*.08;}'
      + 'float ho(vec2 p,out float k){float r=texture(h,vec2(p.x/A,p.y)).r;k=smoothstep(.05,.24,r);float z=hz(p);return z*(1.-.86*k)+r*.95+st(p)*k;}'
      + 'void main(){vec2 uv=gl_FragCoord.xy/g,p=vec2(uv.x*A,uv.y);float k,k1,k2,e=1.25/g.y;float z=ho(p,k),zx=ho(p+vec2(e,0.),k1),zy=ho(p+vec2(0.,e),k2);float S=.0062;vec3 n=normalize(vec3(-(zx-z)*S/e,-(zy-z)*S/e,1.));vec3 l=normalize(vec3(-.72,.52,.50));vec2 id,m=zi(p,id);float kk=min(.0535-m.x,.0163-m.y);float r1=hr(id),r2=hr(id+7.);vec3 zg=mix(vec3(.30,.085,.045),vec3(.47,.185,.095),r1);zg=mix(zg,vec3(.17,.075,.065),step(.84,r2));zg*=.72+.5*fb(p*55.+id*3.);zg=mix(zg,vec3(.60,.56,.52),smoothstep(.62,.78,fb(p*vec2(11.,15.)+id*.7))*.45);vec3 mo=vec3(.42,.395,.37)*(.75+.45*fb(p*90.));vec3 al=mix(mo,zg,smoothstep(-.0008,.0022,kk));'
      + 'vec3 pf=fa;if(ar>2.5){pf=mix(fa*.7,vec3(.27,.155,.075),.78)*(.88+.24*fb(p*16.));for(int i=0;i<3;i++){float w=1.1+float(i)*2.1+hr(floor(p*17.+float(i)*5.))*2.5;vec2 c=fract(p*17.+float(i)*.37)-.5;vec2 f=floor(p*17.+float(i)*.37);w=hr(f+float(i)*9.)*6.28;c-=(vec2(hr(f+1.),hr(f+2.))-.5)*.4;vec2 q=vec2(dot(c,vec2(cos(w),sin(w))),dot(c,vec2(-sin(w),cos(w))));float hf=smoothstep(.030,.012,abs(q.y+q.x*q.x*.4))*step(abs(q.x),.12+.20*hr(f+4.))*step(.45,hr(f+6.));pf=mix(pf,vec3(.66,.50,.24),hf*.85);}}else pf*=.95+.10*fb(p*vec2(5.,7.));float nas=fl>.5?exp(-max(0.,t-texture(h,uv).g)*.20):0.;pf*=1.-.26*nas;al=mix(al,pf,k);float ao=clamp(1.-(max(zx,zy)-z)*.0,0.,1.);float r0=texture(h,uv+vec2(-.0045/A,.0045)).r,rr=texture(h,uv).r;float sch=smoothstep(.10,.65,r0-rr)*(1.-k*.7);float di=max(dot(n,l),0.);vec3 co=al*(vec3(1.34,1.26,1.13)*di*(1.-.62*sch)+vec3(.30,.33,.38));co+=vec3(1.,.97,.92)*pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),14.)*(.05+.16*nas)*k*(ar<.5?1.:.45);float li=1.06-.30*length((uv-vec2(.55,.62))*vec2(.9,1.));co*=li;co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14)*1.12;o=vec4(pow(clamp(co,0.,1.),vec3(.4545)),1.);}';
    var VS = '#version 300 es\nin vec2 a0;void main(){gl_Position=vec4(a0,0.,1.);}', TW, TH;
    function prog(f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); gl.bindAttribLocation(p, 0, 'a0'); gl.linkProgram(p); p.u = {}; return p; }
    function u(p, n) { return p.u[n] || (p.u[n] = gl.getUniformLocation(p, n)); }
    if (gl) { try { P = prog(FP); Z = prog(FZ); fl = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_half_float_linear'); var b0 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function karten() { TH = W < 900 ? 900 : 860; TW = Math.min(1900, Math.round(TH * A)); if (W < 900) { TW = 620; TH = Math.round(620 / A); } for (var i = 0; i < 2; i++) { if (!T[i]) { T[i] = gl.createTexture(); F[i] = gl.createFramebuffer(); } gl.bindTexture(gl.TEXTURE_2D, T[i]); if (fl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, TW, TH, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, F[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T[i], 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } }
    function mass() { W = box.clientWidth; H = box.clientHeight; A = W / H; d = Math.min(W < 900 ? 1.6 : 1.25, devicePixelRatio || 1); c.width = W * d; c.height = H * d; br = W < 900 ? 52 / H : 0.105; if (gl) karten(); kelle.style.width = br * H * 2 * 0.40 + 'px'; }
    function streich(a, b) { if (!gl) return; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.0005) return; gl.useProgram(P); gl.bindFramebuffer(gl.FRAMEBUFFER, F[1 - ri]); gl.viewport(0, 0, TW, TH); gl.bindTexture(gl.TEXTURE_2D, T[ri]); gl.uniform2f(u(P, 'a'), a[0], a[1]); gl.uniform2f(u(P, 'b'), b[0], b[1]); gl.uniform2f(u(P, 'g'), TW, TH); gl.uniform1f(u(P, 'w'), br); gl.uniform1f(u(P, 't'), t); gl.uniform1f(u(P, 'A'), A); gl.drawArrays(gl.TRIANGLES, 0, 3); ri = 1 - ri; }
    var TO = [[0.80, 0.79, 0.755], [0.385, 0.44, 0.335], [0.265, 0.365, 0.44], [0.47, 0.155, 0.080]];
    function male() { if (!gl) return; gl.useProgram(Z); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.bindTexture(gl.TEXTURE_2D, T[ri]); gl.uniform2f(u(Z, 'g'), c.width, c.height); gl.uniform1f(u(Z, 't'), t); gl.uniform1f(u(Z, 'A'), A); gl.uniform1f(u(Z, 'ar'), ART[putz]); gl.uniform1f(u(Z, 'fl'), fl ? 1 : 0); gl.uniform3fv(u(Z, 'fa'), TO[ton]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function stelle(p, a, da) { win = a; kelle.style.transform = 'translate(' + p[0] * H + 'px,' + (1 - p[1]) * H + 'px) translate(-50%,-50%) rotate(' + -a * 57.3 + 'deg)'; kelle.classList.toggle('da', da); }
    function punkt(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / H, 1 - (e.clientY - r.top) / H]; }
    function ziehe(p) { var l = zug, s = Math.hypot(p[0] - l[0], p[1] - l[1]); if (s < 0.006) return; var w = Math.atan2(p[1] - l[1], p[0] - l[0]), dw = Math.atan2(Math.sin(w - win), Math.cos(w - win)); if (Math.abs(dw) > 1.571) dw -= Math.sign(dw) * Math.PI; win += dw * 0.45; streich(l, p); zug = p; stelle(p, win, true); wecken(); }
    box.addEventListener('pointerdown', function (e) { if (e.target !== c) return; demo = null; zug = punkt(e); try { c.setPointerCapture(e.pointerId); } catch (x) { } stelle(zug, win, true); wecken(); });
    c.addEventListener('pointermove', function (e) { if (zug && !demo) ziehe(punkt(e)); else if (!demo && e.pointerType === 'mouse') stelle(punkt(e), win, true); }); function ab() { if (demo) return; zug = null; } c.addEventListener('pointerup', function (e) { ab(); if (e.pointerType !== 'mouse') kelle.classList.remove('da'); }); c.addEventListener('pointercancel', function () { ab(); kelle.classList.remove('da'); }); c.addEventListener('pointerleave', function () { if (!zug && !demo) kelle.classList.remove('da'); });
    function bahn() { var s = W < 900, l = [], x0 = s ? 0.02 : A * 0.41, x1 = s ? A * 0.98 : A * 0.93, y0 = s ? 1 - 128 / H : 0.80, st = br * 1.72, i, k, n = s ? 2 : 3; for (k = 0; k < n; k++) for (i = 0; i <= 40; i++) { var u1 = i / 40, r = k % 2 ? 1 - u1 : u1, x = x0 + (x1 - x0) * r * (k === n - 1 ? 0.74 : 1) + (k === n - 1 ? (k % 2 ? (x1 - x0) * 0.26 : 0) : 0); l.push([x, y0 - k * st + Math.sin(r * 3.14) * 0.050 - 0.02 * k * r]); } return l; }
    function vorfuehren() { if (demo || zug) return; demo = { l: bahn(), i: 0, s: 0 }; zug = demo.l[0]; win = 0; stelle(zug, 0, true); wecken(); }
    function lauf(n) { if (!sicht) { an = false; return; } t = (n - t0) / 1000; if (demo) { demo.s += Math.min(0.06, (n - (demo.n || n - 16)) / 1000) * 46; demo.n = n; while (demo && demo.i < demo.s) { demo.i++; if (demo.i >= demo.l.length) { demo = null; zug = null; kelle.classList.remove('da'); break; } var p = demo.l[demo.i], q = demo.l[demo.i - 1]; if (Math.abs(p[1] - q[1]) > br && Math.abs(p[0] - q[0]) < 0.02) { zug = p; stelle(p, win, true); continue; } ziehe(p); } } male(); if (n > wach) { an = false; return; } requestAnimationFrame(lauf); }
    function wecken() { wach = performance.now() + 9000; if (RUHIG) { male(); return; } if (!an && sicht) { an = true; requestAnimationFrame(lauf); } }
    var PR = { glatt: 42, reibe: 32, besen: 39, lehm: 55 }, NP = { glatt: 'Kalkputz', reibe: 'Reibeputz', besen: 'Besenzug', lehm: 'Lehmputz' }, NT = ['Kalkweiß', 'Salbei', 'Taubenblau', 'Ziegelrot'], SA = { glatt: 'Zwei Lagen von Hand geglättet.', reibe: 'Mit Korn, verzeiht krumme Wände.', besen: 'Mit dem Besen in den nassen Putz gezogen.', lehm: 'Mit Stroh, gut für Fachwerk und Schlafzimmer.' };
    function rechnen() { var q = +qm.value; qm.style.setProperty('--voll', (q - 10) / 1.5 + '%'); box.querySelector('[data-qm]').textContent = q + ' m²'; satz.innerHTML = '<b>rund ' + (Math.round(q * PR[putz] / 50) * 50).toLocaleString('de-DE') + ' €</b>' + SA[putz] + ' Material ist dabei.'; weiter.dataset.setze = 'Putz=' + NP[putz] + '|Fläche=' + q + ' m², ' + NT[ton]; }
    qm.addEventListener('input', rechnen); wahl(box, 'putz', function (k) { putz = k; rechnen(); wecken(); });
    box.querySelectorAll('[data-ton]').forEach(function (b, i, al) { b.addEventListener('click', function () { al.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); ton = i; rechnen(); wecken(); }); }); box.querySelector('[data-neu]').addEventListener('click', function () { demo = null; zug = null; if (gl) karten(); wecken(); });
    mass(); rechnen(); if (RUHIG) { t = 30; var l = bahn(), i; for (i = 1; i < l.length; i++) if (Math.abs(l[i][1] - l[i - 1][1]) < br) streich(l[i - 1], l[i]); t = 60; male(); return; } male(); var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { wecken(); if (!gez && e[0].intersectionRatio > 0.5) { gez = true; setTimeout(vorfuehren, 500); } } }, { threshold: [0.1, 0.55] }).observe(box);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); wecken(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  wand();
})();
