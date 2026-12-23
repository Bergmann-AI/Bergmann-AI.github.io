/* Vorlage "Flugschule" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Rundflug.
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
  var ZEITEN = [[9, 19], [], [14, 19], [14, 19], [14, 19], [13, 19], [9, 19]];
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

  /* Rundflug: das Gelaende kommt aus einer Formel und hoert nie auf. Schraeglage bestimmt die Kurve, wie im echten Flugzeug. */
  function flug() {
    var box = document.querySelector('[data-flug]');
    if (!box) return;
    var lu = box.querySelector('.flug__luft'), c = lu.querySelector('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: RUHIG }), W, H, d, t = 0, sicht = false, an = false, letzt = 0, fein = 1, takt = [], m = { x: 900, y: 330, z: 600, k: 0.5, q: 0, n: 0, v: 52 }, st = null, S = [-0.52, 0.62, -0.36], ka = null, rest = 0;
    var KO = '#version 300 es\nprecision highp float;uniform mat4 vp;uniform vec3 au,so;uniform float t;float hr(vec2 p){p=fract(p*vec2(.1234,.4561));p+=dot(p,p+45.32);return fract(p.x*p.y*1.7);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}float ho(vec2 p){return 95.*ns(p/1500.)+34.*ns(p/460.+7.);}float wa(vec2 p){return smoothstep(.60,.625,ns(p/620.+31.)*.8+.2*ns(p/90.));}float fl(vec2 p){return abs(ns(p/1900.+3.)-.5)*1900./max(length(vec2(ns(p/1900.+vec2(3.02,3.))-ns(p/1900.+vec2(2.98,3.)),ns(p/1900.+vec2(3.,3.02))-ns(p/1900.+vec2(3.,2.98)))*25.),.25);}float df(vec2 p){return smoothstep(.70,.73,ns(p/760.+77.));}const vec3 HI=vec3(.66,.78,.90);vec3 ton(vec3 c){c*=.72;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(c,vec3(.4545));}vec3 dunst(vec3 c,vec3 P){float e=length(P-au);return mix(c,HI,1.-exp(-e*.00013-e*e*.000000022));}float wk(vec2 p){return 1.-.34*smoothstep(.55,.72,ns(p/900.+t*.012)*.7+.3*ns(p/260.+t*.02));}';
    var VG = KO + 'in vec2 p;uniform vec3 mi;out vec3 P;void main(){float e=6.*pow(2300.,p.y);vec2 f=vec2(cos(mi.z),sin(mi.z)),r=vec2(-f.y,f.x);vec2 q=mi.xy-f*160.+f*e+r*p.x*(e*1.35+260.);P=vec3(q.x,ho(q),q.y);gl_Position=vp*vec4(P,1.);}';
    var FG = KO + 'in vec3 P;out vec4 o;void main(){vec2 p=P.xz;float e=length(P-au);vec2 w=p+38.*vec2(ns(p/420.),ns(p/420.+9.));float re=floor(w.y/230.);vec2 q=vec2(w.x+hr(vec2(re,3.))*700.,w.y);float br=150.+190.*hr(vec2(re,5.)),co=floor(q.x/br);vec2 id=vec2(re,co);float a=hr(id+.5),fx=fract(q.x/br)*br,fy=fract(q.y/230.)*230.;vec3 c=a<.2?vec3(.50,.40,.13):a<.42?vec3(.20,.31,.075):a<.58?vec3(.12,.22,.06):a<.70?vec3(.62,.55,.055):a<.82?vec3(.25,.165,.095):vec3(.28,.36,.12);float na=1.-smoothstep(500.,1700.,e);float ri=hr(id+1.7)>.5?w.x:w.y;c*=.90+.16*sin(ri*1.05)*na+.22*(ns(p/9.)-.5)*na+.20*(ns(p/60.)-.5);c*=1.-.30*smoothstep(1.6,.6,abs(fract(ri/24.)*24.-12.))*na;float ra=min(min(fx,br-fx),min(fy,230.-fy));c=mix(vec3(.10,.17,.045),c,smoothstep(2.,5.5,ra+2.*ns(p/14.)));if(mod(re,3.)<.5){float s=abs(fy-7.);c=mix(vec3(.46,.45,.43),c,smoothstep(3.2,4.4,s));}float g=df(p);c=mix(c,mix(vec3(.21,.27,.11),vec3(.36,.33,.28),ns(p/22.)*.7),g*.8);float wl=wa(p);vec3 wf=mix(vec3(.030,.075,.022),vec3(.10,.17,.045),ns(p/11.)*.6+.4*ns(p/70.));c=mix(c,wf,wl);float z=fl(p);float h1=ho(p+vec2(12.,0.))-P.y,h2=ho(p+vec2(0.,12.))-P.y;vec3 n=normalize(vec3(-h1/12.,1.,-h2/12.)+wl*.9*vec3(ns(p/7.)-.5,0.,ns(p/7.+5.)-.5));c*=vec3(1.75,1.62,1.36)*max(dot(n,so),0.)*wk(p)+vec3(.30,.38,.50);vec3 v=normalize(P-au);if(z<26.){float b=smoothstep(18.,15.,z);c=mix(c,mix(vec3(.05,.10,.10),HI,.18+.75*pow(1.-max(-v.y,0.),4.))*(.92+.12*ns(p/6.+t*.6)),b);}o=vec4(ton(dunst(c,P)),1.);}';
    var VT = KO + 'in vec3 p;in vec2 a;uniform vec2 mt;uniform float ar;out vec3 N,P,C;void main(){vec2 z=(floor(mt/15.)+a)*15.;float r=hr(z*.37+3.),r2=hr(z*.71+9.);vec2 q=z+(vec2(r,r2)-.5)*13.;float w=wa(q),g=df(q),k=0.;vec2 w2=q+38.*vec2(ns(q/420.),ns(q/420.+9.));float fy=fract(w2.y/230.)*230.;float he=step(fy,14.)*step(.45,r)*step(4.,fy)*step(.6,hr(vec2(floor(w2.y/230.),2.)));if(w>.5)k=.75+.6*r2;else if(g>.5&&r>.88)k=.5+.3*r2;else if(g<.3&&he>.5)k=.55+.35*r2;else if(r>.988)k=.8;if(fl(q)<24.)k=0.;vec3 s=vec3(6.6,9.5,6.6)*k;if(r2>.62&&w>.5)s*=vec3(.62,1.35,.62);N=normalize(p/vec3(1.,1.4,1.));P=vec3(q.x,ho(q)+s.y*.55,q.y)+p*s;C=mix(vec3(.055,.115,.028),vec3(.17,.24,.055),r)*(.55+.6*(p.y*.5+.5));if(r2>.62&&w>.5)C*=vec3(.55,.70,.72);gl_Position=vp*vec4(P,1.);}';
    var FT = KO + 'in vec3 N,P,C;out vec4 o;void main(){vec3 c=C*(vec3(1.85,1.7,1.36)*max(dot(normalize(N),so),0.)*wk(P.xz)+vec3(.34,.42,.52));o=vec4(ton(dunst(c,P)),1.);}';
    var VD = KO + 'in vec3 p,n;in vec2 a;uniform vec2 mt;out vec3 N,P,C;void main(){vec2 z=(floor(mt/34.)+a)*34.;float r=hr(z*.31+1.),r2=hr(z*.77+4.);vec2 q=z+(vec2(r,r2)-.5)*12.;float k=step(.55,df(q))*step(.14,r)*step(30.,fl(q))*step(wa(q),.4);float w=r2*3.1;vec3 s=vec3(8.+7.*r,5.5+2.*r2,7.5)*k;vec3 b=p*s;b=vec3(b.x*cos(w)-b.z*sin(w),b.y,b.x*sin(w)+b.z*cos(w));N=vec3(n.x*cos(w)-n.z*sin(w),n.y,n.x*sin(w)+n.z*cos(w));P=vec3(q.x,ho(q),q.y)+b;C=n.y>.2?mix(vec3(.42,.12,.06),vec3(.20,.17,.16),step(.72,r2)):vec3(.72,.69,.62);gl_Position=vp*vec4(P,1.);}';
    var VF = KO + 'in vec3 p,n;in float f;uniform mat4 M;out vec3 N,P,L;flat out float A;void main(){vec4 q=M*vec4(p,1.);P=q.xyz;N=mat3(M)*n;L=p;A=f;gl_Position=vp*q;}', FF = KO + 'in vec3 N,P,L;flat in float A;out vec4 o;void main(){vec3 n=normalize(N),v=normalize(au-P);if(dot(n,v)<0.)n=-n;vec3 a=vec3(.86,.87,.87);float gl1=.5;if(A<.5){float y=L.y-.10*L.x*.12;if(y<-.02&&y>-.17)a=vec3(.55,.012,.13);if(y<-.21&&y>-.26)a=vec3(.05,.07,.12);if(L.x>.10&&L.x<1.55&&L.y>.16&&L.y<.66&&abs(L.z)>.05){float s=smoothstep(.03,.02,min(abs(L.x-.92),1.));if(s<.5){a=vec3(.02,.03,.04);gl1=1.4;}}if(L.x>1.30&&L.x<2.02&&L.y>.19&&L.y>.62-(L.x-1.30)*.62){a=vec3(.02,.03,.04);gl1=1.4;}if(L.x<-.02&&L.x>-.75&&L.y>.30&&L.y<.62+L.x*.12){a=vec3(.02,.03,.04);gl1=1.4;}}else if(A<1.5){if(abs(L.z)>4.55)a=vec3(.55,.012,.13);a*=1.-.35*smoothstep(.012,.0,abs(L.x-.10))*step(abs(L.z),5.2);a*=1.-.4*smoothstep(.02,.0,abs(abs(L.z)-2.6))*step(L.x,.1);}else if(A<2.5){if(L.y>.62&&L.x<-3.2)a=mix(a,vec3(.55,.012,.13),step(1.05,L.y));}else if(A<3.5){a=vec3(.045);gl1=.1;}float di=max(dot(n,so),0.);vec3 c=a*(vec3(1.7,1.58,1.36)*di+mix(vec3(.24,.27,.17),vec3(.50,.62,.80),n.y*.5+.5));vec3 r=reflect(-v,n);c+=gl1*(pow(max(dot(normalize(so+v),n),0.),70.)*.9+mix(vec3(.12,.16,.08),HI,smoothstep(-.12,.12,r.y))*(.05+.55*pow(1.-max(dot(n,v),0.),4.)));o=vec4(ton(c),1.);}';
    var VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,.99999,1.);}', FS = KO + 'in vec2 u;uniform vec3 r0,r1,r2;out vec4 o;void main(){vec3 v=normalize(r0+r1*u.x+r2*u.y);float y=max(v.y,0.);vec3 c=mix(HI,vec3(.10,.32,.80),pow(y,.44));c+=vec3(1.1,.85,.5)*pow(max(dot(v,so),0.),120.)*.6+vec3(.35,.26,.12)*pow(max(dot(v,so),0.),8.)*.5;if(v.y>.004){vec2 q=v.xz/(v.y+.09)*1.5+t*.008;float n=ns(q*1.1)*.5+ns(q*2.7+3.)*.28+ns(q*6.3)*.14+ns(q*13.)*.08;float k=smoothstep(.50,.74,n)*smoothstep(.0,.10,v.y);c=mix(c,mix(vec3(.70,.75,.83),vec3(1.25,1.22,1.16),smoothstep(.50,.80,n+.12*ns(q*2.2-so.xz*.4))),k*.9);}o=vec4(ton(c),1.);}';
    var VP = KO + 'in vec2 p;uniform mat4 M;out vec2 u;void main(){u=p;gl_Position=vp*M*vec4(2.74,p.y*.98-.02,p.x*.98,1.);}', FP = '#version 300 es\nprecision highp float;in vec2 u;uniform float w;out vec4 o;void main(){float r=length(u);float a=atan(u.y,u.x)+w;float b=pow(abs(cos(a)),6.);float k=smoothstep(1.,.96,r)*smoothstep(.1,.2,r)*(.06+.30*b);o=vec4(vec3(.10,.11,.13)*k,k);}';
    var P = {}, V = {}, NT = 0, ND = 0, NF = 0, NG = 0;
    function prog(v, f, at) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var k = gl.createShader(q[0]); gl.shaderSource(k, q[1]); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(k)); gl.attachShader(p, k); }); at.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); p.u = {}; return p; }
    function u(p, n) { return p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); }
    function vao(teile) { var v = gl.createVertexArray(); gl.bindVertexArray(v); teile.forEach(function (q, i) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q[1], gl.FLOAT, false, 0, 0); if (q[2]) gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); return v; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function mul(A, B) { var o = [], i, j, k, s; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { s = 0; for (k = 0; k < 4; k++) s += A[k * 4 + j] * B[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    /* Flugzeug: Querschnitte werden zu einer glatten Haut verbunden */
    function modell() { var o = [], n = [], f = []; function haut(ringe, art, zu) { var R = ringe.length, N = ringe[0].length, i, j, no = ringe.map(function (r, i) { return r.map(function (q, j) { var a = r[(j + 1) % N], b = r[(j + N - 1) % N], c = ringe[Math.min(R - 1, i + 1)][j], e = ringe[Math.max(0, i - 1)][j]; return norm(kreuz([c[0] - e[0], c[1] - e[1], c[2] - e[2]], [a[0] - b[0], a[1] - b[1], a[2] - b[2]])); }); }); function p(i, j) { o.push.apply(o, ringe[i][j]); n.push.apply(n, no[i][j]); f.push(art); } for (i = 0; i < R - 1; i++) for (j = 0; j < N; j++) { var k = (j + 1) % N; p(i, j); p(i + 1, j); p(i + 1, k); p(i, j); p(i + 1, k); p(i, k); } if (zu) [0, R - 1].forEach(function (i) { var m = [0, 1, 2].map(function (a) { return ringe[i].reduce(function (s, q) { return s + q[a]; }, 0) / N; }); for (j = 0; j < N; j++) { [ringe[i][j], ringe[i][(j + 1) % N], m].forEach(function (q) { o.push.apply(o, q); n.push(i ? 0.01 : -0.01, 0.2, 0); f.push(art); }); } }); }
      function oval(x, y, a, b, e) { var r = [], j; for (j = 0; j < 24; j++) { var w = j / 24 * 6.2832, s = Math.sin(w), q = Math.cos(w), k = Math.pow(Math.pow(Math.abs(s), e) + Math.pow(Math.abs(q), e), -1 / e); r.push([x, y + s * k * b, q * k * a]); } return r; }
      haut([[2.66, -0.04, 0.10, 0.10, 2], [2.62, -0.04, 0.30, 0.27, 2.2], [2.45, -0.03, 0.43, 0.36, 2.6], [2.05, 0, 0.50, 0.42, 3], [1.55, 0.08, 0.53, 0.52, 3], [1.25, 0.14, 0.54, 0.62, 3.2], [0.6, 0.15, 0.54, 0.64, 3.4], [0, 0.14, 0.52, 0.62, 3.2], [-0.8, 0.12, 0.42, 0.50, 2.8], [-1.8, 0.12, 0.28, 0.35, 2.5], [-3.0, 0.14, 0.15, 0.22, 2.2], [-4.1, 0.18, 0.05, 0.13, 2]].map(function (q) { return oval(q[0], q[1], q[2], q[3], q[4]); }), 0, true);
      function fluegel(z, xv, tiefe, y, dick, hoch) { var r = [], j; for (j = 0; j < 16; j++) { var w = j / 16 * 6.2832, k = (1 + Math.cos(w)) / 2, h = Math.sin(w) * dick * (0.35 + 0.65 * Math.pow(1 - k, 0.45)) * Math.pow(k + 0.001, 0) * (k > 0.92 ? 0.35 : 1), X = xv - k * tiefe; r.push(hoch ? [X, z, h] : [X, y + h + dick * 0.4, z]); } return r; }
      haut([[-5.45, 0.95, 1.05, 0.94, 0.045], [-5.35, 1.05, 1.18, 0.93, 0.075], [-2.6, 1.10, 1.55, 0.84, 0.10], [0, 1.10, 1.58, 0.80, 0.11], [2.6, 1.10, 1.55, 0.84, 0.10], [5.35, 1.05, 1.18, 0.93, 0.075], [5.45, 0.95, 1.05, 0.94, 0.045]].map(function (q) { return fluegel(q[0], q[1], q[2], q[3], q[4]); }), 1, true); haut([[-1.7, -3.55, 0.62, 0.20, 0.025], [0, -3.15, 1.02, 0.20, 0.05], [1.7, -3.55, 0.62, 0.20, 0.025]].map(function (q) { return fluegel(q[0], q[1], q[2], q[3], q[4]); }), 2, true); haut([[0.2, -2.75, 1.35, 0, 0.05], [0.55, -3.2, 1.05, 0, 0.05], [1.42, -3.75, 0.68, 0, 0.03]].map(function (q) { return fluegel(q[0], q[1], q[2], q[3], q[4], true); }), 2, true);
      function stab(a, b, r, art) { var v = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = norm(kreuz(v, [0.1, 1, 0.2])), q = kreuz(s, v); haut([a, b].map(function (m) { var k = [], j; for (j = 0; j < 10; j++) { var w = j / 10 * 6.2832; k.push([0, 1, 2].map(function (i) { return m[i] + (s[i] * Math.cos(w) + q[i] * Math.sin(w)) * r; })); } return k; }), art, true); }
      [-1, 1].forEach(function (s) { stab([0.75, -0.30, 0.50 * s], [0.55, 0.86, 2.5 * s], 0.035, 0.9); stab([0.35, -0.40, 0.3 * s], [0.2, -0.98, 1.15 * s], 0.045, 0.9); stab([0.2, -1.0, 1.10 * s], [0.2, -1.0, 1.28 * s], 0.21, 3); }); stab([2.1, -0.35, 0], [2.2, -0.95, 0], 0.04, 0.9); stab([2.2, -1.02, -0.07], [2.2, -1.02, 0.07], 0.17, 3); stab([2.60, -0.02, 0], [2.92, -0.02, 0], 0.13, 3.9); return [o, n, f]; }
    function kugel() { var o = [], i, j; function p(i, j) { var a = i / 4 * Math.PI, b = j / 7 * 6.2832; o.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); } for (i = 0; i < 4; i++) for (j = 0; j < 7; j++) { p(i, j); p(i + 1, j); p(i + 1, j + 1); p(i, j); p(i + 1, j + 1); p(i, j + 1); } return o; }
    function haus() { var o = [], n = []; function f(q, no) { [0, 1, 2, 0, 2, 3].forEach(function (i) { o.push.apply(o, q[i % q.length]); n.push.apply(n, no); }); } var h = 0.55; [-1, 1].forEach(function (s) { f([[-0.5, 0, 0.5 * s], [0.5, 0, 0.5 * s], [0.5, h, 0.5 * s], [-0.5, h, 0.5 * s]], [0, 0, s]); f([[0.5 * s, 0, -0.5], [0.5 * s, 0, 0.5], [0.5 * s, h, 0.5], [0.5 * s, h, -0.5]], [s, 0, 0]); f([[0.5 * s, h, -0.5], [0.5 * s, h, 0.5], [0.5 * s, 1.15, 0]], [s, 0, 0]); f([[-0.56, h - 0.06, 0.58 * s], [0.56, h - 0.06, 0.58 * s], [0.56, 1.18, 0], [-0.56, 1.18, 0]], [0, 0.7, 0.7 * s]); }); return [o, n]; }
    if (gl) { try { P.g = prog(VG, FG, ['p']); P.t = prog(VT, FT, ['p', 'a']); P.d = prog(VD, FT, ['p', 'n', 'a']); P.f = prog(VF, FF, ['p', 'n', 'f']); P.s = prog(VS, FS, ['p']); P.p = prog(VP, FP, ['p']); var g = [], i, j, NX = 150, NY = 190; for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = [i / NX * 2 - 1, j / NY], b = [(i + 1) / NX * 2 - 1, (j + 1) / NY]; g.push(a[0], a[1], b[0], a[1], b[0], b[1], a[0], a[1], b[0], b[1], a[0], b[1]); } NG = g.length / 2; V.g = vao([[g, 2]]); var k = kugel(), ze = [], hz = [], hs = haus(), md = modell(); for (j = -52; j < 52; j++) for (i = -52; i < 52; i++) if (i * i + j * j < 2704) ze.push(i, j); for (j = -42; j < 42; j++) for (i = -42; i < 42; i++) if (i * i + j * j < 1764) hz.push(i, j); NT = ze.length / 2; ND = hz.length / 2; NF = md[0].length / 3; V.t = vao([[k, 3], [ze, 2, 1]]); V.t.n = k.length / 3; V.d = vao([[hs[0], 3], [hs[1], 3], [hz, 2, 1]]); V.d.n = hs[0].length / 3; V.f = vao([[md[0], 3], [md[1], 3], [md[2], 1]]); V.s = vao([[[-1, -1, 3, -1, -1, 3], 2]]); V.p = vao([[[-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2]]); gl.enable(gl.DEPTH_TEST); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } } else box.dataset.fehler = 'kein webgl2';
    S = norm(S); var la = box.querySelector('[data-lage]'), hh = box.querySelector('[data-hoehe]'), fa = box.querySelector('[data-fahrt]'), ku = box.querySelector('[data-kurs]');
    function schritt(dt) { var zx, zy; if (st) { zx = st[0]; zy = st[1]; } else { zx = Math.sin(t * 0.21) * 0.45; zy = Math.sin(t * 0.33 + 1) * 0.16; } var phi = zx * 0.95, th = Math.max(-0.30, Math.min(0.26, zy * 0.34)); if (m.y < 230 && th < 0.02) th = 0.05; if (m.y > 640 && th > 0) th = -0.03; m.q += (phi - m.q) * (1 - Math.exp(-dt * 1.9)); m.n += (th - m.n) * (1 - Math.exp(-dt * 1.6)); m.v += (52 - m.n * 46 - m.v) * (1 - Math.exp(-dt * 0.6)); m.k += 9.81 * Math.tan(m.q) / m.v * dt * 1.5; m.x += Math.cos(m.k) * Math.cos(m.n) * m.v * dt * 1.35; m.z += Math.sin(m.k) * Math.cos(m.n) * m.v * dt * 1.35; m.y += Math.sin(m.n) * m.v * dt * 1.35; if (!ka) ka = { k: m.k, n: m.n, q: m.q }; ka.k += Math.atan2(Math.sin(m.k - ka.k), Math.cos(m.k - ka.k)) * (1 - Math.exp(-dt * 1.7)); ka.n += (m.n - ka.n) * (1 - Math.exp(-dt * 1.4)); ka.q += (m.q - ka.q) * (1 - Math.exp(-dt * 1.2)); }
    function dreh(k, n, q) { var f = [Math.cos(k) * Math.cos(n), Math.sin(n), Math.sin(k) * Math.cos(n)], r = [-Math.sin(k), 0, Math.cos(k)], o = kreuz(r, f), cs = Math.cos(q), sn = Math.sin(q), r2 = [0, 1, 2].map(function (i) { return r[i] * cs - o[i] * sn; }), o2 = [0, 1, 2].map(function (i) { return o[i] * cs + r[i] * sn; }); return [f, o2, r2]; }
    function male() { if (!gl) return; var s = W < 900, as = W / H, D = dreh(m.k, m.n, m.q), K = dreh(ka.k, ka.n * 0.55, ka.q * 0.32), ab = s ? 15 : 12.5, au = [0, 1, 2].map(function (i) { return [m.x, m.y, m.z][i] - K[0][i] * ab + (i === 1 ? 3.1 : 0); }), v = norm([0, 1, 2].map(function (i) { return K[0][i] + (i === 1 ? -0.20 : 0); })), r = norm(kreuz(v, K[1])), o = kreuz(r, v), fo = s ? 1.35 : 1.75, ne = 1.5, fe = 16000, sh = s ? 0.05 : 0.10, Pm = [fo / as, 0, 0, 0, 0, fo, 0, 0, 0, sh, -(fe + ne) / (fe - ne), -1, 0, 0, -2 * fe * ne / (fe - ne), 0], Vm = [r[0], o[0], -v[0], 0, r[1], o[1], -v[1], 0, r[2], o[2], -v[2], 0, -dot(r, au), -dot(o, au), dot(v, au), 1], A = mul(Pm, Vm), M = [D[0][0], D[0][1], D[0][2], 0, D[1][0], D[1][1], D[1][2], 0, D[2][0], D[2][1], D[2][2], 0, m.x, m.y, m.z, 1];
      function kern(p) { gl.useProgram(p); gl.uniformMatrix4fv(u(p, 'vp'), false, A); gl.uniform3fv(u(p, 'au'), au); gl.uniform3fv(u(p, 'so'), S); gl.uniform1f(u(p, 't'), t); } gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); kern(P.f); gl.uniformMatrix4fv(u(P.f, 'M'), false, M); gl.bindVertexArray(V.f); gl.drawArrays(gl.TRIANGLES, 0, NF); kern(P.g); gl.uniform3f(u(P.g, 'mi'), au[0], au[2], ka.k); gl.bindVertexArray(V.g); gl.drawArrays(gl.TRIANGLES, 0, NG); kern(P.t); gl.uniform2f(u(P.t, 'mt'), au[0] + Math.cos(ka.k) * 700, au[2] + Math.sin(ka.k) * 700); gl.bindVertexArray(V.t); gl.drawArraysInstanced(gl.TRIANGLES, 0, V.t.n, NT); kern(P.d); gl.uniform2f(u(P.d, 'mt'), au[0] + Math.cos(ka.k) * 1250, au[2] + Math.sin(ka.k) * 1250); gl.bindVertexArray(V.d); gl.drawArraysInstanced(gl.TRIANGLES, 0, V.d.n, ND);
      kern(P.s); gl.uniform3fv(u(P.s, 'r0'), [0, 1, 2].map(function (i) { return v[i] + o[i] * sh / fo; })); gl.uniform3fv(u(P.s, 'r1'), r.map(function (q) { return q * as / fo; })); gl.uniform3fv(u(P.s, 'r2'), o.map(function (q) { return q / fo; })); gl.bindVertexArray(V.s); gl.drawArrays(gl.TRIANGLES, 0, 3); kern(P.p); gl.uniformMatrix4fv(u(P.p, 'M'), false, M); gl.uniform1f(u(P.p, 'w'), t * 23); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(V.p); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
      la.style.transform = 'rotate(' + (-m.q * 57.3).toFixed(1) + 'deg) translateY(' + (m.n * 90).toFixed(1) + 'px)'; hh.textContent = Math.round(m.y / 5) * 5; fa.textContent = Math.round(m.v * 3.6); var g2 = Math.round(m.k * 57.3 + 90) % 360; ku.textContent = ('00' + (g2 + 360) % 360).slice(-3); }
    function mass() { W = lu.clientWidth; H = lu.clientHeight; d = Math.min(W < 900 ? 1.8 : 1.4, devicePixelRatio || 1) * fein; c.width = W * d; c.height = H * d; }
    var ZI = { schnupper: ['Schnupperflug', 'Kein Schein nötig. Sie fliegen mit, steuern und bekommen die Stunde angerechnet.', '149 €', '30 Minuten'], lapl: ['LAPL', 'Der kleine Schein für Flüge in Europa, mit bis zu drei Gästen. Mindestens 30 Flugstunden.', 'ab 7.900 €', 'meist ein Jahr'], ppl: ['PPL', 'Der Privatpilotenschein, gilt weltweit. Mindestens 45 Flugstunden, davon 10 allein.', 'ab 11.400 €', 'ein bis zwei Jahre'] };
    function zeige(k) { var q = ZI[k]; box.querySelector('[data-satz]').textContent = q[1]; box.querySelector('[data-preis]').textContent = q[2]; box.querySelector('[data-stunden]').textContent = q[3]; box.querySelector('[data-fweiter]').dataset.setze = 'Ziel=' + q[0]; }
    function lauf(n) { if (!sicht) { an = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; if (rest > 0) { rest -= dt; if (rest <= 0) st = null; } schritt(dt); male(); takt.push(n); if (takt.length > 24) { var q = (n - takt[0]) / 24; takt = []; if (q > 30 && fein > 0.5) { fein *= 0.82; mass(); male(); } } requestAnimationFrame(lauf); }
    wahl(box, 'ziel', zeige); zeige('schnupper');
    function griff(e) { var r = lu.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; st = [Math.max(-1, Math.min(1, x * 1.15)), Math.max(-1, Math.min(1, y * 1.1))]; rest = 0; } lu.addEventListener('pointermove', griff); lu.addEventListener('pointerdown', griff); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (k) { lu.addEventListener(k, function (e) { if (k !== 'pointerup' || e.pointerType !== 'mouse') rest = 1.2; }); });
    mass(); if (RUHIG) { t = 4; st = [0.42, 0.05]; for (var i2 = 0; i2 < 90; i2++) schritt(0.04); male(); return; } schritt(0.01); male(); new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !an) { an = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.2 }).observe(lu);
    var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); if (!an) male(); } });
  }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  flug();
})();
