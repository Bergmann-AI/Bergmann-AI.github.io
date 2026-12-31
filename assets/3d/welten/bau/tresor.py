"""Vertrauen „Worauf Sie sich verlassen können“: eine runde Tresortür. Der Schlüssel dreht, das Handrad läuft, 24 Riegel ziehen sich zurück,
die Tür schwingt auf, aus dem Raum mit den Schließfächern fällt warmes Licht. Riegel und Lenker bewegt der Shader (welten-katalog.js, tresor)."""
from welt import *
from brief import brief
Y = .54; M_ = np.array([0, Y, 0]); HX, HZ = .535, .050                       # Mitte der Tür, Achse des Scharniers
W_ = Welt('tresor', [
    dict(o=(-1.55, 1.95, 1.95), z=(0, .5, .1), b=1.1, h=1.0, w=84, g=0),       # Führungslicht vorn links oben
    dict(o=(.05, .62, -.95), z=(-.08, .52, .6), b=.95, h=.75, w=17, g=1),      # warmes Licht aus dem Tresorraum
    dict(o=(-.10, 1.28, -.75), z=(.15, .55, -1.6), b=1.4, h=.30, w=34, g=1),   # Deckenleuchte vor den Schließfächern
    dict(o=(1.55, 1.75, -.10), z=(.1, .55, .1), b=.40, h=1.1, w=46, g=2),      # kühle Kante von rechts oben
    dict(o=(.95, .75, 3.0), z=(0, .5, 0), b=1.9, h=1.7, w=10.5, g=3),            # Aufheller vorn, den spiegeln die gedrehten Flächen
    dict(o=(-.1, 2.5, .5), z=(0, .5, .1), b=1.5, h=.5, w=12, g=3)],
    farben=[(1, .97, .93), (1, .70, .38), (.58, .76, 1), (.94, .96, 1)], himmel=(.009, .011, .017), boden=0., rueckton=(1, .93, .84))
