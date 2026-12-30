"""Abschluss „Finden wir heraus, wo Sie Zeit sparen“: eine Erduhr. In einem Zifferring aus Stahl und schwarzem Lack dreht sich die Erde
(die Kugel zeichnet uhr in welten-katalog.js), Zeiger zeigen die echte Uhrzeit des Besuchers, ein Räderwerk mit Unruh läuft im Sekundentakt."""
from welt import *
M_ = np.array([0, .5, 0])
W_ = Welt('uhr', [
    dict(o=(-1.60, 1.95, 1.55), z=(0, .5, 0), b=1.0, h=1.0, w=66, g=0),       # Führungslicht, vorn links oben (die Sonne der Erdkugel)
    dict(o=(1.45, 1.05, -1.05), z=(0, .5, 0), b=.35, h=1.3, w=100, g=1),      # warme Kante hinten rechts
    dict(o=(-1.35, -.35, -.95), z=(0, .5, 0), b=.5, h=1.1, w=36, g=2),        # kühle Kante hinten links unten
    dict(o=(1.55, .35, 3.1), z=(0, .5, 0), b=2.2, h=1.6, w=6.5, g=3),         # Aufheller vorn, den spiegeln die flachen Räder
    dict(o=(.2, 2.6, .2), z=(0, .5, 0), b=1.4, h=.5, w=12, g=3)],
    farben=[(1, .96, .90), (1, .82, .60), (.50, .72, 1), (.93, .96, 1)], himmel=(.009, .012, .020), boden=None, rueckton=(1, .92, .82))
rng = np.random.default_rng(4); P = lambda r, w: np.array([r * math.cos(math.radians(w)), r * math.sin(math.radians(w)), 0.])
Z1, MO = 144, .00619   # großer Zahnkranz und sein Modul
A = P((Z1 + 24) * MO / 2, -142); wA = eingriff(Z1, 0, 24, -142)                 # Ritzel am Kranz
wB = 0.; phiC = -58; C = A + P((64 + 28) * .0045 / 2, phiC); wC = eingriff(64, wB, 28, phiC)   # Rad auf derselben Achse, dahinter; treibt C
G = P((Z1 + 30) * MO / 2, 33); wG = eingriff(Z1, 0, 30, 33); U = np.array([.392, -.372, 0])      # Zwischenrad oben rechts, Unruh unten rechts
for n, p in (('kranz', (0, 0, -.026)), ('stunde', (0, 0, .004)), ('minute', (0, 0, .011)), ('kugel', (0, 0, .0)), ('ritzel', A + [0, 0, -.028]), ('rad_b', A + [0, 0, -.058]), ('rad_c', C + [0, 0, -.060]), ('rad_g', G + [0, 0, -.028]), ('unruh', U + [0, 0, -.012]), ('gross_a', (-1.02, -.18, -1.55)), ('gross_b', (.98, .62, -1.95))): W_.knoten(n, M_ + np.array(p, float) if n[:5] != 'gross' else M_ + np.array(p, float))
F = rx(90)   # Drehkörper mit der Achse zum Betrachter
# ------------------------------------------------------------------ Zifferring: gestufter Stahl, schwarzes Lackband, aufgesetzte Stunden
W_.dazu(dreh([(.417, -.012), (.434, -.012, .002), (.434, .007, .0035), (.4215, .010, .002), (.4165, .0045)], 192, STAHL, n=3).an(M_, F), fein=.04, eng=.006, winkel=32)
W_.dazu(dreh([(.418, .0035), (.361, .0035)][::-1], 192, SCHWARZ).an(M_, F), fein=.035, eng=.005)
W_.dazu(dreh([(.363, .0045), (.3595, .0085, .0018), (.3515, .0085, .0018), (.3485, .004), (.3485, -.012, .002), (.363, -.012)][::-1], 176, STAHL, n=3).an(M_, F), fein=.04, eng=.006, winkel=32)
W_.dazu(dreh([(.363, -.012), (.417, -.012)][::-1], 96, METALL).an(M_, F), fein=.06)
for i in range(12):
    w = 90 - 30 * i; l, b = (.0430, .0078) if i % 3 == 0 else (.0330, .0058); r = .4085 - l / 2
    for s in ((-.0064, .0064) if i == 0 else (0,)): W_.dazu(kasten(l, b, .0060, .0012, GOLD, .0004, 2).an(M_ + rz(w) @ np.array([r, s, .0062]), rz(w)), fein=.05, winkel=28)
