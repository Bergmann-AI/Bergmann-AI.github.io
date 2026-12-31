/* Wie stehen die Arme am Schreibtisch? Spielt die Szene (roboter-buero.js) im Browser einmal durch und schreibt die Haltungen auf; backen.py
   rechnet dafür eigene Schatten (roboter-tisch.bin). Neu laufen lassen, wenn sich der Ablauf am Schreibtisch ändert:
   export NODE_PATH=$(npm root -g); node haltungen.cjs            -> haltungen-tisch.json
   Je Haltung und Arm: Ort und Drehung aller Knochen im Rumpf (der linke Arm steht als rechter da, gespiegelt wird später), dazu Rumpf und Kopf. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const wurzel = path.resolve(__dirname, '../../../..'), ART = { js: 'text/javascript', json: 'application/json', webp: 'image/webp', avif: 'image/avif' };
const seite = `<!doctype html><canvas id="c"></canvas><script type="module">
import * as T from '/assets/3d/three.module.min.js'; import { createWelt } from '/assets/3d/welt.js?v=7'; import { WELTEN } from '/assets/3d/welten-katalog.js?v=7';
const K = WELTEN.buero, r = new T.WebGLRenderer({ canvas: document.getElementById('c') }), W = await createWelt(r, 'buero', { ...K.opt }); await K.nach(W, { renderer: r }); W.blick({ ...K.blicke.quer[0], klar: 1 }, 1.6);
const R = W.robo.R, inv = new T.Matrix4(), m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), aus = [], rund = x => +x.toFixed(4); let t = 0;
const lage = (o, bezug) => { inv.copy(bezug.matrixWorld).invert(); m.multiplyMatrices(inv, o.matrixWorld).decompose(p, q, s); return [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map(rund); };
const schritt = () => { t += 1 / 60; K.bewege(W, { t, dt: 1 / 60, q: 0, n: 2, ein: 1, mx: 0, my: 0, tempo: 0, reduce: false, blick: { x: .36, y: 0 } }); };
for (let i = 0; i < 240; i++) schritt(); W.robo.zeit = 0;
for (let i = 0; i <= W.robo.dauer * 60; i++) { schritt(); if (i % 40) continue; W.vorn.updateMatrixWorld(true); const e = R.innen.matrixWorld.decompose(p, q, s); aus.push({ rumpf: [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map(rund), kopf: lage(R.kopf, R.innen), r: Object.values(R.rechts.N).map(o => lage(o, R.rechts.wurzel)), l: Object.values(R.links.N).map(o => lage(o, R.links.wurzel)) }); }
window.fertig = { knochen: Object.keys(R.rechts.N), haltungen: aus };
</script>`;
const server = http.createServer((a, b) => { const u = decodeURIComponent(a.url.split('?')[0]); if (u === '/') { b.setHeader('content-type', 'text/html; charset=utf-8'); return b.end(seite); } const f = path.join(wurzel, u); if (!f.startsWith(wurzel + path.sep) || !fs.existsSync(f)) { b.statusCode = 404; return b.end(); } b.setHeader('content-type', ART[f.split('.').pop()] || 'application/octet-stream'); fs.createReadStream(f).pipe(b); });
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try { const p = await b.newPage({ viewport: { width: 200, height: 120 } }); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction('window.fertig', null, { timeout: 90000 }); const j = await p.evaluate(() => window.fertig);
    fs.writeFileSync(path.join(__dirname, 'haltungen-tisch.json'), JSON.stringify(j)); console.log(j.haltungen.length, 'Haltungen,', j.knochen.length, 'Knochen'); } catch (e) { console.log('FEHLER', e.message.slice(0, 400)); process.exitCode = 1; }
  await b.close(); server.close();
});
