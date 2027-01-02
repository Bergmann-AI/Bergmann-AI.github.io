/* Vorlage "Dach & Solar" – Licht, Luft und Oberflächen.
   Himmel, Nebel und Spiegelungen kommen aus einer einzigen Formel. Darum passen Hintergrund, Glas, Solarmodule und Nebel zu jeder Tageszeit zusammen. */
import * as T from '../3d/three.module.min.js';

const farbe = (h, k = 1) => new T.Color(h).multiplyScalar(k);           // sRGB-Hex → lineares Licht
/* ---------------------------------------------------------------- Tageslauf: Uhrzeit → Farben (20. März, Werther) */
const TAG = [ // Uhr, Zenit, Horizont (Schattenseite), Horizont (Sonnenseite), Gürtel gegenüber der Sonne, Glut um die Sonne, Boden, Nebel, Sonnenlicht
  [6.4, ['#5a7f9c'], ['#cdbba2'], ['#ffcd94'], ['#6b4a2c', .4], ['#ff9f55', .35], ['#8f8a80'], ['#d9d0c3'], ['#ff9a5a', .8]],
  [7.0, ['#4b93cf'], ['#f5e4cc'], ['#ffd592'], ['#000000'], ['#ffb06a', .5], ['#b9b3a8'], ['#f5eee3'], ['#ffbd84', 3.3]],
  [8.6, ['#649dc4'], ['#e4e3da'], ['#fff0d6'], ['#000000'], ['#ffdcb0', .22], ['#c6c0b4'], ['#f3f0e9'], ['#ffdfba', 4.5]],
  [12.567, ['#4a8cc2'], ['#dbe6ec'], ['#edf2f2'], ['#000000'], ['#fff2d8', .24], ['#cdc7bc'], ['#f2f2ee'], ['#fff3e2', 4.5]],
  [16.0, ['#5590be'], ['#dfe2dc'], ['#fbebcb'], ['#000000'], ['#ffdfa8', .28], ['#c5bdb0'], ['#f0ece2'], ['#ffe2b8', 4.4]],
  [17.6, ['#5b89a8'], ['#d6c7b0'], ['#fbc983'], ['#5a4026', .3], ['#ffa24e', .55], ['#ab9b86'], ['#ead9c0'], ['#ffb364', 4.0]],
  [18.3, ['#42698a'], ['#a99a86'], ['#f3a557'], ['#6b4a2a', .30], ['#ff7e30', .80], ['#7d7264'], ['#cfb794'], ['#ff8e40', 3.0]],
  [18.62, ['#2f5370'], ['#6d7f88'], ['#ee9450'], ['#5a3e24', .22], ['#ea6e2a', .50], ['#555b5e'], ['#95938a'], ['#ff7a36', .4]],
  [18.95, ['#1d3c58'], ['#41607a'], ['#c08a58', .85], ['#20180f', .15], ['#a85a2a', .26], ['#34444f'], ['#566c7a'], ['#ff6a30', 0]],
  [19.4, ['#10263e'], ['#27435c'], ['#7c6a54', .7], ['#000000'], ['#6a3c1c', .14], ['#1c2a36'], ['#33495a'], ['#ff6a30', 0]],
].map(([u, ...f]) => [u, f.map(a => farbe(...a))]);
export const L = {
  uSonne: { value: new T.Vector3(0, .6, .8) }, uZenit: { value: new T.Color() }, uHoriz: { value: new T.Color() }, uWarm: { value: new T.Color() }, uGuertel: { value: new T.Color() }, uGlut: { value: new T.Color() }, uBodenF: { value: new T.Color() }, uNebelF: { value: new T.Color() }, uSonneF: { value: new T.Color() },
  uNebel: { value: new T.Vector4(-9, .12, 0, 0) }, uZeit: { value: 0 }, uWolken: { value: 0 }, tRausch: { value: null }, uAn: { value: new Float32Array(8) }, uTagInnen: { value: .1 }, uGlimm: { value: 0 }, uMatt: { value: .5 }, uSterne: { value: 0 }, uSturm: { value: 0 }, uRegen: { value: 1 },
};
/* Wie stark das weiche Himmelslicht ist: tags wenig (klare Schatten), abends alles */
const MATT = [[6.4, .85], [7, .66], [8.6, .50], [12.567, .46], [16, .50], [17.6, .56], [18.3, .74], [18.62, .98], [18.95, 1.12], [19.4, 1.25]];
const REIHE = ['uZenit', 'uHoriz', 'uWarm', 'uGuertel', 'uGlut', 'uBodenF', 'uNebelF', 'uSonneF'];
/** Stellt Sonne und Farben auf eine Uhrzeit. Sonnenstand: Tagundnachtgleiche, 52,06° Nord; Höchststand 12:34 Uhr */
export function stelleUhr(uhr) {
  let i = 0; while (i < TAG.length - 2 && uhr > TAG[i + 1][0]) i++;
  const t = Math.min(1, Math.max(0, (uhr - TAG[i][0]) / (TAG[i + 1][0] - TAG[i][0]))), w = (uhr - 12.567) * Math.PI / 12;
  REIHE.forEach((n, k) => L[n].value.copy(TAG[i][1][k]).lerp(TAG[i + 1][1][k], t));
  { let j = 0; while (j < MATT.length - 2 && uhr > MATT[j + 1][0]) j++; const q = Math.min(1, Math.max(0, (uhr - MATT[j][0]) / (MATT[j + 1][0] - MATT[j][0]))); L.uMatt.value = MATT[j][1] + (MATT[j + 1][1] - MATT[j][1]) * q; }
  L.uSonne.value.set(-Math.sin(w), Math.cos(w) * .61566, Math.cos(w) * .78801);
  return L.uSonne.value;
}
/* Sturm: dichte graue Decke statt Sonne. s = 0 (schönes Wetter) bis 1 */
const STURM = ['#4a555f', '#87919a', '#929a9e', '#000000', '#000000', '#5f6466', '#7f8990', '#000000'].map(h => farbe(h));
export function stelleWetter(s) {
  L.uSturm.value = s; if (s <= 0) return; const k = Math.min(1, s * 1.25);
  REIHE.forEach((n, i) => L[n].value.lerp(STURM[i], k)); L.uMatt.value += (.86 - L.uMatt.value) * k;
}
export function rauschBild(n = 128) {                                    // kachelbares Wolkenrauschen, vor Ort gerechnet
  const w = new Float32Array(n * n), w2 = new Float32Array(n * n), z = s => { let a = s; return () => (a = (a * 16807) % 2147483647) / 2147483647; };
  const lage = (ziel, start, seed) => { for (let o = 0, g = start, k = 1; g < n; o++, g *= 2, k *= .55) { const r = z(seed + o * 77), p = Float32Array.from({ length: g * g }, r), s = n / g;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / s, fy = y / s, ix = fx | 0, iy = fy | 0, ux = fx - ix, uy = fy - iy, a = ux * ux * (3 - 2 * ux), b = uy * uy * (3 - 2 * uy), jx = (ix + 1) % g, jy = (iy + 1) % g;
      ziel[y * n + x] += k * ((p[iy * g + ix] * (1 - a) + p[iy * g + jx] * a) * (1 - b) + (p[jy * g + ix] * (1 - a) + p[jy * g + jx] * a) * b); } } };
  lage(w, 4, 11); lage(w2, 8, 97); const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = Math.min(255, w[i] / 2.15 * 255); d[i * 4 + 1] = Math.min(255, w2[i] / 2.15 * 255); d[i * 4 + 3] = 255; }
  const t = new T.Texture({ data: d, width: n, height: n }); t.isDataTexture = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.flipY = false; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

