/* Vorlage "Baumpflege" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Baum.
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
  var ZEITEN = [[], [7, 17], [7, 17], [7, 17], [7, 17], [7, 14], []];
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

  /* Der Baum waechst beim Laden aus einer Regel: jeder Ast teilt sich in kleinere. Beim Auslichten fallen ganze Zweige. */
  function krone() {
    var box = document.querySelector('[data-krone]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), rS = box.querySelector('#schnitt'), rM = box.querySelector('#monat'), W, H, d, t = 0, sicht = false, an = false, letzt = 0, fein = 1, takt = [], dreh = 0.35, zug = null, mo = 10, s0 = 11;
    function zu() { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    var AS = [], BLA = [], GR = [{ p: [0, 0, 0], r: 999, f: 0, s: 1, v: 0 }];
    function ast(p, dir, len, r, o, g, tot) { var n = [7, 6, 5, 3, 2][o], i, q = p.slice(), v = dir.slice(), kinder = [0, 8, 7, 5, 0][o], L = len / n, gr = g; if (o === 3) { tot = zu() < 0.085; gr = GR.length; GR.push({ p: p.slice(), r: tot ? zu() * 8 : 8 + zu() * 92, f: 0, s: 1, v: 0 }); if (tot) len *= 0.8; } for (i = 0; i < n; i++) { var auf = [0.02, 0.10, 0.07, 0.02, 0.0][o], w = [0.10, 0.20, 0.26, 0.28, 0.3][o]; v = norm([v[0] + (zu() - 0.5) * w, v[1] + auf + (zu() - 0.5) * w * 0.7, v[2] + (zu() - 0.5) * w]); var z = [q[0] + v[0] * L, q[1] + v[1] * L, q[2] + v[2] * L], k0 = 1 - i / n, k1 = 1 - (i + 1) / n, m = o === 0 ? 0.62 : 0.28, r0 = r * (m + (1 - m) * k0), r1 = r * (m + (1 - m) * k1); if (o === 0 && i === 0) r0 = r * 1.5; AS.push([q[0], q[1], q[2], r0, z[0], z[1], z[2], r1, gr, tot ? 1 : 0]); if (o > 0 && o < 4 && i >= (o === 1 ? 1 : 0)) { var je = kinder / (n - (o === 1 ? 1 : 0)), a, na = Math.floor(je) + (zu() < je % 1 ? 1 : 0); for (a = 0; a < na; a++) { var b = zu() * 6.2832, s = norm(kreuz(v, [0.3, 0.2, 0.9])), x = kreuz(s, v), sp = [0, 0.72, 0.80, 0.85][o] + zu() * 0.3, u = zu(), ur = [q[0] + (z[0] - q[0]) * u, q[1] + (z[1] - q[1]) * u, q[2] + (z[2] - q[2]) * u], di = norm([0, 1, 2].map(function (j) { return v[j] * Math.cos(sp) + (s[j] * Math.cos(b) + x[j] * Math.sin(b)) * Math.sin(sp); })); if (di[1] < -0.25) di[1] *= 0.3; ast(ur, di, len * [0, 0.55, 0.52, 0.50][o] * (0.75 + zu() * 0.5) * (1.15 - 0.45 * i / n), Math.min(r1 * 0.75, r * [0, 0.45, 0.42, 0.42][o]), o + 1, gr, tot); } } if (o >= 3 && !tot) { var nb = o === 4 ? 6 : 3; for (a = 0; a < nb; a++) { var h = zu(); BLA.push([q[0] + (z[0] - q[0]) * h + (zu() - 0.5) * 0.2, q[1] + (z[1] - q[1]) * h + (zu() - 0.5) * 0.2, q[2] + (z[2] - q[2]) * h + (zu() - 0.5) * 0.2, gr, zu(), zu(), zu(), 0.24 + zu() * 0.12]); } } q = z; } return q; }
    var top0 = ast([0, 0, 0], [0.03, 1, 0.02], 3.1, 0.42, 0, 0, false), li; for (li = 0; li < 6; li++) { var wi = li * 1.13 + 0.3, ne = li === 5 ? 0.12 : 0.62 + zu() * 0.28; ast([top0[0], top0[1] - (li % 3) * 0.30, top0[2]], norm([Math.cos(wi) * Math.sin(ne), Math.cos(ne), Math.sin(wi) * Math.sin(ne)]), li === 5 ? 5.4 : 4.7 + zu() * 0.7, 0.24, 1, 0, false); }
    /* Kletterer am Seil */
    (function () { var k = [-1.75, 2.75, 1.7], r = [-0.9, 8.6, 0.7]; function s(a, b, r1, r2, f) { AS.push([k[0] + a[0], k[1] + a[1], k[2] + a[2], r1, k[0] + b[0], k[1] + b[1], k[2] + b[2], r2, 0, f]); } AS.push([k[0], k[1] + 0.05, k[2], 0.016, r[0], r[1], r[2], 0.016, 0, 2]); s([0, -0.02, 0], [0.04, 0.55, -0.10], 0.15, 0.19, 3); s([0.04, 0.55, -0.10], [0.05, 0.62, -0.10], 0.17, 0.06, 3); s([0.05, 0.62, -0.09], [0.07, 0.84, -0.06], 0.085, 0.105, 4); s([0.065, 0.78, -0.06], [0.08, 0.90, -0.05], 0.150, 0.125, 2); s([0.08, 0.90, -0.05], [0.085, 0.95, -0.05], 0.125, 0.03, 2); s([-0.09, 0, 0], [-0.22, -0.34, -0.26], 0.095, 0.075, 5); s([-0.22, -0.34, -0.26], [-0.24, -0.78, -0.14], 0.075, 0.055, 5); s([0.10, 0, 0], [0.26, -0.26, -0.30], 0.095, 0.075, 5); s([0.26, -0.26, -0.30], [0.36, -0.66, -0.34], 0.075, 0.055, 5); s([-0.16, 0.50, -0.10], [-0.30, 0.72, -0.24], 0.06, 0.05, 3); s([-0.30, 0.72, -0.24], [-0.05, 0.98, -0.12], 0.05, 0.04, 3); s([0.22, 0.50, -0.10], [0.46, 0.40, -0.28], 0.06, 0.05, 3); s([0.46, 0.40, -0.28], [0.72, 0.52, -0.42], 0.05, 0.04, 3); s([0.70, 0.51, -0.42], [1.12, 0.66, -0.56], 0.028, 0.012, 2); })();
    var KO = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;precision highp sampler2D;uniform mat4 vp,sm;uniform vec3 au,so,sk,hi,gb,gt2;uniform float t,wa,nur;uniform sampler2D gr;uniform sampler2DShadow sh;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}vec3 wind(vec3 P){float h=clamp(P.y/9.,0.,1.3);h*=h;return vec3(sin(t*1.05+P.y*.22)*.17+sin(t*2.2+P.x*.8+P.z*.6)*.055,sin(t*1.9+P.x*1.1)*.03,cos(t*.9+P.y*.3+P.x*.2)*.09)*h*wa;}vec3 gru(vec3 P,float g){vec4 a=texelFetch(gr,ivec2(int(g+.5),0),0);P=a.xyz+(P-a.xyz)*texelFetch(gr,ivec2(int(g+.5),1),0).y;P.y-=texelFetch(gr,ivec2(int(g+.5),1),0).x;return P;}vec3 ton(vec3 c){c*=.78;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(c,vec3(.4545));}'
      + 'float scha(vec3 P,float b){vec4 S=sm*vec4(P,1.);vec3 q=S.xyz*.5+.5;if(any(greaterThan(abs(q.xy-.5),vec2(.495))))return 1.;float s=0.;q.z-=b;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(sh,vec3(q.xy+vec2(i,j)*1.3/2048.,q.z));return s/9.;}';
    var VA = KO + 'in vec3 p;in vec4 a,b;in vec2 e;out vec3 P,N,L;flat out float A;void main(){vec3 v=normalize(b.xyz-a.xyz),x=normalize(cross(v,vec3(.13,.21,.97))),y=cross(v,x);N=x*p.x+y*p.y;P=mix(a.xyz,b.xyz,p.z)+N*mix(a.w,b.w,p.z);L=vec3(atan(p.y,p.x),mix(a.y,b.y,p.z)+a.x*2.,a.w);P=gru(P,e.x);P+=wind(P);A=e.y;gl_Position=vp*vec4(P,1.);}';
    var FA = KO + 'in vec3 P,N,L;flat in float A;out vec4 o;void main(){if(nur>.5){o=vec4(1.);return;}vec3 n=normalize(N),v=normalize(au-P);float r=ns(vec2(L.x*4.,L.y*3.5))*.6+.4*ns(vec2(L.x*11.,L.y*8.));vec3 c=mix(vec3(.085,.070,.052),vec3(.27,.235,.185),r);if(A<.5)c=mix(c,vec3(.17,.20,.09),.45*smoothstep(.45,.75,ns(P.xy*1.7))*smoothstep(.3,-.5,n.x));if(A>.5&&A<1.5)c=vec3(.36,.34,.31)*(.7+.5*r);if(A>1.5&&A<2.5)c=vec3(.92,.25,.02);if(A>2.5&&A<3.5)c=vec3(.88,.24,.02)*(P.y>3.05&&P.y<3.14?2.4:1.);if(A>3.5&&A<4.5)c=vec3(.62,.38,.26);if(A>4.5)c=vec3(.045,.05,.06);n=normalize(n+(ns(vec2(L.x*7.,L.y*6.))-.5)*.6*vec3(1.,.2,1.)*step(A,1.5));float s=scha(P+n*.03,.0012);c*=sk*max(dot(n,so),0.)*s*1.35+hi*(.55+.45*n.y)*mix(1.,.55,smoothstep(1.8,5.,P.y)*0.);o=vec4(ton(c),1.);}';
    var VB = KO + 'in vec2 p;in vec4 a,b;uniform float ma,ls;uniform vec3 f1,f2;out vec2 u;out vec3 P,N,C;flat out float R;void main(){float k=step(b.x,ma)*ls;float w=b.y*6.283,h=(b.z-.5)*2.4;vec3 x=vec3(cos(w),0.,sin(w)),y=normalize(vec3(-sin(w)*sin(h),cos(h),cos(w)*sin(h)));vec3 q=a.xyz+(x*p.x+y*p.y)*b.w*k;q=gru(q,a.w);q+=wind(q);q+=vec3(sin(t*3.1+b.y*40.),sin(t*2.7+b.z*30.),0.)*.018*wa;P=q;N=normalize(mix(cross(x,y),normalize(a.xyz-vec3(0.,5.6,0.)),.72));C=mix(f1,f2,b.z)*(.78+.44*b.x);R=b.y*20.;u=p;gl_Position=k<.01?vec4(2.,2.,2.,1.):vp*vec4(q,1.);}';
    var FB = KO + 'in vec2 u;in vec3 P,N,C;flat in float R;out vec4 o;void main(){float d=9.,ip=0.;for(int i=0;i<6;i++){float a=float(i)*1.05+R+.4*sin(float(i)*3.+R);vec2 q=vec2(u.x*cos(a)+u.y*sin(a),-u.x*sin(a)+u.y*cos(a));q.x-=.52;float w=.23*(1.-q.x*q.x*4.2)*(1.+q.x*.5);float e=abs(q.y)-w;if(abs(q.x)<.47&&e<d){d=e;ip=float(i);}}if(d>0.)discard;if(nur>.5){o=vec4(1.);return;}float s=scha(P+so*.05,.002);vec3 v=normalize(au-P);float di=max(dot(N,so)*.75+.25,0.),tr=pow(max(dot(-v,so),0.),2.)*.55;vec3 c=C*(.86+.09*ip/3.)*(1.-.2*smoothstep(-.03,.0,d));c=c*(sk*1.35*(di+tr)*mix(.16,1.,s)+hi*(.62+.38*N.y));o=vec4(ton(c),1.);}';
    var VF = KO + 'in vec2 p;in vec4 a,b;uniform float fa;uniform vec3 f1,f2;out vec2 u;out vec3 P,N,C;flat out float R;void main(){float z=fract(t*(.075+.05*b.x)+b.y);vec3 q=a.xyz;q.y=mix(a.y,.02,z);q.x+=sin(t*1.3+b.y*30.)*.5*z+z*1.6;q.z+=cos(t*1.1+b.z*30.)*.5*z;float w=t*(1.+b.x*2.)+b.y*9.,h=sin(t*2.+b.z*20.)*1.2;vec3 x=vec3(cos(w),sin(h)*.5,sin(w)),y=normalize(vec3(-sin(w)*sin(h),cos(h),cos(w)*sin(h)));float k=step(b.x,fa)*.085;q+=(x*p.x+y*p.y)*k;P=q;N=vec3(0.,1.,0.);C=mix(f1,f2,b.z);R=0.;u=p*.45+vec2(.52,0.);gl_Position=k<.01?vec4(2.,2.,2.,1.):vp*vec4(q,1.);}';
    var VG = KO + 'in vec2 p;out vec3 P;void main(){P=vec3(p.x*60.,0.,p.y*60.);gl_Position=vp*vec4(P,1.);}', FG = KO + 'in vec3 P;uniform vec2 sz;uniform vec3 f1,gc;uniform float lb;out vec4 o;void main(){float r=length(P.xz);float s=scha(P,.0015);float n=ns(P.xz*1.3)*.5+ns(P.xz*7.)*.3+ns(P.xz*31.)*.2;vec3 c=gc*(.62+.75*n);float l=step(1.-lb*.55*smoothstep(8.5,1.,r),hr(floor(P.xz*11.)+floor(vec2(ns(P.xz*4.)*3.))));c=mix(c,f1*(.6+.7*hr(floor(P.xz*11.)+4.)),l*.9);c*=sk*so.y*1.35*s+hi*mix(.62,1.,smoothstep(0.,1.6,r));vec3 bg=mix(gb,gt2,clamp(gl_FragCoord.y/sz.y,0.,1.));o=vec4(mix(ton(c),bg,smoothstep(6.5,15.,r)),1.);}';
    var VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.99999,1.);}', FS = '#version 300 es\nprecision highp float;in vec2 u;uniform vec3 gb,gt2;out vec4 o;void main(){o=vec4(mix(gb,gt2,u.y*.5+.5),1.);}';
    var P = {}, V = {}, fb, tx, lt, gx, SM = 2048;
    function prog(v, f, at) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); p.u = {}; return p; }
    function u(p, n) { return p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); }
    function vao(geo, gn, inst, teile) { var v = gl.createVertexArray(), b; gl.bindVertexArray(v); b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, gn, gl.FLOAT, false, 0, 0); v.n = geo.length / gn; if (inst) { var str = teile.reduce(function (a, q) { return a + q; }, 0), off = 0; b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([].concat.apply([], inst)), gl.STATIC_DRAW); teile.forEach(function (q, i) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, q, gl.FLOAT, false, str * 4, off * 4); gl.vertexAttribDivisor(i + 1, 1); off += q; }); v.m = inst.length; } gl.bindVertexArray(null); return v; }
    function tex(n, ver) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return x; }
    if (gl) { try { P.a = prog(VA, FA, ['p', 'a', 'b', 'e']); P.b = prog(VB, FB, ['p', 'a', 'b']); P.f = prog(VF, FB, ['p', 'a', 'b']); P.g = prog(VG, FG, ['p']); P.s = prog(VS, FS, ['p']); var ro = [], i, N = 8, Q = [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]; for (i = 0; i < N; i++) { var a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)]; ro.push(A[0], A[1], 0, B[0], B[1], 0, B[0], B[1], 1, A[0], A[1], 0, B[0], B[1], 1, A[0], A[1], 1); } V.a = vao(ro, 3, AS, [4, 4, 2]); if (innerWidth < 900) BLA = BLA.filter(function (q, i) { return i % 4 < 3; }).map(function (q) { q[7] *= 1.12; return q; }); V.b = vao(Q, 2, BLA, [4, 4]); V.f = vao(Q, 2, BLA.filter(function (q, i) { return i % 41 === 0; }), [4, 4]); V.g = vao(Q, 2); V.s = vao([-1, -1, 3, -1, -1, 3], 2); lt = tex(1); tx = tex(SM); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, gx); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); }); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    function schau(e, z) { var f = norm([z[0] - e[0], z[1] - e[1], z[2] - e[2]]), r = norm(kreuz(f, [0, 1, 0])), o = kreuz(r, f); return [r[0], o[0], -f[0], 0, r[1], o[1], -f[1], 0, r[2], o[2], -f[2], 0, -dot(r, e), -dot(o, e), dot(f, e), 1]; }
    /* Jahr: Anteil Laub, Blattgroesse, zwei Blattfarben, Wiese, Himmel unten und oben */
    var JA = [[0, 0.3, [0.40, 0.55, 0.14], [0.50, 0.60, 0.20], [0.17, 0.20, 0.10], [0.90, 0.92, 0.94], [0.78, 0.83, 0.88]], [0, 0.3, [0.40, 0.55, 0.14], [0.50, 0.60, 0.20], [0.18, 0.21, 0.10], [0.91, 0.93, 0.94], [0.77, 0.83, 0.89]], [0.12, 0.3, [0.42, 0.56, 0.14], [0.52, 0.60, 0.20], [0.17, 0.24, 0.08], [0.92, 0.94, 0.94], [0.74, 0.83, 0.91]], [0.62, 0.55, [0.36, 0.52, 0.10], [0.50, 0.60, 0.16], [0.15, 0.27, 0.06], [0.92, 0.95, 0.94], [0.70, 0.83, 0.93]], [0.95, 0.85, [0.20, 0.38, 0.06], [0.34, 0.50, 0.10], [0.14, 0.28, 0.05], [0.92, 0.95, 0.94], [0.68, 0.83, 0.94]], [1, 1, [0.10, 0.24, 0.04], [0.20, 0.34, 0.06], [0.14, 0.26, 0.05], [0.93, 0.95, 0.93], [0.67, 0.82, 0.94]], [1, 1, [0.085, 0.205, 0.035], [0.17, 0.29, 0.05], [0.17, 0.25, 0.06], [0.94, 0.95, 0.92], [0.67, 0.82, 0.94]], [1, 1, [0.09, 0.19, 0.03], [0.18, 0.27, 0.05], [0.20, 0.24, 0.07], [0.95, 0.95, 0.91], [0.68, 0.82, 0.93]], [0.98, 1, [0.15, 0.22, 0.03], [0.36, 0.32, 0.04], [0.17, 0.23, 0.06], [0.95, 0.94, 0.90], [0.70, 0.82, 0.92]], [0.80, 1, [0.72, 0.30, 0.02], [0.62, 0.13, 0.015], [0.17, 0.21, 0.06], [0.95, 0.94, 0.90], [0.72, 0.82, 0.91]], [0.20, 0.95, [0.52, 0.22, 0.03], [0.42, 0.11, 0.02], [0.17, 0.19, 0.07], [0.92, 0.92, 0.91], [0.75, 0.81, 0.87]], [0.01, 0.9, [0.34, 0.17, 0.05], [0.28, 0.10, 0.03], [0.16, 0.18, 0.09], [0.90, 0.91, 0.93], [0.77, 0.82, 0.87]]];
    function jahr(m) { var a = JA[Math.floor(m) - 1], b = JA[Math.min(11, Math.floor(m))], k = m % 1; return a.map(function (q, i) { return typeof q === 'number' ? q + (b[i] - q) * k : q.map(function (v, j) { return v + (b[i][j] - v) * k; }); }); }
    var AU = new Float32Array(1024 * 2 * 4);
    function male() { if (!gl) return; var J = jahr(mo), win = mo < 3.5 || mo > 10.6 ? 1 : 0, so = norm([-0.62, win ? 0.62 : 0.86, 0.50]), sk = win ? [1.25, 1.18, 1.08] : [1.78, 1.62, 1.32], hi = win ? [0.46, 0.50, 0.56] : [0.40, 0.46, 0.50], s = W < 900, as = W / H, g = 12.5, sm = mul([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / 34, 0, 0, 0, 0, 1], schau([so[0] * 30 + 2, so[1] * 30 + 3, so[2] * 30 - 1.6], [2, 3, -1.6])), ab = s ? 20 : 19.5, z = [0, s ? 5.0 : 4.9, 0], e = [Math.sin(dreh) * ab, 4.0, Math.cos(dreh) * ab], fo = s ? Math.min(2.8, 2.95 * as) : 2.72, Pm = [fo / as, 0, 0, 0, 0, fo, 0, 0, s ? 0 : -0.40, 0.02, -1.01, -1, 0, 0, -1.4, 0], A = mul(Pm, schau(e, z)), n = GR.length;
      GR.forEach(function (q, i) { AU[i * 4] = q.p[0]; AU[i * 4 + 1] = q.p[1]; AU[i * 4 + 2] = q.p[2]; var j = (1024 + i) * 4; AU[j] = q.f; AU[j + 1] = q.s; }); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1024, 2, 0, gl.RGBA, gl.FLOAT, AU); gl.activeTexture(gl.TEXTURE0);
      function kern(p, M, nur) { gl.useProgram(p); gl.uniformMatrix4fv(u(p, 'vp'), false, M); gl.uniformMatrix4fv(u(p, 'sm'), false, sm); gl.uniform3fv(u(p, 'au'), e); gl.uniform3fv(u(p, 'so'), so); gl.uniform3fv(u(p, 'sk'), sk); gl.uniform3fv(u(p, 'hi'), hi); gl.uniform3fv(u(p, 'gb'), J[5]); gl.uniform3fv(u(p, 'gt2'), J[6]); gl.uniform1f(u(p, 't'), t); gl.uniform1f(u(p, 'wa'), 1.15 - rS.value * 0.022); gl.uniform1f(u(p, 'nur'), nur); gl.uniform1i(u(p, 'gr'), 1); gl.uniform1i(u(p, 'sh'), 0); gl.uniform3fv(u(p, 'f1'), J[2]); gl.uniform3fv(u(p, 'f2'), J[3]); }
      function baum(M, nur) { kern(P.a, M, nur); gl.bindVertexArray(V.a); gl.drawArraysInstanced(gl.TRIANGLES, 0, V.a.n, V.a.m); if (J[0] > 0.02) { kern(P.b, M, nur); gl.uniform1f(u(P.b, 'ma'), J[0]); gl.uniform1f(u(P.b, 'ls'), J[1]); gl.bindVertexArray(V.b); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, V.b.m); } }
      gl.bindTexture(gl.TEXTURE_2D, lt); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); baum(sm, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tx); gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); baum(A, 0); kern(P.g, A, 0); gl.uniform2f(u(P.g, 'sz'), c.width, c.height); gl.uniform3fv(u(P.g, 'gc'), J[4]); gl.uniform1f(u(P.g, 'lb'), Math.max(0, Math.min(1, (mo - 9.3) / 1.7)) * (mo > 11 ? 1 - (mo - 11) * 0.5 : 1)); gl.bindVertexArray(V.g); gl.drawArrays(gl.TRIANGLES, 0, 6); var fa = mo > 9.4 && mo < 11.7 ? Math.min(1, (mo - 9.4) * 1.2) : 0; if (fa > 0) { kern(P.f, A, 0); gl.uniform1f(u(P.f, 'fa'), fa); gl.bindVertexArray(V.f); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, V.f.m); } kern(P.s, A, 0); gl.bindVertexArray(V.s); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); }
    function mass() { W = c.clientWidth; H = c.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    var MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    function rechnen() { var s = +rS.value, m = +rM.value; rS.style.setProperty('--voll', s / 0.3 + '%'); rM.style.setProperty('--voll', (m - 1) / 0.11 + '%'); box.querySelector('[data-pro]').textContent = s + ' %'; box.querySelector('[data-mon]').textContent = MN[m - 1]; box.querySelector('[data-satz]').textContent = s < 1 ? 'So steht er da, mit totem Holz in der Krone.' : s < 9 ? 'Das Totholz kommt raus. Das reicht oft schon.' : s < 21 ? 'Licht und Wind kommen durch, die Form bleibt.' : 'Mehr als 30 Prozent nehmen wir nicht weg. Das schadet dem Baum.'; box.querySelector('[data-recht]').textContent = m > 9 || m < 3 ? 'Gute Zeit zum Schneiden, die Brutzeit ist vorbei.' : 'Von März bis September gelten Schutzregeln. Schonend schneiden geht, wenn kein Nest da ist.'; box.querySelector('[data-preis]').textContent = s < 1 ? 'Kontrolle 95 €' : 'rund ' + Math.round((280 + s * 17) / 10) * 10 + ' €'; box.querySelector('[data-kweiter]').dataset.setze = 'Arbeit=' + (s < 1 ? 'Kontrolle' : s < 9 ? 'Totholz' : 'Kronenschnitt') + '|Schnitt=' + s + ' Prozent, im ' + MN[m - 1]; }
    function schritt(dt) { var s = +rS.value; mo += Math.max(-dt * 5, Math.min(dt * 5, (+rM.value - mo) * dt * 4)); GR.forEach(function (q) { if (q.r > 900) return; if (q.r < s) { if (q.s > 0) { q.w = (q.w === undefined ? zu() * 0.5 : q.w) - dt; if (q.w < 0) { q.v += 9 * dt; q.f += q.v * dt; if (q.f > q.p[1] - 0.2) { q.f = q.p[1] - 0.2; q.s = Math.max(0, q.s - dt * 0.9); } } } } else { if (q.f > 0) { q.f = 0; q.s = 0; q.v = 0; } q.w = undefined; q.s = Math.min(1, q.s + dt * 1.6); } }); }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; if (!zug) dreh += dt * 0.035; schritt(dt); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    function neu() { rechnen(); if (RUHIG) { mo = +rM.value; GR.forEach(function (q) { var w = q.r < +rS.value; q.s = w ? 0 : 1; q.f = 0; }); male(); } }
    rS.addEventListener('input', neu); rM.addEventListener('input', neu); c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh]; }); addEventListener('pointermove', function (e) { if (zug) dreh = zug[1] - (e.clientX - zug[0]) * 0.007; }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); });
    mass(); if (RUHIG) { t = 2; neu(); return; } rechnen(); mo = 7.5; male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.25 }).observe(c);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  krone();
})();
