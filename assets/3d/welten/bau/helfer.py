"""Häufige Fragen: ein kleiner Helfer auf einem Rad. Weißer Lack, zwei große Glasaugen in Stahlringen, die der Maus folgen und blinzeln.
Er hält ein Emailschild in Form einer Sprechblase: vorn ein Fragezeichen, hinten ein Haken. Beim Weiterlesen dreht sich das Schild."""
from welt import *
W_ = Welt('helfer', [
    dict(o=(-1.45, 1.75, 1.75), z=(0, .55, 0), b=1.0, h=1.1, w=62, g=0),       # Führungslicht vorn links oben
    dict(o=(1.35, 1.25, -1.05), z=(.05, .55, 0), b=.35, h=1.2, w=92, g=1),     # warme Kante hinten rechts
    dict(o=(-1.35, .85, -1.05), z=(0, .55, 0), b=.30, h=1.3, w=40, g=2),       # kühle Kante hinten links
    dict(o=(0, 2.35, .35), z=(0, .5, 0), b=1.5, h=.7, w=20, g=3),              # weiches Licht von oben
    dict(o=(1.10, .55, 3.0), z=(0, .5, 0), b=1.7, h=1.5, w=7, g=3)],           # Aufheller vorn
    farben=[(1, .965, .915), (1, .80, .56), (.60, .78, 1), (.96, .97, 1)], himmel=(.011, .012, .016), boden=0., rueckton=(1, .95, .88))
rng = np.random.default_rng(11); F = rx(90); RAD = .165; K0 = np.array([0, RAD, 0]); H0 = np.array([0, .668, .004])   # Radachse, Halsgelenk
W_.knoten('koerper', K0); W_.knoten('rad', K0); W_.knoten('kopf', H0 - K0, 'koerper')
def leib(n, **k): W_.dazu(n.an(-K0), 'koerper', **k)
# ------------------------------------------------------------------ Rad: Reifen mit Stollen, gefräste Felge
pr = [(.112, -.030), (.120, -.036, .003), (.142, -.0425, .008), (.156, -.0400, .006), (.1640, -.0290, .004), (.1650, -.0190), (.1650, -.0085, .0005), (.1610, -.0075, .0005), (.1610, .0075, .0005), (.1650, .0085, .0005), (.1650, .0190), (.1640, .0290, .004), (.156, .0400, .006), (.142, .0425, .008), (.120, .036, .003), (.112, .030)]
def stollen(v): r = np.hypot(v[:, 0], v[:, 2]); w = np.arctan2(v[:, 2], v[:, 0]); s = np.sin(w * 36 + np.sign(v[:, 1]) * .8) > .45; t = sst(.1500, .1560, r) * (np.abs(v[:, 1]) > .0095) * s * .0052; q = v.copy(); q[:, [0, 2]] *= ((r - t) / r)[:, None]; return q
Q = rz(90)   # Achse des Rads quer
W_.dazu(dreh(pr, 216, GUMMI, n=1).biege(stollen).an(R=Q), 'rad', fein=.06, winkel=30)
for s in (1, -1):
    a = platte(kreis(.1140, 80), speichen(5, .034, .096, .020, .010), .008, .0016, STAHL, 1).buerste(turned).an((0, 0, .020)) + dreh([(.0960, .0280), (.1130, .0300, .002), (.1150, .0345, .002), (.1190, .0350, .001), (.1200, .0310)][::-1], 80, CHROM, n=2).an(R=F) + dreh([(0, .046), (.0150, .046, .003), (.0170, .040, .002), (.0260, .036, .003), (.0300, .028)][::-1], 40, STAHL, n=2).an(R=F)
    W_.dazu(a.an(R=ry(90 * s)), 'rad', fein=.05, winkel=32)
