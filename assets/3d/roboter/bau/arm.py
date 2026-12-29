"""Arm und Hand (rechts). Ergebnis: zwischen/arm.pkl"""
from werkzeug import *
# ================================================================== ARM (rechts), in Knochen-Koordinaten: y entlang, z = Beugeseite, x = nach außen
SCHULTER = P('r-shoulder'); ELLB = P('r-elbow'); HAND = P('r-hand')
def rahmen(a, b, z):
    y = nrm(np.asarray(b) - a); z = nrm(z - y * np.dot(z, y)); x = np.cross(y, z); return np.stack([x, y, z], 1)   # Spalten = Achsen
beuge = nrm(np.cross(np.cross(ELLB - SCHULTER, HAND - ELLB), ELLB - SCHULTER))   # Richtung, in die der Unterarm beugt
R_OA = rahmen(SCHULTER, ELLB, beuge); L_OA = np.linalg.norm(ELLB - SCHULTER)
R_UA = rahmen(ELLB, HAND, beuge); L_UA = np.linalg.norm(HAND - ELLB); hw = L_UA
def huelle_schraeg(form, y0, y1, seg=80, n=46, rr=.0034, m=WEISS, dick=.0050):
    """Armschale mit schrägem Anfang: form = weiche Stützstellen (y, a, b, cz, e), y0(Winkel) Anfang, y1 Ende; Kanten rund, nach innen umgeschlagen"""
    ys = [s[0] for s in form]; z = []; rund = [(rr * (1 - math.sin(t)), rr * (1 - math.cos(t))) for t in np.radians([0, 22, 45, 68, 90])]
    for i in range(seg):
        w = 2 * math.pi * i / seg; c, s = math.cos(w), math.sin(w); u = y0(w)
        rows = [(u + .010, dick), (u + .0008, dick - .0006)] + [(u + y, i_) for i_, y in rund] + [(y, 0.) for y in np.linspace(u + rr * 1.8, y1 - rr * 1.8, n)] + [(y1 - y, i_) for i_, y in rund[::-1]] + [(y1 - .0008, dick), (y1 - .012, dick + .0012)]
        for y, i_ in rows: f = form[int(np.clip(np.searchsorted(ys, y), 0, len(ys) - 1))]; z.append(((f[1] - i_) * math.copysign(abs(c) ** (2 / f[4]), c), y, f[3] + (f[2] - i_) * math.copysign(abs(s) ** (2 / f[4]), s)))
    g = gitternetz(np.array(z).reshape(seg, len(rows), 3), m, True); g.f = [f[::-1] for f in g.f]; return g   # außen ist vorn
def kugel_(R, rillen, seg=64, m=METALL, pol=0., n=34):
    """gedrehte Kugel, Achse y, Pol oben: rillen = [(Winkel von, bis in Grad, Tiefe, Material)]; pol = Radius der flachen Kappe"""
    w0 = math.degrees(math.asin(pol / R)) if pol else 0; z = [(w, 0., m) for w in np.linspace(w0, 178, n) if not any(a - 1.6 < w < b + 1.6 for a, b, *_ in rillen)]
    for a, b, t, mm in rillen: z += [(a - .7, 0., m), (a - .1, .0004, m), (a + .1, t, mm), (b - .1, t, mm), (b + .1, .0004, m), (b + .7, 0., m)]
    z.sort(key=lambda q: q[0]); p = [((R - t) * math.sin(math.radians(w)), (R - t) * math.cos(math.radians(w)), mm) for w, t, mm in z]
    if pol: p = [(0, p[0][1], m)] + p
    # von unten nach oben, das Material gehört zum Abschnitt davor
    q = p[::-1]; return dreh([(max(r, 1e-6) if i in (0, len(q) - 1) else r, h, q[max(0, i - 1)][2] if q[max(0, i - 1)][2] == q[i][2] else m) for i, (r, h, mm) in enumerate(q)], seg, m, 1, False)
def kranz(n, r, bau, w0=0.):   # n gleiche Teile im Kreis um y
    t = [];
    for i in range(n): w = w0 + 2 * math.pi * i / n; t.append(bau.tr(None, (r * math.cos(w), 0, r * math.sin(w))))
    return summe(t)
