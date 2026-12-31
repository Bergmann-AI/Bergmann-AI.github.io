/* Der Roboter am Schreibtisch (Bereich Büro, Wunsch des Inhabers vom 30.12.2026: „mehr 3D-Figuren“): Er nimmt einen Brief aus dem Ständer,
   hält ihn mit beiden Händen, liest ihn, schaut den Besucher an und nickt, dann wirft er ihn in den passenden Schlitz. Danach der nächste.
   Netz, Licht und Material teilt er sich mit dem Roboter bei der Auswahl (roboter.js); der Tisch steht in welten/bau/buero.py.
   Der Brief führt: Seine Bahn ist vorgegeben, die Hände greifen ihn am oberen Rand (vier Finger vorn, Daumen hinten), Arme und Ellbogen folgen.
   Maße in Metern, Winkel in Grad; +x ist vom Besucher aus rechts. */
import * as THREE from './three.module.min.js';
import { holeModell, holeStudio, holeTischlicht, baueFigur, netzwerte, grundwerte, mische, armKapseln, koerperKapseln, HALTUNG, TAILLE } from './roboter.js?v=8';

const { Vector3, Quaternion, Matrix4, Euler } = THREE, D2R = Math.PI / 180;
const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, weich = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };   // weich: Anfang und Ende ohne Ruck

/* Der Griff: ausgerechnet, sodass alle Kuppen das Papier berühren (Papier 3 mm, Hand 22 Grad nach innen gedreht). X, Y, Z: Achsen des Papiers in der Hand, C: Mitte zwischen Daumen und Fingern */
Object.assign(HALTUNG, {
  griff: { 2: [63, 36.5, 17], 3: [58.6, 66.9, 5.9], 4: [61.1, 64.7, 5.7], 5: [66.3, 38, 16.3], d: [[0.347, 0.666, 0.66], [-0.203, 0.671, 0.713], [-0.283, 0.249, 0.926], [-0.268, 0.907, -0.326]], spreiz: 0 },
  greif: { 2: [44, 30, 14], 3: [42, 48, 6], 4: [45, 48, 6], 5: [50, 30, 14], d: [[0.42, 0.52, 0.74], [0.12, 0.42, 0.90], [-0.02, 0.20, 0.98], [-0.22, 0.95, -0.20]], spreiz: 0.2 },
  lose: { 2: [9, 14, 8], 3: [10, 15, 9], 4: [11, 17, 10], 5: [13, 19, 11], d: [[0.70, 0.62, 0.36], [0.44, 0.84, 0.32], [0.26, 0.94, 0.24], [-0.40, 0.10, 0.91]], spreiz: 0.5 }
});
const X = [0.9272, 0.3663, 0.0784], Y = [0, 0.2094, -0.9778], Z = [-0.3746, 0.9066, 0.1941], C = v3(0.0206, 0.0949, 0.0768);
const QG = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(v3(X[0], Y[0], Z[0]), v3(X[1], Y[1], Z[1]), v3(X[2], Y[2], Z[2])));
const RAND = 0.013, SEITE = 0.043;             // so weit unter der Oberkante und neben der Mitte fassen die Finger an

/* Ablauf eines Briefs in Sekunden */
const DAUER = 8.8, REDUZIERT = 4.1;

