"""Preise: eine Präzisionswaage aus Messing und Stahl. Links Gewichte, rechts die Krone der Premium-Angebote. Sie pendelt und kommt ins Gleichgewicht.
Gebaut wie eine alte Analysenwaage: Stellschrauben und Dosenlibelle am Fuß, kannelierte Säule, Rubinlager, Teilung und Reiter auf dem Balken, davor der Gewichtssatz."""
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
# ------------------------------------------------------------------ Boden, Fuß mit drei Stellschrauben und Dosenlibelle
W_.dazu(dreh([(r, -.0005) for r in (2.6, 1.5, .95, .62, .40, .24, .12, 0)], 48, BODEN), winkel=20, fein=.40, eng=.010)
W_.dazu(dreh([(.10, .0132), (.192, .0132, .003), (.2050, .0165, .0035), (.2050, .0222, .0040), (.1988, .0258, .0012), (.1945, .0258, .0012), (.1922, .0302, .0032), (.150, .0306), (.075, .0306)], 100, SCHWARZ, n=3), fein=.05, eng=.010)
W_.dazu(dreh([(.1984, .0256), (.1984, .0270, .0005), (.1956, .0270, .0005), (.1956, .0256)], 128, GOLD, n=2), fein=.05)
W_.dazu(dreh([(.148, .0300), (.1560, .0306, .0010), (.1572, .0335, .0018), (.1555, .0362, .0012), (.1530, .0368, .0006), (.1522, .0392, .0014), (.1480, .0400, .0014), (.1430, .0385, .0006), (.140, .0330)], 92, MESSING, n=2), fein=.05)
W_.dazu(dreh([(.143, .0330), (.1405, .0405, .005), (.1200, .0465, .008), (.1080, .0500, .003), (.1055, .0530, .0014), (.1020, .0530, .0014), (.0930, .0535, .006), (.0640, .0600, .018), (.0460, .0830, .012), (.0400, .0920)], 76, METALL, n=4), fein=.05, eng=.012)
W_.dazu(dreh([(.1062, .0512), (.1062, .0538, .0006), (.1034, .0538, .0006), (.1034, .0520)], 104, GOLD, n=2), fein=.05)
for w in (90, 210, 330):
    p = np.array([.1765 * math.cos(math.radians(w)), 0, -.1765 * math.sin(math.radians(w))]); W_.dazu(dreh([(0, 0), (.0100, 0, .0008), (.0100, .0022, .0010), (.0048, .0048, .002), (.0046, .0140)], 32, CHROM, n=3).an(p), fein=.05)
    W_.dazu((dreh([(.0060, .0304), (.0060, .0330)], 24, STAHL) + dreh([(.0060, .0330), (.0138, .0330, .0008), (.0142, .0340)], 40, MESSING, n=2) + riffel(.0146, .0340, .0422, 34, .0008, MESSING) + dreh([(.0142, .0422), (.0136, .0434, .0008), (.0100, .0436, .0006), (.0092, .0428, .0006), (.0050, .0428)], 40, MESSING, n=2) + dreh([(.0050, .0428), (.0050, .0462, .0010), (0, .0466)], 24, CHROM, n=3)).an(p), fein=.05, winkel=32)
