
# ================================================================== ARM (rechts), in Knochen-Koordinaten: y entlang, z = Beugeseite, x = nach außen
def rahmen(a, b, z):
    y = nrm(np.asarray(b) - a); z = nrm(z - y * np.dot(z, y)); x = np.cross(y, z); return np.stack([x, y, z], 1)   # Spalten = Achsen
beuge = nrm(np.cross(np.cross(ELLB - SCHULTER, HAND - ELLB), ELLB - SCHULTER))   # Richtung, in die der Unterarm beugt
R_OA = rahmen(SCHULTER, ELLB, beuge); L_OA = np.linalg.norm(ELLB - SCHULTER)
R_UA = rahmen(ELLB, HAND, beuge); L_UA = np.linalg.norm(HAND - ELLB)
def schale(st, n=18, seg=56, r=.0030, m=WEISS, innen_m=GUMMI, gitter=None):
    """Armschale: weiche Form, runde Kanten, an beiden Enden nach innen umgeschlagen"""
    S_ = weich(st, n); rund = [(r * (1 - math.sin(t)), r * (1 - math.cos(t))) for t in np.radians([0, 22, 45, 68, 90])]; a0, a1 = S_[0], S_[-1]
    zeile = lambda s, y, i, mm: (y, s[1] - i, s[2] - i, s[3], s[4], mm)
    L_ = [zeile(a0, a0[0] + .012, .0065, innen_m), zeile(a0, a0[0] + .001, .0055, innen_m)] + [zeile(a0, a0[0] + y, i, m) for i, y in rund]
    L_ += [(s[0], s[1], s[2], s[3], s[4], m) for s in S_ if a0[0] + r * 1.4 < s[0] < a1[0] - r * 1.4]
    L_ += [zeile(a1, a1[0] - y, i, m) for i, y in rund[::-1]] + [zeile(a1, a1[0] - .001, .0055, innen_m), zeile(a1, a1[0] - .012, .0065, innen_m)]
    return loft(L_, seg, m, True, gitter)
def gelenk(r, b, tief=.004, seg=44, m=SCHWARZ, m2=GLANZ, gitter=None):   # Zylinder mit Deckelringen, Achse x, Mitte im Ursprung
    h = [(0, -b + tief * .6, m2), (r * .24, -b + tief * .6, m2), (r * .28, -b, m), (r * .42, -b, m), (r * .46, -b + tief, m2), (r * .64, -b + tief, m2), (r * .68, -b, m), (r * .88, -b, m), (r * .97, -b + r * .05, m), (r, -b + r * .13, m), (r, -b * .46, m), (r * .95, -b * .42, m2)]
    return dreh(h + [(p[0], -p[1], (h[i + 1] if i + 1 < len(h) else h[i])[2]) for i, p in reversed(list(enumerate(h)))], seg, m, 0, False, gitter)

def huelle_schraeg(form, y0, y1, seg=80, n=46, gitter=(20, .0092), rr=.0034, m=WEISS, dick=.0050):
    """Armschale mit schrägem Anfang: form = weiche Stützstellen (y, a, b, cz, e), y0(Winkel) Anfang, y1 Ende; Kanten rund, nach innen umgeschlagen"""
    ys = [s[0] for s in form]; z, a = [], []; rund = [(rr * (1 - math.sin(t)), rr * (1 - math.cos(t))) for t in np.radians([0, 22, 45, 68, 90])]
    for i in range(seg):
        w = 2 * math.pi * i / seg; c, s = math.cos(w), math.sin(w); u = y0(w)
        rows = [(u + .010, dick), (u + .0008, dick - .0006)] + [(u + y, i_) for i_, y in rund] + [(y, 0.) for y in np.linspace(u + rr * 1.8, y1 - rr * 1.8, n)] + [(y1 - y, i_) for i_, y in rund[::-1]] + [(y1 - .0008, dick), (y1 - .012, dick + .0012)]
        for y, i_ in rows: f = form[int(np.clip(np.searchsorted(ys, y), 0, len(ys) - 1))]; z.append(((f[1] - i_) * math.copysign(abs(c) ** (2 / f[4]), c), y, f[3] + (f[2] - i_) * math.copysign(abs(s) ** (2 / f[4]), s))); a.append((i / seg * gitter[0], y / gitter[1] + 4, 0, gitter[0]))
    g = gitternetz(np.array(z).reshape(seg, len(rows), 3), m, True, a); g.f = [f[::-1] for f in g.f]; return g   # außen ist vorn

