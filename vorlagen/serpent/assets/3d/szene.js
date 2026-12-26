/* Die ganze Szene in einem Bild: Schlange, Verwandlung zu Gold, Handgelenk, Weggleiten, Ansicht zum Drehen.
   Gesteuert wird sie nur ueber eine Zahl S von 0 bis 1 (siehe ZEIT) und ein paar Knopfdruecke.
   Masse: Die Seite ist immer 2 Einheiten hoch. Entwurfsmass aller Zahlen "px": 1339 x 810. */
import * as THREE from './three.module.min.js';
import { KURVE, VORN, LAENGE, dicht, koerper, augen, AUGE, schuppen, Bahn, BAHN_GLSL } from './reif.js';

const V3 = THREE.Vector3, L = LAENGE, D = 1 / Math.tan(THREE.MathUtils.degToRad(10));
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* Ablauf ueber S */
export const ZEIT = { morph: [.035, .165], gold: [.07, .27], haut: [.12, .24], zoom: [.30, .45], arm: [.45, .54], kriech: [.54, .90], schwenk: [.55, .775], wisch: [.665, .85], ansicht: [.90, 1] };

export const METALLE = {
  gelb: { aussen: [.93, .555, .275], innen: [1.0, .60, .19], ritze: [.20, .066, .022] },
  weiss: { aussen: [.64, .64, .645], innen: [.90, .90, .91], ritze: [.05, .05, .055] },
  rose: { aussen: [.80, .40, .27], innen: [1.0, .62, .46], ritze: [.085, .025, .017] },
};
export const STEINE = {
  smaragd: { stein: [.002, .115, .036], auge: [.25, .84, .26], tief: [.0, .05, .015] },
  rubin: { stein: [.36, .004, .022], auge: [1.28, .13, .15], tief: [.10, .0, .006] },
  diamant: { stein: [.62, .64, .68], auge: [1.12, 1.16, 1.24], tief: [.12, .125, .14] },
};
/* Lage des Reifs am Handgelenk, aus dem Vorbild zurueckgerechnet */
const HAND = new THREE.Matrix3().set(.3887, .0284, .9209, .0437, .9978, -.0492, -.9203, .0594, .3866);

