"""Produktbilder der Vorlage „Solar“, gerendert mit Blender Cycles (Python-Modul bpy, z. B. `pip install bpy`).

  python produkte.py <motiv> --out bild.png [--size 1600] [--samples 160] [--vorschau]

Motive: hero (Hausmodell im Abendlicht für den dunklen Einstieg), haus (dasselbe Modell bei Tageslicht), module (drei
Solarmodule auf Schienen), modul (Nahaufnahme einer Modulecke), waermepumpe, luefter2 (Wärmepumpe nah von schräg vorn),
speicher, speicherwahl --module 2|3|4 (gleiche Kamera, für die Größenwahl), wallbox, tag --stunden 6.5,8,… (Bildfolge
des Hauses von morgens bis nachts für die Scroll-Szene, Dateien <out>-00.png, -01.png …).

Alle Geräte sind eigene, frei erfundene Entwürfe ohne Herstellerzeichen. Jedes Bild entsteht mit transparentem
Hintergrund; der weiche Schatten liegt im Alphakanal, damit das Bild auf jeder hellen Kachelfarbe steht.
"""
import argparse, math, os, sys
import bpy, bmesh
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------- Farben (linear, nicht sRGB)
def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

WEISS = srgb('#e9e9e6')        # Pulverlack weiß
MODELL = srgb('#efede8')       # Architekturmodell (warmes Weiß)
ANTHRAZIT = srgb('#2b2e31')
SCHWARZ = srgb('#0f1113')
ALU = srgb('#b9bcbf')


# ---------------------------------------------------------------- Grundbausteine
def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def material(name, color, rough=0.45, metal=0.0, coat=0.0, coat_rough=0.03, emit=None, emit_strength=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec
    if coat:
        p.inputs['Coat Weight'].default_value = coat
        p.inputs['Coat Roughness'].default_value = coat_rough
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1)
        p.inputs['Emission Strength'].default_value = emit_strength
    return m


def noisy_rough(m, base, amount=0.08, scale=120.0):
    """Leichte Unruhe in der Rauheit, damit große Flächen nicht wie Plastik im Rechner wirken."""
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = scale
    nz.inputs['Detail'].default_value = 6
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value = base - amount / 2
    mr.inputs['To Max'].default_value = base + amount / 2
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], p.inputs['Roughness'])
    return m


def smooth(ob):
    for p in ob.data.polygons:
        p.use_smooth = True


def rbox(name, size, r, mat, loc=(0, 0, 0), seg=6, rot=(0, 0, 0)):
    """Quader mit runden Kanten (Fase per Modifier, gehärtete Normalen gegen Schattierungsfehler)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc
    ob.rotation_euler = rot
    if r > 0:
        m = ob.modifiers.new('fase', 'BEVEL')
        m.width = min(r, min(size) * 0.49)
        m.segments = seg
        m.limit_method = 'NONE'
        m.harden_normals = True
        smooth(ob)
    ob.data.materials.append(mat)
    return ob


def cylinder(name, r, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=64, bevel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=depth)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc
    ob.rotation_euler = rot
    smooth(ob)
    if bevel:
        m = ob.modifiers.new('fase', 'BEVEL')
        m.width = bevel
        m.segments = 4
        m.limit_method = 'ANGLE'
        m.harden_normals = True
    ob.data.materials.append(mat)
    return ob


def torus(name, R, r, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    nu, nv = 96, 24
    rows = []
    for i in range(nu):
        a = 2 * math.pi * i / nu
        row = []
        for j in range(nv):
            b = 2 * math.pi * j / nv
            row.append(bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
        rows.append(row)
    for i in range(nu):
        for j in range(nv):
            bm.faces.new((rows[i][j], rows[(i + 1) % nu][j], rows[(i + 1) % nu][(j + 1) % nv], rows[i][(j + 1) % nv]))
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc
    ob.rotation_euler = rot
    smooth(ob)
    ob.data.materials.append(mat)
    return ob


def tube(name, pts, radius, mat, res=12):
    """Kabel als glatte Kurve durch die Punkte."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.order_u = 4
    sp.use_endpoint_u = True
    sp.resolution_u = 24
    ob = link(bpy.data.objects.new(name, cu))
    cu.materials.append(mat)
    return ob


def parent(children, par):
    for c in children:
        c.parent = par
    return par


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0)):
    ob = link(bpy.data.objects.new(name, None))
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- Studio
def studio(size_x, size_y, samples, preview):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 24 if preview else samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.01
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 10
    sc.cycles.glossy_bounces = 6
    sc.cycles.transparent_max_bounces = 8
    sc.render.resolution_x = size_x
    sc.render.resolution_y = size_y
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = True
    sc.render.filter_size = 1.2
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = os.cpu_count() or 4
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '16'
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    sc.view_settings.exposure = 0.0
    world = bpy.data.worlds.new('Studio')
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes['Background']
    # Heller Raum: oben fast weiß, zum Boden hin grauer (Spiegelungen bekommen einen weichen Verlauf)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.16, 0.16, 0.165, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (0.92, 0.92, 0.92, 1)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1
    mr.inputs['From Max'].default_value = 1
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.55
    return sc


def softbox(name, loc, target, size, size_y, energy, warm=0.0, shadow=True):
    li = bpy.data.lights.new(name, 'AREA')
    li.shape = 'RECTANGLE'
    li.size = size
    li.size_y = size_y
    li.energy = energy
    li.use_shadow = shadow
    li.color = (1.0, 1.0 - 0.06 * warm, 1.0 - 0.14 * warm)
    ob = link(bpy.data.objects.new(name, li))
    ob.location = loc
    aim(ob, target)
    return ob