/* ---------------------------------------------------------------- Himmel und Nebel (GLSL) */
/* Für alle 3D-Programme gilt: smoothstep nur von klein nach groß, pow nie mit negativer Basis. Sonst darf jede Grafikkarte ein anderes Ergebnis liefern, im schlimmsten Fall schwarze Punkte. */
export const HIMMEL = /* glsl */`
uniform vec3 uSonne, uSonneF, uZenit, uHoriz, uWarm, uGuertel, uGlut, uBodenF, uNebelF; uniform vec4 uNebel; uniform float uZeit, uWolken, uMatt, uSturm; uniform sampler2D tRausch;
vec3 himmel(vec3 d, float r) {
  float y = max(d.y, 0.), lh = length(d.xz) + 1e-4, k = max(dot(d, uSonne), 0.);
  float az = .5 + .5 * dot(d.xz / lh, uSonne.xz / (length(uSonne.xz) + 1e-4)); az = mix(.45, az, smoothstep(0., .5, lh) * (1. - .55 * r));
  float zur = az * az * (3. - 2. * az); vec3 hor = mix(uHoriz, uWarm, zur * zur);
  float st = mix(3.4, 1.7, r), t = (1. - exp(-y * st)) / (1. - exp(-st)); vec3 c = mix(hor, uZenit, t);
  float b = (y - .17) / .11; c += uGuertel * exp(-b * b) * (1. - az) * (1. - r);
  float nah = max(0., 1. - 4. * r); c += uGlut * (pow(k, mix(8., 3., r)) * .42 + pow(k, mix(110., 5., r)) * .55 * max(nah, smoothstep(.25, .6, r))) + uGlut.r * vec3(1., .74, .38) * (pow(k, 240.) * .55 + pow(k, 1800.) * .9) * nah;
  return c;
}
float wolken(vec3 d) { vec2 p = d.xz / (max(d.y, 0.) + .16) * vec2(.150, .034) + vec2(uZeit * (.0006 + .010 * uSturm), .37); float n = texture2D(tRausch, p).r * .62 + texture2D(tRausch, p * vec2(2.7, 3.9) + .21 + vec2(uZeit * .006 * uSturm, 0.)).g * .38; return smoothstep(.47 - .13 * uSturm, .74 - .06 * uSturm, n) * smoothstep(.015, .10, d.y) * (1. - .5 * smoothstep(.35, .9, d.y)); }
vec3 himmelGlanz(vec3 d, float r) {                                       // was sich in einer Fläche spiegelt
  float w = .015 + .55 * r; vec3 c = himmel(d, r); if (uWolken > .001 && r < .35) c = mix(c, uHoriz * .55 + uWarm * .55, wolken(d) * uWolken);
  return mix(uBodenF, c, smoothstep(-w, w, d.y));
}
vec3 himmelMatt(vec3 n) {                                                 // weiches Licht von allen Seiten
  float az = dot(n.xz, uSonne.xz); vec3 hor = mix(uHoriz, uWarm, clamp(.30 + .55 * az, 0., 1.)), oben = mix(hor, uZenit, .46);
  return (mix(uBodenF * .92, oben, smoothstep(0., 1., .5 + .5 * n.y)) + uGlut * .16 * (.5 + .5 * dot(n, uSonne))) * uMatt;
}
float sp(float x) { return max(x, 0.) + log(1. + exp(-abs(x))); }
/* Nebelschicht mit weicher Decke: uNebel = (Höhe, Weichheit, Dichte, Dunst). Liefert Farbe und Menge. */
vec4 nebel(vec3 p) {
  vec3 v = p - cameraPosition; float l = length(v); vec3 d = v / l; float a = cameraPosition.y, h = uNebel.x, w = 0., weit = 0.;
  if (uNebel.z > .001) {
    float te = d.y < -.0005 ? (h - a) / d.y : 9e3; vec2 e = cameraPosition.xz + d.xz * clamp(te, 0., 60.);
    float n1 = texture2D(tRausch, e * .021 + uZeit * vec2(.0016, .0007)).r, n2 = texture2D(tRausch, (e + uSonne.xz * 1.6) * .021 + uZeit * vec2(.0016, .0007)).r, n3 = texture2D(tRausch, e * .083 + uZeit * vec2(-.0021, .0014)).g, n4 = texture2D(tRausch, (e + uSonne.xz * .45) * .083 + uZeit * vec2(-.0021, .0014)).g, nah = exp(-clamp(te, 0., 200.) * .03); h += (n1 - .5) * .5 * nah; w = (n1 - n2) * nah + (n3 - n4) * .45 * nah * nah; weit = 1. - exp(-max(min(te, l * 1.2) - 14., 0.) * .013);
  }
  float s = uNebel.y, dy = p.y - a, tau = abs(dy) < .004 ? l / (1. + exp(clamp((a - h) / s, -40., 40.))) : l * s * (sp((h - a) / s) - sp((h - p.y) / s)) / dy;
  float k = max(dot(d, uSonne), 0.); vec3 c = uNebelF * (1. + w * vec3(1.9, 1.45, 1.0)) + uGlut * pow(k, 5.) * .5;
  float t1 = max(tau, 0.) * uNebel.z, dunst = 1. - exp(-max(l - 12., 0.) * uNebel.w); vec3 fern = himmel(normalize(vec3(d.x, max(d.y, 0.) + .012, d.z)), .25);
  c = mix(c, fern, weit); float f = 1. - exp(-t1); return vec4(mix(fern, c, f / max(f + dunst - f * dunst, 1e-4)), f + dunst - f * dunst);
}
float korn(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
`;
/* ---------------------------------------------------------------- Dach: Umrechnung und Ziegelflug (GLSL) */
export const CT = Math.cos(52 * Math.PI / 180), ST = Math.sin(52 * Math.PI / 180), TT = Math.tan(52 * Math.PI / 180), YE = 4.25, ZR = 3.45 + 3.8 * TT, Z0 = ZR - YE * TT, SL = YE / CT;
const ZIEGEL = /* glsl */`
attribute vec4 aOrt; attribute vec4 aZuf; uniform float uWelle, uFlug, uBoe, uUhr;
vec3 aufDach(vec3 q, float se) { return vec3(q.x * se, ${Z0.toFixed(5)} + q.y * ${ST.toFixed(6)} + q.z * ${CT.toFixed(6)}, se * (${YE.toFixed(3)} - q.y * ${CT.toFixed(6)} + q.z * ${ST.toFixed(6)})); }
vec3 dachRichtung(vec3 q, float se) { return vec3(q.x * se, q.y * ${ST.toFixed(6)} + q.z * ${CT.toFixed(6)}, se * (-q.y * ${CT.toFixed(6)} + q.z * ${ST.toFixed(6)})); }
mat3 drehZ(vec3 z, float g) { float a = g * (.5 + z.x * 1.5), b = g * (z.y - .5) * 1.8, c = g * (z.z - .5) * 1.2; float sa = sin(a), ca = cos(a), sb = sin(b), cb = cos(b), sc = sin(c), cc = cos(c);
  return mat3(1., 0., 0., 0., ca, sa, 0., -sa, ca) * mat3(cb, 0., -sb, 0., 1., 0., sb, 0., cb) * mat3(cc, sc, 0., -sc, cc, 0., 0., 0., 1.); }
float ziegelZeit() { return clamp((uWelle - aOrt.w) / uFlug, 0., 1.); }
/* Sturm (uBoe): Am Ortgang im Westen heben sich einzelne Ziegel, ein paar reißt die Böe weg. Liefert (Hebewinkel, Flug 0 bis 1) */
vec2 boe() { if (uBoe < .001 || aOrt.z < 0.) return vec2(0.); float ecke = (1. - smoothstep(-4.9, -1.9, aOrt.x)) * (1. - smoothstep(2.4, 5.4, aOrt.y)), a = fract(aZuf.x * 7.31 + aZuf.z * 3.7), b = fract(aZuf.y * 5.17 + aZuf.w * 9.1);
  float weg = step(a, .085 * ecke), los = step(a, .34 * ecke) * (1. - weg); float s = sin(uUhr * (7. + b * 5.) + a * 90.) * sin(uUhr * 1.3 + b * 7.);
  return vec2(los * uBoe * (.05 + .26 * max(s, 0.) * max(s, 0.) + .06 * b), weg * clamp(uBoe * 1.7 - b * .7, 0., 1.)); }
vec3 ziegelOrt(vec3 p, float t) { vec3 q = vec3(p.x, -p.z, p.y), m = vec3(.1125, .2, .02); float g = 1. - t, e = g * g * g; vec2 bo = boe(); if (bo.x > 0.) { float cb = cos(bo.x), sb = sin(bo.x); vec2 yz = q.yz - vec2(.39, 0.); q.yz = vec2(yz.x * cb + yz.y * sb, -yz.x * sb + yz.y * cb) + vec2(.39, 0.); } float fg = bo.y * bo.y; if (fg > 0.) q = drehZ(aZuf.zxy, fg * 9.) * (q - m) + m + fg * vec3(9., 3.5 * aZuf.y - 1., 2.6 + 3. * aZuf.x);
  q = drehZ(aZuf.xyz, e) * (q - m) + m;
  q += vec3(aOrt.x + e * (aZuf.w - .5) * 1.4, aOrt.y - e * (.9 + aZuf.x), .1 + e * (1.5 + aZuf.y * 1.6) + .012 * sin(min(t * 1.02, 1.) * 9.42) * g); return t <= 0. || bo.y >= 1. ? vec3(0., -80., 0.) : aufDach(q, aOrt.z); }
vec3 ziegelNormale(vec3 n, float t) { float g = 1. - t; vec3 v = vec3(n.x, -n.z, n.y); vec2 bo = boe(); if (bo.x > 0.) { float cb = cos(bo.x), sb = sin(bo.x); v.yz = vec2(v.y * cb + v.z * sb, -v.y * sb + v.z * cb); } return dachRichtung(drehZ(aZuf.xyz, g * g * g) * drehZ(aZuf.zxy, bo.y * bo.y * 9.) * v, aOrt.z); }
`;
/* ---------------------------------------------------------------- Oberflächen */
export const BILD = { holz: { value: null }, klinker: { value: null }, ton: { value: null }, faser: { value: null }, atlas: { value: null }, boden: { value: null }, bodenAO: { value: null } };
const S = { // Name: hell, dunkel, Bild, Wiederholungen je Meter, Rauheit, Metall
  holz: ['#e2b983', '#9b6436', 'holz', [.5, 2], .74, 0], eiche: ['#b98a5c', '#6d4527', 'holz', [.5, 2], .6, 0], stein: ['#e9e2d6', '#a8988a', 'klinker', [1, 1], .93, 0], ziegel: ['#b65f42', '#7c3b28', 'ton', [2.2, 2.2], .68, 0],
  rolle: ['#5b3529', '#46281f', 'ton', [1, 1], .8, 0], zink: ['#a7aeb4', '#8b939a', 'ton', [1.7, 1.7], .42, .62], zink_dunkel: ['#626b74', '#505961', 'ton', [1.7, 1.7], .60, .25], kantblech: ['#93a4b4', '#788b9d', 'ton', [1.3, 1.3], .36, .70], daemmung: ['#dcb984', '#8d6a40', 'faser', [2, 2], .96, 0], bahn: ['#5d6b7c', '#3f4b59', 'faser', [2, 2], .62, 0],
  rahmen: ['#2b2b2d', '#1f1f21', 'ton', [2, 2], .42, 0], modulrahmen: ['#191a1d', '#101114', 'ton', [2, 2], .34, .4], beton: ['#c9c4bb', '#a7a29a', 'ton', [1, 1], .9, 0], dunkel: ['#101011', '#0b0b0c', 'ton', [1, 1], .8, 0],
  feder: ['#1b1b1e', '#0d0d0f', 'faser', [9, 9], .40, 0], schnabel: ['#f3a02c', '#d97a12', 'ton', [9, 9], .42, 0], rinde: ['#5a4a40', '#33291f', 'ton', [9, 9], .7, 0], glas: ['#07080a', '#07080a', 'ton', [1, 1], .06, 0], pv: ['#0d1220', '#0a0e19', 'ton', [1, 1], .045, 0], platte: ['#d0c9bd', '#bfb7ab', 'ton', [.9, .9], .86, 0], boden: ['#d8d3c9', '#cec8bd', 'ton', [.35, .35], .94, 0],
};
const zwischen = new Map();
/** Baut eine Oberfläche. opt: ziegel (Flug im Shader), atlas ("wand": gebackenes Licht), ecke (Schatten je Eckpunkt), doppelt, oben (Oberseite liegt frei) */
export function stoff(name, opt = {}) {
  const schl = name + JSON.stringify(opt, (k, v) => k === 'hoch' || k === 'offen' ? 1 : k === 'fuss' ? v.name : k === 'tiefe' ? 1 : v); if (zwischen.has(schl)) return zwischen.get(schl);
  const [a, b, bild, m, rau, met] = S[name], mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: rau, metalness: met, side: opt.doppelt ? T.DoubleSide : T.FrontSide, dithering: true });
  const U = { uA: { value: farbe(a) }, uB: { value: farbe(b) }, uMass: { value: new T.Vector2(...m) }, tBild: BILD[bild], uWelle: opt.ziegel?.welle || { value: 99 }, uFlug: { value: 1.7 }, uBoe: L.uSturm, uUhr: L.uZeit, uAOaus: opt.offen || { value: 1 }, uFein: { value: opt.fein ?? 1 }, uHoch: opt.hoch || { value: 99 }, uFuss: opt.fuss || { value: new T.Vector3() }, uTiefe: opt.tiefe || { value: new T.Vector2() } }; mat.userData.U = U; if (opt.fuss) mat.transparent = true;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, L, U, { tAtlas: BILD.atlas, tBoden: BILD.boden, tBodenAO: BILD.bodenAO });
    const def = (opt.ziegel ? '#define ZIEGEL\n' : '') + (opt.atlas ? '#define ATLAS\n' : '') + (opt.ecke ? '#define ECKE\n' : '') + (name === 'pv' ? '#define PV\n' : '') + (name === 'boden' || opt.boden ? '#define BODEN\n' : '') + (name === 'stein' ? '#define STEIN\n' : '') + (name === 'bahn' ? '#define BAHN\n' : '') + (name === 'daemmung' ? '#define FASER\n' : '') + (name === 'feder' ? '#define FEDER\n' : '') + (opt.hoch ? '#define HOCH\n' : '') + (opt.tiefe ? '#define TIEFE\n' : '') + (opt.grob ? '#define GROB\n' : '') + (opt.fuss ? '#define FUSS\n' : '') + (opt.oben ? '#define OBEN\n' : '');
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${def}attribute vec2 uvA; varying vec3 vWelt; varying vec2 vM, vL; varying float vTon; float wurf(float n) { n = fract((n + 1.) * .1031); n *= n + 33.33; n *= n + n; return fract(n); }\n#ifdef ZIEGEL\n${ZIEGEL}\n#endif`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n#ifdef ZIEGEL\nfloat zt = ziegelZeit(); objectNormal = ziegelNormale(objectNormal, zt);\n#endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvM = uv; vL = uvA; vTon = 0.;\n#ifdef ZIEGEL\ntransformed = ziegelOrt(transformed, zt); vTon = aZuf.w; vM += aZuf.xy * 7.; vL = mix(vec2(1.), uvA, zt * zt);\n#endif\n#ifdef BAHN\nvL = vec2(1.); if (uvA.x < 0.) { vL = vec2(0., uv.y * length(modelMatrix[2].xyz)); vM.x *= length(modelMatrix[0].xyz) / 11.25; vM += vec2(.37, .61) * floor(modelMatrix[3].y * 2. + .5); }\n#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq; vTon = wurf(float(gl_InstanceID));\n#ifndef PV\nvM += vec2(vTon * 3.7, wurf(vTon * 97.) * 1.9);\n#endif\n#endif\nvWelt = (modelMatrix * wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#ifdef HOCH\n{ float reihe = floor(vWelt.y * 12.), stein = floor(vM.x * 4. + .5 * mod(reihe, 2.)); if (vWelt.y > uHoch + (fract(sin(stein * 12.9 + reihe * 78.2) * 437.5) - .5) * .30) discard; }\n#endif').replace('#include <common>', `#include <common>\n${def}${HIMMEL}
uniform vec3 uA, uB; uniform vec2 uMass; uniform sampler2D tBild, tAtlas, tBoden, tBodenAO; uniform float uAn[8], uAOaus, uFein, uHoch; uniform vec3 uFuss; uniform vec2 uTiefe; varying vec3 vWelt; varying vec2 vM, vL; varying float vTon; float ao = 1.; vec3 lampe = vec3(0.); float gGlatt = 0.;
const vec3 WARM = vec3(1., .56, .24);
float linie(float x, float b) { float w = fwidth(x) * .9 + 1e-5, d = abs(x); return clamp((b + w * .5 - d) / w, 0., 1.) * min(1., b * 2. / w + .15); }`)
      .replace('#include <map_fragment>', `