quer = np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]], float).T   # legt die Achse y eines Drehteils auf x

# ---------- Schulter: Kugelgelenk aus dunklem Metall mit eingedrehten Ringen, vorn die Nabe mit Schrauben
RK = .0655; KA = nrm((.26, .02, .96))   # die Nabe schaut nach vorn, etwas nach außen
sk = kugel_(RK, [(31.5, 34.0, .0016, SCHWARZ), (56.5, 59.5, .0018, STAHL), (88, 97, .0016, SCHWARZ), (118, 121, .0016, SCHWARZ)], 84, METALL, .0170, 40)
hy = math.sqrt(RK ** 2 - .0170 ** 2)
nabe = dreh([(.0178, hy - .004), (.0178, hy + .0012), (.0171, hy + .0020), (.0142, hy + .0020), (.0136, hy + .0010, GLANZ), (.0112, hy + .0010, GLANZ), (.0106, hy + .0022, METALL), (.0062, hy + .0028, METALL), (.0056, hy + .0012, GLANZ), (0, hy + .0012, GLANZ)], 56, STAHL, 1, False)
sb = [an(inbus(.0030, .0012), np.array([math.sin(math.radians(24.5)) * math.cos(w), math.cos(math.radians(24.5)), math.sin(math.radians(24.5)) * math.sin(w)]) * RK, [math.sin(math.radians(24.5)) * math.cos(w), math.cos(math.radians(24.5)), math.sin(math.radians(24.5)) * math.sin(w)]) for w in np.linspace(0, 2 * math.pi, 8, False)]
dazu('schulter', 'oberarm', an(summe([sk, nabe] + sb), (0, 0, 0), KA), 28)
# ---------- Oberarm: weiße Schale, außen bis über die Kugel gezogen, innen dunkler Kragen; Gabel zum Ellbogen
OST = weich([(.015, .0640, .0640, 0, 2.05), (.045, .0608, .0612, 0, 2.05), (.080, .0555, .0565, .0008, 2.08), (.120, .0492, .0505, .0014, 2.12), (.165, .0420, .0434, .0012, 2.15), (L_OA - .043, .0366, .0372, 0, 2.2)], 400)
oa = huelle_schraeg(OST, lambda w: .0600 - .0370 * float(sst(-.35, 1, math.cos(w))), L_OA - .043, 72, 20, .0034, WEISS, .0046)
kragen = dreh([(.0400, .0420), (.0480, .0455), (.0525, .0490), (.0546, .0530), (.0546, .0590), (.0530, .0630), (.0490, .0680), (.0460, .0760, GUMMI)], 72, SCHWARZ)
yo = L_OA
gabel = loft([(yo - .062, .0290, .0290, 0, 2.2), (yo - .0415, .0300, .0305, 0, 2.2, METALL), (yo - .0400, .0312, .0318, 0, 2.2, METALL), (yo - .0372, .0312, .0318, 0, 2.2, METALL), (yo - .0366, .0300, .0306, 0, 2.2, STAHL), (yo - .0350, .0300, .0306, 0, 2.2, STAHL), (yo - .0344, .0310, .0314, 0, 2.2), (yo - .0318, .0306, .0310, 0, 2.3), (yo - .0300, .0262, .0284, 0, 2.5), (yo - .014, .0215, .0272, 0, 2.8), (yo, .0205, .0250, 0, 2.8)], 48, SCHWARZ)
of = treffer(oa); st = []
for w, y in ((.30, .062), (.30, .190), (2.60, .084), (2.60, .188), (1.45, .196)):   # kleine Schrauben
    d = np.array([math.cos(w), 0, math.sin(w)]); p, n = of(d * .2 + [0, y, 0], -d); st.append(an(schraube(.0023), p, n))
dazu('oberarm', 'oberarm', oa, 60); dazu('oberarm_technik', 'oberarm', summe([kragen, gabel] + st), 36)