p = np.array([.1765 * math.cos(math.radians(250)), 0, -.1765 * math.sin(math.radians(250))])   # Dosenlibelle: Schwebt die Blase im Kreis, steht die Waage gerade
W_.dazu(dreh([(.0165, .0304), (.0165, .0322, .0006), (.0148, .0330, .0006), (.0148, .0392, .0012), (.0122, .0396, .0008), (.0116, .0380)], 44, MESSING, n=3).an(p), fein=.05); W_.dazu(dreh([(.0119, .0378), (.0080, .0392), (.0040, .0400), (0, .0403)], 36, GLAS, lang=0).wert(.5).an(p), fein=.05, winkel=80)
W_.dazu((dreh([(.0052, .0400), (.0045, .0402)], 32, SCHWARZ) + kugel(.0034, 18, GLAS, 0, 90).mal((1, .35, 1)).wert(.9).an((.0004, .0397, -.0006))).an(p), fein=.05, winkel=80)
# ------------------------------------------------------------------ Säule: gedrechselter Sockel, darüber kannelierter Schaft
W_.dazu(dreh([(.036, .088), (.0465, .0895, .002), (.0480, .0935, .0025), (.0465, .0975, .0015), (.0420, .0985, .0008), (.0410, .1020, .002), (.0350, .1060, .003), (.030, .112)], 64, MESSING, n=3), fein=.05)
W_.dazu(dreh([tuple(x) for x in kurve([(.0262, .106), (.0300, .124), (.0288, .144), (.0240, .162), (.0215, .172)], 5)], 48, METALL), fein=.06)
W_.dazu(kannel([tuple(x) for x in kurve([(.0212, .178), (.0204, .215), (.0186, .280), (.0172, .350), (.0164, .432)], 3)], 14, .0021, METALL), fein=.05, winkel=30); W_.dazu(kannel([tuple(x) for x in kurve([(.0160, .438), (.0156, .520), (.0154, .620), (.0156, .690)], 3)], 14, .0019, METALL), fein=.05, winkel=30)
W_.dazu(dreh([tuple(x) for x in kurve([(.0158, .690), (.0184, .704), (.0166, .720), (.0150, .726)], 4)], 40, METALL), fein=.06)
for y, r, h in ((.176, .0300, .011), (.436, .0212, .009), (.692, .0196, .006), (.722, .0222, .010)): W_.dazu(dreh([(.012, y - h * .95), (r * .78, y - h * .85, .0012), (r * .84, y - h * .50, .0008), (r * .96, y - h * .42, h * .12), (r, y, h * .30), (r * .96, y + h * .42, h * .12), (r * .84, y + h * .50, .0008), (r * .78, y + h * .85, .0012), (.012, y + h * .95)], 48, MESSING, n=3), fein=.05)
# Kopf: Gabel mit Lager
W_.dazu(dreh([(.012, .728), (.026, .734, .004), (.026, .752, .005), (.012, .758)], 44, METALL, n=3), fein=.05)
g_ = kurve([(.0215, .744), (.0200, .762), (.0168, .786), (.0162, .806), (.0190, .830), (.0238, .850)], 4)[:, :2]; gabel = np.vstack([g_, kreis(.0255, 22, (0, D), -20, 200), g_[::-1] * [-1, 1]])
for z in (.0165, -.0255): W_.dazu(platte(gabel, (), .009, .0020, MESSING, 3, m_fase=GOLD).buerste((0, 1, 0)).an((0, 0, z)), fein=.02)
W_.dazu(dreh([(0, -.030), (.0115, -.030, .0025), (.0115, .030, .0025), (0, .030)], 32, STAHL, n=3).an((0, D, 0), rx(90)), fein=.05)
for z, s in ((.0262, 1), (-.0262, -1)): W_.dazu(schlitzschraube(.0062, .5, BLAU, 35).an((0, .772, z), np.eye(3) if s > 0 else ry(180)), fein=.02)
W_.dazu(kugel(.0125, 36, MESSING).an((0, D + .0475, 0)) + dreh([(.0055, D + .026), (.0090, D + .0315, .0018), (.0048, D + .0370)], 32, MESSING, n=4) + dreh([(0, D + .018), (.0150, D + .018), (.0150, D + .0245, .0012), (.0120, D + .0262, .0008), (.0110, D + .0285, .0010), (0, D + .0288)], 40, MESSING, n=3), fein=.05)
# Teilung unten an der Säule: helles Emailschild mit Strichen (die Striche zeichnet der Shader)
schild = np.vstack([kreis(.560, 40, (0, D), 270 - 9.2, 270 + 9.2), kreis(.500, 30, (0, D), 270 + 9.2, 270 - 9.2)])
W_.dazu(platte(schild, (), .004, .0010, EMAIL, 1).an((0, 0, .022)), fein=.05); W_.dazu(platte(np.vstack([kreis(.5655, 40, (0, D), 270 - 9.9, 270 + 9.9), kreis(.4945, 30, (0, D), 270 + 9.9, 270 - 9.9)]), (), .0072, .0018, MESSING, 3, m_fase=GOLD).an((0, 0, .0165)), fein=.05)
W_.dazu(kasten(.018, .018, .022, .002, MESSING).an((0, D - .530, .010)), fein=.02)
for x in (-1, 1): W_.dazu(schlitzschraube(.0021, .5, BLAU, 30 * x).an((0, D, 0), rz(9.55 * x)).an((0, 0, 0)).an((math.sin(math.radians(9.55 * x)) * .530, -math.cos(math.radians(9.55 * x)) * .530, .0237)), fein=.02)
# ------------------------------------------------------------------ Balken: schlankes Fachwerk aus Stahl mit polierten Kanten, Teilung und Reiter, Fassungen aus Messing
def h_(x): return .0085 + .031 * (1 - (abs(x) / L_) ** 1.35)
xs = np.linspace(-L_ - .004, L_ + .004, 61); ob = [(x, h_(x)) for x in xs[::-1]]; un = [(x, -h_(x) * .82) for x in xs]; umriss = np.array(un + ob); felder = [.060, .134, .208, .280, .348]; loecher = []
for s in (1, -1):
    for i in range(4):
        a, b = felder[i], felder[i + 1]; g = .0058; o = lambda x: h_(x) - .0075; u = lambda x: -h_(x) * .82 + .0075
        if i % 2 == 0: d = [[(a + g, u(a + g)), (b - g * 1.7, u(b - g * 1.7)), (a + g, o(a + g) - .004)], [(b, u(b) + .004), (b, o(b)), (a + g * 1.9, o(a + g * 1.9))]]
        else: d = [[(a + g, o(a + g)), (b - g * 1.7, o(b - g * 1.7)), (a + g, u(a + g) + .004)], [(b, o(b) - .004), (b, u(b)), (a + g * 1.9, u(a + g * 1.9))]]
        for q in d: loecher.append(np.array(rund([(s * x, y) for x, y in q], .0030, 4, True)))