rng = np.random.default_rng(7); P = lambda r, w, z=0.: np.array([r * math.cos(math.radians(w)), r * math.sin(math.radians(w)), z]); F = rx(90)
N = 24; RR, LL = .232, .060                                                    # Riegel, Radius der Bolzen am Drehring, Länge der Lenker
D = np.array([-HX, 0, -HZ])
W_.knoten('tuer', M_ + [HX, 0, HZ]); W_.knoten('mitte', D, 'tuer'); W_.knoten('riegel', D, 'tuer'); W_.knoten('lenker', D, 'tuer'); W_.knoten('drehring', D, 'tuer'); W_.knoten('rad', D, 'tuer'); W_.knoten('schluessel', D, 'tuer')
# ------------------------------------------------------------------ Rahmen: schwerer Stahlring mit Stufen, Schrauben ringsum
W_.dazu(dreh([(.374, -.250), (.374, -.158, .002), (.386, -.156, .002), (.386, -.100, .002), (.399, -.098, .002), (.399, -.045, .002), (.413, -.043, .002), (.413, -.004, .004), (.420, .002, .003), (.489, .002, .005), (.500, -.010, .004), (.500, -.060)][::-1], 144, STAHL, n=1).an(M_, F), fein=.06, eng=.006, winkel=35)
W_.dazu(dreh([(.4545, .0024), (.4605, .0024)][::-1], 144, SCHWARZ).an(M_, F), fein=.05)   # feine Nut im Rahmen
for i in range(24): W_.dazu(inbus(.0105, .85, METALL, 16, 1).an(M_ + P(.4775, 360 / 24 * (i + .5), .002)), fein=.05, winkel=50)
for i in range(N): w = 360 / N * i; W_.dazu(dreh([(.0215, 0), (.0215, .0022), (.0170, .0022), (.0170, -.0010)], 14, MESSING).an(M_ + P(.4118, w, -.026), zu(-P(1, w))), fein=.05); W_.dazu(dreh([(.0172, -.001), (0, -.001)], 12, SCHWARZ).an(M_ + P(.4124, w, -.026), zu(-P(1, w))), fein=.05)
# ------------------------------------------------------------------ Tür: Flansch, Stufen, offener Kanal mit den Riegeln
def tuer(netz, kn='mitte', **k): W_.dazu(netz, kn, **k)
tuer(dreh([(.3560, -.088), (.3560, .0060, .002), (.3620, .0125, .003), (.4020, .0125, .003), (.4080, .0060, .003), (.4080, -.0400, .002), (.3940, -.0420, .002), (.3940, -.0960, .002), (.3810, -.0980, .002), (.3810, -.1540, .004), (.3700, -.1600)][::-1], 144, STAHL, n=1).an(R=F), fein=.06, eng=.006, winkel=35); tuer(dreh([(0, -.1690), (.0420, -.1690, .003), (.0460, -.1500, .002), (.1900, -.1500), (.1900, -.1545, .0015), (.2010, -.1545, .0015), (.2010, -.1500), (.2960, -.1500, .003), (.3030, -.1600, .003), (.3700, -.1600)], 96, STAHL, n=1).an(R=F), fein=.030, eng=.012, winkel=30)   # Rückseite: weit offen oder gedreht sieht man sie
for i in range(12): tuer(inbus(.0095, .8, METALL, 14, 1).an(P(.3365, 30 * i + 15, -.1600), ry(180)), fein=.05, winkel=50); tuer(platte(rechteck(.0200, .0860, .0040, 2), (), .0080, .0020, STAHL, 1, hinten=False).an((0, 0, 0), ry(180)).an(P(.2480, 30 * i, -.1500), rz(30 * i)), fein=.030, winkel=40)
tuer(dreh([(.3560, -.0880), (.2030, -.0880)], 144, METALL).an(R=F).wert(.4), fein=.035, eng=.007)                                          # Boden des Kanals, mit Perlschliff (x = .4, welt-material.js)
tuer(dreh([(.3340, -.0880), (.3340, -.0060, .002), (.3180, -.0060, .002), (.3180, -.0880)], 144, MESSING, n=2).an(R=F), fein=.04, eng=.006, winkel=32)   # Führungsring, durch ihn laufen die Riegel
for i in range(N):
    w = 360 / N * i; tuer(platte(rechteck(.0230, .0420, .0040, 2), (), .0060, .0014, MESSING, 1, hinten=False).an((0, 0, -.003)).an(P(.3260, w, -.0030), rz(w)), fein=.05); tuer(dreh([(.0036, 0), (.0031, .0022), (0, .0028)], 8, STAHL).an(R=F).an(P(.3260, w, -.0002) + rz(w) @ np.array([0, .0148, 0])), fein=.05, winkel=40); tuer(dreh([(.0036, 0), (.0031, .0022), (0, .0028)], 8, STAHL).an(R=F).an(P(.3260, w, -.0002) - rz(w) @ np.array([0, .0148, 0])), fein=.05, winkel=40)
    tuer(inbus(.0080, .75, METALL, 14, 1).an(P(.3820, w + 7.5, .0125)), fein=.05, winkel=50)
