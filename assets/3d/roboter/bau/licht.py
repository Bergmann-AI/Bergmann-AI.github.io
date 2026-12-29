"""Filmlicht, vorausberechnet: Lichtflächen wie am Set, mit Strahlen verfolgt (Embree). Je Punkt des Modells kommt heraus, wie viel
Licht jede Lichtgruppe bringt (weiche Schatten, zwei Mal zurückgeworfen) und aus welchen Richtungen der Punkt frei ist.
Alle Punkte benutzen dieselben Strahlrichtungen: So entsteht kein Rauschen, nur ein glatter Verlauf."""
import numpy as np, math
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
nrm = lambda v: np.asarray(v, float) / np.linalg.norm(v)
# Ort und Ziel in Metern (y oben, z zur Kamera, x nach rechts im Bild), Breite, Höhe, Watt, Farbe, Gruppe: 0 Führung, 1 Sonne, 2 Erde, 3 Aufhellung
RIG = [dict(n='fuehrung', o=(-1.95, 1.75, 1.05), z=(0, .70, 0), b=.9, h=.9, w=72, f=(1, .975, .94), g=0, je=(7, 7)),
       dict(n='sonne', o=(1.25, 1.35, -1.25), z=(0, .70, 0), b=.35, h=.9, w=130, f=(1, .93, .84), g=1, je=(4, 7)),
       dict(n='erde', o=(-1.3, .75, -1.25), z=(0, .62, 0), b=.8, h=1.6, w=40, f=(.35, .60, 1), g=2, je=(5, 7)),
       dict(n='fuell', o=(1.9, .9, 1.6), z=(0, .65, 0), b=1.6, h=1.6, w=4, f=(.75, .86, 1), g=3, je=(6, 6)),
       dict(n='oben', o=(.1, 2.2, -.2), z=(0, .8, 0), b=1.6, h=.35, w=12, f=(.92, .96, 1), g=3, je=(8, 3))]
WELT = (.008, .013, .024)
for l in RIG:
    o, z = np.array(l['o'], float), np.array(l['z'], float); d = nrm(z - o); u = nrm(np.cross(d, (0, 1, 0) if abs(d[1]) < .95 else (0, 0, -1))); l.update(o=o, d=d, u=u, v=np.cross(u, d), L=l['w'] / (math.pi * l['b'] * l['h']))   # L = Strahldichte
ALBEDO = np.array([.74, .02, .06, .025, .14, .55, .30, .01])   # je Material (WEISS, SCHWARZ, METALL, GUMMI, ROT, AUGE, STAHL, GLANZ)
class Szene:
    def __init__(s, teile):   # teile = [(Punkte, Normalen, Dreiecke, Material je Punkt)]
        s.p = np.vstack([t[0] for t in teile]); s.n = np.vstack([t[1] for t in teile]); o = np.cumsum([0] + [len(t[0]) for t in teile]); s.t = np.vstack([t[2] + a for t, a in zip(teile, o)]); s.m = np.concatenate([t[3] for t in teile]); s.ab = o
        s.e = EmbreeScene(); TriangleMesh(s.e, s.p[s.t].astype('f4'))
def direkt(sz, p, n):
    """Bestrahlung je Lichtfläche: (n, 5) mit Schatten und (n, 5) ohne Hindernisse"""
    E, U = np.zeros((len(p), len(RIG))), np.zeros((len(p), len(RIG))); og = (p + n * 4e-4).astype('f4'); nf = n.astype('f4')
    for x, l in enumerate(RIG):
        a, b = l['je']; gx, gy = np.meshgrid((np.arange(a) + .5) / a - .5, (np.arange(b) + .5) / b - .5); G = l['o'] + gx.ravel()[:, None] * l['b'] * l['u'] + gy.ravel()[:, None] * l['h'] * l['v']; k = l['L'] * l['b'] * l['h'] / len(G)
        for q in G.astype('f4'):
            r = q - og; d = np.sqrt((r * r).sum(1)); r /= d[:, None]; cn = (r * nf).sum(1); cl = -(r @ l['d'].astype('f4')); i = np.flatnonzero((cn > 0) & (cl > 0))
            if len(i) == 0: continue
            hit = sz.e.run(og[i], r[i], query='OCCLUDED', dists=(d[i] * .999).astype('f4')); f = cn[i] * cl[i] / d[i] ** 2 * k; U[i, x] += f; E[i, x] += np.where(hit < 0, f, 0)
    return E, U
