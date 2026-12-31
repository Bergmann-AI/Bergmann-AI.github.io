/* Light bloom for the globe behind the page: the bright parts spill a soft glow. The scene renders into a
   float target (values above 1 survive) at its own resolution (sceneScale of the canvas, times the
   quality the frame-time governor sets), a bright pass feeds a chain of blurred levels at falling
   resolution, and the composite adds them back at full canvas resolution with a soft highlight shoulder
   instead of a hard clip; the levels are summed at low resolution on the way back up, so the full-size
   composite reads two textures. Phones get fewer, smaller levels. warm() compiles the programs and allocates
   every target ahead of the first use, so the hand-over from the intro never stalls on it.
   The robot has a layer of its own: full canvas resolution and multisampling, 8 bits with dithering (its
   shaders write display values), laid over the globe in the composite. Under text the composite holds the robot
   dark enough to read. While he is there the picture works like a film camera (the owner's wish, 29.12.2026: as
   real as a robot in a movie): the focus is pulled to him, the globe behind goes slightly out of focus (and needs
   fewer pixels, which buys frames), only his brightest highlights spill a little warm light, a trace of grain ties
   both together.
   The 3D worlds behind the sections (welten.js, 30.12.2026) use the same two layers: each world draws its room into the
   soft one and its figure into the sharp one, cut to the part of the screen its section covers; where two sections meet
   the picture falls to black. In the view "Website" the owner's evening clouds are the backdrop: they stay a sharp picture
   in the page, the canvas over them is see-through (compSky): figures with their coverage, light added, shade behind text. */
import * as THREE from './three.module.min.js';
import { compileAhead } from './gpu-upload.js?v=8';

