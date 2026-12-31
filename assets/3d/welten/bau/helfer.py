"""Häufige Fragen: ein kleiner Helfer auf einem Rad. Weißer Lack, zwei große Glasaugen in Stahlringen, die der Maus folgen und blinzeln.
Er hält ein Emailschild in Form einer Sprechblase: vorn ein Fragezeichen, hinten ein Haken. Beim Weiterlesen dreht sich das Schild."""
from welt import *
W_ = Welt('helfer', [
    dict(o=(-1.85, 1.75, 1.30), z=(0, .52, 0), b=1.0, h=1.25, w=78, g=0),      # Führungslicht links oben, von der Seite: So bekommt der weiße Lack Licht und Schatten
    dict(o=(1.35, 1.25, -1.05), z=(.05, .55, 0), b=.35, h=1.2, w=92, g=1),     # warme Kante hinten rechts
    dict(o=(-1.35, .85, -1.05), z=(0, .55, 0), b=.30, h=1.3, w=40, g=2),       # kühle Kante hinten links
    dict(o=(0, 2.35, .35), z=(0, .5, 0), b=1.5, h=.7, w=16, g=3),              # weiches Licht von oben
    dict(o=(1.10, .55, 3.0), z=(0, .5, 0), b=1.7, h=1.5, w=5, g=3),            # Aufheller vorn
    dict(o=(.55, 2.75, -1.90), z=(.55, .60, -2.85), b=2.0, h=.25, w=30, g=1)], # streift die Rückwand
    farben=[(1, .965, .915), (1, .80, .56), (.60, .78, 1), (.96, .97, 1)], himmel=(.011, .012, .016), boden=0., rueckton=(1, .95, .88))
rng = np.random.default_rng(11); F = rx(90); RAD = .165; K0 = np.array([0, RAD, 0]); H0 = np.array([0, .668, .004])   # Radachse, Halsgelenk
W_.knoten('koerper', K0); W_.knoten('rad', K0); W_.knoten('kopf', H0 - K0, 'koerper')
def leib(n, **k): W_.dazu(n.an(-K0), 'koerper', **k)
# ------------------------------------------------------------------ Rad: Reifen mit echten Profilklötzen, Felge mit Speichen, Bremsscheibe
Q = rz(90)   # Achse des Rads quer
W_.dazu(dreh([(.1120, -.0290), (.1185, -.0365, .003), (.1300, -.0405, .003), (.1312, -.0420, .0008), (.1332, -.0420, .0008), (.1345, -.0412, .0008), (.1440, -.0425, .006), (.1520, -.0400, .005), (.1575, -.0325, .005), (.1598, -.0200), (.1600, 0), (.1598, .0200), (.1575, .0325, .005), (.1520, .0400, .005), (.1440, .0425, .006), (.1345, .0412, .0008), (.1332, .0420, .0008), (.1312, .0420, .0008), (.1300, .0405, .003), (.1185, .0365, .003), (.1120, .0290)], 104, GUMMI, n=2).an(R=Q), 'rad', fein=.06, winkel=30)
RR = lambda y: np.interp(np.abs(y), [0, .012, .0215, .0300, .0360, .0405, .0425], [.1600, .1600, .1597, .1582, .1553, .1513, .1470])
def aufs_rad(n, w): return n.biege(lambda v: np.stack([(RR(v[:, 1]) + v[:, 2]) * np.cos(w - v[:, 0] / RAD), v[:, 1], (RR(v[:, 1]) + v[:, 2]) * np.sin(w - v[:, 0] / RAD)], 1))   # flache Klötze (x längs, y quer, z nach außen) um den Reifen legen
NK = 28; tl = 2 * math.pi * RAD / NK; mitte_ = lambda s: np.array(rund([(-.0138, .0030 * s), (.0098, .0030 * s), (.0148, .0178 * s), (-.0088, .0178 * s)], .0014, 1, True)); schulter = lambda s: np.array(rund([(-.0128, .0206 * s), (.0122, .0206 * s), (.0142, .0300 * s), (.0116, .0408 * s), (-.0108, .0408 * s), (-.0104, .0300 * s)], .0014, 1, True))
kl = {(s, a): platte(fo(s), (), .0052, .0008, GUMMI, 1, hinten=False).an((0, 0, -.0002)) for s in (1, -1) for a, fo in (('m', mitte_), ('s', schulter))}
W_.dazu(sum(aufs_rad(kl[s, a], (i + (.5 if a == 's' else 0) + (.25 if s < 0 else 0)) * 2 * math.pi / NK) for i in range(NK) for s in (1, -1) for a in 'ms').an(R=Q), 'rad', fein=.06, winkel=25)
for s in (1, -1):
    a = platte(kreis(.1060, 80), speichen(9, .0330, .0960, (.0150, .0085), .0045, k=7), .0090, .0020, STAHL, 2, hinten=False, m_fase=CHROM).buerste(turned).an((0, 0, .0190)) + dreh([(.0985, .0262), (.1030, .0290, .0015), (.1130, .0302, .002), (.1150, .0345, .002), (.1190, .0350, .001), (.1200, .0310)][::-1], 80, CHROM, n=2).an(R=F)
    a = a + dreh([(0, .0440), (.0120, .0440, .002), (.0135, .0400, .001), (.0135, .0365, .001), (.0215, .0350, .003), (.0290, .0290, .003), (.0300, .0270)][::-1], 48, STAHL, n=2).an(R=F) + sum(inbus(.0031, .5, CHROM, 10, 1).an((math.cos(w) * .0232, math.sin(w) * .0232, .0322)) for w in np.arange(5) * 2 * math.pi / 5)
    W_.dazu(a.an(R=ry(90 * s)), 'rad', fein=.05, winkel=32)