# ---------- Schulterkugel: Röntgen-Hülle mit Kreisen um eine Achse, darin ein gestufter Motor
RK = .0660; KA = nrm((.30, -.05, .95))   # Achse der Kreise: nach vorn, etwas nach außen
kugel_x = an(dreh([(max(1e-6, RK * math.sin(a)), -RK * math.cos(a)) for a in np.linspace(0, math.pi, 39)], 60, WEISS, 1, False, (12, RK * math.pi / 18)), (0, 0, 0), KA).x(1.)
motor = [(.030, -.034), (.0440, -.034), (.0500, -.026), (.0500, -.012), (.0440, -.010), (.0440, -.004), (.0540, -.002), (.0540, .008), (.0470, .012), (.0470, .018), (.0390, .020), (.0390, .026), (.0310, .028), (.0310, .034), (.0220, .036), (.0220, .042), (.0130, .044), (.0130, .050), (.0050, .051), (0, .051)]
dazu('schulter_innen', 'oberarm', an(dreh(motor, 44, INNEN, 1, True, (8, 0)), (0, 0, 0), KA), .02, 30)
dazu('schulter_x', 'oberarm', kugel_x, .02, 180, 'arm_x')
# ---------- Oberarm: weiße Schale, außen bis über die Kugel gezogen, innen schwarzer Kragen; Gabel zum Ellbogen
OST = weich([(.015, .0640, .0640, 0, 2.05), (.045, .0608, .0612, 0, 2.05), (.080, .0555, .0565, .0008, 2.08), (.120, .0492, .0505, .0014, 2.12), (.165, .0420, .0434, .0012, 2.15), (L_OA - .043, .0366, .0372, 0, 2.2)], 400)
oa = huelle_schraeg(OST, lambda w: .0600 - .0370 * float(sst(-.35, 1, math.cos(w))), L_OA - .043, 72, 16, (20, .0092), .0034, WEISS, .0046)
kragen = dreh([(.0400, .0420), (.0480, .0455), (.0525, .0490), (.0546, .0530), (.0546, .0590), (.0530, .0630), (.0490, .0680), (.0460, .0760, GUMMI)], 80, SCHWARZ)
gabel = loft([(L_OA - .062, .0280, .0280, 0, 2.3), (L_OA - .040, .0290, .0300, 0, 2.4), (L_OA - .036, .0275, .0285, 0, 2.4, GLANZ), (L_OA - .032, .0275, .0285, 0, 2.4, GLANZ), (L_OA - .029, .0270, .0292, 0, 2.5), (L_OA - .016, .0225, .0285, 0, 2.6), (L_OA, .0205, .0260, 0, 2.6)], 44, SCHWARZ)
of = treffer(oa); st = []
for w, y in ((.30, .062), (.30, .190), (2.60, .084), (2.60, .188), (1.45, .196)):   # kleine Schrauben
    d = np.array([math.cos(w), 0, math.sin(w)]); p, n = of(d * .2 + [0, y, 0], -d); st.append(an(schraube(.0023), p, n))
dazu('oberarm', 'oberarm', oa, .05, 60); dazu('oberarm_technik', 'oberarm', summe([kragen, gabel] + st), .03, 36)
# ---------- Unterarm: eine Hülle, am Ellbogen Röntgen, nach vorn weich ins Weiß; seitlich runde Röntgen-Deckel über dem Gelenk
hw = L_UA; UST = weich([(-.010, .0372, .0372, 0, 2.3), (.040, .0398, .0385, 0, 2.2), (.090, .0415, .0398, .0010, 2.15), (.150, .0362, .0335, .0010, 2.2), (hw - .066, .0302, .0256, 0, 2.3), (hw - .040, .0284, .0234, 0, 2.35)], 400)
def ua_huelle():
    g = huelle_schraeg(UST, lambda w: .054 - .062 * float(sst(.35, -.60, math.sin(w))), hw - .040, 64, 24); return g.x(lambda v: 1 - sst(.062, .128, v[:, 1]))   # vorn offen (dort beugt der Arm), hinten bis über das Gelenk
