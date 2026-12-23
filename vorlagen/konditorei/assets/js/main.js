/* Vorlage "Konditorei" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Torte.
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
  var ZEITEN = [[13, 17], [], [8, 18], [8, 18], [8, 18], [8, 18], [8, 17]];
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

  /* Torte: jeder Bildpunkt wird aus Formen gerechnet. Der Schnitt nimmt ein Stueck heraus und zeigt die Schichten. */
  function torte() {
    var box = document.querySelector('[data-torte]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), me = box.querySelector('#messer'), W, H, d, sorte = 'kirsch', et = 2, dreh = -0.95, zug = null, z = { s: 0.62, h2: 1, h3: 0, fl: 1 }, neu = true, an = false, sicht = false, letzt = 0, fein = 1, takt = [], schwung = 0;
    var SO = { kirsch: { n: 'Schwarzwälder', c: [[0.93, 0.90, 0.84], [0.075, 0.030, 0.016], [0.165, 0.072, 0.036], [0.94, 0.90, 0.83], [0.42, 0.012, 0.030], [0.50, 0.008, 0.022]], t: 'Schokobiskuit, Sahne und Kirschen. Mit Kirschwasser, auf Wunsch ohne.', p: 5.4 }, himbeer: { n: 'Himbeer-Vanille', c: [[0.93, 0.60, 0.62], [0.95, 0.91, 0.87], [0.86, 0.62, 0.30], [0.95, 0.89, 0.76], [0.72, 0.035, 0.11], [0.70, 0.03, 0.10]], t: 'Heller Biskuit, Vanillecreme und eine Lage Himbeeren.', p: 5.2 }, nuss: { n: 'Nuss-Nougat', c: [[0.36, 0.185, 0.095], [0.72, 0.36, 0.085], [0.46, 0.27, 0.13], [0.24, 0.105, 0.050], [0.62, 0.33, 0.10], [0.33, 0.16, 0.06]], t: 'Haselnussboden, Nougatcreme und Karamell obendrauf.', p: 5.6 }, zitrone: { n: 'Zitrone-Mohn', c: [[0.96, 0.86, 0.50], [0.96, 0.94, 0.88], [0.88, 0.74, 0.44], [0.96, 0.92, 0.80], [0.95, 0.66, 0.045], [0.95, 0.72, 0.08]], t: 'Rührteig mit Mohn, Zitronencreme und weißer Guss.', p: 5.1 } }, F = SO.kirsch.c.map(function (q) { return q.slice(); });
    var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', FS = '#version 300 es\nprecision highp float;out vec4 o;uniform vec2 g;uniform vec3 au,ri,ob,vo,F[6];uniform vec2 sh;uniform float dr,cu,sl,h2,h3,fl,fo,mo;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float h3d(vec3 p){return hr(p.xy+p.z*17.13);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float n3(vec3 p){float a=ns(p.xy+floor(p.z)*7.3),b=ns(p.xy+floor(p.z+1.)*7.3);float f=fract(p.z);return mix(a,b,f*f*(3.-2.*f));}'
      + 'const float HE=.56;float zyl(vec3 p,float r,float h,float k){vec2 q=vec2(length(p.xz)-r+k,abs(p.y-h*.5)-h*.5+k);return min(max(q.x,q.y),0.)+length(max(q,0.))-k;}float gt(vec3 p,float r,float ho,float sd){float a=atan(p.z,p.x),n=r*15.;float k=(a/6.28318+.5)*n,i=floor(k),f=fract(k)-.5;float L=(.05+.30*hr(vec2(i,sd))*smoothstep(.5,.12,abs(f)))*fl;float ue=.020+.016*smoothstep(.5,.1,abs(f))*smoothstep(ho+.02,ho-L,p.y);vec2 q=vec2(length(p.xz)-r-ue+.06,abs(p.y-ho+.5)-.5-.024+.06);float d0=min(max(q.x,q.y),0.)+length(max(q,0.))-.06;float u=(ho-L)-p.y;return max(d0,u*.75);}'
      + 'float tu(vec3 p,float r,float y,float n,float sd,out float be){float a=atan(p.z,p.x),k=6.28318/n;float i=floor(a/k+.5);a-=i*k;vec3 q=vec3(length(p.xz)*cos(a)-r,p.y-y,length(p.xz)*sin(a));float w=atan(q.z,q.x);float hh=clamp(q.y/.17,0.,1.);float R=.088*pow(1.-hh,.62)*(1.+.13*sin(w*6.+q.y*38.));float t=max(max((length(q.xz)-R)*.62,-q.y),(q.y-.168)*.7);be=length(q-vec3(0.,.170,0.))-.062;return t;}'
      + 'vec4 ganz(vec3 p){float R1=1.08,R2=.76,R3=.47;vec4 m=vec4(zyl(p,R1,HE,.05),9.,9.,9.);m.y=gt(p,R1,HE,1.);float b,t;if(h2>.01){vec3 q=p-vec3(0.,HE,0.);float h=HE*h2;m.x=min(m.x,zyl(q,R2,h,.05));m.y=min(m.y,gt(q,R2,h,2.));}if(h3>.01){vec3 q=p-vec3(0.,HE*(1.+h2),0.);float h=HE*h3;m.x=min(m.x,zyl(q,R3,h,.05));m.y=min(m.y,gt(q,R3,h,3.));}float to=HE*(1.+h2+h3),rt=h3>.5?.30:h2>.5?.55:.86,n=h3>.5?6.:h2>.5?10.:14.;if(p.y>to-.12){t=tu(p,rt,to+.018,n,1.,b);m.z=t;m.w=b;}else{m.z=max(to-.05-p.y,.05);m.w=m.z;}if(h2>.5&&p.y<HE+.30&&p.y>HE-.12){t=tu(p,.92,HE+.018,18.,2.,b);m.z=min(m.z,t);m.w=min(m.w,b);}if(h3>.5&&abs(p.y-HE*2.-.1)<.22){t=tu(p,.615,HE*2.+.018,12.,3.,b);m.z=min(m.z,t);m.w=min(m.w,b);}return m;}'
      + 'float mi(vec4 m){return min(min(m.x,m.y),min(m.z,m.w));}float keil(vec3 p){return dot(vec2(abs(p.x),p.z),vec2(cos(cu),-sin(cu)));}'
      + 'vec2 map(vec3 P){float cs=cos(dr),sn=sin(dr);vec3 p=vec3(P.x*cs-P.z*sn,P.y,P.x*sn+P.z*cs);float D=9.,M=0.;float wi=keil(p);vec4 a=ganz(p);float d=mi(a);if(cu>.004)d=max(d,-wi);if(d<D){D=d;M=1.;}if(cu>.004){vec3 q=p-vec3(0.,0.,sl);vec4 b=ganz(q);float e=max(mi(b),keil(q)+.004);if(e<D){D=e;M=2.;}}float pl=zyl(P+vec3(0.,.055,0.),1.92,.055,.026);pl=min(pl,max(length(P.xz)-1.92,abs(P.y+.004)-.012));vec2 rr=vec2(length(P.xz)-1.90,P.y-.006);pl=min(pl,length(rr)-.022);float fu=length(P.xz)-(.17+.42*pow(clamp((-.06-P.y)/.50,0.,1.),5.)+.30*pow(clamp((P.y+.20)/.16,0.,1.),2.));fu=max(fu*.7,max(P.y+.05,-P.y-.56));pl=min(pl,fu);if(pl<D){D=pl;M=3.;}float ti=P.y+.56;if(ti<D){D=ti;M=4.;}return vec2(D,M);}'
      + 'float scha(vec3 p,vec3 l){float r=1.,t=.02+.022*hr(p.xz*91.7+p.y*37.);for(int i=0;i<34;i++){float h=map(p+l*t).x;r=min(r,7.*h/t);t+=clamp(h*.8,.02,.16);if(r<.01||t>4.)break;}return clamp(r,0.,1.);}float ao(vec3 p,vec3 n){float a=0.,s=1.;for(int i=1;i<5;i++){float h=.05*float(i*i)*.7;a+=(h-map(p+n*h).x)*s;s*=.62;}return clamp(1.-1.5*a,0.,1.);}'
      + 'void main(){vec2 u=(gl_FragCoord.xy*2.-g)/g.y-sh;vec3 r=normalize(vo*fo+ri*u.x+ob*u.y);float t=0.;vec2 m;float M=0.;vec3 bg=vec3(.688,.833,.908);t=max(0.,(au.y-2.35)/-r.y*step(r.y,-.01));for(int i=0;i<120;i++){m=map(au+r*t);if(m.x<.0007*t){M=m.y;break;}t+=m.x*.86;if(t>16.)break;}vec3 c=bg;if(M>.5){vec3 p=au+r*t;vec2 e=vec2(.0012,-.0012);vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);vec3 L=normalize(vec3(-.55,.95,.62));float s=scha(p+n*.004,L),a=ao(p,n);vec3 al=bg;float gl1=.0,po=30.,ss=0.;if(M<2.5){float cs=cos(dr),sn=sin(dr);vec3 q=vec3(p.x*cs-p.z*sn,p.y,p.x*sn+p.z*cs);if(M>1.5)q.z-=sl;vec4 w=ganz(q);float kl=mi(w);if(kl<-.006){float y=q.y,ra=length(q.xz),rr=1.08;if(y>HE*(1.+h2)){y-=HE*(1.+h2);rr=.47;y/=max(h3,.01);}else if(y>HE){y-=HE;rr=.76;y/=max(h2,.01);}float yy=y/HE+.012*(n3(q*9.)-.5);float s1=yy*4.-.02,i=floor(s1),f=fract(s1);al=F[2]*(.74+.42*n3(q*34.));float po2=n3(q*46.+3.);al*=1.-.55*smoothstep(.66,.80,po2);if(F[4].g>.6&&F[4].b<.1)al=mix(al,vec3(.03,.03,.04),step(.80,n3(q*52.)));float cr=smoothstep(.70,.725,f+.03*(n3(q*14.)-.5));al=mix(al,F[3]*(.93+.1*n3(q*20.)),cr);gl1=.12*cr;float fr=smoothstep(.79,.80,f)*smoothstep(.955,.945,f)*step(i,2.5)*smoothstep(.34,.42,n3(vec3(q.x*11.,q.z*11.,i*5.)));al=mix(al,F[4]*(.7+.6*n3(q*24.)),fr);gl1=mix(gl1,.5,fr);float hu=max(smoothstep(rr-.052,rr-.046,ra),smoothstep(.935,.945,yy));al=mix(al,F[0],hu);if(w.y<-.004&&w.y>-.05&&w.x>-.004)al=F[1];if(w.z<-.004&&w.x>0.&&w.y>0.)al=F[0];if(w.w<-.004&&w.x>0.)al=F[5]*1.3;ss=.25;}else if(w.w<.003){al=F[5];gl1=.9;po=90.;}else if(w.y<=w.x+.0005&&w.y<w.z){al=F[1];gl1=.75;po=70.;}else{al=F[0]*(.97+.05*n3(q*18.));gl1=.10;po=18.;ss=.3;}}else if(M<3.5){al=vec3(.90,.91,.92);gl1=.6;po=80.;}float di=max(dot(n,L),0.);vec3 li=vec3(1.02,.96,.88)*di*s+mix(vec3(.30,.28,.28),vec3(.46,.50,.55),n.y*.5+.5)*a;li+=vec3(.20,.16,.12)*max(dot(n,normalize(vec3(.8,.2,.5))),0.)*a+ss*vec3(.16,.12,.09)*a;vec3 h=normalize(L-r);float fr2=pow(1.-max(dot(n,-r),0.),4.);if(M>3.5){float sc=mix(.60,1.,s)*mix(.70,1.,a);c=bg*mix(vec3(.93,.96,1.),vec3(1.),sc)*sc;c=mix(c,bg,smoothstep(2.5,4.6,length(p.xz)));}else{c=al*li+gl1*(pow(max(dot(n,h),0.),po)*s*.9+fr2*.35*a*vec3(.9,.95,1.));vec3 rf=reflect(r,n);c+=gl1*.30*a*smoothstep(.55,.75,rf.y)*smoothstep(.05,.25,-rf.x)*smoothstep(-.8,.3,rf.z);c=c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.75);}}o=vec4(pow(clamp(c,0.,1.),vec3(.4545))+(hr(gl_FragCoord.xy)-.5)*.008,1.);}';
    var p = null, U = {};
    if (gl) { try { p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p); ['g', 'au', 'ri', 'ob', 'vo', 'F', 'sh', 'dr', 'cu', 'sl', 'h2', 'h3', 'fl', 'fo', 'mo'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function weich(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    function male() { if (!gl) return; var s = W < 900, ho = 0.56 * (1 + z.h2 + z.h3), e = [0, 2.1 + ho * 0.55, 6.4], zi = [0, ho * 0.42 - 0.06, 0], v = norm([zi[0] - e[0], zi[1] - e[1], zi[2] - e[2]]), r = norm(kreuz(v, [0, 1, 0])), o = kreuz(r, v), as = W / H, fo = Math.min(s ? 2.7 : 2.85, (s ? 2.75 * as : 1.50 * as)) * (1 - z.h3 * 0.14) * (1 - z.s * 0.06); gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.g, c.width, c.height); gl.uniform3fv(U.au, e); gl.uniform3fv(U.vo, v); gl.uniform3fv(U.ri, r); gl.uniform3fv(U.ob, o); gl.uniform2f(U.sh, s ? 0 : as * 0.36, s ? 0.04 : 0.02); gl.uniform1f(U.fo, fo); gl.uniform1f(U.dr, dreh); gl.uniform1f(U.cu, 0.40 * weich(z.s / 0.35)); gl.uniform1f(U.sl, 0.78 * weich((z.s - 0.18) / 0.82)); gl.uniform1f(U.h2, z.h2); gl.uniform1f(U.h3, z.h3); gl.uniform1f(U.fl, z.fl); gl.uniform1f(U.mo, 0); gl.uniform3fv(U.F, new Float32Array([].concat.apply([], F))); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function mass() { W = c.clientWidth; H = c.clientHeight; d = Math.min(W < 900 ? 1.6 : 1.25, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; neu = true; }
    var ST = { 1: 12, 2: 28, 3: 52 }, AN = { 1: 'eine Etage', 2: 'zwei Etagen', 3: 'drei Etagen' };
    function rechnen() { var q = SO[sorte], n = ST[et], pr = n * q.p + [0, 0, 35, 90][et]; me.style.setProperty('--voll', me.value + '%'); box.querySelector('[data-satz]').textContent = q.t; box.querySelector('[data-preis]').textContent = Math.round(pr) + ' €'; box.querySelector('[data-stueck]').textContent = 'für ' + n + ' Stücke'; box.querySelector('[data-tweiter]').dataset.setze = 'Torte=' + q.n + ', ' + AN[et] + ', ' + n + ' Stücke'; }
    function schritt(dt) { var k = 1 - Math.exp(-dt * 6), a = Math.abs, w = 0, s = me.value / 100, h2 = et > 1 ? 1 : 0, h3 = et > 2 ? 1 : 0; function geh(n, zi, q) { var x = zi - z[n]; z[n] += x * q; if (a(x) < 0.002) z[n] = zi; else w = 1; } geh('s', s, k); geh('h2', h2, k * 0.8); geh('h3', h3, k * 0.8); if (z.fl < 1) { z.fl = Math.min(1, z.fl + dt * 0.55); w = 1; } SO[sorte].c.forEach(function (q, i) { q.forEach(function (v, j) { var x = v - F[i][j]; F[i][j] += x * k; if (a(x) > 0.004) w = 1; }); }); if (a(schwung) > 0.02 && !zug) { dreh += schwung * dt; schwung *= Math.exp(-dt * 3); w = 1; } return w || zug || neu; }
    function lauf(n) { var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; if (!sicht || !schritt(dt)) { an = false; takt = []; male(); return; } neu = false; male(); takt.push(n); if (takt.length > 14) { var q = (n - takt[0]) / 14; takt = []; if (q > 32 && fein > 0.45) { fein *= 0.8; mass(); male(); } } requestAnimationFrame(lauf); }
    function wecken() { if (RUHIG) { schritt(9); z.fl = 1; F = SO[sorte].c.map(function (q) { return q.slice(); }); z.h2 = et > 1 ? 1 : 0; z.h3 = et > 2 ? 1 : 0; z.s = me.value / 100; male(); return; } if (!an && sicht) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }
    me.addEventListener('input', function () { rechnen(); wecken(); }); wahl(box, 'sorte', function (k) { sorte = k; z.fl = RUHIG ? 1 : 0.1; rechnen(); wecken(); }); wahl(box, 'etagen', function (k) { et = +k; z.fl = RUHIG ? 1 : 0.35; rechnen(); wecken(); });
    c.addEventListener('pointerdown', function (e) { zug = [e.clientX, dreh, performance.now()]; schwung = 0; wecken(); }); addEventListener('pointermove', function (e) { if (zug) { var n = zug[1] + (e.clientX - zug[0]) * 0.009, t = performance.now(); schwung = (n - dreh) / Math.max(0.008, (t - zug[2]) / 1000); zug[2] = t; dreh = n; } }); ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { zug = null; }); });
    mass(); rechnen(); if (RUHIG) { male(); return; } z.s = 0; z.fl = 0.05; dreh = -2.2; male(); var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht) { if (!gez) { gez = true; schwung = 3.75; } neu = true; wecken(); } }, { threshold: 0.3 }).observe(c);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  torte();
})();
