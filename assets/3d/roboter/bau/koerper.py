"""Körper: Kopf, Hals, Rumpf. Ergebnis: zwischen/koerper.pkl"""
from werkzeug import *

# ================================================================== KOPF
KOPF = np.array([0, .742, .012])
koerper = [f for f, g in zip(F, G) if g == 'body']
ohr = [i for i in sorted({i for f in koerper for i in f}) if abs(V[i][0]) > .058 and .742 < V[i][1] < .845 and -.02 < V[i][2] < .085]
Vk = glatt(V, koerper, ohr, 900)
kopf_f = [f for f in koerper if min(V[i][1] for i in f) > .60]
idx = sorted({i for f in kopf_f for i in f}); km = {a: b for b, a in enumerate(idx)}
kopf0 = Netz(Vk[idx], [[km[i] for i in f] for f in kopf_f], WEISS, np.column_stack([LID[idx][:, 1], LID[idx][:, 2], LIPPE[idx], np.zeros(len(idx))]))   # Lidschlag dy, dz; Lippen
KSCHNITT = [((0, .7035, .125), nrm((0, -.175, -.040)))]   # unter dem Kinn, hinten höher; der Hals ist Technik
kopf = mod(schnitt(subdiv(kopf0, 2), KSCHNITT), ('DECIMATE', dict(ratio=float(os.environ.get('KOPF', .24)))))   # wenige Dreiecke auf der Stirn, viele an Lidern und Lippen
dazu('kopf', 'kopf', kopf, 180)
kopf_fein = subdiv(kopf0, 3)   # nur für glatte Normalen: Spiegelungen im Lack verzeihen keine Kanten
# Boden unter dem Kiefer
kb, sb = math.cos(-.225), math.sin(-.225)
boden = loft([(-.012, .034, .050, 0, 2.2), (-.003, .0465, .0655, 0, 2.2), (.012, .050, .070, 0, 2.2)], 40, SCHWARZ).tr([[1, 0, 0], [0, kb, sb], [0, -sb, kb]], (0, .735, .034))
OHR = np.array([.0, .7870, .0330]); kopf_t = treffer(kopf_fein); OHR[0] = kopf_t(OHR + [.2, 0, 0], (-1, 0, 0))[0][0]
def ohrscheibe(sx):   # dunkle runde Scheibe mit Stufen (Achse x)
    p = dreh([(.0335, -.012), (.0350, -.002), (.0366, .0006), (.0374, .0040), (.0374, .0104), (.0364, .0128), (.0338, .0140), (.0306, .0142), (.0299, .0126, GLANZ), (.0262, .0126, GLANZ), (.0254, .0146), (.0186, .0152), (.0179, .0138, GLANZ), (.0150, .0138, GLANZ), (.0143, .0154), (.0072, .0160), (.0066, .0148, GLANZ), (.0050, .0148, GLANZ), (.0044, .0160), (0, .0160)], 84, SCHWARZ, 0)
    return p.tr(np.diag([sx, 1, 1.]), OHR * [sx, 1, 1])
dazu('kopf_technik', 'kopf', summe([ohrscheibe(1), ohrscheibe(-1), boden]), 30)
ey = [i for f, g in zip(F, G) if g == 'helper-r-eye' for i in f]; aug = V[ey].mean(0); ar = np.linalg.norm(V[ey] - aug, axis=1).mean()
kugel = dreh([(max(1e-7, ar * math.sin(a)), -ar * math.cos(a)) for a in np.linspace(math.pi * .35, math.pi, 22)], 44, AUGE, 2, False)
dazu('auge_r', 'auge_r', kugel.tr(None, aug), 180); dazu('auge_l', 'auge_l', kugel.tr(None, aug * [-1, 1, 1]), 180)

