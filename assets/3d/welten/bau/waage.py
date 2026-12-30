"""Preise: eine Präzisionswaage aus Messing und Stahl. Links Gewichte, rechts die Krone der Premium-Angebote. Sie pendelt und kommt ins Gleichgewicht."""
from welt import *
W_ = Welt('waage', [
    dict(o=(-1.55, 1.75, 1.45), z=(0, .55, 0), b=1.0, h=1.0, w=54, g=0),      # Führungslicht, vorn links
    dict(o=(1.25, 1.35, -.95), z=(0, .55, 0), b=.30, h=1.2, w=84, g=1),       # warme Kante hinten rechts
    dict(o=(-1.35, 1.0, -.95), z=(0, .55, 0), b=.30, h=1.3, w=34, g=2),       # kühlere Kante hinten links
    dict(o=(0, 2.3, .25), z=(0, .4, 0), b=1.5, h=.5, w=14, g=3),              # weiches Licht von oben
    dict(o=(1.15, .42, 3.3), z=(0, .55, 0), b=2.3, h=1.5, w=5.5, g=3),        # Aufheller vorn: ihn spiegeln Balken und Säule
    dict(o=(-.1, .05, -1.05), z=(-.1, 1.5, -1.68), b=1.1, h=.08, w=9, g=1)],   # streift über die Wand
    farben=[(1, .955, .89), (1, .80, .56), (.62, .80, 1), (.95, .97, 1)], himmel=(.010, .011, .014), boden=0., rueckton=(1, .90, .78))