def kugelrichtungen(M):   # gleichmäßig über die Kugel
    i = np.arange(M) + .5; z = 1 - 2 * i / M; w = i * math.pi * (3 - math.sqrt(5)); r = np.sqrt(1 - z * z); D = np.stack([r * np.cos(w), z, r * np.sin(w)], 1); a, b = .37, .81; Rx = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Ry = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); return (D @ Rx.T @ Ry.T).astype('f4')
class Sammler:
    """Blick von jedem Punkt in alle Richtungen: was wird getroffen, was ist frei"""
    def __init__(s, sz, p, n, M=320, weit=None, dreh=None):   # dreh: Drehung der Richtungen (Welt -> eigene Achsen der Punkte), nur für frei()
        D = kugelrichtungen(M); C = n.astype('f4') @ D.T; s.i, s.j = np.nonzero(C > 0); s.w = C[s.i, s.j]; s.N = len(p); s.sum = np.bincount(s.i, s.w, minlength=s.N); s.D = D; og = (p + n * 4e-4).astype('f4'); s.sz = sz; T, UV, A = [], [], []
        for a in range(0, len(s.i), 2000000):
            q = sz.e.run(og[s.i[a:a + 2000000]], D[s.j[a:a + 2000000]], output=True); T.append(q['primID'].astype('i4')); UV.append(np.stack([q['u'], q['v']], 1).astype('f4')); A.append(q['tfar'].astype('f4'))
        s.t, s.uv, s.ab = np.concatenate(T), np.concatenate(UV), np.concatenate(A)
    def mittel(s, x): return np.bincount(s.i, s.w * x, minlength=s.N) / s.sum
    def himmel(s, weit=None):   # Anteil freier Richtungen; weit: nur Hindernisse bis zu diesem Abstand zählen
        return s.mittel((s.t < 0).astype('f4') if weit is None else np.where(s.t < 0, 1, np.minimum(np.minimum(s.ab, 9) / weit, 1) ** 2))
    def zurueck(s, E):   # einmal zurückgeworfenes Licht; E je Punkt der Szene
        g = s.t >= 0; t = s.sz.t[s.t[g]]; u, v = s.uv[g].T; A = E * ALBEDO[s.sz.m][:, None]; r = np.zeros((s.N, E.shape[1])); i, w = s.i[g], s.w[g]
        for k in range(E.shape[1]): r[:, k] = np.bincount(i, w * (A[t[:, 0], k] * (1 - u - v) + A[t[:, 1], k] * u + A[t[:, 2], k] * v), minlength=s.N) / s.sum
        return r
    def frei(s, dreh=None):
        """Freiheit nach Richtung: V(d) = a + b·d, kleinste Quadrate über die Halbkugel; dreh = (n, 3, 3) dreht b in eigene Achsen"""
        V = (s.t < 0).astype(float); D = s.D.astype(float); X = [np.ones(len(s.i)), D[s.j, 0], D[s.j, 1], D[s.j, 2]]; M_ = np.zeros((s.N, 4, 4)); b = np.zeros((s.N, 4))
        for a in range(4):
            b[:, a] = s.mittel(X[a] * V)
            for c in range(a, 4): M_[:, a, c] = M_[:, c, a] = s.mittel(X[a] * X[c])
        M_ += np.eye(4) * np.array([1e-6, .010, .010, .010]); r = np.linalg.solve(M_, b[..., None])[..., 0]
        if dreh is not None: r[:, 1:] = np.einsum('nji,nj->ni', dreh, r[:, 1:])
        return r