def reflexkarte(name, center, normal, w, h, strength=2.0, gradient=True):
    """Leuchtende Fläche, die nur in Spiegelungen auftaucht (weicher Verlauf auf Glas und Lack)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bmesh.ops.scale(bm, vec=Vector((w, h, 1)), verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = center
    ob.rotation_euler = Vector(normal).to_track_quat('Z', 'Y').to_euler()
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            nt.nodes.remove(n)
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = strength
    if gradient:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
        ramp.color_ramp.elements[1].position = 1.0
        ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
        nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
        nt.links.new(sep.outputs['Y'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    ob.data.materials.append(m)
    ob.visible_camera = False
    ob.visible_diffuse = False
    ob.visible_shadow = False
    ob.visible_transmission = False
    ob.visible_volume_scatter = False
    return ob


def nur_licht(ob):
    """Licht wirkt, spiegelt sich aber nicht (keine weißen Flecken auf schwarzem Glas)."""
    ob.visible_glossy = False
    return ob


def floor(z=0.0, size=40.0):
    """Unsichtbarer Boden, der nur den Schatten auffängt (landet im Alphakanal)."""
    me = bpy.data.meshes.new('Boden')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new('Boden', me))
    ob.location = (0, 0, z)
    ob.is_shadow_catcher = True
    ob.data.materials.append(material('Boden', (0.8, 0.8, 0.8), 0.9))
    return ob


def wall(y=0.0, size=12.0):
    me = bpy.data.meshes.new('Wand')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new('Wand', me))
    ob.location = (0, y, 0)
    ob.rotation_euler = (math.radians(90), 0, 0)
    ob.is_shadow_catcher = True
    ob.data.materials.append(material('Wand', (0.8, 0.8, 0.8), 0.9))
    return ob


def camera(loc, target, lens=85, shift=(0.0, 0.0), ortho=None):
    cd = bpy.data.cameras.new('Kamera')
    cd.lens = lens
    cd.sensor_width = 36
    cd.shift_x, cd.shift_y = shift
    if ortho:
        cd.type = 'ORTHO'
        cd.ortho_scale = ortho
    cam = link(bpy.data.objects.new('Kamera', cd))
    cam.location = loc
    aim(cam, target)
    bpy.context.scene.camera = cam
    return cam


# ---------------------------------------------------------------- Solarzellen (Textur aus Python gemalt)
def cell_texture(path, cols=6, rows=10, px=96):
    """Vollschwarzes Modul: dunkelblaue Zellen, kaum sichtbare Busbars, schwarze Rückseite in den Fugen."""
    from PIL import Image, ImageDraw
    gap = max(2, px // 40)
    W, H = cols * px, rows * px
    im = Image.new('RGB', (W, H), (6, 7, 9))
    dr = ImageDraw.Draw(im)
    for c in range(cols):
        for r in range(rows):
            x0, y0 = c * px + gap, r * px + gap
            x1, y1 = (c + 1) * px - gap, (r + 1) * px - gap
            dr.rectangle([x0, y0, x1, y1], fill=(14, 17, 26))
            # abgeschrägte Ecken der monokristallinen Zelle
            k = px // 14
            for (cx, cy, dx, dy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
                dr.polygon([(cx, cy), (cx + dx * k, cy), (cx, cy + dy * k)], fill=(6, 7, 9))
            # Busbars (sehr dunkel, vollschwarzes Modul)
            for b in range(1, 10):
                x = x0 + (x1 - x0) * b / 10
                dr.line([(x, y0), (x, y1)], fill=(20, 23, 31), width=1)
    im = im.resize((W * 4, H * 4), Image.LANCZOS)
    im.save(path)
    return path


def pv_material(tex_path):
    m = bpy.data.materials.new('Modulglas')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    img = nt.nodes.new('ShaderNodeTexImage')
    img.image = bpy.data.images.load(tex_path)
    img.interpolation = 'Cubic'
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['UV'], img.inputs['Vector'])
    nt.links.new(img.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.42
    p.inputs['Specular IOR Level'].default_value = 0.3
    p.inputs['Coat Weight'].default_value = 1.0
    p.inputs['Coat Roughness'].default_value = 0.015
    p.inputs['Coat IOR'].default_value = 1.52
    return m


def pv_module(name, w=1.134, h=1.722, mats=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Glas-Folie-Modul im schwarzen Rahmen; lokale Achsen: x Breite, y Höhe, z nach oben aus dem Glas."""
    root = empty(name, loc, rot)
    t = 0.035
    f = 0.022
    lam = bpy.data.meshes.new(name + '-glas')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bmesh.ops.scale(bm, vec=Vector((w - 2 * f, h - 2 * f, 1)), verts=bm.verts)
    uv = bm.loops.layers.uv.new()
    for face in bm.faces:
        for lp in face.loops:
            co = lp.vert.co
            lp[uv].uv = (co.x / (w - 2 * f) + 0.5, co.y / (h - 2 * f) + 0.5)
    bm.to_mesh(lam)
    bm.free()
    g = link(bpy.data.objects.new(name + '-glas', lam))
    g.location = (0, 0, t / 2 - 0.004)
    g.data.materials.append(mats['pv'])
    parts = [g]
    parts.append(rbox(name + '-rueck', (w - 0.01, h - 0.01, t - 0.008), 0.004, mats['schwarz'], (0, 0, -0.002)))
    for sx, sy, lx, ly in ((w, f, 0, (h - f) / 2), (w, f, 0, -(h - f) / 2), (f, h, (w - f) / 2, 0), (f, h, -(w - f) / 2, 0)):
        parts.append(rbox(name + '-rahmen', (sx, sy, t), 0.004, mats['rahmen'], (lx, ly, 0)))
    return parent(parts, root)


