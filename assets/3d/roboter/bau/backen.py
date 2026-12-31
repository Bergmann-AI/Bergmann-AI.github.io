"""Licht vorausberechnen, Unsichtbares wegwerfen, alles klein verpacken: zwischen/*.pkl -> roboter.bin + roboter.json
Körper: je Punkt acht Zahlen, aus denen sich das Licht jeder Gruppe für jede Kopfhaltung ergibt. Arm: je Punkt die Freiheit nach
Richtung in zwei Haltungen (offene Hand, zeigende Hand); das Licht rechnet der Shader, weil der Arm sich frei bewegt."""
import json, gzip, pickle, sys, os, time
import multiprocessing as mp
from licht import *
from passen import *
GROB = 'GROB' in os.environ; ZUG = float(os.environ.get('ZUG', .01)); t0 = time.time(); zeit = lambda s: print(s, round(time.time() - t0, 1), 's', flush=True)
K = pickle.load(open('zwischen/koerper.pkl', 'rb')); A = pickle.load(open('zwischen/arm.pkl', 'rb')); TEILE = []
for v in A['teile'].values(): o = TEILE[-1][0].stop if TEILE else 0; TEILE.append((slice(o, o + len(v[1])), v[5]))
STOFF = np.concatenate([v[3] for v in A['teile'].values()])   # Material je Punkt des Arms
KN = {**K['knoten'], **A['knoten'], '_': {**K['knoten']['_'], **A['knoten']['_'], 'sgn': -1}}
KNOCHEN = {'koerper': ['rumpf', 'hals', 'kopf', 'auge_r', 'auge_l'], 'arm': ['oberarm', 'ellbogen', 'unterarm', 'hand'] + ['f%d%d' % (i, k) for i in (1, 2, 3, 4, 5) for k in (1, 2, 3)]}
WEISS, SCHWARZ, METALL, GUMMI, ROT, AUGE, STAHL, GLANZ = range(8); LIDMASS = .04
def rot(ax, w): c, s = math.cos(w), math.sin(w); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
def qmat(q): x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def zu_quat(R): w = math.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2; return np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], 4 * w * w]) / (4 * w)
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
class Lage:
    def __init__(s, R=np.eye(3), t=(0, 0, 0)): s.R, s.t = np.asarray(R, float), np.asarray(t, float)
    def __mul__(s, o): return Lage(s.R @ o.R, s.R @ o.t + s.t)
    def p(s, v): return v @ s.R.T + s.t
    def n(s, v): return v @ s.R.T
# ------------------------------------------------------------------ Haltungen
KP = np.array(KN['kopf']['p']); GIER = [-.70, -.46, -.23, 0, .23, .46, .70]; NICK = [-.25, .08, .40, .72]
if GROB: GIER, NICK = [-.70, -.35, 0, .35, .70], [-.10, .40]
def koerper_haltung(gier, nick):   # wie in roboter.js: die Figur dreht ein Viertel mit, der Kopf den Rest
    fig = Lage(np.eye(3), (0, .2, -.02)) * Lage(rot('y', .25 * gier) @ rot('x', .035)) * Lage(np.eye(3), (0, -.2, 0)); hy = .75 * gier; Rk = rot('y', hy) @ rot('x', nick - .035) @ rot('z', -hy * .13); return fig, Rk
def stelle_koerper(gier, nick):
    fig, Rk = koerper_haltung(gier, nick); q = zu_quat(Rk); aus = []
    for name, (kn, p, n, m, a, t, d) in K['teile'].items():
        if kn in ('kopf', 'auge_r', 'auge_l'): p, n = (p - KP) @ Rk.T + KP, n @ Rk.T
        elif kn == 'hals':
            w = sst(.655, .748, p[:, 1]); Q = np.column_stack([q[:3] * w[:, None], 1 + (q[3] - 1) * w]); Q /= np.linalg.norm(Q, axis=1)[:, None]
            def qd(v): c = np.cross(Q[:, :3], v) + Q[:, 3:] * v; return v + 2 * np.cross(Q[:, :3], c)
            p, n = KP + qd(p - KP), qd(n)
        aus.append((fig.p(p), fig.n(n), t, m))
    kn, p, n, m, a, t, d = A['teile']['schulter']; S0 = np.array(KN['oberarm']['p']); R0 = qmat(KN['oberarm']['q'])   # die Schulterkugeln stehen immer da: sie werfen Schatten auf den Rumpf
    for sx in (1, -1): M = np.diag([sx, 1., 1.]); q_ = (p @ R0.T + S0) @ M; aus.append((fig.p(q_), fig.n(n @ R0.T @ M), t if sx > 0 else t[:, ::-1], m))
    return aus
HALT = {'offen': ({2: [5, 9, 6], 3: [3, 8, 6], 4: [6, 10, 7], 5: [9, 13, 9], 's': 1}, [[.74, .60, .30], [.52, .84, .16], [.38, .92, .06], [-.35, .10, .93]]),
        'zeigen': ({2: [9, 13, 9], 3: [74, 92, 50], 4: [79, 94, 50], 5: [82, 92, 48], 's': .12}, [[.30, .66, .69], [-.28, .70, .66], [-.78, .46, .42], [-.62, .10, -.78]])}
