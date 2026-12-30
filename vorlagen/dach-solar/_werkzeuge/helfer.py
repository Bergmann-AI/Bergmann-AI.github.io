"""Gemeinsame Helfer für alle Blender-Skripte dieser Vorlage (Blender als Python-Paket, bpy 5).
Maße in Metern. x = Osten, y = Norden, z = oben. Die Südseite des Daches liegt bei -y."""
import bpy, bmesh, sys, math, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from math import radians as rad, pi, sin, cos, tan

# ---------------------------------------------------------------- Maße des Hauses
TH = rad(52.); CT, ST, TT = cos(TH), sin(TH), tan(TH)      # Dachneigung 52° (wie der Breitengrad von Werther)
LX, WY, WAND = 10.4, 7.6, .36                              # Haus außen, Wandstärke
ZW = 3.45; ZR = ZW + WY/2*TT                               # Oberkante Sparren an der Außenwand und am First
YE = 4.25; SL = YE/CT                                      # Traufe (Abstand von der Mitte), Länge der Dachschräge
SPALTEN, REIHEN, DX, DS = 50, 20, .225, .345; DL = SPALTEN*DX   # Ziegel: Spalten, Reihen, Deckbreite, Lattenabstand, Dachlänge
SPARREN = 15; SA = (DL-.08)/(SPARREN-1)                    # Sparrenpaare und ihr Abstand
D_BAHN, D_KONTER, D_LATTE = .02, .06, .10                  # Oberkanten der Schichten, gemessen rechtwinklig zum Dach
S0 = -.03                                                  # Unterkante der ersten Ziegelreihe (ragt in die Rinne)

def dach(x, s, d=0., seite=1):
    """Punkt auf dem Dach: x am First entlang, s von der Traufe hinauf, d rechtwinklig nach außen. seite 1 = Süden, -1 = Norden"""
    return Vector((x*seite, -seite*(YE-s*CT+d*ST), ZR-YE*TT+s*ST+d*CT))
def dachmatrix(x, s, d=0., seite=1):
    """lokal x -> am First entlang, y -> die Schräge hinauf, z -> nach außen"""
    ex, es, n = Vector((seite, 0, 0)), Vector((0, seite*CT, ST)), Vector((0, -seite*ST, CT)); p = dach(x, s, d, seite)
    return Matrix(((ex.x, es.x, n.x, p.x), (ex.y, es.y, n.y, p.y), (ex.z, es.z, n.z, p.z), (0, 0, 0, 1)))

SC = None; M = {}
def neustart():
    global SC
    bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; M.clear()
def lin(c): return [((v/255)/12.92 if v/255 <= .04045 else ((v/255+.055)/1.055)**2.4) for v in c]
def mat(name, col, metal=0., rough=.5, coat=0., emit=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = emit
    M[name] = m; return m
def fein(ob, w=30):
    ob.data.shade_smooth(); ob.data.set_sharp_from_angle(angle=rad(w)); return ob
def neu(name, bm, m=None, glatt=30, bev=0, seg=2):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if m: me.materials.append(M[m])
    if bev: bevel(ob, bev, seg)
    return fein(ob, glatt)
def anwenden(ob):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); ob.modifiers.clear(); alt = ob.data; ob.data = me; bpy.data.meshes.remove(alt)
def bevel(ob, b, seg=2, w=40):
    d = ob.modifiers.new('b', 'BEVEL'); d.width = b; d.segments = seg; d.limit_method = 'ANGLE'; d.angle_limit = rad(w); anwenden(ob)
def boole(a, b, op='DIFFERENCE', weg=True):
    d = a.modifiers.new('o', 'BOOLEAN'); d.operation = op; d.solver = 'EXACT'; d.object = b; anwenden(a)
    if weg: bpy.data.objects.remove(b)
    return a
