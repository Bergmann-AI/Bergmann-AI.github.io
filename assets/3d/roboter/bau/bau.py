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
SCHULTER = P('r-shoulder'); ELLB = P('r-elbow'); HAND = P('r-hand')
rumpf_f = [f for f in koerper if .16 < np.mean([V[i][1] for i in f]) < .70 and abs(np.mean([V[i][0] for i in f])) < .30]
rumpf = subdiv(teil(rumpf_f), 1)
arm_n = nrm((1, .42, 0))
seiten = [((.182, .55, 0), arm_n), ((-.182, .55, 0), arm_n * [-1, 1, 1])]
rumpf = schnitt(rumpf, seiten + [((0, .642, 0), (0, 1, .10)), ((0, .20, 0), (0, -1, 0))], deckel=False)
def versatz(n, d):   # entlang der Normalen
    o = zu_obj(n); me = o.data; nn = np.array([v.normal[:] for v in me.vertices]); bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    return Netz(n.v + nn * d, n.f, n.m)
unter = versatz(rumpf, -.0065); unter.m = [GRAPHIT] * len(unter.f)
def platte(ebenen, m=SCHALE, dicke=.0055, rund=.0022, d=0.0):
    p = schnitt(versatz(rumpf, d), ebenen, deckel=False); p.m = [m] * len(p.f)
    p = mod(p, ('SOLIDIFY', dict(thickness=dicke, offset=-1, use_even_offset=False)), ('BEVEL', dict(width=rund, segments=2, limit_method='ANGLE', angle_limit=math.radians(50))))
    return p
def spiegel(n): return n.tr(np.diag([-1., 1, 1]))
E_ = lambda p, q, seite: None
def ebene2(a, b, oben):   # Schnitt in der Frontansicht durch zwei Punkte (x,y); oben=True: alles darüber fällt weg
    d = np.array([b[0] - a[0], b[1] - a[1]]); n = nrm((-d[1], d[0], 0)); n = n if (n[1] > 0) == oben else -n; return ((a[0], a[1], 0), n)
vorn = ((0, 0, .012), (0, 0, -1)); hinten = ((0, 0, .008), (0, 0, 1))
mitte = ((-.0035, 0, 0), nrm((1, 0, 0)))   # rechte Körperhälfte (x<0)
pl = []
schl_a, schl_b = (-.004, .583), (-.185, .612)       # Schlüsselbein-Linie
pec_a, pec_b = (-.004, .468), (-.150, .445)          # Unterkante Brust
aussen = ((-.158, .5, 0), nrm((-1, .30, 0)))
v_aus = ((-.0055, .480, 0), nrm((1, .34, 0)))
pl.append(platte([v_aus, vorn, ebene2(schl_a, schl_b, True), ebene2(pec_a, pec_b, False), aussen], PANZER, d=.0015, dicke=.008, rund=.003))
pl.append(platte([((-.0085, .480, 0), nrm((-1, -.34, 0))), mitte, vorn, ((0, .478, 0), (0, -1, 0)), ((0, .578, 0), (0, 1, 0))], GRAPHIT, .003, .001, -.0035))
pl.append(platte([mitte, vorn, ebene2((-.004, .589), (-.185, .618), False), ((-.05, .628, 0), nrm((.62, 1, .0))), ((-.172, .5, 0), nrm((-1, .42, 0)))], GRAPHIT, .005, .002))
pl.append(platte([mitte, vorn, ebene2((-.004, .462), (-.150, .439), True), ebene2((-.004, .402), (-.150, .385), False), ((-.112, .4, 0), nrm((-1, -.25, 0)))], GRAPHIT))
pl.append(platte([mitte, vorn, ebene2((-.004, .396), (-.150, .379), True), ebene2((-.004, .335), (-.150, .322), False), ((-.100, .4, 0), nrm((-1, -.1, 0)))], GRAPHIT))
pl.append(platte([mitte, vorn, ebene2((-.004, .329), (-.150, .316), True), ((-.09, .4, 0), nrm((-1, 0, 0)))], GRAPHIT))
pl.append(platte([((-.118, .4, 0), nrm((1, .25, 0))), ebene2((-.10, .432), (-.2, .418), True), ((0, 0, -.03), (0, 0, -1)), ((0, .30, 0), (0, -1, 0))], GRAPHIT))
# Kragen: drei Ringe um den Hals, dazwischen eine feine Lichtlinie
kr = []
for i, (R, y, r, m) in enumerate([(.0840, .632, .0062, GRAPHIT), (.0775, .6405, .0055, METALL), (.0815, .6385, .0016, LICHT), (.0715, .648, .0052, GRAPHIT)]):
    t = ring(R, r, 0, m, 88, 12, .90); c = math.cos(.16); s_ = math.sin(.16)
    kr.append(t.tr([[1, 0, 0], [0, c, -s_], [0, s_, c]], (0, y, .010)))
