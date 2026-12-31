"""Abschluss „Finden wir heraus, wo Sie Zeit sparen“: eine Erduhr. In einem Zifferring aus schwarzem Lack mit goldenen Ziffern dreht sich die Erde
(die Kugel zeichnet uhr in welten-katalog.js), Zeiger zeigen die echte Uhrzeit des Besuchers. Darum läuft ein offenes Uhrwerk im Halbsekundentakt:
Räder mit polierten Kanten auf einer feingedrehten Platine, Brücken mit Streifenschliff, Rubinlager, gebläute Schrauben, Hemmungsrad, Anker und Unruh.
Die Schliffe zeichnet der Shader; hier steht nur, welche Fläche welchen bekommt (Zusatzwert x: .2 Streifen, .3 mattes Gold, .4 gedreht, .5 Sonne)."""
from welt import *
M_ = np.array([0, .5, 0])
W_ = Welt('uhr', [
    dict(o=(-1.60, 1.95, 1.55), z=(0, .5, 0), b=1.0, h=1.0, w=66, g=0),       # Führungslicht, vorn links oben (die Sonne der Erdkugel)
    dict(o=(1.45, 1.05, -1.05), z=(0, .5, 0), b=.35, h=1.3, w=100, g=1),      # warme Kante hinten rechts
    dict(o=(-1.35, -.35, -.95), z=(0, .5, 0), b=.5, h=1.1, w=36, g=2),        # kühle Kante hinten links unten
    dict(o=(1.55, .35, 3.1), z=(0, .5, 0), b=2.2, h=1.6, w=6.5, g=3),         # Aufheller vorn, den spiegeln die flachen Räder
    dict(o=(.2, 2.6, .2), z=(0, .5, 0), b=1.4, h=.5, w=12, g=3)],
    farben=[(1, .96, .90), (1, .82, .60), (.50, .72, 1), (.93, .96, 1)], himmel=(.009, .012, .020), boden=None, rueckton=(1, .92, .82))
