"""Rechnet die weichen Schatten (Umgebungsverdeckung) in eine Textur und schreibt das GLB.  python -I backen.py <ordner mit modell.blend> [samples]"""
import bpy, sys, math
import numpy as np
from mathutils import Vector
OUT = sys.argv[1].rstrip('/')+'/'; SM = int(sys.argv[2]) if len(sys.argv) > 2 else 32
bpy.ops.wm.open_mainfile(filepath=OUT+'modell.blend'); sc = bpy.context.scene; O = bpy.data.objects
sc.render.engine = 'CYCLES'; sc.cycles.samples = SM; sc.render.bake.margin = 6; sc.render.bake.use_clear = True
w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 1.6
# Zelle im 2048er-Atlas je Teil: (x, y, Größe)
Z = {'zugmaschine': (0, 0, 1024), 'container': (1024, 0, 1024), 'auflieger': (0, 1024, 512), 'tuer_vl': (512, 1024, 256), 'tuer_vr': (768, 1024, 256), 'tuer_hl': (512, 1280, 256), 'tuer_hr': (768, 1280, 256),
     'rad_v_l': (0, 1536, 256), 'rad_h0_l': (256, 1536, 256), 'haken': (512, 1536, 256)}
atlas = np.ones((2048, 2048), np.float32)
def nur(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
for o in list(O):
    me = o.data
    if 'UVMap' not in me.uv_layers: me.uv_layers.new(name='UVMap')
for n in Z:
    me = O[n].data; me.uv_layers.new(name='AO'); me.uv_layers.active = me.uv_layers['AO']; nur(O[n]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=0.); bpy.ops.object.mode_set(mode='OBJECT')
for n in ('kran', 'kette', 'kran_wort', 'ch_wort', 'unterzeile'): O[n].data.uv_layers.new(name='AO')
CONT = ('container', 'tuer_vl', 'tuer_vr', 'tuer_hl', 'tuer_hr')
bpy.ops.mesh.primitive_plane_add(size=1); boden = bpy.context.object; boden.name = 'boden'; boden.scale = (14, 6, 1); boden.location = (-1, 0, 0); mb = bpy.data.materials.new('mb'); mb.use_nodes = True; boden.data.materials.append(mb)
def backe(o, g):
    im = bpy.data.images.new('b', g[0], g[1], float_buffer=False); im.colorspace_settings.name = 'Non-Color'; ns = []
    for s in o.material_slots:
        t = s.material.node_tree; nd = t.nodes.new('ShaderNodeTexImage'); nd.image = im; t.nodes.active = nd; ns.append((t, nd))
    nur(o); bpy.ops.object.bake(type='AO', margin=6)
    a = np.empty(g[0]*g[1]*4, np.float32); im.pixels.foreach_get(a); a = a.reshape(g[1], g[0], 4)[..., 0].copy()
    for t, nd in ns: t.nodes.remove(nd)
    bpy.data.images.remove(im); return a
def sicht(namen):
    for o in O: o.hide_render = o.name not in namen
lkw = [o.name for o in O if o.name.startswith(('zug', 'auf', 'rad'))]
for n, (x, y, g) in Z.items():
    if n in CONT: sicht(CONT)
    elif n == 'haken': sicht(('haken',))
    else:
        sicht((*lkw, *CONT, 'boden'))
        for c in CONT: O[c].location += Vector((-3.03, 0, 1.24))
    atlas[y:y+g, x:x+g] = backe(O[n], (g, g))
    if n not in CONT and n != 'haken':
        if n == 'zugmaschine': schatten = backe(boden, (512, 224))
        for c in CONT: O[c].location -= Vector((-3.03, 0, 1.24))
    uv = O[n].data.uv_layers['AO'].data; a = np.empty(len(uv)*2, np.float32); uv.foreach_get('uv', a); a = a.reshape(-1, 2)*g/2048+np.array([x, y])/2048; uv.foreach_set('uv', a.astype(np.float32).ravel()); print(n, flush=True)
def speichere(a, n):
    im = bpy.data.images.new(n, a.shape[1], a.shape[0]); im.colorspace_settings.name = 'Non-Color'; p = np.ones((*a.shape, 4), np.float32); p[..., :3] = a[..., None]; im.pixels.foreach_set(p.ravel()); im.filepath_raw = OUT+n+'.png'; im.file_format = 'PNG'; im.save()
speichere(atlas, 'ao'); speichere(schatten, 'schatten'); O.remove(boden)
for o in O: o.hide_render = False; o.data.uv_layers.active = o.data.uv_layers['UVMap']; o.data.uv_layers['UVMap'].active_render = True
bpy.ops.wm.save_as_mainfile(filepath=OUT+'gebacken.blend')
bpy.ops.export_scene.gltf(filepath=OUT+'modell_roh.glb', export_format='GLB', export_yup=True, export_apply=True, export_materials='EXPORT', export_animations=False)
