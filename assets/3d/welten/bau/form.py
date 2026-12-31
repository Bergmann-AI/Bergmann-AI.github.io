"""Formen für die 3D-Welten von Bergmann AI: Drehkörper, Platten mit runden Kanten, Rohre, Ketten, Zahnräder, Schrauben.
Alles eigene Konstruktion, gerechnet mit numpy (Blender liefert nur das Zerlegen von Flächen mit Löchern in Dreiecke).
y zeigt nach oben, z zur Kamera. Drehkörper stehen auf der y-Achse, Platten liegen in der x-y-Ebene und wachsen nach +z."""
import math, numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

# Materialien: dieselbe Reihenfolge wie in welt-material.js
LACK, SCHWARZ, METALL, GUMMI, MESSING, GOLD, STAHL, GLAS, PAPIER, HOLZ, LEDER, CHROM, LEUCHTE, BODEN, WAND, CREME, RUBIN, EMAIL, WARMWAND, BLAU, BETON, GRUEN = range(22)
nrm = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rx(w): w = math.radians(w); c, s = math.cos(w), math.sin(w); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(w): w = math.radians(w); c, s = math.cos(w), math.sin(w); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(w): w = math.radians(w); c, s = math.cos(w), math.sin(w); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def zu(z, oben=(0, 1, 0)):   # Drehung, die +y auf die Richtung z legt (Drehkörper ausrichten)
    y = nrm(z); h = np.asarray(oben, float); h = h if abs(np.dot(h, y)) < .95 else np.array([1., 0, 0]); x = nrm(np.cross(h, y)); return np.stack([x, y, np.cross(x, y)], 1)

class Netz:
    """v Punkte, t Dreiecke, m Material je Dreieck, d Richtung der Bürstung je Punkt (0 = keine), x Zusatzwert 0..1 je Punkt"""
    def __init__(s, v, t, m=0, d=None, x=None):
        s.v = np.asarray(v, float).reshape(-1, 3); s.t = np.asarray(t, int).reshape(-1, 3); s.m = np.full(len(s.t), m, int) if np.isscalar(m) else np.asarray(m, int)
        s.d = np.zeros((len(s.v), 3)) if d is None else np.broadcast_to(np.asarray(d, float), (len(s.v), 3)).copy(); s.x = np.zeros(len(s.v)) if x is None else np.broadcast_to(np.asarray(x, float), (len(s.v),)).copy()
    def __add__(s, o): return Netz(np.vstack([s.v, o.v]), np.vstack([s.t, o.t + len(s.v)]), np.concatenate([s.m, o.m]), np.vstack([s.d, o.d]), np.concatenate([s.x, o.x]))
    def __radd__(s, o): return s if o == 0 else o + s   # damit sum() geht
    def an(s, p=(0, 0, 0), R=None):   # drehen, dann schieben
        R = np.eye(3) if R is None else np.asarray(R, float); r = Netz(s.v @ R.T + np.asarray(p, float), s.t, s.m, s.d @ R.T, s.x)
        if np.linalg.det(R) < 0: r.t = r.t[:, ::-1]
        return r
    def mal(s, k): return s.an(R=np.diag(np.broadcast_to(np.asarray(k, float), (3,))))
    def stoff(s, m): return Netz(s.v, s.t, m, s.d, s.x)
    def buerste(s, d): return Netz(s.v, s.t, s.m, d(s.v) if callable(d) else d, s.x)
    def wert(s, x): return Netz(s.v, s.t, s.m, s.d, x(s.v) if callable(x) else x)
    def biege(s, f): return Netz(f(s.v), s.t, s.m, s.d, s.x)

def viereck(q): q = np.asarray(q); return np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
def rund(p, r=0., n=5, zu=False):
    """Ecken einer Linie runden: p = [(a, b[, eigener Radius])]"""
    P = [(np.array(q[:2], float), q[2] if len(q) > 2 else r) for q in p]; k = len(P); aus = []
    for i, (b, rr) in enumerate(P):
        if (not zu and i in (0, k - 1)) or rr <= 0: aus.append(b); continue
        a, c = P[i - 1][0], P[(i + 1) % k][0]; u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-9 or lv < 1e-9: aus.append(b); continue
        u, v = u / lu, v / lv; w = math.acos(np.clip(u @ v, -1, 1)); s = min(rr / max(math.tan(w / 2), 1e-6), lu * .49, lv * .49); q = s * math.tan(w / 2)
        if w > 3.10 or q < 1e-9: aus.append(b); continue
        M = b + nrm(u + v) * (q / math.sin(w / 2)); e0, e1 = b + u * s - M, b + v * s - M; o = math.acos(np.clip(nrm(e0) @ nrm(e1), -1, 1))
        for j in range(n + 1): f = j / n; aus.append(M + (math.sin((1 - f) * o) * e0 + math.sin(f * o) * e1) / math.sin(o))
    return [tuple(x) for x in aus]