rng = np.random.default_rng(4); P = lambda r, w: np.array([r * math.cos(math.radians(w)), r * math.sin(math.radians(w)), 0.]); F = rx(90)   # F: Drehkörper mit der Achse zum Betrachter
STREIFEN, GOLDEN, GEDREHT, SONNE = .2, .3, .4, .5
# ------------------------------------------------------------------ Räderwerk: wo jede Achse sitzt und wie die Zähne ineinandergreifen (Winkel in Grad)
Z1, MO, M2, M3, M4 = 144, .00619, .0045, .0032, .0036                          # großer Zahnkranz; Module der anderen Paare
A = P((Z1 + 24) * MO / 2, -142); wA = eingriff(Z1, 0, 24, -142)                 # Minutenrad links unten, dahinter auf derselben Achse das Großbodenrad
C = A + P((64 + 28) * M2 / 2, -40); wC = eingriff(64, 0, 28, -40); D = C + P((50 + 18) * M3 / 2, -150); wD = eingriff(50, wC, 18, -150)
G = P((Z1 + 30) * MO / 2, 33); wG = eingriff(Z1, 0, 30, 33); H = G + P((54 + 20) * M4 / 2, 100); wH = eingriff(54, wG, 20, 100)
WE = -33.5; E = P((Z1 + 30) * MO / 2, WE); wE = eingriff(Z1, 0, 30, WE); RI = -118; Q = E + P(.0596, RI); U = Q + P(.0560, RI)     # Hemmungsrad, Anker, Unruh in einer Linie
Z = dict(kranz=-.026, ritzel=-.028, rad_b=-.058, rad_c=-.060, rad_d=-.048, rad_g=-.028, rad_h=-.054, hemm=-.028, anker=-.0125, unruh=.0045)
for n, p in dict(kranz=0 * A, ritzel=A, rad_b=A, rad_c=C, rad_d=D, rad_g=G, rad_h=H, hemm=E, anker=Q, unruh=U).items(): W_.knoten(n, M_ + p + [0, 0, Z[n]])
for n, p in dict(stunde=(0, 0, .0072), minute=(0, 0, .0142), kugel=(0, 0, 0), gross_a=(-1.02, -.18, -1.55), gross_b=(.98, .62, -1.95)).items(): W_.knoten(n, M_ + np.array(p, float))
# ------------------------------------------------------------------ Zifferring
zr = lambda n, **k: W_.dazu(n.an(M_, F), **{**dict(fein=.05, eng=.008, winkel=32), **k})
zr(dreh([(.4330, -.0125), (.4330, .0030, .0015), (.4290, .0092, .0040), (.4225, .0106, .0015), (.4182, .0078, .0025), (.4165, .0038)], 200, CHROM, n=4), fein=.04)   # Lünette, poliert
zr(riffel(.4352, -.0118, -.0008, 230, .0011, STAHL), winkel=8, fein=.03); zr(dreh([(.4352, -.0008), (.4328, .0002)], 160, STAHL), fein=.04)                               # Münzrand
zr(dreh([(.4168, .0040), (.3975, .0040)], 180, SCHWARZ), fein=.03, eng=.006)                                                                                            # Minutenring
zr(dreh([(.3984, .0038), (.3984, .0056, .0006), (.3952, .0056, .0006), (.3952, .0028)], 180, GOLD, n=2), fein=.04)
zr(dreh([(.3955, .0030), (.3630, .0030)], 160, SCHWARZ).buerste(lambda v: v * [1, 0, 1] / np.linalg.norm(v[:, [0, 2]], axis=1)[:, None]).wert(SONNE), fein=.03, eng=.006)       # Zifferband: schwarzer Lack mit Sonnenschliff
zr(dreh([(.3642, .0028), (.3642, .0050, .0006), (.3622, .0050, .0006), (.3622, .0030)], 168, GOLD, n=2), fein=.04)
zr(strahlen(.3624, .0032, .3496, .0098, 120, .0009, STAHL), winkel=4, fein=.03); zr(dreh([(.3498, .0094), (.3482, .0094, .0006), (.3482, -.0125)], 160, CHROM, n=2), fein=.04)   # Strahlenkranz innen
for i, z in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')): W_.dazu(roemisch(z, .0236, .0024, fase=.0007).wert(GOLDEN).an(M_ + P(.3796, 90 - 30 * i) + [0, 0, .0029], rz(-30 * i)), fein=.05, winkel=28)
def strich_(r0, r1, b, w, z, m): return Netz([(r0, -b / 2, z), (r1, -b / 2, z), (r1, b / 2, z), (r0, b / 2, z)], [(0, 1, 2), (0, 2, 3)], m).an(R=rz(w))
W_.dazu(sum(strich_(.4004, .4138, .0030, 6 * i, .0043, GOLD).wert(GOLDEN) if i % 5 == 0 else strich_(.4014, .4082, .0012, 6 * i, .0043, EMAIL) for i in range(60)).an(M_), fein=.05); zr(dreh([(.4090, .0043), (.4081, .0043)], 180, EMAIL) + dreh([(.4015, .0043), (.4006, .0043)], 180, EMAIL), fein=.05)   # Eisenbahn-Minuterie
# ------------------------------------------------------------------ Zeiger auf feinen Ringen, mit Grat: eine Seite hell, eine dunkel, in der Mitte ein helles Feld
def zeiger(r0, r1, b, h, m, a=0., e=1., breit=1., hoch=0.):
    y = r0 + (r1 - r0) * np.array([0, .30, 1.]); w = b * np.array([.36, .5, .02]); ys = np.unique(np.concatenate([[a, e], [q for q in (.30,) if a < q < e]])); q = r0 + (r1 - r0) * ys; c = np.interp(q, y, w) * breit; g = np.interp(q, y, h * w / b * 2); k = len(q); kante_ = g * (1 - breit)
    v = np.array([p for i in range(k) for p in ((-c[i], q[i], kante_[i] + hoch), (0, q[i], g[i] + hoch), (c[i], q[i], kante_[i] + hoch))]); return Netz(v, [t for i in range(k - 1) for s in [3 * i] for t in ((s, s + 4, s + 3), (s, s + 1, s + 4), (s + 1, s + 5, s + 4), (s + 1, s + 2, s + 5))], m, (0, 1, 0))