vec2 mUV = vM * uMass; vec3 tb = texture2D(tBild, mUV).rgb;
#ifdef FASER
tb.b = .55 + (tb.b - .55) * .5 + (texture2D(tBild, mat2(.8, .6, -.6, .8) * mUV * .23).b - .55) * .45;   // zwei Maßstäbe: Das Fleckenmuster wiederholt sich nicht sichtbar
#endif
vec3 grund = mix(uA, uB, clamp(tb.b * 1.15, 0., 1.));
#ifdef BAHN
if (vL.x < .5) { grund *= mix(.66, 1., smoothstep(0., .02, vL.y)); grund = mix(grund, vec3(.38, .45, .52), linie(vL.y - 1.352, .0035) * smoothstep(.40, .46, abs(fract(vWelt.x * 5.) - .5) + .16) * .9); }   // Überlappung und Markierungslinie
#endif
#ifdef ZIEGEL
grund *= .95 + .10 * vTon; grund = mix(grund, grund * vec3(.88, .84, .83), step(.94, fract(vTon * 13.7)) * .7);
#endif
#ifdef USE_INSTANCING
grund *= .93 + .14 * vTon;
#endif
#ifdef PV
{ vec2 q = vM - vec2(.012); float bz = (1.110) / 6., hz = (1.738 - .012) / 18.; float yy = q.y > .869 ? q.y - .006 : q.y + .006; vec2 z = vec2(q.x / bz, (q.y > .869 ? q.y - .012 : q.y) / hz); vec2 f = fract(z); vec2 k = min(f, 1. - f) * vec2(bz, hz);
  float fuge = max(linie(k.x, .0011), linie(k.y, .0009)); fuge = max(fuge, linie(q.y - .869, .006)); float dr = abs(fract(f.x * 10.) - .5) * bz / 10., fwd = fwidth(q.x); float draht = clamp(1. - fwd / .004, 0., 1.) * linie(dr, .00022);
#ifdef GROB
  fuge = 0.; vec2 qg = vM / .186, kg = min(fract(qg), 1. - fract(qg)) * .186; fuge = max(linie(kg.x, .0045), linie(kg.y, .0045)); grund = mix(vec3(.010, .014, .028), vec3(.30, .32, .35), fuge * .8);
#else
  grund = mix(grund * (.92 + .16 * fract(sin(dot(floor(z), vec2(12.9, 78.2))) * 43758.5)), vec3(.0035, .004, .006), fuge); grund = mix(grund, vec3(.16, .17, .19), draht * .5);
#endif
  gGlatt = 1.; }
