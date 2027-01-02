/* Der Schlangenreif als echtes 3D-Modell, komplett aus Code.
   Jeder Punkt kennt nur seine Stelle s entlang der Schlange (0 = Schnauze) und seinen Platz im Querschnitt.
   Die Lage im Raum kommt aus einer Bahn (Datentextur). So kann die Schlange auf jeder Bahn entlanggleiten. */
import * as THREE from './three.module.min.js';

/* Mittellinie des fertigen Reifs: x rechts, y hoch, z zum Betrachter. Von der Schnauze zur Schwanzspitze. */
export const KURVE = [[-1.014, 0.443, -0.261], [-0.812, 0.757, -0.061], [-0.342, 0.922, 0.174], [0.375, 0.73, 0.379], [0.91, 0.263, 0.447], [1.097, -0.26, 0.303], [0.984, -0.667, 0.081], [0.693, -0.895, -0.226], [0.047, -0.878, -0.471], [-0.763, -0.581, -0.615], [-1.089, -0.111, -0.571], [-1.022, 0.191, -0.203], [-0.704, 0.365, 0.133], [-0.355, 0.553, 0.366]];
/* Dreht den Reif in die Vorderansicht. */
export const VORN = new THREE.Matrix3().set(0.3999, 0.1665, 0.9013, 0.1291, 0.9633, -0.2352, -0.9074, 0.2104, 0.3637);

const pchip = (X, Y) => {
  const n = X.length, h = [], d = [], m = [];
  for (let i = 0; i < n - 1; i++) { h.push(X[i + 1] - X[i]); d.push((Y[i + 1] - Y[i]) / h[i]); }
  for (let i = 0; i < n; i++) {
    if (i === 0) m.push(d[0]); else if (i === n - 1) m.push(d[n - 2]);
    else if (d[i - 1] * d[i] <= 0) m.push(0);
    else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m.push((a + b) / (a / d[i - 1] + b / d[i])); }
  }
  return x => {
    let i = 0; while (i < n - 2 && x > X[i + 1]) i++;
    const t = Math.min(1, Math.max(0, (x - X[i]) / h[i])), t2 = t * t, t3 = t2 * t;
    return Y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h[i] * (t3 - 2 * t2 + t) + Y[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h[i] * (t3 - t2);
  };
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* Kurve als dichte Punktfolge mit Bogenlaenge */
export function dicht(P, n) {
  const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  c.arcLengthDivisions = 900; const L = c.getLength(); return { punkte: c.getSpacedPoints(n - 1), L };
}
export const LAENGE = dicht(KURVE, 400).L;

/* Halbe Breite (seitlich) und halbe Hoehe (nach aussen) entlang der Schlange */
const L = LAENGE, q = L - 7.6;
const S_ = [0, .012, .05, .12, .22, .34, .48, .66, .90, 1.15, 1.40, 1.62, 1.82, 2.1, 3 + q / 2, 4.55 + q, 4.95 + q, 5.35 + q, 5.75 + q, 6.2 + q, 6.65 + q, 7.1 + q, 7.4 + q, L];
const breite = pchip(S_, [0, .050, .094, .130, .164, .192, .205, .207, .203, .197, .181, .151, .119, .099, .093, .095, .105, .123, .136, .126, .100, .063, .034, 0]);
const hoehe = pchip(S_, [0, .038, .070, .100, .127, .148, .157, .159, .157, .152, .136, .104, .070, .046, .040, .042, .056, .082, .101, .099, .080, .054, .029, 0]);
const bandAt = s => smooth(1.45, 1.95, s) * (1 - smooth(L - 3.0, L - 2.45, s));

function schnitt(s, v) {                       // Punkt im Querschnitt: x nach aussen, y zur Seite
  const c = Math.cos(v), si = Math.sin(v), e = 2.25;
  const r = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(si), e), -1 / e);
  const flach = c < 0 ? 1 - .75 * bandAt(s) * Math.abs(c) : 1;
  return [Math.max(hoehe(s), 5e-4) * r * flach * c, Math.max(breite(s), 5e-4) * r * si];
}

