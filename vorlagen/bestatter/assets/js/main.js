/* Vorlage "Bestattungshaus" – Öffnungszeiten, Menü, Reiter, Formular, Einblenden, Kerze.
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
  var ZEITEN = [[0, 24], [0, 24], [0, 24], [0, 24], [0, 24], [0, 24], [0, 24]];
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

  /* Kerze: Flamme, Wachs und Lichtschein aus einem kleinen Shader. */
  function kerze() {
    var box = document.querySelector('[data-kerze]');
    if (!box) return;
    var c = box.querySelector('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: RUHIG }), knopf = box.querySelector('[data-an]'), feld = box.querySelector('#kname'), titel = box.querySelector('[data-name]'), satz = box.querySelector('[data-satz]'), U = {}, W, H, d, an = false, l = 0, t = 3, sicht = false, geht = false, letzt = 0, wind = 0, wx = null;
    var F = 'precision highp float;uniform vec2 g,m;uniform float u,t,l,w;float hr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y);}'
      + 'void main(){vec2 p=(gl_FragCoord.xy-m)/u;float fl=.93+.07*ns(vec2(t*2.3,1.))+.03*ns(vec2(t*9.,4.));float L=l*fl;vec3 warm=vec3(1.,.56,.22);float r=length((p-vec2(0.,.5))*vec2(1.,.92));vec3 co=vec3(.012,.014,.017);co+=warm*L*(.20*exp(-r*.62)+.055*exp(-r*.22));float n=ns(p*1.3+3.)*.5+ns(p*3.1)*.3;co*=.86+.28*n;'
      + 'float gy=-3.35;if(p.y<gy+.0){float dz=(gy-p.y);vec3 ti=vec3(.09,.05,.03)*(.7+.6*ns(vec2(p.x*1.2,dz*26.)));float ab=length(vec2(p.x*.55,dz*2.4));co=ti*(.10+L*1.7*exp(-ab*.9));co+=warm*L*.30*exp(-abs(p.x)*2.6)*exp(-dz*1.1)*(.7+.3*ns(vec2(p.x*20.,dz*8.)));}'
      + 'float R=.62;float ed=p.x/R;float bo=-3.35-.10*sqrt(max(0.,1.-ed*ed));float to=-.17+.085*sqrt(max(0.,1.-ed*ed));if(abs(ed)<1.&&p.y<to&&p.y>bo){float zy=sqrt(1.-ed*ed);float dn=-p.y-.1;vec3 wa=vec3(.96,.90,.80);float durch=exp(-dn*1.15)*1.25+.16*exp(-dn*.32);float seit=.35+.65*zy;vec3 k=wa*(.030+.022*zy);k+=wa*vec3(1.,.70,.40)*L*durch*seit;k*=.95+.07*ns(vec2(p.x*7.,p.y*2.));float na=smoothstep(.055,.02,abs(p.x-.33-.03*sin(p.y*3.))-.03*exp(-pow((p.y+1.5)*2.2,2.)))*step(-1.55,p.y);k+=wa*na*.07*(.3+L);vec2 e=vec2(ed,(p.y+.17)/.085);float ob=length(e);if(ob<1.){float sc=smoothstep(.93,.80,ob);k=mix(wa*(.045+L*vec3(1.05,.80,.52)*.95),wa*(.03+L*vec3(1.2,.88,.5)*(1.25-.5*ob)),sc);k+=warm*L*.6*exp(-ob*3.);}co=k;}'
      + 'vec2 q=p;float s1=(ns(vec2(t*.9,7.))-.5)*.16+(ns(vec2(t*3.1,9.))-.5)*.05+w;float wi=smoothstep(.030,.016,abs(q.x-.02*sin(q.y*9.)))*step(-.17,q.y)*step(q.y,.17);co=mix(co,vec3(.03,.022,.02)+vec3(1.,.32,.06)*L*smoothstep(.06,.17,q.y)*.9,wi);'
      + 'float hh=(1.42+.12*(ns(vec2(t*1.7,2.))-.5))*(.15+.85*l);float s=(q.y+.02)/hh;if(s>0.&&s<1.&&l>.01){float x=q.x-s1*s*s*hh;float b=.335*pow(s+.015,.46)*pow(1.-s,.86)*(.5+.5*l);float D=abs(x)/max(b,.0001);float k=smoothstep(1.,.62,D);float ke=smoothstep(.86,.12,D)*smoothstep(.02,.30,s)*(1.-smoothstep(.72,1.,s)*.4);vec3 fa=mix(vec3(1.,.50,.10),vec3(1.,.90,.62),ke);fa=mix(fa,vec3(.95,.55,.18),smoothstep(.62,1.,s)*.4);float du=smoothstep(.26,.05,s)*smoothstep(1.,.2,D);float al=k*(.96-.62*du);co=mix(co,fa*1.18,al*l);co+=vec3(.10,.26,.85)*smoothstep(.20,.0,s)*smoothstep(1.05,.6,D)*.55*l;}'
      + 'float gd=length((p-vec2(s1*.3,.58))*vec2(1.5,.82));co+=warm*L*.34*exp(-gd*gd*2.4)+warm*L*.10*exp(-gd*1.6);co=1.-exp(-co*1.5);gl_FragColor=vec4(pow(co,vec3(.80))+(hr(gl_FragCoord.xy+t)-.5)*.014,1.);}';
    function sch(a, q) { var h = gl.createShader(a); gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }
    if (gl) { try { var P = gl.createProgram(); gl.attachShader(P, sch(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sch(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var ort = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(ort); gl.vertexAttribPointer(ort, 2, gl.FLOAT, false, 0, 0); ['g', 'm', 'u', 't', 'l', 'w'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); } catch (x) { box.dataset.fehler = String(x.message).slice(0, 400); gl = null; } }
    function mass() { W = box.clientWidth; H = box.clientHeight; d = Math.min(1.25, devicePixelRatio || 1); c.width = W * d; c.height = H * d; }
    function bild() { if (!gl) return; var k = W < 900, u = k ? Math.min(H * 0.105, 92) : Math.min(H * 0.135, 150); gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.g, c.width, c.height); gl.uniform2f(U.m, W * (k ? 0.5 : 0.72) * d, H * (k ? 0.70 : 0.62) * d); gl.uniform1f(U.u, u * d); gl.uniform1f(U.t, t % 900); gl.uniform1f(U.l, l); gl.uniform1f(U.w, wind); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function lauf(n) { if (!sicht) { geht = false; return; } var dt = Math.min(0.05, (n - letzt) / 1000); letzt = n; t += dt; l += ((an ? 1 : 0) - l) * Math.min(1, dt * (an ? 1.5 : 5)); wind *= 1 - 2.2 * dt; bild(); requestAnimationFrame(lauf); }
    function setzen() { var n = feld.value.trim(); titel.textContent = an ? (n ? 'Für ' + n : 'Sie brennt') : 'Eine Kerze für jemanden'; satz.textContent = an ? 'Bleiben Sie, solange Sie möchten.' : 'Sie brennt, solange Sie hier sind.'; knopf.textContent = an ? 'Löschen' : 'Anzünden'; box.classList.toggle('brennt', an); }
    knopf.addEventListener('click', function () { an = !an; if (!an) feld.value = ''; setzen(); if (RUHIG) { l = an ? 1 : 0; bild(); } }); feld.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!an) knopf.click(); else setzen(); } }); feld.addEventListener('input', function () { if (an) setzen(); });
    mass(); bild(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; mass(); bild(); } }); if (RUHIG) return;
    box.addEventListener('pointermove', function (e) { if (wx !== null) wind = Math.max(-0.4, Math.min(0.4, wind + (e.clientX - wx) * 0.0012)); wx = e.clientX; });
    new IntersectionObserver(function (e) { sicht = e[0].isIntersecting; if (sicht && !geht) { geht = true; letzt = performance.now(); requestAnimationFrame(lauf); } }, { threshold: 0.05 }).observe(box);
  }
  function jetzt() { var box = document.querySelector('[data-jetzt]'); if (!box) return; wahl(box.querySelector('[data-wahl=ort]'), 'ort', function (k) { box.querySelectorAll('[data-folge]').forEach(function (f) { var an = f.dataset.folge === k; f.hidden = !an; if (an && !RUHIG && f.animate) f.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); }); }); }

  heuteText();
  reiter();
  einblenden();
  kopf();
  menue();
  formular();
  kerze();
  jetzt();
})();
