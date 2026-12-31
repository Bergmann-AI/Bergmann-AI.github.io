/* Der Roboter hinter der Auswahl „Was führt Sie zu mir?“ (Wunsch des Inhabers, 27.12.2026; seit dem 29.12.2026 wie im
   Kinofilm: weißer Lack, an den Gelenken dunkles Metall, Stahl und Kabel, keine blauen Teile).
   Er kommt vor der Erde hoch, hebt den Kopf, schlägt einmal gegen die Scheibe und öffnet die Hand. Danach
   folgen Blick, Kopf, Hand und Zeigefinger der Maus; tippe() lässt den Finger die Scheibe berühren.

   Eigenes Modell: Kopf- und Körperform aus dem Grundmodell von MakeHuman (CC0), alles Mechanische selbst
   konstruiert (Bauskript und Quellen: assets/3d/roboter/README.md). roboter.bin enthält zwei Netze (Körper, Arm):
   Punkte 16 Bit, Normalen 12 Bit, Material und Knochen je Punkt und das vorausberechnete Filmlicht, gzip; roboter.json die
   Drehpunkte. Material und Licht: roboter-material.js. Drei Zeichenaufrufe für den ganzen Roboter: Körper und zwei Arme.
   Maße in Metern. Der Roboter schaut nach +z zur Kamera; „rechts“ ist seine rechte Seite (vom Besucher aus links).
   Die Farben werden wie in scene.js als fertige Anzeigewerte geschrieben. */
import * as THREE from './three.module.min.js';
import { studio, stoff, GRUPPEN, HIMMEL } from './roboter-material.js?v=7';

const { MathUtils: M, Vector3, Quaternion, Matrix4, Euler } = THREE;
const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

/* ---------- Fingerhaltungen: Beugung in Grad je Gelenk. Daumen d: Richtung von Mittelhand, Grund- und Endglied und wohin
   seine Innenseite zeigt, in Hand-Koordinaten (x zum Daumen, y zu den Fingern, z = Handfläche nach außen) ---------- */
export const HALTUNG = {
  offen: { 2: [5, 9, 6], 3: [3, 8, 6], 4: [6, 10, 7], 5: [9, 13, 9], d: [[0.74, 0.60, 0.30], [0.52, 0.84, 0.16], [0.38, 0.92, 0.06], [-0.35, 0.10, 0.93]], spreiz: 1 },
  zeigen: { 2: [9, 13, 9], 3: [74, 92, 50], 4: [79, 94, 50], 5: [82, 92, 48], d: [[0.30, 0.66, 0.69], [-0.28, 0.70, 0.66], [-0.78, 0.46, 0.42], [-0.62, 0.10, -0.78]], spreiz: 0.12 },
  faust: { 2: [80, 96, 58], 3: [82, 98, 58], 4: [84, 98, 58], 5: [86, 96, 56], d: [[0.30, 0.60, 0.74], [-0.36, 0.60, 0.71], [-0.85, 0.34, 0.40], [-0.60, 0.05, -0.80]], spreiz: 0 },
  ruhe: { 2: [20, 26, 14], 3: [26, 32, 16], 4: [30, 36, 18], 5: [34, 38, 20], d: [[0.60, 0.66, 0.45], [0.26, 0.90, 0.34], [0.10, 0.96, 0.26], [-0.62, 0.05, 0.60]], spreiz: 0.45 }
};
const FINGER = [1, 2, 3, 4, 5];
export function mische(liste) {   // [[haltung, gewicht], …]
  const r = { spreiz: 0, d: [0, 1, 2, 3].map(() => [0, 0, 0]) }; let s = 0;
  for (const [, g] of liste) s += g;
  for (const i of [2, 3, 4, 5]) r[i] = [0, 0, 0];
  for (const [h, g] of liste) {
    const w = g / s, H = HALTUNG[h]; r.spreiz += H.spreiz * w;
    for (let k = 0; k < 3; k++) { for (const i of [2, 3, 4, 5]) r[i][k] += H[i][k] * w; for (let n = 0; n < 4; n++) r.d[n][k] += H.d[n][k] * w; }
  }
  return r;
}

