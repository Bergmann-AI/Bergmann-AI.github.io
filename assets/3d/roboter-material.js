/* Material und Filmlicht des Roboters (Wunsch des Inhabers, 29.12.2026: „wie ein Roboter in Filmen“, ohne blaue Teile):
   weißer Lack, dunkles Metall, Stahl, Gummi und Kabel, beleuchtet wie am Set.

   Fünf Lampen in vier Gruppen: Führungslicht (große Lichtwand vorn links), Sonne (Kante hinten rechts), Erde (blaue Kante
   hinten links) und Aufhellung. Weiche Schatten und das Licht, das zwischen den weißen Schalen hin und her springt, sind mit
   Strahlen vorausberechnet (roboter/bau/licht.py) und stehen je Punkt im Modell: Der Shader rechnet nur noch, wie weit der
   Schatten bei dieser Haltung reicht. Die Arme bewegen sich frei, sie tragen darum ihre Freiheit nach Richtung; was Arme und
   Körper gegenseitig verdecken, kommt aus einfachen Kapseln dazu.
   Spiegelungen lesen eine Würfelkarte derselben Lampen, je Verkleinerungsstufe breiter weichgezeichnet (rauere Flächen lesen
   die kleineren); die vier Farbkanäle sind die vier Gruppen, darum wandert ein Schatten auch durch die Spiegelung.
   Fugen, Lidstrich, Iris und Kabelgeflecht rechnet der Shader aus Abständen: scharf in jeder Größe.
   Farben kommen als fertige Anzeigewerte heraus (wie in scene.js), mit einer Filmkurve (AgX). */
import * as THREE from './three.module.min.js';

