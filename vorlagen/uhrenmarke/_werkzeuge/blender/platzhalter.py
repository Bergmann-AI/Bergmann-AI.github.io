"""Platzhalter für Bilder und Clips: eine Gliederpuppe aus Holz spielt den Mann, die Uhr ist schon die echte aus uhr.py.
Jede Einstellung hat denselben Aufbau wie in den Prompts (../prompts/prompts.py). 1 Einheit = 1 m.

  python platzhalter.py bild 2-beckenrand --ziel ordner/            Einzelbild 1920 x 1080, mit --hoch 1080 x 1920
  python platzhalter.py clip clip-3-blick-zur-uhr --ziel ordner/    Einzelbilder des Clips (12 pro Sekunde), danach ffmpeg
"""
import argparse, math, os, sys
import numpy as np
import bpy
from mathutils import Vector, Matrix
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uhr

ZWISCHEN = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'uhr-platzhalter')
AZ, EL, PPG = (-80, 80), (-12, 40), 40                      # Ausschnitt der Stadt in Grad, Punkte pro Grad
sanft = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1.0, max(0.0, x)))
rampe = lambda x, a, b: sanft((x - a) / (b - a))
misch = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))


# ---------- Stadt und Himmel als Rundbild (erfunden, kein echtes Gebäude) ----------
def verlauf(e, stufen):
    xs = [s[0] for s in stufen]
    return np.stack([np.interp(e, xs, [s[1][k] for s in stufen]) for k in range(3)], -1)


