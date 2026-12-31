/* Was in den 3D-Welten steht: Ausschnitt, Kamera und Bewegung je Bereich. Die Modelle entstehen in welten/bau/<name>.py.
   blicke: [Auftakt, hinter dem Text, Ende]; az und el in Grad, k = Größe gegenüber dem Auftakt, x und y = Mitte der Figur im Bild (-1..1), hell = Licht.
   quer = Überschrift links, Figur rechts; hoch = Figur über der Überschrift (Handy).
   tipp = jemand klickt oder tippt auf die Figur (griff.js), tun = ein Knopf der Seite löst etwas aus (welten.js), dreht = so stark dreht das Ziehen die Kamera. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const feder = (z, ziel, w, d, dt) => { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { z.v += (w * w * (ziel - z.x) - 2 * d * w * z.v) * h; z.x += z.v * h; } return z.x; };   // schwingt ein
const weich = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t, R = Math.PI / 180;
const huepf = (o, g, e, dt) => { if (o.y <= 0 && o.v <= 0) return 0; const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { o.v -= g * h; o.y += o.v * h; o.a += o.w * h; if (o.y < 0) { o.y = 0; o.v = o.v < -.16 ? -o.v * e : 0; o.w *= .35; if (!o.v) { o.w = 0; break; } } } return o.y; };   // hüpfen: Wurf nach oben, kleiner Nachsprung

/* Der Briefumschlag (bau/brief.py) im Büro und im Tresor: Klappe und Nähte auf der Rückseite, dazu das rote Wachssiegel */
const UMSCHLAG = `if(m==16){ lack=.45; lrau=.30; farbe=vec3(.30,.010,.012); }
      if(m==8&&x>.85){ farbe=MF[8].rgb*(.94+.10*texture(uSpur,vP.xy*7.).b); if(vP.z>0.){
        float ax=sqrt(vP.x*vP.x+.00005), d=dot(vec2(-.612,.791),vec2(ax,vP.y)-vec2(.093,.064)), e=dot(vec2(.590,.807),vec2(ax,vP.y)-vec2(.093,-.064)), p=fwidth(d)+1e-6, u=1.-smoothstep(-p*.6,p*.6,d);
        farbe*=1.-.34*u*exp(min(d,0.)/.0032); farbe*=1.+.05*(1.-u)*exp(-max(d,0.)/.0010); farbe*=1.-.16*u*smoothstep(.00035+p*.7,.00035-p*.7,abs(e))*min(1.,.0007/p); farbe*=1.-.05*u*step(e,0.); } }`;