def common_mats():
    tex = cell_texture(os.path.join(bpy.app.tempdir or '/tmp', 'zellen.png'))
    return {
        'weiss': noisy_rough(material('Weiß', WEISS, 0.38, coat=0.25, coat_rough=0.25), 0.38, 0.06),
        'modell': noisy_rough(material('Modell', MODELL, 0.72), 0.72, 0.08, 40),
        'platte': noisy_rough(material('Platte', srgb('#dcdad3'), 0.8), 0.8, 0.06, 30),
        'anthrazit': noisy_rough(material('Anthrazit', ANTHRAZIT, 0.42, metal=0.2, coat=0.2, coat_rough=0.3), 0.42, 0.06),
        'schwarz': material('Schwarz', SCHWARZ, 0.5),
        'glasschwarz': material('Glas schwarz', srgb('#07080a'), 0.06, coat=1.0, coat_rough=0.01),
        'fenster': material('Fenster', srgb('#20262c'), 0.08, coat=0.6, coat_rough=0.04, spec=0.25),
        'autoglas': material('Autoglas', srgb('#20262c'), 0.08, coat=0.6, coat_rough=0.04, spec=0.25),
        'rahmen': material('Rahmen', srgb('#141517'), 0.32, metal=0.85),
        'alu': material('Alu', ALU, 0.28, metal=1.0),
        'gummi': noisy_rough(material('Gummi', srgb('#17181a'), 0.55), 0.55, 0.1, 300),
        'led': material('LED', srgb('#ffd9a8'), 0.3, emit=srgb('#ffcf8f'), emit_strength=6.0),
        'ledweiss': material('LED weiß', srgb('#eef6ff'), 0.3, emit=srgb('#f4f8ff'), emit_strength=5.0),
        'dunkel': material('Innen', srgb('#050506'), 0.9),
        'pv': pv_material(tex),
    }


# ---------------------------------------------------------------- Geräte
def waermepumpe(M, loc=(0, 0, 0), rot=0.0, scale=1.0):
    """Außeneinheit 1100 x 860 x 420 mm: weißer Korpus, anthrazitfarbene Lamellenfront links, Deckel, Füße."""
    W, H, D = 1.10, 0.86, 0.42
    root = empty('Wärmepumpe', loc, (0, 0, rot))
    root.scale = (scale, scale, scale)
    parts = []
    z0 = 0.07
    parts.append(rbox('wp-korpus', (W, D, H), 0.03, M['weiss'], (0, 0, z0 + H / 2)))
    parts.append(rbox('wp-deckel', (W + 0.016, D + 0.016, 0.028), 0.01, M['anthrazit'], (0, 0, z0 + H + 0.010)))
    for x in (-W / 2 + 0.12, W / 2 - 0.12):
        parts.append(rbox('wp-fuss', (0.07, D + 0.05, z0), 0.008, M['anthrazit'], (x, 0, z0 / 2)))
    # Lamellenfeld links: dunkle Öffnung, davor waagerechte Lamellen
    fw, fh = 0.66, 0.70
    fx = -W / 2 + 0.06 + fw / 2
    fz = z0 + H / 2
    parts.append(rbox('wp-oeffnung', (fw, 0.02, fh), 0.012, M['dunkel'], (fx, -D / 2 + 0.006, fz)))
    parts.append(rbox('wp-rahmen-o', (fw + 0.03, 0.03, 0.016), 0.006, M['anthrazit'], (fx, -D / 2 - 0.004, fz + fh / 2 + 0.008)))
    parts.append(rbox('wp-rahmen-u', (fw + 0.03, 0.03, 0.016), 0.006, M['anthrazit'], (fx, -D / 2 - 0.004, fz - fh / 2 - 0.008)))
    parts.append(rbox('wp-rahmen-l', (0.016, 0.03, fh + 0.03), 0.006, M['anthrazit'], (fx - fw / 2 - 0.008, -D / 2 - 0.004, fz)))
    parts.append(rbox('wp-rahmen-r', (0.016, 0.03, fh + 0.03), 0.006, M['anthrazit'], (fx + fw / 2 + 0.008, -D / 2 - 0.004, fz)))
    n = 19
    for i in range(n):
        z = fz - fh / 2 + (i + 0.5) * fh / n
        parts.append(rbox('wp-lamelle', (fw, 0.034, 0.007), 0.002, M['anthrazit'], (fx, -D / 2 - 0.006, z),
                          rot=(math.radians(-24), 0, 0), seg=2))
    # Lüfter hinter den Lamellen (schemenhaft)
    hub = cylinder('wp-nabe', 0.07, 0.05, M['anthrazit'], (fx, -D / 2 + 0.06, fz), rot=(math.radians(90), 0, 0))
    parts.append(hub)
    for k in range(5):
        a = 2 * math.pi * k / 5
        b = rbox('wp-fluegel', (0.24, 0.012, 0.11), 0.02, M['schwarz'],
                 (fx + 0.15 * math.cos(a), -D / 2 + 0.07, fz + 0.15 * math.sin(a)), rot=(0.35, a, 0))
        parts.append(b)
    # Bedienfeld rechts: schmale Statusleuchte
    parts.append(rbox('wp-status', (0.09, 0.006, 0.006), 0.002, M['led'], (W / 2 - 0.13, -D / 2 - 0.001, z0 + H - 0.10)))
    # Ansaug-Lamellen an der linken Seite
    for i in range(14):
        y = -D / 2 + 0.07 + i * (D - 0.14) / 13
        parts.append(rbox('wp-seite', (0.006, 0.012, 0.58), 0.002, M['anthrazit'], (-W / 2 - 0.001, y, fz), seg=2))
    return parent(parts, root)


def speicher(M, loc=(0, 0, 0), rot=0.0, modules=3):
    """Stromspeicher aus gestapelten Modulen: Sockel, Module mit feinen Fugen, Steuereinheit mit Glasfront."""
    W, D = 0.60, 0.22
    root = empty('Speicher', loc, (0, 0, rot))
    parts = [rbox('sp-sockel', (W - 0.02, D - 0.02, 0.07), 0.01, M['anthrazit'], (0, 0, 0.035))]
    z = 0.07 + 0.004
    mh = 0.27
    for i in range(modules):
        parts.append(rbox('sp-modul', (W, D, mh), 0.018, M['weiss'], (0, 0, z + mh / 2)))
        z += mh + 0.006
    ch = 0.20
    parts.append(rbox('sp-steuerung', (W, D, ch), 0.018, M['weiss'], (0, 0, z + ch / 2)))
    parts.append(rbox('sp-glas', (W - 0.08, 0.01, ch - 0.07), 0.012, M['glasschwarz'], (0, -D / 2 - 0.001, z + ch / 2)))
    parts.append(rbox('sp-led', (0.16, 0.004, 0.006), 0.002, M['ledweiss'], (0, -D / 2 - 0.007, z + ch / 2 - 0.02)))
    parts.append(rbox('sp-deckel', (W + 0.006, D + 0.006, 0.02), 0.008, M['anthrazit'], (0, 0, z + ch + 0.008)))
    return parent(parts, root)


