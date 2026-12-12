/* Der Film hinter der Seite: ein Video als Folge von Einzelbildern (assets/film), das beim Scrollen vor- und
   zurückläuft. Der Flakon schwebt im Lichtkegel, fällt bei der Kollektion und taucht bei der Maison ins Goldbecken.
   Gezeichnet wird auf dieselbe feste Leinwand wie die 3D-Szene (2D, ohne WebGL).
   Der Wert S aus main.js (0 Einstieg … 8 Seitenende) wird über FILM in eine Stelle des Films umgerechnet.
   Bilder: assets/film/quer (1280 × 720, aus dem Video mit Google Veo). Am Computer füllt der Film den Bildschirm,
   der Flakon steht rechts vom Text. Am Handy (Hochformat) steht er als Band über die volle Breite, im Einstieg
   oben, in den Textabschnitten unten, mit weichen Rändern. Prüfen: window.__szene.set(S), window.__szene.free(). */

const N = 192, FPS = 24;               // Bilder im Film, Bilder je Sekunde
// Stelle der Seite (S) → Sekunde im Film. Einstieg bis Noten: Flakon schwebt; Kollektion: er fällt hinter den
// Karten; Maison: Eintauchen und Goldkrone; Bestellen: er liegt im Becken; Fußzeile: letztes Bild.
const FILM = [[0, 0], [1, 1.3], [2, 2.6], [2.6, 3.3], [3, 3.9], [4, 4.8], [4.5, 5.3], [5, 6.1], [6, 7.3], [7, 7.96]];