W_.dazu(dreh([(.1130, .0300), (.1130, -.0300)], 72, METALL).an(R=Q), 'rad', fein=.06); W_.dazu(dreh([(.0290, .0200), (.0290, -.0200)][::-1], 40, METALL).an(R=Q), 'rad', fein=.06)
loch_ = [kreis(.0034, 8, (math.cos(w) * r, math.sin(w) * r)) for k_, r in enumerate((.0520, .0670)) for w in (np.arange(14) + k_ / 2) * 2 * math.pi / 14]
W_.dazu(platte(kreis(.0790, 72), [kreis(.0300, 36)] + loch_, .0060, .0008, STAHL, 1).buerste(turned).an((0, 0, -.0030)).an(R=ry(90)), 'rad', fein=.05, winkel=32)
# Gabel mit Messingmuttern, daneben zwei Federbeine
for s in (1, -1):
    g = np.array(rund([(-.022, -.012), (0, -.026), (.022, -.012), (.030, .110), (.040, .190), (-.040, .190), (-.030, .110)], .014, 5, True)); fl = [np.array(rund([(-.0105, .0300), (.0105, .0300), (.0175, .1180), (-.0175, .1180)], .0075, 4, True))]
    leib(platte(g, fl, .0110, .0020, METALL, 2, m_fase=CHROM).buerste((0, 1, 0)).an(K0 + [s * .0560 - (.011 if s < 0 else 0), 0, 0], ry(90)), fein=.03, winkel=32)
    leib(dreh([(.0200, 0), (.0200, .0060, .0015), (.0130, .0075, .001), (.0125, .0125, .0015), (0, .0135)], 32, MESSING, n=2).an(K0 + [s * .0670, 0, 0], zu((s, 0, 0))), fein=.05)
    b0_, b1_ = K0 + [s * .0800, .0380, .0060], np.array([s * .0800, .3150, .0060]); hb = b1_[1] - b0_[1]
    leib((dreh([(0, -.006), (.0085, -.006, .002), (.0085, .006, .002), (0, .006)], 24, STAHL, n=2).an(R=rz(90)) + dreh([(.0070, .004), (.0108, .0050, .0008), (.0108, .0085, .0008), (.0078, .0092), (.0078, .0480, .0008), (.0046, .0490)], 28, METALL, n=2) + dreh([(.0044, .0480), (.0044, hb)], 20, CHROM) + riffel(.0112, .0088, .0128, 26, .0008, MESSING) + dreh([(.0112, .0128), (.0104, .0136, .0004), (.0078, .0136)], 28, MESSING, n=1)).an(b0_), fein=.05, winkel=35)
    w = np.linspace(0, 2 * math.pi * 6.5, 85); leib(rohr(np.stack([np.cos(w) * .0098, .0152 + (hb - .030) * w / w[-1], np.sin(w) * .0098 * -s], 1), .0019, 7, CHROM).an(b0_), fein=.05, winkel=70)