deckel = lambda sx: dreh([(.0300, .0010), (.0375, .0010), (.0392, .0030), (.0392, .0090), (.0378, .0112), (.0345, .0122), (.0270, .0126), (.0200, .0126), (.0190, .0112), (.0110, .0112), (.0100, .0126), (0, .0126)], 48, WEISS, 0, False, (12, 0)).tr(np.diag([sx, 1., 1.]), (sx * .0310, 0, 0)).x(1.)
dazu('unterarm_x', 'unterarm', ua_huelle() + deckel(1) + deckel(-1), .03, 60, 'arm_x')
ab = lambda y, i, m=SCHWARZ: (hw - y, .0284 - i, .0234 - i, 0, 2.35, m)   # schwarzer Ring am Handgelenk
streben = [rohr([(sx * .0190, .012, z), (sx * .0215, .060, z * .8), (sx * .0150, .125, z * .5)], .0030, INNEN, 10, 0, 14, (6, .008)) for sx in (1, -1) for z in (-.018, .004)]
kern = [dreh([(.0125, .020), (.0150, .024), (.0150, .050), (.0125, .053), (.0125, .058), (.0170, .061), (.0170, .084), (.0135, .088), (.0100, .092), (.0100, .098), (.0060, .102), (.0060, .118)], 36, INNEN, 1, True, (8, 0))]
ut = [gelenk(.0325, .0310, .0045, 56), loft([(.004, .0205, .0265, 0, 2.6), (.030, .0140, .0160, 0, 2.5)], 36, INNEN, True, (10, .006)),
      loft([ab(.050, .0056), ab(.0372, .0050), ab(.0360, .0030), ab(.0322, .0030), ab(.0312, .0044), ab(.0290, .0046, GLANZ), ab(.0270, .0046, GLANZ), ab(.0262, .0040), ab(.0212, .0048), ab(.0198, .0066), ab(.0196, .0110)], 64, SCHWARZ)]
uf = treffer(ua_huelle()); st = []
for w, y, r in ((1.95, hw - .058, .0054), (.55, hw - .056, .0022), (3.6, hw - .056, .0022), (.55, .140, .0022), (2.62, .140, .0022)):
    d = np.array([math.cos(w), 0, math.sin(w)]); p, n = uf(d * .2 + [0, y, 0], -d); st.append(an(senkschraube(r) if r > .004 else schraube(r), p, n))
dazu('unterarm_technik', 'unterarm', summe(ut + streben + kern + st), .02, 40)

# ================================================================== HAND (rechts): x zum Daumen, y zu den Fingern, z = Handfläche nach außen
MCP = {i: P('r-finger-%d-1' % i) for i in (2, 3, 4, 5)}
zh = nrm(np.cross(MCP[5] - MCP[2], nrm(MCP[3] - HAND))); zh = zh if zh[0] > 0 else -zh
R_H = rahmen(HAND, MCP[3], zh); sgn = -1
GRUND = {2: np.array([.0290, .0995, 0]), 3: np.array([.0060, .1025, 0]), 4: np.array([-.0165, .0985, 0]), 5: np.array([-.0375, .0895, 0])}   # Grundgelenke
FI = {2: ([.0430, .0265, .0250], .0092), 3: ([.0465, .0295, .0255], .0095), 4: ([.0425, .0275, .0250], .0090), 5: ([.0335, .0205, .0225], .0080), 1: ([.0400, .0360, .0310], .0108)}
def huelle(reihen, seg=44, N=12, zelle=.0046, m=WEISS, enden=(1, 1)):
    """geschlossene Hülle: reihen(Winkel) = Liste (y, a, b, cz, e[, Mitte x]); Gitter nach Bogenlänge"""
    z, a = [], []
    for i in range(seg):
        w = 2 * math.pi * i / seg; c, s = math.cos(w), math.sin(w); q = [((r[5] if len(r) > 5 else 0) + r[1] * math.copysign(abs(c) ** (2 / r[4]), c), r[0], r[3] + r[2] * math.copysign(abs(s) ** (2 / r[4]), s)) for r in reihen(w)]
        bl = bogen([(max(r[1], r[2]), r[0]) for r in reihen(0.)]); z += q; a += [(i / seg * N, b / zelle, 0, N) for b in bl]
    k = len(q); g = gitternetz(np.array(z).reshape(seg, k, 3), m, True, a); g.f = [f[::-1] for f in g.f] 
    if enden[0]: g.f.append([i * k for i in range(seg)]); g.m.append(m)
    if enden[1]: g.f.append([i * k + k - 1 for i in range(seg)][::-1]); g.m.append(m)
    return g
