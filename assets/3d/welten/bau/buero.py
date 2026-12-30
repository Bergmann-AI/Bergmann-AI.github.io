"""Büro „Das System bereitet vor, und Sie geben frei“: der Roboter sitzt nachts am Schreibtisch und sortiert Briefe. Hier entsteht alles um ihn herum:
Schreibtisch aus Nussbaum, Lederauflage, Briefständer (vom Besucher aus links), Kasten mit drei Schlitzen (rechts), Leselampe mit grünem Glas,
ein vorbereitetes Blatt mit Füllfeder für den Besucher und die Bücherwand. Der Roboter selbst und seine Bewegung: roboter-buero.js.
Maße in Metern wie beim Roboter (Schulter 0,56 m, Kopfmitte 0,82 m); er schaut nach +z."""
from welt import *
T = .178                                                                       # Höhe der Tischplatte
HX, HZ, HW = -.358, .392, -24.                                                 # Briefständer: Ort und Drehung
KX, KZ, KW, KH = .378, .405, 17., .152                                         # Kasten: Ort, Drehung, Höhe
SPALT = (.034, 0., -.034)                                                      # die drei Schlitze, von vorn nach hinten
BB, BH = .186, .128                                                            # Briefumschlag
LX, LZ = .600, .205                                                            # Leselampe
W_ = Welt('buero', [
    dict(o=(-1.95, 1.75, 1.05), z=(0, .70, 0), b=.9, h=.9, w=72, g=0),         # die ersten fünf sind die Lampen des Roboters (roboter-material.js)
    dict(o=(1.25, 1.35, -1.25), z=(0, .70, 0), b=.35, h=.9, w=130, g=1),
    dict(o=(-1.3, .75, -1.25), z=(0, .62, 0), b=.8, h=1.6, w=40, g=2),
    dict(o=(1.9, .9, 1.6), z=(0, .65, 0), b=1.6, h=1.6, w=4, g=3),
    dict(o=(.1, 2.2, -.2), z=(0, .8, 0), b=1.6, h=.35, w=12, g=3),
    dict(o=(LX - .01, T + .300, LZ + .012), z=(LX - .13, T, LZ + .13), b=.19, h=.07, w=8, g=1, je=(5, 3)),   # die Leselampe
    dict(o=(.10, 1.72, -.62), z=(.10, .70, -1.25), b=1.5, h=.10, w=9.0, g=1)],                                 # Bilderleuchte über der Bücherwand
    farben=[(.96, .90, .82), (1, .74, .44), (.40, .60, .95), (.80, .80, .80)], himmel=(.012, .014, .020), boden=None, rueckton=(1, .92, .82))
F = rx(90); hin = lambda x, z, w: (lambda n, p=(0, 0, 0), R=None: n.an(p, R).an((x, T, z), ry(w)))
# ------------------------------------------------------------------ Schreibtisch
TV, TH = .835, .158                                                            # Vorder- und Hinterkante der Platte
def gitter(b, t, nx, nz, m): u, v = np.linspace(-b / 2, b / 2, nx), np.linspace(-t / 2, t / 2, nz); X, Z = [a.ravel() for a in np.meshgrid(u, v, indexing='ij')]; i, j = np.meshgrid(np.arange(nx - 1), np.arange(nz - 1), indexing='ij'); return Netz(np.stack([X, 0 * X, Z], 1), viereck(np.stack([i * nz + j, i * nz + j + 1, (i + 1) * nz + j + 1, (i + 1) * nz + j], -1).reshape(-1, 4)), m)
TM = (TV + TH) / 2; W_.dazu(platte(rechteck(1.62, TV - TH, .030, 5, (0, -TM)), [rechteck(1.54, TV - TH - .08, 0, 0, (0, -TM))], .034, .010, HOLZ, 4, hinten=False).an((0, T - .034, 0), rx(-90)), fein=.09, eng=.015, winkel=40)
W_.dazu(gitter(1.548, TV - TH - .072, 32, 13, HOLZ).an((0, T - .0001, TM)), fein=.08, eng=.007, winkel=40)
W_.dazu(platte(rechteck(1.56, TV - TH - .06, 0, 0, (0, -TM)), (), .012, 0, HOLZ, 1, hinten=False).an((0, T - .046, 0), rx(-90)), fein=.4, winkel=40)             # Kehle unter der Platte
W_.knoten('front', (0, 0, 0), R=rx(-90)); vorn = lambda n, **k: W_.dazu(n.an(R=rx(90)), 'front', **k)                                        # die Maserung läuft auch vorn quer
vorn(kasten(1.52, .30, .020, .002, HOLZ, 0, 1).an((0, T - .046 - .15, TV - .052)), fein=.10, eng=.02, winkel=30)
for x, b in ((-.50, .40), (0, .52), (.50, .40)):
    a, i = rechteck(b, .200, .004, 2, (x, T - .165)), rechteck(b - .040, .160, .003, 2, (x, T - .165)); vorn(platte(a, [i], .011, .004, HOLZ, 2, hinten=False).an((0, 0, TV - .042)), fein=.07, eng=.014, winkel=40)
