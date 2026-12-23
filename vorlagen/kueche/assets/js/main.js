/* Vorlage "Küchenstudio" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Küchenzeile.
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
  var ZEITEN = [[], [], [10, 18], [10, 18], [10, 18], [10, 18], [10, 15]];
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

  /* Kuechenzeile: ein kleiner Raytracer rechnet Schraenke, Platte und Licht, gezeichnet wird nur bei Aenderung. */
  function hoehe() {
    var box = document.querySelector('[data-hoehe]');
    if (!box) return;
    var c = box.querySelector('.hoehe__bild'), o = box.querySelector('.hoehe__mass'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }), y = o.getContext('2d'), regler = box.querySelector('#gross'), satz = box.querySelector('[data-satz]'), weiter = box.querySelector('[data-hweiter]'), text = box.querySelector('.hoehe__text'), U = {}, W, H, ox, oy, pm, S, ruhe = 0, raf = 0, letzt = 0;
    var FR = { gruen: [0.030, 0.085, 0.058, 0], nacht: [0.012, 0.0125, 0.0135, 0], eiche: [0.34, 0.20, 0.095, 1], weiss: [0.66, 0.665, 0.65, 0] }, PL = { holz: [0.30, 0.155, 0.065, 1], stein: [0.72, 0.72, 0.70, 0], dunkel: [0.022, 0.0235, 0.025, 0] }, wahlen = { front: 'gruen', platte: 'stein', stufe: 'tief' };
    var ist = { h: 0.95, s: 0.06, f: FR.gruen.slice(), p: PL.stein.slice() }, soll = { h: 0.95, s: 0.06, f: FR.gruen, p: PL.stein }, vh = 0;
    var EZ = 5.2, EY = 1.42, CX = -0.15;
    var F = 'precision highp float;uniform vec2 g,o;uniform float S,h,st;uniform vec4 fc,wc;float mi;const float EZ=5.2;'
      + 'float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.03)*.27+ns(p*4.1)*.15+ns(p*8.3)*.08;}'
      + 'float B(vec3 p,vec3 a,vec3 b,float r){vec3 q=abs(p-(a+b)*.5)-(b-a)*.5+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}float Z(vec3 p,vec3 c,float r,float u,float k){vec2 d=abs(vec2(length(p.xz-c.xz),p.y-c.y-u*.5))-vec2(r,u*.5)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}'
      + 'void a(inout float d,float e,float m){if(e<d){d=e;mi=m;}}'
      + 'float map(vec3 p){float d=p.y;mi=0.;a(d,p.z,1.);float t=h-st;a(d,B(p,vec3(-1.68,0.,0.),vec3(1.5,.10,.54),.002),2.);a(d,B(p,vec3(-1.7,.10,0.),vec3(.62,h-.04,.60),.003),3.);a(d,B(p,vec3(.60,.10,0.),vec3(1.52,t-.04,.60),.003),3.);a(d,B(p,vec3(-1.72,h-.04,0.),vec3(.62,h,.635),.004),4.);a(d,B(p,vec3(.60,t-.04,0.),vec3(1.52,t,.635),.004),4.);'
      + 'a(d,B(p,vec3(1.52,.0,0.),vec3(2.5,2.34,.62),.003),3.);a(d,B(p,vec3(-1.25,h+.56,0.),vec3(1.05,h+.595,.25),.003),6.);a(d,B(p,vec3(-2.62,0.,0.),vec3(-2.50,2.16,.035),.004),7.);a(d,B(p,vec3(-3.9,2.04,0.),vec3(-2.50,2.16,.035),.004),7.);'
      + 'if(p.y>h-.12){a(d,B(p,vec3(.78,t,.10),vec3(1.38,t+.006,.54),.003),5.);a(d,Z(p,vec3(.97,t+.006,.22),.105,.15,.012),8.);a(d,Z(p,vec3(.97,t+.156,.22),.098,.012,.006),8.);a(d,Z(p,vec3(.97,t+.17,.22),.018,.022,.008),5.);a(d,B(p-vec3(0.,h,.0),vec3(.10,.0,.02+(p.y-h)*-.0),vec3(.40,.42,.042),.012)+0.,6.);'
      + 'a(d,Z(p,vec3(-.62,h,.10),.016,.30,.004),8.);vec3 q=p-vec3(-.62,h+.30,.19);float to=length(vec2(length(q.zy)-.09,q.x))-.012;if(q.y>-.0)a(d,to,8.);a(d,Z(p,vec3(-.62,h+.235,.28),.012,.07,.003),8.);'
      + 'vec3 b=p-vec3(-1.28,h+.135,.33);float bo=max(abs(length(b*vec3(1.,1.08,1.))-.150)-.007,b.y+.045);bo=max(bo,-(b.y+.135));a(d,bo,9.);a(d,Z(p,vec3(-1.28,h,.33),.055,.018,.004),9.);a(d,length(b-vec3(-.05,-.055,.03))-.044,10.);a(d,length(b-vec3(.052,-.058,.028))-.043,10.);a(d,length(b-vec3(.0,-.05,-.055))-.044,10.);a(d,length(b-vec3(.005,-.005,.0))-.042,10.);'
      + 'float s=h+.595;a(d,Z(p,vec3(-1.02,s,.13),.095,.012,.004),9.);a(d,Z(p,vec3(-1.02,s+.014,.13),.093,.012,.004),9.);a(d,Z(p,vec3(-1.02,s+.028,.13),.091,.012,.004),9.);a(d,Z(p,vec3(-1.02,s+.042,.13),.089,.012,.004),9.);a(d,Z(p,vec3(-.66,s,.12),.052,.16,.014),11.);a(d,Z(p,vec3(-.52,s,.13),.045,.115,.012),9.);a(d,Z(p,vec3(.12,s,.12),.034,.20,.016),12.);a(d,Z(p,vec3(.12,s+.19,.12),.012,.09,.004),12.);a(d,Z(p,vec3(.24,s,.13),.030,.15,.014),12.);a(d,Z(p,vec3(.24,s+.14,.13),.011,.07,.004),12.);a(d,Z(p,vec3(.70,s,.13),.085,.075,.03),11.);a(d,Z(p,vec3(.70,s+.078,.13),.075,.06,.03),9.);}return d;}'
      + 'vec3 no(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}'
      + 'float sh(vec3 p,vec3 l){float r=1.,t=.02;for(int i=0;i<26;i++){float d=map(p+l*t);r=min(r,9.*d/t);t+=clamp(d,.03,.22);if(r<.01||t>3.2)break;}return clamp(r,0.,1.);}float ao(vec3 p,vec3 n){float r=0.,k=1.;for(int i=1;i<6;i++){float s=.035*float(i)*float(i)*.62;r+=(s-map(p+n*s))*k;k*=.55;}return clamp(1.-1.9*r,0.,1.);}'
      + 'vec3 holz(vec2 u,vec3 c){float r=fb(vec2(u.x*1.6,u.y*22.)+vec2(fb(u*vec2(1.2,3.))*2.2,0.));float f=ns(vec2(u.x*14.,u.y*240.));return c*(.62+.62*r)*(.93+.14*f);}'
      + 'void main(){vec3 ro=vec3(-.15,1.42,EZ);vec3 rd=normalize(vec3((gl_FragCoord.xy-o)/S,-1.));float t=3.6/(-rd.z);t=max(0.,(EZ-1.35)/(-rd.z)-.05);if(rd.y<0.)t=min(t,1.42/(-rd.y)*.97);float d;for(int i=0;i<90;i++){d=map(ro+rd*t);if(d<.0009*t||t>16.)break;t+=d*.92;}vec3 p=ro+rd*t;map(p);float m=mi;vec3 n=no(p);vec3 al=vec3(.72,.73,.715);float gl=0.,ro2=40.;float ti=0.;'
      + 'if(m<.5){vec2 u=vec2(p.x+3.,p.z);float re=floor(u.y/.16);float ve=hr(vec2(re,3.))*2.;float br=floor((u.x+ve)/1.7);float v=hr(vec2(re,br));al=holz(vec2(u.x*1.1+v*30.,u.y*1.2+v*9.),vec3(.43,.31,.205))*(.82+.34*v);float f1=abs(fract(u.y/.16)-.5)*.16;float f2=abs(fract((u.x+ve)/1.7)-.5)*1.7;al*=1.-.55*smoothstep(.0776,.0795,f1)-.55*smoothstep(.8478,.8497,f2);gl=.22;ro2=26.;}'
      + 'else if(m<1.5){if(p.x>-1.7&&p.x<1.5&&p.y>h-st&&p.y<h+.56){vec2 u=vec2(p.x*15.385,(p.y-h)*5.36);u.y+=.5*mod(floor(u.x),2.);vec2 ce=floor(u),f=fract(u);vec2 rd2=min(f,1.-f)*vec2(.065,.1866);float e=min(rd2.x,rd2.y);float v=hr(ce);al=vec3(.70,.71,.68)*(.86+.22*v)*(.95+.1*ns(u*3.));n=normalize(n+vec3((hr(ce+7.)-.5)*.12+(ns(u*2.3)-.5)*.10,(hr(ce+9.)-.5)*.12+(ns(u*2.3+9.)-.5)*.10,0.));al=mix(vec3(.50,.50,.48),al,smoothstep(.0010,.0024,e));gl=.55*smoothstep(.001,.0024,e);ro2=70.;ti=1.;}else{al=vec3(.735,.74,.725)*(.985+.03*fb(p.xy*9.));if(p.x<-2.6&&p.y<2.05){al=vec3(.40,.43,.42);}}}'
      + 'else if(m<2.5)al=vec3(.03);else if(m<3.5){vec3 k=fc.rgb;k=mix(k,holz(vec2(p.y*1.0+floor((p.x+1.7)/.8)*3.7,p.x*.9),fc.rgb*1.15),fc.a);float g1=9.,gy=9.;if(p.x<1.525){float to=(p.x>.61?h-st:h)-.04;g1=min(min(abs(p.x+.90),abs(p.x+.10)),min(abs(p.x-.61),9.));float H=to-.10;float r=(p.y-.10)/H;float col=p.x<-.9?0.:p.x<-.1?1.:p.x<.61?2.:3.;if(col!=1.)gy=min(abs(r-.40),abs(r-.78))*H;gy=min(gy,max(0.,.022-(to-p.y))<=0.?9.:0.);gl=.10;}else{g1=abs(p.x-2.12);gy=min(min(abs(p.y-h+.12),abs(p.y-h-.50)),abs(p.y-.10));if(p.x<2.12&&p.y>h-.10&&p.y<h+.48){k=vec3(.018);gl=.75;ro2=120.;float gr=smoothstep(.006,.003,abs(p.y-h-.375))*step(1.60,p.x)*step(p.x,2.04);k+=vec3(.55)*gr;g1=abs(p.x-2.12);if(p.y>h+.41){float di=step(abs(p.x-1.82),.055)*step(abs(p.y-h-.445),.012);k+=vec3(.9,.85,.7)*di*.5*step(.45,fract(p.x*62.));}else if(abs(p.x-1.82)<.20&&p.y>h-.05&&p.y<h+.31)k+=vec3(.035,.022,.012);}}float g2=min(g1,gy);k*=mix(.10,1.,smoothstep(.0014,.0030,g2));al=k;gl=max(gl,.10);ro2=max(ro2,24.);}'
      + 'else if(m<4.5){vec3 k=wc.rgb;vec2 u=abs(n.y)>.5?p.xz:p.xy;if(wc.a>.5)k=holz(vec2(u.x,u.y*1.4+floor(u.y/.07)*3.),wc.rgb*1.1);else{float v=fb(u*5.+fb(u*9.)*1.6);k*=.90+.18*v;k=mix(k,k*(wc.r>.4?.72:2.2),smoothstep(.035,.0,abs(v-.5))*.45);}al=k;gl=.30;ro2=60.;}'
      + 'else if(m<5.5){al=vec3(.012);gl=.8;ro2=200.;if(n.y>.8){vec2 u=vec2(p.x-1.08,p.z-.32);u.x=abs(u.x)-.145;u.y=abs(u.y)-.10;al+=.10*smoothstep(.003,.001,abs(length(u)-.078));}}else if(m<6.5){al=holz(p.y>h+.5?p.xz*vec2(1.,1.5):p.yx*1.3,vec3(.50,.31,.165));gl=.12;}else if(m<7.5)al=vec3(.80,.805,.79);else if(m<8.5){al=vec3(.30,.31,.32);gl=1.3;ro2=70.;}else if(m<9.5){al=vec3(.78,.775,.75);gl=.35;}else if(m<10.5){al=vec3(.88,.60,.045)*(.9+.2*ns(p.xy*260.));gl=.25;}else if(m<11.5){al=vec3(.055,.235,.17);gl=.6;ro2=90.;}else{al=vec3(.17,.105,.035);gl=.9;ro2=160.;}'
      + 'vec3 l=normalize(vec3(-.62,.62,.60));float A=ao(p,n);float s=sh(p+n*.004,l);float di=max(dot(n,l),0.)*s;vec3 co=al*(vec3(1.95,1.83,1.62)*di+vec3(.50,.55,.62)*A*(.62+.38*n.y)+vec3(.20,.165,.13)*A*max(0.,.5-.5*n.y)+vec3(.16,.16,.155)*A);vec3 q=p;q.x=clamp(p.x,-1.2,1.0);vec3 L=vec3(q.x,h+.552,.05)-p;float dl=length(L);if(p.y<h+.556)co+=al*vec3(1.,.72,.42)*.125*max(dot(n,L/dl),.16)/(dl*dl+.055)*(.4+.6*A)*step(-1.75,p.x)*step(p.x,1.53);vec3 r=reflect(rd,n);float sp=pow(max(dot(r,l),0.),ro2)*s*gl*1.3;float fr=pow(1.-max(dot(-rd,n),0.),4.);float wi=smoothstep(.12,.0,abs(r.x+.62)-.24)*smoothstep(.0,.15,r.y+.1)*smoothstep(.95,.6,r.y);co+=sp*vec3(1.,.95,.85)+gl*(.05+.55*fr)*vec3(.62,.66,.70)*A*(.55+1.1*wi);if(ti>.5)co+=vec3(1.,.74,.45)*.10*gl*pow(max(dot(r,L/dl),0.),10.)/(dl+.10);if(m>6.5&&m<7.5||m<1.5&&m>.5)co*=1.;'
      + 'if(p.x<-2.6&&m>.5&&m<1.5&&p.y<2.05)co=vec3(.80,.84,.84)*(.92+.10*p.y*.5);co=mix(co,vec3(.80,.81,.80),smoothstep(7.,14.,t)*.5);co=(co*(2.51*co+.03))/(co*(2.43*co+.59)+.14);gl_FragColor=vec4(pow(co,vec3(.4545))+(hr(gl_FragCoord.xy)-.5)*.010,1.);}';
    function sch(a, q) { var k = gl.createShader(a); gl.shaderSource(k, q); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); return k; }
    if (gl) { try { var P = gl.createProgram(); gl.attachShader(P, sch(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sch(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var ort = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(ort); gl.vertexAttribPointer(ort, 2, gl.FLOAT, false, 0, 0); ['g', 'o', 'S', 'h', 'st', 'fc', 'wc'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } }
    function mass() { W = box.clientWidth; H = box.clientHeight; o.width = W * 2; o.height = H * 2; y.setTransform(2, 0, 0, 2, 0, 0); var hoch = W < 900; pm = hoch ? Math.min(W / 2.75, 190) : Math.min(W * 0.66 / 4.5, H * 0.74 / 2.5); S = pm * (EZ - 0.6); var x0 = hoch ? 16 : W - pm * 4.32, u0 = hoch ? 34 : Math.max(70, H * 0.11); ox = x0 + (CX + 2.36) * S / (EZ - 0.0); oy = H - u0 - EY * pm; oy = H - oy; }
    function bild(fein) { var d = fein ? Math.min(W < 900 ? 2 : 1.5, devicePixelRatio || 1) : 0.6; if (RUHIG) d = 1; var w = Math.round(W * d), k = Math.round(H * d); if (c.width !== w || c.height !== k) { c.width = w; c.height = k; } if (gl) { gl.viewport(0, 0, w, k); gl.uniform2f(U.g, w, k); gl.uniform2f(U.o, ox * d, oy * d); gl.uniform1f(U.S, S * d); gl.uniform1f(U.h, ist.h); gl.uniform1f(U.st, ist.s); gl.uniform4fv(U.fc, ist.f); gl.uniform4fv(U.wc, ist.p); gl.drawArrays(gl.TRIANGLES, 0, 3); } linien(); }
    function pr(X, Y, Zz) { var k = S / (EZ - Zz); return [ox + (X - CX) * k, H - (oy + (Y - EY) * k)]; }
    function strich(a, b) { y.beginPath(); y.moveTo(a[0], a[1]); y.lineTo(b[0], b[1]); y.stroke(); }
    function de(z) { return (z / 100).toFixed(2).replace('.', ','); }
    function linien() { var g = +regler.value, el = g * 0.63 / 100, a = pr(-2.62, g / 100, 0.04), b = pr(-2.38, g / 100, 0.04), i, q; y.clearRect(0, 0, W, H); y.strokeStyle = 'rgba(60,62,60,.55)'; y.lineWidth = 1; for (i = 100; i < 205; i += 5) { q = pr(-2.62, i / 100, 0.04); strich(q, [q[0] + (i % 10 ? 7 : 13), q[1]]); } y.strokeStyle = '#0b6b52'; y.fillStyle = '#0b6b52'; y.lineWidth = 2.5; strich(a, b); var f = W < 900 ? 15 : 18; y.font = '700 ' + f + 'px "Catamaran", sans-serif'; y.textBaseline = 'middle'; y.textAlign = 'left'; y.fillText(de(g) + ' m', b[0] + 7, b[1] + 1); y.lineWidth = 1.5; y.setLineDash([5, 5]); var e1 = pr(-2.50, el, 0.04), e2 = pr(-1.72, el, 0.635); strich(e1, [e2[0] + 26, e1[1]]); y.setLineDash([]); y.textBaseline = 'bottom'; y.fillText('Ellenbogen', e1[0] + 4, e1[1] - 3); var k1 = pr(-1.72, ist.h, 0.635), k2 = pr(-1.72, 0, 0.635), x = k1[0] - (W < 900 ? 13 : 18); strich([x, k1[1]], [x, k2[1]]); strich([x - 5, k1[1]], [x + 5, k1[1]]); strich([x - 5, k2[1]], [x + 5, k2[1]]); y.save(); y.translate(x - 8, (k1[1] + k2[1]) / 2); y.rotate(-Math.PI / 2); y.textAlign = 'center'; y.textBaseline = 'bottom'; y.fillText(Math.round(ist.h * 100) + ' cm', 0, 0); y.restore(); }
    function ziel() { var g = +regler.value, h = Math.round(g * 0.63 - 13), tief = wahlen.stufe === 'tief'; soll = { h: h / 100, s: tief ? 0.06 : 0, f: FR[wahlen.front], p: PL[wahlen.platte] }; regler.style.setProperty('--voll', (g - 150) / 52 * 100 + '%'); box.querySelector('[data-gross]').textContent = de(g) + ' m'; satz.innerHTML = '<b>Arbeitsplatte: ' + h + ' cm</b>' + (tief ? 'Kochfeld ' + (h - 6) + ' cm, damit Sie in den Topf schauen können. ' : '') + (Math.abs(h - 91) < 3 ? 'Das ist fast die übliche Höhe.' : 'Üblich sind rund 91 cm, also ' + Math.abs(h - 91) + ' cm ' + (h > 91 ? 'zu wenig' : 'zu viel') + ' für Sie.'); weiter.dataset.setze = 'Maße=' + de(g) + ' m groß, Platte ' + h + ' cm' + (tief ? ', Kochfeld ' + (h - 6) + ' cm' : ''); if (RUHIG) { ist = { h: soll.h, s: soll.s, f: soll.f.slice(), p: soll.p.slice() }; bild(true); return; } ruhe = 0; if (!raf) { letzt = performance.now(); raf = requestAnimationFrame(lauf); } }
    function lauf(n) { var dt = Math.min(0.04, (n - letzt) / 1000), k = 1 - Math.exp(-dt * 7); letzt = n; vh += ((soll.h - ist.h) * 130 - vh * 17) * dt; ist.h += vh * dt; ist.s += (soll.s - ist.s) * k; for (var i = 0; i < 4; i++) { ist.f[i] += (soll.f[i] - ist.f[i]) * k; ist.p[i] += (soll.p[i] - ist.p[i]) * k; } var weg = Math.abs(soll.h - ist.h) + Math.abs(vh) * 0.1 + Math.abs(soll.s - ist.s) + Math.abs(soll.f[0] - ist.f[0]) + Math.abs(soll.f[3] - ist.f[3]) * 0.2 + Math.abs(soll.p[0] - ist.p[0]) + Math.abs(soll.p[3] - ist.p[3]) * 0.2; if (weg < 0.0015) { ist.h = soll.h; ist.s = soll.s; ist.f = soll.f.slice(); ist.p = soll.p.slice(); vh = 0; raf = 0; bild(true); return; } bild(false); raf = requestAnimationFrame(lauf); }
    regler.addEventListener('input', ziel); ['front', 'platte', 'stufe'].forEach(function (n) { wahl(box, n, function (k) { wahlen[n] = k; ziel(); }); });
    mass(); regler.style.setProperty('--voll', (172 - 150) / 52 * 100 + '%'); if (RUHIG) ziel(); else { ziel(); cancelAnimationFrame(raf); raf = 0; new IntersectionObserver(function (e, b) { if (e[0].isIntersecting) { b.disconnect(); bild(true); } }, { rootMargin: '300px' }).observe(box); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(linien);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); bild(true); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  hoehe();
})();