def dicht(p, winkel=6., lang=.016):
    """Fein gerechnete Linie auf wenige Punkte bringen: dicht, wo sie sich krümmt, sonst weit. Je Stück höchstens winkel Grad oder lang Meter"""
    p = np.asarray(p, float); e = np.diff(p, axis=0); a = np.unwrap(np.arctan2(e[:, 1], e[:, 0])); m = np.concatenate([[0], np.cumsum(np.abs(np.diff(a)) / math.radians(winkel) + np.linalg.norm(e[1:], axis=1) / lang)])
    i = np.interp(np.linspace(0, m[-1], math.ceil(m[-1]) + 1), m, np.arange(len(m)) + .5); i[0], i[-1] = 0, len(p) - 1; j = np.arange(len(p)); return [(float(np.interp(u, j, p[:, 0])), float(np.interp(u, j, p[:, 1]))) for u in i]
def dreh(profil, seg=64, m=0, r=None, n=5, von=0., bis=360., lang=2.6):
    """Drehkörper um y. profil von unten innen über außen nach oben innen: [(Radius, Höhe[, Rundung])]; gebürstet in Drehrichtung
    lang: so viel länger als breit darf ein Viereck werden, sonst wird die Linie geteilt (schmale Dreiecke machen Streifen im Licht)"""
    p = np.array(rund(profil, r or 0., n))
    if lang: q = [p[0]]; [q.extend(a + (b - a) * (np.arange(1, z + 1) / z)[:, None]) for a, b in zip(p[:-1], p[1:]) for z in [max(1, math.ceil(np.linalg.norm(b - a) / max(lang * math.radians((bis - von) / seg) * max(a[0], b[0]), .006) - 1e-6))]]; p = np.array(q)
    k = len(p); voll = bis - von >= 359.99; w = np.radians(np.linspace(von, bis, seg, endpoint=not voll) if not voll else np.arange(seg) * 360. / seg); a = len(w)
    c, s = np.cos(w)[:, None], np.sin(w)[:, None]; v = np.stack([p[:, 0] * c, np.broadcast_to(p[:, 1], (a, k)), -p[:, 0] * s], -1).reshape(-1, 3); d = np.stack(np.broadcast_arrays(-s, 0 * s, -c), -1); d = np.broadcast_to(d, (a, k, 3)).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(a if voll else a - 1), np.arange(k - 1), indexing='ij'); i2 = (i + 1) % a; q = np.stack([i * k + j, i2 * k + j, i2 * k + j + 1, i * k + j + 1], -1).reshape(-1, 4); t = viereck(q)
    e = np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1) > 1e-14; return Netz(v, t[e], m, d)
def kugel(r, seg=48, m=0, von=-90., bis=90.): w = np.radians(np.linspace(von, bis, max(3, int(seg / 2 * (bis - von) / 180) + 1))); return dreh([(max(r * math.cos(x), 0), r * math.sin(x)) for x in w], seg, m)
def ring(R, r, seg=96, s2=12, m=0): return dreh([(R + r * math.cos(x), r * math.sin(x)) for x in np.linspace(-math.pi, math.pi, s2 + 1)], seg, m)   # Torus um y
def kreis(r, n=48, mitte=(0, 0), von=0., bis=360.):
    voll = bis - von >= 359.99; w = np.radians(np.linspace(von, bis, n, endpoint=not voll) if not voll else np.arange(n) * 360. / n + von); return np.stack([mitte[0] + r * np.cos(w), mitte[1] + r * np.sin(w)], 1)
