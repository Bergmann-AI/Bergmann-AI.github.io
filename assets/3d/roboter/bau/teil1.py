"""Baut den Roboter von Bergmann AI: Kopf- und Körperform aus dem MakeHuman-Grundmodell (CC0), alles Mechanische eigen konstruiert.
Look seit 29.12.2026: weißer Klavierlack, schwarze Gelenke und Kabel, dazu blaue Röntgen-Teile (Schulterkugel, Ellbogen, Handgelenk,
Hand), durch die man die Mechanik sieht.
Ausgabe: roboter.bin + roboter.json. Drei Netze: koerper, arm, arm_x (Röntgen). Der Arm ist der rechte des Roboters (vom Betrachter
aus links); der linke ist derselbe, gespiegelt. Jeder Punkt kennt seinen Knochen, darum genügt je Netz ein Zeichenaufruf."""
import sys, json, math, os, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from basis import *

WEISS, SCHWARZ, METALL, GUMMI, ROT, AUGE, INNEN, GLANZ = range(8)   # muss zu roboter-material.js passen
V, F, G, J, LID, LIPPE = mensch()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
P = lambda n: J[n].copy()
nrm = lambda v: np.asarray(v, float) / np.linalg.norm(v)
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

# ------------------------------------------------------------------ Werkzeuge
class Netz:
    """Punkte, Flächen, Material je Fläche; a = je Punkt Gitter u, v, Röntgen-Anteil 0..1, Felder rundherum (0 = kein Umlauf)"""
    def __init__(s, v, f, m=0, a=None):
        s.v = np.asarray(v, float).reshape(-1, 3); s.f = [list(x) for x in f]; s.m = [m] * len(s.f) if np.isscalar(m) else list(m)
        s.a = np.zeros((len(s.v), 4)) if a is None else np.asarray(a, float).reshape(-1, 4)
    def __add__(s, o):
        n = len(s.v); return Netz(np.vstack([s.v, o.v]), s.f + [[i + n for i in f] for f in o.f], s.m + o.m, np.vstack([s.a, o.a]))
    def tr(s, M=None, t=(0, 0, 0)):
        v = s.v if M is None else s.v @ np.asarray(M, float).T
        r = Netz(v + np.asarray(t), s.f, s.m, s.a)
        if M is not None and np.linalg.det(M) < 0: r.f = [f[::-1] for f in r.f]
        return r
    def x(s, k):   # Röntgen-Anteil: Zahl oder Funktion der Punkte
        a = s.a.copy(); a[:, 2] = k(s.v) if callable(k) else k; return Netz(s.v, s.f, s.m, a)
def summe(l):
    r = l[0]
    for x in l[1:]: r = r + x
    return r
def zu_obj(n):
    me = bpy.data.meshes.new('x'); me.from_pydata(n.v.tolist(), [], n.f)
    for i in range(8): me.materials.append(None)
    me.polygons.foreach_set('material_index', n.m); at = me.attributes.new('g', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', n.a.astype('f4').ravel()); me.update()
    o = bpy.data.objects.new('x', me); sc.collection.objects.link(o); return o
def lies(me):
    a = np.zeros(len(me.vertices) * 4, 'f4'); me.attributes['g'].data.foreach_get('color', a)
    return Netz([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons], [p.material_index for p in me.polygons], a)
def mod(n, *mods):
    o = zu_obj(n)
    for t, kw in mods:
        m = o.modifiers.new(t, t)
        for k, v in kw.items(): setattr(m, k, v)
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); r = lies(e.to_mesh()); e.to_mesh_clear()
    m = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m); return r
def subdiv(n, l): return mod(n, ('SUBSURF', dict(levels=l, render_levels=l, boundary_smooth='PRESERVE_CORNERS')))
def teil(flaechen):   # Ausschnitt des Grundmodells
    idx = sorted({i for f in flaechen for i in f}); k = {a: b for b, a in enumerate(idx)}
    return Netz(V[idx], [[k[i] for i in f] for f in flaechen])
def schnitt(n, ebenen):
    """behält die Seite, auf die die Normale NICHT zeigt; die Schnittflächen bleiben offen"""
    bm = bmesh.new(); o = zu_obj(n); bm.from_mesh(o.data); md = o.data
    for co, no in ebenen: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(md); bm.free(); r = lies(md); bpy.data.objects.remove(o); bpy.data.meshes.remove(md); return r
def bogen(p):   # Bogenlänge entlang einer Punktreihe
    p = np.asarray(p, float); return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