W_.dazu(dreh([(.1130, -.0200), (.1130, .0200)], 64, METALL).an(R=Q), 'rad', fein=.06); W_.dazu(dreh([(.0300, -.022), (.1130, -.022)], 48, METALL).an(R=ry(90) @ F), 'rad', fein=.06)
# Gabel mit Messingmuttern
for s in (1, -1):
    g = np.array(rund([(-.022, -.012), (0, -.026), (.022, -.012), (.030, .110), (.040, .190), (-.040, .190), (-.030, .110)], .014, 5, True)); leib(platte(g, (), .0110, .0022, METALL, 2).buerste((0, 1, 0)).an(K0 + [s * .0560 - (.011 if s < 0 else 0), 0, 0], ry(90)), fein=.03, winkel=32)
    leib(dreh([(.0200, 0), (.0200, .0060, .0015), (.0130, .0075, .001), (.0125, .0125, .0015), (0, .0135)], 32, MESSING, n=2).an(K0 + [s * .0670, 0, 0], zu((s, 0, 0))), fein=.05); leib(inbus(.0042, .8, STAHL, 12, 1).an(K0 + [s * .0670, .1050, 0], ry(90 * s)), fein=.05, winkel=50)
# ------------------------------------------------------------------ Rumpf: ein Ei aus weißem Lack, unten offen für das Rad
E_ = [tuple(x) for x in kurve([(.1170, .3080), (.1500, .3560), (.1720, .4180), (.1790, .4760), (.1700, .5360), (.1440, .5860), (.1080, .6160)], 6)]
def fuge(p, y, t=.0022, b=.0016):   # feine Trennfuge rundherum bei Höhe y
    aus = []
    for i in range(len(p) - 1):
        aus.append(p[i]); (r0, y0), (r1, y1) = p[i][:2], p[i + 1][:2]
        if y0 < y <= y1: f = lambda q: r0 + (r1 - r0) * (q - y0) / (y1 - y0); aus += [(f(y - b), y - b), (f(y - b * .6) - t, y - b * .6), (f(y + b * .6) - t, y + b * .6), (f(y + b), y + b)]
    return aus + [p[-1]]
prof = [(.0950, .3240), (.0960, .3070, .003), (.1080, .3010, .004)] + fuge(fuge(E_, .392), .5700) + [(.1000, .6220, .004), (.0880, .6210, .003), (.0840, .6080)]
rumpf = dreh(prof, 96, LACK, n=3).mal((1, 1, .90)); leib(rumpf, fein=.028, eng=.007, winkel=40)
leib(dreh([(.0950, .3240), (.0950, .3900)][::-1], 48, SCHWARZ).mal((1, 1, .90)), fein=.06)
leib(dreh([(.0860, .6150), (.0860, .6260, .002), (.0660, .6300, .002), (.0600, .6280)], 64, MESSING, n=2), fein=.05)
bal = [(.0560 - (.0062 if i % 2 else 0) - .0004 * i, .6260 + .0049 * i, .0018) for i in range(11)]; leib(dreh(bal, 56, GUMMI, n=2), fein=.05, winkel=70)   # Faltenbalg am Hals
# Lautsprecher auf der Brust
bz = .1590; br = np.array([0, .4920, bz]); bR = rx(-3)
wel = [(0, .0030)] + [(.0040 + .0040 * i, .0008 if i % 2 else .0034, .0010) for i in range(11)] + [(.0470, .0010)]
leib(dreh(wel[::-1], 64, METALL, n=1).an(br, bR @ F), fein=.05, winkel=60); leib(dreh([(.0460, .0010), (.0480, .0070, .002), (.0540, .0072, .002), (.0570, .0010, .001), (.0570, -.0160)][::-1], 72, STAHL, n=2).an(br, bR @ F), fein=.05, winkel=35)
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
W_.dazu(dreh([(0, -.004), (.0460, -.004, .003), (.0560, .012, .004), (.0660, .030)], 48, METALL, n=2).an((0, 0, 0)), 'kopf', fein=.05)
# Augen: Kugel aus Glas (Iris und Pupille zeichnet der Shader), Stahlring, zwei Lider
RA, AUGE = .0520, [np.array([s * .0790, .1540, .1010]) for s in (-1, 1)]
for s, o, n in zip((-1, 1), AUGE, ('l', 'r')):
    T = ry(6 * s); W_.knoten('auge_' + n, o, 'kopf'); W_.knoten('lido_' + n, o, 'kopf', T); W_.knoten('lidu_' + n, o, 'kopf', T)
    W_.dazu(kugel(RA, 48, GLAS, 0, 90).an(R=F), 'auge_' + n, fein=.02, eng=.006, winkel=70)
    W_.dazu(dreh([(.0580, -.010), (.0580, .0290, .001), (.0592, .0350, .002), (.0640, .0372, .002), (.0692, .0330, .003), (.0700, .0100)][::-1], 72, STAHL, n=2).an(o, T @ F), 'kopf', fein=.05, eng=.006, winkel=35)
    W_.dazu(dreh([(.0702, .0165), (.0716, .0165, .0006), (.0716, .0190, .0006), (.0702, .0190)], 72, GOLD, n=1).an(o, T @ F), 'kopf', fein=.05)
    lid = dreh([(.0526, .0004), (.0548, 0, .0010)] + [(.0550 * math.cos(math.radians(a)), .0550 * math.sin(math.radians(a))) for a in np.linspace(3, 90, 15)], 48, LACK, n=2)
    W_.dazu(lid, 'lido_' + n, fein=.03, eng=.006, winkel=50); W_.dazu(lid.an(R=rz(180)), 'lidu_' + n, fein=.03, eng=.006, winkel=50)