W_.dazu(platte(umriss, loecher, .0115, .0016, STAHL, 2, m_fase=CHROM).buerste((1, 0, 0)).an((0, 0, -.00575)), 'balken', fein=.05, eng=.010, winkel=28)
strich_ = lambda x, y0, y1, b, z, m: Netz([(x - b / 2, y0, z), (x + b / 2, y0, z), (x + b / 2, y1, z), (x - b / 2, y1, z)], [(0, 1, 2), (0, 2, 3)], m)
W_.dazu(sum(strich_(s * x, h_(x) - (.0062 if i % 5 == 0 else .0048), h_(x) - .0024, .0010 if i % 5 == 0 else .0007, .00585, SCHWARZ) for s in (1, -1) for i, x in enumerate(np.arange(.045, .392, .0115))), 'balken', fein=.05)   # Teilung der Reiterskala
rx_ = .2175; ry_ = h_(rx_) + .0010; W_.dazu(rohr(np.vstack([kurve([(0, -.0150, .0072), (0, -.0060, .0074), (0, .0006, .0050), (0, .0014, 0), (0, .0006, -.0050), (0, -.0060, -.0074), (0, -.0150, -.0072)], 5)]) + [rx_, ry_, 0], .0011, 8, GOLD) + ring(.0036, .0010, 24, 7, GOLD).an((rx_, ry_ + .0056, 0), rx(90)), 'balken', fein=.05, winkel=70)
for z, s in ((.0055, 1), (-.0055, -1)): W_.dazu(dreh([(0, 0), (.0335, 0, .001), (.0335, .0030, .0014), (.0300, .0040, .0006), (.0292, .0050, .0008), (.0240, .0054, .0008), (.0228, .0042, .0006), (.0130, .0042)], 60, MESSING, n=3).an((0, 0, z), rx(90 * s)), 'balken', fein=.05)
for s in (1, -1):
    W_.dazu(platte(rechteck(.021, .027, .004), (), .021, .0024, MESSING, 2, m_fase=GOLD).an((s * L_, .003, -.0105)), 'balken', fein=.05); W_.dazu(dreh([(0, 0), (.0024, 0), (.0024, .034, .001), (0, .034)], 20, CHROM).an((s * (L_ + .009), .004, 0), rz(-90 * s)), 'balken', fein=.05)
    for a, r in ((.0130, .0088), (.0215, .0070)): W_.dazu((riffel(r, .0006, .0056, 26, r * .07, MESSING) + dreh([(.0030, 0), (r * .92, 0, .0004), (r * .97, .0006)], 36, MESSING, n=1) + dreh([(r * .97, .0056), (r * .92, .0062, .0004), (.0030, .0062)], 36, MESSING, n=1)).an((s * (L_ + a), .004, 0), rz(-90 * s)), 'balken', winkel=32, fein=.05)