for kn, r, dr, spitze, b, m in (('stunde', .3135, .0036, .3870, .0215, GOLD), ('minute', .3300, .0030, .4125, .0150, CHROM)):
    W_.dazu(dreh([(r + dr, -.0022), (r + dr, .0018, .0008), (r - dr, .0018, .0008), (r - dr, -.0022)], 168, m, n=2).an(R=F), kn, fein=.05, winkel=40); W_.dazu(zeiger(r, spitze, b, .0052, m), kn, winkel=12, fein=.05); W_.dazu(zeiger(r, spitze, b, .0052, EMAIL, .16, .74, .42, .0004), kn, winkel=12, fein=.05)
    W_.dazu(dreh([(.0062, -.0004), (.0062, .0040, .0012), (.0030, .0046, .0008), (0, .0046)], 28, m, n=3).an((0, r, 0), F) + kugel(.0062 if kn == 'stunde' else .0050, 18, m).an((0, -r, .0004)), kn, fein=.05, winkel=45)
W_.dazu(kugel(.0066, 22, GOLD).an((0, .4270, .0162)), 'kugel', fein=.05, winkel=50)   # läuft in einer Minute einmal um
# ------------------------------------------------------------------ Ringkugel um die Erde: Äquator aus Messing, Meridian aus Stahl mit Gradteilung
NE = rz(-23.4); RM_ = NE @ rz(90) @ rx(28)
W_.dazu(dreh([(.2985, -.0046), (.2985, .0046, .0012), (.2900, .0046, .0012), (.2900, -.0046, .0012), (.2985, -.0046, .0012)], 180, MESSING, n=2).an(M_, NE), fein=.05, eng=.01, winkel=40)
W_.dazu(dreh([(.3010, -.0028), (.3010, .0028, .0008), (.2882, .0028, .0008), (.2882, -.0028, .0008), (.3010, -.0028, .0008)], 180, STAHL, n=2).an(M_, RM_), fein=.05, eng=.01, winkel=40)
for s in (1, -1): W_.dazu(sum(strich_(.2998 - (.0072 if i % 3 == 0 else .0045), .2998, .0012 if i % 3 == 0 else .0008, 5 * i, .0030, SCHWARZ) for i in range(72)).an(R=rx(-90 * s)).an(M_, RM_), fein=.05)
for s in (1, -1): W_.dazu(dreh([(0, .262), (.0032, .262), (.0032, .286, .001), (.0072, .288, .0016), (.0072, .3035, .0016), (.0045, .3060, .0008), (.0045, .3085, .0010), (0, .3100)], 26, GOLD, n=3).an(M_, NE @ (np.eye(3) if s > 0 else rx(180))), fein=.05)
W_.dazu(kugel(.262, 48, WAND).an(M_), ebene='schatten', fein=.2)
# ------------------------------------------------------------------ Platine: eine Platte hinter allen Rädern, mit Buchten um jede Achse
KREISE = [(A, .098), (C, .068), (D, .040), (A + P(.158, 152), .030), (C + P(.100, -4), .030), (G, .064), (H, .046), (G + P(.112, -18), .030), (E, .062), (U, .066), (U + P(.112, -72), .030)]
def platine(p, k=.045):   # Abstand zum Rand der Platine (innen negativ): Ring und Buchten fließen weich ineinander
    d = np.linalg.norm(p, axis=-1) - .435
    for c, R in KREISE: e = np.linalg.norm(p - c[:2], axis=-1) - R; h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k / 4
    return d
