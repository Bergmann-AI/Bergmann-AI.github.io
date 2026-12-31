/* Hinter jedem Bereich eine eigene 3D-Welt (Wunsch des Inhabers, 30.12.2026: „zu jedem Bereich ein passender Hintergrund … mehr 3D-Figuren“).
   Ein Bereich mit data-welt="name" zeigt seine Welt genau dort, wo er im Bild steht, wie ein Fenster in einen Raum:
   - Auftakt: Neben der Überschrift (Handy: darüber) ist Platz frei, dort steht die Figur ganz und hell.
   - Danach läuft der Text darüber: Die Kamera geht langsam näher heran, das Licht wird kleiner, hinter Buchstaben bleibt es dunkel (textmaske.js).
   - Wo zwei Bereiche aneinanderstoßen, fällt das Bild weich ins Schwarze.
   - Ansicht „Website“ (himmel): Dahinter liegen die lila Abendwolken des Inhabers als scharfes Bild der Seite. Die Leinwand ist dann durchsichtig,
     die Figuren stehen auf einem dunklen Spiegel über den Wolken, hinter Text legt die Leinwand Schatten.
   Was in den Welten steht und wie es sich bewegt: welten-katalog.js. Anfassen, drehen, antippen: griff.js. Laden und Zeichnen: welt.js. Jede Welt lädt erst kurz bevor man sie sieht. */
import * as THREE from './three.module.min.js';
import { createWelt, WOLKEN } from './welt.js?v=8';
import { WELTEN } from './welten-katalog.js?v=8';
import { zeilenIn, maleMaske } from './textmaske.js?v=8';
import { compileAhead } from './gpu-upload.js?v=8';
import { createGriff } from './griff.js?v=8';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const warte = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 700 }) : f => setTimeout(f, 60);
const NAHT = 0.13, ZUG = 0.5;   // halbe Breite des dunklen Streifens zwischen zwei Bereichen; so stark wandert das Bild beim Herein- und Hinausscrollen mit