W_.dazu(sum(kugel(.0024, 8, STAHL, 0, 90).an(M_ + P(.4115, 6 * i) + [0, 0, .0036], F) for i in range(60) if i % 5), fein=.05, winkel=70)
for i in range(6): W_.dazu(schlitzschraube(.0042, .35, BLAU, 40 + 67 * i).an(M_ + P(.3555, 60 * i + 15) + [0, 0, .0083]), fein=.05)
# ------------------------------------------------------------------ Zeiger auf feinen Ringen
def zeiger(r0, r1, b, h, m):   # mit Grat: eine Seite hell, eine dunkel
    y = np.array([r0 - .004, r0 + (r1 - r0) * .30, r1]); w = np.array([b * .42, b * .5, b * .03]); v = np.array([p for q, c in zip(y, w) for p in ((-c, q, 0), (0, q, h * c / b * 2), (c, q, 0))]); return Netz(v, [t for i in range(2) for a in [3 * i] for t in ((a, a + 4, a + 3), (a, a + 1, a + 4), (a + 1, a + 5, a + 4), (a + 1, a + 2, a + 5))], m, (0, 1, 0))
W_.dazu(dreh([(.3105, -.0015), (.3165, -.0015, .0008), (.3165, .0015, .0008), (.3105, .0015, .0008), (.3105, -.0015)], 160, GOLD, n=2).an(R=F), 'stunde', fein=.05, winkel=40); W_.dazu(zeiger(.315, .3885, .0230, .0052, GOLD).an((0, 0, .0005)), 'stunde', winkel=12, fein=.05)
W_.dazu(dreh([(.3270, -.0013), (.3320, -.0013, .0008), (.3320, .0013, .0008), (.3270, .0013, .0008), (.3270, -.0013)], 160, CHROM, n=2).an(R=F), 'minute', fein=.05, winkel=40); W_.dazu(zeiger(.331, .4110, .0150, .0050, EMAIL).an((0, 0, .0004)), 'minute', winkel=12, fein=.05)
for kn, r, m in (('stunde', .3135, GOLD), ('minute', .3295, CHROM)): W_.dazu(kugel(.0060 if kn == 'stunde' else .0046, 16, m).an((0, -r, 0)), kn, fein=.05, winkel=50)
W_.dazu(kugel(.0068, 22, GOLD).an((0, .4275, .0125)), 'kugel', fein=.05, winkel=50)   # läuft in einer Minute einmal um
# ------------------------------------------------------------------ Ringkugel um die Erde
NE = rz(-23.4)
W_.dazu(dreh([(.2905, -.0042), (.2985, -.0042, .001), (.2985, .0042, .001), (.2905, .0042, .001), (.2905, -.0042)], 176, MESSING, n=1).an(M_, NE), fein=.05, eng=.01, winkel=40)
W_.dazu(dreh([(.2895, -.0026), (.2995, -.0026, .0008), (.2995, .0026, .0008), (.2895, .0026, .0008), (.2895, -.0026)], 176, STAHL, n=1).an(M_, NE @ rz(90) @ rx(28)), fein=.05, eng=.01, winkel=40)
for s in (1, -1): W_.dazu(dreh([(0, .262), (.0032, .262), (.0032, .286, .001), (.0072, .288, .0016), (.0072, .3035, .0016), (.0030, .3075), (0, .308)], 24, MESSING, n=2).an(M_, NE @ (np.eye(3) if s > 0 else rx(180))), fein=.05)
W_.dazu(kugel(.262, 48, WAND).an(M_), ebene='schatten', fein=.2)
# ------------------------------------------------------------------ Räderwerk hinter dem Ring
def achse(r, h, m=STAHL): return dreh([(0, -.004), (r, -.004, r * .2), (r, h, r * .35), (r * .55, h + r * .45, r * .3), (0, h + r * .5)], 24, m, n=2).an(R=F)
def stein(r): return dreh([(r * .5, -.0006), (r * 1.55, -.0006, .0005), (r * 1.55, .0016, .0008), (r * 1.05, .0016, .0004), (r * 1.0, .0008)], 28, GOLD, n=2).an(R=F) + dreh([(0, .0002), (r, .0002), (r, .0012, r * .4), (0, .0016)], 24, RUBIN, n=2).an(R=F)   # Rubinlager in Goldfassung
W_.dazu(platte(zahnkranz(Z1, Z1 * MO / 2 + MO, 2.2 * MO, .34, .60, 0), [kreis(.405, 144)], .011, .0009, MESSING, 1).buerste(turned).an((0, 0, -.0055)), 'kranz', fein=.06, eng=.008, winkel=28)
W_.dazu(zahnrad(24, MO, .013, STAHL, .007, 0).an((0, 0, -.0065)), 'ritzel', fein=.05, winkel=28); W_.dazu(dreh([(.006, .004), (.030, .0065, .002), (.030, .0095, .002), (.022, .0095, .001), (.006, .0085)], 48, STAHL, n=2).an(R=F), 'ritzel', fein=.05); W_.dazu(achse(.0070, .017), 'ritzel', fein=.05)
W_.dazu(zahnrad(64, .0045, .009, MESSING, .008, 5, .012, .015, .026).an((0, 0, -.0045)), 'rad_b', fein=.04, eng=.008, winkel=28); W_.dazu(dreh([(.008, .003), (.020, .0045, .0015), (.020, .009, .002), (.008, .0095)], 40, STAHL, n=2).an(R=F), 'rad_b', fein=.05)
W_.dazu(zahnrad(28, .0045, .010, STAHL, .006, 4, .008, .009, .016).an((0, 0, -.005)), 'rad_c', fein=.05, winkel=28); W_.dazu(achse(.0056, .014, GOLD), 'rad_c', fein=.05)
W_.dazu(zahnrad(30, MO, .011, STAHL, .007, 5, .009, .011, .018).an((0, 0, -.0055)), 'rad_g', fein=.05, winkel=28); W_.dazu(achse(.0062, .013, GOLD), 'rad_g', fein=.05)
# Unruh: Goldreif mit Gewichtsschrauben, drei Arme, Spiralfeder aus blauem Stahl
RU = .088; W_.dazu(dreh([(RU - .0085, -.0040), (RU, -.0040, .0012), (RU, .0040, .0012), (RU - .0085, .0040, .0012), (RU - .0085, -.0040)], 120, GOLD, n=2).an(R=F), 'unruh', fein=.04, winkel=35)
W_.dazu(platte(np.vstack([kreis(.0125, 10, von=120 * i - 32 + 0, bis=120 * i + 32) if False else np.array([rz(120 * i) @ np.array(q + (0,)) for q in ((.0105, -.0068), (.024, -.0038), (RU - .006, -.0034), (RU - .006, .0034), (.024, .0038), (.0105, .0068))])[:, :2] for i in range(3)]), [kreis(.004, 16)], .0040, .0008, GOLD, 1).an((0, 0, -.002)), 'unruh', fein=.05, winkel=28)
for i in range(12): W_.dazu(dreh([(0, 0), (.0021, 0), (.0021, .0024), (.0038, .0026, .0006), (.0038, .0066, .0008), (0, .0068)], 14, GOLD if i % 2 else STAHL, n=1).an(P(RU - .0006, 30 * i + 15), zu(P(1, 30 * i + 15))), 'unruh', fein=.05)
sp = np.array([P(.010 + .040 * u, 360 * 6.2 * u) for u in np.linspace(0, 1, 260)]) + [0, 0, .0075]; W_.dazu(rohr(sp, .00062, 5, BLAU), 'unruh', fein=.05, winkel=85); W_.dazu(dreh([(0, .002), (.0085, .002, .001), (.0085, .0105, .001), (.0035, .0112), (0, .0115)], 28, STAHL, n=2).an(R=F), 'unruh', fein=.05)
# Brücken: geschwungene Stahlplatten, die die Achsen tragen, vorn mit Rubinlagern
def bruecke(pts, br, z, dicke=.0085, m=STAHL):
    c = kurve(np.array([(p[0], p[1], 0) for p in pts]), 8); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; nn = np.stack([-T[:, 1], T[:, 0], 0 * T[:, 0]], 1); b = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(br)), br)[:, None]
    def bogen(p, r, a): w = np.linspace(-90, 90, 9)[1:-1]; return np.array([p + r * (a * math.cos(math.radians(x)) + np.array([a[1], -a[0], 0]) * -math.sin(math.radians(x)) * 1) for x in w])
    u = np.vstack([(c - nn * b), bogen(c[-1], b[-1, 0], T[-1]), (c + nn * b)[::-1], bogen(c[0], b[0, 0], -T[0])]); return platte(u[:, :2], (), dicke, .0014, m, 2).an(M_ + [0, 0, z])