def wallbox(M, loc=(0, 0, 0), rot=0.0, cable=True):
    """Wallbox 250 x 330 x 110 mm: weißer Korpus, dunkle Glasfront mit Lichtring, Ladekabel mit Stecker im Halter."""
    W, H, D = 0.25, 0.33, 0.11
    root = empty('Wallbox', loc, (0, 0, rot))
    parts = [rbox('wb-korpus', (W, D, H), 0.04, M['weiss'], (0, 0, 0), seg=10)]
    parts.append(rbox('wb-glas', (W - 0.05, 0.012, H - 0.06), 0.03, M['glasschwarz'], (0, -D / 2 + 0.001, 0.0), seg=8))
    parts.append(torus('wb-ring', 0.034, 0.0025, M['ledweiss'], (0, -D / 2 - 0.006, 0.055), rot=(math.radians(90), 0, 0)))
    # Halter rechts, Stecker darin
    parts.append(rbox('wb-halter', (0.05, 0.07, 0.09), 0.012, M['anthrazit'], (W / 2 + 0.05, -0.005, -0.05)))
    plug_c = Vector((W / 2 + 0.05, -0.048, -0.05))
    parts.append(cylinder('wb-stecker', 0.03, 0.06, M['schwarz'], plug_c, rot=(math.radians(90), 0, 0), bevel=0.006))
    grip = rbox('wb-griff', (0.04, 0.05, 0.13), 0.018, M['gummi'], (plug_c.x, plug_c.y - 0.03, plug_c.z - 0.07),
                rot=(math.radians(-18), 0, 0), seg=8)
    parts.append(grip)
    if cable:
        cx, cy, cz = plug_c.x, plug_c.y - 0.05, plug_c.z - 0.14
        pts = [(0, -0.01, -H / 2 + 0.01), (0, -0.02, -H / 2 - 0.12), (-0.02, -0.06, -H / 2 - 0.42), (0.10, -0.10, -H / 2 - 0.62),
               (0.28, -0.11, -H / 2 - 0.58), (0.36, -0.10, -H / 2 - 0.36), (cx + 0.02, cy - 0.03, cz - 0.10), (cx, cy, cz)]
        parts.append(tube('wb-kabel', pts, 0.0085, M['gummi']))
    return parent(parts, root)


# ---------------------------------------------------------------- Szenen
def szene_waermepumpe(a, M):
    sc = studio(a.size, round(a.size * 0.8), a.samples, a.vorschau)
    waermepumpe(M, rot=math.radians(-28))
    floor(size=8)
    softbox('Oben', (-0.4, -0.6, 3.6), (0, 0, 0), 2.6, 2.0, 520)
    softbox('Key', (-2.6, -3.0, 2.6), (0, 0, 0.5), 2.4, 1.6, 620, shadow=False)
    softbox('Fill', (3.2, -1.6, 1.6), (0, 0, 0.5), 2.0, 2.0, 200, shadow=False)
    softbox('Kante', (1.0, 3.0, 2.6), (0, 0, 0.6), 2.0, 1.0, 380, shadow=False)
    camera((-1.55, -5.6, 1.62), (0.02, 0, 0.47), lens=112)


def szene_luefter(a, M):
    sc = studio(a.size, round(a.size * 0.8), a.samples, a.vorschau)
    waermepumpe(M, rot=math.radians(-8))
    floor(size=8)
    softbox('Oben', (0, -0.6, 3.6), (0, 0, 0.5), 2.0, 2.0, 420)
    softbox('Key', (-2.0, -3.4, 2.6), (-0.2, 0, 0.5), 2.0, 1.4, 600, shadow=False)
    softbox('Streif', (2.4, -2.0, 0.9), (-0.2, 0, 0.5), 0.6, 2.4, 240, shadow=False)
    camera((-0.75, -2.4, 0.78), (-0.18, 0, 0.5), lens=85)


def szene_speicher(a, M):
    sc = studio(round(a.size * 0.8), a.size, a.samples, a.vorschau)
    speicher(M, rot=math.radians(-30))
    floor(size=8)
    softbox('Oben', (-0.3, -0.5, 3.4), (0, 0, 0), 2.0, 2.0, 460)
    softbox('Key', (-2.4, -2.8, 2.8), (0, 0, 0.6), 2.0, 2.0, 560, shadow=False)
    softbox('Fill', (2.8, -1.8, 1.4), (0, 0, 0.6), 1.6, 2.4, 200, shadow=False)
    softbox('Kante', (0.8, 2.6, 2.2), (0, 0, 0.7), 1.4, 2.0, 360, shadow=False)
    camera((-1.5, -4.8, 1.55), (0.0, 0, 0.6), lens=104)


def szene_wallbox(a, M):
    sc = studio(round(a.size * 0.8), a.size, a.samples, a.vorschau)
    wallbox(M, loc=(0, -0.055, 1.25), rot=0.0)
    wall(y=0.0)
    softbox('Key', (-1.4, -2.0, 2.6), (0, 0, 1.1), 1.4, 1.4, 380)
    softbox('Fill', (1.8, -2.0, 1.4), (0, 0, 1.0), 1.4, 1.4, 150, shadow=False)
    softbox('Streif', (0.9, -1.0, 2.8), (0, 0, 1.2), 0.4, 1.6, 110, shadow=False)
    camera((0.75, -2.7, 1.30), (0.06, 0, 0.96), lens=82)


