/* ==========================================================================
   3D-Uhr: drehen, von der Seite, von hinten (mit Gravur), zerlegt mit Uhrwerk
   Modell: assets/3d/uhr.glb (gebaut mit _werkzeuge/blender/web.py, 1 Einheit = 1 mm, Blatt nach +Z, 12 Uhr nach +Y).
   Farben, Glanz und Licht stehen hier. Gezeichnet wird nur, wenn sich etwas ändert.
   Aufruf aus seite.js:  const u = await starten(leinwand, {sorte, gravur});  u.sorte('petrol'); u.blick('zerlegt'); u.gravur('M. B.')
   ========================================================================== */
import * as T from '../3d/three.module.min.js';

const BLATT = {                                  // Mitte, Rand (lineare Farbwerte wie im Blender-Modell)
  petrol: [[.012, .165, .196], [.002, .032, .046]],
  champagner: [[.86, .69, .47], [.60, .43, .25]],
  anthrazit: [[.088, .098, .116], [.013, .016, .022]]
};
const BLICKE = {                                 // Drehung (Bogenmaß), Kippen, sichtbare Breite und Höhe in mm, Mitte, zerlegt, Band hinten sichtbar
  dreid: { y: -.46, x: .20, b: 56, h: 67, z: 0, e: 0, o: 1 },
  seite: { y: -1.50, x: .05, b: 60, h: 68, z: -20, e: 0, o: 1 },
  rueck: { y: Math.PI - .16, x: .10, b: 53, h: 62, z: 0, e: 0, o: 0 },
  zerlegt: { y: -.88, x: .26, b: 119, h: 76, z: 21, e: 1, o: 1 }
};
const WEG = { glas: 64, luenette: 64, sekunde: 45, minute: 40, stunde: 35, blatt: 19, werk: 2.5, unruh: 2.5, rotor: -1, boden: -18 };   // mm nach vorn, wenn zerlegt
const lerp = (a, b, t) => a + (b - a) * t, sanft = t => t * t * (3 - 2 * t);

function leinwandTextur(w, h, malen, farbe) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = farbe ? T.SRGBColorSpace : T.NoColorSpace; return t;
}

function buerstung() {                           // feiner Strichschliff entlang der Uhr, als Helligkeit und Rauheit
  const t = leinwandTextur(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h); let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const spalte = Array.from({ length: w }, () => z());
    for (let x = 0; x < w; x++) { let v = spalte[x]; for (let y = 0; y < h; y++) { if (z() < .035) v = lerp(spalte[x], z(), .55); const p = (y * w + x) * 4, a = 214 + v * 41; d.data[p] = d.data[p + 1] = d.data[p + 2] = a; d.data[p + 3] = 255; } }
    g.putImageData(d, 0, 0);
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

function ringrichtung() {                        // Richtung quer zu den Strahlen: daraus entsteht der Lichtfächer im Zifferblatt
  return leinwandTextur(256, 256, (g, w, h) => {
    const d = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = Math.atan2(h / 2 - y - .5, x + .5 - w / 2), p = (y * w + x) * 4;
      d.data[p] = 127.5 - 127.5 * Math.sin(a); d.data[p + 1] = 127.5 + 127.5 * Math.cos(a); d.data[p + 2] = 255; d.data[p + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  });
}

function studio(r) {                             // Licht: große weiche Flächen wie im Fotostudio, dazu warmer Schein der Stadt
  const s = new T.Scene(), kiste = new T.BoxGeometry(1, 1, 1);
  const wand = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.035,.040,.048),vec3(.20,.22,.25),smoothstep(.35,1.,h));c+=vec3(.26,.20,.16)*exp(-pow((p.y+.10)*5.,2.))*.34;gl_FragColor=vec4(c,1.);}' })); s.add(wand);
  const flaeche = (b, h, ort, k, f) => { const m = new T.Mesh(kiste, new T.MeshBasicMaterial({ color: new T.Color(f[0] * k, f[1] * k, f[2] * k) })); m.scale.set(b, h, 1); m.position.set(...ort); m.lookAt(0, 0, 0); s.add(m); };
  flaeche(330, 210, [-230, 300, 300], 7.5, [1, .985, .96]); flaeche(80, 430, [390, 40, 170], 8.5, [.95, .975, 1]); flaeche(64, 400, [-400, -50, 90], 6.5, [.95, .975, 1]);
  flaeche(430, 150, [-50, -390, 190], 3.4, [1, .93, .85]); flaeche(520, 300, [-60, 260, 560], 1.5, [1, .995, .985]); flaeche(260, 260, [120, 120, -560], 1.2, [.8, .9, 1]);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .012, 1, 2000).texture; p.dispose(); return t;
}