export function koerper(ns, nv) {
  const N = ns * (nv + 1), aS = new Float32Array(N), aQ = new Float32Array(N * 3), aN = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  for (let i = 0; i < ns; i++) {
    const t = i / (ns - 1), s = L * (t + .10 * Math.sin(Math.PI * 2 * t) * -1 * .55);   // am Kopf und Schwanz dichter
    for (let j = 0; j <= nv; j++) {
      const v = j / nv * Math.PI * 2, k = i * (nv + 1) + j, a = schnitt(s, v), ds = .004, dv = .004;
      const p = schnitt(Math.min(L, s + ds), v), m = schnitt(Math.max(0, s - ds), v), hs = Math.min(L, s + ds) - Math.max(0, s - ds);
      const g = schnitt(s, v + dv), h = schnitt(s, v - dv);
      const sx = (p[0] - m[0]) / hs, sy = (p[1] - m[1]) / hs, vx = g[0] - h[0], vy = g[1] - h[1];
      // Normale = Ableitung v kreuz Ableitung s, im Rahmen (Laengs, aussen, seitlich)
      let nx = vy, ny = -vx, nt = -(sx * vy - sy * vx); const l = Math.hypot(nx, ny, nt) || 1;
      aS[k] = s; aQ.set([a[0], a[1], j / nv], k * 3); aN.set([nt / l, nx / l, ny / l], k * 3);
    }
  }
  const idx = new Uint32Array((ns - 1) * nv * 6); let o = 0;
  for (let i = 0; i < ns - 1; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.set([a, a + 1, b, b, a + 1, b + 1], o); o += 6; }
  return geo(pos, aS, aQ, aN, idx);
}
function geo(pos, aS, aQ, aN, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  g.setAttribute('aQ', new THREE.BufferAttribute(aQ, 3)); g.setAttribute('aN', new THREE.BufferAttribute(aN, 3));
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; }   // der Rahmen der Bahn ist linkshaendig
  g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/* Augen: geschliffene Marquise-Steine samt Fassung, im selben Koordinatensystem wie der Koerper */
