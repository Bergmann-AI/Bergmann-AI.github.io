/* Nimmt alle Standbilder der Seite aus der 3D-Szene auf: Startbild, Szenen, Leistungen und Vorschaubild.
     NODE_PATH=$(npm root -g) xvfb-run -a node _werkzeuge/standbilder.cjs <ausgabe-ordner> [haus,abend,…]
   Danach:  python3 _werkzeuge/bilder.py <ausgabe-ordner>   (macht daraus die Dateien in assets/img)
   Braucht Node und Playwright. Gerechnet wird auf dem Prozessor, ein Bild dauert etwa 3 bis 7 Sekunden.
   Mit xvfb-run rechnet der Grafiktreiber Mesa. Ohne (SwiftShader) können an Kanten, die man genau von der Seite sieht, einzelne falsche Pünktchen durchscheinen. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , ziel, nur] = process.argv; if (!ziel) { console.error('Aufruf: node standbilder.cjs <ausgabe-ordner> [name,name]'); process.exit(1); }
const WURZEL = path.join(__dirname, '..'), ART = { '.js': 'text/javascript', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };

/* Szene, Stelle im Film (u) oder Name aus drehbuch.js, Zeit (bewegt Wolken, Regen und Amsel) */
const AN = [1, 1, 1, 1, 1, 1, 0, 0];
const SZENEN = [['holz', 1.15, 0], ['schichten', 2.06, 0], ['ziegel', 3.4, 0], ['sonne', 4.6, 1.2], ['amsel', 5.6, 2], ['abend', 6.5, 2], ['haus', 7.2, 2],
  ['detail-a', 'A', 1], ['detail-m', 'M', 1], ['detail-s', 'S', 3], ['detail-e', 'E', 1], ['detail-l', 'L', 1], ['sturm', 'STURM', 3], ['anfrage', 'ABEND', 2]];
/* Der Schriftzug liegt in acht Seitenverhältnissen vor: So deckt er sich genau mit dem 3D-Bild */
const START = [['start-w', 2700, 1000, 0, 1.5], ['start-v', 1920, 1044, 0], ['start-a', 1440, 900, 0], ['start-b', 1250, 1000, 0], ['start-c', 820, 1000, 0], ['start-t', 820, 1172, 1], ['start-d', 600, 1200, 1], ['start-e', 588, 1400, 1]];
let auftrag = [...START.map(([n, w, h, hoch, d = 2]) => ({ n, w, h, d, hoch, u: 0, zeit: 0 })), { n: 'vorschau', w: 1200, h: 630, d: 2, hoch: 0, u: 0, zeit: 0 },
  ...SZENEN.map(([n, u, zeit]) => ({ n, w: 1280, h: 720, d: 3, hoch: 0, u, zeit })), ...SZENEN.map(([n, u, zeit]) => ({ n: n + '-hoch', w: 390, h: 844, d: 4.5, hoch: 1, u, zeit }))];
if (nur) { const N = nur.split(','); auftrag = auftrag.filter(a => N.includes(a.n) || N.includes(a.n.replace(/-hoch$/, ''))); }

const SEITE = `<!doctype html><meta charset=utf-8><canvas id=c></canvas><script type=module>
import { baue } from './assets/js/szene.js'; import { drehbuch, DETAIL, STURM, ABEND } from './assets/js/drehbuch.js';
const hoch = location.search === '?hoch', c = document.getElementById('c');
try { const s = await baue(c, { hoch, sparsam: false, pfad: 'assets/3d/' });
  window.bild = async a => { s.groesse(a.w, a.h, a.d); let z; if (typeof a.u === 'number') z = drehbuch(hoch, s.lage)(a.u); else { const q = { STURM, ABEND, ...DETAIL }[a.u]; z = { ...q, kam: q[hoch ? 'hoch' : 'quer'], an: a.u === 'ABEND' ? ${JSON.stringify(AN)} : q.an }; }
    s.zeichne({ ...z, scharf: 1 }, a.zeit); const b = await new Promise(r => c.toBlob(r, 'image/png')), x = new Uint8Array(await b.arrayBuffer()); let t = ''; for (let i = 0; i < x.length; i += 32768) t += String.fromCharCode.apply(null, x.subarray(i, i + 32768)); return btoa(t); };
  window.bereit = 1; } catch (e) { window.bereit = String(e.stack || e); }
</script>`;

(async () => {
  fs.mkdirSync(ziel, { recursive: true });
  const server = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { a.writeHead(200, { 'content-type': 'text/html' }); return a.end(SEITE); }
    const f = path.join(WURZEL, path.normalize(u)); fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : d); }); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const mesa = process.platform === 'linux' && !!process.env.DISPLAY, browser = await chromium.launch(mesa ? { headless: false, env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe' }, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl', '--disable-gpu-sandbox', '--ignore-gpu-blocklist'] }
    : { args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const hoch of [0, 1]) {
    const teil = auftrag.filter(a => a.hoch === hoch); if (!teil.length) continue;
    const s = await browser.newPage({ viewport: hoch ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
    await s.goto(`http://127.0.0.1:${server.address().port}/${hoch ? '?hoch' : ''}`); await s.waitForFunction('window.bereit', null, { timeout: 120000 });
    const f = await s.evaluate('window.bereit'); if (f !== 1) throw new Error(f);
    for (const a of teil) { const t = Date.now(); fs.writeFileSync(path.join(ziel, a.n + '.png'), Buffer.from(await s.evaluate(x => window.bild(x), a), 'base64')); console.log(a.n, a.w * a.d + 'x' + a.h * a.d, Date.now() - t + ' ms'); }
    await s.close();
  }
  await browser.close(); server.close();
})().catch(e => { console.error('ABBRUCH', e.message); process.exit(1); });
