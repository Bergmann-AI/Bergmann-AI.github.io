/* Material und Filmlicht der 3D-Welten hinter den Bereichen (Wunsch des Inhabers, 30.12.2026): Messing, Stahl, Lack, Holz, Papier …
   Dieselbe Rechnung wie beim Roboter (roboter-material.js): vier Lichtgruppen, weiche Schatten und zurückgeworfenes Licht sind
   vorausberechnet (welten/bau/welt.py) und stehen je Punkt im Modell, Spiegelungen lesen eine Würfelkarte der Lampen, dazu kommt ein
   Handlicht, das der Maus folgt. Die glänzende Bodenfläche lässt das unscharfe Spiegelbild darunter durchscheinen (welt.js).
   Farben kommen als fertige Anzeigewerte heraus, mit der Filmkurve aus filmlicht.js.
   In der Ansicht „Website“ stehen die Figuren vor den lila Abendwolken des Inhabers (uHimmel): Der Raum fällt weg, die Wolken spiegeln sich
   in Metall und Lack und liegen als Spiegelbild im Boden, der nach außen im Himmel verschwindet. */
import * as THREE from './three.module.min.js';
import { FILM, z4, vek } from './filmlicht.js?v=5';

/* ---------- Materialien, Reihenfolge wie in welten/bau/form.py ----------
   Farbe (Streulicht), Rauheit | Rückstrahlung senkrecht, Bürstung | Klarlack, Rauheit des Lacks, Gebrauchsspuren */
const STOFFE = [
  [[.74, .745, .75], .38, [.04, .04, .04], 0, 1, .085, .022],        // LACK weiß
  [[.010, .011, .013], .34, [.04, .04, .04], 0, 1, .075, .030],      // SCHWARZ, Klavierlack
  [[0, 0, 0], .30, [.165, .170, .185], .62, 0, .1, .040],            // METALL, dunkel
  [[.021, .022, .024], .56, [.035, .035, .035], 0, 0, .1, .020],     // GUMMI
  [[0, 0, 0], .27, [.80, .585, .285], .50, 0, .1, .030],             // MESSING, seidig
  [[0, 0, 0], .14, [1.0, .66, .225], 0, 0, .1, .020],                // GOLD, poliert
  [[0, 0, 0], .22, [.58, .585, .60], .55, 0, .1, .035],              // STAHL, gebürstet
  [[.004, .005, .006], .20, [.04, .04, .04], 0, 1, .035, .012],      // GLAS, schwarz
  [[.76, .73, .66], .85, [.03, .03, .03], 0, 0, .1, 0],              // PAPIER
  [[.110, .056, .030], .50, [.04, .04, .04], 0, .55, .20, .020],     // HOLZ, Nussbaum
  [[.034, .022, .017], .52, [.04, .04, .04], 0, .35, .36, .050],     // LEDER
  [[0, 0, 0], .08, [.66, .665, .675], 0, 0, .1, .018],               // CHROM, poliert
  [[0, 0, 0], .50, [0, 0, 0], 0, 0, .1, 0],                          // LEUCHTE
  [[.010, .010, .011], .30, [.04, .04, .04], 0, 1, .16, .010],       // BODEN, glänzend schwarz
  [[.20, .195, .19], .60, [.04, .04, .04], 0, 0, .1, 0],             // WAND
  [[.66, .63, .56], .55, [.04, .04, .04], 0, .30, .30, .015],        // CREME, seidenmatt
  [[.36, .006, .018], .25, [.08, .06, .06], 0, 1, .030, 0],          // RUBIN
  [[.74, .71, .64], .30, [.04, .04, .04], 0, 1, .055, .006],         // EMAIL
  [[.058, .039, .026], .55, [.04, .04, .04], 0, 0, .1, 0],            // WARMWAND, dunkle Räuchereiche
  [[0, 0, 0], .16, [.030, .055, .135], .25, 0, .1, .015],            // BLAU, angelassener Stahl, fast schwarz
  [[.044, .045, .048], .60, [.04, .04, .04], 0, 0, .1, 0],            // BETON, dunkel
  [[.012, .040, .024], .50, [.04, .04, .04], 0, .35, .30, .030]       // GRUEN, Schreibtischleder
];
export const SCHWARZ = 1, HOLZ = 9, PAPIER = 8, LEUCHTE = 12, BODEN = 13, WAND = 14;
const v4 = (a, b) => `vec4(${[...a, b].map(z4).join()})`;
const TAFEL = `const vec4 MF[${STOFFE.length}]=vec4[](${STOFFE.map(s => v4(s[0], s[1])).join()});\n  const vec4 MS[${STOFFE.length}]=vec4[](${STOFFE.map(s => v4(s[2], s[3])).join()});\n  const vec3 ML[${STOFFE.length}]=vec3[](${STOFFE.map(s => vek(s.slice(4))).join()});`;

