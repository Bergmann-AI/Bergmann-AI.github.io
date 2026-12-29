/* Material und Licht des Roboters (Wunsch des Inhabers, 29.12.2026): weißer Klavierlack, schwarze Gelenke und Kabel, dazu
   blaue Röntgen-Teile, durch deren Gitter man die Mechanik sieht.

   Ein eigener schlanker Shader statt des großen Standardmaterials: Streulicht aus neun Zahlen (Kugelfunktionen), Spiegelung
   aus einer kleinen Würfelkarte, keine Einzellichter. Je Bildpunkt fällt damit nur ein Texturzugriff an. Alle Teile eines
   Netzes zeichnet ein einziger Aufruf; welcher Knochen einen Punkt bewegt und welches Material er hat, steht im Netz.
   Fugen, Lidstrich, Iris, Kabelgeflecht und Gitter rechnet der Shader aus Abständen, darum sind sie in jeder Größe scharf.
   Farben kommen als fertige Anzeigewerte heraus (wie in scene.js), Deckkraft vormultipliziert. */
import * as THREE from './three.module.min.js';

/* ---------- Studio: Lichtflächen als Richtungen. Die Kamera schaut nach -z, links im Bild ist -x ---------- */
const GRUND = [[0.026, 0.036, 0.062], [0.066, 0.080, 0.110], [0.20, 0.23, 0.28]];   // unten, Horizont, oben
const FLAECHEN = [   // Richtung, halbe Breite und Höhe (Tangens), Weiche, Farbe, Stärke im Spiegelbild, Anteil am Streulicht, Sprossen
  { d: [-0.66, 0.74, 0.70], b: 0.62, h: 0.42, w: 0.05, f: [1.00, 1.00, 1.00], k: 9.6, s: 1.00, p: [3, 2] },       // großes Hallenfenster vorn links oben
  { d: [0.86, 0.30, 0.62], b: 0.26, h: 0.62, w: 0.04, f: [0.92, 0.96, 1.00], k: 2.7, s: 0.22, p: [2, 4] },        // Fensterreihe rechts
  { d: [0.92, 0.38, -0.62], b: 0.30, h: 1.10, w: 0.10, f: [0.90, 0.95, 1.00], k: 11, s: 0.16, p: null },          // Morgenlicht hinter der Schulter
  { d: [-0.95, 0.10, -0.50], b: 0.26, h: 1.20, w: 0.12, f: [0.36, 0.64, 1.00], k: 7.0, s: 0.40, p: null },        // blaue Kante, das Licht der Erde
  { d: [0.10, 1.00, -0.12], b: 1.10, h: 0.20, w: 0.06, f: [0.96, 0.98, 1.00], k: 6.0, s: 0.60, p: [5, 1] }        // Lichtband oben
];
const norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
for (const l of FLAECHEN) { l.d = norm(l.d); l.u = norm(Math.abs(l.d[1]) > 0.95 ? kreuz([0, 0, -1], l.d) : kreuz([0, 1, 0], l.d)); l.v = kreuz(l.d, l.u); }
const stufe = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function strahlung(r) {   // für das Streulicht
  const t = stufe(-1, 0, r[1]), o = stufe(0, 1, r[1]), c = GRUND[0].map((x, i) => x + (GRUND[1][i] - x) * t + (GRUND[2][i] - GRUND[1][i]) * o);
  for (const l of FLAECHEN) {
    const z = punkt(r, l.d); if (z < 0.05) continue;
    const m = stufe(-l.w, l.w, l.b - Math.abs(punkt(r, l.u) / z)) * stufe(-l.w, l.w, l.h - Math.abs(punkt(r, l.v) / z)) * l.k * l.s;
    for (let i = 0; i < 3; i++) c[i] += l.f[i] * m;
  }
  return c;
}
/* Streulicht: die Strahlung über die Kugel in neun Zahlen gefaltet */
function streulicht() {
  const N = 28, L = Array.from({ length: 9 }, () => [0, 0, 0]); let summe = 0;
  for (let f = 0; f < 6; f++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const a = (i + 0.5) / N * 2 - 1, b = (j + 0.5) / N * 2 - 1, q = [[1, a, b], [-1, a, b], [a, 1, b], [a, -1, b], [a, b, 1], [a, b, -1]][f], l2 = a * a + b * b + 1, dw = 4 / (N * N * l2 * Math.sqrt(l2)), [x, y, z] = norm(q), c = strahlung([x, y, z]);
    const B = [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)]; summe += dw;
    for (let k = 0; k < 9; k++) for (let n = 0; n < 3; n++) L[k][n] += c[n] * B[k] * dw;
  }
  const A = [1, 2 / 3, 2 / 3, 2 / 3, 0.25, 0.25, 0.25, 0.25, 0.25], Y = [0.282095, 0.488603, 0.488603, 0.488603, 1.092548, 1.092548, 0.315392, 1.092548, 0.546274], s = 4 * Math.PI / summe;
  return L.map((c, k) => new THREE.Vector3(...c.map(x => x * A[k] * Y[k] * s)));
}
/* Spiegelbild: dieselben Flächen als Würfelkarte mit Verkleinerungsstufen (rauere Flächen lesen die kleineren) */
function spiegelbild(renderer, kante) {
  const z = x => x.toFixed(4), v = a => `vec3(${a.map(z).join()})`;
  const code = FLAECHEN.map(l => `{ float z=dot(r,${v(l.d)}); if(z>.05){ vec2 p=vec2(dot(r,${v(l.u)}),dot(r,${v(l.v)}))/z, q=vec2(${z(l.b)},${z(l.h)}), k=smoothstep(vec2(-${z(l.w)}),vec2(${z(l.w)}),q-abs(p));
    float s=1.; ${l.p ? `vec2 g=abs(fract((p/q*.5+.5)*vec2(${z(l.p[0])},${z(l.p[1])}))-.5)/vec2(${z(l.p[0])},${z(l.p[1])})*2.*q; vec2 e=.5/vec2(${z(l.p[0])},${z(l.p[1])})*2.*q-g; s=mix(.10,1.,smoothstep(.012,.030,min(e.x,e.y)));` : ''} c+=${v(l.f)}*${z(l.k)}*k.x*k.y*s; } }`).join('\n');
  const rt = new THREE.WebGLCubeRenderTarget(kante, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const m = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 r=normalize(d), c=mix(${v(GRUND[0])},${v(GRUND[1])},smoothstep(-1.,0.,r.y)); c+=(${v(GRUND[2])}-${v(GRUND[1])})*smoothstep(0.,1.,r.y);\n${code}\n gl_FragColor=vec4(c,1.); }` }));
  const s = new THREE.Scene(); s.add(m); const auto = renderer.autoClear; renderer.autoClear = true;
  new THREE.CubeCamera(0.1, 10, rt).update(renderer, s); renderer.autoClear = auto; m.geometry.dispose(); m.material.dispose();
  return rt;
}
export function studio(renderer, kante = 256) { const rt = spiegelbild(renderer, kante); return { textur: rt.texture, sh: streulicht(), dispose() { rt.dispose(); } }; }

/* ---------- Shader ---------- */
const PUNKT = `
  in vec2 aN; in vec4 aE; in vec2 aG;
  uniform vec3 uLo, uG; uniform mat4 uKn[KNOCHEN]; uniform float uHellK[KNOCHEN];
  uniform vec4 uKopfDreh; uniform vec3 uKopfPunkt; uniform float uLid, uFuss; uniform vec3 uFall;
  invariant gl_Position;
  out vec3 vP, vW, vN; out vec2 vG; out vec3 vE; flat out ivec2 vM;
  vec3 qd(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
  void main(){
    vec3 p=uLo+position*uG, n=vec3(aN,1.-abs(aN.x)-abs(aN.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; n=normalize(n);
    int k=int(aE.z+.5); vP=p; vG=aG/64.; float hell=uHellK[k];
    #ifdef KOERPER
    if(k==2) p.yz+=(aG/65535.-.5)*LIDMASS*uLid;                               // Lidschlag
    if(k==1){ float w=smoothstep(.655,.748,p.y); vec4 q=normalize(vec4(uKopfDreh.xyz*w,mix(1.,uKopfDreh.w,w))); vec3 h=vec3(uKopfPunkt.x,min(p.y,uKopfPunkt.y),uKopfPunkt.z);
      p=uKopfPunkt+qd(q,p-uKopfPunkt)+0.*h; n=qd(q,n); hell=mix(uHellK[0],uHellK[2],smoothstep(.65,.76,vP.y)); }   // der Hals dreht anteilig mit
    #else
    if(k==1) hell=mix(uHellK[0],uHellK[1],smoothstep(-.01,.16,p.y));          // vom Ellbogen zur Hand wird es heller
    #endif
    vec4 w=uKn[k]*vec4(p,1.); vW=w.xyz; vN=mat3(uKn[k])*n; vM=ivec2(int(aE.y+.5),k);
    hell*=mix(1.,smoothstep(.20,.46,w.y),uFuss);                               // nach unten verschwindet der Rumpf im Dunkeln
    hell*=mix(uFall.z,1.,smoothstep(uFall.x,uFall.y,w.y));                     // hinter den Texten fällt das Licht von den Schultern nach unten ab
    vE=vec3(aE.x/252.,aE.w/255.,hell);
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;

const LICHT = `
  precision highp float; precision highp int;
  in vec3 vP, vW, vN; in vec2 vG; in vec3 vE; flat in ivec2 vM; out vec4 aus;
  uniform samplerCube uEnv; uniform vec3 uSH[9]; uniform float uHell, uAugen, uGlut, uLid; uniform vec3 uHoch; uniform vec4 uHand[2];
  vec3 streu(vec3 n){ return max(uSH[0]+uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x+uSH[4]*(n.x*n.y)+uSH[5]*(n.y*n.z)+uSH[6]*(3.*n.z*n.z-1.)+uSH[7]*(n.x*n.z)+uSH[8]*(n.x*n.x-n.y*n.y),0.); }
  vec3 anzeige(vec3 c){ c=c/(1.+c*.55)*1.18; return pow(max(c,0.),vec3(1./2.2)); }   // weiche Schulter, dann Anzeigewerte
  float korn(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; }
  // Gitterlinien, eine Linie je ganzer Zahl; unter 3 Bildpunkten je Feld blenden sie aus statt zu flimmern
  float gitter(vec2 g, vec2 fw, float breit){ vec2 d=abs(fract(g+.5)-.5)/max(fw,1e-5), l=1.-smoothstep(breit-.6,breit+.6,d); l*=1.-smoothstep(.16,.42,fw); return max(l.x,l.y); }`;

/* Weiß, Schwarz, Kabel …; N kommt schon mit Fugen */
const STOFF = `
  vec3 beleuchte(vec3 N, vec3 V, vec3 farbe, float f0, float stumpf, float ao, float glanz){
    float nv=clamp(dot(N,V),0.,1.), f=f0+(1.-f0)*pow(1.-nv,5.)*(1.-stumpf*.12);
    vec3 sp=texture(uEnv,reflect(-V,N),stumpf).rgb*f*glanz;
    vec3 schatten=mix(vec3(.42,.52,.72)*ao,vec3(1.),ao);                       // in den Fugen wird das Weiß kühl, nicht schwarz
    return farbe*streu(N)*ao*schatten*(1.-f)+sp*mix(ao*ao,1.,.15);
  }`;

const FUGE = `
  vec3 gN, gpx, gpy, gr1, gr2; float gdet, gDunkel;
  void vorbereiten(){ vec3 sx=dFdx(vW), sy=dFdy(vW); gpx=dFdx(vP); gpy=dFdy(vP); gr1=cross(sy,gN); gr2=cross(gN,sx); gdet=dot(sx,gr1); gdet=abs(gdet)<1e-14?1e-14:gdet; gDunkel=0.; }
  // Fuge zwischen zwei Platten: f = Abstand zur Linie, g = seine Ableitung im Modell, b = halbe Breite, rund = Kantenradius (Meter)
  void fuge(float f, vec3 g, float b, float rund, float maske){
    vec2 s=vec2(dot(g,gpx),dot(g,gpy)); vec3 gr=(gr1*s.x+gr2*s.y)/gdet; float gl=max(length(gr),1e-4), d=f/gl, px=max(length(s)/gl,1e-6), ad=abs(d);
    gDunkel=max(gDunkel,maske*min(1.,b*2.2/px)*(1.-smoothstep(max(b-px*.7,0.),b+px*.7,ad)));
    float t=clamp(1.-(ad-b)/rund,0.,1.); gN-=gr/gl*sign(d)*t*t*.85*maske*min(1.,rund/px);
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
    int m=vM.x, k=vM.y; float ao=vE.x; vec3 V=normalize(cameraPosition-vW); gN=normalize(vN); vorbereiten();
    vec2 fw=fwidth(vG); float pix=max(length(gpx),length(gpy));
    float oa=clamp(ao*1.10,0.,1.); vec3 glut=vec3(0.), farbe=vec3(.80,.815,.845); float f0=.045, stumpf=.8, glanz=1.;
    #ifdef KOERPER
    float x=abs(vP.x), sx=sign(vP.x), y=vP.y, z=vP.z;
    if(k==0&&m==0&&vE.y>.5){                                                    // Kragen: kleines Mittelteil, links und rechts eine Platte
      float l=x-(.0372+.17*(y-.595)), u=.5958+clamp((x-.030)/.016,0.,1.5)*.0026-y; vec3 gl=vec3(sx,-.17,0.); vec2 w1, w2;
      float d1=ecke(l+.0014,u,.0060,w1), d2=ecke(.0014-l,u,.0070,w2);
      if(d1<d2) platte(d1,gl*w1.x-vec3(0.,1.,0.)*w1.y,.0030); else platte(d2,-gl*w2.x-vec3(0.,1.,0.)*w2.y,.0030);
    } else if(k==0&&m==0) fuge(x,vec3(sx,0.,0.),.00022,.0015,.62);              // feine Mittelnaht
    if(k==2&&m==0){                                                             // Kopf
      float u=clamp((z-.047)/.075,.001,1.), wu=sqrt(u);                         // Fuge vom Ohr über den Kiefer zum Kinn
      fuge(y-.016+.044*wu*(1.5-.5*u),vec3(0.,1.,.44*(1.-u)/wu),.00030,.0013,smoothstep(.0505,.0565,z)*.8);
      float fl=1.-clamp(dot(gN,V),0.,1.); stumpf=2.2+2.4*fl*fl;                 // zum Rand hin weicher, sonst zeichnet das Streiflicht jede kleine Welle nach
      farbe=mix(farbe,vec3(.60,.585,.625),vE.y*.60); glanz=mix(1.,.75,vE.y);    // Lippen: nur ein Hauch dunkler
      // dunkler Lidstrich am Oberlid, nach außen kräftiger und über den Augenwinkel hinaus
      float t=(x-LIDX.x)*LIDX.y, bogen=((((LIDA.w*t+LIDA.z)*t+LIDA.y)*t+LIDA.x)*t+LIDB.x), d=y-bogen, dick=mix(mix(.0014,.0046,smoothstep(LIDB.y,mix(LIDB.y,LIDB.z,.85),x)),.0010,uLid);   // beim Lidschlag dehnt sich das Lid, der Strich bleibt schmal
      float strich=smoothstep(-.0018-pix,-.0018+pix,d)*(1.-smoothstep(dick-pix*.8,dick+pix*.8,d))*smoothstep(LIDB.y-.0006,LIDB.y+.0012,x)*(1.-smoothstep(LIDB.w-.0004-pix,LIDB.w+pix,x))*step(.09,z);
      farbe=mix(farbe,vec3(.010,.011,.014),strich); glanz*=1.-.85*strich;
    }
    if(m==5){                                                                   // Auge: Lederhaut, silberblaue Iris mit dunklen Lamellen, helle Mitte
      vec3 q=normalize(vP); float a=acos(clamp(q.z,-1.,1.)), w=atan(q.y,q.x), p=pix/length(vP)*1.1+.004, I=.41;
      float iris=1.-smoothstep(I-p,I+p,a), r=clamp((a-.10)/(I-.10),0.,1.), faser=.86+.14*sin(w*61.+5.*sin(w*7.)+a*14.);
      float lam=abs(fract(w*7./6.2832+a*1.1)-.5)*2., dunkel=smoothstep(-.10,.10,(.20+.62*r)-lam)*smoothstep(.10,.17,a);   // Lamellen, außen breiter
      vec3 ir=mix(vec3(.62,.76,.86),vec3(.34,.52,.64),r)*faser; ir=mix(ir,vec3(.016,.030,.042),max(dunkel*.90,smoothstep(I-.085,I-.02,a)*.92));
      float lidschatten=1.-.70*smoothstep(-.12,.22,dot(gN,uHoch));
      farbe=mix(vec3(.70,.725,.765)*(1.-.30*smoothstep(.45,.95,a)),ir,iris)*lidschatten; oa=1.; f0=.05; stumpf=.6; glanz=1.35;
      float kern=1.-smoothstep(.055,.135,a);
      glut=(vec3(.86,.96,1.)*kern*1.00+ir*iris*.30*(1.-kern)+vec3(.06,.46,.62)*iris*smoothstep(.05,.24,q.y)*(1.-kern)*.62)*uAugen;
      farbe*=mix(.35,1.,uAugen);
    }
    #endif
    if(m==1){ farbe=vec3(.020,.022,.026); stumpf=2.6; glanz=.95; }
    else if(m==2){ farbe=vec3(.05); f0=.42; stumpf=3.; glanz=.8; }
    else if(m==3){                                                              // Gummi, Geflecht der Kabel
      farbe=vec3(.024,.025,.029); f0=.035; stumpf=3.6; glanz=.8;
      if(vG.x+vG.y>0.){                                                         // zwei Lagen Bänder, je zwei drüber und zwei drunter
        float da=1.-smoothstep(.22,.60,max(fw.x,fw.y)), a=vG.x+vG.y, b=vG.x-vG.y; bool oben=mod(floor(a)+floor(b),4.)<1.5; float f=oben?fract(a):fract(b), g=oben?b:a;
        float s=1.-pow(abs(f*2.-1.),2.5); s*=.86+.14*sin(f*25.1)*(1.-smoothstep(.04,.12,max(fw.x,fw.y))); s*=.74+.26*cos((fract(g*.5)-.5)*3.1416)*(oben?1.:.86);
        farbe*=mix(1.,.30+1.45*s,da); glanz*=mix(1.,.25+1.35*s,da);
      }
    }
    else if(m==4){ farbe=vec3(.36,.010,.016); stumpf=2.5; }
    else if(m==7){ farbe=vec3(.007,.008,.010); f0=.085; stumpf=1.1; glanz=1.3; }
    gN=normalize(gN); oa*=1.-.9*gDunkel; farbe*=1.-.93*gDunkel;
    #ifdef KOERPER
    for(int i=0;i<2;i++){ vec3 d=uHand[i].xyz-vW; float l=length(d); oa*=1.-.80*clamp(dot(gN,d)/l,0.,1.)*clamp(uHand[i].w*uHand[i].w/(l*l),0.,1.); }   // weicher Schatten der Hände
    #endif
    vec3 c;
    if(m==6){                                                                   // Mechanik im Inneren der Röntgen-Teile
      float nv=clamp(dot(gN,V),0.,1.), l=gitter(vG,fw,.55);
      c=anzeige(vec3(.012,.042,.105)*streu(gN)*oa+texture(uEnv,reflect(-V,gN),3.).rgb*.030)+vec3(.08,.30,.64)*pow(1.-nv,2.4)*.70+vec3(.14,.42,.80)*l*.40; c*=pow(vE.z,.4545);
    } else c=anzeige(beleuchte(gN,V,farbe,f0,stumpf,oa,glanz)*vE.z*uHell)+glut*pow(vE.z,.4545);
    aus=vec4(c+korn()/255.,1.);
  }`;

/* Röntgen-Teile. INNERES: alle Linien und Rückwände, addiert. HUELLE: die vorderste Fläche als blaues Glas; wo der
   Anteil gegen 0 geht, wird daraus wieder der weiße Lack (weicher Übergang am Unterarm und am Handgelenk). */
const ROENTGEN = `
  void main(){
    float x=vE.y, h=pow(vE.z,.4545)*uHell; vec2 fw=fwidth(vG); vec3 V=normalize(cameraPosition-vW), N=normalize(vN);
    #ifdef INNERES
    if(!gl_FrontFacing) N=-N;
    float nv=clamp(dot(N,V),0.,1.), l=gitter(vG,fw,.5); vec3 c=gl_FrontFacing?vec3(.05,.16,.32)*l:vec3(.10,.30,.58)*l*.85+vec3(.012,.055,.13)+vec3(.05,.18,.36)*pow(1.-nv,3.);
    aus=vec4(c*x*h*(vM.y==0?.72:1.),0.);
    #else
    float nv=clamp(dot(N,V),0.,1.), kante=pow(1.-nv,2.4), l=gitter(vG,fw,.62);
    float kugel=vM.y==0?1.:0.;                                                  // die Schulterkugel ist tiefer blau als Hand und Unterarm
    vec3 glas=mix(mix(vec3(.050,.215,.500),vec3(.016,.080,.225),kugel),vec3(.36,.70,1.),kante)*(.72+.42*min(dot(streu(N),vec3(.33)),1.4)); float deck=mix(mix(.46,.66,kugel),.90,kante);
    vec3 sp=anzeige(texture(uEnv,reflect(-V,N),1.).rgb*(.05+.95*pow(1.-nv,5.))*.9); sp*=sp*1.15;
    vec3 blau=glas*deck+vec3(.30,.62,.92)*l*mix(.62,.46,kugel)*(1.-kante*.6)+sp; float a=clamp(deck+l*.35+dot(sp,vec3(.33)),0.,1.);
    blau+=vec3(.35,.75,1.)*uGlut*GLUT;                                          // die Fingerkuppe antwortet beim Tippen
    float ao=clamp(vE.x*1.1,0.,1.); vec3 grund=vM.x==0?vec3(.80,.815,.845):vec3(.020,.022,.026); vec3 lack=x<.995?anzeige(beleuchte(N,V,grund,.045,vM.x==0?.8:2.4,ao,1.)*vE.z*uHell):vec3(0.);
    float g=smoothstep(0.,1.,x); aus=vec4(mix(lack,blau*h,g)+korn()/255.*.8,mix(1.,a,g));
    #endif
  }`;

/* U: gemeinsame Werte (Licht, Augen …), N: Werte dieses Netzes (Knochen, Helligkeit je Knochen, Fuß, Glut) */
export function stoff(art, U, N, knochen, info) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...N }, defines: { KNOCHEN: knochen, LIDMASS: info.lid.toFixed(4) }, vertexShader: PUNKT });
  const z = a => a.map(x => x.toFixed(6)).join(), L = info.knoten._;
  if (art === 'koerper') { m.defines.KOERPER = 1; m.defines.LIDX = `vec2(${z(L.lidx)})`; m.defines.LIDA = `vec4(${z(L.lida)})`; m.defines.LIDB = `vec4(${z(L.lidb)})`; }
  if (art === 'koerper' || art === 'arm') m.fragmentShader = LICHT + STOFF + FUGE + VOLL;
  else if (art === 'inneres') { m.defines.INNERES = 1; m.fragmentShader = LICHT + ROENTGEN; m.side = THREE.DoubleSide; Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); }
  else if (art === 'tiefe') { m.fragmentShader = 'precision mediump float; out vec4 aus; void main(){ aus=vec4(0.); }'; Object.assign(m, { transparent: true, colorWrite: false, depthWrite: true }); }
  else if (art === 'huelle') { m.defines.GLUT = `(vM.y==${info.kuppe}?smoothstep(.35,1.,vP.y/${info.kuppeL.toFixed(4)}):0.)`; m.fragmentShader = LICHT + STOFF + ROENTGEN; Object.assign(m, { transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); }
  return m;
}