W_.dazu(platte(rechteck(.62, .36, .016, 5), [rechteck(.57, .31, 0, 0)], .0032, .0012, GRUEN, 2, hinten=False).an((.01, T, .545), rx(-90)), fein=.06, eng=.012, winkel=40)            # Lederauflage; die Goldlinie zeichnet der Shader
W_.dazu(gitter(.574, .314, 18, 10, GRUEN).an((.01, T + .0031, .545)), fein=.06, eng=.007)
# ------------------------------------------------------------------ Umschlag: leicht gewölbt; die Klappe zeichnet der Shader
def umschlag(b=BB, h=BH, m=PAPIER, bauch=.0014, t=.0016, x=.9, nx=9, ny=7):
    u, v = np.linspace(-1, 1, nx), np.linspace(-1, 1, ny); X, Y = [a.ravel() for a in np.meshgrid(u, v, indexing='ij')]; w = (1 - X ** 4) * (1 - Y ** 4); i, j = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1), indexing='ij'); q = np.stack([i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1], -1).reshape(-1, 4)
    vo = np.stack([X * b / 2, Y * h / 2, t / 2 + bauch * w], 1); n = Netz(vo, viereck(q), m) + Netz(vo * [1, 1, -1], viereck(q)[:, ::-1], m)
    r = [k * ny for k in range(nx)] + [(nx - 1) * ny + k for k in range(1, ny)] + [k * ny + ny - 1 for k in range(nx - 2, -1, -1)] + [k for k in range(ny - 2, 0, -1)]; r = np.array(r); r2 = np.roll(r, -1); o = nx * ny
    n = n + Netz(np.vstack([vo[r], (vo * [1, 1, -1])[r]]), viereck(np.stack([np.arange(len(r)) + len(r), np.roll(np.arange(len(r)), -1) + len(r), np.roll(np.arange(len(r)), -1), np.arange(len(r))], 1)), m); return n.wert(x)
siegel = dreh([(0, 0), (.0098, 0), (.0102, .0012, .0008), (.0094, .0030, .0010), (.0074, .0032, .0006), (.0066, .0020, .0005), (0, .0020)], 22, RUBIN, n=2).biege(lambda v: v * [1.02, 1, .98] + np.stack([.0005 * np.sin(v[:, 2] * 700), 0 * v[:, 0], .0005 * np.sin(v[:, 0] * 640 + 1)], 1) * (np.hypot(v[:, 0], v[:, 2]) > .007)[:, None]).an((0, -.0040, .0020), F)
brief = umschlag() + siegel
R_H, R_K = ry(HW), ry(KW); H0 = np.array([HX, T + .014, HZ]); K0 = np.array([KX, T, KZ])
def lage_h(z, neig, x=0., g=0.):   # Umschlag im Ständer: z = Unterkante, neig > 0 lehnt nach hinten (zum Roboter)
    R = R_H @ rx(-neig) @ rz(g); return H0 + R_H @ np.array([x, 0, z]) + R @ np.array([0, BH / 2, 0]), R
for n, z, neig in (('brief_a', .018, -15.), ('brief_b', .0055, 5.), ('brief_s', .0020, 5.2)): p, R = lage_h(z, neig); W_.knoten(n, p, R=R); W_.dazu(brief, n, fein=.05, eng=.012, winkel=40, schatten=n == 'brief_s')
rng = np.random.default_rng(4)
for k, (b, h, m) in enumerate(((.186, .128, PAPIER), (.180, .124, EMAIL), (.186, .128, PAPIER), (.190, .131, PAPIER), (.172, .118, EMAIL), (.186, .128, PAPIER), (.188, .130, PAPIER))):
    p, R = lage_h(-.0045 - .0062 * k, 5.6 + .28 * k + rng.uniform(-.4, .4), rng.uniform(-.003, .003), rng.uniform(-.7, .7)); W_.dazu(umschlag(b, h, m, nx=6, ny=5).an(p + R @ np.array([0, (h - BH) / 2, 0]), R), fein=.05, eng=.012, winkel=40)