def rechteck(b, h, r=0., n=6, mitte=(0, 0)): x, y = mitte; return np.array(rund([(x - b / 2, y - h / 2), (x + b / 2, y - h / 2), (x + b / 2, y + h / 2), (x - b / 2, y + h / 2)], r, n, True))
def _flaeche(p): x, y = p[:, 0], p[:, 1]; return .5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))
def versatz(p, d):   # Linie nach innen schieben (Umlauf gegen den Uhrzeigersinn; Löcher laufen andersherum und werden dadurch größer)
    a = p - np.roll(p, 1, 0); b = np.roll(p, -1, 0) - p; a /= np.maximum(np.linalg.norm(a, axis=1), 1e-12)[:, None]; b /= np.maximum(np.linalg.norm(b, axis=1), 1e-12)[:, None]
    na, nb = np.stack([a[:, 1], -a[:, 0]], 1), np.stack([b[:, 1], -b[:, 0]], 1); h = na + nb; c = np.maximum((h * h).sum(1), .35); return p - h * (2 * d / c)[:, None]
def innen_(p, L):   # liegt der Punkt im Umriss und in keinem Loch?
    j = np.zeros(len(p), bool)
    for l in L:
        a, b = l, np.roll(l, -1, 0)
        for i in range(0, len(p), 4000): x, y = p[i:i + 4000, 0][:, None], p[i:i + 4000, 1][:, None]; q = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / np.where(b[:, 1] == a[:, 1], 1e-30, b[:, 1] - a[:, 1]) + a[:, 0]); j[i:i + 4000] ^= q.sum(1) % 2 == 1
    return j
def fuelle(L, raster):
    """Fläche mit Löchern in möglichst gleichmäßige Dreiecke teilen, dazu ein Raster aus Punkten im Inneren. Ergebnis: neue Punkte, Dreiecke (Nummern: erst alle Ränder, dann die neuen Punkte)"""
    P = np.vstack(L); lo, hi = P.min(0), P.max(0); o = np.cumsum([0] + [len(l) for l in L]); K = [(int(o[j] + i), int(o[j] + (i + 1) % len(l))) for j, l in enumerate(L) for i in range(len(l))]; g = np.zeros((0, 2))
    if isinstance(raster, np.ndarray): g = raster[innen_(raster, L)]   # eigene Punkte im Inneren, z. B. feine Ringe, wo ein Schatten liegt
    elif raster:
        x, y = np.meshgrid(np.arange(lo[0] + raster / 2, hi[0], raster), np.arange(lo[1] + raster / 2, hi[1], raster * .866)); x = x + (np.arange(len(x)) % 2)[:, None] * raster / 2; g = np.stack([x.ravel(), y.ravel()], 1); g = g[innen_(g, L)] if len(g) else g
        if len(g): A, B = P[[a for a, _ in K]], P[[b for _, b in K]]; ab = B - A; q = np.maximum((ab * ab).sum(1), 1e-20); nah = np.concatenate([np.sqrt((((h := g[i:i + 2000])[:, None] - A - np.clip(((h[:, None] - A) * ab).sum(2) / q, 0, 1)[..., None] * ab) ** 2).sum(2)).min(1) for i in range(0, len(g), 2000)]); g = g[nah > raster * .45]
    v, _, f, ov, _, _ = delaunay_2d_cdt([Vector(p) for p in np.vstack([P, g]).tolist()], K, [], 0, 1e-7, True); v = np.array([tuple(p) for p in v]); n0 = len(P); neu, nr = [], []
    for i, u in enumerate(ov):   # Punkte wiederfinden; was neu dazukam (Kreuzung zweier Kanten), hinten anhängen
        if len(u) and min(u) < n0: nr.append(min(u))
        else: nr.append(n0 + len(neu)); neu.append(v[i])
    t = np.array([x for x in f if len(x) == 3], int); c = v[t].mean(1); t = t[innen_(c, L)]; return np.array(neu).reshape(-1, 2), np.array(nr)[t]
def randreihen(umriss, je=.005, tiefen=(.0014, .0034, .0064), raster=.0085):
    """Für Platten, an deren Rand ein weicher Schatten liegt: Umriss mit gleichmäßig verteilten Punkten und die Punkte im Inneren (raster in platte): erst Reihen gleich weit vom Rand, dahinter ein Raster"""
    p = np.asarray(umriss, float); p = np.vstack([a + (b - a) * (np.arange(n) / n)[:, None] for a, b in zip(p, np.roll(p, -1, 0)) for n in [max(1, round(np.linalg.norm(b - a) / je))]]); ab = np.roll(p, -1, 0) - p; q = (ab * ab).sum(1)
    weit = lambda x: np.sqrt(((x[:, None] - p - np.clip(((x[:, None] - p) * ab).sum(2) / q, 0, 1)[..., None] * ab) ** 2).sum(2).min(1)); x, y = np.meshgrid(np.arange(*(p[:, 0].min(), p[:, 0].max()), raster), np.arange(p[:, 1].min(), p[:, 1].max(), raster * .866)); x = x + (np.arange(len(x)) % 2)[:, None] * raster / 2; g = np.stack([x.ravel(), y.ravel()], 1)
    r = [versatz(p, d) for d in tiefen]; r = [x[weit(x) > .92 * d] for x, d in zip(r, tiefen)]; return p, np.vstack(r + [g[weit(g) > tiefen[-1] + raster * .5]])
