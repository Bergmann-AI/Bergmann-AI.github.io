"""Bilder aus dem 3D-Modell.  python -I lkw_bild.py <gebacken.blend> <seite.png> <aus.png> <breite> <samples> [schraeg|seite|haken]"""
import bpy, sys, math
from mathutils import Vector
B, SEITE, ZIEL, W, SM = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); bpy.ops.wm.open_mainfile(filepath=B); ART = sys.argv[6] if len(sys.argv) > 6 else 'schraeg'; sc = bpy.context.scene; O = bpy.data.objects
for n in ('container', 'tuer_vl', 'tuer_vr', 'tuer_hl', 'tuer_hr'): O[n].location += Vector((-3.03, 0, 1.24))
for n in ('kran', 'kette', 'haken', 'kran_wort', 'ch_wort', 'unterzeile'): O[n].hide_render = True
bpy.data.materials['orange'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (1., .068, 0, 1)
t = bpy.data.materials['seite'].node_tree; b = t.nodes['Principled BSDF']; i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(SEITE); u = t.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; t.links.new(u.outputs[0], i.inputs[0]); t.links.new(i.outputs[0], b.inputs['Base Color'])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.90, .91, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
def fl(p, z, g, e, c=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = g; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(z)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
fl((0, -10, 9), (-1, 0, 1.5), (14, 3), 2600); fl((11, -3, 5), (2, 0, 2), (3, 7), 1100); fl((-10, -8, 4), (-3, 0, 2), (3, 6), 700); fl((2, 2, 11), (0, 0, 2), (12, 2), 900)
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.is_shadow_catcher = True
c = bpy.data.cameras.new('c'); c.lens = 62; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); co.location = (13.4, -13.0, 2.5); z = Vector((-.55, 0, 1.92)); co.rotation_euler = (z-co.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
HOCH = .54
if ART != 'schraeg':
    c.type = 'ORTHO'
    if ART == 'seite': co.location = (-1.02, -30, 1.98); co.rotation_euler = (math.pi/2, 0, 0); c.ortho_scale = 10.9; HOCH = 760/1920
    else:
        for o in O:
            if o.type == 'MESH' and o.name != 'haken': o.hide_render = True
        for n in ('orange', 'kran'): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.80, .79, .75, 1)
        O['haken'].hide_render = False; m = min(v.co.z for v in O['haken'].data.vertices); HOCH = 1100/560; co.location = (8, -30, m+1.12+2); co.rotation_euler = (Vector((0, 0, m+1.12))-co.location).to_track_quat('-Z', 'Y').to_euler(); c.ortho_scale = 2.36
        fl((-3, -6, m+4), (0, 0, m+1), (3, 3), 500)
sc.render.engine = 'CYCLES'; sc.cycles.samples = SM; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.render.film_transparent = True; sc.render.resolution_x = W; sc.render.resolution_y = round(W*HOCH); sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = -.55
sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = ZIEL; bpy.ops.render.render(write_still=True)