def dreh(profil, seg=48, m=0, achse=1, zu=True, gitter=None):
    """Drehkörper: profil = [(r, h[, material])] um die Achse (0=x,1=y,2=z); gitter = (Felder rundherum, Feldhöhe)"""
    v, f, ms, a = [], [], [], []; k = len(profil); bl = bogen([(p[0], p[1]) for p in profil])
    for i in range(seg):
        w = 2 * math.pi * i / seg
        for j, p in enumerate(profil): v.append((p[0] * math.cos(w), p[1], -p[0] * math.sin(w))); a.append((i / seg * gitter[0] if p[0] > 1e-5 else -999, bl[j] / gitter[1] if gitter[1] else j, 0, gitter[0]) if gitter else (0, 0, 0, 0))   # Feldhöhe 0: eine Linie auf jeder Kante
    for i in range(seg):
        for j in range(k - 1): f.append([i * k + j, ((i + 1) % seg) * k + j, ((i + 1) % seg) * k + j + 1, i * k + j + 1]); ms.append(profil[j + 1][2] if len(profil[j + 1]) > 2 else m)
    if zu:
        if profil[0][0] > 1e-6: f.append([i * k for i in range(seg)][::-1]); ms.append(profil[0][2] if len(profil[0]) > 2 else m)
        if profil[-1][0] > 1e-6: f.append([i * k + k - 1 for i in range(seg)]); ms.append(profil[-1][2] if len(profil[-1]) > 2 else m)
    n = Netz(v, f, ms, a)
    if achse == 0: n = n.tr([[0, 1, 0], [0, 0, 1], [1, 0, 0]])
    if achse == 2: n = n.tr([[0, 0, 1], [1, 0, 0], [0, 1, 0]])
    return n
def ring(R, r, h=0, m=SCHWARZ, seg=64, s2=10, ex=1.0):
    """Torus um y, elliptisch mit ex in z"""
    v = [((R + r * math.cos(b)) * math.cos(a), h + r * math.sin(b), (R * ex + r * math.cos(b)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, seg, False) for b in np.linspace(0, 2 * math.pi, s2, False)]
    f = [[i * s2 + j, i * s2 + (j + 1) % s2, ((i + 1) % seg) * s2 + (j + 1) % s2, ((i + 1) % seg) * s2 + j] for i in range(seg) for j in range(s2)]
    return Netz(v, f, m)
def rohr(pts, r, m=GUMMI, s2=10, rippe=0, n=None, gitter=None):
    """Kabel entlang einer weichen Kurve; rippe>0: Rippen; gitter = (Felder rundherum, Feldlänge) für das Geflecht"""
    pts = np.asarray(pts, float); t = np.linspace(0, len(pts) - 1, n or max(12, len(pts) * 8))
    def cr(x):
        i = min(int(x), len(pts) - 2); u = x - i; p = [pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]]
        return .5 * ((2 * p[1]) + (-p[0] + p[2]) * u + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u ** 2 + (-p[0] + 3 * p[1] - 3 * p[2] + p[3]) * u ** 3)
    C = np.array([cr(x) for x in t]); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; bl = bogen(C)
    a = nrm(np.cross(T[0], [.3, .2, 1])); v, f, at = [], [], []
    for i, (c, tt) in enumerate(zip(C, T)):
        a = nrm(a - tt * a.dot(tt)); b = np.cross(tt, a); rr = r * (1 + (rippe if i % 2 else 0)) if not np.ndim(r) else np.interp(i / (len(C) - 1), np.linspace(0, 1, len(r)), r)
        for k in range(s2): w = 2 * math.pi * k / s2; v.append(c + rr * (a * math.cos(w) + b * math.sin(w))); at.append((k / s2 * gitter[0], bl[i] / gitter[1], 0, gitter[0]) if gitter else (0, 0, 0, 0))
    for i in range(len(C) - 1):
        for k in range(s2): f.append([i * s2 + k, i * s2 + (k + 1) % s2, (i + 1) * s2 + (k + 1) % s2, (i + 1) * s2 + k])
    f += [list(range(s2))[::-1], [(len(C) - 1) * s2 + k for k in range(s2)]]
    return Netz(v, f, m, at)