D, L_ = .86, .42   # Drehpunkt, halbe Länge des Balkens
W_.knoten('balken', (0, D, 0)); W_.knoten('schale_l', (-L_, .012, 0), 'balken'); W_.knoten('schale_r', (L_, .012, 0), 'balken')
# ------------------------------------------------------------------ Boden, Fuß, Säule
W_.dazu(dreh([(0, -.0005), (.12, -.0005), (.24, -.0005), (.40, -.0005), (.62, -.0005), (.95, -.0005), (1.5, -.0005), (2.6, -.0005)], 48, BODEN), winkel=20, fein=.40, eng=.010)
W_.dazu(dreh([(0, .0), (.205, .0, .004), (.205, .024, .010), (.150, .030, .004), (.150, .0305), (.075, .0305), (0, .0305)], 96, SCHWARZ, n=4), fein=.06)
W_.dazu(dreh([(.150, .028), (.156, .030, .0015), (.156, .036, .0025), (.147, .038, .002), (.140, .030)], 96, MESSING, n=3), fein=.05)
W_.dazu(dreh([(.142, .030), (.139, .040, .006), (.108, .050, .010), (.062, .058, .020), (.044, .086, .012), (.040, .092)], 72, METALL, n=5), fein=.05)
W_.dazu(dreh([(.036, .088), (.046, .090, .003), (.046, .102, .004), (.036, .106, .003), (.030, .112)], 56, MESSING, n=3), fein=.05)
saeule = [tuple(x) for x in kurve([(.0262, .106), (.0292, .124), (.0278, .146), (.0236, .170), (.0205, .205), (.0184, .260), (.0168, .340), (.0158, .440), (.0152, .560), (.0152, .640), (.0162, .676), (.0184, .702), (.0166, .720), (.0150, .726)], 3)]
W_.dazu(dreh(saeule, 40, METALL), fein=.06)
for y, r, h in ((.176, .0285, .010), (.436, .0195, .008), (.722, .0215, .010)): W_.dazu(dreh([(.012, y - h * .9), (r * .80, y - h * .8, .002), (r, y - h * .35, h * .3), (r, y + h * .35, h * .3), (r * .80, y + h * .8, .002), (.012, y + h * .9)], 44, MESSING, n=3), fein=.05)
# Kopf: Gabel mit Lager
W_.dazu(dreh([(.012, .728), (.026, .734, .004), (.026, .752, .005), (.012, .758)], 44, METALL, n=3), fein=.05)
g_ = kurve([(.0215, .744), (.0200, .762), (.0168, .786), (.0162, .806), (.0190, .830), (.0238, .850)], 3)[:, :2]; gabel = np.vstack([g_, kreis(.0255, 14, (0, D), -20, 200), g_[::-1] * [-1, 1]])
for z in (.0165, -.0255): W_.dazu(platte(gabel, (), .009, .0016, MESSING, 2).buerste((0, 1, 0)).an((0, 0, z)), fein=.02)
W_.dazu(dreh([(0, -.030), (.0115, -.030, .0025), (.0115, .030, .0025), (0, .030)], 32, STAHL, n=3).an((0, D, 0), rx(90)), fein=.05)
for z, s in ((.0262, 1), (-.0262, -1)): W_.dazu(schlitzschraube(.0062, .5, STAHL, 35).an((0, .772, z), np.eye(3) if s > 0 else ry(180)), fein=.02)
W_.dazu(kugel(.0125, 32, MESSING).an((0, D + .047, 0)) + dreh([(.0060, D + .026), (.0085, D + .032, .002), (.0045, D + .037)], 28, MESSING, n=3) + dreh([(0, D + .018), (.0150, D + .018), (.0150, D + .0275, .002), (0, D + .0285)], 36, MESSING, n=3), fein=.05)
# Teilung unten an der Säule: helles Emailschild mit Strichen (die Striche zeichnet der Shader)
schild = np.vstack([kreis(.560, 40, (0, D), 270 - 9.2, 270 + 9.2), kreis(.500, 30, (0, D), 270 + 9.2, 270 - 9.2)])
W_.dazu(platte(schild, (), .004, .0010, EMAIL, 1).an((0, 0, .022)), fein=.05); W_.dazu(platte(np.vstack([kreis(.5655, 40, (0, D), 270 - 9.9, 270 + 9.9), kreis(.4945, 30, (0, D), 270 + 9.9, 270 - 9.9)]), (), .006, .0014, MESSING, 2).an((0, 0, .0165)), fein=.05)
W_.dazu(kasten(.018, .018, .022, .002, MESSING).an((0, D - .530, .010)), fein=.02)
# ------------------------------------------------------------------ Balken: schlankes Fachwerk aus Stahl, Fassungen aus Messing
def h_(x): return .0085 + .031 * (1 - (abs(x) / L_) ** 1.35)
xs = np.linspace(-L_ - .004, L_ + .004, 61); ob = [(x, h_(x)) for x in xs[::-1]]; un = [(x, -h_(x) * .82) for x in xs]; umriss = np.array(un + ob); felder = [.060, .134, .208, .280, .348]; loecher = []
for s in (1, -1):
    for i in range(4):
        a, b = felder[i], felder[i + 1]; g = .0058; o = lambda x: h_(x) - .0075; u = lambda x: -h_(x) * .82 + .0075
        if i % 2 == 0: d = [[(a + g, u(a + g)), (b - g * 1.7, u(b - g * 1.7)), (a + g, o(a + g) - .004)], [(b, u(b) + .004), (b, o(b)), (a + g * 1.9, o(a + g * 1.9))]]
        else: d = [[(a + g, o(a + g)), (b - g * 1.7, o(b - g * 1.7)), (a + g, u(a + g) + .004)], [(b, o(b) - .004), (b, u(b)), (a + g * 1.9, u(a + g * 1.9))]]
        for q in d: loecher.append(np.array(rund([(s * x, y) for x, y in q], .0022, 3, True)))