def achsen(y, z): y = nrm(y); z = nrm(np.asarray(z, float) - y * np.dot(z, y)); return np.stack([np.cross(y, z), y, z], 1)
def arm_haltung(W, yA, zA, halt, pol=(-.55, -1, -.12)):   # dieselbe Rechnung wie loese() in roboter.js
    L1, L2 = KN['oberarm']['l'], KN['unterarm']['l']; S = np.array(KN['oberarm']['p']); W = np.asarray(W, float); d = W - S; l = np.linalg.norm(d); d /= l; a = (L1 * L1 - L2 * L2 + l * l) / (2 * l); h = math.sqrt(max(0, L1 * L1 - a * a)); p = nrm(np.asarray(pol, float) - d * np.dot(pol, d)); E = S + d * a + p * h; p = -p
    RH = achsen(yA, zA); hz = RH[:, 2] * .75 + p * .25; k = {'oberarm': Lage(achsen(E - S, p), S), 'ellbogen': Lage(achsen(W - E, p), E), 'unterarm': Lage(achsen(W - E, hz), E), 'hand': Lage(RH, W)}; f, D = HALT[halt]
    for i in (2, 3, 4, 5):
        e = k['hand'] * Lage(rot('z', KN['f%d1' % i]['spreiz'] * f['s']) @ rot('x', math.radians(f[i][0])), KN['f%d1' % i]['p']); k['f%d1' % i] = e
        for j in (1, 2): e = e * Lage(rot('x', math.radians(f[i][j])), KN['f%d%d' % (i, j + 1)]['p']); k['f%d%d' % (i, j + 1)] = e
    Q = [achsen(D[j], D[3]) for j in range(3)]; e = k['hand'] * Lage(Q[0], KN['f11']['p']); k['f11'] = e; e = e * Lage(Q[0].T @ Q[1], KN['f12']['p']); k['f12'] = e; k['f13'] = e * Lage(Q[1].T @ Q[2], KN['f13']['p']); return k
BIND = {'schlauch_ellbogen': ('ellbogen', Lage(rot('x', KN['_']['bieg']), (0, KN['oberarm']['l'], 0))), 'sehnen_hand': ('hand', Lage(np.eye(3), (0, KN['unterarm']['l'], 0)))}   # Schläuche hängen an zwei Knochen
def stelle_arm(k):
    aus = []
    for name, (kn, p, n, m, a, t, d) in A['teile'].items():
        q, r, R = k[kn].p(p), k[kn].n(n), np.broadcast_to(k[kn].R, (len(p), 3, 3))
        if name in BIND: k2, B = BIND[name]; w = a[:, 2:3]; p2, n2 = (p - B.t) @ B.R, n @ B.R; q = q * (1 - w) + k[k2].p(p2) * w; r = r * (1 - w) + k[k2].n(n2) * w; r /= np.linalg.norm(r, axis=1)[:, None]
        aus.append((q, r, t, m, R))
    return aus
ARM = [arm_haltung((-.165, .62, .405), (-.16, 1, .10), (.05, 0, 1), 'offen'), arm_haltung((-.24, .46, .34), (.10, .86, .62), (0, -.35, 1), 'zeigen')]
# ------------------------------------------------------------------ Rechnen (vier Haltungen gleichzeitig)
RUECK = [(-.46, NICK[1]), (0, NICK[1]), (.46, NICK[1])] if not GROB else [(-.35, NICK[0]), (0, NICK[0]), (.35, NICK[0])]   # für diese Haltungen auch das zurückgeworfene Licht
def back_koerper(h):
    sz = Szene(stelle_koerper(*h)); nk = sz.ab[len(K['teile'])]; p, n = sz.p, sz.n; voll = h in RUECK; k = slice(None) if voll else slice(nk); E, U = direkt(sz, p[k], n[k]); r = [E[:nk].astype('f4'), U[:nk].astype('f4')]
    if voll: s = Sammler(sz, p, n, 160 if GROB else 384); r += [s.zurueck(E + s.zurueck(E))[:nk].astype('f4'), s.himmel()[:nk].astype('f4'), s.himmel(.012)[:nk].astype('f4')]
    return r
