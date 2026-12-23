/* Vorlage "Museum" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Krug aus Scherben.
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
  var ZEITEN = [[11, 18], [], [10, 17], [10, 17], [10, 20], [10, 17], [11, 18]];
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

  /* Krug aus Scherben: Bruchlinien entstehen im Shader, jede Scherbe hat eigene Lage und eigenen Zeitpunkt. */
  function krug() {
    var box = document.querySelector('[data-krug]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), reg = box.querySelector('#zeit'), satz = box.querySelector('[data-satz]'), knoepfe = box.querySelectorAll('[data-wert]'), W, H, d, p = 1, ziel = 1, dreh = 0.35, dv = 0, zug = null, t = 0, sicht = false, an = false, letzt = 0, wort = '', gezogen = false, fein = 1, takt = [];
    var PR = [0.50, 0.465, 0.60, 0.72, 0.80, 0.835, 0.82, 0.73, 0.58, 0.44, 0.385, 0.40, 0.43], HO = 2.35, N = 22, ST = [], Qf = [], Tf = [], Tt = [], ORD = [];
    function rad(y) { y = Math.max(0, Math.min(0.9999, y)) * 12; var i = Math.floor(y), f = y - i, a = PR[Math.max(0, i - 1)], b = PR[i], e = PR[i + 1], g = PR[Math.min(12, i + 2)]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f * f * f); }
    function ort(th, s) { var r = s < 0 ? PR[0] * Math.max(0, 1 + s / 0.18) : rad(s), y = s < 0 ? 0 : s * HO; return [Math.cos(th) * r, y, Math.sin(th) * r]; }
    function normale(th, s) { if (s < 0) return [0, -1, 0]; var dr = (rad(s + 0.01) - rad(s - 0.01)) / (0.02 * HO), l = Math.hypot(1, dr); return [Math.cos(th) / l, -dr / l, Math.sin(th) / l]; }
    var sd = 11; function zu() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    /* Saatpunkte mit Mindestabstand */
    (function () { var v = 0; while (ST.length < N && v++ < 20000) { var th = zu() * 6.2832, s = -0.12 + zu() * 1.10, P = ort(th, s), ok = true, m = v < 6000 ? 0.62 : v < 12000 ? 0.52 : 0.4; ST.forEach(function (q) { if (Math.hypot(P[0] - q.p[0], P[1] - q.p[1], P[2] - q.p[2]) < m) ok = false; }); if (ok) ST.push({ th: th, s: s, p: P, n: normale(th, s) }); } N = ST.length; })();
    function qa(ax, w) { var s = Math.sin(w / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(w / 2)]; } function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function vonzu(a, b) { var k = dot(a, b); if (k < -0.9999) return [1, 0, 0, 0]; var x = kreuz(a, b), q = [x[0], x[1], x[2], 1 + k], l = Math.hypot(q[0], q[1], q[2], q[3]); return q.map(function (v) { return v / l; }); }
    function sl(a, b, u) { var k = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1, i, w, x, y; if (k < 0) { k = -k; s = -1; } if (k > 0.9995) { x = 1 - u; y = u; } else { w = Math.acos(k); x = Math.sin((1 - u) * w) / Math.sin(w); y = Math.sin(u * w) / Math.sin(w); } var o = [0, 1, 2, 3].map(function (i) { return a[i] * x + b[i] * y * s; }), l = Math.hypot(o[0], o[1], o[2], o[3]); return o.map(function (v) { return v / l; }); }
    (function () { var MI = ST.map(function (q) { return { p: q.p, n: q.n, s: q.s }; }); MI.push({ p: [1.12, 0.80 * HO, 0], n: [0, 0, 1], s: 1.3, h: 1 }); MI.forEach(function (m, i) { var a = m.h ? 1.15 : i * 2.39996 + 0.4, r = m.h ? 1.55 : 0.30 + 0.36 * Math.sqrt(i + 0.4), auf = m.h ? [0, 1, 0] : [(zu() - 0.5) * 0.5, zu() < 0.34 ? -1 : 1, (zu() - 0.5) * 0.5]; Qf.push(qm(qa([0, 1, 0], zu() * 6.28), vonzu(m.n, norm(auf)))); Tf.push([Math.cos(a) * r * 1.12, m.h ? 0.07 : 0.02 + zu() * 0.05, Math.sin(a) * r * 1.0]); var v = [m.p[0], m.p[1] - HO * 0.46, m.p[2]]; Tt.push([m.p[0] + (m.h ? 0.85 : m.n[0] * 0.62 + v[0] * 0.22), Math.max(0.12, m.p[1] + v[1] * 0.42 + 0.16), m.p[2] + (m.h ? 0 : m.n[2] * 0.62 + v[2] * 0.22)]); m.o = m.s; }); var idx = MI.map(function (m, i) { return i; }).sort(function (a, b) { return MI[a].o - MI[b].o; }); idx.forEach(function (k, i) { ORD[k] = i / (idx.length - 1); }); MI.forEach(function (m, i) { MI[i] = m; }); krug.m = MI; })();
    var MI = krug.m, NS = MI.length;
    var KO = 'float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float h3(vec3 p){return ns(p.xy*1.+p.z*7.3)*.5+ns(p.yz*1.3+p.x*5.1)*.5;}';
    var VS = ('#version 300 es\nprecision highp float;in vec4 a;uniform float R[13];uniform vec4 Q[24];uniform vec3 T[24],C[24];uniform mat4 m,sm;out vec3 P,N,O;out vec4 S,I;vec3 rq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}float ra(float y){y=clamp(y,0.,.9999)*12.;int i=int(y);float f=y-float(i),a=R[max(0,i-1)],b=R[i],e=R[i+1],g=R[min(12,i+2)];return .5*(2.*b+(e-a)*f+(2.*a-5.*b+4.*e-g)*f*f+(3.*b-a-3.*e+g)*f*f*f);}'
      + 'vec3 bz(float u){vec3 p0=vec3(ra(.89)-.03,.89*HO,0.),p1=vec3(1.02,1.02*HO,0.),p2=vec3(1.62,.70*HO,0.),p3=vec3(ra(.56)-.03,.56*HO,0.);float v=1.-u;return v*v*v*p0+3.*v*v*u*p1+3.*v*u*u*p2+u*u*u*p3;}'
      + 'void main(){vec3 p,n;int id=int(a.w+.5);if(a.w>='+(NS-1)+'.-.5){vec3 q=bz(a.x),t=normalize(bz(min(1.,a.x+.01))-bz(max(0.,a.x-.01)));vec3 b=vec3(0.,0.,1.),k=cross(t,b);float w=a.y;n=normalize(k*cos(w)*1.6+b*sin(w));p=q+k*cos(w)*.062+b*sin(w)*.115;}else{float s=a.y,r=s<0.?R[0]*max(0.,1.+s/.18):ra(s);float th=a.x;if(s<0.){n=vec3(0.,-1.,0.);}else{float dr=(ra(s+.006)-ra(s-.006))/(.012*HO);n=normalize(vec3(cos(th),-dr,sin(th)));}p=vec3(cos(th)*r,s<0.?0.:s*HO,sin(th)*r);p-=n*a.z*.085;if(a.z>.99)n=-n;}O=p;I=vec4(a.xyz,a.w);vec3 q=rq(Q[id],p-C[id])+T[id];P=q;N=rq(Q[id],n);S=sm*vec4(q,1.);gl_Position=m*vec4(q,1.);}').replace(/HO/g, HO.toFixed(2));
    var FS = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 P,N,O;in vec4 S,I;uniform vec3 C[24],au;uniform sampler2DShadow sh;uniform float nur,bo,pz;out vec4 o;' + KO
      + 'float sat(vec4 S,float di){vec3 q=S.xyz/S.w*.5+.5;q.z-=.0014+.0026*(1.-di);float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.6/2048.,q.z));if(any(greaterThan(abs(q.xy-.5),vec2(.495)))||q.z>.995)return 1.;return s/9.;}'
      + 'vec3 ton(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(c,vec3(.4545));}'
      + 'float blau(float th,float s,out float ri){ri=0.;float k=0.;float b=smoothstep(.006,.0,abs(s-.115)-.010)+smoothstep(.006,0.,abs(s-.235)-.006)+smoothstep(.006,0.,abs(s-.615)-.007)+smoothstep(.006,0.,abs(s-.735)-.009)+smoothstep(.006,0.,abs(s-.945)-.014);k=max(k,b);if(s>.64&&s<.715){float w=fract(th*3.8197+s*9.);k=max(k,smoothstep(.10,.0,abs(w-.5)-.17));}if(s>.76&&s<.915){float w=abs(fract(th*3.5014)-.5);k=max(k,smoothstep(.05,0.,abs(w-.25)-.07)*.8);ri=smoothstep(.06,.0,abs(w-.42));}if(s>.25&&s<.60){float n=5.,z=th/6.2832*n;float c=floor(z);vec2 q=vec2((fract(z)-.5)*1.02,(s-.425)*2.35);float r=length(q),w=atan(q.y,q.x);float bl=.205*(.62+.38*abs(cos(w*4.)));float f=smoothstep(.012,0.,r-bl)*step(.060,r);float ad=smoothstep(.010,.0,abs(abs(sin(w*4.))-.0)*r-.004);ri=max(ri,smoothstep(.010,.002,abs(r-bl)));ri=max(ri,ad*step(r,bl)*step(.06,r));f*=1.-.55*ad;f=max(f,smoothstep(.010,0.,r-.040));vec2 g=vec2((fract(z+.5)-.5)*1.02,q.y);float st=smoothstep(.012,0.,abs(g.x-.055*sin(g.y*9.))-.010)*step(abs(g.y),.36);for(int i=0;i<4;i++){float yy=-.27+float(i)*.18;float sg=mod(float(i),2.)<.5?1.:-1.;vec2 l=g-vec2(.055*sin(yy*9.)+sg*.075,yy+.045);l=mat2(.77,.64*sg,-.64*sg,.77)*l;float e=length(l*vec2(1.,2.5));st=max(st,smoothstep(.012,0.,e-.080));ri=max(ri,smoothstep(.012,.002,abs(e-.080)));}k=max(k,max(f,st));}return clamp(k,0.,1.);}'
      + 'void main(){int id=int(I.w+.5);float rand=1.;bool he=I.w>='+(NS-1)+'.-.5;if(bo<.5&&!he){vec3 q=O+(vec3(h3(O*3.1),h3(O*3.3+4.),h3(O*2.9+8.))-.5)*.26+(vec3(h3(O*11.),h3(O*12.+4.),h3(O*10.+8.))-.5)*.016;float a=9.,b=9.;int k=0;for(int i=0;i<'+(NS-1)+';i++){float e=distance(q,C[i]);if(e<a){b=a;a=e;k=i;}else if(e<b)b=e;}if(k!=id)discard;rand=b-a;}if(nur>.5){o=vec4(1.);return;}vec3 n=normalize(N),v=normalize(au-P);vec3 al;float gl1=0.;'
      + 'if(bo>.5){float r=length(P.xz);float e=ns(P.xz*9.)*.5+ns(P.xz*24.)*.3+ns(P.xz*70.)*.2;vec3 er=mix(vec3(.060,.036,.021),vec3(.175,.110,.066),e);float st=smoothstep(.86,.90,ns(P.xz*7.+3.+.3*ns(P.xz*20.)));er=mix(er,vec3(.17,.15,.13)*(.7+.6*ns(P.xz*30.)),st*.8);vec2 g=vec2(ns(P.xz*24.+vec2(.4,0.))-ns(P.xz*24.),ns(P.xz*24.+vec2(0.,.4))-ns(P.xz*24.));n=normalize(vec3(-g.x*.9*(1.-pz),1.,-g.y*.9*(1.-pz)));al=mix(er,vec3(.052,.056,.062),pz);gl1=pz*.35;}else{if(dot(n,v)<0.)n=-n;float ri=0.,k=0.;bool aus=I.z<.01||he;vec3 gr=mix(vec3(.30,.315,.33),vec3(.43,.44,.445),ns(vec2(O.y*5.,O.x*3.+O.z*2.)));gr*=.93+.14*ns(vec2(atan(O.z,O.x)*46.,O.y*40.));gr=mix(gr,vec3(.33,.245,.17),smoothstep(.55,.95,ns(vec2(atan(O.z,O.x)*1.5+3.,O.y*1.3)))*.45);if(he){float w=I.y;k=smoothstep(.25,.0,abs(cos(w)))*0.+smoothstep(.10,.0,abs(sin(w))-.18)*step(0.,cos(w))*.9;}else if(I.y>=0.)k=blau(I.x,I.y,ri);if(aus){al=mix(gr,vec3(.018,.060,.235)*(.75+.5*ns(vec2(I.x*9.,I.y*30.))),k*.93);al*=1.-.55*ri;gl1=1.;}else if(I.z>.99){al=vec3(.36,.30,.24)*(.9+.2*ns(vec2(I.x*20.,I.y*60.)));gl1=.25;}else{al=vec3(.47,.44,.40)*(.85+.25*ns(O.xy*40.+O.z*31.));if(abs(I.z-.5)<.36)al*=.94;}if(id==FE&&!he){al=vec3(.56,.555,.54);gl1=.08;}float sg=1.-smoothstep(.0,.011,rand);if(aus||I.z>.99)al*=1.-.62*sg;float er=(1.-pz)*smoothstep(.42,.72,ns(O.xy*5.+O.z*3.)*.6+ns(O.zy*17.)*.4);al=mix(al,vec3(.13,.083,.05),er*.85);gl1*=1.-er;}'
      + 'vec3 L=vec3(-2.5,5.4,3.3),lv=L-P;float ld=length(lv);vec3 l=lv/ld;float ke=smoothstep(.945,.985,dot(l,normalize(L-vec3(0.,.8,0.))));float di=max(dot(n,l),0.)*mix(.12,1.,ke)*sat(S,max(dot(n,l),0.));vec3 c=al*(vec3(1.95,1.80,1.56)*di+vec3(.16,.19,.24)*(.6+.4*n.y)+vec3(.42,.50,.66)*pow(max(dot(n,normalize(vec3(3.,1.4,-1.6))),0.),1.5)*.55);vec3 hv=normalize(l+v);c+=gl1*vec3(1.,.95,.86)*(pow(max(dot(n,hv),0.),70.)*.85+pow(max(dot(n,hv),0.),14.)*.10)*step(.001,di);if(bo>.5){float r=length(P.xz);c=mix(c,vec3(.0072,.0083,.0103),smoothstep(2.6,7.5,r));}o=vec4(ton(c)+(hr(gl_FragCoord.xy)-.5)*.010,1.);}';
    FS = FS.replace('id==FE', 'id==' + (function () { var b = 0, w = 9; ST.forEach(function (q, i) { var e = Math.abs(q.s - 0.42) + Math.abs(Math.atan2(Math.sin(q.th - 0.35), Math.cos(q.th - 0.35))) * 0.25; if (e < w) { w = e; b = i; } }); return b; })());
    var pr, U = {}, B = {}, fb, tx, lt, SM = 2048;
    if (gl) { try { pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(pr, k); }); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); ['R', 'Q', 'T', 'C', 'm', 'sm', 'sh', 'au', 'nur', 'bo', 'pz'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      var V = [], gt = 150, gs = 118, BB = ST.map(function () { return [9, -9, 9, -9]; }), i, j, k, z; for (i = 0; i < gt; i++) for (j = 0; j <= gs; j++) { var th = i / gt * 6.2832, s = -0.18 + 1.18 * j / gs, P = ort(th, s), A = [], a = 9, b = 0; ST.forEach(function (q, k) { A.push(Math.hypot(P[0] - q.p[0], P[1] - q.p[1], P[2] - q.p[2])); if (A[k] < a) { a = A[k]; b = k; } }); ST.forEach(function (q, k) { if (A[k] < a + 0.36) { var w = Math.atan2(Math.sin(th - q.th), Math.cos(th - q.th)), e = BB[k]; e[0] = Math.min(e[0], w); e[1] = Math.max(e[1], w); e[2] = Math.min(e[2], s); e[3] = Math.max(e[3], s); } }); }
      var SC = 9; ST.forEach(function (q, k) { var e = BB[k], n1 = Math.max(6, Math.ceil((e[1] - e[0]) / 0.12)), n2 = Math.max(5, Math.ceil((e[3] - e[2]) / 0.045)), SS = [], jj; for (j = 0; j <= n2; j++) SS.push(e[2] + (e[3] - e[2]) * j / n2); if (e[2] < 0 && e[3] > 0) { var na = 0, w9 = 9; SS.forEach(function (x, i) { if (Math.abs(x) < w9) { w9 = Math.abs(x); na = i; } }); SS[na] = 0; } for (z = 0; z < SC; z++) for (i = 0; i < n1; i++) for (j = 0; j < n2; j++) { var t0 = q.th + e[0] + (e[1] - e[0]) * i / n1, t1 = q.th + e[0] + (e[1] - e[0]) * (i + 1) / n1, s0 = SS[j], s1 = SS[j + 1], g = z / (SC - 1); if (s1 <= 0) { s0 = Math.min(s0, -0.0001); s1 = Math.min(s1, -0.0001); } [[t0, s0], [t1, s0], [t1, s1], [t0, s0], [t1, s1], [t0, s1]].forEach(function (w) { V.push(w[0], w[1], g, k); }); } }); for (i = 0; i < 40; i++) for (j = 0; j < 16; j++) { var u0 = i / 40, u1 = (i + 1) / 40, w0 = j / 16 * 6.2832, w1 = (j + 1) / 16 * 6.2832; [[u0, w0], [u1, w0], [u1, w1], [u0, w0], [u1, w1], [u0, w1]].forEach(function (w) { V.push(w[0], w[1], 0, NS - 1); }); }
      B.n = V.length / 4; B.v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      B.bp = gl.createProgram(); [[gl.VERTEX_SHADER, '#version 300 es\nprecision highp float;in vec4 a;uniform mat4 m,sm;out vec3 P,N,O;out vec4 S,I;void main(){P=vec3(a.x,0.,a.y);O=P;N=vec3(0.,1.,0.);I=vec4(0.);S=sm*vec4(P,1.);gl_Position=m*vec4(P,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(B.bp, k); }); gl.bindAttribLocation(B.bp, 0, 'a'); gl.linkProgram(B.bp); B.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-30, -30, 0, 0, 30, -30, 0, 0, 30, 30, 0, 0, -30, -30, 0, 0, 30, 30, 0, 0, -30, 30, 0, 0]), gl.STATIC_DRAW);
      var karte = function (n) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; }; lt = karte(1); tx = karte(SM); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function blick(e, z) { var f = norm(sub(z, e)), r = norm(kreuz(f, [0, 1, 0])), u = kreuz(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]; }
    function weich(u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); }
    var FQ = new Float32Array(96), FT = new Float32Array(72), FC = new Float32Array(72);
    function lage() { var qd = qa([0, 1, 0], dreh); MI.forEach(function (m, i) { var o = ORD[i], a = weich((p / 0.55 - o * 0.45) / 0.55), b = weich(((p - 0.55) / 0.45 - o * 0.55) / 0.45), q = sl(Qf[i], qd, a), g = Tf[i], tz = Tt[i], r = function (v) { var cs = Math.cos(dreh), sn = Math.sin(dreh); return [v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs]; }, T1 = r(tz), Z1 = r(m.p), M = [0, 1, 2].map(function (j) { var x = g[j] + (T1[j] - g[j]) * a; return x + (Z1[j] - T1[j]) * b; }); M[1] += Math.sin(a * Math.PI) * 0.25; if (b < 1 && a > 0.9) M[1] += Math.sin(t * 1.1 + i * 1.7) * 0.02 * (1 - b); FQ.set(q, i * 4); FT.set(M, i * 3); FC.set(m.p, i * 3); }); }
    function setz(P, M, sm, e, n) { gl.useProgram(P); function g(x) { return P === pr ? U[x] : gl.getUniformLocation(P, x); } gl.uniformMatrix4fv(g('m'), false, M); gl.uniformMatrix4fv(g('sm'), false, sm); gl.uniform1i(g('sh'), 0); gl.uniform1f(g('nur'), n); gl.uniform1f(g('bo'), P === pr ? 0 : 1); gl.uniform1f(g('pz'), weich(p / 0.4)); gl.uniform3fv(g('au'), e); gl.uniform3fv(g('C'), FC); if (P === pr) { gl.uniform1fv(U.R, PR); gl.uniform4fv(U.Q, FQ); gl.uniform3fv(U.T, FT); } }
    function male() { if (!gl) return; lage(); var L = [-2.5, 5.4, 3.3], f2 = 1.62, sm = mul([f2, 0, 0, 0, 0, f2, 0, 0, 0, 0, -1.55, -1, 0, 0, -5.6, 0], blick(L, [0, 0.8, 0])); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lt); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); setz(pr, sm, sm, L, 1); gl.bindBuffer(gl.ARRAY_BUFFER, B.v); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, B.n); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tx); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0.0644, 0.0704, 0.0808, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); var s = W < 900, bh = s ? 470 : H, as = W / H, fo = 3.0, w = weich(p), el = 0.62 - 0.42 * w, dist = (s ? 9.6 * H / bh * (as < 0.5 ? 1 : 1) * 0.90 : 9.2) + (w - 1) * 1.7 - weich((p - 0.62) / 0.38) * (s ? 0.6 : 1.5), z = [0, 0.35 + 0.80 * w, 0], e = [0, z[1] + Math.sin(el) * dist, Math.cos(el) * dist], M = mul([fo / as, 0, 0, 0, 0, fo, 0, 0, s ? 0 : -0.36, s ? -(1 - bh / H) + 0.02 : 0.05, -1.01, -1, 0, 0, -1, 0], blick(e, z)); setz(pr, M, sm, e, 0); gl.drawArrays(gl.TRIANGLES, 0, B.n); setz(B.bp, M, sm, e, 0); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(W < 900 ? 2 : 1.5, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    function sagen() { reg.style.setProperty('--voll', ziel * 100 + '%'); var s = ziel < 0.3 ? 'Beim Bau einer Garage kamen sie ans Licht. Der Bagger hielt gerade noch an.' : ziel < 0.9 ? 'Waschen, sortieren, Kanten vergleichen. Das hat vier Monate gedauert.' : 'Grau und blau, vermutlich aus dem Westerwald. Das helle Stück fehlte, wir haben es ergänzt.'; if (s !== wort) { wort = s; satz.textContent = s; } var n = ziel < 0.3 ? 0 : ziel < 0.9 ? 1 : 2; knoepfe.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n)); }); }
    reg.addEventListener('input', function () { gezogen = true; ziel = reg.value / 100; sagen(); if (RUHIG) { p = ziel; male(); } else wecken(); });
    wahl(box, 'ort', function (k) { gezogen = true; ziel = k / 100; reg.value = k; sagen(); if (RUHIG) { p = ziel; male(); } else wecken(); });
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; var s = Math.sign(ziel - p) * Math.min(Math.abs(ziel - p), dt * 0.34); p += s; if (!zug) { dv += (0.16 * weich((p - 0.5) * 2) - dv) * (1 - Math.exp(-dt * 1.5)); dreh += dv * dt; } male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    function wecken() { if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    box.addEventListener('pointerdown', function (e) { if (e.target !== c) return; zug = [e.clientX, dreh, performance.now()]; box.classList.add('zieht'); }); addEventListener('pointermove', function (e) { if (!zug) return; var x = zug[1] + (e.clientX - zug[0]) * 0.008; dv = Math.max(-4, Math.min(4, (x - dreh) * 40)); dreh = x; if (RUHIG) male(); }); function ab() { zug = null; box.classList.remove('zieht'); } addEventListener('pointerup', ab); addEventListener('pointercancel', ab);
    mass(); sagen(); if (RUHIG) { male(); return; } p = 0; ziel = 0; reg.value = 0; sagen(); male(); var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { wecken(); if (!gez && e[0].intersectionRatio > 0.5) { gez = true; setTimeout(function () { if (!gezogen) { ziel = 1; reg.value = 100; sagen(); } }, 1100); } } }, { threshold: [0.05, 0.55] }).observe(box);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  krug();
})();
