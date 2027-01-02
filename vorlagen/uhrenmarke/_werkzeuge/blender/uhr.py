"""Uhr der Vorlage „Uhrenmarke“: eigenes 3D-Modell, komplett aus Code (1 Einheit = 1 mm, Zifferblatt zeigt nach +Z, 12 Uhr nach +Y).

  python uhr.py --blick vorne --blatt petrol --out uhr.png --breite 1600 --hoehe 2000 --samples 128

Braucht ein Python mit Blender als Modul:  pip install bpy numpy pillow shapely
Blicke: vorne, schraeg, seite, nah, oben      Blätter: petrol, champagner, anthrazit
--weit legt das Band um ein breites Handgelenk (Ansicht oben für den Größen-Check)
"""
import argparse, math, os, sys
import bpy, bmesh
from mathutils import Vector, Matrix
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
STAHL = (0.63, 0.62, 0.605)
BLATT = {                       # Mitte, Rand (linear)
    'petrol':     ((0.010, 0.150, 0.180), (0.002, 0.032, 0.046)),
    'champagner': ((0.800, 0.560, 0.330), (0.520, 0.320, 0.160)),
    'anthrazit':  ((0.100, 0.100, 0.105), (0.018, 0.018, 0.020)),
}
Z_BLATT = 1.7
BAND_BOGEN = 15.0                # Radius des ersten Bogens im Band; mit --weit 37 (Handgelenk bis 78 mm)


# ---------- Netz-Helfer ----------
def add(name, bm, mats, smooth=28, weighted=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for m in (mats if isinstance(mats, (list, tuple)) else [mats]):
        me.materials.append(m)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(smooth))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if weighted:
        ob.modifiers.new('Normalen', 'WEIGHTED_NORMAL').keep_sharp = True
    return ob


