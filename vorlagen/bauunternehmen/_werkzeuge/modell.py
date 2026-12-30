"""Baut LKW, Container, Kran und Haken für die Vorlage „Bauunternehmen“ (Blender als Python-Modul, bpy 5).
Aufruf: python -I modell.py <ausgabeordner>   ->  modell.blend, modell.glb (ohne Texturen), Teile siehe TEILE
Maße in Metern, x nach vorn (Fahrtrichtung), y nach links, z nach oben. Eigene Konstruktion, kein Nachbau einer Marke.
"""
import bpy, bmesh, sys, math
import numpy as np
from mathutils import Vector, Matrix, Euler
from math import radians as rad, pi, sin, cos
OUT = sys.argv[1].rstrip('/') + '/'
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene

# ---------------------------------------------------------------- Material
def mat(name, col, metal=0., rough=.5, coat=0., emit=0., trans=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[((c/255)/12.92 if c/255 <= .04045 else ((c/255+.055)/1.055)**2.4) for c in col], 1)
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    if emit:
        b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = emit
    return m
M = {
 'lack':   mat('lack',   (30, 32, 36), .35, .32, 1.),      # Anthrazit, Fahrerhaus
 'schwarz':mat('schwarz',(17, 18, 20), .0, .62),           # Kunststoff
 'rahmen': mat('rahmen', (24, 25, 28), .5, .5),            # Fahrgestell
 'orange': mat('orange', (255, 98, 14), .0, .42, .6),
 'glas':   mat('glas',   (9, 12, 16), .0, .04, 1.),
 'chrom':  mat('chrom',  (196, 200, 205), 1., .22),
 'felge':  mat('felge',  (176, 180, 186), .95, .34),
 'gummi':  mat('gummi',  (20, 20, 21), .0, .88),
 'licht':  mat('licht',  (238, 244, 255), .0, .15, 1., 1.1),
 'blink':  mat('blink',  (255, 128, 10), .0, .3, 1., .6),
 'rueck':  mat('rueck',  (212, 22, 18), .0, .25, 1., .5),
 'cont':   mat('cont',   (27, 29, 33), .25, .55, .15),      # Containerblech außen
 'innen':  mat('innen',  (120, 138, 158), .1, .6),          # Containerblech innen
 'boden':  mat('boden',  (96, 92, 88), .0, .7),
 'kran':   mat('kran',   (246, 92, 20), .0, .5, .3),
 'grau':   mat('grau',   (62, 66, 72), .4, .5),
 'seil':   mat('seil',   (52, 55, 60), .7, .45),
 'beton':  mat('beton',  (150, 152, 152), .0, .85),
 'seite':  mat('seite',  (30, 32, 36), .25, .5, .2),        # Containerseite mit Beschriftung (Textur)
 'schild': mat('schild', (235, 236, 238), .0, .5),
}
# ---------------------------------------------------------------- Helfer
def neu(name, bm, m=None, glatt=30, bev=0, seg=2):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); SC.collection.objects.link(ob)
    if m: me.materials.append(M[m])
    if bev: bevel(ob, bev, seg)
    fein(ob, glatt); return ob
def fein(ob, w=30):
    ob.data.shade_smooth(); ob.data.set_sharp_from_angle(angle=rad(w))
def anwenden(ob):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear(); alt = ob.data; ob.data = me; bpy.data.meshes.remove(alt)
def bevel(ob, b, seg=2, w=40):
    d = ob.modifiers.new('b', 'BEVEL'); d.width = b; d.segments = seg; d.limit_method = 'ANGLE'; d.angle_limit = rad(w); d.harden_normals = False; anwenden(ob)
def boole(a, b, op='DIFFERENCE', weg=True):
    d = a.modifiers.new('o', 'BOOLEAN'); d.operation = op; d.solver = 'EXACT'; d.object = b; d.material_mode = 'TRANSFER' if op == 'DIFFERENCE' else 'INDEX'
    anwenden(a)
    if weg: bpy.data.objects.remove(b)
    return a
def kiste(x0, x1, y0, y1, z0, z1, m='schwarz', bev=.01, seg=2, name='kiste'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector(((x0+x1)/2 + v.co.x*(x1-x0), (y0+y1)/2 + v.co.y*(y1-y0), (z0+z1)/2 + v.co.z*(z1-z0)))
    return neu(name, bm, m, 30, bev, seg)
def zyl(p, q, r, m='schwarz', n=24, bev=0, r2=None, name='zyl'):
    p, q = Vector(p), Vector(q); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=(q-p).length)
    bm.transform(Matrix.Translation((p+q)/2) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4()); return neu(name, bm, m, 40, bev)