w = np.radians(np.arange(0, 360, .5)); g = np.linspace(.42, .80, 600); d = platine(g[:, None, None] * np.stack([np.cos(w), np.sin(w)], 1)[None]); r = np.array([g[np.flatnonzero(q < 0)[-1]] for q in d.T]); u = np.stack([r * np.cos(w), r * np.sin(w)], 1)
u = np.stack([np.convolve(np.concatenate([u[-3:, i], u[:, i], u[:3, i]]), np.array([1, 3, 5, 6, 5, 3, 1]) / 24, 'valid') for i in (0, 1)], 1); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([u, u[:1]]), axis=0), axis=1))]); q = np.linspace(0, s[-1], 340, endpoint=False); u = np.stack([np.interp(q, s, np.append(u[:, i], u[0, i])) for i in (0, 1)], 1); ZP = -.094
def auf_platine(p, rand): assert platine(np.asarray(p, float)[:2]) < -rand, f'steht über: {p}'
W_.dazu(platte(u, [kreis(.372, 120)], .0095, .0024, STAHL, 3, hinten=False, m_fase=CHROM, raster=.018).wert(GEDREHT).an(M_ + [0, 0, ZP - .0095]), fein=.05, eng=.009, winkel=28)
def lager(p, z, r=.0062, gross=False):   # Rubin in Goldfassung; große mit drei Schräubchen
    W_.dazu((dreh([(r * 1.62, -.0010), (r * 1.62, .0014, .0006), (r * 1.10, .0014, .0004), (r * 1.02, .0002)], 36, GOLD, n=2) + dreh([(r * 1.04, .0002), (r * .99, .0014, r * .22), (r * .80, .0018, r * .10), (r * .62, .0010, r * .16), (r * .46, .0007), (r * .30, .0010, r * .06), (r * .28, .0004)], 36, RUBIN, n=3).wert(lambda v, r=r: np.clip(np.linalg.norm(v[:, [0, 2]], axis=1) / r, 0, 1)) + dreh([(r * .31, .0004), (r * .24, .0015, .0004), (0, .0018)], 16, CHROM, n=2)).an(M_ + p + [0, 0, z], F), fein=.05, winkel=40)
    if gross: W_.dazu(sum(schlitzschraube(.0030, .45, BLAU, 50 * i + 20).an(M_ + p + P(r * 2.25, 120 * i + 30) + [0, 0, z]) for i in range(3)), fein=.05, winkel=30)
def schraube(p, z, r=.0062, m=BLAU):   # versenkt: polierte Senkung, darin der gebläute Kopf
    if z == ZP: auf_platine(p, r * 1.5)
    W_.dazu(dreh([(r * 1.42, .0002), (r * 1.10, -.0006), (r * 1.06, .0002)], 32, CHROM).an(M_ + p + [0, 0, z], F) + schlitzschraube(r, .42, m, rng.uniform(0, 180)).an(M_ + p + [0, 0, z]), fein=.05, winkel=30)