def szene_module(a, M):
    sc = studio(a.size, round(a.size * 0.66), a.samples, a.vorschau)
    tilt = math.radians(32)
    root = empty('Feld', (0, 0, 0.0), (0, 0, math.radians(-22)))
    mods = []
    for i in range(3):
        x = (i - 1) * (1.134 + 0.02)
        y = 0.0
        mods.append(pv_module(f'm{i}', mats=M, loc=(x, y * math.cos(tilt), 0.35 + 0.0), rot=(tilt, 0, 0)))
    # Schienen unter den Modulen
    for k in (-0.5, 0.5):
        yy = k * 1.722 * 0.55
        mods.append(rbox('schiene', (3.6, 0.04, 0.04), 0.004, M['alu'],
                         (0, yy * math.cos(tilt), 0.35 + yy * math.sin(tilt) - 0.04), rot=(tilt, 0, 0)))
    parent(mods, root)
    floor(z=-0.45, size=12)
    nur_licht(softbox('Oben', (0.0, -0.5, 5.0), (0, 0, 0), 3.0, 3.0, 900))
    nur_licht(softbox('Key', (-3.0, -3.0, 3.0), (0, 0, 0.3), 2.4, 2.4, 520, shadow=False))
    nur_licht(softbox('Fill', (3.6, -2.0, 1.6), (0, 0, 0.3), 2.0, 2.0, 220, shadow=False))
    cam = camera((-1.6, -7.6, 4.4), (0.1, 0, 0.25), lens=54)
    # Spiegelrichtung der Kamera an der Modulfläche: dort liegt eine Verlaufskarte
    n = Vector((0, -math.sin(tilt), math.cos(tilt)))
    n.rotate(root.rotation_euler)
    v = (Vector((0.1, 0, 0.25)) - cam.location).normalized()
    r = v - 2 * v.dot(n) * n
    c = Vector((0.1, 0, 0.35)) + r * 7.0
    reflexkarte('Verlauf', c, -r, 9.0, 6.0, strength=1.6)
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35


def baum(M, loc, h=3.2, r=1.35):
    """Abstrakter Modellbaum: Kugelkrone auf schlankem Stamm, wie im Architekturmodell."""
    me = bpy.data.meshes.new('krone')
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r)
    bm.to_mesh(me)
    bm.free()
    k = link(bpy.data.objects.new('krone', me))
    k.location = (loc[0], loc[1], h)
    smooth(k)
    k.data.materials.append(M['modell'])
    st = cylinder('stamm', 0.09, h - r * 0.6, M['modell'], (loc[0], loc[1], (h - r * 0.6) / 2))
    return [k, st]


def auto(M, loc, rot=0.0):
    """Abstraktes Auto im Modellstil (weiß, dunkle Scheiben und Räder)."""
    root = empty('Auto', loc, (0, 0, rot))
    m = M['modell']
    parts = [rbox('auto-unten', (4.3, 1.82, 0.72), 0.26, m, (0, 0, 0.62), seg=8),
             rbox('auto-kabine', (2.5, 1.62, 0.62), 0.28, M['autoglas'], (-0.15, 0, 1.18), seg=8),
             rbox('auto-dach', (2.2, 1.5, 0.12), 0.06, m, (-0.15, 0, 1.47), seg=6)]
    for x in (-1.35, 1.35):
        for y in (-0.86, 0.86):
            parts.append(cylinder('rad', 0.36, 0.26, M['schwarz'], (x, y, 0.36), rot=(math.radians(90), 0, 0), bevel=0.04))
    return parent(parts, root)