tuer(sum(dreh([(0, .0145), (.0046, .0145), (.0046, .0160, .0006), (0, .0160)], 14, MESSING).an(P(.3820, 360 / N * i), F) for i in range(N)), fein=.05)
# Riegel: Edelstahlrollen mit Fase, innen ein Gabelkopf mit Bolzen
R_ = [(0, .292), (.0100, .292, .001), (.0100, .308, .001), (.0145, .310, .0012), (.0145, .4210, .0010), (.0110, .4275, .0010), (0, .4280)]
for i in range(N): w = 360 / N * i; W_.dazu(dreh(R_, 18, CHROM, n=1).an((0, 0, -.026), zu(P(1, w))), 'riegel', fein=.07, winkel=50); W_.dazu(dreh([(0, -.040), (.0056, -.040), (.0056, -.0120, .001), (0, -.0112)], 14, MESSING, n=2).an(P(RR + LL, w), F), 'riegel', fein=.05)
# Lenker: kurze Stahlstäbe zwischen Drehring und Riegel (in der Ruhelage auf einer Linie mit dem Riegel)
u = np.array(rund([(RR - .0098, -.0080), (RR + .0085, -.0080), (RR + .018, -.0044), (RR + LL - .018, -.0044), (RR + LL - .0085, -.0080), (RR + LL + .0098, -.0080), (RR + LL + .0098, .0080), (RR + LL - .0085, .0080), (RR + LL - .018, .0044), (RR + .018, .0044), (RR + .0085, .0080), (RR - .0098, .0080)], .0055, 2, True)); l_ = platte(u, (), .0062, .0012, STAHL, 1, hinten=False).an((0, 0, -.0150))
for i in range(N): W_.dazu(l_.an(R=rz(360 / N * i)), 'lenker', fein=.05, winkel=50)
# Drehring aus Messing mit Zähnen außen und Bohrungen, ein Bolzen je Lenker
W_.dazu(platte(zahnkranz(96, .2475, .0062, .36, .62, -1), [kreis(.2060, 96)] + [kreis(.0056, 9, P(.2175, 360 / 24 * (i + .5))[:2]) for i in range(24)], .0180, .0012, MESSING, 1).buerste(turned).an((0, 0, -.0360)), 'drehring', fein=.05, eng=.007, winkel=28)
for i in range(N): W_.dazu(dreh([(0, -.018), (.0056, -.018), (.0056, -.0070, .001), (.0030, -.0062), (0, -.0062)], 14, STAHL, n=2).an(P(RR, 360 / N * i), F), 'drehring', fein=.05)
# Mittelplatte: gedrehter Stahl mit Stufe, polierter Fase und Nieten
tuer(dreh([(.2040, -.088), (.2040, .0100, .002), (.1965, .0170, .003), (.1500, .0170, .002), (.1470, .0205, .001), (.0560, .0205)], 144, STAHL, n=2).an(R=F), fein=.04, eng=.006, winkel=30)
tuer(dreh([(.1940, .0172), (.1522, .0172)], 144, STAHL).an(R=F).wert(.4), fein=.04, eng=.006)   # polierter Ring mit Perlschliff
for i in range(16): tuer(dreh([(.0062, .0165), (.0062, .0195, .0022), (0, .0205)], 16, MESSING, n=3).an(P(.1735, 360 / 16 * (i + .5)), F), fein=.05, winkel=60)
tuer(dreh([(.0560, .0200), (.0560, .0420, .003), (.0440, .0480, .003), (.0440, .0700)], 64, METALL, n=2).an(R=F), fein=.04, winkel=32); tuer(dreh([(.0600, .0200), (.0600, .0260, .0016), (.0550, .0275, .001)], 64, GOLD, n=2).an(R=F), fein=.05, winkel=32)
# ------------------------------------------------------------------ Handrad mit acht Griffen, wie am Steuer eines Schiffs
ZR = .100; RRad = .150
W_.dazu(ring(RRad, .0100, 128, 14, CHROM).an((0, 0, ZR), F), 'rad', fein=.05, winkel=60)
sp = [(0, .036), (.0100, .036), (.0100, .046, .002), (.0062, .053, .003), (.0068, .088, .02), (.0090, .118, .003), (.0118, .124, .002), (.0118, .133, .002), (.0086, .137), (.0086, .163), (.0118, .167, .002), (.0118, .176, .002), (.0070, .181, .002), (.0086, .196, .01), (.0098, .210, .006), (.0082, .2215, .004), (0, .2235)]
for i in range(8): w = 45 * i + 22.5; W_.dazu(dreh(sp, 16, CHROM, n=1).an((0, 0, ZR), zu(P(1, w))), 'rad', fein=.05, winkel=55); W_.dazu(sum(dreh([(.0119, a), (.0128, a, .0004), (.0128, a + .0034), (.0119, a + .0034)], 16, GOLD, n=1).an((0, 0, ZR), zu(P(1, w))) for a in (.1268, .1698)), 'rad', fein=.05)
W_.dazu(dreh([(.0360, .0600), (.0440, .0620, .002), (.0440, .1040, .004), (.0380, .1130, .003), (.0300, .1165, .002), (.0290, .1195, .001), (.0125, .1195, .0008), (.0120, .1120)], 64, STAHL, n=3).an(R=F), 'rad', fein=.04, winkel=32); W_.dazu(dreh([(.0441, .0700), (.0462, .0700, .0008), (.0462, .0760, .0008), (.0441, .0760)], 64, GOLD, n=2).an(R=F), 'rad', fein=.05); W_.dazu(dreh([(0, .1125), (.0124, .1125)][::-1], 24, SCHWARZ).an(R=F), 'rad', fein=.05)
# Schlüssel aus Gold in der Nabe: Reide mit drei Öffnungen, Bund, Halm
k_ = dreh([(0, .100), (.0052, .100), (.0052, .1300), (.0088, .1310, .0008), (.0088, .1345, .0008), (.0060, .1360, .001), (.0060, .1480), (.0092, .1490, .0008), (.0092, .1530, .0008), (.0050, .1550), (0, .1560)], 22, GOLD, n=2).an(R=F)
c = kreis(.0165, 26, (0, .0355), -55, 235); r_ = np.vstack([c, [(-.0060, .0130), (-.0050, 0), (.0050, 0), (.0060, .0130)]]); r_ = r_[::1]
k_ = k_ + platte(r_, [kreis(.0088, 18, (0, .0375))], .0056, .0014, GOLD, 2).an((0, 0, -.0028)).an((0, 0, .1535), rx(90)); W_.dazu(k_, 'schluessel', fein=.05, winkel=32)
# ------------------------------------------------------------------ Scharnier: Säule, zwei schwere Arme quer über die Tür
W_.dazu(dreh([(.0250, -.300), (.0250, .300)], 32, CHROM).an(M_ + [HX, 0, HZ]), fein=.12, eng=.012)
for y in (-.315, .315): W_.dazu(dreh([(0, -.022), (.0330, -.022, .004), (.0330, .022, .004), (.012, .024, .002), (.0100, .030, .003), (0, .031)] if y > 0 else [(0, -.022), (.0330, -.022, .004), (.0330, .022, .004), (0, .022)], 32, STAHL, n=2).an(M_ + [HX, y, HZ]), fein=.05, winkel=32)
for y in (-.245, 0, .245): W_.dazu(dreh([(.0250, -.036), (.0420, -.036, .004), (.0420, .036, .004), (.0250, .036)], 44, STAHL, n=2).an(M_ + [HX, y, HZ]), fein=.05, eng=.008, winkel=32); W_.dazu(platte(rechteck(.062, .066, .010, 4), (), .066, .0030, STAHL, 2, hinten=False).buerste((0, 1, 0)).an(M_ + [HX, y, -.028]), fein=.05, eng=.008, winkel=30)
W_.dazu(platte(rechteck(.1080, .7600, .0220, 5), (), .0190, .0032, METALL, 2, hinten=False, m_fase=CHROM).buerste((0, 1, 0)).an(M_ + [HX + .0060, 0, -.0420]), fein=.05, eng=.010, winkel=30)   # Grundplatte, in der Wand verankert
for y in (-.350, -.1225, .1225, .350):
    for x in ((-.034, .034) if abs(y) < .3 else (0,)): W_.dazu(inbus(.0112, .8, STAHL, 16, 2).an(M_ + [HX + .0060 + x, y, -.0230]), fein=.05, winkel=45)