# ------------------------------------------------------------------ Rumpf: ein Ei aus weißem Lack, unten offen für das Rad
E_ = [tuple(x) for x in kurve([(.1170, .3080), (.1500, .3560), (.1720, .4180), (.1790, .4760), (.1700, .5360), (.1440, .5860), (.1080, .6160)], 6)]
def fuge(p, y, t=.0022, b=.0016):   # feine Trennfuge rundherum bei Höhe y
    aus = []; p = [q for j, q in enumerate(p) if abs(q[1] - y) > 1.2 * b or j in (0, len(p) - 1)]   # kein alter Punkt mitten in der Fuge, sonst faltet sich das Profil
    for i in range(len(p) - 1):
        aus.append(p[i]); (r0, y0), (r1, y1) = p[i][:2], p[i + 1][:2]
        if y0 < y <= y1: f = lambda q: r0 + (r1 - r0) * (q - y0) / (y1 - y0); aus += [(f(y - b), y - b), (f(y - b * .6) - t, y - b * .6), (f(y + b * .6) - t, y + b * .6), (f(y + b), y + b)]
    return aus + [p[-1]]
rk = lambda y: np.interp(y, [q[1] for q in E_], [q[0] for q in E_])   # Umfang in dieser Höhe
prof = [(.0950, .3240), (.0960, .3070, .003), (.1080, .3010, .004)] + fuge(fuge(E_, .392, .0010, .0030), .5700) + [(.1000, .6220, .004), (.0880, .6210, .003), (.0840, .6080)]
rumpf = dreh(prof, 100, LACK, n=2).mal((1, 1, .90)); leib(rumpf, fein=.024, eng=.006, winkel=40)
leib(dreh([(rk(.3898) - .0020, .3898), (rk(.3898) + .0004, .3900, .0003), (rk(.3940) + .0004, .3940, .0003), (rk(.3942) - .0020, .3942)], 112, MESSING, n=1).mal((1, 1, .90)), fein=.05)   # eingelegter Messingring in der Fuge
leib(dreh([(.0950, .3240), (.0950, .3900)][::-1], 48, SCHWARZ).mal((1, 1, .90)), fein=.06)
leib(dreh([(.0860, .6150), (.0860, .6260, .002), (.0660, .6300, .002), (.0600, .6280)], 72, MESSING, n=2), fein=.05)
for w in np.arange(10) * 36 + 18: leib(inbus(.0030, .5, STAHL, 10, 1).an((math.cos(math.radians(w)) * .0755, .6276, math.sin(math.radians(w)) * .0755), rx(-90)), fein=.05, winkel=50)
bal = [(.0560 - (.0062 if i % 2 else 0) - .0004 * i, .6260 + .0049 * i, .0018) for i in range(11)]; leib(dreh(bal, 56, GUMMI, n=2), fein=.05, winkel=70)   # Faltenbalg am Hals
# Lautsprecher auf der Brust, in einem gefrästen Sitz; darunter ein Taster aus Rubin, hinten eine Klappe mit Lüftungsschlitzen
haut = lambda x, y, s=1: s * .90 * np.sqrt(np.maximum(rk(y) ** 2 - x ** 2, 1e-6))   # Tiefe der Außenhaut an der Stelle x, y (s = -1: am Rücken)
def aufsetzen(n, x0, y0, s=1): return n.biege(lambda v: np.stack([s * v[:, 0] + x0, v[:, 1] + y0, haut(s * v[:, 0] + x0, v[:, 1] + y0, s) + s * v[:, 2]], 1))   # flache Teile auf den runden Bauch legen
bz = .1590; br = np.array([0, .4920, bz]); bR = rx(-3)
leib(aufsetzen(dreh([(.0520, -.0060), (.0560, -.0015, .001), (.0590, -.0006, .0008), (.0625, .0012, .0010), (.0680, .0014), (.0730, .0012, .0014), (.0752, -.0012)][::-1], 88, LACK, n=2, lang=2.2).an(R=F), 0, .4920), fein=.012, eng=.004, winkel=40)
wel = [(0, .0030)] + [(.0040 + .0040 * i, .0008 if i % 2 else .0034, .0010) for i in range(11)] + [(.0470, .0010)]
leib(dreh(wel[::-1], 64, METALL, n=1).an(br, bR @ F), fein=.05, winkel=60); leib(dreh([(.0460, .0010), (.0476, .0066, .0016), (.0530, .0072, .002), (.0566, .0030, .002), (.0570, -.0160)][::-1], 80, CHROM, n=2).an(br, bR @ F), fein=.05, winkel=35)
leib(aufsetzen(dreh([(.0072, .0010), (.0092, .0030, .0010), (.0112, .0024, .0010), (.0124, -.0010)][::-1], 36, CHROM, n=2).an(R=F) + kugel(.0078, 26, RUBIN, 0, 90).an(R=F).mal((1, 1, .42)).an((0, 0, .0010)), .0620, .4180), fein=.03, winkel=60)
kl_ = lambda b, h, r: rechteck(b, h, r, 6); schl = [np.array(rund([(-.036, y - .0024), (.036, y - .0024), (.036, y + .0024), (-.036, y + .0024)], .0023, 3, True)) for y in (-.006, .008, .022, .036)]
leib(aufsetzen(platte(kl_(.124, .120, .020), schl, .0034, .0012, LACK, 2, hinten=False, raster=.012).an((0, 0, -.0006)), 0, .4850, -1), fein=.024, eng=.008, winkel=40); leib(aufsetzen(platte(kl_(.096, .070, .008), (), .0004, 0, SCHWARZ, 1, hinten=False, raster=.012).an((0, .015, .0010)), 0, .4850, -1), fein=.03)
for x in (-.050, .050):
    for y in (-.048, .048): leib(aufsetzen(inbus(.0030, .4, STAHL, 10, 1).an((x, y, .0024)), 0, .4850, -1), fein=.05, winkel=50)