# ================================================================== HALS (dreht anteilig mit dem Kopf): Wirbelsäule, dicke Geflechtschläuche, feine rote Leitungen
hals = []; WH = .0136
for i in range(11):   # glänzende schwarze Wirbel mit Steg vorn
    y = .604 + i * WH; k = 1 - .09 * math.sin(min(1, i / 9) * math.pi); a, b = .0335 * k, .0270 * k; z = .0250 + .0008 * i
    hals.append(loft([(y, a - .0075, b - .0075, 0, 2.7), (y + .0010, a - .0030, b - .0030, 0, 2.7), (y + .0026, a - .0006, b - .0006, 0, 2.7), (y + .0046, a, b, 0, 2.7), (y + .0084, a - .0004, b - .0004, 0, 2.7), (y + .0104, a - .0022, b - .0022, 0, 2.7), (y + .0118, a - .0075, b - .0075, 0, 2.7)], 40, GLANZ).tr(None, (0, 0, z)))
    hals.append(loft([(-.0040, .0098, .0016, 0, 5), (-.0034, .0108, .0030, 0, 5), (.0030, .0092, .0030, 0, 5), (.0038, .0080, .0016, 0, 5)], 28, GLANZ).tr(None, (0, y + .0062, z + b - .0010)))
hals.append(loft([(.590, .026, .0205, .029, 2.6), (.775, .026, .0205, .034, 2.6)], 28, SCHWARZ))
hals.append(loft([(.585, .058, .030, -.018, 2.4), (.700, .050, .028, -.014, 2.4), (.765, .044, .026, -.006, 2.4)], 28, SCHWARZ))   # dunkler Kern dahinter: man sieht nicht hindurch
def paarweise(pts, r, m=GUMMI, s2=16, n=40, gitter=None, rippe=0):
    p = np.asarray(pts, float); return [rohr(p * [s, 1, 1], r, m, s2, rippe, n, gitter) for s in (1, -1)]
hals += paarweise([(.0530, .590, .0440), (.0540, .640, .0450), (.0525, .695, .0340), (.0475, .762, .0150)], [.0148, .0152, .0150, .0138], GUMMI, 26, 28, (16, .0064))   # dicke Geflechtschläuche
hals += paarweise([(.0640, .600, .0080), (.0625, .650, .0060), (.0560, .705, .0000), (.0460, .765, -.0060)], .0125, GUMMI, 16, 20, (12, .0064))
hals += paarweise([(.0560, .600, -.0260), (.0540, .650, -.0240), (.0480, .705, -.0180), (.0400, .765, -.0120)], .0125, GUMMI, 12, 16, (12, .0064))
hals += paarweise([(.0368, .592, .0560), (.0372, .640, .0555), (.0362, .700, .0500), (.0330, .758, .0400)], .0023, ROT, 12, 28)   # rote Akzente
hals += paarweise([(.0700, .604, .0330), (.0705, .645, .0310), (.0670, .700, .0220), (.0580, .758, .0080)], .0021, ROT, 10, 26)
hals += paarweise([(.0330, .592, .0600), (.0338, .645, .0580), (.0330, .705, .0530), (.0300, .758, .0450)], .0030, GUMMI, 12, 28)
hals += paarweise([(.0400, .590, .0640), (.0405, .640, .0610), (.0395, .700, .0500), (.0360, .758, .0350)], .0036, GUMMI, 12, 40, None, .13)
dazu('hals', 'hals', summe(hals), 50)

# ================================================================== RUMPF
# Die Körperform des Grundmodells wird rundherum abgetastet und geglättet: unten nach Winkel und Höhe, ab YS nach Winkel und Steigung
# (wie eine Kapsel). Die Schalen liegen als saubere Gitter auf dieser Fläche; die feinen Fugen zeichnet der Shader (gestochen scharf in jeder Größe).
SCHULTER = P('r-shoulder'); ELLB = P('r-elbow'); HAND = P('r-hand')
kb_ = subdiv(teil([f for f in koerper if .10 < np.mean([V[i][1] for i in f]) < .75 and abs(np.mean([V[i][0] for i in f])) < .34]), 1)
kbv = BVHTree.FromPolygons(kb_.v.tolist(), kb_.f)
YS, RHO, Z0, NT, XMAX = .500, .160, .022, 144, .171
TS = np.arange(.150, YS + RHO * 1.45, .0055)
def weichmin(a, b, k=.012): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def richtung(w, s): e = np.maximum(0, (s - YS) / RHO); return np.stack([np.sin(w) * np.cos(e), np.sin(e), np.cos(w) * np.cos(e)], -1), np.minimum(s, YS)
TR = np.zeros((len(TS), NT))
for i, s in enumerate(TS):
    for j in range(NT):
        w = 2 * math.pi * j / NT; d, y0 = richtung(w, s); h = kbv.ray_cast(Vector((0, y0, Z0)), Vector(d)); r = h[3] if h[0] else .3
        TR[i, j] = weichmin(r, (XMAX + .012 * min(0, (.45 - y0) / .1)) / max(abs(d[0]), 1e-3), .022)