def haus(M):
    """Weißes Architekturmodell: Satteldach mit Solarmodulen, Fenster, Carport mit Auto und Wallbox,
    Wärmepumpe vor der Hauswand, zwei Modellbäume, Sockelplatte."""
    m = M['modell']
    parts = []
    L, B, Hw = 10.0, 8.2, 5.6        # Länge (x), Tiefe (y), Traufhöhe
    pitch = math.radians(36)
    ov = 0.45                         # Dachüberstand
    base_t = 0.45
    parts.append(rbox('platte', (19.0, 15.0, base_t), 0.12, M['platte'], (2.4, 0.8, -base_t / 2)))
    parts.append(rbox('wand', (L, B, Hw), 0.02, m, (0, 0, Hw / 2)))
    rh = (B / 2 + ov) * math.tan(pitch)
    half = (B / 2 + ov) / math.cos(pitch)
    t = 0.22
    zc0 = Hw + rh / 2 - (ov * math.tan(pitch)) + 0.02
    for s in (-1, 1):
        cy = s * (B / 2 + ov) / 2
        parts.append(rbox('dach', (L + 2 * ov, half, t), 0.03, m, (0, cy, zc0 + t / 2 * math.cos(pitch)), rot=(-s * pitch, 0, 0)))
    for sx in (-1, 1):
        me = bpy.data.meshes.new('giebel')
        bm = bmesh.new()
        x = sx * L / 2
        top = Hw + (B / 2) * math.tan(pitch)
        vs = [bm.verts.new((x, -B / 2, Hw)), bm.verts.new((x, B / 2, Hw)), bm.verts.new((x, 0, top))]
        f = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        mv = [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, vec=Vector((-sx * 0.3, 0, 0)), verts=mv)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        g = link(bpy.data.objects.new('giebel', me))
        g.data.materials.append(m)
        parts.append(g)
    # Solarmodule auf der vorderen Dachfläche (Richtung -y)
    ny, nx = 2, 6
    mw, mh = 1.134, 1.722
    for j in range(ny):
        for i in range(nx):
            u = (i - (nx - 1) / 2) * (mw + 0.03)
            v = (j - (ny - 1) / 2) * (mh + 0.03) + 0.15
            yc = -(B / 2 + ov) / 2 + v * math.cos(pitch)
            zc = zc0 + t * math.cos(pitch) + 0.06 + v * math.sin(pitch)
            parts.append(pv_module(f'dach{i}{j}', mats=M, loc=(u, yc, zc), rot=(pitch, 0, 0)))
    def fenster_vorn(x, z, w, h):
        parts.append(rbox('fenster', (w, 0.08, h), 0.02, M['fenster'], (x, -B / 2 + 0.02, z)))
        parts.append(rbox('bank', (w + 0.2, 0.18, 0.08), 0.02, m, (x, -B / 2 - 0.06, z - h / 2 - 0.04)))
    def fenster_seite(y, z, w, h):
        parts.append(rbox('fenster', (0.08, w, h), 0.02, M['fenster'], (L / 2 - 0.02, y, z)))
        parts.append(rbox('bank', (0.18, w + 0.2, 0.08), 0.02, m, (L / 2 + 0.06, y, z - h / 2 - 0.04)))
    for x in (-3.3, 0.0, 3.3):
        fenster_vorn(x, 4.0, 1.5, 1.4)
    fenster_vorn(-3.3, 1.5, 1.5, 1.7)
    fenster_vorn(3.3, 1.5, 2.6, 2.3)
    parts.append(rbox('tuer', (1.1, 0.08, 2.25), 0.02, M['anthrazit'], (-0.6, -B / 2 + 0.02, 1.13)))
    fenster_seite(1.6, 4.0, 1.4, 1.3)
    fenster_seite(-2.2, 4.0, 1.4, 1.3)
    # Carport an der rechten Seite (+x)
    cx0, cx1 = L / 2 + 0.15, L / 2 + 4.0
    for y in (-B / 2 + 0.35, B / 2 - 0.35):
        parts.append(rbox('stuetze', (0.18, 0.18, 2.7), 0.02, m, (cx1 - 0.12, y, 1.35)))
    parts.append(rbox('carportdach', (cx1 - cx0 + 0.35, B + 0.2, 0.2), 0.04, m, ((cx0 + cx1) / 2 + 0.1, 0.0, 2.8)))
    parts.append(auto(M, (L / 2 + 2.15, -0.4, 0.0), rot=math.radians(90)))
    wb = wallbox(M, loc=(L / 2 + 0.09, -2.55, 1.45), rot=math.radians(90), cable=False)
    wb.scale = (2.2, 2.2, 2.2)
    wp = waermepumpe(M, loc=(-3.0, -B / 2 - 0.62, 0.0), rot=0.0, scale=1.35)
    parts += [wb, wp]
    for loc, h, r in (((-5.6, -4.6), 3.0, 1.15), ((9.6, 5.2), 3.6, 1.35)):
        parts += baum(M, loc, h, r)
    return parts


def szene_haus(a, M):
    sc = studio(a.size, round(a.size * 0.5625), a.samples, a.vorschau)
    sc.view_settings.exposure = -0.35
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.42
    haus(M)
    floor(z=-0.45, size=34)
    sun = bpy.data.lights.new('Sonne', 'SUN')
    sun.energy = 4.2
    sun.angle = math.radians(3)
    sun.color = (1.0, 0.975, 0.94)
    so = link(bpy.data.objects.new('Sonne', sun))
    so.location = (-20.0, -8.0, 30.0)
    aim(so, (0, 0, 0))
    softbox('Himmel', (-10, -24, 20), (2, 0, 3), 16, 10, 14000, shadow=False)
    softbox('Gegenlicht', (16, 18, 14), (2, 0, 3), 10, 10, 3000, shadow=False)
    camera((23.0, -43.0, 21.0), (2.0, 0.6, 2.5), lens=60)


def szene_wallbox2(a, M):
    """Wallbox von links vorn, etwas näher: Lichtring, Glasfront und Kabelbogen, Licht von oben links."""
    sc = studio(round(a.size * 0.8), a.size, a.samples, a.vorschau)
    wallbox(M, loc=(0, -0.055, 1.25), rot=0.0)
    wall(y=0.0)
    softbox('Key', (-1.8, -1.6, 2.6), (0, 0, 1.15), 1.2, 1.2, 360)
    # Aufhellung weit seitlich, damit sie sich nicht als helle Fläche in der Glasfront spiegelt
    softbox('Fill', (2.4, -0.7, 1.15), (0, 0, 1.0), 1.4, 1.4, 150, shadow=False)
    softbox('Streif', (-0.6, -0.9, 2.9), (0, 0, 1.2), 0.3, 1.4, 90, shadow=False)
    camera((-0.95, -2.35, 1.42), (0.08, 0, 0.98), lens=78)


def szene_speicherwahl(a, M):
    """Speicher mit 2, 3 oder 4 Modulen, immer gleiche Kamera: Beim Umschalten auf der Seite wächst er sichtbar."""
    sc = studio(round(a.size * 0.8), a.size, a.samples, a.vorschau)
    speicher(M, rot=math.radians(-30), modules=a.module)
    floor(size=8)
    softbox('Oben', (-0.3, -0.5, 3.6), (0, 0, 0), 2.0, 2.0, 520)
    softbox('Key', (-2.4, -2.8, 2.8), (0, 0, 0.7), 2.0, 2.0, 560, shadow=False)
    softbox('Fill', (2.8, -1.8, 1.4), (0, 0, 0.7), 1.6, 2.4, 200, shadow=False)
    softbox('Kante', (0.8, 2.6, 2.4), (0, 0, 0.8), 1.4, 2.0, 420, shadow=False)
    camera((-1.6, -5.4, 1.75), (0.0, 0, 0.74), lens=88)


