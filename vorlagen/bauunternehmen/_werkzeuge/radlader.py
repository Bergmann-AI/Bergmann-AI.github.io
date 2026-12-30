"""Radlader für die Plakat-Szene (eigene Konstruktion).  python -I radlader.py <ordner> <logo.ttf> <aus.png> <breite> <samples>
Nutzt die Helfer aus modell.py. x = Fahrtrichtung, Seitenansicht von -y."""
import sys, os
HIER = os.path.dirname(os.path.abspath(__file__)); quelle = open(HIER+'/modell.py').read().split('# ---------------------------------------------------------------- Fahrerhaus')[0]; exec(quelle)
from mathutils import noise
TTF, ZIEL, BREIT, SM = sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
M['orange'] = mat('orange2', (255, 74, 0), .0, .40, .5); M['dreck'] = mat('dreck', (74, 58, 46), 0, .95); M['staub'] = mat('staub', (40, 39, 38), 0, .92); M['stahl'] = mat('stahl', (118, 118, 116), .8, .42); M['weiss'] = mat('weiss', (240, 240, 240), 0, .5)
P = []; R = .86; XH, XVO = -1.66, 1.66
def beid(f): return f(1)+f(-1)
def yy(s, a, b): return (min(s*a, s*b), max(s*a, s*b))
# Reifen mit groben Stollen
def rad_l(x, s, dreht=0.):
    b = .62; h = b/2; y0 = s*1.02; Q = []
    Q.append(dreh([(.44, -h+.05), (.50, -h+.01), (.66, -h-.025), (.76, -h+.01), (R-.075, -h+.07), (R-.06, 0), (R-.075, h-.07), (.76, h-.01), (.66, h+.025), (.50, h-.01), (.44, h-.05)], 'staub', n=96, w=32))
    n = 24
    for i in range(n):
        for k in (-1, 1):
            t0 = 2*pi*(i+(.5 if k > 0 else 0))/n+dreht; bm = bmesh.new(); V = []
            for (u, w, r0) in ((0, .02, 0), (1, .30, .04)):
                for dt in (-.055, .055):
                    for rr in (R-.10-r0, R-r0*.55): a = t0+dt+u*.17; V.append(bm.verts.new((rr*cos(a), k*w, rr*sin(a))))
            for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (1, 5, 7, 3), (0, 2, 6, 4)): bm.faces.new([V[j] for j in f])
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); Q.append(neu('stolle', bm, 'staub', 30, .012, 2))
    Q.append(dreh([(.45, h-.03), (.43, h-.05), (.40, h-.12), (.30, h-.14), (.27, h-.09), (.21, h-.08), (.20, h-.02), (.0, h-.01)], 'orange', n=72)); Q.append(dreh([(.455, h-.055), (.46, h-.02), (.43, h-.015), (.42, h-.06)], 'orange', n=72)); Q.append(dreh([(.0, h+.02), (.12, h+.02), (.14, h-.01), (.14, h-.06)], 'schwarz', n=40)); Q.append(dreh([(.0, -h+.05), (.45, -h+.05)], 'schwarz', n=40))
    for i in range(12): a = 2*pi*i/12; Q.append(zyl((.345*cos(a), h-.15, .345*sin(a)), (.345*cos(a), h-.105, .345*sin(a)), .022, 'stahl', 6))
    o = fuege(Q, 'rad'); o.location = (x, y0, R); o.rotation_euler = (0, 0, 0 if s > 0 else pi); return o