for p in (A + P(.082, 200), A + P(.082, 265), C + P(.052, -100), D + P(.026, 160), G + P(.050, -60), G + P(.052, 40), H + P(.036, 60), E + P(.050, 25), U + P(.052, 205), U + P(.052, -20)): schraube(p, ZP, .0056)
# ------------------------------------------------------------------ Räder
rad = lambda n, k, **q: W_.dazu(n, k, **{**dict(fein=.05, eng=.010, winkel=28), **q})
def nabe(r, h, m=CHROM, seg=40): return dreh([(r, -.001), (r, h * .62, r * .10), (r * .74, h * .74, r * .06), (r * .70, h * .74), (r * .62, h, r * .10), (r * .30, h, r * .05), (r * .26, h * .8), (0, h * .8)], seg, m, n=2).an(R=F)
def achse(r, h, m=CHROM): return dreh([(r, -.004), (r, h, r * .35), (r * .55, h + r * .45, r * .3), (0, h + r * .5)], 22, m, n=3).an(R=F)
rad(platte(uhrkranz(Z1, MO, 1), [kreis(.4060, 144)], .011, .0012, MESSING, 1, hinten=False, m_fase=GOLD, raster=.04).buerste(turned).an((0, 0, -.0055)), 'kranz', fein=.06)
rad(feinrad(24, MO, .012, STAHL, CHROM, 5, (.0125, .0085), .0085, .021, .010, .0014, .006).an((0, 0, -.006)), 'ritzel'); rad(nabe(.0190, .0100, MESSING, 48).an((0, 0, .004)) + achse(.0052, .0150), 'ritzel')
rad(feinrad(64, M2, .0085, MESSING, GOLD, 6, (.0130, .0085), .0090, .026, .010, .0013, .010).an((0, 0, -.0043)), 'rad_b'); rad(nabe(.0240, .0080, STAHL, 48).an((0, 0, .003)), 'rad_b')
rad(feinrad(28, M2, .010, STAHL, CHROM, 0, bohrung=.010, fase=.0012).an((0, 0, -.005)), 'rad_c'); rad(feinrad(50, M3, .0070, MESSING, GOLD, 5, (.0095, .0062), .0068, .0165, .006, .0011, .007).an((0, 0, .0085)) + nabe(.0135, .0075, CHROM).an((0, 0, .0140)) + achse(.0042, .0230), 'rad_c')
rad(feinrad(18, M3, .0080, STAHL, CHROM, 4, (.0052, .0040), .0035, .0085, .004, .0009, .003).an((0, 0, -.004)) + nabe(.0075, .0060, GOLD, 32).an((0, 0, .003)) + achse(.0028, .0090), 'rad_d')
rad(feinrad(30, MO, .011, STAHL, CHROM, 6, (.0110, .0072), .0085, .021, .008, .0013, .007).an((0, 0, -.0055)), 'rad_g'); rad(nabe(.0185, .0095, MESSING, 48).an((0, 0, .0035)) + achse(.0048, .0120), 'rad_g')
rad(feinrad(54, M4, .0075, MESSING, GOLD, 6, (.0100, .0066), .0072, .020, .008, .0011, .008).an((0, 0, -.0300)), 'rad_g'); rad(feinrad(20, M4, .0090, STAHL, CHROM, 5, (.0060, .0044), .0042, .010, .005, .0010, .0035).an((0, 0, -.0045)) + nabe(.0092, .0070, GOLD, 32).an((0, 0, .003)) + achse(.0030, .0110), 'rad_h')
rad(feinrad(30, MO, .010, MESSING, GOLD, 5, (.0110, .0072), .0085, .019, .008, .0012, .008).an((0, 0, -.005)), 'hemm')
# Hemmungsrad: 30 Kolbenzähne; Anker mit zwei Rubinen; er greift mit der Gabel an die Unruh
RE, t_ = .0505, 360 / 30; z_ = [P(r, t_ * (i + a))[:2] for i in range(30) for a, r in ((-.40, .0405), (-.02, .0408), (.10, .0470), (.02, .0492), (.06, .0505), (.30, .0498), (.33, .0482), (.24, .0440))]
rad(platte(z_, speichen(4, .0110, .0345, (.0065, .0048), .005), .0036, .0007, STAHL, 1, hinten=False, m_fase=CHROM).buerste(turned).an((0, 0, .0137)) + nabe(.0098, .0060, GOLD, 32).an((0, 0, .0160)) + achse(.0028, .0235), 'hemm', eng=.02)
R0 = rz(RI); ku = kurve([P(.0500, 180 - 33) + [.0596, 0, 0], P(.0560, 180 - 24) + [.0596, 0, 0], (.0596 * .16, .0105, 0), (0, .0035, 0)], 6)   # Arm des Ankers im Bild: x zeigt vom Hemmungsrad zur Unruh, der Drehpunkt liegt bei 0
arm_ = lambda s: np.array([(-.0596 + .0500 * math.cos(math.radians(33)), s * .0500 * math.sin(math.radians(33))), (-.0140, s * .0262), (-.0020, s * .0085)])
def band(p, b, dicke, m, fase=.0007):   # gebogener Streifen mit veränderlicher Breite
    c = kurve(np.column_stack([p, np.zeros(len(p))]), 6); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; n = np.stack([-T[:, 1], T[:, 0]], 1); b = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(b)), b)[:, None] / 2; return platte(np.vstack([c[:, :2] - n * b, (c[:, :2] + n * b)[::-1]]), (), dicke, fase, m, 1, m_fase=CHROM if m == STAHL else None)
