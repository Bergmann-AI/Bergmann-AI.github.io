/* Bergmann AI: the intro in front of the page, then the earth turning behind it.

   One timeline value S follows the scroll position:
     0 .. 10   the intro (film.js): the word "Bergmann AI", the turning earth seen through its letters;
               scrolling flies into the letters while the camera pulls back from the horizon to the hero
               picture, until the earth stands alone (S 8.6), then it holds briefly
     10 .. 11  the hero ("KI-Chatbots und Automatisierungen für Betriebe") comes up over the earth
     11        the page: the earth only turns in the background
   From S 8.2 to the end of the choice "Was führt Sie zu mir?" the robot stands in front of the earth
   (roboter.js, roboter-wahl.js): its own scene and camera, drawn into a layer of its own at the full
   resolution of the canvas (3x on phones) and laid over the globe in the composite (bloom.js). It loads
   after the earth and only plays once it is there.
   Scroll: GSAP ScrollTrigger (assets/vendor) reads it, gsap.quickTo smooths S; without GSAP a plain
   scroll listener and an own easing do the same. The globe behind the page gets a light bloom (bloom.js).
   Without WebGL a still of the globe (assets/img/hero-earth-1600.webp) stands in.
   Smoothness: every frame is drawn, in the GSAP ticker right after the tweens (no frame skipping, no
   one-frame lag); the canvas never changes size while scrolling (it is 100lvh, so a phone's address bar
   does not resize it); programs are compiled in parallel and render targets allocated ahead; the earth
   pictures are decoded off the main thread and uploaded in strips (gpu-upload.js); a governor lowers the
   internal resolution step by step when frames come late, the earth first, the robot's layer last.
   ?fps shows the frame rate and both resolutions. */
import * as THREE from './three.module.min.js';
import { createFilm, FLIGHT } from './film.js?v=8';
import { createBloom } from './bloom.js?v=8';
import { createRobot, holeDaten } from './roboter.js?v=8';
import { createStage } from './roboter-wahl.js?v=8';
import { createWelten } from './welten.js?v=8';
import { decodeBest, canStream, stripUploader, compileAhead } from './gpu-upload.js?v=8';

const canvas = document.getElementById('earth3d');
const intro = document.getElementById('intro');
const nav = document.querySelector('.nav');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 700px), (pointer: coarse)').matches;

function fail() {
  if (root.classList.contains('no-3d')) return;
  const y = scrollY, h = intro && intro.offsetParent ? intro.offsetHeight : 0;
  root.classList.add('no-3d'); root.classList.remove('lila-3d');
  if (h && y > 0) scrollTo(0, Math.max(0, y - h));
}

function clamp(x, a = 0, b = 1) { return Math.min(b, Math.max(a, x)); }
function sstep(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function mix(a, b, t) { return a + (b - a) * t; }
function track(pts) { // [[S, value], ...] eased between the keys
  return s => {
    if (s <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], sstep(pts[i - 1][0], pts[i][0], s));
    return pts[pts.length - 1][1];
  };
}
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