export async function starten(leinwand, start) {
  const r = new T.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = 2;
  const szene = new T.Scene(), kamera = new T.PerspectiveCamera(24, 1, 10, 2000); szene.environment = studio(r);
  const sonne = new T.DirectionalLight(0xfff4e6, 1.5); sonne.position.set(-70, 120, 150); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .12; sonne.shadow.radius = 5;
  Object.assign(sonne.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 60, far: 340 }); szene.add(sonne);

  const antwort = await fetch(new URL('../3d/uhr.glb', import.meta.url)); if (!antwort.ok) throw new Error('uhr.glb ' + antwort.status);
  const lader = new T.GLTFLoader(); lader.setMeshoptDecoder(T.MeshoptDecoder); const gltf = await lader.parseAsync(await antwort.arrayBuffer(), '');

  // ---------- Material ----------
  const strich = buerstung(), stahl = [.63, .62, .605], blank = [.72, .71, .695];
  const metall = (f, rau, mehr) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(...f), metalness: 1, roughness: rau }, mehr));
  const farben = { mitte: { value: new T.Color() }, rand: { value: new T.Color() } };
  const zifferblatt = new T.MeshPhysicalMaterial({ metalness: 1, roughness: .36, anisotropy: .92, anisotropyMap: ringrichtung(), envMapIntensity: 1.25 });
  zifferblatt.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMitte: farben.mitte, uRand: farben.rand });
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uMitte,uRand;')
      .replace('#include <color_fragment>', 'vec2 bp=(vAnisotropyMapUv-.5)*2.;float br=length(bp),ba=atan(bp.y,bp.x);float bs=sin(ba*181.)*.5+sin(ba*313.+1.3)*.35+sin(ba*61.+.4)*.4;diffuseColor.rgb=mix(uMitte,uRand,smoothstep(.12,1.,br))*(1.+bs*.05*smoothstep(.05,.3,br));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness+bs*.03;');
  };
  const rehaut = metall([0, 0, 0], .34), druck = new T.MeshStandardMaterial({ color: 0xe4e6e4, roughness: .5 });
  const stoffe = {
    'Stahl gebürstet': metall(stahl, .40, { map: strich, roughnessMap: strich }), 'Stahl Band': metall(stahl, .36, { map: strich, roughnessMap: strich }),
    'Stahl poliert': metall(blank, .09), 'Lünette': metall(blank, .10), 'Rehaut': rehaut, 'Zifferblatt': zifferblatt, 'Messing': metall([.72, .50, .23], .30), 'Rhodium': metall([.56, .555, .545], .36),
    'Rubin': new T.MeshStandardMaterial({ color: new T.Color(.42, .01, .045), roughness: .08 }), 'Blaustahl': metall([.035, .09, .36], .2), 'Druck': druck,
    'Leuchtmasse': new T.MeshStandardMaterial({ color: 0xf2f6f1, roughness: .55, emissive: 0x9fb8aa, emissiveIntensity: .22 }), 'Orange': new T.MeshStandardMaterial({ color: new T.Color(.86, .115, .012), roughness: .32 }),
    'Saphirglas': new T.MeshStandardMaterial({ color: 0x000000, roughness: .03, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: .5,
      blending: 5, blendSrc: 201, blendDst: 201, blendSrcAlpha: 200, blendDstAlpha: 201 })          // Glas gibt nur seine Spiegelung dazu, die Leinwand bleibt dahinter durchsichtig
  };

  // ---------- Teile einsortieren ----------
  const uhr = new T.Group(), teil = {}, ort = new T.Vector3(), fern = []; szene.add(uhr); gltf.scene.updateMatrixWorld(true);
  ['glas', 'luenette', 'stunde', 'minute', 'sekunde', 'blatt', 'gehaeuse', 'krone', 'werk', 'unruh', 'rotor', 'boden', 'bandnah', 'band'].forEach(n => {
    const k = gltf.scene.getObjectByName(n), g = teil[n] = new T.Group(); if (!k) { console.warn('uhr.glb: Teil fehlt', n); return; }
    const netze = []; k.traverse(o => { if (o.isMesh) netze.push(o); });
    netze.forEach(o => {
      const name = o.material.name.split('.')[0], geo = o.geometry, p = geo.attributes.position, nor = geo.attributes.normal; let m = stoffe[name] || stoffe['Stahl poliert'];
      if (m === zifferblatt || m.map) {              // Lage der Muster aus der Form berechnen
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          ort.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
          if (m === zifferblatt) { uv[2 * i] = ort.x / 34.6 + .5; uv[2 * i + 1] = ort.y / 34.6 + .5; }
          else { const quer = Math.abs(nor.getX(i)) > .7 ? ort.z : ort.x; uv[2 * i] = quer * .115 + (n.startsWith('band') ? Math.round(ort.y / 5.35) * .37 : 0); uv[2 * i + 1] = ort.y * .02; }
        }
        geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      }
      if (n === 'band' && !fern.includes(m)) { const k2 = fern.find(f => f.userData.von === m) || Object.assign(m.clone(), { userData: { von: m } }); if (!fern.includes(k2)) fern.push(k2); m = k2; }
      const netz = new T.Mesh(geo, m); netz.matrixAutoUpdate = false; netz.matrix.copy(o.matrixWorld); netz.castShadow = m !== stoffe['Saphirglas']; netz.receiveShadow = netz.castShadow; g.add(netz);
    });
    uhr.add(g);
  });
  // Unruh dreht um ihre eigene Achse
  const achse = new T.Group(); achse.position.set(-4.6, -6.4, 0); teil.unruh.children.slice().forEach(k => { const v = new T.Group(); v.position.set(4.6, 6.4, 0); v.add(k); achse.add(v); }); teil.unruh.add(achse);
  const stelle = (h, m, s) => { const f = -2 * Math.PI; teil.stunde.rotation.z = f * ((h % 12) + m / 60) / 12; teil.minute.rotation.z = f * (m + s / 60) / 60; teil.sekunde.rotation.z = f * s / 60; }; stelle(10, 9, 36);

  // ---------- Gravur auf dem Gehäuseboden ----------
  const tafel = document.createElement('canvas'); tafel.width = tafel.height = 1024; const g2 = tafel.getContext('2d'), gravurbild = new T.CanvasTexture(tafel); gravurbild.colorSpace = T.SRGBColorSpace; gravurbild.anisotropy = 8;
  const platte = new T.Mesh(new T.CircleGeometry(15.2, 96), new T.MeshStandardMaterial({ map: gravurbild, transparent: true, metalness: .75, roughness: .55, depthWrite: false })); platte.rotation.y = Math.PI; platte.position.z = -4.925; teil.boden.add(platte);
  let text = '', name = '', masz = '';
  function graviere() {
    const g = g2; g.clearRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
    const schreib = (t, y, px, breit, abstand) => { if (!t) return; let s = px; do { g.font = `400 ${s}px "Marcellus", Georgia, serif`; s -= 3; } while (g.measureText(t).width > breit && s > 20); if ('letterSpacing' in g) g.letterSpacing = (abstand || 0) + 'px';
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(t, 512, y + 2.5); g.fillStyle = 'rgba(16,20,22,.92)'; g.fillText(t, 512, y); };
    g.lineCap = 'round'; g.strokeStyle = 'rgba(16,20,22,.88)'; [[-64, 60, 0, -60, 12], [0, -60, 66, 60, 15], [-52, 40, -4, 12, 10], [-4, 12, 28, 28, 5]].forEach(([a, b, c, d, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(512 + a, 200 + b); g.lineTo(512 + c, 200 + d); g.stroke(); });
    schreib('BERGMANN AI', 312, 50, 520, 8); schreib(text, 520, text.length > 12 ? 104 : 128, 860); schreib(name, 712, 58, 680, 2); schreib(masz, 788, 50, 500, 2);
    g.lineWidth = 3; g.strokeStyle = 'rgba(16,20,22,.5)'; g.beginPath(); g.arc(512, 512, 486, 0, 7); g.stroke(); gravurbild.needsUpdate = true; anfordern();
  }
  if (document.fonts && document.fonts.load) document.fonts.load('400 60px "Marcellus"').then(graviere, () => {});

  // ---------- Bewegung ----------
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; let ziel = BLICKE.dreid, welcher = 'dreid', dy = 0, dx = 0, groesse = 1, laeuft = false, letzte = 0, schwung = 0, farbVon = null, farbZeit = 1, breite = 1, hoehe = 1;
  const ist = { y: ziel.y - .7, x: ziel.x + .1, b: ziel.b * 1.12, h: ziel.h * 1.12, z: 0, e: 0, g: 1, o: 1 };
  const setzeFarbe = s => { const [m, d] = BLATT[s] || BLATT.petrol; return { m: new T.Color(...m), d: new T.Color(...d), k: new T.Color(...d).multiplyScalar(.5), s: s === 'champagner' ? new T.Color(.03, .028, .025) : new T.Color(.76, .78, .76) }; };
  let farbe = setzeFarbe(start.sorte); const malFarbe = f => { farben.mitte.value.copy(f.m); farben.rand.value.copy(f.d); rehaut.color.copy(f.k); druck.color.copy(f.s); }; malFarbe(farbe);

  function groesseMessen() {
    const b = leinwand.clientWidth, h = leinwand.clientHeight; if (!b || !h) return; const dpr = Math.min(devicePixelRatio || 1, 2);
    if (b !== breite || h !== hoehe || r.getPixelRatio() !== dpr) { breite = b; hoehe = h; r.setPixelRatio(dpr); r.setSize(b, h, false); kamera.aspect = b / h; kamera.updateProjectionMatrix(); } anfordern();
  }
  function bild(jetzt) {
    laeuft = false; const dt = Math.min(.05, (jetzt - letzte) / 1000 || .016); letzte = jetzt; const k = ruhig ? 1 : 1 - Math.exp(-dt * 6.5); let bewegt = false;
    const soll = { y: ziel.y + dy, x: Math.max(-1.1, Math.min(1.1, ziel.x + dx)), b: ziel.b, h: ziel.h, z: ziel.z, e: ziel.e, g: groesse, o: ziel.o };
    for (const n in soll) { const d = soll[n] - ist[n]; if (Math.abs(d) > .0006) { ist[n] += d * (n === 'e' ? k * .62 : k); bewegt = true; } else ist[n] = soll[n]; }
    if (farbZeit < 1) { farbZeit = ruhig ? 1 : Math.min(1, farbZeit + dt * 2.6); const t = sanft(farbZeit); malFarbe({ m: farbVon.m.clone().lerp(farbe.m, t), d: farbVon.d.clone().lerp(farbe.d, t), k: farbVon.k.clone().lerp(farbe.k, t), s: farbVon.s.clone().lerp(farbe.s, t) }); bewegt = true; }
    const da = sanft(Math.min(1, Math.max(0, ist.o * 1.25 - .12))); teil.band.visible = da > .01; fern.forEach(m => { const t = da < .995; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = da; });
    for (const n in WEG) teil[n].position.z = WEG[n] * sanft(Math.min(1, Math.max(0, ist.e)));
    if (schwung > 0) { schwung = Math.max(0, schwung - dt); achse.rotation.z = Math.sin(jetzt / 1000 * 11) * 1.9 * Math.min(1, schwung / 1.4); bewegt = true; }   // Werk schwingt nach dem Zerlegen kurz und kommt zur Ruhe
    uhr.rotation.set(ist.x, ist.y, 0, 'XYZ'); uhr.scale.setScalar(ist.g); ort.set(0, 0, -ist.z).applyEuler(uhr.rotation).multiplyScalar(ist.g); uhr.position.copy(ort);
    const w = Math.tan(kamera.fov * Math.PI / 360) * 2; kamera.position.set(0, 0, Math.max(ist.h / w, ist.b / (w * kamera.aspect)) + 12); r.render(szene, kamera); if (bewegt) anfordern();
  }
  function anfordern() { if (laeuft) return; laeuft = true; if (performance.now() - letzte > 120) letzte = performance.now() - 16; requestAnimationFrame(bild); }

  // ---------- Ziehen: waagerecht dreht die Uhr, senkrecht scrollt am Handy die Seite weiter ----------
  let zeiger = null, px = 0, py = 0;
  leinwand.addEventListener('pointerdown', e => { if (zeiger !== null || e.button) return; zeiger = e.pointerId; px = e.clientX; py = e.clientY; leinwand.setPointerCapture(zeiger); leinwand.classList.add('greift'); });
  leinwand.addEventListener('pointermove', e => { if (e.pointerId !== zeiger) return; const f = 5.2 / Math.min(breite, 900); dy += (e.clientX - px) * f; if (e.pointerType === 'mouse') dx = Math.max(-1.1 - ziel.x, Math.min(1.1 - ziel.x, dx + (e.clientY - py) * f * .7)); px = e.clientX; py = e.clientY; anfordern(); });
  const los = e => { if (e.pointerId !== zeiger) return; zeiger = null; leinwand.classList.remove('greift'); }; leinwand.addEventListener('pointerup', los); leinwand.addEventListener('pointercancel', los);
  leinwand.addEventListener('keydown', e => { const s = { ArrowLeft: [-.22, 0], ArrowRight: [.22, 0], ArrowUp: [0, -.14], ArrowDown: [0, .14] }[e.key]; if (!s) return; e.preventDefault(); dy += s[0]; dx += s[1]; anfordern(); });
  new ResizeObserver(groesseMessen).observe(leinwand); groesseMessen();

  const u = {
    sorte(s) { farbVon = { m: farben.mitte.value.clone(), d: farben.rand.value.clone(), k: rehaut.color.clone(), s: druck.color.clone() }; farbe = setzeFarbe(s); farbZeit = 0; anfordern(); },
    blick(b) { if (!BLICKE[b]) return; const voll = 2 * Math.PI; ist.y -= Math.round((ist.y - BLICKE[b].y) / voll) * voll; ziel = BLICKE[b]; dy = dx = 0; if (b === 'zerlegt' && welcher !== b && !ruhig) schwung = 4; welcher = b; anfordern(); },
    gravur(t, n, m) { text = t || ''; name = n || ''; masz = m || ''; graviere(); },
    groesse(mm) { groesse = mm === 38 ? .95 : 1.045; anfordern(); },
    fertig() { Object.assign(ist, { y: ziel.y + dy, x: ziel.x + dx, b: ziel.b, h: ziel.h, z: ziel.z, e: ziel.e, g: groesse, o: ziel.o }); farbZeit = 1; malFarbe(farbe); schwung = 0; bild(performance.now()); },
    info: () => r.info.render
  };
  leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); if (start.verloren) start.verloren(); });
  u.gravur(start.gravur, start.name, start.masz); return u;
}