/* ---------- Laden: gzip im Browser entpackt, dann in kleinen Happen gelesen, damit das Scrollen nicht stockt ---------- */
const luft = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
let t0 = 0; const pause = async () => { if (performance.now() - t0 > 4) { await luft(); t0 = performance.now(); } };
let modell = null, buehne = null;
export const holeModell = () => modell || (modell = ladeModell());   // der Roboter bei der Auswahl und der am Schreibtisch (roboter-buero.js) teilen sich Netz und Spiegelbild
export const holeStudio = (renderer, small) => buehne || (buehne = studio(renderer, small ? 256 : 512, pause));
// nur die Dateien: scene.js holt sie schon, während die Erde noch in den Grafikspeicher wandert
let daten = null;
// Nummer erhöhen, wenn das Modell neu gebaut wird (auch in scene.js): sonst mischt der Browser-Speicher alt und neu
const hole = n => fetch(new URL(`./roboter/${n}?v=7`, import.meta.url).href).then(r => { if (!r.ok) throw new Error('Roboter ' + r.status); return r; });
const holeBin = n => hole(n).then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
export const holeDaten = () => daten || (daten = Promise.all([hole('roboter.json').then(r => r.json()), holeBin('roboter.bin')]));
/* Am Schreibtisch hängen die Arme anders als bei der Auswahl. Dafür haben sie eigene Schatten (bau/tisch.py), die Datei lädt erst mit dem Bereich Büro. Ergebnis: dieselben Netze, nur mit anderem Licht */
export async function holeTischlicht() {
  const [{ netze: { arm } }, bin] = await Promise.all([holeModell(), holeBin('roboter-tisch.bin')]), B = new Uint8Array(bin), n = arm.info.n, aus = {}, summe = (ziel, breit, k, o) => { for (let i = 0, x = 0; i < n; i++) { x = (x + B[o + i]) & 255; ziel[i * breit + k] = x; } return pause(); }; if (B.length !== n * 9) throw new Error('Schreibtisch-Licht passt nicht zum Modell');
  const e = arm.g.r.attributes.aE.array.slice(), aE = new THREE.BufferAttribute(e, 4); await summe(e, 4, 0, 8 * n); for (let i = 0; i < n; i++) e[i * 4 + 3] = e[i * 4];   // freier Himmel, sonst je einer für offen und zeigend
  for (const [s, ab] of [['r', 0], ['l', 4]]) {
    const alt = arm.g[s], g = new THREE.BufferGeometry(), l = new Int8Array(n * 4), eigen = { aE }; eigen.aL0 = eigen.aL1 = new THREE.BufferAttribute(l, 4, true);
    for (let k = 0; k < 4; k++) await summe(l, 4, k, (ab + k) * n);
    for (const [k, w] of Object.entries(alt.attributes)) g.setAttribute(k, eigen[k] || w); g.setIndex(alt.index); aus[s] = g;
  }
  return aus;
}
async function ladeModell() {
  const [info, bin] = await holeDaten();
  const B = new Uint8Array(bin), netze = {}; let o = 0;
  for (const t of info.gruppen) {
    const n = t.n, pos = new Uint16Array(n * 4), nor = new Int16Array(n * 2), ex = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), rest = new Uint8Array(n * t.b), ix = new Uint32Array(t.i);
    const licht = Array.from({ length: t.l / 4 }, () => new Int8Array(n * 4));
    // Unterschiede zum vorigen Wert aufsummieren; 16 Bit liegen als erst alle unteren, dann alle oberen Bytes
    const zwei = (ziel, breit, k, f = 1) => { for (let i = 0, x = 0; i < n; i++) { x = (x + (B[o + i] | B[o + n + i] << 8)) & 65535; ziel[i * breit + k] = f === 1 ? x : (x << 16 >> 16) * f; } o += n * 2; return pause(); };
    const eins = (ziel, breit, k, summe = true) => { for (let i = 0, x = 0; i < n; i++) { x = summe ? (x + B[o + i]) & 255 : B[o + i]; ziel[i * breit + k] = x; } o += n; return pause(); };
    for (let k = 0; k < 3; k++) await zwei(pos, 4, k);
    for (let k = 0; k < 2; k++) await zwei(nor, 2, k, 16);
    for (let k = 0; k < 4; k++) await eins(ex, 4, k, k !== 1);
    for (let k = 0; k < 2; k++) await zwei(uv, 2, k);
    for (let k = 0; k < t.l; k++) await eins(licht[k >> 2], 4, k & 3);
    for (let k = 0; k < t.b; k++) await eins(rest, t.b, k);
    for (let i = 0; i < n; i++) pos[i * 4 + 3] = 257 * (t.b > 1 ? ex[i * 4] : rest[i]);   // wie eng es am Punkt ist, fährt im vierten Platz mit
    for (let i = 0, h = 0; i < t.i; i++) { const x = h - (B[o + i] | B[o + t.i + i] << 8); ix[i] = x; if (x + 1 > h) h = x + 1; } o += t.i * 2; await pause();
    const teile = { aP: new THREE.BufferAttribute(pos, 4, true), aN: new THREE.BufferAttribute(nor, 2, true), aE: new THREE.BufferAttribute(ex, 4), aG: new THREE.BufferAttribute(uv, 2) }, index = new THREE.BufferAttribute(ix, 1);
    if (t.b > 1) teile.aB = new THREE.BufferAttribute(rest, t.b, true);
    const netz = l => { const g = new THREE.BufferGeometry(); for (const k in teile) g.setAttribute(k, teile[k]); l.forEach((x, i) => g.setAttribute('aL' + i, new THREE.BufferAttribute(x, 4, true))); g.setIndex(index); return g; };
    // der linke Arm teilt sich alles mit dem rechten, nur sein Licht ist ein eigenes
    netze[t.name] = { g: t.name === 'arm' ? { r: netz(licht.slice(0, 2)), l: netz(licht.slice(2)) } : netz(licht), lo: new THREE.Vector3(...t.lo), mass: new THREE.Vector3(...t.g), knochen: t.knochen, info: t };
  }
  return { info, kn: info.knoten, netze };
}