def platte(umriss, loecher=(), dicke=.01, fase=.001, m=0, n=3, m_seite=None, hinten=True, raster=None, m_fase=None):
    """Platte mit gerundeten Kanten: Umriss (und Löcher) in x-y, vorn bei z = dicke; raster = Abstand der Punkte im Inneren (oder die Punkte selbst); m_fase = eigenes Material der vorderen Kante (poliert, wie bei feinen Uhren)"""
    L = [np.asarray(umriss, float)] + [np.asarray(l, float) for l in loecher]; L = [l if (_flaeche(l) > 0) == (i == 0) else l[::-1] for i, l in enumerate(L)]
    if raster is None: raster = min(.06, max(.009, math.sqrt(abs(sum(_flaeche(l) for l in L))) / 7))
    st = [(fase * (1 - math.sin(w)), fase * (1 - math.cos(w))) for w in np.linspace(0, math.pi / 2, n + 1)] if fase > 0 else [(0, 0)]   # (nach innen, Abstand zur Vorderkante)
    hoehen = [(a, dicke - b) for a, b in st]; hoehen += [(a, b) for a, b in st[::-1]] if hinten else [(0, 0.)]   # vorn nach hinten
    v, t, ms, o = [], [], [], 0; k = len(hoehen); caps = {0: [], k - 1: []}
    for l in L:
        N = len(l)
        for j, (a, z) in enumerate(hoehen): q = versatz(l, a) if a > 0 else l; v.append(np.column_stack([q, np.full(N, z)]))
        for j in range(k - 1): i = np.arange(N); i2 = (i + 1) % N; A, B = o + j * N, o + (j + 1) * N; q = np.stack([B + i, B + i2, A + i2, A + i], 1); t.append(viereck(q)); ms.append(np.full(2 * N, m_fase if m_fase is not None and j < n and fase > 0 else m if m_seite is None else m_seite))
        for j in caps: caps[j].append((o + j * N, N, v[-k + j]))
        o += k * N
    for j, c in caps.items():
        if j and not hinten: continue
        neu, tr = fuelle([q[:, :2] for _, _, q in c], raster); ix = np.concatenate([a + np.arange(N) for a, N, _ in c] + [o + np.arange(len(neu))]); v.append(np.column_stack([neu, np.full(len(neu), hoehen[j][1])])); o += len(neu); tr = ix[tr]; V = np.vstack(v)
        e = V[tr]; n_ = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0])[:, 2]; tr = tr[np.abs(n_) > 1e-14]; n_ = n_[np.abs(n_) > 1e-14]; w = (n_ > 0) != (j == 0); tr[w] = tr[w][:, ::-1]; t.append(tr); ms.append(np.full(len(tr), m))
    return Netz(np.vstack(v), np.vstack(t), np.concatenate(ms))
def kasten(b, h, t, r=.004, m=0, ecke=None, n=3): return platte(rechteck(b, h, r if ecke is None else ecke, 6), (), t, r, m, n).an((0, 0, -t / 2))   # Quader mit runden Kanten um die Mitte
def kurve(pts, je=10, zu=False):   # weiche Linie durch die Punkte (Catmull-Rom)
    p = np.asarray(pts, float); k = len(p); aus = []
    for i in range(k if zu else k - 1):
        g = (lambda j: p[j % k]) if zu else (lambda j: p[min(max(j, 0), k - 1)]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for u in np.arange(je) / je: aus.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3))
    if not zu: aus.append(p[-1])
    return np.array(aus)