leib(aufsetzen(dreh([(.0090, .0032), (.0102, .0052, .0008), (.0132, .0052, .001), (.0146, .0020)][::-1], 40, MESSING, n=2).an(R=F) + dreh([(0, .0034), (.0094, .0034)][::-1], 24, SCHWARZ).an(R=F), 0, .4480, -1), fein=.03, winkel=40)
# ------------------------------------------------------------------ Kopf: breite, runde Haube, vorn ein schwarzes Lackfeld
KM = np.array([0, .150, 0]); A_, B_, C_ = .204, .137, .154
def R_(d, k=.36, kz=.22):   # Kopfform: zwischen Ei und Kissen, überall glatt gekrümmt, damit sich nichts bricht, was sich darin spiegelt
    x, y, z = np.abs(d[..., 0]) / A_, np.abs(d[..., 1]) / B_, np.abs(d[..., 2]) / C_; P, Q_ = k * (x ** 4 + y ** 4) + kz * z ** 4, (1 - k) * (x * x + y * y) + (1 - kz) * z * z; return np.sqrt((-Q_ + np.sqrt(Q_ * Q_ + 4 * P)) / (2 * P))
def richt(th, ph): return np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)
SK = 112; ph = np.arange(SK) * 2 * np.pi / SK; tb = np.radians((np.abs(np.cos(ph) / 63.5) ** 3.4 + np.abs(np.sin(ph) / 41.) ** 3.4) ** (-1 / 3.4))   # Rand des Felds
def haube(liste, m, um=False):   # liste: (Winkel je Richtung, Tiefe unter der Außenhaut)
    V = []
    for th, t in liste: d = richt(np.broadcast_to(th, ph.shape), ph); r = R_(d); V.append(d * (r - t)[:, None])
    v = np.vstack(V); k = len(V); i, j = np.meshgrid(np.arange(k - 1), np.arange(SK), indexing='ij'); j2 = (j + 1) % SK; q = np.stack([i * SK + j, (i + 1) * SK + j, (i + 1) * SK + j2, i * SK + j2], -1).reshape(-1, 4); return Netz(v, viereck(q), m)