# ---------- Ellbogen: dreht in der Beugeebene. Trommel aus dunklem Metall, seitlich Deckel mit Nabe und Schrauben, dahinter die weiße Kappe
RT, BT = .0325, .0305
deck = dreh([(RT * .955, BT * .40, METALL), (RT * .955, BT * .52, SCHWARZ), (RT, BT * .56), (RT, BT - .0026), (RT - .0020, BT - .0006), (.0292, BT), (.0288, BT - .0012, SCHWARZ), (.0276, BT - .0012, STAHL), (.0272, BT + .0004), (.0154, BT + .0004), (.0150, BT - .0022, GLANZ), (.0136, BT - .0022, GLANZ), (.0132, BT + .0014, STAHL), (.0124, BT + .0022, STAHL), (.0082, BT + .0022, STAHL), (.0078, BT + .0006, GLANZ), (.0056, BT + .0006, GLANZ), (.0052, BT + .0026), (.0030, BT + .0030), (0, BT + .0030)], 72, METALL, 1, False) + kranz(6, .0213, inbus(.0030, .0014).tr(None, (0, BT + .0004, 0)), .3)
trommel = dreh([(RT * .955, -BT * .40), (RT * .955, -.0030), (RT * .985, -.0026), (RT * .985, .0026), (RT * .955, .0030, STAHL), (RT * .955, BT * .40)], 72, METALL, 1, False)
drum = (deck + trommel).tr(quer.T) + deck.tr(quer.T).tr(np.diag([-1., 1, 1]))
rk_ = rohrstueck(weich([(-.050, .0385, .0385, 0, 2.), (.0, .0396, .0392, 0, 2.), (.030, .0398, .0394, 0, 2.), (.0505, .0394, .0394, 0, 2.)], 60))
kap = w_oder(.010, und(zylinder((-.0238, 0, 0), (.0238, 0, 0), .0402, .004), ebene((0, .02, 0), (0, 1, 0))), und(rk_, ebene((0, .0505, 0), (0, 1, 0)), ebene((0, .012, 0), (0, -1, 0))))
offen_ = ebene((0, .0455, .0394), (0, -.955, .85))   # vorn schräg offen, dort liegt der Oberarm beim Beugen
kappe = w_und(.0022, kap, ebene((0, .0502, 0), (0, 1, 0)), lambda p: -np.minimum(kap(p) + .0046, zylinder((-.1, 0, 0), (.1, 0, 0), .0352)(p)), lambda p: offen_(p))
feld('kappe', kappe, (-.046, -.046, -.046), (.046, .054, .046), .00050, 2200, WEISS, 6., .0016)
hals_e = [loft([(.010, .0200, .0230, -.004, 2.6), (.030, .0285, .0290, 0, 2.3), (.0470, .0345, .0345, 0, 2.05), (.0490, .0362, .0362, 0, 2.), (.0515, .0362, .0362, 0, 2., STAHL), (.0535, .0350, .0350, 0, 2.)], 56, SCHWARZ)]
# ---------- Unterarm: dreht um seine Längsachse. Weiße Schale mit Schlitz, darin Sehnen und Antrieb
UST = weich([(.0525, .0394, .0394, 0, 2.), (.070, .0402, .0398, 0, 2.03), (.095, .0406, .0390, .0008, 2.08), (.150, .0360, .0335, .0010, 2.2), (hw - .066, .0302, .0256, 0, 2.3), (hw - .040, .0284, .0234, 0, 2.35)], 160)
uf_ = rohrstueck(UST); Y0, Y1 = .0525, hw - .040; SX, SY, SL, SR = .0010, .1320, .0300, .0102
schlitz = stadion(SX, SY, SL, SR, .008); zs = .0030
ua = w_und(.0034, uf_, lambda p: -uf_(p) - .0044, ebene((0, Y0, 0), (0, -1, 0)), ebene((0, Y1, 0), (0, 1, 0)))
ua = w_ohne(.0030, ua, schlitz)   # die feinen Nähte zeichnet der Shader
feld('unterarm', ua, (-.045, .050, -.044), (.045, hw - .037, .044), .00050, 3200, WEISS, 4., .0009)
kern = w_und(.002, dicker(uf_, -.0052), ebene((0, .0560, 0), (0, -1, 0)), ebene((0, hw - .044, 0), (0, 1, 0)))
kern = w_ohne(.0022, kern, stadion(SX, SY, SL + .001, SR + .0016, .0155)); kern = w_ohne(.0012, kern, *[kapsel_((SX + x, SY - SL - .012, .0148), (SX + x, SY + SL + .012, .0140), .0030) for x in (-.0070, 0, .0070)])
feld('unterarm_kern', kern, (-.040, .053, -.040), (.040, hw - .042, .040), .0009, 1500, SCHWARZ, 16., .0040)
sehnen = [rohr([(SX + x, SY - SL - .014, .0205), (SX + x, SY, .0212), (SX + x * .9, SY + SL + .014, .0180)], .0019, STAHL, 12, 0, 8) for x in (-.0070, 0, .0070)]
klemme = lambda y, z: w_ohne(.0008, quader((SX, y, z), (.0112, .0036, .0034), .0011), *[kapsel_((SX + x, y - .01, z + .0034), (SX + x, y + .01, z + .0034), .0013) for x in (-.0035, .0035)])
feld('klemmen', oder(klemme(SY - .0225, .0222), klemme(SY + .0195, .0205)), (-.014, SY - .030, .014), (.016, SY + .026, .029), .00045, 700, METALL, 14., .0012)
antrieb = dreh([(.0030, -.0135), (.0052, -.0130), (.0056, -.0125), (.0056, -.0105, METALL), (.0050, -.0100, STAHL), (.0050, -.0085, STAHL), (.0058, -.0080), (.0058, .0060), (.0054, .0066), (.0040, .0070), (.0036, .0080, STAHL), (.0036, .0110, STAHL), (.0020, .0112, STAHL)], 28, METALL, 1, True).tr(None, (SX, SY - .0020, .0232))
ring_ = lambda y, i, m=SCHWARZ: (hw - y, .0284 - i, .0234 - i, 0, 2.35, m)   # schwarzer Kragen am Handgelenk mit Stahlring
manschette = loft([ring_(.050, .0056), ring_(.0372, .0050), ring_(.0360, .0030), ring_(.0322, .0030), ring_(.0312, .0044), ring_(.0290, .0046, STAHL), ring_(.0270, .0046, STAHL), ring_(.0262, .0040), ring_(.0222, .0048), ring_(.0206, .0066), ring_(.0202, .0110)], 64, SCHWARZ)
dazu('ellbogen_technik', 'ellbogen', summe([drum] + hals_e), 30); dazu('unterarm_technik', 'unterarm', summe([antrieb, manschette] + sehnen), 34)
# ---------- Schläuche über Ellbogen und Handgelenk: gehören zu zwei Knochen zugleich (Zusatzwert = Anteil des nächsten)
BIEG = math.radians(62); E_ = np.array([0, L_OA, 0]); ye, ze = np.array([0, math.cos(BIEG), math.sin(BIEG)]), np.array([0, -math.sin(BIEG), math.cos(BIEG)])
mi = nrm(np.array([0, -math.sin(BIEG / 2), math.cos(BIEG / 2)])); sl = []
for x, r, m, g in ((-.0125, .0043, GUMMI, (10, .0052)), (.0010, .0030, GUMMI, None), (.0078, .0021, ROT, None), (.0150, .0043, GUMMI, (10, .0052))):
    el = lambda y, z: E_ + ye * y + ze * z + [x, 0, 0]; k = [(x, L_OA - .062, .0170), (x, L_OA - .046, .0245), (x, L_OA - .031, .0330), E_ + mi * (RT + r + .0062) + [x, 0, 0], el(.031, .0330), el(.046, .0265), el(.062, .0200)]
    t = rohr(k, r, m, 14 if r > .004 else 10, 0, 46, g); u = np.linspace(0, 1, 46).repeat(14 if r > .004 else 10); q = t.a.copy(); q[:, 2] = sst(.20, .80, u); t.a = q; sl.append(t)
