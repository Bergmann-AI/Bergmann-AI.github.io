/* Textmaske: wo Text über einer 3D-Szene steht, hält das Zusammensetzen (bloom.js) das Bild dunkel genug zum Lesen.
   Hier entsteht das kleine Bild dazu: jede Textzeile als weicher heller Fleck, Rot eng an den Buchstaben, Grün weit um den Block.
   Benutzt vom Roboter hinter der Auswahl (roboter-wahl.js) und von den 3D-Welten der Bereiche (welten.js). */
export const KL = 6;   // so viel kleiner als die Seite
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// alle Textzeilen eines Bereichs: links, oben (auf der Seite, dort wo sie nach dem Einblenden stehen), Breite, Höhe, schon eingeblendet?
export function zeilenIn(t) {
  const z = [], r = document.createRange(), g = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), weg = new Map(); let n;
  while ((n = g.nextNode())) {
    if (!n.data.trim()) continue;
    const wort = n.parentElement.closest('.rw'), e = n.parentElement.closest('[data-reveal]');
    if (e && !weg.has(e)) weg.set(e, parseFloat((getComputedStyle(e).translate || '').split(' ')[1]) || 0);
    const an = !e || e.classList.contains('is-in'), dy = scrollY - (e ? weg.get(e) : 0);
    if (!wort) r.selectNodeContents(n);
    for (const b of wort ? [wort.getBoundingClientRect()] : r.getClientRects()) if (b.width > 2) z.push([b.left, b.top + dy, b.width, b.height, an]);
  }
  return z;
}

// zeilen auf lein malen; der Ausschnitt der Seite beginnt bei oben und ist hoch Pixel hoch
export function maleMaske(lein, zeilen, oben, hoch, breite) {
  lein.width = Math.ceil(breite / KL); lein.height = Math.max(1, Math.min(2048, Math.ceil(hoch / KL)));
  const c = lein.getContext('2d'), fy = lein.height / hoch, weg = lein.width + 50;
  c.fillStyle = '#000'; c.fillRect(0, 0, lein.width, lein.height); c.shadowOffsetX = weg; c.globalCompositeOperation = 'lighter';
  // nur der weiche Schatten ist zu sehen; große Schrift bekommt einen größeren, weicheren Hof
  for (const [farbe, weich, dx, dy] of [['#f00', 22, 9, 3], ['#0f0', 84, 30, 16]]) {
    c.fillStyle = c.shadowColor = farbe;
    for (const [x, y, b, h] of zeilen) { const g = clamp(h / 44, 1, 2); c.shadowBlur = weich * g / KL; c.fillRect((x - dx * g) / KL - weg, (y - dy - oben) * fy, (b + 2 * dx * g) / KL, (h + 2 * dy) * fy); }
  }
}
