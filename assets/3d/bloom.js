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
   both together. */
import * as THREE from './three.module.min.js';
import { compileAhead } from './gpu-upload.js';

export function createBloom(renderer, { levels = 4, scale = 0.5, msaa = 0, strength = 0.85, threshold = 0.5, sceneScale = 1, layerMsaa = 4 } = {}) {
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false;
  const pass = new THREE.Scene(); pass.add(quad);
  const cam = new THREE.Camera();
  const type = THREE.HalfFloatType;
  const opt = { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const rtScene = new THREE.WebGLRenderTarget(1, 1, { type, samples: msaa, depthBuffer: true, resolveDepthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const rtLayer = new THREE.WebGLRenderTarget(1, 1, { samples: layerMsaa, depthBuffer: true, resolveDepthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const A = [], B = [];
  for (let i = 0; i < levels; i++) { A.push(new THREE.WebGLRenderTarget(1, 1, opt)); B.push(new THREE.WebGLRenderTarget(1, 1, opt)); }
  const rtHalf = new THREE.WebGLRenderTarget(1, 1, opt), rtSoft = new THREE.WebGLRenderTarget(1, 1, opt), FAR = 0.66;   // the globe out of focus, at half its size; FAR: share of its pixels (each way) that is enough then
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
  const tap = 'uniform sampler2D t; uniform vec2 r; varying vec2 vUv; vec4 s=vec4(0.); void nimm(vec3 c){ c=min(c,3.); float w=1.+max(c.r,max(c.g,c.b)); s+=vec4(c*w,w); }';
  const half = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: rtScene.texture }, r: { value: new THREE.Vector2() }, k: { value: 1 } },
    fragmentShader: `${tap} uniform float k; void p(vec2 o){ nimm(texture2D(t,clamp(vUv+o*r,.001,.998)*k).rgb); }
      void main(){ p(vec2(1.)); p(vec2(-1.)); p(vec2(1.,-1.)); p(vec2(-1.,1.)); gl_FragColor=vec4(s.rgb/s.a,1.); }`
  });
  const lens = Array.from({ length: 20 }, (_, i) => { const a = i * 2.3999632, q = Math.sqrt((i + 0.5) / 20); return `p(vec2(${(Math.cos(a) * q).toFixed(4)},${(Math.sin(a) * q).toFixed(4)}));`; }).join('');
  const soft = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: rtHalf.texture }, r: { value: new THREE.Vector2() } },
    fragmentShader: `${tap} void p(vec2 o){ nimm(texture2D(t,vUv+o*r).rgb); } void main(){ ${lens} gl_FragColor=vec4(s.rgb/s.a,1.); }`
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
  const withLayer = `uniform sampler2D tL, tSoft, uMaske, uMaskeAlt; uniform vec4 uText; uniform vec3 uFein; uniform vec2 uLens, uSoft;
      float grenze(float l, float g, float t){ l/=g; l*=l; return mix(1.,pow(1.+l*l,-.25),t); }
      vec3 weich(vec2 u){   // the small soft picture enlarged with a smooth curve (cubic, in four reads), so no pixel grid shows
        vec2 p=u*uSoft-.5, f=fract(p), g=1.-f, a=g*g*g/6., b=(4.-6.*f*f+3.*f*f*f)/6., d=f*f*f/6., m=a+b, n=1.-m, i=p-f, v=(i-.5+b/m)/uSoft, w=(i+1.5+d/n)/uSoft;
        return (texture2D(tSoft,v).rgb*m.x+texture2D(tSoft,vec2(w.x,v.y)).rgb*n.x)*m.y+(texture2D(tSoft,vec2(v.x,w.y)).rgb*m.x+texture2D(tSoft,w).rgb*n.x)*n.y; }`;
  const compShader = layer => `uniform sampler2D tScene, tGlow; uniform float strength, fade; varying vec2 vUv;
      ${layer ? withLayer : ''}
      void main(){
        ${layer ? `vec4 r=texture2D(tL,vUv);
        if(uFein.z<0.){ vec2 h=uFein.xy; r=(texture2D(tL,vUv+h)+texture2D(tL,vUv-h)+texture2D(tL,vUv+vec2(h.x,-h.y))+texture2D(tL,vUv+vec2(-h.x,h.y)))*.25; }   // drawn larger than the canvas: every pixel averages what lies under it
        else if(uFein.z>0.){   // drawn smaller than the canvas: a light sharpening on the way up, held inside the neighbours' range
          vec4 a=texture2D(tL,vUv+vec2(uFein.x,0.)), b=texture2D(tL,vUv-vec2(uFein.x,0.)), d=texture2D(tL,vUv+vec2(0.,uFein.y)), e=texture2D(tL,vUv-vec2(0.,uFein.y));
          r=clamp(r+(r*4.-a-b-d-e)*uFein.z,min(r,min(min(a,b),min(d,e))),max(r,max(max(a,b),max(d,e))));
        }
        vec3 c=vec3(0.); if(r.a<.999){ c=weich(vUv); if(uLens.x<1.) c=mix(texture2D(tScene,vUv).rgb,c,uLens.x); }   // where he covers it the globe costs nothing
        // behind text the robot stays dark enough to read: wide and soft around the block, tight at the line
        vec2 o=vec2(vUv.x,(vUv.y*2.-1.)*uText.x+uText.y), t=texture2D(uMaske,o).rg;
        if(uText.w<1.) t=mix(texture2D(uMaskeAlt,o).rg,t,uText.w*uText.w*(3.-2.*uText.w));
        t=min(vec2(1.),t*vec2(1.55,1.18))*uText.z; float l=dot(r.rgb,vec3(.25,.65,.10));
        r.rgb*=grenze(l,.34,t.y); l=dot(r.rgb,vec3(.25,.65,.10)); r.rgb*=grenze(l,.18,t.x);
        c=c*(1.-r.a)+r.rgb;` : 'vec3 c=texture2D(tScene,vUv).rgb;'}
        c+=texture2D(tGlow,vUv).rgb*strength;
        ${layer ? 'l=dot(c,vec3(.25,.65,.10)); c*=grenze(l,.25,t.x);   // city lights and the bright rim of the globe stay behind the letters too' : ''}
        vec3 x=max(c-.8,0.); c=c-x+.22*(1.-exp(-x/.22));
        vec2 q=vUv-.5; c*=1.-.28*dot(q,q);
        c=mix(vec3(.008,.016,.043),c,fade);
        ${layer ? 'c+=(fract(sin(dot(gl_FragCoord.xy+uLens.y,vec2(12.9898,78.233)))*43758.5453)-.5)*.020*(1.-.6*max(c.r,max(c.g,c.b)))*uLens.x;   // film grain, about one percent' : ''}
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;   // no steps in the dark gradients
        gl_FragColor=vec4(c,1.);
      }`;
  const comp = new THREE.ShaderMaterial({ ...base, uniforms: { tScene: { value: rtScene.texture }, tGlow: { value: null }, strength: { value: strength }, fade: { value: 1 } }, fragmentShader: compShader(false) });
  const compLayer = new THREE.ShaderMaterial({ ...base, uniforms: { ...comp.uniforms, tL: { value: rtLayer.texture }, tSoft: { value: rtSoft.texture }, uSoft: { value: new THREE.Vector2(1, 1) }, uLens: { value: new THREE.Vector2() }, uFein: { value: new THREE.Vector3() }, uMaske: { value: null }, uMaskeAlt: { value: null }, uText: { value: new THREE.Vector4(1, 0, 0, 1) } }, fragmentShader: compShader(true) });
  const all = [bright, brightLayer, half, soft, blur, up, comp, compLayer];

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
  // on a screen with big pixels (1x to 1.5x) the layer can be drawn finer than the canvas, up to 2x: edges, seams and highlights get smoother
  const fine = () => { const k = Math.min(2 / renderer.getPixelRatio(), Math.sqrt(FINE_MAX / (size.x * size.y))); return k > 1.15 ? k : 1; };
  function sizeLayer() {
    const k = (layer > 1 ? fine() : layer) * Math.min(1, Math.sqrt(LAYER_MAX / (size.x * size.y))), w = Math.max(1, Math.round(size.x * k)), h = Math.max(1, Math.round(size.y * k)); rtLayer.setSize(w, h);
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
    warmLayer(mask) { layerOn = true; Object.assign(compLayer.uniforms, mask); sizeLayer(); [rtLayer, rtHalf, rtSoft].forEach(r => renderer.initRenderTarget(r)); },
    // the focus: 0 on the globe, 1 on the robot. Once the globe is soft it is drawn with fewer pixels (a smaller part of the same target: nothing is allocated on the way)
    set focus(f) { focus = Math.min(1, Math.max(0, f)); far = focus >= 0.25 ? FAR : 1; },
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
    render(scene, camera, target = null, over = null) {
      const k = over ? far : 1, w = Math.round(sw * k), h = Math.round(sh * k);
      rtScene.viewport.set(0, 0, w, h); renderer.setRenderTarget(rtScene); renderer.clear(); renderer.render(scene, camera);
      if (over) {
        renderer.setRenderTarget(rtLayer); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(over.scene, over.camera); renderer.setClearColor(clear, 1);
        half.uniforms.k.value = w / sw; draw(half, rtHalf); soft.uniforms.r.value.set(sh / sw, 1).multiplyScalar(0.0062 * focus); draw(soft, rtSoft); compLayer.uniforms.uLens.value.set(Math.min(1, focus * 4), over.grain || 0);
      }
      bright.uniforms.t.value = (over ? rtSoft : rtScene).texture; draw(over ? brightLayer : bright, A[0]);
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
      draw(over ? compLayer : comp, target);
    },
    dispose() { rtScene.dispose(); rtLayer.dispose(); rtHalf.dispose(); rtSoft.dispose(); A.concat(B).forEach(r => r.dispose()); all.forEach(m => m.dispose()); tri.dispose(); }
  };
}