# Zeiger: wie ein Uhrzeiger mit Grat in der Mitte, eine Seite spiegelt hell, die andere dunkel; seine Nabe trägt einen Rubin
yz = np.array([-.012, -.10, -.30, -.500, -.526]); bz = np.array([.0068, .0056, .0036, .0018, .0002]); zv = np.array([p for y, b in zip(yz, bz) for p in ((-b, y, .0285), (0, y, .0285 + b * .62 + .0006), (b, y, .0285))])
W_.dazu(Netz(zv, [t for i in range(4) for a in [3 * i] for t in ((a, a + 3, a + 4), (a, a + 4, a + 1), (a + 1, a + 4, a + 5), (a + 1, a + 5, a + 2))], STAHL, (0, 1, 0)), 'balken', winkel=12, fein=.05, schatten=False)   # er pendelt: Sein Schatten stünde sonst als Fleck auf der Skala
rub = lambda v, r: np.clip(np.linalg.norm(v[:, [0, 2]], axis=1) / r, 0, 1)
W_.dazu((dreh([(.0118, .0220), (.0118, .0330, .0016), (.0096, .0342, .0008), (.0086, .0330)], 44, GOLD, n=3) + dreh([(.0088, .0328), (.0080, .0342, .0016), (.0058, .0348, .0010), (.0046, .0338, .0010), (.0026, .0336)], 36, RUBIN, n=3).wert(lambda v: rub(v, .0088)) + dreh([(.0027, .0334), (.0022, .0352, .0007), (0, .0356)], 20, CHROM, n=3)).an(R=rx(90)), 'balken', fein=.05, winkel=40)
# ------------------------------------------------------------------ Schalen an Ketten
R, T = .142, -.462   # Radius und Tiefe der Schale unter dem Balkenende
for kn in ('schale_l', 'schale_r'):
    haken = kurve([(0, .000, 0), (.0075, -.006, 0), (.0070, -.016, 0), (0, -.022, 0), (0, -.030, 0), (-.0060, -.036, 0), (-.0060, -.045, 0), (0, -.051, 0), (.0055, -.047, 0)], 5); W_.dazu(rohr(haken, .0019, 10, CHROM), kn, fein=.02, winkel=70)
    W_.dazu(ring(.0125, .0019, 40, 10, MESSING).an((0, -.0635, 0), rx(90)), kn, fein=.02, winkel=60)
    for i in range(3):
        w = math.radians(90 + 120 * i + 14); p = np.array([math.cos(w) * (R - .0005), T + .0075, math.sin(w) * (R - .0005)]); a = np.array([math.cos(w) * .009, -.0745, math.sin(w) * .004])
        W_.dazu(kette(a, p, .0150, .0082, .00125, MESSING, 6, 5), kn, fein=.03, winkel=85); W_.dazu(kugel(.0046, 16, GOLD).an(p + [0, -.002, 0]), kn, fein=.02, winkel=60)
    prof = [(0, T - .0275), (.050, T - .0245), (.100, T - .0140), (.128, T - .0040), (R - .004, T + .0016), (R + .0008, T + .0016, .0008), (R + .0034, T + .0040, .0020), (R + .0012, T + .0064, .0012), (R - .0030, T + .0052, .0008), (.1300, T + .0002), (.1290, T - .0009, .0003), (.1276, T - .0011, .0003), (.1262, T - .0014), (.099, T - .0112), (.0560, T - .0204), (.0548, T - .0214, .0003), (.0534, T - .0214, .0003), (.0522, T - .0210), (.030, T - .0238), (0, T - .0245)]
    W_.dazu(dreh(prof, 84, MESSING, .006, 1, lang=3.4), kn, fein=.05, eng=.012, winkel=40)
