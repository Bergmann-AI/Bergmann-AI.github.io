"""3D-Datei der Uhr für die Website: Teile nach Gruppen getrennt (für die zerlegte Ansicht), dazu ein eigenes Automatikwerk.

  python web.py uhr-roh.glb            danach:  gltfpack -i uhr-roh.glb -o ../../assets/3d/uhr.glb -cc -kn -km -vpf
  python web.py --werk werk.png        Kontrollbild vom Werk (vorne und hinten)

Gruppen: luenette glas stunde minute sekunde blatt gehaeuse krone werk unruh rotor boden bandnah band.  Farben und Glanz setzt die Seite selbst (assets/js/uhr3d.js).
"""
import argparse, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Matrix, Vector
from shapely.geometry import Point, Polygon, box, LineString
from shapely.ops import unary_union
from shapely import affinity
import uhr

T = 2 * math.pi


def scheibe(name, poly, z0, z1, mats, fase=.06):
    """Umriss mit Löchern hochziehen, Kanten leicht gebrochen (Fase hat das zweite Material)."""
    bm = bmesh.new(); polys = [poly] if poly.geom_type == 'Polygon' else list(poly.geoms)
    for p in polys:
        lagen = [(p.buffer(-fase, join_style=2) if fase else p, z0), (p, z0 + fase), (p, z1 - fase), (p.buffer(-fase, join_style=2) if fase else p, z1)] if fase else [(p, z0), (p, z1)]
        ringe = lambda q: [r for r in ([q.exterior] + list(q.interiors))]
        basis = [list(r.coords)[:-1] for r in ringe(p)]
        def lage(r, ein, z):                                  # gleiche Punktzahl je Lage: Punkte entlang der Normalen versetzen
            n = len(r); aus = []
            for i in range(n):
                a, b, c = Vector(r[i - 1]), Vector(r[i]), Vector(r[(i + 1) % n]); u, v = (b - a), (c - b)
                u = u.normalized() if u.length > 1e-9 else v.normalized(); v = v.normalized() if v.length > 1e-9 else u
                m = Vector((-(u.y + v.y), u.x + v.x)); m = m.normalized() if m.length > 1e-6 else Vector((-u.y, u.x))
                aus.append(bm.verts.new((*(b + m * ein), z)))
            return aus
        for k, r in enumerate(basis):
            ccw = Polygon(r).exterior.is_ccw; innen = 1 if ccw == (k == 0) else -1
            basis[k] = (r, innen)
        oben, unten = [], []
        for r, s in basis:
            f = fase * s; stufen = [lage(r, f, z0), lage(r, 0, z0 + fase), lage(r, 0, z1 - fase), lage(r, f, z1)] if fase else [lage(r, 0, z0), lage(r, 0, z1)]
            for j in range(len(stufen) - 1):
                for i in range(len(r)):
                    q = bm.faces.new((stufen[j][i], stufen[j][(i + 1) % len(r)], stufen[j + 1][(i + 1) % len(r)], stufen[j + 1][i])); q.material_index = 1 if fase and j != 1 and len(mats) > 1 else 0
            unten.append(stufen[0]); oben.append(stufen[-1])
        for lagen_ in (unten, oben):
            k = [bm.edges.get((r[i], r[(i + 1) % len(r)])) or bm.edges.new((r[i], r[(i + 1) % len(r)])) for r in lagen_ for i in range(len(r))]
            bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=k, normal=(0, 0, 1))
    return uhr.add(name, bm, mats, smooth=22, weighted=False)


def zahnrad(r, n, tiefe=.32, nabe=.9, speichen=5, kranz=.75):
    p = []
    for i in range(n):
        for da, dr in ((-.27, -tiefe), (-.15, 0), (.15, 0), (.27, -tiefe)): p.append(((r + dr) * math.cos(T * (i + da) / n), (r + dr) * math.sin(T * (i + da) / n)))
    g = Polygon(p)
    if speichen:
        loch = Point(0, 0).buffer(r - tiefe - kranz, 24).difference(Point(0, 0).buffer(nabe, 16))
        for i in range(speichen): loch = loch.difference(affinity.rotate(box(-.24, 0, .24, r), 360 / speichen * i, origin=(0, 0)))
        g = g.difference(loch.buffer(-.10).buffer(.10, 6))
    return g.difference(Point(0, 0).buffer(.26, 12))