rb = BVHTree.FromPolygons(unter.v.tolist(), unter.f)
for i in range(7):
    y = .500 + i * .0125; b = max(.004, (y - .480) * .34 - .003); pts = []
    for x in np.linspace(-b, b, 5): h = rb.ray_cast(Vector((x, y, .4)), Vector((0, 0, -1))); pts.append((x, y, h[0][2] + .0035))
    kr.append(rohr(pts, .0036, METALL, 10, 0, 8))
# feine Lichtlinie zwischen den Brustplatten
brustz = max(v[2] for v in rumpf.v if abs(v[0]) < .02 and .50 < v[1] < .55)
dazu('rumpf', 'rumpf', summe(pl + [spiegel(p) for p in pl]), .09, 38)
dazu('rumpf_technik', 'rumpf', summe([unter] + kr), .09, 60)

# ================================================================== ARM (rechts), in Knochen-Koordinaten: y entlang, z = Beugeseite
def rahmen(a, b, z):
    y = nrm(np.asarray(b) - a); z = nrm(z - y * np.dot(z, y)); x = np.cross(y, z); return np.stack([x, y, z], 1)   # Spalten = Achsen
beuge = nrm(np.cross(np.cross(ELLB - SCHULTER, HAND - ELLB), ELLB - SCHULTER))   # Richtung, in die der Unterarm beugt
R_OA = rahmen(SCHULTER, ELLB, beuge); L_OA = np.linalg.norm(ELLB - SCHULTER)
MCP = {i: P('r-finger-%d-1' % i) for i in (2, 3, 4, 5)}
yh = nrm(MCP[3] - HAND); xh = MCP[5] - MCP[2]; zh = nrm(np.cross(xh, yh))
if zh[0] < 0: zh = -zh          # Handfläche zeigt zum Körper
R_H = rahmen(HAND, MCP[3], zh)
R_UA = rahmen(ELLB, HAND, beuge); L_UA = np.linalg.norm(HAND - ELLB)
print('Laengen', L_OA, L_UA, 'x index', (MCP[2] - HAND) @ R_H, (MCP[5] - HAND) @ R_H)
rechts = [f for f in koerper if np.mean([V[i][0] for i in f]) < -.12 and np.mean([V[i][1] for i in f]) > -.05]
def lok(n, R, t): return Netz((n.v - t) @ R, n.f, n.m)
arm = subdiv(teil(rechts), 1); armfein = subdiv(arm, 1)
# Oberarm: Schale zwischen Schulterkugel und Ellbogen
oa = lok(arm, R_OA, SCHULTER)
oa = schnitt(oa, [((0, .062, 0), (0, -1, 0)), ((0, L_OA - .040, 0), (0, 1, 0)), ((0, 0, .2), (0, 0, 1)), ((.10, 0, 0), (1, 0, 0)), ((-.10, 0, 0), (-1, 0, 0))], dm=GRAPHIT)
def rund_begrenzt(n, c, lim):   # Ausbuchtungen (Achsel) weich auf einen Radius ziehen
    q = n.v[:, [0, 2]] - c; r_ = np.linalg.norm(q, axis=1); ziel = np.where(r_ > lim * .8, lim * .8 + lim * .2 * np.tanh((r_ - lim * .8) / (lim * .2)), r_); n.v[:, [0, 2]] = c + q * (ziel / np.maximum(r_, 1e-9))[:, None]