def rahmen(C, zu=False, oben=None):   # Achsen entlang einer Kurve, ohne Verdrehen
    T = np.gradient(C, axis=0) if not zu else (np.roll(C, -1, 0) - np.roll(C, 1, 0)); T /= np.linalg.norm(T, axis=1)[:, None]; a = np.cross(T[0], [.31, .17, .93] if oben is None else oben); a /= np.linalg.norm(a); A = []
    for t in T: a = a - t * (a @ t) if oben is None else np.cross(t, oben); a = a / np.linalg.norm(a); A.append(a)
    A = np.array(A)
    if zu and oben is None:   # am Ende so weit zurückdrehen, dass der Ring schließt
        e = A[-1] - T[0] * (A[-1] @ T[0]); w = math.atan2(np.cross(A[0], e) @ T[0], A[0] @ e); u = -w * np.arange(len(C)) / len(C); A = A * np.cos(u)[:, None] + np.cross(T, A) * np.sin(u)[:, None]
    return T, A, np.cross(T, A)
def rohr(C, r, seg=12, m=0, zu=False, kappe=True, laengs=True):
    """Rohr entlang einer Kurve; r Zahl oder je Punkt; laengs: Bürstung längs, sonst rundherum"""
    C = np.asarray(C, float); T, A, B = rahmen(C, zu); k = len(C); r = np.broadcast_to(np.asarray(r, float), (k,)); w = np.arange(seg) * 2 * math.pi / seg; q = A[:, None] * np.cos(w)[None, :, None] + B[:, None] * np.sin(w)[None, :, None]
    v = (C[:, None] + q * r[:, None, None]).reshape(-1, 3); d = np.repeat(T, seg, 0) if laengs else np.cross(np.repeat(T, seg, 0), q.reshape(-1, 3)); i, j = np.meshgrid(np.arange(k if zu else k - 1), np.arange(seg), indexing='ij'); i2, j2 = (i + 1) % k, (j + 1) % seg
    t = viereck(np.stack([i * seg + j, i * seg + j2, i2 * seg + j2, i2 * seg + j], -1).reshape(-1, 4)); n = Netz(v, t, m, d)
    if kappe and not zu:   # halbrunde Enden
        for e, s in ((0, -1), (k - 1, 1)):
            h = kugel(r[e], max(8, seg), m, 0, 90).an(C[e], np.stack([A[e], T[e] * s, np.cross(A[e], T[e] * s)], 1)); n = n + h
    return n
def glied(l, b, r, seg=10, s2=8, m=0):   # Kettenglied: Ring in der x-y-Ebene, l lang (y), b breit (x)
    h = (l - b) / 2; w = np.linspace(-90, 90, seg); o = [(b / 2 * math.cos(math.radians(a)), h + b / 2 * math.sin(math.radians(a)), 0) for a in np.linspace(0, 180, seg)]; u = [(b / 2 * math.cos(math.radians(a)), -h + b / 2 * math.sin(math.radians(a)), 0) for a in np.linspace(180, 360, seg)]; return rohr(np.array(o + u), r, s2, m, True)
def kette(a, b, l=.012, br=.007, r=.0011, m=0, seg=8, s2=6):   # Kette von a nach b, Glieder abwechselnd um 90 Grad gedreht
    a, b = np.asarray(a, float), np.asarray(b, float); L = np.linalg.norm(b - a); st = l - 2.15 * r; n = max(1, round(L / st)); R = zu(b - a); g = glied(l * (L / st / n), br, r, seg, s2, m); return sum(g.an(a + (b - a) * (i + .5) / n, R @ ry(90 * (i % 2) + 45)) for i in range(n))
def zahnkranz(z, ra, hoehe, spitz=.32, fuss=.56, n=3, innen=False):
    """Umriss eines Zahnrads: z Zähne, Kopfradius ra, Zahnhöhe; spitz/fuss = Anteil der Teilung oben und unten; runde Köpfe"""
    aus = []; t = 2 * math.pi / z; ri = ra + hoehe if innen else ra - hoehe
    for i in range(z):
        w = i * t
        for f, r in [(-.5, ri), (-fuss / 2, ri), (-(fuss * .38 + spitz * .62) / 2, ri + (ra - ri) * .55)] + [(-spitz / 2 * math.cos(a), ra - (ra - ri) * .13 * (1 - math.sin(a))) for a in np.linspace(0, math.pi, n + 2)] + [((fuss * .38 + spitz * .62) / 2, ri + (ra - ri) * .55), (fuss / 2, ri)]: aus.append((r * math.cos(w + f * t), r * math.sin(w + f * t)))
    return np.array(aus)
