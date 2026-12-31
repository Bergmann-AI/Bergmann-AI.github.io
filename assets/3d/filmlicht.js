/* Filmlicht, gemeinsam für den Roboter (roboter-material.js) und die 3D-Welten der Bereiche (welt-material.js):
   das Spiegelbild der Lampen als Würfelkarte, feine Gebrauchsspuren und die Filmkurve. */
import * as THREE from './three.module.min.js';
import { decode } from './gpu-upload.js?v=8';

export const minus = (a, b) => a.map((x, i) => x - b[i]), lang = a => Math.hypot(...a), norm = a => { const l = lang(a); return a.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const z4 = x => x.toFixed(5), vek = a => `vec3(${a.map(z4).join()})`;

/* Spiegelbild: je Stufe die Lampen als weiche Rechtecke, Weichzeichnung = 1,25 Bildpunkte dieser Stufe */
export function spiegelbild(renderer, kante, LAMPEN, MITTE, raum = 'g.w+=mix(.008,.050,smoothstep(-.7,1.,r.y));   // der dunkle Raum ringsum') {
  const stufen = Math.log2(kante) + 1;   // alle bis 1 × 1: nur eine vollständige Reihe darf man einzeln bemalen
  const rt = new THREE.WebGLCubeRenderTarget(kante, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  rt.texture.mipmaps = Array.from({ length: stufen }, () => ({})); rt.texture.colorSpace = THREE.NoColorSpace;
  const teile = LAMPEN.map(l => {
    const m = minus(l.o, MITTE), a = lang(m), d = norm(m), dreh = Math.abs(d[1]) < 0.95 ? [0, 1, 0] : [0, 0, -1], u = norm(kreuz(dreh, d)), v = kreuz(d, u);
    return `{ float z=dot(r,${vek(d)}); if(z>.02){ vec2 p=vec2(dot(r,${vek(u)}),dot(r,${vek(v)}))/z, q=vec2(${z4(l.b / 2 / a)},${z4(l.h / 2 / a)}), w=vec2(s);
      vec2 k=st((p+q)/w)-st((p-q)/w); vec2 t=p/max(q,w); float c=k.x*k.y*(1.10-.34*min(dot(t,t),1.4))*smoothstep(.02,.3,z); g.${'xyzw'[l.g]}+=c*${z4(l.L)}; } }`;
  }).join('\n');
  const U = { s: { value: 0 }, f: { value: 0 } }, quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'out vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; in vec2 p; out vec4 aus; uniform float s; uniform int f; vec2 st(vec2 x){ return smoothstep(-1.,1.,x); }
      void main(){ vec3 r=normalize(f==0?vec3(1.,-p.y,-p.x):f==1?vec3(-1.,-p.y,p.x):f==2?vec3(p.x,1.,p.y):f==3?vec3(p.x,-1.,-p.y):f==4?vec3(p.x,-p.y,1.):vec3(-p.x,-p.y,-1.)); vec4 g=vec4(0.);
        ${teile}
        ${raum}
        aus=g; }` }));
  quad.frustumCulled = false; const sz = new THREE.Scene(), cam = new THREE.Camera(); sz.add(quad); const vorher = renderer.getRenderTarget();
  for (let l = 0; l < stufen; l++) {
    const n = kante >> l; U.s.value = Math.PI / 2 / n * 1.25; rt.viewport.set(0, 0, n, n); rt.scissor.set(0, 0, n, n);
    for (let f = 0; f < 6; f++) { U.f.value = f; renderer.setRenderTarget(rt, f, l); renderer.render(sz, cam); }
  }
  renderer.setRenderTarget(vorher); quad.geometry.dispose(); quad.material.dispose(); rt.stufen = stufen - 3; rt.weich0 = Math.PI / 2 / kante * 1.25; return rt;
}

/* Der Raum ringsum: ein echtes Raumfoto mit vollem Licht (HDR, CC0), je Stufe weicher gezeichnet. Darin spiegeln sich Metall und Lack.
   bild: 2:1-Panorama, gespeichert ist die Wurzel aus dem Licht; Mittelwert 1, hellste Stelle DECKEL */
const DECKEL = 24;
export function zimmer(renderer, bild, kante = 128) {
  const stufen = Math.log2(kante) + 1, rt = new THREE.WebGLCubeRenderTarget(kante, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  rt.texture.mipmaps = Array.from({ length: stufen }, () => ({})); rt.texture.colorSpace = THREE.NoColorSpace;
  const U = { s: { value: 0 }, f: { value: 0 }, t: { value: bild } }, N = 40, quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'out vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; in vec2 p; out vec4 aus; uniform float s; uniform int f; uniform sampler2D t;
      vec3 raum(vec3 r, float l){ vec3 c=textureLod(t,vec2(atan(r.x,-r.z)*.15915494+.5,acos(clamp(r.y,-1.,1.))*.31830989),l).rgb; return c*c*${z4(DECKEL)}; }
      void main(){ vec3 r=normalize(f==0?vec3(1.,-p.y,-p.x):f==1?vec3(-1.,-p.y,p.x):f==2?vec3(p.x,1.,p.y):f==3?vec3(p.x,-1.,-p.y):f==4?vec3(p.x,-p.y,1.):vec3(-p.x,-p.y,-1.)), u=normalize(cross(r,abs(r.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))), v=cross(r,u); vec4 g=vec4(0.);
        float l=clamp(log2(s*${z4(512 / 2 / Math.PI)}*.55),0.,8.);
        for(int i=0;i<${N};i++){ float a=float(i)*2.3999632, q=sqrt((float(i)+.5)/${N}.), w=exp(-2.*q*q); g+=vec4(raum(normalize(r+tan(min(s*q*1.6,1.35))*(cos(a)*u+sin(a)*v)),l),1.)*w; }
        aus=vec4(g.rgb/g.a,1.); }` }));
  quad.frustumCulled = false; const sz = new THREE.Scene(), cam = new THREE.Camera(); sz.add(quad); const vorher = renderer.getRenderTarget();
  for (let l = 0; l < stufen; l++) { const n = kante >> l; U.s.value = Math.PI / 2 / n * 1.25; rt.viewport.set(0, 0, n, n); rt.scissor.set(0, 0, n, n); for (let f = 0; f < 6; f++) { U.f.value = f; renderer.setRenderTarget(rt, f, l); renderer.render(sz, cam); } }
  renderer.setRenderTarget(vorher); quad.geometry.dispose(); quad.material.dispose(); return rt;
}