an_ = band(arm_(1), [.0075, .0095, .0085], .0036, STAHL) + band(arm_(-1), [.0075, .0095, .0085], .0036, STAHL) + band(np.array([(0, 0), (.020, 0), (.0385, 0)]), [.0100, .0052, .0060], .0036, STAHL) + sum(band(np.array([(.0360, 0), (.0415, s * .0055), (.0490, s * .0046)]), [.0050, .0048, .0030], .0036, STAHL) for s in (1, -1))
for s in (1, -1): q = arm_(s)[0]; an_ = an_ + kasten(.0105, .0040, .0052, .0006, RUBIN, .0004, 2).an((q[0] + .0010, q[1], .0018), rz(-s * 62))
rad(an_.an((0, 0, -.0018), R0) + dreh([(.0062, .0016), (.0062, .0030, .0008), (.0030, .0038, .0006), (0, .0044)], 28, GOLD, n=2).an(R=F), 'anker', eng=.02)
# Unruh: Goldreif mit Gewichtsschrauben, drei Arme, Spiralfeder aus gebläutem Stahl
RU = .0880; un = lambda n, **k: W_.dazu(n, 'unruh', **{**dict(fein=.04, eng=.012, winkel=35), **k})
un(dreh([(RU, -.0042), (RU, .0042, .0014), (RU - .0098, .0042, .0014), (RU - .0098, -.0042)], 132, GOLD, n=3).an(R=F)); un(dreh([(RU - .0030, .0044), (RU - .0068, .0044)], 120, MESSING).an(R=F), eng=.03)
un(platte(np.vstack([np.array([rz(120 * i) @ np.array(q + (0,)) for q in ((.0125, -.0080), (.0290, -.0046), (RU - .012, -.0040), (RU - .006, -.0075), (RU - .006, .0075), (RU - .012, .0040), (.0290, .0046), (.0125, .0080))])[:, :2] for i in range(3)]), [kreis(.005, 20)], .0040, .0009, GOLD, 2).an((0, 0, -.0020)), winkel=28)
for i in range(18): un(dreh([(.0021, 0), (.0021, .0022), (.0041, .0024, .0006), (.0041, .0072, .0010), (.0012, .0078), (0, .0078)], 16, GOLD if i % 3 else STAHL, n=2).an(P(RU - .0006, 20 * i + 10), zu(P(1, 20 * i + 10))), fein=.05)
sp = np.array([P(.0105 + .0435 * u, 360 * 5.6 * u + 40) for u in np.linspace(0, 1, 230)]); un(sum(rohr(sp + [0, 0, z], .00085, 6, BLAU, kappe=False) for z in (.0078, .0090)), fein=.05, winkel=85)      # Spiralfeder: ein hohes schmales Band
un(dreh([(.0098, .0015), (.0098, .0060, .0012), (.0062, .0068, .0006), (.0062, .0105, .0008), (.0030, .0118), (.0030, .0185), (0, .0192)], 32, CHROM, n=3).an(R=F) + dreh([(.0135, -.0150), (.0135, -.0110, .0008), (.0040, -.0106), (.0040, -.0020)], 32, STAHL, n=2).an(R=F))
# ------------------------------------------------------------------ Brücken vor den Rädern: Streifenschliff, polierte Kanten, sie tragen die Achsen
def bruecke(pts, br, z, dicke=.0070, m=STAHL, richt=0.):
    c = kurve(np.array([(p[0], p[1], 0) for p in pts]), 9); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; nn = np.stack([-T[:, 1], T[:, 0], 0 * T[:, 0]], 1); f = np.linspace(0, 1, len(c)); b = np.interp(f, np.linspace(0, 1, len(br)), br); b = np.convolve(np.concatenate([[b[0]] * 2, b, [b[-1]] * 2]), [.1, .2, .4, .2, .1], 'valid')[:, None]
    def bogen(p, r, a): w = np.radians(np.linspace(-90, 90, 13)[1:-1]); return np.array([p + r * (a * math.cos(x) + np.array([-a[1], a[0], 0]) * math.sin(x)) for x in w])
    u = np.vstack([c - nn * b, bogen(c[-1], b[-1, 0], T[-1]), (c + nn * b)[::-1], bogen(c[0], b[0, 0], -T[0])]); W_.dazu(platte(u[:, :2], (), dicke, .0019, m, 3, m_fase=CHROM if m == STAHL else GOLD).wert(STREIFEN).an(M_ + [0, 0, z]), fein=.05, eng=.008, winkel=28); return z + dicke