raeder = [rad_l(x, s, d) for x, d in ((XH, .0), (XVO, .11)) for s in (1, -1)]
# Heck: Motorhaube, Gitter, Gegengewicht
P.append(prisma(rund([(-3.42, 1.30), (-.62, 1.30), (-.62, 2.42), (-2.60, 2.36), (-3.34, 2.10)], .12), 'xz', -.92, .92, 'orange', .05, 4))
P += [kiste(-3.10+i*.0, -1.98, *yy(s, .925, .935), 1.52+i*.075, 1.56+i*.075, 'schwarz', .004) for s in (1, -1) for i in range(8)]
P.append(prisma(rund([(-3.62, .92), (-2.62, .92), (-2.62, 1.42), (-3.44, 1.42), (-3.62, 1.30)], .08), 'xz', -1.18, 1.18, 'schwarz', .04, 3))
P.append(prisma([(-3.425, 1.46), (-3.40, 1.46), (-3.33, 2.04), (-3.355, 2.04)], 'xz', -.72, .72, 'schwarz', .01))
for s in (1, -1): P.append(kiste(-3.50, -3.38, *yy(s, .78, .96), 1.50, 1.70, 'rueck', .02))
P.append(zyl((-2.35, -.42, 2.3), (-2.35, -.42, 3.02), .062, 'schwarz', 24, .01)); P.append(zyl((-2.35, -.42, 2.34), (-2.35, -.42, 2.72), .11, 'schwarz', 24, .02)); P.append(kiste(-1.9, -1.35, .1, .7, 2.36, 2.62, 'schwarz', .05))
# Kotflügel
def kot(x, a0, a1, m='orange'):
    n = 26; A = [rad(a0+(a1-a0)*i/n) for i in range(n+1)]; r0, r1 = R+.10, R+.155; pts = [(x+r1*cos(t), R+r1*sin(t)) for t in A]+[(x+r0*cos(t), R+r0*sin(t)) for t in A[::-1]]
    return [prisma(pts, 'xz', *yy(s, .70, 1.34), m, .012, 2) for s in (1, -1)]
P += kot(XH, 22, 158); P += kot(XVO, 40, 150)
# Rahmen, Knickgelenk, Achsen, Leiter
P.append(kiste(-3.0, -.2, -.46, .46, .62, 1.34, 'rahmen', .04)); P.append(kiste(.12, 2.35, -.42, .42, .60, 1.42, 'rahmen', .04)); P.append(zyl((-.05, 0, .55), (-.05, 0, 1.45), .17, 'stahl', 32, .02)); P.append(kiste(-.35, .25, -.30, .30, .66, .80, 'orange', .03)); P.append(kiste(-.35, .25, -.30, .30, 1.20, 1.34, 'orange', .03))
for x in (XH, XVO): P.append(zyl((x, -.95, R), (x, .95, R), .20, 'rahmen', 32)); P.append(zyl((x, -.35, R), (x, .35, R), .34, 'rahmen', 32, .06))
for s in (1, -1):
    P.append(kiste(-.78, -.12, *yy(s, .60, 1.16), 1.08, 1.30, 'schwarz', .03)); P.append(kiste(-.72, -.20, *yy(s, .98, 1.18), .56, .60, 'schwarz', .008)); P.append(kiste(-.72, -.20, *yy(s, .98, 1.18), .82, .86, 'schwarz', .008))
    for x in (-.71, -.22): P.append(kiste(x-.015, x+.015, *yy(s, 1.15, 1.18), .54, 1.12, 'schwarz', .006))
    P.append(rohr([(-.80, s*1.14, 1.30), (-.80, s*1.14, 2.02), (-.30, s*1.14, 2.02)], .02, 'schwarz'))
# Kabine
kab = rund([(-.74, 1.36), (.66, 1.36), (.98, 1.98), (.80, 3.22), (-.60, 3.22), (-.80, 2.40)], .10); P.append(prisma(kab, 'xz', -.74, .74, 'glas', .05, 4))
P.append(prisma(rund([(-.80, 3.20), (.96, 3.20), (.92, 3.40), (-.72, 3.42)], .07), 'xz', -.84, .84, 'schwarz', .04, 4)); P.append(prisma(rund([(-.76, 1.30), (.68, 1.30), (.84, 1.62), (-.77, 1.62)], .05), 'xz', -.765, .765, 'schwarz', .02))
for s in (1, -1):
    for a, b in (((-.62, 1.5), (-.60, 3.25)), ((.10, 1.5), (.06, 3.25)), ((.97, 1.98), (.79, 3.25)), ((.67, 1.38), (.98, 1.98))): P.append(rohr([(a[0], s*.752, a[1]), (b[0], s*.752, b[1])], .036, 'schwarz', 12))
    P.append(kiste(.42, .60, *yy(s, .84, 1.14), 2.62, 2.98, 'schwarz', .03)); P.append(rohr([(.80, s*.74, 3.05), (.62, s*.98, 3.02)], .015, 'schwarz')); 
    for x in (.70, -.55): P.append(zyl((x-.0, s*.62, 3.47), (x+(.10 if x > 0 else -.10), s*.62, 3.47), .07, 'schwarz', 20, .01)); P.append(zyl((x+(.10 if x > 0 else -.10), s*.62, 3.47), (x+(.115 if x > 0 else -.115), s*.62, 3.47), .06, 'licht', 20))