def loft(stationen, seg=28, m=0, zu=True, gitter=None):
    """Hülle aus Superellipsen: (y, halbe Breite x, halbe Tiefe z, Mitte z, Exponent[, Material])"""
    v, f, ms, a = [], [], [], []; bl = bogen([(s[1] * .7 + s[2] * .3, s[0]) for s in stationen])
    for j, st in enumerate(stationen):
        y, ax, b, cz, e = st[:5]
        for i in range(seg):
            w = 2 * math.pi * i / seg; c, s = math.cos(w), math.sin(w)
            v.append((ax * math.copysign(abs(c) ** (2 / e), c), y, cz + b * math.copysign(abs(s) ** (2 / e), s))); a.append((i / seg * gitter[0], bl[j] / gitter[1], 0, gitter[0]) if gitter else (0, 0, 0, 0))
    for j in range(len(stationen) - 1):
        for i in range(seg): f.append([j * seg + i, (j + 1) * seg + i, (j + 1) * seg + (i + 1) % seg, j * seg + (i + 1) % seg]); ms.append(stationen[j + 1][5] if len(stationen[j + 1]) > 5 else m)
    if zu: f += [list(range(seg)), [(len(stationen) - 1) * seg + i for i in range(seg)][::-1]]; ms += [m, m]
    return Netz(v, f, ms, a)
def gitternetz(P_, m=0, rund=False, a=None):   # Punkte (nu, nv, 3) zu Flächen; rund: u läuft um
    nu, nv = P_.shape[:2]; f = [[i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + j + 1, i * nv + j + 1] for i in range(nu if rund else nu - 1) for j in range(nv - 1)]
    return Netz(P_.reshape(-1, 3), f, m, a)
def glatt(v, f, frei, runden):   # Laplace nur auf den freien Punkten
    nb = [set() for _ in v]
    for x in f:
        for a, b in zip(x, x[1:] + x[:1]): nb[a].add(b); nb[b].add(a)
    fi = [i for i in frei if nb[i]]; v = v.copy()
    for _ in range(runden):
        neu = [v[list(nb[i])].mean(0) for i in fi]; v[fi] = neu
    return v
def weich(st, n):   # Stützstellen (y, a, b, cz, e) mit weicher Kurve verbinden
    st = np.array(st, float); y = st[:, 0]; k = len(y); A = np.zeros((k, k)); B = np.zeros((k, st.shape[1])); A[0, 0] = A[-1, -1] = 1; h = np.diff(y)
    for i in range(1, k - 1): A[i, i - 1], A[i, i], A[i, i + 1] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; B[i] = 6 * ((st[i + 1] - st[i]) / h[i] - (st[i] - st[i - 1]) / h[i - 1])
    M_ = np.linalg.solve(A, B); r = []
    for x in np.linspace(y[0], y[-1], n):
        i = min(max(np.searchsorted(y, x) - 1, 0), k - 2); a, b = (y[i + 1] - x) / h[i], (x - y[i]) / h[i]; z = a * st[i] + b * st[i + 1] + ((a ** 3 - a) * M_[i] + (b ** 3 - b) * M_[i + 1]) * h[i] ** 2 / 6; z[0] = x; r.append(z)
    return r
def an(n, p, z):   # Drehkörper mit Achse y auf eine Fläche setzen (z = Normale)
    z = nrm(z); x = nrm(np.cross([0, 1, 0] if abs(z[1]) < .9 else [1, 0, 0], z)); y = np.cross(z, x); return n.tr(np.stack([x, z, -y], 1), p)
def treffer(netz):   # Strahl auf ein Netz: gibt (Punkt, Normale)
    b = BVHTree.FromPolygons(netz.v.tolist(), netz.f)
    def f(o, d): h = b.ray_cast(Vector(o), Vector(nrm(d))); return (np.array(h[0]), np.array(h[1]) * (-1 if np.dot(h[1], d) > 0 else 1)) if h[0] else (None, None)
    return f
def schraube(r, m=SCHWARZ, tief=.0):   # flache runde Schraube mit Senkung, Achse y, Oberkante bei 0
    return dreh([(r, -.0022, m), (r, -.0002, m), (r * .92, .0004, m), (r * .70, .0004, m), (r * .62, -.0004, GLANZ), (r * .34, -.0004, GLANZ), (r * .28, .0001, m), (0, .0001, m)], 16, m)
def spiegel(n): return n.tr(np.diag([-1., 1, 1]))

# ------------------------------------------------------------------ Teile sammeln
TEILE = {}   # name -> (Netz, Knochen, AO-Reichweite, Glättwinkel, Gruppe)
def dazu(name, knoten, n, ao=.1, winkel=32, gruppe=None): TEILE[name] = (n, knoten, ao, winkel, gruppe or ('koerper' if knoten in ('rumpf', 'hals', 'kopf', 'auge_r', 'auge_l') else 'arm'))