for _ in range(9):   # weich, rundherum geschlossen
    TR = .25 * np.roll(TR, 1, 1) + .5 * TR + .25 * np.roll(TR, -1, 1); q = np.vstack([TR[:1], TR, TR[-1:]]); TR = .25 * q[:-2] + .5 * q[1:-1] + .25 * q[2:]
def haut(w, s, d=0.):
    """Punkt der Rumpffläche: Winkel w (0 = vorn, minus = rechts), Weg s nach oben, d nach außen entlang der Normalen"""
    w, s = np.broadcast_arrays(np.asarray(w, float), np.asarray(s, float))
    def r(w, s):
        a = (w / (2 * math.pi) * NT) % NT; b = np.interp(s, TS, np.arange(len(TS))); i = np.floor(a).astype(int); j = np.clip(np.floor(b).astype(int), 0, len(TS) - 2); u, v = a - i, b - j
        g = lambda t: [(-t + 2 * t ** 2 - t ** 3) / 2, (2 - 5 * t ** 2 + 3 * t ** 3) / 2, (t + 4 * t ** 2 - 3 * t ** 3) / 2, (-t ** 2 + t ** 3) / 2]
        gu, gv = g(u), g(v); x = 0
        for p in range(4):
            for q in range(4): x = x + gv[p] * gu[q] * TR[np.clip(j + p - 1, 0, len(TS) - 1), (i + q - 1) % NT]
        return x
    def p(w, s): D_, y0 = richtung(w, s); c = D_ * r(w, s)[..., None]; c[..., 1] += y0; c[..., 2] += Z0; return c
    c = p(w, s)
    if np.any(d):
        tw = p(w + .02, s) - p(w - .02, s); ts = p(w, s + .003) - p(w, s - .003); n = np.cross(tw, ts); n /= np.linalg.norm(n, axis=-1)[..., None]; c = c + n * np.asarray(d)[..., None]
    return c
def finde(w, f, a, b):   # s mit f(Punkt) = 0 zwischen a und b (f wächst mit s)
    for _ in range(40):
        m = (a + b) / 2
        if f(haut(w, m)) > 0: b = m
        else: a = m
    return (a + b) / 2
def hoehe(kurve, bis=YS + .1): return lambda w: finde(w, lambda p: p[1] - kurve(abs(p[0])), TS[0] + .01, bis)
def band(w0, w1, nw, lo, hi, ns, m=WEISS, d=.0, rund=.0034, dicke=.010, lippe_oben=0., rundum=False):
    """Schale zwischen zwei Kurven (lo, hi: s je Winkel), Kanten oben und unten gerundet; lippe_oben: Rand rollt nach innen"""
    W_ = np.linspace(w0, w1, nw, endpoint=not rundum); z = []
    kante = [(0., -dicke), (0., -rund)] + [(rund * (1 - math.cos(t)), -rund * (1 - math.sin(t))) for t in np.radians([20, 40, 60, 78, 90])]
    for w in W_:
        a, b = lo(w), hi(w); ma = max(1e-3, np.linalg.norm(haut(w, a + .004) - haut(w, a)) / .004); mb = max(1e-3, np.linalg.norm(haut(w, b) - haut(w, b - .004)) / .004); r_ = rund + lippe_oben
        S = [a + o / ma for o, _ in kante] + list(np.linspace(a + rund * 1.5 / ma, b - r_ * 1.5 / mb, ns)); D_ = [h for _, h in kante] + [0.] * ns
        oben = [(0., -dicke - lippe_oben), (0., -r_)] + [(r_ * (1 - math.cos(t)), -r_ * (1 - math.sin(t))) for t in np.radians([15, 30, 45, 60, 75, 90])]
        S += [b - o / mb for o, _ in oben[::-1]]; D_ += [h for _, h in oben[::-1]]
        z.append(haut(np.full(len(S), w), np.array(S), d + np.array(D_)))
    return gitternetz(np.array(z), m, rundum)