const BG = '#070504';                  // Seitenfarbe (--bg in style.css)
const clamp01 = x => Math.min(1, Math.max(0, x));
const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* Weiche Kurve durch Stützstellen ohne Stop-and-go (monotone kubische Kurve, schießt nie über). */
function curve(keys) {
  const n = keys.length, x = keys.map(k => k[0]), y = keys.map(k => k[1]);
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) continue;
    const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i];
    m[i] = 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]);
  }
  return (s) => {
    if (s <= x[0]) return y[0];
    if (s >= x[n - 1]) return y[n - 1];
    let i = 0;
    while (i < n - 2 && s > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (s - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const filmAt = curve(FILM);
// Handy: Höhe des Filmbands (Anteil der Bildschirmhöhe) und seine Mitte je Stelle (0 oben, 1 unten)
const BAND_H = 0.62;
const bandY = curve([[0, 0.3], [0.8, 0.7], [2, 0.7], [2.6, 0.6], [4.4, 0.6], [5, 0.72], [6, 0.74], [7, 0.6]]);

export function start({ canvas, stage, reduced = false }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return Promise.reject(new Error('Kein 2D-Zeichnen möglich'));
  const tall = () => canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.9;
  let set = '', frames = [], W = 1, H = 1, narrow = false;

  /* Bilder laden: erst das erste, dann in immer feineren Schritten (jedes 16., 8., 4., 2., jedes),
     damit der Film beim Scrollen früh überall etwas zeigt. Fehlt ein Bild noch, steht das nächste geladene. */
  function load(name) {
    set = name;
    frames = new Array(N).fill(null);
    const order = [];
    const seen = new Set();
    for (const step of [N, 16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    let next = 0, active = 0;
    const my = name;
    const pump = () => {
      while (active < 6 && next < order.length) {
        const i = order[next++];
        const img = new Image();
        img.decoding = 'async';
        img.src = `assets/film/${name}/f${String(i).padStart(3, '0')}.webp`;
        active++;
        img.decode().then(() => { if (set === my) { frames[i] = img; needs = true; } })
          .catch(() => {})
          .finally(() => { active--; if (set === my) pump(); });
      }
    };
    pump();
  }
  function nearest(i) {
    if (frames[i]) return frames[i];
    for (let d = 1; d < N; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(canvas.clientWidth * dpr));
    H = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = W; canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    narrow = tall();
    if (set !== 'quer') load('quer');
    needs = true;
  }

  // Lage des Films: am Computer füllend (wie object-fit: cover), am Handy als Band. Der Ausschnitt folgt dem Flakon
  // (im Film anfangs rechts, später mittig): am Computer soll er bei etwa zwei Dritteln stehen, am Handy mittig.
  let box = { x: 0, y: 0, w: 1, h: 1 };
  function place(img, s, sec) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const k = narrow ? Math.max(H * BAND_H / ih, W / iw) : Math.max(W / iw, H / ih);
    const dw = iw * k, dh = ih * k;
    const fx = 0.72 - 0.22 * clamp01(sec / 5.5);           // Lage des Flakons im Film (Anteil der Breite)
    const tx = narrow || W / H < 1.2 ? 0.5 : 0.66;          // gewünschte Lage auf dem Bildschirm
    const x = Math.min(0, Math.max(W - dw, tx * W - fx * dw));
    const y = narrow ? bandY(s) * H - dh / 2 : (H - dh) / 2;
    box = { x, y, w: dw, h: dh };
  }
  function cover(img, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, box.x, box.y, box.w, box.h);
  }
  // Handy: über und unter dem Band Seitenfarbe, die Kanten laufen weich aus (kein Kasten)
  function edges() {
    const f = box.h * 0.22;
    ctx.globalAlpha = 1;
    ctx.fillStyle = BG;
    if (box.y > 0) ctx.fillRect(0, 0, W, Math.ceil(box.y));
    if (box.y + box.h < H) ctx.fillRect(0, Math.floor(box.y + box.h), W, H);
    let g = ctx.createLinearGradient(0, box.y, 0, box.y + f);
    g.addColorStop(0, BG); g.addColorStop(1, 'rgba(7,5,4,0)');
    ctx.fillStyle = g; ctx.fillRect(0, box.y, W, f);
    g = ctx.createLinearGradient(0, box.y + box.h - f, 0, box.y + box.h);
    g.addColorStop(0, 'rgba(7,5,4,0)'); g.addColorStop(1, BG);
    ctx.fillStyle = g; ctx.fillRect(0, box.y + box.h - f, W, f);
  }

  function draw(s) {
    const sec = filmAt(s);
    const f = Math.min(N - 1, Math.max(0, sec * FPS));
    const i = Math.floor(f), frac = f - i;
    const a = nearest(i);
    if (!a) return false;
    place(a, s, sec);
    cover(a, 1);
    // zwischen zwei Bildern weich überblenden: der Film läuft so auch beim langsamen Scrollen ruhig
    const b = frac > 0.02 && i + 1 < N ? frames[i + 1] : null;
    if (b && a === frames[i]) cover(b, frac);
    if (narrow) edges();
    else {
      // Computer: links, wo der Text steht, leicht abdunkeln (helles Gold im Becken hinter der Schrift)
      const g = ctx.createLinearGradient(0, 0, W * 0.6, 0);
      g.addColorStop(0, 'rgba(7,5,4,0.42)'); g.addColorStop(1, 'rgba(7,5,4,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W * 0.6, H);
    }
    // Abdunkeln, wo viel Text steht: Kollektion (Karten über dem Film) und Fußzeile
    const coll = sm(2.65, 3.0, s) * (1 - sm(4.3, 4.6, s));
    const foot = sm(6.9, 7.8, s);
    const dim = 1 - (1 - coll * 0.55) * (1 - foot * 0.55);
    if (dim > 0.005) { ctx.globalAlpha = dim; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1;
    return true;
  }

  /* Dem Scrollen gedämpft folgen (zwei Glätter hintereinander: weich an und aus, nie über das Ziel hinaus).
     Ein Sprung (Anker-Link, Taste Ende) spielt höchstens 1,6 Stellen ab. Bei reduzierter Bewegung sofort. */
  const TAU = 0.09, JUMP = 1.6;
  let f1 = null, f2 = 0, override = null, S = 0, lastS = -1, needs = true, last = performance.now(), running = true;
  function follow(target, dt) {
    if (f1 === null || reduced || override !== null) { f1 = f2 = target; return target; }
    const gap = target - f2;
    if (Math.abs(gap) > JUMP) { const sh = gap - Math.sign(gap) * JUMP; f1 += sh; f2 += sh; }
    const k = 1 - Math.exp(-dt / TAU);
    f1 += (target - f1) * k;
    f2 += (f1 - f2) * k;
    if (Math.abs(target - f2) < 1e-4 && Math.abs(target - f1) < 1e-4) f1 = f2 = target;
    return f2;
  }

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    S = follow(override ?? stage(), dt);
    if (Math.abs(S - lastS) < 1e-5 && !needs) return;     // nichts geändert: Bild bleibt stehen
    if (draw(S)) { lastS = S; needs = false; }
  }

  size();
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);

  window.__szene = {
    set(s) { override = s; needs = true; },
    free() { override = null; needs = true; },
    pause() {},
    get S() { return S; },
    get loaded() { return frames.filter(Boolean).length; }
  };
  return Promise.resolve(window.__szene);
}
