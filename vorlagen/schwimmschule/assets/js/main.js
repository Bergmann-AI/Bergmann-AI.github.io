/* Vorlage "Schwimmschule" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Schwimmbecken.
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
  var ZEITEN = [[9, 13], [14, 19], [14, 19], [14, 19], [14, 19], [14, 18], [9, 14]];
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

  /* Becken: Wellen werden als Hoehenfeld gerechnet. Haende, Fuesse und der Finger des Besuchers stossen das Wasser an. */
  function kurs() {
    var box = document.querySelector('[data-kurs]');
    if (!box) return;
    var be = box.querySelector('.becken'), c = be.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), reg = box.querySelector('#stunde'), rand = box.querySelector('[data-rand]'), ST = [["Blubbern", 0, "Gesicht ins Wasser und Luft ausblasen. Sie sitzen am Beckenrand dabei."], ["Schweben", 2, "Auf der Nudel liegen und merken: Das Wasser trägt."], ["Gleiten", 3, "Vom Rand abstoßen, Arme lang, still liegen."], ["Froschbeine", 5, "Anziehen, auseinander, zusammen. Die Nudel hilft noch."], ["Arme dazu", 6, "Erst die Arme, dann die Beine. Das dauert, und das ist normal."], ["Ohne Nudel", 4, "Die ersten Züge allein. Wir schwimmen direkt daneben."], ["Atmen", 8, "Kopf hoch, Luft holen, Kopf runter."], ["Springen", 10, "Vom Rand ins Wasser. Keiner wird geschubst."], ["Tiefes Becken", 13, "Zum ersten Mal da, wo man nicht mehr stehen kann."], ["Ring holen", 16, "Augen auf und den Ring vom Boden holen."], ["Durchhalten", 20, "Langsam und ruhig weiter. Pausen am Rand sind erlaubt."], ["Seepferdchen", 25, "Reinspringen, 25 Meter schwimmen, Ring holen, Baderegeln kennen."]], W, H, d, VW = 26.6, VH = 9, cam = -0.8, PS, PZ, T = [], F = [], ri = 0, fl = false, GX = 640, GY = 216, t = 0, st = 8, x = 0, soll = 10, ph = 0, sicht = false, an = false, letzt = 0, stoss = [], maus = null, y0 = 0, marken = [], fahne, warte = 0;
    var KO = '#version 300 es\nprecision highp float;out vec4 o;float hr(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}';
    var FS = KO + 'uniform sampler2D h;uniform vec2 g,m;uniform vec4 s[6];void main(){vec2 u=gl_FragCoord.xy/g,e=1./g;vec4 z=texture(h,u);float a=texture(h,u+vec2(e.x,0.)).r+texture(h,u-vec2(e.x,0.)).r+texture(h,u+vec2(0.,e.y)).r+texture(h,u-vec2(0.,e.y)).r;z.g+=(a*.25-z.r)*1.0;z.g*=.9935;z.r+=z.g;z.r*=.9985;z.b*=.982;vec2 p=u*m;for(int i=0;i<6;i++){float r=length(p-s[i].xy);float k=exp(-r*r/(s[i].z*s[i].z));z.r+=s[i].w*k;z.b=min(1.,z.b+abs(s[i].w)*k*2.6);}o=z;}';
    var FZ = KO + 'uniform sampler2D h;uniform vec2 g,m,E,J[13];uniform float t,x0,vw,vh,yo,nu,ri,rx;float kap(vec2 p,vec2 a,vec2 b,float r,float q){vec2 v=b-a,w=p-a;float k=clamp(dot(w,v)/max(dot(v,v),1e-5),0.,1.);return length(w-v*k)-mix(r,q,k);}float smi(float a,float b,float k){float f=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,f)-k*f*(1.-f);}'
      + 'float kau(vec2 p){float r=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(1.35+f*.55)+vec2(t*.21*(1.-f*.7),t*.17*(f-.8));q+=vec2(ns(q*1.3+t*.23),ns(q*1.3+9.-t*.19))*1.25;float n=abs(ns(q*1.55)-.5)*2.;r+=pow(1.-n,7.)*(.62-.14*f);}return r;}'
      + 'vec4 kind(vec2 p){float b=smi(kap(p,J[0],J[1],.165,.135),kap(p,J[1],J[2],.135,.150),.08);float ar=min(min(kap(p,J[3],J[4],.060,.050),kap(p,J[4],J[5],.050,.040)),min(kap(p,J[6],J[7],.060,.050),kap(p,J[7],J[8],.050,.040)));ar=min(ar,min(length(p-J[5])-.058,length(p-J[8])-.058));float be=min(min(kap(p,J[2]+vec2(0.,.07),J[9],.082,.064),kap(p,J[9],J[10],.062,.045)),min(kap(p,J[2]-vec2(0.,.07),J[11],.082,.064),kap(p,J[11],J[12],.062,.045)));float ko=length((p-J[0]-vec2(.27,0.))*vec2(.92,1.05))-.158;float ha=smi(smi(b,ar,.05),be,.05);return vec4(min(ha,ko),ko,smoothstep(.015,-.015,max(b,abs(p.x-J[2].x-.02)-.17)),ha);}'
      + 'void main(){vec2 u=gl_FragCoord.xy/g,p=vec2(x0+u.x*vw,u.y*vh);vec3 c;float dk=.80,oe=vh-.22;vec2 e=vec2(m.x/640.,m.y/216.);vec2 w=vec2(p.x-yo,p.y)/m;if(p.y<dk||p.y>oe||p.x<0.||p.x>25.){vec2 q=p*3.2;vec2 f=abs(fract(q)-.5);float fu=smoothstep(.485,.465,max(f.x,f.y));c=mix(vec3(.60,.70,.72),vec3(.83,.89,.90)+.035*hr(floor(q)),fu);if(p.y<dk&&p.y>dk-.20&&p.x>0.&&p.x<25.){float r=step(.35,fract(p.x*9.));c=mix(vec3(.16,.30,.36),vec3(.93,.96,.96),r);}if(p.x<0.||p.x>25.)c*=.93;c*=1.-.35*smoothstep(.10,0.,p.y-oe)*step(oe,p.y);}else{'
      + 'float hl=texture(h,w-vec2(e.x,0.)/m).r,hx=texture(h,w+vec2(e.x,0.)/m).r,hd=texture(h,w-vec2(0.,e.y)/m).r,hy=texture(h,w+vec2(0.,e.y)/m).r,hm=texture(h,w).r;vec2 gr=vec2(hx-hl,hy-hd)*5.2;vec2 a=vec2(ns(p*1.6+vec2(t*.5,t*.2)),ns(p*1.6+vec2(5.-t*.3,t*.5)))-.5;gr+=a*.16+(vec2(ns(p*4.6+t*.8),ns(p*4.6+7.-t*.7))-.5)*.07;vec2 q=p-gr*.62;float tie=smoothstep(8.,19.,q.x);vec2 k=q*4.;vec2 f=abs(fract(k)-.5);float fu=smoothstep(.49,.45,max(f.x,f.y));vec3 fl=mix(vec3(.30,.66,.74),vec3(.43,.80,.86)*(.95+.09*hr(floor(k))),fu);float lb=(oe-dk)/3.;float ly=abs(mod(q.y-dk,lb)-lb*.5);float li=smoothstep(.125,.10,ly)*step(1.6,q.x)*step(q.x,23.4);li=max(li,smoothstep(.125,.10,min(abs(q.x-1.6),abs(q.x-23.4)))*step(ly,.42));fl=mix(fl,vec3(.03,.12,.20),li*.88);float ca=kau(q)*(1.-.35*tie);float kr=clamp((hl+hx+hd+hy-4.*hm)*-26.,-.5,1.6);'
      + 'vec4 s2=kind((q+vec2(-.32,.42))/E.y);float sch=smoothstep(.16,-.06,s2.x);c=fl*(.60+.62*ca+.75*kr)*(1.-.50*sch);c=mix(c,vec3(.02,.36,.52),.14+.34*tie);if(ri>.5){vec2 z=q-vec2(rx,J[0].y*E.y);float rr=abs(length(z)-.17)-.045;c=mix(c,vec3(1.,.80,.05)*(.75+.5*ca),smoothstep(.02,-.01,rr));}'
      + 'vec2 v=(p-gr*.16)/E.y;vec4 s=kind(v);float in1=smoothstep(.014,-.014,s.x);if(in1>0.){vec3 hy2=vec3(.93,.63,.45)*(.92+.16*ns(v*9.));hy2=mix(hy2,vec3(.02,.24,.50),s.z);float ko=smoothstep(.012,-.012,s.y);vec2 kz=v-J[0]-vec2(.27,0.);hy2=mix(hy2,vec3(.36,.80,.16)*(1.-.12*smoothstep(.02,.0,abs(abs(kz.y)-.05)-.004)),ko);float ru=clamp(-s.x/.12,0.,1.);hy2*=.66+.42*sqrt(ru)+.18*ca*(1.-ko);float un=mix(.26,.02,ko);hy2=mix(hy2,vec3(.10,.50,.62),un);c=mix(c,hy2,in1);}'
      + 'if(nu>.01){float nx=v.x-J[0].x-.02,ny=v.y-J[0].y;float n1=abs(length(vec2(nx+.42,ny*.86))-.50);float nd=max(n1-.052,-(nx+.26));c=mix(c,vec3(1.,.36,.10)*(.72+.45*smoothstep(.052,.0,n1)),smoothstep(.014,-.010,nd)*nu);}'
      + 'for(int i=1;i<3;i++){float xb=(floor(p.x*6.2)+.5)/6.2,y0=dk+lb*float(i);float y1=y0+(clamp(texture(h,vec2(xb,y0)/m).r*1.6,-.14,.14)+.03*sin(xb*.9+t*.7+float(i)));vec2 z=vec2(fract(p.x*6.2)-.5,(p.y-y1)*6.2);float bl=length(z*vec2(.95,1.))-.47;float sd=smoothstep(.25,-.05,length(vec2(fract((p.x-.25)*6.2)-.5,(p.y+.34-y1)*6.2))-.5);c*=1.-.16*sd;float ro=step(.5,fract(p.x/2.5));vec3 bc=mix(vec3(.94,.95,.94),vec3(.86,.06,.07),p.x<5.||p.x>20.?1.:ro);bc*=.70+.42*clamp(z.y*.9+.55,0.,1.);c=mix(c,bc,smoothstep(.05,-.05,bl));}'
      + 'vec3 n=normalize(vec3(-gr*1.5,1.));vec3 r=reflect(vec3(0.,0.,-1.),n);float fen=smoothstep(.10,.32,r.y+.25*r.x)*smoothstep(.62,.36,r.y+.25*r.x);fen*=.35+.65*step(.18,fract(p.x*.16+r.x*1.3));c+=vec3(.80,.93,1.)*fen*.42;c+=vec3(1.)*pow(max(dot(n,normalize(vec3(.22,.34,1.))),0.),260.)*.55;float sc=texture(h,w).b;c=mix(c,vec3(.95,.99,1.),smoothstep(.34,.95,sc*(.45+1.0*ns(p*13.+t)))*.75*(1.-.85*in1));c*=1.-.32*smoothstep(.30,0.,oe-p.y);}o=vec4(c+(hr(gl_FragCoord.xy)-.5)*.012,1.);}';
    var VS = '#version 300 es\nin vec2 a0;void main(){gl_Position=vec4(a0,0.,1.);}';
    function prog(f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); gl.bindAttribLocation(p, 0, 'a0'); gl.linkProgram(p); p.u = {}; return p; }
    function u(p, n) { return p.u[n] || (p.u[n] = gl.getUniformLocation(p, n)); }
    if (gl) { try { fl = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); PS = prog(FS); PZ = prog(FZ); var b0 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (var i = 0; i < 2; i++) { T[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T[i]); if (fl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GX, GY, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GX, GY, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); F[i] = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T[i], 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    var MX = 25, S6 = new Float32Array(24), GR = 1.95;
    function schritt() { if (!gl || !fl) { stoss = []; return; } S6.fill(0); for (var i = 0; i < 6; i++) { var q = stoss[i]; S6[i * 4] = q ? q[0] : -99; S6[i * 4 + 1] = q ? q[1] : 0; S6[i * 4 + 2] = q ? q[2] : 1; S6[i * 4 + 3] = q ? q[3] : 0; } stoss = stoss.slice(6); gl.useProgram(PS); gl.bindFramebuffer(gl.FRAMEBUFFER, F[1 - ri]); gl.viewport(0, 0, GX, GY); gl.bindTexture(gl.TEXTURE_2D, T[ri]); gl.uniform2f(u(PS, 'g'), GX, GY); gl.uniform2f(u(PS, 'm'), MX, VH); gl.uniform4fv(u(PS, 's'), S6); gl.drawArrays(gl.TRIANGLES, 0, 3); ri = 1 - ri; }
    /* Brustschwimmen: Schluesselstellungen fuer Hand, Ellbogen, Knie, Fuss */
    var AR = [[0, 0.66, 0.07, 0.40, 0.11], [0.32, 0.66, 0.07, 0.40, 0.11], [0.52, 0.42, 0.50, 0.24, 0.36], [0.70, 0.16, 0.16, 0.06, 0.30], [0.80, 0.24, 0.07, 0.08, 0.20], [1, 0.66, 0.07, 0.40, 0.11]], LE = [[0, -0.46, 0.08, -0.96, 0.06], [0.50, -0.46, 0.08, -0.96, 0.06], [0.72, -0.24, 0.30, -0.52, 0.17], [0.80, -0.24, 0.32, -0.50, 0.40], [0.90, -0.38, 0.27, -0.80, 0.44], [1, -0.46, 0.08, -0.96, 0.06]];
    function stell(K, f) { var i = 0; while (i < K.length - 2 && K[i + 1][0] < f) i++; var a = K[i], b = K[i + 1], k = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0]))); k = k * k * (3 - 2 * k); return [1, 2, 3, 4].map(function (j) { return a[j] + (b[j] - a[j]) * k; }); }
    var JJ = new Float32Array(26);
    function haltung() { var f = ph % 1, a = stell(AR, f), l = stell(LE, f), X = x / GR, Y = y0 / GR, sx = X - 0.36; if (st < 4 && st !== 0) a = [0.62, 0.10, 0.36, 0.14]; if (st === 1) { a = [0.30, 0.20, 0.16, 0.26]; } function p(i, x1, y1) { JJ[i * 2] = x1; JJ[i * 2 + 1] = y1; } p(0, sx, Y); p(1, sx - 0.22, Y); p(2, sx - 0.44, Y); p(3, sx + 0.02, Y + 0.13); p(4, sx + a[2], Y + a[3]); p(5, sx + a[0], Y + a[1]); p(6, sx + 0.02, Y - 0.13); p(7, sx + a[2], Y - a[3]); p(8, sx + a[0], Y - a[1]); p(9, sx - 0.44 + l[0] + 0.06, Y + l[1]); p(10, sx - 0.44 + l[2] + 0.24, Y + l[3]); p(11, sx - 0.44 + l[0] + 0.06, Y - l[1]); p(12, sx - 0.44 + l[2] + 0.24, Y - l[3]); }
    function male() { if (!gl) return; gl.useProgram(PZ); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.bindTexture(gl.TEXTURE_2D, T[ri]); gl.uniform2f(u(PZ, 'g'), c.width, c.height); gl.uniform2f(u(PZ, 'm'), MX, VH); gl.uniform2f(u(PZ, 'E'), 0, GR); gl.uniform2fv(u(PZ, 'J'), JJ); gl.uniform1f(u(PZ, 't'), t); gl.uniform1f(u(PZ, 'x0'), cam); gl.uniform1f(u(PZ, 'vw'), VW); gl.uniform1f(u(PZ, 'vh'), VH); gl.uniform1f(u(PZ, 'yo'), 0); gl.uniform1f(u(PZ, 'nu'), st > 1 && st < 6 && st !== 3 ? 1 : 0); gl.uniform1f(u(PZ, 'ri'), st === 10 || st === 12 ? 1 : 0); gl.uniform1f(u(PZ, 'rx'), Math.min(24.2, soll + 0.5)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function mass() { W = be.clientWidth; H = be.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1); c.width = W * d; c.height = H * d; VW = W < 900 ? Math.max(8.4, W / 44) : 26.6; VH = VW * H / W; y0 = 0.80 + (VH - 1.02) * 0.5; }
    function kamera(k) { var z = VW > 25 ? (25 - VW) / 2 : Math.max(-0.7, Math.min(25.7 - VW, x - VW * 0.42)); cam += (z - cam) * k; marken.forEach(function (m) { m.style.transform = 'translateX(' + (m.wo - cam) / VW * W + 'px)'; }); }
    function wellen(vx) { var f = ph % 1, X = x - 0.36 * GR; if (f > 0.33 && f < 0.62) { stoss.push([JJ[10] * GR, JJ[11] * GR, 0.16, 0.034], [JJ[16] * GR, JJ[17] * GR, 0.16, 0.034]); } if (f > 0.80 && f < 0.98) { stoss.push([JJ[20] * GR, JJ[21] * GR, 0.18, -0.055], [JJ[24] * GR, JJ[25] * GR, 0.18, -0.055]); } if (vx > 0.2) stoss.push([X + 0.62, y0, 0.24, 0.016 * vx]); }
    function schwimm(dt) { var r = soll - x, vz = 0; if (warte > 0) { warte -= dt; if (st === 1 && Math.random() < 0.25) stoss.push([x + 0.1 + Math.random() * 0.4, y0 + (Math.random() - 0.5) * 0.3, 0.07, 0.10]); } else if (r > 0.02) { var f = ph % 1; vz = Math.min(3.0, r * 2.2 + 0.25) * (f > 0.35 && f < 0.6 || f > 0.85 ? 1.35 : 0.75); } x += Math.min(r > 0 ? r : 0, vz * dt); if (st > 1) ph += dt * (vz > 0.1 ? 1.15 : 0.32); haltung(); if (st > 1 && (vz > 0.1 || Math.random() < 0.3)) wellen(vz); }
    function wahlSt(sofort) { st = +reg.value; var s = ST[st - 1]; soll = Math.max(0.95, s[1] === 25 ? 24.2 : s[1]); reg.style.setProperty('--voll', (st - 1) / 11 * 100 + '%'); box.querySelector('[data-nr]').textContent = st; box.querySelector('[data-was]').textContent = s[0]; box.querySelector('[data-wie]').textContent = s[2]; fahne.wo = s[1]; fahne.firstChild.textContent = s[1] ? s[1] + ' m' : 'Rand'; if (sofort) { x = soll; ph = 0.52; haltung(); var i; for (i = 0; i < 260; i++) { x = soll - (260 - i) * 0.010; ph = 0.52 - (260 - i) * 0.006 + 6; haltung(); wellen(1.4); schritt(); } x = soll; ph = 0.52; haltung(); kamera(1); male(); } else { x = 0.95; ph = 0; warte = 0.35; if (st >= 8) { x = 1.3; stoss.push([1.2, y0, 0.5, 0.35]); } } }
    [0, 5, 10, 15, 20, 25].forEach(function (m) { var e = document.createElement('span'); e.textContent = m + ' m'; e.wo = m; rand.appendChild(e); marken.push(e); }); fahne = document.createElement('b'); fahne.appendChild(document.createElement('i')); rand.appendChild(fahne); marken.push(fahne);
    reg.addEventListener('input', function () { wahlSt(RUHIG); });
    be.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), p = [cam + (e.clientX - r.left) / r.width * VW, (1 - (e.clientY - r.top) / r.height) * VH]; if (maus && Math.hypot(p[0] - maus[0], p[1] - maus[1]) > 0.05 && stoss.length < 18) stoss.push([p[0], p[1], 0.17, 0.075]); maus = p; }); be.addEventListener('pointerdown', function (e) { var r = c.getBoundingClientRect(); stoss.push([cam + (e.clientX - r.left) / r.width * VW, (1 - (e.clientY - r.top) / r.height) * VH, 0.26, 0.42]); }); be.addEventListener('pointerleave', function () { maus = null; });
    var rest = 0; function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; rest += dt; while (rest > 0) { schwimm(1 / 60); schritt(); schritt(); rest -= 1 / 60; } kamera(1 - Math.exp(-dt * 4)); male(); requestAnimationFrame(lauf); }
    mass(); t = 8; if (RUHIG) { wahlSt(true); return; } wahlSt(false); haltung(); kamera(1); male(); var gez = false; new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { if (!gez) { gez = true; wahlSt(false); warte = 0.8; } an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.25 }).observe(be);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); kamera(1); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  kurs();
})();