def drehteil(name, profil, mats, seg=256, faces=None, close=False, rf=None):
    """Profil [(r, z, Material des Abschnitts danach)] um Z drehen. rf(winkel, i) verändert den Radius (Rändelung)."""
    bm = bmesh.new()
    rings = []
    for i, p in enumerate(profil):
        r, z = p[0], p[1]
        if r < 1e-6:
            rings.append([bm.verts.new((0, 0, z))] * seg)
        else:
            rings.append([bm.verts.new(((rf(2 * math.pi * k / seg, i) if rf else 1) * r * math.cos(2 * math.pi * k / seg),
                                        (rf(2 * math.pi * k / seg, i) if rf else 1) * r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
    n = len(profil)
    for i in range(n if close else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        mi = profil[i][2] if len(profil[i]) > 2 else 0
        for k in range(seg):
            vs = []
            for v in (a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]):
                if v not in vs:
                    vs.append(v)
            if len(vs) > 2:
                bm.faces.new(vs).material_index = mi
    return add(name, bm, mats)


def platte(poly, z0, z1, fase_oben=0.0, fase_unten=0.0, seg=1, mat_fase=1):
    """2D-Umriss (shapely) zu einem Körper mit Fasen hochziehen."""
    bm = bmesh.new()
    pts = list(poly.exterior.coords)[:-1]
    unten = [bm.verts.new((x, y, z0)) for x, y in pts]
    oben = [bm.verts.new((x, y, z1)) for x, y in pts]
    fu, fo = bm.faces.new(unten), bm.faces.new(oben)
    m = len(pts)
    for i in range(m):
        bm.faces.new((unten[i], unten[(i + 1) % m], oben[(i + 1) % m], oben[i]))
    if fase_oben:
        bmesh.ops.bevel(bm, geom=list(fo.edges), offset=fase_oben, segments=seg, profile=0.5, affect='EDGES', material=mat_fase)
    if fase_unten:
        ed = [e for e in bm.edges if all(abs(v.co.z - z0) < 1e-6 for v in e.verts)]
        bmesh.ops.bevel(bm, geom=ed, offset=fase_unten, segments=1, profile=0.5, affect='EDGES', material=mat_fase)
    return bm


def quader(bm, cx, cy, z0, z1, w, l, fase=0.1, seg=2, mat=0, mat_fase=None, rot=0.0, drehpunkt=(0, 0)):
    """Quader (w quer, l längs) mit gebrochenen Kanten, um Z um den Drehpunkt gedreht."""
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1)
    for v in tmp.verts:
        v.co = (cx + v.co.x * w, cy + v.co.y * l, (z0 + z1) / 2 + v.co.z * (z1 - z0))
    for f in tmp.faces:
        f.material_index = mat
    if fase:
        bmesh.ops.bevel(tmp, geom=list(tmp.edges), offset=fase, segments=seg, profile=0.6, affect='EDGES', material=mat if mat_fase is None else mat_fase)
    M = Matrix.Translation((*drehpunkt, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Translation((-drehpunkt[0], -drehpunkt[1], 0))
    tmp.transform(M)
    me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free()
    bm.from_mesh(me); bpy.data.meshes.remove(me)


# ---------- Materialien ----------
def principled(name, farbe=STAHL, metall=1.0, rau=0.2, **kw):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1)
    b.inputs['Metallic'].default_value = metall
    b.inputs['Roughness'].default_value = rau
    for k, v in kw.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m


def gebuerstet(name, achse='Y', farbe=STAHL, rau=0.30, staerke=0.05, dichte=9.0):
    """Metall mit feinem Strichschliff entlang einer Achse (Objektkoordinaten)."""
    m = principled(name, farbe, 1.0, rau)
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo')
    ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'
    sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 37.0
    cx = N.new('ShaderNodeCombineXYZ')
    for i in range(3): L.new(oi.outputs['Random'], cx.inputs[i])
    L.new(cx.outputs[0], sc.inputs[0]); L.new(tc.outputs['Object'], ad.inputs[0]); L.new(sc.outputs[0], ad.inputs[1])
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = {'X': (0.12, dichte, dichte), 'Y': (dichte, 0.12, dichte), 'Z': (dichte, dichte, 0.12)}[achse]
    L.new(ad.outputs[0], mp.inputs[0])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.0; no.inputs['Detail'].default_value = 5.0; no.inputs['Roughness'].default_value = 0.7
    L.new(mp.outputs[0], no.inputs['Vector'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1.0; bu.inputs['Distance'].default_value = staerke * 0.1
    L.new(no.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rau - 0.09; mr.inputs['To Max'].default_value = rau + 0.09
    L.new(no.outputs[0], mr.inputs['Value']); L.new(mr.outputs[0], b.inputs['Roughness'])
    return m


def sonnenschliff(name, mitte, rand, r=17.4, rau=0.30, aniso=0.86):
    """Zifferblatt mit Sonnenschliff: feine Strahlen aus der Mitte, das Licht steht als Fächer darauf."""
    m = principled(name, mitte, 1.0, rau)
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    tg = N.new('ShaderNodeTangent'); tg.direction_type = 'RADIAL'; tg.axis = 'Z'
    b.inputs['Anisotropic'].default_value = aniso
    L.new(tg.outputs[0], b.inputs['Tangent'])
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(sp.outputs[1], at.inputs[0]); L.new(sp.outputs[0], at.inputs[1])
    no = N.new('ShaderNodeTexNoise'); no.noise_dimensions = '1D'; no.inputs['Scale'].default_value = 95.0; no.inputs['Detail'].default_value = 4.0
    L.new(at.outputs[0], no.inputs['W'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rau - 0.07; mr.inputs['To Max'].default_value = rau + 0.07
    L.new(no.outputs[0], mr.inputs['Value']); L.new(mr.outputs[0], b.inputs['Roughness'])
    le = N.new('ShaderNodeVectorMath'); le.operation = 'LENGTH'; L.new(tc.outputs['Object'], le.inputs[0])
    dv = N.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = r; L.new(le.outputs['Value'], dv.inputs[0])
    ra = N.new('ShaderNodeValToRGB'); L.new(dv.outputs[0], ra.inputs[0])
    e = ra.color_ramp.elements
    e[0].position, e[0].color = 0.25, (*mitte, 1)
    e[1].position, e[1].color = 1.0, (*rand, 1)
    L.new(ra.outputs[0], b.inputs['Base Color'])
    return m


def saphir(name):
    """Entspiegeltes Glas: durchsichtig, nur ein Hauch Spiegelung (kein dunkles Blatt durch Lichtbrechung)."""
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    N.remove(N['Principled BSDF'])
    tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (0.985, 0.992, 0.995, 1)
    gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.0; gl.inputs['Color'].default_value = (0.8, 0.9, 1, 1)
    fr = N.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.45
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 0.45; L.new(fr.outputs[0], mu.inputs[0])
    mi = N.new('ShaderNodeMath'); mi.operation = 'MINIMUM'; mi.inputs[1].default_value = 0.055; L.new(mu.outputs[0], mi.inputs[0])
    mx = N.new('ShaderNodeMixShader'); L.new(mi.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['Material Output'].inputs['Surface'])
    return m


# ---------- Bauteile ----------
def neigung(y, a=15.0, k=0.042):
    return -k * max(0.0, abs(y) - a) ** 2


def biegen(bm, z0, z1, schritt=0.4, unten=0.45):
    """Hörner nach unten biegen: in Streifen schneiden, dann Punkte nach |y| absenken."""
    bmesh.ops.triangulate(bm, faces=bm.faces)          # Dreiecke lassen sich ohne Risse schneiden
    y = 15.0
    while y < 27:
        for s in (1, -1):
            bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=(0, s * y, 0), plane_no=(0, 1, 0))
        y += schritt
    for v in bm.verts:
        t = max(0.0, min(1.0, (v.co.z - z0) / (z1 - z0)))
        v.co.z += neigung(v.co.y) * (unten + (1 - unten) * t)


def bezier(p0, p1, p2, n=14):
    return [((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]


def mantel(linie, r_innen, z0, z1, fase_oben, fase_unten):
    """Gehäusering: Außenlinie mit Fasen, innen ein rundes Loch für Werk und Zifferblatt."""
    n = round(linie.length / 0.3)
    p = [Vector(linie.interpolate(i / n, normalized=True).coords[0]) for i in range(n)]
    if not linie.is_ccw: p.reverse()
    nor = []
    for i in range(n):
        d = (p[(i + 1) % n] - p[i - 1]).normalized(); nor.append(Vector((d.y, -d.x)))
    bm = bmesh.new()
    ring = lambda ein, z: [bm.verts.new((*(q - m * ein), z)) for q, m in zip(p, nor)]
    a = [ring(fase_unten, z0), ring(0, z0 + fase_unten), ring(0, z1 - fase_oben), ring(fase_oben, z1)]
    for k in range(3):
        for i in range(n):
            bm.faces.new((a[k][i], a[k][(i + 1) % n], a[k + 1][(i + 1) % n], a[k + 1][i])).material_index = (1, 0, 1)[k]
    for z, rand in ((z1, a[3]), (z0, a[0])):
        kreis = [bm.verts.new((r_innen * math.cos(2 * math.pi * i / 256), r_innen * math.sin(2 * math.pi * i / 256), z)) for i in range(256)]
        kanten = [bm.edges.new((kreis[i], kreis[(i + 1) % 256])) for i in range(256)] + [bm.edges.get((rand[i], rand[(i + 1) % n])) for i in range(n)]
        bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=kanten, normal=(0, 0, 1))
    return bm


def gehaeuse(M):
    teile = [Point(0, 0).buffer(20.0, 96)]
    horn = Polygon([(10.25, 4), (10.25, 24.3)] + bezier((13.4, 24.3), (17.4, 17.2), (19.75, 3.2)))
    for sx in (1, -1):
        for sy in (1, -1):
            teile.append(Polygon([(sx * x, sy * y) for x, y in horn.exterior.coords]))
    um = unary_union(teile)
    um = um.buffer(0.45, 12).buffer(-1.85, 12).buffer(1.4, 12)     # Spitzen runder als die Fase (0,75), sonst kreuzt sie sich
    bm = mantel(um.exterior, 18.3, -3.7, 2.5, 0.75, 0.6)
    biegen(bm, -3.7, 2.5)
    add('Gehaeuse', bm, [M['schliff'], M['politur']], smooth=20)
    drehteil('Luenette', [(19.35, 2.3, 1), (19.55, 2.9, 1), (19.30, 3.35, 1), (18.35, 4.30, 0), (17.95, 4.38, 1),
                          (17.62, 4.22, 1), (17.55, 3.6, 1), (17.55, 1.4, 1)], [M['luenette'], M['politur']])
    drehteil('Rehaut', [(17.56, 3.55, 0), (17.05, 1.72, 0), (17.05, 1.3, 0)], [M['rehaut']])
    drehteil('Boden', [(0, -4.9, 0), (15.4, -4.9, 1), (16.2, -4.7, 0), (18.2, -3.9, 0), (18.3, -3.4, 0)], [M['schliff'], M['politur']])
    # Krone
    seg, zaehne = 288, 32
    def rf(a, i):
        return 1.0 if i in (0, 1, 2, 7, 8, 9, 10) else 1.0 - 0.055 * (0.5 + 0.5 * math.cos(a * zaehne)) ** 1.6
    k = drehteil('Krone', [(1.7, 0, 0), (1.7, 1.0, 0), (2.75, 1.0, 0), (3.15, 1.25, 0), (3.15, 1.35, 0), (3.15, 3.7, 0), (3.10, 3.85, 0),
                           (2.8, 4.15, 0), (2.45, 4.25, 0), (2.35, 4.12, 1), (0, 4.12, 1)], [M['politur'], M['schliff']], seg=seg, rf=rf)
    k.matrix_world = Matrix.Translation((19.35, 0, -0.55)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    z = zeichen('Kronenzeichen', 2.6, 0.12, M['politur'])
    z.matrix_world = k.matrix_world @ Matrix.Translation((0, 0, 4.12)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')


def strich(bm, p0, p1, w0, w1, h):
    d = Vector((p1[0] - p0[0], p1[1] - p0[1])); n = Vector((-d.y, d.x)).normalized()
    q = [(p0[0] + n.x * w0 / 2, p0[1] + n.y * w0 / 2), (p0[0] - n.x * w0 / 2, p0[1] - n.y * w0 / 2),
         (p1[0] - n.x * w1 / 2, p1[1] - n.y * w1 / 2), (p1[0] + n.x * w1 / 2, p1[1] + n.y * w1 / 2)]
    a = [bm.verts.new((x, y, 0)) for x, y in q]; b = [bm.verts.new((x, y, h)) for x, y in q]
    bm.faces.new(a); bm.faces.new(b)
    for i in range(4):
        bm.faces.new((a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]))


def zeichen(name, s, h, mat):
    """Berg-Zeichen von Bergmann AI (gleiche Form wie auf den Flakons der Parfum-Vorlage)."""
    bm = bmesh.new(); P = lambda x, y: (x * s, y * s)
    strich(bm, P(-0.54, -0.5), P(0.008, 0.507), 0.11 * s, 0.03 * s, h)
    strich(bm, P(-0.008, 0.507), P(0.57, -0.5), 0.03 * s, 0.145 * s, h * 1.02)
    strich(bm, P(-0.43, -0.335), P(-0.02, -0.105), 0.095 * s, 0.04 * s, h * 0.98)
    strich(bm, P(-0.02, -0.105), P(0.24, -0.235), 0.04 * s, 0.008 * s, h * 0.96)
    return add(name, bm, mat, weighted=False)


def schrift(name, text, breite, y, z, mat, abstand=1.12, hoehe=0.05):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = text
    cu.font = bpy.data.fonts.load(os.path.join(HERE, 'Cinzel-500.ttf'), check_existing=True)
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = abstand
    cu.resolution_u = 8; cu.extrude = 0.02
    ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    f = breite / ob.dimensions.x
    ob.scale = (f, f, hoehe / 0.04); ob.location = (0, y, z); cu.materials.append(mat)
    return ob


def blatt(M):
    drehteil('Zifferblatt', [(0, Z_BLATT, 0), (17.3, Z_BLATT, 1), (17.3, Z_BLATT - 0.4, 1), (0, Z_BLATT - 0.4, 1)], [M['blatt'], M['messing']], seg=360)
    bm = bmesh.new()                                    # Minuterie
    for i in range(60):
        w, r0, r1 = (0.17, 16.05, 16.95) if i % 5 == 0 else (0.075, 16.35, 16.95)
        quader(bm, 0, (r0 + r1) / 2, Z_BLATT, Z_BLATT + 0.015, w, r1 - r0, fase=0, rot=-i * math.pi / 30)
    add('Minuterie', bm, M['druck'], weighted=False)
    bm, bl = bmesh.new(), bmesh.new()                   # Indizes mit Leuchtmasse
    for h in range(12):
        for dx in ((-0.78, 0.78) if h == 0 else (0,)):
            w, l = (1.05, 4.3) if h == 0 else (1.12, 3.9) if h % 3 == 0 else (1.0, 3.7)
            c = 15.55 - l / 2
            quader(bm, dx, c, Z_BLATT, Z_BLATT + 0.55, w, l, fase=0.2, seg=1, mat=0, mat_fase=1, rot=-h * math.pi / 6)
            quader(bl, dx, c, Z_BLATT + 0.3, Z_BLATT + 0.575, w * 0.46, l - 0.75, fase=0.03, seg=1, rot=-h * math.pi / 6)
    add('Indizes', bm, [M['politur'], M['politur']], weighted=False)
    add('Leuchtmasse', bl, M['leucht'], weighted=False)
    z = zeichen('Zeichen', 2.3, 0.10, M['druck']); z.location = (0, 8.8, Z_BLATT)
    schrift('Schriftzug', 'BERGMANN AI', 9.0, 6.35, Z_BLATT + 0.02, M['druck'])


def zeiger(M, std=10, minute=9, sek=36):
    def balken(name, l, w0, w1, z, hinten, winkel, leucht_ab):
        """Zeiger mit Mittelgrat: zwei polierte Facetten, darauf ein Streifen Leuchtmasse."""
        bm = bmesh.new(); h = 0.30
        quer = [(-hinten, w0 * 0.8), (0, w0), (l * 0.86, w1), (l, 0.05)]
        li = [bm.verts.new((-w / 2, y, z)) for y, w in quer]; re = [bm.verts.new((w / 2, y, z)) for y, w in quer]
        gr = [bm.verts.new((0, y, z + h)) for y, w in quer]
        for i in range(3):
            bm.faces.new((li[i], li[i + 1], gr[i + 1], gr[i])); bm.faces.new((gr[i], gr[i + 1], re[i + 1], re[i])); bm.faces.new((re[i], re[i + 1], li[i + 1], li[i]))
        bm.faces.new((li[0], gr[0], re[0]))
        ob = add(name, bm, M['politur'], smooth=5, weighted=False); ob.rotation_euler.z = -winkel
        b2 = bmesh.new(); w = min(w0, w1) * 0.42
        quader(b2, 0, (leucht_ab + l * 0.84) / 2, z + 0.12, z + h + 0.03, w, l * 0.84 - leucht_ab, fase=0.03, seg=1)
        o2 = add(name + 'Leucht', b2, M['leucht'], weighted=False); o2.rotation_euler.z = -winkel
    tau = 2 * math.pi
    balken('Stundenzeiger', 9.6, 1.25, 1.45, Z_BLATT + 0.70, 2.0, tau * ((std % 12) + minute / 60) / 12, 3.0)
    balken('Minutenzeiger', 14.6, 1.05, 1.2, Z_BLATT + 1.12, 2.2, tau * (minute + sek / 60) / 60, 3.4)
    bm = bmesh.new(); z = Z_BLATT + 1.55
    strich(bm, (0, -2.85), (0, 16.3), 0.32, 0.14, 0.13)
    quader(bm, 0, -4.2, -0.01, 0.15, 0.74, 2.8, fase=0.04, seg=1)
    s = add('Sekundenzeiger', bm, M['orange'], weighted=False); s.location.z = z; s.rotation_euler.z = -tau * sek / 60
    drehteil('Nabe', [(0, z + 0.30, 0), (0.62, z + 0.30, 0), (0.78, z + 0.2, 0), (0.78, z - 0.02, 0)], [M['orange']], seg=64)
    drehteil('Rohr', [(1.15, Z_BLATT + 1.42, 0), (1.15, Z_BLATT, 0)], [M['politur']], seg=64)


def glas(M):
    p = [(0, 5.05)] + [(17.0 * i / 12, 5.05 - 0.45 * (i / 12) ** 2) for i in range(1, 13)] + [(17.5, 4.3), (17.5, 3.4), (0, 3.4)]
    drehteil('Glas', p, [M['glas']])


def bandweg(s, y0=24.0, phi0=math.radians(-36), r1=None):
    """Mittellinie des Bands ab dem Horn: erst enger Bogen über das Handgelenk, dann weiter Bogen bis zur Schließe."""
    r1 = r1 or BAND_BOGEN
    r2 = y0 + r1 * (math.sin(phi0) + 1)
    l1 = r1 * (phi0 + math.pi / 2)
    y, z = y0, 2.1 + neigung(y0) - 1.35
    if s <= l1:
        p = phi0 - s / r1
        return y + r1 * (math.sin(phi0) - math.sin(p)), z - r1 * (math.cos(p) * -1 + math.cos(phi0)) * -1 * -1, p
    y1, z1 = y + r1 * (math.sin(phi0) + 1), z - r1 * math.cos(phi0)
    p = -math.pi / 2 - (s - l1) / r2
    return y1 + r2 * (-1 - math.sin(p)), z1 + r2 * math.cos(p), p


def band(M, teilung=5.35, reihen=12):
    dicke = 2.6
    def glied(name, w, l):
        bm = bmesh.new()
        quader(bm, 0, 0, -dicke / 2, dicke / 2, w, l, fase=0.38, seg=1, mat=0, mat_fase=1)
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > 0.3], offset=0.07, segments=2, profile=0.6, affect='EDGES', material=1)
        return add(name, bm, [M['bandschliff'], M['politur']], smooth=35)
    breite = lambda s: 20.0 - 4.2 * min(1.0, s / 46.0)
    for vz in (1, -1):
        for k in range(reihen):
            for versatz, teil in ((0.0, 'aussen'), (0.5, 'mitte')):
                s = (k + 0.5 + versatz) * teilung + 0.1
                y, z, p = bandweg(s)
                if s > 30 and y < (8.6 if teil == 'aussen' else 6.5): continue
                b = breite(s); wa, wm = b * 0.285, b * 0.415
                for x, w in (((-(b - wa) / 2), wa), ((b - wa) / 2, wa)) if teil == 'aussen' else ((0, wm),):
                    o = glied(f'Glied{vz}{k}{teil}{x:.0f}', w, teilung - 0.16)
                    # lokale +Y-Achse läuft entlang des Bands
                    M4 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(p, 4, 'X')
                    o.matrix_world = M4 if vz == 1 else Matrix.Rotation(math.pi, 4, 'Z') @ M4
    # Faltschließe: glatte Spange, die dem Bandweg folgt
    bm = bmesh.new(); ringe = []
    s0 = next(s / 20 for s in range(600, 2000) if bandweg(s / 20)[0] < 9.3)
    s1 = next(s / 20 for s in range(600, 2000) if bandweg(s / 20)[0] < 0.0)
    halb = [bandweg(s0 + (s1 - s0) * i / 14) for i in range(15)]
    weg = [(y, z, p) for y, z, p in halb] + [(-y, z, -math.pi - (p + math.pi)) for y, z, p in reversed(halb[:-1])]
    q = [(-8.05, -1.0), (-7.7, -1.35), (7.7, -1.35), (8.05, -1.0), (8.05, 1.0), (7.7, 1.35), (-7.7, 1.35), (-8.05, 1.0)]
    for y, z, p in weg:
        n = Vector((0, -math.sin(p), math.cos(p)))
        ringe.append([bm.verts.new(Vector((x, y, z)) + n * h) for x, h in q])
    for a, b2 in zip(ringe, ringe[1:]):
        for i in range(8): bm.faces.new((a[i], a[(i + 1) % 8], b2[(i + 1) % 8], b2[i])).material_index = 1 if i % 2 == 0 else 0
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    add('Schliesse', bm, [M['bandschliff'], M['politur']], smooth=20)
    # Anstoß zwischen den Hörnern, in drei Teilen wie das Band
    b = 20.0; wa, wm = b * 0.285, b * 0.415
    for sy in (1, -1):
        for nr, (x0, x1, ye) in enumerate(((-b / 2, -b / 2 + wa - 0.02, 23.95), (-wm / 2, wm / 2, 23.95 + teilung / 2), (b / 2 - wa + 0.02, b / 2, 23.95))):
            um = box(x0 + 0.04, 12, x1 - 0.04, ye).difference(Point(0, 0).buffer(19.75, 128))
            um = Polygon([(x, sy * y) for x, y in um.exterior.coords])
            bm = platte(um, -0.6, 2.15, fase_oben=0.32, fase_unten=0.2)
            biegen(bm, -0.6, 2.15, unten=1.0)
            add(f'Anstoss{sy}{nr}', bm, [M['bandschliff'], M['politur']], smooth=20)


def materialien(sorte):
    m, r = BLATT[sorte]
    return {
        'schliff': gebuerstet('Stahl gebürstet', 'Y'), 'bandschliff': gebuerstet('Stahl Band', 'Y', rau=0.27),
        'politur': principled('Stahl poliert', (0.70, 0.69, 0.675), 1.0, 0.07),
        'luenette': principled('Lünette', (0.70, 0.69, 0.675), 1.0, 0.09),
        'rehaut': principled('Rehaut', tuple(0.5 * c for c in r), 1.0, 0.32),
        'blatt': sonnenschliff('Zifferblatt', m, r), 'messing': principled('Messing', (0.70, 0.50, 0.24), 1.0, 0.3),
        'druck': principled('Druck', (0.86, 0.87, 0.86) if sorte != 'champagner' else (0.03, 0.028, 0.025), 0.0, 0.45),
        'leucht': principled('Leuchtmasse', (0.93, 0.96, 0.93), 0.0, 0.6, Emission_Color=(0.9, 1.0, 0.94, 1), Emission_Strength=0.16),
        'orange': principled('Orange', (0.86, 0.115, 0.012), 0.0, 0.28, Coat_Weight=0.6),
        'glas': saphir('Saphirglas'),
    }


# ---------- Studio ----------
def softbox(name, w, h, ort, ziel, kraft, farbe=(1, 1, 1), weich=0.35):
    """Leuchtfläche mit weichem Rand, für die Kamera unsichtbar."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    d = Vector(ziel) - Vector(ort)
    ob.location = ort; ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); ob.visible_camera = False
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.remove(N['Principled BSDF'])
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*farbe, 1)
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    vor = None
    for i in (0, 1):
        a = N.new('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = 0.5; L.new(sp.outputs[i], a.inputs[0])
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Max'].default_value = weich * 0.5; L.new(a.outputs[0], r.inputs['Value'])
        if vor is None: vor = r
        else:
            mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(vor.outputs[0], mu.inputs[0]); L.new(r.outputs[0], mu.inputs[1]); vor = mu
    k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = kraft; L.new(vor.outputs[0], k.inputs[0])
    L.new(k.outputs[0], em.inputs['Strength']); L.new(em.outputs[0], N['Material Output'].inputs['Surface'])
    me.materials.append(m)
    return ob


BLICKE = {      # Kamera-Ort, Ziel, Brennweite
    'vorne':   ((0, -30, 330), (1.6, 0, 0), 178),
    'schraeg': ((-165, -60, 262), (2, 0, -10), 150),
    'seite':   ((285, 40, 120), (0, 0, -18), 140),
    'nah':     ((-46, -58, 150), (1.5, 1.5, 1.5), 110),
    'oben':    ((0, 0, 420), (0, 0, 0), 180),
}


def blickmatrix(ort, ziel, oben=(0, 1, 0)):
    """Kamera am Ort, schaut aufs Ziel, 12 Uhr bleibt oben."""
    z = (Vector(ort) - Vector(ziel)).normalized(); x = Vector(oben).cross(z).normalized(); y = z.cross(x)
    m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = Vector(ort)
    return m


def studio(blick, breite, hoehe, samples):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('Studio'); sc.world = w
    if w.node_tree is None: w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); ra = N.new('ShaderNodeValToRGB')
    L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[1], ra.inputs[0]); L.new(ra.outputs[0], bg.inputs[0])
    ra.color_ramp.elements[0].color = (0.085, 0.087, 0.092, 1); ra.color_ramp.elements[1].color = (0.34, 0.345, 0.36, 1)
    softbox('Haupt', 230, 150, (-150, 200, 200), (0, 0, 0), 7.0, (1.0, 0.985, 0.96))
    softbox('Streif rechts', 60, 330, (270, 30, 120), (0, 0, 0), 7.5, (0.95, 0.975, 1.0))
    softbox('Streif links', 50, 300, (-290, -40, 60), (0, 0, 0), 6.0, (0.95, 0.975, 1.0))
    softbox('Decke', 420, 300, (-60, 190, 430), (0, 0, 0), 1.7, (1.0, 0.995, 0.985), weich=0.9)
    softbox('Fuss', 300, 110, (-40, -270, 130), (0, 0, 0), 4.2, (1.0, 0.97, 0.94))
    ort, ziel, f = BLICKE[blick]
    cam = bpy.data.cameras.new('Kamera'); co = bpy.data.objects.new('Kamera', cam); sc.collection.objects.link(co); sc.camera = co
    cam.lens = f; cam.sensor_fit = 'VERTICAL' if hoehe >= breite else 'HORIZONTAL'; cam.sensor_height = 36; cam.clip_end = 5000
    co.matrix_world = blickmatrix(ort, ziel)
    sc.render.engine = 'CYCLES'; c = sc.cycles
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.012
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 10; c.glossy_bounces = 6; c.transparent_max_bounces = 16
    c.sample_clamp_indirect = 8
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = breite, hoehe, 100
    sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.6


def bauen(sorte='petrol', uhrzeit=(10, 9, 36)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    M = materialien(sorte)
    gehaeuse(M); blatt(M); zeiger(M, *uhrzeit); glas(M); band(M)


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--blick', default='vorne', choices=BLICKE); a.add_argument('--blatt', default='petrol', choices=BLATT)
    a.add_argument('--out', default='uhr.png'); a.add_argument('--breite', type=int, default=1600); a.add_argument('--hoehe', type=int, default=2000)
    a.add_argument('--samples', type=int, default=128); a.add_argument('--blend'); a.add_argument('--weit', action='store_true')
    o = a.parse_args()
    if o.weit: BAND_BOGEN = 37.0
    bauen(o.blatt); studio(o.blick, o.breite, o.hoehe, o.samples)
    if o.blend: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(o.blend))
    bpy.context.scene.render.filepath = os.path.abspath(o.out)
    bpy.ops.render.render(write_still=True)