W_.dazu(platte(umriss, loecher, .0115, .0016, STAHL, 3).buerste((1, 0, 0)).an((0, 0, -.00575)), 'balken', fein=.05)
for z, s in ((.0055, 1), (-.0055, -1)): W_.dazu(dreh([(0, 0), (.0335, 0, .001), (.0335, .0035, .0018), (.0235, .0050, .0012), (.0225, .0040, .0008), (.0130, .0040)], 48, MESSING, n=2).an((0, 0, z), rx(90 * s)), 'balken', fein=.05)
for s in (1, -1):
    W_.dazu(kasten(.020, .026, .021, .0030, MESSING, .004).an((s * L_, .003, 0)), 'balken', fein=.05); W_.dazu(dreh([(0, 0), (.0024, 0), (.0024, .034, .001), (0, .034)], 20, STAHL).an((s * (L_ + .009), .004, 0), rz(-90 * s)), 'balken', fein=.05)
    for a, r in ((.014, .0085), (.0225, .0068)): W_.dazu(platte(zahnkranz(22, r, r * .10, .5, .8, -1), (), .0052, .0008, MESSING, 1).an((s * (L_ + a), .004, 0), ry(90)), 'balken', winkel=30, fein=.05)
# Zeiger: wie ein Uhrzeiger mit Grat in der Mitte, eine Seite spiegelt hell, die andere dunkel
yz = np.array([-.018, -.10, -.30, -.500, -.526]); bz = np.array([.0068, .0056, .0036, .0018, .0002]); zv = np.array([p for y, b in zip(yz, bz) for p in ((-b, y, .0285), (0, y, .0285 + b * .62 + .0006), (b, y, .0285))])
W_.dazu(Netz(zv, [t for i in range(4) for a in [3 * i] for t in ((a, a + 3, a + 4), (a, a + 4, a + 1), (a + 1, a + 4, a + 5), (a + 1, a + 5, a + 2))], STAHL, (0, 1, 0)), 'balken', winkel=12, fein=.05)
W_.dazu(dreh([(0, .0220), (.0110, .0220, .001), (.0110, .0335, .002), (0, .0340)], 40, MESSING).an((0, 0, 0), rx(90)), 'balken', fein=.05)
# ------------------------------------------------------------------ Schalen an Ketten
R, T = .142, -.462   # Radius und Tiefe der Schale unter dem Balkenende
for kn in ('schale_l', 'schale_r'):
    haken = kurve([(0, .000, 0), (.0075, -.006, 0), (.0070, -.016, 0), (0, -.022, 0), (0, -.030, 0), (-.0060, -.036, 0), (-.0060, -.045, 0), (0, -.051, 0), (.0055, -.047, 0)], 4); W_.dazu(rohr(haken, .0018, 8, STAHL), kn, fein=.02, winkel=70)
    W_.dazu(ring(.0125, .0019, 36, 8, MESSING).an((0, -.0635, 0), rx(90)), kn, fein=.02, winkel=60)
    for i in range(3):
        w = math.radians(90 + 120 * i + 14); p = np.array([math.cos(w) * (R - .0005), T + .0075, math.sin(w) * (R - .0005)]); a = np.array([math.cos(w) * .009, -.0745, math.sin(w) * .004])
        W_.dazu(kette(a, p, .0150, .0082, .00125, MESSING, 6, 5), kn, fein=.03, winkel=85); W_.dazu(kugel(.0046, 14, MESSING).an(p + [0, -.002, 0]), kn, fein=.02, winkel=60)
    prof = [(0, T - .0275), (.050, T - .0245), (.100, T - .0140), (.128, T - .0040), (R - .003, T + .0020), (R + .0012, T + .0030, .001), (R + .0030, T + .0046, .0012), (R + .0012, T + .0062, .001), (R - .0035, T + .0050), (.127, T - .0012), (.099, T - .0112), (.050, T - .0215), (0, T - .0245)]
    W_.dazu(dreh(prof, 80, MESSING, .02, 2), kn, fein=.05, winkel=50)