export const AUGE = { s: .272, v: 1.30, a: .116, b: .072 };
export function augen() {
  const stein = { p: [], n: [], i: [] }, fassung = { p: [], n: [], i: [] };
  for (const sg of [1, -1]) {
    const v0 = sg * AUGE.v, c0 = schnitt(AUGE.s, v0), P = (s, v) => { const c = schnitt(s, v); return new THREE.Vector3(s, c[0], c[1]); };
    const o = P(AUGE.s, v0), tu = P(AUGE.s + .06, v0).sub(P(AUGE.s - .06, v0)), tv = P(AUGE.s, v0 + .1).sub(P(AUGE.s, v0 - .1));
    const n = new THREE.Vector3().crossVectors(tu, tv).normalize(); if (n.y * c0[0] + n.z * c0[1] < 0) n.negate();
    const x = tu.normalize().addScaledVector(n, -tu.dot(n)).normalize(), y = new THREE.Vector3().crossVectors(n, x);
    o.addScaledVector(n, -.012);
    const umriss = (t, k) => [Math.cos(t) * AUGE.a * k, Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 1.45) * AUGE.b * k];
    const at = (e, z) => o.clone().addScaledVector(x, e[0]).addScaledVector(y, e[1]).addScaledVector(n, z);
    const N = 20, ringe = [[1, .004], [.86, .024], [.55, .040]];
    const dreieck = (a, b, c) => {
      const m = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); if (m.dot(n) < 0) { m.negate(); [b, c] = [c, b]; }
      const k = stein.p.length / 3; for (const w of [a, b, c]) { stein.p.push(w.x, w.y, w.z); stein.n.push(m.x, m.y, m.z); } stein.i.push(k, k + 1, k + 2);
    };
    const r = ringe.map(([k, z], j) => Array.from({ length: N }, (_, i) => at(umriss((i + (j % 2) * .5) / N * Math.PI * 2, k), z)));
    for (let i = 0; i < N; i++) {
      const i2 = (i + 1) % N;
      dreieck(r[0][i], r[0][i2], r[1][i]); dreieck(r[1][i], r[0][i2], r[1][i2]);
      dreieck(r[1][i], r[1][i2], r[2][i2]); dreieck(r[1][i], r[2][i2], r[2][i]);
      dreieck(r[2][i], r[2][i2], at([0, 0], .041));
    }
    const M = 72, K = 10, k0 = fassung.p.length / 3, c = Array.from({ length: M }, (_, i) => at(umriss(i / M * Math.PI * 2, 1.09), .004));
    for (let i = 0; i < M; i++) {
      const t = c[(i + 1) % M].clone().sub(c[(i + M - 1) % M]).normalize(), b = new THREE.Vector3().crossVectors(t, n).normalize();
      for (let j = 0; j < K; j++) {
        const f = j / K * Math.PI * 2, m = n.clone().multiplyScalar(Math.cos(f)).addScaledVector(b, Math.sin(f)), w = c[i].clone().addScaledVector(m, .0125);
        fassung.p.push(w.x, w.y, w.z); fassung.n.push(m.x, m.y, m.z);
        const i2 = (i + 1) % M, j2 = (j + 1) % K; fassung.i.push(k0 + i * K + j, k0 + i * K + j2, k0 + i2 * K + j, k0 + i2 * K + j, k0 + i * K + j2, k0 + i2 * K + j2);
      }
    }
  }
  const bau = o => {
    const n = o.p.length / 3, aS = new Float32Array(n), aQ = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { aS[i] = o.p[i * 3]; aQ.set([o.p[i * 3 + 1], o.p[i * 3 + 2], -1], i * 3); }
    return geo(new Float32Array(n * 3), aS, aQ, new Float32Array(o.n), new Uint32Array(o.i));
  };
  return { stein: bau(stein), fassung: bau(fassung) };
}