g = math.radians; pi = math.pi; nach = [tb + (pi - tb) * u for u in np.linspace(.035, 1, 25)]; w0 = g(104)
liste = [(tb - g(.5), .0130), (tb - g(.1), .0060), (tb + g(.6), .0022), (tb + g(1.6), .0005), (tb + g(2.8), 0)] + [(x, 0) for x in nach]
fz = [(np.full(SK, w0 + g(a)), t) for a, t in ((-1.0, 0), (-.55, .0024), (.55, .0024), (1.0, 0))]; mw = [x[0].mean() for x in liste]; at = next(i for i, x in enumerate(mw) if x > w0); drum = [l for l in liste if not (abs(l[0] - w0) < g(3)).any()]; at = next(i for i, l in enumerate(drum) if l[0].mean() > w0)
kopf = haube([(l[0], l[1]) for l in drum[:at]] + fz + drum[at:], LACK); W_.dazu(kopf.an(KM), 'kopf', fein=.028, eng=.006, winkel=38)
feld = haube([((tb - g(.5)) * u, .0130) for u in np.linspace(0, 1, 15)], SCHWARZ); W_.dazu(feld.an(KM), 'kopf', fein=.03, eng=.007, winkel=40)
W_.dazu(kugel(.0506, 56, CHROM, -32, 58) + ring(.0590, .0038, 56, 10, MESSING).an((0, .0178, 0)), 'kopf', fein=.05)   # Kugelgelenk: Beim Nicken und Neigen bleibt der Hals geschlossen
# Augen: Kugel aus Glas (Iris und Pupille zeichnet der Shader), Stahlring, zwei Lider
RA, AUGE = .0520, [np.array([s * .0790, .1540, .1010]) for s in (-1, 1)]
for s, o, n in zip((-1, 1), AUGE, ('l', 'r')):
    T = ry(6 * s); W_.knoten('auge_' + n, o, 'kopf'); W_.knoten('lido_' + n, o, 'kopf', T); W_.knoten('lidu_' + n, o, 'kopf', T)
    W_.dazu(kugel(RA, 48, GLAS, 0, 90).an(R=F), 'auge_' + n, fein=.02, eng=.006, winkel=70)
    W_.dazu(dreh([(.0580, -.010), (.0580, .0290, .001), (.0592, .0340, .002), (.0640, .0368, .002), (.0692, .0330, .003), (.0700, .0100)][::-1], 80, CHROM, n=2).an(o, T @ F), 'kopf', fein=.05, eng=.006, winkel=35)
    W_.dazu(dreh([(.0578, .0286), (.0578, .0312, .0005), (.0592, .0340, .0007), (.0606, .0366, .0007), (.0616, .0364)][::-1], 80, GOLD, n=2).an(o, T @ F), 'kopf', fein=.05)   # feiner Goldring innen, Rahmen des Auges
    lid = dreh([(.0526, .0004), (.0548, 0, .0010)] + [(.0550 * math.cos(math.radians(a)), .0550 * math.sin(math.radians(a))) for a in np.linspace(3, 90, 15)], 48, LACK, n=2)
    W_.dazu(lid, 'lido_' + n, fein=.03, eng=.006, winkel=50); W_.dazu(lid.an(R=rz(180)), 'lidu_' + n, fein=.03, eng=.006, winkel=50)
fo = np.array([0, .150 + B_ * .565, 0]); d_ = richt(math.atan2(.565 * B_, .80 * C_), math.pi / 2); rp = float(R_(d_)); fo = KM + d_ * (rp - .0128); nn = nrm(d_ / np.array([A_, B_, C_]) ** 2); W_.dazu((dreh([(.0050, .0004), (.0062, .0024, .0006), (.0078, .0022, .0006), (.0084, -.0010)][::-1], 28, CHROM, n=1).an(R=F) + kugel(.0056, 20, GLAS, 0, 90).an(R=F).mal((1, 1, .4)).stoff(SCHWARZ)).an(fo, zu(nn)), 'kopf', fein=.05, winkel=60)   # kleine Kamera auf der Stirn
# Ohren mit Messingkappe, Antenne mit rubinroter Kugel
for s in (1, -1):
    o = np.array([s * .1985, .1480, -.006]); W_.dazu(dreh([(.0480, -.010), (.0480, .0080, .003), (.0410, .0125, .002), (.0372, .0128, .0006), (.0366, .0114, .0005), (.0340, .0114, .0005), (.0334, .0130, .0006), (.0230, .0132, .001), (.0220, .0115)], 52, STAHL, n=1).an(o, zu((s, 0, 0))), 'kopf', fein=.05, winkel=32); W_.dazu(dreh([(.0222, .0110), (.0222, .0145, .001), (.0150, .0185, .004), (0, .0195)], 40, MESSING, n=3).an(o, zu((s, 0, 0))), 'kopf', fein=.05, winkel=50)