# Ohren mit Messingkappe, Antenne mit rubinroter Kugel
for s in (1, -1):
    o = np.array([s * .1985, .1480, -.006]); W_.dazu(dreh([(.0480, -.010), (.0480, .0080, .003), (.0400, .0125, .002), (.0230, .0130, .001), (.0220, .0115)], 56, STAHL, n=2).an(o, zu((s, 0, 0))), 'kopf', fein=.05, winkel=32); W_.dazu(dreh([(.0222, .0110), (.0222, .0145, .001), (.0150, .0185, .004), (0, .0195)], 40, MESSING, n=3).an(o, zu((s, 0, 0))), 'kopf', fein=.05, winkel=50)
an = np.array([-.2040, .1900, -.012]); ar = nrm((-.10, 1, -.10)); W_.dazu(rohr(np.array([an, an + ar * .115]), .0030, 10, CHROM), 'kopf', fein=.05, winkel=60); W_.dazu(kugel(.0105, 24, RUBIN).an(an + ar * .122), 'kopf', fein=.05, winkel=60); W_.dazu(dreh([(.0070, -.004), (.0070, .010, .002), (.0030, .014)], 20, STAHL, n=2).an(an, zu(ar)), 'kopf', fein=.05)
# ------------------------------------------------------------------ Arme: S Schulter, E Ellbogen, H Handgelenk
def armteile(S, E, H):
    S, E, H = map(np.asarray, (S, E, H)); a, b = nrm(E - S), nrm(H - E); la, lb = np.linalg.norm(E - S), np.linalg.norm(H - E); q = nrm(np.cross(a, b))
    o = kugel(.0330, 32, METALL) + dreh([(0, .010), (.0215, .014, .002), (.0215, .024, .002), (.0165, .028, .002), (.0150, la - .024, .002), (.0195, la - .020, .002), (.0195, la - .008)], 32, METALL, n=2).an(R=zu(a)) + dreh([(.0168, la * .48), (.0190, la * .50, .001), (.0190, la * .58, .001), (.0168, la * .60)], 32, MESSING, n=1).an(R=zu(a))
    u = dreh([(0, -.0170), (.0225, -.0170, .002), (.0245, -.0140, .002), (.0245, .0140, .002), (.0225, .0170, .002), (0, .0170)], 36, STAHL, n=2).an(R=zu(q)) + sum(dreh([(.0125, .0168), (.0125, .0190, .001), (0, .0200)], 24, MESSING, n=2).an(R=zu(q * s)) for s in (1, -1))
    r = kurve([(.0170, .016), (.0245, .030), (.0285, .052), (.0275, .080), (.0225, lb - .016)], 5); u = u + dreh([(.0120, .010), (.0160, .013, .001)] + [tuple(x) for x in r] + [(.0215, lb - .011, .002), (.0165, lb - .010)], 40, LACK, n=2).an(R=zu(b)) + dreh([(.0150, lb - .013), (.0195, lb - .011, .001), (.0195, lb - .004, .001), (.0150, lb - .002)], 32, MESSING, n=2).an(R=zu(b))
    return o, u, (a, b, la, lb)