def glied(L, a0, a1, spitze=False, anfang=.34, ende=.34, schraeg=.42, tief=.93, zu=0., r=.0018):
    """Reihen für ein Fingerglied: Hülle vom Gelenk im Ursprung zum nächsten; innen kürzer, damit beim Beugen nichts aneinanderstößt"""
    def reihen(w):
        s = max(0., math.sin(w)) ** 1.5; y0 = a0 * (anfang + schraeg * s); y1 = L if spitze else L - a1 * (ende + schraeg * s); z = [(y0 + .0008, a0 * .62 * (1 - zu), a0 * .62 * (1 - zu), 0, 2.4)]
        for t in np.radians([0, 30, 60, 90]): i = r * (1 - math.sin(t)); av = a0 * (1 - zu) - i; z.append((y0 + r * (1 - math.cos(t)), av, av * tief, 0, 2.6))
        if not spitze:
            for t in np.linspace(.10, .90, 7): a = (a0 + (a1 - a0) * t - a0 * .050 * math.sin(math.pi * t)) * (1 - zu * max(0, 1 - t / .55) ** 2); z.append((y0 + (y1 - y0) * t, a, a * tief, 0, 2.6))
            for t in np.radians([90, 60, 30, 0]): i = r * (1 - math.sin(t)); z.append((y1 - r * (1 - math.cos(t)), a1 - i, (a1 - i) * tief, 0, 2.6))
            z.append((y1 - .0008, a1 * .62, a1 * .62, 0, 2.4))
        else:
            for q in np.radians(np.linspace(10, 88, 16)):   # Kuppe
                t = math.sin(q); w_ = max(0, 1 - max(0, (t - .30) / .70) ** 2.6) ** .5; a = a0 * (1 - .07 * t) * w_
                z.append((y0 + (L - y0) * t, max(a, 2e-4), max(a * tief * .97, 2e-4), a0 * .10 * t, 2.35))
        return z
    return reihen
# ---------- Handteller: Röntgen-Hülle, am Handgelenk noch weiß
gx = np.array([-.060, -.0375, -.0165, .0060, .0290, .050]); gy = np.array([.0745, .0895, .0985, .1025, .0995, .0925]) - .0035
pk = np.polyfit(gx, gy, 4); oben = lambda x: float(np.polyval(pk, x))
HT = weich([(0, -.0232, .0232, .0162, 0), (.25, -.0290, .0255, .0168, .0010), (.55, -.0420, .0320, .0166, .0020), (.85, -.0470, .0375, .0140, .0006), (1, -.0465, .0385, .0120, 0)], 16)
def hr(w):
    c, s = math.cos(w), math.sin(w); z = []; r = .0036; y0 = .0165 + .0040 * abs(s)
    def zeile(t, i, y):
        q = [np.interp(t, [x[0] for x in HT], [x[k] for x in HT]) for k in range(1, 5)]; e = 2.7 + .9 * t; a, m_ = (q[1] - q[0]) / 2, (q[1] + q[0]) / 2; x = m_ + a * math.copysign(abs(c) ** (2 / e), c)
        yo = oben(x) - .0045 * max(0, s) ** 1.5; return (y0 + (yo - y0) * t + y, a - i, q[2] - i, q[3], e, m_)
    z.append(zeile(0, .0085, .0012))
    for t in np.radians([0, 22, 45, 68, 90]): z.append(zeile(0, r * (1 - math.sin(t)), r * (1 - math.cos(t))))
    for t in np.linspace(.08, .94, 14): z.append(zeile(t, 0, 0))
    for t in np.radians([90, 68, 45, 22, 0]): z.append(zeile(1, r * (1 - math.sin(t)), -r * (1 - math.cos(t))))
    z.append(zeile(1, .0085, -.0008)); return z
teller = huelle(hr, 64, 20, .0085).x(lambda v: sst(.016, .060, v[:, 1]))
tf = treffer(teller); st = []
for x, y in ((-.0235, .034), (.0180, .034)):   # Schrauben auf dem Handrücken und der Innenseite
    for sz in (1, -1): p, n = tf((x, y, sz * .1), (0, 0, -sz)); st.append(an(schraube(.0022), p, n))
hi = []
for i in (2, 3, 4, 5):   # Knöchelwalzen, Mittelhandstangen mit Muffen
    a = FI[i][1]; g_ = GRUND[i]; u_ = np.array([g_[0] * .52 - .001, .0240, 0]); q = lambda t: u_ + (g_ - u_) * t
    hi += [rohr([q(0), q(.5), q(.97)], .0024, INNEN, 10, 0, 8), rohr([q(.62), q(.80)], .0042, INNEN, 14, 0, 4), rohr([q(.10), q(.24)], .0038, INNEN, 14, 0, 4)]
