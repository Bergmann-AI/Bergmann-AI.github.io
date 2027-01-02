"""Setzt das Haus zusammen, rechnet weiche Schatten und schreibt die Dateien für die Website.
  python -I haus.py modell  <arbeitsordner>              baut alles und speichert modell.blend und modell_roh.glb
  python -I haus.py teil    <arbeitsordner> buchstabe_m,sparren  baut nur einzelne Teile neu (das gerechnete Licht der Wände bleibt gültig)
  python -I haus.py backen  <arbeitsordner> ao|eg|og  <samples>    Licht auf den Wänden (Atlas)
  python -I haus.py boden   <arbeitsordner> ao|wohnen|kueche|og <samples>   Licht auf dem Boden (von oben)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from teile import *
TUN, OUT = sys.argv[1], sys.argv[2].rstrip('/')+'/'
ATLAS = ('waende', 'schalung', 'schornstein', 'dachfenster'); GROSS = {'ziegel_nah': 8, 'ziegel_fern': 8, 'ziegel_l': 8, 'ziegel_r': 8, 'ziegel_gross': 8, 'firstziegel': 8, 'firstende': 8, 'amsel': 20, 'amsel_rumpf': 20, 'amsel_fluegel_l': 20, 'amsel_fluegel_r': 20}
def nur(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for q in o: q.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
def flaeche(name, pts, m):
    bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in pts]); o = neu(name, bm, m); uv_meter(o); return o
def dachkoerper():
    """Dach als einfacher Körper, damit es beim Rechnen Schatten wirft"""
    P = [lege(kiste(-DL/2, DL/2, -.02, SL+.10, .02, D_LATTE+.05, 'dunkel', 0), dachmatrix(0, 0, 0, s)) for s in (1, -1)]; o = fuege(P, 'dachkoerper'); return o
def ecke_ao(ziel, helfer, sm=48, d=.12):
    """Weiche Schatten je Eckpunkt rechnen und als (ao, ao) in die zweite UV-Ebene schreiben"""
    me = ziel.data; ca = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; SC = bpy.context.scene
    if SC.world is None: SC.world = bpy.data.worlds.new('w')
    SC.world.light_settings.distance = d; SC.render.engine = 'CYCLES'; SC.cycles.samples = sm; SC.render.bake.target = 'VERTEX_COLORS'
    for o in bpy.data.objects: o.hide_render = o is not ziel and o not in helfer
    nur(ziel); bpy.ops.object.bake(type='AO'); a = np.empty(len(me.vertices)*4, np.float32); ca.data.foreach_get('color', a); a = a.reshape(-1, 4)[:, 0]; uv = me.uv_layers.get('AO') or me.uv_layers.new(name='AO')
    for i, l in enumerate(me.loops): uv.data[i].uv = (float(a[l.vertex_index]),)*2
    me.color_attributes.remove(me.color_attributes['ao']); SC.render.bake.target = 'IMAGE_TEXTURES'; return float(a.mean())
def ausgeben():
    O = bpy.data.objects
    bpy.ops.wm.save_as_mainfile(filepath=OUT+'modell.blend')
    for n, k in GROSS.items(): O[n].data.transform(Matrix.Scale(k, 4))
    for o in O:
        if o.type == 'MESH':
            ls = o.data.uv_layers; namen = [l.name for l in ls]; assert namen[0] == 'UVMap' or 'glas' in o.name, (o.name, namen)
            print(f"{o.name:18s}{sum(len(p.vertices)-2 for p in o.data.polygons):7d}  {namen}  {[m.name for m in o.data.materials]}")
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT+'modell_roh.glb', export_format='GLB', export_yup=True, export_apply=True, export_materials='EXPORT', export_animations=False, export_cameras=False, export_lights=False)
def ziegel_schatten(namen):
    """weiche Schatten der Ziegel: jeweils die Mitte einer kleinen Fläche rechnen"""
    O = bpy.data.objects
    for n in namen:
        H = []
        for r in (-1, 0, 1):
            for c in (-1, 0, 1):
                if (r, c) == (0, 0) or (n.endswith('_l') and c < 0) or (n.endswith('_r') and c > 0): continue
                h = bpy.data.objects.new('h', O['ziegel_fern'].data); h.matrix_world = Matrix.Translation((c*DX, r*DS, 0)); bpy.context.scene.collection.objects.link(h); H.append(h)
        H.append(kiste(-1, 1, -1, 1, -.07, -.05, 'dunkel', 0)); bpy.context.view_layer.update(); print(n, 'Schatten', round(ecke_ao(O[n], H), 3))
        for h in H: bpy.data.objects.remove(h)
        if n != 'ziegel_gross':                            # Seitenwände liegen verlegt in der Fuge: dunkel, sonst funkeln sie im Abendlicht
            me = O[n].data; uv = me.uv_layers['AO'].data; rand = (0., {'ziegel_nah': U_NAH, 'ziegel_l': U_RAND}.get(n, U_FERN)[-1]); k = 0
            for p in me.polygons:
                X = [me.vertices[i].co.x for i in p.vertices]
                if any(max(abs(x-r) for x in X) < 1e-5 for r in rand):
                    k += 1
                    for l in p.loop_indices: uv[l].uv = (.06, .06)
            assert k == 2, (n, 'Seitenwände', k)
    for o in O: o.hide_render = False
ZIEGEL = {'ziegel_nah': lambda: ziegel(U_NAH, name='ziegel_nah'), 'ziegel_fern': lambda: ziegel(U_FERN, rundung=False, name='ziegel_fern'), 'ziegel_l': lambda: ziegel(U_RAND, rundung=False, name='ziegel_l', kante='l'), 'ziegel_r': lambda: ziegel(U_FERN, rundung=False, name='ziegel_r', kante='r'),
  'ziegel_gross': lambda: ziegel(np.linspace(0, .25, 45), V=[0, .02, .05, .1, .15, .2, .25, .3, .33, .34]+[.344+i*.003 for i in range(14)]+[.39, .40, .41, ZL], hero=True, name='ziegel_gross')}
if TUN == 'teil':
    bpy.ops.wm.open_mainfile(filepath=OUT+'modell.blend'); O = bpy.data.objects; M.update({m.name: m for m in bpy.data.materials}); materialien()
    for n in sys.argv[3].split(','):
        licht = np.ones(len(O[n].data.loops)*2, np.float32); O[n].data.uv_layers['AO'].data.foreach_get('uv', licht)
        for q in (n, 'glas_d1', 'glas_d2') if n == 'dachfenster' else (n,): me = O[q].data; bpy.data.objects.remove(O[q]); bpy.data.meshes.remove(me)
        ZIEGEL.get(n, globals().get({'sparren': 'sparrenpaar'}.get(n, n)))()
        for o in [O[q] for q in ((n, 'glas_d1', 'glas_d2') if n == 'dachfenster' else (n,))]:
            if 'UVMap' not in o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
            u = o.data.uv_layers.new(name='AO'); gleich = o.name in ATLAS and len(licht) == len(u.data)*2; assert gleich or o.name not in ATLAS, n+': Form hat sich geändert, Licht neu backen'
            u.data.foreach_set('uv', licht if gleich else np.ones(len(u.data)*2, np.float32)); o.data.uv_layers.active = o.data.uv_layers['UVMap']      # gleiche Form: gerechnetes Licht bleibt
        if n in ZIEGEL: ziegel_schatten([n]); O[n].data.uv_layers.active = O[n].data.uv_layers['UVMap']
    ausgeben()
elif TUN == 'modell':
    neustart(); SC = bpy.context.scene; materialien(); L = waende(); fuege(L[:3], 'waende'); f1, g1 = fensterteile(OEFF, 'fenster'); f2, g2 = fensterteile(OEFF_GIEBEL, 'fenster_giebel'); fuege([f1, f2], 'fenster')
    dachstuhl_fest(); schalung(); rinne(); schornstein(); dachfenster(); schienen()
    # Teile, die oft vorkommen (am Ursprung)
    sparrenpaar(); daemmplatte(); latten(); modul(); N = 25
    [f() for f in ZIEGEL.values()]; firstziegel(); firstziegel('firstende', ende=True)
    buchstabe_m(); buchstabe_s(); buchstabe_l(); e_latten(); amsel(); amsel_flug()
    O = bpy.data.objects
    for o in O:
        if o.type == 'MESH' and 'UVMap' not in o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    ziegel_schatten(ZIEGEL)
    print('Amsel', round(ecke_ao(O['amsel'], [], 48, .06), 3)); [ecke_ao(O[n], [O['amsel_rumpf'], O['amsel_fluegel_l'], O['amsel_fluegel_r']], 32, .06) for n in ('amsel_rumpf', 'amsel_fluegel_l', 'amsel_fluegel_r')]
    # Sparren unterteilen, damit der Verlauf nach innen dunkler werden kann
    for o in O: o.hide_render = False
    # Atlas für Wände, Schalung, Schornstein, Dachfenster
    A = [O[n] for n in ATLAS]
    for o in A: o.data.uv_layers.new(name='AO'); o.data.uv_layers.active = o.data.uv_layers['AO']
    nur(*A); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(50), island_margin=.0, area_weight=0.); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.0022, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    for o in O:
        if o.type == 'MESH' and 'AO' not in o.data.uv_layers:
            u = o.data.uv_layers.new(name='AO'); u.data.foreach_set('uv', np.ones(len(u.data)*2, np.float32))
        if o.type == 'MESH': o.data.uv_layers.active = o.data.uv_layers['UVMap'] if 'UVMap' in o.data.uv_layers else o.data.uv_layers[0]
    ausgeben()
else:
    WAS, SM = sys.argv[3], int(sys.argv[4]); bpy.ops.wm.open_mainfile(filepath=OUT+'modell.blend'); SC = bpy.context.scene; O = bpy.data.objects; SC.render.engine = 'CYCLES'; SC.cycles.samples = SM; SC.render.threads_mode = 'FIXED'; SC.render.threads = int(os.environ.get('FAEDEN', '4'))
    for m in bpy.data.materials: M[m.name] = m
    HAUS = ['waende', 'decke', 'fenster', 'schalung', 'rinne', 'schornstein', 'dachfenster', 'pfetten']; WEG = [o.name for o in O if o.name not in HAUS and not o.name.startswith('glas')]
    for n in WEG: bpy.data.objects.remove(O[n])
    dk = dachkoerper(); sp = None; w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1. if WAS == 'ao' else 0.
    if WAS != 'ao':
        import importlib.util; spec = importlib.util.spec_from_file_location('innen', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'innen.py')); inn = importlib.util.module_from_spec(spec); spec.loader.exec_module(inn)
        for k, v in M.items(): inn.M[k] = v
        _, lampen = inn.zimmer(); W = lambda p: p.x < -1.15 and p.z < 2.8
        for l in lampen:
            p = l.location; da = {'eg': p.z < 2.8, 'og': p.z > 2.8, 'wohnen': W(p), 'kueche': p.z < 2.8 and not W(p)}[WAS]; l.hide_render = not da
        M['schirm'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.
        for m in bpy.data.materials:
            if m.name == 'schirm': m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .0; m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .35
    for o in O:
        if o.name.startswith('glas'): o.hide_render = True
    if TUN == 'backen':
        G = 2048 if WAS == 'ao' else 1024; boden = kiste(-40, 40, -40, 40, -.02, 0, 'stein', 0); im = bpy.data.images.new('b', G, G, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; SC.render.bake.margin = 10; SC.render.bake.use_clear = False; A = [O[n] for n in ATLAS]
        for m in {s.material for o in A for s in o.material_slots}: nd = m.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; m.node_tree.nodes.active = nd
        for o in A: o.data.uv_layers.active = o.data.uv_layers['AO']; o.data.uv_layers['AO'].active_render = True
        SC.world.light_settings.distance = 3.2; first = True
        for o in A:
            nur(o)
            if WAS == 'ao': bpy.ops.object.bake(type='AO', margin=10)
            else: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=10)
        a = np.empty(G*G*4, np.float32); im.pixels.foreach_get(a); a = a.reshape(G, G, 4)[::-1, :, :3]; np.save(OUT+f'atlas_{WAS}.npy', a.astype(np.float16)); print('Atlas', WAS, a.mean(), a.max())
    else:
        GR = 36.; cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); SC.collection.objects.link(co); SC.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = GR; co.location = (0, 0, 60); cam.clip_end = 100
        mat('weiss', (255, 255, 255), 0, 1.); bo = kiste(-60, 60, -60, 60, -.02, 0, 'weiss', 0)
        for o in O:
            if o.type == 'MESH' and o is not bo: o.visible_camera = False
        G = 1024 if WAS in ('ao', 'og') else 2048; SC.render.resolution_x = SC.render.resolution_y = G; SC.cycles.use_denoising = True; SC.render.image_settings.file_format = 'OPEN_EXR'; SC.render.image_settings.color_depth = '16'; SC.render.filepath = OUT+f'boden_{WAS}.exr'; bpy.ops.render.render(write_still=True); print('Boden', WAS)