export async function createSortierer(renderer, W3, { small = false } = {}) {
  const [m, env, arme] = await Promise.all([holeModell(), holeStudio(renderer, small), holeTischlicht().catch(() => undefined)]);   // ohne die Schatten für den Schreibtisch nimmt er die von der Auswahl
  const U = grundwerte(), WK = netzwerte(5), A2 = { r: netzwerte(19), l: netzwerte(19) }, figur = new THREE.Group(); Object.assign(U, env.werte);
  U.uGr = W3.U.uGr; U.uUmg = W3.U.uUmg; U.uHell = W3.U.uHell; U.uAugen.value = 1; for (const w of [WK, A2.r, A2.l]) w.uFall.value.set(-2, -1, 1);
  const R = baueFigur(m, U, WK, A2, figur, arme), info = W3.info, H0 = v3(...info.staender.p), K0 = v3(...info.kasten.p), LAMPE = info.lampe, [, BH] = info.brief; W3.vorn.add(figur); figur.traverse(o => { if (o.material) W3.stoffe.push(o.material); });
  const QH = new Quaternion().setFromAxisAngle(v3(0, 1, 0), info.staender.w * D2R), QK = new Quaternion().setFromAxisAngle(v3(0, 1, 0), info.kasten.w * D2R);

  /* ---------- Hilfen ---------- */
  const x1 = v3(1, 0, 0), y1 = v3(0, 1, 0), t1 = v3(), t2 = v3(), t3 = v3(), qa = new Quaternion(), e = new Euler(), mt = new Matrix4(), inv = new Matrix4(), qi = new Quaternion(), q3 = new Quaternion();
  const lage = () => ({ p: v3(), q: new Quaternion() }), kopie = (z, a) => { z.p.copy(a.p); z.q.copy(a.q); return z; };
  const achsen = (z, y, f) => { t1.copy(y).normalize(); t2.copy(f).addScaledVector(t1, -f.dot(t1)).normalize(); return z.setFromRotationMatrix(mt.makeBasis(t3.crossVectors(t1, t2), t1, t2)); };
  const feder = () => ({ x: 0, v: 0 }), zieh = (f, ziel, hz, d, dt) => { const w = hz * 6.283, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { f.v += (w * w * (ziel - f.x) - 2 * d * w * f.v) * h; f.x += f.v * h; } return f.x; };
  const bogen = (z, a, b, c, d, t) => { const u = 1 - t; return z.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); };   // weiche Bahn durch den Raum

  /* ---------- Wo der Brief ist ---------- */
  const staender = (z, tief, neig) => { z.q.copy(QH).multiply(qa.setFromAxisAngle(x1, -neig * D2R)); z.p.set(0, BH / 2, 0).applyQuaternion(z.q).add(t1.set(0, 0, tief).applyQuaternion(QH)).add(H0); return z; };
  const [VT, VN] = info.staender.vorn, [HT, HN] = info.staender.hinten, VORN = staender(lage(), VT, VN), kh = info.kasten.h;
  const mitte = (z, t) => {   // vor der Brust: erst zum Lesen geneigt, dann zeigt er ihn dem Besucher
    const zeig = weich(3.45, 4.15, t), l = Math.sin(t * 1.7) * 0.6; z.p.set(0.004 + Math.sin(t * 1.1) * 0.0015, mix(0.392, 0.408, zeig) + Math.sin(t * 1.5) * 0.002, mix(0.338, 0.362, zeig)); z.q.setFromEuler(e.set((mix(-19, -5, zeig) + l) * D2R, (mix(0, -6, zeig)) * D2R, Math.sin(t * 0.9) * 0.5 * D2R, 'YXZ')); return z;
  };
  const kasten = (z, hoehe, spalt) => { z.q.copy(QK); z.p.set(0, hoehe - BH / 2, spalt).applyQuaternion(QK).add(K0); return z; };   // hoehe: Oberkante über dem Tisch
  const L0 = lage(), L1 = lage(), B1 = v3(), B2 = v3();
  function brief(z, t, spalt) {   // der Brief, der gerade dran ist
    if (t < 0.80) return kopie(z, VORN);
    if (t < 2.4) { mitte(L1, 2.4); const u = weich(0.80, 2.4, t); B1.set(0, 0.17, 0.01).applyQuaternion(VORN.q).add(VORN.p); B2.copy(L1.p).add(t1.set(-0.10, 0.035, 0.015)); bogen(z.p, VORN.p, B1, B2, L1.p, u); z.q.slerpQuaternions(VORN.q, L1.q, sst(0.12, 0.95, u)); return z; }
    if (t < 5.05) return mitte(z, t);
    mitte(L0, 5.05); kasten(L1, kh + BH + 0.022, spalt); const u = weich(5.05, 6.5, t), r = weich(6.28, 7.0, t);
    B1.copy(L0.p).add(t1.set(0.10, 0.055, 0.02)); B2.copy(L1.p).add(t1.set(-0.03, 0.055, -0.01)); bogen(z.p, L0.p, B1, B2, L1.p, u); z.q.slerpQuaternions(L0.q, L1.q, sst(0.05, 0.85, u));
    z.p.y -= r * (BH + 0.022 - 0.031) + Math.min(0.040, t > 7.06 ? 4.905 * (t - 7.06) ** 2 : 0); return z;   // hineinsenken, loslassen, fallen
  }
  function naechster(z, t) {   // der Brief dahinter kippt nach vorn an die Leiste
    const u = clamp((t - 1.35) / 0.42), k = u * u, nach = t > 1.77 ? Math.exp(-(t - 1.77) * 11) * Math.abs(Math.sin((t - 1.77) * 21)) * 2.2 : 0; return staender(z, mix(HT, VT, sst(0, 1, u)), mix(HN, VN, k) + nach);
  }

  /* ---------- Hände ---------- */
  // Brieflage in den Arm umrechnen (links gespiegelt), dann das Handgelenk aus dem Griff bestimmen; hoch = so weit schwebt die Hand noch über dem Griff
  function griff(z, a, sx, hoch) {
    z.p.copy(a.p).applyMatrix4(inv); z.q.copy(qi).multiply(a.q); if (sx < 0) { z.p.x *= -1; z.q.y *= -1; z.q.z *= -1; }
    t1.set(-SEITE, BH / 2 - RAND + hoch, 0).applyQuaternion(z.q); z.p.add(t1); z.q.multiply(QG); z.p.sub(t1.copy(C).applyQuaternion(z.q)); return z;
  }
  const RUHE = { r: lage(), l: lage() }, tisch = info.tisch;
  function ablage(z, sx, t) {   // die freie Hand liegt mit den Fingerspitzen auf dem Tisch
    z.p.set(0.150, tisch + 0.047 + Math.sin(t * 0.9) * 0.001, 0.262).applyMatrix4(inv); z.p.x = -Math.abs(z.p.x); achsen(z.q, B1.set(0.30, -0.05, 0.95), B2.set(0.06, -1, -0.05)); return z;
  }
  const G1 = lage(), G2 = lage(), J1 = lage(), J2 = lage();
  function hand(n, t, br, spalt) {   // Ergebnis: { p, q } im Arm, zu = wie fest die Finger schließen, lose = wie sehr die Hand ruht
    const o = RUHE[n];
    if (n === 'r') {
      if (t < 5.0) { griff(o, br, 1, 0.052 * (1 - weich(-0.35, 0.46, t)) + 0.050 * weich(4.86, 5.3, t)); o.zu = sst(0.44, 0.72, t) * (1 - sst(4.74, 4.98, t)); o.lose = 0; return o; }
      mitte(J1, 5.0); griff(G1, J1, 1, 0.050 * weich(4.86, 5.3, t)); griff(G2, VORN, 1, 0.052 * (1 - weich(DAUER - 0.35, DAUER + 0.46, t))); const s = weich(5.12, 8.1, t), b = Math.sin(Math.PI * s); o.p.lerpVectors(G1.p, G2.p, s); o.p.y += b * 0.030; o.p.z -= b * 0.055; o.q.slerpQuaternions(G1.q, G2.q, s); o.zu = 0; o.lose = b * 0.75; return o;
    }
    if (t < 2.62) { ablage(G1, -1, t); mitte(J1, t); griff(G2, J1, -1, 0.046 * (1 - weich(2.05, 2.58, t))); const s = weich(1.25, 2.46, t), b = Math.sin(Math.PI * s); o.p.lerpVectors(G1.p, G2.p, s); o.p.y += b * 0.035; o.p.x -= b * 0.03; o.q.slerpQuaternions(G1.q, G2.q, s); o.zu = sst(2.52, 2.76, t); o.lose = 1 - sst(0.25, 0.8, s); return o; }
    if (t < 7.12) { griff(o, br, -1, 0); o.zu = 1 - sst(7.02, 7.12, t); o.lose = 0; if (t > 7.06) { kopie(J2, br); kasten(J2, kh + 0.031, spalt); griff(o, J2, -1, 0); } return o; }
    kasten(J2, kh + 0.031, spalt); griff(G1, J2, -1, 0.060 * weich(7.08, 7.6, t)); ablage(G2, -1, t); const s = weich(7.35, DAUER - 0.05, t), b = Math.sin(Math.PI * s); o.p.lerpVectors(G1.p, G2.p, s); o.p.y += b * 0.030; o.q.slerpQuaternions(G1.q, G2.q, s); o.zu = 0; o.lose = sst(0.1, 0.8, s); return o;
  }

  /* ---------- Blick ---------- */
  const F = { gier: feder(), nick: feder(), roll: feder(), dreh: feder(), lehn: feder() }, auge = v3(0, 0.8, 1), zielA = v3(0, 0.8, 2), zielK = v3(0, 0.8, 2), kam = v3();
  let zeit = 0, runde = 0, lidT = 1.2, lidN = 0, alt = -9;
  const pol = v3(), P1 = lage(), P2 = lage(), blatt = v3();
  function bewege(z) {
    const dt = z.reduce ? 0 : z.dt; if (z.t - alt > 1.5) { zeit = 0; lidT = z.t + 1.2; } alt = z.t; const ruf = z.anruf || 0; if (z.ein > 0.25) zeit += dt * (1 - ruf); while (zeit >= DAUER) { zeit -= DAUER; runde++; }
    const t = z.reduce ? REDUZIERT : zeit, n = runde % 3, spalt = info.kasten.spalt[[1, 0, 2][n]], dran = runde % 2 ? 'b' : 'a', dann = runde % 2 ? 'a' : 'b', leben = z.reduce ? 0 : 1, atem = Math.sin(z.t * 1.3) * leben;

    /* Körper: dreht sich dorthin, wo gearbeitet wird, und beugt sich etwas vor */
    const li = 1 - sst(1.0, 2.2, t) + sst(6.9, 8.4, t), re = sst(5.2, 6.4, t) * (1 - sst(6.9, 8.2, t)), arbeit = clamp(li + re);
    const dreh = z.reduce ? 0 : zieh(F.dreh, -9 * li + 9 * re, 0.8, 1, dt), lehn = z.reduce ? 1.5 : zieh(F.lehn, 1.2 + 3.2 * arbeit, 0.8, 1, dt);
    figur.position.set(0, TAILLE.y + atem * 0.0018, 0.004); figur.rotation.set((lehn + atem * 0.25) * D2R, dreh * D2R, -dreh * 0.10 * D2R); figur.updateMatrixWorld(true); const ort = R.innen.matrixWorld; inv.copy(ort).invert(); R.innen.getWorldQuaternion(qi).invert();

    /* Briefe */
    brief(P1, t, spalt); naechster(P2, t); if (t > 7.6) staender(P1, HT, HN);   // unbemerkt zurück in die zweite Reihe
    const ka = W3.kn['brief_' + dran], kb = W3.kn['brief_' + dann]; ka.position.copy(P1.p); ka.quaternion.copy(P1.q); kb.position.copy(P2.p); kb.quaternion.copy(P2.q); if (t > 7.6) brief(P1, 7.6, spalt);

    /* Arme und Hände */
    for (const s of ['r', 'l']) {
      const sx = s === 'r' ? 1 : -1, arm = s === 'r' ? R.rechts : R.links, u = A2[s], h = hand(s, t, P1, spalt), misch = [['griff', h.zu + 1e-4], ['greif', (1 - h.zu) * (1 - h.lose) + 1e-4], ['lose', (1 - h.zu) * h.lose + 1e-4]];
      arm.finger(mische(misch)); u.uGriff.value.x = mix(mix(0.45, 0.15, h.lose), 0.72, h.zu); pol.set(-0.62, -1, -0.16); arm.loese(h.p, h.q, pol); u.uGriff.value.y = clamp((arm.beuge - R.beuge[0]) / (R.beuge[1] - R.beuge[0])); armKapseln(R, WK, s, h.p, h.q, ort);
    }

    /* Kopf und Augen: die Augen sind zuerst da, der Kopf zieht nach. Beim Lesen wandern sie über die Zeilen, dann schaut er den Besucher an */
    const lies = sst(2.3, 2.6, t) * (1 - sst(3.45, 3.7, t)), dich = Math.max(ruf, sst(3.5, 3.75, t) * (1 - sst(5.05, 5.35, t))),   // ruf: Der Besucher hat ihn angetippt, er hält inne und schaut auf
      holt = 1 - sst(0.85, 1.2, t) + sst(7.25, 7.6, t);
    kam.copy(W3.kamera.position); if (z.maus && leben) { t1.set(1, 0, 0).applyQuaternion(W3.kamera.quaternion); t2.set(0, 1, 0).applyQuaternion(W3.kamera.quaternion); const d = kam.distanceTo(t3.set(0, 0.8, 0)) * 0.30; kam.lerp(t3.set(0, 0.8, 0.2), 0.55).addScaledVector(t1, (z.mx - z.blick.x) * d).addScaledVector(t2, (z.my - z.blick.y - 0.35) * d * 0.7); }
    const zeile = Math.floor((t - 2.55) / 0.30), wo = clamp((t - 2.55) / 0.30 - zeile); blatt.set(mix(-0.045, 0.045, Math.floor(wo * 4) / 3) * lies, (0.022 - 0.014 * clamp(zeile, 0, 3)) * lies, 0).applyQuaternion(P1.q).add(P1.p);
    auge.copy(blatt); if (holt > 0) auge.lerp(t1.copy(VORN.p).setY(VORN.p.y + 0.03), clamp(holt)); auge.lerp(kam, dich);
    const ka_ = z.reduce ? 1 : 1 - Math.exp(-dt * 17), kk = z.reduce ? 1 : 1 - Math.exp(-dt * 5.5); zielA.lerp(auge, ka_); zielK.lerp(auge, kk);
    t1.copy(zielK).applyMatrix4(inv).sub(R.kopf.position); const gier = clamp(Math.atan2(t1.x, Math.max(t1.z, 0.12)), -0.62, 0.62), nick = clamp(-Math.atan2(t1.y - 0.06, Math.hypot(t1.x, t1.z)), -0.35, 0.62), ja = t > 4.15 && t < 4.95 ? Math.sin((t - 4.15) / 0.8 * Math.PI * 2) * Math.sin((t - 4.15) / 0.8 * Math.PI) * 0.085 * leben : ruf > 0 && z.ruf > 0.7 && z.ruf < 1.5 ? Math.sin((z.ruf - 0.7) / 0.8 * Math.PI * 2) * Math.sin((z.ruf - 0.7) / 0.8 * Math.PI) * 0.085 : 0;
    const g = z.reduce ? gier : zieh(F.gier, gier, 1.6, 0.9, dt), nk = z.reduce ? nick : zieh(F.nick, nick + ja, 2.1, 0.85, dt);
    R.kopf.rotation.set(nk * 0.74 + atem * 0.005, g * 0.80, -g * 0.10 + dich * 0.035, 'YXZ'); R.kopf.updateMatrixWorld(true); const kq = R.kopf.quaternion; U.uKopfDreh.value.set(kq.x, kq.y, kq.z, kq.w);
    let runter = 0; for (const a of R.augen) { t1.copy(zielA); a.parent.worldToLocal(t1).sub(a.position); const p = clamp(-Math.atan2(t1.y, t1.z), -0.30, 0.40); runter = Math.max(runter, p); a.rotation.set(p, clamp(Math.atan2(t1.x, t1.z), -0.45, 0.45), 0, 'YXZ'); }
    if (leben && z.t > lidT + 0.34) lidT = z.t + (lidN++ % 5 === 3 ? 0.05 : 2.4 + (lidN * 0.618 % 1) * 3.2); const lt = z.t - lidT; U.uLid.value = Math.max(clamp(runter * 0.95 - 0.04, 0, 0.34), leben && lt > 0 ? sst(0, 0.085, lt) * (1 - sst(0.11, 0.30, lt)) : 0);   // schaut er nach unten, senken sich die Lider mit

    /* Licht: Haltung für das vorausberechnete Licht, die Leselampe als kleiner warmer Schein, Schatten von Armen, Händen und Brief auf den Tisch */
    const kr = R.kopf.rotation, hoehe = clamp((figur.rotation.x + kr.x - 0.235) / 0.485, -1.15, 1.15); U.uHalt.value[0].set(clamp(figur.rotation.y / 0.25, -0.75, 0.75) / 0.7, hoehe); U.uHalt.value[1].set(clamp((figur.rotation.y + kr.y) / 0.7, -1.15, 1.15), hoehe); U.uHoch.value.set(0, 1, 0).applyQuaternion(R.kopf.getWorldQuaternion(q3));
    U.uBlitz.value.set(LAMPE[0], LAMPE[1], LAMPE[2], 0.036 * W3.U.uLampe.value); U.uBlitzF.value.set(1, 0.68, 0.36); koerperKapseln(R, WK, A2, ort);
    const A = W3.U.uKaA.value, B = W3.U.uKaB.value; [[R.rechts, 0], [R.links, 2]].forEach(([a, i]) => { for (let j = 0; j < 2; j++) { const p = a.kap[1 + j]; A[i + j].set(p.x, p.y, p.z, j ? 0.036 : 0.033); B[i + j].copy(a.kap[2 + j]); } });
    t1.set(-0.036, 0, 0).applyQuaternion(P1.q).add(P1.p); A[4].set(t1.x, t1.y, t1.z, 0.047); B[4].set(0.036, 0, 0).applyQuaternion(P1.q).add(P1.p); W3.U.uKaN.value = t > 7.1 || t < 0.8 ? 4 : 5;
  }
  return { bewege, R, U, dauer: DAUER, set zeit(t) { zeit = t; }, get zeit() { return zeit; } };
}