// einmal geladen für alle: den Roboter und die Welten. Fehlt das Bild, spiegelt sich eben nur das Licht der Lampen
let zimmerDa = null;
export const holeZimmer = renderer => zimmerDa || (zimmerDa = decode(new URL('./welten/zimmer.webp?v=8', import.meta.url).href).then(b => {
  const t = new THREE.Texture(b); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
  const rt = zimmer(renderer, t); t.dispose(); return rt.texture;
}).catch(() => { zimmerDa = null; return null; }));

/* Feine Spuren: weiche Schlieren, Staub und winzige Wellen im Lack, damit nichts nach Computer aussieht. Kachelt ohne Naht. */
export async function spuren(pause) {
  const N = 256, d = new Uint8Array(N * N * 4), rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5);
  const rausch = f => { const g = Array.from({ length: f * f }, rnd); return (x, y) => { x *= f; y *= f; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => g[(p % f) + (q % f) * f]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; }; };
  const n = [3, 6, 12, 24, 48].map(rausch), w = [rausch(32), rausch(64)], H = new Float32Array(N * N), K = new Float32Array(N * N);
  for (let i = 0; i < 90; i++) {   // Wischspuren und feine Kratzer: kurze Bögen
    let x = rnd() * N, y = rnd() * N, a = rnd() * 6.283; const l = 14 + rnd() * 70, k = (rnd() - 0.5) * 0.03, s = 0.10 + rnd() * 0.28;
    for (let t = 0; t < l; t += 0.5) { x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; a += k; const p = ((Math.round(x) % N) + N) % N + (((Math.round(y) % N) + N) % N) * N; K[p] = Math.max(K[p], s * Math.sin(Math.PI * t / l)); }
  }
  for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) H[i + j * N] = w[0](i / N, j / N) + 0.35 * w[1](i / N, j / N); if (j % 16 === 15) await pause(); }
  for (let j = 0; j < N; j++) { if (j % 8 === 7) await pause(); for (let i = 0; i < N; i++) {
    const o = i + j * N, x = i / N, y = j / N, dx = H[(i + 1) % N + j * N] - H[(i + N - 1) % N + j * N], dy = H[i + ((j + 1) % N) * N] - H[i + ((j + N - 1) % N) * N];
    const wolke = 0.5 * n[0](x, y) + 0.25 * n[1](x, y) + 0.13 * n[2](x, y) + 0.08 * n[3](x, y) + 0.04 * n[4](x, y), staub = rnd() > 0.9965 ? 1 : 0;
    d.set([128 + dx * 220, 128 + dy * 220, Math.min(255, 255 * wolke), 255 * Math.min(1, K[o] + staub * 0.7)], o * 4);
  } }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/* Filmkurve und feines Korn gegen Stufen; KONTRAST und SATT setzt das Material */
export const FILM = `
  // Filmkurve AgX (nach Troy Sobotka, Näherung von Benjamin Wrensch) mit etwas mehr Kontrast; Ergebnis sind Anzeigewerte
  vec3 film(vec3 c){
    c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;
    c=clamp((log2(max(c,1e-7))+12.47393)/16.5,0.,1.); vec3 x=c*c, y=x*x; c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;
    c=pow(max(c,0.),vec3(KONTRAST)); float l=dot(c,vec3(.2126,.7152,.0722)); c=l+(c-l)*SATT;
    return clamp(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c,0.,1.);
  }
  float korn(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; }`;
