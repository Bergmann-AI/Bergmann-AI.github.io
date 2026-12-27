/* Verbindet den Roboter (roboter.js) mit der Seite: wann er kommt und geht, wohin er zeigt und dass er auf das
   Anliegen tippt, das der Besucher wählt. Die Auswahl selbst bleibt in assets/adaptiv/adaptiv.js: Der Klick wird
   nur kurz angehalten (höchstens 0,4 s), bis der Finger die Scheibe berührt, dann läuft er unverändert weiter.
   Am Handy gibt es keine Maus: Dort zeigt er auf die Karte, die gerade in der Mitte des Bildschirms steht. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function createStage({ canvas, robot, reduce }) {
  const wahl = document.getElementById('wegwahl'), start = document.getElementById('start');
  const kopfzeile = wahl && wahl.querySelector('.section-head'), nav = document.querySelector('.nav');
  let platzY = 0, ruheY = 0;
  const einstieg = { x: 0, y: 0.34, h: 0.33 }, platz = { x: 0.4, y: 0.45, h: 0.3 };   // wo der Kopf steht: im Einstieg und bei der Auswahl
  const karten = wahl ? [...wahl.querySelectorAll('[data-weg-wahl]')] : [];
  let cw = 1, ch = 1, wahlTop = 0, wahlEnde = 0, mitMaus = false, tastatur = null, tippt = null, karteAn = null;

  // alle sichtbaren Textzeilen eines Bereichs: links, oben (auf der Seite), Breite, Höhe
  function zeilenIn(t) {
    const z = [], r = document.createRange(), g = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n;
    while ((n = g.nextNode())) { if (!n.data.trim()) continue; r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 2) z.push([b.left, b.top + scrollY, b.width, b.height]); }
    return z;
  }

  function messe() {
    cw = canvas.clientWidth || innerWidth; ch = canvas.clientHeight || innerHeight;
    const da = wahl && wahl.offsetParent !== null, b = (da ? wahl : start) && (da ? wahl : start).getBoundingClientRect();
    if (!b) { wahlTop = wahlEnde = 0; return; }
    wahlTop = da ? b.top + scrollY : Infinity; wahlEnde = b.bottom + scrollY;
    // der Kopf steht in der freien Fläche neben (Handy: über) der Überschrift, so wie die Seite dort zur Ruhe kommt
    const oben = nav ? nav.offsetHeight : 0, hoch = cw / ch < 0.95;
    einstieg.h = hoch ? 0.22 : 0.33; einstieg.y = hoch ? 0.44 : 0.34;
    if (!da) return;
    const k = kopfzeile.getBoundingClientRect(), ruhe = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, wahlTop - oben));
    const kt = k.top + scrollY - ruhe, stil = getComputedStyle(kopfzeile), frei = parseFloat(stil.paddingTop) || 0;
    if (frei > 40) { platz.x = 0.10; platz.h = frei * 0.98 / ch; platz.y = 1 - (kt + frei * 0.47) / ch * 2; }
    else {
      const h = Math.max(150, Math.min(k.height * 0.88, ch * 0.36)), feld = kopfzeile.parentElement.getBoundingClientRect(), ende = Math.max(...zeilenIn(kopfzeile).map(z => z[0] + z[2]));   // so weit reicht die Schrift
      platz.h = h / ch; platz.x = Math.max(ende + h * 0.62, feld.left + feld.width * 0.66) / cw * 2 - 1; platz.y = 1 - (Math.max(oben + h * 0.52 + 6, kt + k.height * 0.45)) / ch * 2;
    }
    platzY = platz.y; ruheY = ruhe;
    if (reduce && karten.length) { const [x, y] = kartenPunkt(karten[0]); zeige(x, y + scrollY - ruhe); }   // ohne Bewegung zeigt er still auf das erste Anliegen
  }
  /* Textmaske: jede Textzeile vom Seitenkopf bis zum Ende der Auswahl als weicher heller Fleck, klein gezeichnet */
  const lein = document.createElement('canvas'), KL = 6; let m0 = 0, mh = 1, stand = '', geprueft = 0;
  function maske(jetzt) {
    if (jetzt - geprueft < 700) return; geprueft = jetzt;
    const teile = [start, wahl].filter(t => t && t.offsetParent !== null); if (!teile.length) return;
    const zeilen = teile.flatMap(zeilenIn);
    const neu = cw + zeilen.map(z => z.map(Math.round).join()).join(';'); if (neu === stand || !zeilen.length) return; stand = neu;
    m0 = Math.min(...zeilen.map(z => z[1])) - 60; mh = Math.max(...zeilen.map(z => z[1] + z[3])) + 60 - m0;
    lein.width = Math.ceil(cw / KL); lein.height = Math.min(2048, Math.ceil(mh / KL));
    const c = lein.getContext('2d'), fy = lein.height / mh, weg = lein.width + 50;
    c.fillStyle = '#000'; c.fillRect(0, 0, lein.width, lein.height); c.fillStyle = c.shadowColor = '#fff'; c.shadowBlur = 20 / KL; c.shadowOffsetX = weg;
    for (const [x, y, b, h] of zeilen) c.fillRect((x - 9) / KL - weg, (y - 3 - m0) * fy, (b + 18) / KL, (h + 6) * fy);   // nur der weiche Schatten ist zu sehen
    robot.text(lein);
  }
  const zeige = (x, y) => robot.zeige(x / cw * 2 - 1, 1 - y / ch * 2);
  // Zielpunkt auf einer Karte: beim Anfang des Titels, damit der Finger den Text nicht verdeckt
  function kartenPunkt(k) { const b = (k.querySelector('.weg__titel') || k).getBoundingClientRect(); return [Math.min(b.right + 26, b.left + b.width * 0.5 + 90), b.top + b.height * 0.55]; }

  function markiere(k) { if (k === karteAn) return; if (karteAn) karteAn.classList.remove('ist-gezeigt'); karteAn = k; if (k) k.classList.add('ist-gezeigt'); }

  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mitMaus = true; tastatur = null; markiere(null); if (!tippt && !reduce) zeige(e.clientX, e.clientY); }, { passive: true });
  if (wahl) wahl.addEventListener('focusin', e => { const k = e.target.closest('[data-weg-wahl], [data-weg-alles]'); tastatur = k && k.matches(':focus-visible') ? k : null; });
  if (wahl) wahl.addEventListener('focusout', () => { tastatur = null; });

  // der Klick auf ein Anliegen: erst tippt der Finger, dann baut sich die Seite um
  document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('#wegwahl [data-weg-wahl], #wegwahl [data-weg-alles]');
    if (!k || k === tippt || reduce || !robot.ready || robot.da < 0.6) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (tippt) return;
    tippt = k; k.classList.add('ist-getippt');
    const [x, y] = e.detail > 0 && (e.clientX || e.clientY) ? [e.clientX, e.clientY] : kartenPunkt(k);
    robot.tippe(x / cw * 2 - 1, 1 - y / ch * 2).then(() => setTimeout(() => { k.click(); k.classList.remove('ist-getippt'); tippt = null; }, 130));
  }, true);

  return {
    messe,
    // Zustand für dieses Bild; S ist der Zeitwert der Seite (scene.js)
    zustand(S, vh) {
      const y = scrollY, rest = wahlEnde - y;
      const w = wahlTop === Infinity ? 0 : 1 - sstep(0.30, 0.86, (wahlTop - y) / vh);
      // ohne Bewegung steht er nur hinter der Auswahl, nicht hinter der Überschrift
      const da = S > 8.2 && rest > vh * 0.30 && (!reduce || w > 0.6);
      if (da) { maske(performance.now()); robot.lage(0.5 * ch / mh, 1 - (0.5 * ch + y - m0) / mh); }
      // Handy: laufen die Karten über das Gesicht, tritt es zurück
      const ueber = cw / ch < 0.95 ? sstep(0.02, 0.30, (y - wahlTop + (nav ? nav.offsetHeight : 0)) / vh) : 0;
      // niedrige Bildschirme: scrollt die Auswahl weiter, geht er ein Stück mit nach oben
      platz.y = platzY + (ueber || cw / ch < 0.95 ? 0 : clamp((y - ruheY) / ch, 0, 0.13) * 2);
      if (reduce) {} else if (tastatur && !tippt) zeige(...kartenPunkt(tastatur));
      else if (!mitMaus && !tippt) {
        if (da && w > 0.5 && karten.length) {   // Handy: die Karte nahe der Bildschirmmitte
          let nah = null, d = 1e9;
          for (const k of karten) { const b = k.getBoundingClientRect(), m = Math.abs(b.top + b.height / 2 - vh * 0.52); if (m < d) { d = m; nah = k; } }
          markiere(nah); zeige(...kartenPunkt(nah));
        } else {
          markiere(null);
          const t = performance.now() / 1000; const hoch = cw / ch < 0.95;
          robot.zeige((hoch ? -0.60 : -0.52) + Math.sin(t * 0.5) * 0.04, (hoch ? -0.20 : 0.05) + Math.sin(t * 0.8) * 0.03);
        }
      }
      return { da, wahl: reduce ? 1 : w, hell: 1, links: w < 0.25, eile: S > 10.6, einstieg, platz, kopf: 1 - 0.62 * ueber, koerper: 0.34 };
    }
  };
}