def eingriff(z1, w1, z2, phi, innen=False):
    """So muss Rad 2 (z2 Zähne) stehen, damit es in Rad 1 (z1 Zähne, Drehung w1) greift; phi = Richtung von Rad 1 zu Rad 2, alles in Grad"""
    t1, t2 = 360 / z1, 360 / z2; return phi + (0 if innen else 180) - t2 * (.5 - (phi - w1) / t1) if not innen else phi - t2 * (.5 + (phi - w1) / t1)
def zahnrad(z, modul, dicke, m=0, bohrung=.004, arme=0, armbreite=.006, kranz=.012, nabe=.012, fase=.0008, spitz=.34, fuss=.60, n=1, rund_=.004):
    """Zahnrad in der x-y-Ebene, Teilkreis z * modul / 2, mit Speichen; gebürstet in Drehrichtung"""
    rt = z * modul / 2; ra = rt + modul; h = 2.2 * modul; u = zahnkranz(z, ra, h, spitz, fuss, n); lo = [kreis(bohrung, 20)]
    if arme: lo += speichen(arme, nabe, ra - h - kranz, armbreite, rund_)
    return platte(u, lo, dicke, fase, m, 1).buerste(turned)
def speichen(n, ri, ra, breite, r=.004, bauch=0., k=14):   # Löcher zwischen n Speichen (Kreisringstücke mit runden Ecken)
    aus = []
    for i in range(n):
        w0, w1 = 360 / n * i, 360 / n * (i + 1); b0, b1 = breite if isinstance(breite, tuple) else (breite, breite); a = lambda q: math.degrees(math.asin(min(.95, (b0 + (b1 - b0) * (q - ri) / max(ra - ri, 1e-9)) / 2 / q))); A, I = kreis(ra, k, von=w0 + a(ra), bis=w1 - a(ra)), kreis(ri, max(3, k // 2), von=w0 + a(ri), bis=w1 - a(ri))[::-1]
        e = [tuple(A[0]) + (r,)] + [tuple(x) + (0,) for x in A[1:-1]] + [tuple(A[-1]) + (r,), tuple(I[0]) + (r,)] + [tuple(x) + (0,) for x in I[1:-1]] + [tuple(I[-1]) + (r,)]; aus.append(np.array(rund(e, 0, 4, True)))
    return aus
def uhrkranz(z, modul, k=2):
    """Umriss eines Uhrenrads: schlanke Zähne mit spitzbogigem Kopf (k Punkte je Bogen); Teilkreis z * modul / 2"""
    rt = z * modul / 2; t = 2 * math.pi / z; ri = rt - 1.35 * modul; b = {0: (), 1: (.80,), 2: (.55, 1.05), 3: (.45, .85, 1.22)}[k]; halb = [(-.5, ri), (-.290, ri)] + ([(-.250, ri + .40 * modul)] if k > 2 else []) + [(-.236, rt)] + [(-.236 * math.cos(a) ** .8, rt + 1.02 * modul * math.sin(a)) for a in b]; halb = halb if k else halb[:2] + [(-.13, rt + modul)]; f = halb + ([(0, rt + 1.05 * modul)] if k else []) + [(-a, r) for a, r in halb[:0:-1]]   # k = 0: schlichte Zähne für die unscharfen Räder
    return np.array([(r * math.cos((i + a) * t), r * math.sin((i + a) * t)) for i in range(z) for a, r in f])
def feinrad(z, modul, dicke, m=MESSING, m_fase=None, arme=5, arm=(.0080, .0056), kranz=.0085, nabe=.014, bohrung=.004, fase=.0011, rund_=.007, n=1, x=0., k=2):
    """Rad eines feinen Uhrwerks in der x-y-Ebene: spitzbogige Zähne, sich verjüngende Speichen, polierte Kanten; die Rückseite bleibt offen"""
    ri = z * modul / 2 - 1.35 * modul - kranz; return platte(uhrkranz(z, modul, k), [kreis(bohrung, 20)] + (speichen(arme, nabe, ri, arm, rund_) if arme else []), dicke, fase, m, n, hinten=False, m_fase=m_fase).buerste(turned).wert(x)
def riffel(r, z0, z1, n, tiefe, m=0):   # Zylinder um y mit senkrechten Rillen (Münzrand)
    w = np.arange(2 * n) * math.pi / n; q = np.where(np.arange(2 * n) % 2, r - tiefe, r); a, b = [np.stack([q * np.cos(w), 0 * w + z, -q * np.sin(w)], 1) for z in (z0, z1)]; i = np.arange(2 * n); j = (i + 1) % (2 * n); return Netz(np.vstack([a, b]), viereck(np.stack([i, j, j + 2 * n, i + 2 * n], 1)), m, (0, 1, 0))
def kannel(profil, n, tiefe, m=0, auslauf=.012):
    """kannelierte Säule: n runde Rillen längs, oben und unten laufen sie aus; profil = weiche Linie [(Radius, Höhe)]"""
    p = np.asarray(profil, float)[:, :2]; y0, y1 = p[0, 1], p[-1, 1]; y = np.unique(np.round(np.concatenate([p[:, 1], y0 + auslauf * np.array([0, .25, .5, .75, 1, 1.4]), y1 - auslauf * np.array([0, .25, .5, .75, 1, 1.4])]), 6)); r = np.interp(y, p[:, 1], p[:, 0]); e = np.minimum(y - y0, y1 - y) - auslauf * .30; g = np.sqrt(1 - np.clip(1 - e / (auslauf * .7), 0, 1) ** 2)
    u = np.array([-.41, -.25, 0, .25, .41]); w = ((np.arange(n)[:, None] + u[None]) * 2 * math.pi / n).ravel(); d = np.tile(np.sqrt(np.maximum(1 - (u / .41) ** 2, 0)), n) * tiefe; R = r[None] - d[:, None] * g[None]; k, a = len(y), len(w)
    v = np.stack([R * np.cos(w)[:, None], np.broadcast_to(y, R.shape), -R * np.sin(w)[:, None]], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(a), np.arange(k - 1), indexing='ij'); i2 = (i + 1) % a; return Netz(v, viereck(np.stack([i * k + j, i2 * k + j, i2 * k + j + 1, i * k + j + 1], -1).reshape(-1, 4)), m, (0, 1, 0))
def strahlen(r0, h0, r1, h1, n, tiefe, m=0):   # Kegelring um y mit Kanten wie Sonnenstrahlen, von außen (r0) nach innen (r1)
    w = np.arange(2 * n) * math.pi / n; h = np.where(np.arange(2 * n) % 2, -tiefe, 0.); a, b = [np.stack([r * np.cos(w), z + h, -r * np.sin(w)], 1) for r, z in ((r0, h0), (r1, h1))]; i = np.arange(2 * n); j = (i + 1) % (2 * n); d = np.stack([np.cos(w), 0 * w, -np.sin(w)], 1); return Netz(np.vstack([a, b]), viereck(np.stack([i, j, j + 2 * n, i + 2 * n], 1)), m, np.vstack([d, d]))
def roemisch(text, h, dicke=.002, m=GOLD, fase=.0005):
    """aufgesetzte römische Zahl in der x-y-Ebene, Mitte im Ursprung, Höhe h: kräftige und feine Striche mit Füßchen"""
    x, teile = 0., []; d, f, s = .170 * h, .070 * h, .058 * h; strich = lambda a, b, w: teile.append(np.array([(a[0] - w / 2, a[1]), (b[0] - w / 2, b[1]), (b[0] + w / 2, b[1]), (a[0] + w / 2, a[1])])[::-1]); fuss = lambda x, y, w: teile.append(np.array([(x - w / 2, y - s / 2), (x + w / 2, y - s / 2), (x + w / 2, y + s / 2), (x - w / 2, y + s / 2)]))
    for c in text:
        if c == 'I': strich((x + .17 * h, -h / 2), (x + .17 * h, h / 2), d); [fuss(x + .17 * h, y, .32 * h) for y in (-h / 2 + s / 2, h / 2 - s / 2)]; x += .36 * h
        elif c == 'V': strich((x + .37 * h, -h / 2), (x + .13 * h, h / 2), d * 1.1); strich((x + .40 * h, -h / 2), (x + .64 * h, h / 2), f); fuss(x + .13 * h, h / 2 - s / 2, .34 * h); fuss(x + .64 * h, h / 2 - s / 2, .25 * h); x += .78 * h
        else: strich((x + .62 * h, -h / 2), (x + .14 * h, h / 2), d * 1.1); strich((x + .13 * h, -h / 2), (x + .63 * h, h / 2), f); [fuss(x + a * h, y, b * h) for a, b, y in ((.62, .34, -h / 2 + s / 2), (.13, .25, -h / 2 + s / 2), (.14, .34, h / 2 - s / 2), (.63, .25, h / 2 - s / 2))]; x += .78 * h
    return sum(platte(p, (), dicke, fase, m, 1, hinten=False, raster=0) for p in teile).an((-(x - .02 * h) / 2, 0, 0))
def turned(v): d = np.stack([-v[:, 1], v[:, 0], 0 * v[:, 0]], 1); return d / np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]   # Drehrillen in der x-y-Ebene
def schlitzschraube(r, h=.6, m=STAHL, dreh_=20.):   # Kopf mit Schlitz, Achse z, sitzt bei z = 0 auf
    b, H = r * .15, r * h; teile = []
    for s in (1, -1):
        w = math.degrees(math.asin(b / r)); u = kreis(r, 22, von=w, bis=180 - w); teile.append(platte(np.column_stack([u[:, 0] * s, u[:, 1] * s]), (), H, r * .10, m, 2))
    return (sum(teile) + dreh([(0, 0), (r * .98, 0), (r * .98, H * .55), (0, H * .55)], 28, SCHWARZ).an(R=rx(90))).buerste(turned).an(R=rz(dreh_))
def inbus(r, h=1.0, m=STAHL, seg=32, n=5):   # Zylinderkopfschraube mit Innensechskant, Achse z, sitzt bei 0 auf
    k = r * .52; H = r * h; n = dreh([(r, 0), (r, H, r * .16), (k * 1.03, H, r * .05), (k * 1.03, H - r * .1)], seg, m, n=n) + dreh([(k * 1.04, H - r * .06), (k, H - r * .1), (k, H - r * .7), (0, H - r * .7)], 6, SCHWARZ); return n.an(R=rx(90))

# ------------------------------------------------------------------ Punkte verschmelzen, Normalen mit Kantenwinkel
def normalen(n, winkel=35.):
    """Je Ecke eine Normale (Mittel der Nachbarflächen unterhalb des Kantenwinkels, nach Fläche und Winkel gewichtet); gleiche Ecken werden ein Punkt.
    Ergebnis: Punkte, Normalen, Material, Richtung, Zusatz, Dreiecke"""
    q = np.round(n.v / 2e-6).astype(np.int64); _, erst, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); v = n.v[erst]; t = inv[n.t]; ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); t, m, tu = t[ok], n.m[ok], n.t[ok]
    e = v[t]; f = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); A = np.linalg.norm(f, axis=1); gut = A > 1e-16; t, m, tu, e, f, A = t[gut], m[gut], tu[gut], e[gut], f[gut], A[gut]; fn = f / A[:, None]; w = np.zeros((len(t), 3))
    for k in range(3): a, b = e[:, (k + 1) % 3] - e[:, k], e[:, (k + 2) % 3] - e[:, k]; w[:, k] = np.arccos(np.clip((a * b).sum(1) / np.maximum(np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1), 1e-20), -1, 1))
    ecke = t.ravel(); fl = np.repeat(np.arange(len(t)), 3); ordn = np.argsort(ecke, kind='stable'); es = ecke[ordn]; anz = np.bincount(es, minlength=len(v)); start = np.concatenate([[0], np.cumsum(anz)]); gew = (w * A[:, None]).ravel(); N = np.zeros((len(ecke), 3)); c = math.cos(math.radians(winkel)); mx = int(anz.max())
    for j in range(mx):   # jede Ecke mit der j-ten Fläche an ihrem Punkt
        g = np.flatnonzero(anz[ecke] > j); o = ordn[start[ecke[g]] + j]; d = (fn[fl[g]] * fn[fl[o]]).sum(1) >= c; N[g[d]] += fn[fl[o[d]]] * gew[o[d]][:, None]
    N /= np.maximum(np.linalg.norm(N, axis=1), 1e-20)[:, None]; em = np.repeat(m, 3); eu = tu.ravel(); schl = np.column_stack([ecke, np.round(N * 80).astype(int), em, np.round(n.d[eu] * 20).astype(int), np.round(n.x[eu] * 200).astype(int)]); _, first, inv = np.unique(schl, axis=0, return_index=True, return_inverse=True)
    return v[ecke[first]], N[first], em[first], n.d[eu[first]], n.x[eu[first]], inv.reshape(-1, 3)