const punkt = l => `
  in vec3 aP; in vec4 aE, aV, aB; in vec2 aN, aG;
  uniform vec3 uLo, uG; uniform mat4 uKn[KNOCHEN]; uniform vec4 uBs; uniform vec3 uGr[4], uTon, uUmg, uKam; uniform float uSpiegel, uGrund, uHimmel, uHinten; uniform vec4 uRaum;
  #ifdef KAPSELN
  uniform vec4 uKaA[KAPSELN]; uniform vec3 uKaB[KAPSELN]; uniform int uKaN;
  #endif
  out vec3 vP, vW, vN, vL, vT, vO; out vec4 vF; out vec2 vE; flat out int vM;
  const vec4 LP[LAMPEN]=vec4[LAMPEN](${l.map(x => v4(x.o, Math.sqrt(x.b * x.h) * 0.52)).join()});   // Ort, halbe Größe
  const vec4 LD[LAMPEN]=vec4[LAMPEN](${l.map(x => v4(x.d, x.L * x.b * x.h)).join()});               // Richtung, Stärke
  const int LG[LAMPEN]=int[LAMPEN](${l.map(x => x.g).join()});
  float S(float t){ t=clamp(t,0.,1.); return t*t*(3.-2.*t); }
  float lampe(int i, vec3 P, vec3 N, out vec3 r, out float a){ r=LP[i].xyz-P; float d=length(r); r/=d; a=LP[i].w/d; float c=dot(N,r); c=c>a?c:c<-a?0.:(c+a)*(c+a)/(4.*a); return c*max(-dot(r,LD[i].xyz),0.)*LD[i].w/(d*d); }
  #ifdef KAPSELN
  float deckt(vec3 P, vec3 r, float a, vec4 A, vec3 B){   // Anteil der Lampe, den eine Kapsel (Strecke A-B, Radius A.w) verdeckt
    vec3 ba=B-A.xyz, oa=A.xyz-P; float bb=dot(ba,ba), bd=dot(ba,r), bo=dot(ba,oa), od=dot(r,oa), n=bb-bd*bd, s=n>1e-7?clamp((bd*od-bo)/n,0.,1.):0., t=od+s*bd;
    if(t<.01) return 0.; float b=length(oa+s*ba-t*r)/t, k=A.w/t; return (S(.5+.5*(b+k)/a)-S(.5+.5*(b-k)/a))*S(t*20.);
  }
  float schirmt(vec3 P, vec3 N, vec4 A, vec3 B){ vec3 ba=B-A.xyz, oa=A.xyz-P; vec3 q=oa+clamp(-dot(ba,oa)/max(dot(ba,ba),1e-7),0.,1.)*ba; float l=length(q); return clamp(dot(N,q)/l*.6+.4,0.,1.)*min(1.,A.w*A.w/(l*l)); }
  #endif
  vec3 okta(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return normalize(n); }
  //VOR
  void main(){
    vM=int(aE.y+.5); vec3 p=uLo+aP*uG, n=okta(aN); mat4 M=uKn[int(aE.w+.5)]; vP=p;
    #ifdef KAPSELN
    int kap=uKaN;                                                              // so viele Kapseln werfen Schatten auf diesen Punkt
    #endif
    //BEWEGT
    vec4 w=M*vec4(p,1.); vec3 N=normalize(mat3(M)*n), P=w.xyz, r; float a, ao=aE.x/255.; vec4 E=vec4(0.), V=aV, B=aB*aB*uBs;
    #ifdef KAPSELN
    float schirm=0.; for(int j=0;j<kap;j++) schirm=max(schirm,schirmt(P,N,uKaA[j],uKaB[j])); ao*=1.-.8*schirm; B*=1.-.7*schirm;
    #endif
    for(int i=0;i<LAMPEN;i++){ float e=lampe(i,P,N,r,a);
      #ifdef KAPSELN
      if(LD[i].w>1.) for(int j=0;j<kap;j++) e*=1.-deckt(P,r,a,uKaA[j],uKaB[j]);
      #endif
      E[LG[i]]+=e; }
    //LICHT
    E*=V; vL=uGr[0]*E.x+uGr[1]*E.y+uGr[2]*E.z+uGr[3]*E.w+(uGr[0]*B.x+uGr[1]*B.y+uGr[2]*B.z+uGr[3]*B.w)*uTon+uUmg*ao;
    vW=P; vN=N; vF=V; vE=vec2(ao,aE.z/255.); vT=aG.x+aG.y>0.?mat3(M)*okta((aG-32768.)/32767.):vec3(0.);
    bool weg=vM==13&&uSpiegel>0.; if(uHimmel>0.) weg=weg||vM==13&&uHinten>0.//WEG
    ;
    if(uRaum.w!=0.&&uHinten>0.&&vM!=13&&P.z<uRaum.z){ vec2 q=w.xz-uRaum.xy; float c=cos(uRaum.w), s=sin(uRaum.w); w.xz=uRaum.xy+vec2(c*q.x+s*q.y,c*q.y-s*q.x); }   // dreht jemand die Figur, geht die Rückwand ein Stück mit: So sieht man nie, wo sie aufhört
    if(uSpiegel>0.) w.y=2.*uGrund-w.y;                                         // das Spiegelbild unter der Bodenfläche (ohne den Boden selbst)
    gl_Position=projectionMatrix*viewMatrix*w; vO=gl_Position.xyw; if(weg) gl_Position=vec4(2.,2.,2.,1.);
  }`;

