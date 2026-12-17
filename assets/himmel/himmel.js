/* Websites: der Flug aus dem All zu den Wolken (eigene Animation von Bergmann AI), danach die drei Vorlagen als
   gebogenes Band über den Wolken, wie im Vorbild-Reel (Wunsch vom 12.12.2026).
   - Der Flug spielt einmal von selbst, sobald die Bühne fast ganz zu sehen ist. Scrollt man währenddessen weiter,
     läuft er schneller zu Ende. Laptop und Tablet: das Original quer (1280 × 720, unverändert, nie größer). Handy: die eigene Hochformat-Animation
     (720 × 1280, unverändert), ganz vorn im Bereich, damit sie nach dem Antippen als Erstes kommt.
   - Laptop (Maus): Die Bühne steht, das Band folgt dem Scrollen; ziehen mit der Maus scrollt mit.
   - Handy und Tablet: wischen, das Band rastet je Bild ein. Pfeile und Zähler gehen überall.
   - Weniger Bewegung gewünscht: kein Flug, das Band steht, die Pfeile wechseln, Videos erst auf „Abspielen“.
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
  var dive = sky.querySelector('.sky__dive');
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
  var ENT_MS = 1600;

  var mode = '', small = false;
  var W = 0, H = 0, hp = 0, R = 1, P = 1, pw = [], ps = [], groups = [], snaps = [];
  var uStart = 0, uEnd = 0, lead = 0, travel = 1, tailLen = 1;
  var u = 0, uT = 0, ent = 1, entT0 = 0, tail = 0, pan = 0, prog = 0;
  var landed = false, diveState = 0, failTimer = 0, hardTimer = 0;
  var halted = mqReduce.matches || sparen, cur = -1, vis = [], want = [];
  var drag = null, dragging = false, vx = 0, lx = 0, lt = 0, noClick = false, wheelTimer = 0;
  var running = false, last = 0, drawn = '';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 4); }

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
    if (mode === 'still') land(true);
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
    sky.classList.toggle('sky--hoch', portrait());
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
      lead = Math.round(H * 0.55); travel = Math.max(1, Math.round(uEnd - uStart)); tailLen = Math.round(H * 0.5);
      sky.style.setProperty('--sky-run', (lead + travel + tailLen) + 'px');
    } else sky.style.removeProperty('--sky-run');
    if (!landed || mode === 'still') u = uT = clamp(uT || uStart, uStart, uEnd);
    drawn = '';
  }

  // ---------------------------------------------------------------- Flug
  function diveSrc() {
    return portrait() && dive.getAttribute('data-src-hoch') ? dive.getAttribute('data-src-hoch') : dive.getAttribute('data-src');
  }
  function portrait() { return stage.clientWidth / Math.max(1, stage.clientHeight) < 0.7; }
  // solange der Umbau-Vorhang der Ansichten liegt, wartet der Flug (sonst liefe er ungesehen dahinter)
  function curtain() { var v = document.querySelector('.adaptiv-vorhang'); return !!(v && !v.hidden); }
  function preloadDive() {
    if (!dive || dive.getAttribute('src') || landed || mode === 'still' || sparen) return;
    dive.preload = 'auto'; dive.src = diveSrc();
  }
  function startDive() {
    if (diveState) return;
    diveState = 1;
    if (mode === 'still' || sparen || !dive || !dive.canPlayType || !dive.canPlayType('video/mp4')) { land(true); return; }
    if (!dive.getAttribute('src')) dive.src = diveSrc();
    var pr = dive.play();
    if (pr && pr.catch) pr.catch(function () { land(true); });
    // kommt nichts (langsames Netz, Stromsparmodus), wartet niemand: die Wolken stehen gleich da
    failTimer = setTimeout(function () { if (!sky.classList.contains('is-diving')) land(true); }, 3500);
    hardTimer = setTimeout(function () { land(); }, 14000);
  }
  if (dive) {
    dive.addEventListener('playing', function () { if (!landed) { sky.classList.add('is-diving'); lock(true); } });
    dive.addEventListener('ended', function () { land(); });
    dive.addEventListener('error', function () { land(true); });
  }
  // Während des Flugs steht die Seite still (Wunsch des Inhabers, 13.12.2026): erst die Bühne ganz ins Bild,
  // dann kein Scrollen per Rad, Wischen, Taste oder Scrollleiste, bis das Band mit den Websites ganz da ist
  // (spätestens nach 9 s). Am Handy hält overflow:hidden zusätzlich den Schwung eines Wischers an.
  var locked = false, lockTimer = 0, lockY = 0;
  function lock(on) {
    if (on === locked) return;
    locked = on;
    root.classList.toggle('sky-locked', on);
    document.body.classList.toggle('sky-hold', on && mode !== 'scroll');
    clearTimeout(lockTimer);
    if (on) {
      lockY = Math.round(scrollY + sky.getBoundingClientRect().top);
      if (Math.abs(lockY - scrollY) > 1) scrollTo({ top: lockY, behavior: 'smooth' });
      lockTimer = setTimeout(function () { lock(false); }, 9000);
    }
  }
  function inDialog(e) { return !!(e.target && e.target.closest && e.target.closest('dialog')); }
  function hold(e) { if (locked && e.cancelable && !inDialog(e)) e.preventDefault(); }
  addEventListener('wheel', hold, { passive: false });
  addEventListener('touchmove', hold, { passive: false });
  addEventListener('keydown', function (e) {
    if (locked && !inDialog(e) && /^(PageDown|PageUp|ArrowDown|ArrowUp|Home|End| |Spacebar)$/.test(e.key)) e.preventDefault();
  });
  // was trotzdem nach unten rutscht (Scrollleiste, Schwung), geht sofort zurück
  addEventListener('scroll', function () { if (locked && scrollY > lockY + 2) scrollTo(scrollX, lockY); }, { passive: true });
  // ein Klick auf einen Link der Seite (Menü) gibt die Seite frei
  document.addEventListener('click', function (e) {
    if (locked && e.target.closest && e.target.closest('a[href]') && !sky.contains(e.target)) lock(false);
  }, true);
  function land(instant) {
    if (landed) return;
    landed = true; diveState = 2;
    clearTimeout(failTimer); clearTimeout(hardTimer);
    sky.classList.remove('is-diving'); sky.classList.add('is-landed');
    ent = instant || mode === 'still' ? 1 : 0; entT0 = performance.now() + (instant ? 0 : 200);
    if (btnPause) btnPause.hidden = false;
    if (dive) setTimeout(function () { dive.pause(); dive.removeAttribute('src'); try { dive.load(); } catch (e) {} }, 1500);
    drawn = '';
    kick();
  }

  // ---------------------------------------------------------------- Zeichnen
  function render() {
    var e = easeOut(ent), out = 1 - e;
    var off = u + out * W * 0.45;
    var key = off.toFixed(2) + '|' + e.toFixed(4) + '|' + tail.toFixed(3);
    if (key === drawn) return;
    drawn = key;
    band.style.transform = 'translate3d(0,' + (out * -H * 0.55 - tail * H * 0.04).toFixed(1) + 'px,0) rotateX(' + (out * 16).toFixed(2) + 'deg)';
    band.style.opacity = (Math.min(1, e * 1.6) * (1 - tail * 0.35)).toFixed(3);
    for (var i = 0; i < panels.length; i++) {
      var th = (ps[i] - off) / R, p = panels[i];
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
      var v = films[i], w = landed && onScreen && vis[i] && !halted && ent > 0.5;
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
      if (diveState === 1 && !landed && into > lead * 0.7 && dive.playbackRate < 2) dive.playbackRate = 2.5;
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
    if (earth) {
      earth.style.transition = 'none';
      earth.style.opacity = (1 - clamp((covers - 0.12) / 0.55, 0, 1)).toFixed(3);
    }
    if (s.top < vh * 2.5) preloadDive();
    if (!diveState && seenPart >= 0.7 && !curtain()) startDive();
    if (diveState === 1 && !landed && dive) {
      if (seenPart < 0.25 && !dive.paused) dive.pause();
      else if (seenPart >= 0.5 && dive.paused && sky.classList.contains('is-diving')) { var pr = dive.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
    if (landed && ent < 1) ent = clamp((now - entT0) / ENT_MS, 0, 1);
    if (locked) {
      lockY = Math.round(scrollY + r.top);
      // frei erst, wenn das Band mit den Websites ganz hereingekommen ist
      if (landed && ent >= 1) lock(false);
    }
    if (!dragging) {
      var k = mode === 'still' ? 1 : 1 - Math.exp(-dt * (mode === 'scroll' ? 10 : 8));
      u += (uT - u) * k;
      if (Math.abs(uT - u) < 0.05) u = uT;
    }
    var p2 = -prog * W * 0.024;
    if (Math.abs(p2 - pan) > 0.05) { pan = p2; stage.style.setProperty('--sky-pan', pan.toFixed(2) + 'px'); }
    stage.style.setProperty('--sky-tail', tail.toFixed(3));
    render();
    caption();
    films_(seenPart > 0.05);
    requestAnimationFrame(frame);
  }
  function kick() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
  function rest() {
    running = false;
    lock(false);
    root.classList.remove('sky-cover', 'sky-on');
    if (earth) { earth.style.opacity = ''; earth.style.transition = ''; }
    films_(false);
    if (diveState === 1 && !landed && dive) dive.pause();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) kick(); else rest(); }, { rootMargin: '150% 0px' }).observe(sky);
  } else kick();

  // ---------------------------------------------------------------- Bedienung
  function step(dir) {
    if (!landed) land(true);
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
  // wer mit der Tastatur hineinkommt, wartet nicht auf den Flug
  sky.addEventListener('focusin', function () { if (!landed) land(true); });

  // ziehen und wischen: am Handy bewegt der Finger das Band, am Laptop scrollt das Ziehen die Seite
  function rubber(v) {
    if (v < uStart) return uStart - Math.pow(uStart - v, 0.82);
    if (v > uEnd) return uEnd + Math.pow(v - uEnd, 0.82);
    return v;
  }
  stage.addEventListener('pointerdown', function (e) {
    if (!landed || e.button > 0 || e.target.closest('a, button')) return;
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
    if (!landed || mode === 'scroll' || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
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
  if (sparen) land(true);
})();
