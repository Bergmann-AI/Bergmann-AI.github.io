/* Der Roboter hinter der Auswahl „Was führt Sie zu mir?“ (Wunsch des Inhabers, 27.12.2026).
   Er kommt vor der Erde hoch, hebt den Kopf, schlägt einmal gegen die Scheibe und öffnet die Hand. Danach
   folgen Blick, Kopf, Hand und Zeigefinger der Maus; tippe() lässt den Finger die Scheibe berühren.

   Eigenes Modell: Kopf- und Körperform aus dem Grundmodell von MakeHuman (CC0), alles Mechanische selbst
   konstruiert (Bauskript und Quellen: assets/3d/roboter/README.md). roboter.bin enthält die Netze (Punkte 14 Bit, Normalen 8 Bit,
   Umgebungsschatten und Material je Punkt, gzip), roboter.json die Drehpunkte.
   Maße in Metern. Der Roboter schaut nach +z zur Kamera; „rechts“ ist seine rechte Seite (vom Besucher aus links).
   Die Farben werden wie in scene.js als fertige Anzeigewerte geschrieben; Werte über 1 leuchten im Bloom. */
import * as THREE from './three.module.min.js';

const { MathUtils: M, Vector3, Quaternion, Matrix4, Euler } = THREE;
const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

/* ---------- Fingerhaltungen: Beugung in Grad je Gelenk; Daumen [Grundgelenk, Endglied, Abspreizen] ---------- */
const HALTUNG = {
  offen: { 2: [6, 8, 5], 3: [4, 7, 5], 4: [7, 9, 6], 5: [10, 12, 8], 1: [4, 6, 10], spreiz: 1 },
  zeigen: { 2: [12, 12, 8], 3: [66, 82, 42], 4: [72, 86, 44], 5: [74, 84, 42], 1: [38, 40, -26], spreiz: 0.25 },
  faust: { 2: [82, 96, 58], 3: [84, 98, 58], 4: [86, 98, 58], 5: [88, 96, 56], 1: [38, 48, -30], spreiz: 0 },
  ruhe: { 2: [20, 26, 14], 3: [26, 32, 16], 4: [30, 36, 18], 5: [34, 38, 20], 1: [12, 16, -4], spreiz: 0.5 }
};
const FINGER = [1, 2, 3, 4, 5];
function mische(liste) {   // [[haltung, gewicht], …]
  const r = { spreiz: 0 }; let s = 0;
  for (const [, g] of liste) s += g;
  for (const i of FINGER) r[i] = [0, 0, 0];
  for (const [h, g] of liste) { const w = g / s; r.spreiz += HALTUNG[h].spreiz * w; for (const i of FINGER) for (let k = 0; k < 3; k++) r[i][k] += HALTUNG[h][i][k] * w; }
  return r;
}

