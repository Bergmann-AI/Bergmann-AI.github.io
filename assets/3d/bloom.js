/* Light bloom for the globe behind the page: the bright parts spill a soft glow. The scene renders into a
   float target (values above 1 survive) at its own resolution (sceneScale of the canvas, times the
   quality the frame-time governor sets), a bright pass feeds a chain of blurred levels at falling
   resolution, and the composite adds them back at full canvas resolution with a soft highlight shoulder
   instead of a hard clip; the levels are summed at low resolution on the way back up, so the full-size
   composite reads two textures. Phones get fewer, smaller levels. warm() compiles the programs and allocates
   every target ahead of the first use, so the hand-over from the intro never stalls on it.
   The robot has a layer of its own: full canvas resolution and multisampling, 8 bits with dithering (its
   shaders write display values), laid over the globe in the composite. White lacquer would glow all over in a
   bloom, so only its blue light feeds the glow. Under text the composite holds the robot dark enough to read. */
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
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const base = { vertexShader: VS, depthTest: false, depthWrite: false };
  const bright = new THREE.ShaderMaterial({
    ...base, uniforms: { t: { value: null }, th: { value: threshold } },
    fragmentShader: `uniform sampler2D t; uniform float th; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.4,l),1.); }`
  });
  // the same with the robot in front: it hides the globe's light, only its blue parts glow (four taps, thin lines would shimmer)
  const brightLayer = new THREE.ShaderMaterial({
    ...base, uniforms: { t: bright.uniforms.t, th: bright.uniforms.th, tL: { value: rtLayer.texture }, px: { value: new THREE.Vector2() } },
    fragmentShader: `uniform sampler2D t, tL; uniform float th; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th+.4,l);
        vec4 r=(texture2D(tL,vUv+px)+texture2D(tL,vUv-px)+texture2D(tL,vUv+vec2(px.x,-px.y))+texture2D(tL,vUv+vec2(-px.x,px.y)))*.25;
        gl_FragColor=vec4(c*(1.-r.a)+vec3(.18,.52,1.)*smoothstep(.34,.80,r.b-r.r)*.55,1.); }`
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
  const compShader = layer => `uniform sampler2D tScene, tGlow; uniform float strength, fade; varying vec2 vUv;
      ${layer ? 'uniform sampler2D tL, uMaske, uMaskeAlt; uniform vec4 uText; uniform vec3 uFein; float grenze(float l, float g, float t){ l/=g; l*=l; return mix(1.,pow(1.+l*l,-.25),t); }' : ''}
      void main(){
        vec3 c=texture2D(tScene,vUv).rgb;
        ${layer ? `vec4 r=texture2D(tL,vUv);
        if(uFein.z>0.){   // drawn smaller than the canvas: a light sharpening on the way up, held inside the neighbours' range
          vec4 a=texture2D(tL,vUv+vec2(uFein.x,0.)), b=texture2D(tL,vUv-vec2(uFein.x,0.)), d=texture2D(tL,vUv+vec2(0.,uFein.y)), e=texture2D(tL,vUv-vec2(0.,uFein.y));
          r=clamp(r+(r*4.-a-b-d-e)*uFein.z,min(r,min(min(a,b),min(d,e))),max(r,max(max(a,b),max(d,e))));
        }
        // behind text the robot stays dark enough to read: wide and soft around the block, tight at the line
        vec2 o=vec2(vUv.x,(vUv.y*2.-1.)*uText.x+uText.y), t=texture2D(uMaske,o).rg;
        if(uText.w<1.) t=mix(texture2D(uMaskeAlt,o).rg,t,uText.w*uText.w*(3.-2.*uText.w));
        t=min(vec2(1.),t*vec2(1.25,1.10))*uText.z; float l=dot(r.rgb,vec3(.25,.65,.10));
        r.rgb*=grenze(l,.34,t.y); l=dot(r.rgb,vec3(.25,.65,.10)); r.rgb*=grenze(l,.18,t.x);
        c=c*(1.-r.a)+r.rgb;` : ''}
        c+=texture2D(tGlow,vUv).rgb*strength;
        vec3 x=max(c-.8,0.); c=c-x+.22*(1.-exp(-x/.22));
        vec2 q=vUv-.5; c*=1.-.28*dot(q,q);
        c=mix(vec3(.008,.016,.043),c,fade);
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;   // no steps in the dark gradients
        gl_FragColor=vec4(c,1.);
      }`;
  const comp = new THREE.ShaderMaterial({ ...base, uniforms: { tScene: { value: rtScene.texture }, tGlow: { value: null }, strength: { value: strength }, fade: { value: 1 } }, fragmentShader: compShader(false) });
  const compLayer = new THREE.ShaderMaterial({ ...base, uniforms: { ...comp.uniforms, tL: { value: rtLayer.texture }, uFein: { value: new THREE.Vector3() }, uMaske: { value: null }, uMaskeAlt: { value: null }, uText: { value: new THREE.Vector4(1, 0, 0, 1) } }, fragmentShader: compShader(true) });
  const all = [bright, brightLayer, blur, up, comp, compLayer];

  const size = new THREE.Vector2(), clear = renderer.getClearColor(new THREE.Color());
  let quality = 1, sw = 1, sh = 1, layer = 1, layerOn = false;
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
  const LAYER_MAX = 6.5e6;
  function sizeLayer() {
    const k = layer * Math.min(1, Math.sqrt(LAYER_MAX / (size.x * size.y))), w = Math.max(1, Math.round(size.x * k)), h = Math.max(1, Math.round(size.y * k)); rtLayer.setSize(w, h);
    compLayer.uniforms.uFein.value.set(1 / w, 1 / h, k < 0.99 ? 0.10 : 0); brightLayer.uniforms.px.value.set(0.25 / A[0].width, 0.25 / A[0].height);
  }
  function alloc() { [rtScene, ...A, ...B].concat(layerOn ? [rtLayer] : []).forEach(r => renderer.initRenderTarget(r)); }
  function draw(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(pass, cam); }

  return {
    setSize,
    strength: comp.uniforms.strength, fade: comp.uniforms.fade,
    // pixels per CSS pixel the 3D scene is drawn with (for point sizes)
    get pixelRatio() { return renderer.getPixelRatio() * sceneScale * quality; },
    get quality() { return quality; },
    materials: all,
    setQuality(q) { if (q === quality) return; quality = q; setSize(); alloc(); },
    // the robot's layer: allocated when it is needed (warmLayer), scale = share of the canvas resolution
    get layer() { return layer; },
    get layerRatio() { return renderer.getPixelRatio() * rtLayer.width / size.x; },
    setLayer(k) { if (k === layer) return; layer = k; if (layerOn) { sizeLayer(); renderer.initRenderTarget(rtLayer); } },
    warmLayer(mask) { layerOn = true; Object.assign(compLayer.uniforms, mask); sizeLayer(); renderer.initRenderTarget(rtLayer); },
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
      renderer.setRenderTarget(rtScene); renderer.clear(); renderer.render(scene, camera);
      if (over) { renderer.setRenderTarget(rtLayer); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(over.scene, over.camera); renderer.setClearColor(clear, 1); }
      bright.uniforms.t.value = rtScene.texture; draw(over ? brightLayer : bright, A[0]);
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
    dispose() { rtScene.dispose(); rtLayer.dispose(); A.concat(B).forEach(r => r.dispose()); all.forEach(m => m.dispose()); tri.dispose(); }
  };
}