def szene_modul(a, M):
    """Nahaufnahme einer Modulecke: Rahmen, Glas mit weichem Lichtverlauf, Zellen."""
    sc = studio(a.size, round(a.size * 0.5625), a.samples, a.vorschau)
    tilt = math.radians(28)
    root = empty('Feld', (0, 0, 0), (0, 0, math.radians(-18)))
    parent([pv_module('m0', mats=M, loc=(0, 0, 0.3), rot=(tilt, 0, 0)),
            pv_module('m1', mats=M, loc=(1.154, 0, 0.3), rot=(tilt, 0, 0))], root)
    nur_licht(softbox('Oben', (0.0, -0.5, 4.0), (0, 0, 0), 3.0, 3.0, 700))
    nur_licht(softbox('Key', (-2.6, -2.6, 2.4), (0, 0, 0.3), 2.0, 2.0, 420, shadow=False))
    ziel = Vector((-0.42, -0.28, 0.06))
    cam = camera((-1.75, -1.85, 0.42), ziel, lens=42)
    n = Vector((0, -math.sin(tilt), math.cos(tilt)))
    n.rotate(root.rotation_euler)
    v = (ziel - cam.location).normalized()
    r = v - 2 * v.dot(n) * n
    reflexkarte('Verlauf', ziel + r * 5.0, -r, 8.0, 5.0, strength=2.4)
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.3


def szene_luefter2(a, M):
    """Wärmepumpe nah von schräg vorn: Lamellen, Ansauggitter an der Seite, Deckel."""
    sc = studio(a.size, round(a.size * 0.75), a.samples, a.vorschau)
    waermepumpe(M, rot=math.radians(-34))
    floor(size=8)
    softbox('Oben', (-0.4, -0.6, 3.6), (0, 0, 0), 2.6, 2.0, 480)
    softbox('Key', (-2.6, -2.4, 2.2), (0, 0, 0.5), 2.0, 1.6, 560, shadow=False)
    softbox('Kante', (1.4, 2.6, 2.4), (0, 0, 0.6), 2.0, 1.0, 420, shadow=False)
    camera((-1.45, -2.55, 1.25), (-0.12, -0.05, 0.52), lens=62)