let renderer;
function start() {
  // the canvas gets the sharpest pixels the screen has (3x on phones: the owner wants the robot as sharp as
  // possible, 29.12.2026) and keeps them: no resize on the way to the page. The globe behind the page is
  // soft anyway and drawn at its own, lower resolution (bloom.js).
  const dev = window.devicePixelRatio || 1;
  const DPR = Math.min(dev, small ? 3 : 2), BG_DPR = Math.min(dev, 2);
  renderer.setPixelRatio(DPR);
  renderer.debug.checkShaderErrors = /[?&]debug\b/.test(location.search);   // the shaders are fixed; checking them costs a wait on the GPU
  renderer.setClearColor(0x02040b, 1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // shaders write display values directly
  renderer.autoClear = false;
  // multisampling only where pixels are big enough to show stair steps (a desktop screen at 1x)
  const bloom = createBloom(renderer, small
    ? { levels: 3, scale: 0.34, msaa: 0, strength: 0.7, threshold: 0.6, sceneScale: BG_DPR / DPR, layerMsaa: DPR >= 2.5 ? 2 : 4, fein: 3, far: 0.5 }   // at 3x two samples per pixel are enough for clean edges
    : { levels: 4, scale: 0.5, msaa: BG_DPR < 1.5 ? 4 : 0, strength: 0.85, threshold: 0.6, sceneScale: BG_DPR / DPR, fein: 2, far: 0.58 });
  const film = createFilm(renderer);
  // the robot in front of the earth; without DecompressionStream (old browsers) or on a data saver the page stays as it was
  const robot = root.classList.contains('mit-roboter') ? createRobot(renderer, { small, reduce }) : null;
  const stage = robot && createStage({ canvas, robot, reduce }); if (robot) bloom.schrift(robot.maske);
  let welten = null;
  film.warm();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 400);
  const D2R = Math.PI / 180;
  const T = { value: 0 };                   // time in seconds (frozen with reduced motion)
  const SUN = { value: new THREE.Vector3(1, 0.3, 0.2).normalize() };
  const EC = new THREE.Vector3(0, 0.1, 0);
  const rnd = rng(7);

  const starDpr = { value: BG_DPR };
  /* ================= sky: black space, faint stars ================= */
  const sky = new THREE.Group(); scene.add(sky);
  {
    const n = small ? 1200 : 2200, pos = new Float32Array(n * 3), sz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), R = 120;
      pos[i * 3] = R * s * Math.cos(a); pos[i * 3 + 1] = R * u; pos[i * 3 + 2] = R * s * Math.sin(a);
      sz[i] = rnd() < 0.05 ? 2 : 0.6 + rnd() * 0.9;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    const st = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { dpr: starDpr },
      vertexShader: `attribute float aSize; uniform float dpr; varying float vS;
        void main(){ vS=aSize; gl_PointSize=aSize*dpr; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying float vS; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d); gl_FragColor=vec4(.86,.9,1.,a*(.16+.16*vS)); }`
    }));
    st.renderOrder = -9; sky.add(st);
  }

  /* ================= earth: real satellite pictures (4K on desktop, 2K on phones) =================
     day surface, night lights and the cloud layer from NASA Blue Marble / Black Marble based maps
     (Solar System Scope, CC BY 4.0). Lit in linear light: soft terminator, sunlight reddened where it
     grazes, darker deep ocean with a sun glint, cloud shadows, city lights dimmed under clouds, and the
     air seen through toward the limb. */
  const earthTilt = new THREE.Group(); earthTilt.position.copy(EC); earthTilt.rotation.z = 0.3; scene.add(earthTilt);
  const EU = { tDay: { value: null }, tNight: { value: null }, tClouds: { value: null }, sunDir: SUN, uTime: T, uLights: { value: 1 }, uDay: { value: 1 }, uReady: { value: 0 } };
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, small ? 128 : 192, small ? 64 : 96), new THREE.ShaderMaterial({
    uniforms: EU,
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D tDay, tNight, tClouds; uniform vec3 sunDir; uniform float uTime, uLights, uDay, uReady; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        vec3 N=normalize(vN), V=normalize(cameraPosition-vW), L=sunDir;
        float ndl=dot(N,L), mu=max(dot(N,V),0.);
        vec2 uv=vec2(vUv.x,1.-vUv.y);   // the maps are stored top row first
        vec3 ground=pow(texture2D(tDay,uv).rgb,vec3(2.2));
        float ocean=smoothstep(.03,.12,ground.b-max(ground.r,ground.g));
        ground=mix(ground,ground*vec3(.28,.45,.7),ocean*.75);                    // open ocean is darker than the map
        float cl=smoothstep(.1,.9,texture2D(tClouds,uv+vec2(uTime*.0009,0.)).r);  // clouds drift slowly
        float sh=smoothstep(.1,.9,texture2D(tClouds,uv+vec2(uTime*.0009+.0025,-.0015)).r);
        // sunlight, reddened where it grazes through the air
        float tw=(1.-smoothstep(0.,.14,ndl))*smoothstep(-.08,.02,ndl);
        vec3 sun=mix(vec3(1.,.97,.93),vec3(1.,.5,.26),tw*.45);
        float dif=clamp((ndl+.03)/1.03,0.,1.);
        vec3 col=ground*sun*dif*1.7*(1.-sh*.4);
        vec3 H=normalize(L+V);
        col+=sun*pow(max(dot(N,H),0.),110.)*ocean*(1.-cl)*smoothstep(0.,.2,ndl)*.55;  // glint on the sea
        vec3 cloud=vec3(.9,.92,.95)*sun*clamp((ndl+.08)/1.08,0.,1.)*1.45;
        col=mix(col,cloud,cl*.94);
        // night side: city lights, dimmed under clouds; cloud tops faintly lit by the moon
        float night=1.-smoothstep(-.16,.03,ndl);
        vec3 lights=pow(max(texture2D(tNight,uv).rgb-vec3(.055,.06,.11),0.)*1.15,vec3(2.2));   // the lights only, without the map's blue ground
        col+=lights*vec3(1.,.92,.8)*2.6*uLights*night*(1.-cl*.8);
        col+=vec3(.003,.005,.009)*cl*night;
        // looking through the air: blue in-scatter toward the limb on the lit side, a warm band at dawn
        float path=1./(mu*.88+.12);
        float lit=smoothstep(-.25,.3,ndl);
        vec3 air=vec3(.1,.27,.8)*(1.-exp(-path*.07))*lit*1.1+vec3(1.,.42,.16)*tw*(1.-exp(-path*.05))*.6;
        col=col*exp(-path*.03*lit)+air;
        col*=uDay*uReady;
        gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.);
      }`
  }));
  earthTilt.add(earth);
  // the air around the limb: a thin glow, blue where the sun reaches it, warm at sunrise, brighter toward the sun
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.07, 128, 64), new THREE.ShaderMaterial({
    uniforms: { sunDir: SUN, uC: { value: EC }, uReady: EU.uReady }, side: THREE.BackSide, ...ADD,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 sunDir, uC; uniform float uReady; varying vec3 vW;
      void main(){
        vec3 rd=normalize(vW-cameraPosition); float t=dot(uC-cameraPosition,rd);
        vec3 P=cameraPosition+rd*t; float b=length(P-uC);
        float h=max(b-1.,0.);
        float dens=exp(-h/.016)*(1.-smoothstep(.055,.07,h));
        vec3 n=normalize(P-uC); float s=dot(n,sunDir);
        vec3 blue=vec3(.22,.48,1.)*smoothstep(-.2,.4,s);
        vec3 dawn=vec3(1.,.45,.18)*exp(-pow((s-.02)/.13,2.));
        float fwd=pow(max(dot(rd,sunDir),0.),6.);
        vec3 c=(blue+dawn*.6)*(.55+fwd*2.5)*dens*uReady;
        gl_FragColor=vec4(c,1.);
      }`
  }));
  earthTilt.add(atmo);

  // the same earth, small, for a world behind a section (welten-katalog.js, uhr): own sun, drawn into the sharp layer, so its air must not touch the layer's coverage
  function kleineErde(r, licht) {
    const sun = { value: new THREE.Vector3(...licht).normalize() }, hell = { value: 1 }, kam = { value: new THREE.Vector3() }, mitte = { value: new THREE.Vector3() }, gruppe = new THREE.Group();
    const m = earth.material.clone(); m.uniforms = { ...EU, sunDir: sun, uLights: { value: 1.25 }, uDay: hell }; const k = new THREE.Mesh(earth.geometry, m); k.scale.setScalar(r);
    const a = atmo.material.clone(); a.uniforms = { sunDir: sun, uC: mitte, uReady: EU.uReady, uDay: hell, uR: { value: r } };
    a.fragmentShader = a.fragmentShader.replace('uniform float uReady;', 'uniform float uReady, uDay, uR;').replace('max(b-1.,0.)', 'max(b/uR-1.,0.)*.55').replace('*dens*uReady', '*dens*uReady*uDay');
    Object.assign(a, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    const l = new THREE.Mesh(atmo.geometry, a); l.scale.setScalar(r * 1.06); l.renderOrder = 2; gruppe.add(k, l); [k, l].forEach(x => { x.frustumCulled = false; });
    return { gruppe, stoffe: [m, a], dreh(w, kamera, h) { k.rotation.y = w; hell.value = h; gruppe.updateMatrixWorld(true); gruppe.getWorldPosition(mitte.value); } };
  }
  const sterne = n => { const g = sky.children[0].geometry.clone(); g.setDrawRange(0, n); const p = new THREE.Points(g, sky.children[0].material); p.scale.setScalar(.3); p.frustumCulled = false; p.renderOrder = -9; return p; };

  /* ================= sun: soft glare beyond the limb and a star burst on it ================= */
  function spriteTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d'), 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; }
  const glare = new THREE.Sprite(new THREE.SpriteMaterial({
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    map: spriteTex((g, h) => { const r = g.createRadialGradient(h, h, 0, h, h, h); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.05, 'rgba(220,238,255,.9)'); r.addColorStop(0.2, 'rgba(110,165,255,.42)'); r.addColorStop(0.5, 'rgba(50,100,255,.12)'); r.addColorStop(1, 'rgba(30,70,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 2 * h, 2 * h); })
  }));
  const burst = new THREE.Sprite(new THREE.SpriteMaterial({
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true,
    map: spriteTex((g, h) => {
      const r = g.createRadialGradient(h, h, 0, h, h, h * 0.5); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.08, 'rgba(235,245,255,.95)'); r.addColorStop(0.3, 'rgba(140,190,255,.35)'); r.addColorStop(1, 'rgba(60,120,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 2 * h, 2 * h);
      g.globalCompositeOperation = 'lighter';
      for (const [ang, len, wd, al] of [[0, 1, 5, 0.9], [90, 0.55, 4, 0.55], [30, 0.36, 2, 0.35], [150, 0.36, 2, 0.35], [60, 0.28, 2, 0.25], [120, 0.28, 2, 0.25]]) {
        g.save(); g.translate(h, h); g.rotate(ang * D2R);
        const lg = g.createLinearGradient(-h * len, 0, h * len, 0); lg.addColorStop(0, 'rgba(120,170,255,0)'); lg.addColorStop(0.5, `rgba(235,245,255,${al})`); lg.addColorStop(1, 'rgba(120,170,255,0)');
        g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, h * len, wd, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
    })
  }));
  burst.renderOrder = 50; scene.add(glare, burst);

  /* ================= camera: from close under the end frame back to the page globe ================= */
  const V3 = () => new THREE.Vector3();
  let aspect = 1, fovV = 38;
  // camera at (az, el, d) from the earth centre, which then appears at screen angle (ox, oy)
  function aim(o) {
    const el = o.el * D2R, az = o.az * D2R, u = V3().set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const pos = EC.clone().addScaledVector(u, o.d), v = u.clone().negate();
    const U0 = V3().set(0, 1, 0).addScaledVector(v, -v.y).normalize(), R0 = V3().crossVectors(v, U0);
    const F = v.clone().addScaledVector(R0, -Math.tan(o.ox * D2R)).addScaledVector(U0, -Math.tan(o.oy * D2R)).normalize();
    return { pos, F, U: U0.clone().addScaledVector(F, -U0.dot(F)).normalize() };
  }
  const L = (p, l) => mix(p, l, sstep(0.75, 1.45, aspect));   // portrait value, landscape value
  let K0, K1;
  function evalShots() {
    K0 = aim({ az: -95, el: 10, d: L(2.4, 2.05), ox: L(2, 5), oy: L(-25.6, -28.5) });   // close: the lit limb and the sunrise run through the word, toward "AI"
    K1 = aim({ az: -110, el: 14, d: L(5.4, 4.6), ox: 0, oy: L(-7, -4.5) });       // behind the page
  }
  const camPos = V3(), camF = V3(), camU = V3(), _d = V3(), _l = V3();
  function shotAt(t) {
    const e = sstep(0, 1, t), d0 = K0.pos.distanceTo(EC), d1 = K1.pos.distanceTo(EC);
    _d.copy(K0.pos).sub(EC).normalize().lerp(_l.copy(K1.pos).sub(EC).normalize(), e).normalize();
    camPos.copy(EC).addScaledVector(_d, Math.exp(mix(Math.log(d0), Math.log(d1), e)));
    camF.copy(K0.F).lerp(K1.F, e).normalize();
    camU.copy(K0.U).lerp(K1.U, e); camU.addScaledVector(camF, -camU.dot(camF)).normalize();
  }

  /* ================= scroll -> timeline ================= */
  const HOLD = 0.4;   // the earth stands a moment before the page comes up
  let introTop = 0, introLen = 1, S = reduce ? 11 : 0, target = S, auto = reduce ? 1 : 0, bgSpin = 0, lastY = scrollY, depth = 0, depthT = 0;
  // the sticky view is 100svh: a stable height, unlike innerHeight while a phone's address bar moves
  const view = intro && intro.querySelector('.intro__view');
  let vh = innerHeight;
  function measure() {
    const on = intro && intro.offsetParent !== null && getComputedStyle(intro).display !== 'none';
    vh = (on && view && view.offsetHeight) || innerHeight;
    if (on) { introTop = intro.getBoundingClientRect().top + scrollY; introLen = Math.max(1, intro.offsetHeight - vh); }
    else { introTop = 0; introLen = 0; }
    if (stage) stage.messe();
    if (welten) welten.messe();
  }
  function readScroll() {
    if (reduce) { target = 11; return; }
    const y = scrollY;
    if (!introLen) target = 11;
    else {
      const f = (y - introTop) / introLen;
      target = f <= 1 ? clamp(f * (10 + HOLD), 0, 10) : 10 + clamp((y - introTop - introLen) / (vh * 0.8));
    }
    // below the hero the page is text: the earth steps back a little
    depthT = clamp((y - introTop - introLen - vh * 1.2) / vh);
    bgSpin += (y - lastY) * 0.00025 * sstep(FLIGHT[1] - 0.6, FLIGHT[1] + 0.8, S); lastY = y;
  }
  // GSAP ScrollTrigger reads the scroll (and re-measures on layout changes); quickTo smooths S
  const G = window.gsap, ST = window.ScrollTrigger, prox = { s: S };
  let sTo = null;
  if (G && ST && intro && !reduce) {
    G.registerPlugin(ST);
    sTo = G.quickTo(prox, 's', { duration: 0.85, ease: 'power3.out' });
    ST.create({ trigger: intro, start: 'top top', endTrigger: '#start', end: 'bottom top', onRefresh: () => { measure(); onScroll(); } });
  }
  function onScroll() {
    readScroll();
    if (!sTo) return;
    const d = target - prox.s;   // a jump (anchor link) plays at most 1.6 scenes
    if (Math.abs(d) > 1.6) sTo(target, target - Math.sign(d) * 1.6); else sTo(target);
  }
  addEventListener('scroll', onScroll, { passive: true });

  // sized by the canvas box (100vw x 100lvh): a phone's address bar showing or hiding changes innerHeight,
  // not the canvas, so nothing is reallocated while scrolling
  let cw = 0, ch = 0;
  // the globe with its bloom, drawn into this while the word lies over it
  const live = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const buf = new THREE.Vector2();
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w !== cw || h !== ch) {
      cw = w; ch = h;
      renderer.setSize(w, h, false); bloom.setSize();
      renderer.getDrawingBufferSize(buf); live.setSize(buf.x, buf.y);
      if (warmed) { bloom.warm().catch(() => {}); renderer.initRenderTarget(live); }
      aspect = w / h; fovV = mix(58, 38, sstep(0.6, 1.4, aspect));
      camera.aspect = aspect; camera.fov = fovV; camera.updateProjectionMatrix();
      // the film fills the screen under the opaque header
      const top = nav ? Math.min(nav.offsetHeight, h * 0.2) : 0;
      if (!reduce) film.use(aspect < 0.95 ? 'two' : 'one');   // without motion there is no intro, so no word
      film.setAspect(w / (h - top), top / h);
      evalShots();
      if (robot) robot.resize(aspect);
    }
    measure(); readScroll();
  }
  let warmed = false, robotReady = false;
  addEventListener('resize', resize);
  resize();
  S = prox.s = target;

  // ahead of the hand-over: compile every program in parallel and allocate the render targets, so the
  // first frame of the globe does not stall
  const idle = window.requestIdleCallback || (f => setTimeout(f, 400));
  // a program's first use reads back its uniforms and attributes (a wait on the GPU): done here as well
  const firstUse = list => list.forEach(m => { const p = renderer.properties.get(m).currentProgram; if (p) { p.getUniforms(); p.getAttributes(); } });
  const mats = o => { const m = []; o.traverse(x => { if (x.material) m.push(x.material); }); return m; };
  // the 3D worlds behind the sections (welten.js): each loads shortly before its section comes into view
  if (robot && document.querySelector('[data-welt]')) welten = createWelten({ renderer, canvas, bloom, small, reduce, firstUse, teile: { erde: kleineErde, sterne }, fehler: e => { if (/[?&]debug\b/.test(location.search)) console.error(e); } });
  idle(() => {
    update3d(10.6, 0);
    compileAhead(renderer, scene, camera).then(() => {
      firstUse(mats(scene));
      // a dress rehearsal into a 4 x 4 target uploads the geometry and binds everything once
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); rt.dispose();
    }).catch(() => {});
    bloom.warm().then(() => firstUse(bloom.materials)).catch(() => {});
    renderer.initRenderTarget(live);
    warmed = true;
  }, { timeout: 1500 });
  // the earth pictures: seen through the letters from the start, so loaded at once, decoded off the main
  // thread and uploaded a strip per frame (see frame()); until then the letters show their glass alone
  const uploads = [], earthTex = [];
  const maps = [['day', 'tDay'], ['night', 'tNight'], ['clouds', 'tClouds']];
  const mapUrl = n => new URL(`./earth-${n}-${small ? '2k' : '4k'}`, import.meta.url).href;   // without the ending: .avif, else .webp
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let ready = false, readyAt = 0;
  const isReady = () => { ready = true; readyAt = performance.now(); loadRobot(); };
  // the robot comes last: model, programs and buffers are prepared in idle time, long before it shows
  let robotAsked = false;
  function loadRobot() {
    if (!robot || robotAsked) return; robotAsked = true;
    idle(() => robot.lade().then(() => { bloom.warmLayer(); return Promise.all([compileAhead(renderer, robot.scene, robot.camera), bloom.warm()]); }).then(async () => {
      firstUse(robot.materialien()); firstUse(bloom.materials);
      // the dress rehearsal, one mesh per frame: the buffers go up in small portions
      const rt = new THREE.WebGLRenderTarget(4, 4), parts = []; robot.scene.traverse(o => { if (o.isMesh) parts.push([o, o.visible, o.frustumCulled]); });
      for (const p of parts) {
        await new Promise(requestAnimationFrame);
        parts.forEach(([o]) => { o.visible = o === p[0]; o.frustumCulled = false; });
        renderer.setRenderTarget(rt); renderer.render(robot.scene, robot.camera); renderer.setRenderTarget(null);
        parts.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
      }
      rt.dispose(); robotReady = true;
    }).catch(e => { if (/[?&]debug\b/.test(location.search)) console.error(e); }), { timeout: 2500 });
  }
  // older browsers, or when streaming fails: one upload per map, done as soon as it is loaded rather
  // than on the first globe frame
  function viaLoader() {
    uploads.forEach(u => u.dispose()); uploads.length = 0;
    let left = maps.length;
    maps.forEach(([n, key]) => {
      const tex = new THREE.TextureLoader().load(mapUrl(n) + '.webp', () => { renderer.initTexture(tex); if (--left === 0) isReady(); });
      tex.colorSpace = THREE.NoColorSpace; tex.flipY = false; tex.anisotropy = aniso; tex.wrapS = THREE.RepeatWrapping;
      EU[key].value = tex; earthTex.push(tex);
    });
  }
  if (!canStream) viaLoader();
  else Promise.all(maps.map(([n]) => decodeBest(mapUrl(n)))).then(bitmaps => {
    if (robot) holeDaten().catch(() => {});   // the line is free now: the robot's files come while the earth goes up to the graphics chip (an error shows in loadRobot)
    bitmaps.forEach((b, i) => { const up = stripUploader(renderer, b, { rows: small ? 128 : 96, repeatS: true, aniso }); EU[maps[i][1]].value = up.texture; uploads.push(up); earthTex.push(up); });
  }, viaLoader);

  /* ================= per frame ================= */
  // over the flight (0..1): the sun stands just behind the limb, a lit crescent, the rest night
  const sunLight = track([[0, 20], [1, 34]]), burstK = track([[0, 0.7], [1, 0.38]]);
  const sunAlpha = g => mix(L(-6, -24), -48, sstep(0, 1, g));   // phones: the sunrise sits between "Bergmann" and "AI"
  const v = V3(), w = V3(), sdir = V3(), lim = V3(), look = V3();
  function sun(alphaDeg, lightOff, gain) {
    v.copy(EC).sub(camera.position); const d = v.length(); v.normalize();
    const th = Math.asin(Math.min(0.999, 1 / d));
    w.copy(camU).addScaledVector(v, -camU.dot(v)).normalize().applyAxisAngle(v, -alphaDeg * D2R);
    const pl = th + lightOff * D2R;
    SUN.value.copy(v).multiplyScalar(Math.cos(pl)).addScaledVector(w, Math.sin(pl)).normalize();
    const limbDist = Math.sqrt(Math.max(d * d - 1, 1e-4));
    lim.copy(v).multiplyScalar(Math.cos(th)).addScaledVector(w, Math.sin(th));
    burst.position.copy(camera.position).addScaledVector(lim, limbDist * 0.985);
    burst.scale.setScalar(limbDist * 0.42 * Math.min(gain, 1.2));
    burst.material.opacity = clamp(gain) * EU.uReady.value;
    sdir.copy(v).multiplyScalar(Math.cos(th + 0.035)).addScaledVector(w, Math.sin(th + 0.035));
    glare.position.copy(camera.position).addScaledVector(sdir, 80);
    glare.scale.setScalar(80 * 0.45);
    glare.material.opacity = clamp(gain * 0.5) * EU.uReady.value;
    glare.visible = burst.visible = gain > 0.01;
  }

  /* A hand on the globe (owner, 30.12.2026: „hier und da mal paar 3D-Funktionen“): In the opening a sideways drag, or a swipe on a phone,
     turns the earth under the hand; let go, it runs on and settles. Up and down still scrolls, text and buttons stay what they are */
  const hand = { id: -1, x: 0, y: 0, dx: 0, on: false, v: 0 };
  if (!reduce) {
    const free = t => t && t.closest && t.closest('#intro, #start') && !t.closest('a, button, h1, p'), off = () => { hand.id = -1; if (hand.on) { hand.on = false; root.classList.remove('erde-gefasst'); } };
    addEventListener('pointerdown', e => { if (e.isPrimary && e.button <= 0 && free(e.target)) { hand.id = e.pointerId; hand.x = e.clientX; hand.y = e.clientY; hand.v = hand.dx = 0; } }, { passive: true });
    addEventListener('mousedown', e => { if (e.button === 0 && free(e.target)) e.preventDefault(); });   // no text is marked while the globe is held
    addEventListener('pointermove', e => {
      if (e.pointerId !== hand.id) return;
      if (!hand.on) { const a = Math.abs(e.clientX - hand.x), b = Math.abs(e.clientY - hand.y); if (Math.max(a, b) < 6) return; if (a < b) return off(); hand.on = true; hand.x = e.clientX; root.classList.add('erde-gefasst'); }
      hand.dx += e.clientX - hand.x; hand.x = e.clientX;
    }, { passive: true });
    for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, off, { passive: true });
  }
  function handOn(dt) {
    if (hand.on) { const w = hand.dx * (camera.position.distanceTo(EC) - 1) * 2 * Math.tan(fovV * D2R / 2) / ch; hand.dx = 0; bgSpin += w; hand.v += (clamp(w / Math.max(dt, 0.004), -3, 3) - hand.v) * 0.35; }   // the ground under the pointer moves as far as the pointer
    else if (hand.v) { bgSpin += hand.v * dt; hand.v *= Math.exp(-dt * 1.2); if (Math.abs(hand.v) < 0.003) hand.v = 0; }
  }

  function update3d(s, dt) {
    handOn(dt);
    const g = film.progress(s);   // the camera follows the flight: from the horizon back to the hero picture
    depth += (depthT - depth) * Math.min(1, dt * 3);
    EU.uLights.value = mix(1.1, 0.75, g) * (1 - 0.45 * depth);
    EU.uDay.value = 1 - 0.35 * depth;
    bgSpin += dt * 0.032 * (reduce ? 0 : 1);   // the earth turns all the time
    earth.rotation.y = 3.5 + bgSpin + T.value * 0.004;
    shotAt(g);
    camera.position.copy(camPos); camera.up.copy(camU); camera.lookAt(look.copy(camPos).add(camF));
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    sun(sunAlpha(g), sunLight(g), burstK(g) * (1 - 0.5 * depth));
  }

  /* ================= governor: the figures keep the full sharpness of the screen, always =================
     (owner, 31.12.2026: his iPhone showed them at 0.6x, although fewer pixels did not make them faster.)
     Everything starts at the full resolution of the screen (step 1). When frames come late, only what nobody sees gives
     way: the picture behind the figure, which is out of focus anyway, how far the parts look for their neighbours in the
     reflections, the figure's mirror image in the floor. On 3x phones the figure may go down to 2.25x, never lower. Only below
     24 frames a second there is one more step. Step 0 draws the figure finer than the screen (bloom.js, fine), where the
     graphics chip has room for it.
     Going down has to pay off: if the lowest step is hardly faster than step 1, pixels are not what costs time (energy saving
     with 30 frames, a busy phone), and it goes back up and stays there. A calm second is enough to try one step up.
     Frames while something loads say nothing about the graphics chip and do not count. Earth, robot and worlds are different
     loads, each keeps its own step. The display's frame time is what frames take when they come in time (a low percentile). */
  const TIEF = Math.min(1, 2.25 / DPR), ERDE = DPR < 1.5 ? 0.85 : 0.7, STEPS = [[1, 2, 0, 1], [1, 1, 1, 1], [0.8, 1, 2, 0.9], [0.66, 1, 4, 0.8], [0.55, TIEF, 5, ERDE], [0.5, Math.max(0.75, Math.min(1, 1.5 / DPR)) * TIEF, 6, ERDE]], NOT = STEPS.length - 1;   // [picture behind, figure, saving inside the worlds (welten.js), the earth when she is the picture]
  const load = () => ({ step: 1, at: 0, up: -1e9, wait: 2500, fest: 0, ruh: 45000, oben: 0, feinNein: 0 }), gov = { hist: [], now: null, lade: 0, robot: load(), welt: load(), earth: load(), off: /[?&]gov=(0|fein)\b/.test(location.search) };   // ?gov=0: fixed resolution, for measuring; ?gov=fein: the finer layer, fixed
  function setStep(k, figur) { const [e, r, w, erde] = STEPS[k]; bloom.setQuality(figur ? e : erde); if (figur) bloom.setLayer(r); if (welten) welten.sparen(w); }   // without a figure the layer keeps its size: nothing is allocated when it comes back
  if (/[?&]gov=fein\b/.test(location.search)) bloom.setLayer(2);
  function governor(now, ms, figur, weltOn) {
    if (reduce || gov.off) return;
    const l = weltOn ? gov.welt : figur ? gov.robot : gov.earth, h = gov.hist;
    if (l !== gov.now) { gov.now = l; l.at = now; h.length = 0; setStep(l.step, figur); return; }
    if (uploads.length || robot && !robotReady || welten && welten.laedt) gov.lade = now;
    if (ms > 250 || now - gov.lade < 700) { h.length = 0; return; }   // a hidden tab, a long task or loading
    h.push(ms); if (h.length > 60) h.shift();
    if (h.length < 40) return;
    const s = h.slice().sort((a, b) => a - b), goal = l.step < 3 ? clamp(s[Math.floor(s.length * 0.15)], 6.9, 16.9) : 16.9;
    const late = h.filter(x => x > goal * 1.4).length / h.length, med = s[s.length >> 1], mittel = h.reduce((a, b) => a + b, 0) / h.length;
    if (late > 0.3) {
      if (now < l.fest) return;
      if (now - l.up < 5000) { l.wait = Math.min(60000, l.wait * 2.5); l.up = -1e9; if (l.step === 0) l.feinNein++; }   // the last try upwards did not hold
      if (l.step <= 1) l.oben = mittel;
      if (l.step < NOT - 1) l.step++;
      else if (mittel > l.oben * 0.85) { l.step = 1; l.fest = now + l.ruh; l.ruh *= 4; }   // hardly faster than with everything on: sharpness is worth more
      else if (l.step < NOT && med > 42) l.step++;
      else return;
    } else if (late < 0.1 && h.length >= 60 && l.step > 1 && now - l.at > l.wait) { l.step--; l.up = now; }
    else if (late < 0.1 && l.step === 1 && l !== gov.earth && l.feinNein < 3 && now >= l.fest && now - l.at > (l.wait > 2500 ? l.wait : 1200) && bloom.fine > 1 && gpu.room(goal)) { l.step = 0; l.up = now; }
    else return;
    l.at = now; h.length = 0; setStep(l.step, figur);
  }

  // How long the graphics chip works on a frame, where the browser tells (Chrome, Edge). The finer layer is only tried when there is
  // clearly room for it; where nothing is known it is simply tried, and the governor takes it back if frames come late.
  const gpu = (() => {
    const gl = renderer.getContext(), x = gl.getExtension('EXT_disjoint_timer_query_webgl2'), ms = []; let q = null, open = false;
    return {
      begin() { if (x && !q && ms.length < 12) { q = gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, q); open = true; } },
      end() { if (open) { gl.endQuery(x.TIME_ELAPSED_EXT); open = false; } else if (q && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(x.GPU_DISJOINT_EXT)) ms.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); q = null; } },
      room(goal) { if (!x) return true; if (ms.length < 12) return false; const m = ms.slice().sort((a, b) => a - b)[8]; return m * bloom.fine ** 2 < goal * 0.7; }
    };
  })();

  /* ================= ?fps: frame rate overlay for checking on a real device ================= */
  const meter = /[?&]fps\b/.test(location.search) ? (() => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:8px;top:84px;z-index:9999;padding:6px 9px;border-radius:8px;background:rgb(0 0 0 / .72);color:#8fe3ff;font:12px/1.35 ui-monospace,Menlo,monospace;pointer-events:none;white-space:pre';
    document.body.append(el);
    const ms = []; let t0 = performance.now(), n = 0;
    const zeig = now => {
      n++; ms.push(now - (ms.t || now)); ms.t = now; if (ms.length > 240) ms.shift();
      if (now - t0 < 500) return;
      const h = ms.slice(1).sort((a, b) => a - b), p = f => (h[Math.floor(h.length * f)] || 0).toFixed(1);
      el.textContent = `${Math.round(n * 1000 / (now - t0))} fps · ${p(0.5)} ms · p95 ${p(0.95)} ms\nFigur ${bloom.layerRatio.toFixed(2)}x · Bildschirm ${dev}x · Stufe ${gov.now ? gov.now.step : 1}\nHintergrund ${bloom.pixelRatio.toFixed(2)}x · Rechnen ${(zeig.js / n).toFixed(1)} ms`;
      t0 = now; n = 0; zeig.js = 0;
    };
    zeig.js = 0; return zeig;
  })() : null;

  let visible = !document.hidden, last = performance.now(), born = 0, frames = 0, covered = false, overClouds = false, inWorld = false, robotOn = false, weltOn = false;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) last = performance.now(); });
  function frame(now) {
    if (!visible) return;
    // the sky stage of the websites (assets/himmel) fills the whole screen: nothing of the globe shows, nothing is drawn
    // view "Website" below that stage: the owner's evening clouds are the backdrop, a picture of the page; the canvas over them is see-through
    const lila = root.classList.contains('lila-on');
    if (root.classList.contains('sky-cover') || lila && !welten) { covered = true; return; }
    if (covered) { covered = false; last = now; }
    const ms = now - last;
    const dt = Math.min(0.05, ms / 1000); last = now;
    if (meter) meter(now);
    governor(now, ms, robotOn || weltOn, weltOn);
    // the earth pictures go up in strips, one picture after the other: one strip per 8 ms the frame has taken (120 Hz one, 60 Hz two, slower screens four)
    for (let n = clamp(Math.round(ms / 8.3), 1, 4); n > 0 && uploads.length; n--) {
      if (uploads[0].step()) { uploads.shift(); if (!uploads.length) isReady(); break; }
      if (uploads[0].failed) { viaLoader(); break; }
    }
    if (!reduce) T.value += dt;
    EU.uReady.value = readyAt ? sstep(0, 700, performance.now() - readyAt) : 0;   // the earth fades in over real time once the maps are up
    if (lila) {
      const W = welten.bild(dt, true); robotOn = false; weltOn = !!(W && W.liste.length); bloom.focus = 1; renderer.setRenderTarget(null);
      if (weltOn) bloom.render(null, null, null, null, W); else { renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.setClearColor(0x02040b, 1); }
      if (!overClouds) { overClouds = true; canvas.classList.add('is-ready', 'ist-himmel'); }
      if (W && W.bereit) root.classList.add('lila-3d');   // from here on the canvas lays the shade behind the text, the clouds may shine (index.html)
      return;
    }
    if (overClouds) { overClouds = false; canvas.classList.remove('ist-himmel'); root.classList.remove('lila-3d'); }
    if (!born && film.ready) born = now;   // the word arrives once it is loaded
    auto = reduce ? 1 : born ? sstep(80, 1900, now - born) : 0;
    if (sTo) S = prox.s;
    else {
      if (Math.abs(target - S) > 1.6) S = target - Math.sign(target - S) * 1.6;   // a jump (anchor link) plays at most 1.6 scenes
      S += (target - S) * (reduce ? 1 : 1 - Math.pow(0.006, dt));
      if (Math.abs(target - S) < 1e-4) S = target;
    }
    // every frame is drawn: the globe turns and follows the scroll at the display's full rate. While
    // the word shows, the globe goes into a texture first and the word is laid over it.
    if (S < FLIGHT[1] && !film.ready && !reduce) { syncUi(); return; }   // the word comes first
    const film_ = film.ready && !reduce && film.showing(S, auto), W = welten && !film_ ? welten.bild(dt) : null;   // the worlds of the sections in view
    if (inWorld !== !!(W && !W.erde)) { inWorld = !inWorld; canvas.classList.toggle('ist-welt', inWorld); }   // for assets/himmel/himmel.js: only the earth steps back when the stage of the websites comes in
    if (!W || W.erde) update3d(S, dt);
    robotOn = !!(robotReady && !(W && W.voll) && robot.update(dt, stage.zustand(S, vh)));
    if (stage && !robotOn && !film_ && (!W || W.erde)) stage.schatten(scrollY, dt);   // the earth alone behind the choice: its text keeps its shade
    weltOn = !!(W && W.liste.length);
    bloom.focus = weltOn ? 1 : robotOn ? robot.da : 0; starDpr.value = bloom.pixelRatio;   // the camera pulls its focus from the earth to the robot
    if (film_) {
      bloom.render(scene, camera, live);
      renderer.setRenderTarget(null); renderer.clear();
      film.render(S, auto, T.value, live.texture, bloom.glow, live.width, live.height);
    } else {
      renderer.setRenderTarget(null); renderer.clear();
      const probe = robotOn && gov.robot.step === 1 && robot.auftritt > 0.4 || weltOn && gov.welt.step === 1; if (probe) gpu.begin();   // measured once the figure fills the picture
      bloom.render(scene, camera, null, robotOn ? robot : null, W);
      if (probe) gpu.end();
    }
    if (++frames === 2) canvas.classList.add('is-ready');
    syncUi();
  }
  let uiP = -1;
  function syncUi() {
    if (!intro) return;
    const p = Math.round(clamp(S / 10) * 1000) / 1000;
    if (p === uiP) return; uiP = p;
    intro.style.setProperty('--ip', p);
    root.classList.toggle('film-moved', S > 0.12);
    root.classList.toggle('film-done', S > 9.6);
    root.classList.toggle('film-over', S > 10.3);
  }
  // driven by the GSAP ticker when it is there: S (quickTo) is updated first, then drawn, in the same frame
  const bildlauf = t => { frame(t); if (meter) meter.js += performance.now() - t; };
  if (G) G.ticker.add(() => bildlauf(performance.now()));
  else { const loop = () => { bildlauf(performance.now()); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
  // free the GPU when the page goes away (kept when it is only parked for back/forward)
  addEventListener('pagehide', e => {
    if (e.persisted) return;
    visible = false;
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
    earthTex.forEach(t => t.dispose());
    if (robot) robot.dispose();
    if (welten) welten.dispose();
    film.dispose(); bloom.dispose(); live.dispose(); renderer.dispose();
  });
  window.__scene = {
    robot, welten, get robotReady() { return robotReady; },
    get S() { return S; }, get target() { return target; }, get ready() { return ready; }, get uploading() { return uploads.length; }, get quality() { return bloom.quality; }, get layer() { return bloom.layerRatio; }, get step() { return gov.now ? gov.now.step : 0; }, get fadeIn() { return EU.uReady.value; },
    set: s => { target = S = prox.s = s; if (sTo) sTo(s, s); },
    snap: () => { readScroll(); S = prox.s = target; if (sTo) sTo(target, target); },
    erde: () => earth.rotation.y
  };
}

// no-3d steht schon, wenn die Prüfung im <head> kein WebGL2 fand: dann gar nicht erst versuchen
if (!root.classList.contains('no-3d')) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });   // see-through only over the clouds of the view "Website", everywhere else every pixel is solid
  } catch (e) { fail(); }
}
if (renderer) { try { start(); } catch (e) { console.error(e); fail(); } }