def fuss_(p, z): auf_platine(p, .013); W_.dazu(dreh([(.0125, ZP), (.0125, ZP + .0040, .0010), (.0078, ZP + .0060, .0010), (.0078, z)], 30, CHROM, n=2).an(M_ + p, F), fein=.05, winkel=40)
F1 = A + P(.158, 152); z = bruecke([F1, A + P(.085, 163), A], [.0165, .0115, .0170], -.0105); fuss_(F1, -.0105); lager(A, z, .0068, True); schraube(F1, z, .0070)
F2 = C + P(.100, -4); z = bruecke([F2, C + P(.050, 12), C], [.0160, .0105, .0155], -.0352); fuss_(F2, -.0352); lager(C, z, .0056, True); schraube(F2, z, .0066)
F3 = G + P(.112, -18); z = bruecke([F3, G + P(.058, -30), G], [.0160, .0110, .0165], -.0135); fuss_(F3, -.0135); lager(G, z, .0064, True); schraube(F3, z, .0068)
F4 = U + P(.112, -72); z = bruecke([F4, U + P(.066, -86), U], [.0175, .0125, .0195], .0245, .0075, MESSING); fuss_(F4, .0245); lager(U, z, .0072, True); schraube(F4 + P(.0085, 20), z, .0052); schraube(F4 + P(.0085, 200), z, .0052)   # Unruhkloben
ru = np.array([P(.0235, w) for w in np.linspace(-60, 200, 26)]); W_.dazu(rohr(np.vstack([ru, [P(.0290, 212), P(.0400, 218)]]) + M_ + U + [0, 0, z + .0008], .0013, 8, STAHL), fein=.05, winkel=70)                          # Rückerzeiger
for p, z, r in ((D, -.0360, .0040), (H, -.0405, .0044)): lager(p, z, r)
# ------------------------------------------------------------------ riesige Räder im Dunkeln dahinter
for k, z_, d, arme, b, n in (('gross_a', 72, .055, 6, (.13, .085), .17), ('gross_b', 56, .050, 5, (.12, .080), .15)):
    W_.dazu(feinrad(z_, .0235, d, METALL, None, arme, b, .090, n, .05, .006, .06, 1, k=0).an((0, 0, -d / 2)) + dreh([(n * .92, d * .4), (n * .92, d * .9, .01), (n * .60, d * 1.0, .01), (n * .55, d * .7), (0, d * .7)], 48, STAHL, n=2).an(R=F), k, ebene='hinten', fein=.30, eng=.08, winkel=50)
W_.stellungen = [{k: rz(x) for k, x in zip(('kranz', 'stunde', 'minute', 'kugel', 'ritzel', 'rad_b', 'rad_c', 'rad_d', 'rad_g', 'rad_h', 'hemm', 'unruh', 'gross_a', 'gross_b'), rng.uniform(0, 360, 14))} if i else {} for i in range(6)]
W_.mehr['raeder'] = [dict(k='kranz', u=1, w=0), dict(k='ritzel', u=-Z1 / 24, w=wA), dict(k='rad_b', u=-Z1 / 24, w=0), dict(k='rad_c', u=Z1 / 24 * 64 / 28, w=wC), dict(k='rad_d', u=-Z1 / 24 * 64 / 28 * 50 / 18, w=wD), dict(k='rad_g', u=-Z1 / 30, w=wG), dict(k='rad_h', u=Z1 / 30 * 54 / 20, w=wH), dict(k='hemm', u=-Z1 / 30, w=wE)]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 128000)), weit=.12, M=192).feld(900000, ohne=('stunde', 'minute', 'kugel', 'gross')).packe(sys.argv[1])