/* Der Boden über den Wolken: ein stiller dunkler Spiegel, in dem der Abendhimmel liegt; nach außen löst er sich auf.
   uPass: Bild der Wolken wie auf der Seite (füllend), uLinie: Höhe des Horizonts im Bild, uGlanz: Helligkeit des Himmels */
const WOLKEN = `uniform sampler2D uWolken; uniform vec4 uPass, uRund; uniform float uHimmel, uLinie, uGlanz;
  vec3 himmel(vec3 o){ vec2 q=o.xy/o.z; q.y=2.*uLinie-q.y; return textureLod(uWolken,q*uPass.xy+uPass.zw,1.).rgb*uGlanz; }
  float boden(vec2 p){ return 1.-smoothstep(uRund.z,uRund.w,length(p-uRund.xy)); }`;
export function himmelsBoden(U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, depthWrite: false,
    vertexShader: `uniform vec4 uRund; uniform float uGrund; out vec3 vO; out vec2 vB; void main(){ vB=uRund.xy+vec2(position.x,-position.y)*uRund.w; gl_Position=projectionMatrix*viewMatrix*vec4(vB.x,uGrund,vB.y,1.); vO=gl_Position.xyw; }`,
    fragmentShader: `precision highp float; in vec3 vO; in vec2 vB; out vec4 aus; ${WOLKEN} void main(){ float d=boden(vB); aus=vec4(himmel(vO)*d,d); }` }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

