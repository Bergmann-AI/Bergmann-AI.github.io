/* Eine 3D-Welt laden und zeichnen. Das Modell (welten/<name>.bin + .json) kommt aus welten/bau/: zwei Netze, „vorn“ (die Figur, scharf)
   und „hinten“ (der Raum dahinter, unscharf wie bei einer Filmkamera). Jedes Netz ist ein Zeichenaufruf, bewegliche Teile bewegt der
   Shader über Knochen. Steht die Figur auf einer glänzenden Fläche, wird sie ein zweites Mal gespiegelt in die unscharfe Ebene gezeichnet. */
import * as THREE from './three.module.min.js';
import { spiegelbild, holeZimmer, spuren, minus, lang } from './filmlicht.js?v=8';
import { weltStoff, himmelsBoden } from './welt-material.js?v=8';
import { decode } from './gpu-upload.js?v=8';

const luft = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
let t0 = 0; export const pause = async () => { if (performance.now() - t0 > 4) { await luft(); t0 = performance.now(); } };   // in kleinen Happen, damit das Scrollen nicht stockt
let spurBild = null, zimmerBild = null, holzBild = null;   // die Gebrauchsspuren, das Raumfoto zum Spiegeln und das eingescannte Nussholz teilen sich alle Welten
const holeHolz = () => holzBild || (holzBild = decode(new URL('./welten/holz.webp?v=8', import.meta.url).href).then(b => { const t = new THREE.Texture(b); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }).catch(e => { holzBild = null; throw e; }));
/* Ansicht „Website“: die lila Abendwolken des Inhabers, klein, zum Spiegeln (das Bild selbst liegt scharf im HTML hinter der Leinwand).
   passe() rechnet um, welche Stelle des Bildes wo im Fenster steht (object-fit: cover, mit dem langsamen Zug aus dem CSS) */
export const WOLKEN = (() => {
  const t = new THREE.DataTexture(new Uint8Array([140, 95, 130, 255]), 1, 1); t.needsUpdate = true; const w = { tex: { value: t }, pass: { value: new THREE.Vector4(.5, .5, .5, .5) }, hoch: null, da: null,
    hole() { const hoch = matchMedia('(max-aspect-ratio: 7/10)').matches; if (w.hoch === hoch) return w.da; w.hoch = hoch; return w.da = decode(new URL(`./welten/wolken-${hoch ? 'hoch' : 'quer'}.webp?v=8`, import.meta.url).href).then(b => { const n = new THREE.Texture(b); n.colorSpace = THREE.NoColorSpace; n.flipY = false; n.wrapS = n.wrapT = THREE.MirroredRepeatWrapping; n.generateMipmaps = true; n.minFilter = THREE.LinearMipmapLinearFilter; n.needsUpdate = true; w.tex.value.dispose(); w.tex.value = n; }).catch(() => {}); },
    passe(b, h) { const a = w.hoch ? 941 / 1672 : 1672 / 941, f = b / h, x = f > a ? 1 : f / a, y = f > a ? a / f : 1; w.pass.value.set(x / 2, -y / 2, .5, .5); } };   // die Zeilen liegen von oben nach unten im Speicher
  return w;
})();
const D2R = Math.PI / 180;
/* Räumliche und mehrschichtige Bilder liegen in einem flachen Bild nebeneinander (so sind sie klein); hier legt die Grafikkarte sie um.
   plan: [{ ziel, kern: Shaderzeile, lagen: [[x, y, Schicht], …] }] */