P.append(zyl((-.1, .4, 3.40), (-.1, .4, 3.56), .065, 'blink', 20, .02)); P.append(kiste(-.35, .15, -.25, .25, 1.6, 2.1, 'schwarz', .05)); P.append(kiste(-.42, -.28, -.25, .25, 1.9, 2.62, 'schwarz', .05))
# Vorderbau und Hubarm (angehoben)
P.append(prisma(rund([(.55, 1.30), (2.12, 1.30), (1.82, 1.92), (1.40, 2.48), (1.02, 2.48), (.80, 1.8)], .08), 'xz', -.34, .34, 'orange', .04, 3))
A0, A1 = Vector((1.18, 2.30)), Vector((4.02, 3.36)); K = Vector((2.86, 3.22))
def arm(p, q, r, d0, d1, d2, s, m='orange', y=(.42, .56)):
    pts = [];  n1 = (q-p).normalized(); n2 = (r-q).normalized(); o1 = Vector((-n1.y, n1.x)); o2 = Vector((-n2.y, n2.x)); mi = (o1+o2).normalized()
    pts = [p+o1*d0, q+mi*d1, r+o2*d2, r+n2*d2, r-o2*d2, q-mi*d1, p-o1*d0, p-n1*d0]; return prisma(rund([tuple(v) for v in pts], .10), 'xz', *yy(s, *y), m, .02, 3)
for s in (1, -1): P.append(arm(A0, K, A1, .20, .27, .15, s)); 
P.append(zyl((A0.x, -.62, A0.y), (A0.x, .62, A0.y), .11, 'stahl', 28, .01)); P.append(zyl((A1.x, -.64, A1.y), (A1.x, .64, A1.y), .09, 'stahl', 28, .01)); P.append(kiste(2.55, 2.95, -.45, .45, 3.0, 3.22, 'orange', .04))
def zylinder(a, b, s, r=.085, t=.56):
    a, b = Vector(a), Vector(b); m = a.lerp(b, t); y = s; return [zyl((a.x, y, a.y), (m.x, y, m.y), r, 'schwarz', 28, .01), zyl((m.x, y, m.y), (b.x, y, b.y), r*.55, 'chrom', 24), zyl((b.x, y-.07, b.y), (b.x, y+.07, b.y), r*.95, 'stahl', 24, .01), zyl((a.x, y-.08, a.y), (a.x, y+.08, a.y), r*1.15, 'stahl', 24, .01)]
for s in (.30, -.30): P += zylinder((1.35, 1.35), (2.72, 2.82), s)
P += zylinder((1.55, 2.55), (2.72, 3.86), 0, .08, .60)                    # Kippzylinder
P.append(prisma(rund([(2.60, 3.94), (2.80, 3.98), (3.06, 3.24), (3.00, 2.72), (2.80, 2.76), (2.76, 3.28)], .07), 'xz', -.09, .09, 'orange', .02)); LB = Vector(((A1.x+.30*sin(rad(38))+.05), A1.y-.30)); P.append(rohr([(2.92, 0, 2.82), (LB.x-.10, 0, LB.y)], .065, 'orange', 16)); P.append(zyl((LB.x-.10, -.12, LB.y), (LB.x-.10, .12, LB.y), .09, 'stahl', 24, .01))
# Schaufel (angekippt) mit Erde
def dre(p, a=rad(38)): q = Vector(p)-Vector((0, 0)); return (A1.x+q.x*cos(a)-q.y*sin(a), A1.y+q.x*sin(a)+q.y*cos(a))
form = [(-.02, .14), (.10, .62), (.30, .92), (.42, .90), (.20, .52), (.18, .08), (.30, -.28), (.62, -.44), (1.44, -.50), (1.46, -.56), (.58, -.56), (.20, -.40), (.02, -.08)]
P.append(prisma([dre(p) for p in form], 'xz', -1.38, 1.38, 'staub', .012)); seite = [(.10, .62), (.30, .92), (.72, .52), (1.40, -.50), (.58, -.54), (.20, -.38), (.04, -.04)]
for s in (1, -1): P.append(prisma([dre(p) for p in seite], 'xz', *yy(s, 1.36, 1.41), 'orange', .01))
P.append(prisma([dre(p) for p in [(1.30, -.47), (1.62, -.545), (1.62, -.57), (1.30, -.59)]], 'xz', -1.42, 1.42, 'stahl', .004)); 
for i in range(9): y = -1.28+i*.32; P.append(prisma([dre(p) for p in [(1.52, -.50), (1.84, -.555), (1.84, -.575), (1.52, -.61)]], 'xz', y-.05, y+.05, 'stahl', .006))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1)
for v in bm.verts:
    d = v.co.normalized(); p = Vector((d.x*.62, d.y*1.30, d.z*.46)); w = 1+.16*noise.fractal(p*2.4, 1., 2.1, 6)+.10*noise.fractal(p*7+Vector((3, 1, 2)), .9, 2.1, 5); p = d*w; q = dre((.90+.59*p.x*.80+.81*(p.z*(.40 if p.z > 0 else .30)-.06), .22-.81*p.x*.80+.59*(p.z*(.40 if p.z > 0 else .30)-.06))); v.co = Vector((q[0], p.y*1.30, q[1]))