#endif
#ifdef BODEN
vec2 bUV = vWelt.xz / 36. + .5; float innen = step(abs(bUV.x - .5), .5) * step(abs(bUV.y - .5), .5); ao = mix(1., texture2D(tBodenAO, bUV).r, innen); vec3 bl = texture2D(tBoden, bUV).rgb * innen; bl *= bl; lampe = WARM * (bl.r * uAn[0] + bl.g * uAn[1] + bl.b * uAn[2]) * 5.; 
#endif
#ifdef ATLAS
{ vec3 at = texture2D(tAtlas, vL).rgb; ao = at.r;
#ifdef OBEN
ao = mix(ao, .46, step(.2, (vec4(vNormal, 0.) * viewMatrix).y));   // Oberseite der Bretter: gebacken unter dem fertigen Dach, zu sehen ist sie nur ohne Ziegel
#endif
at *= at; lampe = WARM * (at.g * max(uAn[0], uAn[1]) + at.b * uAn[2]) * 1.6; }
#endif
#ifdef ECKE
ao = vL.x;
#endif
ao = mix(1., ao, uAOaus); diffuseColor.rgb = grund * (1. - .30 * uSturm);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (tb.b - .4) * .25 * (1. - gGlatt), .04, 1.) * (1. - .52 * uSturm * (1. - gGlatt));`)
      .replace('#include <normal_fragment_maps>', `
{ vec2 nn = (tb.rg * 2. - 1.) * uFein;
#ifdef PV
  nn *= .0;
#endif
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(mUV), s1 = dFdy(mUV); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), tt = q1p * s0.x + q0p * s1.x, bb = q1p * s0.y + q0p * s1.y; float de = max(dot(tt, tt), dot(bb, bb)), sk = de == 0. ? 0. : inversesqrt(de) * faceDirection; normal = normalize(normal + (tt * nn.x + bb * nn.y) * sk); }`)
      .replace('#include <lights_fragment_maps>', `