# ------------------------------------------------------------------ Briefständer: Nussbaum und Messingbügel
st = hin(HX, HZ, HW)
W_.dazu(st(platte(rechteck(.222, .158, .010, 5, (0, .012)), (), .014, .004, HOLZ, 3), R=rx(-90)), fein=.04, eng=.007, winkel=40)
def buegel(z, h, b=.172, r=.0033): c = np.array(rund([(-b / 2, .012, 0), (-b / 2, h, 0), (b / 2, h, 0), (b / 2, .012, 0)], 0)); p = np.array(rund([(-b / 2, .010), (-b / 2, h, .020), (b / 2, h, .020), (b / 2, .010)], 0, 8)); return rohr(np.column_stack([p, np.full(len(p), z)]), r, 14, MESSING, kappe=False)
for z, h in ((.0385, .060), (-.0725, .130)):
    W_.dazu(st(buegel(z, h)), fein=.04, eng=.007, winkel=60)
    for x in (-.086, .086): W_.dazu(st(dreh([(.0034, .0138), (.0078, .0138), (.0078, .0165, .0010), (.0052, .0195, .0012), (.0034, .0195)], 20, MESSING, n=2).an((x, 0, z))), fein=.05, winkel=40)
W_.dazu(st(kasten(.190, .0050, .0050, .0014, MESSING, 0, 2).an((0, .0165, .0250))), fein=.05, winkel=40)                                                   # Leiste, an der die Umschläge stehen
# ------------------------------------------------------------------ Kasten mit drei Schlitzen
ka = hin(KX, KZ, KW); kb, kt = .236, .132
W_.knoten('kv', K0, R=R_K @ rx(-90)); W_.knoten('ks', K0, R=R_K @ rz(-90)); kf = lambda n, k, **q: W_.dazu(n.an(R=(rx(-90) if k == 'kv' else rz(-90)).T), k, **q)      # Maserung: vorn quer, an den Seiten auch
kf(kasten(kb, KH - .012, .010, .0022, HOLZ, 0, 2).an((0, KH / 2 + .002, kt / 2 - .005)), 'kv', fein=.035, eng=.007, winkel=35); kf(kasten(kb, KH - .012, .010, .0022, HOLZ, 0, 2).an((0, KH / 2 + .002, -kt / 2 + .005)), 'kv', fein=.06, winkel=35)
for s in (-1, 1): kf(kasten(kt - .020, KH - .012, .010, .0010, HOLZ, 0, 1).an((s * (kb / 2 - .005), KH / 2 + .002, 0), ry(90)), 'ks', fein=.035, eng=.007, winkel=35)
W_.dazu(ka(platte(rechteck(kb + .010, kt + .010, .004, 3), (), .010, .003, HOLZ, 2), R=rx(-90)), fein=.05, winkel=40)
W_.dazu(ka(platte(rechteck(kb - .001, kt - .001, .003, 3), [rechteck(BB + .012, .0125, .0062, 5, (0, -z)) for z in SPALT], .0050, .0011, MESSING, 2).buerste((1, 0, 0)), (0, KH - .0040, 0), rx(-90)), fein=.03, eng=.006, winkel=40)       # Deckplatte
for z in SPALT: W_.dazu(ka(platte(rechteck(BB + .0165, .0170, .0085, 6, (0, -z)), [rechteck(BB + .012, .0125, .0062, 6, (0, -z))], .0020, .0008, GOLD, 2, hinten=False), (0, KH + .0010, 0), rx(-90)), fein=.03, winkel=45)                 # polierter Rand je Schlitz
for s in (-1, 1):
    for z in (-.0535, .0535): W_.dazu(ka(schlitzschraube(.0036, .5, MESSING, 40 * s), (s * .1085, KH + .0010, z), rx(-90)), fein=.05, winkel=40)
