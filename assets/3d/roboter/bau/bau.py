"""Baut den Roboter von Bergmann AI: Kopf und Körperformen aus dem MakeHuman-Grundmodell (CC0), alles Mechanische eigen konstruiert.
Ausgabe: roboter.bin + roboter.json (Teile, Drehpunkte). Rechte Seite des Roboters (vom Betrachter aus links), links wird gespiegelt."""
import sys, json, math, struct, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from basis import *

SCHALE, GRAPHIT, METALL, LICHT, GUMMI, AUGE, PANZER = 0, 1, 2, 3, 4, 5, 6
V, F, G, J = mensch(); W = gewichte()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
P = lambda n: J[n].copy()
nrm = lambda v: np.asarray(v, float) / np.linalg.norm(v)

# ------------------------------------------------------------------ Werkzeuge
class Netz:
    """Punkte, Flächen, Material je Fläche"""
    def __init__(s, v, f, m=0): s.v = np.asarray(v, float).reshape(-1, 3); s.f = [list(x) for x in f]; s.m = [m] * len(s.f) if np.isscalar(m) else list(m)
    def __add__(s, o):
        n = len(s.v); return Netz(np.vstack([s.v, o.v]), s.f + [[i + n for i in f] for f in o.f], s.m + o.m)
    def tr(s, M=None, t=(0, 0, 0)):
        v = s.v if M is None else s.v @ np.asarray(M).T
        r = Netz(v + np.asarray(t), s.f, s.m)
        if M is not None and np.linalg.det(M) < 0: r.f = [f[::-1] for f in r.f]
        return r
def summe(l):
    r = l[0]
    for x in l[1:]: r = r + x
    return r
def zu_obj(n):
    me = bpy.data.meshes.new('x'); me.from_pydata(n.v.tolist(), [], n.f)
    for i in range(7): me.materials.append(None)
    me.polygons.foreach_set('material_index', n.m); me.update()
    o = bpy.data.objects.new('x', me); sc.collection.objects.link(o); return o
def von_obj(o, weg=True):
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh()
    r = Netz([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons], [p.material_index for p in me.polygons])
    e.to_mesh_clear()
    if weg: m = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    return r
def mod(n, *mods):
    o = zu_obj(n)
    for t, kw in mods:
        m = o.modifiers.new(t, t)
        for k, v in kw.items(): setattr(m, k, v)
    return von_obj(o)
def subdiv(n, l): return mod(n, ('SUBSURF', dict(levels=l, render_levels=l, boundary_smooth='PRESERVE_CORNERS')))
def teil(flaechen):   # Ausschnitt des Grundmodells
    idx = sorted({i for f in flaechen for i in f}); k = {a: b for b, a in enumerate(idx)}
    return Netz(V[idx], [[k[i] for i in f] for f in flaechen])
def schnitt(n, ebenen, deckel=True, dm=None):
    """behält die Seite, auf die die Normale NICHT zeigt; schließt die Schnittflächen (Material dm)"""
    bm = bmesh.new(); o = zu_obj(n); bm.from_mesh(o.data); md = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(md)
    for co, no in ebenen:
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        r = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=co, plane_no=no, clear_outer=True)
        if deckel:
            ed = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge) and e.is_boundary]
            if ed:
                f0 = set(bm.faces); bmesh.ops.edgeloop_fill(bm, edges=ed)
                for f in bm.faces:
                    if f not in f0: f.material_index = dm if dm is not None else f.material_index
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]) if deckel else None
    v = [x.co[:] for x in bm.verts]; bm.verts.index_update()
    r = Netz(v, [[x.index for x in f.verts] for f in bm.faces], [f.material_index for f in bm.faces]); bm.free(); return r