const bild = (mitte, raum) => `
  precision highp float; precision highp int; precision highp samplerCube;
  in vec3 vP, vW, vN, vL, vT, vO; in vec4 vF; in vec2 vE; flat in int vM; out vec4 aus;
  uniform samplerCube uEnv; uniform sampler2D uSpur; uniform vec3 uStufe, uGr[4], uKam, uLeucht, uHandF; uniform vec4 uHand, uPool, uWand; uniform float uHell, uZeit, uKlar, uSpiegel, uGrund, uHinten;
  ${WOLKEN}
  ${TAFEL}
  ${FILM}
  vec4 spiegel(vec3 R, float rau){   // die Lampen stehen im Raum, nicht im Unendlichen; so weich wie die Fläche rau ist oder das Pixel breit
    vec3 o=vW-${vek(mitte)}; float b=dot(o,R), c=dot(o,o)-${z4(raum * raum)}; vec3 d=o+R*(-b+sqrt(max(b*b-c,0.)));
    float w=max(2.2*rau*rau,max(length(dFdx(R)),length(dFdy(R)))*.8); return textureLod(uEnv,d,clamp(log2(w/uStufe.x),0.,uStufe.y));
  }
  vec3 wolke(vec3 R, float rau){   // die Abendwolken ringsum, so weich wie die Fläche rau ist (lineares Licht, etwas mehr Kontrast)
    vec2 p=R.xy/(1.+abs(R.z)); float w=max(2.2*rau*rau,max(length(dFdx(R)),length(dFdy(R)))*.8);
    vec3 c=textureLod(uWolken,vec2(.5+.5*p.x,.36-p.y*(p.y>0.?.36:.64)),clamp(log2(w/.0042),1.,9.)).rgb; c*=c; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,.62);
    return c*(.12+1.75*smoothstep(.03,.42,l))*mix(1.2,.34,smoothstep(-.45,.70,R.z))*uHimmel;   // hinter der Kamera ist es dunkler: Kanten leuchten, die Vorderseite bleibt ruhig
  }
  vec3 mische(vec4 g){ return uGr[0]*g.x+uGr[1]*g.y+uGr[2]*g.z+uGr[3]*g.w; }
  //HILFEN
  void main(){
    int m=vM; float ao=vE.x, x=vE.y; vec3 V=normalize(uKam-vW), N=normalize(vN), N0=N, L=vL, glut=vec3(0.);
    vec3 farbe=MF[m].rgb, f0=MS[m].rgb; float rau=MF[m].a, geb=MS[m].a, lack=ML[m].x, lrau=ML[m].y, spur=ML[m].z, dk=1., deckung=1.;
    vec3 gpx=dFdx(vP), gpy=dFdy(vP), sx=dFdx(vW), sy=dFdy(vW), gr1=cross(sy,N), gr2=cross(N,sx); float gdet=dot(sx,gr1); gdet=abs(gdet)<1e-14?1e-14:gdet;
    if(m==9){                                                                  // Nussbaum: Jahresringe, längs gestreckt, feine Poren
      vec3 q=vP*HOLZMASS; float a=texture(uSpur,vec2(q.x*.055,q.z*.42)+.13).b, b=texture(uSpur,vec2(q.x*.021,q.z*.19)+.57).b, c=texture(uSpur,vec2(q.x*.9,q.z*9.)).b;
      float r=q.z*3.1+a*2.3+b*4.6, j=.5+.5*sin(r*6.283), f=clamp(length(vec2(dFdx(r),dFdy(r)))*1.6,0.,1.); j=mix(pow(j,1.6),.42,f); farbe*=mix(.52,1.42,j)*(.82+.36*c); farbe.r*=1.05; lrau+=.10*(1.-c);
    } else if(m==8){                                                           // Papier: an der Kante eines Stapels sieht man die einzelnen Bogen
      if(abs(N.y)<.5&&x>0.){ float r=vP.y*x*4000., f=clamp(fwidth(r)*1.4,0.,1.); farbe*=mix(.80+.20*smoothstep(.12,.5,abs(fract(r)-.5)*2.),.90,f)*(.93+.10*fract(sin(floor(r)*12.99)*43758.5)); }
    }
    else if(m==14||m==18||m==20){ vec2 q=(vW.xy-uWand.xy)/uWand.zw; dk*=.05+.95*exp(-dot(q,q)); if(m==20) farbe*=.62+.76*texture(uSpur,vP.xy*.9).b; }   // die Wand liegt im Dunkeln, nur hinter der Figur steht Licht
    //EIGEN
    if(spur>0.&&uKlar>0.){                                                     // Gebrauchsspuren: hier und da ein Wischer, etwas Staub; von drei Seiten aufgelegt
      vec3 w=abs(cross(gpx,gpy)); w=w*w; w*=w; w/=w.x+w.y+w.z+1e-30; vec3 q=vP*SPUR; vec4 s=vec4(0.); vec3 G=vec3(0.);
      if(w.x>.02){ vec4 t=texture(uSpur,q.zy); s+=t*w.x; G.zy+=(t.rg-.502)*w.x; } if(w.y>.02){ vec4 t=texture(uSpur,q.xz+.37); s+=t*w.y; G.xz+=(t.rg-.502)*w.y; } if(w.z>.02){ vec4 t=texture(uSpur,q.xy+.71); s+=t*w.z; G.xy+=(t.rg-.502)*w.z; }
      vec2 e=vec2(dot(G,gpx),dot(G,gpy)); N-=(gr1*e.x+gr2*e.y)/gdet*spur; float wolke=smoothstep(.46,.72,s.b); lrau+=.075*wolke+.10*s.a; rau+=.05*wolke+.10*s.a; lack*=1.-.22*s.a; farbe=mix(farbe,vec3(.36,.355,.34),s.a*.05);
    }
    N=normalize(N); { float w=dot(N,V); if(w<0.) N=normalize(N-V*w*1.01); }
    float nv=clamp(max(dot(N,V),.7*fwidth(dot(N0,V))),1e-3,1.); vec4 frei=vF*mix(.30,1.,smoothstep(.05,.70,ao)); vec3 R=reflect(-V,N), Rb=R, um=L*.20*(1.-ao*ao);   // um: wo die Spiegelung verdeckt ist, spiegelt sich das beleuchtete Nachbarteil
    float tl=length(vT); if(geb>0.&&tl>.2){ vec3 T=vT/tl, an=normalize(cross(cross(T,V),T)); an*=sign(dot(an,N)); Rb=reflect(-V,normalize(mix(N,an,geb*.5))); }   // gebürstetes Metall zieht den Glanz quer zu den Rillen
    vec3 h1=vec3(0.), h2=h1; if(uHimmel>0.&&m!=13){ L+=wolke(N,1.4)*2.4*ao; h1=wolke(Rb,rau)*ao; h2=lack>0.?wolke(R,lrau)*ao:h1; }
    farbe*=dk; L*=dk; float gl=pow(1.-nv,5.); vec3 F=f0+(max(vec3(1.-rau),f0)-f0)*gl; float FL=lack*(.04+.96*gl);
    vec3 c=farbe*L*.3183*(1.-FL)*(1.-F*.5)+(mische(spiegel(Rb,rau)*frei)+um+h1)*F*(1.-FL)*dk; if(lack>0.) c+=(mische(spiegel(R,lrau)*frei)+um+h2)*FL*dk;
    if(uHand.w>0.){                                                            // das Handlicht der Maus: eine kleine weiche Lampe
      vec3 h=uHand.xyz-vW; float d2=dot(h,h), k=uHand.w/(d2+.02)*ao; h/=sqrt(d2); c+=uHandF*farbe*max(dot(N,h),0.)*k*.3183*(1.-FL);
      float q=lack>0.?lrau:rau, s=min(.5/(q*q*q*q+.0008),260.); c+=uHandF*(lack>0.?vec3(FL):F)*s*.1592*exp(-s*(1.-dot(lack>0.?R:Rb,h)))*k*dk;
    }
    float tief=uSpiegel>0.?uSpiegel*exp(-max(vW.y-uGrund,0.)*SPIEGELTIEFE):1.; if(uHimmel<=0.) c*=tief;                    // im matten Boden verliert sich das Spiegelbild mit der Höhe
    c=film(c*uHell*BELICHTUNG)+glut; if(m==12) c=film(uLeucht*(.35+.65*x)*uHell);
    if(m==13){ deckung=uHimmel>0.?boden(vW.xz):1.-smoothstep(uPool.z,uPool.w,length(vW.xz-uPool.xy)); c*=deckung; deckung*=1.-pow(clamp(.045+.90*pow(1.-nv,4.),0.,1.),.45); }   // Boden: läuft weich aus, darunter scheint das Spiegelbild
    if(uHimmel>0.&&uSpiegel>0.){ vec2 f=mix(uKam.xz,vW.xz,(uGrund-uKam.y)/(vW.y-uKam.y)); deckung=boden(f); c=mix(himmel(vO),c,tief)*deckung; }   // über den Wolken: dahinter liegt der Himmel im Boden
    aus=vec4(c+korn()/255.*deckung,deckung);
  }`;