/* ---------- Lampen: dieselben wie in roboter/bau/licht.py. Ort, Ziel, Breite, Höhe, Watt, Gruppe ---------- */
const LAMPEN = [
  { o: [-1.95, 1.75, 1.05], z: [0, 0.70, 0], b: 0.9, h: 0.9, w: 72, g: 0 },
  { o: [1.25, 1.35, -1.25], z: [0, 0.70, 0], b: 0.35, h: 0.9, w: 130, g: 1 },
  { o: [-1.3, 0.75, -1.25], z: [0, 0.62, 0], b: 0.8, h: 1.6, w: 40, g: 2 },
  { o: [1.9, 0.9, 1.6], z: [0, 0.65, 0], b: 1.6, h: 1.6, w: 4, g: 3 },
  { o: [0.1, 2.2, -0.2], z: [0, 0.8, 0], b: 1.6, h: 0.35, w: 12, g: 3 }
];
export const GRUPPEN = [[1.00, 0.975, 0.94], [1.00, 0.93, 0.84], [0.35, 0.60, 1.00], [0.84, 0.91, 1.00]];   // Farbe je Gruppe
export const HIMMEL = [0.025, 0.041, 0.075];   // der dunkle Himmel ringsum (Bestrahlung)
const MITTE = [0, 0.74, 0.05], RAUM = 2.1;   // von hier aus ist das Spiegelbild gezeichnet; so weit stehen die Lampen weg
const minus = (a, b) => a.map((x, i) => x - b[i]), lang = a => Math.hypot(...a), norm = a => { const l = lang(a); return a.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
for (const l of LAMPEN) { l.d = norm(minus(l.z, l.o)); l.u = norm(kreuz(l.d, Math.abs(l.d[1]) < 0.95 ? [0, 1, 0] : [0, 0, -1])); l.v = kreuz(l.u, l.d); l.L = l.w / (Math.PI * l.b * l.h); }
const z4 = x => x.toFixed(5), vek = a => `vec3(${a.map(z4).join()})`;

/* Spiegelbild: je Stufe die Lampen als weiche Rechtecke, Weichzeichnung = 1,25 Bildpunkte dieser Stufe */
function spiegelbild(renderer, kante) {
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
        g.w+=mix(.008,.050,smoothstep(-.7,1.,r.y));   // der dunkle Raum ringsum
        aus=g; }` }));
  quad.frustumCulled = false; const sz = new THREE.Scene(), cam = new THREE.Camera(); sz.add(quad); const vorher = renderer.getRenderTarget();
  for (let l = 0; l < stufen; l++) {
    const n = kante >> l; U.s.value = Math.PI / 2 / n * 1.25; rt.viewport.set(0, 0, n, n); rt.scissor.set(0, 0, n, n);
    for (let f = 0; f < 6; f++) { U.f.value = f; renderer.setRenderTarget(rt, f, l); renderer.render(sz, cam); }
  }
  renderer.setRenderTarget(vorher); quad.geometry.dispose(); quad.material.dispose(); rt.stufen = stufen - 3; rt.weich0 = Math.PI / 2 / kante * 1.25; return rt;
}

/* Feine Spuren: weiche Schlieren, Staub und winzige Wellen im Lack, damit nichts nach Computer aussieht. Kachelt ohne Naht. */
async function spuren(pause) {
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
export async function studio(renderer, kante = 256, pause = () => {}) {
  const t = await spuren(pause), rt = spiegelbild(renderer, kante);
  return { werte: { uEnv: { value: rt.texture }, uStufe: { value: new THREE.Vector3(rt.weich0, rt.stufen - 1, kante / (Math.PI / 2)) }, uSpur: { value: t } }, dispose() { rt.dispose(); t.dispose(); } };
}

/* ---------- Shader ---------- */
const PUNKT = `
  in vec4 aP, aE, aL0, aL1, aL2, aB; in vec2 aN, aG;
  uniform vec3 uLo, uG; uniform mat4 uKn[KNOCHEN]; uniform float uHellK[KNOCHEN];
  uniform vec4 uKopfDreh; uniform vec3 uKopfPunkt; uniform float uLid, uFuss; uniform vec3 uFall;
  uniform vec3 uGr[4]; uniform vec3 uUmg; uniform vec4 uBlitz; uniform vec4 uKaA[KAPSELN]; uniform vec3 uKaB[KAPSELN]; uniform int uKaN;
  uniform vec2 uHalt[2]; uniform vec2 uRueck; uniform vec2 uGriff;
  out vec3 vP, vW, vN, vL, vT; out vec4 vF; out vec2 vG; out vec4 vE; flat out ivec2 vM;
  const vec4 LP[5]=vec4[5](${LAMPEN.map(l => `vec4(${l.o.map(z4).join()},${z4(Math.sqrt(l.b * l.h) * 0.52)})`).join()});   // Ort, halbe Größe
  const vec4 LD[5]=vec4[5](${LAMPEN.map(l => `vec4(${l.d.map(z4).join()},${z4(l.L * l.b * l.h)})`).join()});                 // Richtung, Stärke
  vec3 qd(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
  float S(float t){ t=clamp(t,0.,1.); return t*t*(3.-2.*t); }
  // Licht einer Lampe ohne Hindernisse; r = Richtung zu ihr, a = halber Winkel, unter dem sie zu sehen ist
  float lampe(int i, vec3 P, vec3 N, out vec3 r, out float a){ r=LP[i].xyz-P; float d=length(r); r/=d; a=LP[i].w/d; float c=dot(N,r); c=c>a?c:c<-a?0.:(c+a)*(c+a)/(4.*a); return c*max(-dot(r,LD[i].xyz),0.)*LD[i].w/(d*d); }
  // Anteil der Lampe, den eine Kapsel (Strecke A-B, Radius A.w) verdeckt
  float deckt(vec3 P, vec3 r, float a, vec4 A, vec3 B){
    vec3 ba=B-A.xyz, oa=A.xyz-P; float bb=dot(ba,ba), bd=dot(ba,r), bo=dot(ba,oa), od=dot(r,oa), n=bb-bd*bd, s=n>1e-7?clamp((bd*od-bo)/n,0.,1.):0., t=od+s*bd;
    if(t<.02) return 0.; float b=length(oa+s*ba-t*r)/t, k=A.w/t; return (S(.5+.5*(b+k)/a)-S(.5+.5*(b-k)/a))*S(t*14.);
  }
  // wie sehr eine Kapsel den Punkt von der Umgebung abschirmt (weicher Kontaktschatten)
  float schirmt(vec3 P, vec3 N, vec4 A, vec3 B){ vec3 ba=B-A.xyz, oa=A.xyz-P; vec3 q=oa+clamp(-dot(ba,oa)/max(dot(ba,ba),1e-7),0.,1.)*ba; float l=length(q); return clamp(dot(N,q)/l*.6+.4,0.,1.)*min(1.,A.w*A.w/(l*l)); }
  void main(){
    int mk=int(aE.y+.5), m=mk&7, k=mk>>3; vec3 p=uLo+aP.xyz*uG, n=vec3(aN,1.-abs(aN.x)-abs(aN.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; n=normalize(n);
    vP=p; vG=vec2(0.); vec3 tg=vec3(0.); if(m==3) vG=aG/64.; else if(aG.x+aG.y>0.){ vec2 e=(aG-32768.)/32767.; tg=vec3(e,1.-abs(e.x)-abs(e.y)); t=max(-tg.z,0.); tg.x+=tg.x>=0.?-t:t; tg.y+=tg.y>=0.?-t:t; }
    float hell=uHellK[k]; mat4 M=uKn[k]; vec3 r; float a, u;
    #ifdef KOERPER
    if(k==2&&m==0){ p.yz+=(aG/65535.-.5)*LIDMASS*uLid; tg=vec3(0.); }          // Lidschlag
    if(k==1){ float w=smoothstep(.655,.748,p.y); vec4 q=normalize(vec4(uKopfDreh.xyz*w,mix(1.,uKopfDreh.w,w)));
      p=uKopfPunkt+qd(q,p-uKopfPunkt); n=qd(q,n); hell=mix(uHellK[0],uHellK[2],smoothstep(.65,.76,vP.y)); }   // der Hals dreht anteilig mit
    vec4 w=M*vec4(p,1.); vec3 N=normalize(mat3(M)*n), P=w.xyz;
    vec2 h=uHalt[k==0?0:k==1?0:1]; vec4 V=vec4(1.); vec4 E=vec4(0.); float ao=aE.w/255.;
    if(k<3){ V.x=S(4.*(aL0.x+aL0.y*h.x+aL0.z*h.y)); V.y=S(4.*(aL1.x+aL1.y*h.x+aL1.z*h.y)); V.z=S(4.*(aL2.x+aL2.y*h.x+aL2.z*h.y)); V.w=max(aL0.w,0.); }
    float vt=k<3?max(aL1.w,0.):.4, schirm=0.;
    E.x=lampe(0,P,N,r,a); { float o=1.; for(int i=0;i<uKaN;i++){ o*=1.-deckt(P,r,a,uKaA[i],uKaB[i]); schirm=max(schirm,schirmt(P,N,uKaA[i],uKaB[i])); } V.x*=o; }
    E.y=lampe(1,P,N,r,a); E.z=lampe(2,P,N,r,a); E.w=lampe(3,P,N,r,a); E*=V; E.w+=lampe(4,P,N,r,a)*vt;
    ao*=1.-.85*schirm; vec2 b=k<3?vec2(h.x<0.?mix(aB.y,aB.x,min(-h.x*1.52,1.)):mix(aB.y,aB.z,min(h.x*1.52,1.)),aB.w):vec2(.1); b*=b*uRueck*(1.-.7*schirm); E.x+=b.x;
    vL=uGr[0]*E.x+uGr[1]*E.y+uGr[2]*E.z+uGr[3]*E.w+(uGr[1]*.34+uGr[2]*.26+uGr[3]*.40)*b.y+uUmg*ao;
    #else
    if(aE.z>.5){ float g=aE.z/255.; vec3 p2=k==0?p-vec3(0.,ARM1,0.):p-vec3(0.,ARM2,0.), n2=n; if(k==0){ p2.yz=vec2(BIEGC*p2.y+BIEGS*p2.z,BIEGC*p2.z-BIEGS*p2.y); n2.yz=vec2(BIEGC*n.y+BIEGS*n.z,BIEGC*n.z-BIEGS*n.y); }   // Schläuche hängen an zwei Knochen
      vec4 q=mix(M*vec4(p,1.),uKn[k+1]*vec4(p2,1.),g); n=transpose(mat3(M))*mix(mat3(M)*n,mat3(uKn[k+1])*n2,g); p=(transpose(mat3(M))*(q.xyz-M[3].xyz)); }
    vec4 w=M*vec4(p,1.); vec3 N=normalize(mat3(M)*n), P=w.xyz; float griff=k>2?uGriff.x:uGriff.y;
    vec4 f=mix(aL0,aL1,griff)*4.; f.yzw=mat3(M)*f.yzw; float ao=mix(aE.x,aE.w,griff)/255.; vec4 V, E; vec4 o=vec4(1.); float schirm=0.;
    E.x=lampe(0,P,N,r,a); V.x=S(f.x+dot(f.yzw,r)); if(k>1) for(int i=0;i<uKaN;i++) o.x*=1.-deckt(P,r,a,uKaA[i],uKaB[i]);
    E.y=lampe(1,P,N,r,a); V.y=S(f.x+dot(f.yzw,r)); if(k>1) for(int i=0;i<uKaN;i++) o.y*=1.-deckt(P,r,a,uKaA[i],uKaB[i]);
    E.z=lampe(2,P,N,r,a); V.z=S(f.x+dot(f.yzw,r)); if(k>1) for(int i=0;i<uKaN;i++){ o.z*=1.-deckt(P,r,a,uKaA[i],uKaB[i]); schirm=max(schirm,schirmt(P,N,uKaA[i],uKaB[i])); }
    E.w=lampe(3,P,N,r,a); V.w=S(f.x+dot(f.yzw,r)); V*=o; ao*=1.-.7*schirm; E*=V; E.w+=lampe(4,P,N,r,a)*S(f.x+dot(f.yzw,r));
    float zu=(1.-ao); vec3 grund=uGr[0]*.62*o.x+uGr[1]*.10+uGr[2]*.10+uGr[3]*.16;   // Licht von den Nachbarteilen: je enger, desto mehr weiße Flächen ringsum
    vL=uGr[0]*E.x+uGr[1]*E.y+uGr[2]*E.z+uGr[3]*E.w+grund*zu*ao*1.15+uUmg*ao;
    #endif
    if(uBlitz.w>0.){ vec3 d=uBlitz.xyz-P; float l=dot(d,d)+.004; vL+=vec3(.86,.93,1.)*max(dot(N,d)/sqrt(l)*.8+.2,0.)*uBlitz.w/l*ao; }   // der Schlag auf die Scheibe wirft kurz Licht zurück
    vW=P; vN=N; vT=m==5?transpose(mat3(M))*(cameraPosition-P):mat3(M)*tg; vM=ivec2(m,k); vF=V;
    hell*=mix(1.,smoothstep(.20,.46,P.y),uFuss);                               // nach unten verschwindet der Rumpf im Dunkeln
    hell*=mix(uFall.z,1.,smoothstep(uFall.x,uFall.y,P.y));                     // hinter den Texten fällt das Licht von den Schultern nach unten ab
    vE=vec4(ao,aP.w,hell,aE.z/255.);
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;

const LICHT = `
  precision highp float; precision highp int; precision highp samplerCube;
  in vec3 vP, vW, vN, vL, vT; in vec4 vF; in vec2 vG; in vec4 vE; flat in ivec2 vM; out vec4 aus;
  uniform samplerCube uEnv; uniform sampler2D uSpur; uniform vec3 uStufe, uGr[4]; uniform float uHell, uAugen, uLid; uniform vec3 uHoch;
  // Filmkurve AgX (nach Troy Sobotka, Näherung von Benjamin Wrensch) mit etwas mehr Kontrast; Ergebnis sind Anzeigewerte
  vec3 film(vec3 c){
    c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;
    c=clamp((log2(max(c,1e-7))+12.47393)/16.5,0.,1.); vec3 x=c*c, y=x*x; c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;
    c=pow(max(c,0.),vec3(KONTRAST)); float l=dot(c,vec3(.2126,.7152,.0722)); c=l+(c-l)*SATT;
    return clamp(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c,0.,1.);
  }
  float korn(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; }
  // Spiegelung: die Lampen stehen im Raum, nicht im Unendlichen (Kugel um die Mitte); so weich wie die Fläche rau ist oder das Pixel breit
  vec4 spiegel(vec3 R, float rau){
    vec3 o=vW-${vek(MITTE)}; float b=dot(o,R), c=dot(o,o)-${z4(RAUM * RAUM)}; vec3 d=o+R*(-b+sqrt(max(b*b-c,0.)));
    float w=max(2.2*rau*rau,max(length(dFdx(R)),length(dFdy(R)))*.8); return textureLod(uEnv,d,clamp(log2(w/uStufe.x),0.,uStufe.y));
  }
  vec3 mische(vec4 g){ return uGr[0]*g.x+uGr[1]*g.y+uGr[2]*g.z+uGr[3]*g.w; }`;

const FUGE = `
  vec3 gN, gpx, gpy, gr1, gr2; float gdet, gDunkel, gSicht;
  void vorbereiten(){ vec3 sx=dFdx(vW), sy=dFdy(vW); gpx=dFdx(vP); gpy=dFdy(vP); gr1=cross(sy,gN); gr2=cross(gN,sx); gdet=dot(sx,gr1); gdet=abs(gdet)<1e-14?1e-14:gdet; gDunkel=0.; gSicht=smoothstep(.03,.20,dot(gN,normalize(cameraPosition-vW))); }   // gSicht: ganz streifend gesehen läuft eine Fuge aus, sonst flimmert sie am Umriss
  // Fuge zwischen zwei Platten: f = Abstand zur Linie, g = seine Ableitung im Modell, b = halbe Breite, rund = Kantenradius (Meter)
  void fuge(float f, vec3 g, float b, float rund, float maske){
    vec2 s=vec2(dot(g,gpx),dot(g,gpy)); vec3 gr=(gr1*s.x+gr2*s.y)/gdet; float gl=max(length(gr),1e-4), d=f/gl, px=max(length(s)/gl,1e-6), ad=abs(d); maske*=gSicht;
    gDunkel=max(gDunkel,maske*min(1.,b*2.2/px)*(1.-smoothstep(max(b-px*.7,0.),b+px*.7,ad)));
    float t=clamp(1.-(ad-b)/rund,0.,1.); gN-=gr/gl*clamp(d/(b+px*.75),-1.,1.)*t*t*.85*maske*min(1.,rund/px);   // weicher Übergang in der Mitte: Ein Pixel, das beide Kanten bedeckt, kippt gar nicht
  }
  // Rand einer Platte: d = Abstand (innen negativ), g = Ableitung; außerhalb ist es dunkel, die Kante ist gerundet
  void platte(float d, vec3 g, float rund){
    vec2 s=vec2(dot(g,gpx),dot(g,gpy)); vec3 gr=(gr1*s.x+gr2*s.y)/gdet; float gl=max(length(gr),1e-4), px=max(length(s)/gl,1e-6); d/=gl;
    gDunkel=max(gDunkel,smoothstep(-px*.7,px*.7,d)); float t=clamp(1.+d/rund,0.,1.); gN+=gr/gl*t*t*.85*min(1.,rund/px);
  }
  // Ecke aus zwei Kanten, mit Radius r gerundet
  float ecke(float a, float b, float r, out vec2 w){ vec2 q=vec2(a+r,b+r); if(q.x>0.&&q.y>0.){ float l=length(q); w=q/l; return l-r; } w=q.x>q.y?vec2(1.,0.):vec2(0.,1.); return max(a,b); }`;

const VOLL = `
  void main(){
    int m=vM.x, k=vM.y; float ao=vE.x, enge=vE.y*vE.y; vec3 V=normalize(cameraPosition-vW); gN=normalize(vN); vec3 N0=gN; vorbereiten();
    vec2 fw=fwidth(vG); float pix=max(length(gpx),length(gpy));
    // Grundwerte: Farbe, Rückstrahlung senkrecht, Rauheit, Klarlack darüber (Anteil, Rauheit)
    vec3 farbe=vec3(.74,.745,.75), f0=vec3(.04), glut=vec3(0.), L=vL; float rau=.38, lack=1., lrau=.085, gebuerstet=0.;
    #ifdef KOERPER
    float x=abs(vP.x), sx=sign(vP.x), y=vP.y, z=vP.z;
    if(k==0&&m==0&&vE.w>.5){                                                    // Kragen: kleines Mittelteil, links und rechts eine Platte
      float l=x-(.0372+.17*(y-.595)), u=.5958+clamp((x-.030)/.016,0.,1.5)*.0026-y; vec3 gl=vec3(sx,-.17,0.); vec2 w1, w2;
      float d1=ecke(l+.0014,u,.0060,w1), d2=ecke(.0014-l,u,.0070,w2);
      if(d1<d2) platte(d1,gl*w1.x-vec3(0.,1.,0.)*w1.y,.0030); else platte(d2,-gl*w2.x-vec3(0.,1.,0.)*w2.y,.0030);
    } else if(k==0&&m==0) fuge(x,vec3(sx,0.,0.),.00022,.0015,.62);              // feine Mittelnaht
    if(k==2&&m==0){                                                             // Kopf
      float u=clamp((z-.047)/.075,.001,1.), wu=sqrt(u);                         // Fuge vom Ohr über den Kiefer zum Kinn
      fuge(y-.016+.044*wu*(1.5-.5*u),vec3(0.,1.,.44*(1.-u)/wu),.00030,.0013,smoothstep(.0505,.0565,z)*.8);
      float fl=1.-clamp(dot(gN,V),0.,1.); lrau=.12+.16*fl*fl;                   // zum Rand hin weicher, sonst zeichnet das Streiflicht jede kleine Welle nach
      farbe=mix(farbe,vec3(.56,.545,.585),vE.w*.60); lack=mix(1.,.6,vE.w);      // Lippen: nur ein Hauch dunkler
      // dunkler Lidstrich am Oberlid, nach außen kräftiger und über den Augenwinkel hinaus
      float t=(x-LIDX.x)*LIDX.y, bogen=((((LIDA.w*t+LIDA.z)*t+LIDA.y)*t+LIDA.x)*t+LIDB.x), d=y-bogen, dick=mix(mix(.0009,.0031,smoothstep(LIDB.y,mix(LIDB.y,LIDB.z,.80),x))*(1.-.80*smoothstep(mix(LIDB.y,LIDB.z,.92),LIDB.w,x)),.0009,uLid);   // beim Lidschlag dehnt sich das Lid, der Strich bleibt schmal
      float strich=smoothstep(-.0016-pix,-.0016+pix,d)*(1.-smoothstep(dick-pix*.8,dick+pix*.8,d))*smoothstep(LIDB.y-.0006,LIDB.y+.0012,x)*(1.-smoothstep(LIDB.w-.0004-pix,LIDB.w+pix,x))*step(.09,z);
      farbe=mix(farbe,vec3(.010,.011,.014),strich); lack*=1.-.85*strich;
    }
    if(m==5){                                                                   // Auge: Lederhaut, gewölbte Hornhaut, dahinter die Iris (silberblau, mit Fasern) und eine Pupille wie ein kleines Objektiv
      const float I=.41, SI=.3986; vec3 q=normalize(vP), S=normalize(vT); float R=length(vP), a=acos(clamp(q.z,-1.,1.)), p=pix/(R*SI)+.012;
      vec3 d=refract(-S,q,.75); vec2 u=(vP.xy+d.xy*((R*.84-vP.z)/min(d.z,-.08)))/(R*SI); float r=length(u), w=atan(u.y,u.x), fern=1.-smoothstep(.10,.45,p*3.);   // der Blick bricht sich an der Hornhaut: Die Iris liegt wirklich dahinter
      float f=.5+.5*sin(w*41.+2.6*sin(w*7.)+3.*r), g=.5+.5*sin(w*97.+2.*sin(w*13.)-5.*r), faser=mix(.5,f*.6+g*.4,fern*smoothstep(.30,.42,r));
      vec3 ir=mix(vec3(.38,.50,.58),vec3(.13,.24,.34),smoothstep(.36,.95,r)); ir*=.55+.95*faser; ir+=vec3(.16,.17,.16)*(1.-smoothstep(.34,.52,r))*(.5+faser);
      ir*=1.-.93*smoothstep(.76,1.02,r); float pup=1.-smoothstep(.33-p,.33+p,r); ir=mix(ir,vec3(.004,.005,.007),pup);
      float iris=1.-smoothstep(I-p*.5,I+p*.5+.012,a);
      float lid=1.-.82*smoothstep(-.20,.22,dot(gN,uHoch)); L*=lid;
      farbe=mix(vec3(.60,.61,.63)*(1.-.45*smoothstep(.55,1.05,a)),ir,iris); rau=.35; lrau=.035; f0=vec3(.02);
      float ring=exp(-pow((r-.345)/(.030+p),2.))+.35*exp(-pow((r-.17)/(.028+p),2.)); glut=(ir*.30*(1.-pup)+vec3(.42,.66,.86)*ring*.26)*iris*lid*uAugen; farbe*=mix(1.,mix(.45,1.,uAugen),iris);
      float b=a/I; vec3 g3=-.34*b*(1.-smoothstep(.72,1.06,b))/max(sin(a),.001)*vec3(q.xy*q.z,q.z*q.z-1.); vec2 s2=vec2(dot(g3,gpx),dot(g3,gpy)); gN-=(gr1*s2.x+gr2*s2.y)/gdet;   // die Hornhaut wölbt sich vor und läuft weich ins Weiße aus
    }
    #else
    if(m==0){
      if(k==2){ float o=smoothstep(.0705,.0712,vP.y)*smoothstep(ARM2-.0554,ARM2-.0562,vP.y); fuge(vP.z-.0030,vec3(0.,0.,1.),.00024,.0011,o);          // Unterarm: Längsnaht links und rechts, Ringfugen oben und unten
        fuge(vP.y-.0705,vec3(0.,1.,0.),.00050,.0012,1.); fuge(vP.y-ARM2+.0555,vec3(0.,1.,0.),.00050,.0012,1.); }
      if(k==3&&vP.z<0.){ float u=vP.x+.0040-.06*(vP.y-.05); fuge(abs(u)-.0135,vec3(sign(u),-.06*sign(u),0.),.00030,.0010,smoothstep(.024,.027,vP.y)); }   // Handrücken: drei Platten
      if(k>2&&vP.z>0.){                                                         // Griffflächen aus Gummi an Fingern und Handballen: d = Abstand zum Rand (innen negativ), g = Ableitung
        float d=1.; vec3 g=vec3(0.); vec2 w;
        if(k>3){ int i=k-4; vec4 q=PAD[i]; float e=1.;
          if(i%3==2){ vec2 l=SPITZ[i/3]; float t=clamp((vP.y-l.x)/l.y,0.,1.); e=1./max((1.-.07*t)*sqrt(max(1.-pow(max(t-.3,0.)/.7,2.6),.02)),.2); }   // an der Fingerkuppe folgt der Rand dem Umriss
          d=ecke(abs(vP.x)*e-q.y,abs(vP.y-q.x)-q.z,q.w,w); g=vec3(w.x*sign(vP.x)*e,w.y*sign(vP.y-q.x),0.);
        } else {
          for(int i=0;i<5;i++){ vec4 h=HP[i], f=HQ[i]; vec2 u=vP.xy-h.xy; u=vec2(f.z*u.x+f.y*u.y,f.z*u.y-f.y*u.x); float b=ecke(abs(u.x)-h.z*(1.-f.w*clamp(-u.y/h.w,0.,1.)),abs(u.y)-h.w,f.x,w); if(b<d){ d=b; vec2 a=w*sign(u); g=vec3(f.z*a.x-f.y*a.y,f.y*a.x+f.z*a.y,0.); } }
          vec2 u=vP.xy-HMITTE; float l=length(u); fuge(l-.0151,vec3(u/l,0.),.00032,.0010,1.);   // Fuge um die Kamera in der Handfläche
        }
        float px=length(vec2(dot(g,gpx),dot(g,gpy))), in_=1.-clamp(d/max(px,1e-6)+.5,0.,1.);
        if(in_>0.){ farbe=mix(farbe,vec3(.021,.022,.024),in_); rau=mix(rau,.56,in_); lack*=1.-in_; if(k>3){ float s=(k-4)%3==2?.0021:.0026; fuge((fract(vP.y/s)-.5)*s,vec3(0.,1.,0.),.00022,.00060,smoothstep(.0004,.0011,-d)); } }
        fuge(d,g,.00034,.0010,1.);
      }
    }
    #endif
    if(m==1){ farbe=vec3(.018,.019,.022); rau=.34; lack=.55; lrau=.16; }        // schwarzer Kunststoff
    else if(m==2){ farbe=vec3(0.); f0=vec3(.165,.170,.185); rau=.30; lack=0.; gebuerstet=.62; }   // dunkles Metall
    else if(m==6){ farbe=vec3(0.); f0=vec3(.58,.585,.60); rau=.22; lack=0.; gebuerstet=.55; }     // Stahl
    else if(m==3){                                                              // Gummi, Geflecht der Kabel
      farbe=vec3(.021,.022,.024); rau=.56; lack=0.; f0=vec3(.035);
      if(vG.x+vG.y>0.){                                                         // zwei Lagen Bänder, je zwei drüber und zwei drunter
        float da=1.-smoothstep(.22,.60,max(fw.x,fw.y)), a=vG.x+vG.y, b=vG.x-vG.y; bool oben=mod(floor(a)+floor(b),4.)<1.5; float f=oben?fract(a):fract(b), g=oben?b:a;
        float s=1.-pow(abs(f*2.-1.),2.5); s*=.86+.14*sin(f*25.1)*(1.-smoothstep(.04,.12,max(fw.x,fw.y))); s*=.74+.26*cos((fract(g*.5)-.5)*3.1416)*(oben?1.:.86);
        farbe*=mix(1.,.30+1.45*s,da); f0*=mix(1.,.25+1.35*s,da); rau=.46;
      }
    }
    else if(m==4){ farbe=vec3(.42,.010,.015); rau=.35; lack=.6; lrau=.14; }      // rote Leitung
    else if(m==7){ farbe=vec3(.005,.006,.007); rau=.2; lack=1.; lrau=.06; }      // schwarzes Glas
    if(m!=5&&m!=3){                                                             // Gebrauchsspuren: der Lack ist nicht ganz eben, hier und da ein Wischer, etwas Staub. Von drei Seiten aufgelegt
      vec3 w=abs(cross(gpx,gpy)); w=w*w; w*=w; w/=w.x+w.y+w.z+1e-30; vec3 q=vP*SPUR; vec4 s=vec4(0.); vec3 G=vec3(0.);
      if(w.x>.02){ vec4 t=texture(uSpur,q.zy); s+=t*w.x; G.zy+=(t.rg-.502)*w.x; } if(w.y>.02){ vec4 t=texture(uSpur,q.xz+.37); s+=t*w.y; G.xz+=(t.rg-.502)*w.y; } if(w.z>.02){ vec4 t=texture(uSpur,q.xy+.71); s+=t*w.z; G.xy+=(t.rg-.502)*w.z; }
      vec2 e=vec2(dot(G,gpx),dot(G,gpy)); gN-=(gr1*e.x+gr2*e.y)/gdet*(m==0?.022:.040);
      float wolke=smoothstep(.46,.72,s.b); lrau+=.075*wolke+.10*s.a; rau+=.05*wolke+.12*s.a; lack*=1.-.22*s.a; farbe=mix(farbe,vec3(.36,.355,.34),s.a*(m==0?.05:.10));
    }
    gN=normalize(gN); { float w=dot(gN,V); if(w<0.) gN=normalize(gN-V*w*1.01); }
    float nv=clamp(max(dot(gN,V),.7*fwidth(dot(N0,V))),1e-3,1.), dk=1.-.93*gDunkel;   // am Umriss nur so streifend, wie ein Pixel breit ist, sonst blitzen dort einzelne Punkte
    farbe*=dk; L*=dk;
    float glanz=0.; vec4 frei=vF*mix(.35,1.,smoothstep(0.,.55,enge)); frei.w*=ao; vec3 R=reflect(-V,gN), um=L*.16*(1.-ao);   // um: wo die Spiegelung verdeckt ist, spiegelt sich das beleuchtete Nachbarteil
    vec3 Rb=R; if(gebuerstet>0.){ float tl=length(vT); if(tl>.2){ vec3 T=vT/tl, an=normalize(cross(cross(T,V),T)); an*=sign(dot(an,gN)); Rb=reflect(-V,normalize(mix(gN,an,gebuerstet*.5))); } }   // gedrehtes Metall zieht den Glanz quer zu den Rillen
    if(m==5){                                                                   // Augenlicht: ein kleines Fenster links oben neben der Pupille, damit der Blick lebt. Es wandert mit dem Blick nur halb so weit wie die Iris, wie im echten Auge
      vec3 q=normalize(vP), S=normalize(vT); vec2 u=q.xy/max(q.z,.2)*1.83-vec2(-.155,.085)-.35*S.xy, w=fwidth(u)*.7+.012, t=1.-smoothstep(vec2(.062,.082)-w,vec2(.062,.082)+w,abs(u)); glanz=t.x*t.y*step(.2,q.z)*uGr[0].g;
    }
    float gl=pow(1.-nv,5.); vec3 F=f0+(max(vec3(1.-rau),f0)-f0)*gl; float FL=lack*(.04+.96*gl);
    vec3 c=farbe*L*.3183*(1.-FL)*(1.-F*.5)+(mische(spiegel(Rb,rau)*frei)+um)*F*(1.-FL)*dk;
    if(lack>0.) c+=(mische(spiegel(R,lrau)*frei)+um)*FL*dk;
    c=film((c+glanz*AUGENLICHT)*vE.z*uHell*BELICHTUNG)+glut*pow(vE.z,.4545);
    aus=vec4(c+korn()/255.,1.);
  }`;

/* U: gemeinsame Werte (Licht, Augen …), N: Werte dieses Netzes (Knochen, Helligkeit je Knochen, Fuß …) */
export function stoff(art, U, N, knochen, info) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...N }, vertexShader: PUNKT, fragmentShader: LICHT + FUGE + VOLL });
  const z = a => a.map(x => x.toFixed(6)).join(), feld4 = l => `vec4[${l.length}](${l.map(a => `vec4(${z(a)})`).join()})`, L = info.knoten._, d = m.defines = { KNOCHEN: knochen, KAPSELN: 6, LIDMASS: info.lid.toFixed(4), SPUR: '7.7', KONTRAST: '1.18', SATT: '1.10', BELICHTUNG: '1.0', AUGENLICHT: '1.6' };
  if (art === 'koerper') Object.assign(d, { KOERPER: 1, LIDX: `vec2(${z(L.lidx)})`, LIDA: `vec4(${z(L.lida)})`, LIDB: `vec4(${z(L.lidb)})` });
  else Object.assign(d, { ARM1: info.knoten.oberarm.l.toFixed(6), ARM2: info.knoten.unterarm.l.toFixed(6), BIEGC: Math.cos(L.bieg).toFixed(6), BIEGS: Math.sin(L.bieg).toFixed(6), HMITTE: `vec2(${z(L.handmitte.slice(0, 2))})`,
    PAD: feld4(L.pad), SPITZ: `vec2[5](${L.spitz.map(a => `vec2(${z(a)})`).join()})`, HP: feld4(L.polster.map(a => a.slice(0, 4))), HQ: feld4(L.polster.map(a => [a[4], Math.sin(a[5]), Math.cos(a[5]), a[6]])) });
  return m;
}