def werk(M):
    """Automatikwerk aus eigener Zeichnung: Platine mit Fenstern, Räderwerk, Unruh mit Spirale, Rubine, Schrauben, Rotor."""
    M.update(rhodium=uhr.principled('Rhodium', (.62, .615, .60), 1, .30), gold=uhr.principled('Messing', (.70, .50, .24), 1, .30), rubin=uhr.principled('Rubin', (.42, .010, .045), 0, .08), blau=uhr.principled('Blaustahl', (.030, .075, .30), 1, .18))
    fenster = [((-5.4, 4.9), 5.0), ((5.9, 5.1), 4.4), ((6.3, -5.2), 4.7), ((-4.6, -6.4), 4.9), ((0, 0), 1.9)]
    platine = Point(0, 0).buffer(14.2, 64)
    for (x, y), r in fenster: platine = platine.difference(Point(x, y).buffer(r, 32))
    platine = platine.difference(unary_union([Point(12.4 * math.cos(a), 12.4 * math.sin(a)).buffer(.55, 10) for a in (.15, 1.7, 2.75, 3.6, 5.1)]))
    scheibe('Platine', platine, -.55, .55, [M['rhodium'], M['politur']], .14)
    uhr.drehteil('Werkhalter', [(14.35, .35, 0), (14.55, .75, 0), (17.9, .75, 1), (18.1, .5, 0), (18.1, -2.6, 0), (14.35, -2.6, 0)], [M['rhodium'], M['schliff']], seg=128, close=True)
    uhr.drehteil('Werkboden', [(0, -1.95, 0), (14.3, -1.95, 0)], [M['rhodium']], seg=64)
    raeder = [((-5.4, 4.9), 4.75, 56, -.95), ((-5.4, 4.9), 1.7, 16, -.40), ((5.9, 5.1), 4.15, 48, -.70), ((5.9, 5.1), 1.35, 12, -.15), ((6.3, -5.2), 3.5, 40, -1.15), ((6.3, -5.2), 1.3, 12, -.60), ((0, 0), 3.2, 36, -1.35), ((0, 0), 1.55, 18, .10), ((10.2, .2), 1.9, 20, -1.0)]
    for i, (o, r, n, z) in enumerate(raeder): scheibe(f'Rad{i}', affinity.translate(affinity.rotate(zahnrad(r, n, speichen=5 if r > 3 else 0), i * 17, origin=(0, 0)), *o), z, z + .36, [M['gold'], M['politur']], .04)
    # Brücken mit Rubinen und Schrauben
    b1 = LineString([(-9.6, 9.0), (-5.4, 4.9), (0.2, 6.6), (5.9, 5.1), (10.6, 7.8)]).buffer(1.15, 10).buffer(-.5).buffer(.5, 10); b2 = LineString([(6.3, -5.2), (11.6, -5.6)]).buffer(1.05, 10); b3 = LineString([(-4.6, -6.4), (-10.6, -7.9)]).buffer(1.25, 10)
    for i, b in enumerate((b1, b2, b3)): scheibe(f'Bruecke{i}', b.difference(unary_union([Point(*o).buffer(.62, 16) for o in ((-5.4, 4.9), (5.9, 5.1), (6.3, -5.2), (-4.6, -6.4))])), .30, .86, [M['schliff'], M['politur']], .10)
    for i, (x, y) in enumerate(((-5.4, 4.9), (5.9, 5.1), (6.3, -5.2), (-4.6, -6.4))):
        for n, pr, m in (('Fassung', [(.62, .52, 0), (.62, .90, 0), (.40, .90, 0), (.40, .70, 0)], 'gold'), ('Rubin', [(0, .66, 0), (.12, .66, 0), (.40, .80, 0)], 'rubin')): uhr.drehteil(f'{n}{i}', pr, [M[m]], seg=28).location = (x, y, 0)
    for i, (x, y, z) in enumerate(((-9.4, 8.8, .86), (10.4, 7.7, .86), (11.4, -5.6, .86), (-10.4, -7.85, .86), (.1, 10.8, .55), (.4, -11.6, .55), (-11.6, .6, .55))):
        kopf = Point(0, 0).buffer(.72, 20).difference(affinity.rotate(box(-.9, -.10, .9, .10), 31 * i + 12, origin=(0, 0)))
        scheibe(f'Schraube{i}', kopf, z - .10, z + .16, [M['blau'], M['blau']], .05).location = (x, y, 0)
    # Unruh mit Spirale (bewegt sich auf der Seite, darum eigene Gruppe um ihre Achse)
    ring = Point(0, 0).buffer(4.45, 48).difference(Point(0, 0).buffer(3.85, 48)); ring = ring.union(unary_union([affinity.rotate(box(-.22, 0, .22, 4.0), a, origin=(0, 0)) for a in (0, 120, 240)])).union(Point(0, 0).buffer(.62, 16))
    ring = ring.union(unary_union([Point(4.62 * math.cos(a * T / 12), 4.62 * math.sin(a * T / 12)).buffer(.26, 8) for a in range(12)]))
    scheibe('Unruh', ring, -.62, -.18, [M['gold'], M['politur']], .05).location = (-4.6, -6.4, 0)
    sp = LineString([((.62 + 2.35 * i / 150) * math.cos(T * 7.5 * i / 150), (.62 + 2.35 * i / 150) * math.sin(T * 7.5 * i / 150)) for i in range(151)]).buffer(.045, 1, cap_style=2, join_style=2)
    scheibe('Spirale', sp, -.10, .10, [M['blau']], 0).location = (-4.6, -6.4, 0)
    # Rotor auf der Rückseite
    halb = Point(0, 0).buffer(13.6, 64).intersection(box(-15, -15, 15, 1.2)); aus = Point(0, 0).buffer(10.4, 48).difference(Point(0, 0).buffer(3.0, 32)).intersection(box(-15, -15, 15, -1.0))
    for a in (-52, 0, 52): aus = aus.difference(affinity.rotate(box(-1.1, -12, 1.1, 0), a, origin=(0, 0)))
    scheibe('Rotor', halb.difference(aus.buffer(-.4).buffer(.4, 8)), -3.05, -2.35, [M['schliff'], M['politur']], .14)
    uhr.drehteil('Rotornabe', [(0, -3.35, 0), (1.7, -3.35, 1), (1.95, -3.2, 0), (1.95, -2.2, 0)], [M['gold'], M['politur']], seg=48)