export function createWelten({ renderer, canvas, bloom, small, reduce, firstUse, fehler, teile = {} }) {
  const root = document.documentElement, nav = document.querySelector('.nav');
  const bereiche = [...document.querySelectorAll('[data-welt]')].map(el => ({ el, kopf: el.querySelector('.section-head, .section-head--split'), oben: 0, ende: 0, an: false, q: 0, lein: null, bild: null, mAlt: true, mZeit: 0, mh: 1 }));
  const fertig = new Map();   // Name -> { w, stand: 'laedt' | 'da' | 'fehlt', auf }
  let cw = 1, ch = 1, reihe = [], erdeEnde = 0, zeit = 0, mx = 0, my = 0, zx = 0, zy = 0, maus = false, neu = true, y0 = scrollY, tempo = 0;

  // Anfassen: ein Tipp auf die Figur geht an ihre Welt (px, py: Ort im Bild, -1..1; daneben: so weit geht er an einem Teil vorbei, in Metern)
  const welt = n => { const e = fertig.get(n); return e && e.w && e.stand === 'da' ? e.w : null; };
  const griff = reduce ? null : createGriff({ tipp(b, x, y) { const w = welt(b.welt), k = WELTEN[b.welt], px = x / cw * 2 - 1, py = 1 - y / ch * 2; if (w && k.tipp) k.tipp(w, { px, py, daneben: (kn, p) => w.daneben(kn, p, px, py) }); } });
  if (!reduce) document.addEventListener('welt-tun', e => { const w = welt(e.detail.welt), k = WELTEN[e.detail.welt]; if (w && k.tun) k.tun(w, e.detail.was); });   // Knöpfe der Seite, die etwas in der Welt auslösen (index.html)
  // Knöpfe mit data-welt-tun="uhr": Ihre Welt antwortet schon, wenn Maus oder Tastatur darauf stehen (nicht am Handy: dort öffnet der Tipp gleich den Dialog)
  if (!reduce) for (const el of document.querySelectorAll('[data-welt-tun]')) {
    const n = el.dataset.weltTun, los = () => { const w = welt(n); if (w && WELTEN[n].tun) WELTEN[n].tun(w, 'zeigt'); };
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') los(); }); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) los(); });
  }

  const name = b => (root.dataset.weg && b.el.dataset['welt' + root.dataset.weg[0].toUpperCase() + root.dataset.weg.slice(1)]) || b.el.dataset.welt;
  function messe() {
    neu = false; cw = canvas.clientWidth || innerWidth; ch = canvas.clientHeight || innerHeight; const y = scrollY, kopfzeile = nav ? nav.offsetHeight : 0;
    for (const b of bereiche) {
      b.an = b.el.getClientRects().length > 0; if (!b.an) continue;
      const r = b.el.getBoundingClientRect(); b.oben = r.top + y; b.ende = r.bottom + y; b.welt = name(b); b.teile = [b.el];
      for (let n = b.el.nextElementSibling; n && n.classList.contains('adaptiv-mehr'); n = n.nextElementSibling) if (n.getClientRects().length) { b.ende = n.getBoundingClientRect().bottom + y; b.teile.push(n); }
      // der freie Platz im Auftakt: rechts neben der Überschrift oder darüber (dann, wenn dort oben Luft gelassen ist)
      const z = zeilenIn(b.kopf), rechts = Math.max(0, ...z.map(l => l[0] + l[2])), kopfOben = Math.min(...z.map(l => l[1])) - b.oben, seite = cw / ch > 0.95 && rechts < cw * 0.64;
      b.feld = seite ? { l: Math.max(rechts + 20, cw * 0.44), r: cw - Math.max(12, cw * 0.02), o: kopfzeile + ch * 0.015, u: Math.min(ch * 0.95, b.kopf.getBoundingClientRect().bottom + y - b.oben + ch * 0.02) } : { l: 0, r: cw, o: kopfzeile + 6, u: Math.max(kopfzeile + 120, kopfOben - 10) };
      b.marken = [...b.el.querySelectorAll('.faq__item')].map(m => (m.getBoundingClientRect().top + y - b.oben) / ch);   // welche Fragen schon gelesen sind
      b.seite = seite; b.mAlt = true; const kopfUnten = Math.max(0, ...z.map(l => l[1] + l[3])) - b.oben; b.kopfOrt = [seite ? b.feld.u / ch : kopfOben / ch, (kopfOben + kopfUnten) / 2 / ch, seite ? rechts / cw * 1.32 : 0];   // für den Schatten über den Abendwolken
    }
    reihe = bereiche.filter(b => b.an).sort((a, b) => a.oben - b.oben);
    erdeEnde = Math.max(0, ...['start', 'wegwahl'].map(i => document.getElementById(i)).filter(e => e && e.getClientRects().length).map(e => e.getBoundingClientRect().bottom + y));
  }
  const spaeter = () => { neu = true; };
  if (window.ResizeObserver) { const w = new ResizeObserver(spaeter); bereiche.forEach(b => w.observe(b.el)); w.observe(document.body); }
  if (document.fonts) document.fonts.ready.then(spaeter);
  new MutationObserver(spaeter).observe(root, { attributes: true, attributeFilter: ['data-weg'] });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; maus = true; zx = e.clientX / cw * 2 - 1; zy = 1 - e.clientY / ch * 2; }, { passive: true });

  function maskiere(b, jetzt) {   // die Textzeilen eines Bereichs; nur neu, wenn sich am Aufbau etwas geändert hat
    b.mAlt = false; b.mZeit = jetzt; b.mh = Math.max(1, b.ende - b.oben); if (!b.lein) b.lein = document.createElement('canvas');
    maleMaske(b.lein, b.teile.flatMap(zeilenIn), b.oben, b.mh, cw);
    if (!b.bild || b.bild.image.width !== b.lein.width || b.bild.image.height !== b.lein.height || b.gross !== b.lein.width + b.lein.height * 4096) { if (b.bild) b.bild.dispose(); b.bild = new THREE.CanvasTexture(b.lein); b.bild.generateMipmaps = false; b.bild.minFilter = THREE.LinearFilter; b.gross = b.lein.width + b.lein.height * 4096; }
    b.bild.needsUpdate = true;
  }

  // Laden: Modell, Programme, dann eine Probe in ein winziges Bild, ein Netz je Bild, damit das Scrollen nicht stockt
  let kette = Promise.resolve();
  function lade(n) {
    if (!WELTEN[n] || fertig.has(n)) return; const e = { w: null, stand: 'laedt', auf: 0 }; fertig.set(n, e); if (root.dataset.weg === 'website') { WOLKEN.hole(); bloom.warmSky(); }
    kette = kette.then(() => new Promise(warte)).then(() => createWelt(renderer, n, { small, ...WELTEN[n].opt })).then(async w => {
      if (WELTEN[n].nach) await WELTEN[n].nach(w, { ...teile, renderer, small });
      bloom.warmLayer(); await Promise.all([compileAhead(renderer, w.vorn, w.kamera), compileAhead(renderer, w.hinten, w.kamera), bloom.warm()]); firstUse(w.stoffe); firstUse(bloom.materials);
      const rt = new THREE.WebGLRenderTarget(4, 4); w.stelle();
      for (const s of [w.vorn, w.hinten]) for (const m of s.children.slice()) { await new Promise(requestAnimationFrame); const vorher = s.children.map(x => x.visible); s.children.forEach(x => { x.visible = x === m; }); renderer.setRenderTarget(rt); renderer.render(s, w.kamera); renderer.setRenderTarget(null); s.children.forEach((x, i) => { x.visible = vorher[i]; }); }
      rt.dispose(); e.w = w; e.stand = 'da';
    }).catch(f => { e.stand = 'fehlt'; bereiche.forEach(b => b.el.classList.toggle('ohne-welt', b.welt === n || b.el.classList.contains('ohne-welt'))); fehler(f); });   // dann steht dort das Standbild (index.html)
  }

  // Kamera: Auftakt -> hinter dem Text -> Ende des Bereichs. Größen und Orte in Anteilen des Bildes
  function blick(b, k, q, n) {
    const v = k.blicke[b.seite ? 'quer' : 'hoch'] || k.blicke.quer, f = b.feld, h0 = Math.min(f.u - f.o, (f.r - f.l) / k.breite) * (k.fuell || 0.94) / ch, x0 = (f.l + f.r) / cw - 1, y0 = 1 - (f.o + f.u) / ch, erst = { k: 1, x: x0, y: y0, hell: 1, klar: 1, ...v[0] };
    if (reduce) return { ...erst, h: h0 * erst.k };
    const a = sstep(0.05, b.seite ? 0.68 : 0.5, q), m = { x: x0, y: y0, k: 1, hell: 0.5, klar: 0, ...v[1] }, z = { ...m, ...v[2] }, t = n > 1.9 ? sstep(0.7, n - 1.05, q) : 0, aus = {};
    for (const s of ['az', 'el', 'x', 'y', 'hell', 'klar']) aus[s] = mix(mix(erst[s] || 0, m[s] || 0, a), z[s] || 0, t);
    aus.h = h0 * Math.exp(mix(mix(Math.log(erst.k), Math.log(m.k), a), Math.log(z.k), t)); return aus;
  }

  let sparsam = false, suche = 16;   // langsames Gerät: ohne Spiegelbild im Boden, und die Teile suchen weniger weit nach ihren Nachbarn in der Spiegelung (governor in scene.js)
  const erg = { liste: [], erde: false, naht: [-9, -9], breit: NAHT, voll: false, grain: 0, himmel: false, bereit: false };
  function bild(dt, himmel = false) {   // himmel: vor den Abendwolken; auch ein Bereich ohne geladene Welt hat dort seinen Schatten hinter dem Text
    if (neu) messe(); if (!reduce) zeit += dt; const y = scrollY, jetzt = performance.now(); tempo += ((y - y0) / ch / Math.max(dt, 0.004) - tempo) * Math.min(1, dt * 8); y0 = y;
    if (!maus) { zx = Math.sin(zeit * 0.31) * 0.55; zy = 0.25 + Math.sin(zeit * 0.23) * 0.35; } const g = 1 - Math.exp(-dt * 3.2); mx += (zx - mx) * g; my += (zy - my) * g;
    if (griff) griff.beginn(); erg.liste = []; erg.naht = [-9, -9]; erg.himmel = himmel; let deckt = 0, z = 0; const da = []; if (himmel) { WOLKEN.hole(); bloom.warmSky(); WOLKEN.passe(cw, ch); }
    for (const b of reihe) {
      const o = b.oben - y, u = b.ende - y; if (o < ch * 2.4 && u > -ch * 0.6) lade(b.welt); if (u <= 1 || o >= ch - 1) continue; da.push(b);
      if (b.mAlt && jetzt - b.mZeit > 250) maskiere(b, jetzt);
    }
    for (const b of da) {
      const o = b.oben - y, u = b.ende - y, unten = 1 - Math.min(u, ch) / ch, oben = 1 - Math.max(o, 0) / ch; deckt += oben - unten;
      if (o > 1 && z < 2) erg.naht[z++] = oben; if (u < ch - 1 && z < 2 && !da.some(c => Math.abs(c.oben - b.ende) < 2)) erg.naht[z++] = unten;
      const e = fertig.get(b.welt), k = WELTEN[b.welt], gl = 0.5 * ch / b.mh, feld = { w: null, unten, oben, klar: 1, maske: b.bild, a: gl, b: 1 - (0.5 * ch + y - b.oben) / b.mh, da: 0, kopf: [1 - o / ch, ...b.kopfOrt] }; if (erg.liste.length > 1) continue;
      if (!e || !e.w) { erg.liste.push(feld); continue; }   // noch nicht geladen: dort steht ein dunkler Raum, bis die Welt aufblendet
      const w = e.w, n = (b.ende - b.oben) / ch, q = Math.max(0, -o / ch); b.q = b.gesehen && !reduce ? b.q + (q - b.q) * (1 - Math.exp(-dt * 7)) : q; b.gesehen = true; e.auf = Math.min(1, e.auf + (reduce ? 1 : dt / 1.1));
      const s = blick(b, k, b.q, n), zug = reduce ? 0 : o > 0 ? o * ZUG : u < ch ? (u - ch) * ZUG : 0; s.y -= 2 * zug / ch; const g = griff ? griff.schritt(b, dt) : null;
      if (!reduce) { s.az += mx * (k.schwenk || 3.5) - g.x * (k.dreht || 1); s.el = Math.max(1.5, s.el - my * (k.schwenk || 3.5) * 0.45 + g.y); w.raum(-g.x * (k.dreht || 1) * 0.72); }
      if (k.bewege) k.bewege(w, { t: zeit, dt, q: b.q, n, ein: clamp(1 - o / ch), mx, my, maus, tempo: reduce ? 0 : tempo, reduce, blick: s, hoch: !b.seite, griff: g, gelesen: b.marken.length ? b.marken.filter(m => m < -o / ch + 0.66).length / b.marken.length : 0 });
      const auf = sstep(0, 1, e.auf); w.himmel(himmel); if (k.himmel) k.himmel(w, himmel);
      if (w.U.uFeldZ) w.U.uFeldZ.value.w = suche;
      w.U.uHell.value = s.hell * (himmel ? 1 : auf) * (k.hell || 1); w.U.uZeit.value = zeit; w.blick(s, cw / ch); w.licht(mx, my, reduce ? 0 : k.hand === undefined ? 0.4 : k.hand); w.spiegel(e.sp = e.sp === undefined ? +!sparsam : e.sp + (!sparsam - e.sp) * Math.min(1, dt * 2)); w.stelle();
      feld.w = w; feld.klar = s.klar; feld.da = auf; erg.liste.push(feld);
      if (griff) griff.melde({ b, x: (s.x + 1) / 2 * cw, y: (1 - s.y) / 2 * ch, w: s.h * ch * k.breite / 2, h: s.h * ch / 2, klar: s.klar, da: auf, steht: o <= 1 && b.q < 0.03, nah: o > -0.16 * ch, unten: b.feld.u + Math.min(0, o) });
    }
    // die Reihe ist nach Seite sortiert: der obere Bereich zuerst
    if (griff) griff.ende(dt);
    erg.kante = da.length && da[0].oben - y > 1 ? 1 - (da[0].oben - y) / ch : 9;
    erg.bereit = da.every(b => b.bild); erg.erde = !himmel && y < erdeEnde; erg.voll = deckt > 0.999; erg.grain = reduce ? 1 : (zeit * 60 % 61) * 1.7; return erg.liste.length ? erg : null;
  }
  // wer eine Karte der Auswahl ansteuert, bekommt die erste Welt dieser Ansicht schon geladen
  const ERSTE = { chatbot: 'helfer', buero: 'buero', n8n: 'bahn', preise: 'waage', umsehen: 'tresor', website: 'waage' };
  for (const art of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(art, e => { const k = e.target.closest && e.target.closest('[data-weg-wahl]'); if (k && ERSTE[k.dataset.wegWahl]) lade(ERSTE[k.dataset.wegWahl]); }, { passive: true });
  return { messe: spaeter, bild, sparen(stufe) { sparsam = stufe > 4; suche = [16, 16, 14, 12, 10, 8, 7][stufe]; }, vor(s) { for (let i = 0; i < s * 30; i++) bild(1 / 30); }, lade, fertig, griff, get laedt() { for (const e of fertig.values()) if (e.stand === 'laedt') return true; return false; }, get reihe() { return reihe; }, dispose() { fertig.forEach(e => e.w && e.w.dispose()); bereiche.forEach(b => b.bild && b.bild.dispose()); } };
}