/* ---------- Material: ein Programm für alles, das Material steht je Punkt im Netz ---------- */
function material(U, art, uDimm, arm = false) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.28, envMapIntensity: 1 });
  m.defines = { ...m.defines, [art]: 1 };
  m.customProgramCacheKey = () => 'roboter-' + art;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uDimm, uFuss: { value: arm ? 0 : 1 } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aEx; varying vec2 vEx; varying vec3 vP; varying vec4 vBild; varying float vY;
        #ifdef HALS
        uniform vec4 uKopfDreh; uniform vec3 uKopfPunkt;
        vec3 qd(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
        vec4 teilDreh(float w){ return normalize(vec4(uKopfDreh.xyz*w,mix(1.,uKopfDreh.w,w))); }
        #endif`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        #ifdef HALS
        vec4 hq=teilDreh(smoothstep(.655,.748,position.y)); objectNormal=qd(hq,objectNormal);
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vEx=vec2(aEx.x/255.,aEx.y); vP=position;
        #ifdef HALS
        vec3 hp=vec3(uKopfPunkt.x,min(position.y,uKopfPunkt.y),uKopfPunkt.z);
        transformed=uKopfPunkt+qd(hq,position-uKopfPunkt);
        #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vBild=gl_Position; vY=(modelMatrix*vec4(transformed,1.)).y;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vEx; varying vec3 vP; varying vec4 vBild; varying float vY; uniform sampler2D uMaske; uniform vec4 uText;
        uniform float uLicht, uAugen, uHell, uDimm, uHals, uFuss; uniform mat3 uNM;
        float gAO; vec3 gEmis; float gRille; vec3 gRn; float gM;
        // Fuge: Abstand zu einer Linie auf der Fläche, daraus Vertiefung (Normale) und Schatten
        void fuge(float f, vec3 g, float maske){
          float gl=max(length(g),1e-4); float d=f/gl; float w=max(.00062,fwidth(d)*.9); float a=maske*.00062/w;
          float e=exp(-d*d/(w*w)); gRille=max(gRille,e*a); gRn+=g/gl*(d/w)*e*a*1.9;
        }`)
      .replace('#include <color_fragment>', `
        gM=floor(vEx.y+.5); gAO=vEx.x; gEmis=vec3(0.); gRille=0.; gRn=vec3(0.);
        const vec3 BLAU=vec3(.05,.36,1.);
        float rr=.4, mm=0., cc=1.; vec3 bb;
        if(gM<.5){ bb=vec3(.33,.34,.36); rr=.44; cc=.45; }
        else if(gM<1.5){ bb=vec3(.030,.034,.042); rr=.34; mm=.35; cc=.9; }
        else if(gM<2.5){ bb=vec3(.30,.32,.36); rr=.30; mm=1.; cc=0.; }
        else if(gM<3.5){ bb=vec3(.02,.05,.1); rr=.3; gEmis=BLAU*uLicht; }
        else if(gM<4.5){ bb=vec3(.016,.017,.020); rr=.55; cc=.25; }
        else if(gM<5.5){ bb=vec3(.006); rr=.08; cc=1.; }
        else { bb=vec3(.105,.112,.128); rr=.40; mm=.15; cc=.5; }
        #ifdef KOPF
        if(gM<.5){
          // Gesichtsmaske: eine weiche geschlossene Linie um das Gesicht; dahinter die Haube von Ohr zu Ohr
          vec2 q=vec2(vP.x/.0615,(vP.y-.045)/.083); vec2 aq=abs(q);
          float F=pow(aq.x,2.7)+pow(aq.y,2.7)-1.;
          vec3 gF=vec3(2.7*pow(aq.x,1.7)*sign(q.x)/.0615,2.7*pow(aq.y,1.7)*sign(q.y)/.083,0.);
          fuge(F,gF,smoothstep(.012,.03,vP.z)*smoothstep(-.034,-.022,vP.y));
          fuge(vP.z+.012-.20*(vP.y-.05),vec3(0.,-.20,1.),smoothstep(.060,.075,vP.y));
          // Kieferlinie von der Maske zum Ohr
          fuge(vP.y-.012+.32*(vP.z-.024),vec3(0.,1.,.32),smoothstep(.045,.052,abs(vP.x))*step(0.,F)*smoothstep(-.05,-.03,vP.z));
          bb*=1.-.75*clamp(gRille,0.,1.);
          bb=mix(bb,bb*vec3(.80,.83,.88),step(0.,F)*smoothstep(.0,.02,vP.z)*.8+step(vP.z,.0)*.8);
          // die Augenhöhlen liegen tiefer im Schatten
          vec2 au=vec2(abs(vP.x)-.0295,vP.y-.0655); float hoehle=exp(-dot(au*vec2(1.,1.5),au*vec2(1.,1.5))/(.0165*.0165));
          gAO*=1.-.62*hoehle*smoothstep(.09,.11,vP.z+.0);
        }
        #endif
        #ifdef AUGEN
        { float a=acos(clamp(normalize(vP).z,-1.,1.)); float w=max(fwidth(a),.012);
          float ringA=smoothstep(.25-w,.25,a)*(1.-smoothstep(.385,.385+w,a)); float punkt=1.-smoothstep(.085,.085+w,a);
          float iris=(1.-smoothstep(.5,.62,a))*.05;
          gEmis=vec3(.42,.72,1.)*uAugen*(ringA*2.6+punkt*1.3)+vec3(.05,.36,1.)*iris*uAugen; gAO=1.; }
        #endif
        diffuseColor.rgb=bb;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rr;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mm;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifdef KOPF
        normal=normalize(normal+normalize(normalMatrix_*vec3(1e-6)+vec3(0.))*0.+(normalMatrix_*gRn)*.85);
        #endif`.replace(/normalize\(normalMatrix_\*vec3\(1e-6\)\+vec3\(0\.\)\)\*0\.\+/, '').replace(/normalMatrix_/g, 'uNM'))
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal=normal;')
      .replace('#include <clearcoat_normal_fragment_maps>', '')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        material.clearcoat*=cc;`)
      .replace('#include <aomap_fragment>', `
        { float ao=clamp(gAO*1.12,0.,1.); ao=ao*ao*(1.4-.4*ao);
          reflectedLight.indirectDiffuse*=ao; reflectedLight.directDiffuse*=mix(ao,1.,.25);
          float so=clamp(mix(ao*ao,1.,.12)*1.1,0.,1.)*(1.-.8*clamp(gRille,0.,1.));
          reflectedLight.indirectSpecular*=so; reflectedLight.directSpecular*=mix(so,1.,.2); clearcoatSpecularIndirect*=so; clearcoatSpecularDirect*=mix(so,1.,.2); }`)
      .replace('#include <opaque_fragment>', `
        vec3 c=outgoingLight*uHell;
        #ifdef HALS
        c*=mix(uDimm,uHals,smoothstep(.65,.76,vP.y));
        #else
        c*=uDimm;                                          // hinter Texten tritt der Körper zurück, Kopf und Hand bleiben hell
        #endif
        float fuss=mix(1.,smoothstep(.20,.46,vY),uFuss); c*=fuss; gEmis*=fuss;           // nach unten verschwindet der Rumpf im Dunkeln
        c=c/(1.+c*.55)*1.18; c=pow(max(c,0.),vec3(1./2.2)); // weiche Schulter, dann Anzeigewerte
        c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08);
        c+=gEmis;
        // wo Text darüber steht, bleibt der Roboter dunkel genug zum Lesen (Maske aus roboter-wahl.js, weiche Ränder)
        { vec2 b=vBild.xy/vBild.w; float t=texture2D(uMaske,vec2(b.x*.5+.5,b.y*uText.x+uText.y)).r*uText.z, l=dot(c,vec3(.25,.65,.10))/.16; l*=l; c*=mix(1.,pow(1.+l*l,-.25),t); }
        gl_FragColor=vec4(c,1.);`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
  };
  return m;
}

/* ---------- Studiolicht als Spiegelbild: dunkler Raum, schmale kühle Lichtflächen, rechts das Morgenlicht der Erde ---------- */
function umgebung(renderer) {
  const s = new THREE.Scene(), geo = new THREE.SphereGeometry(5, 32, 16);
  const box = (x, y, z, b, h, farbe, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; };
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0a1220).multiplyScalar(0.9), side: THREE.BackSide })));
  box(-3.4, 2.6, 2.2, 1.5, 3.2, 0xdfe9ff, 7);      // Hauptlicht vorn links oben
  box(3.6, 1.6, -1.8, 1.1, 4.2, 0x9cc8ff, 16);     // Morgenlicht rechts hinten
  box(-3.8, 0.6, -2.4, 0.8, 4.2, 0x3b92f7, 13);    // blaue Kante links hinten
  box(0.4, 4.2, -0.6, 3.6, 0.7, 0xbcd8ff, 5);      // schmale Leiste oben
  box(2.6, -1.8, 3.0, 2.2, 0.5, 0x3b92f7, 1.6);    // wenig Blau von unten
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.02, 0.1, 20).texture;
  pm.dispose(); s.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  return t;
}

/* ---------- Laden ---------- */
async function ladeModell() {
  const url = n => new URL(`./roboter/${n}`, import.meta.url).href;
  const ok = r => { if (!r.ok) throw new Error('Roboter ' + r.status); return r; };
  const [info, bin] = await Promise.all([
    fetch(url('roboter.json')).then(ok).then(r => r.json()),
    fetch(url('roboter.bin')).then(ok).then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())   // gzip-Datei, im Browser entpackt
  ]);
  const B = new Uint8Array(bin), geo = {}; let o = 0;
  const wert = (i, n) => B[o + i] | B[o + n + i] << 8, zz = x => x & 1 ? -(x + 1) / 2 : x / 2;
  for (const t of info.teile) {
    const g = new THREE.BufferGeometry(), n = t.n, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), ex = new Uint8Array(n * 2), ix = new Uint16Array(t.i);
    for (let k = 0; k < 3; k++) { for (let i = 0, x = 0; i < n; i++) { x += zz(wert(i, n)); pos[i * 3 + k] = t.lo[k] + x / 16383 * t.g[k]; } o += n * 2; }
    for (let k = 0; k < 3; k++) { for (let i = 0, x = 0; i < n; i++) { x = (x + B[o + i]) << 24 >> 24; nor[i * 4 + k] = x; } o += n; }
    for (let i = 0, x = 0; i < n; i++) { x = (x + B[o + i]) & 255; ex[i * 2] = Math.round(x * 255 / 63); ex[i * 2 + 1] = B[o + n + i]; } o += n * 2;
    for (let i = 0, h = 0; i < t.i; i++) { const x = h - wert(i, t.i); ix[i] = x; if (x + 1 > h) h = x + 1; } o += t.i * 2;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    g.setAttribute('aEx', new THREE.BufferAttribute(ex, 2));
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    geo[t.name] = { g, knoten: t.knoten };
  }
  return { kn: info.knoten, geo };
}

/* ---------- Arm: Schulter, Ellbogen, Hand mit Fingern. Der linke ist derselbe, gespiegelt (scale.x = -1). ---------- */
function baueArm(kn, geo, mat, matHand, matSpitze) {
  const N = {}; const wurzel = new THREE.Group();
  const knoten = (name, eltern) => { const o = new THREE.Group(), k = kn[name]; o.position.fromArray(k.p); if (k.q) o.quaternion.fromArray(k.q); eltern.add(o); N[name] = o; return o; };
  ['oberarm', 'unterarm', 'hand'].forEach(n => knoten(n, wurzel));
  for (const i of FINGER) { let e = N.hand; for (let k = 1; kn[`f${i}${k}`]; k++) e = knoten(`f${i}${k}`, e); }
  for (const n in geo) if (N[geo[n].knoten]) N[geo[n].knoten].add(new THREE.Mesh(geo[n].g, n === 'f23' ? matSpitze : n.startsWith('oberarm') ? mat : matHand));
  const daumenRuhe = N.f11.quaternion.clone(), e = new Euler(), dq = new Quaternion();
  function finger(h) {
    for (const i of [2, 3, 4, 5]) {
      N[`f${i}1`].quaternion.setFromEuler(e.set(h[i][0] * D2R, 0, kn[`f${i}1`].spreiz * h.spreiz, 'ZXY'));
      N[`f${i}2`].quaternion.setFromEuler(e.set(h[i][1] * D2R, 0, 0)); N[`f${i}3`].quaternion.setFromEuler(e.set(h[i][2] * D2R, 0, 0));
    }
    N.f11.quaternion.copy(daumenRuhe).multiply(dq.setFromEuler(e.set(h[1][0] * D2R, 0, h[1][2] * D2R)));
    N.f12.quaternion.setFromEuler(e.set(h[1][1] * D2R, 0, 0));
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
  const S = v3(), d = v3(), E = v3(), p = v3(), x = v3(), y = v3(), z = v3(), R = new Matrix4(), hz = v3();
  function lage(o, von, nach, flaeche) {   // y entlang des Knochens, z zur Beugeseite
    y.copy(nach).sub(von).normalize(); z.copy(flaeche).addScaledVector(y, -flaeche.dot(y)).normalize(); x.crossVectors(y, z);
    o.position.copy(von); o.quaternion.setFromRotationMatrix(R.makeBasis(x, y, z));
  }
  function loese(W, Q, pol) {
    S.copy(S0); d.copy(W).sub(S);
    // das Schlüsselbein geht mit: Schulter ein Stück zum Ziel
    const heb = clamp((d.y + 0.05) / 0.5) * 0.035; S.y += heb; S.x += clamp(d.x, -0.4, 0.6) * 0.05; S.z += clamp(d.z / 0.5) * 0.025; d.copy(W).sub(S);
    let l = d.length(); const max = (L1 + L2) * 0.995;
    if (l > max) { S.addScaledVector(d, (l - max) / l); d.copy(W).sub(S); l = d.length(); }   // außer Reichweite: die Schulter kommt mit
    const a = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    d.divideScalar(l); p.copy(pol).addScaledVector(d, -pol.dot(d)).normalize();
    E.copy(S).addScaledVector(d, a).addScaledVector(p, h);
    p.negate();   // Beugeseite: vom Ellbogen weg
    lage(N.oberarm, S, E, p);
    hz.set(0, 0, 1).applyQuaternion(Q); hz.lerp(p, 0.25);   // der Unterarm dreht mit der Hand
    lage(N.unterarm, E, W, hz);
    N.hand.position.copy(W); N.hand.quaternion.copy(Q);
  }
  return { wurzel, N, finger, spitze, loese, S0, get ellbogen() { return E; } };
}

/* ---------- Scheibe: Lichtring beim Berühren, feine Risse nach dem Schlag ---------- */
function baueScheibe() {
  const U = { t: { value: 9 }, st: { value: 1 }, farbe: { value: new THREE.Color(0.25, 0.62, 1) } };
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*2.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t, st; uniform vec3 farbe; varying vec2 q;
      void main(){ float r=length(q), a=0.;
        for(int i=0;i<2;i++){ float u=t*1.25-float(i)*.16; float R=.94*(1.-exp(-3.2*max(u,0.))); float b=.010+.02*max(u,0.); a+=step(0.,u)*exp(-pow((r-R)/b,2.))*exp(-3.4*max(u,0.))*(i==0?1.:.5); }
        a+=exp(-r*r*90.)*exp(-7.*t)*1.6;
        gl_FragColor=vec4(farbe*a*st*1.5,1.); }`
  }));
  // Risse: gezackte Linien vom Einschlag nach außen, als dünne Flächen (kein Flimmern)
  let s = 11; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pos = [], weit = [];
  const linie = (x, y, w, lang, dick, tiefe) => {
    let r0 = 0; const n = 5 + Math.floor(z() * 5);
    for (let i = 0; i < n; i++) {
      const l = lang / n * (0.6 + z() * 0.8), w2 = w + (z() - 0.5) * 0.7, x2 = x + Math.cos(w2) * l, y2 = y + Math.sin(w2) * l;
      const b0 = dick * (1 - i / n), b1 = dick * (1 - (i + 1) / n), nx = -Math.sin(w2), ny = Math.cos(w2), r1 = r0 + l;
      pos.push(x + nx * b0, y + ny * b0, 0, x - nx * b0, y - ny * b0, 0, x2 + nx * b1, y2 + ny * b1, 0, x2 + nx * b1, y2 + ny * b1, 0, x - nx * b0, y - ny * b0, 0, x2 - nx * b1, y2 - ny * b1, 0);
      const g = tiefe + r0, h = tiefe + r1; weit.push(g, g, h, h, g, h);
      if (z() < 0.42 && dick > 0.0002) linie(x2, y2, w2 + (z() < 0.5 ? 1 : -1) * (0.5 + z() * 0.6), lang * 0.4, dick * 0.6, h);
      x = x2; y = y2; r0 = r1;
    }
  };
  for (let i = 0; i < 9; i++) linie(0, 0, i / 9 * 6.283 + (z() - 0.5) * 0.5, 0.05 + z() * 0.10, 0.00055, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('weit', new THREE.Float32BufferAttribute(weit, 1));
  const RU = { k: { value: 0 }, a: { value: 0 } };
  const riss = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: RU, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    vertexShader: 'attribute float weit; varying float w; void main(){ w=weit; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float k, a; varying float w; void main(){ float s=step(w,k); gl_FragColor=vec4(vec3(.72,.87,1.)*(1.+1.4*exp(-pow((w-k)/.02,2.))),s*a*(1.-w*2.2)); }'
  }));
  ring.renderOrder = 20; riss.renderOrder = 19; ring.visible = riss.visible = false; ring.frustumCulled = riss.frustumCulled = false;
  return { ring, riss, U, RU };
}

