/* Figuren zum Anfassen (Wunsch des Inhabers, 30.12.2026: „hier und da mal paar 3D-Funktionen“).
   Drehen: Im Auftakt eines Bereichs greift man die Figur mit der Maus oder wischt mit dem Finger quer darüber. Sie folgt der Hand, wird zum
   Rand hin zäher wie ein Gummiband, läuft mit Schwung nach und dreht sich danach von selbst zurück.
   Antippen: Ein kurzer Klick oder Tipp löst in jeder Welt etwas aus (tipp in welten-katalog.js).
   Lesen geht vor: Auf Text, Knöpfen und Links greift nichts. Markieren, Scrollen und Zoomen bleiben, wie sie sind (touch-action in index.html).
   Hier werden nur ein paar Zahlen je Bild gerechnet, gezeichnet wird nichts zusätzlich. */
const LESEN = 'a, button, input, select, textarea, label, summary, video, h1, h2, h3, h4, p, li, dl, figure, table, .ck-card, [role="dialog"]';
const FREI = 24, GRENZE = 42;   // Grad: bis FREI folgt die Figur genau, danach wird es zäh, an der GRENZE ist Schluss
const gummi = (x, a, b) => { const u = Math.abs(x); return u <= a ? x : Math.sign(x) * (a + (b - a) * (1 - Math.exp(-(u - a) / (b - a)))); };
const zurueck = (y, a, b) => { const u = Math.min(Math.abs(y), b - 0.5); return u <= a ? y : Math.sign(y) * (a - (b - a) * Math.log(1 - (u - a) / (b - a))); };   // Umkehrung: beim Nachfassen springt nichts
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PFEIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 15.6C4.8 14.9 3 13.6 3 12.1 3 9.8 7 8 12 8s9 1.8 9 4.1c0 2-3 3.6-7.1 4"/><path d="m16.6 13.3-3 2.8 2.9 2.9"/></svg>';