/* U: gemeinsame Werte der Welt; N: Werte dieses Netzes; eigen: { hilfen, eigen, bewegt, licht } = zusätzliche Zeilen für diese Welt, weg = was vor den Abendwolken wegfällt;
   werte: eigene Zahlen der Welt (float, in beiden Teilen lesbar); namen: Knoten dieses Netzes, im Shader KN_NAME */
export function weltStoff(info, U, N, knochen, { eigen = {}, kapseln = 0, mitte = [0, .5, 0], raum = 2.1, holz = 1, spur = 7.7, belichtung = 1, spiegeltiefe = 2.6, werte = {}, namen = [], alle = [] } = {}) {
  const W = Object.keys(werte).map(w => `uniform float ${w};`).join(' ');
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...N },
    vertexShader: W + punkt(info.lampen).replace('//VOR', eigen.vor || '').replace('//BEWEGT', eigen.bewegt || '').replace('//LICHT', eigen.licht || '').replace('//WEG', eigen.weg ? '||' + eigen.weg : ''), fragmentShader: bild(mitte, raum).replace('//HILFEN', W + (eigen.hilfen || '')).replace('//EIGEN', eigen.eigen || '') });
  m.defines = { KNOCHEN: knochen, LAMPEN: info.lampen.length, KONTRAST: '1.18', SATT: '1.10', HOLZMASS: z4(holz), SPUR: z4(spur), BELICHTUNG: z4(belichtung), SPIEGELTIEFE: z4(spiegeltiefe), ...(kapseln ? { KAPSELN: kapseln } : {}) }; for (const k of alle) m.defines['KN_' + k.toUpperCase()] = String(namen.indexOf(k));
  return m;
}