an = np.array([-.2040, .1900, -.012]); ar = nrm((-.10, 1, -.10)); W_.dazu(rohr(np.array([an, an + ar * .115]), .0030, 10, CHROM), 'kopf', fein=.05, winkel=60); W_.dazu(kugel(.0105, 24, RUBIN).an(an + ar * .122), 'kopf', fein=.05, winkel=60); W_.dazu(dreh([(.0070, -.004), (.0070, .010, .002), (.0030, .014)], 20, STAHL, n=2).an(an, zu(ar)), 'kopf', fein=.05)
# ------------------------------------------------------------------ Arme: S Schulter, E Ellbogen, H Handgelenk
def armteile(S, E, H):
    S, E, H = map(np.asarray, (S, E, H)); a, b = nrm(E - S), nrm(H - E); la, lb = np.linalg.norm(E - S), np.linalg.norm(H - E); q = nrm(np.cross(a, b))
    o = kugel(.0330, 32, METALL) + dreh([(0, .010), (.0215, .014, .002), (.0215, .024, .002), (.0165, .028, .002), (.0150, la - .024, .002), (.0195, la - .020, .002), (.0195, la - .008)], 32, METALL, n=2).an(R=zu(a)) + dreh([(.0168, la * .48), (.0190, la * .50, .001), (.0190, la * .58, .001), (.0168, la * .60)], 32, MESSING, n=1).an(R=zu(a))
    u = dreh([(0, -.0170), (.0225, -.0170, .002), (.0245, -.0140, .002), (.0245, .0140, .002), (.0225, .0170, .002), (0, .0170)], 36, STAHL, n=2).an(R=zu(q)) + sum(dreh([(.0125, .0168), (.0125, .0190, .001), (0, .0200)], 24, MESSING, n=2).an(R=zu(q * s)) for s in (1, -1))
    r = kurve([(.0170, .016), (.0245, .030), (.0285, .052), (.0275, .080), (.0225, lb - .016)], 5); u = u + dreh([(.0120, .010), (.0160, .013, .001)] + [tuple(x) for x in r] + [(.0215, lb - .011, .002), (.0165, lb - .010)], 40, LACK, n=2).an(R=zu(b)) + dreh([(.0150, lb - .013), (.0195, lb - .011, .001), (.0195, lb - .004, .001), (.0150, lb - .002)], 32, MESSING, n=2).an(R=zu(b))
    return o, u, (a, b, la, lb)
def finger(pts, r=.0082, m=METALL):   # drei Glieder, an den Gelenken schmaler
    c = kurve(np.array(pts, float), 7); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); l /= l[-1]; u = np.unique(np.concatenate([np.linspace(0, 1, 9), *[g_ + np.array([-.035, -.018, 0, .018, .035]) for g_ in (.36, .68)]])); c = np.stack([np.interp(u, l, c[:, i]) for i in range(3)], 1); e = np.min([np.abs(u - g_) for g_ in (.36, .68)], 0)
    return rohr(c, np.interp(u, [0, .8, 1], [r, r * .94, r * .80]) * np.interp(e, [0, .018, .035], [.76, .84, 1]), 10, m)