/* ====================================================================================================== */
export function createRobot(renderer, { small = false, reduce = false } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.05, 12);
  const U = { uLicht: { value: 0 }, uSpitze: { value: 0 }, uAugen: { value: 0 }, uHell: { value: 1 }, uHals: { value: 1 }, uNM: { value: new THREE.Matrix3() }, uKopfDreh: { value: new THREE.Vector4(0, 0, 0, 1) }, uKopfPunkt: { value: v3() }, uMaske: { value: null }, uText: { value: new THREE.Vector4() } };
  const D = { kopf: { value: 1 }, koerper: { value: 1 }, oberarm: { value: 1 }, hand: { value: 1 } };   // Helligkeit je Körperteil
  const figur = new THREE.Group(); scene.add(figur);   // Drehpunkt in der Taille
  const TAILLE = v3(0, 0.2, 0);
  let R = null, laedt = null, fertig = false;

  // Lichter: Morgenlicht der Erde rechts hinten, blaue Kante links, weiches Hauptlicht vorn oben links
  const licht = (farbe, k, x, y, z) => { const l = new THREE.DirectionalLight(farbe, k); l.position.set(x, y, z); l.target.position.set(0, 0.6, 0); scene.add(l, l.target); return l; };
  const L = { haupt: licht(0xdfe9ff, 0.75, -1.9, 1.7, 1.3), kante: licht(0xb4d6ff, 5.2, 1.9, 1.5, -1.7), blau: licht(0x3b92f7, 4.2, -2.2, 0.7, -1.3), warm: licht(0xff9a5c, 0.55, 2.2, 0.5, 0.9) };
  const scheibe = baueScheibe(); scene.add(scheibe.ring, scheibe.riss);

  /* ---------- Ausschnitt ---------- */
  const GLAS = 0.44, HOVER = 0.045;           // die Scheibe vor dem Roboter; der Finger schwebt kurz dahinter
  let aspect = 1.6, hoch = false;
  const blick = { x: 0, y: 0.70, d: 1.75 };   // Kamera
  function resize(a) { aspect = a; hoch = a < 0.95; camera.aspect = a; camera.fov = hoch ? 34 : 28; camera.updateProjectionMatrix(); }

  /* ---------- weiche Nachläufe ---------- */
  const feder = (x, hz, d = 1) => ({ x, v: 0, hz, d });
  function zieh(f, ziel, dt) { if (reduce) { f.v = 0; return f.x = ziel; } const w = f.hz * 6.283, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { f.v += (w * w * (ziel - f.x) - 2 * f.d * w * f.v) * h; f.x += f.v * h; } return f.x; }
  const F = { mx: feder(0, 2.6, 0.95), my: feder(0, 2.6, 0.95), kx: feder(0, 1.3), ky: feder(0, 1.3), ax: feder(0, 4), ay: feder(0, 4), rx: feder(0, 0.8), ry: feder(0, 0.8),
    da: feder(0, 0.55, 1), wahl: feder(0, 0.75), zeig: feder(0, 1.6), tipp: feder(0, 6.5, 0.8), hell: feder(1, 0.8), links: feder(0, 0.9) };
  let zeit = 0, auftritt = 0, geschlagen = false, ringT = 9, rissT = 9, tippT = -1, tippOk = null, maus = { x: -0.25, y: 0.1, an: false };
  const einschlag = v3();

  /* ---------- Hilfsgrößen je Bild ---------- */
  const T = v3(), o = v3(), dir = v3(), W = v3(), sp = v3(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), Qh = new Quaternion(), pol = v3(), mt = new Matrix4(), inv = new Matrix4(), qi = new Quaternion(), e = new Euler();
  const yA = v3(), zA = v3(), xA = v3(), fd = v3();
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
  function achsen(ziel, y, z) { yA.copy(y).normalize(); zA.copy(z).addScaledVector(yA, -z.dot(yA)).normalize(); xA.crossVectors(yA, zA); return ziel.setFromRotationMatrix(mt.makeBasis(xA, yA, zA)); }

  function lade() {
    if (laedt) return laedt;
    laedt = ladeModell().then(({ kn, geo }) => {
      const UT = { ...U, uLicht: U.uSpitze }, mat = material(U, 'TEIL', D.koerper), mk = material(U, 'KOPF', D.kopf), mkt = material(U, 'TEIL', D.kopf), ma = material(U, 'AUGEN', D.kopf), mh = material(U, 'HALS', D.koerper);
      const mo = material(U, 'TEIL', D.oberarm, true), mha = material(U, 'TEIL', D.hand, true), msp = material(UT, 'TEIL', D.hand, true);
      const env = umgebung(renderer); scene.environment = env; scene.environmentIntensity = 0.36;
      const innen = new THREE.Group(); innen.position.copy(TAILLE).negate(); figur.add(innen);
      const mesh = (n, m, eltern) => { const x = new THREE.Mesh(geo[n].g, m); eltern.add(x); return x; };
      mesh('rumpf', mat, innen); mesh('rumpf_technik', mat, innen); mesh('hals', mh, innen).frustumCulled = false;
      const kopf = new THREE.Group(); kopf.position.fromArray(kn.kopf.p); innen.add(kopf); U.uKopfPunkt.value.fromArray(kn.kopf.p);
      const schale = mesh('kopf', mk, kopf); mesh('kopf_technik', mkt, kopf);
      schale.onBeforeRender = () => { U.uNM.value.copy(schale.normalMatrix); mk.uniformsNeedUpdate = true; };
      const augen = [1, -1].map(sx => { const g = new THREE.Group(); g.position.set(kn.auge.p[0] * sx - kn.kopf.p[0], kn.auge.p[1] - kn.kopf.p[1], kn.auge.p[2] - kn.kopf.p[2]); g.add(new THREE.Mesh(geo.auge.g, ma)); kopf.add(g); return g; });
      const rechts = baueArm(kn, geo, mo, mha, msp), links = baueArm(kn, geo, mat, mat, mat); innen.add(rechts.wurzel); links.wurzel.scale.x = -1; innen.add(links.wurzel);
      R = { kn, innen, kopf, augen, rechts, links, env, emblem: v3().fromArray(kn._.emblem) };
      fertig = true;
    });
    return laedt;
  }

  /* z: { da: soll er da sein, wahl: 0..1 Auswahl im Bild, hell: 0..1, links: linke Hand an der Scheibe, eile } */
  function update(dt, z) {
    if (!fertig) return false;
    zeit += dt;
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
    const mx = zieh(F.mx, maus.x, dt), my = zieh(F.my, maus.y, dt), kx = zieh(F.kx, maus.x, dt), ky = zieh(F.ky, maus.y, dt);
    const ax = zieh(F.ax, maus.x, dt), ay = zieh(F.ay, maus.y, dt), rx = zieh(F.rx, maus.x, dt), ry = zieh(F.ry, maus.y, dt);

    /* Tippen: kurz ausholen, berühren, lösen */
    let tz = 0;
    if (tippT >= 0) {
      tippT += dt; tz = tippT < 0.09 ? -0.35 : tippT < 0.30 ? 1 : 0;
      if (tippT > 0.21 && tippOk) { ringT = 0; aufScheibe(maus.x, maus.y, GLAS, scheibe.ring.position); scheibe.ring.scale.setScalar(0.30); scheibe.U.st.value = 1; tippOk(); tippOk = null; }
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
    const lid = leben && (zeit % 5.3) < 0.13 ? 0.15 : 1;   // kurzes Blinzeln der Augenringe
    U.uAugen.value = reduce ? 1 : an * lid; U.uLicht.value = (reduce ? 1 : sstep(0.9, 1.6, A)) * (1.15 + 0.12 * atem + tipp * 0.9); U.uHell.value = hell * mix(0.35, 1, da);
    D.kopf.value = U.uHals.value = mix(1, z.kopf, wahl); D.koerper.value = mix(1, z.koerper, wahl); D.oberarm.value = mix(1, (z.koerper + 1) / 2 * 0.8, wahl); D.hand.value = mix(1, 1.25, wahl);
    U.uSpitze.value = U.uLicht.value * (1 + 1.1 * F.zeig.x + tipp * 1.2);

    /* rechte Hand: Faust und Schlag, dann offen oder zeigend zur Maus */
    const zeig = reduce ? 1 : zieh(F.zeig, wahl > 0.35 || z.zeig ? 1 : 0, dt);
    const arm = R.rechts;
    arm.finger(mische([['faust', holt * (1 - oeffnet) + 1e-4], ['ruhe', (1 - holt) + 1e-4], ['offen', oeffnet * (1 - zeig)], ['zeigen', oeffnet * zeig]]));
    // Handlage beim Zeigen: Finger nach oben und zur Scheibe, die Handfläche zum Besucher
    arm.spitze(sp); sp.lerp(R.emblem, 1 - zeig);
    aufScheibe(mx, my, GLAS - HOVER + tipp * HOVER, T);
    T.x += Math.sin(zeit * 0.9) * 0.002 * leben; T.y += Math.sin(zeit * 1.15) * 0.0025 * leben;
    const ziel = T.applyMatrix4(inv);
    const quer = clamp((ziel.x - arm.S0.x) / 0.5, -1, 1);
    yA.set(0.10 + quer * 0.42, 0.86, mix(0.16, 0.56, zeig) + tipp * 0.10); zA.set(-quer * 0.30, -0.35 * zeig, 1);
    achsen(q1, fd.copy(yA), o.copy(zA));
    W.copy(sp).applyQuaternion(q1).negate().add(ziel);
    // Auftritt: hängend → ausholen → Schlag auf die Scheibe
    const tief = o.set(-0.30, 0.13, 0.10), hol = dir.set(-0.40, 0.80, 0.02);
    achsen(q2, yA.set(-0.1, -1, 0.15), zA.set(0.4, 0.1, -0.2)); achsen(q3, yA.set(0.42, 0.62, 0.35), zA.set(0.75, -0.45, 0.2));
    const WA = tief.lerp(hol, holt); q2.slerp(q3, holt);
    if (schlag > 0) {
      achsen(q3, yA.set(0.18, 0.55, 0.80), zA.set(0.25, -0.80, 0.55));
      if (!geschlagen) { const n = hoch ? [-0.30, 0.18] : [-0.34, 0.20]; aufScheibe(n[0], n[1], GLAS, einschlag); }
      sp.copy(einschlag).applyMatrix4(inv); sp.addScaledVector(yA.set(0, 1, 0).applyQuaternion(q3), -0.098);
      WA.lerp(sp, schlag); q2.slerp(q3, schlag);
      if (schlag > 0.97 && !geschlagen) { geschlagen = true; if (A < 3) { ringT = rissT = 0; scheibe.ring.position.copy(einschlag); scheibe.riss.position.copy(einschlag); scheibe.ring.scale.setScalar(0.75); scheibe.U.st.value = 1.3 * (1 - 0.75 * wahl); } }
    }
    W.lerpVectors(WA, W, oeffnet); Qh.slerpQuaternions(q2, q1, oeffnet);
    pol.set(mix(-0.55, -0.85, holt * (1 - oeffnet)), -1, mix(-0.25, -0.5, holt)); if (oeffnet > 0.5) pol.set(-0.55 + Math.max(0, quer) * 0.25, -1, -0.12);
    arm.loese(W, Qh, pol);

    /* linke Hand: liegt im Einstieg offen an der Scheibe, bei der Auswahl hängt der Arm */
    const li = reduce ? 0 : zieh(F.links, z.links && A > 1.2 ? 1 : 0, dt), al = R.links;
    al.finger(mische([['ruhe', 1 - li + 1e-4], ['offen', li + 1e-4]]));
    aufScheibe(hoch ? 0.66 : 0.40, hoch ? -0.27 : -0.06, GLAS - 0.012, T); T.applyMatrix4(inv); T.x = -T.x;
    achsen(q1, yA.set(-0.16, 1, 0.10), zA.set(0.05, 0, 1));
    W.copy(R.emblem).applyQuaternion(q1).negate().add(T);
    achsen(q2, yA.set(-0.1, -1, 0.15), zA.set(0.6, 0.1, -0.2)); o.set(-0.30, 0.10, 0.06); W.lerpVectors(o, W, li); Qh.slerpQuaternions(q2, q1, li);
    al.loese(W, Qh, pol.set(-0.6, -1, -0.2));

    /* Scheibe */
    ringT += dt; rissT += dt;
    scheibe.ring.visible = ringT < 2 && !reduce; scheibe.U.t.value = ringT;
    scheibe.riss.visible = rissT < 4.5 && !reduce; scheibe.RU.k.value = rissT * 1.6; scheibe.RU.a.value = 0.85 * (1 - sstep(1.2, 4.2, rissT)) * (1 - sstep(0.1, 0.6, wahl));   // nie über den Texten der Auswahl
    return true;
  }

  /* Textmaske: ein kleines Canvas, weiß wo Text steht. lage(a, b): Bild-y (-1..1) auf die Höhe in der Maske */
  let maske = null;
  function text(leinwand) { if (maske) maske.dispose(); maske = new THREE.CanvasTexture(leinwand); maske.generateMipmaps = false; maske.minFilter = maske.magFilter = THREE.LinearFilter; U.uMaske.value = maske; U.uText.value.z = 1; }

  return {
    scene, camera, resize, lade, update, text, lage(a, b) { U.uText.value.x = a; U.uText.value.y = b; },
    get ready() { return fertig; }, get da() { return F.da.x; }, get auftritt() { return auftritt; },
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
    dispose() { if (maske) maske.dispose(); scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); if (R) R.env.dispose(); }
  };
}