hi.append(dreh([(.0170, -.0070), (.0182, -.0056), (.0182, -.0016), (.0166, -.0012), (.0166, .0012), (.0182, .0016), (.0182, .0056), (.0170, .0070), (.0120, .0070), (.0112, .0050), (.0070, .0050), (.0062, .0084), (0, .0084)], 48, INNEN, 2, True, (8, 0)).tr(None, (-.0030, .0560, 0)))   # flacher Motor in der Mitte
hi.append(rohr([(-.030, .040, 0), (-.036, .060, 0), (-.0385, .078, 0)], .0030, INNEN, 12, 0, 12, (6, .005)))
D1 = np.array([.0235, .0300, .0040])   # Sattelgelenk des Daumens
hi.append(dreh([(max(1e-7, .0150 * math.sin(t)), -.0150 * math.cos(t)) for t in np.linspace(0, math.pi, 17)], 32, SCHWARZ, 1, False).tr(None, D1))
# Handgelenk: dunkle Kugel, eine Seite davon Röntgen
RH = .0236; hk = dreh([(max(1e-6, RH * math.sin(a)), -RH * math.cos(a)) for a in np.linspace(0, math.pi, 25)], 40, SCHWARZ, 2, False, (18, RH * math.pi / 12)).x(lambda v: sst(-.35, .75, (v[:, 0] * .8 + v[:, 2] * .55) / RH))
hi.append(gelenk(.0150, .0165, .003, 32, INNEN, INNEN, (12, .004)))
dazu('hand_innen', 'hand', summe(hi + st), .012, 36); dazu('hand_x', 'hand', teller, .02, 60, 'arm_x'); dazu('handgelenk_x', 'hand', hk, .02, 180, 'arm_x')
# ---------- Finger: vier Röntgen-Finger aus Kapseln, die am Gelenk ineinander liegen (so bleibt auch der gebeugte Finger geschlossen);
# darin Knochen und Walzen. Der Daumen ist weiß mit schwarzen Gelenken.
def kapsel(L, a0, a1, spitze, tief=.94, e=2.4):
    z = [(a0 * math.sin(t), a0 * math.cos(t), a0 * tief * math.cos(t), 0, e) for t in np.radians([-89, -75, -60, -45, -30, -15, 0])]
    if not spitze: z += [(L * t, (a0 + (a1 * .97 - a0) * t - a0 * .045 * math.sin(math.pi * t)), (a0 + (a1 * .97 - a0) * t - a0 * .045 * math.sin(math.pi * t)) * tief, 0, e) for t in np.linspace(.14, 1, 7)]
    else:
        for q in np.radians(np.linspace(10, 88, 13)):   # Kuppe
            t = math.sin(q); a = a0 * (1 - .07 * t) * max(0, 1 - max(0, (t - .30) / .70) ** 2.6) ** .5; z.append((L * t, max(a, 2e-4), max(a * tief * .97, 2e-4), a0 * .10 * t, e))
    return lambda w: z
for i, (Ls, a) in FI.items():
    for k, L in enumerate(Ls):
        a0 = a * (1 - .065 * k); a1 = a * (1 - .065 * (k + 1)); sp = k == len(Ls) - 1; kn = 'f%d%d' % (i, k + 1)
        if i == 1:
            if k == 0: h = huelle(glied(L, .0152, .0112, False, -.30, .30, .20, .95, .42), 48)   # Mittelhand des Daumens, kräftig
            else: h = huelle(glied(L, a0 * 1.06, a1 * 1.06, sp, .30, .30, .36, .94), 48)
            n_ = [gelenk(a0 * .86, a0 * 1.02, a0 * .16, 36)] if k else []; fl = treffer(h); y0 = L * (.40 if k else .52)
            for sz in (1, -1):
                for dy in ((-.0062, .0062) if not sp else (-.004,)):
                    p, n = fl((.0032 * (1 if dy > 0 else -1), y0 + dy, sz * .05), (0, 0, -sz)); n_.append(an(schraube(.0015), p, n))
            dazu(kn, kn, summe([h] + n_), .012, 40)
        else:
            h = huelle(kapsel(L, a0, a1, sp), 36, 8, .0062, WEISS, (0, sp)).x(1.)
            y1 = L * (.62 if sp else 1.); n_ = [rohr([(0, .002, 0), (0, y1 * .5, 0), (0, y1 - .003, 0)], a0 * .20, INNEN, 8, 0, 4), rohr([(0, y1 * .34, 0), (0, y1 * .60, 0)], a0 * .36, INNEN, 12, 0, 3), gelenk(a0 * .60, a0 * .74, a0 * .14, 18, INNEN, INNEN)]
            dazu(kn + '_x', kn, h, .012, 60, 'arm_x'); dazu(kn, kn, summe(n_), .012, 36)