def gewicht(r, h, seg=40): return dreh([(0, 0), (r, 0, r * .08), (r, h * .13), (r * .955, h * .145, .0002), (r * .955, h * .175, .0002), (r, h * .19), (r, h * .78), (r * .955, h * .795, .0002), (r * .955, h * .825, .0002), (r, h * .84), (r, h, r * .16), (r * .44, h + r * .05, r * .10), (r * .30, h + r * .24, r * .12), (r * .52, h + r * .42, r * .18), (r * .54, h + r * .60, r * .20), (r * .30, h + r * .70, r * .10), (0, h + r * .71)], seg, STAHL, n=2, lang=4)
boden_ = lambda x, z: np.interp(math.hypot(x, z), [0, .050, .099, .127], [T - .0245, T - .0215, T - .0112, T - .0012])
for i, (x, z, r, h) in enumerate(((-.030, -.028, .0330, .056), (.046, -.012, .0250, .042), (-.012, .050, .0190, .030), (.036, .046, .0140, .021), (.066, .030, .0100, .015))): W_.knoten(f'gew{i}', (x, max(boden_(x, z), boden_(x + math.copysign(r, x), z)) - .0012, z), 'schale_l'); W_.dazu(gewicht(r, h), f'gew{i}', fein=.03, winkel=30)
# ------------------------------------------------------------------ Krone: profilierter Reif mit gefassten Rubinen und Perlen, vier Lilien, dazwischen Zacken mit Perlen
R0, HR = .066, .0340
def um(y): return R0 * (1 + .30 * (np.maximum(y - HR * .6, 0) / .09) ** 1.25)                                                      # oben weitet sich die Krone
def an_krone(n, w): a = math.radians(w); return n.biege(lambda v: np.stack([(um(v[:, 1]) + v[:, 2]) * np.sin(a + v[:, 0] / R0), v[:, 1], (um(v[:, 1]) + v[:, 2]) * np.cos(a + v[:, 0] / R0)], 1))   # flache Teile um den Reif legen
def spiegelform(halb, je=2): h = kurve(np.array([(x, y, 0) for x, y in halb]), je)[:, :2]; return np.vstack([h, h[-2::-1] * [-1, 1]])
lilie = spiegelform([(.0118, 0), (.0076, .0030), (.0044, .0075), (.0038, .0106), (.0078, .0126), (.0130, .0160), (.0163, .0206), (.0168, .0244), (.0143, .0278), (.0107, .0276), (.0080, .0243), (.0060, .0208), (.0046, .0204), (.0058, .0268), (.0076, .0338), (.0068, .0414), (.0034, .0494), (0, .0550)])
zacke = spiegelform([(.0092, 0), (.0060, .0030), (.0036, .0085), (.0024, .0150), (.0016, .0190), (0, .0196)])
fass = lambda b, h, t: ring(1, .17, 28, 7, GOLD).an(R=np.diag([b, h, t]) @ rx(90)) + kugel(1, 20, RUBIN, 0, 90).an(R=rx(90)).wert(lambda v: np.clip(np.hypot(v[:, 0], v[:, 1]), 0, 1)).an(R=np.diag([b * .96, h * .96, t * 1.25]))   # gewölbter Rubin im Goldrand
teile = [(dreh([(R0 - .0015, 0), (R0 + .0030, 0, .0010), (R0 + .0044, .0026, .0020), (R0 + .0030, .0054, .0010), (R0 + .0012, .0062, .0005), (R0 + .0006, .0170), (R0 + .0012, .0278, .0005), (R0 + .0032, .0286, .0010), (R0 + .0044, .0310, .0018), (R0 + .0032, .0334, .0010), (R0 + .0010, HR, .0003), (R0 - .0015, HR, .0003), (R0 - .0020, .0170), (R0 - .0015, 0)], 96, GOLD, n=2, lang=4), 40)]
for w in range(0, 360, 90):
    li = an_krone(platte(lilie, (), .0034, .0011, GOLD, 2, raster=.0050).an((0, HR - .0012, -.0017)), w); teile.append((li + an_krone(fass(.0031, .0040, .0022).an((0, HR + .0325, .0018)), w) + an_krone(kasten(.0124, .0030, .0052, .0011, GOLD, .0012, 2).an((0, HR + .0092, 0)), w), 40))
    za = an_krone(platte(zacke, (), .0032, .0010, GOLD, 2, raster=.0050).an((0, HR - .0012, -.0016)), w + 45); q = an_krone(Netz([(0, HR + .0178, 0)], np.zeros((0, 3))), w + 45).v[0]; teile.append((za + kugel(.0054, 24, EMAIL).an(q + [0, .0050, 0]) + dreh([(.0016, -.0014), (.0036, .0008, .0008), (.0042, .0022, .0004), (.0034, .0026)], 20, GOLD, n=2).an(q), 45))