const RAUSCH = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float rausch(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=0.,w=.5; for(int i=0;i<4;i++){ a+=w*rausch(p); p=p*2.03+7.1; w*=.5; } return a/.94; }`;

function studio(renderer) {
  const s = new THREE.Scene();
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; void main(){ float y=normalize(d).y; vec3 c=mix(vec3(.30,.20,.13),vec3(.035,.022,.016),smoothstep(-1.,-.12,y)); c=mix(c,vec3(.10,.072,.055),smoothstep(-.05,.45,y)); c=mix(c,vec3(.22,.18,.15),smoothstep(.45,1.,y)); gl_FragColor=vec4(c,1.); }' }));
  s.add(himmel);
  const licht = (x, y, z, b, h, st, f = [1, .93, .84]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f[0] * st, f[1] * st, f[2] * st), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  licht(-5, 6.5, 4.5, 3.6, 4.6, 13); licht(-1.2, 7.4, 4.2, 1.1, 5, 7); licht(7, 2.5, 3.5, 1.1, 7, 11); licht(-8, -1, 1.5, 1.0, 6, 6, [1, .86, .7]);
  licht(1.5, -6, 5, 6, .9, 3.2, [1, .8, .6]); licht(2.5, 8, -2, 7, 1.2, 6); licht(0, .8, 9, .8, 3.2, 1.6); licht(-1, 2, -9, 5, 2, 3, [1, .9, .78]);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .012, .1, 60); p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t.texture;
}
function gravur() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256);
  x.translate(512, 128); x.scale(-1, 1); x.rotate(Math.PI); x.scale(-1, 1); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = '84px "Serpent Logo", Georgia, serif';
  if ('letterSpacing' in x) x.letterSpacing = '14px'; x.fillText('SERPENT   750', 0, 6);
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
const lade = url => new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t); }, undefined, no));

/* Duennplatten-Verformung: zieht die Bildpunkte A weich auf B */
function verformer(A, B) {
  const n = A.length, U = r2 => r2 < 1e-12 ? 0 : r2 * Math.log(r2) * .5, N = n + 3, M = Array.from({ length: N }, () => new Float64Array(N + 2));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) M[i][j] = U((A[i][0] - A[j][0]) ** 2 + (A[i][1] - A[j][1]) ** 2) + (i === j ? .002 : 0);
    M[i][n] = M[n][i] = 1; M[i][n + 1] = M[n + 1][i] = A[i][0]; M[i][n + 2] = M[n + 2][i] = A[i][1]; M[i][N] = B[i][0]; M[i][N + 1] = B[i][1];
  }
  for (let c = 0; c < N; c++) {
    let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < N; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k < N + 2; k++) M[r][k] -= f * M[c][k]; }
  }
  const w = M.map((r, i) => [r[N] / r[i], r[N + 1] / r[i]]);
  return (x, y) => { let a = w[n][0] + w[n + 1][0] * x + w[n + 2][0] * y, b = w[n][1] + w[n + 1][1] * x + w[n + 2][1] * y; for (let i = 0; i < n; i++) { const u = U((x - A[i][0]) ** 2 + (y - A[i][1]) ** 2); a += w[i][0] * u; b += w[i][1] * u; } return [a, b]; };
}

export async function baueSzene(canvas, { bilder, ruhig = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.autoClear = false; renderer.setClearColor(0, 0);
  const klein = Math.min(innerWidth, innerHeight) < 700, kam = new THREE.PerspectiveCamera(20, 1, .5, 20); kam.position.z = D;
  const [tSchlange, tAuge, tArm] = await Promise.all([lade(bilder.schlange), lade(bilder.auge), lade(bilder.arm)]);
  const env = studio(renderer), karte = schuppen(renderer, klein ? 2048 : 4096, klein ? 512 : 1024, gravur());

  /* ---------- Bahn: Handgelenk, Wellen, Ansicht ---------- */
  const N = 420, form = dicht(KURVE, N), P0 = form.punkte.slice().reverse();                      // Schwanz nach Kopf
  const mitte = P0.reduce((a, p) => a.add(p), new V3()).divideScalar(N), achse = (() => {           // Ringachse = kleinste Streuung, grob z
    let n = new V3(0, 0, 1); for (let k = 0; k < 200; k++) { const m = new V3(); for (const p of P0) { const d = p.clone().sub(mitte); m.addScaledVector(d, d.dot(n)); } n.addScaledVector(m, -1 / N).normalize(); } return n; })();
  const AUS = P0.map(p => { const d = p.clone().sub(mitte); return d.addScaledVector(achse, -d.dot(achse)).normalize(); });
  const bahn = new Bahn();
  const gemein = { tBahn: { value: bahn.tex }, tSchuppe: { value: karte }, uKopf: { value: L }, uU: { value: L }, uL: { value: L }, uDreh: { value: new THREE.Matrix3() }, uMitte: { value: new V3() }, uGross: { value: new V3(1, 1, 1) }, uSchub: { value: new V3() } };
  const SETZE = 'p+=uSchub;';
  const glsl = BAHN_GLSL.replace('uniform float uGross;', 'uniform vec3 uGross,uSchub;').replace('p=uMitte+uDreh*(p-uMitte)*uGross;', 'p=uMitte+uDreh*(p-uMitte)*uGross; ' + SETZE);

  /* ---------- Materialien des Reifs ---------- */
  const u = { ...gemein, uAussen: { value: new THREE.Color() }, uInnen: { value: new THREE.Color() }, uRitze: { value: new THREE.Color() }, uFront: { value: -1 }, uLeib: { value: 1 }, uKopfDa: { value: 2 }, uSchwanz: { value: 9 }, uFein: { value: 1 } };
  const metall = teil => {
    const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .28, envMap: env, envMapIntensity: 1, transparent: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + glsl).replace('#include <beginnormal_vertex>', 'vec3 bP,bN; bahn(bP,bN); vec3 objectNormal=bN;').replace('#include <begin_vertex>', 'vec3 transformed=bP;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D tSchuppe; uniform vec3 uAussen,uInnen,uRitze; uniform float uL,uFront,uLeib,uKopfDa,uFein,uSchwanz; varying vec3 vFT,vFA,vFB; varying float vS,vV; ${RAUSCH}
        vec4 sk; float kInnen,kSchwarz;`)
        .replace('#include <color_fragment>', `
        sk=${teil === 'leib' ? 'texture2D(tSchuppe,vec2(vS/uL,vV))' : 'vec4(0.,0.,1.,0.)'};
        float vx=min(vV,1.-vV)*6.2831853; kInnen=${teil === 'leib' ? 'smoothstep(1.55,2.1,vx)*smoothstep(1.25,1.75,vS)' : '1.'};
        float korn=fbm(vec2(vS*5.,vV*14.))-.5, fein=fbm(vec2(vS*22.,vV*60.))-.5;
        kSchwarz=1.-smoothstep(uFront-.16,uFront+.16,vS+korn*.7+fein*.35);
        float da=smoothstep(0.,.10,uKopfDa-(1.-vS/.98)*1.0+korn*.45-.05), le=uLeib*smoothstep(.62,1.42,vS+korn*.18);
        diffuseColor.a=max(da*step(vS,1.6),le)*(1.-smoothstep(uSchwanz-.28,uSchwanz,vS+korn*.12)); if(diffuseColor.a<.004) discard;
        float flammung=fbm(vec2(vS*3.1,vV*9.))-.5; vec3 g=mix(uAussen*(1.+flammung*.38),uInnen,kInnen);
        diffuseColor.rgb=mix(uRitze,g,smoothstep(.0,.85,sk.z)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.019,.021)*mix(.25,1.,sk.z),kSchwarz);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.52,.235+.10*flammung,sk.z),.105,kInnen); roughnessFactor=mix(roughnessFactor,.34,kSchwarz);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(1.,.0,kSchwarz);')
        .replace('#include <normal_fragment_maps>', 'vec3 Ts=normalize(vFT-normal*dot(vFT,normal)),Ws=cross(normal,Ts); float vi=vV*6.2831853, rille=kInnen*(.20*sin((vi-3.14159)*3.4+.5*sin(vS*1.3)+.4)+.13*sin((vi-3.14159)*7.+vS*.8)); normal=normalize(normal-(Ts*sk.x*.60+Ws*(sk.y*.60+rille))*uFein);')
        .replace('#include <opaque_fragment>', 'outgoingLight*=mix(2.15,mix(.50,1.,sk.z)*1.24,1.-kInnen); outgoingLight+=vec3(1.,.52,.16)*.55*smoothstep(.22,.0,abs(kSchwarz-.5))*step(.02,kSchwarz)*step(kSchwarz,.98)*.35;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'reif-' + teil; return m;
  };
  const uStein = { uStein: { value: new THREE.Color() }, uTief: { value: new THREE.Color() }, uBlitz: { value: 1 } };
  const steinMat = new THREE.MeshStandardMaterial({ metalness: 0, roughness: .03, envMap: env, envMapIntensity: 1.25, transparent: true });
  steinMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, uStein);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + glsl).replace('#include <beginnormal_vertex>', 'vec3 bP,bN; bahn(bP,bN); vec3 objectNormal=bN;').replace('#include <begin_vertex>', 'vec3 transformed=bP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uStein,uTief; uniform float uKopfDa,uBlitz; varying vec3 vFT,vFA,vFB; varying float vS; ${RAUSCH}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb=uTief; diffuseColor.a=smoothstep(.45,.75,uKopfDa); if(diffuseColor.a<.004) discard;')
      .replace('#include <opaque_fragment>', `vec3 V=normalize(vViewPosition), r=refract(-V,normal,.63); vec3 q=vec3(dot(r,normalize(vFT)),dot(r,normalize(vFA)),dot(r,normalize(vFB)));
        vec3 z=abs(fract(q*vec3(3.1,2.3,3.7)+.13)-.5)*2.; float f=pow(max(z.x*z.z,z.y*z.x),1.6); float g2=pow(clamp(z.y*z.z*1.25,0.,1.),7.);
        outgoingLight=outgoingLight*.62+uStein*(.16+1.45*f)+uStein*2.4*g2*uBlitz;
      #include <opaque_fragment>`);
  };
  const setze = (ziel, w) => ziel.value.setRGB(...w, THREE.LinearSRGBColorSpace);
  const reif = new THREE.Group(), A = augen(), mLeib = new THREE.Mesh(koerper(klein ? 640 : 900, klein ? 72 : 96), metall('leib')), mFass = new THREE.Mesh(A.fassung, metall('fassung')), mStein = new THREE.Mesh(A.stein, steinMat);
  for (const m of [mLeib, mFass, mStein]) { m.frustumCulled = false; reif.add(m); } mLeib.renderOrder = 10; mFass.renderOrder = 11; mStein.renderOrder = 12;

  /* ---------- Schatten: weich gezeichneter Umriss ---------- */
  const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); const s1 = rt(), s2 = rt();
  const uSch = { uNur: { value: 0 }, uRund: { value: new THREE.Vector3(0, 0, 0) } };
  const schMat = new THREE.ShaderMaterial({ uniforms: { ...gemein, ...uSch, uLeib: u.uLeib, uKopfDa: u.uKopfDa, uSchwanz: u.uSchwanz }, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: glsl + 'varying float vZ; void main(){ vec3 p,n; bahn(p,n); vec4 w=modelMatrix*vec4(p,1.); vZ=w.z; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'varying float vZ,vS; uniform float uNur,uLeib,uKopfDa,uSchwanz; void main(){ float a=mix(1.,smoothstep(-.02,.10,vZ),uNur)*mix(clamp(uKopfDa,0.,1.),uLeib,smoothstep(.7,1.,vS))*(1.-smoothstep(uSchwanz-.28,uSchwanz,vS)); gl_FragColor=vec4(a); }' });
  const schReif = new THREE.Mesh(mLeib.geometry, schMat); schReif.frustumCulled = false; const schSz = new THREE.Scene(); schSz.add(schReif);
  const dreieck = new THREE.BufferGeometry(); dreieck.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const weichMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ float a=0.,w=0.; for(int i=-10;i<=10;i++){ float x=float(i)/4.2, g=exp(-x*x*.5); a+=texture2D(t,v+d*float(i)/4.2).r*g; w+=g; } gl_FragColor=vec4(a/w); }' });
  const weichSz = new THREE.Scene(), weichM = new THREE.Mesh(dreieck, weichMat); weichM.frustumCulled = false; weichSz.add(weichM); const flach = new THREE.Camera();

  /* ---------- Grund: Burgund, Wischer, Creme ---------- */
  const seite = { uB: { value: new THREE.Vector2(1, 1) }, tS: { value: s1.texture } };
  const uG = { ...seite, uBurg: { value: 0 }, uWisch: { value: 0 }, uSchw: { value: 0 }, uLicht: { value: new THREE.Vector2(.67, .73) }, uVers: { value: new THREE.Vector2() } };
  const grund = new THREE.Mesh(dreieck, new THREE.ShaderMaterial({ uniforms: uG, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 v; uniform vec2 uB,uLicht,uVers; uniform sampler2D tS; uniform float uBurg,uWisch,uSchw; ${RAUSCH}
    void main(){ float asp=uB.x/uB.y; vec2 q=(v-uLicht)*vec2(asp,1.); float gl=exp(-dot(q,q)/.115)*.95+exp(-dot(q,q)/.45)*.30;
      vec3 bu=vec3(.112,.0,.026)+vec3(.205,.0,.045)*gl; float ec=length((v-vec2(.55,.55))*vec2(1.,1.1)); bu*=1.-.45*smoothstep(.35,.85,ec);
      float w=v.y*.80+v.x*.34+.050*sin(v.x*4.2+uWisch*5.)+.030*sin(v.x*9.-v.y*3.+uWisch*3.); float t=(uWisch*2.05-.10-w)/.62;
      vec3 c=mix(bu,vec3(.245,.040,.014),smoothstep(-.02,.32,t)); c=mix(c,vec3(.590,.120,.095),smoothstep(.26,.52,t)); vec3 cr=vec3(.996,.953,.910);
      float fl=.018*sin(v.x*3.+1.)*sin(v.y*2.6+.4)+.012*smoothstep(.55,1.05,length((v-vec2(.42,.55))*vec2(1.1,1.))); cr-=fl*vec3(.8,1.,1.15); c=mix(c,cr,smoothstep(.50,.98,t));
      float s=texture2D(tS,v+uVers).r*uSchw; c=mix(c,mix(c*vec3(.30,.26,.26),c*vec3(.80,.73,.68),smoothstep(.6,1.,t)),s);
      c+=(hash(gl_FragCoord.xy)-.5)/170.; gl_FragColor=vec4(c,uBurg); }` })); grund.frustumCulled = false; grund.renderOrder = 0;

  /* ---------- Arm ---------- */
  const uA = { ...seite, tA: { value: tArm }, uDa: { value: 0 }, uSchw: { value: 0 }, uVers: { value: new THREE.Vector2() }, uNah: { value: 0 } };
  const arm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: uA, transparent: true, depthWrite: true,
    vertexShader: 'varying vec2 v; varying vec4 s; void main(){ v=uv; s=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=s; }',
    fragmentShader: `varying vec2 v; varying vec4 s; uniform vec2 uB,uVers; uniform sampler2D tA,tS; uniform float uDa,uSchw,uNah; ${RAUSCH}
    void main(){ vec4 a=texture2D(tA,v); if(a.a<.03||uDa<.004) discard; vec2 p=s.xy/s.w*.5+.5; float d=texture2D(tS,p+uVers).r*uSchw; vec3 c=a.rgb;
      float haut=smoothstep(.10,.03,a.r-a.g*2.1); c=mix(c,pow(c,vec3(.90))*vec3(1.10,1.09,1.05),haut); c*=1.+haut*uNah*((fbm(v*vec2(900.,514.))-.5)*.055+(rausch(v*vec2(2300.,1313.))-.5)*.05);
      c=mix(c,c*vec3(.22,.14,.13),clamp(d,0.,1.)); c*=1.-uNah*.62*smoothstep(.42,-.08,p.x*.62+p.y*.58); c+=(hash(gl_FragCoord.xy)-.5)/200.; gl_FragColor=vec4(c,a.a*uDa); }` })); arm.renderOrder = 2; arm.frustumCulled = false;

  /* ---------- Fotoschlange ---------- */
  const GX = 150, GY = 80, ur = { x: 560, y: 420, b: 2840, h: 1500 }, kopfG = new THREE.BufferGeometry(), nK = (GX + 1) * (GY + 1), pos = new Float32Array(nK * 3), ziel = new Float32Array(nK * 2), idx = [];
  for (let j = 0, k = 0; j <= GY; j++) for (let i = 0; i <= GX; i++, k++) { pos[k * 3] = i / GX; pos[k * 3 + 1] = j / GY; if (i < GX && j < GY) { const a = k, b = k + 1, c = k + GX + 1; idx.push(a, c, b, b, c, c + 1); } }
  kopfG.setAttribute('position', new THREE.BufferAttribute(pos, 3)); kopfG.setAttribute('ziel', new THREE.BufferAttribute(ziel, 2)); kopfG.setIndex(idx);
  const uK = { tF: { value: tSchlange }, tM: { value: tAuge }, uOrt: { value: new V3() }, uBlick: { value: new THREE.Vector2() }, uAtem: { value: 0 }, uMorph: { value: 0 }, uRest: { value: 1 }, uLoes: { value: 0 }, uDunkel: { value: 0 }, uAuge: { value: new V3(...STEINE.smaragd.auge) }, uSpur: { value: Array.from({ length: 8 }, () => new V3(0, 0, 0)) }, uZunge: { value: 0 }, uZeit: { value: 0 } };
  const DREH = `uniform vec3 uOrt; uniform vec2 uBlick; uniform float uAtem;
    vec2 dreh(vec2 t){ vec2 c=vec2(2304.,900.), e=(t-c)/vec2(640.,520.); float r=dot(e,e), z=sqrt(max(0.,1.-r*.80)), w=1.-smoothstep(.86,1.75,r+max(0.,e.x)*.10); z=mix(z,.42,smoothstep(.8,1.3,r));
      vec2 q=t-c; q.x*=mix(1.,cos(uBlick.x),w); q.y*=mix(1.,cos(uBlick.y),w); q+=vec2(sin(uBlick.x)*z*560.,sin(uBlick.y)*z*470.)*w; q.y+=q.x*uBlick.x*-.16*w; q+=vec2(3.,9.)*uAtem*mix(.35,1.,w); return c+q; }
    vec2 ort(vec2 t){ vec2 q=(t-vec2(2304.,880.))*uOrt.z; return uOrt.xy+vec2(q.x,-q.y); }`;
  const kopf = new THREE.Mesh(kopfG, new THREE.ShaderMaterial({ uniforms: uK, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec2 ziel; uniform float uMorph; varying vec2 v,vT; ${DREH}
    void main(){ v=vec2(position.x,1.-position.y); vT=vec2(${ur.x}.,${ur.y}.)+position.xy*vec2(${ur.b}.,${ur.h}.); vec2 p=mix(ort(dreh(vT)),ziel,uMorph); gl_Position=projectionMatrix*viewMatrix*vec4(p,0.,1.); }`,
    fragmentShader: `varying vec2 v,vT; uniform sampler2D tF,tM; uniform float uRest,uLoes,uDunkel,uZeit,uMorph; uniform vec3 uAuge,uSpur[8]; ${RAUSCH}
    vec3 gold(float l){ return l<.35?mix(vec3(.06,.018,.004),vec3(.52,.235,.045),l/.35):l<.7?mix(vec3(.52,.235,.045),vec3(.93,.60,.22),(l-.35)/.35):mix(vec3(.93,.60,.22),vec3(1.,.93,.70),(l-.7)/.3); }
    void main(){ vec4 a=texture2D(tF,v); if(a.a<.004) discard; vec3 c=a.rgb; float l=dot(c,vec3(.3,.59,.11)), m=texture2D(tM,v).r;
      vec3 au=uAuge*pow(l,1.22)*1.18; au=mix(au,vec3(l),smoothstep(.80,.98,l)); c=mix(c,au,m);
      float g=0.; for(int i=0;i<8;i++){ vec2 d=(vT-uSpur[i].xy)/vec2(330.,215.); g=max(g,uSpur[i].z*exp(-dot(d,d)*1.5)); } g*=.72+.56*fbm(vT*.012); g=clamp(g,0.,1.)*(1.-m);
      float lh=clamp(pow(l*3.0,.80),0.,1.); c=mix(c,gold(lh)*1.02,g*smoothstep(.02,.16,l));
      vec2 e=(vT-vec2(2304.,860.))/vec2(630.,470.); float k=length(e), n=fbm(vT*.0062)+.45*(fbm(vT*.026)-.5);
      float w=.25*smoothstep(1.,1.6,e.x), al=1.-smoothstep(uRest-.10,uRest+.10,smoothstep(1.02,1.75,k)*1.1+n*.24+1.30*smoothstep(-.03-w,.03+w,e.y+.095*e.x-.985));
      float q=smoothstep(430.,1230.,vT.y+abs(vT.x-2304.)*.10), f=uLoes*2.05-.62-(q+(n-.5)*.75);                                     // vom Nacken zur Schnauze
      c=mix(c,gold(clamp(pow(l*3.4,.72),0.,1.)),smoothstep(-.34,-.06,f)*(1.-m*(1.-smoothstep(-.1,.05,f)))); float glut=smoothstep(-.13,-.02,f)*(1.-smoothstep(-.02,.06,f)); c+=vec3(.95,.45,.12)*glut*.28*l;
      al*=1.-smoothstep(-.03,.07,f); float k2=length(e*vec2(e.x>0.?1.10:1.,e.y>0.?1.10:1.05)); al*=mix(1.,1.-smoothstep(.84,1.0,k2+(n-.5)*.10),smoothstep(.45,1.,uMorph)); c*=1.-uDunkel; gl_FragColor=vec4(c,a.a*al); }` })); kopf.frustumCulled = false; kopf.renderOrder = 20;
  const zunge = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 18, 26), new THREE.ShaderMaterial({ uniforms: uK, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 v; uniform float uZunge,uZeit; ${DREH} void main(){ v=vec2(uv.x,1.-uv.y); float y=v.y; vec2 t=vec2(2304.+(v.x-.5)*150.,1128.+y*215.*uZunge); t.x+=sin(uZeit*31.-y*2.4)*14.*y*uZunge; vec2 m=dreh(vec2(2304.,1128.))-vec2(2304.,1128.); gl_Position=projectionMatrix*viewMatrix*vec4(ort(t+m),0.,1.); }`,
    fragmentShader: `varying vec2 v; uniform float uZunge,uMorph; void main(){ if(uZunge<.02) discard; float y=v.y, g=smoothstep(.52,1.,y)*.36, x=abs(v.x-.5); float b=mix(.085,.026,smoothstep(.1,1.,y)); float d=abs(x-g*step(.52,y)); float a=1.-smoothstep(b-.018,b+.018,d); a*=smoothstep(0.,.05,y);
      vec3 c=mix(vec3(.055,.008,.014),vec3(.30,.03,.05),smoothstep(b,0.,d)*(.35+.65*y)); gl_FragColor=vec4(c,a*(1.-uMorph*3.)); }` })); zunge.frustumCulled = false; zunge.renderOrder = 19;

  const sz = new THREE.Scene(); sz.add(grund, arm, reif, zunge, kopf);
  /* ---------- Aufbau je nach Bildschirm ---------- */
  let W = 1, H = 1, E = 2, lay = null, ueber = { x: 0, y: 0, r: 1 };
  const einheit = (x, y, z = 0) => new V3((x - W / 2) * E, -(y - H / 2) * E, z);
  function groesse(w, h) {
    W = w; H = h; E = 2 / h; const hoch = w / h < .95 || (w <= 760 && h > 560), f = hoch ? Math.min(w / 640, h / 960) : Math.min(h / 810, w / 1180), X = w / 1339, Y = h / 810;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix();
    const q = Math.min(1, 560 / h); s1.setSize(Math.round(w * q), Math.round(h * q)); s2.setSize(Math.round(w * q), Math.round(h * q)); seite.uB.value.set(w, h);
    lay = hoch
      ? { kopf: [w * .50, h * .52, Math.min(w * .00105, h * .00050)], nah: [w * .50, h * .40, w * 1.02], hand: [w * .545, h * .40, w * .325], sicht: [w * .5, h * .335, Math.min(w * .385, h * .205)], armM: w * .325 / 182.3, welle: .19 }
      : { kopf: [w * 645 / 1339, h * 375 / 810, .512 * Math.sqrt(X * Y)], nah: [w * .575, h * .345, 182.3 * 3.15 * f], hand: [w * 725.9 / 1339, h * 477.7 / 810, 182.3 * f], sicht: [w * 485 / 1339, h * 398 / 810, 268 * f], armM: f, welle: Math.min(.37, w * E * .115) };
    /* Handgelenk */
    const rw = lay.hand[2] * E, cw = einheit(lay.hand[0], lay.hand[1]), rv = lay.sicht[2] * E, cv = einheit(lay.sicht[0], lay.sicht[1]);
    const kasten = P0.map(p => p.clone().applyMatrix3(VORN)), lo = new V3(9, 9, 9), hi = new V3(-9, -9, -9); for (const p of kasten) { lo.min(p); hi.max(p); } cv.x -= (lo.x + hi.x) / 2 * rv; cv.y -= ((lo.y + hi.y) / 2 + .02) * rv;
    const pw = P0.map(p => p.clone().applyMatrix3(HAND).multiplyScalar(rw).add(cw)), aw = AUS.map(a => a.clone().applyMatrix3(HAND));
    /* Wellen nach links, dann in die Ansicht */
    const rm = lay.welle, spanne = L * rm / 1.16, hs = pw[N - 1], pv0 = P0.map(p => p.clone().applyMatrix3(VORN).multiplyScalar(rv).add(cv)), av = AUS.map(a => a.clone().applyMatrix3(VORN));
    const schwenk = hs.x - spanne - pv0[0].x, hub = hoch ? .16 : .42; const pv = pv0.map(p => p.add(new V3(schwenk, -hub, 0))), t0 = pv[0], amp = rm * .74, z = .10;
    const wo = f2 => new V3(mix(hs.x, t0.x, f2), 0, z), y0 = hs.y, y1 = t0.y;
    const stz = [[.10, -1.02], [.27, -1.25], [.45, .25], [.60, 1.0], [.76, -.25], [.89, .45]].map(([f2, a]) => { const p = wo(f2); p.y = mix(y0, y1, weich(0, 1, f2)) + a * amp + (f2 > .5 ? .10 * rm : 0); return p; });
    const vb = new THREE.CatmullRomCurve3([pw[N - 26], pw[N - 9], hs, ...stz, t0, pv[10], pv[28]], false, 'centripetal'), roh = vb.getPoints(1100), ab = p => { let b = 0, m = 1e9; roh.forEach((r, i) => { const d = r.distanceToSquared(p); if (d < m) { m = d; b = i; } }); return b; };
    const st = roh.slice(ab(hs) + 1, ab(t0)), n = st.length, aStr = new V3(0, .52, .86).normalize();
    const am = st.map((_, i) => { const f2 = i / (n - 1), v = aStr.clone(); v.lerp(aw[N - 1], 1 - weich(0, .20, f2)); v.lerp(av[0], weich(.70, 1, f2)); return v.normalize(); });
    const Pg = [...pw, ...st, ...pv], Ag = [...aw, ...am, ...av], Kg = [...pw.map(() => rw), ...st.map((_, i) => { const f2 = i / (n - 1); return mix(mix(rw, rm, weich(0, .30, f2)), rv, weich(.80, 1.0, f2)); }), ...pv.map(() => rv)];
    const a = bahn.setze(Pg, Ag, Kg); u.uU.value = bahn.U; lay.start = a[N - 1]; lay.ende = bahn.U; lay.schwenk = schwenk; lay.hub = hub; lay.cw = cw; lay.cv = cv.clone().add(new V3(schwenk, -hub, 0)); lay.rw = rw; lay.rv = rv;
    /* Nahaufnahme: Punkt, um den gezoomt wird, liegt fest */
    const g = lay.nah[2] / lay.hand[2], kp = P0[N - 1 - Math.round(.55 / L * N)].clone().applyMatrix3(HAND).multiplyScalar(rw).add(cw), nz = einheit(lay.nah[0], lay.nah[1]); lay.g = g; lay.fix = new V3((nz.x - g * kp.x) / (1 - g), (nz.y - g * kp.y) / (1 - g), 0);
    /* Arm: Bild deckt im Entwurf x -700..1560, y -330..960 ab, fest am Reif */
    const m = lay.armM, ox = lay.hand[0] - 725.9 * m, oy = lay.hand[1] - 477.7 * m; lay.arm = { b: 2260 * m * E, h: 1290.4 * m * E, c: einheit(ox + 430 * m, oy + 315.2 * m) };
    uK.uOrt.value.set((lay.kopf[0] - w0(W)) * E, -(lay.kopf[1] - H / 2) * E, lay.kopf[2] * E);
    ziele(); letzte = '';
  }
  const w0 = v => v / 2;
  /* Landmarken: Fotokopf auf den goldenen Kopf in der Nahaufnahme */
  const proj = new V3(); let schnitte = null;
  function auf(s, v, hoch = 1) {                                        // Punkt auf der Oberflaeche, in Seiteneinheiten der Nahaufnahme
    if (!schnitte) { const g = mLeib.geometry, S = g.attributes.aS.array, Q = g.attributes.aQ.array, nv = klein ? 72 : 96; schnitte = { S, Q, nv, ns: S.length / (nv + 1) }; }
    const { S, Q, nv, ns } = schnitte; let i = 0; while (i < ns - 1 && S[i * (nv + 1)] < s) i++; const j = Math.round((((v / (Math.PI * 2)) % 1) + 1) % 1 * nv), k = (i * (nv + 1) + j) * 3, x = Q[k] * hoch, y = Q[k + 1] * hoch;
    const f = (1 - s / L) * (N - 1), i0 = klemm(Math.floor(f), 1, N - 3), p = P0[i0].clone().lerp(P0[i0 + 1], klemm(f - i0, 0, 1)), t = P0[i0 - 1].clone().sub(P0[i0 + 2]).normalize(), a = AUS[i0].clone(); a.addScaledVector(t, -a.dot(t)).normalize(); const b = new V3().crossVectors(a, t);
    p.addScaledVector(a, x).addScaledVector(b, y).applyMatrix3(HAND).multiplyScalar(lay.rw).add(lay.cw); p.sub(lay.fix); p.x *= lay.g; p.y *= lay.g; p.add(lay.fix); const tief = D / (D - p.z); return [p.x * tief, p.y * tief, p.z];
  }
  function ziele() {
    const r1 = auf(AUGE.s, AUGE.v), r2 = auf(AUGE.s, -AUGE.v), n = r1[0] > r2[0] ? 1 : -1;                                                // n: Seite, die zum Betrachter zeigt
    const paare = [[2652, 808, AUGE.s, n * AUGE.v], [2652, 706, AUGE.s + AUGE.a, n * AUGE.v], [2652, 908, AUGE.s - AUGE.a, n * AUGE.v], [1958, 808, AUGE.s, -n * AUGE.v], [1958, 706, AUGE.s + AUGE.a, -n * AUGE.v], [1958, 908, AUGE.s - AUGE.a, -n * AUGE.v],
      [2304, 1190, .0, 0], [2304, 1040, .12, 0], [2304, 860, .33, 0], [2304, 640, .62, 0], [2304, 470, .95, 0], [2880, 760, .86, n * 1.75], [1735, 760, .86, -n * 1.55], [2660, 1110, .10, n * 1.75], [1950, 1110, .10, -n * 1.75], [2700, 560, .98, n * 1.0], [1900, 560, .98, -n * 1.0]];
    const sk = 1 / 600, A1 = paare.map(p => [(p[0] - 2304) * sk, (p[1] - 860) * sk]), B1 = paare.map(p => { const q = auf(p[2], p[3], 1.03); return [q[0], q[1]]; }), F = verformer(A1, B1);
    for (let k = 0; k < nK; k++) { const x = ur.x + pos[k * 3] * ur.b, y = ur.y + pos[k * 3 + 1] * ur.h; let ex = (x - 2304) * sk, ey = (y - 860) * sk; const r = Math.hypot(ex, ey), m = r > 1.15 ? (1.15 + (r - 1.15) * .35) / r : 1; const q = F(ex * m, ey * m); ziel[k * 2] = q[0]; ziel[k * 2 + 1] = q[1]; }
    kopfG.attributes.ziel.needsUpdate = true;
  }

  /* ---------- Zustand ---------- */
  const z = { S: 0, blick: new THREE.Vector2(), blickZ: new THREE.Vector2(), dreh: new THREE.Euler(0, 0, 0, 'XYZ'), yaw: 0, nick: 0, yawZ: 0, nickZ: 0, zoom: 1, zoomZ: 1, nahS: 0, nahZ: 0, voll: 0, vollZ: 0, zungeAb: 4.5, spur: 0 };
  const steinF = new V3(...STEINE.smaragd.auge), farb = {}; let letzte = '', stand = { metall: 'gelb', stein: 'smaragd' };
  const setzFarbe = (o, w, sofort) => { farb[o] = farb[o] || { jetzt: w.slice(), ziel: w }; farb[o].ziel = w; if (sofort) farb[o].jetzt = w.slice(); };
  function metallWahl(m, so) { stand.metall = m; for (const k of ['aussen', 'innen', 'ritze']) setzFarbe(k, METALLE[m][k], so); }
  function steinWahl(m, so) { stand.stein = m; setzFarbe('stein', STEINE[m].stein, so); setzFarbe('tief', STEINE[m].tief, so); setzFarbe('auge', STEINE[m].auge, so); }
  metallWahl('gelb', true); steinWahl('smaragd', true);
  const spur = []; let zuckt = -1;
  const T = (b, S) => klemm((S - b[0]) / (b[1] - b[0])), rot = new THREE.Matrix4(), rot3 = new THREE.Matrix3();

  function bild(dt, zeit) {
    const S = z.S, w = 1 - Math.exp(-dt * 7.5), w2 = 1 - Math.exp(-dt * 6), so = ruhig || dt > .5; const nah = (a, b, k) => so ? b : mix(a, b, k);
    z.blick.x = nah(z.blick.x, z.blickZ.x, w * .55); z.blick.y = nah(z.blick.y, z.blickZ.y, w * .55);
    z.yaw = nah(z.yaw, z.yawZ, w2 * 1.3); z.nick = nah(z.nick, z.nickZ, w2 * 1.3); z.zoom = nah(z.zoom, z.zoomZ, w2); z.nahS = nah(z.nahS, z.nahZ, w2); z.voll = nah(z.voll, z.vollZ, w2);
    let farbig = ''; for (const k in farb) { const f = farb[k]; for (let i = 0; i < 3; i++) f.jetzt[i] = nah(f.jetzt[i], f.ziel[i], w * 1.2); farbig += f.jetzt.map(v => v.toFixed(3)); }
    setze(u.uAussen, farb.aussen.jetzt); setze(u.uInnen, farb.innen.jetzt); setze(u.uRitze, farb.ritze.jetzt); setze(uStein.uStein, farb.stein.jetzt); setze(uStein.uTief, farb.tief.jetzt); uK.uAuge.value.set(...farb.auge.jetzt);
    /* Verwandlung */
    const m = T(ZEIT.morph, S), mo = weich(0, 1, m), gl = T(ZEIT.gold, S), ha = weich(...ZEIT.haut, S), zo = weich(0, 1, T(ZEIT.zoom, S)), kr = T(ZEIT.kriech, S), sch = weich(0, 1, T(ZEIT.schwenk, S)), wi = T(ZEIT.wisch, S), an = weich(...ZEIT.ansicht, S);
    const heldig = S < ZEIT.gold[1] + .01; kopf.visible = heldig; zunge.visible = S < .05 && uK.uZunge.value > .02; uK.uMorph.value = mo; uK.uRest.value = 2.85 - 1.20 * T([.015, .072], S) - 1.23 * T([.055, .145], S); uK.uLoes.value = T([.135, .265], S); uK.uZeit.value = zeit;
    const ruhe = 1 - weich(.0, .10, S); uK.uBlick.value.set(z.blick.x * ruhe, z.blick.y * ruhe); uK.uAtem.value = ruhig ? 0 : Math.sin(zeit * 1.15) * ruhe;
    u.uLeib.value = weich(.097, .142, S); u.uSchwanz.value = mix(2.3, L + .35, weich(.120, .245, S)); u.uKopfDa.value = S > ZEIT.gold[1] ? 2 : T([.140, .262], S) * 1.75; u.uFront.value = S > ZEIT.gold[1] ? -1 : gl < .42 ? mix(4.4, .95, weich(0, .42, gl)) : mix(.95, -.75, (gl - .42) / .58);
    reif.visible = S > .097; arm.visible = ha > .004 && sch < .995; uA.uDa.value = ha; uA.uNah.value = 1 - zo;
    uG.uBurg.value = weich(.10, .21, S); uG.uWisch.value = wi;
    /* Zoom auf das Handgelenk */
    const ansicht = kr >= 1, G = Math.pow(lay.g, 1 - zo); let ox = 0;
    if (!ansicht || an < .02) { u.uMitte.value.copy(lay.fix); u.uGross.value.set(G, G, 1); u.uDreh.value.identity(); u.uSchub.value.set(0, 0, 0); }
    ox = -lay.schwenk * sch; const oy = lay.hub * sch; reif.position.set(ox, oy, 0); schReif.position.set(ox, oy, 0); schReif.updateMatrixWorld(); reif.updateMatrixWorld();
    if (ansicht) {
      const yaw = z.yaw * an, ni = z.nick * an, g2 = mix(1, z.zoom, an) * mix(1, 1.18, z.voll), n = z.nahS * an; rot.makeRotationFromEuler(new THREE.Euler(ni, yaw, 0, 'XYZ')); rot3.setFromMatrix4(rot); u.uDreh.value.copy(rot3); u.uMitte.value.copy(lay.cv); const gg = g2 * mix(1, 2.35, n); u.uGross.value.set(gg, gg, gg);
      proj.copy(P0[N - 1 - Math.round(.42 / L * N)]).applyMatrix3(VORN).multiplyScalar(lay.rv).applyMatrix3(rot3).multiplyScalar(gg); u.uSchub.value.set(-proj.x * n, -proj.y * n, -proj.z * n * .9); const mi = einheit(W * (W < H ? .5 : .55), H * .535); u.uSchub.value.x += (mi.x + lay.schwenk - lay.cv.x) * z.voll; u.uSchub.value.y += (mi.y - lay.hub - lay.cv.y) * z.voll;
    }
    u.uKopf.value = mix(lay.start, lay.ende, weichlauf(kr));
    /* Arm haengt an derselben Welt */
    const a = lay.arm, zA = -.035; arm.scale.set(a.b * G, a.h * G, 1); arm.position.set(lay.fix.x + (a.c.x - lay.fix.x) * G + ox + weich(.70, .80, S) * W * E * .8, lay.fix.y + (a.c.y - lay.fix.y) * G + oy, zA); arm.scale.multiplyScalar((D - zA) / D); arm.position.x *= (D - zA) / D; arm.position.y *= (D - zA) / D;
    /* Schatten */
    const px = mix(lay.armM * mix(3.0, 1, zo), lay.sicht[2] / 280, sch); uSch.uNur.value = 1 - weich(.62, .72, S); const sig = mix(mix(9, 7, zo), 21, sch) * px; const dx = mix(4, 26, sch) * px, dy = mix(11, 21, sch) * px; uG.uVers.value.set(-dx / W, dy / H); uA.uVers.value.set(-dx * .8 / W, dy / H); uA.uSchw.value = .95 * weich(.18, .27, S); uG.uSchw.value = mix(.35, .82, wi) * weich(.40, .5, S);
    uG.uLicht.value.set(mix(.60, .67, zo), mix(.62, .73, zo));
    /* Nichts zu tun: nichts zeichnen */
    const sig2 = [S.toFixed(5), z.blick.x.toFixed(4), z.blick.y.toFixed(4), z.yaw.toFixed(4), z.nick.toFixed(4), z.zoom.toFixed(4), z.nahS.toFixed(4), z.voll.toFixed(4), farbig, W, H].join();
    if (sig2 === letzte && !(heldig && !ruhig)) return false; letzte = sig2;
    if (reif.visible) { renderer.setRenderTarget(s1); renderer.clear(); renderer.render(schSz, kam); for (let i = 0; i < 2; i++) { const q = i ? .8 : 1; weichMat.uniforms.t.value = s1.texture; weichMat.uniforms.d.value.set(sig * q / W, 0); renderer.setRenderTarget(s2); renderer.render(weichSz, flach); weichMat.uniforms.t.value = s2.texture; weichMat.uniforms.d.value.set(0, sig * q / H); renderer.setRenderTarget(s1); renderer.render(weichSz, flach); } renderer.setRenderTarget(null); }
    grund.visible = uG.uBurg.value > .002; renderer.clear(); renderer.render(sz, kam); return true;
  }
  const weichlauf = t => { const a = .12; return t < a ? t * t / (2 * a) / (1 - a) : t > 1 - a ? 1 - (1 - t) * (1 - t) / (2 * a) / (1 - a) : (t - a / 2) / (1 - a); };
  function leben(dt, zeit) {                                               // Goldschimmer und Zunge
    for (let i = 0; i < 8; i++) { const s = uK.uSpur.value[i]; s.z = Math.max(0, s.z - dt * (i === z.spur ? .55 : 1.15)); }
    if (ruhig) return; z.zungeAb -= dt; if (z.zungeAb < 0) { zuckt = 0; z.zungeAb = 6 + Math.random() * 5; }
    if (zuckt >= 0) { zuckt += dt; const t = zuckt / .95; uK.uZunge.value = t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * t), .6) * (.82 + .18 * Math.sin(t * 26)); if (t >= 1) zuckt = -1; }
  }
  function zeiger(px, py) {                                                 // Maus oder Finger in Seitenpixeln
    const k = einheit(lay.kopf[0], lay.kopf[1]), p = einheit(px, py); z.blickZ.set(klemm((p.x - k.x) / 1.5, -1, 1) * .36, klemm(-(p.y - k.y) / 1.0, -1, 1) * .20);
    const tx = (px - lay.kopf[0]) / lay.kopf[2] + 2304, ty = (py - lay.kopf[1]) / lay.kopf[2] + 880, s = uK.uSpur.value, a = s[z.spur], d = Math.hypot(a.x - tx, a.y - ty);
    if (d > 130 || a.z <= .05) { z.spur = (z.spur + 1) % 8; s[z.spur].set(tx, ty, Math.min(1, s[z.spur].z + .4)); } s[z.spur].z = Math.min(1, s[z.spur].z + .16); s[z.spur].x = tx; s[z.spur].y = ty;
  }
  function verloren() { return renderer.getContext().isContextLost(); }
  return { z, groesse, bild, leben, zeiger, metallWahl, steinWahl, verloren, renderer, u, uK, uG, uA, lay: () => lay, zunge: () => { zuckt = 0; }, neu: () => { letzte = ''; } };
}
