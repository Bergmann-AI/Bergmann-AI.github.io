/* Vorlage "Spedition" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Ladehof.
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
  var ZEITEN = [[], [6, 18], [6, 18], [6, 18], [6, 18], [6, 16], []];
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

  /* Ladehof: Paletten und Fahrzeuge aus einzelnen Teilen mit echtem Schattenwurf. Reicht der Platz nicht, kommt der groessere Wagen. */
  function laden() {
    var box = document.querySelector('[data-laden]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), rP = box.querySelector('#paletten'), rK = box.querySelector('#strecke'), W, H, d, t = 0, sicht = false, an = false, letzt = 0, fein = 1, takt = [], dreh = 0, zug = null, X = new Float32Array(16 * 3200), wach = 0;
    var VS = '#version 300 es\nprecision highp float;in vec3 p,n;in vec4 a,b,f,e;uniform mat4 m,sm;out vec3 P,N,L;out vec4 S,F;void main(){vec3 q=p*b.xyz;float c=cos(e.x),s=sin(e.x);q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);vec3 k=n/max(b.xyz,vec3(.001));k=vec3(k.x*c-k.y*s,k.x*s+k.y*c,k.z);L=p*b.xyz;q+=a.xyz;P=q;N=k;F=f;S=sm*vec4(q,1.);gl_Position=m*vec4(q,1.);}';
    var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 P,N,L;in vec4 S,F;uniform sampler2DShadow sh;uniform vec3 au,so,hg;uniform float nur,rl,dx;out vec4 o;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}void main(){float k=F.w;if(nur>.5){if(k>6.5)discard;o=vec4(1.);return;}vec3 n=normalize(N),v=normalize(au-P),al=F.rgb;float g=.04,po=40.;if(k>7.5)discard;if(k>5.5){vec2 q=vec2(P.x+rl,P.z);float r=ns(q*5.)*.5+ns(q*17.)*.5;al=mix(vec3(.30,.32,.33),vec3(.40,.42,.43),r);float li=smoothstep(.09,.07,abs(P.z-3.6))+smoothstep(.09,.07,abs(P.z+3.3))*step(.45,fract(q.x/6.));al=mix(al,vec3(.86,.87,.86)*(.85+.2*r),clamp(li,0.,1.));}else if(k>4.5){float w=length(L.xy);al=vec3(.028)*(1.+.5*step(.5,fract(atan(L.y,L.x)*5.1)))*step(.0,w);g=.03;}else if(k>3.5){g=1.3;po=90.;}else if(k>2.5){al*=.62+.62*ns(vec2(dot(L,vec3(3.,11.,7.)),L.z*2.+L.x));}else if(k>1.5){float y=L.y*3.4,x=(abs(n.x)>.5?L.z:L.x);vec2 z=vec2(x*2.5+.5*floor(y),y);al*=(.80+.28*hr(floor(z)+floor(P.x*1.3)))*(.93+.1*ns(z*9.));vec2 fz=abs(fract(z)-.5);al*=1.-.5*smoothstep(.475,.495,max(fz.x*1.0,fz.y));if(abs(n.y)<.5)al=mix(al,vec3(.70,.55,.34)*1.05,smoothstep(.060,.050,abs(fz.x-.0))*.55);g=.22;po=24.;}else if(k>.5){float fa=sin(L.x*7.)*.5+.5;al*=.86+.2*fa*step(abs(n.y),.5);g=.16;po=20.;}float di=max(dot(n,so),0.),s=1.;vec3 q=S.xyz*.5+.5;if(all(lessThan(abs(q.xy-.5),vec2(.495)))){s=0.;q.z-=.0009+.0016*(1.-di);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.5/2048.,q.z));s/=9.;}vec3 li=vec3(1.42,1.36,1.24)*di*s+mix(vec3(.30,.32,.32),vec3(.50,.56,.60),n.y*.5+.5);vec3 co=al*li;vec3 h=normalize(so+v),r=reflect(-v,n);co+=g*pow(max(dot(n,h),0.),po)*s*.8;if(k>3.5&&k<4.5)co+=mix(vec3(.10,.12,.13),vec3(.62,.74,.80),smoothstep(-.1,.5,r.y))*(.10+.6*pow(1.-max(dot(n,v),0.),3.));else co+=g*.5*pow(1.-max(dot(n,v),0.),4.)*vec3(.7,.8,.85);if(k>5.5){float e=length(vec2(P.x*.42,P.z+1.));co=mix(co,hg,smoothstep(9.,22.,e));if(P.z<-7.)co=mix(co,hg,smoothstep(-7.,-16.,P.z));}co=co/(1.+max(max(co.r,max(co.g,co.b))-.9,0.)*.7);o=vec4(pow(co,vec3(.4545))+(hr(gl_FragCoord.xy)-.5)*.008,1.);}';
    var pr, U = {}, B = {}, fb, tx, lt, SM = 2048;
    function wuerfel() { var o = []; [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]].forEach(function (f) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { [0, 1, 2].forEach(function (j) { o.push((f[0][j] + f[1][j] * q[0] + f[2][j] * q[1]) * 0.5); }); o.push(f[0][0], f[0][1], f[0][2]); }); }); return o; }
    function rolle() { var o = [], i, N = 30; for (i = 0; i < N; i++) { var a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [Math.cos(a), Math.sin(a)], C = [Math.cos(b), Math.sin(b)]; [[A, -0.5], [C, -0.5], [C, 0.5], [A, -0.5], [C, 0.5], [A, 0.5]].forEach(function (q) { o.push(q[0][0], q[0][1], q[1], q[0][0], q[0][1], 0); }); [0.5, -0.5].forEach(function (z) { [A, C, [0, 0]].forEach(function (q) { o.push(q[0], q[1], z, 0, 0, z * 2); }); }); } return o; }
    /* Fahrerhaus: Seitenriss mit schraeger Scheibe, in die Tiefe gezogen */
    function haus() { var o = [], K = [[-0.5, 0], [0.47, 0], [0.5, 0.05], [0.5, 0.42], [0.40, 0.90], [0.30, 1], [-0.5, 1]], i; for (i = 0; i < K.length; i++) { var a = K[i], b = K[(i + 1) % K.length], n = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(n[0], n[1]); n = [n[0] / l, n[1] / l]; [[a, -0.5], [b, -0.5], [b, 0.5], [a, -0.5], [b, 0.5], [a, 0.5]].forEach(function (q) { o.push(q[0][0], q[0][1], q[1], n[0], n[1], 0); }); if (i > 0 && i < K.length - 1) [0.5, -0.5].forEach(function (z) { [K[0], K[i], K[i + 1]].forEach(function (q) { o.push(q[0], q[1], z, 0, 0, z * 2); }); }); } return o; }
    if (gl) { try { pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(pr, k); }); ['p', 'n', 'a', 'b', 'f', 'e'].forEach(function (n, i) { gl.bindAttribLocation(pr, i, n); }); gl.linkProgram(pr); gl.useProgram(pr); ['m', 'sm', 'sh', 'au', 'so', 'hg', 'nur', 'rl', 'dx'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); [['q', wuerfel()], ['r', rolle()], ['h', haus()]].forEach(function (q) { B[q[0]] = gl.createBuffer(); B[q[0]].n = q[1].length / 6; gl.bindBuffer(gl.ARRAY_BUFFER, B[q[0]]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[1]), gl.STATIC_DRAW); B[q[0]].i = gl.createBuffer(); }); var karte = function (n) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; }; lt = karte(1); tx = karte(SM); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    var WE = [0.80, 0.82, 0.82], PL = [0.012, 0.185, 0.19], DU = [0.035, 0.040, 0.044], ST = [0.46, 0.48, 0.49], HO = [0.56, 0.38, 0.20], KA = [[0.55, 0.36, 0.19], [0.62, 0.43, 0.24], [0.50, 0.32, 0.17]], RO = [0.62, 0.03, 0.03], GE = [0.95, 0.55, 0.06], T;
    function te(m, x, y, z, a, b, e, f, k, r) { T[m].push([x, m === 'q' ? y + b / 2 : y, z, a, b, e, f, k, r || 0]); }
    var WG = [{ n: 'Transporter', max: 5, lang: 3.5, km: 1.05, fix: 60, bo: 0.75, hoch: 1.75, b: 2.0 }, { n: 'Lastwagen 7,5 Tonnen', max: 15, lang: 6.2, km: 1.45, fix: 90, bo: 1.05, hoch: 2.35, b: 2.48 }, { n: 'Sattelzug', max: 33, lang: 13.6, km: 1.95, fix: 140, bo: 1.15, hoch: 2.70, b: 2.50 }];
    function rad(x, z, r, br, rl) { te('r', x, r, z, r, r, br, DU, 5, -rl / r); te('r', x, r, z + Math.sign(z) * 0.02, r * 0.58, r * 0.58, br, ST, 0, -rl / r); te('r', x, r, z + Math.sign(z) * 0.05, r * 0.20, r * 0.20, br, DU, 0, -rl / r); [0, 1, 2, 3, 4].forEach(function (i) { var a = i * 1.2566 - rl / r; te('r', x + Math.cos(a) * r * 0.38, r + Math.sin(a) * r * 0.38, z + Math.sign(z) * 0.035, r * 0.09, r * 0.09, br, DU, 0, 0); }); }
    /* x: Mitte Ladeflaeche; vorn ist rechts */
    function wagen(w, x, rl, plane) { var G = WG[w], L = G.lang, b = G.b, h = G.bo, x0 = x - L / 2, x1 = x + L / 2, i; te('q', x, h - 0.16, 0, L + 0.1, 0.16, b, DU, 0); te('q', x, h - 0.04, 0, L, 0.04, b - 0.06, HO, 3); te('q', x, h - 0.10, b / 2, L + 0.12, 0.13, 0.05, ST, 0); te('q', x, h + G.hoch, 0, L + 0.12, 0.09, b + 0.04, WE, 0); te('q', x1 + 0.02, h, 0, 0.08, G.hoch, b, WE, 0); te('q', x, h, -b / 2, L, G.hoch, 0.04, PL, 1); [x0 + 0.03, x1 - 0.03].forEach(function (X) { [b / 2, -b / 2].forEach(function (z) { te('q', X, h, z, 0.09, G.hoch, 0.09, ST, 0); }); }); if (L > 9) [x0 + L / 3, x0 + 2 * L / 3].forEach(function (X) { te('q', X, h, b / 2 - 0.03, 0.06, G.hoch, 0.05, ST, 0); }); var za = 0.55 + (L * 0.985 - 0.55) * plane, zz = Math.max(3, Math.round(za * 4)); for (i = 0; i < zz; i++) te('q', x1 - 0.08 - (i + 0.5) * za / zz, h + 0.02, b / 2 + 0.02 + (i % 2 ? 0.035 : 0) * (1 - plane * 0.7), za / zz + 0.01, G.hoch - 0.06, 0.045 + 0.05 * (1 - plane), PL, 1); te('q', x, h + G.hoch - 0.10, b / 2 + 0.03, L + 0.08, 0.14, 0.05, WE, 0); te('q', x0 - 0.04, h - 0.45, 0, 0.08, 0.18, b, DU, 0); [-1, 1].forEach(function (s) { te('q', x0 - 0.07, h - 0.30, s * (b / 2 - 0.22), 0.05, 0.13, 0.36, RO, 0); });
      if (w === 2) { [0, 1, 2].forEach(function (k) { [-1, 1].forEach(function (s) { rad(x0 + 2.35 + k * 1.31, s * (b / 2 - 0.19), 0.50, 0.36, rl); }); }); te('q', x0 + 3.65, h - 0.36, b / 2 - 0.05, 4.1, 0.12, 0.05, DU, 0); te('q', x + 1.3, 0.55, 0, 3.4, 0.42, b - 0.5, DU, 0); te('q', x1 - 3.5, 0.10, 0.6, 0.14, h - 0.2, 0.14, ST, 0); var zx = x1 - 1.0; te('q', zx + 0.3, 0.82, 0, 6.0, 0.20, 0.9, DU, 0); [-1, 1].forEach(function (s) { rad(zx - 0.55, s * (b / 2 - 0.24), 0.52, 0.46, rl); rad(zx + 3.15, s * (b / 2 - 0.19), 0.52, 0.34, rl); te('r', zx + 1.35, 0.68, s * 0.92, 0.34, 0.34, 0.1, ST, 0); te('q', zx + 1.35, 0.42, s * 0.95, 1.3, 0.55, 0.55, ST, 0); }); kabine(zx + 3.05, 0.62, 2.28, 3.05, 2.46, true); }
      else { var vr = w ? 0.42 : 0.35, kx = w ? x1 + 1.12 : x1 + 0.98, kl = w ? 1.95 : 1.75; te('q', x + 0.9, vr + 0.18, 0, L + 1.6, 0.16, 0.9, DU, 0); [-1, 1].forEach(function (s) { rad(x0 + (w ? 1.55 : 0.95), s * (b / 2 - (w ? 0.24 : 0.16)), vr, w ? 0.46 : 0.24, rl); rad(kx + 0.12, s * (b / 2 - (w ? 0.20 : 0.16)), vr, w ? 0.28 : 0.24, rl); }); te('q', x0 + (w ? 1.55 : 0.95), vr * 2 + 0.04, b / 2 - 0.12, vr * 2.5, 0.05, 0.34, DU, 0); kabine(kx, w ? 0.52 : 0.40, kl, w ? 2.15 : 1.75, b - 0.08, false); } }
    function kabine(x, y, l, h, b, gr) { te('h', x, y, 0, l, h, b, WE, 0.0); te('h', x + 0.012, y + h * 0.455, 0, l, h * 0.43, b - 0.22, [0.02, 0.03, 0.035], 4); te('q', x + l * 0.13, y + h * 0.44, 0, l * 0.44, h * 0.34, b + 0.02, [0.02, 0.03, 0.035], 4); te('q', x, y + 0.02, 0, l + 0.06, 0.34, b + 0.03, DU, 0); te('q', x, y + h * 0.36, 0, l + 0.015, h * 0.035, b + 0.012, PL, 0); [-1, 1].forEach(function (s) { te('q', x + l * 0.5, y + 0.42, s * (b / 2 - 0.30), 0.06, 0.17, 0.42, [0.95, 0.95, 0.90], 4); te('q', x + l * 0.5 + 0.02, y + 0.12, s * (b / 2 - 0.25), 0.04, 0.10, 0.26, GE, 0); te('q', x + l * 0.42, y + h * 0.48, s * (b / 2 + 0.14), 0.10, h * 0.22, 0.20, DU, 0); te('q', x - l * 0.12, y + h * 0.30, s * (b / 2 + 0.012), 0.20, 0.05, 0.03, DU, 0); }); te('q', x + l * 0.5, y + 0.66, 0, 0.05, h * 0.13, b * 0.62, DU, 0); if (gr) { te('h', x - 0.35, y + h, 0, 1.45, 0.72, b - 0.2, WE, 0); te('q', x - l * 0.60, y + 0.2, b / 2 - 0.16, 0.5, h * 1.02, 0.05, WE, 0); te('q', x - l * 0.60, y + 0.2, -b / 2 + 0.16, 0.5, h * 1.02, 0.05, WE, 0); } }
    function palette(x, y, z, nr) { var i, j, h = 1.15 + 0.35 * ((nr * 7) % 5) / 5; [-1, 0, 1].forEach(function (s) { te('q', x, y, z + s * 0.52, 0.80, 0.022, 0.12, HO, 3); [-1, 0, 1].forEach(function (q) { te('q', x + q * 0.34, y + 0.022, z + s * 0.52, 0.11, 0.09, 0.13, HO, 3); }); }); for (i = 0; i < 5; i++) te('q', x - 0.34 + i * 0.17, y + 0.112, z, 0.12, 0.022, 1.2, HO, 3); te('q', x, y + 0.135, z, 0.76, h, 1.15, KA[nr % 3], 2); }
    /* Zustand: welcher Wagen steht da, wie viele Paletten sind drauf */
    var Z = { w: 1, x: 0, zu: 0, phase: 'laden', rl: 0, v: 0 }, PA = [];
    function brauch() { var n = +rP.value; return n <= 5 ? 0 : n <= 15 ? 1 : 2; }
    function platz(w, i) { var G = WG[w]; if (w === 0) return [G.lang / 2 - 0.45 - Math.floor(i / 1) * 0.0 - i * 0.66 * 1.0, 0]; var q = Math.floor(i / 3), r = i % 3; return [G.lang / 2 - 0.62 - q * 1.22, (r - 1) * 0.81]; }
    function setze(alles) { var n = +rP.value, i; while (PA.length < n) PA.push({ u: alles ? 1 : -0.09 * (PA.length - (setze.von || 0)) }); for (i = 0; i < PA.length; i++) PA[i].weg = i >= n; }
    function weich(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    function szene() { T = { q: [], r: [], h: [] }; te('q', 0, -0.05, -4, 160, 0.05, 60, [0.4, 0.4, 0.4], 6); wagen(Z.w, Z.x, Z.rl, Z.zu); var G = WG[Z.w]; PA.forEach(function (q, i) { if (q.u <= 0) return; if (i >= G.max) return; var p = platz(Z.w, i), a = weich(q.u / 0.55), b = weich((q.u - 0.5) / 0.5), y = G.bo + 0.02 + (1 - weich((q.u - 0.35) / 0.4)) * 0.75, z = p[1] + (1 - b) * 3.6; if (Z.w === 0 || Z.w > 0) { if (Z.w === 0) { T.dreh = 0; } palette2(Z.x + p[0], y - (1 - a) * (y - 0.0), z + (1 - a) * 3.0, i, Z.w); } }); }
    function palette2(x, y, z, nr, w) { if (w === 0) { palette(x, y, z, nr); return; } /* quer: 1,20 in Fahrtrichtung */ var h = 1.15 + 0.35 * ((nr * 7) % 5) / 5, i; [-1, 0, 1].forEach(function (s) { te('q', x + s * 0.52, y, z, 0.12, 0.022, 0.78, HO, 3); [-1, 0, 1].forEach(function (q) { te('q', x + s * 0.52, y + 0.022, z + q * 0.33, 0.13, 0.09, 0.11, HO, 3); }); }); for (i = 0; i < 5; i++) te('q', x, y + 0.112, z - 0.33 + i * 0.165, 1.2, 0.022, 0.115, HO, 3); te('q', x, y + 0.135, z, 1.15, h, 0.75, KA[nr % 3], 2); }
    function zeichne(m) { var j = 0; T[m].forEach(function (q) { var o = j * 16; X[o] = q[0]; X[o + 1] = q[1]; X[o + 2] = q[2]; X[o + 4] = q[3]; X[o + 5] = q[4]; X[o + 6] = q[5]; X[o + 8] = q[6][0]; X[o + 9] = q[6][1]; X[o + 10] = q[6][2]; X[o + 11] = q[7]; X[o + 12] = q[8]; j++; }); if (!j) return; gl.bindBuffer(gl.ARRAY_BUFFER, B[m]); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, B[m].i); gl.bufferData(gl.ARRAY_BUFFER, X.subarray(0, j * 16), gl.DYNAMIC_DRAW); [2, 3, 4, 5].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, (i - 2) * 16); gl.vertexAttribDivisor(i, 1); }); gl.drawArraysInstanced(gl.TRIANGLES, 0, B[m].n, j); }
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function blick(e, z) { var f = norm([z[0] - e[0], z[1] - e[1], z[2] - e[2]]), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; }
    var ka = 9;
    function male() { if (!gl) return; szene(); var so = norm([-0.45, 0.95, 0.62]), g = 12.5, sm = mul([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / 30, 0, 0, 0, 0, 1], blick([so[0] * 28 + 1, so[1] * 28, so[2] * 28], [1, 0, 0])), hg = [0.843, 0.877, 0.879], s = W < 900, as = W / H, wi = 0.30 + dreh, el = 0.20, fo = 3.4, br = ka * (s ? 1.02 : 1.06), di = Math.max(br * fo / as / 0.93, s ? 9 : 5.2 * fo / 1.75), z = [ka * 0.075, s ? 1.55 : 1.62, 0], e = [z[0] + Math.sin(wi) * Math.cos(el) * di, z[1] + Math.sin(el) * di, z[2] + Math.cos(wi) * Math.cos(el) * di], A = mul([fo / as, 0, 0, 0, 0, fo, 0, 0, 0, s ? 0.05 : 0.12, -1.004, -1, 0, 0, -2, 0], blick(e, z)); gl.useProgram(pr); gl.uniform1i(U.sh, 0); gl.bindTexture(gl.TEXTURE_2D, lt); gl.uniformMatrix4fv(U.m, false, sm); gl.uniformMatrix4fv(U.sm, false, sm); gl.uniform1f(U.nur, 1); gl.uniform1f(U.rl, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); var bo = T.q.shift(); zeichne('q'); zeichne('r'); zeichne('h'); T.q.unshift(bo); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tx); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0.9255, 0.9425, 0.9435, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, A); gl.uniform3fv(U.au, e); gl.uniform3fv(U.so, so); gl.uniform3fv(U.hg, hg); gl.uniform1f(U.nur, 0); zeichne('q'); zeichne('r'); zeichne('h'); }
    function mass() { W = c.clientWidth; H = c.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    function euro(x) { return Math.round(x / 5) * 5; }
    function rechnen() { var n = +rP.value, km = +rK.value, w = brauch(), G = WG[w], st = km / (w ? 68 : 82), pr2 = euro(G.fix + km * G.km), pausen = Math.floor(st / 4.5) * 0.75, ges = st + pausen; rP.style.setProperty('--voll', (n - 1) / 0.32 + '%'); rK.style.setProperty('--voll', (km - 20) / 8.8 + '%'); box.querySelector('[data-pal]').textContent = n; box.querySelector('[data-km]').textContent = km + ' km'; box.querySelector('[data-satz]').textContent = (n === 1 ? 'Eine Palette braucht ' : n + ' Paletten brauchen ') + (n * 0.4).toLocaleString('de-DE', { minimumFractionDigits: 1 }) + ' Lademeter. Dafür schicken wir den ' + (w === 1 ? 'Lastwagen mit 7,5 Tonnen.' : G.n + '.'); box.querySelector('[data-preis]').textContent = 'ca. ' + pr2.toLocaleString('de-DE') + ' €'; box.querySelector('[data-zeit]').textContent = ges > 9 ? 'Ankunft am nächsten Tag' : 'rund ' + Math.max(1, Math.round(ges)) + (Math.round(ges) > 1 ? ' Stunden' : ' Stunde') + ' unterwegs'; box.querySelector('[data-lweiter]').dataset.setze = 'Paletten=' + n + '|Wagen=' + G.n; }
    var ZK = [4.7, 6.9, 10.6];
    function schritt(dt) { var w = brauch(); if (Z.phase === 'laden' && w !== Z.w) { Z.phase = 'weg'; Z.v = 0; } if (Z.phase === 'weg') { Z.zu = Math.min(1, Z.zu + dt * 2.4); if (Z.zu >= 1) { Z.v = Math.min(26, Z.v + dt * 22); Z.x += Z.v * dt; Z.rl += Z.v * dt; if (Z.x > 24 + ka) { Z.w = w; Z.x = -26 - ka; Z.phase = 'da'; setze.von = 0; PA.forEach(function (q, i) { q.u = -0.07 * i; }); } } } else if (Z.phase === 'da') { var v = Math.min(26, Math.max(0.5, -Z.x * 2.1)); Z.x = Math.min(0, Z.x + v * dt); Z.rl += v * dt; Z.zu = 1; if (Z.x > -0.02) { Z.x = 0; Z.phase = 'laden'; } } else { Z.zu = Math.max(0, Z.zu - dt * 1.6); if (Z.zu < 0.15) PA.forEach(function (q) { q.u += q.weg ? -dt * 2.2 : q.u < 1 ? dt * 1.25 : 0; q.u = Math.min(1, q.u); }); PA = PA.filter(function (q) { return !(q.weg && q.u <= 0); }); } ka += (ZK[Z.phase === 'weg' ? Z.w : Z.w] - ka) * (1 - Math.exp(-dt * 2.2)); if (!zug) dreh += (Math.sin(t * 0.25) * 0.05 - dreh) * (1 - Math.exp(-dt)); }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; schritt(dt); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    function neu() { setze.von = PA.length; setze(RUHIG); rechnen(); if (RUHIG) { PA = PA.filter(function (q) { return !q.weg; }); PA.forEach(function (q) { q.u = 1; }); Z.w = brauch(); ka = ZK[Z.w]; male(); } }
    rP.addEventListener('input', neu); rK.addEventListener('input', rechnen); c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh]; }); addEventListener('pointermove', function (e) { if (zug) dreh = Math.max(-0.75, Math.min(0.55, zug[1] - (e.clientX - zug[0]) * 0.005)); }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); });
    mass(); if (RUHIG) { neu(); return; } neu(); Z.w = brauch(); ka = ZK[Z.w]; Z.x = -26; Z.phase = 'da'; Z.zu = 1; male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.25 }).observe(c);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  laden();
})();