def kiste(x0, x1, y0, y1, z0, z1, m='zink', bev=.004, seg=2, name='kiste'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector(((x0+x1)/2+v.co.x*(x1-x0), (y0+y1)/2+v.co.y*(y1-y0), (z0+z1)/2+v.co.z*(z1-z0)))
    return neu(name, bm, m, 30, bev, seg)
def zyl(p, q, r, m='zink', n=24, bev=0, r2=None, name='zyl'):
    p, q = Vector(p), Vector(q); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=(q-p).length)
    bm.transform(Matrix.Translation((p+q)/2) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4()); return neu(name, bm, m, 40, bev)
def prisma(pts, ebene, a, b, m='zink', bev=0, seg=2, name='prisma', glatt=30):
    f = {'xz': lambda u, v, t: (u, t, v), 'yz': lambda u, v, t: (t, u, v), 'xy': lambda u, v, t: (u, v, t)}[ebene]
    bm = bmesh.new(); A = [bm.verts.new(f(u, v, a)) for u, v in pts]; B = [bm.verts.new(f(u, v, b)) for u, v in pts]; bm.faces.new(A); bm.faces.new(B[::-1]); n = len(pts)
    for i in range(n): bm.faces.new((A[i], B[i], B[(i+1) % n], A[(i+1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu(name, bm, m, glatt, bev, seg)
def rohr(pts, r, m='zink', n=16, name='rohr', zu=False, voll=True, w=50):
    """Rohr entlang der Punkte. voll=False: offenes Ende mit Wandstärke"""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; s = cu.splines.new('POLY'); s.points.add(len(pts)-1); cu.bevel_depth = 1; cu.bevel_resolution = max(1, n//4-1); cu.use_fill_caps = voll; s.use_cyclic_u = zu; cu.twist_mode = 'MINIMUM'
    for i, p in enumerate(pts): s.points[i].co = (*p[:3], 1); s.points[i].radius = r(i/(len(pts)-1)) if callable(r) else r
    ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bpy.data.objects.remove(ob)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(M[m]); return fein(o, w)
def fuege(obs, name):
    obs = [o for o in obs if len(o.data.polygons)]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; return o
def kopie(ob, mx=None, name=None):
    n = ob.copy(); n.data = ob.data.copy(); bpy.context.scene.collection.objects.link(n)
    if mx is not None: n.data.transform(mx)
    if name: n.name = n.data.name = name
    return n
def lege(ob, mx): ob.data.transform(mx); return ob
def bogen(m, r, a0, a1, n=12, ebene='xz'):
    """Punkte auf einem Kreisbogen (Grad)"""
    out = []
    for i in range(n+1):
        t = rad(a0+(a1-a0)*i/n); u, v = m[0]+r*cos(t), m[1]+r*sin(t); out.append((u, 0, v) if ebene == 'xz' else (0, u, v) if ebene == 'yz' else (u, v, 0))
    return out
def uv_meter(ob, achse=None, versatz=(0, 0), name='UVMap'):
    """UV in Metern. achse: Richtung der Maserung (sonst je Fläche: waagerecht/hoch)."""
    me = ob.data; uv = me.uv_layers.get(name) or me.uv_layers.new(name=name); ach = Vector(achse).normalized() if achse is not None else None
    for f in me.polygons:
        n = f.normal
        if ach is None:
            if abs(n.z) > .9: a, b = Vector((1, 0, 0)), Vector((0, 1, 0))
            else: a = Vector((-n.y, n.x, 0)).normalized(); b = Vector((0, 0, 1))
        else:
            a = ach; b = n.cross(a)
            if b.length < .3: a = Vector((0, 0, 1)) if abs(n.z) < .8 else Vector((0, 1, 0)); b = n.cross(a)                 # Stirnholz
            b.normalize()
        for li in f.loop_indices: p = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (p.dot(a)+versatz[0], p.dot(b)+versatz[1])
    return ob
def balken(l, b, h, m='holz', bev=.004, name='balken'):
    """Balken entlang x von 0 bis l, Breite b (y, mittig), Höhe h (z von -h bis 0)"""
    o = kiste(0, l, -b/2, b/2, -h, 0, m, bev, 1, name); return uv_meter(o, (1, 0, 0))
def geh(pfad): bpy.ops.wm.save_as_mainfile(filepath=pfad)