function umlegen(renderer, roh, plan) {
  const t = new THREE.Texture(roh), g = new THREE.PlaneGeometry(2, 2), sz = new THREE.Scene(), cam = new THREE.Camera(), vorher = renderer.getRenderTarget(); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  for (const { ziel, kern, lagen } of plan) {
    const U = { t: { value: t }, o: { value: new THREE.Vector2() } }, q = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; uniform sampler2D t; uniform vec2 o; out vec4 aus; vec4 l(int x,int y){ return texelFetch(t,ivec2(o+gl_FragCoord.xy)+ivec2(x,y),0); } void main(){ aus=${kern}; }` }));
    q.frustumCulled = false; sz.add(q); for (const [x, y, i] of lagen) { U.o.value.set(x, y); renderer.setRenderTarget(ziel, i); renderer.render(sz, cam); } sz.remove(q); q.material.dispose();
  }
  renderer.setRenderTarget(vorher); t.dispose(); roh.close(); g.dispose(); return plan.map(p => p.ziel);
}
const speicher = (rt, format, fein) => { const x = rt.texture; x.format = format; x.type = THREE.UnsignedByteType; x.colorSpace = THREE.NoColorSpace; x.magFilter = THREE.LinearFilter; x.minFilter = fein ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; x.generateMipmaps = !!fein; if (fein) x.anisotropy = fein; return rt; };
/* Das Abstandsfeld (welten/bau/welt.py, feld): ein räumliches Bild der Figur, damit Metall und Lack ihre Nachbarteile spiegeln: Abstände (ein Wert) und Farben in halber Auflösung */
const schichte = (renderer, roh, { n, bild: [sp, unten, s2] }) => umlegen(renderer, roh, [[n, sp, 0, THREE.RedFormat], [n.map(x => x / 2), s2, unten, THREE.RGBAFormat]].map(([m, je, y0, format]) => (
  { ziel: speicher(new THREE.WebGL3DRenderTarget(...m, { depthBuffer: false }), format), kern: 'vec4(l(0,0).rgb,1.)', lagen: Array.from({ length: m[2] }, (_, i) => [i % je * m[0], y0 + Math.floor(i / je) * m[1], i]) })));
/* Das Lichtbild (welt.py, karte): feine Schatten auf einer großen Fläche; vier Lichtgruppen untereinander, dann die Enge */
const lichtbild = (renderer, roh, [b, h]) => umlegen(renderer, roh, [[THREE.RGBAFormat, `vec4(${[0, 1, 2, 3].map(i => `l(0,${i * h}).r`).join()})`], [THREE.RedFormat, `l(0,${4 * h})`]].map(([format, kern]) => (
  { ziel: speicher(new THREE.WebGLRenderTarget(b, h, { depthBuffer: false }), format, 4), kern, lagen: [[0, 0, 0]] })));

export async function ladeModell(name) {
  const url = n => new URL(`./welten/${n}?v=8`, import.meta.url).href, ok = r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r; };
  const infoDa = fetch(url(name + '.json')).then(ok).then(r => r.json()), feldDa = infoDa.then(i => i.feld ? decode(url(name + '-feld.webp')) : null); const lichtDa = infoDa.then(i => i.karte ? decode(url(name + '-licht.webp')) : null); feldDa.catch(() => {}); lichtDa.catch(() => {});
  const [info, bin] = await Promise.all([infoDa, fetch(url(name + '.bin')).then(ok).then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
  const B = new Uint8Array(bin), netze = {}; let o = 0;
  for (const g of info.gruppen) {
    const n = g.n, P = new Uint16Array(n * 4), N = new Int16Array(n * 2), E = new Uint8Array(n * 4), V = new Uint8Array(n * 4), R = new Uint8Array(n * 4), G = new Uint16Array(n * 2), ix = n > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i);
    const zwei = (z, b, k, f = 0) => { for (let i = 0, x = 0; i < n; i++) { x = (x + (B[o + i] | B[o + n + i] << 8)) & 65535; z[i * b + k] = f ? (x << 16 >> 16) * f : x; } o += n * 2; return pause(); };   // Unterschiede zum vorigen Wert; erst alle unteren, dann alle oberen Bytes
    const eins = (z, k, summe = true) => { for (let i = 0, x = 0; i < n; i++) { x = summe ? (x + B[o + i]) & 255 : B[o + i]; z[i * 4 + k] = x; } o += n; return pause(); };
    for (let k = 0; k < 3; k++) await zwei(P, 4, k);
    for (let k = 0; k < 2; k++) await zwei(N, 2, k, 16);
    for (let k = 0; k < 4; k++) await eins(E, k, k === 0 || k === 2);
    for (let k = 0; k < 4; k++) await eins(V, k);
    for (let k = 0; k < 4; k++) await eins(R, k);
    for (let k = 0; k < 2; k++) await zwei(G, 2, k);
    for (let i = 0, h = 0; i < g.i; i++) { const x = h - (B[o + i] | B[o + g.i + i] << 8 | B[o + 2 * g.i + i] << 16); ix[i] = x; if (x + 1 > h) h = x + 1; if (i % 60000 === 59999) await pause(); } o += g.i * 3;
    const b = new THREE.BufferGeometry(); for (const [k, x, l, norm] of [['aP', P, 4, true], ['aN', N, 2, true], ['aE', E, 4, false], ['aV', V, 4, true], ['aB', R, 4, true], ['aG', G, 2, false]]) b.setAttribute(k, new THREE.BufferAttribute(x, l, norm));
    b.setIndex(new THREE.BufferAttribute(ix, 1)); netze[g.name] = { b, g };
  }
  return { info, netze, feld: await feldDa, licht: await lichtDa };
}

/* wandab: Was hinter dieser Tiefe (z) steht, ist Rückwand und geht beim Drehen der Figur ein Stück mit (raum) */
export async function createWelt(renderer, name, { small = false, eigen, kapseln, mitte = [0, .5, 0], ziel = mitte, hoehe = 1, holz, spur, belichtung, spiegeltiefe, umgebung, wand, wandab = -99, pool, werte = {}, leucht = [1, .72, .42], himmel = {}, dreht = [], raumlicht = .045, maserung = false, schliff = 0, sonne, vorab = false, ...rest } = {}) {
  const opt = { mitte, ziel, hoehe, ...rest };
  const holzDa = maserung ? holeHolz() : null; if (holzDa) holzDa.catch(() => {});
  const { info, netze, feld: feldRoh, licht: lichtRoh } = await ladeModell(name); if (!spurBild) spurBild = await spuren(pause); if (!zimmerBild) zimmerBild = await holeZimmer(renderer);
  const kante = 256, raum = info.lampen.reduce((s, l) => s + lang(minus(l.o, mitte)), 0) / info.lampen.length, env = spiegelbild(renderer, kante, info.lampen, mitte, umgebung);
  const v3 = a => new THREE.Vector3(...a), U = { uGr: { value: info.farben.map(v3) }, uTon: { value: v3(info.rueckton) }, uUmg: { value: v3(info.himmel) }, uEnv: { value: env.texture }, uStufe: { value: new THREE.Vector3(env.weich0, env.stufen - 1, 0) }, uSpur: { value: spurBild }, uZimmer: { value: zimmerBild }, uZimmerHell: { value: raumlicht },
    uLeucht: { value: v3(leucht) }, uHandF: { value: v3([1, .96, .90]) }, uHand: { value: new THREE.Vector4(0, 1, 2, 0) }, uPool: { value: new THREE.Vector4(...(pool || [0, 0, 9, 10])) }, uWand: { value: new THREE.Vector4(...(wand || [0, 1, 99, 99])) }, uRaum: { value: new THREE.Vector4(ziel[0], ziel[2], wandab, 0) }, uHell: { value: 1 }, uZeit: { value: 0 }, uKlar: { value: 1 }, uGrund: { value: info.boden || 0 },
    uHimmel: { value: 0 }, uWolken: WOLKEN.tex, uPass: WOLKEN.pass, uLinie: { value: 0 }, uGlanz: { value: .66 }, uRund: { value: new THREE.Vector4(...(himmel.rund || [0, 0, .25, 1.5])) } };
  for (const k in werte) U[k] = { value: werte[k] };
  const feld = info.feld, feldBild = feld && schichte(renderer, feldRoh, feld); if (feld) Object.assign(U, { uFeld: { value: feldBild[0].texture }, uFarbe: { value: feldBild[1].texture }, uFeldA: { value: v3(feld.lo) }, uFeldM: { value: v3(feld.n.map(n => 1 / (n * feld.z))) }, uFeldZ: { value: new THREE.Vector4(feld.z, feld.z * 8, feld.top, 16) } });
  const karte = info.karte, licht2 = karte && lichtbild(renderer, lichtRoh, karte.n); if (karte) Object.assign(U, { uKarte: { value: licht2[0].texture }, uKarteAo: { value: licht2[1].texture }, uKarteM: { value: new THREE.Vector4(karte.x[0], karte.z[0], 1 / (karte.x[1] - karte.x[0]), 1 / (karte.z[1] - karte.z[0])) }, uKarteY: { value: new THREE.Vector2(...karte.y) } });
  if (maserung) U.uHolz = { value: await holzDa };
  if (kapseln) Object.assign(U, { uKaA: { value: Array.from({ length: kapseln }, () => new THREE.Vector4()) }, uKaB: { value: Array.from({ length: kapseln }, () => new THREE.Vector3()) }, uKaN: { value: 0 } });
  const kamera = new THREE.PerspectiveCamera(26, 1, .05, 60), vorn = new THREE.Scene(), hinten = new THREE.Scene(), gelenke = new THREE.Group(), kn = {}, liste = [];
  for (const k of info.knoten) { const o = new THREE.Group(); o.position.fromArray(k.p); if (k.q) o.quaternion.fromArray(k.q); (k.e < 0 ? gelenke : liste[k.e]).add(o); liste.push(o); kn[k.n] = o; }
  // von der jetzigen Lage jedes Teils zurück in die Ruhestellung: Dort steht das Abstandsfeld. Was sich ständig dreht oder herumrollt (dreht), sucht seine Nachbarn dort, wo es gerade ist: Es rechnet mit der Lage des Teils, an dem es hängt
  const ruhe = feld ? info.knoten.map(k => ({ e: dreht.some(f => k.n.startsWith(f)) ? k.e : -2, R: new THREE.Matrix4().compose(new THREE.Vector3(...k.r.slice(0, 3)), new THREE.Quaternion(...k.r.slice(3)), new THREE.Vector3(1, 1, 1)), q: new THREE.Vector4(0, 0, 0, 1), t: new THREE.Vector4() })) : [], M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion();
  const zurueck = () => { for (let i = 0; i < ruhe.length; i++) { const r = ruhe[i]; if (r.e === -1) continue; if (r.e >= 0) { r.q.copy(ruhe[r.e].q); r.t.copy(ruhe[r.e].t); continue; } M4.copy(liste[i].matrixWorld).invert().premultiply(r.R); Q4.setFromRotationMatrix(M4); r.q.set(Q4.x, Q4.y, Q4.z, Q4.w); r.t.set(M4.elements[12], M4.elements[13], M4.elements[14], 0); } };
  const ort = new THREE.Vector3(), ort2 = new THREE.Vector3(), unten = new THREE.Vector3(), stoffe = [];
  const netz = (g, szene, spiegel, tiefe = false) => {
    const { b, g: i } = netze[g], N = { uLo: { value: v3(i.lo) }, uG: { value: v3(i.g) }, uBs: { value: new THREE.Vector4(...i.bs) }, uKn: { value: i.kn.map(k => liste[k].matrixWorld) }, uSpiegel: { value: spiegel ? 1 : 0 }, uHinten: { value: g === 'hinten' ? 1 : 0 }, uKam: { value: spiegel ? unten : ort } };
    const scharf = feld && g === 'vorn' && !spiegel; if (scharf) Object.assign(N, { uRq: { value: i.kn.map(k => ruhe[k].q) }, uRt: { value: i.kn.map(k => ruhe[k].t) } });
    const s = weltStoff(info, U, N, i.kn.length, { eigen, kapseln, mitte, raum, feld: scharf, karte: karte && g === 'vorn' && !spiegel, maserung, schliff, sonne, holz, spur, belichtung, spiegeltiefe, werte, namen: i.kn.map(k => info.knoten[k].n), alle: info.knoten.map(k => k.n), tiefe, matt: g !== 'vorn' || spiegel }), m = new THREE.Mesh(b, s); m.frustumCulled = false; if (spiegel) m.scale.y = -1; m.updateMatrix(); m.matrixAutoUpdate = false; szene.add(m); stoffe.push(s); return m;
  };
  if (netze.vorn) { if (vorab) netz('vorn', vorn, false, true).renderOrder = -1; netz('vorn', vorn, false); }   // vorab: zuerst nur die Tiefe, dann rechnet der teure Teil jeden Bildpunkt einmal und Verdecktes gar nicht; lohnt sich bei Figuren mit viel hintereinander
  if (netze.hinten) netz('hinten', hinten, false).renderOrder = 1;
  let spiegelFigur = null; if (info.boden !== null) for (const g of Object.keys(netze)) { const m = netz(g, hinten, true); if (g === 'vorn') spiegelFigur = m; }
  const Z = v3(ziel), licht = [info.farben, (himmel.farben || [[1.0, .91, .82], [1.70, 1.0, .64], [.74, .74, 1.42], [.92, .84, .98]])].map(l => l.map(v3)), um = [v3(info.himmel), v3(himmel.um || [.060, .040, .062])]; let spiegelBoden = null;
  return {
    name, info, opt, kn, U, vorn, hinten, kamera, stoffe, ziel: Z, hoehe,
    spiegel(k) { const m = spiegelFigur; if (m) { m.visible = k > .01; m.material.uniforms.uSpiegel.value = Math.max(.01, k); } },   // Stärke des Spiegelbilds der Figur im Boden; 0 spart fast die Hälfte der Punkte (langsame Geräte), der Hintergrund spiegelt sich weiter
    /* az, el: Blickrichtung in Grad; h: Höhe der Figur im Bild (Anteil), x, y: wohin ihre Mitte rückt (-1..1) */
    blick({ az = 0, el = 8, h = .7, x = 0, y = 0, fov = 26, rolle = 0 }, aspekt) {
      const a = az * D2R, e = el * D2R, d = hoehe / (h * 2 * Math.tan(fov * D2R / 2)); kamera.fov = fov; kamera.aspect = aspekt; kamera.updateProjectionMatrix(); kamera.projectionMatrix.elements[8] = -x; kamera.projectionMatrix.elements[9] = -y; kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
      kamera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(Z); kamera.lookAt(Z); if (rolle) kamera.rotateZ(rolle * D2R); kamera.updateMatrixWorld(); kamera.matrixWorldInverse.copy(kamera.matrixWorld).invert();
      ort.copy(kamera.position); unten.copy(ort); unten.y = 2 * U.uGrund.value - ort.y; U.uLinie.value = Math.tan(e) / Math.tan(fov * D2R / 2) + y;
    },
    // vor den Abendwolken statt im Raum: anderes Licht, der Boden wird zum Spiegel des Himmels
    himmel(an) {
      if ((U.uHimmel.value > 0) === an) return; U.uHimmel.value = an ? himmel.stark || .9 : 0; licht[+an].forEach((f, i) => U.uGr.value[i].copy(f)); U.uUmg.value.copy(um[+an]);
      if (info.boden !== null) { if (!spiegelBoden) hinten.add(spiegelBoden = himmelsBoden(U)); spiegelBoden.visible = an; }
    },
    // das Handlicht: eine kleine Lampe vor der Figur, dort wo die Maus steht
    licht(mx, my, k) { const a = kamera.aspect, t = Math.tan(kamera.fov * D2R / 2), p = kamera.projectionMatrix.elements, d = ort.distanceTo(Z) - hoehe * 0.55; ort2.set((mx + p[8]) * a * t * d, (my + p[9]) * t * d, -d).applyMatrix4(kamera.matrixWorld); U.uHand.value.set(ort2.x, ort2.y, ort2.z, k * hoehe * hoehe); },
    // so weit geht ein Klick (px, py: -1..1) an einem Punkt eines Teils vorbei, in Metern
    daneben(k, p, px, py) { ort2.set(...p).applyMatrix4(kn[k].matrixWorld).applyMatrix4(kamera.matrixWorldInverse); const z = -ort2.z * Math.tan(kamera.fov * D2R / 2), e = kamera.projectionMatrix.elements; return Math.hypot((px + e[8]) * kamera.aspect * z - ort2.x, (py + e[9]) * z - ort2.y); },
    raum(grad) { U.uRaum.value.w = grad * D2R; },
    stelle() { gelenke.updateMatrixWorld(true); zurueck(); },
    dispose() { env.dispose(); if (feld) feldBild.forEach(t => t.dispose()); if (karte) licht2.forEach(t => t.dispose()); for (const k in netze) netze[k].b.dispose(); stoffe.forEach(s => s.dispose()); }
  };
}