brust_unten = lambda x: .4120 - .0130 * math.exp(-((x - .070) / .045) ** 2) + 1.10 * max(0., x - .105) ** 1.5 * 1.6
bauch_oben = lambda x: brust_unten(x) - .0075
# Fuge unter dem Kragen (|x| -> y): flach unter dem Hals, im Bogen hinauf zur Schulter, außen wieder leicht hinab
FK = np.array(weich([(0, .5950), (.020, .5950), (.034, .5953), (.046, .5985), (.071, .6095), (.094, .6205), (.112, .6275), (.131, .6305), (.150, .6285), (.166, .6200), (.185, .6050)], 400))
fuge_k = lambda x: float(np.interp(x, FK[:, 0], FK[:, 1])); OBEN = TS[-1] - .004; SPALT = .0011
schale_o = band(-2.35, 2.35, 150, hoehe(brust_unten), hoehe(lambda x: fuge_k(x) - SPALT, OBEN), 36, WEISS, 0., .0030, .010)
def saum(w):   # oberer Rand des Kragens: vorn tief, seitlich und hinten höher
    c, s = math.cos(w), math.sin(w); return np.array([.0850 * s, .6205 + .0420 * (1 - c), .0110 + (.0800 if c > 0 else .0700) * c])
def kragen(w1=2.45, nw=150, nt=22):
    W_ = np.linspace(-w1, w1, nw); su = hoehe(lambda x: fuge_k(x) + SPALT, OBEN); K = np.zeros((nw, nt, 3)); t = np.linspace(0, 1, nt)[:, None]
    for i, w in enumerate(W_):
        s = su(w); p0 = haut(w, s); t0 = nrm(haut(w, s + .003) - haut(w, s - .003)); p1 = saum(w); l = np.linalg.norm(p1 - p0); d = (p1 - p0) / l
        m0 = nrm(t0 * .65 + d * .5) * l * 1.05; m1 = nrm(d * .60 + np.array([0, .62, 0])) * l * 1.10
        K[i] = (2 * t ** 3 - 3 * t ** 2 + 1) * p0 + (t ** 3 - 2 * t ** 2 + t) * m0 + (-2 * t ** 3 + 3 * t ** 2) * p1 + (t ** 3 - t ** 2) * m1
    for _ in range(2): K[1:-1] = .25 * K[:-2] + .5 * K[1:-1] + .25 * K[2:]
    N_ = np.cross(np.gradient(K, axis=0), np.gradient(K, axis=1)); N_ /= np.linalg.norm(N_, axis=2)[..., None]; T_ = np.gradient(K, axis=1); T_ /= np.linalg.norm(T_, axis=2)[..., None]
    z = []; r = .0030; R_ = .0040
    for i in range(nw):
        k, n, g = K[i], N_[i], T_[i]; bl = bogen(k); at = lambda u: [np.array([np.interp(u, bl, q[:, c]) for c in range(3)]) for q in (k, n)]; q = [k[0] - n[0] * .010, k[0] - n[0] * r]
        for a in np.radians([20, 40, 60, 78, 90]): p, m = at(r * (1 - math.cos(a))); q.append(p - m * r * (1 - math.sin(a)))
        for u in np.linspace(r * 1.6, bl[-1], nt): q.append(at(u)[0])
        m = k[-1] - n[-1] * R_
        for a in np.radians([20, 45, 70, 95, 120, 145, 170, 185]): q.append(m + R_ * (math.cos(a) * n[-1] + math.sin(a) * g[-1]))
        for h in (.005, .012, .022): q.append(q[-1] * 0 + m - n[-1] * R_ - g[-1] * h * .9 - np.array([0, h * .3, 0]))
        z.append(q)
    return gitternetz(np.array(z), WEISS), np.array([q[-1] for q in z])