/* ---------- Arm: Schulter, Ellbogen, Hand mit Fingern. Der linke ist derselbe, gespiegelt (scale.x = -1). ---------- */
function baueArm(kn) {
  const N = {}; const wurzel = new THREE.Group();
  const knoten = (name, eltern) => { const o = new THREE.Group(), k = kn[name]; o.position.fromArray(k.p); if (k.q) o.quaternion.fromArray(k.q); eltern.add(o); N[name] = o; return o; };
  ['oberarm', 'ellbogen', 'unterarm', 'hand'].forEach(n => knoten(n, wurzel));
  for (const i of FINGER) { let e = N.hand; for (let k = 1; kn[`f${i}${k}`]; k++) e = knoten(`f${i}${k}`, e); }
  const S = v3(), d = v3(), E = v3(), p = v3(), x = v3(), y = v3(), z = v3(), R = new Matrix4(), hz = v3();
  let beuge = 0; const e = new Euler(), D3 = [0, 1, 2].map(() => new Quaternion());
  function finger(h) {
    for (const i of [2, 3, 4, 5]) {
      N[`f${i}1`].quaternion.setFromEuler(e.set(h[i][0] * D2R, 0, kn[`f${i}1`].spreiz * h.spreiz, 'ZXY'));
      N[`f${i}2`].quaternion.setFromEuler(e.set(h[i][1] * D2R, 0, 0)); N[`f${i}3`].quaternion.setFromEuler(e.set(h[i][2] * D2R, 0, 0));
    }
    // Daumen: drei Glieder, jedes schaut in seine Richtung
    hz.fromArray(h.d[3]);
    for (let k = 0; k < 3; k++) { y.fromArray(h.d[k]).normalize(); z.copy(hz).addScaledVector(y, -hz.dot(y)).normalize(); x.crossVectors(y, z); D3[k].setFromRotationMatrix(R.makeBasis(x, y, z)); }
    N.f11.quaternion.copy(D3[0]); N.f12.quaternion.copy(D3[0]).invert().multiply(D3[1]); N.f13.quaternion.copy(D3[1]).invert().multiply(D3[2]);
  }
  // Spitze des Zeigefingers in Hand-Koordinaten
  const m = new Matrix4(), m2 = new Matrix4(), eins = v3(1, 1, 1);
  function spitze(ziel) {
    m.identity();
    for (const n of ['f21', 'f22', 'f23']) m.multiply(m2.compose(N[n].position, N[n].quaternion, eins));
    return ziel.set(0, kn.f23.spitze * 0.93, 0.0035).applyMatrix4(m);
  }
  /* Zwei-Knochen-Rechnung: Handgelenk W und Handlage Q sind vorgegeben, der Ellbogen sucht seinen Platz (Pol). */
  const L1 = kn.oberarm.l, L2 = kn.unterarm.l, S0 = v3().fromArray(kn.oberarm.p);
  function lage(o, von, nach, flaeche) {   // y entlang des Knochens, z zur Beugeseite
    y.copy(nach).sub(von).normalize(); z.copy(flaeche).addScaledVector(y, -flaeche.dot(y)).normalize(); x.crossVectors(y, z);
    o.position.copy(von); o.quaternion.setFromRotationMatrix(R.makeBasis(x, y, z));
  }
  /* Die Schulter sitzt fest im Rumpf. Nur das Schlüsselbein gibt etwas nach (höchstens rund 2 cm, das verdeckt die Kugel). */
  const LANG = (L1 + L2) * 0.992;
  function schulter(W) { d.copy(W).sub(S0); return S.set(S0.x + clamp(d.x, -0.4, 0.4) * 0.035, S0.y + clamp((d.y + 0.05) / 0.5) * 0.020, S0.z + clamp(d.z / 0.5) * 0.020); }
  /* Reicht der Arm nicht bis zur Scheibe, bleibt der Finger auf dem Sehstrahl zum Mauszeiger (o + t * r), nur etwas weiter hinten.
     W = Handgelenk bei t. Geht auch das nicht, streckt er sich so weit er kann. */
  function erreiche(W, r) {
    schulter(W); d.copy(W).sub(S); let l = d.length(); if (l <= LANG) return W;
    const b = d.dot(r), c = l * l - LANG * LANG, q = b * b - c;
    if (q >= 0 && b < 0) return W.addScaledVector(r, -b - Math.sqrt(q));   // r ist normiert und zeigt vom Besucher weg
    W.addScaledVector(r, Math.max(0, -b)); d.copy(W).sub(S); l = d.length(); return l > LANG ? W.copy(S).addScaledVector(d, LANG / l) : W;
  }
  function loese(W, Q, pol) {
    schulter(W); d.copy(W).sub(S); let l = d.length();
    if (l > LANG) { W.copy(S).addScaledVector(d, LANG / l); d.copy(W).sub(S); l = LANG; }   // nie länger als der Arm: die Hand bleibt am Arm, der Arm an der Schulter
    const a = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    d.divideScalar(l); p.copy(pol).addScaledVector(d, -pol.dot(d)).normalize();
    E.copy(S).addScaledVector(d, a).addScaledVector(p, h);
    p.negate();   // Beugeseite: vom Ellbogen weg
    lage(N.oberarm, S, E, p);
    hz.set(0, 0, 1).applyQuaternion(Q); hz.lerp(p, 0.25);   // der Unterarm dreht mit der Hand
    lage(N.unterarm, E, W, hz); lage(N.ellbogen, E, W, p);   // das Ellbogengelenk selbst dreht nicht mit
    beuge = Math.acos(clamp((l * l - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    N.hand.position.copy(W); N.hand.quaternion.copy(Q);
  }
  return { wurzel, N, finger, spitze, loese, erreiche, S0, S, E, get beuge() { return beuge; } };
}

/* ---------- Figur zusammensetzen: Rumpf, Kopf, Augen und zwei Arme. U: gemeinsame Werte, WK und A2: Werte je Netz, figur: Gruppe mit dem Drehpunkt in der Taille ---------- */
export const TAILLE = v3(0, 0.2, 0), KAPSELN = 6;
// je Netz: Knochen, Helligkeit je Knochen, Fuß (unten im Dunkeln), Kapseln, die Schatten darauf werfen, Griff (Handhaltung und Ellbogen für das Licht)
export const netzwerte = n => ({ uLo: { value: v3() }, uG: { value: v3() }, uKn: { value: [] }, uHellK: { value: new Float32Array(n).fill(1) }, uFuss: { value: 0 }, uFall: { value: v3(0.3, 0.52, 1) },
  uKaA: { value: Array.from({ length: KAPSELN }, () => new THREE.Vector4()) }, uKaB: { value: Array.from({ length: KAPSELN }, () => v3()) }, uKaN: { value: 0 }, uGriff: { value: new THREE.Vector2() } });
export const grundwerte = () => ({ uHell: { value: 1 }, uAugen: { value: 0 }, uLid: { value: 0 }, uHoch: { value: v3(0, 1, 0) }, uKopfDreh: { value: new THREE.Vector4(0, 0, 0, 1) }, uKopfPunkt: { value: v3() },
  uGr: { value: GRUPPEN.map(f => v3(...f)) }, uUmg: { value: v3(...HIMMEL) }, uBlitz: { value: new THREE.Vector4() }, uBlitzF: { value: v3(0.86, 0.93, 1) },   // Licht je Gruppe, dunkler Himmel ringsum, Widerschein des Schlags
  uHalt: { value: [new THREE.Vector2(), new THREE.Vector2()] }, uRueck: { value: new THREE.Vector2(1, 1) } });
export function baueFigur({ info, kn, netze }, U, WK, A2, figur, arme = netze.arm.g) {
  U.uKopfPunkt.value.fromArray(kn.kopf.p); U.uRueck.value.set(netze.koerper.info.bk, netze.koerper.info.br);
  const innen = new THREE.Group(); innen.position.copy(TAILLE).negate(); figur.add(innen);
  const kopf = new THREE.Group(); kopf.position.fromArray(kn.kopf.p); innen.add(kopf);
  const augen = [1, -1].map(sx => { const g = new THREE.Group(); g.position.set(kn.auge.p[0] * sx - kn.kopf.p[0], kn.auge.p[1] - kn.kopf.p[1], kn.auge.p[2] - kn.kopf.p[2]); kopf.add(g); return g; });
  const rechts = baueArm(kn), links = baueArm(kn); innen.add(rechts.wurzel); links.wurzel.scale.x = -1; innen.add(links.wurzel);
  // ein Netz, ein Aufruf: die Knochen bewegt der Shader, das Objekt selbst steht still. Das linke ist gespiegelt, darum dreht sich dort der Umlaufsinn.
  const zeichne = (name, g, w, kno, stufe, li) => {
    const n = netze[name], W2 = { ...w, uLo: { value: n.lo }, uG: { value: n.mass } }, m = new THREE.Mesh(g, stoff(name, U, W2, kno.length, info));
    w.uKn.value = kno; m.frustumCulled = false; m.renderOrder = stufe; if (li) m.scale.x = -1; m.updateMatrix(); m.matrixAutoUpdate = false; figur.add(m); return m;
  };
  zeichne('koerper', netze.koerper.g, WK, [innen, innen, kopf, ...augen].map(x => x.matrixWorld), 1);   // die Arme zuerst: was sie verdecken, muss der Körper nicht rechnen
  for (const [n, arm] of [['r', rechts], ['l', links]]) { arm.netz = zeichne('arm', arme[n], A2[n], netze.arm.knochen.map(k => arm.N[k].matrixWorld), 0, n === 'l'); arm.kap = [v3(), v3(), v3(), v3()]; }
  return { kn, innen, kopf, augen, rechts, links, handmitte: v3().fromArray(kn._.handmitte), beuge: info.beuge };
}

// Oberarm, Unterarm und Hand als Kapseln: So fallen ihre Schatten auf Körper, Kopf und den anderen Arm. W, Qh: Handgelenk und Handlage im Arm, ort: Rumpf im Raum
const DICK = [0.040, 0.033, 0.034], _a = v3(), _b = v3();
export function armKapseln(R, WK, n, W, Qh, ort) {
  const arm = n === 'r' ? R.rechts : R.links, sx = n === 'r' ? 1 : -1, P = arm.kap, k0 = n === 'r' ? 0 : 3;
  P[0].lerpVectors(arm.S, arm.E, 0.3); P[1].copy(arm.E); P[2].copy(W); P[3].set(0, 0.125, 0.006).applyQuaternion(Qh).add(W); for (const p of P) { p.x *= sx; p.applyMatrix4(ort); }
  for (let i = 0; i < 3; i++) { WK.uKaA.value[k0 + i].set(P[i].x, P[i].y, P[i].z, DICK[i]); WK.uKaB.value[k0 + i].copy(P[i + 1]); }
}
export function koerperKapseln(R, WK, A2, ort) {   // auf die Arme: Kopf, Brust und der andere Arm
  WK.uKaN.value = 6;
  for (const n of ['r', 'l']) {
    const u = A2[n], a = (n === 'r' ? R.links : R.rechts).kap, set = (i, p, q, r) => { u.uKaA.value[i].set(p.x, p.y, p.z, r); u.uKaB.value[i].copy(q); };
    set(0, _a.set(0, 0.093, 0.002).applyMatrix4(R.kopf.matrixWorld), _b.set(0, 0.028, 0.040).applyMatrix4(R.kopf.matrixWorld), 0.074); set(1, _a.set(-0.075, 0.47, 0.020).applyMatrix4(ort), _b.set(0.075, 0.47, 0.020).applyMatrix4(ort), 0.095);
    for (let i = 0; i < 3; i++) set(2 + i, a[i], a[i + 1], DICK[i]); u.uKaN.value = 5;
  }
}

/* ---------- Scheibe: gesprungenes Glas und Splitter nach dem Schlag, feiner Lichtring beim Tippen ---------- */
function baueScheibe() {
  // gibt nur Licht dazu und lässt die Deckung der Ebene stehen: sonst wäre die Erde dahinter schwarz
  const nurLicht = { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const U = { t: { value: 9 }, st: { value: 1 } };
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...nurLicht, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*2.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float t, st; varying vec2 q; void main(){ float r=length(q), R=.94*(1.-exp(-3.2*t)), b=.008+.018*t; gl_FragColor=vec4(vec3(.92,.96,1.)*exp(-pow((r-R)/b,2.))*exp(-3.6*t)*st,0.); }'
  }));
  // Sprünge wie in echtem Glas: vom Einschlag strahlenförmig nach außen, dazwischen Querbrüche; je nach Richtung fangen sie das Licht. Alles als dünne Flächen (kein Flimmern)
  let s = 23; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pos = [], dat = [], quer = [], strahlen = [], WEITE = [0.009, 0.017, 0.030, 0.048, 0.074], CHANCE = [0.95, 0.85, 0.62, 0.42, 0.25];
  const punkt = (P, r) => { for (let i = 1; i < P.length; i++) if (P[i][2] >= r) { const a = P[i - 1], b = P[i], u = (r - a[2]) / (b[2] - a[2]); return [mix(a[0], b[0], u), mix(a[1], b[1], u), r]; } return null; };
  const strich = (a, b, d0, d1, stark = 1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, nx = -dy / l, ny = dx / l, h = stark * (0.14 + 0.30 * z() + 0.95 * Math.abs((dx * 0.42 + dy * 0.91) / l) ** 9);
    for (const [q, d, s] of [[a, d0, 1], [a, d0, -1], [b, d1, 1], [b, d1, 1], [a, d0, -1], [b, d1, -1]]) { pos.push(q[0], q[1], d); dat.push(q[2], h); quer.push(nx * s, ny * s, s); }   // z = halbe Breite, quer = Richtung zum Rand und Seite
  };
  const sprung = (x, y, w, lang, r0, dick) => {   // eine Bruchlinie, fast gerade, mit kleinen Knicken; manche teilen sich
    const P = [[x, y, r0]]; let r = 0;
    while (r < lang) { const l = 0.006 + 0.016 * z(); w += (z() - 0.5) * 0.24; x += Math.cos(w) * l; y += Math.sin(w) * l; r += l; P.push([x, y, r0 + r]); }
    for (let i = 1; i < P.length; i++) { const u = i / P.length; strich(P[i - 1], P[i], dick * (1 - 0.72 * (u - 1 / P.length)), dick * (1 - 0.72 * u)); if (u > 0.35 && z() < 0.24 && dick > 0.0003) sprung(P[i][0], P[i][1], w + (z() < 0.5 ? 1 : -1) * (0.30 + 0.35 * z()), lang * 0.38, P[i][2], dick * 0.6); }
    return P;
  };
  const N = 15; for (let i = 0; i < N; i++) strahlen.push(sprung(0, 0, (i + (z() - 0.5) * 0.7) / N * 6.283, 0.035 + 0.135 * z() ** 1.5, 0, 0.00042));
  const knoten = strahlen.map(P => WEITE.map(r => punkt(P, r * (0.84 + 0.32 * z()))));   // hier treffen die Querbrüche auf die Strahlen
  for (let i = 0; i < N; i++) for (let j = 0; j < WEITE.length; j++) {
    const a = knoten[i][j], b = knoten[(i + 1) % N][j]; if (!a || !b || z() > CHANCE[j]) continue;
    const k = 0.94 + 0.10 * z(), m = [(a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 * k, (a[2] + b[2]) / 2]; strich(a, m, 0.00026, 0.00022, 0.8); strich(m, b, 0.00022, 0.00026, 0.8);
    const c = j ? knoten[i][j - 1] : [0, 0, 0], d = j ? knoten[(i + 1) % N][j - 1] : c, h = Math.max(0, z() - 0.35) * [0.34, 0.20, 0.12, 0.07, 0.04][j];   // die Scherbe dazwischen steht etwas schräg und spiegelt matt
    if (c && d) { pos.push(...[c, a, m, c, m, d, d, m, b].flatMap(q => [q[0], q[1], 0])); for (const q of [c, a, m, c, m, d, d, m, b]) { dat.push(q[2], h); quer.push(0, 0, 0); } }
  }
  for (let i = 0; i < 26; i++) { const w = z() * 6.283, r = 0.005 * z(), l = 0.002 + 0.005 * z(), v = w + (z() - 0.5) * 2; strich([Math.cos(w) * r, Math.sin(w) * r, r], [Math.cos(w) * r + Math.cos(v) * l, Math.sin(w) * r + Math.sin(v) * l, r + l], 0.00030, 0.00016, 1.1); }   // die zermahlene Mitte
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('dat', new THREE.Float32BufferAttribute(dat, 2)); g.setAttribute('quer', new THREE.Float32BufferAttribute(quer, 3));
  const RU = { k: { value: 0 }, a: { value: 0 }, t: { value: 9 }, px: { value: 1 } };
  const riss = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...nurLicht, uniforms: RU,
    // jede Linie wird mindestens ein Pixel breit gezeichnet und dafür schwächer, mit weichem Rand: So bleibt sie glatt statt gestrichelt
    vertexShader: `attribute vec2 dat; attribute vec3 quer; uniform float px; varying vec2 d; varying vec2 e; void main(){
      vec4 p=modelViewMatrix*vec4(position.xy,0.,1.); float m=-p.z/px, b=position.z/m, h=max(b,.5), s=abs(quer.z); d=vec2(dat.x,dat.y*mix(1.,min(1.,b*2.),s)); e=vec2(quer.z*(h+.6),mix(9.,h,s));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy+quer.xy*(h+.6)*m,0.,1.); }`,
    fragmentShader: 'uniform float k, a; varying vec2 d, e; void main(){ gl_FragColor=vec4(vec3(.94,.97,1.)*d.y*step(d.x,k)*a*clamp(e.y+.5-abs(e.x),0.,1.),0.); }'
  }));
  // Splitter: kleine Scherben fliegen vom Einschlag weg, drehen sich und blitzen kurz auf
  const vor = [], art = []; for (let i = 0; i < 64; i++) { const w = z() * 6.283, v = 0.12 + 0.75 * z() ** 2; vor.push(Math.cos(w) * v, Math.sin(w) * v + 0.22, 0.05 + 0.55 * z()); art.push(0.0010 + 0.0030 * z() ** 3, z() * 6.283, 9 + 26 * z()); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(64 * 3), 3)); h.setAttribute('vor', new THREE.Float32BufferAttribute(vor, 3)); h.setAttribute('art', new THREE.Float32BufferAttribute(art, 3));
  const splitter = new THREE.Points(h, new THREE.ShaderMaterial({ ...nurLicht, uniforms: RU,
    vertexShader: 'attribute vec3 vor, art; uniform float t, px; varying vec2 d; void main(){ vec4 p=modelViewMatrix*vec4(vor*t*(1.-.35*t)+vec3(0.,-3.6*t*t,0.),1.); gl_Position=projectionMatrix*p; gl_PointSize=max(2.,art.x*px/-p.z); float w=art.y+art.z*t; d=vec2(w,(.10+.90*pow(abs(sin(w*.7)),8.))*(1.-smoothstep(.25,.75,t))); }',
    fragmentShader: 'varying vec2 d; void main(){ vec2 q=gl_PointCoord-.5; q=vec2(cos(d.x)*q.x+sin(d.x)*q.y,cos(d.x)*q.y-sin(d.x)*q.x); gl_FragColor=vec4(vec3(.95,.97,1.)*d.y*(1.-smoothstep(.34,.48,abs(q.x)*2.4+abs(q.y))),0.); }'
  }));
  const sicht = new THREE.Vector4(); riss.onBeforeRender = splitter.onBeforeRender = (r, _, c) => { r.getCurrentViewport(sicht); RU.px.value = sicht.w / (2 * Math.tan(c.fov * Math.PI / 360)); };
  [riss, splitter, ring].forEach((m, i) => { m.renderOrder = 19 + i; m.visible = m.frustumCulled = false; });
  return { ring, riss, splitter, U, RU };
}