def prisma(pts, ebene, a, b, m='schwarz', bev=0, seg=3, name='prisma'):
    """Vieleck pts in Ebene 'xz' (entlang y von a bis b), 'yz' (entlang x) oder 'xy' (entlang z)."""
    f = {'xz': lambda u, v, t: (u, t, v), 'yz': lambda u, v, t: (t, u, v), 'xy': lambda u, v, t: (u, v, t)}[ebene]
    bm = bmesh.new(); A = [bm.verts.new(f(u, v, a)) for u, v in pts]; B = [bm.verts.new(f(u, v, b)) for u, v in pts]
    bm.faces.new(A); bm.faces.new(B[::-1]); n = len(pts)
    for i in range(n): bm.faces.new((A[i], B[i], B[(i+1) % n], A[(i+1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu(name, bm, m, 30, bev, seg)
def rund(pts, r, n=5):
    """Ecken eines Vielecks abrunden."""
    out = []; P = [Vector(p) for p in pts]
    for i, p in enumerate(P):
        a, b = (P[i-1]-p), (P[(i+1) % len(P)]-p); rr = min(r, a.length*.48, b.length*.48); a, b = p+a.normalized()*rr, p+b.normalized()*rr
        for k in range(n+1): t = k/n; out.append(tuple((1-t)**2*a + 2*t*(1-t)*p + t*t*b))
    return out
def dreh(prof, m, achse_y=True, n=64, name='dreh', w=35):
    """Drehkörper: prof = [(radius, y)], Achse y."""
    bm = bmesh.new(); R = []
    for i in range(n):
        t = 2*pi*i/n; R.append([bm.verts.new((r*cos(t), y, r*sin(t))) for r, y in prof])
    for i in range(n):
        for j in range(len(prof)-1):
            a, b = R[i], R[(i+1) % n]
            if prof[j][0] < 1e-6 and prof[j+1][0] < 1e-6: continue
            bm.faces.new((a[j], a[j+1], b[j+1], b[j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu(name, bm, m, w)
def rohr(pts, r, m, n=10, name='rohr', zu=False):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; s = cu.splines.new('POLY'); s.points.add(len(pts)-1); cu.bevel_depth = 1; cu.bevel_resolution = max(1, n//4); cu.use_fill_caps = True; s.use_cyclic_u = zu
    for i, p in enumerate(pts): s.points[i].co = (*p[:3], 1); s.points[i].radius = r(i/(len(pts)-1)) if callable(r) else r
    ob = bpy.data.objects.new(name, cu); SC.collection.objects.link(ob); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bpy.data.objects.remove(ob)
    o = bpy.data.objects.new(name, me); SC.collection.objects.link(o); me.materials.clear(); me.materials.append(M[m]); fein(o, 50); return o
def fuege(obs, name):
    obs = [o for o in obs if len(o.data.polygons)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; return o
def spiegel(ob):
    n = ob.copy(); n.data = ob.data.copy(); SC.collection.objects.link(n); n.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); n.data.flip_normals(); return n
def beide(ob): return [ob, spiegel(ob)]
def pchip(x, y, xi):
    from numpy import diff, zeros
    x, y = np.array(x, float), np.array(y, float); h = diff(x); d = diff(y)/h; m = zeros(len(x)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x)-1): m[i] = 0 if d[i-1]*d[i] <= 0 else 3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
    i = np.clip(np.searchsorted(x, xi)-1, 0, len(h)-1); t = (xi-x[i])/h[i]
    return (1+2*t)*(1-t)**2*y[i]+t*(1-t)**2*h[i]*m[i]+t*t*(3-2*t)*y[i+1]+t*t*(t-1)*h[i]*m[i+1]

# ---------------------------------------------------------------- Fahrerhaus
XR = 1.52                                   # Rückwand
Z  = [.36, .42, .60, .95, 1.35, 1.80, 2.06, 2.55, 3.05, 3.25, 3.50, 3.72, 3.86, 3.93]
XF = [3.84,3.90, 3.955,3.985,3.99, 3.975,3.95, 3.86, 3.745,3.68, 3.54, 3.30, 3.00, 2.72]
HW = [1.18,1.215,1.24, 1.25, 1.25, 1.25, 1.248,1.242,1.232,1.226,1.21, 1.185,1.14, 1.07]
def huelle(off=0., nz=54, z0=None, z1=None):
    zz = np.linspace(Z[0], Z[-1], nz) if z0 is None else np.linspace(z0, z1, nz)
    bm = bmesh.new(); ringe = []
    for z in zz:
        xf, hw = float(pchip(Z, XF, z))+off, float(pchip(Z, HW, z))+off; xr = XR-off; rf, rr = .40, .07; P = []
        def bogen(cx, cy, r, a, b, n): return [(cx+r*cos(a+(b-a)*i/n), cy+r*sin(a+(b-a)*i/n)) for i in range(n+1)]
        P += [(xr, y) for y in np.linspace(-hw+rr, hw-rr, 5)[1:-1]][::1]
        P += bogen(xr+rr, hw-rr, rr, pi, pi/2, 4)
        P += [(x, hw) for x in np.linspace(xr+rr, xf-rf, 14)[1:-1]]
        P += bogen(xf-rf, hw-rf, rf, pi/2, 0, 14)
        P += [(xf, y) for y in np.linspace(hw-rf, -hw+rf, 14)[1:-1]]
        P += bogen(xf-rf, -hw+rf, rf, 0, -pi/2, 14)
        P += [(x, -hw) for x in np.linspace(xf-rf, xr+rr, 14)[1:-1]]
        P += bogen(xr+rr, -hw+rr, rr, -pi/2, -pi, 4)
        r = []
        for x, y in P:
            w = np.clip((x-(xf-rf-.25))/(rf+.25), 0, 1); w = w*w*(3-2*w); r.append(bm.verts.new((x+w*.085*(1-(y/hw)**2), y, z+off*(1 if z > Z[-1]-1e-6 else 0))))
        ringe.append(r)
    n = len(ringe[0])
    for a, b in zip(ringe, ringe[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i]))
    bm.faces.new(ringe[0][::-1]); bm.faces.new(ringe[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return neu('huelle', bm, None, 38)
def auflage(off, schnitt, m, glatt=38):
    """Dünne Auflage auf der Hülle: Hülle + off, geschnitten mit einem Körper (Scheiben, Streifen, Blenden)."""
    h = huelle(off); h.data.materials.append(M[m]); boole(h, schnitt, 'INTERSECT'); h.data.materials.clear(); h.data.materials.append(M[m])
    for p in h.data.polygons: p.material_index = 0
    fein(h, glatt); return h
T = []
kab = huelle(); kab.data.materials.append(M['lack'])
RX, RZ, RR = 2.72, .52, .52                    # Vorderrad
boole(kab, zyl((RX, -2, RZ), (RX, 2, RZ), .66, n=72))
boole(kab, kiste(1.2, 2.5, -2, 2, .2, .98, bev=0))
boole(kab, kiste(1.2, 3.2, -.86, .86, .2, 1.0, bev=0))
fein(kab, 38); T.append(kab)
# Frontscheibe, Seitenscheiben
T.append(auflage(.006, prisma(rund([(-1.21, 2.10), (1.21, 2.10), (1.17, 3.04), (-1.17, 3.04)], .10), 'yz', 3.36, 4.4), 'glas'))
T.append(auflage(.0095, prisma(rund([(-1.23, 2.045), (1.23, 2.045), (1.235, 2.13), (-1.235, 2.13)], .03), 'yz', 3.42, 4.4), 'schwarz'))
fen = rund([(2.30, 2.10), (3.20, 2.10), (3.36, 2.34), (3.24, 2.98), (2.30, 2.98)], .09)
for a, b in ((1.0, 2.), (-2., -1.0)): T.append(auflage(.006, prisma(fen, 'xz', a, b), 'glas'))
# Türfugen, Griff, Trittstufen
def fuge(x0, x1, z0, z1): 
    for a, b in ((1.1, 2.), (-2., -1.1)): T.append(auflage(.0015, kiste(x0, x1, a, b, z0, z1, bev=0), 'schwarz'))
fuge(2.205, 2.217, 1.08, 3.10); fuge(3.40, 3.412, 1.22, 2.35); fuge(2.205, 3.30, 3.10, 3.112)
for s in (1, -1):
    y = s*1.262; T.append(kiste(2.30, 2.52, min(y, y-s*.03), max(y, y-s*.03), 1.80, 1.85, 'schwarz', .012))
# Sonnenblende über der Scheibe
T.append(auflage(.075, prisma([(-1.12, 3.075), (1.12, 3.075), (1.10, 3.20), (-1.10, 3.20)], 'yz', 3.50, 4.6), 'schwarz'))
# Kühlergrill mit Lamellen
T.append(auflage(.004, prisma(rund([(-.90, 1.00), (.90, 1.00), (.98, 1.90), (-.98, 1.90)], .08), 'yz', 3.5, 4.6), 'schwarz'))
for i in range(6):
    z = 1.10+i*.118; T.append(auflage(.030, prisma(rund([(-.80-i*.014, z), (.80+i*.014, z), (.80+i*.014, z+.05), (-.80-i*.014, z+.05)], .012, 3), 'yz', 3.6, 4.6), 'lack'))
T.append(auflage(.034, prisma([(-.98, 1.845), (.98, 1.845), (.98, 1.862), (-.98, 1.862)], 'yz', 3.5, 4.6), 'chrom'))
# Stoßfänger, Lichter, Nebellampen, Kennzeichenfeld
T.append(auflage(.012, prisma(rund([(-1.16, .37), (1.16, .37), (1.22, .60), (-1.22, .60)], .03), 'yz', 3.50, 4.6), 'schwarz'))
for s in (1, -1):
    L = [(s*.70, .70), (s*1.30, .74), (s*1.30, .97), (s*.76, .93)]; L = L if s > 0 else L[::-1]
    T.append(auflage(.007, prisma(rund(L, .04), 'yz', 3.52, 4.6), 'glas'))
    L = [(s*.74, .745), (s*1.30, .785), (s*1.30, .815), (s*.74, .775)]; L = L if s > 0 else L[::-1]; T.append(auflage(.013, prisma(L, 'yz', 3.55, 4.6), 'licht'))
    for cy in (.86, 1.01): T.append(auflage(.012, zyl((3.4, s*cy, .875), (4.6, s*cy, .885), .042, n=24), 'chrom')); T.append(auflage(.015, zyl((3.4, s*cy, .875), (4.6, s*cy, .885), .028, n=24), 'licht'))
    T.append(auflage(.014, prisma(sorted([(s*.62, .45), (s*.92, .45), (s*.92, .50), (s*.62, .50)], key=lambda p: (p[1] > .47, p[0] if p[1] < .47 else -p[0])), 'yz', 3.5, 4.6), 'licht'))
T.append(kiste(4.03, 4.075, -.27, .27, .42, .54, 'schild', .006))
# Schräge Bänder in Orange (eigenes Motiv: zwei aufsteigende Schwingen)
for a, b in ((1.0, 2.), (-2., -1.0)):
    T.append(auflage(.0032, prisma([(1.50, 1.30), (1.50, 2.02), (2.62, 3.95), (3.04, 3.95)], 'xz', a, b), 'orange'))
# Radkasten, Kotflügelkante, Einstieg
def ring(cx, cz, r0, r1, a0, a1, y0, y1, m='schwarz', n=28):
    A = [rad(a0+(a1-a0)*i/n) for i in range(n+1)]; pts = [(cx+r1*cos(t), cz+r1*sin(t)) for t in A]+[(cx+r0*cos(t), cz+r0*sin(t)) for t in A[::-1]]
    return prisma(pts, 'xz', y0, y1, m, .008, 2, 'ring')
T += beide(ring(RX, RZ, .60, .675, -4, 186, .80, 1.262)); T += beide(kiste(1.60, 2.10, .92, 1.235, .36, 1.05, 'schwarz', .03))
for z in (.42, .72): T += beide(kiste(1.66, 2.05, 1.17, 1.262, z, z+.035, 'chrom', .008))
# Spiegel
for s in (1, -1):
    T.append(rohr([(3.42, s*1.18, 3.02), (3.55, s*1.34, 3.05), (3.60, s*1.46, 2.98)], .022, 'schwarz')); T.append(rohr([(3.46, s*1.20, 2.20), (3.56, s*1.36, 2.18), (3.60, s*1.46, 2.24)], .018, 'schwarz'))
    y0, y1 = sorted((s*1.36, s*1.60)); T.append(kiste(3.50, 3.64, y0, y1, 2.22, 2.98, 'lack', .05, 4)); T.append(kiste(3.494, 3.505, y0+.025, y1-.025, 2.27, 2.93, 'chrom', .01))
# Dachleiste mit Lampen, Hörner
for y in (-.62, -.21, .21, .62): T.append(zyl((3.12, y, 3.90), (3.30, y, 3.885), .075, 'schwarz', 28, .01)); T.append(zyl((3.285, y, 3.886), (3.306, y, 3.884), .064, 'licht', 28))
T.append(rohr([(3.10, -.85, 3.84), (3.14, -.80, 3.86), (3.14, .80, 3.86), (3.10, .85, 3.84)], .018, 'chrom'))
# Seitenspoiler hinter dem Haus
T += beide(prisma([(XR-.02, 1.12), (.62, 1.12), (.72, 3.84), (XR-.02, 3.90)], 'xz', 1.165, 1.215, 'lack', .012)); T.append(kiste(.80, 1.55, -1.05, 1.05, 3.55, 3.60, 'schwarz', .01))
# Seitenverkleidung und Tank
T += beide(prisma(rund([(-.18, .40), (1.62, .40), (1.62, 1.06), (.02, 1.06)], .05), 'xz', .98, 1.235, 'lack', .02))
for i in range(4): T += beide(kiste(.05+.02*i, 1.58, 1.228, 1.241, .50+i*.13, .515+i*.13, 'schwarz', .003))
T += beide(kiste(.0, 1.62, 1.0, 1.246, .385, .43, 'orange', .01))
# Fahrgestell Zugmaschine
T += beide(kiste(-1.55, 3.6, .36, .46, .72, .96, 'rahmen', .012)); T.append(kiste(-.60, .50, -.45, .45, .98, 1.16, 'rahmen', .03)); T.append(zyl((-.35, 0, 1.0), (-.35, 0, 1.18), .46, 'rahmen', 40, .02))
RHX = -.92; T.append(zyl((RHX, -1.0, .52), (RHX, 1.0, .52), .10, 'rahmen')); T.append(zyl((RX, -1.0, .52), (RX, 1.0, .52), .08, 'rahmen')); T.append(zyl((RHX, -.2, .52), (RHX, .2, .52), .24, 'rahmen', 24, .04))
T += beide(ring(RHX, .52, .585, .625, 18, 162, .56, 1.24)); T += beide(kiste(-1.60, -1.54, .60, 1.20, .30, .72, 'schwarz', .01))
T.append(rohr([(1.2, .3, 1.05), (1.05, .34, 1.55), (.6, .2, 1.5), (.2, .1, 1.2)], .02, 'orange')); T.append(rohr([(1.2, -.1, 1.05), (1.0, -.08, 1.60), (.6, -.05, 1.5), (.2, 0, 1.2)], .02, 'schwarz'))
zug = fuege(T, 'zugmaschine')

# ---------------------------------------------------------------- Auflieger
CL, CW, CH, CZ = 6.06, 2.44, 2.60, 1.24                    # Container: Länge, Breite, Höhe, Unterkante
A = []; AX = (-5.25, -3.94)
A += beide(kiste(-6.02, .15, .42, .54, .90, 1.22, 'rahmen', .015)); A += [kiste(x-.05, x+.05, -1.18, 1.18, 1.10, 1.22, 'rahmen', .01) for x in (-5.95, -4.6, -3.2, -1.9, -.15)]
A += beide(prisma([(-1.9, .90), (-2.5, .90), (-2.5, .70), (-3.2, .62), (-6.0, .62), (-6.0, .90)], 'xz', .42, .54, 'rahmen', .012))
for x in AX: A.append(zyl((x, -1.0, .52), (x, 1.0, .52), .075, 'rahmen')); A += beide(ring(x, .52, .575, .61, 14, 166, .60, 1.22))
A += beide(kiste(-3.10, -1.95, 1.10, 1.20, .52, 1.02, 'rahmen', .02)); A += beide(kiste(-3.10, -1.95, 1.196, 1.206, .74, .80, 'orange', .002))
for s in (1, -1): A.append(kiste(-2.42, -2.30, min(s*.72, s*.86), max(s*.72, s*.86), .26, 1.1, 'rahmen', .01)); A.append(kiste(-2.48, -2.24, min(s*.66, s*.92), max(s*.66, s*.92), .22, .27, 'rahmen', .01))
# Heck: Unterfahrschutz, Leuchten, Kennzeichen
A.append(kiste(-6.12, -6.02, -1.20, 1.20, .92, 1.20, 'schwarz', .015)); A.append(kiste(-6.10, -6.0, -1.18, 1.18, .42, .56, 'rahmen', .02)); A += beide(kiste(-6.06, -5.98, .55, .65, .5, .95, 'rahmen', .01))
for s in (1, -1):
    f = lambda a, b: (min(s*a, s*b), max(s*a, s*b))
    A.append(kiste(-6.15, -6.115, *f(.70, 1.16), .97, 1.15, 'schwarz', .01)); A.append(kiste(-6.162, -6.145, *f(.90, 1.13), 1.0, 1.12, 'rueck', .012)); A.append(kiste(-6.162, -6.145, *f(.73, .88), 1.0, 1.12, 'blink', .012))
    A.append(kiste(-6.12, -6.10, *f(.62, 1.15), .46, .52, 'rueck', .004)); A += [prisma([(x, .28), (x+.05, .28), (x+.03, .80), (x-.01, .80)], 'xz', *f(.62, 1.20), 'schwarz', .006) for x in (-5.98,)]
A.append(kiste(-6.135, -6.118, -.27, .27, .98, 1.10, 'schild', .004))
auf = fuege(A, 'auflieger')

# ---------------------------------------------------------------- Räder
def reifen(b, R=.52):
    p = []; h = b/2
    def r(x): p.append(x)
    prof = [(.30, -h+.03), (.33, -h+.005), (.40, -h-.012), (.465, -h+.0), (.500, -h+.022), (R-.006, -h+.05)]
    nut = [-.42, -.14, .14, .42]
    for u in nut:
        c = u*h*1.35; prof += [(R, c-.017), (R-.022, c-.012), (R-.022, c+.012), (R, c+.017)]
    return prof+[(a, -y) for a, y in prof[:6][::-1]]
def rad_bauen(name, doppelt):
    P = []; b = .315
    lagen = [0.] if not doppelt else [0., -.345]
    for off in lagen:
        t = dreh([(r, y+off) for r, y in reifen(b)], 'gummi', n=72, w=28); P.append(t); P.append(dreh([(.305, -b/2+.02+off), (.315, -b/2+.01+off), (.300, -b/2+.05+off), (.292, 0+off), (.300, b/2-.05+off), (.315, b/2-.01+off), (.305, b/2-.02+off)], 'felge', n=64))
    if not doppelt:                                     # Vorderrad: gewölbte Felge nach außen (+y)
        P.append(dreh([(.300, .05), (.262, .075), (.235, .118), (.205, .128), (.150, .122), (.135, .10), (.0, .10)], 'felge', n=64)); nabe, nr, ny = .175, .112, .123
        P.append(dreh([(.105, .10), (.105, .165), (.092, .185), (.0, .19)], 'schwarz', n=48))
    else:                                               # Hinterrad: tiefe Schüssel
        P.append(dreh([(.300, .06), (.270, .03), (.235, -.03), (.170, -.05), (.14, -.05), (.0, -.05)], 'felge', n=64)); ny, nabe = -.047, .0
        P.append(dreh([(.120, -.06), (.120, .07), (.100, .10), (.0, .105)], 'felge', n=48))
    for i in range(10):
        t = 2*pi*i/10; c, s = cos(t), sin(t); rr = .172 if not doppelt else .168; P.append(zyl((rr*c, ny-.01, rr*s), (rr*c, ny+.032, rr*s), .014, 'chrom', 6))
        t += pi/10; c, s = cos(t), sin(t); r2 = .243 if not doppelt else .232; y2 = .108 if not doppelt else -.028; P.append(zyl((r2*c, y2-.03, r2*s), (r2*c, y2+.004, r2*s), .026, 'schwarz', 20))
    P.append(dreh([(.0, -.02), (.29, -.02)], 'schwarz', n=32)); return fuege(P, name)
RV, RH = rad_bauen('rad_v', False), rad_bauen('rad_h', True)
def setze(ob, name, x, s, y):
    n = bpy.data.objects.new(name, ob.data); SC.collection.objects.link(n); n.location = (x, s*y, .52); n.rotation_euler = (0, 0, 0 if s > 0 else pi); return n
raeder = [setze(RV, f'rad_v_{"l" if s > 0 else "r"}', RX, s, 1.055) for s in (1, -1)]+[setze(RH, f'rad_h{i}_{"l" if s > 0 else "r"}', x, s, 1.045) for i, x in enumerate((RHX, *AX)) for s in (1, -1)]
bpy.data.objects.remove(RV); bpy.data.objects.remove(RH)

# ---------------------------------------------------------------- Container (Ursprung: Mitte Boden; steht auf z=0)
def welle(l, n, t, stufe=.020):
    """Trapezblech-Profil: Liste (s, tiefe) entlang der Länge l."""
    p = []; w = l/n
    for i in range(n): a = i*w; p += [(a, 0), (a+w*.32, 0), (a+w*.45, stufe), (a+w*.82, stufe), (a+w*.95, 0)]
    return p+[(l, 0)]
C = []; hl, hw = CL/2, CW/2; r = .09
def wand(seite):
    p = welle(CL-2*r-.02, 22, 0); z0, z1 = .16, CH-.13; bm = bmesh.new(); y = seite*(hw-.012); a = []; b = []; a2 = []; b2 = []
    for s, d in p:
        x = -hl+r+.01+s; yy = y-seite*d; yi = y-seite*(d+.012); a.append(bm.verts.new((x, yy, z0))); b.append(bm.verts.new((x, yy, z1))); a2.append(bm.verts.new((x, yi, z0))); b2.append(bm.verts.new((x, yi, z1)))
    aus, inn = [], []
    for i in range(len(p)-1):
        f1 = (a[i], a[i+1], b[i+1], b[i]); f2 = (a2[i], b2[i], b2[i+1], a2[i+1])
        aus.append(bm.faces.new(f1 if seite < 0 else f1[::-1])); inn.append(bm.faces.new(f2 if seite < 0 else f2[::-1])); inn[-1].material_index = 1
    uv = bm.loops.layers.uv.new('UVMap')
    for f in aus+inn:
        for l in f.loops: u = (l.vert.co.x+hl)/CL; l[uv].uv = (u if seite < 0 else 1-u, l.vert.co.z/CH)
    me = bpy.data.meshes.new('wand'); bm.to_mesh(me); bm.free(); me.materials.append(M['seite']); me.materials.append(M['innen'])
    o = bpy.data.objects.new('wand', me); SC.collection.objects.link(o); me.shade_flat(); return o
C += [wand(1), wand(-1)]
for x in (-1, 1):
    for y in (-1, 1): C.append(kiste(*sorted((x*hl, x*(hl-r))), *sorted((y*hw, y*(hw-r))), .10, CH-.10, 'cont', .008))
for y in (-1, 1): C.append(kiste(-hl, hl, *sorted((y*hw, y*(hw-.075))), 0, .16, 'cont', .008)); C.append(kiste(-hl, hl, *sorted((y*hw, y*(hw-.075))), CH-.13, CH, 'cont', .008))
for x in (-1, 1): C.append(kiste(*sorted((x*hl, x*(hl-.09))), -hw, hw, 0, .16, 'cont', .008)); C.append(kiste(*sorted((x*hl, x*(hl-.09))), -hw, hw, CH-.13, CH, 'cont', .008))
C.append(kiste(-hl+.05, hl-.05, -hw+.05, hw-.05, .12, .17, 'boden', 0)); C.append(kiste(-hl+.05, hl-.05, -hw+.05, hw-.05, CH-.055, CH-.03, 'innen', 0)); C.append(kiste(-hl+.05, hl-.05, -hw+.05, hw-.05, CH-.03, CH-.015, 'cont', 0))
for x in (-1, 1):
    for y in (-1, 1):
        for z in (0, CH-.118):
            e = kiste(*sorted((x*(hl+.006), x*(hl-.17))), *sorted((y*(hw+.006), y*(hw-.155))), z-.004 if z == 0 else z, z+.118+(.006 if z else 0), 'cont', .012); C.append(e); C.append(zyl((x*(hl+.007), y*(hw-.078), z+.06), (x*(hl-.04), y*(hw-.078), z+.06), .032, 'schwarz', 16)); C.append(zyl((x*(hl-.085), y*(hw+.007), z+.06), (x*(hl-.085), y*(hw-.04), z+.06), .032, 'schwarz', 16))
cont = fuege(C, 'container')
# Buchstabe I (Stahlträger mit gerundeten Übergängen), 1.60 m hoch, in zwei Hälften für die Türflügel
IH, IB, IS, IF, IRR = 1.62, 1.08, .37, .34, .10
def i_form():
    h, b, s, f, r = IH/2, IB/2, IS/2, IF, IRR; p = []
    def ecke(cx, cy, a0, a1, n=6): return [(cx+r*cos(a0+(a1-a0)*k/n), cy+r*sin(a0+(a1-a0)*k/n)) for k in range(n+1)]
    rechts = [(0, -h), (b, -h), (b, -h+f)]+ecke(s+r, -h+f+r, -pi/2, -pi)+ecke(s+r, h-f-r, pi, pi/2)+[(b, h-f), (b, h), (0, h)]; return rechts
def tuer(name, ende, s):
    """ende: +1 vorn, -1 hinten; s: Flügel links/rechts. Ursprung am Scharnier."""
    D = []; x = ende*(hl-.035); y0, y1 = (.004, hw-.075) if s > 0 else (-hw+.075, -.004); z0, z1 = .165, CH-.135
    D.append(kiste(x-.022, x+.022, y0, y1, z0, z1, 'cont', .006))
    for k in range(1, 5): z = z0+(z1-z0)*k/5; D.append(kiste(*sorted((x+ende*.022, x+ende*.034)), y0+.09, y1-.07, z-.012, z+.012, 'cont', .004))
    for a, b in ((y0, y0+.05), (y1-.05, y1)): D.append(kiste(*sorted((x+ende*.020, x+ende*.042)), a, b, z0, z1, 'cont', .005))
    for a, b in ((z0, z0+.06), (z1-.06, z1)): D.append(kiste(*sorted((x+ende*.020, x+ende*.042)), y0, y1, a, b, 'cont', .005))
    zc = CH/2+.02; pts = [(s*(u+.010), v+zc) for u, v in i_form()]; pts = pts if s > 0 else pts[::-1]
    D.append(prisma(pts, 'yz', *sorted((x+ende*.020, x+ende*.075)), 'orange', .010, 2))
    for yy in (.70, 1.02):                              # Verriegelungsstangen
        D.append(zyl((x+ende*.062, s*yy, .07 if False else z0-.05), (x+ende*.062, s*yy, z1+.05), .016, 'grau', 12))
        for z in (z0+.12, CH/2, z1-.12): D.append(kiste(*sorted((x+ende*.03, x+ende*.085)), *sorted((s*(yy-.045), s*(yy+.045))), z-.03, z+.03, 'grau', .006))
        D.append(kiste(*sorted((x+ende*.075, x+ende*.095)), *sorted((s*(yy-.33), s*(yy+.02))), 1.0+(.0 if yy < .9 else .12), 1.035+(.0 if yy < .9 else .12), 'grau', .008))
    for z in (z0+.2, z0+.85, z1-.85, z1-.2): D.append(kiste(*sorted((x+ende*.01, x+ende*.055)), *sorted((s*(hw-.16), s*(hw-.03))), z-.05, z+.05, 'cont', .008))
    o = fuege(D, name); g = Vector((ende*(hl-.02), s*(hw-.045), 0)); o.data.transform(Matrix.Translation(-g)); o.location = g; return o
tueren = [tuer('tuer_vl', 1, 1), tuer('tuer_vr', 1, -1), tuer('tuer_hl', -1, 1), tuer('tuer_hr', -1, -1)]

# ---------------------------------------------------------------- Haken mit Flasche (Ursprung: Hakenmaul; Ketten 1.9 m bis zu den Containerecken)
H = []
for y in (-.13, .13): H.append(prisma(rund([(-.30, .62), (.30, .62), (.36, 1.02), (.24, 1.52), (-.24, 1.52), (-.36, 1.02)], .12), 'xz', y-.03, y+.03, 'kran', .012))
for y in (-.055, .055): H.append(dreh([(.0, y-.035), (.27, y-.035), (.27, y-.03), (.235, y), (.27, y+.03), (.27, y+.035), (.0, y+.035)], 'grau', n=48)); H[-1].data.transform(Matrix.Translation((0, 0, 1.14)))
H.append(zyl((0, -.20, 1.14), (0, .20, 1.14), .06, 'grau', 24, .008)); H.append(kiste(-.22, .22, -.12, .12, .52, .66, 'grau', .03)); 
for s in (-1, 1): H.append(prisma([(-.33, .82), (.33, .82), (.345, .90), (-.345, .90)], 'xz', *sorted((s*.158, s*.163)), 'schwarz'))
H.append(zyl((0, 0, .30), (0, 0, .56), .07, 'grau', 28, .01)); H.append(zyl((0, 0, .40), (0, 0, .48), .12, 'grau', 28, .02))
hk = [(0, 0, .34), (0, 0, .24)]+[(-.02+.185*cos(t)*1.0, 0, 0+.185*sin(t)) for t in np.linspace(rad(82), rad(-205), 34)]; hk = [(-x, y, z) for x, y, z in hk]
H.append(rohr(hk, lambda t: .062+.026*sin(pi*min(1, t*1.15))-.052*max(0, t-.72)/.28, 'schwarz', 20))
for dx in (-.21, .21):
    for y in (-.055, .055): H.append(zyl((dx, y, 1.14), (dx, y, 14.), .013, 'seil', 8))
haken = fuege(H, 'haken')
K = []
for x in (-1, 1):
    for y in (-1, 1): K.append(zyl((0, 0, -.17), (x*(hl-.09), y*(hw-.08), -2.05), .017, 'seil', 8))
K.append(zyl((0, -.09, -.16), (0, .09, -.16), .03, 'grau', 12)); kette = fuege(K, 'kette')

# ---------------------------------------------------------------- Turmdrehkran (Ursprung: Mastfuß, Ausleger in +x)
G = []; bmK = bmesh.new()
def stab(p, q, d):
    p, q = Vector(p), Vector(q); m4 = Matrix.Translation((p+q)/2) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((d, d, (q-p).length, 1)); bmesh.ops.create_cube(bmK, size=1, matrix=m4)
MB, MH, FELD = .85, 30.0, 1.5
for x in (-1, 1):
    for y in (-1, 1): stab((x*MB, y*MB, 0), (x*MB, y*MB, MH), .15)
n = int(MH/FELD)
for i in range(n):
    z = i*FELD; k = 1 if i % 2 else -1
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
        p, q = (a, b) if k > 0 else (b, a); stab((p[0]*MB, p[1]*MB, z), (q[0]*MB, q[1]*MB, z+FELD), .075); stab((a[0]*MB, a[1]*MB, z), (b[0]*MB, b[1]*MB, z), .085 if i % 4 else .15)
def ausleger(x0, x1, zu, zo, b, feld):
    nn = int(abs(x1-x0)/feld); dx = (x1-x0)/nn
    for y in (-b, b): stab((x0, y, zu), (x1, y, zu), .12)
    stab((x0, 0, zo), (x1, 0, zo), .13)
    for i in range(nn):
        a = x0+i*dx; c = a+dx/2; e = a+dx
        for y in (-b, b): stab((a, y, zu), (c, 0, zo), .06); stab((c, 0, zo), (e, y, zu), .06)
        stab((a, -b, zu), (a, b, zu), .06); stab((a, -b, zu), (e, b, zu), .05)
ZJ = MH+1.9; ausleger(.9, 34., ZJ, ZJ+1.25, .62, 1.7); ausleger(-.9, -11., ZJ, ZJ+.75, .62, 1.7)
for x in (-1, 1):
    for y in (-1, 1): stab((x*.7, y*.7, MH+1.2), (0, y*.12, MH+8.2), .12)
for z in (3.2, 4.6, 6.0): 
    f = 1-(z-1.2)/7.; 
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): stab((a[0]*.7*f, a[1]*.7*f, MH+z), (b[0]*.7*f, b[1]*.7*f, MH+z), .07)
G.append(neu('gitter', bmK, 'kran', 20))
G.append(zyl((0, 0, MH), (0, 0, MH+.5), 1.25, 'grau', 48, .04)); G.append(kiste(-1.05, 1.05, -1.05, 1.05, MH+.5, MH+1.5, 'kran', .05)); 
G.append(kiste(.95, 2.35, -1.95, -.70, MH-.2, MH+1.75, 'schild', .08, 3)); G.append(kiste(1.02, 2.37, -1.97, -.68, MH+.72, MH+1.55, 'glas', .06, 3)); G.append(kiste(1.4, 2.375, -1.86, -.8, MH+.05, MH+.75, 'glas', .06, 3))
for i in range(4): G.append(kiste(-10.9+i*.62, -10.36+i*.62, -.85, .85, ZJ-2.1, ZJ+.25, 'beton', .05))
G.append(kiste(-7.6, -5.8, -.55, .55, ZJ+.05, ZJ+1.0, 'grau', .05)); G.append(kiste(8.6, 9.6, -.7, .7, ZJ-.35, ZJ-.12, 'grau', .04))
for x in (13., 26.): G.append(zyl((0, 0, MH+8.2), (x, 0, ZJ+1.25), .035, 'seil', 8))
G.append(zyl((0, 0, MH+8.2), (-9.6, 0, ZJ+.75), .035, 'seil', 8)); kran = fuege(G, 'kran')

# ---------------------------------------------------------------- Logo-Buchstaben (stehen aufrecht, Blick nach -y; Mitte des Containers = Ursprung)
if len(sys.argv) > 2:
    F = bpy.data.fonts.load(sys.argv[2]); M['tinte'] = mat('tinte', (22, 25, 30), .0, .45)
    def wort(t, hoehe, name, weit=1., tief=.06):
        cu = bpy.data.curves.new(name, 'FONT'); cu.body = t; cu.font = F; cu.space_character = weit; cu.extrude = tief; cu.bevel_depth = .006; cu.resolution_u = 10; o = bpy.data.objects.new(name, cu); SC.collection.objects.link(o)
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); n = bpy.data.objects.new(name, me); SC.collection.objects.link(n); me.materials.clear(); me.materials.append(M['tinte'])
        c = np.array([v.co for v in me.vertices]); k = hoehe/(cap*(1.)); me.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-c[:, 0].min(), 0, 0))); me.transform(Matrix.Rotation(pi/2, 4, 'X')); fein(n, 30); return n, (c[:, 0].max()-c[:, 0].min())*k
    cap = 1.; o, _ = wort('H', 1., 'x'); cap = max(v.co.z for v in o.data.vertices); bpy.data.objects.remove(o)
    LH, LUECKE = 1.56, .30; a, wa = wort('KRAN', LH, 'kran_wort', 1.02); b, wb = wort('CH', LH, 'ch_wort', 1.02)
    a.data.transform(Matrix.Translation((-CW/2-LUECKE-wa, 0, -LH/2))); b.data.transform(Matrix.Translation((CW/2+LUECKE, 0, -LH/2))); links, rechts = -CW/2-LUECKE-wa, CW/2+LUECKE+wb
    t, w = wort('BAUUNTERNEHMUNG', .44, 'unterzeile', 1.35, .02); t.data.transform(Matrix.Translation((links, 0, -2.42)) @ Matrix.Scale((rechts-links)/w, 4, (1, 0, 0))); print('Wortbreite', links, rechts, 'Streckung', (rechts-links)/w)

for o in SC.objects:
    d = o.data; print(f'{o.name:14s} {len(d.polygons):7d} Flächen  {len(d.materials)} Mat.')
bpy.ops.wm.save_as_mainfile(filepath=OUT+'modell.blend')