#if defined( RE_IndirectDiffuse )
{ vec3 wn = inverseTransformDirection(normal, viewMatrix); irradiance += PI * (himmelMatt(wn) + lampe / max(ao, .35)); }
#endif
#if defined( RE_IndirectSpecular )
{ vec3 wr = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); radiance += himmelGlanz(wr, material.roughness)
#ifdef PV
* mix(.80, 1., pow(clamp(1. - dot(normal, geometryViewDir), 0., 1.), 3.))
#endif
; iblIrradiance += PI * himmelMatt(inverseTransformDirection(normal, viewMatrix)); }
#endif`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix(1., clamp(ao * 1.6, 0., 1.), .45); reflectedLight.indirectSpecular *= mix(1., clamp(ao * 1.25 - .1, 0., 1.), .9);
#ifdef TIEFE
{ float ti = uTiefe.x * smoothstep(.10, .45, uTiefe.y - vWelt.x); reflectedLight.directDiffuse *= 1. - .94 * ti; reflectedLight.directSpecular *= 1. - ti; reflectedLight.indirectDiffuse *= 1. - .30 * ti; }
#endif
#ifdef PV
reflectedLight.directSpecular *= .05;
#endif`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n{ vec4 ne = nebel(vWelt); gl_FragColor.rgb = mix(gl_FragColor.rgb, ne.rgb, ne.a);\n#ifdef BODEN\nfloat fe = smoothstep(16., 62., length(vWelt.xz)); vec3 dd = normalize(vWelt - cameraPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(himmel(normalize(vec3(dd.x, .012, dd.z)), .25), ne.rgb, ne.a), fe);\n#endif\n#ifdef FUSS\nvec2 fq = vec2(vWelt.z, vWelt.y - uFuss.x) / uFuss.y; float fr = texture2D(tRausch, fq * vec2(.11, .20) + uZeit * vec2(.011, .004)).r * .65 + texture2D(tRausch, fq * vec2(.31, .52) - uZeit * vec2(.007, .005)).g * .35; gl_FragColor.a *= smoothstep(.02, max(uFuss.z, .03), fq.y + (fr - .5) * .30);\n#endif\n}`);
    if (opt.nach) opt.nach(s);
  };
  mat.customProgramCacheKey = () => 'dach-' + schl; zwischen.set(schl, mat); return mat;
}
/** Tiefenbild der Ziegel (für den Schatten) mit demselben Flug wie im Bild */
export function ziegelTiefe(welle) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uWelle: welle, uFlug: { value: 1.7 }, uBoe: L.uSturm, uUhr: L.uZeit }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ZIEGEL).replace('#include <begin_vertex>', 'vec3 transformed = ziegelOrt(position, ziegelZeit());'); };
  m.customProgramCacheKey = () => 'dach-tiefe'; return m;
}
export const bildschirm = /* glsl */`\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb += korn(gl_FragCoord.xy) / 255.;`;
