/* Vorlage "Bauunternehmen" – die Szene: Kran, LKW, Container (3D) und das Haus (Bilder im Shader).
   Ein WebGL-Kontext, eine Leinwand. film.js sagt, an welcher Stelle (u, in Bildschirmhöhen) der Film steht. */
import * as T from '../3d/three.module.min.js';

export const PLAN = { ab: [0, 1.15], loes: [1.12, 1.42], dreh: [1.3, 1.85], band: [1.7, 3.3], fahrt: [3.25, 4.05], tuer: [3.95, 4.4], rein: [4.25, 5.2], vorn: [4.72, 5.12],
  bau: [5.3, 6.75], licht: [6.55, 7.0], flug: [7.25, 8.35], zimmer: [8.27, 8.47], wisch: [9.05, 9.6], plakat: [9.6, 10.15], ende: 10.2 };

const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const misch = (a, b, t) => a + (b - a) * t;

/* Weiche Kurve durch Stützpunkte ohne Überschwingen (monoton kubisch). punkte: [[u, a, b, …], …] */
function spur(punkte) {
  const n = punkte.length, m = punkte[0].length - 1, x = punkte.map(p => p[0]), s = [];
  for (let c = 1; c <= m; c++) {
    const y = punkte.map(p => p[c]), h = [], d = [], k = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = x[i + 1] - x[i]; d[i] = (y[i + 1] - y[i]) / h[i]; }
    for (let i = 1; i < n - 1; i++) k[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
    s.push({ y, k });
  }
  return (u, aus = []) => {
    let i = 0; while (i < n - 2 && u > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = klemm((u - x[i]) / h), t2 = t * t, t3 = t2 * t;
    for (let c = 0; c < m; c++) { const { y, k } = s[c]; aus[c] = (1 + 2 * t3 - 3 * t2) * y[i] + (t3 - 2 * t2 + t) * h * k[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * k[i + 1]; }
    return aus;
  };
}

/* ---------------------------------------------------------------- Kamera: Ziel x y z, Abstand, Winkel, Höhe, Öffnung, Versatz nach oben */
const KAMERA = {
  quer: spur([
    [0, -1.75, 15.55, -1.0, 28, 0, 0, 24, 0.02], [0.28, -1.6, 14.9, -1.0, 28.6, 0, 0, 24, 0.02], [0.72, -0.4, 7.2, -1, 32, 0, 0, 24, 0.1], [1.15, 0, 2.1, 0, 35, 0, 0, 24, 0.26], [1.85, 0, 2.1, 0, 32, 0, 0, 24, 0.24],
    [3.25, 0, 2.1, 0, 30, 0, 0, 24, 0.22], [3.62, -1.5, 2.4, 0, 19, -42, 2.2, 27, 0.12], [3.95, -4.4, 2.35, 0, 11.2, -84, 1.0, 33, 0.0], [4.25, -4.8, 2.5, 0, 9.4, -90, 0.35, 36, 0], [4.6, -3.6, 2.6, 0, 4.4, -90, 0.05, 48, 0],
    [4.86, -0.2, 2.6, 0, 3.4, -90, 0, 54, 0], [5.2, 3.6, 2.6, 0, 1.9, -90, 0, 54, 0]]),
  hoch: spur([
    [0, -2.6, 16.2, -1.0, 82, 0, 0, 24, 0.06], [0.28, -2.4, 15.4, -1.0, 80, 0, 0, 24, 0.06], [0.72, -0.4, 7.6, -1, 60, 0, 0, 24, 0.2], [1.15, 0, 2.1, 0, 52, 0, 0, 24, 0.32], [1.85, 0, 2.1, 0, 57, 0, 0, 24, 0.31],
    [3.25, 0, 2.1, 0, 56, 0, 0, 24, 0.31], [3.62, -1.5, 2.4, 0, 34, -42, 3.4, 27, 0.14], [3.95, -4.4, 2.35, 0, 19, -84, 1.4, 34, 0.0], [4.25, -4.8, 2.5, 0, 13, -90, 0.4, 42, 0], [4.6, -3.6, 2.6, 0, 4.6, -90, 0.05, 62, 0],
    [4.86, -0.2, 2.6, 0, 3.4, -90, 0, 66, 0], [5.2, 3.6, 2.6, 0, 1.9, -90, 0, 66, 0]])
};

/* ---------------------------------------------------------------- Schlüsselbilder des Fensterflugs: Bild i → Bild i+1 (Maßstab, Fluchtpunkt), gemessen im Film */
const FLUG = { W: 1248, H: 704, F0: [.751583, -3.4463, -3.0622] };          // F0: Foto (1672 × 941) → erstes Filmbild
const SCHRITTE = [[1.17970, -112.945, -88.148], [1.18107, -113.315, -72.218], [1.17315, -108.279, -70.791], [1.17977, -112.911, -74.330], [1.18225, -113.051, -70.353], [1.18421, -115.996, -70.779], [1.18154, -116.839, -69.287],
  [1.17544, -111.447, -67.389], [1.18321, -114.159, -71.207], [1.17627, -107.327, -69.288], [1.17677, -105.636, -70.074], [1.16974, -100.767, -67.144], [1.18096, -107.907, -72.977]];

const BILDSCHIRM = 'varying vec2 vUv; void main(){ vUv = vec2(uv.x, 1. - uv.y); gl_Position = vec4(position.xy, 0., 1.); }';

export async function baue(leinwand, { hoch = false, pfad = 'assets/', sparsam = false, melde = () => {} } = {}) {
  const r = new T.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]standbild\b/.test(location.search) });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0; r.autoClear = false; r.setClearColor(0xffffff, 0);
  if (!/[?&]debug\b/.test(location.search)) r.debug.checkShaderErrors = false;

  /* --- Laden */
  const bild = async (n, farbe) => {
    const a = await fetch(pfad + n); if (!a.ok) throw new Error(n);
    const b = await createImageBitmap(await a.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const t = new T.Texture(b); t.flipY = false; t.colorSpace = farbe ? T.SRGBColorSpace : T.NoColorSpace; t.needsUpdate = true; return t;
  };
  const lader = new T.GLTFLoader(); lader.setMeshoptDecoder(T.MeshoptDecoder);
  const modell = async () => {                                              // mit echtem Ladestand
    const a = await fetch(pfad + '3d/modell.glb'); if (!a.ok) throw new Error('modell.glb');
    const ganz = 1312340, teile = []; let da = 0; const l = a.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); da += value.length; melde(Math.min(1, da / ganz)); }
    return lader.parseAsync(await new Blob(teile).arrayBuffer(), '');
  };
  const [glb, seite, ao, schatten] = await Promise.all([modell(), bild('3d/seite.webp', true), bild('3d/ao.webp'), bild('3d/schatten.webp')]);
  seite.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); ao.channel = 1;

  /* --- Studio: helle Halle mit Lichtbändern, daraus Spiegelungen */
  const studio = new T.Scene(), kasten = new T.BoxGeometry();
  const licht = (f, p, s) => { const m = new T.Mesh(kasten, new T.MeshBasicMaterial({ color: new T.Color(f, f, f * 1.02), side: T.DoubleSide })); m.position.set(...p); m.scale.set(...s); studio.add(m); };
  licht(.62, [0, 0, 0], [40, 24, 40]); licht(.20, [0, -11, 0], [40, .1, 40]);
  licht(5.2, [0, 11, 6], [22, .1, 4]); licht(3.4, [0, 11, -8], [26, .1, 3]); licht(3.2, [-19, 3, 4], [.1, 12, 7]); licht(3.6, [19, 4, 8], [.1, 13, 6]); licht(2.0, [6, 5, 19], [14, 6, .1]); licht(1.7, [-12, 2, 19], [4, 12, .1]);
  const pm = new T.PMREMGenerator(r), umfeld = pm.fromScene(studio, .025, .1, 60).texture; pm.dispose();

  const S = new T.Scene(); S.environment = umfeld; S.environmentIntensity = .92;
  const sonne = new T.DirectionalLight(0xffffff, 1.5); sonne.position.set(6, 12, 14); S.add(sonne);
  const K = new T.PerspectiveCamera(24, 1, .1, 260);

  /* --- Material */
  const innen = { uAo: { value: ao }, uVorn: { value: 0 }, uHinten: { value: 1 }, uPk: { value: new T.Vector3() } };
  const innenMat = (f, rau) => new T.ShaderMaterial({ uniforms: { ...innen, uF: { value: new T.Color(f) }, uRau: { value: rau } }, side: T.DoubleSide,
    vertexShader: 'attribute vec2 uv1; varying vec2 vA; varying vec3 vN, vP; void main(){ vA = uv1; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uAo; uniform float uVorn, uHinten, uRau; uniform vec3 uF, uPk; varying vec2 vA; varying vec3 vN, vP;
      vec3 fenster(float x, vec3 n, vec3 farbe){ vec3 l = vec3(x, 2.55, 0.) - vP; float d = length(l); l /= d; float nl = max(dot(n, l), 0.) + .16 * (1. - smoothstep(.4, 3.2, d));
        vec3 v = normalize(uPk - vP), h = normalize(l + v); float gl = pow(max(dot(n, h), 0.), 24.) * uRau;
        return farbe * (nl * 1.5 / (1. + .16 * d * d) + .26 / (1. + .34 * d) + gl * 1.6 / (1. + .1 * d * d)); }
      void main(){ vec3 n = normalize(vN); if (dot(n, uPk - vP) < 0.) n = -n; float a = texture2D(uAo, vA).r; a = mix(.35, 1., a);
        vec3 l = vec3(.016, .026, .05) + fenster(1.25, n, vec3(.50, .86, 1.32)) * uVorn + fenster(-5.2, n, vec3(1., .98, .95)) * uHinten;
        vec3 c = uF * l * a * 1.5; c = 1. - exp(-c * 1.5); c = pow(c, vec3(1. / 2.2)); gl_FragColor = vec4(c, 1.); }` });
  const std = (f, me, ra, x = {}) => new T.MeshStandardMaterial({ color: f, metalness: me, roughness: ra, aoMap: ao, aoMapIntensity: 1, ...x });
  const phy = (f, me, ra, x = {}) => new T.MeshPhysicalMaterial({ color: f, metalness: me, roughness: ra, aoMap: ao, aoMapIntensity: 1, ...x });
  const MAT = {
    lack: phy(0x1c1f24, .3, .42, { clearcoat: 1, clearcoatRoughness: .07 }), schwarz: std(0x101113, 0, .62), rahmen: std(0x17181b, .45, .5), orange: phy(0xff5204, 0, .45, { clearcoat: .6, clearcoatRoughness: .2 }),
    glas: phy(0x07090c, 0, .05, { clearcoat: 1, clearcoatRoughness: .02 }), chrom: std(0xc9ced4, 1, .2), felge: std(0xb4b9c0, .95, .32), gummi: std(0x131314, 0, .9), licht: std(0xf3f7ff, 0, .15, { emissive: 0xdfeaff, emissiveIntensity: .75 }),
    blink: std(0xff8a12, 0, .3, { emissive: 0xff7a00, emissiveIntensity: .25 }), rueck: std(0xd3140f, 0, .25, { emissive: 0xff1a10, emissiveIntensity: .45 }), cont: std(0x181a1e, .25, .55), boden: innenMat(0x6b6a68, .25), innen: innenMat(0x8fa2b6, .5),
    kran: std(0xf4551a, 0, .5, { aoMap: null }), grau: std(0x3b4046, .5, .45), seil: std(0x2a2d31, .6, .5, { aoMap: null }), beton: std(0x9ea1a2, 0, .85, { aoMap: null }), seite: std(0xffffff, .2, .5, { map: seite }), schild: std(0xe9eaec, 0, .5), tinte: std(0x15181d, 0, .5, { aoMap: null })
  };
  const contInnen = innenMat(0x20242b, .3);
  glb.scene.traverse(o => { if (o.isMesh) { const n = o.material.name; o.material = MAT[n] || MAT.schwarz; o.frustumCulled = false; } });
  const teile = {}; glb.scene.traverse(o => { if (o.name) teile[o.name] = o; });
  const teil = n => { const o = teile[n]; if (!o) throw new Error('Teil fehlt: ' + n); return o; };
  const gruppe = (...o) => { const g = new T.Group(); o.forEach(x => g.add(x)); return g; };
  const lade = () => new T.Group();

  /* --- Aufbau: lkw dreht um seine Mitte */
  const PIV = 1.2, lkw = lade(), fahrzeug = lade(), raeder = ['rad_v_l', 'rad_v_r', 'rad_h0_l', 'rad_h0_r', 'rad_h1_l', 'rad_h1_r', 'rad_h2_l', 'rad_h2_r'].map(teil);
  fahrzeug.add(teil('zugmaschine'), teil('auflieger'), ...raeder); fahrzeug.position.x = PIV;
  const cont = gruppe(teil('container')), tuer = {}; ['vl', 'vr', 'hl', 'hr'].forEach(k => { tuer[k] = teil('tuer_' + k); cont.add(tuer[k]); });
  const haken = teil('haken'), kette = teil('kette'), hub = lade(), hakenDreh = gruppe(haken); hakenDreh.rotation.y = Math.PI / 2; hub.add(hakenDreh, kette);
  lkw.add(fahrzeug, cont, hub); S.add(lkw);
  const wort = gruppe(teil('kran_wort'), teil('ch_wort'), teil('unterzeile')); S.add(wort);
  const kran = teil('kran'); S.add(kran);
  const vornTeile = []; [tuer.vl, tuer.vr].forEach(t => t.traverse(o => { if (o.isMesh) vornTeile.push([o, o.material]); })); teil('container').traverse(o => { if (o.isMesh && o.material === MAT.cont) vornTeile.push([o, o.material]); });
  let drinnen = false; const setzeDrinnen = an => { if (an !== drinnen) { drinnen = an; vornTeile.forEach(([o, m]) => { o.material = an ? contInnen : m; }); } };

  /* --- Dunkler Boden mit weichem Schatten */
  const bodenU = { uS: { value: schatten }, uW: { value: 0 }, uC: { value: new T.Color(0x12161b) }, uFern: { value: 0 } };
  const bodenG = new T.PlaneGeometry(1, 1); bodenG.rotateX(-Math.PI / 2);
  const boden = new T.Mesh(bodenG, new T.ShaderMaterial({ uniforms: bodenU, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uS; uniform float uW, uFern; uniform vec3 uC; varying vec3 vP; void main(){ float c = cos(uW), s = sin(uW); vec2 q = vec2(c * vP.x - s * vP.z, s * vP.x + c * vP.z);
      vec2 t = vec2((q.x - .2) / 14. + .5, q.y / 6. + .5); float a = (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) ? texture2D(uS, t).r : 1.; a = mix(.25, 1., a);
      vec3 f = pow(uC, vec3(1. / 2.2)); gl_FragColor = vec4(f * a, 1.); }` })); S.add(boden);

  /* --- Lichtspalt zwischen den vorderen Türen */
  const spaltU = { uA: { value: 0 }, uB: { value: .02 } };
  const spalt = new T.Mesh(new T.PlaneGeometry(2.6, 2.5), new T.ShaderMaterial({ uniforms: spaltU, transparent: true, depthWrite: false, depthTest: false, blending: 2,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uA, uB; varying vec2 vUv; void main(){ float x = abs(vUv.x) * 2.6, y = 1. - smoothstep(.40, .485, abs(vUv.y)); float k = (1. - smoothstep(uB, uB + .012, x)) + .32 * exp(-max(x - uB, 0.) * 9.) + .10 * exp(-max(x - uB, 0.) * 2.4); gl_FragColor = vec4(vec3(.80, .93, 1.1) * k * uA * y, 1.); }' }));
  spalt.rotation.y = -Math.PI / 2; spalt.position.set(1.19, 2.55, 0); S.add(spalt);

  /* ---------------------------------------------------------------- Bilder: Haus wächst, Flug, Zimmer */
  const B = new T.Scene(), BK = new T.OrthographicCamera(), flaeche = new T.PlaneGeometry(2, 2), leer = new T.Texture(); 
  const quad = m => { const q = new T.Mesh(flaeche, m); q.frustumCulled = false; q.visible = false; B.add(q); return q; };
  const aus = hoch ? new T.Vector2(1 / .46, -.27 / .46) : new T.Vector2(1, 0);          // Ausschnitt fürs Handy: mittlere 46 %
  const hausU = { tP: { value: leer }, tF: { value: leer }, tR: { value: leer }, tK: { value: leer }, tM: { value: leer }, uS: { value: new T.Vector4(1, 1, 0, 0) }, uAus: { value: aus }, uE: { value: 0 }, uKran: { value: 1 }, uFas: { value: 0 }, uL: { value: 0 }, uG: { value: 0 }, uZeit: { value: 0 }, uWolke: { value: 0 }, uHell: { value: 1 } };
  const haus = quad(new T.ShaderMaterial({ uniforms: hausU, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: BILDSCHIRM, fragmentShader: `
    uniform sampler2D tP, tF, tR, tK, tM; uniform vec4 uS; uniform vec2 uAus; uniform float uE, uKran, uFas, uL, uG, uZeit, uWolke, uHell; varying vec2 vUv;
    vec2 A(vec2 q){ return vec2(clamp(q.x * uAus.x + uAus.y, 0., 1.), clamp(q.y, .001, .999)); }
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    void main(){
      vec2 q = vUv * uS.xy + uS.zw, a = A(q); float y = q.y * 941.; vec3 m = texture2D(tM, a).rgb; vec3 p = texture2D(tP, a).rgb, f = texture2D(tF, a).rgb;
      if (uWolke > .001) { float hh = clamp(1. - q.y / .74, 0., 1.); vec2 w = vec2(q.x * 3.2 / (.35 + hh) - uZeit, q.y * 7. / (.35 + hh)); float c = smoothstep(.36, .74, fbm(w + fbm(w * .7) * .8)) * smoothstep(0., .16, hh) * smoothstep(-.02, .10, p.b - p.r) * uWolke;
        vec3 wf = mix(p * .62, vec3(.60, .66, .80), .35 + .35 * fbm(w * 1.7 + 3.)); p = mix(p, wf, c * .84); f = mix(f, wf, c * .84 * (1. - m.r)); }
      vec3 k = texture2D(tK, a).rgb, c = mix(p, k, m.b * uKran);
      float E[9]; E[0] = 915.; E[1] = 837.; E[2] = 751.; E[3] = 664.; E[4] = 577.; E[5] = 490.; E[6] = 406.; E[7] = 321.; E[8] = 230.;
      for (int e = 0; e < 8; e++) { float t = clamp((uE - float(e)) / 1.45, 0., 1.); t = t * t * (3. - 2. * t); if (t <= 0.) break;
        float yy = y + (1. - t) * 30.; float o = e < 7 ? E[e + 1] : 150., u = e == 0 ? 920. : E[e]; if (yy < o || yy >= u) continue;
        vec2 b = A(vec2(q.x, yy / 941.)); c = mix(c, texture2D(tR, b).rgb, texture2D(tM, b).g * min(1., t * 1.6)); }
      float warm = smoothstep(.07, .235, f.r - f.b) * m.r; vec3 dunkel = f * (1. - .72 * warm) * pow(vec3(.82, 1., 1.25), vec3(warm));
      float zelle = h(floor(vec2(q.x * 1672. / 48.5, (q.y * 941. - 230.) / 86.))); float l = smoothstep(0., .22, uL * 1.22 - zelle); vec3 g = mix(dunkel, f, l);
      float kante = mix(945., 205., uFas); c = mix(c, g, m.r * smoothstep(-9., 9., y - kante)); c = mix(c, g, uG); c = mix(c, vec3(.0706, .0863, .1059), smoothstep(.985, 1.05, q.y));      // unter dem Bild (nur Hochformat): dunkel wie das Textfeld
      gl_FragColor = vec4(c * uHell, 1.); }` }));
  const flugU = { tA: { value: leer }, tB: { value: leer }, uA0: { value: new T.Vector3() }, uA1: { value: new T.Vector3() }, uB0: { value: new T.Vector3() }, uB1: { value: new T.Vector3() }, uAus: { value: aus }, uM: { value: 0 }, uHell: { value: 1 } };
  const flug = quad(new T.ShaderMaterial({ uniforms: flugU, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: BILDSCHIRM, fragmentShader: `
    uniform sampler2D tA, tB; uniform vec3 uA0, uA1, uB0, uB1; uniform vec2 uAus; uniform float uM, uHell; varying vec2 vUv;
    void main(){ vec3 p = vec3(vUv, 1.); vec2 a = vec2(dot(uA0, p), dot(uA1, p)), b = vec2(dot(uB0, p), dot(uB1, p));
      vec2 r = min(b, 1. - b); float k = uM * smoothstep(.0, .06, min(r.x, r.y)); vec2 z = vec2(uAus.x, 1.), o = vec2(uAus.y, 0.);
      vec3 u = vec3(.0706, .0863, .1059), A = mix(texture2D(tA, clamp(a * z + o, .001, .999)).rgb, u, smoothstep(.985, 1.05, a.y)), B = mix(texture2D(tB, clamp(b * z + o, .001, .999)).rgb, u, smoothstep(.985, 1.05, b.y));
      gl_FragColor = vec4(mix(A, B, k) * uHell, 1.); }` }));
  const zimmerU = { tZ: { value: leer }, uS: { value: new T.Vector4(1, 1, 0, 0) }, uAus: { value: aus }, uA: { value: 0 }, uR: { value: new T.Vector4() }, uW: { value: 0 } };
  const zimmer = quad(new T.ShaderMaterial({ uniforms: zimmerU, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: BILDSCHIRM, fragmentShader: `
    uniform sampler2D tZ; uniform vec4 uS, uR; uniform vec2 uAus; uniform float uA, uW; varying vec2 vUv;
    void main(){ vec2 q = vUv * uS.xy + uS.zw; vec3 c = texture2D(tZ, clamp(vec2(q.x * uAus.x + uAus.y, q.y), .001, .999)).rgb; vec2 d = abs(vUv - uR.xy) - uR.zw; float a = 1. - smoothstep(-.03, .05, max(d.x, d.y));
      c = mix(c, vec3(1., .86, .66), uW); gl_FragColor = vec4(c, mix(a, 1., smoothstep(.55, 1., uA)) * smoothstep(0., .34, uA)); }` }));

  const tex = {}, endung = hoch ? '-hoch.webp' : '.webp'; let da = false, flugDa = 0;
  const holeBild = async n => { const t = await bild('img/film/' + n + endung); t.generateMipmaps = !hoch && n.length > 3; t.minFilter = t.generateMipmaps ? T.LinearMipmapLinearFilter : T.LinearFilter; r.initTexture(t); tex[n] = t; return t; };
  const pause = () => new Promise(f => setTimeout(f, sparsam ? 60 : 16));
  /* Reihenfolge: erst das Haus, dann der Flug Bild für Bild (nie zwei auf einmal hochladen, sonst ruckelt es) */
  let fertigMelden; const bilderFertig = new Promise(f => { fertigMelden = f; });
  async function ladeBilder() {
    for (const n of ['platz', 'kran', 'masken', 'haus', 'rohbau']) { await holeBild(n); await pause(); }
    hausU.tP.value = tex.platz; hausU.tK.value = tex.kran; hausU.tM.value = tex.masken; hausU.tF.value = tex.haus; hausU.tR.value = tex.rohbau; da = true; neu = true;
    zimmerU.tZ.value = await holeBild('zimmer');
    for (let i = 1; i < 14; i++) { await holeBild('k' + String(i).padStart(2, '0')); flugDa = i; await pause(); }
    neu = true; fertigMelden();
  }

  let bw = 1, bh = 1, neu = true;
  function groesse(w, h, dpr) { bw = w; bh = h; r.setPixelRatio(dpr); r.setSize(w, h, false); neu = true; }

  /* Ausschnitt eines Bildes (Seitenverhältnis s), das die Fläche füllt; auf schmalen Geräten zeigt die Haus-Szene mehr Breite, darunter liegt Text */
  const fuell = (s, z = 1, cx = .5, cy = .5) => { const a = bw / bh; let x = 1, y = 1; if (a > s) y = s / a; else x = a / s; x /= z; y /= z; return [x, y, klemm(cx - x / 2, 0, 1 - x), klemm(cy - y / 2, 0, 1 - y)]; };
  const hausFenster = z => { if (!hoch) return fuell(1672 / 941, z, .5, .62); const a = bw / bh, x = .40, y = x * (1672 / 941) / a; return [x, y, .5023 - x / 2, 1.0 - y * .80]; };  // Boden bei 80 % der Höhe

  const v = [], zw = new T.Vector3(); let hakenU = 0;
  function zeichne(u, zeit = 0) {
    const Ku = hoch ? KAMERA.hoch : KAMERA.quer; Ku(Math.min(u, 5.2), v);
    if (hoch) { const e = Math.min(1, Math.max(.6, .503 / (bw / bh))), t = klemm((u - .45) / .65); v[3] *= e + (1 - e) * t * t * (3 - 2 * t); }      // Tablet hochkant: näher heran, damit der Name die Breite füllt
    const dreiD = u < 5.2, foto = u > 4.45;
    r.clear();
    /* ----- 3D */
    const az = v[4] * Math.PI / 180; K.fov = v[6]; K.aspect = bw / bh; K.updateProjectionMatrix(); K.projectionMatrix.elements[9] = -v[7]; K.projectionMatrixInverse.copy(K.projectionMatrix).invert();
    zw.set(v[0], v[1], v[2]); K.position.set(v[0] + Math.sin(az) * v[3], v[1] + v[5], v[2] + Math.cos(az) * v[3]); K.lookAt(zw); K.updateMatrixWorld();
    const imKasten = dreiD && K.position.x > -4.5 && u > 4.2;

    /* ----- Bilder */
    haus.visible = flug.visible = zimmer.visible = false;
    if (da && (imKasten || !dreiD)) {
      if (u < PLAN.flug[0]) {
        haus.visible = true;
        let z = 1; if (imKasten) { const d = Math.max(.05, 1.23 - K.position.x), o = 1.27 / (d * Math.tan(K.fov * Math.PI / 360)); z = klemm(o * 1.05, .3, 1); }
        const f = hausFenster(1); if (z < 1) { const cx = f[2] + f[0] / 2, cy = f[3] + f[1] / 2; f[0] /= z; f[1] /= z; f[2] = cx - f[0] / 2; f[3] = cy - f[1] / 2; }
        hausU.uS.value.set(...f);
        const b = klemm((u - PLAN.bau[0]) / (PLAN.bau[1] - PLAN.bau[0]));
        hausU.uE.value = klemm(b / .60) * 9.6; hausU.uFas.value = weich(.46, .98, b); hausU.uKran.value = 1 - weich(.86, .99, b); hausU.uG.value = weich(.92, 1, b); hausU.uL.value = klemm((u - PLAN.licht[0]) / (PLAN.licht[1] - PLAN.licht[0]));
        hausU.uZeit.value = u * 3.1; hausU.uWolke.value = weich(PLAN.bau[0] - .1, PLAN.bau[0] + .25, u) * (1 - weich(PLAN.bau[1] - .15, PLAN.licht[1], u));
        hausU.uHell.value = 1;
      } else flugBild(u);
    } else if (!dreiD || imKasten) { r.setClearColor(0x3d5a94, 1); r.clear(); r.setClearColor(0xffffff, 0); }
    if (haus.visible || flug.visible || zimmer.visible) r.render(B, BK);
    if (!dreiD) return;

    const cy = hoehe(u), los = weich(PLAN.loes[0], PLAN.loes[1], u), rot = -Math.PI / 2 * (1 - weich(PLAN.dreh[0], PLAN.dreh[1], u));
    const pend = 1 - weich(.7, 1.05, u), sw = Math.sin(zeit * 1.35) * .016 * Math.exp(-zeit * .62) * pend;   // schwingt nach dem Laden aus
    lkw.rotation.y = rot; cont.position.set(-3.03 + PIV, cy, 0); fahrzeug.visible = boden.visible = u > .35 && !imKasten; if (imKasten) boden.visible = false;
    const spitze = 4.65; hub.position.set(-3.03 + PIV, cy + spitze + los * los * 16, 0); hub.visible = u < PLAN.loes[1] + .05; kette.scale.set(1 - los * .72, 1, 1 - los * .72);
    /* Pendeln um einen hohen Punkt: Container und Haken gemeinsam */
    cont.rotation.x = sw; cont.position.z = -sw * 14; hub.rotation.x = sw; hub.position.z = -sw * (14 - spitze) ;
    wort.position.set(0, wortY(u), 1.05); wort.visible = u < 1.0;
    const kx = hoch ? -11.4 : -15.0; kran.visible = u < 2.7; kran.position.set(kx - weich(PLAN.dreh[0] + .1, 2.65, u) * 22, -12.6, hoch ? -9 : -13); kran.rotation.y = hoch ? -.98 : -.80;
    const weg = weich(PLAN.dreh[0], PLAN.dreh[1], u) * .8 + klemm(u - PLAN.dreh[1], 0, 1.7) * 14; for (const w of raeder) w.rotation.z = w.name.endsWith('_l') ? -weg / .52 : weg / .52;
    /* Boden: im Stand bis zur Kamera, bei der Fahrt ums Heck nur noch der Streifen unter dem LKW */
    const schmal = weich(3.32, 3.74, u), z0 = -1.55, z1 = misch(70, 1.55, Math.pow(schmal, .35)); boden.scale.set(260, 1, z1 - z0); boden.position.set(0, 0, (z0 + z1) / 2); bodenU.uW.value = rot;
    const auf = weich(PLAN.tuer[0], PLAN.tuer[1], u) * 1.95; tuer.hl.rotation.y = -auf; tuer.hr.rotation.y = auf;
    const vorn = weich(PLAN.vorn[0], PLAN.vorn[1], u) * 1.9; tuer.vl.rotation.y = vorn; tuer.vr.rotation.y = -vorn;
    innen.uPk.value.copy(K.position); innen.uHinten.value = .9 * (1 - weich(4.3, 4.68, u)); innen.uVorn.value = weich(4.6, 4.75, u) * .05 + weich(PLAN.vorn[0], PLAN.vorn[1], u) * 1.5; setzeDrinnen(u > 4.15);
    spalt.visible = u > 4.5 && u < 5.1; const luecke = 1.13 * (1 - Math.cos(Math.min(vorn, 1.57))); spaltU.uB.value = .008 + luecke; spaltU.uA.value = weich(4.5, 4.74, u) * (1 - weich(.004, .10, luecke));
    r.render(S, K);
  }
  const hoehe = u => 1.24 + 12.9 * (1 - weich(.05, 1.12, u)), wortY = u => 15.44 + weich(.12, .8, u) * 1.6;

  /* Flug: zwischen zwei Schlüsselbildern stufenlos zoomen und überblenden */
  const inv = a => [1 / a[0], -a[1] / a[0], -a[2] / a[0]], mal = (a, b) => [a[0] * b[0], a[0] * b[1] + a[1], a[0] * b[2] + a[2]];   // a nach b: x → s·x + t
  function flugBild(u) {
    const t = klemm((u - PLAN.flug[0]) / (PLAN.flug[1] - PLAN.flug[0])), n = SCHRITTE.length, zz = (t * t * (3 - 2 * t) * .35 + Math.pow(t, 1.25) * .65) * (n + .55);
    let i = Math.min(n - 1, Math.floor(zz)), f = zz - i; if (i > flugDa - 1) { i = Math.max(0, flugDa - 1); f = Math.min(f, 1); }
    const T1 = SCHRITTE[i], s = T1[0], c = [T1[1] / (1 - s), T1[2] / (1 - s)], sf = Math.pow(s, f), Sf = [sf, c[0] * (1 - sf), c[1] * (1 - sf)];
    /* Bildschirm (0…1) → Filmbild-Punkte */
    const fk = fuell(FLUG.W / FLUG.H, 1), hf = hausFenster(1), k0 = weich(0, 1.6, zz);
    const M0 = [hf[0] * 1672 * FLUG.F0[0], hf[1] * 941 * FLUG.F0[0], hf[2] * 1672 * FLUG.F0[0] + FLUG.F0[1], hf[3] * 941 * FLUG.F0[0] + FLUG.F0[2]], M1 = [fk[0] * FLUG.W, fk[1] * FLUG.H, fk[2] * FLUG.W, fk[3] * FLUG.H], M = M0.map((a, j) => misch(a, M1[j], hoch ? weich(0, 4, zz) : k0));
    const nachA = inv(Sf), nachB = mal(T1, nachA);
    const setze = (z0, z1, a, w, h) => { z0.set(a[0] * M[0] / w, 0, (a[0] * M[2] + a[1]) / w); z1.set(0, a[0] * M[1] / h, (a[0] * M[3] + a[2]) / h); };
    if (i === 0) { const g = mal(inv(FLUG.F0), nachA); setze(flugU.uA0.value, flugU.uA1.value, g, 1672, 941); flugU.tA.value = tex.haus; } else { setze(flugU.uA0.value, flugU.uA1.value, nachA, FLUG.W, FLUG.H); flugU.tA.value = tex['k' + String(i).padStart(2, '0')]; }
    setze(flugU.uB0.value, flugU.uB1.value, nachB, FLUG.W, FLUG.H); flugU.tB.value = tex['k' + String(i + 1).padStart(2, '0')] || flugU.tA.value; flugU.uM.value = tex['k' + String(i + 1).padStart(2, '0')] ? weich(0, .9, f) : 0;
    const za = klemm((u - PLAN.zimmer[0]) / (PLAN.zimmer[1] - PLAN.zimmer[0])); flug.visible = za < 1; zimmer.visible = za > 0 && !!tex.zimmer; flugU.uHell.value = 1 + .5 * weich(0, .5, za);
    if (zimmer.visible) {
      const ru = klemm((u - PLAN.zimmer[0]) / 1.1), z = misch(1.34, 1.02, 1 - Math.pow(1 - ru, 3)); zimmerU.uS.value.set(...fuell(1672 / 941, z, hoch ? .52 : .5, .5)); zimmerU.uA.value = za; zimmerU.uW.value = .93 * (1 - weich(.22, 1, klemm((u - PLAN.zimmer[0]) / .36)));     // erst füllt warmes Licht das Fenster, daraus wird das Zimmer
      /* Fenster im letzten Filmbild: x 8,5…91 %, y 20…88 % */
      const L = (x, y) => [((sf * x * FLUG.W + Sf[1]) - M[2]) / M[0], ((sf * y * FLUG.H + Sf[2]) - M[3]) / M[1]], a = L(.085, .205), b = L(.91, .875); zimmerU.uR.value.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2);
    }
  }
  /* Shader und Texturen vorab auf die Grafikkarte, damit nichts beim ersten Auftritt ruckelt */
  async function vorbereiten() { [seite, ao, schatten].forEach(t => r.initTexture(t)); boden.visible = spalt.visible = haus.visible = flug.visible = zimmer.visible = true; if (r.compileAsync) { await r.compileAsync(S, K); await r.compileAsync(B, BK); } haus.visible = flug.visible = zimmer.visible = false; }
  return { zeichne, groesse, ladeBilder, bilderFertig, vorbereiten, info: () => r.info, get neu() { const n = neu; neu = false; return n; }, get flugDa() { return flugDa; }, fuell, hausFenster };
}
