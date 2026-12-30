/* Was in den 3D-Welten steht: Ausschnitt, Kamera und Bewegung je Bereich. Die Modelle entstehen in welten/bau/<name>.py.
   blicke: [Auftakt, hinter dem Text, Ende]; az und el in Grad, k = Größe gegenüber dem Auftakt, x und y = Mitte der Figur im Bild (-1..1), hell = Licht.
   quer = Überschrift links, Figur rechts; hoch = Figur über der Überschrift (Handy). */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const feder = (z, ziel, w, d, dt) => { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { z.v += (w * w * (ziel - z.x) - 2 * d * w * z.v) * h; z.x += z.v * h; } return z.x; };   // schwingt ein

export const WELTEN = {
  /* Preise: Präzisionswaage, links Gewichte, rechts die Krone der Premium-Angebote */
  waage: {
    breite: 1.12, hell: 1.2,
    opt: { mitte: [0, .5, 0], ziel: [0, .47, 0], hoehe: .98, wand: [.05, .95, .95, 1.0], spiegeltiefe: 5.5, himmel: { rund: [0, 0, .30, 1.25] }, eigen: { weg: `(vM==18||vM==1)&&P.z<-1.5`, eigen: `
    if(m==17){ vec2 q=vec2(vP.x,.86-vP.y); float w=atan(q.x,q.y)*57.29578, r=length(q), n=floor(w+.5), d=abs(w-n)*.0174533*r, f=length(vec2(dFdx(w),dFdy(w)))*.0174533*r, g=max(length(vec2(dFdx(r),dFdy(r))),1e-6);
      bool gross=mod(abs(n)+.1,5.)<.5; float o=gross?.546:.532, b=gross?.00062:.00040, k=smoothstep(b+f*.7,b-f*.7,d)*smoothstep(-g,g,r-.514)*smoothstep(-g,g,o-r)*step(abs(n),8.5); k*=min(1.,b*2./max(f,1e-6));
      k=max(k,smoothstep(.0004+g,.0004-g,abs(r-.514))*step(abs(w),8.2)); farbe=mix(farbe,n==0.?vec3(.30,.02,.015):vec3(.012),k*.95); }   // Teilstriche auf dem Emailschild` } },
    blicke: {
      quer: [{ az: -16, el: 6 }, { az: -36, el: 9, k: 1.45, hell: .55 }, { az: -58, el: 4, k: 1.7, hell: .5 }],
      hoch: [{ az: -16, el: 6 }, { az: -32, el: 8, k: 1.9, x: 0, y: .05, hell: .5 }, { az: -60, el: 5, k: 2.3, x: 0, y: 0, hell: .45 }]
    },
    bewege(W, z) {
      const s = W.stand || (W.stand = { b: { x: .11, v: 0 }, l: { x: 0, v: 0 }, r: { x: 0, v: 0 } });
      if (z.reduce) s.b.x = .035;
      else { s.b.v += clamp(z.tempo, -4, 4) * z.dt * .22; feder(s.b, .10 * (1 - sstep(.0, .75, z.q)) + z.mx * .016, 1.9, .16, z.dt); s.b.x = clamp(s.b.x, -.16, .16); feder(s.l, -s.b.v * .10, 5.1, .10, z.dt); feder(s.r, -s.b.v * .10, 5.1, .10, z.dt); }
      W.kn.balken.rotation.z = s.b.x; W.kn.schale_l.rotation.z = -s.b.x + s.l.x; W.kn.schale_r.rotation.z = -s.b.x + s.r.x;
    }
  },
  /* Vertrauen: eine Tresortür. Beim Heranscrollen dreht der Schlüssel, das Handrad läuft, 24 Riegel fahren ein, die Tür schwingt auf */
  tresor: {
    breite: 1.16, hell: 1.15,
    opt: { mitte: [0, .54, 0], ziel: [.02, .515, .04], hoehe: 1.06, wand: [.05, .62, .80, .75], pool: [.05, .1, .45, 1.5], spiegeltiefe: 4, himmel: { rund: [.05, .05, .35, 1.35] }, werte: { uZug: 0, uOffen: 0 }, eigen: {
      weg: `vM==20`,
      vor: `const float RR=.232, LL=.060, T24=.26179939; float strecke(){ float s=RR*sin(uZug); return RR*cos(uZug)+sqrt(LL*LL-s*s); }`,
      bewegt: `{ int k=int(aE.w+.5); if(k==KN_RIEGEL||k==KN_LENKER){ float w=floor(atan(p.y,p.x)/T24+.5)*T24, s=strecke(); vec2 e=vec2(cos(w),sin(w));
        if(k==KN_RIEGEL) p.xy+=e*(s-RR-LL);                                    // der Riegel gleitet nach innen
        else { vec2 a=RR*vec2(cos(w+uZug),sin(w+uZug)), d=(s*e-a)/LL; float u=dot(p.xy,e)-RR, v=e.x*p.y-e.y*p.x; p.xy=a+d*u+vec2(-d.y,d.x)*v; u=dot(n.xy,e); v=e.x*n.y-e.y*n.x; n.xy=d*u+vec2(-d.y,d.x)*v; } } }   // der Lenker hängt zwischen Drehring und Riegel`,
      licht: `if(P.z>-.23){ V.y*=uOffen; B.y*=.15+.85*uOffen; } if(vM==13) V.y*=.09;                       // solange die Tür zu ist, kommt von innen kein Licht heraus`,
      eigen: `if(m==4&&vW.z<-.5){ farbe=vec3(.34,.215,.095); f0*=.30; rau=.5; }   // die Schließfächer: mattes Messing
      if(uHimmel>0.&&uHinten>0.&&vW.z<-.2){ vec3 d=vW-uKam; vec2 q=(uKam+d*((-.10-uKam.z)/d.z)).xy-vec2(0.,.54); if(dot(q,q)>.24) discard; }   // ohne Wand sieht man den Raum nur durch die Öffnung` } },
    blicke: {
      quer: [{ az: -8, el: 5 }, { az: -24, el: 7, k: 1.35, hell: .55 }, { az: -34, el: 6, k: 1.5, hell: .5 }],
      hoch: [{ az: -9, el: 5 }, { az: -26, el: 7, k: 1.7, x: 0, y: .05, hell: .42 }, { az: -36, el: 6, k: 1.9, x: 0, y: 0, hell: .4 }]
    },
    bewege(W, z) {
      const s = W.stand || (W.stand = { a: 0 }), R = Math.PI / 180, ziel = clamp((z.ein - .30) / .55); if (z.reduce) s.a = 1; else s.a += clamp(ziel - s.a, -.42 * z.dt, .42 * z.dt);
      const a = s.a, zug = sstep(.16, .62, a), auf = sstep(.56, 1, a) * 30 + 26 * sstep(0, 1.1, z.q) + (z.reduce ? 0 : z.mx * 1.2);
      W.kn.schluessel.rotation.z = -sstep(0, .17, a) * 90 * R; W.kn.rad.rotation.z = -sstep(.12, .70, a) * 405 * R; W.kn.drehring.rotation.z = zug * 13 * R; W.U.uZug.value = zug * 13 * R;
      W.kn.tuer.rotation.y = Math.max(0, auf * sstep(.56, .70, a)) * R; W.U.uOffen.value = sstep(2, 24, auf * sstep(.56, .70, a));
    }
  },
  /* Häufige Fragen: ein kleiner Helfer auf einem Rad. Er winkt, schaut hoch zu seinem Schild und dreht es vom Fragezeichen zum Haken.
     Augen, Kopf und Körper folgen der Maus nacheinander wie bei einem Lebewesen, die Lider blinzeln, das Rad hält ihn im Gleichgewicht */
  helfer: {
    breite: .98, hell: 1.2,
    opt: { mitte: [0, .55, 0], ziel: [.09, .53, .03], hoehe: 1.12, pool: [0, 0, .7, 2.3], spiegeltiefe: 4.5, himmel: { rund: [0, 0, .22, 1.2] }, werte: { uPup: 0, uLidO: -.7, uLidU: .9 }, eigen: {
      vor: `out vec3 vS;`, licht: `vS=vM==7?(uKam-P)*mat3(M):vec3(0.,0.,1.); { int k=int(aE.w+.5); if(k==KN_LIDO_L||k==KN_LIDO_R||k==KN_LIDU_L||k==KN_LIDU_R){                    // die Lider: Licht wie auf der Stirn, zum Ring hin wird es dunkel
          float w=k==KN_LIDO_L||k==KN_LIDO_R?uLidO:uLidU, t=smoothstep(.010,.050,p.y*sin(w)+p.z*cos(w)); V=vec4(.78,.30,.30,.80)*t; B=vec4(.10,.03,.03,.10)*t; ao=.25+.75*t; } }
        if(P.z<-.6&&vM!=13){ V*=uHimmel>0.?vec4(.16,.10,.16,.20):vec4(.10,.035,.05,.30); B*=.16; if(uHimmel>0.) ao*=.38; }   // die vielen Fragen hinten bleiben im Dunkeln`, hilfen: `in vec3 vS;`,
      eigen: `if(m==13) farbe=vec3(.042);
      if(m==7){ ao=1.; L*=.55;                                                 // Auge: gewölbtes Glas, dahinter liegt die Iris aus Bernstein und eine Pupille wie ein kleines Objektiv
        const float R=.0520; vec3 q=normalize(vP), S=normalize(vS), d=refract(-S,q,.70); vec2 u=(vP.xy+d.xy*((R*.62-vP.z)/min(d.z,-.10)))/(R*.86);
        float r=length(u), p=fwidth(r)*.7+.004, w=atan(u.y,u.x), fern=1.-smoothstep(.03,.12,p), pu=.53+uPup;
        float f=.5+.5*sin(w*47.+2.2*sin(w*9.)+4.*r), g=.5+.5*sin(w*113.+1.7*sin(w*17.)-6.*r), faser=mix(.5,f*.55+g*.45,fern);
        vec3 ir=mix(vec3(.62,.36,.11),vec3(.24,.10,.028),smoothstep(pu,.92,r))*(.50+.95*faser)+vec3(.30,.20,.08)*(1.-smoothstep(pu,pu+.16,r))*(.4+faser); ir*=1.-.92*smoothstep(.80,.94,r);
        float pup=1.-smoothstep(pu-p,pu+p,r), rand=smoothstep(.94-p,.94+p,r), ring=.6*exp(-pow((r-.31)/(.014+p),2.))+.4*exp(-pow((r-.18)/(.012+p),2.));
        farbe=mix(mix(ir,vec3(.003),pup),vec3(.010)*(.6+.8*step(.5,fract(r*9.))),rand)+vec3(.09,.075,.055)*ring*pup; rau=.4; glut=ir*(1.-pup)*(1.-rand)*.055*min(uHell,1.); }` } },
    blicke: {
      quer: [{ az: -15, el: 5 }, { az: -30, el: 8, k: 1.5, hell: .55, y: -.12 }, { az: -40, el: 6, k: 1.7, hell: .5, y: -.12 }],
      hoch: [{ az: -14, el: 5 }, { az: -28, el: 7, k: 1.9, x: -.1, y: -.05, hell: .42 }, { az: -40, el: 5, k: 2.2, x: -.1, y: -.05, hell: .4 }]
    },
    bewege(W, z) {
      const R = Math.PI / 180, K = W.kn, f = () => ({ x: 0, v: 0 });
      const s = W.stand || (W.stand = { t: 0, zu: 0, bl: 1, gier: f(), kg: f(), kn: f(), kr: f(), ag: 0, an: 0, dreh: f(), arm: f(), froh: 0, g: W.info.gruss, null: K.arm.quaternion.clone(), gruss: K.arm.quaternion.clone().fromArray(W.info.gruss.arm), achse: K.arm.position.clone().fromArray(W.info.gruss.achse), laengs: K.arm.position.clone().fromArray(W.info.gruss.laengs), flach: K.arm.position.clone().fromArray(W.info.gruss.flach), p: K.koerper.position.clone(), alt: z.t });
      if (z.t - s.alt > .6 || z.ein < .12) { s.t = 0; s.dreh.x = s.dreh.v = 0; } s.alt = z.t; if (z.ein > .55) s.t += z.dt;
      const t = z.reduce ? 9 : s.t, wink = sstep(.5, 1.0, t) * (1 - sstep(2.3, 2.9, t)), hoch = sstep(3.1, 3.4, t) * (1 - sstep(4.35, 4.7, t)), nick = t > 4.8 && t < 6 ? Math.sin((t - 4.8) / 1.2 * Math.PI * 2) * Math.sin((t - 4.8) / 1.2 * Math.PI) : 0;
      // wohin er schaut: zum Besucher (Kamera), der Maus nach, und einmal hoch zum Schild
      const b = z.blick, folg = z.reduce ? 0 : 1 - hoch, zg = b.az + clamp((z.mx - b.x) * 34, -46, 40) * folg * (z.maus ? 1 : .35) + hoch * (62 - b.az), zn = clamp((b.y + .34 - z.my) * 22, -16, 20) * folg * (z.maus ? 1 : .35) - 3 - hoch * 24;
      if (z.reduce) { s.gier.x = b.az * .6; s.kg.x = b.az * .4; s.kn.x = -2; s.dreh.x = 1; }
      else { feder(s.gier, clamp(zg, -60, 45) * .38, 2.2, .85, z.dt); feder(s.kg, clamp(zg - s.gier.x, -48, 48), 6.2, .78, z.dt); feder(s.kn, zn + nick * 9, 7, .75, z.dt); feder(s.kr, (t < 3 ? -7 * sstep(.2, .9, t) : 5 * hoch) + s.kg.v * .02, 4, .6, z.dt); feder(s.dreh, t > 3.55 ? 1 : 0, 6.5, .52, z.dt); feder(s.arm, wink, 7, .7, z.dt); }
      const ag = clamp(zg - s.gier.x - s.kg.x, -15, 15), an = clamp(zn - s.kn.x, -11, 11), k = z.reduce ? 1 : 1 - Math.exp(-z.dt * 26); s.ag += (ag - s.ag) * k; s.an += (an - s.an) * k;   // die Augen sind zuerst da, der Kopf zieht nach
      // Gleichgewicht: das Rad rollt ein Stück vor und zurück, der Körper hält gegen
      const u = z.reduce ? 0 : z.t, roll = Math.sin(u * 1.3) * .011 + Math.sin(u * .77 + 1) * .008, lehn = -Math.sin(u * 1.3 + .5) * .9 - s.kn.v * .012, g = s.gier.x * R;
      s.p.set(Math.sin(g) * roll, .165, Math.cos(g) * roll); K.koerper.position.copy(s.p); K.rad.position.copy(s.p); K.koerper.rotation.set(lehn * R, g, Math.sin(u * .9) * .7 * R - s.gier.v * .02 * R, 'YXZ'); K.rad.rotation.set(roll / .165, g, 0, 'YXZ');
      K.kopf.rotation.set(s.kn.x * R, s.kg.x * R, s.kr.x * R, 'YXZ'); for (const n of ['l', 'r']) K['auge_' + n].rotation.set(s.an * R, s.ag * R, 0, 'YXZ');
      // Lidschlag; freut er sich, kommen die unteren Lider hoch
      s.bl -= z.dt; if (s.bl < 0) { s.zu = .26; s.bl = Math.random() < .16 ? .3 : 2.4 + Math.random() * 3.6; } s.zu = Math.max(0, s.zu - z.dt); const zu = z.reduce ? 0 : s.zu > .19 ? (.26 - s.zu) / .07 : sstep(0, .16, s.zu); s.froh += ((t > 4.2 ? 1 : 0) - s.froh) * (z.reduce ? 1 : 1 - Math.exp(-z.dt * 6));
      const lo = -45 + s.an * .7 - 9 * hoch - 4 * s.froh, lu = 60 + s.an * .25 - 15 * s.froh; for (const n of ['l', 'r']) { K['lido_' + n].rotation.set((lo + (10 - lo) * zu) * R, (n === 'l' ? -6 : 6) * R, (n === 'l' ? 5 : -5) * (1 - zu) * R, 'YXZ'); K['lidu_' + n].rotation.set((lu + (10 - lu) * zu) * R, (n === 'l' ? -6 : 6) * R, 0, 'YXZ'); } W.U.uPup.value = .03 * s.froh - .02 * hoch; W.U.uLidO.value = (lo + (10 - lo) * zu) * R; W.U.uLidU.value = (lu + (10 - lu) * zu) * R;
      // Schild und Arme
      K.schild.rotation.y = (s.dreh.x * 180 + Math.sin(u * .8) * 2.5) * R; K.schildarm.rotation.set((-lehn * .6 + Math.sin(u * 1.1) * .8) * R, 0, 0);
const w = s.arm.x, sw = w * Math.sin(u * 8.5); K.arm.quaternion.slerpQuaternions(s.null, s.gruss, w); K.arm.rotateOnAxis(s.achse, Math.sin(u * 1.2) * 2 * R); K.unterarm.quaternion.setFromAxisAngle(s.achse, s.g.beuge * w + (sw * 11 + Math.sin(u * 1.2 + .8) * 3 * (1 - w)) * R);
      K.hand.quaternion.setFromAxisAngle(s.laengs, s.g.dreh * w); K.hand.rotateOnAxis(s.flach, Math.sin(u * 8.5 - .7) * w * 15 * R);
    }
  },
  /* Büro: der große Roboter sitzt nachts am Schreibtisch, liest Briefe, zeigt sie dem Besucher und sortiert sie ein (roboter-buero.js) */
  buero: {
    breite: 1.12, hell: 1.05,
    opt: { mitte: [0, .5, .2], ziel: [.02, .475, .15], hoehe: 1.0, kapseln: 5, wand: [.16, .74, .95, .56], holz: 1, eigen: {
      bewegt: `{ int k=int(aE.w+.5); if(k==KN_BRIEF_A||k==KN_BRIEF_B) kap=min(kap,4); }`,   // der Brief wirft keinen Schatten auf sich selbst
      licht: `{ int k=int(aE.w+.5); if(k==KN_BRIEF_A||k==KN_BRIEF_B){                          // der Brief wandert: sein Licht hängt nur davon ab, ob er noch im Ständer oder schon im Kasten steckt
          vec3 h=P-vec3(-.358,.192,.392), q=P-vec3(.378,.178,.405); float u=1.-smoothstep(.13,.20,length(h.xz)), s=1.-smoothstep(.12,.17,length(q.xz)), f=mix(1.,.30+.70*smoothstep(.0,.095,h.y),u)*mix(1.,smoothstep(.142,.159,q.y),s);
          V=vec4(1.,.9,.9,1.)*f; B=vec4(.10,.04,.02,.05)*f; ao=(1.-.8*schirm)*f; vec3 r2; float a2; for(int i=0;i<LAMPEN;i++) E[LG[i]]+=.16*lampe(i,P,-N,r2,a2); }
        if(k==KN_WELT){ float u=P.z<-.8?.16:mix(.30,1.,smoothstep(-.62,-.30,P.x)); V.z*=u; B.z*=u; } }   // Papier lässt etwas Gegenlicht durch; das kalte Randlicht gehört dem Roboter, nicht Regal und Tischkante`,
      eigen: `if(vW.z<-.8){ vec2 q=(vW.xy-uWand.xy)/uWand.zw; if(m!=18) dk*=.04+.96*exp(-dot(q,q)); if(m==10) farbe=vec3(.070,.036,.020); if(m==11){ farbe=vec3(.046,.012,.011); f0=vec3(.04); rau=.5; } if(m==21) farbe=vec3(.016,.032,.022); if(m==15) farbe=vec3(.26,.21,.15); if(m==9) farbe*=.7; if(m==5) f0*=.50; }   // Bücher
      else if(m==9||m==21){ dk*=(.04+.96*exp(-pow(abs(vW.x-.06)/.70,4.)))*smoothstep(-.10,.15,vW.y); if(m==9&&N.y>.9){ lack*=.42; lrau=.30; } }   // der Tisch läuft an den Seiten und nach unten ins Dunkel
      if(m==17){ farbe=vec3(.31,.205,.115); lack=0.; rau=.8; }                                       // braune Umschläge
      if(m==16){ lack=.45; lrau=.30; farbe=vec3(.30,.010,.012); }                                    // Siegellack
      if(m==19){ farbe=vec3(.001,.022,.011); f0=vec3(.04); rau=.5; geb=0.; lack=1.; lrau=.035; vec3 d=(vW-vec3(.589,.452,.250))*vec3(.80,1.55,1.); float u=clamp(dot(N,V),0.,1.); glut=vec3(.040,.500,.240)*exp(-dot(d,d)/.0078)*(.22+.78*u*u)*min(uHell,1.); }   // Lampenschirm: grünes Glas, innen brennt Licht
      if(m==21&&vW.z>0.){ vec2 q=abs(vW.xz-vec2(.01,.545))-vec2(.294,.164); float d=abs(max(q.x,q.y)), p=max(length(vec2(dFdx(vW.x),dFdy(vW.x))),length(vec2(dFdx(vW.z),dFdy(vW.z)))), k=smoothstep(.0012+p*.7,.0012-p*.7,d)*min(1.,.0024/p); farbe*=1.-k; f0=mix(f0,MS[5].rgb*.8,k); lack*=1.-k; rau=mix(rau,.24,k); }   // Goldlinie im Leder
      if(m==8&&x>.85){ farbe=MF[8].rgb*(.94+.10*texture(uSpur,vP.xy*7.).b); if(vP.z>0.){                // Umschlag: Klappe und Nähte
        float ax=sqrt(vP.x*vP.x+.00005), d=dot(vec2(-.612,.791),vec2(ax,vP.y)-vec2(.093,.064)), e=dot(vec2(.590,.807),vec2(ax,vP.y)-vec2(.093,-.064)), p=fwidth(d)+1e-6, u=1.-smoothstep(-p*.6,p*.6,d);
        farbe*=1.-.34*u*exp(min(d,0.)/.0032); farbe*=1.+.05*(1.-u)*exp(-max(d,0.)/.0010); farbe*=1.-.16*u*smoothstep(.00035+p*.7,.00035-p*.7,abs(e))*min(1.,.0007/p); farbe*=1.-.05*u*step(e,0.); } }
      if(m==8&&x>.25&&x<.35&&N.y>.6){ vec2 q=vP.xz; float p=max(length(vec2(dFdx(q.y),dFdy(q.y))),1e-6), z=(q.y+.062)/.0098, n=floor(z), l=fract(sin(n*37.7)*917.3), k=smoothstep(.0011+p*.6,.0011-p*.6,abs(fract(z)-.5)*.0098)*step(0.,n)*step(n,11.)*step(-.066,q.x)*step(q.x,.066-.050*l*step(.45,l))*min(1.,.0022/p);
        k=max(k,smoothstep(.0007+p*.6,.0007-p*.6,abs(q.y-.092))*step(.002,q.x)*step(q.x,.070)*min(1.,.0014/p)); farbe=mix(MF[8].rgb,vec3(.10,.10,.11),k*.72); }   // das vorbereitete Blatt mit der Zeile für die Unterschrift` } },
    blicke: {
      quer: [{ az: -13, el: 9 }, { az: -27, el: 12, k: 1.4, hell: .44, y: -.1 }, { az: -36, el: 10, k: 1.6, hell: .40, y: -.1 }],
      hoch: [{ az: -12, el: 9 }, { az: -24, el: 11, k: 1.8, x: 0, y: -.1, hell: .36 }, { az: -36, el: 9, k: 2.0, x: 0, y: -.1, hell: .34 }]
    },
    async nach(W, { renderer, small }) { const { createSortierer } = await import('./roboter-buero.js?v=5'); W.robo = await createSortierer(renderer, W, { small }); },
    bewege(W, z) { W.robo.bewege(z); }
  },
  /* n8n: eine Kugelbahn, die von selbst läuft. Die Schnecke hebt Kugeln hoch, die Weiche sortiert Stahl nach rechts und Gold nach links, unten kommen beide zusammen.
     Wege und Zeiten sind vorausberechnet (welten/bau/bahn.py), hier wird nur abgelesen, wo jede Kugel gerade ist */
  bahn: {
    breite: 1.14, hell: 1.15,
    opt: { mitte: [.04, .5, 0], ziel: [.045, .485, 0], hoehe: 1.06, kapseln: 5, holz: 1, wand: [.10, .62, .95, .80], pool: [.05, 0, .55, 1.7], spiegeltiefe: 4.5, eigen: {
      bewegt: `{ int k=int(aE.w+.5); if(k>=KN_B0&&k<=KN_B15) kap=0; }`,        // eine Kugel wirft keinen Schatten auf sich selbst
      licht: `{ int k=int(aE.w+.5); if(k>=KN_B0&&k<=KN_B15){ V=vec4(1.); B=vec4(.05); ao=1.; } } if(P.z<-1.) V.yz*=0.;   // die Kantenlichter treffen die Wand nicht`,
      eigen: `if(x>.9&&(m==11||m==5)){                                                 // in den polierten Kugeln spiegelt sich die Grundplatte und das weiche Licht im Raum
          vec3 r=reflect(-V,N); float t=(vW.y-.04)/max(-r.y,.02); vec2 q=vW.xz+r.xz*t-vec2(.04,.01); float drin=r.y<0.?smoothstep(.62,.54,abs(q.x))*smoothstep(.34,.26,abs(q.y)):0.;
          glut=f0*min(uHell,1.2)*(vec3(.150,.070,.036)*drin*(1.-.55*smoothstep(.0,.5,t))+vec3(.050,.058,.070)*smoothstep(-.05,.75,r.y)+vec3(.020,.022,.026)); }
        if(m==9) dk*=.62;` } },
    blicke: {
      quer: [{ az: -17, el: 9 }, { az: -34, el: 13, k: 1.35, hell: .36 }, { az: -50, el: 9, k: 1.5, hell: .34 }],
      hoch: [{ az: -17, el: 9 }, { az: -32, el: 12, k: 1.8, x: 0, y: -.05, hell: .31 }, { az: -48, el: 8, k: 2.0, x: 0, y: -.05, hell: .30 }]
    },
    nach(W) {
      const I = W.info, w = I.wege, zahl = W.kn.b0.quaternion.clone().identity(), v = W.kn.b0.position.clone(), a = v.clone(), n = v.clone(), g = v.clone(), RE = Math.sqrt((I.rb + .0029) ** 2 - .0108 ** 2);
      const drall = p => { const k = p.length / 3, q = [zahl.clone()], P = i => { i = clamp(i, 0, k - 1) * 3; return v.set(p[i], p[i + 1], p[i + 2]).clone(); };   // Rollen: Drehung bis zu jedem Zeitpunkt
        for (let i = 1; i < k; i++) { const x = P(i - 1), y = P(i), d = y.clone().sub(x), s = d.length(); n.copy(P(i + 1)).add(P(i - 2)).sub(x).sub(y).multiplyScalar(I.je * I.je / 2); n.y += 9.81; g.copy(d).normalize(); n.addScaledVector(g, -n.dot(g)).normalize(); a.crossVectors(n, g); q.push((s > 1e-6 ? zahl.clone().setFromAxisAngle(a, s / RE) : zahl.clone()).multiply(q[i - 1])); } return q; };
      const Q = {}; for (const k in w) Q[k] = drall(w[k]); const d = I.zeiten, L = zahl.clone().setFromAxisAngle(v.set(0, 0, -1), (I.heber[3] - I.heber[2]) / RE);
      W.bahn = { wege: [[['M', d[0]], ['A', d[1]], ['C', d[3]]], [['M', d[0]], ['B', d[2]], ['C', d[3]]]], Q, L, runde: [0, 1].map(s => ['M', s ? 'B' : 'A', 'C'].reduce((q, k) => Q[k][Q[k].length - 1].clone().multiply(q), L.clone())), dauer: I.n * I.takt, tor: Object.fromEntries(I.tore.map(o => [o.n, W.kn[o.n].quaternion.clone()])) };
    },
    bewege(W, z) {
      const I = W.info, S = W.bahn, K = W.kn, T = I.takt, t = z.reduce ? 6.2 : z.t, R = Math.PI / 180, mod = (x, m) => ((x % m) + m) % m, q1 = S.q1 || (S.q1 = S.L.clone()), q2 = S.q2 || (S.q2 = S.L.clone()), ach = S.ach || (S.ach = K.b0.position.clone().set(0, 0, -1)), H = I.hebezeit, d = I.zeiten, tief = [];
      const lies = (w, u, p) => { const a = I.wege[w], n = a.length / 3, x = clamp(u * I.je, 0, n - 1.001), i = Math.floor(x), f = x - i, c = [0, 1, 2].map(k => { const g = j => a[clamp(j, 0, n - 1) * 3 + k], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }); p.set(c[0], c[1], c[2]); return q1.copy(S.Q[w][i]).slerp(S.Q[w][Math.min(n - 1, i + 1)], f); };
      for (let k = 0; k < I.n; k++) {
        const o = K['b' + k], ges = t + k * T; let u = mod(ges, S.dauer); const rund = Math.floor(ges / S.dauer), s = k % 2; o.quaternion.identity();
        if (u < H) { o.position.set(I.heber[0], I.heber[2] + (I.heber[3] - I.heber[2]) * u / H, I.heber[1]); o.quaternion.setFromAxisAngle(ach, (I.heber[3] - I.heber[2]) * u / H / .0162); }
        else { u -= H; q2.copy(S.L); for (const [w, l] of S.wege[s]) { if (u < l || w === 'C') { lies(w, u, o.position); o.quaternion.copy(q1).multiply(q2); break; } u -= l; q2.premultiply(S.Q[w][S.Q[w].length - 1]); } }
        q1.copy(S.runde[s]); const wi = 2 * Math.acos(clamp(q1.w, -1, 1)), si = Math.sqrt(Math.max(1e-9, 1 - q1.w * q1.w)); q2.setFromAxisAngle(S.ax || (S.ax = ach.clone()), 0); S.ax.set(q1.x / si, q1.y / si, q1.z / si); q2.setFromAxisAngle(S.ax, mod(wi * (rund % 64), 2 * Math.PI)); o.quaternion.multiply(q2);
        tief.push(o.position);
      }
      K.schnecke.rotation.y = -mod(t / T, 1) * 2 * Math.PI; K.ritzel.rotation.y = mod(t / T * 34 / 11, 1) * 2 * Math.PI;
      // die Weiche springt um, sobald die Kugel durch ist
      const f = (t - H - I.weiche.t[0]) / T, i = Math.floor(f), nun = (f - i) * T - I.weiche.t[1] - .12, sw = mod(i, 2) ? -1 : 1, x = nun > 0 ? 1 - Math.exp(-9 * nun) * (Math.cos(17 * nun) + .53 * Math.sin(17 * nun)) : 0; K.weiche.rotation.y = sw * (1 - 2 * x) * I.weiche.w * R;
      // die Klappen an den Stationen: Die Kugel schiebt sie hoch, danach schwingen sie aus
      for (const o of I.tore) { const ab = H + o.t + (o.w === 'M' ? 0 : d[0]) + (o.w === 'C' ? d[1] : 0), takt = o.w === 'A' || o.w === 'B' ? 2 * T : T; let u = mod(t - ab - (o.w === 'B' ? T : 0), takt); if (u > takt - .12) u -= takt; const s = u * .42; let w = 0;
        if (s < .0177) { const D = Math.hypot(s, .0262); w = Math.max(0, Math.atan2(s, .0262) + Math.asin(Math.min(1, .0172 / D))); } else { const v = u - .042; w = 1.17 * Math.exp(-2.6 * v) * Math.cos(21 * v); } K[o.n].quaternion.copy(S.tor[o.n]).multiply(q1.setFromAxisAngle(S.quer || (S.quer = ach.clone().set(1, 0, 0)), -w)); }
      tief.sort((a, b) => a.y - b.y); for (let j = 0; j < 5; j++) { const p = tief[j]; W.U.uKaA.value[j].set(p.x, p.y, p.z, I.rb); W.U.uKaB.value[j].copy(p); } W.U.uKaN.value = 5;
    }
  },
  /* Abschluss „… wo Sie Zeit sparen“: die Erde in einem Uhrwerk, die Zeiger zeigen die echte Uhrzeit des Besuchers */
  uhr: {
    breite: 1.06, hell: 1.35,
    opt: { mitte: [0, .5, 0], ziel: [-.03, .475, 0], hoehe: 1.0, eigen: { licht: `if(uHimmel>0.&&uHinten>0.){ V*=.25; B*=.4; ao*=.55; }` } },   // vor den Abendwolken bleiben die großen Räder dunkel
    blicke: {
      quer: [{ az: -24, el: 7 }, { az: -34, el: 12, k: 1.12, hell: .7, klar: .6 }, { az: -34, el: 12, k: 1.12, hell: .7 }],
      hoch: [{ az: -22, el: 7 }, { az: -36, el: 12, k: 1.5, x: 0, y: .1, hell: .5 }, { az: -36, el: 12, k: 1.5, x: 0, y: .1, hell: .5 }]
    },
    nach(W, { erde, sterne }) {
      W.erde = erde(.262, [-.93, .40, -.02]); W.erde.gruppe.position.set(...W.opt.mitte);   // die Sonne steht weit links: rechts ist Nacht, dort leuchten die Städte
      W.erde.gruppe.rotation.z = -23.4 * Math.PI / 180; W.vorn.add(W.erde.gruppe); W.hinten.add(W.sterne = sterne(700));
    },
    himmel(W, an) { W.sterne.visible = !an; },   // vor den Abendwolken keine Sterne
    bewege(W, z) {
      const j = new Date(), s = z.reduce ? 0 : j.getSeconds() + j.getMilliseconds() / 1000, min = j.getMinutes() + s / 60, h = j.getHours() % 12 + min / 60, R = Math.PI / 180;
      // Sekundentakt: der Kranz rückt je Sekunde einen Zahn weiter, federt kurz nach
      const n = Math.floor(s), f = s - n, r = z.reduce ? 0 : 1 - Math.exp(-f * 16) * Math.cos(f * 38), takt = (j.getHours() * 3600 + j.getMinutes() * 60 + n + r) % 86400 * 2.5;
      for (const x of W.info.raeder) W.kn[x.k].rotation.z = (x.w + x.u * takt) % 360 * R;
      W.kn.stunde.rotation.z = -h * 30 * R; W.kn.minute.rotation.z = -min * 6 * R; W.kn.kugel.rotation.z = -(z.reduce ? n : s) * 6 * R;
      W.kn.unruh.rotation.z = z.reduce ? .4 : Math.sin(s * Math.PI * 2) * 2.3;
      W.kn.gross_a.rotation.z = z.t * .035; W.kn.gross_b.rotation.z = -z.t * .045;
      W.erde.dreh(.6 + (z.reduce ? 0 : z.t * .05), W.kamera, W.U.uHell.value);
    }
  }
};