# freier Arm (vom Besucher aus links)
S, E, H = np.array([-.1830, .5450, .008]), np.array([-.2500, .4560, -.004]), np.array([-.2420, .4100, .0960]); W_.knoten('arm', S - K0, 'koerper'); W_.knoten('unterarm', E - S, 'arm'); W_.knoten('hand', H - E, 'unterarm')
o, u, i_ = armteile(S, E, H); W_.dazu(o, 'arm', fein=.03, winkel=38); W_.dazu(u, 'unterarm', fein=.028, eng=.007, winkel=38)
fr = zu(i_[1], (1, 0, 0)); hand = platte(rechteck(.040, .040, .012, 4, (0, .024)), (), .021, .006, METALL, 3).an((0, 0, -.0105)) + sum(finger([(x, .040, 0), (x * 1.25, .058, .002), (x * 1.35, .076, .010), (x * 1.3, .088, .022)]) for x in (-.0130, .0010, .0150)) + finger([(-.017, .016, .004), (-.030, .028, .010), (-.034, .044, .018)], .0085) + dreh([(0, -.006), (.0140, -.004, .002), (.0140, .008), (0, .008)], 24, GUMMI, n=2); W_.dazu(hand.an(R=fr), 'hand', fein=.03, winkel=45)
# Winken: Oberarm zur Seite, Unterarm hoch, Handfläche zum Besucher; q = Achse des Ellbogens
def um(x, w): x = nrm(x); K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); return np.eye(3) + math.sin(w) * K + (1 - math.cos(w)) * K @ K
a, b = i_[0], i_[1]; q = nrm(np.cross(a, b)); a1, b1 = nrm((-.80, -.30, .40)), nrm((-.16, .95, .26)); q1 = nrm(np.cross(a1, b1)); D = np.stack([a1, np.cross(q1, a1), q1], 1) @ np.stack([a, np.cross(q, a), q], 1).T; wi = math.acos(a1 @ b1) - math.acos(a @ b)
nz = D @ um(q, wi) @ fr[:, 2]; zi = np.array([.12, 0, 1.]); zi = nrm(zi - b1 * (zi @ b1)); dr = math.atan2(np.cross(nz, zi) @ b1, nz @ zi)
from scipy.spatial.transform import Rotation
W_.mehr['gruss'] = dict(arm=np.round(Rotation.from_matrix(D).as_quat(), 5).tolist(), achse=np.round(q, 5).tolist(), beuge=round(wi, 4), laengs=np.round(b, 5).tolist(), dreh=round(dr, 4), flach=np.round(fr[:, 2], 5).tolist())
# Arm mit dem Schild (vom Besucher aus rechts)
ST = np.array([.3620, 0, .1180]); S, E, H = np.array([.1830, .5450, .008]), np.array([.2620, .4660, -.004]), np.array([.3280, .5180, .0820]); W_.knoten('schildarm', S - K0, 'koerper'); W_.knoten('schild', ST + [0, .5400, 0] - S, 'schildarm')
o, u, i_ = armteile(S, E, H); W_.dazu(o, 'schildarm', fein=.03, winkel=38); W_.dazu(u.an(E - S), 'schildarm', fein=.028, eng=.007, winkel=38)
P0 = ST + [0, .5400, 0]; d = nrm((P0 - H) * [1, 0, 1]); q = np.array([-d[2], 0, d[0]]); gr = lambda y, r=.0152: finger([P0 + [0, y, 0] - d * .026 - q * .010] + [P0 + [0, y, 0] + r * (d * -math.cos(g(w)) - q * math.sin(g(w))) for w in (40, 90, 140, 190, 235)], .0080)
W_.dazu((sum(gr(y) for y in (-.0190, -.0015, .0160)) + finger([P0 + [0, .004, 0] - d * .028 + q * .008] + [P0 + [0, .010, 0] + .0155 * (d * -math.cos(g(w)) + q * math.sin(g(w))) for w in (35, 85, 130)], .0084) + kasten(.034, .052, .030, .008, METALL, .010, 3).an(P0 - d * .036, np.stack([q, [0, 1, 0], np.cross(q, [0, 1, 0])], 1))).an(-S), 'schildarm', fein=.03, winkel=45)
W_.dazu(dreh([(0, -.0060), (.0140, -.004, .002), (.0140, .008), (0, .008)], 24, GUMMI, n=2).an(H - S, zu(d)), 'schildarm', fein=.05)
# das Schild: Stab, Rahmen, Email auf beiden Seiten, Fragezeichen und Haken aus poliertem Messing
def blase(b, h, r, e=0., zunge=.052):
    p = [(-b / 2, -h / 2, r), (-b / 2 + .030, -h / 2, .004), (-b / 2 - .010, -h / 2 - zunge, .007), (-b / 2 + .088, -h / 2, .010), (b / 2, -h / 2, r), (b / 2, h / 2, r), (-b / 2, h / 2, r)]; u = np.array(rund(p, 0, 10, True)); return versatz(u, -e) if e else u