P.append(neu('erde', bm, 'dreck', 180))
for i in range(90):
    t = i*2.399; r = .72*(2*((i*.618) % 1)-1); y = -1.15+2.3*((i*.7548) % 1); h = .30*(1-(r/.8)**2)*(1-(y/1.35)**2)**.5-.02; q = dre((.90+.59*r+.81*h, .22-.81*r+.59*h)); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.022+.05*((i*.37) % 1)**2); bm.transform(Matrix.Translation((q[0], y, q[1]))); P.append(neu('stein', bm, 'dreck', 60))
# Schriftzug
F = bpy.data.fonts.load(TTF)
def schrift(t, h, x, z, w, m, y=-.945):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.font = F; cu.extrude = .003; o = bpy.data.objects.new('t', cu); SC.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    c = np.array([v.co for v in me.vertices]); k = h/c[:, 1].max(); me.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(w, 4, 'Y').inverted() @ Matrix.Rotation(pi/2, 4, 'X') @ Matrix.Scale(k, 4) @ Matrix.Translation((-c[:, 0].min(), 0, 0))); n = bpy.data.objects.new('t', me); SC.collection.objects.link(n); me.materials.clear(); me.materials.append(M[m]); return (c[:, 0].max()-c[:, 0].min())*k
b = schrift('KRANICH', .148, -1.97, 2.035, 0, 'schwarz')
ang = math.atan2(K.y-A0.y, K.x-A0.x); schrift('KRANICH', .17, A0.x+.42*cos(ang)+.09*sin(ang), A0.y+.42*sin(ang)-.09*cos(ang), ang, 'schwarz', -.565)
# ---------------------------------------------------------------- Licht und Kamera
w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.90, .91, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .85
def flaeche(p, z, g, e, c=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = g; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); SC.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(z)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
flaeche((-4, -11, 9), (0, 0, 1.6), (9, 5), 2300, (1, .97, .92)); flaeche((8, -7, 4), (2, 0, 2), (4, 6), 520); flaeche((0, 6, 9), (0, 0, 1), (10, 3), 900)
bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object; g.is_shadow_catcher = True
cam = bpy.data.cameras.new('c'); cam.lens = 104; c = bpy.data.objects.new('c', cam); SC.collection.objects.link(c); SC.camera = c; z = Vector((1.12, 0, 2.12)); a = rad(-9); c.location = z+Vector((sin(a)*30, -cos(a)*30, 1.3)); c.rotation_euler = (z-c.location).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_width = 36
SC.render.engine = 'CYCLES'; SC.cycles.samples = SM; SC.cycles.use_denoising = True; SC.cycles.max_bounces = 6; SC.render.film_transparent = True; SC.render.resolution_x = BREIT; SC.render.resolution_y = round(BREIT*.50); SC.view_settings.view_transform = 'Khronos PBR Neutral'; SC.view_settings.exposure = -.55
SC.render.image_settings.color_mode = 'RGBA'; SC.render.filepath = ZIEL; bpy.ops.render.render(write_still=True)