WINKEL = [np.eye(3)] + [rot(ax, s * .42) for ax in 'xyz' for s in (1, -1)] + [rot('y', s * .3) @ rot('x', t * .3) for s in (1, -1) for t in (1, -1)]   # so weit weicht der Arm von der gebackenen Haltung ab
def back_arm(j):
    """Freiheit nach Richtung, gemessen dort, wo die Lampen wirklich stehen (rechter und linker Arm haben je eigene Werte)"""
    k = ARM[j]; T = stelle_arm(k); arm = [x[:4] for x in T]; rumpf = stelle_koerper(0, .08)[:len(K['teile'])]; R = np.concatenate([x[4] for x in T]); nah = np.concatenate([np.full(len(v[1]), v[0] in ('oberarm', 'ellbogen')) for v in A['teile'].values()])
    sa = Szene(arm); sr = Szene(arm + rumpf); n_ = len(sa.p); s = Sammler(sa, sa.p, sa.n, 192 if GROB else 448); h, c = s.himmel(), s.himmel(.012); i = np.flatnonzero(nah); h[i] = Sammler(sr, sa.p[i], sa.n[i], 192 if GROB else 448).himmel(); aus = []
    for seite in (1, -1):
        X, V, W = [], [], []
        for l in RIG:
            for w in WINKEL[:7 if GROB else None]:
                f, u, d0 = np.zeros(n_, 'f4'), np.zeros(n_, 'f4'), w @ (nrm(l['o'] - np.array([0, .65, .25])) * [seite, 1, 1]); g = .5 * l['L'] * l['b'] * l['h'] / 5.5
                for a, b in ((0, 0), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7)):
                    d = nrm(l['o'] - np.array([0, .65, .25]) + a * l['b'] * .5 * l['u'] + b * l['h'] * .5 * l['v']) * [seite, 1, 1]; d = (w @ d).astype('f4'); cn = sa.n.astype('f4') @ d
                    for sz, wer in ((sa, ~nah), (sr, nah)):
                        i = np.flatnonzero((cn > 0) & wer)
                        if len(i): hit = sz.e.run((sa.p[i] + sa.n[i] * 4e-4).astype('f4'), np.broadcast_to(d, (len(i), 3)).copy(), query='OCCLUDED'); u[i] += cn[i]; f[i] += np.where(hit < 0, cn[i], 0)
                X.append(np.einsum('nji,j->ni', R, d0)); V.append(np.where(u > 0, f / np.maximum(u, 1e-6), 0)); W.append(u * g * (1.5 if w is WINKEL[0] else 1))
        X, V, W = np.stack(X, 1), np.stack(V, 1), np.stack(W, 1); aus.append([x.astype('f4') for x in (np.concatenate([X, np.zeros((n_, 1, 3))], 1), np.concatenate([V, h[:, None]], 1), np.concatenate([W, np.full((n_, 1), .04 * W.max())], 1))])
    return aus + [h, c]
def rechne(x): return back_koerper(x[1]) if x[0] == 'k' else back_arm(x[1])
if __name__ == '__main__':
    HK = [(g, n) for n in NICK for g in GIER]; auf = [('a', 0), ('a', 1)] + [('k', h) for h in RUECK] + [('k', h) for h in HK if h not in RUECK]
    with mp.get_context('fork').Pool(4) as pool: erg = pool.map(rechne, auf, chunksize=1)
    zeit('Strahlen'); fa = []
    for j, (r, l, h, c) in enumerate(erg[:2]):
        P = [passe_ruhig(*x, TEILE, ZUG) for x in (r, l)]; fa.append([runde(p, x[0], x[2], FEIN[STOFF]) for p, x in zip(P, (r, l))] + [h, c]); print('Arm', ('offen', 'zeigend')[j], 'Abweichung', *['%.4f gerundet %.4f' % tuple((lambda f, w: (f.sum() / w.sum()) ** .5)(*abweichung(q, *x)) for q in (p, r_ * (4. / 127))) for p, r_, x in zip(P, fa[j], (r, l))], flush=True)
    zeit('Arme'); fk = dict(zip([x[1] for x in auf[2:]], erg[2:])); X = np.array([[g / .7, (n - .235) / .485] for g, n in HK]); E, U = (np.stack([fk[h][k] for h in HK], 1) for k in (0, 1)); H = np.stack([fk[h][3] for h in RUECK], 1); L = {}
    for l, name in enumerate(('K', 'S', 'B')): i = U[..., l].max(1) > 0; p = np.zeros((len(U), 3), 'f4'); V = np.where(U[..., l] > 1e-5, E[..., l] / np.maximum(U[..., l], 1e-5), 0); p[i] = passe(V[i], U[i][..., l], X, 50, 4., ZUG); L[name] = p
    for l, name in ((3, 'F'), (4, 'T')): L[name] = E[..., l].sum(1) / np.maximum(U[..., l].sum(1), 1e-6)
    B = np.stack([fk[h][2] for h in RUECK], 1); m = RUECK.index((0, NICK[1] if not GROB else NICK[0])); farbe = np.array([np.dot(l['f'], (.2126, .7152, .0722)) for l in RIG]); L['BK'] = B[..., 0]; L['BR'] = (B[:, m, 1:] * farbe[1:]).sum(1); L['H'] = H.mean(1); L['HM'] = H.max(1); L['C'] = fk[RUECK[m]][4]
    BG = [float(math.acos(np.dot(nrm(k['ellbogen'].t - k['oberarm'].t), nrm(k['hand'].t - k['ellbogen'].t)))) for k in ARM]; pickle.dump(dict(arm=fa, koerper=L, beuge=BG), open('zwischen/' + ('licht_grob.pkl' if GROB else 'licht.pkl'), 'wb')); zeit('fertig')