for s in (1, -1):
    y = .1225 * s; tuer(dreh([(.0250, -.054), (.0405, -.054, .004), (.0405, .054, .004), (.0250, .054)], 44, METALL, n=2).an((HX, y, HZ)), fein=.05, eng=.008, winkel=32)
    a = np.array(rund([(HX, y - .046, .02), (HX, y + .046, .02), (.3950, y + .040 - .004 * s, .06), (.2620, y + .021 - .022 * s, .020), (.2620, y - .021 - .022 * s, .020), (.3950, y - .040 - .004 * s, .06)], 0, 5, True)); tuer(platte(a, (), .0300, .0040, STAHL, 2).buerste((1, 0, 0)).an((0, 0, .0215)), fein=.05, eng=.006, winkel=30)
    for x, d in ((.3000, 0), (.3700, .017), (.3700, -.017), (.4400, .022), (.4400, -.022)): tuer(inbus(.0098, .8, METALL, 24, 2).an((x, y + d - .010 * s * (x < .4), .0515)), fein=.05, winkel=40)
    for r in (-.030, .030): tuer(dreh([(.0405, r - .004), (.0425, r - .004, .0008), (.0425, r + .004), (.0405, r + .004)], 36, MESSING).an((HX, y, HZ)), fein=.05)
# ------------------------------------------------------------------ Wand aus Beton mit Stahlplatten, dahinter der Raum mit den Schließfächern
B = 2.6; w = np.arange(120) * 2 * math.pi / 120; netz_ = np.vstack([np.stack([r * np.cos(w + j * math.pi / 120), Y + r * np.sin(w + j * math.pi / 120)], 1) for j, r in enumerate((.498, .506, .517, .531, .549, .572, .602, .642))] + [q[np.hypot(q[:, 0], q[:, 1] - Y) > .70] for q in [np.stack(np.meshgrid(np.arange(-2.5, 2.51, .16), np.arange(.08, 2.6, .16)), -1).reshape(-1, 2)]]); netz_ = netz_[netz_[:, 1] > .015]   # feine Ringe um den Rahmen: Sein Schatten auf der Wand ist rund und weich
W_.dazu(platte(rechteck(2 * B, 2.6, 0, 0, (0, 1.3)), [kreis(.492, 120, (0, Y))], .22, 0, BETON, 1, hinten=False, raster=netz_).an((0, 0, -.262)), ebene='hinten', fein=.40, eng=.03)
for x in (-1.62, -.88, .88, 1.62): W_.dazu(kasten(.012, 2.6, .004, 0, BETON, 0, 1).an((x, 1.3, -.041)), ebene='hinten', fein=.4)
W_.dazu(sum(dreh([(.013, 0), (.010, .008), (0, .010)], 8, BETON).an((x + d, .10 + .24 * i, -.041), F) for x in (-1.62, -.88, .88, 1.62) for d in (-.035, .035) for i in range(9)), ebene='hinten', fein=.1, winkel=60)
bx, by = .200, .135; fach = platte(rechteck(bx - .010, by - .010, 0, 0), (), .016, .005, MESSING, 1, hinten=False).buerste((1, 0, 0)); kn_ = dreh([(.011, .002), (0, .007)], 8, GOLD).an(R=F)
for i in range(-6, 9):
    for j in range(9): o = np.array([.05 + bx * i, .10 + by * j, -1.70 - .012 * rng.random()]); W_.dazu(fach.an(o), ebene='hinten', fein=.3, eng=.06, winkel=20); W_.dazu(kn_.an(o + [.045, 0, .014]), ebene='hinten', fein=.2, winkel=60)