oa.v[:, 0] *= .90; oa.v[:, 2] *= .92; rund_begrenzt(oa, np.array([0., 0.]), .047)
oa = fase(oa, .003)
def kugelprofil(R):
    p = []
    for g in np.linspace(0, 122, 46):
        a = math.radians(g); tief = .0022 if 58 < g < 63 else (.0011 if 55.5 < g < 65.5 else 0); p.append((max(1e-7, (R - tief) * math.sin(a)), -(R - tief) * math.cos(a), GRAPHIT if 57 < g < 64 else SCHALE))
    return p
schulter = dreh(kugelprofil(.066), 72, SCHALE, 1, True).tr(np.diag([1., 1.04, 1.]))
sr = [ring(.0570, .0052, .038, GRAPHIT, 64), ring(.0528, .0042, .0475, METALL, 64), ring(.0542, .0014, .0442, LICHT, 64), dreh([(.040, .03), (.040, .07)], 40, GUMMI)]
oa_t = [dreh([(.030, L_OA - .046), (.030, L_OA - .02)], 32, GUMMI)]
def gelenk(r, b, tief=.004):   # Zylinder mit Deckelringen, Achse x, Mitte im Ursprung
    p = [(r * .30, -b, METALL), (r * .34, -b + tief, METALL), (r * .62, -b + tief, METALL), (r * .66, -b, GRAPHIT), (r * .94, -b, GRAPHIT), (r, -b + r * .08, GRAPHIT), (r, -b * .42, GRAPHIT), (r * .94, -b * .36, METALL), (r * .94, b * .36, METALL), (r, b * .42, GRAPHIT), (r, b - r * .08, GRAPHIT), (r * .94, b, GRAPHIT), (r * .66, b, GRAPHIT), (r * .62, b - tief, METALL), (r * .34, b - tief, METALL), (r * .30, b, METALL)]
    return dreh(p, 44, GRAPHIT, 0)
dazu('oberarm', 'oberarm', oa + schulter, .05, 40)
dazu('oberarm_technik', 'oberarm', summe(sr + oa_t), .03, 40)
# Unterarm: Schale mit schräger Stulpe, dahinter dunkle Technik und der Lichtring am Handgelenk
ua = lok(armfein, R_UA, ELLB)
ua = schnitt(ua, [((0, .036, 0), nrm((0, -1, .25))), ((0, L_UA - .050, 0), nrm((0, 1, -.18))), ((0, 0, .15), (0, 0, 1)), ((.09, 0, 0), (1, 0, 0)), ((-.09, 0, 0), (-1, 0, 0))], dm=GRAPHIT)
ua = fase(ua, .003)
hw = L_UA
ut = [gelenk(.036, .036), dreh([(.030, .012), (.034, .04), (.030, .06)], 36, GUMMI),
      loft([(hw - .066, .0300, .0245, 0, 2.2), (hw - .040, .0275, .0220, 0, 2.2), (hw - .036, .0285, .0230, 0, 2.2), (hw - .024, .0285, .0230, 0, 2.2), (hw - .022, .0272, .0217, 0, 2.2)], 44, GRAPHIT),
      loft([(hw - .0222, .0280, .0225, 0, 2.2), (hw - .0212, .0290, .0235, 0, 2.2), (hw - .0184, .0290, .0235, 0, 2.2), (hw - .0174, .0280, .0225, 0, 2.2)], 56, LICHT),
      loft([(hw - .0176, .0272, .0217, 0, 2.2), (hw - .016, .0285, .0230, 0, 2.2), (hw - .008, .0280, .0225, 0, 2.2), (hw - .006, .0255, .0200, 0, 2.2)], 44, GRAPHIT),
      loft([(hw - .008, .0225, .0175, 0, 2.2), (hw + .010, .0215, .0165, 0, 2.2)], 32, GUMMI)]
for k in range(6):
    a = math.radians(k * 60 + 30); ut.append(rohr([(.0250 * math.cos(a), hw - .064, .0205 * math.sin(a)), (.0275 * math.cos(a), hw - .045, .0225 * math.sin(a)), (.0262 * math.cos(a), hw - .03, .021 * math.sin(a))], .0026, METALL, 8, 0, 10))
