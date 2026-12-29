"""Bauteile aus Abstandsfeldern: f(P) < 0 ist innen. Runde Kanten, Schlitze und Übergänge ergeben sich von selbst, die Normalen
kommen aus dem Feld (nicht aus den Dreiecken). Alles rechnet mit Punktlisten (n, 3) in Metern."""
import numpy as np, fast_simplification
from skimage.measure import marching_cubes
A = np.array
def lg(x): return np.sqrt((x * x).sum(-1))
def kugel(c, r): return lambda p: lg(p - A(c)) - r
def quader(c, h, r=0.):   # Mitte, halbe Maße, Kantenradius
    c, h = A(c, float), A(h, float) - r
    def f(p): q = np.abs(p - c) - h; return lg(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
    return f
def kapsel_(a, b, r, r2=None):   # Kapsel, auch kegelig
    a, b = A(a, float), A(b, float); d = b - a; l = d @ d; r2 = r if r2 is None else r2
    def f(p): t = np.clip((p - a) @ d / l, 0, 1); return lg(p - a - t[:, None] * d) - (r + (r2 - r) * t)
    return f
def zylinder(a, b, r, rund=0.):
    a, b = A(a, float), A(b, float); d = b - a; l = np.linalg.norm(d); d = d / l; m = (a + b) / 2
    def f(p):
        q = p - m; h = q @ d; u = lg(q - h[:, None] * d) - r + rund; v = np.abs(h) - l / 2 + rund
        return np.minimum(np.maximum(u, v), 0) + np.sqrt(np.maximum(u, 0) ** 2 + np.maximum(v, 0) ** 2) - rund
    return f
def torus(c, achse, R, r):
    c, n = A(c, float), A(achse, float) / np.linalg.norm(achse)
    def f(p): q = p - c; h = q @ n; return np.hypot(lg(q - h[:, None] * n) - R, h) - r
    return f
def ebene(p0, n):   # innen = gegen die Normale
    p0, n = A(p0, float), A(n, float) / np.linalg.norm(n); return lambda p: (p - p0) @ n
def rohrstueck(st):
    """Superellipsen-Rohr entlang y: Stützstellen (y, a, b, cz, e[, cx]) schon weich und dicht; Abstand über den Gradienten genähert, Enden offen"""
    st = A([list(s) + [0.] * (6 - len(s)) for s in st], float)
    def f(p):
        a, b, cz, e, cx = (np.interp(p[:, 1], st[:, 0], st[:, k]) for k in range(1, 6)); x, z = np.abs(p[:, 0] - cx) / a, np.abs(p[:, 2] - cz) / b
        s = np.maximum(x ** e + z ** e, 1e-12); k = s ** (1 / e); g = np.sqrt((x ** (e - 1) / a) ** 2 + (z ** (e - 1) / b) ** 2) * s ** (1 / e - 1); return (k - 1) / np.maximum(g, 1e-3)
    return f
def stadion(x0, y0, ly, r, z0=0.):   # Langloch in der x/y-Ebene, offen nach +z ab z0
    def f(p): return np.maximum(np.hypot(p[:, 0] - x0, np.maximum(np.abs(p[:, 1] - y0) - ly, 0)) - r, z0 - p[:, 2])
    return f
def oder(*fs):
    return lambda p: np.min([f(p) for f in fs], 0)
def und(*fs): return lambda p: np.max([f(p) for f in fs], 0)
def ohne(f, *g): return lambda p: np.max([f(p)] + [-q(p) for q in g], 0)
def w_oder(k, *fs):   # weiche Vereinigung, k = Breite der Kehle
    def h(p):
        d = fs[0](p)
        for g in fs[1:]: e = g(p); t = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - t * t * k * .25
        return d
    return h
def w_und(k, *fs):
    g = w_oder(k, *[(lambda f: (lambda p: -f(p)))(f) for f in fs]); return lambda p: -g(p)
def w_ohne(k, f, *g): return w_und(k, f, *[(lambda q: (lambda p: -q(p)))(q) for q in g])
def dicker(f, d): return lambda p: f(p) - d
def schale_(f, d): return lambda p: np.maximum(f(p), -f(p) - d)   # Haut der Dicke d nach innen
def dreh_(f, M, t=(0, 0, 0)):   # Feld gedreht (Spalten von M = Achsen des Teils) und verschoben
    M, t = A(M, float), A(t, float); return lambda p: f((p - t) @ M)
def gradient(f, p, h=2e-5):
    g = np.stack([f(p + e) - f(p - e) for e in np.eye(3) * h], 1); return g / np.maximum(np.linalg.norm(g, axis=1)[:, None], 1e-12)
def auf(f, v, h, runden=3, w=2e-5):   # Punkte auf die Oberfläche ziehen, Normalen dazu
    for _ in range(runden): d = f(v); v = v - gradient(f, v, w) * np.clip(d, -h, h)[:, None]
    return v, gradient(f, v, w)
def verfeinern(f, v, t, no, h, winkel, kurz, lang=9., runden=5):
    """teilt Kanten, an deren Mitte die gemittelte Normale von der wahren abweicht: so laufen Spiegelungen ohne Knicke über die Fläche. Kanten über lang werden immer geteilt: Licht und Schatten stehen je Punkt"""
    c0 = np.cos(np.radians(winkel))
    for _ in range(runden):
        e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.reshape(3, -1).T
        a, b = v[u[:, 0]], v[u[:, 1]]; l = np.linalg.norm(b - a, axis=1); m, nm = auf(f, (a + b) / 2, h * 3, 2); q = no[u[:, 0]] + no[u[:, 1]]; q /= np.maximum(np.linalg.norm(q, axis=1)[:, None], 1e-9)
        teil = ((q * nm).sum(1) < c0) & (l > kurz) | (l > lang); weg = np.linalg.norm(m - (a + b) / 2, axis=1); teil &= weg < l * .5
        if not teil.any(): break
        neu = np.full(len(u), -1); neu[teil] = len(v) + np.arange(teil.sum()); v = np.vstack([v, m[teil]]); no = np.vstack([no, nm[teil]]); M = neu[inv]; z = (M >= 0).sum(1); T = [t[z == 0]]
        for k in range(3):   # Dreiecke so drehen, dass die geteilte Kante immer vorn liegt
            g = (z == 1) & (M[:, k] >= 0); A_, B_, C_ = t[g][:, k], t[g][:, (k + 1) % 3], t[g][:, (k + 2) % 3]; m0 = M[g][:, k]; T += [np.stack([A_, m0, C_], 1), np.stack([m0, B_, C_], 1)]
            g = (z == 2) & (M[:, k] < 0); A_, B_, C_ = t[g][:, k], t[g][:, (k + 1) % 3], t[g][:, (k + 2) % 3]; m1, m2 = M[g][:, (k + 1) % 3], M[g][:, (k + 2) % 3]; T += [np.stack([C_, m2, m1], 1), np.stack([A_, B_, m1], 1), np.stack([A_, m1, m2], 1)]
        g = z == 3; A_, B_, C_ = t[g].T; m0, m1, m2 = M[g].T; T += [np.stack([A_, m0, m2], 1), np.stack([m0, B_, m1], 1), np.stack([m2, m1, C_], 1), np.stack([m0, m1, m2], 1)]; t = np.vstack(T)
    return v, t, no
def netz(f, lo, hi, h, ziel, winkel=4., kurz=None, lang=9.):
    """Feld -> (Punkte, Dreiecke, Normalen). h = Raster, ziel = Zahl der Dreiecke nach dem Ausdünnen"""
    lo, hi = A(lo, float) - A([.371, .418, .293]) * h, A(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]
    # erst grob, dann nur nahe der Oberfläche fein rechnen; weit weg genügt das Vorzeichen
    s = 6; gx = [a[::s] for a in ax]; G = np.stack(np.meshgrid(*gx, indexing='ij'), -1).reshape(-1, 3); g = f(G).reshape([len(a) for a in gx])
    def fein(x):
        for k in range(3): x = np.repeat(x, s, k)
        x = x[:n[0], :n[1], :n[2]]; return x if x.shape == tuple(n) else np.pad(x, [(0, n[i] - x.shape[i]) for i in range(3)], mode='edge')
    nah = np.abs(g) < h * s * 2.2
    for k in range(3): nah = nah | np.roll(nah, 1, k)
    F = np.where(fein(g) < 0, -1., 1.).astype('f4'); ii = np.flatnonzero(fein(nah)); idx = np.stack(np.unravel_index(ii, n), 1); W = np.zeros(len(ii), 'f4')
    for a in range(0, len(ii), 400000): W[a:a + 400000] = f(lo + idx[a:a + 400000] * h)
    W[np.abs(W) < h * 1e-3] = h * 1e-3; F.ravel()[ii] = W   # nie genau auf einem Gitterpunkt: sonst entstehen Dreiecke ohne Fläche
    v, t, _, _ = marching_cubes(F, 0, spacing=(h,) * 3); v = v.astype(float) + lo
    if len(t) > ziel: v, t = fast_simplification.simplify(v.astype('f4'), t.astype('i4'), target_count=ziel, agg=5); v = v.astype(float); t = np.asarray(t)
    v, no = auf(f, v, h); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; fn = np.cross(b - a, c - a); fl = np.linalg.norm(fn, axis=1); gut = fl > 1e-12
    if (fn * no[t].sum(1)).sum() < 0: t = t[:, ::-1]
    return verfeinern(f, v, t[gut], no, h, winkel, kurz or h * 1.6, lang)
