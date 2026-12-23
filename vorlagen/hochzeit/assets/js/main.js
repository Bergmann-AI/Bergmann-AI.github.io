/* Vorlage "Hochzeitslocation" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Festsaal.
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
  var ZEITEN = [[14, 17], [], [], [15, 19], [15, 19], [15, 18], []];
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

  /* Festsaal: Tische und Stuehle sind einzelne Teile, die zu ihrem neuen Platz gleiten. Kerzen leuchten als echte Lichtpunkte. */
  function saal() {
    var box = document.querySelector('[data-saal]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), rG = box.querySelector('#gaeste'), rU = box.querySelector('#uhr'), satz = box.querySelector('[data-satz]'), W, H, d, form = 'rund', t = 0, zeit = 20, soll = 20, sicht = false, an = false, letzt = 0, IT = {}, fein = 1, takt = [], dreh = 0, zug = null, tanz = 0, LB = 11, TB = 6.4, wach = 0;
    var VS = '#version 300 es\nprecision highp float;in vec3 p,n;in vec4 a,b,f;uniform mat4 m,sm;out vec3 P,N,L;out vec4 S,F;void main(){vec3 q=p*b.xyz;float c=cos(b.w),s=sin(b.w);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);vec3 k=n/max(b.xyz,vec3(.001));k=vec3(k.x*c+k.z*s,k.y,-k.x*s+k.z*c);L=p*b.xyz;q+=a.xyz;P=q;N=k;F=f;S=sm*vec4(q,1.);gl_Position=m*vec4(q,1.);}';
    var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 P,N,L;in vec4 S,F;uniform sampler2DShadow sh;uniform vec3 au,so,sf,hi;uniform vec3 K[24];uniform int kn;uniform float nur,ab,t,tz;out vec4 o;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}'
      + 'void main(){if(nur>.5){o=vec4(1.);return;}float k=F.w;vec3 n=normalize(N),v=normalize(au-P),al=F.rgb;float gl1=.04;if(k>5.5){o=vec4(pow(mix(al*.45,al,ab),vec3(.4545)),1.);return;}if(k>4.5){float b=.205;vec2 q=vec2(P.x+floor(P.z/b)*3.7,P.z);float id=floor(P.z/b);float br=hr(vec2(id,floor(q.x/2.6)));al=mix(vec3(.20,.118,.066),vec3(.33,.205,.118),br)*(.80+.36*ns(vec2(q.x*2.2+id*9.,P.z*34.)));al*=smoothstep(.0,.05,abs(fract(P.z/b)-.5)<.5?min(fract(P.z/b),1.-fract(P.z/b)):0.)*.55+.45;al*=1.-.6*step(fract(q.x/2.6),.006);gl1=.28;}else if(k>3.5){vec2 g=fract(P.xz/.8);float z=mod(floor(P.x/.8)+floor(P.z/.8),2.);al=mix(vec3(.045,.042,.040),vec3(.50,.49,.47),z);gl1=.55;}else if(k>2.5){al*=.72+.5*ns(vec2(dot(L,vec3(9.)),dot(L.xz,vec2(1.))*2.+L.y*2.));}else if(k>1.5){al*=.93+.10*ns(L.xz*9.);float w=atan(L.z,L.x);if(abs(n.y)<.6)al*=.80+.24*sin(w*22.+ns(vec2(w*3.,1.))*4.);}'
      + 'float di=max(dot(n,so),0.),s=1.;vec3 q=S.xyz/S.w*.5+.5;if(all(lessThan(abs(q.xy-.5),vec2(.495)))&&q.z<.995){s=0.;q.z-=.0012+.0018*(1.-di);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.4/2048.,q.z));s/=9.;}vec3 li=sf*di*s+hi*(.62+.38*n.y);vec3 sp=vec3(0.);vec3 wa=vec3(1.,.56,.24);for(int i=0;i<kn;i++){vec3 w=K[i]-P;float r=dot(w,w);w/=sqrt(r);float fl=.90+.10*sin(t*9.+float(i)*2.4)*sin(t*5.3+float(i));float x=fl/(.30+r*1.15);li+=wa*max(dot(n,w)*.75+.25,0.)*x*ab*1.25;}float y=clamp(P.y/5.,0.,1.);li+=vec3(1.,.64,.34)*ab*(.17+.10*max(n.y,0.));if(tz>.01&&k>3.5&&k<4.5){vec2 z=P.xz-vec2(7.6,0.);float w=atan(z.y,z.x)+t*.35,r=length(z);float pk=smoothstep(.30,.0,abs(fract(w*1.9099)-.5))*smoothstep(3.6,.4,r);li+=mix(vec3(1.,.42,.22),vec3(1.,.78,.50),step(.5,fract(w*.95)))*pk*tz*1.6;}vec3 h=normalize(so+v);vec3 co=al*li+gl1*sf*pow(max(dot(n,h),0.),40.)*s*.7;if(k>3.5){vec3 r=reflect(-v,n);for(int i=0;i<kn;i++){vec3 w=normalize(K[i]-P);co+=wa*gl1*pow(max(dot(r,w),0.),24.)*ab*.45;}}float wt=length(max(abs(P.xz)-vec2(11.2,6.6),0.));co=mix(co,hi*.10,smoothstep(0.,.5,wt)*step(k,5.4)*step(4.6,k));co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14);o=vec4(pow(co,vec3(.4545))+(hr(gl_FragCoord.xy)-.5)*.010,1.);}';
    var pr, U = {}, B = {}, fb, tx, lt, SM = 2048;
    function zyl(n) { var o = [], i; for (i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = [Math.cos(a), Math.sin(a)], C = [Math.cos(b), Math.sin(b)]; [[A, 0], [C, 0], [C, 1], [A, 0], [C, 1], [A, 1]].forEach(function (q) { o.push(q[0][0], q[1], q[0][1], q[0][0], 0, q[0][1]); }); [A, C, [0, 0]].forEach(function (q) { o.push(q[0], 1, q[1], 0, 1, 0); }); } return o; }
    function quad() { var o = []; [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]].forEach(function (f) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { var v = [0, 1, 2].map(function (j) { return (f[0][j] + f[1][j] * q[0] + f[2][j] * q[1]) * 0.5; }); o.push(v[0], v[1] + 0.5, v[2], f[0][0], f[0][1], f[0][2]); }); }); return o; }
    function kug() { var o = [], i, j; function p(i, j) { var a = i / 8 * Math.PI, b = j / 12 * 6.2832, v = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; o.push(v[0], v[1], v[2], v[0], v[1], v[2]); } for (i = 0; i < 8; i++) for (j = 0; j < 12; j++) { p(i, j); p(i + 1, j); p(i + 1, j + 1); p(i, j); p(i + 1, j + 1); p(i, j + 1); } return o; }
    if (gl) { try { pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(pr, k); }); ['p', 'n', 'a', 'b', 'f'].forEach(function (n, i) { gl.bindAttribLocation(pr, i, n); }); gl.linkProgram(pr); gl.useProgram(pr); ['m', 'sm', 'sh', 'au', 'so', 'sf', 'hi', 'K', 'kn', 'nur', 'ab', 't', 'tz'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); [['z', zyl(28)], ['q', quad()], ['k', kug()]].forEach(function (q) { B[q[0]] = gl.createBuffer(); B[q[0]].n = q[1].length / 6; gl.bindBuffer(gl.ARRAY_BUFFER, B[q[0]]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[1]), gl.STATIC_DRAW); B[q[0]].i = gl.createBuffer(); }); var karte = function (n) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; }; lt = karte(1); tx = karte(SM); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    /* Fester Raum: Boden, Fachwerk, Balken, Lichterketten */
    var FE = { z: [], q: [], k: [] }, HZ = [0.115, 0.066, 0.038], WA = [0.62, 0.60, 0.56];
    function fq(x, y, z, a, b, e, w, f, k) { FE.q.push([x, y, z, a, b, e, w, f, k]); } (function () { var i, j; fq(0, -0.1, 0, 60, 0.1, 60, 0, [0.2, 0.12, 0.07], 5); fq(0, 0, -TB - 0.25, 2 * LB + 0.6, 4.2, 0.2, 0, WA, 0); fq(-LB - 0.25, 0, 0, 0.2, 4.2, 2 * TB + 0.6, 0, WA, 0); for (i = 0; i <= 8; i++) { var x = -LB + i * LB / 4; fq(x, 0, -TB - 0.10, 0.24, 4.3, 0.16, 0, HZ, 3); } for (i = 0; i < 5; i++) fq(-LB - 0.10, 0, -TB + i * TB / 2, 0.16, 4.3, 0.24, 0, HZ, 3); [1.5, 3.0, 4.2].forEach(function (y) { fq(0, y, -TB - 0.11, 2 * LB + 0.4, 0.2, 0.14, 0, HZ, 3); fq(-LB - 0.11, y, 0, 0.14, 0.2, 2 * TB + 0.4, 0, HZ, 3); }); [1, 3, 6].forEach(function (i) { var x = -LB + (i + 0.5) * LB / 4; fq(x, 1.7, -TB - 0.13, 2.2, 1.3, 0.06, 0, [0.80, 0.88, 0.95], 6); fq(x, 1.7, -TB - 0.09, 0.07, 1.3, 0.05, 0, HZ, 3); fq(x, 2.32, -TB - 0.09, 2.2, 0.06, 0.05, 0, HZ, 3); }); fq(7.6, 0.005, 0, 6.2, 0.03, 5.6, 0, [0, 0, 0], 4); /* Theke und Musik */ fq(9.6, 0, -TB + 0.75, 2.6, 1.08, 0.6, 0, [0.16, 0.095, 0.055], 3); fq(9.6, 1.08, -TB + 0.72, 2.8, 0.06, 0.75, 0, [0.42, 0.40, 0.37], 0); fq(6.1, 0, -TB + 0.75, 1.6, 0.95, 0.6, 0, [0.05, 0.05, 0.05], 0); [5.0, 7.2].forEach(function (x) { fq(x, 0, -TB + 0.7, 0.42, 1.35, 0.4, 0, [0.035, 0.035, 0.037], 0); });
      for (j = 0; j < 5; j++) { var x0 = -LB + 1.0 + j * 4.9; for (i = 0; i <= 26; i++) { var u = i / 26, z = -TB + 0.1 + u * 2 * TB, y = 4.15 - Math.sin(u * Math.PI) * 0.75 - (u > 0.98 ? 0 : 0); FE.k.push([x0 + Math.sin(j) * 0.2, y, z, 0.050, 0.050, 0.050, 0, [1, 0.80, 0.48], 6]); } } })();
    /* Einrichtung nach Gaesten */
    function ein(k, m, x, y, z, a, b, e, w, f, art, r) { ZI[k] = { m: m, z: [x, y, z, a, b, e, w], f: f, art: art, r: r || 0 }; } var ZI = {}, KE = [], WE = [0.80, 0.79, 0.76], ST = [0.74, 0.73, 0.70], BL = [[0.90, 0.36, 0.17], [0.93, 0.62, 0.46], [0.86, 0.84, 0.78]], GN = [0.10, 0.20, 0.085];
    function stuhl(id, x, z, w, r) { var s = Math.sin(w), q = Math.cos(w); ein('s' + id, 'q', x, 0.44, z, 0.42, 0.06, 0.42, w, ST, 2, r); ein('l' + id, 'q', x + s * 0.20, 0.50, z + q * 0.20, 0.40, 0.50, 0.045, w, ST, 2, r); ein('b' + id, 'q', x, 0, z, 0.38, 0.44, 0.38, w, [0.60, 0.59, 0.56], 2, r); }
    function deko(id, x, y, z, r) { ein('kv' + id, 'z', x, y, z, 0.035, 0.26, 0.035, 0, [0.86, 0.83, 0.74], 0, r); ein('kf' + id, 'k', x, y + 0.32, z, 0.028, 0.052, 0.028, 0, [1, 0.86, 0.52], 6, r); for (var i = 0; i < 6; i++) { var a = i * 1.047 + 0.3; ein('bl' + id + i, 'k', x + Math.cos(a) * 0.17, y + 0.06 + (i % 2) * 0.05, z + Math.sin(a) * 0.17, 0.085, 0.075, 0.085, 0, i % 3 === 2 ? GN : BL[i % 3], 0, r); } KE.push([x, y + 0.55, z]); }
    function teller(id, x, y, z, r) { ein('t' + id, 'z', x, y, z, 0.135, 0.018, 0.135, 0, [0.90, 0.89, 0.87], 0, r); }
    var info = '';
    function stellen() { var G = +rG.value, i, j, k; ZI = {}; KE = []; if (form === 'rund') { var T = Math.ceil(G / 8), sp = Math.min(5, Math.max(2, Math.ceil(T / 4))), ze = Math.ceil(T / sp), n = 0; for (i = 0; i < T; i++) { var s = Math.floor(i / ze), r = i % ze, inr = Math.min(ze, T - s * ze), x = -9.1 + (sp === 1 ? 6 : s * 13.0 / Math.max(3.9, sp - 0.05 * sp)) * (sp < 4 ? 1.25 : 1) + (sp < 3 ? 1.6 : 0), z = (r - (inr - 1) / 2) * 3.15; if (sp >= 5) x = -9.25 + s * 3.02; ein('ta' + i, 'z', x, 0.0, z, 0.86, 0.74, 0.86, 0, WE, 2, i * 0.03); ein('tp' + i, 'z', x, 0.735, z, 0.90, 0.022, 0.90, 0, [0.84, 0.83, 0.80], 0, i * 0.03); deko(i, x, 0.757, z, i * 0.03); for (k = 0; k < 8 && n < G; k++, n++) { var a = k / 8 * 6.2832 + 0.39; stuhl(n, x + Math.sin(a) * 1.18, z + Math.cos(a) * 1.18, a, i * 0.03 + 0.1); teller(n, x + Math.sin(a) * 0.66, 0.757, z + Math.cos(a) * 0.66, i * 0.03 + 0.15); } } info = G + ' Gäste an ' + T + (T === 1 ? ' runden Tisch' : ' runden Tischen') + ' zu acht.'; }
      else { var pl = [], n2 = 0, mo = []; if (form === 'lang') { var re = G <= 40 ? 2 : G <= 96 ? 3 : 4, je = Math.ceil(G / re / 2), M = Math.ceil(je / 3); for (j = 0; j < re; j++) { var z1 = (j - (re - 1) / 2) * (re === 4 ? 3.05 : 3.7); for (i = 0; i < M; i++) mo.push([-9.7 + 0.95 + i * 1.9, z1, 0]); } for (i = 0; i < je; i++) for (j = 0; j < re; j++) { var z2 = (j - (re - 1) / 2) * (re === 4 ? 3.05 : 3.7), x2 = -9.7 + 0.32 + i * 0.633; pl.push([x2, z2 + 0.78, 0, 0, 0.27], [x2, z2 - 0.78, Math.PI, 0, -0.27]); } info = G + ' Gäste an ' + re + ' langen Tafeln, jede ' + (M * 1.9).toFixed(1).replace('.', ',') + ' Meter.'; }
        else { var Q = Math.min(G, 100), sei = Math.ceil((Q - 14) / 2 / (Q > 60 ? 2 : 1)), Ms = Math.max(1, Math.ceil(sei / 3)); for (i = 0; i < 5; i++) mo.push([-9.3, (i - 2) * 1.9, 1]); for (i = 0; i < Ms; i++) { mo.push([-9.3 + 1.37 + i * 1.9, -3.8 - 0.5 + 0.0, 0], [-9.3 + 1.37 + i * 1.9, 4.3, 0]); } for (i = 0; i < 14; i++) pl.push([-9.3 - 0.78, (i - 6.5) * 0.64, -Math.PI / 2, -0.27, 0]); for (i = 0; i < sei; i++) { var x3 = -9.3 + 0.75 + i * 0.633; pl.push([x3, -4.3 - 0.78, Math.PI, 0, -0.27], [x3, 4.3 + 0.78, 0, 0, 0.27]); } if (Q > 60) for (i = 0; i < sei; i++) { var x4 = -9.3 + 0.75 + (i + 0.0) * 0.633; pl.push([x4, -4.3 + 0.78, 0, 0, 0.27], [x4, 4.3 - 0.78, Math.PI, 0, -0.27]); } info = G > 100 ? 'Die U-Form reicht für 100 Gäste. Für ' + G + ' nehmen Sie besser lange Tafeln.' : Q + ' Gäste sitzen im U, das Brautpaar in der Mitte.'; G = Q; }
        mo.forEach(function (m, i) { var qx = m[2] ? 0.86 : 1.88, qz = m[2] ? 1.88 : 0.86; ein('ta' + i, 'q', m[0], 0.70, m[1], qx, 0.06, qz, 0, WE, 2, i * 0.03); ein('tp' + i, 'q', m[0], 0.22, m[1], qx + 0.01, 0.50, qz + 0.01, 0, [0.76, 0.75, 0.72], 2, i * 0.03); if (mo.length < 23 || i % 2 === 0) deko(i, m[0], 0.76, m[1], i * 0.03); }); pl.slice(0, G).forEach(function (q, i) { stuhl(i, q[0], q[1], q[2], i * 0.006 + 0.1); teller(i, q[0] - (q[3] ? -0.51 : 0) * 1, 0.76, q[1] - (q[4] ? Math.sign(q[4]) * 0.51 : 0), i * 0.006 + 0.15); }); }
      Object.keys(ZI).forEach(function (k) { var z = ZI[k], a = IT[k]; if (a && a.m === z.m) { a.v = a.p.slice(); a.z = z.z; a.f = z.f; a.art = z.art; a.t0 = t + z.r * 0.7; a.weg = false; } else { var v = z.z.slice(); v[1] += 5.5; IT[k] = { m: z.m, v: v, z: z.z, p: v.slice(), f: z.f, art: z.art, t0: t + 0.1 + z.r, weg: false }; } }); Object.keys(IT).forEach(function (k) { var a = IT[k]; if (!ZI[k] && !a.weg) { a.v = a.p.slice(); a.z = a.p.slice(); a.z[1] += 5.5; a.t0 = t; a.weg = true; } }); var mx = -99; Object.keys(ZI).forEach(function (k) { if (k[0] === 's') mx = Math.max(mx, ZI[k].z[0]); }); info += mx < 4.3 ? ' Die Tanzfläche bleibt frei.' : ' Es wird eng an der Tanzfläche.'; }
    var X = new Float32Array(12 * 4200);
    function weich(u) { u = Math.max(0, Math.min(1, u)); return 1 - Math.pow(1 - u, 3); }
    function gleiten(alles) { Object.keys(IT).forEach(function (k) { var a = IT[k], u = alles ? 1 : weich((t - a.t0) / 0.75), i; for (i = 0; i < 7; i++) { var w = a.z[i] - a.v[i]; if (i === 6) w = Math.atan2(Math.sin(w), Math.cos(w)); a.p[i] = a.v[i] + w * u; } if (a.weg && u >= 1) delete IT[k]; }); }
    function zeichne(m) { var j = 0, o; function s(p, f, k) { o = j * 12; X[o] = p[0]; X[o + 1] = p[1]; X[o + 2] = p[2]; X[o + 3] = 0; X[o + 4] = p[3]; X[o + 5] = p[4]; X[o + 6] = p[5]; X[o + 7] = p[6]; X[o + 8] = f[0]; X[o + 9] = f[1]; X[o + 10] = f[2]; X[o + 11] = k; j++; } FE[m].forEach(function (q) { s(q, q[7], q[8]); }); Object.keys(IT).forEach(function (k) { var a = IT[k]; if (a.m === m) s(a.p, a.f, a.art); }); if (!j) return; gl.bindBuffer(gl.ARRAY_BUFFER, B[m]); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, B[m].i); gl.bufferData(gl.ARRAY_BUFFER, X.subarray(0, j * 12), gl.DYNAMIC_DRAW); [2, 3, 4].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 2) * 16); gl.vertexAttribDivisor(i, 1); }); gl.drawArraysInstanced(gl.TRIANGLES, 0, B[m].n, j); }
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function blick(e, z) { var f = norm([z[0] - e[0], z[1] - e[1], z[2] - e[2]]), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; }
    function mix(a, b, k) { k = Math.max(0, Math.min(1, k)); return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
    function male() { if (!gl) return; var tag = Math.max(0, Math.min(1, (20.5 - zeit) / 3.5)), hoe = Math.max(0.16, 0.95 - (zeit - 14) * 0.115), so = norm([0.35 + (zeit - 14) * 0.13, hoe, 0.75]), sf = mix([0.10, 0.12, 0.22], mix([1.5, 0.72, 0.30], [1.75, 1.58, 1.32], (19 - zeit) / 3), tag), hi = mix([0.030, 0.036, 0.062], [0.44, 0.48, 0.54], tag * 0.9), ab = Math.max(0, Math.min(1, (zeit - 16.5) / 3)), g = 13.5, so2 = [so[0] * 26, so[1] * 26, so[2] * 26], sm = mul([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / 26, 0, 0, 0, 0, 1], blick(so2, [0, 0, 0])), k3 = [], i;
      gl.useProgram(pr); gl.uniform1i(U.sh, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lt); gl.uniformMatrix4fv(U.m, false, sm); gl.uniformMatrix4fv(U.sm, false, sm); gl.uniform1f(U.nur, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); zeichne('q'); zeichne('z'); zeichne('k'); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tx); gl.viewport(0, 0, c.width, c.height); var bg = mix([0.055, 0.058, 0.078], [0.62, 0.68, 0.72], tag); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      Object.keys(IT).forEach(function (k) { if (k.slice(0, 2) === 'kf' && k3.length < 72) { var p = IT[k].p; k3.push(p[0], p[1] + 0.22, p[2]); } }); gl.uniform3fv(U.K, new Float32Array(k3.length ? k3 : [0, -9, 0])); gl.uniform1i(U.kn, k3.length / 3); gl.uniform3fv(U.so, so); gl.uniform3fv(U.sf, sf); gl.uniform3fv(U.hi, hi); gl.uniform1f(U.nur, 0); gl.uniform1f(U.ab, ab); gl.uniform1f(U.t, t); gl.uniform1f(U.tz, Math.max(0, Math.min(1, (zeit - 20.6) / 1.2)));
      var s = W < 900, as = W / H, fo = 2.5, bh = s ? 430 : H, wi = 0.42 + dreh, el = 0.70, dist = s ? 30 * H / bh * 0.60 / Math.min(1, as * 1.35) * 0.93 : Math.max(24.5, 41 / as), z = [s ? -0.6 : 0, 0.6, 0], e = [z[0] + Math.sin(wi) * Math.cos(el) * dist, z[1] + Math.sin(el) * dist, z[2] + Math.cos(wi) * Math.cos(el) * dist], P = [fo / as, 0, 0, 0, 0, fo, 0, 0, s ? 0 : -0.07, s ? -(1 - bh / H) + 0.13 : -0.10, -1.01, -1, 0, 0, -1, 0]; gl.uniform3fv(U.au, e); gl.uniformMatrix4fv(U.m, false, mul(P, blick(e, z))); zeichne('q'); zeichne('z'); zeichne('k'); }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    function euro(x) { return Math.round(x).toLocaleString('de-DE') + ' €'; }
    var NF = { rund: 'runde Tische', lang: 'lange Tafeln', u: 'U-Form' };
    function rechnen() { var G = +rG.value, u = +rU.value; soll = u; rG.style.setProperty('--voll', (G - 20) / 1.4 + '%'); rU.style.setProperty('--voll', (u - 14) * 10 + '%'); box.querySelector('[data-gaeste]').textContent = G; box.querySelector('[data-uhr]').textContent = u + ' Uhr'; satz.textContent = info; box.querySelector('[data-preis]').textContent = euro(3900 + G * 89); box.querySelector('[data-preistext]').textContent = 'Samstag mit Essen und Getränken'; box.querySelector('[data-sweiter]').dataset.setze = 'Gäste=' + G + '|Tische=' + NF[form]; }
    function neu() { stellen(); rechnen(); if (RUHIG) { gleiten(true); gleiten(true); zeit = soll; t = 3; male(); } else wecken(); }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; zeit += (soll - zeit) * (1 - Math.exp(-dt * 3)); if (!zug) dreh += (Math.sin(t * 0.12) * 0.10 - dreh) * (1 - Math.exp(-dt * 0.6)); gleiten(); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    function wecken() { if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    rG.addEventListener('input', neu); rU.addEventListener('input', function () { rechnen(); if (RUHIG) { zeit = soll; male(); } else wecken(); }); wahl(box, 'tische', function (k) { form = k; neu(); });
    c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh]; }); addEventListener('pointermove', function (e) { if (zug) dreh = Math.max(-0.40, Math.min(0.55, zug[1] - (e.clientX - zug[0]) * 0.004)); }); addEventListener('pointerup', function () { zug = null; }); addEventListener('pointercancel', function () { zug = null; });
    mass(); if (RUHIG) { neu(); return; } stellen(); rechnen(); zeit = 17; var leer = IT; IT = {}; male(); IT = leer; var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { if (!gez) { gez = true; IT = {}; stellen(); } wecken(); } }, { threshold: 0.3 }).observe(box);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  saal();
})();