dazu('unterarm', 'unterarm', ua, .05, 40); dazu('unterarm_technik', 'unterarm', summe(ut), .02, 35)

# ================================================================== HAND (rechts): x quer (Daumen → kleiner Finger je nach Vorzeichen), y zu den Fingern, z = Handfläche nach außen
hl = lambda p: (np.asarray(p) - HAND) @ R_H
hand = lok(arm, R_H, HAND)
D1, D2, D3 = hl(P('r-finger-1-2')), hl(P('r-finger-1-3')), hl(P('r-finger-1-4')); D0 = hl(P('r-finger-1-1'))
sgn = 1 if hl(MCP[5])[0] > 0 else -1   # Richtung zum kleinen Finger
GRUND = {i: hl(MCP[i]) for i in MCP}
for i, dy in ((2, -.003), (3, .000), (4, -.001), (5, -.003)): GRUND[i][1] += dy; GRUND[i][2] = -.001
# Handteller: am Handgelenk, an den Fingern und am Daumen abgeschnitten
eb = [((0, .010, 0), (0, -1, 0)), ((0, 0, .06), (0, 0, 1))]
kn = nrm(np.array([GRUND[5][0] - GRUND[2][0], GRUND[5][1] - GRUND[2][1]])); 
eb.append(((GRUND[3][0], GRUND[3][1] - .0135, 0), nrm((-kn[1] * sgn, kn[0] * sgn, 0))))
eb.append((D1 - nrm(D2 - D1) * .010, nrm(D2 - D1)))
teller = schnitt(hand, eb, dm=GRAPHIT); teller.m = [GRAPHIT] * len(teller.f)
# nur der zusammenhängende Handteller (Fingerreste weg)
def groesster(n):
    par = list(range(len(n.v)))
    def fd(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for f in n.f:
        for a in f[1:]: par[fd(a)] = fd(f[0])
    from collections import Counter
    c = Counter(fd(f[0]) for f in n.f); r = c.most_common(1)[0][0]
    fs = [(f, m) for f, m in zip(n.f, n.m) if fd(f[0]) == r]; idx = sorted({i for f, _ in fs for i in f}); k = {a: b for b, a in enumerate(idx)}
    return Netz(n.v[idx], [[k[i] for i in f] for f, _ in fs], [m for _, m in fs])
teller = fase(groesster(teller), .0022)
fl = [v for v in teller.v]; tb = BVHTree.FromPolygons(teller.v.tolist(), teller.f)
mc = np.array([(GRUND[3][0] * .5 + GRUND[4][0] * .35), .062, 0]);
def treffer(x, y, von=1):
    h = tb.ray_cast(Vector((x, y, von * .1)), Vector((0, 0, -von))); return (np.array(h[0]), np.array(h[1])) if h[0] else (np.array([x, y, 0]), np.array([0, 0, von]))
hp, hn = treffer(mc[0], mc[1])
def an(n, p, z):   # Drehkörper mit Achse y auf eine Fläche setzen
    z = nrm(z); x = nrm(np.cross([0, 1, 0], z)); y = np.cross(z, x); return n.tr(np.stack([x, z, -y], 1), p)
emblem = [dreh([(.0225, -.007), (.0215, -.0012), (.0205, .0012), (.0195, .0022), (.0178, .0022), (.0178, .0010, METALL), (.0166, .0010, METALL), (.0166, .0020, LICHT), (.0148, .0020, LICHT), (.0148, .0006, METALL), (.0090, .0006, METALL), (.0090, .0020, GRAPHIT), (.0072, .0026, GRAPHIT), (.0066, .0026, GRAPHIT), (.0066, .0022, LICHT), (.0052, .0022, LICHT), (.0052, .0014, METALL), (0, .0014, METALL)], 64, GRAPHIT)]
ht = [an(emblem[0], hp + hn * .0016, hn)]
for i in (2, 3, 4, 5):   # Lagerböcke der Finger am Handteller
    x, y = GRUND[i][0], GRUND[i][1]; a = {2: .0092, 3: .0095, 4: .0090, 5: .0079}[i]
    for sx in (1, -1): ht.append(loft([(y - .026, a * .22, a * .85, 0, 3), (y - .004, a * .20, a * .80, 0, 3), (y + a * .5, a * .19, a * .62, 0, 2.6), (y + a * .72, a * .17, a * .30, 0, 2.2)], 16, METALL).tr(None, (x + sx * a * 1.30, 0, GRUND[i][2])))
    ht.append(loft([(y - .030, a * 1.05, a * 1.0, 0, 3), (y - .0125, a * 1.12, a * .98, 0, 3), (y - .0112, a * 1.0, a * .86, 0, 3)], 24, GRAPHIT).tr(None, (x, 0, GRUND[i][2])))
dy_ = nrm(D2 - D1); dz_ = nrm(np.cross(dy_, [0, 1, 0])); Rd = np.stack([np.cross(dy_, dz_), dy_, dz_], 1)
ht.append(loft([(-.022, .0125, .0120, 0, 2.6), (-.0128, .0118, .0112, 0, 2.6), (-.0114, .0104, .0100, 0, 2.6)], 28, GRAPHIT).tr(Rd, D1))
for i in (2, 3, 4, 5):   # Sehnen vom Handgelenk zu den Fingern, liegen auf der Handfläche und auf dem Handrücken
    for seite in (1, -1):
        pts = []
        for t in (.16, .34, .52, .70, .88):
            x = GRUND[i][0] * (.45 + .55 * t); y = .012 + (GRUND[i][1] - .022) * t
            p, n_ = treffer(x, y, seite); pts.append(p + n_ * .0002)
        if seite == 1: continue   # Handfläche bleibt ruhig, dort sitzt das Emblem
        ht.append(rohr(pts, .0021, METALL, 8, 0, 22))
dazu('handteller', 'hand', teller, .03, 40); dazu('hand_technik', 'hand', summe(ht), .02, 32)

def fingerglied(L, a0, a1, tief, spitze=False, knick=.0):
    """ein Fingerglied: Hülle aus Graphit mit Fase und heller Rückenplatte, unten das Gelenk (im Ursprung, Achse x)"""
    g = gelenk(a0 * .98, a0 * 1.06, a0 * .16)
    s0, s1 = a0 * 1.02, L - (0 if spitze else a1 * 1.16)
    n = []
    if not spitze:
        st = [(s0, a0 * .78, a0 * .74 * tief, 0, 2.6), (s0 + .0008, a0 * .90, a0 * .88 * tief, 0, 2.6), (s0 + .0030, a0 * .97, a0 * .97 * tief, 0, 2.7)]
        for t in (.25, .5, .75): st.append((s0 + (s1 - s0) * t, a0 + (a1 - a0) * t - a0 * .10 * math.sin(math.pi * t), (a0 + (a1 - a0) * t) * tief * (1 - .12 * math.sin(math.pi * t)), 0, 2.7))
        st += [(s1 - .0030, a1 * .97, a1 * .97 * tief, 0, 2.7), (s1 - .0008, a1 * .90, a1 * .88 * tief, 0, 2.6), (s1, a1 * .78, a1 * .74 * tief, 0, 2.6)]
        n.append(loft(st, 32, GRAPHIT))
        # zwei Streben seitlich zum nächsten Gelenk
        for sx in (1, -1):
            n.append(rohr([(sx * a0 * .62, -a0 * .2, 0), (sx * a0 * .66, s0 + .004, 0)], a0 * .26, METALL, 10, 0, 4))
            n.append(rohr([(sx * a1 * .60, s1 - .004, 0), (sx * a1 * .56, L - a1 * .2, 0)], a1 * .28, METALL, 10, 0, 4))
        # Beugesehne auf der Innenseite
        n.append(rohr([(0, s0 + .001, a0 * tief * .94), (0, (s0 + s1) / 2, (a0 + a1) / 2 * tief * .90), (0, s1 - .001, a1 * tief * .94)], a0 * .16, METALL, 8, 0, 14))
    else:
        st = [(s0, a0 * .78, a0 * .74 * tief, 0, 2.5), (s0 + .0008, a0 * .90, a0 * .88 * tief, 0, 2.5), (s0 + .0030, a0 * .98, a0 * .97 * tief, 0, 2.5)]
        for t in np.linspace(.12, 1, 14):
            w = math.sqrt(max(0, 1 - max(0, (t - .42) / .58) ** 2.3)); b = a0 * (1 - .06 * t)
            st.append((s0 + (s1 - s0) * t, max(b * w, 1e-5), max(b * tief * w * .96, 1e-5), a0 * .05 * t, 2.35))
        n.append(loft(st, 36, GRAPHIT))
    return n, g
FI = {2: ([.0415, .0285, .0290], .0092), 3: ([.0450, .0310, .0300], .0095), 4: ([.0420, .0295, .0295], .0090), 5: ([.0330, .0230, .0265], .0079), 1: ([.0370, .0325], .0104)}
for i, (Ls, a) in FI.items():
    for k, L in enumerate(Ls):
        a0 = a * (1 - .07 * k); a1 = a * (1 - .07 * (k + 1)); sp = k == len(Ls) - 1
        huelle, g = fingerglied(L, a0, a1, .94, sp)
        if sp:   # leuchtendes Tastfeld auf der Fingerkuppe, aufgesetzt auf die Hülle
            b = BVHTree.FromPolygons(huelle[0].v.tolist(), huelle[0].f)
            gv, gf, gm = [], [], []; NU, NV = 20, 26; cy, ry, rx = L * .70, L * .205, a0 * .60
            for q in range(NV):
                for p in range(NU):
                    rr = p / (NU - 1); w = 2 * math.pi * q / NV; x, y = rx * rr * math.cos(w), cy + ry * rr * math.sin(w)
                    h = b.ray_cast(Vector((x, y, .1)), Vector((0, 0, -1))); z = h[0][2] if h[0] else 0
                    hub = .0007 if rr < .93 else .0007 * (1 - (rr - .93) / .07) - .0004 * (rr - .93) / .07
                    gv.append((x, y, z + hub))
            for q in range(NV):
                for p in range(NU - 1): gf.append([q * NU + p, q * NU + p + 1, ((q + 1) % NV) * NU + p + 1, ((q + 1) % NV) * NU + p]); r_ = (p + .5) / (NU - 1); gm.append(LICHT if .60 < r_ < .82 or r_ < .16 else GUMMI)
            huelle.append(Netz(gv, gf, gm))
        dazu('f%d%d' % (i, k + 1), 'f%d%d' % (i, k + 1), summe(huelle + [g]), .012, 34)

# ================================================================== Knoten (Drehpunkte, Ruhelage)
def quat(R): q = Matrix(np.asarray(R).tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
KN = {'rumpf': dict(p=[0, 0, 0], q=[0, 0, 0, 1]), 'hals': dict(p=[0, 0, 0], q=[0, 0, 0, 1]), 'kopf': dict(p=KOPF.tolist(), q=[0, 0, 0, 1]), 'auge': dict(p=aug.tolist(), q=[0, 0, 0, 1]),
      'oberarm': dict(p=SCHULTER.tolist(), q=quat(R_OA), l=L_OA), 'unterarm': dict(p=ELLB.tolist(), q=quat(R_UA), l=L_UA), 'hand': dict(p=HAND.tolist(), q=quat(R_H))}
mitteF = GRUND[3][0]
for i in (2, 3, 4, 5): KN['f%d1' % i] = dict(p=GRUND[i].tolist(), spreiz=float(-(GRUND[i][0] - mitteF) * 2.6))
yd = nrm(D2 - D1); zd = nrm(np.cross(np.cross(yd, D3 - D2 if np.linalg.norm(np.cross(yd, nrm(D3 - D2))) > .05 else np.array([0, 0, 1.])), yd))
if zd[2] < -.2: zd = -zd
KN['f11'] = dict(p=D1.tolist(), q=quat(rahmen(D1, D2, zd)))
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
rs = np.random.RandomState(1); u1, u2 = rs.rand(40), rs.rand(40)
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
