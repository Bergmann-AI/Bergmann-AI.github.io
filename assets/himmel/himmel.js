/* Websites: die drei Vorlagen als gebogenes Band über den Wolken, wie im Vorbild-Reel (Wunsch vom 12.12.2026).
   - Wolken, Band und Text stehen sofort da. Der Flug aus dem All, der vorher davor lief, ist seit dem 27.12.2026 weg (Wunsch des Inhabers);
     damit steht die Seite hier auch nicht mehr still.
   - Laptop (Maus): Die Bühne steht, das Band folgt dem Scrollen; ziehen mit der Maus scrollt mit.
   - Handy und Tablet: wischen, das Band rastet je Bild ein. Pfeile und Zähler gehen überall.
   - Weniger Bewegung gewünscht: das Band steht, die Pfeile wechseln, Videos erst auf „Abspielen“.
   - Die Videos der Vorlagen laden und laufen nur, solange ihr Bild zu sehen ist. */
(function () {
  'use strict';
  var sky = document.querySelector('[data-sky-scene]');
  if (!sky || !window.requestAnimationFrame) return;
  var root = document.documentElement;
  var stage = sky.querySelector('.sky__stage');
  var band = sky.querySelector('.sky__band');
  var panels = Array.prototype.slice.call(band.querySelectorAll('.sky__panel'));
  var films = panels.map(function (p) { return p.querySelector('.sky__film'); });
  var earth = document.getElementById('earth3d');
  var elArt = sky.querySelector('[data-sky-art]'), elName = sky.querySelector('[data-sky-name]');
  var elNr = sky.querySelector('[data-sky-nr]'), elAsk = sky.querySelector('.sky__ask');
  var btnPrev = sky.querySelector('[data-sky="zurueck"]'), btnNext = sky.querySelector('[data-sky="weiter"]');
  var btnPause = sky.querySelector('[data-sky="pause"]');
  var elTitle = sky.querySelector('.sky__title'), elCap = sky.querySelector('.sky__cap');
  var VORLAGEN = [
    { art: 'Privatjet-Anbieter', name: 'Ein Flug im Abendlicht, Szene für Szene beim Scrollen.', anfrage: 'Premium-Website' },
    { art: 'Getränkemarke', name: 'Mit einer Dose, die man in 3D von allen Seiten ansieht.', anfrage: 'Premium-Website' },
    { art: 'Solarbetrieb', name: 'Fragt nach dem Anliegen und baut sich passend auf.', anfrage: 'Website für lokale Betriebe' }
  ];
  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = matchMedia('(hover: hover) and (pointer: fine)');
  var sparen = !!(navigator.connection && navigator.connection.saveData);

  var mode = '', small = false;
  var W = 0, H = 0, hp = 0, R = 1, P = 1, pw = [], ps = [], groups = [], snaps = [];
  var uStart = 0, uEnd = 0, lead = 0, travel = 1, tailLen = 1;
  var u = 0, uT = 0, tail = 0, pan = 0, prog = 0;
  var halted = mqReduce.matches || sparen, cur = -1, vis = [], want = [];
  var drag = null, dragging = false, vx = 0, lx = 0, lt = 0, noClick = false, wheelTimer = 0;
  var running = false, last = 0, drawn = '';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pickMode() {
    if (mqReduce.matches) return 'still';
    return mqFine.matches && innerWidth >= 900 ? 'scroll' : 'swipe';
  }
  function setMode() {
    var m = pickMode();
    if (m === mode) return;
    mode = m;
    sky.classList.remove('sky--scroll', 'sky--swipe', 'sky--still');
    sky.classList.add('sky--' + mode);
  }

  // ---------------------------------------------------------------- Maße: Bilder auf einem Zylinder um den Betrachter
  // die Mitte steht flach, die Seiten kommen näher (wie im Reel)
  function rp(h) {
    R = small ? Math.max(W * 1.5, h * 2.1) : Math.max(W * 0.8, h * 2.9);
    P = small ? Math.max(W * 1.25, h * 1.8) : Math.max(W * 0.65, h * 2.4);
  }
  // so viel größer als in der Mitte erscheint ein Bild am Bildschirmrand
  function edgeScale() {
    for (var t = 0.02; t < 1.3; t += 0.01) {
      var sc = P / (P - R * (1 - Math.cos(t)));
      if (R * Math.sin(t) * sc >= W / 2) return sc;
    }
    return 1.3;
  }
  // Abstand von oben in der Bühne, ohne die Einblend-Verschiebung
  function offY(el) { var y = 0; while (el && el !== stage) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    if (!W || !H) return;
    small = W < 760;
    hp = small ? Math.round(Math.min(H * 0.33, W * 0.6)) : Math.round(Math.min(H * 0.42, W * 0.29));
    // das Band passt zwischen Überschrift und Bildtext. Die Bilder am Rand kommen näher und wachsen vor allem nach unten,
    // weil das Auge über der Mitte steht (siehe perspectiveOrigin unten)
    // sehr niedrige Bühne (Handy quer): Überschrift und Bildtitel nur für Screenreader, damit das Band Platz hat
    sky.classList.toggle('sky--low', H < 560);
    rp(hp);
    var s = edgeScale(), up = 0.32 + 0.18 * s, down = 0.82 * s - 0.32;
    // reicht der Platz für das Band nicht (kleines Handy), stehen die vier Punkte nur für Screenreader da
    sky.classList.remove('sky--tight');
    var capY = offY(elCap), top = offY(elTitle) + elTitle.offsetHeight + (small ? 20 : 28), foot = capY - (small ? 18 : 24);
    if (foot - top < (small ? 120 : 170) && H >= 560) {
      sky.classList.add('sky--tight');
      capY = offY(elCap); foot = capY - (small ? 18 : 24);
    }
    sky.style.setProperty('--sky-cap', (capY / H * 100).toFixed(2) + '%');
    sky.style.setProperty('--sky-tit', ((offY(elTitle) + elTitle.offsetHeight) / H * 100).toFixed(2) + '%');
    if (foot - top > 100) hp = Math.min(hp, Math.floor((foot - top) / (up + down)));
    rp(hp);
    var yc = H * (small ? 0.47 : 0.45);
    yc = Math.max(top + up * hp, Math.min(yc, foot - down * hp));
    var gap = Math.max(4, Math.round(hp * 0.022)), x = 0;
    panels.forEach(function (p, i) {
      var w = Math.round(hp * (p.classList.contains('sky__panel--hoch') ? 390 / 844 : 1.6));
      pw[i] = w; ps[i] = x + w / 2; x += w + gap;
      p.style.width = w + 'px'; p.style.height = hp + 'px';
      p.style.marginLeft = (-w / 2) + 'px'; p.style.marginTop = (-hp / 2) + 'px';
    });
    stage.style.perspective = P + 'px';
    var war = snaps.length ? nearest(snaps, uT) : 0;   // nach Drehen oder Größenwechsel bleibt dasselbe Bild vorn
    groups = [0, 1, 2].map(function (g) { var a = 2 * g, b = a + 1; return (ps[a] - pw[a] / 2 + ps[b] + pw[b] / 2) / 2; });
    snaps = small ? ps.slice() : groups.slice();
    uStart = snaps[0]; uEnd = snaps[snaps.length - 1];
    // das Band steht auf dem Wolkenmeer (Horizont bei 60 % des Bildes)
    var y = yc / H, fy = y + hp / 2 / H;
    sky.style.setProperty('--sky-y', (y * 100).toFixed(2) + '%');
    sky.style.setProperty('--sky-fa', ((fy - 0.03) * 100).toFixed(2) + '%');
    sky.style.setProperty('--sky-fb', ((fy + 0.06) * 100).toFixed(2) + '%');
    stage.style.perspectiveOrigin = '50% ' + ((y - hp / H * 0.32) * 100).toFixed(2) + '%';
    if (mode === 'scroll') {
      lead = Math.round(H * 0.2); travel = Math.max(1, Math.round(uEnd - uStart)); tailLen = Math.round(H * 0.5);
      sky.style.setProperty('--sky-run', (lead + travel + tailLen) + 'px');
    } else sky.style.removeProperty('--sky-run');
    if (mode !== 'scroll') u = uT = snaps[Math.min(war, snaps.length - 1)];
    else u = uT = clamp(uT || uStart, uStart, uEnd);
    drawn = '';
  }

  // ---------------------------------------------------------------- Zeichnen
  function render() {
    var key = u.toFixed(2) + '|' + tail.toFixed(3);
    if (key === drawn) return;
    drawn = key;
    band.style.transform = 'translate3d(0,' + (-tail * H * 0.04).toFixed(1) + 'px,0)';
    band.style.opacity = (1 - tail * 0.35).toFixed(3);
    for (var i = 0; i < panels.length; i++) {
      var th = (ps[i] - u) / R, p = panels[i];
      var x = R * Math.sin(th), z = R * (1 - Math.cos(th)), f = P / Math.max(1, P - z);
      var seen = Math.abs(th) < 1.3 && z < P * 0.78 && Math.abs(x * f) - pw[i] / 2 * f < W / 2 + 60;
      vis[i] = seen;
      if (!seen) { if (p.style.visibility !== 'hidden') p.style.visibility = 'hidden'; continue; }
      if (p.style.visibility) p.style.visibility = '';
      p.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + (-th).toFixed(4) + 'rad)';
    }
  }
  function nearest(list, v) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < list.length; i++) { var d = Math.abs(list[i] - v); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function caption() {
    var g = small ? Math.floor(nearest(ps, u) / 2) : nearest(groups, u);
    if (g !== cur) {
      cur = g;
      var v = VORLAGEN[g];
      if (elArt) elArt.textContent = v.art;
      if (elName) elName.textContent = v.name;
      if (elNr) elNr.textContent = '0' + (g + 1);
      if (elAsk) elAsk.setAttribute('data-anfrage', v.anfrage);
    }
    var at = nearest(snaps, uT);
    if (btnPrev) btnPrev.disabled = at <= 0;
    if (btnNext) btnNext.disabled = at >= snaps.length - 1;
  }
  function films_(onScreen) {
    for (var i = 0; i < films.length; i++) {
      var v = films[i], w = onScreen && vis[i] && !halted;
      if (w === want[i]) continue;
      want[i] = w;
      if (w) {
        if (!v.getAttribute('src')) {
          v.addEventListener('playing', function () { this.parentNode.classList.add('is-playing'); });
          v.src = v.getAttribute('data-src');
        }
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      } else if (v.getAttribute('src')) v.pause();
    }
  }

  // ---------------------------------------------------------------- Ablauf je Bild
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    // war der Bereich beim Laden noch zu (Ansichten), hat die Bühne erst jetzt ihre Maße
    if (stage.clientWidth !== W || stage.clientHeight !== H) layout();
    var r = sky.getBoundingClientRect(), s = stage.getBoundingClientRect(), vh = innerHeight;
    var seenPart = Math.max(0, Math.min(s.bottom, vh) - Math.max(s.top, 0)) / Math.max(1, s.height);
    if (mode === 'scroll') {
      var into = -r.top;
      prog = clamp((into - lead) / travel, 0, 1);
      if (!dragging) uT = uStart + (uEnd - uStart) * prog;
      tail = clamp((into - lead - travel) / tailLen, 0, 1);
    } else {
      tail = 0;
      prog = clamp((u - uStart) / Math.max(1, uEnd - uStart), 0, 1);
    }
    // die Erde hinter der Seite muss nicht gezeichnet werden, solange die Bühne den ganzen Bildschirm füllt;
    // kommt die Bühne ins Bild, tritt sie zurück, damit nie zwei Erden zugleich zu sehen sind
    root.classList.toggle('sky-cover', s.top <= 0.5 && s.bottom >= vh - 0.5);
    var covers = Math.max(0, Math.min(s.bottom, vh) - Math.max(s.top, 0)) / vh;
    // der Hinweis der Ansichten (unten links) träte vor den Bildtext: solange die Bühne fast alles füllt, wartet er
    root.classList.toggle('sky-on', covers > 0.6);
    // (die 3D-Welten der Bereiche und die Figuren vor den lila Wolken bleiben voll da; die Klassen setzt assets/3d/scene.js)
    if (earth) {
      var welt = earth.classList.contains('ist-himmel') || earth.classList.contains('ist-welt');
      earth.style.transition = 'none';
      earth.style.opacity = welt ? '' : (1 - clamp((covers - 0.12) / 0.55, 0, 1)).toFixed(3);
    }
    if (!dragging) {
      var k = mode === 'still' ? 1 : 1 - Math.exp(-dt * (mode === 'scroll' ? 10 : 8));
      u += (uT - u) * k;
      if (Math.abs(uT - u) < 0.05) u = uT;
    }
    var p2 = -prog * W * 0.024;
    if (Math.abs(p2 - pan) > 0.05) { pan = p2; stage.style.setProperty('--sky-pan', pan.toFixed(2) + 'px'); }
    stage.style.setProperty('--sky-tail', tail.toFixed(3));
    // ohne Fahrt (Handy, weniger Bewegung) wird nur der Fuß dunkel, sobald die Bühne nach oben geht: keine Kante zum nächsten Bereich
    stage.style.setProperty('--sky-fuss', mode === 'scroll' ? 0 : clamp(-s.top / (vh * 0.22), 0, 1).toFixed(3));
    render();
    caption();
    films_(seenPart > 0.05);
    requestAnimationFrame(frame);
  }
  function kick() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
  function rest() {
    running = false;
    root.classList.remove('sky-cover', 'sky-on');
    if (earth) { earth.style.opacity = ''; earth.style.transition = ''; }
    films_(false);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) kick(); else rest(); }, { rootMargin: '150% 0px' }).observe(sky);
  } else kick();

  // ---------------------------------------------------------------- Bilder erst holen, wenn sie gebraucht werden (loading="Lazy" im HTML)
  // Steuert jemand die Karte „Website“ oder „Ganze Seite“ an, kommen sie schon in diesem Moment
  function holeBilder(auchLila) {
    var l = Array.prototype.slice.call(sky.querySelectorAll('img')); if (auchLila) l = l.concat(Array.prototype.slice.call(document.querySelectorAll('.lila-bg img')));
    l.forEach(function (b) { b.loading = 'eager'; });
  }
  ['pointerover', 'focusin', 'touchstart'].forEach(function (art) {
    document.addEventListener(art, function (e) { var k = e.target.closest && e.target.closest('[data-weg-wahl="website"], [data-weg-alles]'); if (k) holeBilder(k.hasAttribute('data-weg-wahl')); }, { passive: true });
  });

  // ---------------------------------------------------------------- Bedienung
  function step(dir) {
    var i = clamp(nearest(snaps, uT) + dir, 0, snaps.length - 1);
    if (mode === 'scroll') {
      var p = (snaps[i] - uStart) / Math.max(1, uEnd - uStart);
      var top = scrollY + sky.getBoundingClientRect().top + lead + p * travel;
      window.scrollTo({ top: Math.round(top), behavior: 'smooth' });
    } else {
      uT = snaps[i];
      if (mode === 'still') u = uT;
    }
    kick();
  }
  if (btnPrev) btnPrev.addEventListener('click', function () { step(-1); });
  if (btnNext) btnNext.addEventListener('click', function () { step(1); });
  function markPause() {
    if (!btnPause) return;
    btnPause.setAttribute('aria-pressed', halted ? 'true' : 'false');
    btnPause.textContent = halted ? 'Abspielen' : 'Anhalten';
  }
  if (btnPause) btnPause.addEventListener('click', function () { halted = !halted; markPause(); want = []; kick(); });
  markPause();

  // ziehen und wischen: am Handy bewegt der Finger das Band, am Laptop scrollt das Ziehen die Seite
  function rubber(v) {
    if (v < uStart) return uStart - Math.pow(uStart - v, 0.82);
    if (v > uEnd) return uEnd + Math.pow(v - uEnd, 0.82);
    return v;
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || e.target.closest('a, button')) return;
    if (mode === 'scroll' && e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, y: e.clientY, u: u, top: scrollY, id: e.pointerId, from: nearest(snaps, uT) };
    vx = 0; lx = e.clientX; lt = performance.now();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragging) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 7) return;
      dragging = true; sky.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
    var now = performance.now(), d = Math.max(1, now - lt);
    vx = vx * 0.75 + ((e.clientX - lx) / d) * 0.25; lx = e.clientX; lt = now;
    if (mode === 'scroll') window.scrollTo({ top: drag.top - dx, behavior: 'instant' });
    else u = uT = rubber(drag.u - dx);
    kick();
  });
  function endDrag() {
    if (!drag) return;
    if (dragging) {
      if (mode !== 'scroll') {
        var to = nearest(snaps, u - vx * 260);
        to = clamp(to, drag.from - 1, drag.from + 1);
        uT = snaps[to];
        if (mode === 'still') u = uT;
      }
      noClick = true; setTimeout(function () { noClick = false; }, 0);
    }
    dragging = false; drag = null; sky.classList.remove('is-dragging');
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('click', function (e) { if (noClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  // waagerecht wischen auf dem Touchpad (nur ohne Scroll-Steuerung)
  stage.addEventListener('wheel', function (e) {
    if (mode === 'scroll' || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    u = uT = rubber(clamp(u + e.deltaX, uStart - 120, uEnd + 120));
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function () { uT = snaps[nearest(snaps, u)]; kick(); }, 140);
    kick();
  }, { passive: false });

  // ---------------------------------------------------------------- Start und Größenwechsel
  function refresh() { setMode(); layout(); kick(); }
  var rz = 0;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(refresh, 120); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function () { if (mqReduce.matches) { halted = true; markPause(); } refresh(); });
  // Ansicht „Website“: unter der Szene die lila Wolken statt der Erde (nur dort; die anderen Ansichten behalten die Erde)
  // Sie schalten schon ein, sobald die Bühne oben ankommt und den Bildschirm füllt (dahinter unsichtbar),
  // damit beim Weiterscrollen nie die Erde durchscheint.
  var lila = document.querySelector('.lila-bg'), wsSec = sky.closest('section'), lilaRaf = 0;
  function lilaCheck() {
    lilaRaf = 0;
    var on = !!lila && root.getAttribute('data-weg') === 'website' && !!wsSec && !wsSec.hidden && sky.getBoundingClientRect().top <= 1;
    root.classList.toggle('lila-on', on);
  }
  if (lila) {
    addEventListener('scroll', function () { if (!lilaRaf) lilaRaf = requestAnimationFrame(lilaCheck); }, { passive: true });
    addEventListener('resize', lilaCheck);
    if (window.MutationObserver) new MutationObserver(lilaCheck).observe(root, { attributes: true, attributeFilter: ['data-weg'] });
    lilaCheck();
  }
  setMode();
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); kick(); });
})();