dazu('schlauch_ellbogen', 'oberarm', summe(sl), 60)
RH = .0222; hk = kugel_(RH, [(38, 44, .0010, SCHWARZ), (86, 94, .0012, STAHL), (136, 142, .0010, SCHWARZ)], 44, METALL, 0., 22)
sn = []
for i in range(6):   # Sehnen rund um die Kugel, vom Kragen zur Handwurzel
    w = math.pi * (i + .5) / 3; c, s = math.cos(w), math.sin(w); P_ = lambda y, a, b: (a * c, hw + y, b * s)
    t = rohr([P_(-.036, .0170, .0135), P_(-.022, .0205, .0165), P_(-.004, .0262, .0238), P_(.012, .0232, .0186), P_(.026, .0165, .0120)], .0018, GUMMI if i % 3 else ROT, 10, 0, 24); u = np.linspace(0, 1, 24).repeat(10); q = t.a.copy(); q[:, 2] = sst(.25, .85, u); t.a = q; sn.append(t)
dazu('sehnen_hand', 'unterarm', summe(sn), 60)

# ================================================================== HAND (rechts): x zum Daumen, y zu den Fingern, z = Handfläche nach außen
MCP = {i: P('r-finger-%d-1' % i) for i in (2, 3, 4, 5)}
zh = nrm(np.cross(MCP[5] - MCP[2], nrm(MCP[3] - HAND))); zh = zh if zh[0] > 0 else -zh
R_H = rahmen(HAND, MCP[3], zh); sgn = -1
GRUND = {2: np.array([.0290, .0995, 0]), 3: np.array([.0060, .1025, 0]), 4: np.array([-.0165, .0985, 0]), 5: np.array([-.0375, .0895, 0])}   # Grundgelenke
FI = {2: ([.0430, .0265, .0250], .0092), 3: ([.0465, .0295, .0255], .0095), 4: ([.0425, .0275, .0250], .0090), 5: ([.0335, .0205, .0225], .0080), 1: ([.0400, .0360, .0310], .0108)}
D1 = np.array([.0235, .0300, .0040])   # Sattelgelenk des Daumens
# ---------- Handteller: weiße Schale vom Rücken bis um die Kanten, innen eine dunkle Platte mit Gummipolstern und Sensor
gx = np.array([-.060, -.0375, -.0165, .0060, .0290, .050]); gy = np.array([.0745, .0895, .0985, .1025, .0995, .0925]) - .0035; pk = np.polyfit(gx, gy, 4)
HT = np.array(weich([(0, -.0232, .0232, .0162, 0), (.25, -.0290, .0255, .0168, .0010), (.55, -.0420, .0320, .0166, .0020), (.85, -.0470, .0375, .0140, .0006), (1, -.0465, .0385, .0120, 0)], 60))
def hand_f(p):
    x, y, z = p.T; yo_ = np.polyval(pk, np.clip(x, -.058, .049)); t = np.clip((y - .0165) / (yo_ - .0165), 0, 1); xl, xr, b, cz = (np.interp(t, HT[:, 0], HT[:, k]) for k in range(1, 5)); e = 2.7 + .9 * t; a = (xr - xl) / 2
    X, Z = np.abs(x - (xl + xr) / 2) / a, np.abs(z - cz) / b; s = np.maximum(X ** e + Z ** e, 1e-12); g = np.sqrt((X ** (e - 1) / a) ** 2 + (Z ** (e - 1) / b) ** 2) * s ** (1 / e - 1); d = (s ** (1 / e) - 1) / np.maximum(g, 1e-3)
    ob = y - (yo_ - .0045 * np.clip((z - cz) / b, 0, 1) ** 1.5); un = .0165 - y; q = np.stack([d, ob, un]) + .006; return np.sqrt((np.maximum(q, 0) ** 2).sum(0)) + np.minimum(q.max(0), 0) - .006
