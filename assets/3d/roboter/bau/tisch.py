"""Schatten auf den Armen für die Haltungen am Schreibtisch: zwischen/*.pkl + haltungen-tisch.json (haltungen.cjs) -> zwischen/tisch.pkl
backen.py rechnet die Arme so, wie sie bei der Auswahl stehen (Hand oben an der Scheibe). Am Schreibtisch hängen sie herunter; die Freiheit nach
Richtung von dort gäbe Flecken. Darum hier noch einmal dieselbe Rechnung für diese Haltungen, je Arm vier Zahlen: V(Richtung) = S(a + b·Richtung),
dazu der freie Himmel im Mittel (einmal für beide Arme). frei: wie viel Himmel ein Punkt höchstens sieht (packen.py wirft weg, was nirgends frei liegt)."""
from backen import *
H = json.load(open('haltungen-tisch.json')); JE = [(a, b) for a in (-.8, -.4, 0, .4, .8) for b in (-.8, -.4, 0, .4, .8)]   # 25 Strahlen je Lampe: weiche Schattenkanten ohne Stufen
lage = lambda x: Lage(qmat(np.array(x[3:]) / np.linalg.norm(x[3:])), x[:3])
NAH = np.concatenate([np.full(len(v[1]), v[0] in ('oberarm', 'ellbogen')) for v in A['teile'].values()])   # nur hier zählt der Rumpf mit: weiter vorn verdeckt er beweglich, das rechnet der Shader aus Kapseln
def proben(x):
    i, seite = x; h = H['haltungen'][i]; sx = 1 if seite == 'r' else -1; T = stelle_arm(dict(zip(H['knochen'], map(lage, h[seite])))); arm = [y[:4] for y in T]; R = np.concatenate([y[4] for y in T]); kopf, rumpf = lage(h['kopf']), lage(h['rumpf']); koerper = []
    for kn, p, n, m, a, t, d in K['teile'].values():
        if kn in ('kopf', 'auge_r', 'auge_l'): p, n = kopf.p(p - KP), kopf.n(n)
        koerper.append((p * [sx, 1, 1], n * [sx, 1, 1], t, m))
    sa, sr = Szene(arm), Szene(arm + koerper); n_ = len(sa.p); X, V, W = [], [], []; dreh = lambda v: v @ rumpf.R * [sx, 1, 1]   # Lampen in den Rumpf umrechnen, für den linken Arm gespiegelt
    for l in RIG:
        o, u, v, d = dreh(l['o'] - rumpf.t), dreh(l['u']), dreh(l['v']), dreh(l['d']); r = o - sa.p; e = np.linalg.norm(r, axis=1); r /= e[:, None]; c = (r * sa.n).sum(1); f = np.zeros(n_, 'f4')
        for a, b in JE:
            q = o + a * l['b'] * .5 * u + b * l['h'] * .5 * v - sa.p; q = (q / np.linalg.norm(q, axis=1)[:, None]).astype('f4')
            for sz, wer in ((sa, ~NAH), (sr, NAH)): j = np.flatnonzero((c > 0) & wer); f[j] += sz.e.run((sa.p[j] + sa.n[j] * 4e-4).astype('f4'), q[j], query='OCCLUDED') < 0
        X.append(np.einsum('nji,nj->ni', R, r)); V.append(f / len(JE)); W.append(np.maximum(c, 0) * np.maximum(-(r @ d), 0) * l['L'] * l['b'] * l['h'] / e ** 2)
    himmel = Sammler(sa, sa.p, sa.n, 192).himmel(); j = np.flatnonzero(NAH); himmel[j] = Sammler(sr, sa.p[j], sa.n[j], 192).himmel()
    return [np.stack(y, 1).astype('f4') for y in (X, V, W)] + [himmel.astype('f4')]
if __name__ == '__main__':
    aus = []; nr = range(len(H['haltungen']))
    with mp.get_context('fork').Pool(4) as pool: alle = pool.map(proben, [(i, s) for s in 'rl' for i in nr], chunksize=1)
    zeit('Strahlen')
    for k, s in enumerate('rl'):
        PR = [np.concatenate([p[j] for p in alle[k * len(nr):(k + 1) * len(nr)]], 1) for j in range(3)]
        p = passe_ruhig(*PR, TEILE, ZUG); aus.append(runde(p, PR[0], PR[2], FEIN[STOFF])); f, w = abweichung(p, *PR); print('Arm', s, 'Abweichung %.3f:' % (f.sum() / w.sum()) ** .5, ', '.join('%s %.3f' % (n, (f[i].sum() / w[i].sum()) ** .5) for n, (i, t) in zip(A['teile'], TEILE)), flush=True)
    him = np.stack([p[3] for p in alle]); pickle.dump(dict(licht=aus, himmel=him.mean(0), frei=him.max(0)), open('zwischen/tisch.pkl', 'wb')); zeit('fertig')