def szene_hero(a, M):
    """Hausmodell im warmen, tiefen Abendlicht für den dunklen Einstieg (Hintergrund durchsichtig)."""
    sc = studio(a.size, round(a.size * 0.5625), a.samples, a.vorschau)
    sc.view_settings.exposure = -0.2
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.16
    haus(M)
    floor(z=-0.45, size=34)
    sun = bpy.data.lights.new('Sonne', 'SUN')
    sun.energy = 5.0
    sun.angle = math.radians(2)
    sun.color = (1.0, 0.74, 0.48)
    so = link(bpy.data.objects.new('Sonne', sun))
    so.location = (-30.0, -16.0, 9.0)
    aim(so, (0, 0, 0))
    softbox('Himmel', (-10, -24, 20), (2, 0, 3), 16, 10, 2400, shadow=False)
    li = softbox('Kante', (18, 22, 12), (2, 0, 3), 12, 10, 7000, shadow=False)
    li.data.color = (0.75, 0.85, 1.0)
    camera((20.5, -38.0, 15.5), (2.2, 0.8, 2.6), lens=60)


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def schritt(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


# Himmel über den Tag: (Stunde, Horizont, Zenit) in linearen Farben
HIMMEL = [(6.0, (0.95, 0.62, 0.48), (0.30, 0.38, 0.62)), (8.0, (0.95, 0.85, 0.75), (0.45, 0.62, 0.88)),
          (12.0, (0.80, 0.90, 0.98), (0.36, 0.60, 0.95)), (17.0, (0.92, 0.88, 0.80), (0.40, 0.58, 0.88)),
          (19.0, (1.00, 0.52, 0.26), (0.24, 0.32, 0.60)), (20.0, (0.40, 0.22, 0.20), (0.06, 0.09, 0.22)),
          (21.0, (0.04, 0.06, 0.12), (0.012, 0.018, 0.05)), (23.0, (0.03, 0.045, 0.09), (0.01, 0.014, 0.04))]


def himmel(h):
    for (h0, a0, z0), (h1, a1, z1) in zip(HIMMEL, HIMMEL[1:]):
        if h <= h1:
            t = max(0.0, (h - h0) / (h1 - h0))
            return mix(a0, a1, t), mix(z0, z1, t)
    return HIMMEL[-1][1], HIMMEL[-1][2]


def hohlkehle(name, mat, r=7.0, breite=80.0, tiefe=60.0, hoehe=40.0):
    """Studio-Hohlkehle: Boden geht in einer Rundung in die Rückwand über (lokal: Wand bei +y)."""
    bm = bmesh.new()
    prof = [(-tiefe, 0.0), (0.0, 0.0)] + [(r * math.sin(math.pi / 2 * i / 24), r * (1 - math.cos(math.pi / 2 * i / 24))) for i in range(1, 25)] + [(r, hoehe)]
    L = [bm.verts.new((-breite / 2, y, z)) for y, z in prof]
    R = [bm.verts.new((breite / 2, y, z)) for y, z in prof]
    for i in range(len(prof) - 1):
        bm.faces.new((L[i], R[i], R[i + 1], L[i + 1]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    smooth(ob)
    ob.data.materials.append(mat)
    return ob


def szene_tag(a, M):
    """Bildfolge für die Scroll-Szene (16:9, Haus rechts der Mitte): dasselbe Hausmodell von 6:30 bis 22 Uhr. Sonne wandert von Ost über Süd nach West,
    nach Sonnenuntergang leuchten die Fenster, Licht an der Haustür und im Carport. Hintergrund: Hohlkehle in Himmelsfarbe."""
    sc = studio(a.size, round(a.size * 9 / 16), a.samples, a.vorschau)   # 16:9, füllt die Bühne über die ganze Breite
    sc.render.film_transparent = False
    haus(M)
    # Hintergrund-Material: unten Boden (wird vom Licht beleuchtet), oben Himmelsverlauf als Leuchten
    m = bpy.data.materials.new('Himmel')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (0.62, 0.62, 0.60, 1)
    p.inputs['Roughness'].default_value = 1.0
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    hoch = nt.nodes.new('ShaderNodeMapRange')
    hoch.inputs['From Min'].default_value = 0.8
    hoch.inputs['From Max'].default_value = 18.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[1].position = 1.0
    maske = nt.nodes.new('ShaderNodeMapRange')
    maske.inputs['From Min'].default_value = 0.3
    maske.inputs['From Max'].default_value = 3.0
    staerke = nt.nodes.new('ShaderNodeMath')
    staerke.operation = 'MULTIPLY'
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], hoch.inputs['Value'])
    nt.links.new(hoch.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], p.inputs['Emission Color'])
    nt.links.new(sep.outputs['Z'], maske.inputs['Value'])
    nt.links.new(maske.outputs['Result'], staerke.inputs[0])
    nt.links.new(staerke.outputs['Value'], p.inputs['Emission Strength'])
    kehle = hohlkehle('Kehle', m)
    blick = Vector((2.0 - 23.0, 0.6 + 43.0, 0)).normalized()
    kehle.rotation_euler = (0, 0, math.atan2(-blick.x, blick.y))
    kehle.location = Vector((2.0, 0.6, -0.45)) + blick * 16.0
    sun = bpy.data.lights.new('Sonne', 'SUN')
    sun.angle = math.radians(2.5)
    so = link(bpy.data.objects.new('Sonne', sun))
    tuer = bpy.data.lights.new('Tür', 'POINT')
    tuer.color = (1.0, 0.72, 0.42)
    tuer.shadow_soft_size = 0.2
    to = link(bpy.data.objects.new('Tür', tuer))
    to.location = (-0.6, -8.2 / 2 - 0.7, 2.6)
    carport = bpy.data.lights.new('Carport', 'POINT')
    carport.color = (1.0, 0.75, 0.48)
    carport.shadow_soft_size = 0.3
    co = link(bpy.data.objects.new('Carport', carport))
    co.location = (10.0 / 2 + 2.0, -0.4, 2.45)
    fill = softbox('Himmel', (-10, -24, 20), (2, 0, 3), 16, 10, 12000, shadow=False)
    # Haus rechts der Mitte (Objektivverschiebung, Perspektive bleibt gleich): links ist Platz für die Texte der Seite
    camera((23.0, -43.0, 21.0), (2.0, 0.6, 2.6), lens=47, shift=(-0.15, 0.02))
    fenster = M['fenster'].node_tree.nodes['Principled BSDF']
    fenster.inputs['Emission Color'].default_value = (1.0, 0.70, 0.40, 1)
    welt = sc.world.node_tree.nodes['Background']
    stunden = [float(x) for x in a.stunden.split(',')]
    base, ext = os.path.splitext(os.path.abspath(a.out))
    for i, h in enumerate(stunden):
        e = 55.0 * math.sin(math.pi * (h - 6.5) / 13.0) if 6.5 <= h <= 19.5 else -10.0
        az = math.radians(90.0 + 180.0 * (h - 6.5) / 13.0)
        el = math.radians(max(e, 1.0))
        richt = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
        richt = Vector((richt.x, -richt.y, richt.z))      # Süden liegt bei -y (vordere Dachfläche)
        so.location = Vector((2.0, 0.6, 0.0)) + richt * 40.0
        aim(so, (2.0, 0.6, 0.0))
        tag = schritt(-2.0, 14.0, e)
        warm = 1.0 - schritt(6.0, 30.0, e)
        sun.energy = 4.4 * schritt(-1.0, 12.0, e)
        sun.color = mix((1.0, 0.97, 0.93), (1.0, 0.62, 0.36), warm)
        nacht = schritt(19.2, 20.6, h)
        fenster.inputs['Emission Strength'].default_value = 5.5 * nacht
        tuer.energy = 90.0 * nacht
        carport.energy = 140.0 * nacht
        fill.data.energy = 12000.0 * tag + 600.0
        hz, ze = himmel(h)
        ramp.color_ramp.elements[0].color = (*hz, 1)
        ramp.color_ramp.elements[1].color = (*ze, 1)
        staerke.inputs[1].default_value = 1.0
        welt.inputs['Strength'].default_value = 0.10 + 0.32 * tag
        sc.view_settings.exposure = -0.35 + 0.75 * nacht
        sc.render.filepath = f'{base}-{i:02d}{ext}'
        bpy.ops.render.render(write_still=True)
        print('gespeichert', sc.render.filepath, h, flush=True)


SZENEN = {'waermepumpe': szene_waermepumpe, 'luefter': szene_luefter, 'speicher': szene_speicher,
          'wallbox': szene_wallbox, 'module': szene_module, 'haus': szene_haus, 'hero': szene_hero,
          'speicherwahl': szene_speicherwahl, 'wallbox2': szene_wallbox2, 'modul': szene_modul, 'luefter2': szene_luefter2, 'tag': szene_tag}


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('motiv', choices=sorted(SZENEN))
    ap.add_argument('--out', required=True)
    ap.add_argument('--size', type=int, default=1600)
    ap.add_argument('--samples', type=int, default=160)
    ap.add_argument('--vorschau', action='store_true')
    ap.add_argument('--module', type=int, default=3, help='speicherwahl: Zahl der Akkumodule (2, 3 oder 4)')
    ap.add_argument('--stunden', default='6.5,8,10,12,14,16,17.5,18.5,19.25,20,20.75,21.5',
                    help='tag: Uhrzeiten der Bilder (Dezimalstunden), je Bild <out>-NN.png')
    a = ap.parse_args(argv)

    class Materialien(dict):
        """Jede Szene ruft zuerst studio() auf (setzt alles zurück); die Materialien entstehen erst danach."""
        def __getitem__(self, k):
            if not len(self):
                self.update(common_mats())
            return dict.__getitem__(self, k)

    SZENEN[a.motiv](a, Materialien())
    if a.motiv == 'tag':          # rendert seine Bildfolge selbst
        return
    sc = bpy.context.scene
    sc.render.filepath = os.path.abspath(a.out)
    bpy.ops.render.render(write_still=True)
    print('gespeichert', a.out)


if __name__ == '__main__':
    main()