kerben = [zylinder(GRUND[i] - [FI[i][1] * 1.13, 0, 0], GRUND[i] + [FI[i][1] * 1.13, 0, 0], FI[i][1] * 1.09) for i in (2, 3, 4, 5)]; dk = kugel(D1, .0163)
zt = lambda p: p[:, 2] - .0020   # Trennlinie zwischen Rückenschale und Innenplatte
feld('hand_schale', w_ohne(.0014, w_und(.0014, hand_f, zt), *kerben, dk), (-.052, .013, -.022), (.044, .104, .008), .00040, 1700, WEISS, 5., .0019, .0070)
feld('hand_kern', w_ohne(.0010, dicker(hand_f, -.0022), *[zylinder(GRUND[i] - [FI[i][1] * 1.13, 0, 0], GRUND[i] + [FI[i][1] * 1.13, 0, 0], FI[i][1] * 1.05) for i in (2, 3, 4, 5)], kugel(D1, .0156)), (-.052, .015, -.018), (.044, .104, .020), .00060, 1100, SCHWARZ, 20., .0050)
# Polster auf der Handfläche und an den Fingern zeichnet der Shader (scharfe Ränder in jeder Größe); hier stehen nur ihre Maße: Mitte x, y, halbe Breite, halbe Höhe, Eckradius, Drehung, Verjüngung nach unten
POLSTER = [[float(GRUND[i][0] - .0004 * (i - 3)), float(GRUND[i][1] - FI[i][1] * 1.09 - .0088), .0078 if i < 5 else .0066, .0062, .0030, 0., 0.] for i in (2, 3, 4, 5)] + [[-.0285, .0455, .0078, .0190, .0055, .20, .25]]
HM = np.array([-.0005, .0580])
feld('hand_platte', w_ohne(.0013, w_und(.0016, hand_f, lambda p: .0032 - p[:, 2]), *kerben, dk), (-.052, .013, .002), (.044, .104, .022), .00036, 2400, WEISS, 5., .0019, .0042)
hz_ = lambda x, y: float(brent_(lambda z: hand_f(np.array([[x, y, z]]))[0]))
def brent_(f, a=.03, b=0.):   # Fläche von außen suchen
    for z in np.linspace(a, b, 400):
        if f(z) < 0: return z
    return b