def finger(pts, r=.0082, m=METALL): c = kurve(np.array(pts, float), 5); return rohr(c, np.interp(np.linspace(0, 1, len(c)), [0, .8, 1], [r, r * .94, r * .82]), 10, m)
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
W_.dazu(platte(blase(.300, .216, .062, .0055), [b0], .0200, .0030, CHROM, 3).an((0, SY, -.0100)), 'schild', fein=.04, winkel=50); W_.dazu(platte(b0, (), .0130, 0, EMAIL, 1).an((0, SY, -.0065)), 'schild', fein=.024, eng=.006)
w = np.radians(np.linspace(172, -38, 22)); fz_ = np.vstack([np.stack([.0350 * np.cos(w), .0290 + .0350 * np.sin(w)], 1), [(.0130, -.0080), (.0020, -.0200), (0, -.0340)]]); fz_ = kurve(np.column_stack([fz_, 0 * fz_[:, 0]]), 3)
frage = rohr(fz_, .0085, 14, GOLD) + kugel(.0108, 24, GOLD).an((0, -.0610, 0)); haken = rohr(kurve([(-.0470, -.0020, 0), (-.0300, -.0205, 0), (-.0160, -.0350, 0), (-.0100, -.0345, 0), (.0120, -.0060, 0), (.0500, .0440, 0)], 7), .0092, 14, GOLD)
W_.dazu(frage.mal((1, 1, .62)).an((.004, SY + .006, .0070)), 'schild', fein=.05, winkel=60); W_.dazu(haken.mal((1, 1, .62)).an((.004, SY, .0070)).an(R=ry(180)), 'schild', fein=.05, winkel=60)
# ------------------------------------------------------------------ Boden, dahinter hängen viele Fragen im Dunkeln
W_.dazu(dreh([(0, -.0005), (.05, -.0005), (.10, -.0005), (.18, -.0005), (.28, -.0005), (.42, -.0005), (.62, -.0005), (.95, -.0005), (1.5, -.0005), (2.6, -.0005)], 48, BODEN), winkel=20, fein=.40, eng=.012)
bl = platte(blase(.300, .216, .062), (), .014, .002, CREME, 1).an((0, 0, -.007)) + frage.stoff(MESSING).mal((1, 1, .62)).an((.004, .006, .0080)) + haken.stoff(MESSING).mal((1, 1, .62)).an((.004, 0, .0080)).an(R=ry(180))
FRAGEN = ((-1.05, 1.02, -.95, 14, 1.15), (-.62, .74, -1.65, -10, 1.0), (-.18, 1.24, -1.35, -16, 1.1), (.74, 1.30, -1.10, 12, 1.2), (1.18, .80, -1.55, -14, 1.1), (.36, .92, -2.10, 8, 1.0), (-1.55, .66, -1.50, 18, 1.1), (1.75, 1.18, -1.90, 6, 1.2), (-1.95, 1.22, -2.2, -8, 1.2))
for i, (x, y, z, r, s) in enumerate(FRAGEN):
    W_.knoten(f'f{i}', (x + .02, y, z)); W_.dazu(bl.mal(s).an((-.02, 0, 0), ry(r) @ rz(r * .3)), f'f{i}', ebene='hinten', fein=.12, eng=.05, winkel=50); W_.dazu(rohr(np.array([(x + .02, y + .11 * s, z), (x + .02, 2.6, z)]), .0045, 6, METALL, kappe=False), ebene='hinten', fein=.6, winkel=80)
lo, lu = rx(-52), rx(58)
W_.stellungen = [dict(lido_l=lo, lido_r=lo, lidu_l=lu, lidu_r=lu, rad=Q @ ry(w) @ Q.T, kopf=ry(k), schild=ry(z), **{f'f{i}': ry(z) for i in range(len(FRAGEN))}) for w, k, z in ((0, 0, 0), (17, 9, 6), (31, -9, 180), (49, 5, 174))]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 90000)), weit=.14, M=192).packe(sys.argv[1])