def gewicht(r, h): return dreh([(0, 0), (r, 0, r * .10), (r, h, r * .14), (r * .42, h + r * .06, r * .10), (r * .30, h + r * .26, r * .12), (r * .52, h + r * .46, r * .20), (r * .50, h + r * .66, r * .22), (0, h + r * .74)], 40, STAHL, n=3)
boden_ = lambda x, z: np.interp(math.hypot(x, z), [0, .050, .099, .127], [T - .0245, T - .0215, T - .0112, T - .0012])
for i, (x, z, r, h) in enumerate(((-.030, -.028, .0330, .056), (.046, -.012, .0250, .042), (-.012, .050, .0190, .030), (.036, .046, .0140, .021), (.066, .030, .0100, .015))): W_.knoten(f'gew{i}', (x, max(boden_(x, z), boden_(x + math.copysign(r, x), z)) - .0012, z), 'schale_l'); W_.dazu(gewicht(r, h), f'gew{i}', fein=.03)
# ------------------------------------------------------------------ Krone: Reif mit acht Zacken, Kugeln auf den Spitzen
def krone(R0=.066, H=.034, Z=.050, n=8, d=.0030, seg=208):
    w = np.arange(seg) * 2 * math.pi / seg; f = np.abs(((w * n / (2 * math.pi)) % 1) - .5) * 2; oben = H + Z * f ** 1.45 * np.where((np.arange(seg) * n // seg + (((np.arange(seg) * n / seg) % 1) > .5)) % 2 == 0, 1., .66)   # hohe und niedrige Zacken im Wechsel
    st = []; r_ = lambda y: R0 * (1 + .30 * (np.maximum(y - H * .6, 0) / .09) ** 1.25)   # oben weitet sich der Reif
    for u in np.linspace(0, 1, 7): y = u * (oben - .0010); st.append((r_(y) + d / 2, y))
    for a in np.linspace(0, math.pi, 4)[1:-1]: st.append((r_(oben) + d / 2 * math.cos(a), oben - .0010 + .0010 * math.sin(a)))
    for u in np.linspace(1, 0, 7): y = u * (oben - .0010); st.append((r_(y) - d / 2, y))
    P = np.stack([np.stack([r * np.cos(w), np.broadcast_to(y, w.shape), -r * np.sin(w)], 1) for r, y in st], 1); k = P.shape[1]; i, j = np.meshgrid(np.arange(seg), np.arange(k), indexing='ij'); i2, j2 = (i + 1) % seg, (j + 1) % k; q = np.stack([i * k + j, i2 * k + j, i2 * k + j2, i * k + j2], -1).reshape(-1, 4)
    g = Netz(P.reshape(-1, 3), viereck(q), GOLD); sp = [(2 * math.pi * i / n, H + Z * (1. if i % 2 == 0 else .66)) for i in range(n)]
    kug = [kugel(.0062 if i % 2 == 0 else .0046, 18, GOLD).an((r_(y) * math.cos(a), y + .0040, -r_(y) * math.sin(a))) for i, (a, y) in enumerate(sp)]
    return g, sum(kug), dreh([(R0 - .003, -.001), (R0 + .0040, -.001, .0014), (R0 + .0048, .0045, .002), (R0 + .0030, .0085, .0012), (R0 + .0012, .0095)], 96, GOLD, n=3), dreh([(R0 + .0008, H * .62), (R0 + .0034, H * .66, .0010), (R0 + .0034, H * .80, .0010), (R0 + .0008, H * .84)], 96, GOLD, n=2), sum(kugel(.0030, 10, GOLD).an(((R0 + .0024) * math.cos(a), H * .39, -(R0 + .0024) * math.sin(a))) for a in np.arange(28) * 2 * math.pi / 28)
kr = rx(-7) @ ry(11)
W_.knoten('krone', (.004, T - .0150, .004), 'schale_r', kr)
for i, t in enumerate(krone()): W_.dazu(t, 'krone', fein=.03, winkel=(40, 60, 48, 48, 85)[i])
# ------------------------------------------------------------------ Wand hinter der Waage: senkrechte Lamellen, von unten warm gestreift
for i in range(-19, 20): W_.dazu(platte(rechteck(.094, 3.0), (), .05, .012, WARMWAND, 1, hinten=False).an((i * .118, 1.502, -1.66)), fein=.42, eng=.2, ebene='hinten', winkel=60)
W_.dazu(platte(rechteck(5.2, 3., 0), (), .01, 0, SCHWARZ, 1, hinten=False).an((0, 1.502, -1.70)), fein=.8, eng=.3, ebene='hinten')
W_.stellungen = [{}]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 95000)), weit=.25).packe(sys.argv[1])