hm3 = np.array([HM[0], HM[1], hz_(*HM)]); hn = gradient(hand_f, hm3[None])[0]
auge_h = dreh([(.0166, -.0030), (.0148, -.0026), (.0146, .0004), (.0140, .0012), (.0128, .0014), (.0122, .0004, SCHWARZ), (.0112, .0004, SCHWARZ), (.0108, .0012, METALL), (.0090, .0016, METALL), (.0086, .0004, GLANZ), (.0074, .0008, GLANZ), (.0048, .0017, GLANZ), (0, .0021, GLANZ)], 48, STAHL, 1, False)   # Kamera in der Handfläche
ht = [an(auge_h, hm3, hn)]
for x, y in ((-.0115, .0262), (.0055, .0262), (.0232, .0560), (-.0225, .0690)): p = np.array([x, y, hz_(x, y)]); ht.append(an(schraube(.0019), p, gradient(hand_f, p[None])[0]))
def walze(r, b, seg=30):   # Gelenkwalze quer: dunkles Metall, außen Stahlbolzen
    h = [(r * .95, b * .30, SCHWARZ), (r * .95, b * .40, SCHWARZ), (r, b * .44), (r, b - r * .16), (r * .90, b - r * .03), (r * .62, b), (r * .58, b - r * .20, GLANZ), (r * .46, b - r * .20, GLANZ), (r * .42, b + r * .05, STAHL), (r * .32, b + r * .10, STAHL), (0, b + r * .10, STAHL)]
    g = dreh(h, seg, METALL, 1, False).tr(quer.T); return g + g.tr(np.diag([-1., 1, 1])) + dreh([(r * .95, -b * .30), (r * .95, b * .30)], seg, STAHL, 1, False).tr(quer.T)