/* ====================================================================================================== */
export function createRobot(renderer, { small = false, reduce = false } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.05, 12);
  const U = grundwerte();
  const maskeU = { uMaske: { value: null }, uMaskeAlt: { value: null }, uText: { value: new THREE.Vector4(1, 0, 0, 1) } };   // die Textmaske wirkt beim Zusammensetzen (bloom.js)
  const WK = netzwerte(5), A2 = { r: netzwerte(19), l: netzwerte(19) }; WK.uFuss.value = 1;
  const figur = new THREE.Group(); scene.add(figur);   // Drehpunkt in der Taille
  let R = null, laedt = null, fertig = false;

  const scheibe = baueScheibe(); scene.add(scheibe.ring, scheibe.riss, scheibe.splitter);

  /* ---------- Ausschnitt ---------- */
  const GLAS = 0.44, HOVER = 0.045;           // die Scheibe vor dem Roboter; der Finger schwebt kurz dahinter
  let aspect = 1.6, hoch = false;
  const blick = { x: 0, y: 0.70, d: 1.75 };   // Kamera
  function resize(a) { aspect = a; hoch = a < 0.95; camera.aspect = a; camera.fov = hoch ? 34 : 28; camera.updateProjectionMatrix(); }

  /* ---------- weiche Nachläufe ---------- */
  const feder = (x, hz, d = 1) => ({ x, v: 0, hz, d });
  function zieh(f, ziel, dt) { if (reduce) { f.v = 0; return f.x = ziel; } const w = f.hz * 6.283, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { f.v += (w * w * (ziel - f.x) - 2 * f.d * w * f.v) * h; f.x += f.v * h; } return f.x; }
  const F = { kx: feder(0, 1.3), ky: feder(0, 1.3), ax: feder(0, 4), ay: feder(0, 4), rx: feder(0, 0.8), ry: feder(0, 0.8),
    da: feder(0, 0.55, 1), wahl: feder(0, 0.75), zeig: feder(0, 1.6), tipp: feder(0, 6.5, 0.8), hell: feder(1, 0.8), links: feder(0, 0.9) };
  let lidT = 1.5, lidZahl = 0, zeit = 0, auftritt = 0, geschlagen = false, ringT = 9, rissT = 9, tippT = -1, tippOk = null, maus = { x: -0.25, y: 0.1, an: false };
  const einschlag = v3(), ZU = { offen: 0, ruhe: 0.4, zeigen: 1, faust: 1 }, BEUGE = [0, 1];   // ZU: wie weit die Hand für das Licht geschlossen ist
  /* Zwei Arme, die Seitenmitte entscheidet: links davon zeigt seine rechte Hand, rechts davon seine linke (Wunsch des Inhabers).
     g = wie sehr der Arm der Maus folgt, x/y = sein eigenes Ziel; der andere Arm geht in Ruhe. MITTE: kleiner Spielraum gegen Flattern */
  const MITTE = 0.03, H = { r: { g: feder(1, 1.5), x: feder(-0.25, 2.6, 0.95), y: feder(0.1, 2.6, 0.95), zx: -0.25, zy: 0.1 }, l: { g: feder(0, 1.5), x: feder(0.25, 2.6, 0.95), y: feder(0.1, 2.6, 0.95), zx: 0.25, zy: 0.1 } };
  let dran = 'r';

  /* ---------- Hilfsgrößen je Bild ---------- */
  const T = v3(), o = v3(), dir = v3(), W = v3(), sp = v3(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), Qh = new Quaternion(), pol = v3(), mt = new Matrix4(), inv = new Matrix4(), qi = new Quaternion(), e = new Euler();
  const yA = v3(), zA = v3(), xA = v3(), fd = v3(), WM = v3(), WR = v3(), strahl = v3();
  function aufScheibe(nx, ny, z, ziel) {   // Bildschirmpunkt (-1..1) auf die Ebene z
    o.copy(camera.position); dir.set(nx, ny, 0.5).unproject(camera).sub(o).normalize();
    return ziel.copy(o).addScaledVector(dir, (z - o.z) / dir.z);
  }
  // Kamera so stellen, dass der Kopf (Mitte 0,815 m, Höhe 0,235 m) an dieser Stelle steht: x, y Bildkoordinaten -1..1, h Anteil der Bildhöhe
  const A0 = {}, A1 = {};
  function rahmen(p, ziel) {
    const hv = 0.235 / p.h; ziel.d = hv / (2 * Math.tan(camera.fov * D2R / 2)) + 0.06; ziel.y = 0.815 - p.y * hv / 2; ziel.x = -p.x * hv * aspect / 2;
    return ziel;
  }
  // Am Handy hängt der ruhende Arm neben dem Bild: dann wird er nicht gezeichnet (Schulter, Ellbogen, Handgelenk, Fingerspitze mit 11 cm Rand)
  const P4 = [v3(), v3(), v3(), v3()], halb = () => Math.tan(camera.fov * D2R / 2);
  function imBild(arm, sx, ort, Qh) {
    P4[0].copy(arm.N.oberarm.position); P4[1].copy(arm.N.unterarm.position); P4[2].copy(W); P4[3].set(0, 0.19, 0).applyQuaternion(Qh).add(W);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const h = halb();
    for (const p of P4) { p.x *= sx; p.applyMatrix4(ort).sub(camera.position); const t = 1 / (h * Math.max(0.2, -p.z)), x = p.x * t / aspect, y = p.y * t, r = 0.11 * t; x0 = Math.min(x0, x - r / aspect); x1 = Math.max(x1, x + r / aspect); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    return x0 < 1 && x1 > -1 && y0 < 1 && y1 > -1;
  }
  function achsen(ziel, y, z) { yA.copy(y).normalize(); zA.copy(z).addScaledVector(yA, -z.dot(yA)).normalize(); xA.crossVectors(yA, zA); return ziel.setFromRotationMatrix(mt.makeBasis(xA, yA, zA)); }

  function lade() {
    if (laedt) return laedt;
    laedt = holeModell().then(async m => {
      const env = await holeStudio(renderer, small); Object.assign(U, env.werte);
      R = { env, ...baueFigur(m, U, WK, A2, figur) }; BEUGE.splice(0, 2, ...R.beuge);
      fertig = true;
    });
    return laedt;
  }

  /* z: { da: soll er da sein, wahl: 0..1 Auswahl im Bild, hell: 0..1, dort die Helligkeit von schulter, koerper (Brust), kopf, arm und hand, links: linke Hand an der Scheibe, eile } */
  function update(dt, z) {
    if (!fertig) return false;
    zeit += dt; maskeU.uText.value.w = Math.min(1, maskeU.uText.value.w + dt / 0.3);
    const da = reduce ? (z.da ? 1 : 0) : zieh(F.da, z.da ? 1 : 0, dt * (z.da ? 1 : 1.6));
    if (reduce) F.da.x = da;
    if (!z.da && da < 0.02) { auftritt = 0; geschlagen = false; figur.visible = false; return false; }
    figur.visible = true;
    if (reduce) auftritt = 9; else if (z.da) auftritt += dt * (z.eile ? 1.7 : 1);
    const wahl = reduce ? z.wahl : zieh(F.wahl, z.wahl, dt), hell = zieh(F.hell, z.hell, reduce ? 1 : dt);
    const A = auftritt, leben = reduce ? 0 : 1;
    const wach = sstep(0.75, 1.5, A), an = sstep(1.05, 1.35, A) * (A < 1.5 ? (Math.sin(A * 70) > -0.2 ? 1 : 0.25) : 1);
    const holt = sstep(1.35, 1.95, A), schlag = sstep(1.98, 2.10, A), oeffnet = sstep(2.35, 2.95, A), folgt = sstep(2.55, 3.3, A);

    /* Kamera: im Einstieg mittig, bei der Auswahl steht er rechts und etwas weiter weg */
    const a0 = rahmen(z.einstieg, A0), a1 = rahmen(z.platz, A1);
    blick.x = mix(a0.x, a1.x, wahl); blick.y = mix(a0.y, a1.y, wahl); blick.d = mix(a0.d, a1.d, wahl);
    const stoss = (A > 2.08 && A < 2.6) ? Math.exp(-(A - 2.08) * 9) * Math.sin((A - 2.08) * 70) * 0.004 * leben : 0;
    camera.position.set(blick.x, blick.y + stoss, blick.d); camera.rotation.set(0, 0, 0); camera.updateMatrixWorld();

    /* Ziel der Maus */
    const kx = zieh(F.kx, maus.x, dt), ky = zieh(F.ky, maus.y, dt);
    const ax = zieh(F.ax, maus.x, dt), ay = zieh(F.ay, maus.y, dt), rx = zieh(F.rx, maus.x, dt), ry = zieh(F.ry, maus.y, dt);

    /* Tippen: kurz ausholen, berühren, lösen */
    let tz = 0;
    if (tippT >= 0) {
      tippT += dt; tz = tippT < 0.09 ? -0.35 : tippT < 0.30 ? 1 : 0;
      if (tippT > 0.21 && tippOk) { ringT = 0; aufScheibe(maus.x, maus.y, GLAS, scheibe.ring.position); scheibe.ring.scale.setScalar(0.30); scheibe.U.st.value = 0.8; tippOk(); tippOk = null; }
      if (tippT > 0.7) tippT = -1;
    }
    const tipp = zieh(F.tipp, tz, dt);

    /* Körper: steigt auf, atmet, lehnt sich zur Maus */
    const atem = Math.sin(zeit * 1.35) * leben;
    figur.position.set(0, TAILLE.y - (1 - da) * 0.95 + atem * 0.0022, -0.02);
    const dreh = rx * folgt, wucht = holt * (1 - oeffnet);
    figur.rotation.set((0.10 * (1 - wach) + 0.035 + atem * 0.004 + schlag * (1 - oeffnet) * 0.09 - holt * (1 - schlag) * 0.05 - ry * 0.02 * folgt), dreh * 0.16 + (holt * (1 - schlag) * -0.30 + schlag * (1 - oeffnet) * 0.22), -dreh * 0.035 + wucht * 0.02);
    figur.updateMatrixWorld(true);
    const ort = R.innen.matrixWorld; inv.copy(ort).invert(); R.innen.getWorldQuaternion(qi); qi.invert();

    /* Kopf und Augen */
    aufScheibe(kx, ky, GLAS + 0.25, T); T.applyMatrix4(inv).sub(R.kopf.position);
    const gier = clamp(Math.atan2(T.x, T.z), -0.75, 0.75) * folgt, nick = clamp(-Math.atan2(T.y - 0.06, Math.hypot(T.x, T.z)), -0.45, 0.5) * folgt;
    R.kopf.rotation.set(mix(0.62, 0.05, wach) + nick * 0.75 + atem * 0.006, gier * 0.78, -gier * 0.10, 'YXZ');
    R.kopf.updateMatrixWorld(true); const kq = R.kopf.quaternion; U.uKopfDreh.value.set(kq.x, kq.y, kq.z, kq.w);
    aufScheibe(ax, ay, GLAS + 0.25, T);
    for (const g of R.augen) { sp.copy(T); g.parent.worldToLocal(sp).sub(g.position); g.rotation.set(clamp(-Math.atan2(sp.y, sp.z), -0.34, 0.34) * folgt, clamp(Math.atan2(sp.x, sp.z), -0.5, 0.5) * folgt, 0, 'YXZ'); }
    // Lidschlag: kurz zu, etwas langsamer auf; manchmal doppelt
    if (leben && zeit > lidT + 0.34) lidT = zeit + (lidZahl++ % 5 === 3 ? 0.05 : 2.6 + (lidZahl * 0.618 % 1) * 3.4);
    const lt = zeit - lidT; U.uLid.value = leben && lt > 0 ? sstep(0, 0.085, lt) * (1 - sstep(0.11, 0.30, lt)) : 0;
    U.uAugen.value = reduce ? 1 : an; U.uHell.value = hell * mix(0.35, 1, da);
    // Licht wie am Set: Er kommt als Schattenriss vor der Erde hoch (nur die Kanten leuchten), beim Aufwachen geht das Führungslicht an
    const f0 = reduce ? 1 : sstep(0.55, 1.6, A); [f0, 1, 1, mix(0.30, 1, f0)].forEach((k, i) => U.uGr.value[i].fromArray(GRUPPEN[i]).multiplyScalar(k));
    U.uBlitz.value.set(einschlag.x, einschlag.y, einschlag.z - 0.03, geschlagen && rissT < 1.2 && !reduce ? 0.035 * Math.exp(-rissT * 9) : 0);
    const fy = figur.rotation.y, kr = R.kopf.rotation, hoehe = clamp((figur.rotation.x + kr.x - 0.235) / 0.485, -1.15, 1.15);   // Haltung für das vorausberechnete Licht: Drehung und Neigung, erst Rumpf, dann Kopf
    U.uHalt.value[0].set(clamp(fy / 0.25, -0.75, 0.75) / 0.7, hoehe); U.uHalt.value[1].set(clamp((fy + kr.y) / 0.7, -1.15, 1.15), hoehe);
    U.uHoch.value.set(0, 1, 0).applyQuaternion(R.kopf.getWorldQuaternion(q3));
    const hk = mix(1, z.kopf, wahl); WK.uHellK.value.set([mix(1, z.schulter, wahl), hk, hk, hk, hk]); WK.uFall.value.set(mix(0.30, 0.47, wahl), mix(0.52, 0.655, wahl), mix(0.07, z.koerper / z.schulter, wahl));   // das Licht fällt nach unten ab: im Einstieg erst unter der Brust, hinter den Karten schon ab den Schultern
    /* Welche Hand ist dran? */
    if (maus.x > MITTE) dran = 'l'; else if (maus.x < -MITTE) dran = 'r';
    if (A < 2.5 && !reduce) dran = 'r';                     // der Schlag gehört der rechten
    const zeig = reduce ? 1 : zieh(F.zeig, wahl > 0.35 || z.zeig ? 1 : 0, dt), li = reduce ? 0 : zieh(F.links, z.links && A > 1.2 ? 1 : 0, dt);
    for (const n of ['r', 'l']) {
      const h = H[n], sx = n === 'r' ? 1 : -1, arm = n === 'r' ? R.rechts : R.links, u = A2[n], ist = dran === n;
      if (ist) { h.zx = maus.x; h.zy = maus.y; }
      const g = zieh(h.g, ist ? 1 : 0, dt * (tippT >= 0 && ist ? 2.4 : 1)), eile = tippT >= 0 && ist ? 1.5 : 1, mx = zieh(h.x, h.zx, dt * eile), my = zieh(h.y, h.zy, dt * eile), tp = ist ? tipp : 0;
      u.uHellK.value.fill(mix(1, mix(z.koerper, z.hand, g), wahl)); u.uHellK.value[0] = mix(1, mix(z.koerper, z.arm, g), wahl); u.uFuss.value = Math.max(clamp(1 - g) * wahl, 1 - sstep(0.55, 0.97, da));
      const oeffne = n === 'r' ? oeffnet : 1, hol_ = n === 'r' ? holt : 0, zz = zeig * g, off = Math.max(1e-4, oeffne * mix(li, 1, g));
      const misch = [['faust', hol_ * (1 - oeffne) + 1e-4], ['ruhe', (1 - hol_) * (1 - oeffne) + oeffne * (1 - g) * (1 - li) + 1e-4], ['offen', off * (1 - zz)], ['zeigen', oeffne * zz + 1e-4]]; arm.finger(mische(misch));
      let sum = 0, zu = 0; for (const [h2, w] of misch) { sum += w; zu += w * ZU[h2]; } u.uGriff.value.x = zu / sum;

      /* Ziel: der Punkt unter der Maus, auf der Scheibe (gerechnet in den Koordinaten des Arms, links gespiegelt) */
      arm.spitze(sp); sp.lerp(R.handmitte, 1 - zeig);
      aufScheibe(mx, my, GLAS - HOVER + tp * HOVER, T);
      T.x += Math.sin(zeit * 0.9) * 0.002 * leben; T.y += Math.sin(zeit * 1.15) * 0.0025 * leben;
      strahl.copy(dir).transformDirection(inv); strahl.x *= sx;
      const ziel = T.applyMatrix4(inv); ziel.x *= sx;
      const quer = clamp((ziel.x - arm.S0.x) / 0.5, -1, 1);
      yA.set(0.10 + quer * 0.42, 0.86, mix(0.16, 0.62, zeig) + tp * 0.10); zA.set(-quer * 0.30, -0.35 * zeig, 1);
      achsen(q1, fd.copy(yA), o.copy(zA));
      WM.copy(sp).applyQuaternion(q1).negate().add(ziel); arm.erreiche(WM, strahl);

      /* Ruhe: im Einstieg liegt die Hand offen an der Scheibe, bei der Auswahl hängt der Arm */
      achsen(q2, yA.set(-0.1, -1, 0.15), zA.set(0.6, 0.1, -0.2)); WR.set(-0.30, 0.10, 0.06);
      if (li > 0.001) {
        aufScheibe((hoch ? 0.66 : 0.40) * -sx, hoch ? -0.27 : -0.06, GLAS - 0.012, T).applyMatrix4(inv); T.x *= sx;
        achsen(q3, yA.set(-0.16, 1, 0.10), zA.set(0.05, 0, 1)); o.copy(R.handmitte).applyQuaternion(q3).negate().add(T);
        WR.lerp(o, li); q2.slerp(q3, li);
      }
      const bogen = Math.sin(Math.PI * clamp(g)) * (1 - li);   // auf dem Weg schwingt die Hand außen herum, nicht durch den Körper
      W.lerpVectors(WR, WM, g); W.x -= bogen * 0.07; W.z += bogen * 0.05; Qh.slerpQuaternions(q2, q1, clamp(g));
      pol.set(-0.55 + Math.max(0, quer) * 0.25 * g, -1, -0.12);

      /* Auftritt der rechten Hand: hängend → ausholen → Schlag auf die Scheibe → öffnen */
      if (n === 'r' && oeffnet < 1) {
        const tief = o.set(-0.30, 0.13, 0.10), hol = fd.set(-0.40, 0.80, 0.02);
        achsen(q2, yA.set(-0.1, -1, 0.15), zA.set(0.4, 0.1, -0.2)); achsen(q3, yA.set(0.42, 0.62, 0.35), zA.set(0.75, -0.45, 0.2));
        const WA = tief.lerp(hol, holt); q2.slerp(q3, holt);
        if (schlag > 0) {
          achsen(q3, yA.set(0.18, 0.55, 0.80), zA.set(0.25, -0.80, 0.55));
          if (!geschlagen) { const n0 = hoch ? [-0.30, 0.18] : [-0.34, 0.20]; const m = WA.clone(); aufScheibe(n0[0], n0[1], GLAS, einschlag); WA.copy(m); }
          sp.copy(einschlag).applyMatrix4(inv); sp.addScaledVector(yA.set(0, 1, 0).applyQuaternion(q3), -0.098);
          WA.lerp(sp, schlag); q2.slerp(q3, schlag);
          if (schlag > 0.97 && !geschlagen) { geschlagen = true; if (A < 3) { rissT = 0; scheibe.riss.position.copy(einschlag); scheibe.splitter.position.copy(einschlag); } }
        }
        W.lerpVectors(WA, W, oeffnet); q2.slerp(Qh, oeffnet); Qh.copy(q2);
        if (oeffnet < 0.5) pol.set(mix(-0.55, -0.85, holt * (1 - oeffnet)), -1, mix(-0.25, -0.5, holt));
      }
      arm.loese(W, Qh, pol);
      u.uGriff.value.y = clamp((arm.beuge - BEUGE[0]) / (BEUGE[1] - BEUGE[0]));
      arm.netz.visible = imBild(arm, sx, ort, Qh);
      armKapseln(R, WK, n, W, Qh, ort);
    }
    koerperKapseln(R, WK, A2, ort);

    /* Scheibe */
    ringT += dt; rissT += dt;
    scheibe.ring.visible = ringT < 2 && !reduce; scheibe.U.t.value = ringT;
    scheibe.riss.visible = rissT < 4.5 && !reduce; scheibe.RU.k.value = rissT * 5; scheibe.RU.t.value = rissT; scheibe.splitter.visible = rissT < 0.8 && !reduce && wahl < 0.6; scheibe.RU.a.value = (1 - sstep(1.2, 4.2, rissT)) * (1 - sstep(0.1, 0.6, wahl));   // nie über den Texten der Auswahl
    return true;
  }

  /* Textmaske: ein kleines Canvas, hell wo Text steht. lage(a, b): Bild-y (-1..1) auf die Höhe in der Maske.
     weich: Die neue Maske blendet in 0,3 s über die alte (gleicher Ausschnitt), sonst gilt sie sofort. */
  let maske = null, vorher = null;
  function text(leinwand, weich) {
    if (vorher) vorher.dispose();
    vorher = maske; maske = new THREE.CanvasTexture(leinwand); maske.generateMipmaps = false; maske.minFilter = maske.magFilter = THREE.LinearFilter;
    weich = weich && vorher && !reduce; maskeU.uMaske.value = maske; maskeU.uMaskeAlt.value = weich ? vorher : maske; maskeU.uText.value.z = 1; maskeU.uText.value.w = weich ? 0 : 1;
  }

  return {
    scene, camera, maske: maskeU, resize, lade, update, text, lage(a, b, dt = 0) { const u = maskeU.uText.value; u.x = a; u.y = b; u.w = Math.min(1, u.w + dt / 0.3); },   // dt: nur wenn er selbst nicht läuft (update)
    get ready() { return fertig; }, get da() { return F.da.x; }, get grain() { return reduce ? 1 : (zeit * 60 | 0) % 97 * 7.13; }, get auftritt() { return auftritt; },
    // Zeiger in Bildkoordinaten -1..1 (y nach oben)
    zeige(x, y) { maus.x = clamp(x, -1.05, 1.05); maus.y = clamp(y, -1.05, 1.05); maus.an = true; },
    // tippt an der Stelle; löst auf, sobald der Finger die Scheibe berührt (nie später als nach 0,4 s)
    tippe(x, y) {
      if (reduce || !fertig || !figur.visible || F.da.x < 0.6) return Promise.resolve();
      this.zeige(x, y); if (tippOk) tippOk();
      if (auftritt < 3.3) auftritt = Math.max(auftritt, 3.3);
      return new Promise(ok => { let einmal = false; const f = () => { if (!einmal) { einmal = true; ok(); } }; tippOk = f; tippT = 0; setTimeout(f, 400); });
    },
    materialien() { const m = []; scene.traverse(x => { if (x.material) m.push(x.material); }); return m; },
    setze(a) { auftritt = a; F.da.x = 1; F.da.v = 0; },   // nur zum Prüfen
    dispose() { if (maske) maske.dispose(); if (vorher) vorher.dispose(); scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); if (R) { R.env.dispose(); buehne = null; } }
  };
}