SY = .4350; b0 = blase(.300, .216, .062)
W_.dazu(rohr(np.array([(0, -.235, 0), (0, SY - .080, 0)]), .0052, 14, CHROM), 'schild', fein=.06, winkel=60); W_.dazu(dreh([(.0053, SY - .140), (.0105, SY - .138, .002), (.0105, SY - .108, .003), (.0053, SY - .100)], 28, MESSING, n=3), 'schild', fein=.05); W_.dazu(dreh([(0, -.243), (.0085, -.241, .002), (.0085, -.226, .003), (.0053, -.222)], 24, MESSING, n=3), 'schild', fein=.05)
W_.dazu(platte(blase(.300, .216, .062, .0055), [b0], .0200, .0030, CHROM, 3).an((0, SY, -.0100)), 'schild', fein=.04, winkel=50); em, ein = randreihen(b0); W_.dazu(platte(em, (), .0130, 0, EMAIL, 1, raster=ein).an((0, SY, -.0065)), 'schild', fein=.016, eng=.0045)
zier = platte(rechteck(.272, .188, .049, 10), [rechteck(.2686, .1846, .0473, 10)], .0005, 0, GOLD, 1, hinten=False, raster=0).an((0, SY, .0065)); W_.dazu(zier + zier.an(R=ry(180)), 'schild', fein=.03, schatten=False)   # feine Goldlinie, wie auf alten Emailschildern
w = np.radians(np.linspace(172, -38, 22)); fz_ = np.vstack([np.stack([.0350 * np.cos(w), .0290 + .0350 * np.sin(w)], 1), [(.0130, -.0080), (.0020, -.0200), (0, -.0340)]]); fz_ = kurve(np.column_stack([fz_, 0 * fz_[:, 0]]), 3)
frage = rohr(fz_, .0085, 14, GOLD) + kugel(.0108, 24, GOLD).an((0, -.0610, 0)); haken = rohr(kurve([(-.0470, -.0020, 0), (-.0300, -.0205, 0), (-.0160, -.0350, 0), (-.0100, -.0345, 0), (.0120, -.0060, 0), (.0500, .0440, 0)], 7), .0092, 14, GOLD)
W_.dazu(frage.mal((1, 1, .62)).an((.004, SY + .006, .0070)), 'schild', fein=.05, winkel=60); W_.dazu(haken.mal((1, 1, .62)).an((.004, SY, .0070)).an(R=ry(180)), 'schild', fein=.05, winkel=60)
# ------------------------------------------------------------------ Boden, dahinter hängen viele Fragen im Dunkeln
W_.dazu(dreh([(r, -.0005) for r in (2.88, 2.2, 1.5, .95, .62, .42, .28, .18, .10, .05, 0)], 48, BODEN), winkel=20, fein=.40, eng=.012)
W_.dazu(platte(rechteck(9., 4.2, 0, 0, (0, 2.1)), (), .01, 0, BETON, 1, hinten=False, raster=.42).an((0, 0, -2.90)), ebene='hinten', fein=.70, eng=.10)
frage_ = rohr(fz_[::2], .0085, 8, MESSING) + kugel(.0108, 12, MESSING).an((0, -.0610, 0)); haken_ = rohr(kurve([(-.0470, -.0020, 0), (-.0300, -.0205, 0), (-.0160, -.0350, 0), (-.0100, -.0345, 0), (.0120, -.0060, 0), (.0500, .0440, 0)], 3), .0092, 8, MESSING)
bl = platte(blase(.300, .216, .062), (), .014, .003, CREME, 1, raster=.045).an((0, 0, -.007)) + frage_.mal((1, 1, .62)).an((.004, .006, .0080)) + haken_.mal((1, 1, .62)).an((.004, 0, .0080)).an(R=ry(180))
FRAGEN = ((-1.05, 1.02, -.95, 14, 1.15), (-.62, .74, -1.65, -10, 1.0), (-.18, 1.24, -1.35, -16, 1.1), (.74, 1.30, -1.10, 12, 1.2), (1.18, .80, -1.55, -14, 1.1), (.36, .92, -2.10, 8, 1.0), (-1.55, .66, -1.50, 18, 1.1), (1.75, 1.18, -1.90, 6, 1.2), (-1.95, 1.22, -2.2, -8, 1.2))
for i, (x, y, z, r, s) in enumerate(FRAGEN):
    W_.knoten(f'f{i}', (x + .02, y, z)); W_.dazu(bl.mal(s).an((-.02, 0, 0), ry(r) @ rz(r * .3)), f'f{i}', ebene='hinten', fein=.12, eng=.05, winkel=50); W_.dazu(rohr(np.array([(x + .02, y + .11 * s, z), (x + .02, 2.6, z)]), .0045, 6, METALL, kappe=False), ebene='hinten', fein=.6, winkel=80)
lo, lu = rx(-52), rx(58)
W_.glatt = (LACK,)
W_.stellungen = [dict(lido_l=lo, lido_r=lo, lidu_l=lu, lidu_r=lu, rad=Q @ ry(w) @ Q.T, kopf=ry(k), schild=ry(z), **{f'f{i}': ry(z) for i in range(len(FRAGEN))}) for w, k, z in ((0, 0, 0), (17, 9, 6), (31, -9, 180), (49, 5, 174))]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 112000)), weit=.14, M=192).feld(800000, ohne=('f',)).packe(sys.argv[1])