W_.dazu(platte(rechteck(3.4, 1.7, 0, 0, (.2, .85)), (), .01, 0, SCHWARZ, 1, hinten=False).an((0, 0, -1.725)), ebene='hinten', fein=.4); W_.dazu(kasten(2.8, .030, .05, .004, LEUCHTE, 0, 1).an((.15, 1.36, -1.60)), ebene='hinten', fein=.4, schatten=False)   # Lichtleiste über den Fächern
# Boden
W_.dazu(platte(rechteck(5.2, 2.6, 0, 0), (), .001, 0, BODEN, 1, hinten=False).an((0, -.001, 1.06), rx(-90)), ebene='hinten', fein=.40, eng=.05)
W_.dazu(platte(rechteck(3.4, 1.5, 0, 0), (), .001, 0, GUMMI, 1, hinten=False).an((0, 0, -.99), rx(-90)), ebene='hinten', fein=.40, eng=.06)
# der freigegebene Brief: liegt beim Backen frei vor der Tür, Ort und Größe setzt welten-katalog.js
W_.knoten('brief', (0, .60, 1.5)); W_.dazu(brief, 'brief', fein=.05, eng=.012, winkel=40, schatten=False)
ZUG = math.radians(13)   # offene Tür: Der Drehring steht 13° weiter, die Riegel sind eingefahren (dieselbe Rechnung wie im Shader, welten-katalog.js)
def zug_(teil):
    def f(v, n):
        w = np.round(np.arctan2(v[:, 1], v[:, 0]) / (2 * math.pi / N)) * (2 * math.pi / N); e = np.stack([np.cos(w), np.sin(w)], 1); q = np.stack([-e[:, 1], e[:, 0]], 1); s_ = RR * math.cos(ZUG) + math.sqrt(LL ** 2 - (RR * math.sin(ZUG)) ** 2); v, n = v.copy(), n.copy()
        if teil == 'riegel': v[:, :2] += e * (s_ - RR - LL); return v, n
        a = RR * np.stack([np.cos(w + ZUG), np.sin(w + ZUG)], 1); d = (s_ * e - a) / LL; dq = np.stack([-d[:, 1], d[:, 0]], 1); u, k = (v[:, :2] * e).sum(1) - RR, (v[:, :2] * q).sum(1); v[:, :2] = a + d * u[:, None] + dq * k[:, None]; u, k = (n[:, :2] * e).sum(1), (n[:, :2] * q).sum(1); n[:, :2] = d * u[:, None] + dq * k[:, None]; return v, n
    return f
W_.stellungen = [dict(tuer=ry(a), rad=rz(b), drehring=rz(13), schluessel=rz(90), formt=dict(riegel=zug_('riegel'), lenker=zug_('lenker'))) for a, b in ((34, 0), (22, 14), (28, 31), (40, 20), (47, 8), (56, 37))]
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 112000)), weit=.14, M=192).feld(ohne=('brief',)).packe(sys.argv[1])