export function createGriff({ tipp }) {
  let figuren = [], stand = 0, zug = null, px = 0, py = 0, ziel = null, maus = false, hand = null;

  const unter = (x, y, el) => {   // die Figur unter Maus oder Finger, wenn dort weder Text noch ein Knopf liegt
    if (!el || !el.closest || performance.now() - stand > 4000) return null;
    for (const f of figuren) { const u = (x - f.x) / f.w, v = (y - f.y) / f.h; if (f.klar > 0.35 && f.da > 0.5 && u * u * u * u + v * v * v * v < 1.15 && el.closest('[data-welt]') === f.b.el && !el.closest(LESEN)) return f; }
    return null;
  };
  const zeiger = b => { if (hand && hand !== b) hand.el.style.cursor = ''; hand = b; if (b) b.el.style.cursor = zug && zug.los ? 'grabbing' : 'grab'; };
  const ende = () => { zug = null; zeiger(null); };

  addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button > 0) return; const f = unter(e.clientX, e.clientY, e.target); if (!f) return;
    zug = { b: f.b, id: e.pointerId, finger: e.pointerType === 'touch', x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), los: false, grad: 75 / (2 * f.w) };
  }, { passive: true });
  addEventListener('mousedown', e => { if (zug && !zug.finger) e.preventDefault(); });   // sonst markiert der Browser beim Ziehen den Text daneben
  addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY; ziel = e.target; maus = e.pointerType === 'mouse'; if (!zug || e.pointerId !== zug.id) return;
    if (!zug.los) {
      const dx = Math.abs(px - zug.x), dy = Math.abs(py - zug.y); if (Math.max(dx, dy) < (zug.finger ? 8 : 4)) return;
      if (zug.finger && dx < dy) return void (zug = null);   // hoch und runter ist Scrollen
      const g = zug.b.griff; zug.los = true; zug.x = px; zug.y = py; zug.a = zurueck(g.x, FREI, GRENZE); zug.n = zurueck(g.y, 5, 9); benutzt();
      if (!zug.finger) { try { zug.b.el.setPointerCapture(e.pointerId); } catch (f) { /* dann eben ohne */ } zeiger(zug.b); }
    }
    zug.dx = px - zug.x; zug.dy = py - zug.y;
  }, { passive: true });
  addEventListener('pointerup', e => {
    if (!zug || e.pointerId !== zug.id) return; const z = zug; ende();
    if (!z.los && performance.now() - z.t < 450) { benutzt(); tipp(z.b, e.clientX, e.clientY); }
  }, { passive: true });
  addEventListener('pointercancel', ende, { passive: true }); addEventListener('blur', ende);

  /* Ein Hinweis unter der Figur, bis jemand eine angefasst hat: am Laptop, sobald die Maus auf ihr steht, am Handy von selbst (höchstens zweimal).
     Nicht am Mauszeiger: Dort läge der Text auf weißem Lack und wäre nicht zu lesen. Er läuft mit der Seite mit, damit er nie auf einen Text trifft */
  let zeile = null, bei = null, wartet = 0, wieOft = 0, schon = false;
  function benutzt() { schon = true; }
  function hinweis(dt) {
    const f = schon ? null : maus ? (hand && !zug ? figuren.find(f => f.b === hand && f.nah) : null) : figuren.find(f => f.klar > 0.92 && f.da > 0.99 && f.steht); wartet = f ? wartet + dt : 0;
    if (bei && (!f || f.b !== bei || wartet > 9)) { zeile.classList.remove('ist-da'); bei = null; }
    if (f && !bei && wartet > (maus ? 0.25 : 1.6) && wartet < 8 && (maus || wieOft < 2)) {
      if (!zeile) { zeile = document.createElement('div'); zeile.className = 'griff-tipp'; zeile.setAttribute('aria-hidden', 'true'); zeile.innerHTML = '<div>' + PFEIL + '<span></span></div>'; document.body.appendChild(zeile); zeile.getBoundingClientRect(); }
      zeile.querySelector('span').textContent = maus ? 'Ziehen oder klicken' : 'Anfassen erlaubt: wischen oder tippen'; bei = f.b; wieOft++; zeile.classList.add('ist-da');
    }
    if (bei) zeile.style.transform = `translate3d(${Math.round(f.x)}px, ${Math.round(f.unten)}px, 0)`;
  }

  return {
    get figuren() { return figuren; },
    beginn() { figuren = []; stand = performance.now(); },
    melde(f) { figuren.push(f); },
    schritt(b, dt) {   // x: gedreht um die Hochachse, y: gekippt (Grad)
      const g = b.griff || (b.griff = { x: 0, v: 0, y: 0, los: 9, halt: false }); g.halt = !!zug && zug.los && zug.b === b; if (!dt) return g;
      if (g.halt) {
        const alt = g.x; g.x += (gummi(zug.a + zug.dx * zug.grad, FREI, GRENZE) - g.x) * (1 - Math.exp(-dt * 26)); g.v += ((g.x - alt) / dt - g.v) * 0.4;
        g.y += (gummi(zug.n + (zug.finger ? 0 : zug.dy * zug.grad * 0.4), 5, 9) - g.y) * (1 - Math.exp(-dt * 20)); g.los = 0; g.v = Math.min(150, Math.max(-150, g.v));
      } else if (g.x || g.v || g.y) {
        g.los += dt; const w = 2.3 * sstep(0.25, 1.7, g.los), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;   // erst läuft sie nur aus, dann zieht es sie zurück
        for (let i = 0; i < n; i++) { const r = Math.max(0, Math.abs(g.x) - GRENZE) * Math.sign(g.x); g.v += (-w * w * g.x - 140 * r - (2.6 + 1.5 * w) * g.v) * h; g.x += g.v * h; }
        g.y *= Math.exp(-dt * 2.2 * sstep(0.2, 1.2, g.los)); if (g.los > 2 && Math.abs(g.x) < 0.02 && Math.abs(g.v) < 0.05 && Math.abs(g.y) < 0.02) g.x = g.v = g.y = 0;
      }
      return g;
    },
    ende(dt) { if (!zug) { const f = maus ? unter(px, py, ziel) : null; if ((f && f.b) !== hand) zeiger(f ? f.b : null); } hinweis(dt); }
  };
}