export function createBloom(renderer, { levels = 4, scale = 0.5, msaa = 0, strength = 0.85, threshold = 0.5, sceneScale = 1, layerMsaa = 4, fein = 2, far: FAR = 0.58 } = {}) {
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false;
  const pass = new THREE.Scene(); pass.add(quad);
  const cam = new THREE.Camera(), nichts = new THREE.Scene();
  const type = THREE.HalfFloatType;
  const opt = { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const rtScene = new THREE.WebGLRenderTarget(1, 1, { type, samples: msaa, depthBuffer: true, resolveDepthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const rtLayer = new THREE.WebGLRenderTarget(1, 1, { samples: layerMsaa, depthBuffer: true, resolveDepthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const A = [], B = [];
  for (let i = 0; i < levels; i++) { A.push(new THREE.WebGLRenderTarget(1, 1, opt)); B.push(new THREE.WebGLRenderTarget(1, 1, opt)); }
  const rtHalf = new THREE.WebGLRenderTarget(1, 1, opt), rtSoft = new THREE.WebGLRenderTarget(1, 1, opt);   // the globe out of focus, at half its size; FAR: share of its pixels (each way) that is enough then
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const base = { vertexShader: VS, depthTest: false, depthWrite: false };
  const bright = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: null }, th: { value: threshold } },
    fragmentShader: `uniform sampler2D t; uniform float th; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.4,l),1.); }`
  });
  // the same with the robot in front: he hides the globe's light; of his own only the brightest highlights spill, warm like on film
  const brightLayer = new THREE.ShaderMaterial({
    ...base, uniforms: { t: bright.uniforms.t, th: bright.uniforms.th, tL: { value: rtLayer.texture }, px: { value: new THREE.Vector2() } },
    fragmentShader: `uniform sampler2D t, tL; uniform float th; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th+.4,l);
        vec4 r=(texture2D(tL,vUv+px)+texture2D(tL,vUv-px)+texture2D(tL,vUv+vec2(px.x,-px.y))+texture2D(tL,vUv+vec2(-px.x,px.y)))*.25;
        gl_FragColor=vec4(c*(1.-r.a)+vec3(1.,.86,.72)*smoothstep(.86,1.,min(r.r,min(r.g,r.b)))*.30,1.); }`
  });
  // out of focus, two steps. First to half size, every pixel averages what lies under it; then a round lens opening of twenty samples, which
  // leave no gaps at that size (no dots or stripes in the city lights). Bright spots weigh more: they turn into soft discs instead of fading away
  const tap = 'uniform sampler2D t; uniform vec2 r; varying vec2 vUv; vec4 s=vec4(0.); float q=0.; void nimm(vec4 e){ vec3 c=min(e.rgb,3.); float w=1.+max(c.r,max(c.g,c.b)); s+=vec4(c*w,w); q+=e.a*w; }';   // q: coverage, for the see-through canvas
  const half = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: rtScene.texture }, r: { value: new THREE.Vector2() }, k: { value: 1 } },
    fragmentShader: `${tap} uniform float k; void p(vec2 o){ nimm(texture2D(t,clamp(vUv+o*r,.001,.998)*k)); }
      void main(){ p(vec2(1.)); p(vec2(-1.)); p(vec2(1.,-1.)); p(vec2(-1.,1.)); gl_FragColor=vec4(s.rgb,q)/s.a; }`
  });
  // the same with a figure whose section is being read: the camera lets go of it, it joins the room behind and turns soft (uKlar: 1 sharp, 0 soft; for the two sections in view)
  const halfLayer = new THREE.ShaderMaterial({
    ...base, uniforms: { t: half.uniforms.t, r: half.uniforms.r, k: half.uniforms.k, tL: { value: rtLayer.texture }, uFeldA: { value: null }, uFeldB: { value: null }, uKlar: { value: new THREE.Vector2(1, 1) } },
    fragmentShader: `${tap} uniform float k; uniform sampler2D tL; uniform vec4 uFeldA, uFeldB; uniform vec2 uKlar; void p(vec2 o){ nimm(texture2D(t,clamp(vUv+o*r,.001,.998)*k)); }
      void main(){ p(vec2(1.)); p(vec2(-1.)); p(vec2(1.,-1.)); p(vec2(-1.,1.)); vec4 c=vec4(s.rgb,q)/s.a;
        float u=vUv.y>uFeldA.z&&vUv.y<uFeldA.w?1.-uKlar.x:vUv.y>uFeldB.z&&vUv.y<uFeldB.w?1.-uKlar.y:0.;
        if(u>0.){ vec4 l=vec4(0.); for(int i=0;i<16;i++) l+=texture2D(tL,vUv+(vec2(i%4,i/4)-1.5)*r); l*=u/16.; c=c*(1.-l.a)+l; }
        gl_FragColor=c; }`
  });
  const lens = Array.from({ length: 20 }, (_, i) => { const a = i * 2.3999632, q = Math.sqrt((i + 0.5) / 20); return `p(vec2(${(Math.cos(a) * q).toFixed(4)},${(Math.sin(a) * q).toFixed(4)}));`; }).join('');
  const soft = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: rtHalf.texture }, r: { value: new THREE.Vector2() } },
    fragmentShader: `${tap} void p(vec2 o){ nimm(texture2D(t,vUv+o*r)); } void main(){ ${lens} gl_FragColor=vec4(s.rgb,q)/s.a; }`
  });
  const blur = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } },
    fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb*.2270270270;
        c+=(texture2D(t,vUv+dir*1.3846153846).rgb+texture2D(t,vUv-dir*1.3846153846).rgb)*.3162162162;
        c+=(texture2D(t,vUv+dir*3.2307692308).rgb+texture2D(t,vUv-dir*3.2307692308).rgb)*.0702702703;
        gl_FragColor=vec4(c,1.); }`
  });
  // the levels are summed on the way back up, at low resolution (C_i = w_i * A_i + upsampled C_i+1),
  // so the full-resolution composite reads two textures instead of one per level
  const W = levels > 3 ? [0.3, 0.3, 0.25, 0.15] : [0.3, 0.3, 0.4];
  const up = new THREE.ShaderMaterial({
    ...base, uniforms: { tA: { value: null }, tC: { value: null }, w: { value: 1 }, wc: { value: 1 } },
    fragmentShader: `uniform sampler2D tA, tC; uniform float w, wc; varying vec2 vUv;
      void main(){ gl_FragColor=vec4(texture2D(tA,vUv).rgb*w+texture2D(tC,vUv).rgb*wc,1.); }`
  });
  const text = `uniform sampler2D uMaske, uMaskeAlt; uniform vec4 uText;
      float grenze(float l, float g, float t){ l/=g; l*=l; return mix(1.,pow(1.+l*l,-.25),t); }
      vec2 schrift(){ if(uText.z<=0.) return vec2(0.); vec2 o=vec2(vUv.x,(vUv.y*2.-1.)*uText.x+uText.y), t=texture2D(uMaske,o).rg; return uText.w<1.?mix(texture2D(uMaskeAlt,o).rg,t,uText.w*uText.w*(3.-2.*uText.w)):t; }   // where text stands: tight at the letters, wide around the block
      `;
  const withLayer = `${text}uniform sampler2D tL, tSoft, uMaskeA, uMaskeB; uniform vec4 uFeldA, uFeldB; uniform vec3 uNaht; uniform vec2 uKlar; uniform vec3 uFein; uniform vec2 uLens, uSoft;
      float hell(vec4 c){ return dot(c.rgb,vec3(.3,.6,.1))+.25*c.a; }
      vec4 weich(vec2 u){   // the small soft picture enlarged with a smooth curve (cubic, in four reads), so no pixel grid shows
        vec2 p=u*uSoft-.5, f=fract(p), g=1.-f, a=g*g*g/6., b=(4.-6.*f*f+3.*f*f*f)/6., d=f*f*f/6., m=a+b, n=1.-m, i=p-f, v=(i-.5+b/m)/uSoft, w=(i+1.5+d/n)/uSoft;
        return (texture2D(tSoft,v)*m.x+texture2D(tSoft,vec2(w.x,v.y))*n.x)*m.y+(texture2D(tSoft,vec2(v.x,w.y))*m.x+texture2D(tSoft,w)*n.x)*n.y; }`;
  const lesen = `if(uFein.z<0.){ vec2 h=uFein.xy; r=(texture2D(tL,vUv+h)+texture2D(tL,vUv-h)+texture2D(tL,vUv+vec2(h.x,-h.y))+texture2D(tL,vUv+vec2(-h.x,h.y)))*.25; }   // drawn larger than the canvas: every pixel averages what lies under it
        else if(uFein.z>0.){   // drawn smaller than the canvas: a light sharpening on the way up, held inside the neighbours' range
          vec4 a=texture2D(tL,vUv+vec2(uFein.x,0.)), b=texture2D(tL,vUv-vec2(uFein.x,0.)), d=texture2D(tL,vUv+vec2(0.,uFein.y)), e=texture2D(tL,vUv-vec2(0.,uFein.y));
          r=clamp(r+(r*4.-a-b-d-e)*uFein.z,min(r,min(min(a,b),min(d,e))),max(r,max(max(a,b),max(d,e))));
        } else {   // as fine as the canvas: four samples leave small steps along flat edges, so hard edges get averaged along their own direction; surfaces stay untouched
          vec2 h=uFein.xy; vec4 n=vec4(hell(texture2D(tL,vUv+vec2(-.5,.5)*h)),hell(texture2D(tL,vUv+.5*h)),hell(texture2D(tL,vUv-.5*h)),hell(texture2D(tL,vUv+vec2(.5,-.5)*h)));
          float m=hell(r), lo=min(m,min(min(n.x,n.y),min(n.z,n.w))), hi=max(m,max(max(n.x,n.y),max(n.z,n.w)));
          if(hi-lo>max(.035,hi*.09)){
            vec2 d=vec2(n.z+n.w-n.x-n.y,n.x+n.z-n.y-n.w); d=clamp(d/(min(abs(d.x),abs(d.y))+max(dot(n,vec4(.03)),.008)),-8.,8.)*h;
            vec4 a=.5*(texture2D(tL,vUv-d/6.)+texture2D(tL,vUv+d/6.)), b=.5*a+.25*(texture2D(tL,vUv-d*.5)+texture2D(tL,vUv+d*.5)); float l=hell(b); r=l<lo||l>hi?a:b; }
        }`;
  const compShader = layer => `uniform sampler2D tScene, tGlow; uniform float strength, fade; varying vec2 vUv;
      ${layer ? withLayer : text}
      void main(){
        ${layer ? `vec4 r=texture2D(tL,vUv);
        ${lesen}
        if(vUv.y>uFeldA.z&&vUv.y<uFeldA.w) r*=uKlar.x; else if(vUv.y>uFeldB.z&&vUv.y<uFeldB.w) r*=uKlar.y;
        vec3 c=vec3(0.); if(r.a<.999){ c=weich(vUv).rgb; if(uLens.x<1.) c=mix(texture2D(tScene,vUv).rgb,c,uLens.x); }   // where he covers it the globe costs nothing
        // behind text the robot stays dark enough to read: wide and soft around the block, tight at the line
        float y=vUv.y*2.-1.; vec2 t=vec2(0.); bool welt=(vUv.y>uFeldA.z&&vUv.y<uFeldA.w)||(vUv.y>uFeldB.z&&vUv.y<uFeldB.w);
        if(vUv.y>uFeldA.z&&vUv.y<uFeldA.w) t=texture2D(uMaskeA,vec2(vUv.x,y*uFeldA.x+uFeldA.y)).rg;        // a section with its own world: its own mask
        else if(vUv.y>uFeldB.z&&vUv.y<uFeldB.w) t=texture2D(uMaskeB,vec2(vUv.x,y*uFeldB.x+uFeldB.y)).rg;
        else t=schrift();
        t=min(vec2(1.),t*vec2(1.55,1.18)); float l=dot(r.rgb,vec3(.25,.65,.10));
        r.rgb*=grenze(l,.34,t.y); l=dot(r.rgb,vec3(.25,.65,.10)); r.rgb*=grenze(l,.18,t.x);
        c=c*(1.-r.a)+r.rgb;` : 'vec3 c=texture2D(tScene,vUv).rgb;'}
        c+=texture2D(tGlow,vUv).rgb*strength;
        ${layer ? `if(welt){ l=dot(c,vec3(.25,.65,.10)); c*=grenze(l,.30,t.y); }   // a world behind a block of text: the whole block lies in soft shade, so no edge shows around the lines
        l=dot(c,vec3(.25,.65,.10)); c*=grenze(l,welt?.25:.20,t.x);   // city lights and the bright rim of the globe stay behind the letters too
        c*=min(smoothstep(0.,uNaht.z,abs(vUv.y-uNaht.x)),smoothstep(0.,uNaht.z,abs(vUv.y-uNaht.y)));   // where two sections meet`
        : 'if(uText.z>0.) c*=grenze(dot(c,vec3(.25,.65,.10)),.20,min(1.,schrift().r*1.55));   // the globe alone: its bright rim stays behind the letters'}
        vec3 x=max(c-.8,0.); c=c-x+.22*(1.-exp(-x/.22));
        vec2 q=vUv-.5; c*=1.-.28*dot(q,q);
        c=mix(vec3(.008,.016,.043),c,fade);
        ${layer ? 'c+=(fract(sin(dot(gl_FragCoord.xy+uLens.y,vec2(12.9898,78.233)))*43758.5453)-.5)*.020*(1.-.6*max(c.r,max(c.g,c.b)))*uLens.x;   // film grain, about one percent' : ''}
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;   // no steps in the dark gradients
        gl_FragColor=vec4(c,1.);
      }`;
  // the see-through picture over the owner's clouds: colour with its coverage already multiplied in. uDa: how far each figure has appeared.
  // The shade behind text belongs to the section and travels with it: uKopf = top of the section on the screen, where its text starts below the figure, middle and right edge of a heading beside the figure
  // (distances in screen heights from the section's top); beside the figure a wide soft oval, below it the whole width. No boxes around lines
  const skyShader = `uniform sampler2D tGlow; uniform float strength; uniform vec2 uDa; uniform vec4 uKopfA, uKopfB; uniform float uKante; varying vec2 vUv;
      ${withLayer}
      const float DUNKEL=.52;
      float schatten(vec4 k){ float s=k.x-vUv.y, u=1.-smoothstep(k.y-.17,k.y+.11,s); if(k.w>0.){ vec2 o=vec2(vUv.x/k.w,(s-k.z)/.5); u*=1.-.9*pow(1.-smoothstep(0.,1.,dot(o,o)),1.4); } return DUNKEL*(1.-u); }
      void main(){
        bool a=vUv.y>uFeldA.z&&vUv.y<uFeldA.w, b=!a&&vUv.y>uFeldB.z&&vUv.y<uFeldB.w; vec4 r=texture2D(tL,vUv);
        ${lesen}
        r*=a?uKlar.x:b?uKlar.y:0.;
        vec2 t=vec2(0.); float y=vUv.y*2.-1.; if(a) t=texture2D(uMaskeA,vec2(vUv.x,y*uFeldA.x+uFeldA.y)).rg; else if(b) t=texture2D(uMaskeB,vec2(vUv.x,y*uFeldB.x+uFeldB.y)).rg;
        float eng=t.x; t=min(vec2(1.),t*vec2(1.55,1.18)); float l=dot(r.rgb,vec3(.25,.65,.10)); r.rgb*=grenze(l,.34,t.y); l=dot(r.rgb,vec3(.25,.65,.10)); r.rgb*=grenze(l,.18,t.x);
        vec4 c=weich(vUv)*(1.-r.a)+r; c.rgb+=texture2D(tGlow,vUv).rgb*strength;
        l=dot(c.rgb,vec3(.25,.65,.10)); c.rgb*=grenze(l,.30,t.y); l=dot(c.rgb,vec3(.25,.65,.10)); c.rgb*=grenze(l,.22,t.x);
        c*=min(smoothstep(0.,uNaht.z,abs(vUv.y-uNaht.x)),smoothstep(0.,uNaht.z,abs(vUv.y-uNaht.y)))*(a?uDa.x:b?uDa.y:0.);
        vec3 x=max(c.rgb-.8,0.); c.rgb=c.rgb-x+.22*(1.-exp(-x/.22)); vec2 q=vUv-.5; c.rgb*=1.-.28*dot(q,q);
        float d=mix(schatten(uKopfB),schatten(uKopfA),smoothstep(uFeldA.z-.22,uFeldA.z+.22,vUv.y)), frei=1.-clamp(c.a,0.,1.); c.rgb*=1.-.8*d*(1.-uKlar.x*uKlar.y); d=.64*(1.-(1.-d/.64)*(1.-eng*.85)); float kante=pow(1.-smoothstep(0.,.34,uKante-vUv.y),1.6); d=1.-(1.-d)*(1.-kante); c.rgb*=1.-.94*kante;   // under the stage of the websites the clouds come out of the dark
       
        c.rgb+=frei*d*vec3(.008,.016,.043); c.a=1.-frei*(1.-d);
        c.rgb+=((fract(sin(dot(gl_FragCoord.xy+uLens.y,vec2(12.9898,78.233)))*43758.5453)-.5)*.020+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.)*(1.-frei);
        gl_FragColor=c;
      }`;
  const leer = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); leer.needsUpdate = true;   // no text
  const comp = new THREE.ShaderMaterial({ ...base, uniforms: { tScene: { value: rtScene.texture }, tGlow: { value: null }, strength: { value: strength }, fade: { value: 1 }, uMaske: { value: leer }, uMaskeAlt: { value: leer }, uText: { value: new THREE.Vector4(1, 0, 0, 1) } }, fragmentShader: compShader(false) });
  const compLayer = new THREE.ShaderMaterial({ ...base, uniforms: { ...comp.uniforms, tL: { value: rtLayer.texture }, tSoft: { value: rtSoft.texture }, uSoft: { value: new THREE.Vector2(1, 1) }, uLens: { value: new THREE.Vector2() }, uFein: { value: new THREE.Vector3() },
    uMaskeA: { value: leer }, uMaskeB: { value: leer }, uFeldA: { value: new THREE.Vector4(1, 0, 9, 9) }, uFeldB: { value: new THREE.Vector4(1, 0, 9, 9) }, uNaht: { value: new THREE.Vector3(-9, -9, 0.1) }, uKlar: halfLayer.uniforms.uKlar }, fragmentShader: compShader(true) });
  halfLayer.uniforms.uFeldA = compLayer.uniforms.uFeldA; halfLayer.uniforms.uFeldB = compLayer.uniforms.uFeldB;
  const compSky = new THREE.ShaderMaterial({ ...base, uniforms: { ...compLayer.uniforms, uDa: { value: new THREE.Vector2() }, uKopfA: { value: new THREE.Vector4() }, uKopfB: { value: new THREE.Vector4() }, uKante: { value: 9 } }, fragmentShader: skyShader }); let skyOn = false;
  const all = [bright, brightLayer, half, halfLayer, soft, blur, up, comp, compLayer];

  const size = new THREE.Vector2(), clear = renderer.getClearColor(new THREE.Color());
  let quality = 1, sw = 1, sh = 1, layer = 1, layerOn = false, focus = 0, far = 1;
  function setSize() {
    renderer.getDrawingBufferSize(size);
    const k = sceneScale * quality;
    sw = Math.max(1, Math.round(size.x * k)); sh = Math.max(1, Math.round(size.y * k));
    rtScene.setSize(sw, sh);
    let w = Math.max(1, Math.round(sw * scale)), h = Math.max(1, Math.round(sh * scale));
    for (let i = 0; i < levels; i++) { A[i].setSize(w, h); B[i].setSize(w, h); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); }
    if (layerOn) sizeLayer();
  }
  // the layer may hold LAYER_MAX pixels (a 4K screen at 2x would need twice that, four samples each)
  const LAYER_MAX = 6.5e6, FINE_MAX = 5.2e6;
  // the layer can be drawn finer than the canvas (up to 2x on a computer, 3x on a phone, whose screen is held closer): edges, seams, chains and highlights get smoother.
  // On phones with two samples per pixel then instead of four: more places are really computed, and it takes no more memory
  const fine = () => { const k = Math.min(fein / renderer.getPixelRatio(), Math.sqrt(FINE_MAX / (size.x * size.y))); return k > 1.15 ? k : 1; };
  function sizeLayer() {
    const k = (layer > 1 ? fine() : layer) * Math.min(1, Math.sqrt(LAYER_MAX / (size.x * size.y))), w = Math.max(1, Math.round(size.x * k)), h = Math.max(1, Math.round(size.y * k)), n = fein > 2 && k > 1.01 ? 2 : layerMsaa; if (rtLayer.samples !== n) { rtLayer.dispose(); rtLayer.samples = n; } rtLayer.setSize(w, h);
    const u = compLayer.uniforms, x = Math.max(1, Math.round(sw * FAR / 2)), y = Math.max(1, Math.round(sh * FAR / 2)); rtHalf.setSize(x, y); rtSoft.setSize(x, y); u.uSoft.value.set(x, y); half.uniforms.r.value.set(0.25 / x, 0.25 / y);
    if (k > 1.01) compLayer.uniforms.uFein.value.set(0.25 / size.x, 0.25 / size.y, -1); else compLayer.uniforms.uFein.value.set(1 / w, 1 / h, k < 0.99 ? 0.10 : 0); brightLayer.uniforms.px.value.set(0.25 / A[0].width, 0.25 / A[0].height);
  }
  function alloc() { [rtScene, ...A, ...B].concat(layerOn ? [rtLayer, rtHalf, rtSoft] : []).forEach(r => renderer.initRenderTarget(r)); }
  function draw(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(pass, cam); }

  return {
    setSize,
    strength: comp.uniforms.strength, fade: comp.uniforms.fade,
    // pixels per CSS pixel the 3D scene is drawn with (for point sizes)
    get pixelRatio() { return renderer.getPixelRatio() * sceneScale * quality * far; },
    get quality() { return quality; },
    materials: all,
    setQuality(q) { if (q === quality) return; quality = q; setSize(); alloc(); },
    // the robot's layer: allocated when it is needed (warmLayer), scale = share of the canvas resolution
    get layer() { return layer; },
    get fine() { return fine(); },
    get layerRatio() { return renderer.getPixelRatio() * rtLayer.width / size.x; },
    setLayer(k) { if (k === layer) return; layer = k; if (layerOn) { sizeLayer(); renderer.initRenderTarget(rtLayer); } },
    schrift(mask) { Object.assign(comp.uniforms, mask); Object.assign(compLayer.uniforms, mask); },   // where text stands over the earth and the robot (roboter-wahl.js)
    warmLayer() { if (layerOn) return; layerOn = true; sizeLayer(); [rtLayer, rtHalf, rtSoft].forEach(r => renderer.initRenderTarget(r)); },
    // the focus: 0 on the globe, 1 on the robot. Once the globe is soft it is drawn with fewer pixels (a smaller part of the same target: nothing is allocated on the way)
    set focus(f) { focus = Math.min(1, Math.max(0, f)); far = focus >= 0.25 ? FAR : 1; },
    // the see-through composite is only compiled where the clouds are the backdrop (view "Website")
    warmSky() { if (skyOn) return Promise.resolve(); skyOn = true; const s = new THREE.Scene(), o = new THREE.Mesh(tri, compSky); o.frustumCulled = false; s.add(o); return compileAhead(renderer, s, cam); },
    // compile the pass programs in parallel and allocate every target now, not on the first frame
    warm() {
      alloc();
      const s = new THREE.Scene();
      all.forEach(m => { const o = new THREE.Mesh(tri, m); o.frustumCulled = false; s.add(o); });
      return compileAhead(renderer, s, cam);
    },
    // the light of the picture, blurred (the summed levels): what spills around bright parts
    get glow() { return B[0].texture; },
    // draws the scene with its bloom to the screen, or into target (for the intro's letters)
    // over: { scene, camera } drawn into the layer on top (the robot)
    // welten: { liste: [{ w, unten, oben, maske, a, b }], erde, naht: [y, y], breit } the worlds in view, each cut to its part of the screen (0 = bottom, 1 = top)
    //   an entry may come without a world while that is still loading (w null): a dark room. himmel: see-through over the page's clouds, there it is only its text's shade. kante: lower edge of a stage above the first section, 9 without
    render(scene, camera, target = null, over = null, welten = null) {
      const lay = over || welten, k = lay ? far : 1, w = Math.round(sw * k), h = Math.round(sh * k), teil = (rt, t, b, y) => { const u = Math.round(t.unten * y); rt.scissorTest = true; rt.scissor.set(0, u, b, Math.round(t.oben * y) - u); renderer.setRenderTarget(rt); renderer.clear(); };
      const schrift = comp.uniforms.uMaske.value; comp.uniforms.uText.value.z = !target && (over || !welten || welten.erde) && schrift && schrift !== leer ? 1 : 0;
      const sky = !!(welten && welten.himmel); if (sky) renderer.setClearColor(0x000000, 0);
      rtScene.viewport.set(0, 0, w, h); rtScene.scissorTest = false; renderer.setRenderTarget(rtScene); renderer.clear(); if (!welten || welten.erde) renderer.render(scene, camera); else if (!welten.voll) renderer.render(nichts, cam);   // even an empty picture has to be resolved, or the last frame stays
      if (welten) for (const t of welten.liste) if (t.w || !sky) { teil(rtScene, t, w, h); renderer.render(t.w ? t.w.hinten : nichts, t.w ? t.w.kamera : cam); }
      if (lay) {
        rtLayer.scissorTest = false; renderer.setRenderTarget(rtLayer); renderer.setClearColor(0x000000, 0); renderer.clear(); if (over) renderer.render(over.scene, over.camera);
        if (welten) {
          let da = 0; for (const t of welten.liste) if (t.w || !sky) { teil(rtLayer, t, rtLayer.width, rtLayer.height); renderer.render(t.w ? t.w.vorn : nichts, t.w ? t.w.kamera : cam); da += t.oben - t.unten; }
          // the multisampled picture is only resolved inside the cut; without this the parts no world covers would keep the last frame
          if (!over && da < 0.999) { rtLayer.scissorTest = false; renderer.setRenderTarget(rtLayer); renderer.render(nichts, cam); }
        }
        renderer.setClearColor(clear, 1); rtScene.scissorTest = rtLayer.scissorTest = false;
        const u = compLayer.uniforms, l = welten ? welten.liste : [];
        for (const [i, m, f] of [[0, u.uMaskeA, u.uFeldA], [1, u.uMaskeB, u.uFeldB]]) { const t = l[i]; if (t) { m.value = t.maske || leer; f.value.set(t.a, t.b, t.unten, t.oben); } else f.value.set(1, 0, 9, 9); }
        u.uKlar.value.set(l[0] ? l[0].klar : 1, l[1] ? l[1].klar : 1); const weg = l.some(t => t.klar < 0.999);
        if (sky && l[0]) { const v = compSky.uniforms, z = l[1] || l[0]; v.uDa.value.set(l[0].da, z.da); v.uKopfA.value.set(...l[0].kopf); v.uKopfB.value.set(...z.kopf); v.uKante.value = welten.kante; }
        u.uNaht.value.set(welten ? welten.naht[0] : -9, welten ? welten.naht[1] : -9, welten ? welten.breit : 0.1);
        half.uniforms.k.value = w / sw; draw(weg ? halfLayer : half, rtHalf); soft.uniforms.r.value.set(sh / sw, 1).multiplyScalar(0.0062 * focus); draw(soft, rtSoft); u.uLens.value.set(Math.min(1, focus * 4), lay.grain || 0);
      }
      bright.uniforms.t.value = (lay ? rtSoft : rtScene).texture; draw(lay ? brightLayer : bright, A[0]);
      for (let i = 0; i < levels; i++) {
        const src = i === 0 ? A[0] : A[i - 1];
        blur.uniforms.t.value = src.texture; blur.uniforms.dir.value.set(1 / B[i].width, 0); draw(blur, B[i]);
        blur.uniforms.t.value = B[i].texture; blur.uniforms.dir.value.set(0, 1 / A[i].height); draw(blur, A[i]);
      }
      // back up: B[i] = W[i] * A[i] + B[i+1] (the coarsest level starts the sum on its own)
      let c = A[levels - 1];
      for (let i = levels - 2; i >= 0; i--) {
        up.uniforms.tA.value = A[i].texture; up.uniforms.tC.value = c.texture;
        up.uniforms.w.value = W[i]; up.uniforms.wc.value = i === levels - 2 ? W[levels - 1] : 1;
        draw(up, B[i]); c = B[i];
      }
      comp.uniforms.tGlow.value = c.texture;
      draw(sky ? compSky : lay ? compLayer : comp, target);
    },
    dispose() { rtScene.dispose(); rtLayer.dispose(); rtHalf.dispose(); rtSoft.dispose(); A.concat(B).forEach(r => r.dispose()); all.forEach(m => m.dispose()); compSky.dispose(); tri.dispose(); leer.dispose(); }
  };
}