for i in (2, 3, 4, 5): ht.append(walze(FI[i][1] * .98, FI[i][1] * 1.08).tr(None, GRUND[i]))
ht.append(an(kugel_(.0150, [(40, 47, .0009, SCHWARZ), (92, 99, .0009, STAHL)], 34, METALL, 0., 16), D1, nrm((.72, .62, .30))))
ht.append(hk); ht.append(loft([(.0100, .0170, .0125, 0, 2.2), (.0118, .0196, .0148, 0, 2.3), (.0150, .0200, .0152, 0, 2.3), (.0158, .0192, .0144, 0, 2.3, STAHL), (.0172, .0192, .0144, 0, 2.3, STAHL), (.0182, .0205, .0152, 0, 2.4)], 48, METALL))
dazu('hand_technik', 'hand', summe(ht), 30)
# ---------- Finger und Daumen: weiße Schale, Gummipolster innen, dazwischen Metall
def finger_f(L, a0, a1, spitze, anfang, ende, schraeg, tief=.94, zu=0.):
    n = 40; t = np.linspace(0, 1, n); ya = a0 * anfang; ye_ = L if spitze else L - a1 * ende; y = ya + (ye_ - ya) * t
    a = (a0 + (a1 - a0) * t - a0 * .050 * np.sin(np.pi * t)) * (1 - zu * np.maximum(0, 1 - t / .55) ** 2) if not spitze else a0 * (1 - .07 * t) * np.sqrt(np.maximum(1 - np.maximum(0, (t - .30) / .70) ** 2.6, 1e-4)); cz = a0 * .10 * t if spitze else 0 * t
    tb = rohrstueck(np.stack([y, a, a * tief, cz, np.full(n, 2.5)], 1)); breit = lambda p: np.interp(p[:, 1], y, a)
    s = lambda p: np.clip(p[:, 2] / (np.maximum(breit(p), .002) * tief), 0, 1) ** 1.5; r = .0017
    def f(p):
        q = [tb(p), a0 * (anfang + schraeg * s(p)) - p[:, 1]] + ([p[:, 1] - L] if spitze else [p[:, 1] - L + a1 * (ende + schraeg * s(p))]); q = np.stack(q) + r; return np.sqrt((np.maximum(q, 0) ** 2).sum(0)) + np.minimum(q.max(0), 0) - r
    return f, y, a, cz
def fingerhaut(f, y, a, cz, L, arg, spitze, seg=34, n=7, r=.0017):
    """Fingerglied als geordnetes Gitter, auf das Abstandsfeld gezogen: glatte Umrisse, ruhige Spiegelungen"""
    a0, a1, (an_, en_, schr) = a[0], a[-1], arg[:3]; tief = arg[3] if len(arg) > 3 else .94; z = []; ru = [(r * (1 - math.sin(t)), r * (1 - math.cos(t))) for t in np.radians([0, 30, 60, 90])]; AA, AB = arg_a(arg, y, L, spitze)
    for w in 2 * np.pi * (np.arange(seg) + .5) / seg:
        c, s = (math.copysign(abs(v) ** .8, v) for v in (math.cos(w), math.sin(w))); ys = lambda q: AA * (an_ + schr * max(0., q * s) ** 1.5); ye = lambda q: L - AB * (en_ + schr * max(0., q * s) ** 1.5); rows = [(q, ys(q)) for q in (.45, .74)]
        rows += [(1 - i / a0, ys(1) + d) for d, i in [(x[1], x[0]) for x in ru]]
        if spitze: t0 = (ys(1) + r - y[0]) / (L - y[0]); tt = t0 + (1 - t0) * np.array([.16, .32, .48, .62, .74, .84, .915, .965, .992]); rows += [(1, y[0] + (L - y[0]) * t) for t in tt] + [(0, L)]
        else: rows += [(1, v) for v in np.linspace(ys(1) + r, ye(1) - r, n + 2)[1:-1]] + [(1 - i / a1, ye(1) - d) for d, i in [(x[1], x[0]) for x in ru[::-1]]] + [(q, ye(q)) for q in (.74, .45)]
        for q, v in rows: b_ = float(np.interp(v, y, a)) * q; z.append((b_ * c, v, b_ * tief * s + float(np.interp(v, y, cz)) * (q > 0)))
    v = np.array(z); m = len(rows); v, no = auf(f, v, .003, 5)
    if spitze: pol = np.arange(m - 1, len(v), m); v[pol] = v[pol].mean(0); no[pol] = [0, 1, 0]
    g = gitternetz(v.reshape(seg, m, 3), WEISS, True); g.n = no; q = np.array(g.f); fn = np.cross(v[q[:, 1]] - v[q[:, 0]], v[q[:, 3]] - v[q[:, 0]])
    if (fn * no[q[:, 0]]).sum() < 0: g.f = [x[::-1] for x in g.f]
    return g
