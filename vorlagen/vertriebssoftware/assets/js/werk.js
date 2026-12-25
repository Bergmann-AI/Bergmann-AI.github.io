/* Werk: Aus einer E-Mail entsteht vor den Augen eine Kundenkarte. Einmal je Seitenaufruf, jederzeit zu ueberspringen.
   Der fertige Inhalt steht im HTML; hier wird er nur aufgedeckt (Web Animations, nichts wird gespeichert). */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('baut')) return;
  var werk = document.getElementById('werk'), flaeche = document.getElementById('werk-flaeche'), knopf = document.getElementById('werk-knopf');
  var teile = [].slice.call(flaeche.querySelectorAll('[data-b]')), zeiger = [].slice.call(flaeche.querySelectorAll('.zeiger')), laeuft = [];
  var WEICH = 'cubic-bezier(.4,.05,.2,1)', ENDE = 5900;
  werk.classList.add('wartet'); knopf.hidden = false;

  var ARTEN = {
    rahmen: [{ opacity: 1, clipPath: 'inset(0 100% 100% 0 round 14px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 14px)' }],
    text: [{ opacity: 1, clipPath: 'inset(-4px 100% -6px 0)' }, { opacity: 1, clipPath: 'inset(-4px 0 -6px 0)' }],
    setzen: [{ opacity: 0, transform: 'translate(26px,18px) scale(1.04)' }, { opacity: 1, transform: 'none' }],
    marke: [{ opacity: 1, backgroundSize: '0% 100%' }, { opacity: 1, backgroundSize: '100% 100%' }],
    satz: [{ opacity: 0 }, { opacity: 1 }]
  };
  function lage(e) {
    var f = flaeche.getBoundingClientRect(), r = (e.getClientRects()[0] || e.getBoundingClientRect());
    return { x: r.left - f.left, y: r.top - f.top, b: r.width, h: e.dataset.b.indexOf('rahmen') === 0 ? e.offsetHeight : r.height };
  }
  /* Wege der Zeiger: weiche Boegen von Stelle zu Stelle, mit kurzen Pausen */
  function wege() {
    var w = [[], []], schmal = innerWidth < 1021, max = { x: flaeche.clientWidth - 96, y: flaeche.clientHeight - 52 };
    var k = function (v, m) { return Math.max(4, Math.min(v, m)); };
    teile.forEach(function (e) {
      var d = e.dataset.b.split(','), t = +d[2], dauer = +(d[3] || 380), l = lage(e), z = w[+d[1]];
      if (d[0] === 'rahmen') { z.push([t, l.x, l.y], [t + dauer, l.x + l.b, l.y + l.h]); }
      else if (d[0] === 'setzen') z.push([t, l.x + l.b * .5 + 26, l.y + l.h * .5 + 18], [t + dauer, l.x + l.b * .5, l.y + l.h * .5]);
      else z.push([t, l.x, l.y + l.h * .6], [t + dauer, l.x + Math.min(l.b, 320), l.y + l.h * .6]);
    });
    return w.map(function (z, i) {
      z.sort(function (a, b) { return a[0] - b[0]; });
      var aus = [], letzte = null;
      z.forEach(function (p) {
        var x = k(p[1], max.x), y = k(p[2], max.y);
        if (letzte && p[0] - letzte[0] > 60) {
          var dx = x - letzte[1], dy = y - letzte[2], weit = Math.hypot(dx, dy);
          if (weit > 60) aus.push([(letzte[0] + p[0]) / 2, k((letzte[1] + x) / 2 - dy * .12, max.x), k((letzte[2] + y) / 2 + dx * .06, max.y)]);
        }
        if (!letzte || p[0] > letzte[0]) { aus.push([p[0], x, y]); letzte = [p[0], x, y]; }
      });
      return schmal && i === 0 ? aus.filter(function (p) { return p[0] < 3900 || p[0] > 4900; }) : aus;
    });
  }
  function fertig() {
    laeuft = []; knopf.textContent = 'Nochmal ansehen';
  }
  function start() {
    laeuft.forEach(function (a) { a.cancel(); }); laeuft = [];
    var w = wege();
    teile.forEach(function (e) {
      var d = e.dataset.b.split(',');
      laeuft.push(e.animate(ARTEN[d[0]], { delay: +d[2], duration: +(d[3] || 380), easing: d[0] === 'text' ? 'steps(' + Math.max(6, Math.min(30, e.textContent.length)) + ')' : WEICH, fill: 'backwards' }));
    });
    /* Vor dem Aufdecken bleibt jedes Teil unsichtbar */
    teile.forEach(function (e) {
      var d = e.dataset.b.split(',');
      if (+d[2] && d[0] !== 'marke') laeuft.push(e.animate([{ opacity: 0 }, { opacity: 0 }], { duration: +d[2] }));
    });
    zeiger.forEach(function (z, i) {
      var p = w[i]; if (!p.length) return;
      var a = p[0][0], e = p[p.length - 1][0] + 350, dauer = e - a;
      var bilder = p.map(function (q) { return { offset: Math.min(1, (q[0] - a) / dauer), transform: 'translate(' + q[1].toFixed(1) + 'px,' + q[2].toFixed(1) + 'px)', easing: 'ease-in-out' }; });
      laeuft.push(z.animate(bilder, { delay: a, duration: dauer, fill: 'both' }));
      laeuft.push(z.animate([{ opacity: 0 }, { opacity: 1, offset: .04 }, { opacity: 1, offset: .95 }, { opacity: 0 }], { delay: a, duration: dauer, fill: 'both' }));
    });
    werk.classList.remove('wartet'); knopf.textContent = 'Überspringen';
    var alle = laeuft;
    Promise.all(alle.map(function (a) { return a.finished; })).then(function () { if (laeuft === alle) fertig(); }, function () {});
  }
  knopf.addEventListener('click', function () {
    if (werk.classList.contains('wartet')) { werk.classList.remove('wartet'); io.disconnect(); fertig(); return; }
    if (laeuft.length) laeuft.forEach(function (a) { a.finish(); }); else start();
  });
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { io.disconnect(); start(); }
  }, { threshold: innerWidth < 1021 ? .34 : .3 });
  io.observe(flaeche);
})();