def fase(n, w, seg=2, winkel=35): return mod(n, ('BEVEL', dict(width=w, segments=seg, limit_method='ANGLE', angle_limit=math.radians(winkel), use_clamp_overlap=True)))
def dreh(profil, seg=48, m=0, achse=1, zu=True):
    """Drehkörper: profil = [(r, h[, material])] um die Achse (0=x,1=y,2=z)"""
    v, f, ms = [], [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for p in profil: v.append((p[0] * math.cos(a), p[1], -p[0] * math.sin(a)))
    k = len(profil)
    for i in range(seg):
        for j in range(k - 1):
            f.append([i * k + j, ((i + 1) % seg) * k + j, ((i + 1) % seg) * k + j + 1, i * k + j + 1]); ms.append(profil[j + 1][2] if len(profil[j + 1]) > 2 else m)
    if zu:
        if profil[0][0] > 1e-6: f.append([i * k for i in range(seg)][::-1]); ms.append(profil[0][2] if len(profil[0]) > 2 else m)
        if profil[-1][0] > 1e-6: f.append([i * k + k - 1 for i in range(seg)]); ms.append(profil[-1][2] if len(profil[-1]) > 2 else m)
    n = Netz(v, f, ms)
    if achse == 0: n = n.tr([[0, 1, 0], [0, 0, 1], [1, 0, 0]])
    if achse == 2: n = n.tr([[0, 0, 1], [1, 0, 0], [0, 1, 0]])
    return n
def ring(R, r, h=0, m=LICHT, seg=64, s2=10, ex=1.0):
    """Torus um y, elliptisch mit ex in z"""
    v = [((R + r * math.cos(b)) * math.cos(a), h + r * math.sin(b), (R * ex + r * math.cos(b)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, seg, False) for b in np.linspace(0, 2 * math.pi, s2, False)]
    f = [[i * s2 + j, i * s2 + (j + 1) % s2, ((i + 1) % seg) * s2 + (j + 1) % s2, ((i + 1) % seg) * s2 + j] for i in range(seg) for j in range(s2)]
    return Netz(v, f, m)
def rohr(pts, r, m=GUMMI, s2=10, rippe=0, n=None):
    """Kabel entlang einer weichen Kurve; rippe>0: Rippen"""
    pts = np.asarray(pts, float)
    t = np.linspace(0, len(pts) - 1, n or max(12, len(pts) * 8))
    def cr(x):
        i = min(int(x), len(pts) - 2); u = x - i; p = [pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]]
        return .5 * ((2 * p[1]) + (-p[0] + p[2]) * u + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u ** 2 + (-p[0] + 3 * p[1] - 3 * p[2] + p[3]) * u ** 3)
    C = np.array([cr(x) for x in t]); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    a = nrm(np.cross(T[0], [.3, .2, 1])); v, f = [], []
    for i, (c, tt) in enumerate(zip(C, T)):
        a = nrm(a - tt * a.dot(tt)); b = np.cross(tt, a); rr = r * (1 + (rippe if i % 2 else 0)) if not np.ndim(r) else np.interp(i / (len(C) - 1), np.linspace(0, 1, len(r)), r)
        for k in range(s2): w = 2 * math.pi * k / s2; v.append(c + rr * (a * math.cos(w) + b * math.sin(w)))
    for i in range(len(C) - 1):
        for k in range(s2): f.append([i * s2 + k, i * s2 + (k + 1) % s2, (i + 1) * s2 + (k + 1) % s2, (i + 1) * s2 + k])
    f += [list(range(s2))[::-1], [(len(C) - 1) * s2 + k for k in range(s2)]]
    return Netz(v, f, m)
def loft(stationen, seg=28, m=0, zu=True):
    """Hülle aus Superellipsen: (y, halbe Breite x, halbe Tiefe z, Mitte z, Exponent[, Material])"""
    v, f, ms = [], [], []
    for st in stationen:
        y, a, b, cz, e = st[:5]
        for i in range(seg):
            w = 2 * math.pi * i / seg; c, s = math.cos(w), math.sin(w)
            v.append((a * math.copysign(abs(c) ** (2 / e), c), y, cz + b * math.copysign(abs(s) ** (2 / e), s)))
    for j in range(len(stationen) - 1):
        for i in range(seg): f.append([j * seg + i, (j + 1) * seg + i, (j + 1) * seg + (i + 1) % seg, j * seg + (i + 1) % seg]); ms.append(stationen[j + 1][5] if len(stationen[j + 1]) > 5 else m)
    if zu: f += [list(range(seg)), [(len(stationen) - 1) * seg + i for i in range(seg)][::-1]]; ms += [m, m]
    return Netz(v, f, ms)
def glatt(v, f, frei, runden):   # Laplace nur auf den freien Punkten
    nb = [set() for _ in v]
    for x in f:
        for a, b in zip(x, x[1:] + x[:1]): nb[a].add(b); nb[b].add(a)
    fi = [i for i in frei if nb[i]]; v = v.copy()
    for _ in range(runden):
        neu = [v[list(nb[i])].mean(0) for i in fi]; v[fi] = neu
    return v

# ------------------------------------------------------------------ Teile sammeln
TEILE = {}   # name -> (Netz, Drehpunkt-Knoten, AO-Reichweite, Glättwinkel)
def dazu(name, knoten, n, ao=.1, winkel=32): TEILE[name] = (n, knoten, ao, winkel)

# ================================================================== KOPF
KOPF = np.array([0, .742, .012])
koerper = [f for f, g in zip(F, G) if g == 'body']
gew = {k: dict((int(i), w) for i, w in v) for k, v in W.items()}
Vk = V.copy()
ohr = [i for i in sorted({i for f in koerper for i in f}) if abs(V[i][0]) > .058 and .742 < V[i][1] < .845 and -.02 < V[i][2] < .085]
alle = sorted({i for f in koerper for i in f if V[i][1] > .60})
Vk = glatt(Vk, koerper, ohr, 900)
kopf_f = [f for f in koerper if min(V[i][1] for i in f) > .60]
def innen(f):   # Mundhöhle und Innenseiten weg
    c = np.mean([V[i] for i in f], 0); return c[2] < .128 and abs(c[0]) < .03 and .715 < c[1] < .79 and c[2] > .03
idx = sorted({i for f in kopf_f for i in f}); km = {a: b for b, a in enumerate(idx)}
kopf = Netz(Vk[idx], [[km[i] for i in f] for f in kopf_f if not innen(f)])
kopf = subdiv(kopf, 1)
# Schnitt unter dem Kinn, hinten höher; der Hals ist Technik
kopf = schnitt(kopf, [((0, .7035, .125), nrm((0, -.175, -.040)))], deckel=False)
dazu('kopf', 'kopf', kopf, .1, 180)
# Boden unter dem Kiefer
kb, sb = math.cos(-.225), math.sin(-.225)
boden = loft([(-.010, .036, .052, 0, 2.2), (-.002, .047, .066, 0, 2.2), (.012, .050, .070, 0, 2.2)], 40, GRAPHIT).tr([[1, 0, 0], [0, kb, sb], [0, -sb, kb]], (0, .735, .034))
# Ohr-Scheiben mit Lichtring (Achse x)
def ohrscheibe(sx):
    p = dreh([(.0215, 0), (.0235, .002), (.0235, .010), (.0215, .012), (.0185, .012), (.0185, .0105, METALL), (.0165, .0105, METALL), (.0165, .0125, METALL), (.0150, .0125, LICHT), (.0136, .0125, LICHT), (.0136, .0112, METALL), (.0085, .0112, METALL), (.0085, .0135, GRAPHIT), (.0070, .0148, GRAPHIT), (0, .0148, GRAPHIT)], 56, GRAPHIT, 0)
    return p.tr(np.diag([sx, 1, 1.]) @ np.eye(3), (sx * .0705, .792, .036))
dazu('kopf_technik', 'kopf', summe([ohrscheibe(1), ohrscheibe(-1), boden]), .05, 30)
# Augen
ey = [i for f, g in zip(F, G) if g == 'helper-r-eye' for i in f]; aug = V[ey].mean(0); ar = np.linalg.norm(V[ey] - aug, axis=1).mean()
print('Auge', aug, ar)
kugel = dreh([(max(1e-7, ar * math.sin(a)), -ar * math.cos(a)) for a in np.linspace(0, math.pi, 26)], 40, AUGE, 2, False)
dazu('auge', 'auge', kugel.tr(None, aug), .012, 180)

# ================================================================== HALS (dreht anteilig mit dem Kopf)
hals = []
for i in range(9):
    y = .655 + i * .0125; r = .030 - .002 * math.sin(i / 8 * math.pi)
    hals.append(dreh([(r - .004, y), (r, y + .0016), (r, y + .0066), (r - .004, y + .0082)], 36, METALL if i % 2 else GRAPHIT).tr(None, (0, 0, .004)))
hals.append(dreh([(.022, .64), (.022, .765)], 24, GUMMI).tr(None, (0, 0, .004)))
rnd = np.random.RandomState(4)
for k in range(18):   # Kabelbündel
    a = math.radians(-96 + k * 192 / 17) ; s, c = math.sin(a), math.cos(a)   # a=0 vorn
    r0, r1 = .073, .046; z0, z1 = .010, .030
    dick = [.0040, .0052, .0034, .0060][k % 4]
    aus = [.060, .055, .058][k % 3]
    pts = [(s * r0, .640, z0 + c * r0 * .92), (s * (aus + .004), .672, z0 + .004 + c * (aus + .002)), (s * aus * .93, .705, .022 + c * aus * .92), (s * r1, .752, z1 + c * r1 * 1.15)]
    hals.append(rohr(pts, dick, [GUMMI, GRAPHIT, METALL, GUMMI][k % 4], 10, .16 if k % 4 in (0, 3) else 0, 44 if k % 4 in (0, 3) else 18))
for sx in (1, -1):   # zwei Kolben seitlich vorn
    a, b = np.array([sx * .040, .652, .070]), np.array([sx * .036, .728, .078])
    hals += [rohr([a, a + (b - a) * .58], .0050, GRAPHIT, 14, 0, 6), rohr([a + (b - a) * .5, b], .0030, METALL, 12, 0, 6)]
    hals.append(rohr([a + (b - a) * .55, a + (b - a) * .60], .0058, METALL, 14, 0, 4))
dazu('hals', 'hals', summe(hals), .03, 40)

# ================================================================== RUMPF
# Die Körperform des Grundmodells wird rundherum abgetastet (Winkel, Höhe) und geglättet. Alle Panzerplatten liegen als eigene
# saubere Gitter auf dieser Fläche; nichts wird aus dem Netz herausgeschnitten, darum gibt es keine Zacken an den Kanten.
SCHULTER = P('r-shoulder'); ELLB = P('r-elbow'); HAND = P('r-hand')
kb_ = subdiv(teil([f for f in koerper if .10 < np.mean([V[i][1] for i in f]) < .75 and abs(np.mean([V[i][0] for i in f])) < .34]), 1)
kbv = BVHTree.FromPolygons(kb_.v.tolist(), kb_.f)
TY = np.concatenate([np.arange(.19, .57, .010), np.arange(.57, .6601, .004)]); NT = 120; Z0 = .022; XMAX = .171
def weichmin(a, b, k=.012): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
TR = np.zeros((len(TY), NT))
for i, y in enumerate(TY):
    for j in range(NT):
        w = 2 * math.pi * j / NT; h = kbv.ray_cast(Vector((0, y, Z0)), Vector((math.sin(w), 0, math.cos(w)))); r = h[3] if h[0] else .3
        TR[i, j] = weichmin(r, (XMAX + .010 * min(0, (.45 - y) / .1)) / max(abs(math.sin(w)), 1e-3), .02)
for _ in range(3):   # weich, rundherum geschlossen
    TR = .25 * np.roll(TR, 1, 1) + .5 * TR + .25 * np.roll(TR, -1, 1); q = np.vstack([TR[:1], TR, TR[-1:]]); TR = .25 * q[:-2] + .5 * q[1:-1] + .25 * q[2:]
def haut(w, y, d=0.):
    """Punkt der Rumpffläche: Winkel w (0 = vorn, minus = rechts), Höhe y, d nach außen entlang der Normalen"""
    w, y = np.broadcast_arrays(np.asarray(w, float), np.asarray(y, float))
    def r(w, y):
        a = (w / (2 * math.pi) * NT) % NT; b = np.interp(y, TY, np.arange(len(TY))); i = np.floor(a).astype(int); j = np.clip(np.floor(b).astype(int), 0, len(TY) - 2); u, v = a - i, b - j
        g = lambda t: [(-t + 2 * t ** 2 - t ** 3) / 2, (2 - 5 * t ** 2 + 3 * t ** 3) / 2, (t + 4 * t ** 2 - 3 * t ** 3) / 2, (-t ** 2 + t ** 3) / 2]
        gu, gv = g(u), g(v); s = 0
        for p in range(4):
            for q in range(4): s = s + gv[p] * gu[q] * TR[np.clip(j + p - 1, 0, len(TY) - 1), (i + q - 1) % NT]
        return s
    def p(w, y): R_ = r(w, y); return np.stack([R_ * np.sin(w), y, Z0 + R_ * np.cos(w)], -1)
    c = p(w, y)
    if np.any(d):
        e = .02; tw = p(w + e, y) - p(w - e, y); ty = p(w, y + .003) - p(w, y - .003); n = np.cross(tw, ty); n /= np.linalg.norm(n, axis=-1)[..., None]; c = c + n * np.asarray(d)[..., None]
    return c
def winkel(x, y):   # Winkel zu einem Punkt der Frontansicht
    w = np.linspace(-1.75, 1.75, 1401); X = haut(w, np.full_like(w, y))[:, 0]; k = np.argmin(np.where(np.abs(w) < 1.62, np.abs(X - x), 9)); return w[k]
def netz_aus(P_, m=0, mz=None):   # Gitter (nu, nv, 3) zu Flächen
    a, b = P_.shape[:2]; f = [[i * b + j, (i + 1) * b + j, (i + 1) * b + j + 1, i * b + j + 1] for i in range(a - 1) for j in range(b - 1)]
    return Netz(P_.reshape(-1, 3), f, m if mz is None else mz)
def platte(ecken, m=GRAPHIT, d=.0015, dicke=.007, rund=.0026, rc=.007, n=(16, 14), bogen=0.):
    """Panzerplatte: ecken = Frontansicht (x, y) oder ('w', Winkel, y): unten innen, unten außen, oben außen, oben innen"""
    E_ = np.array([(e[1], e[2]) if e[0] == 'w' else (winkel(*e), e[1]) for e in ecken])
    lu = np.mean([np.linalg.norm(haut(*E_[1]) - haut(*E_[0])), np.linalg.norm(haut(*E_[2]) - haut(*E_[3]))]); lv = np.mean([np.linalg.norm(haut(*E_[3]) - haut(*E_[0])), np.linalg.norm(haut(*E_[2]) - haut(*E_[1]))])
    rand = [0.] + [rund * (1 - math.cos(t)) for t in np.radians([0, 25, 50, 75, 100])[:4]] + [rund * 1.15]
    def reihe(l, k):
        a = rand + [rc * .55, rc, rc * 1.35]; mi = np.linspace(rc * 1.35, l - rc * 1.35, k)[1:-1]; return np.array(a + list(mi) + [l - x for x in a[::-1]])
    su, sv = reihe(lu, n[0]), reihe(lv, n[1]); A, B = np.meshgrid(su, sv, indexing='ij'); du, dv = np.minimum(A, lu - A), np.minimum(B, lv - B)
    p, q = np.maximum(rc - du, 0), np.maximum(rc - dv, 0); r_ = np.maximum(p, q); h_ = np.hypot(p, q); f_ = np.where(h_ > 1e-9, r_ / np.maximum(h_, 1e-9), 1.)   # Ecken rund
    du2, dv2 = np.where((p > 0) & (q > 0), rc - p * f_, du), np.where((p > 0) & (q > 0), rc - q * f_, dv)
    A, B = np.where(A < lu / 2, du2, lu - du2), np.where(B < lv / 2, dv2, lv - dv2)
    s = np.minimum(du, dv); h = np.where(s < rund, -rund * (1 - np.sqrt(np.maximum(0, 1 - (1 - s / rund) ** 2))), 0.); iu, iv = np.minimum(np.arange(len(su)), np.arange(len(su))[::-1]), np.minimum(np.arange(len(sv)), np.arange(len(sv))[::-1])
    h[np.minimum(*np.meshgrid(iu, iv, indexing='ij')) == 0] = -dicke
    u, v = A / lu, B / lv; W_ = lambda k: (E_[0, k] * (1 - u) + E_[1, k] * u) * (1 - v) + (E_[3, k] * (1 - u) + E_[2, k] * u) * v
    P_ = haut(W_(0), W_(1) + bogen * 4 * u * (1 - u), d + h); return netz_aus(P_[::-1] if E_[1, 0] < E_[0, 0] else P_, m)
def spiegel(n): return n.tr(np.diag([-1., 1, 1]))
def paar(*a, **k): p = platte(*a, **k); return [p, spiegel(p)]
wi = np.linspace(-math.pi, math.pi, 121); yi = np.concatenate([np.arange(.195, .57, .011), np.arange(.57, .6561, .004)])
unter = netz_aus(haut(*np.meshgrid(wi, yi, indexing='ij'), np.full((len(wi), len(yi)), -.0050)), GRAPHIT)
pl = []
pl += paar([(-.0055, .4715), (-.158, .4505), (-.127, .6035), (-.0415, .5870)], PANZER, .0022, .009, .0034, .010, (22, 20))                       # Brust
pl += paar([(-.0040, .5925), (-.140, .6120), ('w', -1.36, .6320), (-.0040, .6300)], GRAPHIT, .0020, .008, .0030, .006, (22, 10))                # Schlüsselbein
pl += paar([(-.0040, .4040), (-.104, .3930), (-.116, .4460), (-.0040, .4640)], GRAPHIT, .0016, .007, .0028, .008)                               # Bauch, drei Reihen
pl += paar([(-.0040, .3370), (-.094, .3290), (-.1025, .3860), (-.0040, .3970)], GRAPHIT, .0016, .007, .0028, .008)
pl += paar([(-.0040, .2050), (-.082, .2050), (-.0925, .3220), (-.0040, .3300)], GRAPHIT, .0016, .007, .0028, .008)
pl += paar([(-.1010, .3000), ('w', -1.75, .3000), ('w', -1.75, .4300), (-.1235, .4430)], GRAPHIT, .0018, .008, .0030, .008, (20, 16))            # Flanke
pl.append(platte([(-.0030, .4790), (.0030, .4790), (.0375, .5830), (-.0375, .5830)], GRAPHIT, -.0030, .004, .0012, .0020, (14, 18)))                 # vertieftes V
# Kragen: drei Ringe um den Hals, dazwischen eine feine Lichtlinie
kr = []
for i, (R, y, r, m) in enumerate([(.0840, .632, .0062, GRAPHIT), (.0775, .6405, .0055, METALL), (.0815, .6385, .0016, LICHT), (.0715, .648, .0052, GRAPHIT)]):
    t = ring(R, r, 0, m, 88, 12, .90); c = math.cos(.16); s_ = math.sin(.16)
    kr.append(t.tr([[1, 0, 0], [0, c, -s_], [0, s_, c]], (0, y, .010)))
for i in range(7):   # Lamellen im V
    y = .500 + i * .0118; b = max(.004, (y - .480) * .345 - .0035); kr.append(rohr([haut(winkel(x, y), y, .0002) for x in np.linspace(-b, b, 5)], .0030, METALL, 10, 0, 8))
dazu('rumpf', 'rumpf', summe(pl), .06, 42)
dazu('rumpf_technik', 'rumpf', summe([unter] + kr), .07, 60)

# ================================================================== ARM (rechts), in Knochen-Koordinaten: y entlang, z = Beugeseite
def rahmen(a, b, z):
    y = nrm(np.asarray(b) - a); z = nrm(z - y * np.dot(z, y)); x = np.cross(y, z); return np.stack([x, y, z], 1)   # Spalten = Achsen
beuge = nrm(np.cross(np.cross(ELLB - SCHULTER, HAND - ELLB), ELLB - SCHULTER))   # Richtung, in die der Unterarm beugt
R_OA = rahmen(SCHULTER, ELLB, beuge); L_OA = np.linalg.norm(ELLB - SCHULTER)
R_UA = rahmen(ELLB, HAND, beuge); L_UA = np.linalg.norm(HAND - ELLB)
def weich(st, n):   # Stützstellen (y, a, b, cz, e) mit weicher Kurve verbinden
    st = np.array(st, float); y = st[:, 0]; k = len(y); A = np.zeros((k, k)); B = np.zeros((k, st.shape[1])); A[0, 0] = A[-1, -1] = 1; h = np.diff(y)
    for i in range(1, k - 1): A[i, i - 1], A[i, i], A[i, i + 1] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; B[i] = 6 * ((st[i + 1] - st[i]) / h[i] - (st[i] - st[i - 1]) / h[i - 1])
    M_ = np.linalg.solve(A, B); r = []
    for x in np.linspace(y[0], y[-1], n):
        i = min(max(np.searchsorted(y, x) - 1, 0), k - 2); a, b = (y[i + 1] - x) / h[i], (x - y[i]) / h[i]; z = a * st[i] + b * st[i + 1] + ((a ** 3 - a) * M_[i] + (b ** 3 - b) * M_[i + 1]) * h[i] ** 2 / 6; z[0] = x; r.append(z)
    return r
def schale(st, n=18, seg=56, r=.0030, m=SCHALE, fugen=()):
    """Armschale: weiche Form, runde Kanten, an beiden Enden nach innen umgeschlagen; fugen = Höhen feiner dunkler Rillen"""
    S_ = weich(st, n); rund = [(r * (1 - math.sin(t)), r * (1 - math.cos(t))) for t in np.radians([0, 30, 60, 90])]; a0, a1 = S_[0], S_[-1]
    zeile = lambda s, y, i, mm: (y, s[1] - i, s[2] - i, s[3], s[4], mm)
    L_ = [zeile(a0, a0[0] + .012, .0065, GUMMI), zeile(a0, a0[0] + .001, .0055, GUMMI)] + [zeile(a0, a0[0] + y, i, m) for i, y in rund]
    mitte_ = [(s[0], s[1], s[2], s[3], s[4], m) for s in S_ if a0[0] + r * 1.4 < s[0] < a1[0] - r * 1.4 and all(abs(s[0] - f) > .0026 for f in fugen)]
    for f in fugen:
        s = weich(st, 400); s = s[int(np.argmin([abs(x[0] - f) for x in s]))]; mitte_ += [zeile(s, f - .0014, 0, m), zeile(s, f - .0008, .0016, GRAPHIT), zeile(s, f + .0008, .0016, GRAPHIT), zeile(s, f + .0014, 0, m)]
    L_ += sorted(mitte_, key=lambda q: q[0]) + [zeile(a1, a1[0] - y, i, m) for i, y in rund[::-1]] + [zeile(a1, a1[0] - .001, .0055, GUMMI), zeile(a1, a1[0] - .012, .0065, GUMMI)]
    return loft(L_, seg, m)
def kugelprofil(R):   # Schulterkugel mit einer Rille, unten geht sie glatt in die Manschette über
    p = []
    for g in np.linspace(0, 128, 50):
        a = math.radians(g); tief = .0016 if 60.5 < g < 63.5 else 0; p.append((max(1e-7, (R - tief) * math.sin(a)), -(R - tief) * math.cos(a), GRAPHIT if 60 < g < 65 else SCHALE))
    r, h = p[-1][:2]; return p + [(r - .0012, h + .0014, SCHALE), (r - .0030, h + .0016, GRAPHIT)]
r0 = .066 * math.sin(math.radians(128)); h0 = -.066 * math.cos(math.radians(128)) * 1.0
schulter = dreh(kugelprofil(.066), 72, SCHALE, 1, True)
manschette = dreh([(r0 - .004, h0 - .004, GRAPHIT), (r0 - .0035, h0 + .0030, GRAPHIT), (r0 - .0040, h0 + .0036, LICHT), (r0 - .0040, h0 + .0056, LICHT), (r0 - .0035, h0 + .0062, GRAPHIT), (r0 - .0040, h0 + .0105, GRAPHIT), (r0 - .0058, h0 + .0125, GRAPHIT), (r0 - .0105, h0 + .0130, GRAPHIT), (r0 - .0110, h0 + .030, GUMMI)], 72, GRAPHIT)
oa = schale([(h0 + .0150, .0455, .0455, 0, 2.05), (.105, .0465, .0475, .0015, 2.1), (.150, .0420, .0435, .0015, 2.15), (L_OA - .043, .0365, .0370, 0, 2.2)], 16, 60, .0030, fugen=(L_OA - .054,))
def gelenk(r, b, tief=.004, seg=44):   # Zylinder mit Deckelringen, Achse x, Mitte im Ursprung
    p = [(0, -b + tief * .6, GRAPHIT), (r * .28, -b + tief * .6, GRAPHIT), (r * .32, -b, METALL), (r * .40, -b, METALL), (r * .44, -b + tief, METALL), (r * .66, -b + tief, METALL), (r * .70, -b, GRAPHIT), (r * .90, -b, GRAPHIT), (r, -b + r * .10, GRAPHIT), (r, -b * .46, GRAPHIT), (r * .955, -b * .42, METALL), (r * .955, b * .42, METALL), (r, b * .46, GRAPHIT), (r, b - r * .10, GRAPHIT), (r * .90, b, GRAPHIT), (r * .70, b, GRAPHIT), (r * .66, b - tief, METALL), (r * .44, b - tief, METALL), (r * .40, b, METALL), (r * .32, b, METALL), (r * .28, b - tief * .6, GRAPHIT), (0, b - tief * .6, GRAPHIT)]
    return dreh(p, seg, GRAPHIT, 0, False)
oa_t = [manschette, loft([(L_OA - .060, .0290, .0290, 0, 2.3), (L_OA - .036, .0285, .0300, 0, 2.4), (L_OA - .020, .0235, .0290, 0, 2.6), (L_OA, .0215, .0270, 0, 2.6)], 40, GRAPHIT)]   # Gabel zum Ellbogen
dazu('oberarm', 'oberarm', oa + schulter, .05, 40)
dazu('oberarm_technik', 'oberarm', summe(oa_t), .03, 40)
hw = L_UA
ua = schale([(.0430, .0375, .0360, 0, 2.15), (.090, .0420, .0400, .0010, 2.15), (.150, .0365, .0335, .0010, 2.2), (hw - .060, .0300, .0252, 0, 2.3), (hw - .040, .0285, .0232, 0, 2.35)], 20, 60, .0030, fugen=(.0560, hw - .052))
ab = lambda y, i, m=GRAPHIT: (hw - y, .0285 - i, .0232 - i, 0, 2.35, m)   # Handgelenk: glatte Manschette mit Lichtring, bündig zur Schale
ut = [gelenk(.0345, .0345), loft([(.004, .0215, .0270, 0, 2.6), (.030, .0245, .0290, 0, 2.5), (.056, .0300, .0290, 0, 2.3)], 40, GRAPHIT),
      loft([ab(.050, .0050), ab(.0365, .0042), ab(.0270, .0042), ab(.0268, .0034, LICHT), ab(.0240, .0034, LICHT), ab(.0238, .0042), ab(.0125, .0044), ab(.0105, .0056), ab(.0102, .0086)], 60, GRAPHIT),
      loft([(hw - .018, .0215, .0165, 0, 2.2), (hw - .008, .0225, .0172, 0, 2.2), (hw + .002, .0218, .0168, 0, 2.2), (hw + .010, .0185, .0145, 0, 2.2), (hw + .016, .0120, .0095, 0, 2.1), (hw + .018, .0040, .0030, 0, 2.)], 40, GUMMI)]   # Kugel des Handgelenks
dazu('unterarm', 'unterarm', ua, .05, 40); dazu('unterarm_technik', 'unterarm', summe(ut), .02, 40)

# ================================================================== HAND (rechts): x zum Daumen, y zu den Fingern, z = Handfläche nach außen
MCP = {i: P('r-finger-%d-1' % i) for i in (2, 3, 4, 5)}
zh = nrm(np.cross(MCP[5] - MCP[2], nrm(MCP[3] - HAND))); zh = zh if zh[0] > 0 else -zh
R_H = rahmen(HAND, MCP[3], zh); sgn = -1
GRUND = {2: np.array([.0290, .0995, 0]), 3: np.array([.0060, .1025, 0]), 4: np.array([-.0165, .0985, 0]), 5: np.array([-.0375, .0895, 0])}   # Grundgelenke
FI = {2: ([.0430, .0265, .0250], .0092), 3: ([.0465, .0295, .0255], .0095), 4: ([.0425, .0275, .0250], .0090), 5: ([.0335, .0205, .0225], .0080), 1: ([.0400, .0360, .0310], .0108)}
def zweifarbig(reihen, hell=20., rille=.0010, np_=13, nd=19, spalt=3.2):
    """Hülle aus zwei Schalen: Rücken hell, Innenseite dunkel, dazwischen eine feine Rille. reihen = Funktion je Winkel: Liste (y, a, b, cz, e)"""
    g0 = hell; pal = np.linspace(g0 + spalt, 180 - g0 - spalt, np_); rue = np.linspace(180 - g0 + spalt, 360 + g0 - spalt, nd)
    wk = list(pal) + [180 - g0 - spalt * .45, 180 - g0 + spalt * .45] + list(rue) + [360 + g0 - spalt * .45, 360 + g0 + spalt * .45]
    tief = [0] * np_ + [1, 1] + [0] * nd + [1, 1]; sp = [GUMMI] * (np_ - 1) + [GRAPHIT] * 3 + [SCHALE] * (nd - 1) + [GRAPHIT] * 3; n = len(wk); v, f, ms = [], [], []
    alle_ = [reihen(math.radians(w)) for w in wk]; k = len(alle_[0])
    for w, t, z in zip(wk, tief, alle_):
        c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
        for (y, a, b, cz, e, voll) in z: i = t * rille * voll; v.append(((a - i) * math.copysign(abs(c) ** (2 / e), c), y, cz + (b - i) * math.copysign(abs(s) ** (2 / e), s)))
    for i in range(n):
        for j in range(k - 1): f.append([i * k + j, i * k + j + 1, ((i + 1) % n) * k + j + 1, ((i + 1) % n) * k + j]); ms.append(GRAPHIT if alle_[0][j][5] * alle_[0][j + 1][5] == 0 else sp[i])
    f += [[i * k for i in range(n)], [i * k + k - 1 for i in range(n)][::-1]]; ms += [GRAPHIT, GRAPHIT]; return Netz(v, f, ms)
def glied(L, a0, a1, spitze=False, anfang=.34, ende=.34, schraeg=.42, tief=.93, zu=0.):
    """ein Glied: Gelenkwalze im Ursprung (Achse x), Hülle zum nächsten Gelenk; innen kürzer, damit es beim Beugen nicht aneinanderstößt"""
    r = .0016
    def reihen(w):
        s = max(0., math.sin(w)) ** 1.5; y0 = a0 * (anfang + schraeg * s); y1 = L if spitze else L - a1 * (ende + schraeg * s); z = []
        z.append((y0 + .0006, a0 * .60 * (1 - zu), a0 * .60 * (1 - zu), 0, 2.3, 0))
        for t in np.radians([0, 35, 70]): i = r * (1 - math.sin(t)); av = a0 * (1 - zu) - i; z.append((y0 + r * (1 - math.cos(t)), av, av * tief, 0, 2.4, 0 if t == 0 else 1))
        if not spitze:
            for t in (.12, .3, .5, .7, .88): a = (a0 + (a1 - a0) * t - a0 * .055 * math.sin(math.pi * t)) * (1 - zu * max(0, 1 - t / .55) ** 2); z.append((y0 + (y1 - y0) * t, a, a * tief, 0, 2.4, 1))
            for t in np.radians([70, 35, 0]): i = r * (1 - math.sin(t)); z.append((y1 - r * (1 - math.cos(t)), a1 - i, (a1 - i) * tief, 0, 2.4, 0 if t == 0 else 1))
            z.append((y1 - .0006, a1 * .60, a1 * .60, 0, 2.3, 0))
        else:
            for q in np.radians(np.linspace(8, 88, 13)):   # Kuppe
                t = math.sin(q); w_ = math.cos(q) ** .80 if t > .5 else 1.; w_ = max(0, 1 - max(0, (t - .30) / .70) ** 2.6) ** .5
                a = a0 * (1 - .07 * t) * w_; z.append((y0 + (L - y0) * t, max(a, 2e-4), max(a * tief * .97, 2e-4), a0 * .10 * t, 2.25, 1 if w_ > .35 else 0))
        return z
    return zweifarbig(reihen)
def tastfeld(h, cy, rx, ry, NU=9, NV=30):   # leuchtendes Tastfeld auf der Fingerkuppe, auf die Hülle gelegt
    b = BVHTree.FromPolygons(h.v.tolist(), h.f); gv, gf, gm = [], [], []; rr_ = [0.02, .20, .23, .52, .56, .72, .76, .94, 1.0][:NU]
    for q in range(NV):
        for rr in rr_:
            w = 2 * math.pi * q / NV; x, y = rx * rr * math.cos(w), cy + ry * rr * math.sin(w); t = b.ray_cast(Vector((x, y, .1)), Vector((0, 0, -1))); gv.append((x, y, (t[0][2] if t[0] else 0) + (.00055 if rr < .95 else -.0004)))
    for q in range(NV):
        for p in range(NU - 1): gf.append([q * NU + p, q * NU + p + 1, ((q + 1) % NV) * NU + p + 1, ((q + 1) % NV) * NU + p]); gm.append(LICHT if rr_[p + 1] in (.20, .72) else GRAPHIT)
    gf.append([q * NU for q in range(NV)][::-1]); gm.append(LICHT); return Netz(gv, gf, gm)
# Handteller: heller Rücken, dunkle Innenfläche, oben folgt er den Grundgelenken
gx = np.array([-.060, -.0375, -.0165, .0060, .0290, .050]); gy = np.array([.0745, .0895, .0985, .1025, .0995, .0925]) - .0035
oben = lambda x: float(np.interp(x, gx, gy)); pk = np.polyfit(gx, gy, 4); oben = lambda x: float(np.polyval(pk, x))
HT = weich([(0, -.0238, .0238, .0158, 0), (.25, -.0290, .0255, .0165, .0010), (.55, -.0420, .0320, .0165, .0020), (.85, -.0470, .0375, .0138, .0006), (1, -.0465, .0385, .0118, 0)], 16)
def hr(w):
    c, s = math.cos(w), math.sin(w); z = []; r = .0034; y0 = .0040
    def zeile(t, i, y, voll):
        q = [np.interp(t, [x[0] for x in HT], [x[k] for x in HT]) for k in range(1, 5)]; e = 2.5 + .9 * t; a, m_ = (q[1] - q[0]) / 2, (q[1] + q[0]) / 2; x = m_ + a * math.copysign(abs(c) ** (2 / e), c)
        yo = oben(x) - .0045 * max(0, s) ** 1.5; return (y0 + (yo - y0) * t + y, a - i, q[2] - i, q[3], e, voll, m_)
    z.append(zeile(0, .010, .0010, 0))
    for t in np.radians([0, 30, 60, 90]): z.append(zeile(0, r * (1 - math.sin(t)), r * (1 - math.cos(t)), 0 if t == 0 else 1))
    for t in np.linspace(.10, .93, 14): z.append(zeile(t, 0, 0, 1))
    for t in np.radians([90, 60, 30, 0]): z.append(zeile(1, r * (1 - math.sin(t)), -r * (1 - math.cos(t)), 0 if t == 0 else 1))
    z.append(zeile(1, .0085, -.0006, 0)); return z
def mit_mitte(f):   # die Mitte des Handtellers wandert nach außen: x danach verschieben
    q = f(0.); return [x[6] for x in q]
mx_ = mit_mitte(hr); teller = zweifarbig(lambda w: [x[:6] for x in hr(w)], 24., .0011, 27, 33, 1.6); k_ = len(mx_)
teller.v[:, 0] += np.tile(mx_, len(teller.v) // k_)
tb = BVHTree.FromPolygons(teller.v.tolist(), teller.f)
def treffer(x, y, von=1):
    h = tb.ray_cast(Vector((x, y, von * .1)), Vector((0, 0, -von))); return (np.array(h[0]), np.array(h[1])) if h[0] else (np.array([x, y, 0]), np.array([0, 0, von]))
hp, hn = treffer(-.0035, .0600)
def an(n, p, z):   # Drehkörper mit Achse y auf eine Fläche setzen
    z = nrm(z); x = nrm(np.cross([0, 1, 0], z)); y = np.cross(z, x); return n.tr(np.stack([x, z, -y], 1), p)
emblem = dreh([(.0215, -.004), (.0207, .0004), (.0198, .0012), (.0186, .0012), (.0182, .0004, METALL), (.0172, .0004, METALL), (.0170, .0010, LICHT), (.0152, .0010, LICHT), (.0150, .0004, METALL), (.0098, .0004, METALL), (.0094, .0014, GRAPHIT), (.0072, .0018, GRAPHIT), (.0068, .0014, LICHT), (.0052, .0014, LICHT), (.0050, .0008, METALL), (0, .0008, METALL)], 56, GRAPHIT)
ht = [an(emblem, hp + hn * .0006, hn)]
for i in (2, 3, 4, 5):   # Grundgelenke: Walze im Handteller, je eine Sehne auf dem Rücken
    a = FI[i][1]; ht.append(gelenk(a * .93, a * 1.10, a * .14, 32).tr(None, GRUND[i]))
D1 = np.array([.0235, .0300, .0040])   # Sattelgelenk des Daumens
ht.append(dreh([(max(1e-7, .0150 * math.sin(t)), -.0150 * math.cos(t)) for t in np.linspace(0, math.pi, 15)], 28, GRAPHIT, 1, False).tr(None, D1))
dazu('handteller', 'hand', teller, .03, 40); dazu('hand_technik', 'hand', summe(ht), .02, 36)
for i, (Ls, a) in FI.items():
    for k, L in enumerate(Ls):
        a0 = a * (1 - .065 * k); a1 = a * (1 - .065 * (k + 1)); sp = k == len(Ls) - 1; n_ = []
        if i == 1 and k == 0: h = glied(L, .0152, .0112, False, -.30, .30, .20, .95, .42)   # Mittelhand des Daumens, kräftig
        elif i == 1: h = glied(L, a0 * 1.06, a1 * 1.06, sp, .30, .30, .36, .94); n_ = [gelenk(a0 * .84, a0 * .96, a0 * .14, 28)]
        else: h = glied(L, a0, a1, sp, .40 if k == 0 else .30, .30, .42 if k else .50); n_ = [gelenk(a0 * .82, a0 * .90, a0 * .14, 28)] if k else []
        if sp: n_.append(tastfeld(h, L * .66, a0 * .56, L * .20))
        dazu('f%d%d' % (i, k + 1), 'f%d%d' % (i, k + 1), summe([h] + n_), .012, 36)

# ================================================================== Knoten (Drehpunkte, Ruhelage)
def quat(R): q = Matrix(np.asarray(R).tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
KN = {'rumpf': dict(p=[0, 0, 0], q=[0, 0, 0, 1]), 'hals': dict(p=[0, 0, 0], q=[0, 0, 0, 1]), 'kopf': dict(p=KOPF.tolist(), q=[0, 0, 0, 1]), 'auge': dict(p=aug.tolist(), q=[0, 0, 0, 1]),
      'oberarm': dict(p=SCHULTER.tolist(), q=quat(R_OA), l=L_OA), 'unterarm': dict(p=ELLB.tolist(), q=quat(R_UA), l=L_UA), 'hand': dict(p=HAND.tolist(), q=quat(R_H))}
for i in (2, 3, 4, 5): KN['f%d1' % i] = dict(p=GRUND[i].tolist(), spreiz=float(-(GRUND[i][0] - GRUND[3][0]) * 2.6))
KN['f11'] = dict(p=D1.tolist())
for i, (Ls, a) in FI.items():
    for k in range(1, len(Ls)): KN['f%d%d' % (i, k + 1)] = dict(p=[0, Ls[k - 1], 0])
    KN['f%d%d' % (i, len(Ls))]['spitze'] = Ls[-1]
KN['_'] = dict(sgn=sgn, emblem=hp.tolist())

# ================================================================== Export: Normalen mit Kantenwinkel, AO, Quantisierung
def fertig(n, winkel):
    o = zu_obj(n); me = o.data
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges[:]); bm.to_mesh(me); bm.free()
    if winkel < 180:
        me.set_sharp_from_angle(angle=math.radians(winkel))
    for p in me.polygons: p.use_smooth = True
    me.update()
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
    no = np.array([c.vector[:] for c in me.corner_normals]); mi = np.zeros(len(me.polygons), int); me.polygons.foreach_get('material_index', mi)
    ls = np.array([[p.loop_start + j for j in range(3)] for p in me.polygons]) if len(me.polygons) else np.zeros((0, 3), int)
    ecke_m = np.zeros(len(li), int); ecke_m[ls.ravel()] = np.repeat(mi, 3)
    key = np.column_stack([li, np.round(no * 60).astype(int), ecke_m]); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    return co[li[first]], no[first], ecke_m[first], inv[ls]
rs = np.random.RandomState(1); n_ao = int(os.environ.get('AO', 40)); u1, u2 = rs.rand(n_ao), rs.rand(n_ao)
HS = np.stack([np.sqrt(u1) * np.cos(2 * np.pi * u2), np.sqrt(u1) * np.sin(2 * np.pi * u2), np.sqrt(1 - u1)], 1)
def ao(p, n, bvh, d):
    r = np.zeros(len(p))
    for i in range(len(p)):
        z = n[i]; x = nrm(np.cross(z, [1, 0, 0] if abs(z[0]) < .8 else [0, 1, 0])); y = np.cross(z, x); o = Vector(p[i] + z * 4e-4); s = 0
        for h in HS:
            t = bvh.ray_cast(o, Vector(x * h[0] + y * h[1] + z * h[2]), d)[3]
            s += 1 if t is None else (t / d) ** 1.0 * .85
        r[i] = s / len(HS)
    return r
if __name__ == '__main__':
    fert = {k: fertig(n, w) for k, (n, kn, a, w) in TEILE.items()}
    gruppen = {}
    for k in fert:
        kn = TEILE[k][1]; g = 'fest' if kn in ('kopf', 'auge', 'hals', 'rumpf') else kn; gruppen.setdefault(g, []).append(k)
    ART = {'auge': 'nicht'}
    kopf_out = {'knoten': KN, 'teile': []}; buf = b''; tv = tt = 0
    for g, ks in gruppen.items():
        vs, fs, o = [], [], 0
        for k in ks:
            p, n, m, t = fert[k]
            if k == 'auge': continue
            vs.append(p); fs.append(t + o); o += len(p)
        if g == 'fest':   # beide Augen verdecken mit
            p, n, m, t = fert['auge']; vs += [p, p * [-1, 1, 1]]; fs += [t + o, t + o + len(p)]
        bvh = BVHTree.FromPolygons(np.vstack(vs).tolist(), np.vstack(fs).tolist())
        for k in ks:
            p, n, m, t = fert[k]; a = np.ones(len(p)) if k == 'auge' else ao(p, n, bvh, TEILE[k][2])
            kn = TEILE[k][1]
            if k != 'auge' and kn in ('kopf', 'rumpf', 'hals'):   # verdeckte Flächen (Innenseiten) weg
                keep = a[t].max(1) > .03; t = t[keep]; us = np.unique(t); mp = np.full(len(p), -1); mp[us] = np.arange(len(us)); p, n, m, a, t = p[us], n[us], m[us], a[us], mp[t]
            if kn in ('kopf', 'rumpf', 'hals') and k != 'auge':
                keep = n[t][:, :, 2].max(1) > (-.80 if kn == 'kopf' else -.35); t = t[keep]; us = np.unique(t); mp = np.full(len(p), -1); mp[us] = np.arange(len(us)); p, n, m, a, t = p[us], n[us], m[us], a[us], mp[t]
            # Punkte in Zeichenreihenfolge: kleinere Datei, schneller auf der Grafikkarte
            fl_, first = np.unique(t.ravel(), return_index=True); ordn = fl_[np.argsort(first)]; mp = np.empty(len(p), int); mp[ordn] = np.arange(len(ordn)); p, n, m, a, t = p[ordn], n[ordn], m[ordn], a[ordn], mp[t]
            c = np.array(KN[kn]['p']) if kn in ('kopf', 'auge') else np.zeros(3); p = p - c
            lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / np.maximum(hi - lo, 1e-9) * 16383).astype(int)
            nq = np.round(np.clip(n, -1, 1) * 127).astype(int); aq = np.round(np.clip(a, 0, 1) * 63).astype(int)
            # Unterschiede zum vorigen Wert, Zickzack, Bytes getrennt: packt sich deutlich kleiner
            zz = lambda d: np.where(d < 0, -2 * d - 1, 2 * d)
            dl = lambda x: zz(np.diff(x, prepend=0))
            def b16(x): x = x.astype('<u2').view('u1').reshape(-1, 2); return x[:, 0].tobytes() + x[:, 1].tobytes()
            hoch = np.maximum.accumulate(np.concatenate([[-1], t.ravel()[:-1]])) + 1   # höchster bisheriger Index + 1
            blk = b''.join(b16(dl(q[:, j])) for j in range(3)) + b''.join((dl(nq[:, j]) & 255 if False else (np.diff(nq[:, j], prepend=0) & 255)).astype('u1').tobytes() for j in range(3))
            blk += (np.diff(aq, prepend=0) & 255).astype('u1').tobytes() + m.astype('u1').tobytes() + b16(hoch - t.ravel())
            assert len(p) < 65536
            kopf_out['teile'].append(dict(name=k, knoten=kn, n=len(p), i=int(t.size), lo=np.round(lo, 6).tolist(), g=np.round(hi - lo, 6).tolist())); buf += blk
            tv += len(p); tt += len(t); print(k, len(p), len(t), 'AO', a.mean().round(2))
    aus = sys.argv[1]; json.dump(kopf_out, open(aus + '/roboter.json', 'w'), separators=(',', ':'), default=float)
    import gzip; gz = gzip.compress(buf, 9, mtime=0); open(aus + '/roboter.bin', 'wb').write(gz); print('Punkte', tv, 'Dreiecke', tt, 'Bytes', len(buf), 'gz', len(gz))