export const WELTEN = {
  /* Preise: Präzisionswaage, links Gewichte, rechts die Krone der Premium-Angebote */
  waage: {
    breite: 1.12, hell: 1.2,
    opt: { mitte: [0, .5, 0], ziel: [0, .47, 0], hoehe: .98, holz: 1.6, maserung: true, dreht: ['krone', 'gew'], wand: [.05, .95, .95, 1.0], wandab: -1.5, pool: [0, -.5, .7, 1.75], spiegeltiefe: 5.5, himmel: { rund: [0, 0, .30, 1.25] }, eigen: { weg: `(vM==18||vM==1)&&P.z<-1.5`, eigen: `
    if(m==13){ spur=0.; offen*=vec4(.20,0.,0.,.10)*fern(); }   // der Boden spiegelt die Lampen nur schwach
    if(m==16){ farbe=mix(vec3(.34,.006,.018),vec3(.050,.001,.004),smoothstep(.30,.95,x)); f0=vec3(.077); }
    if(m==7){ farbe=x>.7?vec3(.46,.55,.26):vec3(.13,.25,.030); }   // Dosenlibelle: grüne Flüssigkeit, helle Blase
    if(m==17&&vP.z>.02&&vP.y<.5&&vP.y>.2){ vec2 q=vec2(vP.x,.86-vP.y); float w=atan(q.x,q.y)*57.29578, r=length(q), n=floor(w+.5), d=abs(w-n)*.0174533*r, f=length(vec2(dFdx(w),dFdy(w)))*.0174533*r, g=max(length(vec2(dFdx(r),dFdy(r))),1e-6);
      bool gross=mod(abs(n)+.1,5.)<.5; float o=gross?.546:.532, b=gross?.00062:.00040, k=smoothstep(b+f*.7,b-f*.7,d)*smoothstep(-g,g,r-.514)*smoothstep(-g,g,o-r)*step(abs(n),8.5); k*=min(1.,b*2./max(f,1e-6));
      k=max(k,smoothstep(.0004+g,.0004-g,abs(r-.514))*step(abs(w),8.2)); farbe=mix(farbe,n==0.?vec3(.30,.02,.015):vec3(.012),k*.95); }   // Teilstriche auf dem Emailschild` } },
    blicke: {
      quer: [{ az: -16, el: 6 }, { az: -36, el: 9, k: 1.45, hell: .55 }, { az: -58, el: 4, k: 1.7, hell: .5 }],
      hoch: [{ az: -16, el: 6 }, { az: -32, el: 8, k: 1.9, x: 0, y: .05, hell: .5 }, { az: -60, el: 5, k: 2.3, x: 0, y: 0, hell: .45 }]
    },
    bewege(W, z) {
      const K = W.kn, s = W.stand || (W.stand = { b: { x: .11, v: 0 }, l: { x: 0, v: 0 }, r: { x: 0, v: 0 }, gew: [0, 1, 2, 3, 4].map(i => ({ k: K['gew' + i], o: K['gew' + i].position.y, y: 0, v: 0, a: 0, w: 0 })), kr: { o: K.krone.position.y, q: K.krone.quaternion.clone(), y: 0, v: 0, a: 0, w: 0 } });
      if (z.reduce) s.b.x = .035;
      else { s.b.v += clamp(z.tempo, -4, 4) * z.dt * .22; feder(s.b, .10 * (1 - sstep(.0, .75, z.q)) + z.mx * .016, 1.9, .16, z.dt); s.b.x = clamp(s.b.x, -.16, .16); feder(s.l, -s.b.v * .10, 5.1, .10, z.dt); feder(s.r, -s.b.v * .10, 5.1, .10, z.dt); }
      K.balken.rotation.z = s.b.x; K.schale_l.rotation.z = -s.b.x + s.l.x; K.schale_r.rotation.z = -s.b.x + s.r.x;
      for (const g of s.gew) { g.k.position.y = g.o + huepf(g, 7, .34, z.dt); g.k.rotation.y = g.a; }
      const k = s.kr; K.krone.position.y = k.o + huepf(k, 5.2, .30, z.dt); if (!k.v && k.y <= 0) k.a -= (k.a - Math.round(k.a / (Math.PI / 4)) * Math.PI / 4) * Math.min(1, z.dt * 6); K.krone.quaternion.setFromAxisAngle(s.hoch || (s.hoch = K.krone.position.clone().set(0, 1, 0)), k.a).premultiply(k.q);
    },
    // Tipp auf eine Schale: Sie geht hinunter, was darauf liegt, hüpft; die Krone dreht sich dabei einmal in der Luft
    tipp(W, z) {
      const s = W.stand; if (!s) return; const l = z.daneben('schale_l', [0, -.44, 0]), r = z.daneben('schale_r', [0, -.44, 0]); s.b.v += l < r ? .36 : -.36;
      if (l < r) s.gew.forEach((g, i) => { if (!g.y) { g.v = .62 + .16 * Math.sin(i * 7.3 + s.b.x * 90); g.w = (i % 2 ? -1 : 1) * (1.5 + i * .5); } }); else if (!s.kr.y) { s.kr.v = 1.12; s.kr.w = 14.6; }
    }
  },
  /* Vertrauen: eine Tresortür. Beim Heranscrollen dreht der Schlüssel, das Handrad läuft, 24 Riegel fahren ein, die Tür schwingt auf */
  tresor: {
    breite: 1.16, hell: 1.15,
    opt: { mitte: [0, .54, 0], ziel: [.02, .515, .04], hoehe: 1.06, vorab: true, schliff: .0165, dreht: ['rad', 'schluessel', 'brief'], wand: [.05, .62, .80, .75], pool: [.05, -.12, .30, .98], spiegeltiefe: 4, himmel: { rund: [.05, .05, .35, 1.35] }, werte: { uZug: 0, uOffen: 0 }, eigen: {
      weg: `vM==20`,
      vor: `const float RR=.232, LL=.060, T24=.26179939; float strecke(){ float s=RR*sin(uZug); return RR*cos(uZug)+sqrt(LL*LL-s*s); }`,
      bewegt: `{ int k=int(aE.w+.5); if(k==KN_RIEGEL||k==KN_LENKER){ float w=floor(atan(p.y,p.x)/T24+.5)*T24, s=strecke(); vec2 e=vec2(cos(w),sin(w));
        if(k==KN_RIEGEL) p.xy+=e*(s-RR-LL);                                    // der Riegel gleitet nach innen
        else { vec2 a=RR*vec2(cos(w+uZug),sin(w+uZug)), d=(s*e-a)/LL; float u=dot(p.xy,e)-RR, v=e.x*p.y-e.y*p.x; p.xy=a+d*u+vec2(-d.y,d.x)*v; u=dot(n.xy,e); v=e.x*n.y-e.y*n.x; n.xy=d*u+vec2(-d.y,d.x)*v; } } }   // der Lenker hängt zwischen Drehring und Riegel`,
      licht: `if(P.z>-.23){ V.y*=uOffen; B.y*=.15+.85*uOffen; } if(vM==13) V.y*=.09;                       // solange die Tür zu ist, kommt von innen kein Licht heraus
        if(int(aE.w+.5)==KN_MITTE&&dot(N,M[2].xyz)<-.3){ V.y*=.26; B.y*=.6; B.x+=.12; }   // die Rückseite der Tür steht dicht vor der Lampe im Raum
        if(int(aE.w+.5)==KN_BRIEF){ float k=smoothstep(-.30,.85,P.z); V=mix(vec4(.4,1.,.2,.5),vec4(.8,.35,.8,1.),k); B=vec4(.06,.10*(1.-k),.02,.06); ao=1.; E.x+=2.4*k*(.30+.70*max(dot(N,normalize(uKam+vec3(-.7,.9,0.)-P)),0.)); }   // der Brief fliegt: Licht von vorn begleitet ihn bis dicht vor die Kamera`,
      eigen: `if(m==4&&vW.z<-.5){ farbe=vec3(.34,.215,.095); f0*=.30; rau=.5; }   // die Schließfächer: mattes Messing
      ${UMSCHLAG}
      if(uHimmel>0.&&uHinten>0.&&vW.z<-.2){ vec3 d=vW-uKam; vec2 q=(uKam+d*((-.10-uKam.z)/d.z)).xy-vec2(0.,.54); if(dot(q,q)>.24) discard; }   // ohne Wand sieht man den Raum nur durch die Öffnung` } },
    blicke: {
      quer: [{ az: -8, el: 5 }, { az: -24, el: 7, k: 1.35, hell: .55 }, { az: -34, el: 6, k: 1.5, hell: .5 }],
      hoch: [{ az: -9, el: 5 }, { az: -26, el: 7, k: 1.7, x: 0, y: .05, hell: .42 }, { az: -36, el: 6, k: 1.9, x: 0, y: 0, hell: .4 }]
    },
    bewege(W, z) {
      const s = W.stand || (W.stand = { a: 0, zu: false, frei: -1, weit: { x: 0, v: 0 }, schau: 0 }); if (z.ein < .04) { s.zu = false; s.frei = -1; }
      const ziel = s.zu ? 0 : clamp((z.ein - .30) / .55), v = (s.zu ? .72 : s.frei >= 0 ? 1.05 : .42) * z.dt; if (z.reduce) s.a = 1; else s.a += clamp(ziel - s.a, -v, v);
      // Freigeben: erst wenn die Riegel eingefahren sind, schwingt die Tür weit auf und der versiegelte Brief fliegt hinaus
      if (s.frei >= 0 && s.a > .80) s.frei += z.dt; if (s.frei > 7) s.frei = -1; const t = s.frei, offen = t > 0 && t < 4.4; feder(s.weit, offen ? 1 : 0, offen ? 3.4 : 1.5, 1, z.dt); this.flug(W, z, t);
      s.schau += ((s.zu && s.a > 0 || offen ? 1 : 0) - s.schau) * Math.min(1, z.dt * 3.5); z.blick.hell = mix(z.blick.hell, Math.max(z.blick.hell, .9), s.schau); z.blick.klar = mix(z.blick.klar, Math.max(z.blick.klar, .85), s.schau);   // drückt jemand den Knopf weiter unten, wird es dahinter kurz hell
      const a = s.a, zug = sstep(.16, .62, a), auf = Math.min(74, sstep(.56, 1, a) * 30 + 26 * sstep(0, 1.1, z.q) + 38 * s.weit.x) + (z.reduce ? 0 : z.mx * 1.2);
      W.kn.schluessel.rotation.z = -sstep(0, .17, a) * 90 * R; W.kn.rad.rotation.z = -sstep(.12, .70, a) * 405 * R; W.kn.drehring.rotation.z = zug * 13 * R; W.U.uZug.value = zug * 13 * R;
      W.kn.tuer.rotation.y = Math.max(0, auf * sstep(.56, .70, a)) * R; W.U.uOffen.value = sstep(2, 24, auf * sstep(.56, .70, a)) * (1 + .55 * s.weit.x);
    },
    // Der freigegebene Brief: aus dem Tresor durch den Türspalt, kurz vor dem Besucher in der Luft, dann dicht an ihm vorbei. Orte aus Sicht der Kamera
    flug(W, z, t) {
      const B = W.kn.brief, C = W.kamera, s = W.stand, p = s.p || (s.p = [0, 1, 2, 3, 4].map(() => B.position.clone())), q = s.q || (s.q = B.quaternion.clone()); if (!(t > .12 && t < 2.75)) return void B.position.set(0, -40, 0);
      const e = C.projectionMatrix.elements, tan = Math.tan(C.fov * R / 2), ort = (v, x, y, d) => v.set((x + e[8]) * C.aspect * tan * d, (y + e[9]) * tan * d, -d).applyMatrix4(C.matrixWorld), nah = Math.max(.128 / (.4618 * .25), .186 / (.4618 * C.aspect * .44));
      const [innen, spalt, vorn, neben, weg] = p; innen.set(-.12, .50, -.45); spalt.set(-.34, .66, .62); ort(vorn, z.blick.x - .04, z.blick.y + .10, nah * (1.04 - .06 * clamp((t - 1.2) / 1))); ort(neben, z.blick.x + .25, z.blick.y + .35, nah * .62); ort(weg, 1.75, 1.15, .24);
      const u = weich(.12, 1.42, t), n = Math.pow(clamp((t - 1.98) / .72), 2.3), b = (a, c, d, k) => B.position.set(0, 0, 0).addScaledVector(a, (1 - k) * (1 - k)).addScaledVector(c, 2 * k * (1 - k)).addScaledVector(d, k * k); if (n > 0) b(vorn, neben, weg, n); else b(innen, spalt, vorn, u);
      const f = 1 - weich(.25, 1.5, t); B.rotation.set((24 * f + 2.5 * Math.sin(t * 3.1) - 26 * n) * R, (-78 * f + 5 * Math.sin(t * 2.4) + 62 * n) * R, (-14 * f + 3 * Math.sin(t * 1.9) + 24 * n) * R, 'YXZ'); B.quaternion.premultiply(q.identity().slerp(C.quaternion, u));
    },
    tun(W, was) { const s = W.stand; if (!s) return; if (was === 'frei') { s.zu = false; if (s.frei < 0 || s.frei > 2.8) s.frei = 0; } else { s.zu = true; s.frei = -1; } },
    tipp(W) { this.tun(W, 'frei'); }
  },
  /* Häufige Fragen: ein kleiner Helfer auf einem Rad. Er winkt, schaut hoch zu seinem Schild und dreht es vom Fragezeichen zum Haken.
     Augen, Kopf und Körper folgen der Maus nacheinander wie bei einem Lebewesen, die Lider blinzeln, das Rad hält ihn im Gleichgewicht */
  helfer: {
    breite: .98, hell: 1.2,
    opt: { mitte: [0, .55, 0], ziel: [.09, .53, .03], hoehe: 1.12, dreht: ['rad', 'f'], pool: [0, -.7, .6, 1.8], wand: [.55, .98, 1.40, .72], wandab: -2.6, spiegeltiefe: 4.5, himmel: { rund: [0, 0, .22, 1.2] }, werte: { uPup: 0, uLidO: -.7, uLidU: .9 }, eigen: {
      weg: `vM==20`, vor: `out vec3 vS;`, licht: `vS=vM==7?(uKam-P)*mat3(M):vec3(0.,0.,1.); { int k=int(aE.w+.5); if(k==KN_LIDO_L||k==KN_LIDO_R||k==KN_LIDU_L||k==KN_LIDU_R){                    // die Lider: Licht wie auf der Stirn, zum Ring hin wird es dunkel
          float w=k==KN_LIDO_L||k==KN_LIDO_R?uLidO:uLidU, t=smoothstep(.010,.050,p.y*sin(w)+p.z*cos(w)); V=vec4(.78,.30,.30,.80)*t; B=vec4(.10,.03,.03,.10)*t; ao=.25+.75*t; } }
        if(P.z<-.6&&vM!=13&&vM!=20){ float hl=clamp((length(M[0].xyz)-1.)*10.,0.,1.); V*=mix(uHimmel>0.?vec4(.16,.10,.16,.20):vec4(.26,.07,.10,.36),vec4(.34,.20,.10,.55),hl); B*=mix(.16,.45,hl); if(uHimmel>0.) ao*=mix(.38,.7,hl); }   // die vielen Fragen hinten bleiben im Dunkeln; eine beantwortete ist etwas größer (Knochen) und heller`, hilfen: `in vec3 vS;`,
      eigen: `if(m==13){ farbe=vec3(.050); spur=0.; offen*=vec4(.05,0.,0.,.08)*fern(); }
      if(m==20){ farbe=vec3(.150,.138,.126); f0=vec3(0.); spur=0.; }         // die Rückwand ist matt, nur das Licht läuft darüber aus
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
      const s = W.stand || (W.stand = { t: 0, zu: 0, bl: 1, gier: f(), kg: f(), kn: f(), kr: f(), ag: 0, an: 0, dreh: f(), arm: f(), froh: 0, g: W.info.gruss, null: K.arm.quaternion.clone(), gruss: K.arm.quaternion.clone().fromArray(W.info.gruss.arm), achse: K.arm.position.clone().fromArray(W.info.gruss.achse), laengs: K.arm.position.clone().fromArray(W.info.gruss.laengs), flach: K.arm.position.clone().fromArray(W.info.gruss.flach), p: K.koerper.position.clone(), alt: z.t, tanz: 9, wahl: 0, runden: 0, tick: { x: 0, v: 0 }, blasen: [5, 3, 2, 1, 4, 0, 7, 6, 8].map(i => ({ k: K['f' + i], i, x: 0, v: 0, um: false })) });
      if (z.t - s.alt > .6 || z.ein < .12) { s.t = 0; s.dreh.x = s.dreh.v = s.runden = 0; for (const b of s.blasen) b.um = false; } s.alt = z.t; if (z.ein > .55) s.t += z.dt; s.tanz += z.dt;
      const t = z.reduce ? 9 : s.t, wink = sstep(.5, 1.0, t) * (1 - sstep(2.3, 2.9, t)), hoch = sstep(3.1, 3.4, t) * (1 - sstep(4.35, 4.7, t)), nick = t > 4.8 && t < 6 ? Math.sin((t - 4.8) / 1.2 * Math.PI * 2) * Math.sin((t - 4.8) / 1.2 * Math.PI) : 0;
      // wohin er schaut: zum Besucher (Kamera), der Maus nach, und einmal hoch zum Schild
      const b = z.blick, folg = z.reduce ? 0 : 1 - hoch, zg = b.az + clamp((z.mx - b.x) * 34, -46, 40) * folg * (z.maus ? 1 : .35) + hoch * (62 - b.az), zn = clamp((b.y + .34 - z.my) * 22, -16, 20) * folg * (z.maus ? 1 : .35) - 3 - hoch * 24;
      if (z.reduce) { s.gier.x = b.az * .6; s.kg.x = b.az * .4; s.kn.x = -2; s.dreh.x = 1; }
      else { feder(s.gier, clamp(zg, -60, 45) * .38, 2.2, .85, z.dt); feder(s.kg, clamp(zg - s.gier.x, -48, 48), 6.2, .78, z.dt); feder(s.kn, zn + nick * 9, 7, .75, z.dt); feder(s.kr, (t < 3 ? -7 * sstep(.2, .9, t) : 5 * hoch) + s.kg.v * .02, 4, .6, z.dt); feder(s.dreh, (t > 3.55 ? 1 : 0) + s.runden, 6.5, .52, z.dt); feder(s.arm, wink, 7, .7, z.dt); }
      const ag = clamp(zg - s.gier.x - s.kg.x, -15, 15), an = clamp(zn - s.kn.x, -11, 11), k = z.reduce ? 1 : 1 - Math.exp(-z.dt * 26); s.ag += (ag - s.ag) * k; s.an += (an - s.an) * k;   // die Augen sind zuerst da, der Kopf zieht nach
      // Gleichgewicht: das Rad rollt ein Stück vor und zurück, der Körper hält gegen
      const u = z.reduce ? 0 : z.t, roll = Math.sin(u * 1.3) * .011 + Math.sin(u * .77 + 1) * .008, lehn = -Math.sin(u * 1.3 + .5) * .9 - s.kn.v * .012, g = s.gier.x * R;
      s.p.set(Math.sin(g) * roll, .165, Math.cos(g) * roll); K.koerper.position.copy(s.p); K.rad.position.copy(s.p); K.koerper.rotation.set(lehn * R, g, Math.sin(u * .9) * .7 * R - s.gier.v * .02 * R, 'YXZ'); K.rad.rotation.set(roll / .165, g, 0, 'YXZ');
      K.kopf.rotation.set(s.kn.x * R, s.kg.x * R, s.kr.x * R, 'YXZ'); for (const n of ['l', 'r']) K['auge_' + n].rotation.set(s.an * R, s.ag * R, 0, 'YXZ');
      // Tippt ihn jemand an, freut er sich: Er wippt hin und her und hüpft dabei zweimal
      const tz = s.tanz, th = z.reduce || tz > 1.7 ? 0 : sstep(0, .18, tz) * (1 - sstep(1.15, 1.7, tz)); if (th) { const sch = Math.sin(tz * 9.4); s.p.y += .034 * th * Math.pow(Math.abs(Math.sin(tz * 4.7)), 1.4); K.koerper.position.copy(s.p); K.rad.position.y = .165 + (s.p.y - .165) * .8; K.koerper.rotation.y += sch * 17 * th * R; K.koerper.rotation.z += sch * 6 * th * R; K.kopf.rotation.y -= sch * 12 * th * R; K.kopf.rotation.z -= sch * 8 * th * R; K.kopf.rotation.x -= 5 * th * R; }
      // Die Fragen hinter ihm: Beim Lesen dreht sich eine nach der anderen zum Haken
      s.blasen.forEach((b, n) => { const da = z.reduce ? 0 : (z.gelesen * 9 > n + .4) !== b.um ? 1 : 0; if (z.reduce) b.x = 0; else feder(b, da, 5.2, .50, z.dt); b.k.rotation.set(0, (b.x * 180 + Math.sin(u * .55 + b.i * 1.9) * 3.5) * R, Math.sin(u * .43 + b.i) * 1.2 * R); b.k.scale.setScalar(1 + .1 * clamp(b.x)); });
      // Lidschlag; freut er sich, kommen die unteren Lider hoch
      s.bl -= z.dt; if (s.bl < 0) { s.zu = .26; s.bl = Math.random() < .16 ? .3 : 2.4 + Math.random() * 3.6; } s.zu = Math.max(0, s.zu - z.dt); const zu = z.reduce ? 0 : s.zu > .19 ? (.26 - s.zu) / .07 : sstep(0, .16, s.zu); s.froh += ((t > 4.2 || s.tanz < 2 ? 1 : 0) - s.froh) * (z.reduce ? 1 : 1 - Math.exp(-z.dt * 6));
      const lo = -45 + s.an * .7 - 9 * hoch - 4 * s.froh, lu = 60 + s.an * .25 - 15 * s.froh; for (const n of ['l', 'r']) { K['lido_' + n].rotation.set((lo + (10 - lo) * zu) * R, (n === 'l' ? -6 : 6) * R, (n === 'l' ? 5 : -5) * (1 - zu) * R, 'YXZ'); K['lidu_' + n].rotation.set((lu + (10 - lu) * zu) * R, (n === 'l' ? -6 : 6) * R, 0, 'YXZ'); } W.U.uPup.value = .03 * s.froh - .02 * hoch; W.U.uLidO.value = (lo + (10 - lo) * zu) * R; W.U.uLidU.value = (lu + (10 - lu) * zu) * R;
      // Schild und Arme
      K.schild.rotation.y = (s.dreh.x * 180 + Math.sin(u * .8) * 2.5) * R; K.schildarm.rotation.set((-lehn * .6 + Math.sin(u * 1.1) * .8) * R, 0, 0);
const w = s.arm.x, sw = w * Math.sin(u * 8.5); K.arm.quaternion.slerpQuaternions(s.null, s.gruss, w); K.arm.rotateOnAxis(s.achse, Math.sin(u * 1.2) * 2 * R); K.unterarm.quaternion.setFromAxisAngle(s.achse, s.g.beuge * w + (sw * 11 + Math.sin(u * 1.2 + .8) * 3 * (1 - w)) * R);
      K.hand.quaternion.setFromAxisAngle(s.laengs, s.g.dreh * w); K.hand.rotateOnAxis(s.flach, Math.sin(u * 8.5 - .7) * w * 15 * R);
    },
    // Tipp: auf sein Schild (dreht sich einmal herum), auf eine Frage im Hintergrund (wird zum Haken) oder auf ihn selbst (freut sich, dann winkt er wieder)
    tipp(W, z) {
      const s = W.stand; if (!s) return; if (z.daneben('schild', [0, .435, 0]) < .15) { s.runden += 2; return; }
      const ihn = Math.min(z.daneben('kopf', [0, .14, 0]), z.daneben('koerper', [0, .22, 0]) - .03, z.daneben('rad', [0, 0, 0])); let b = null, d = Math.min(.18, ihn - .06); for (const x of s.blasen) { const y = z.daneben('f' + x.i, [0, 0, 0]); if (y < d) { d = y; b = x; } }
      if (b) b.um = !b.um; else if (s.wahl++ % 2) { s.t = .45; s.dreh.x = 1; } else s.tanz = 0;
    }
  },
  /* Büro: der große Roboter sitzt nachts am Schreibtisch, liest Briefe, zeigt sie dem Besucher und sortiert sie ein (roboter-buero.js) */
  buero: {
    breite: 1.12, hell: 1.05,
    opt: { mitte: [0, .5, .2], ziel: [.02, .475, .15], hoehe: 1.0, dreht: ['brief'], kapseln: 5, wand: [.16, .74, .95, .56], wandab: -.9, holz: 1.6, maserung: true, werte: { uLampe: 1 }, eigen: {
      bewegt: `{ int k=int(aE.w+.5); if(k==KN_BRIEF_A||k==KN_BRIEF_B) kap=min(kap,4); }`,   // der Brief wirft keinen Schatten auf sich selbst
      licht: `{ int k=int(aE.w+.5); if(k==KN_BRIEF_A||k==KN_BRIEF_B){                          // der Brief wandert: sein Licht hängt nur davon ab, ob er noch im Ständer oder schon im Kasten steckt
          vec3 h=P-vec3(-.358,.192,.392), q=P-vec3(.378,.178,.405); float u=1.-smoothstep(.13,.20,length(h.xz)), s=1.-smoothstep(.12,.17,length(q.xz)), f=mix(1.,.30+.70*smoothstep(.0,.095,h.y),u)*mix(1.,smoothstep(.142,.159,q.y),s);
          V=vec4(1.,.9,.9,1.)*f; B=vec4(.10,.04,.02,.05)*f; ao=(1.-.8*schirm)*f; vec3 r2; float a2; for(int i=0;i<LAMPEN;i++) E[LG[i]]+=.16*lampe(i,P,-N,r2,a2); }
        if(k==KN_WELT){ float u=P.z<-.8?.16:mix(.30,1.,smoothstep(-.62,-.30,P.x)); V.z*=u; B.z*=u; } }   // Papier lässt etwas Gegenlicht durch; das kalte Randlicht gehört dem Roboter, nicht Regal und Tischkante`,
      eigen: `if(vW.z<-.8){ vec2 q=(vW.xy-uWand.xy)/uWand.zw; if(m!=18) dk*=.04+.96*exp(-dot(q,q)); if(m==10) farbe=vec3(.070,.036,.020); if(m==11){ farbe=vec3(.046,.012,.011); f0=vec3(.04); rau=.5; } if(m==21) farbe=vec3(.016,.032,.022); if(m==15) farbe=vec3(.26,.21,.15); if(m==9) farbe*=.7; if(m==5) f0*=.50; }   // Bücher
      else if(m==9||m==21){ dk*=(.04+.96*exp(-pow(abs(vW.x-.06)/.70,4.)))*smoothstep(-.10,.15,vW.y); if(m==9&&N.y>.9){ lack*=.55; lrau=.26; } if(N0.y>.9) offen.y*=.22; }   // der Tisch läuft an den Seiten und nach unten ins Dunkel
      if(m==17){ farbe=vec3(.31,.205,.115); lack=0.; rau=.8; }                                       // braune Umschläge
      if(m==19){ farbe=vec3(.001,.022,.011); f0=vec3(.04); rau=.5; geb=0.; lack=1.; lrau=.035; vec3 d=(vW-vec3(.589,.452,.250))*vec3(.80,1.55,1.); float u=clamp(dot(N,V),0.,1.); glut=vec3(.040,.500,.240)*exp(-dot(d,d)/.0078)*(.22+.78*u*u)*min(uHell,1.)*uLampe; }   // Lampenschirm: grünes Glas, innen brennt Licht
      if(m==21&&vW.z>0.){ vec2 q=abs(vW.xz-vec2(.01,.545))-vec2(.294,.164); float d=abs(max(q.x,q.y)), p=max(length(vec2(dFdx(vW.x),dFdy(vW.x))),length(vec2(dFdx(vW.z),dFdy(vW.z)))), k=smoothstep(.0012+p*.7,.0012-p*.7,d)*min(1.,.0024/p); farbe*=1.-k; f0=mix(f0,MS[5].rgb*.8,k); lack*=1.-k; rau=mix(rau,.24,k); }   // Goldlinie im Leder
      ${UMSCHLAG}
      if(m==8&&x>.25&&x<.35&&N.y>.6){ vec2 q=vP.xz; float p=max(length(vec2(dFdx(q.y),dFdy(q.y))),1e-6), z=(q.y+.062)/.0098, n=floor(z), l=fract(sin(n*37.7)*917.3), k=smoothstep(.0011+p*.6,.0011-p*.6,abs(fract(z)-.5)*.0098)*step(0.,n)*step(n,11.)*step(-.066,q.x)*step(q.x,.066-.050*l*step(.45,l))*min(1.,.0022/p);
        k=max(k,smoothstep(.0007+p*.6,.0007-p*.6,abs(q.y-.092))*step(.002,q.x)*step(q.x,.070)*min(1.,.0014/p)); farbe=mix(MF[8].rgb,vec3(.10,.10,.11),k*.72); }   // das vorbereitete Blatt mit der Zeile für die Unterschrift` } },
    blicke: {
      quer: [{ az: -13, el: 9 }, { az: -27, el: 12, k: 1.4, hell: .44, y: -.1 }, { az: -36, el: 10, k: 1.6, hell: .40, y: -.1 }],
      hoch: [{ az: -12, el: 9 }, { az: -24, el: 11, k: 1.8, x: 0, y: -.1, hell: .36 }, { az: -36, el: 9, k: 2.0, x: 0, y: -.1, hell: .34 }]
    },
    async nach(W, { renderer, small }) { const { createSortierer } = await import('./roboter-buero.js?v=7'); W.robo = await createSortierer(renderer, W, { small }); },
    bewege(W, z) {
      const s = W.stand || (W.stand = { an: 1, soll: 1, aus: 0, ruf: 9, wo: null, warm: W.U.uGr.value[1].clone() }); s.ruf += z.dt;
      // Lampe: glimmt kurz nach, beim Einschalten flackert sie einmal; bleibt sie aus, macht er sie nach ein paar Sekunden wieder an
      if (!s.soll) { s.aus += z.dt; if (s.aus > 7 || z.ein < .05) s.soll = 1, s.aus = 0; } s.an += (s.soll - s.an) * (1 - Math.exp(-z.dt * (s.soll ? 11 : 15)));
      W.U.uLampe.value = s.an; W.U.uGr.value[1].copy(s.warm).multiplyScalar(.05 + .95 * s.an); W.U.uFeldZ.value.z = W.info.feld.top * (.42 + .58 * s.an);   // auch die Spiegelungen werden dunkler
      z.anruf = z.reduce ? 0 : sstep(0, .35, s.ruf) * (1 - sstep(2.0, 2.5, s.ruf)); z.ruf = s.ruf; W.robo.bewege(z);
    },
    // Tipp auf die Lampe: Licht aus und wieder an; sonst schaut er kurz auf und nickt
    tipp(W, z) { const s = W.stand, l = W.info.lampe; if (!s) return; s.ruf = 0; if (Math.min(z.daneben('welt', [l[0], l[1] + .03, l[2]]), z.daneben('welt', [l[0], l[1] - .10, l[2]])) < .15) { s.soll = 1 - s.soll; s.aus = 0; } }
  },
  /* n8n: eine Kugelbahn, die von selbst läuft. Die Schnecke hebt Kugeln hoch, die Weiche sortiert Stahl nach rechts und Gold nach links, unten kommen beide zusammen.
     Wege und Zeiten sind vorausberechnet (welten/bau/bahn.py), hier wird nur abgelesen, wo jede Kugel gerade ist */
  bahn: {
    breite: 1.14, hell: 1.15,
    opt: { mitte: [.04, .5, 0], ziel: [.045, .485, 0], hoehe: 1.06, dreht: ['schnecke', 'ritzel', 'b', 'x', 'tor', 'weiche'], kapseln: 5, holz: 1.6, maserung: true, wand: [.10, .62, .95, .80], wandab: -1, pool: [.05, 0, .55, 1.7], spiegeltiefe: 4.5, eigen: {
      bewegt: `{ int k=int(aE.w+.5); if(k>=KN_X0&&k<=KN_B15) kap=0; }`,        // eine Kugel wirft keinen Schatten auf sich selbst
      licht: `{ int k=int(aE.w+.5); if(k>=KN_X0&&k<=KN_B15){ V=vec4(1.); B=vec4(.05); ao=1.; } } if(P.z<-1.) V.yz*=0.;   // die Kantenlichter treffen die Wand nicht`,
      eigen: `if(x>.9&&(m==11||m==5)){                                                 // in den polierten Kugeln spiegelt sich die Grundplatte und das weiche Licht im Raum
          vec3 r=reflect(-V,N); float t=(vW.y-.04)/max(-r.y,.02); vec2 q=vW.xz+r.xz*t-vec2(.04,.01); float drin=r.y<0.?smoothstep(.62,.54,abs(q.x))*smoothstep(.34,.26,abs(q.y)):0.;
          glut=f0*min(uHell,1.2)*(vec3(.150,.070,.036)*drin*(1.-.55*smoothstep(.0,.5,t))+vec3(.050,.058,.070)*smoothstep(-.05,.75,r.y)+vec3(.020,.022,.026)); }
        if(m==9){ dk*=.85; if(N0.y>.9) offen.y*=.30; }   // das warme Kantenlicht spiegelt sich nur schwach im Holz
        if(m==13){ spur=0.; offen*=vec4(.12,0.,0.,.10)*fern(); }` } },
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
      S.t = t;
      for (let k = 0; k < I.n; k++) {
        const o = K['b' + k], ges = t + k * T; let u = mod(ges, S.dauer); const rund = Math.floor(ges / S.dauer), s = k % 2; o.quaternion.identity();
        if (u < H) { o.position.set(I.heber[0], I.heber[2] + (I.heber[3] - I.heber[2]) * u / H, I.heber[1]); o.quaternion.setFromAxisAngle(ach, (I.heber[3] - I.heber[2]) * u / H / .0162); }
        else { u -= H; q2.copy(S.L); for (const [w, l] of S.wege[s]) { if (u < l || w === 'C') { lies(w, u, o.position); o.quaternion.copy(q1).multiply(q2); break; } u -= l; q2.premultiply(S.Q[w][S.Q[w].length - 1]); } }
        q1.copy(S.runde[s]); const wi = 2 * Math.acos(clamp(q1.w, -1, 1)), si = Math.sqrt(Math.max(1e-9, 1 - q1.w * q1.w)); q2.setFromAxisAngle(S.ax || (S.ax = ach.clone()), 0); S.ax.set(q1.x / si, q1.y / si, q1.z / si); q2.setFromAxisAngle(S.ax, mod(wi * (rund % 64), 2 * Math.PI)); o.quaternion.multiply(q2);
        tief.push(o.position);
      }
      // Die roten Kugeln des Besuchers: Sie fallen von oben genau zwischen zwei andere, nehmen den Weg, den die Weiche gerade stellt, und springen unten in der Kurve ab
      const rot = z.reduce ? [] : S.rot || (S.rot = [0, 1, 2, 3, 4].map(i => ({ k: K['x' + i], b: null, v: ach.clone(), d: ach.clone(), n: 0 }))), EIN = 1.02, AUS = .48;
      for (const x of rot) {
        const o = x.k; if (x.b === null) continue; const u = t - x.b, ab = d[0] + d[x.s ? 2 : 1] + AUS;                      // u: Zeit seit dem Anfang der Bahn
        if (u < EIN) { lies('M', EIN, o.position); const f = EIN - u; o.position.y += 4.905 * f * f; o.quaternion.identity(); tief.push(o.position); }
        else if (u < ab) {
          let r = u; q2.identity(); for (const [w, l] of S.wege[x.s]) { if (r < l || w === 'C') { lies(w, r, o.position); o.quaternion.copy(q1).multiply(q2); break; } r -= l; q2.premultiply(S.Q[w][S.Q[w].length - 1]); }
          const h = u - EIN; if (h < .62) o.position.y += Math.max(0, h < .26 ? 1.27 * h - 4.905 * h * h : h < .42 ? .78 * (h - .26) - 4.905 * (h - .26) * (h - .26) : 0) * .8;   // zwei kleine Nachsprünge
          x.n = 0; tief.push(o.position);
        } else {                                                                                                          // frei: auf die Platte, über die vordere Kante, auf den Besucher zu
          if (!x.n) { x.n = 1; lies('C', AUS - .02, o.position); x.v.copy(o.position); lies('C', AUS, o.position); x.v.subVectors(o.position, x.v).multiplyScalar(50); x.v.y = 0; }
          const p = o.position, n = Math.max(1, Math.ceil(z.dt / .006)), h = z.dt / n;
          for (let i = 0; i < n; i++) {
            const auf = Math.abs(p.x - .04) < .596 && Math.abs(p.z - .01) < .306, grund = (auf ? .0415 : .0005) + I.rb; x.v.y -= 9.81 * h; p.addScaledVector(x.v, h);
            if (p.y < grund && p.y > grund - .02) { p.y = grund; if (x.v.y < -.25) { x.v.y *= -.42; if (x.n < 2) { x.n = 2; x.v.x *= .35; x.v.z *= .35; } } else x.v.y = 0; const c = W.kamera.position, drauf = p.z < .36, a = (drauf ? .40 : c.x * .75) - p.x, b = (drauf ? .40 : c.z * .8) - p.z, k = (drauf ? .55 : .95) / (Math.hypot(a, b) || 1), w = Math.min(1, h * 3); x.v.x += (a * k - x.v.x) * w; x.v.z += (b * k - x.v.z) * w; }
            const l = Math.hypot(x.v.x, x.v.z); if (l > 1e-4) { x.d.set(x.v.z / l, 0, -x.v.x / l); o.quaternion.premultiply(q2.setFromAxisAngle(x.d, l * h / I.rb)); }
          }
          tief.push(p); if (p.z > .5 && x.d.copy(p).project(W.kamera).y < -1.1) { x.b = null; o.position.set(0, -17, 0); }           // unten aus dem Bild: frei für die nächste
        }
      }
      K.schnecke.rotation.y = -mod(t / T, 1) * 2 * Math.PI; K.ritzel.rotation.y = mod(t / T * 34 / 11, 1) * 2 * Math.PI;
      // die Weiche springt um, sobald die Kugel durch ist
      const f = (t - H - I.weiche.t[0]) / T, i = Math.floor(f), nun = (f - i) * T - I.weiche.t[1] - .12, sw = mod(i, 2) ? -1 : 1, x = nun > 0 ? 1 - Math.exp(-9 * nun) * (Math.cos(17 * nun) + .53 * Math.sin(17 * nun)) : 0; K.weiche.rotation.y = sw * (1 - 2 * x) * I.weiche.w * R;
      // die Klappen an den Stationen: Die Kugel schiebt sie hoch, danach schwingen sie aus
      const klappe = u => { const s = u * .42; if (s < .0177) { const D = Math.hypot(s, .0262); return Math.max(0, Math.atan2(s, .0262) + Math.asin(Math.min(1, .0172 / D))); } const v = u - .042; return 1.17 * Math.exp(-2.6 * v) * Math.cos(21 * v); };
      for (const o of I.tore) { const ab = H + o.t + (o.w === 'M' ? 0 : d[0]) + (o.w === 'C' ? d[1] : 0), takt = o.w === 'A' || o.w === 'B' ? 2 * T : T; let u = mod(t - ab - (o.w === 'B' ? T : 0), takt); if (u > takt - .12) u -= takt;
        for (const x of rot) if (x.b !== null && (o.w === 'M' || o.w === (x.s ? 'B' : 'A'))) { const r = t - x.b - o.t - (o.w === 'M' ? 0 : d[0]); if (r > -.12 && r < u) u = r; }   // die rote Kugel schiebt sie auch auf
        const w = klappe(u); K[o.n].quaternion.copy(S.tor[o.n]).multiply(q1.setFromAxisAngle(S.quer || (S.quer = ach.clone().set(1, 0, 0)), -w)); }
      tief.sort((a, b) => a.y - b.y); for (let j = 0; j < 5; j++) { const p = tief[j]; W.U.uKaA.value[j].set(p.x, p.y, p.z, I.rb); W.U.uKaB.value[j].copy(p); } W.U.uKaN.value = 5;
    },
    // Tipp: eine rote Kugel fällt in die Bahn, so bald wie möglich: Die anderen beginnen zu den Zeiten H + j * T, dazwischen muss die Weiche umgesprungen und genug Abstand sein
    tipp(W, z) {
      const S = W.bahn, I = W.info, T = I.takt, H = I.hebezeit; if (!S.rot) return; const x = S.rot.find(r => r.b === null); if (!x) return;
      let b = S.t - .55, j = 0; for (let i = 0; i < 12; i++) { const f = (b - H) / T; j = Math.floor(f); if (f - j < .22) b += (.22 - f + j) * T; else if (f - j > .85) { b += (1.22 - f + j) * T; j++; } const o = S.rot.find(r => r.b !== null && Math.abs(r.b - b) < .36); if (!o) break; b = o.b + .37; }
      x.b = b; x.s = (((j + 1) % 2) + 2) % 2; x.n = 0;   // sie geht den Weg der nächsten Kugel
    }
  },
  /* Abschluss „… wo Sie Zeit sparen“: die Erde in einem Uhrwerk, die Zeiger zeigen die echte Uhrzeit des Besuchers */
  uhr: {
    breite: 1.06, hell: 1.35, dreht: .4,
    opt: { mitte: [0, .5, 0], ziel: [-.03, .475, 0], hoehe: 1.0, vorab: true, schliff: .0125, sonne: [0, .5], dreht: ['kranz', 'stunde', 'minute', 'kugel', 'ritzel', 'rad_', 'hemm', 'anker', 'unruh', 'gross'], eigen: { licht: `if(uHimmel>0.&&uHinten>0.){ V*=.25; B*=.4; ao*=.55; }`, eigen: `if(m==16){ farbe=mix(vec3(.62,.022,.050),vec3(.12,.002,.010),smoothstep(.35,.95,x)); f0=vec3(.077); }` } },   // vor den Abendwolken bleiben die großen Räder dunkel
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
      // Wer an der Uhr dreht, dreht an der Zeit: Erde, Räder und Zeiger laufen mit und gehen danach auf die echte Uhrzeit zurück
      const D = W.stand || (W.stand = { lauf: { x: 0, v: 0 }, erde: 0, ev: 0 }), g = z.griff ? z.griff.x : 0; feder(D.lauf, 0, 3.4, .22, z.dt); D.ev *= Math.exp(-z.dt * .9); D.erde += D.ev * z.dt; const zug = g * 2.6 + D.lauf.x;
      const j = new Date(), s = z.reduce ? 0 : j.getSeconds() + j.getMilliseconds() / 1000, min = j.getMinutes() + s / 60, h = j.getHours() % 12 + min / 60, R = Math.PI / 180;
      // Halbsekundentakt wie bei einer echten Hemmung: Schwingt die Unruh durch die Mitte, kippt der Anker, und das Hemmungsrad rückt einen halben Zahn weiter
      const n = Math.floor(s * 2) / 2, f = s - n, r = z.reduce ? 0 : .5 - .5 * Math.exp(-f * 24) * Math.cos(f * 60), takt = (j.getHours() * 3600 + j.getMinutes() * 60 + n + r) % 86400 * 2.5 + zug * .8;
      for (const x of W.info.raeder) W.kn[x.k].rotation.z = (x.w + x.u * takt) % 360 * R;
      W.kn.stunde.rotation.z = -(h * 30 + zug * 1.6 / 12) * R; W.kn.minute.rotation.z = -(min * 6 + zug * 1.6) * R; W.kn.kugel.rotation.z = -((z.reduce ? Math.floor(s) : s) * 6 + zug * 3) * R;
      W.kn.unruh.rotation.z = z.reduce ? .4 : Math.sin(s * Math.PI * 2) * 2.3; W.kn.anker.rotation.z = (n % 1 ? 5.5 : -5.5) * (z.reduce ? 1 : 1 - 2 * Math.exp(-f * 50)) * R;
      W.kn.gross_a.rotation.z = z.t * .035 + zug * .12 * R; W.kn.gross_b.rotation.z = -z.t * .045 - zug * .15 * R;
      W.erde.dreh(.6 + (z.reduce ? 0 : z.t * .05) + g * 2.2 * R + D.erde, W.kamera, W.U.uHell.value);
    },
    // Maus oder Tastatur auf „Nachricht schreiben“: Das Räderwerk holt schon einmal Schwung
    tun(W) { const D = W.stand; if (D && Math.abs(D.lauf.v) < 260) { D.lauf.v += 300; D.ev += 1.5; } },
    // Tipp: Das Räderwerk schnurrt los und pendelt sich wieder ein, die Erde dreht sich mit
    tipp(W, z) { const D = W.stand; if (!D) return; const s = z.daneben('welt', [-.45, .5, 0]) < z.daneben('welt', [.45, .5, 0]) ? -1 : 1; D.lauf.v += 520 * s; D.ev += 2.6 * s; }
  }
};
