"""Zimmer hinter den Fenstern. Nötig für die Abendbilder: Aus ihnen entsteht je Fenster ein Rundblick (python -I innen.py <ordner> <samples>)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from teile import *

XI, YI = LX/2-WAND, WY/2-WAND
RAUM = {  # x0, x1, y0, y1, z0, z1
    'wohnen': (-XI, -1.20, -YI, 2.20, .02, 2.72), 'kueche': (-1.10, XI, -YI, -.15, .02, 2.72), 'diele': (.60, XI, -.05, YI, .02, 2.72),
    'schlafen': (-XI, -2.45, -2.35, 2.35, 2.94, 5.05), 'bad': (-2.40, -.62, -YI, -.20, 2.94, 5.25), 'kind': (1.10, 3.15, -YI, -.20, 2.94, 5.25)}
# Fenster: Zimmer, Blickpunkt knapp hinter der Scheibe, Richtung nach innen, Bildgröße
FENSTER = [('w', 'wohnen', (-XI+.05, -1.15, 1.18), (1, 0, 0), 1024), ('s1', 'wohnen', (-3.45, -YI+.05, 1.15), (0, 1, 0), 512), ('s2', 'kueche', (.20, -YI+.05, 1.63), (0, 1, 0), 768), ('s3', 'kueche', (3.45, -YI+.05, 1.33), (0, 1, 0), 512),
           ('g', 'schlafen', (-XI+.05, 0, 4.07), (1, 0, 0), 768), ('d1', 'bad', None, None, 256), ('d2', 'kind', None, None, 256), ('o', 'diele', (XI-.05, 1.72, 1.12), (-1, 0, 0), 256)]
def zimmer():
    for n, f, k in (('wandfarbe', (232, 222, 206), .9), ('ocker', (196, 138, 78), .9), ('dielen', (168, 122, 80), .55), ('stoff', (118, 126, 118), .95), ('stoff2', (206, 190, 166), .95), ('gruen', (58, 78, 66), .6), ('nussholz', (108, 72, 46), .5), ('hell', (240, 236, 228), .7), ('blatt', (52, 86, 48), .6), ('teppich', (190, 172, 146), .98), ('schwarz_i', (28, 28, 30), .5), ('kupfer', (196, 120, 76), .3), ('buch1', (150, 70, 52), .8), ('buch2', (70, 92, 110), .8), ('buch3', (214, 180, 110), .8), ('bild', (206, 148, 92), .9), ('fliese', (212, 208, 200), .4)): mat(n, f, .8 if n == 'kupfer' else 0., k)
    mat('schirm', (255, 214, 160), 0, .8, 0, 6.); P = []; L = []; k = lambda x0, x1, y0, y1, z0, z1, m, b=.01: P.append(kiste(x0, x1, y0, y1, z0, z1, m, b, 2))
    def licht(x, y, z, watt, r=.09, farbe=(1., .60, .30)): l = bpy.data.lights.new('lampe', 'POINT'); l.energy = watt; l.color = farbe; l.shadow_soft_size = r; o = bpy.data.objects.new('lampe', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); L.append(o); return o
    d = .10; x0, x1, y0, y1, z0, z1 = RAUM['wohnen']                                                          # Trennwände Erdgeschoss
    k(-1.20, -1.10, -YI, YI, 0, 2.72, 'wandfarbe', 0); k(-XI, -1.20, 2.20, 2.30, 0, 2.72, 'ocker', 0); k(-1.10, XI, -.15, -.05, 0, 2.72, 'wandfarbe', 0); k(.50, .60, -.05, YI, 0, 2.72, 'wandfarbe', 0)
    k(-XI, XI, -YI, YI, -.02, .02, 'dielen', 0); k(-XI, XI, -YI, YI, 2.715, 2.73, 'hell', 0)
    for w, a in (('x', -XI), ('x', XI)):                                                                       # Innenseiten der Außenwände
        pass
    # Wohnen: Sofa an der Ostwand, Bild, Lampe, Regal an der Nordwand, Teppich, Tisch, Pflanze
    k(-2.20, -1.24, -1.55, .75, .16, .42, 'stoff', .05); k(-1.46, -1.22, -1.55, .75, .40, .84, 'stoff', .07); [k(-2.18, -1.24, a, b, .16, .60, 'stoff', .06) for a, b in ((-1.75, -1.53), (.73, .95))]; [k(-1.62, -1.42, a, a+.50, .46, .86, m, .08) for a, m in ((-1.45, 'stoff2'), (.18, 'ocker'))]
    k(-1.225, -1.20, -1.10, .30, 1.20, 2.10, 'nussholz', .004); k(-1.235, -1.222, -1.05, .25, 1.25, 2.05, 'bild', 0); k(-1.242, -1.234, -.72, -.10, 1.40, 1.90, 'hell', 0)
    k(-3.70, -2.10, -1.70, .90, .02, .035, 'teppich', 0); P.append(zyl((-2.95, -.40, .30), (-2.95, -.40, .34), .42, 'nussholz', 48, .008)); [P.append(zyl((-2.95+.28*cos(a), -.40+.28*sin(a), .02), (-2.95+.2*cos(a), -.40+.2*sin(a), .31), .016, 'schwarz_i', 10)) for a in (.3, 2.4, 4.5)]; P.append(zyl((-3.02, -.34, .34), (-3.02, -.34, .50), .055, 'hell', 24, .01, .035))
    for z in (.42, .86, 1.30, 1.74, 2.18): k(-4.30, -1.90, 1.90, 2.19, z, z+.03, 'nussholz', .003)
    for x in (-4.30, -3.10, -1.93): k(x, x+.03, 1.90, 2.19, .02, 2.21, 'nussholz', .003)
    rng = np.random.default_rng(4)
    for z in (.45, .89, 1.33, 1.77):
        x = -4.24
        while x < -2.02:
            if rng.random() < .24: x += rng.uniform(.10, .30); continue
            b = rng.uniform(.022, .050); h = rng.uniform(.20, .33); k(x, x+b, 1.96, 2.16, z, z+h, ['buch1', 'buch2', 'buch3', 'hell', 'gruen'][rng.integers(5)], .002); x += b+.002
    for x, z, r, h, m in ((-3.35, 1.33, .07, .20, 'hell'), (-2.55, .89, .08, .17, 'ocker'), (-3.9, 1.77, .06, .24, 'kupfer')): P.append(zyl((x, 2.03, z), (x, 2.03, z+h), r, m, 28, .01, r*.6))
    P.append(zyl((-1.62, 1.28, .02), (-1.62, 1.28, .05), .15, 'schwarz_i', 32, .005)); P.append(zyl((-1.62, 1.28, .05), (-1.62, 1.28, 1.48), .011, 'schwarz_i', 12)); P.append(zyl((-1.62, 1.28, 1.42), (-1.62, 1.28, 1.74), .20, 'schirm', 40, 0, .14)); licht(-1.62, 1.28, 1.35, 26); licht(-1.62, 1.28, 1.86, 22)
    P.append(zyl((-2.95, -.40, 2.72), (-2.95, -.40, 2.02), .006, 'schwarz_i', 8)); P.append(zyl((-2.95, -.40, 1.86), (-2.95, -.40, 2.02), .24, 'hell', 48, .004, .07)); licht(-2.95, -.40, 1.80, 46)
    P.append(zyl((-4.42, 1.35, .02), (-4.42, 1.35, .36), .15, 'hell', 32, .012, .19))                             # Pflanze
    for i in range(26): a = i*2.4; h = .75+.75*rng.random(); r = .10+.30*rng.random(); P.append(lege(feder(.34, .13, 'blatt', .6, .002), lagex((-4.42+r*.35*cos(a), 1.35+r*.35*sin(a), h), (cos(a), sin(a), .45-.5*rng.random()), (0, 0, 1)))); P.append(rohr([(-4.42, 1.35, .34), (-4.42+r*.35*cos(a), 1.35+r*.35*sin(a), h)], .005, 'blatt', 6))
    # Küche und Esstisch
    k(-.90, 3.0, -.76, -.16, .10, .88, 'gruen', .006); k(-.92, 3.02, -.79, -.15, .88, .92, 'nussholz', .004); [k(x, x+.004, -.765, -.755, .12, .86, 'schwarz_i', 0) for x in np.arange(-.30, 3.0, .60)]; [k(x+.12, x+.48, -.785, -.765, .78, .795, 'kupfer', .003) for x in np.arange(-.90, 2.9, .60)]; k(-.90, 3.0, -.17, -.155, .92, 1.45, 'fliese', 0)
    k(-.60, 2.40, -.42, -.16, 1.55, 1.58, 'nussholz', .003); k(3.05, 3.70, -.80, -.16, .02, 2.10, 'hell', .008); [P.append(zyl((x, -.30, 1.58), (x, -.30, 1.58+h), r, m, 24, .006)) for x, h, r, m in ((-.42, .16, .05, 'hell'), (-.26, .10, .06, 'ocker'), (0.02, .20, .045, 'kupfer'), (.45, .12, .07, 'hell'), (.70, .16, .05, 'buch2'), (1.25, .11, .07, 'hell'), (1.6, .22, .05, 'gruen'), (2.05, .14, .06, 'hell'))]
    k(-.35, 1.75, -2.55, -1.65, .72, .76, 'nussholz', .006); [k(x, x+.06, y, y+.06, .02, .72, 'nussholz', .004) for x in (-.27, 1.61) for y in (-2.48, -1.78)]
    for x, y, s in ((.10, -1.40, 1), (.72, -1.40, 1), (1.34, -1.40, 1), (.10, -2.80, -1), (.95, -2.80, -1)): k(x-.21, x+.21, y-.20, y+.20, .44, .47, 'stoff2', .01); k(x-.21, x+.21, y+s*.18, y+s*.20, .62, .86, 'nussholz', .006); [k(x+a-.012, x+a+.012, y+b-.012, y+b+.012, .02, .62 if b*s > 0 else .44, 'nussholz', .002) for a in (-.19, .19) for b in (-.18, .18)]
    P.append(zyl((.62, -2.1, .76), (.62, -2.1, .84), .08, 'hell', 32, .01, .17))
    for x in (.02, .70, 1.38): P.append(zyl((x, -2.10, 2.72), (x, -2.10, 1.86), .005, 'schwarz_i', 8)); P.append(zyl((x, -2.10, 1.66), (x, -2.10, 1.86), .15, 'kupfer', 40, .003, .05)); licht(x, -2.10, 1.62, 17, .05)
    licht(1.0, -.48, 1.50, 12, .05); licht(3.6, -2.2, 2.4, 10)
    # Diele: Treppe, Lampe
    for i in range(11): k(1.0+i*.24, 1.30+i*.24, 2.45, YI, .17*(i+1)-.02, .17*(i+1)+.02, 'nussholz', .004)
    k(1.2, 1.6, .02, .30, .02, 1.0, 'nussholz', .01); licht(2.7, 1.2, 2.35, 24)
    # Dachgeschoss: Boden, Innenwände, schräge Decke
    k(-XI, XI, -YI, YI, 2.90, 2.94, 'dielen', 0)
    for a in (-2.45, -.62, 1.05, 3.15): P.append(prisma([(-YI, 2.94), (YI, 2.94), (YI, 3.4), (1.55, 5.95), (-1.55, 5.95), (-YI, 3.4)], 'yz', a, a+.05, 'wandfarbe'))
    k(-.62, 1.05, -.25, -.20, 2.94, 5.6, 'wandfarbe', 0); k(-2.40, -.62, -.25, -.20, 2.94, 5.6, 'fliese', 0); k(1.10, 3.15, -.25, -.20, 2.94, 5.6, 'ocker', 0)
    for s in (1, -1): b = kiste(-XI, XI, .55, SL-1.3, -.24, -.215, 'hell', 0); lege(b, dachmatrix(0, 0, 0, s)); [boole(b, lege(kiste(fx-FB/2+.05, fx+FB/2-.05, FS+.07, FS+FH-.10, -.5, .3, 'hell', 0), dachmatrix(0, 0, 0))) for fx in FX if s == 1]; P.append(b)
    k(-XI, XI, -1.75, 1.75, 5.55, 5.58, 'hell', 0)
    k(-3.75, -2.50, -.85, .85, 3.0, 3.30, 'nussholz', .02); k(-3.72, -2.52, -.82, .82, 3.24, 3.52, 'hell', .09); k(-3.74, -3.0, -.84, .84, 3.36, 3.58, 'stoff', .08); [k(-2.92, -2.56, a, a+.62, 3.50, 3.72, 'hell', .08) for a in (-.74, .10)]; k(-2.52, -2.46, -1.0, 1.0, 3.0, 4.05, 'ocker', .03)
    for y in (-1.25, 1.25): k(-2.85, -2.50, y-.18, y+.18, 2.94, 3.42, 'nussholz', .01); P.append(zyl((-2.68, y, 3.42), (-2.68, y, 3.58), .05, 'hell', 24, .01, .03)); P.append(zyl((-2.68, y, 3.58), (-2.68, y, 3.78), .12, 'schirm', 32, 0, .08)); licht(-2.72, y, 3.92, 13); licht(-2.80, y, 3.52, 7)
    licht(-1.5, -1.5, 5.0, 26); licht(2.1, -1.5, 5.0, 26); k(1.25, 2.9, -1.25, -.40, 2.94, 3.40, 'hell', .03); k(-2.3, -.7, -1.0, -.35, 2.94, 3.55, 'hell', .06)
    # Innenflächen der Außenwände (die echten Wände sind innen offen)
    A = kiste(-XI-.012, XI+.012, -YI-.012, YI+.012, .0, 2.72, 'wandfarbe', 0); B = kiste(-XI, XI, -YI, YI, -1, 4, 'wandfarbe', 0); boole(A, B); schnitt(A, OEFF, .7); P.append(A)
    return P, L
if __name__ == '__main__':
    ZIEL, SM = sys.argv[1], int(sys.argv[2]); nur = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    neustart(); SC = bpy.context.scene; materialien(); waende(); [setattr(g, 'hide_render', True) for o, n in ((OEFF, 'fenster'), (OEFF_GIEBEL, 'fenster_giebel')) for g in fensterteile(o, n)[1].values()]; zimmer()
    w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .16, .30, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); SC.collection.objects.link(co); SC.camera = co; cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = -pi/2, pi/2, -pi/2, pi/2; cam.clip_start = .01
    SC.render.engine = 'CYCLES'; SC.cycles.samples = SM; SC.cycles.use_denoising = True; SC.cycles.max_bounces = 6; SC.view_settings.view_transform = 'Standard' if 'Standard' in [i.identifier for i in SC.view_settings.bl_rna.properties['view_transform'].enum_items] else SC.view_settings.view_transform
    SC.render.image_settings.file_format = 'OPEN_EXR'; SC.render.image_settings.color_depth = '16'; SC.render.image_settings.color_mode = 'RGB'; SC.render.threads_mode = 'FIXED'; SC.render.threads = int(os.environ.get('FAEDEN', '4'))
    for n, raum, ort, r, gr in FENSTER:
        if nur and n not in nur: continue
        if ort is None: fx = FX[0 if n == 'd1' else 1]; m = dachmatrix(fx, FS+FH/2, -.12); ort = m.translation; r = -m.col[2].to_3d()
        co.location = ort; co.rotation_euler = Vector(r).to_track_quat('-Z', 'Y').to_euler() if abs(Vector(r).z) > .3 else Vector(r).to_track_quat('-Z', 'Y').to_euler(); SC.render.resolution_x = SC.render.resolution_y = gr; SC.render.filepath = f'{ZIEL}/innen_{n}.exr'; bpy.ops.render.render(write_still=True); print('Fenster', n, [round(v, 4) for v in ort], [round(v, 4) for v in r], flush=True)