/* Schuppen als Steigungs-Karte: einmal auf der Grafikkarte gerechnet, dadurch gestochen scharf und ohne Download */
export function schuppen(renderer, W, H, schrift) {
  const ziel = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
  ziel.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const N = 1024, reihe = new Float32Array(N * 4);
  const Ls = pchip([0, .5, 1.2, 2.2, 4.5, 5.4, 6.5, 7.8], [.42, .42, .38, .30, .30, .36, .30, .18]); let ph = 0;
  for (let i = 0; i < N; i++) { const s = i / (N - 1) * L; if (i) ph += L / (N - 1) / Ls(s); reihe.set([ph, Math.min(1.2, Math.min(breite(s), hoehe(s)) / .12), (breite(s) + hoehe(s)) / 2, bandAt(s)], i * 4); }
  const tr = new THREE.DataTexture(reihe, N, 1, THREE.RGBAFormat, THREE.FloatType); tr.needsUpdate = true;
  const PL = [[.035, 0], [.13, 0], [.12, .95], [.27, .52], [.45, 0], [.52, .98], [.30, 1.72], [.66, .42], [.80, 1.25], [.62, 1.95], [.86, 0], [.17, 2.3], [.40, 2.6], [.72, 2.75], [.95, .75], [.95, 1.9], [.05, 1.6]];
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: { tR: { value: tr }, tT: { value: schrift }, uL: { value: L }, uP: { value: PL.map(p => new THREE.Vector2(...p)) } },
    vertexShader: 'in vec3 position; out vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; in vec2 u; out vec4 o; uniform sampler2D tR,tT; uniform float uL; uniform vec2 uP[17];
    const float PI=3.14159265;
    vec4 R(float s){ float x=clamp(s/uL,0.,1.)*1023.; int i=int(min(floor(x),1022.)); return mix(texelFetch(tR,ivec2(i,0),0),texelFetch(tR,ivec2(i+1,0),0),x-float(i)); }
    float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 q=vec4(i,i+1.); vec4 k=fract(sin(vec4(dot(q.xy,vec2(27.1,61.7)),dot(q.zy,vec2(27.1,61.7)),dot(q.xw,vec2(27.1,61.7)),dot(q.zw,vec2(27.1,61.7))))*4375.85); return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y)-.5; }
    float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
    vec2 h(float s,float v){                       // x Hoehe, y Rille (1 = glatt, 0 = tief)
      vec4 r=R(s); float vm=min(v,2.*PI-v); vec2 wi=vec2(n1(vec2(s*3.3,vm*1.7)),n1(vec2(s*3.3+9.,vm*1.7+4.)))*.34;
      float w=v/(2.*PI)*6., a=r.x+w+wi.x, b=r.x-w+wi.y, fa=fract(a), fb=fract(b);
      float d=smin(min(fa,1.-fa),min(fb,1.-fb),.05), lg=(fa+fb)*.5; d=max(0.,sqrt(d*d+.0009)-.03);
      float rel=1.-exp(-d/.075), pil=1.-pow(1.-clamp(d/.47,0.,1.),2.4);
      float ho=.52*rel+.52*pil+.34*(lg-.5)*rel, gr=smoothstep(-.012,.052,d);
      float vx=vm+.10*n1(vec2(s*9.,vm*3.)), sx=s+.05*n1(vec2(s*7.+3.,vm*2.6)), e1=9., e2=9.; for(int i=0;i<17;i++){ float e=length(vec2((sx-uP[i].x)/.17,(vx-uP[i].y)/.66)); if(e<e1){e2=e1;e1=e;}else if(e<e2)e2=e; }
      float kd=e2-e1; kd=max(0.,sqrt(kd*kd+.0016)-.04); float ko=.60*(1.-exp(-kd/.13))+.42*(1.-pow(1.-clamp(kd/1.15,0.,1.),2.)), mk=1.-smoothstep(.70,.98,s+.10*n1(vec2(s*6.,vm*2.)));
      ho=mix(ho,ko,mk); gr=mix(gr,smoothstep(-.02,.085,kd),mk);
      float innen=mix(smoothstep(2.,2.6,vm),smoothstep(1.62,1.95,vm),r.w)*smoothstep(.5,1.,s);
      float st=(1.-.5*r.w)*(1.-innen);
      return vec2((ho-.8)*.0225*r.y*st, 1.-(1.-gr)*st);
    }
    void main(){ float s=u.x*uL, v=u.y*2.*PI, e=uL/${W.toFixed(1)}*.75, f=2.*PI/${H.toFixed(1)}*.75; vec4 r=R(s);
      vec2 c=vec2(0.); float ds=0.,dv=0.; for(int k=0;k<4;k++){ vec2 q=(vec2(k&1,k>>1)-.5)*vec2(e,f)*1.1; float a=s+q.x,b=v+q.y; c+=h(a,b)*.25; ds+=(h(a+e,b).x-h(a-e,b).x)/(8.*e); dv+=(h(a,b+f).x-h(a,b-f).x)/(8.*f); } dv/=max(r.z,.02);
      // Gravur auf der Innenseite des Bandes
      vec2 g=vec2((3.95-s)/1.05+.5,(v-PI)/.62+.5); float tx=0.; if(all(greaterThan(g,vec2(0.)))&&all(lessThan(g,vec2(1.)))) tx=texture(tT,g).r;
      o=vec4(ds,dv,c.y*(1.-.72*tx),c.x); }`,
  });
  const sz = new THREE.Scene(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; sz.add(m);
  const alt = renderer.getRenderTarget(); renderer.setRenderTarget(ziel); renderer.render(sz, new THREE.Camera()); renderer.setRenderTarget(alt); mat.dispose(); g.dispose(); tr.dispose();
  return ziel.texture;
}

/* Bahn: Lage, Aussenrichtung und Laengsrichtung als Textur */
export const BAHN_N = 1024;
export class Bahn {
  constructor() {
    this.daten = new Float32Array(BAHN_N * 3 * 4); this.tex = new THREE.DataTexture(this.daten, BAHN_N, 3, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.U = 1;
  }
  /* P: Punkte in Laufrichtung (Schwanz nach Kopf), A: grobe Aussenrichtung, K: Massstab */
  setze(P, A, K, glatt) {
    const n = P.length, a = new Float32Array(n), T = new THREE.Vector3(), X = new THREE.Vector3(), Q = new THREE.Vector3();
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + P[i].distanceTo(P[i - 1]) / ((K[i] + K[i - 1]) / 2);
    const B = glatt ? weich(A, glatt) : A; this.U = a[n - 1]; const D = this.daten; let k = 0;
    for (let i = 0; i < BAHN_N; i++) {
      const u = i / (BAHN_N - 1) * this.U; while (k < n - 2 && a[k + 1] < u) k++; const f = Math.min(1, Math.max(0, (u - a[k]) / (a[k + 1] - a[k] || 1)));
      Q.lerpVectors(P[k], P[k + 1], f); const k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 2);
      T.subVectors(P[k0], P[k1]).normalize(); X.lerpVectors(B[k], B[k + 1], f); X.addScaledVector(T, -X.dot(T)).normalize();
      D.set([Q.x, Q.y, Q.z, K[k] + (K[k + 1] - K[k]) * f], i * 4); D.set([X.x, X.y, X.z, 0], (BAHN_N + i) * 4); D.set([T.x, T.y, T.z, 0], (2 * BAHN_N + i) * 4);
    }
    this.tex.needsUpdate = true; return a;
  }
}
function weich(A, w) {
  let V = A.map(v => v.clone()); const n = V.length;
  for (let r = 0; r < 3; r++) {
    const S = [new THREE.Vector3()]; for (let i = 0; i < n; i++) S.push(S[i].clone().add(V[i]));
    V = V.map((_, i) => { const m = w[i] | 0; if (m < 1) return V[i]; const a = Math.max(0, i - m), b = Math.min(n, i + m + 1); return S[b].clone().sub(S[a]).normalize(); });
  }
  return V;
}

/* Gemeinsamer Vertex-Teil fuer alle Teile des Reifs */
export const BAHN_GLSL = `
attribute float aS; attribute vec3 aQ; attribute vec3 aN;
uniform highp sampler2D tBahn; uniform highp sampler2D tSchuppe; uniform float uKopf,uU,uL; uniform mat3 uDreh; uniform vec3 uMitte; uniform float uGross;
varying vec3 vFT,vFA,vFB; varying float vS,vV;
void bahn(out vec3 p,out vec3 n){
  float x=clamp((uKopf-aS)/uU,0.,1.)*${(BAHN_N - 1).toFixed(1)}; int i=int(min(floor(x),${(BAHN_N - 2).toFixed(1)})); float f=x-float(i);
  vec4 c=mix(texelFetch(tBahn,ivec2(i,0),0),texelFetch(tBahn,ivec2(i+1,0),0),f);
  vec3 a=normalize(mix(texelFetch(tBahn,ivec2(i,1),0).xyz,texelFetch(tBahn,ivec2(i+1,1),0).xyz,f)), t=normalize(mix(texelFetch(tBahn,ivec2(i,2),0).xyz,texelFetch(tBahn,ivec2(i+1,2),0).xyz,f));
  vec3 b=cross(a,t); float d=aQ.z<0.?0.:textureLod(tSchuppe,vec2(aS/uL,aQ.z),1.).a; vec2 q=aQ.xy+normalize(aN.yz+1e-5)*d;
  p=c.xyz+(a*q.x+b*q.y)*c.w; n=t*aN.x+a*aN.y+b*aN.z;
  p=uMitte+uDreh*(p-uMitte)*uGross; n=uDreh*n; vFT=uDreh*t; vFA=uDreh*a; vFB=uDreh*b; vS=aS; vV=aQ.z;
}`;