b1 = bruecke([P(.392, -168), P(.470, -158), A, C, C + [.066, -.004, 0]], [.017, .013, .0165, .014, .010], -.0885); b2 = bruecke([P(.392, -20), P(.470, -26), U, P(.470, -58), P(.392, -66)], [.015, .0115, .0150, .0115, .015], -.0415)
b3 = bruecke([P(.392, 50), P(.475, 44), G, P(.475, 21), P(.392, 15)], [.014, .0105, .0145, .0105, .014], -.0505)
for b in (b1, b2, b3): W_.dazu(b.buerste((.8, .6, 0)), fein=.05, eng=.006, winkel=28)
for p, z in ((A, -.080), (C, -.080), (U, -.033), (G, -.042)): W_.dazu(stein(.0062).an(M_ + p + [0, 0, z]), fein=.05)
for p, z in ((P(.392, -168), -.080), (C + [.066, -.004, 0], -.080), (P(.392, -20), -.033), (P(.392, -66), -.033), (P(.392, 50), -.042), (P(.392, 15), -.042)): W_.dazu(schlitzschraube(.0068, .4, BLAU, rng.uniform(0, 180)).an(M_ + p + [0, 0, z]), fein=.05)
W_.dazu(dreh([(.380, -.090), (.404, -.090, .002), (.404, -.074, .002), (.380, -.074, .002), (.380, -.090)], 128, METALL, n=1).an(M_, F), fein=.06, winkel=35)   # Tragring ganz hinten
for w in (-168, -100, 80, 140, 15, 50, -20, -66): W_.dazu(dreh([(0, -.080), (.0052, -.080), (.0052, -.012), (0, -.012)], 16, MESSING).an(M_ + P(.392, w), F), fein=.05)
# ------------------------------------------------------------------ riesige Räder im Dunkeln dahinter
W_.dazu(zahnrad(72, .0235, .055, METALL, .05, 6, .10, .11, .17, 0, n=0, rund_=.05).an((0, 0, -.03)), 'gross_a', ebene='hinten', fein=.30, eng=.08, winkel=30)
W_.dazu(zahnrad(56, .0235, .050, METALL, .05, 5, .09, .10, .15, 0, n=0, rund_=.05).an((0, 0, -.03)), 'gross_b', ebene='hinten', fein=.30, eng=.08, winkel=30)
W_.stellungen = [{k: rz(x) for k, x in zip(('kranz', 'stunde', 'minute', 'kugel', 'ritzel', 'rad_b', 'rad_c', 'rad_g', 'unruh', 'gross_a', 'gross_b'), rng.uniform(0, 360, 11))} if i else {} for i in range(6)]
W_.mehr['raeder'] = [dict(k='kranz', u=1, w=0), dict(k='ritzel', u=-Z1 / 24, w=wA), dict(k='rad_b', u=-Z1 / 24, w=wB), dict(k='rad_c', u=Z1 / 24 * 64 / 28, w=wC), dict(k='rad_g', u=-Z1 / 30, w=wG)]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 100000)), weit=.12, M=192).packe(sys.argv[1])