for w in range(0, 360, 45): teile.append((an_krone(fass(.0056, .0070, .0036).an((0, .0170, .0012)), w), 60)); teile.append((an_krone(kugel(.0030, 16, EMAIL).an((0, .0170, .0020)) + ring(.0030, .0007, 18, 6, GOLD).an((0, .0170, .0012), rx(90)), w + 22.5), 60))
for w in np.arange(0, 360, 45): teile.append((sum(an_krone(kugel(.0012, 8, GOLD).an((.0112 * s, .0170 + dy, .0012)), w) for s in (-1, 1) for dy in (-.0055, .0055)), 70))
kr = rx(-7) @ ry(11)
W_.knoten('krone', (.004, T - .0150, .004), 'schale_r', kr)
for n, wi in teile: W_.dazu(n, 'krone', fein=.03, winkel=wi)
# ------------------------------------------------------------------ Gewichtssatz: Nussholzblock mit Messingeinlage, zwei Plätze sind leer
BK, BR = np.array([.322, 0, .112]), ry(-15); platz = [(-.066, .0160, .030), (-.028, .0132, .025), (.004, .0108, .020), (.031, .0086, .0155), (.053, .0068, .012), (.0715, .0052, .009)]; HB = .0260
bl = lambda n: n.an(R=rx(-90)).an(BK, BR); lo = [kreis(r + .0014, 36, (x, 0)) for x, r, _ in platz]
W_.dazu(bl(platte(rechteck(.186, .066, .007, 6), lo, HB - .0030, .0032, HOLZ, 4, hinten=False, raster=.008).an((0, 0, .0030))), fein=.014, eng=.006); W_.dazu(bl(platte(rechteck(.180, .060, .006, 5), (), .0034, 0, SCHWARZ, 1, hinten=False)), fein=.03)
W_.dazu(bl(platte(rechteck(.1700, .0500, .0040, 4), [rechteck(.1672, .0472, .0030, 4)], .0005, 0, MESSING, 1, hinten=False, raster=0).an((0, 0, HB))), fein=.03)
for i, (x, r, h) in enumerate(platz):
    W_.dazu(bl(dreh([(r + .0026, HB), (r + .0026, HB + .0006, .0003), (r + .0012, HB + .0006, .0003), (r + .0012, HB - .0004)], 36, MESSING, n=1).an(R=rx(90)).an((x, 0, 0)) + dreh([(r + .0016, .0120), (0, .0120)], 24, GRUEN).an(R=rx(90)).an((x, 0, 0))), fein=.02)
    if i not in (1, 3): W_.dazu(gewicht(r, h + .010, 36).an(BK + BR @ np.array([x, .0121, 0])), fein=.03, winkel=30)
# ------------------------------------------------------------------ Wand hinter der Waage: senkrechte Lamellen, von unten warm gestreift
for i in range(-19, 20): W_.dazu(platte(rechteck(.094, 3.0), (), .05, .012, WARMWAND, 1, hinten=False, raster=0).an((i * .118, 1.502, -1.66)), fein=.42, eng=.2, ebene='hinten', winkel=60)
W_.dazu(platte(rechteck(5.2, 3., 0), (), .01, 0, SCHWARZ, 1, hinten=False, raster=.4).an((0, 1.502, -1.70)), fein=.8, eng=.3, ebene='hinten')
W_.stellungen = [{}]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 118000)), weit=.25).feld(900000).packe(sys.argv[1])