W_.dazu(ka(kasten(kb - .022, .002, kt - .022, 0, GUMMI, 0, 1), (0, .012, 0)) + ka(platte(rechteck(kb - .022, KH - .02, 0, 0), (), .001, 0, GUMMI, 1).an((0, KH / 2, -kt / 2 + .011))) + ka(platte(rechteck(kb - .022, KH - .02, 0, 0), (), .001, 0, GUMMI, 1).an((0, KH / 2, kt / 2 - .011))), fein=.2)   # innen dunkel
a, i = rechteck(.066, .030, .003, 3), rechteck(.054, .018, .0015, 3); W_.dazu(ka(platte(a, [i], .0032, .0011, MESSING, 2, hinten=False), (0, .066, kt / 2)), fein=.03, winkel=40); W_.dazu(ka(platte(i, (), .0010, 0, CREME, 1, hinten=False), (0, .066, kt / 2)), fein=.03)   # Schildrahmen
for x in (-.0295, .0295): W_.dazu(ka(dreh([(.0022, .003), (.0018, .0042), (0, .0046)], 10, STAHL).an(R=F), (x, .066, kt / 2)), fein=.05, winkel=50)
# ------------------------------------------------------------------ Leselampe: Messing, Schirm aus grünem Glas
la = hin(LX, LZ, -14)
W_.dazu(la(dreh([(0, 0), (.0640, 0), (.0660, .0040, .0015), (.0640, .0100, .0025), (.0560, .0130, .002), (.0540, .0170, .002), (.0300, .0230, .010), (.0150, .0300, .006), (.0100, .0400)], 72, MESSING, n=3)), fein=.03, eng=.006, winkel=35)
W_.dazu(la(dreh([(.0100, .038), (.0150, .044, .003), (.0150, .050, .003), (.0085, .056, .003), (.0070, .120, .03), (.0095, .190, .02), (.0070, .240, .01), (.0125, .248, .003), (.0125, .254, .003), (.0065, .260, .003), (.0060, .300)], 32, MESSING, n=3)), fein=.03, eng=.006, winkel=40)
W_.dazu(la(rohr(kurve([(0, .296, 0), (0, .330, -.004), (0, .362, .010), (0, .376, .034), (0, .374, .052)], 7), .0058, 14, MESSING)), fein=.03, winkel=60)
SY, SZ_ = .306, .046; pr = [(.0060, -.1240), (.0260, -.1225, .006), (.0420, -.1150, .014), (.0570, -.0920, .03), (.0600, 0, .20), (.0570, .0920, .03), (.0420, .1150, .014), (.0260, .1225, .006), (.0060, .1240)]
schirm = dreh(pr, 40, BLAU, n=4, von=-8, bis=188); innen = dreh(pr, 20, LEUCHTE, n=1, von=-8, bis=188)                               # halbe Drehung um die Längsachse
W_.dazu(la(schirm.an((0, SY, SZ_), np.array([[0, 1., 0], [0, 0, -1.], [-1., 0, 0]]) @ ry(90))), fein=.030, eng=.007, winkel=50)
W_.dazu(la(Netz(innen.v * [.955, .985, .955], innen.t[:, ::-1], LEUCHTE).wert(lambda v: np.clip(1 - np.abs(v[:, 1]) / .15, 0, 1)).an((0, SY, SZ_), np.array([[0, 1., 0], [0, 0, -1.], [-1., 0, 0]]) @ ry(90))), fein=.05, schatten=False)
for s in (-1, 1): W_.dazu(la(dreh([(0, 0), (.0100, 0), (.0100, .004, .001), (.0050, .008, .002), (.0062, .013, .003), (0, .0165)], 22, MESSING, n=3).an((s * .1235, SY, SZ_), zu((s, 0, 0)))), fein=.05, winkel=45)
W_.dazu(la(rohr(kurve([(.058, SY - .006, SZ_ + .012), (.059, SY - .060, SZ_ + .013), (.059, SY - .108, SZ_ + .013)], 4), .0011, 8, MESSING) + kugel(.0046, 16, MESSING).an((.059, SY - .112, SZ_ + .013))), fein=.05, winkel=60)   # Zugkette
# ------------------------------------------------------------------ Für den Besucher: ein vorbereitetes Blatt und eine Füllfeder
W_.knoten('blatt', (.012, T + .0038, .565), R=ry(-5)); ecke = lambda v: v + np.stack([0 * v[:, 0], .10 * np.clip((v[:, 0] + v[:, 2] - .125) / .075, 0, 1) ** 2 * .075, 0 * v[:, 0]], 1)
g = platte(rechteck(.176, .236, .0010, 1), (), .0006, 0, PAPIER, 1, hinten=False).an(R=rx(-90)); W_.dazu(g.wert(.3), 'blatt', fein=.020, eng=.007, winkel=40)
fe = dreh([(0, 0), (.0026, 0), (.0036, .004, .001), (.0052, .024), (.0054, .026)], 24, SCHWARZ, n=2) + dreh([(.0054, .026), (.0060, .0262, .0004), (.0060, .0290, .0004), (.0056, .0292)], 24, GOLD, n=2) + dreh([(.0056, .0290), (.0066, .034, .01), (.0070, .070, .06), (.0062, .110, .02), (.0050, .121, .003)], 28, SCHWARZ, n=5) + dreh([(.0050, .1205), (.0055, .1208, .0004), (.0055, .1232, .0004), (.0048, .1236)], 24, GOLD, n=2) + dreh([(.0048, .1234), (.0040, .1290, .003), (0, .1310)], 24, SCHWARZ, n=4)
nb = np.array(rund([(-.0032, .003), (-.0036, -.007, .003), (0, -.0205), (.0036, -.007, .003), (.0032, .003)], 0, 4)); fe = fe + platte(nb[::-1] if False else nb, (), .0007, .0002, GOLD, 1).biege(lambda v: v + np.stack([0 * v[:, 0], 0 * v[:, 0], .0030 - 55 * v[:, 0] ** 2], 1))
W_.dazu(fe.an((.050, T + .0038 + .0072, .602), ry(-58) @ rx(-90)), fein=.03, eng=.006, winkel=45)
# ------------------------------------------------------------------ Bücherwand (unscharf)
z0 = -1.10
W_.dazu(platte(rechteck(4.6, 2.2, 0, 0, (-.3, .80)), (), .01, 0, WARMWAND, 1, hinten=False).an((0, 0, z0 - .22)), ebene='hinten', fein=.35, eng=.06)
bo = [-.06, .345, .750, 1.155, 1.560]; sa = np.arange(-2.32, 1.95, .61)
for y in bo: W_.dazu(kasten(4.30, .026, .235, 0, WARMWAND, 0, 1).an((-.18, y, z0 - .110)), ebene='hinten', fein=.35, eng=.07, winkel=30)
for x in sa: W_.dazu(kasten(.030, 1.70, .245, 0, WARMWAND, 0, 1).an((x, .75, z0 - .108)), ebene='hinten', fein=.35, eng=.07, winkel=30)
rng = np.random.default_rng(11); farb = [LEDER, LEDER, GRUEN, CHROM, LEDER, CREME, CHROM, HOLZ]
for x0 in sa[1:-1]:
    for y in bo[:-1]:
        x = x0 + .022; ende = x0 + .61 - .02; frei = rng.uniform(.0, .14); links = rng.random() < .5; reihe = rng.choice(farb) if rng.random() < .45 else None; h0 = rng.uniform(.25, .315); x += frei if links else 0; ende -= 0 if links else frei
        while x < ende - .03:
            b, h, t = (rng.uniform(.030, .040), h0, .17) if reihe is not None else (rng.uniform(.022, .052), rng.uniform(.215, .325), rng.uniform(.13, .18))
            if x + b > ende: break
            m = int(reihe if reihe is not None else rng.choice(farb)); kipp = -7 if (not links and x + 2 * b > ende - .03 and frei > .06) else 0
            bu = platte(rechteck(b - .0025, h, 0, 0), (), t, .006, m, 1, hinten=False)
            for u in ((.80, .20) if m != CREME else (.62,)): c = (b - .012) / 2; d = .0045 if m != CREME else .032; bu = bu + Netz([(-c, h * (u - .5) - d, t + .001), (c, h * (u - .5) - d, t + .001), (c, h * (u - .5) + d, t + .001), (-c, h * (u - .5) + d, t + .001)], [(0, 1, 2), (0, 2, 3)], GOLD if m != CREME else LEDER)
            W_.dazu(bu.an((x + b / 2, y + .013 + h / 2, z0 - .215 + rng.uniform(0, .015)), rz(kipp)), ebene='hinten', fein=.4, winkel=30); x += b
# Körper und Kopf des Roboters werfen Schatten auf Tisch und Wand (die Arme rechnet der Shader)
W_.dazu(dreh([(0, -.10), (.88, -.08), (.86, .20), (.84, .30), (1.0, .42), (1.05, .54), (.70, .635), (.34, .66), (.30, .72), (0, .73)], 28, LACK).mal((.160, 1, .098)).an((0, 0, .036)), ebene='schatten', fein=.5); W_.dazu(kugel(1, 20, LACK).mal((.074, .118, .092)).an((0, .825, .036)), ebene='schatten', fein=.5)
W_.mehr.update(tisch=T, brief=[BB, BH], staender=dict(p=H0.tolist(), w=HW, vorn=[.018, -15.], hinten=[.0055, 5.]), kasten=dict(p=K0.tolist(), w=KW, h=KH, spalt=SPALT), lampe=(np.array([LX, T, LZ]) + ry(-14) @ np.array([0, SY - .02, SZ_])).tolist())
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 80000)), weit=.14, M=192).packe(sys.argv[1])