schale_k, innenrand = kragen()
unterlage = band(-2.3, 2.3, 90, hoehe(lambda x: fuge_k(x) - .012, OBEN), hoehe(lambda x: fuge_k(x) + .008, OBEN), 6, SCHWARZ, -.0075, .0005, .001)   # dunkel unter der Fuge
bauch = band(-1.02, 1.02, 64, lambda w: .160, hoehe(bauch_oben), 20, WEISS, -.0045, .0030, .010)
flanke = band(-2.3, 2.3, 64, lambda w: .150, hoehe(lambda x: brust_unten(x) + .012), 18, SCHWARZ, -.0105, .001, .002)
# innen: dunkler Trichter vom Kragen zum Hals
tr = []
for p in innenrand: m_ = np.array([0, p[1], .012]); q = lambda k, dy: m_ + (p - m_) * k + [0, dy, 0]; tr.append([q(1.0, .003), q(.985, -.003), q(.92, -.012), q(.78, -.020), q(.55, -.026), q(.2, -.028)])
trichter = gitternetz(np.array(tr), SCHWARZ)
# zwei schwarze runde Schrauben unter dem Schlüsselbein
haut_f = treffer(schale_o); rt = []
for sx in (1, -1):
    p, n = haut_f((sx * .0470, .5765, .4), (0, 0, -1)); rt.append(an(senkschraube(.0084), p, n))
    p, n = haut_f((sx * .1330, .4560, .4), (0, 0, -1)); rt.append(an(schraube(.0030), p, n))
# Gelenkpfannen: dunkler Ring, wo die Schulterkugel in den Rumpf taucht
for sx in (1, -1):
    pf = dreh([(.0400, -.012), (.0520, -.008), (.0534, -.002), (.0534, .0008), (.0526, .0020), (.0506, .0020), (.0498, .0006), (.0490, -.006)], 80, SCHWARZ, 0, False)
    rt.append(pf.tr(np.diag([-sx, 1., 1.]), (-sx * .1660, SCHULTER[1], SCHULTER[2])))
dazu('rumpf', 'rumpf', schale_o + bauch, 50); dazu('kragen', 'rumpf', schale_k.x(1.), 60)   # Zusatzwert 1 = Kragen (eigene Fugen im Shader)
dazu('rumpf_technik', 'rumpf', summe([flanke, unterlage, trichter] + rt), 40)

# Lidrand oben (aus der Wimpernlinie des Grundmodells) als Kurve y(|x|) in Kopf-Koordinaten; der Shader zieht daran den dunklen Lidstrich
wi_ = V[sorted({i for f, g in zip(F, G) if g == 'helper-r-eyelashes-2' for i in f})]; wx = -wi_[:, 0]; lx, ly = [], []
for b in np.arange(.0175, .0440, .0019):
    q = (wx >= b) & (wx < b + .0019)
    if q.any(): j = np.argmin(np.where(q, wi_[:, 1], 9)); lx.append(wx[j]); ly.append(wi_[j, 1] - KOPF[1])
ende = (max(lx) + .0040, ly[int(np.argmax(lx))] - .0016); lx_, ly_ = np.array(lx + [ende[0], ende[0], .0160]), np.array(ly + [ende[1], ende[1], ly[int(np.argmin(lx))] - .0012]); lc = np.polyfit((lx_ - .030) / .015, ly_, 4)
print('Lid', np.round(np.c_[lx_, ly_, np.polyval(lc, (lx_ - .030) / .015)], 4).tolist())
LIDMASS = .04
speichere('koerper.pkl', {'rumpf': dict(p=[0, 0, 0]), 'hals': dict(p=[0, 0, 0]), 'kopf': dict(p=KOPF.tolist()), 'auge': dict(p=aug.tolist(), r=float(ar)), '_': dict(lidx=[.030, 1 / .015], lida=[lc[3], lc[2], lc[1], lc[0]], lidb=[lc[4], min(lx), max(lx), ende[0]])}, {'kopf': kopf_fein})