def arg_a(arg, y, L, spitze): return y[0] / arg[0], None if spitze else (L - y[-1]) / arg[1]
PAD, SPITZ = [], []
for i, (Ls, a) in sorted(FI.items()):
    for k, L in enumerate(Ls):
        a0 = a * (1 - .065 * k); a1 = a * (1 - .065 * (k + 1)); sp = k == len(Ls) - 1; kn = 'f%d%d' % (i, k + 1)
        if i == 1 and k == 0: aa, ab_, arg = .0152, .0112, (-.30, .30, .20, .95, .42)   # Mittelhand des Daumens, kräftig
        elif i == 1: aa, ab_, arg = a0 * 1.06, a1 * 1.06, (.30, .30, .36)
        else: aa, ab_, arg = a0, a1, ((.40 if k == 0 else .30), .30, (.50 if k == 0 else .42))
        f, ya, wa, cz = finger_f(L, aa, ab_, sp, *arg); haut = fingerhaut(f, ya, wa, cz, L, arg, sp)
        y0 = aa * (arg[0] + arg[2]) + .0021 if (i, k) != (1, 0) else L * .30; y1 = L - ab_ * (arg[1] + arg[2]) - .0021 if not sp else L * .915; hw_ = (.56 if not sp else .64) * aa * (.97 if (i, k) != (1, 0) else .72)
        PAD.append([(y0 + y1) / 2, hw_, (y1 - y0) / 2, min(.0024, hw_ * .5) if not sp else hw_ * .72])
        if sp: SPITZ.append([float(ya[0]), float(L - ya[0])])
        kern_ = [rohr([(0, aa * .2, 0), (0, L * .5, 0), (0, L * (.70 if sp else .97), 0)], ab_ * .60, SCHWARZ, 14, 0, 4)] + ([walze(a0 * .92, a0 * (1.04 if i > 1 else 1.08))] if k else [])
        dazu(kn, kn, summe(kern_), 34); dazu(kn + '_h', kn, haut, 60)
E = felder()
dazu('ellbogen', 'ellbogen', E['kappe'], 60); dazu('unterarm', 'unterarm', E['unterarm'], 60); dazu('unterarm_kern', 'unterarm', E['unterarm_kern'] + E['klemmen'], 60)
dazu('handteller', 'hand', E['hand_schale'] + E['hand_kern'] + E['hand_platte'], 60)
uf = treffer(E['unterarm']); st = []
for w, y, r in ((.62, hw - .0475, .0022), (2.55, hw - .0475, .0022), (4.4, hw - .0475, .0022), (.35, .0615, .0024), (2.80, .0615, .0024), (.52, SY + .052, .0021), (2.60, SY - .046, .0021)):
    d = np.array([math.cos(w), 0, math.sin(w)]); p, n = uf(d * .2 + [0, y, 0], -d); st.append(an(schraube(r), p, n))
p, n = uf(np.array([-.2, SY + .036, .012]), np.array([1., 0, 0])); st.append(an(senkschraube(.0052), p - n * .0015, n))
dazu('unterarm_schrauben', 'unterarm', summe(st), 40)
# ================================================================== Knochen (Drehpunkte, Ruhelage)
KN = {'oberarm': dict(p=SCHULTER.tolist(), q=quat(R_OA), l=L_OA), 'ellbogen': dict(p=ELLB.tolist(), q=quat(R_UA)), 'unterarm': dict(p=ELLB.tolist(), q=quat(R_UA), l=L_UA), 'hand': dict(p=HAND.tolist(), q=quat(R_H))}
for i in (2, 3, 4, 5): KN['f%d1' % i] = dict(p=GRUND[i].tolist(), spreiz=float(-(GRUND[i][0] - GRUND[3][0]) * 2.6))
KN['f11'] = dict(p=D1.tolist())
for i, (Ls, a) in FI.items():
    for k in range(1, len(Ls)): KN['f%d%d' % (i, k + 1)] = dict(p=[0, Ls[k - 1], 0])
    KN['f%d%d' % (i, len(Ls))]['spitze'] = Ls[-1]
KN['_'] = dict(handmitte=[float(HM[0]), float(HM[1]), hz_(*HM)], bieg=float(BIEG), pad=np.array(PAD).tolist(), spitz=SPITZ, polster=POLSTER)
speichere('arm.pkl', KN)