GRUPPE = lambda n: ('glas' if n == 'Glas' else 'luenette' if n in ('Luenette', 'Rehaut') else 'stunde' if n.startswith('Stundenzeiger') else 'minute' if n.startswith('Minutenzeiger') else 'sekunde' if n in ('Sekundenzeiger', 'Nabe')
    else 'blatt' if n in ('Zifferblatt', 'Minuterie', 'Indizes', 'Leuchtmasse', 'Zeichen', 'Schriftzug', 'Rohr') else 'krone' if n.startswith('Krone') else 'gehaeuse' if n == 'Gehaeuse' else 'boden' if n == 'Boden'
    else 'unruh' if n in ('Unruh', 'Spirale') else 'rotor' if n.startswith('Rotor') else 'bandnah' if n.startswith('Anstoss') or re.match(r'Glied-?1[01](aussen|mitte)', n) else 'band' if n.startswith(('Glied', 'Schliesse')) else 'werk')      # bandnah bleibt in der Rückansicht stehen, band blendet aus


def gruppen(nur_werk=False):
    """Alle Teile je Gruppe zu einem Objekt verschmelzen, Verschiebungen fest einrechnen."""
    dg = bpy.context.evaluated_depsgraph_get(); teile = {}
    for o in list(bpy.context.scene.objects):
        if o.type not in ('MESH', 'CURVE', 'FONT'): continue
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=False, depsgraph=dg); me.transform(o.matrix_world); teile.setdefault(GRUPPE(o.name.split('.')[0]), []).append(me)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    aus = {}
    for g, ms in teile.items():
        obs = [bpy.data.objects.new(g, m) for m in ms]
        for o in obs: bpy.context.scene.collection.objects.link(o)
        with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
        o = obs[0]; o.name = g; o.data.name = g
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        aus[g] = o
    return aus


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('out', nargs='?'); a.add_argument('--werk'); o = a.parse_args()
    orig = uhr.drehteil                                       # fürs Web weniger Ecken je Drehteil
    uhr.drehteil = lambda name, profil, mats, seg=256, **k: orig(name, profil, mats, seg=192 if name == 'Krone' else min(seg, 128), **k)
    bpy.ops.wm.read_factory_settings(use_empty=True); M = uhr.materialien('petrol')
    if o.werk:
        werk(M); uhr.BLICKE['werk'] = ((-70, -60, 180), (0, 0, 0), 150); uhr.BLICKE['hinten'] = ((-60, 60, -180), (0, 0, 0), 150)
        for b, n in (('werk', ''), ('hinten', '-hinten')): uhr.studio(b, 700, 700, 24); bpy.context.scene.render.filepath = os.path.abspath(o.werk.replace('.png', n + '.png')); bpy.ops.render.render(write_still=True)
    if o.out:
        uhr.gehaeuse(M); uhr.blatt(M); uhr.zeiger(M, 0, 0, 0); uhr.glas(M); uhr.band(M); werk(M); g = gruppen()
        for n, ob in g.items(): print(f'{n:10} {len(ob.data.polygons):7} Flächen  {[m.name for m in ob.data.materials]}')
        bpy.ops.export_scene.gltf(filepath=os.path.abspath(o.out), export_format='GLB', export_yup=False, export_apply=True, export_materials='EXPORT', export_animations=False, export_texcoords=False, export_attributes=False)