def stadt(nacht):
    datei = f'{ZWISCHEN}/stadt-{"nacht" if nacht else "abend"}.npy'
    if os.path.exists(datei): return np.load(datei)
    rng = np.random.default_rng(11)
    W, H = (AZ[1] - AZ[0]) * PPG, (EL[1] - EL[0]) * PPG
    e = EL[1] - (np.arange(H) + .5) / PPG
    himmel = [(-12, (.05, .03, .04)), (-1, (.12, .06, .07)), (3, (.075, .05, .09)), (10, (.022, .026, .06)), (40, (.004, .007, .02))] if nacht else \
             [(-12, (.20, .09, .06)), (-1, (.92, .33, .10)), (3, (.62, .20, .11)), (7, (.30, .105, .13)), (14, (.075, .050, .125)), (26, (.018, .024, .075)), (40, (.008, .013, .045))]
    b = np.repeat(verlauf(e, himmel)[:, None], W, 1).astype(np.float32)
    seite = np.linspace(1, 0, W)[None, :, None]              # links, wo die Sonne unterging, wärmer
    b *= 1 + (seite - .5) * np.array([.5, .1, -.25]) * (0.4 if nacht else 1)
    dunst = b[int((EL[1] + .5) * PPG)].mean(0)
    for lage, (n, hoch, breit, zelle) in enumerate(((420, (1.2, 5), (.4, 1.1), 3), (240, (1.8, 8), (.5, 1.4), 3), (130, (2.2, 12), (.7, 1.8), 4), (44, (2.5, 9), (1.2, 2.6), 5))):
        t = (lage + 1) / 4
        for _ in range(n):
            x0 = int(rng.uniform(0, W)); hoehe = hoch[0] + (hoch[1] - hoch[0]) * rng.beta(1.3, 3.2); w = int(rng.uniform(*breit) * PPG / zelle) * zelle
            teile = [(x0, w, hoehe)]
            if rng.random() < .4: teile.append((x0 + w // 4 // zelle * zelle, max(zelle, w // 2 // zelle * zelle), hoehe * rng.uniform(1.08, 1.25)))
            if rng.random() < .16: teile.append((x0 + w // 2 - 1, 2, hoehe * rng.uniform(1.25, 1.5)))
            wand = dunst * (1 - t) ** 1.4 * .30 + np.array([.008, .009, .016]) * (1 if nacht else 1.5)
            an, ton = rng.beta(1.5, 3.4) * .75 + .04, rng.uniform(0, 1)
            for x, bw, h in teile:
                oben = int((EL[1] - h) * PPG); xa, xe = max(0, x), min(W, x + bw)
                if xe - xa < 1: continue
                b[oben:, xa:xe] = wand * np.linspace(1, 1.5, H - oben)[:, None, None]
                nx, ny = (xe - xa) // zelle, (H - oben) // zelle
                if bw < zelle * 2 or nx < 1: continue
                licht = (rng.random((ny, nx)) < an * rng.uniform(.35, 1.65, (ny, 1))) * rng.lognormal(-.35, .85, (ny, nx))
                farbe = np.array(misch((1.0, .52, .18), (1.0, .80, .52), ton))
                kachel = np.zeros((zelle, zelle)); kachel[zelle // 2:, 1:] = 1
                f = np.kron(licht, kachel)[..., None] * farbe * (1.25 if nacht else .95) * (.30 + .70 * t)
                b[oben:oben + ny * zelle, xa:xa + nx * zelle] += f
    for _ in range(2600):                                     # Straßenlicht zwischen den Häusern
        x, y = int(rng.uniform(0, W - 3)), int((EL[1] - rng.normal(-3.2, 1.1)) * PPG)
        if y < H - 3: b[y:y + 2, x:x + 2] += np.array([1.0, .5, .16]) * rng.lognormal(.6, .8)
    b = np.clip(b, 0, 14).astype(np.float32); os.makedirs(ZWISCHEN, exist_ok=True); np.save(datei, b)
    return b


def scheibe(b, r):
    """Unschärfe wie im Objektiv: Lichter werden runde Scheiben."""
    if r < .6: return b
    H, W = b.shape[:2]; p = int(r * 2 + 4)
    q = np.pad(b, ((p, p), (p, p), (0, 0)), mode='edge'); h, w = q.shape[:2]
    y, x = np.ogrid[:h, :w]; d = np.hypot(np.minimum(y, h - y), np.minimum(x, w - x))
    k = np.clip(r + .5 - d, 0, 1); K = np.fft.rfft2(k / k.sum())
    return np.stack([np.fft.irfft2(np.fft.rfft2(q[..., c]) * K, s=(h, w)) for c in range(3)], -1)[p:p + H, p:p + W].astype(np.float32)


def bpy_bild(name, a):
    H, W = a.shape[:2]
    im = bpy.data.images.new(name, W, H, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
    im.pixels.foreach_set(np.concatenate([a[::-1], np.ones((H, W, 1), np.float32)], -1).ravel()); im.update()
    return im


def mit_becken(b, kante=-3.6):
    """Unterhalb der Beckenkante spiegelt sich die Stadt im Wasser."""
    e = EL[1] - (np.arange(b.shape[0]) + .5) / PPG; unten = np.nonzero(e < kante)[0]; q = b.copy(); rng = np.random.default_rng(2)
    glatt = np.asarray(Image.fromarray(rng.random((160, 40)).astype(np.float32)).resize((b.shape[1], len(unten)), Image.BICUBIC))
    for n, y in enumerate(unten):
        oben = np.clip(int((EL[1] - kante) * PPG) - int(n * 1.15) + np.arange(-7, 8, 2) * (1 + n // 40), 0, b.shape[0] - 1)
        q[y] = np.roll(b[oben].mean(0), int(rng.normal(0, 1.5 + n * .02)), 0) * (.34 + .55 * glatt[n][:, None] ** 2) * .95 + np.array([.003, .010, .013])
    return q


class Welt:
    """Himmel und Stadt hinter allem. unscharf(r) wechselt stufenlos zwischen fertigen Unschärfe-Stufen."""
    STUFEN = (0, 5, 12, 24, 40)

    def __init__(self, nacht=False, kraft=1.0, wasser=False, zoom=1.0, hoehe=0.0):
        w = bpy.data.worlds.new('Welt'); bpy.context.scene.world = w; w.use_nodes = True
        N, L = w.node_tree.nodes, w.node_tree.links
        self.name = ('nacht' if nacht else 'abend') + ('-w' if wasser else ''); self.b = lambda: mit_becken(stadt(nacht)) if wasser else stadt(nacht)
        tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
        def m(op, a, b=None):
            n = N.new('ShaderNodeMath'); n.operation = op
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): n.inputs[i].default_value = v
                else: L.new(v, n.inputs[i])
            return n.outputs[0]
        az = m('MULTIPLY', m('ARCTAN2', sp.outputs[0], sp.outputs[1]), 180 / math.pi); el = m('MULTIPLY', m('ARCSINE', sp.outputs[2]), 180 / math.pi)
        co = N.new('ShaderNodeCombineXYZ')
        az, el = m('MULTIPLY', az, zoom), m('ADD', m('MULTIPLY', el, zoom), hoehe)
        L.new(m('DIVIDE', m('SUBTRACT', az, AZ[0]), AZ[1] - AZ[0]), co.inputs[0]); L.new(m('DIVIDE', m('SUBTRACT', el, EL[0]), EL[1] - EL[0]), co.inputs[1])
        self.t = [N.new('ShaderNodeTexImage') for _ in range(2)]
        for t in self.t: t.extension = 'EXTEND'; L.new(co.outputs[0], t.inputs[0])
        self.mix = N.new('ShaderNodeMix'); self.mix.data_type = 'RGBA'
        L.new(self.t[0].outputs[0], self.mix.inputs[6]); L.new(self.t[1].outputs[0], self.mix.inputs[7])
        L.new(self.mix.outputs[2], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = kraft
        self.unscharf(0)

    def stufe(self, r):
        d = f'{ZWISCHEN}/{self.name}-{r}.npy'
        if not os.path.exists(d): np.save(d, scheibe(self.b(), r * PPG / 30))
        return np.load(d)

    def unscharf(self, r):
        s = self.STUFEN; i = max(k for k in range(len(s) - 1) if s[k] <= min(r, s[-1]))
        for t, k in zip(self.t, (i, i + 1)):
            n = f'{self.name}-{s[k]}'; t.image = bpy.data.images.get(n) or bpy_bild(n, self.stufe(s[k]))
        self.mix.inputs[0].default_value = min(1, (min(r, s[-1]) - s[i]) / (s[i + 1] - s[i]))


# ---------- Gliederpuppe ----------
def holz():
    m = uhr.principled('Holz', (.60, .37, .19), 0.0, .42, Coat_Weight=.25, Coat_Roughness=.3)
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (55, 55, 3.2); L.new(tc.outputs['Object'], mp.inputs[0])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Detail'].default_value = 5; no.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], no.inputs['Vector'])
    ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = .3, (.50, .31, .17, 1)
    ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = .72, (.75, .55, .36, 1)
    L.new(no.outputs[0], ra.inputs[0]); L.new(ra.outputs[0], b.inputs['Base Color'])
    return m


def spindel(name, l, ra, rm, rb, mat, luecke=.02, ende=.03, sx=1.0, seg=40):
    """Gedrechseltes Glied, Gelenk im Ursprung, zeigt nach -Z."""
    p, z0, z1 = [(0, -luecke)], luecke, l - luecke
    for i in range(29):
        d = (z1 - z0) * (1 - math.cos(math.pi * i / 28)) / 2; t = d / (z1 - z0)
        r = (ra + (rm - ra) * sanft(t / .4)) if t < .4 else (rm + (rb - rm) * sanft((t - .4) / .6))
        rand = min(1, min(d, z1 - z0 - d) / ende); p.append((max(1e-4, r * math.sqrt(1 - (1 - rand) ** 2)), -(z0 + d)))
    o = uhr.drehteil(name, p + [(0, -z1)], [mat], seg=seg); o.data.transform(Matrix.Diagonal((sx, 1, 1, 1)))
    return o


def kugel(name, r, mat): return uhr.drehteil(name, [(r * math.sin(math.pi * i / 16), r * math.cos(math.pi * i / 16)) for i in range(17)], [mat], seg=32)


def knochen(a, richtung, seite):
    """Lage eines Glieds: von a aus entlang der Richtung (-Z), X zeigt möglichst zur Seite."""
    z = -Vector(richtung).normalized(); s = Vector(seite); x = (s - z * s.dot(z)).normalized(); y = z.cross(x)
    m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = Vector(a)
    return m


class Hand:
    """Linke Hand: zeigt nach -Z, Handrücken +X, Daumen -Y."""
    FINGER = ((-.031, .040, .025, .019, .0092), (-.0105, .044, .028, .020, .0095), (.0105, .041, .026, .020, .0090), (.0305, .033, .020, .018, .0080))

    def __init__(self, mat):
        import bmesh
        bm = bmesh.new(); uhr.quader(bm, 0, 0, -.101, -.012, .029, .083, fase=.0135, seg=5)
        self.teile = [(uhr.add('Handflaeche', bm, mat), Matrix())]; self.finger, self.mat = [], mat
        for nr, (y, a, b, c, r) in enumerate(self.FINGER):
            self.finger.append([(spindel(f'F{nr}{i}', l, r, r * 1.04, r * .9, mat, .0035, .008, seg=24), kugel(f'K{nr}{i}', r * .86, mat), l) for i, l in enumerate((a, b, c))])
        self.daumen = [(spindel(f'D{i}', l, r, r * 1.08, r * .85, mat, .004, .009, seg=24), kugel(f'KD{i}', r * .85, mat), l) for i, (l, r) in enumerate(((.043, .0125), (.032, .0108)))]

    def setze(self, M, beugung=(38, 62, 34), daumen=((-.30, -.62, -.72), (-.55, -.12, -.83))):
        self.teile[0][0].matrix_world = M
        for (y, *_), glieder, d in zip(self.FINGER, self.finger, (0, 3, 7, 12)):
            p, w = Vector((0, y, -.098)), 0
            for (o, k, l), g in zip(glieder, beugung):
                w += math.radians(g + d); r = Vector((-math.sin(w), 0, -math.cos(w)))
                o.matrix_world = M @ knochen(p, r, (math.cos(w), 0, -math.sin(w))); k.matrix_world = M @ Matrix.Translation(p); p = p + r * l
        p = Vector((-.004, -.036, -.030))
        for (o, k, l), r in zip(self.daumen, daumen):
            r = Vector(r).normalized(); o.matrix_world = M @ knochen(p, r, (0, -1, 0)); k.matrix_world = M @ Matrix.Translation(p); p = p + r * l


def uhr_sammlung(sorte='petrol'):
    """Baut die echte Uhr, nimmt sie aus der Szene und gibt ihre Sammlung zurück (Millimeter, wird beim Einsetzen verkleinert)."""
    uhr.bauen(sorte); sc = bpy.context.scene
    co = bpy.data.collections.new('Uhr')
    for o in list(sc.collection.objects): co.objects.link(o); sc.collection.objects.unlink(o)
    return co


def uhr_setzen(co, name='UhrAmArm'):
    e = bpy.data.objects.new(name, None); e.instance_type = 'COLLECTION'; e.instance_collection = co; bpy.context.scene.collection.objects.link(e)
    return e


OA, UA, OS, US, SITZ = .29, .27, .43, .42, .236                 # Längen; SITZ = Abstand Ellbogen bis Uhr
IN_ARM = Matrix(((0, 0, 1, .0243), (0, -1, 0, 0), (1, 0, 0, -SITZ), (0, 0, 0, 1))) @ Matrix.Scale(.001, 4)   # Uhr im Unterarm: Blatt nach +X, Krone zum Ellbogen


class Puppe:
    def __init__(self, co):
        m = self.mat = holz(); S = lambda *a, **k: spindel(*a, m, **k)
        self.g = {n: S(n, l, *r, **k) for n, l, r, k in (
            ('oa_l', OA, (.040, .044, .034), {}), ('oa_r', OA, (.040, .044, .034), {}), ('ua_l', UA, (.036, .040, .0285), dict(sx=.68, luecke=.012)), ('ua_r', UA, (.036, .040, .0285), dict(sx=.68, luecke=.012)),
            ('os_l', OS, (.072, .074, .048), {}), ('os_r', OS, (.072, .074, .048), {}), ('us_l', US, (.048, .055, .032), {}), ('us_r', US, (.048, .055, .032), {}))}
        brust = spindel('brust', .42, .150, .168, .092, m, 0, .085, seg=64); brust.data.transform(Matrix.Diagonal((1, .66, 1, 1)))
        becken = spindel('becken', .22, .105, .150, .085, m, 0, .08, seg=64); becken.data.transform(Matrix.Diagonal((1, .70, 1, 1)))
        kopf = spindel('kopf', .245, .070, .090, .046, m, 0, .115, seg=64); kopf.data.transform(Matrix.Diagonal((.92, 1.08, 1, 1)))
        self.g.update(brust=brust, becken=becken, kopf=kopf, hals=S('hals', .12, .040, .036, .040, luecke=0, ende=.02))
        for n in ('fuss_l', 'fuss_r'): self.g[n] = spindel(n, .255, .040, .043, .034, m, 0, .05); self.g[n].data.transform(Matrix.Diagonal((.62, 1, 1, 1)))
        self.k = {n: kugel('k_' + n, r, m) for n, r in dict(sch_l=.045, sch_r=.045, el_l=.034, el_r=.034, hg_l=.022, hg_r=.022, hu_l=.062, hu_r=.062, kn_l=.046, kn_r=.046, fk_l=.034, fk_r=.034, taille=.082).items()}
        for n in ('hg_l', 'hg_r'): self.k[n].data.transform(Matrix.Diagonal((.72, 1.12, 1, 1)))
        self.hand_l, self.hand_r = Hand(m), Hand(m); self.uhr = uhr_setzen(co)

    def pose(self, R, p):
        """R: Lage des Körpers (Ursprung zwischen den Fersen, schaut nach -Y, links ist +X, oben +Z). p: Richtungen je Glied."""
        g, k = self.g, self.k; o3 = R.to_3x3(); v = lambda *x: o3 @ Vector(x)
        def setze(n, a, d, s): g[n].matrix_world = knochen(a, d, s); return Vector(a) + Vector(d).normalized() * LAENGE.get(n, 0)
        LAENGE = dict(oa_l=OA, oa_r=OA, ua_l=UA, ua_r=UA, os_l=OS, os_r=OS, us_l=US, us_r=US)
        huefte = R @ Vector((0, 0, .95)); auf = v(*p.get('rumpf', (0, 0, 1))).normalized(); quer = v(1, 0, 0)
        g['becken'].matrix_world = knochen(huefte + v(0, 0, .13), v(0, 0, -1), quer)
        taille = huefte + v(0, 0, .115); k['taille'].matrix_world = Matrix.Translation(taille)
        hals = taille + auf * .435; g['brust'].matrix_world = knochen(hals + auf * .01, -auf, quer)
        kd = v(*p.get('kopf', (0, 0, 1))).normalized(); blick = v(*p.get('blick', (0, -1, 0)))
        g['hals'].matrix_world = knochen(hals + auf * .075, -auf, quer)
        g['kopf'].matrix_world = knochen(hals + auf * .06 + kd * .262, -kd, blick.cross(kd))
        nor = quer.cross(auf)
        for s, vz in (('l', 1), ('r', -1)):
            sch = hals - auf * .075 + quer * (.192 * vz); k['sch_' + s].matrix_world = Matrix.Translation(sch)
            el = setze('oa_' + s, sch, v(*p['oa_' + s]), quer); k['el_' + s].matrix_world = Matrix.Translation(el)
            ua = v(*p['ua_' + s]); auss = v(*p.get('blatt_' + s, (vz, 0, 0)))
            hg = setze('ua_' + s, el, ua, auss); k['hg_' + s].matrix_world = knochen(hg, ua, auss)
            if s == 'l':
                self.uhr.matrix_world = g['ua_l'].matrix_world @ IN_ARM; self.hand_l.setze(knochen(hg, v(*p.get('ha_l', p['ua_l'])), auss), p.get('faust', (24, 30, 18)))
            else: self.hand_r.setze(knochen(hg, v(*p.get('ha_r', p['ua_r'])), auss) @ Matrix.Diagonal((1, -1, 1, 1)), p.get('faust_r', (24, 30, 18)))
            hu = huefte + quer * (.088 * vz); k['hu_' + s].matrix_world = Matrix.Translation(hu)
            kn = setze('os_' + s, hu, v(*p.get('os_' + s, (.0 * vz, 0, -1))), quer); k['kn_' + s].matrix_world = Matrix.Translation(kn)
            fk = setze('us_' + s, kn, v(*p.get('us_' + s, (.0 * vz, 0, -1))), quer); k['fk_' + s].matrix_world = Matrix.Translation(fk)
            fu = v(*p.get('fu_' + s, (.12 * vz, -1, -.18))); g['fuss_' + s].matrix_world = knochen(fk - v(0, -.055, .035) - fu.normalized() * .0, fu, quer)

    def kopie(self): return self


STEHT = dict(oa_l=(.13, .03, -1), ua_l=(.05, -.14, -1), blatt_l=(1, -.1, 0), oa_r=(-.13, .03, -1), ua_r=(-.05, -.14, -1), blatt_r=(-1, -.1, 0), kopf=(0, .16, 1), blick=(0, -1, .16))
DREH = 30                                                       # am Ende von Clip 3 steht er 30 Grad an der Kamera vorbei nach links
lokal = lambda *v: tuple(Matrix.Rotation(math.radians(DREH), 3, 'Z') @ Vector(v))
SCHAUT = dict(STEHT, oa_l=lokal(-.45, -.80, -.40), ua_l=lokal(-.80, .16, .60), blatt_l=lokal(-.10, -1, .10), ha_l=lokal(-.75, .34, .70), kopf=(-.02, -.34, .94), blick=lokal(-.35, -.65, -.62), faust=(30, 48, 28))
TAUCHT = dict(oa_l=(-.18, -.90, -.38), ua_l=(-.74, -.48, .52), blatt_l=(-.06, -1, .04), oa_r=(-.62, -.10, -.72), ua_r=(-.62, -.30, -.70), blatt_r=(-.6, .2, .5), kopf=(.0, -.05, 1), blick=(0, -1, -.06), faust=(48, 68, 38), rumpf=(-.03, .02, 1),
              os_l=(.10, -.30, -1), us_l=(.05, .35, -1), os_r=(-.12, -.10, -1), us_r=(-.05, .45, -1), fu_l=(.1, -.6, -.8), fu_r=(-.1, -.6, -.8))
TREIBT = dict(TAUCHT, oa_l=(.72, -.45, .34), ua_l=(.35, -.55, .62), blatt_l=(.75, -.50, .1), oa_r=(-.88, -.28, .22), ua_r=(-.78, -.48, .35), kopf=(.05, .42, .9), blick=(0, -.9, .42), faust=(20, 26, 16), faust_r=(16, 22, 14), rumpf=(.05, .24, 1), os_l=(.12, -.62, -.75), os_r=(-.14, -.42, -.9))


def zwischen(a, b, t):
    return {k: misch(a.get(k, b.get(k)), b.get(k, a.get(k)), t) for k in set(a) | set(b)}


# ---------- Licht, Kamera, Rendern ----------
def flaeche(name, w, h, ort, ziel, kraft, farbe, glanz=True):
    o = uhr.softbox(name, w, h, ort, ziel, kraft, farbe, .9); o.visible_glossy = glanz; o.visible_shadow = False
    return o


def kamera(ort, ziel, f, hoch, blende=None, scharf=None, rollen=0.0):
    sc = bpy.context.scene; co = sc.camera
    if co is None:
        co = bpy.data.objects.new('Kamera', bpy.data.cameras.new('Kamera')); sc.collection.objects.link(co); sc.camera = co
    c = co.data; c.lens = f; c.sensor_width = c.sensor_height = 36; c.sensor_fit = 'VERTICAL' if hoch else 'HORIZONTAL'; c.clip_start, c.clip_end = .01, 2000
    co.matrix_world = uhr.blickmatrix(ort, ziel, (0, 0, 1)) @ Matrix.Rotation(rollen, 4, 'Z')
    c.dof.use_dof = bool(blende)
    if blende: c.dof.aperture_fstop = blende; c.dof.focus_distance = scharf or (Vector(ort) - Vector(ziel)).length
    return co


def rendern(datei, breite, hoehe, samples, frei=False, belichtung=0.0):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; sc.render.use_persistent_data = True
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 5; c.glossy_bounces = 4; c.diffuse_bounces = 2; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 20
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = breite, hoehe, 100
    sc.render.film_transparent = frei; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if frei else 'RGB'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = belichtung
    sc.render.filepath = datei; bpy.ops.render.render(write_still=True)


# ---------- Drehort Becken ----------
KANTE = 1.25


def becken(welle=.0):
    import bmesh
    m = uhr.principled('Wasser', (.003, .017, .021), 0.0, .03, IOR=1.33); N, L = m.node_tree.nodes, m.node_tree.links
    tc = N.new('ShaderNodeTexCoord'); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1.0; bu.inputs['Distance'].default_value = .011
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .35
    for i, s in enumerate((2.4, 9.0)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (s * .55, s, s); L.new(tc.outputs['Object'], mp.inputs[0])
        no = N.new('ShaderNodeTexNoise'); no.noise_dimensions = '4D'; no.name = f'Welle{i}'; no.inputs['Detail'].default_value = 3; L.new(mp.outputs[0], no.inputs['Vector']); L.new(no.outputs[0], ad.inputs[2 if i == 0 else 0])
    L.new(ad.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], N['Principled BSDF'].inputs['Normal'])
    bm = bmesh.new(); bm.faces.new([bm.verts.new(q) for q in ((-60, -14, 0), (KANTE, -14, 0), (KANTE, 14, 0), (-60, 14, 0))]); uhr.add('Wasser', bm, m, weighted=False)
    st = uhr.gebuerstet('Stein', 'Y', (.040, .039, .040), .36, .15, 1.3); st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0
    bm = bmesh.new(); uhr.quader(bm, KANTE + 6, 0, -1.2, .10, 12, 28, fase=.012, seg=2); uhr.add('Stein', bm, st)
    return N


def welle(N, t):
    for i in (0, 1): N[f'Welle{i}'].inputs['W'].default_value = t * (.5 + .3 * i)


def tropfen_neu(t, rng_seed=5):
    """Spritzwasser zur Zeit t (Sekunden nach dem Aufprall, Zeitlupe): viele Kugeln auf Wurfbahnen."""
    alt = bpy.data.objects.get('Spritzer')
    if alt: me = alt.data; bpy.data.objects.remove(alt); bpy.data.meshes.remove(me)
    if t <= 0: return
    rng = np.random.default_rng(rng_seed); n = 7000; u = t * .62
    x0 = KANTE - .12 - rng.beta(1.2, 1.1, n) * 1.9; y0 = rng.normal(0, .17, n); start = rng.random(n) ** 2 * .35
    v = np.stack([rng.normal(-.15, .75, n), rng.normal(-.25, .85, n), rng.gamma(3.2, .72, n) + .5], -1); s = np.clip(u - start, 0, None)[:, None]
    p = np.stack([x0, y0, np.zeros(n)], -1) + v * s + np.array([0, 0, -4.9]) * s * s
    r = rng.lognormal(-5.55, .60, n) * (1 + 1.1 * np.exp(-s[:, 0] * 6)); ok = (p[:, 2] > -.02) & (s[:, 0] > 0); p, r = p[ok], r[ok]
    if not len(p): return
    g = (1 + 5 ** .5) / 2; ico = np.array([(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)]) / math.hypot(1, g)
    f = np.array([(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)])
    streck = np.stack([np.ones(len(p)), np.ones(len(p)), 1 + rng.random(len(p)) * 1.8], -1)
    ve = (p[:, None] + ico[None] * (r[:, None] * streck)[:, None]).reshape(-1, 3); fa = (f[None] + 12 * np.arange(len(p))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new('Spritzer'); me.from_pydata(ve.tolist(), [], fa.tolist()); me.shade_smooth()
    m = bpy.data.materials.get('Gischt') or uhr.principled('Gischt', (.86, .90, .92), 0.0, .18, Transmission_Weight=.35, IOR=1.33)
    me.materials.append(m); o = bpy.data.objects.new('Spritzer', me); bpy.context.scene.collection.objects.link(o)


# ---------- Schaum und Blasen (flach darübergelegt) ----------
def blase(d):
    y, x = np.mgrid[:d, :d]; r = np.hypot(x - d / 2 + .5, y - d / 2 + .5) / (d / 2)
    a = np.clip((1 - r) * d / 3, 0, 1) * (.22 + .40 * np.clip(r, 0, 1) ** 3); g = np.exp(-(((x / d - .34) ** 2 + (y / d - .30) ** 2) / .012)) * .7
    return Image.fromarray((np.stack([np.full_like(r, .90), np.full_like(r, .97), np.full_like(r, .97), np.clip(a + g * .9, 0, 1)], -1) * 255).astype(np.uint8), 'RGBA')


def nebel(bild, t, mitte):
    """Sprühnebel über der Aufprallstelle, t in Sekunden nach dem Aufprall."""
    if t <= 0: return bild
    W, H = bild.size; yy, xx = np.mgrid[:H, :W].astype(np.float32); x, y = xx / W, yy / H; a = np.asarray(bild.convert('RGB')).astype(np.float32) / 255; rng = np.random.default_rng(6); d = np.zeros((H, W), np.float32); auf = 1 - math.exp(-t * 2.4)
    for i in range(46):
        q = rng.random(5); bx = mitte[0] + (q[0] - .5) * mitte[2] * (.8 + .5 * auf); by = mitte[1] - q[1] ** 1.6 * mitte[3] * auf + .05 * t * t * q[1]; r = (.012 + .040 * q[2]) * (.5 + auf)
        d += np.exp(-(((x - bx) / r) ** 2 + ((y - by) * H / W / r) ** 2)) * (.16 + .30 * q[3])
    korn = np.asarray(Image.fromarray(rng.random((H // 6, W // 6)).astype(np.float32)).resize((W, H), Image.BICUBIC)); d = np.clip(d * (.55 + .8 * korn), 0, 1.6) * min(1, t * 5) * math.exp(-max(0, t - 1.4) * .8); m = (1 - np.exp(-d * 1.15))[..., None]
    return Image.fromarray((np.clip(a * (1 - m) + np.array([.84, .80, .82]) * m, 0, 1) * 255).astype(np.uint8))


BLASEN = {}
def schaum(bild, c, t, seed=3, dichte=1.0):
    """c 0..1: wie viel vom Bild voll Blasen ist. Sie steigen auf; gleiche Zeit, gleiches Muster (Übergang Clip 1 zu Clip 2)."""
    if c <= .001: return bild
    W, H = bild.size; rng = np.random.default_rng(seed); n = int(4200 * dichte * (W * H / 480000) ** .5)
    sx, sy, sr, sg, sv = rng.random(n), rng.random(n), rng.random(n), rng.random(n), rng.random(n)
    a = np.asarray(bild.convert('RGB')).astype(np.float32) / 255; yy, xx = np.mgrid[:H, :W]
    klein = np.random.default_rng(seed + 1).random((9, 14)).astype(np.float32)
    wolke = np.asarray(Image.fromarray(np.roll(klein, int(t * 1.6), 0)).resize((W, H), Image.BICUBIC))
    maske = np.clip((c * 1.9 - (1 - yy / H) * .75 - wolke * .45) * 1.7, 0, 1)[..., None] * min(1, c * 1.35)
    farbe = np.array([.76, .86, .87]) * (.86 + .22 * wolke[..., None]); a = a * (1 - maske) + farbe * maske
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    for i in np.nonzero(sg < c * 1.05)[0]:
        d = int((3 + sr[i] ** 9 * 44) * max(W, H) / 960 * (.8 + .4 * c)); y = (sy[i] - t * (.10 + .22 * sv[i])) % 1.15 - .1
        if y < 1 - c * 1.35 - .1: continue
        d = max(3, d)
        if d not in BLASEN: BLASEN[d] = blase(d)
        im.alpha_composite(BLASEN[d], (max(0, min(W - 1, int(sx[i] * W - d / 2 + math.sin(t * 2 + i) * 4))), max(0, min(H - 1, int(y * H)))))
    return im.convert('RGB')


# ---------- Einstellungen ----------
class Beckenrand:
    """Bild 2, Clip 2 (Sturz) und Clip 3 (Blick zur Uhr)."""
    def __init__(self, hoch):
        co = uhr_sammlung(); self.hoch = hoch; self.w = Welt(); self.N = becken(); self.p = Puppe(co)
        flaeche('Haupt', 3.2, 3.2, (-3.4, -4.4, 3.4), (1.4, 0, 1.2), 9.0, (1.0, .74, .52), False); flaeche('Kante', 1.6, 3.4, (3.9, 3.2, 2.7), (1.4, 0, 1.2), 11.0, (.62, .74, 1.0), False)
        self.nah = [flaeche(n, b, h, (.4, -1.5, 1.9), (1.4, 0, 1.3), 0.0, f) for n, b, h, f in (('Nah1', .55, .42, (1, .93, .85)), ('Nah2', .12, .8, (1, .86, .7)), ('Nah3', .9, .7, (.86, .92, 1)))]
        self.breit = ((-.42, -5.5, 1.16), (-.42, 0, 1.16), 33) if not hoch else ((.62, -6.3, 1.78), (.62, 0, 1.78), 44)

    def koerper(self, dreh, kipp=0.0, sinken=0.0):
        """dreh 0: schaut nach rechts, 1: schaut zur Kamera. kipp: Winkel des Sturzes in Grad."""
        M = Matrix.Translation((KANTE + .10, 0, .10 - sinken)) @ Matrix.Rotation(math.radians(-kipp), 4, 'Y') @ Matrix.Translation((.05, 0, 0))
        return M @ Matrix.Rotation(math.radians(90 - (90 + DREH) * dreh), 4, 'Z')

    def still(self, t=0): self.zeit3(0); welle(self.N, t)

    def zeit2(self, t):      # 0..1 über 5 s
        s = t * 5; th = 100 * max(0, (s - .7) / 2.15) ** 2.7; auf = 2.55; th = min(th, 99); nach = max(0, s - auf)
        arme = rampe(s, .9, 2.4); p = zwischen(STEHT, dict(STEHT, oa_l=(.62, -.42, -.60), ua_l=(.45, -.70, -.35), oa_r=(-.62, -.42, -.60), ua_r=(-.45, -.70, -.35), kopf=(0, -.10, 1)), arme)
        self.p.pose(self.koerper(0, th, .55 * sanft(nach / .9)), p); tropfen_neu(nach); welle(self.N, s * .8); self.w.unscharf(0); kamera(*self.breit, self.hoch)
        return dict(schaum=rampe(s, 3.2, 4.75), zeit=s, nebel=nach)

    def zeit3(self, t):      # 0..1 über 5 s
        d, a, k = rampe(t, .06, .46), rampe(t, .24, .62), rampe(t, .20, .97); po = zwischen(STEHT, SCHAUT, a); M = self.koerper(d); self.p.pose(M, po); tropfen_neu(0)
        u = self.p.uhr.matrix_world; ort = u.translation.copy(); nor = (u.to_3x3() @ Vector((0, 0, 1))).normalized()
        (o0, z0, f0) = self.breit; vz = Vector((-.046, 0, 0)) if not self.hoch else Vector((0, 0, .034)); ziel = ort + vz; ende = ort + Vector((0, -.42, .02)).normalized() * .335 + Vector((vz.x * .55, 0, 0)); fe = 58 if not self.hoch else 62
        kk = k ** 1.35; o = Vector(o0).lerp(ende, kk); abst = math.exp(math.log((Vector(o0) - ort).length) * (1 - kk) + math.log((ende - ort).length) * kk); o = ort + (o - ort).normalized() * abst
        
        # Bildstelle halten: erst steht der Körper, am Ende die Uhr an ihrem Platz im Bild
        w = lambda q: (math.atan2(q.x, q.y), math.asin(max(-1, min(1, q.normalized().z)))); (a0, h0), (a1, h1) = w(Vector((KANTE + .1, 0, z0[2])) - Vector(o0)), w(ort - ende); (b1, g1) = w(ziel - ende); s3 = sanft(k * 1.15)
        pu = Vector((KANTE + .1, 0, 1.16)).lerp(ort, s3); (ap, hp) = w(pu - o); sx = (a0 - 0) * (1 - s3) + (a1 - b1) * s3; sy = (h0 - 0) * (1 - s3) + (h1 - g1) * s3; yaw, nick = ap - sx, hp - sy
        bl = o + Vector((math.sin(yaw) * math.cos(nick), math.cos(yaw) * math.cos(nick), math.sin(nick))); f = f0 + (fe - f0) * k; r = 17 * max(0, (2.6 - abst) / 2.2) if abst < 2.6 else 0
        self.w.unscharf(r); welle(self.N, t * 4 + 3); 
        for l, (v, kr) in zip(self.nah, (((-.42, -.34, .46), 9.0), ((.52, -.20, .16), 7.0), ((0, -.75, .55), 2.6))):
            l.matrix_world = uhr.blickmatrix(ort + Vector(v), ort, (0, 0, 1)); l.data.materials[0].node_tree.nodes['Emission'].inputs['Strength'].links[0].from_node.inputs[1].default_value = kr * rampe(k, .35, .95)
        kamera(tuple(o), tuple(bl), f, self.hoch, 2.8 if abst < 1.2 else None, abst)
        return {}


class Handgelenk:
    """Bild 3 und 4, Clip 4: Unterarm von rechts unten, Blatt zur Kamera."""
    def __init__(self, hoch, nacht=False):
        co = uhr_sammlung(); self.hoch, self.nacht = hoch, nacht; self.w = Welt(nacht, 1.0, True, 1.35, 2.5); m = holz()
        self.arm = spindel('ua', UA, .036, .040, .0285, m, .012, .03, sx=.68, seg=96); self.hand = Hand(m); self.u = uhr_setzen(co); self.gk = kugel('hg', .022, m); self.gk.data.transform(Matrix.Diagonal((.72, 1.12, 1, 1)))
        stoff = uhr.principled('Stoff', (.022, .023, .026), 0, .85); weiss = uhr.principled('Manschette', (.80, .81, .83), 0, .7)
        rohr = lambda n, r, a, b, mm: uhr.drehteil(n, [(r - .002, -b), (r, -b - .0012), (r + .0015, -b), (r + .004, -a)], [mm], seg=96)
        self.aermel = [rohr('Aermel', .049, -.10, SITZ - .058, stoff), rohr('Manschette', .041, -.10, SITZ - .044, weiss)]
        for o in self.aermel: o.data.transform(Matrix.Diagonal((.82, 1, 1, 1)))
        kalt = nacht; g = lambda *a: flaeche(*a)
        g('Haupt', .55, .42, (-.42, -.34, .46), (0, 0, 0), 4.2 if nacht else 9.0, (.60, .74, 1.0) if nacht else (1.0, .93, .85))
        g('Streif', .12, .80, (.52, -.20, .16), (0, 0, 0), 6.0 if nacht else 9.0, (1.0, .72, .42) if nacht else (1.0, .86, .70))
        g('Fuss', .60, .22, (-.05, -.30, -.52), (0, 0, 0), .9 if nacht else 3.6, (1.0, .66, .36) if nacht else (1.0, .80, .64)); g('Decke', .9, .7, (0, -.75, .55), (0, 0, 0), 1.0 if nacht else 2.4, (.86, .92, 1))
        if nacht:
            b = bpy.data.materials['Leuchtmasse'].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.42, 1.0, .72, 1); b.inputs['Emission Strength'].default_value = .85
        self.w.unscharf(17)

    def zeit4(self, t):      # 0..1 über 4 s
        k = sanft(t); wackel = math.sin(t * 5) * .004
        ri = Vector((-.80, .16, .60 + wackel)).normalized(); blatt = Vector((-.10, -1, .10)); M = knochen((0, 0, 0), ri, blatt); sitz = M @ Vector((.0243, 0, -SITZ)); M.translation = -sitz
        self.arm.matrix_world = M; self.u.matrix_world = M @ IN_ARM; hg = M @ Vector((0, 0, -UA)); self.gk.matrix_world = knochen(hg, ri, blatt)
        for o in self.aermel: o.matrix_world = M
        self.hand.setze(knochen(hg, ri + Vector((.05, .18, .10)), blatt), (30, 48, 28))
        if not self.hoch: a, z, f0, f1 = Vector((0, -.42, .02)), Vector((-.046, 0, .000)), 58, 58; d1, z1 = .185, Vector((-.0245, 0, .001))
        else: a, z, f0, f1 = Vector((0, -.42, .02)), Vector((0, 0, .034)), 62, 62; d1, z1 = .215, Vector((0, 0, .017))
        d = .335 * (1 - k) + d1 * k; kamera(tuple(a.normalized() * d + Vector((z.lerp(z1, k).x * .55, 0, 0))), tuple(z.lerp(z1, k)), f0, self.hoch, 9, d)
        return {}


class Unterwasser:
    """Bild 1 und Clip 1: Puppe wird frei gerendert, Wasser, Himmel und Blasen kommen flach dazu."""
    def __init__(self, hoch):
        co = uhr_sammlung(); self.hoch = hoch; self.p = Puppe(co)
        w = bpy.data.worlds.new('Tiefe'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links
        tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); ra = N.new('ShaderNodeValToRGB'); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1
        L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], mr.inputs['Value']); L.new(mr.outputs[0], ra.inputs[0]); L.new(ra.outputs[0], N['Background'].inputs[0])
        e = ra.color_ramp.elements; e[0].color = (.002, .012, .015, 1); e[1].color = (.12, .42, .44, 1); m = ra.color_ramp.elements.new(.55); m.color = (.010, .060, .068, 1)
        flaeche('Oben', 2.6, 2.0, (-.5, -.5, 3.3), (0, 0, 1.5), 7.5, (.72, .96, .95)); flaeche('Vorn', 1.5, 1.2, (-1.7, -2.2, 2.2), (0, 0, 1.4), 2.6, (.80, .97, 1.0)); flaeche('Rand', .5, 2.2, (1.7, .7, 1.6), (0, 0, 1.4), 5.5, (.40, .86, .92))
        self.stadt = stadt(False)

    def zeit1(self, t):      # 0..1 über 5 s
        a, d = rampe(t, .16, .62), sanft(max(0, (t - .12) / .88)); po = zwischen(TAUCHT, TREIBT, a)
        M = Matrix.Translation((.10 * d, .95 * d, -.105 - .30 * d)) @ Matrix.Rotation(-.34 * d, 4, 'X') @ Matrix.Rotation(-.16 * d, 4, 'Y'); self.p.pose(M, po)
        if not self.hoch: kamera((-.36, -1.42, 1.463), (-.36, 0, 1.463), 34, False)
        else: kamera((-.03, -2.0, 1.267), (-.03, 0, 1.267), 48, True)
        return dict(linie=.2 - .42 * rampe(t, .02, .34), tiefe=.62 * d, schaum=rampe(t, .46, .97), zeit=t * 5)

    def zusammen(self, datei, info):
        """Wasser dahinter, Himmel oben, gewellte Wasserlinie, Licht von oben."""
        f = Image.open(datei).convert('RGBA'); W, H = f.size; t = info['zeit']; li = info['linie']; yy, xx = np.mgrid[:H, :W].astype(np.float32); y, x = yy / H, xx / W
        tief = np.clip((y - li) / (1 - li + 1e-3), 0, 1)[..., None]; oben, mitte, unten = np.array([.135, .385, .395]), np.array([.040, .185, .205]), np.array([.014, .068, .082])
        b = oben + (mitte - oben) * np.clip(tief * 2.6, 0, 1); b = b + (unten - b) * np.clip((tief - .25) / .75, 0, 1) ** .9
        rng = np.random.default_rng(8); strahl = np.zeros((H, W), np.float32)
        for i in range(9):
            q = rng.random(4); mitte_x = q[0] * 1.2 - .1 + (y - li) * (q[1] - .5) * .55 + math.sin(t * .4 + i) * .012; strahl += np.exp(-((x - mitte_x) / (.012 + q[2] * .05 + (y - li).clip(0) * .05)) ** 2) * (.25 + q[3] * .5)
        b = b + (strahl * np.exp(-np.clip(y - li, 0, 1) * 3.2))[..., None] * np.array([.05, .115, .115])
        fa = np.asarray(f).astype(np.float32) / 255; al = fa[..., 3:]; g = fa[..., :3]; k = info['tiefe'] * .85 + .10 * np.clip((y - .3)[..., None], 0, 1); g = g * (1 - k) + b * k
        b = b * (1 - al) + g * al
        for i in range(70):                                 # Schwebeteilchen
            q = rng.random(4); px, py, r = int(q[0] * W), int((q[1] + t * .01) % 1 * H), 1 + int(q[2] * H / 500)
            if py > li * H + 4: b[py:py + r, px:px + r] += .10 * q[3]
        welle_y = (li + (np.sin(x * 9 + t * .9) * .008 + np.sin(x * 23 - t * 1.3) * .0032 + np.sin(x * 51 + 1) * .0012) * (1 if li > 0 else .5)); unterseite = np.clip((y - welle_y) / .055, 0, 1)
        spiegel = np.exp(-((unterseite - .22) / .30) ** 2) * (y > welle_y) * (.55 + .45 * np.sin(x * 38 + y * 160 + t)); b += (spiegel[..., None] * np.array([.10, .17, .17]))
        if li > -.02:
            s = self.stadt; az0, spanne = -9, 62 * W / 1920 * (1080 / H if not self.hoch else 1.05); sh = max(2, int(H * .30)); grad = spanne / W
            iy = np.clip(((EL[1] - (2.2 + (li * H + H * .0 - np.arange(sh)) * grad)) * PPG), 0, s.shape[0] - 1).astype(int); ix = np.clip((az0 - spanne / 2 + np.arange(W) * grad - AZ[0]) * PPG, 0, s.shape[1] - 1).astype(int)
            luft = s[iy][:, ix]; luft = np.clip(luft / (1 + luft * .55), 0, 1) ** (1 / 2.2); nach = np.clip((y[:sh] - welle_y[:sh] + .030) / .030, 0, 1)[..., None]
            luft = luft * (1 - nach * .75) + np.array([.05, .10, .13]) * nach * .75; m = np.clip((welle_y[:sh] - y[:sh]) * H / 1.6 + .5, 0, 1)[..., None]; b[:sh] = b[:sh] * (1 - m) + luft * m
            rand = np.exp(-(((y - welle_y) * H) / (1.6 * H / 1080 + .4)) ** 2)[..., None]; b += rand * np.array([.30, .40, .40]) * .55
        return schaum(Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)), info['schaum'], t)


class Kulisse:
    """Bild 5 und Clip 5: Becken und Stadt bei Nacht, gleichmäßig unscharf."""
    def __init__(self, hoch): uhr.bauen(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; self.hoch = hoch; self.w = Welt(True, 1.25); self.N = becken(); bpy.data.objects.remove(bpy.data.objects['Stein']); bpy.data.objects['Wasser'].scale = (4, 1, 1); bpy.data.objects['Wasser'].location.x = 100
    def zeit5(self, t):
        w = 2 * math.pi * t; welle(self.N, 0)
        for i in (0, 1): self.N[f'Welle{i}'].inputs['W'].default_value = .30 * math.sin(w) + i * 3; self.N.id_data if False else None
        kamera((0, -9, 1.5), (0, 0, 1.5 + (.80 if not self.hoch else 1.0)), 26 if not self.hoch else 30, self.hoch); return {}


class ArmLeer:
    """Bild 6: Unterarm und Hand von oben auf dunklem Stein, Finger nach rechts, Handgelenk in der Mitte."""
    def __init__(self, hoch):
        import bmesh
        uhr.bauen(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; m = holz(); arm = spindel('ua', UA + .10, .040, .043, .0285, m, .012, .03, sx=.68, seg=96); hand = Hand(m)
        ri, blatt = Vector((1, 0, 0)), Vector((0, 0, 1)); L = UA + .10; M = knochen((-(L - .030), 0, .0194), ri, blatt); arm.matrix_world = M; hg = Vector((.030, 0, .0194)); k = kugel('hg', .022, m); k.data.transform(Matrix.Diagonal((.72, 1.12, 1, 1))); k.matrix_world = knochen(hg, ri, blatt)
        hand.setze(knochen(hg, (1, 0, -.02), blatt), (7, 10, 7), ((-.10, -.62, -.78), (-.05, -.30, -.95)))
        st = uhr.gebuerstet('Tisch', 'X', (.060, .061, .063), .62, .5, .9); st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0
        bm = bmesh.new(); uhr.quader(bm, 0, 0, -.05, 0, 3, 3, fase=0); uhr.add('Tisch', bm, st, weighted=False)
        w = bpy.data.worlds.new('Tag'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.20, .21, .22, 1)
        flaeche('Fenster', .8, .6, (-.55, .50, .75), (0, 0, 0), 5.2, (1, .98, .95)); flaeche('Fuell', .8, .8, (.7, -.6, .8), (0, 0, 0), .8, (.9, .95, 1))
    def zeit6(self, t): co = kamera((0, 0, 1), (0, 0, 0), 100, False); co.matrix_world = Matrix.Translation((0, 0, 1)); return {}


BILDER = {'1-start': (Unterwasser, 'zeit1', 0), '2-beckenrand': (Beckenrand, 'zeit3', 0), '3-handgelenk-abend': (Handgelenk, 'zeit4', 0), '4-handgelenk-nacht': (lambda h: Handgelenk(h, True), 'zeit4', 0), '5-kulisse': (Kulisse, 'zeit5', 0), '6-arm-leer': (ArmLeer, 'zeit6', 0)}
CLIPS = {'clip-1-untertauchen': (Unterwasser, 'zeit1', 5), 'clip-2-sturz': (Beckenrand, 'zeit2', 5), 'clip-3-blick-zur-uhr': (Beckenrand, 'zeit3', 5), 'clip-4-handgelenk': (lambda h: Handgelenk(h, True), 'zeit4', 4), 'clip-5-kulisse': (Kulisse, 'zeit5', 6)}


def machen(szene, methode, t, datei, breite, hoehe, samples):
    info = getattr(szene, methode)(t); frei = isinstance(szene, Unterwasser)
    if frei: info['ziel'] = (breite, hoehe)
    rendern(datei, breite, hoehe, samples, frei, .15 if not isinstance(szene, Kulisse) else .35)
    if frei: szene.zusammen(datei, info).save(datei)
    elif 'nebel' in info: schaum(nebel(Image.open(datei), info['nebel'], (.655, .80, .34, .34) if breite > hoehe else (.45, .80, .62, .24)), info['schaum'], 10 - info['zeit']).save(datei)
    elif isinstance(szene, Kulisse):
        a = (np.asarray(Image.open(datei).convert('RGB')).astype(np.float32) / 255) ** 2.2; a = scheibe(a * np.where(a.max(-1, keepdims=True) > .55, 2.2, 1.0), max(breite, hoehe) / 115) ** (1 / 2.2)
        Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(datei)


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('art', choices=('bild', 'clip')); a.add_argument('name'); a.add_argument('--ziel', default='.'); a.add_argument('--hoch', action='store_true')
    a.add_argument('--samples', type=int); a.add_argument('--lang', type=int, help='lange Kante in Punkten'); a.add_argument('--zeiten', help='nur diese Zeitpunkte 0..1, mit Komma'); a.add_argument('--fps', type=int, default=12)
    o = a.parse_args(); kl, meth, sek = (BILDER if o.art == 'bild' else CLIPS)[o.name]; lang = o.lang or (1920 if o.art == 'bild' else 800); kurz = round(lang * 9 / 16 / 2) * 2
    br, ho = (kurz, lang) if o.hoch else (lang, kurz); name = o.name + ('-hoch' if o.hoch else ''); os.makedirs(o.ziel, exist_ok=True); sz = kl(o.hoch)
    if o.art == 'bild': machen(sz, meth, float(o.zeiten or 0), os.path.abspath(f'{o.ziel}/{name}.png'), br, ho, o.samples or 48)
    else:
        n = sek * o.fps; zeiten = [float(x) for x in o.zeiten.split(',')] if o.zeiten else [i / n if 'kulisse' in o.name else i / (n - 1) for i in range(n)]
        for i, t in enumerate(zeiten): machen(sz, meth, t, os.path.abspath(f'{o.ziel}/{name}-{i:04d}.png'), br, ho, o.samples or 12)
