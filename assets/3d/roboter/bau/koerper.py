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
hals = []; WH = .0168; mitte = lambda y: .0262 + .055 * (y - .600)   # die Säule neigt sich nach oben leicht nach vorn
for i in range(9):   # Wirbel aus gedrehtem dunklem Metall mit Stahlkante, dazwischen Gummischeiben
    y = .5985 + i * WH; k = 1 - .10 * math.sin(min(1, i / 9) * math.pi); a, b = .0318 * k, .0285 * k; z = mitte(y + WH / 2)
    hals.append(loft([(y, a - .0085, b - .0085, 0, 2.5), (y + .0004, a - .0034, b - .0034, 0, 2.5), (y + .0010, a - .0022, b - .0022, 0, 2.5), (y + .0024, a - .0006, b - .0006, 0, 2.5, STAHL), (y + .0032, a, b, 0, 2.5), (y + .0056, a, b, 0, 2.5), (y + .0061, a - .0010, b - .0010, 0, 2.5, SCHWARZ), (y + .0069, a - .0010, b - .0010, 0, 2.5, SCHWARZ), (y + .0074, a, b, 0, 2.5),
        (y + .0098, a, b, 0, 2.5), (y + .0106, a - .0006, b - .0006, 0, 2.5, STAHL), (y + .0120, a - .0022, b - .0022, 0, 2.5), (y + .0126, a - .0034, b - .0034, 0, 2.5), (y + .0130, a - .0085, b - .0085, 0, 2.5)], 44, METALL).tr(None, (0, 0, z)))
    hals.append(loft([(y + .0126, a - .0062, b - .0062, 0, 2.5), (y + .0136, a - .0050, b - .0050, 0, 2.5), (y + .0162, a - .0050, b - .0050, 0, 2.5), (y + .0172, a - .0062, b - .0062, 0, 2.5)], 32, GUMMI, False).tr(None, (0, 0, z)))
    vorn = loft([(-.0052, .0088, .0026, 0, 6), (-.0046, .0100, .0040, 0, 6), (.0040, .0092, .0040, 0, 6), (.0046, .0080, .0026, 0, 6)], 28, SCHWARZ)   # Steg vorn mit Schraube
    hals.append(vorn.tr(None, (0, y + .0065, z + b))); hals.append(inbus(.0027, .0012).tr([[1, 0, 0], [0, 0, -1], [0, 1, 0]], (0, y + .0062, z + b + .0039)))
    if 0 < i < 8:
      for sx in (1, -1): hals.append(inbus(.0031, .0016).tr([[0, sx, 0], [-1, 0, 0], [0, 0, sx]], (sx * (a - .0004), y + .0065, z + .0075)))   # Lagerbolzen links und rechts
hals.append(loft([(.590, .022, .0185, mitte(.590), 2.4), (.775, .021, .0175, mitte(.775), 2.4)], 28, SCHWARZ))
hals.append(loft([(.585, .058, .030, -.018, 2.4), (.700, .050, .028, -.014, 2.4), (.765, .044, .026, -.006, 2.4)], 28, SCHWARZ))   # dunkler Kern dahinter: man sieht nicht hindurch
def paarweise(pts, r, m=GUMMI, s2=16, n=40, gitter=None, rippe=0):
    p = np.asarray(pts, float); return [rohr(p * [s, 1, 1], r, m, s2, rippe, n, gitter) for s in (1, -1)]
def huelse(pts, y, r, bau):   # gepresste Hülse auf einem Schlauch: sitzt auf Höhe y und folgt seiner Richtung
    q = rohr(pts, 1e-4, 0, 3, 0, 160).v[:480].reshape(-1, 3, 3).mean(1); i = int(np.argmin(abs(q[:, 1] - y))); d = nrm(q[min(i + 2, len(q) - 1)] - q[max(i - 2, 0)]); return [an(bau(r), q[i], d).tr(np.diag([s, 1., 1.])) for s in (1, -1)]
gross = lambda r: dreh([(r - .0004, -.0098), (r + .0014, -.0092), (r + .0018, -.0084), (r + .0018, -.0062), (r + .0010, -.0056, SCHWARZ), (r + .0010, -.0044, SCHWARZ), (r + .0018, -.0038), (r + .0018, -.0014), (r + .0026, -.0010, STAHL), (r + .0030, -.0004, STAHL), (r + .0030, .0036, STAHL), (r + .0026, .0042, STAHL), (r + .0016, .0046), (r + .0016, .0070), (r + .0010, .0078), (r - .0004, .0080)], 48, METALL, 1, False)
klein = lambda r: dreh([(r - .0002, -.0052), (r + .0011, -.0048), (r + .0013, -.0042), (r + .0013, -.0008), (r + .0021, -.0004, STAHL), (r + .0021, .0030, STAHL), (r + .0013, .0034), (r + .0011, .0050), (r - .0002, .0052)], 28, METALL, 1, False)
S1 = [(.0530, .590, .0440), (.0540, .640, .0450), (.0525, .695, .0340), (.0475, .762, .0150)]
hals += paarweise(S1, [.0148, .0152, .0150, .0138], GUMMI, 30, 34, (16, .0064)) + huelse(S1, .6385, .0152, gross)   # dicke Geflechtschläuche
hals += paarweise([(.0640, .600, .0080), (.0625, .650, .0060), (.0560, .705, .0000), (.0460, .765, -.0060)], .0125, GUMMI, 16, 20, (12, .0064))
hals += paarweise([(.0560, .600, -.0260), (.0540, .650, -.0240), (.0480, .705, -.0180), (.0400, .765, -.0120)], .0125, GUMMI, 12, 16, (12, .0064))
hals += paarweise([(.0700, .604, .0330), (.0705, .645, .0310), (.0670, .700, .0220), (.0580, .758, .0080)], .0021, ROT, 10, 26)   # rote Akzente
S2 = [(.0384, .612, .0615), (.0388, .640, .0600), (.0378, .700, .0500), (.0342, .758, .0360)]   # Wellschlauch: echte Rippen
def welle(pts, r, tief, teilung, s2=12, m=GUMMI):
    l = bogen(rohr(pts, 1e-4, 0, 3, 0, 200).v[:600].reshape(-1, 3, 3).mean(1))[-1]; k = int(round(l / teilung)); n = k * 3 + 1; prof = np.tile([0., .9, .9], k + 1)[:n]; return rohr(pts, list(r - tief * (1 - prof)), m, s2, 0, n)
for sx in (1, -1): hals.append(welle(np.array(S2) * [sx, 1, 1], .0045, .0011, .0030))
hals += huelse(S2, .6330, .0045, klein)
S3 = [(.0322, .612, .0645), (.0326, .645, .0620), (.0318, .705, .0540), (.0290, .758, .0440)]
hals += paarweise(S3, .0024, ROT, 12, 28) + huelse(S3, .6320, .0024, klein)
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
# ---------- Schale mit freiem Umriss auf der Rumpffläche: Armöffnungen, Schraubenlöcher; Ränder gerundet und nach innen umgeschlagen, Normalen aus der Fläche selbst
def ableitung(w, s, h=1.2e-3):
    P_ = [haut(w, s), haut(w + h, s), haut(w - h, s), haut(w, s + h * .3), haut(w, s - h * .3)]; pw, ps = (P_[1] - P_[2]) / (2 * h), (P_[3] - P_[4]) / (.6 * h); n = np.cross(pw, ps); return P_, pw, ps, n / np.linalg.norm(n, axis=1)[:, None], h
def zurueck(T, pw, ps):   # Schritt auf der Fläche (3D) -> Schritt in w und s
    E_, F_, G_ = (pw * pw).sum(1), (pw * ps).sum(1), (ps * ps).sum(1); D_ = E_ * G_ - F_ * F_; a, b = (T * pw).sum(1), (T * ps).sum(1); return np.stack([(G_ * a - F_ * b) / D_, (E_ * b - F_ * a) / D_], 1)
def rand(u, teile, k):
    """Abstand zum Rand (innen negativ) und Richtung nach außen; teile = Funktionen der Punkte, Ecken mit Radius k gerundet"""
    P_, pw, ps, n, h = ableitung(u[:, 0], u[:, 1]); d, T = [], []
    for g in teile:
        g0, g1, g2, g3, g4 = [g(p) for p in P_]; fw, fs = (g1 - g2) / (2 * h), (g3 - g4) / (.6 * h); E_, F_, G_ = (pw * pw).sum(1), (pw * ps).sum(1), (ps * ps).sum(1); D_ = E_ * G_ - F_ * F_; a, b = (G_ * fw - F_ * fs) / D_, (E_ * fs - F_ * fw) / D_; l = np.sqrt(np.maximum(a * fw + b * fs, 1e-12)); d.append(g0 / l); T.append((a[:, None] * pw + b[:, None] * ps) / l[:, None])
    q = np.stack(d, 1) + k; m = np.maximum(q, 0); l = np.linalg.norm(m, axis=1); eins = np.eye(len(teile))[q.argmax(1)]; g = np.where(l[:, None] > 0, m / np.maximum(l, 1e-12)[:, None], eins); T = np.einsum('nk,nkj->nj', g, np.stack(T, 1)); return l + np.minimum(q.max(1), 0) - k, T / np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None], pw, ps, n, P_[0]
RAENDER = []   # Umrisse der zuletzt gebauten Schale: (Punkte, Normalen, Richtung nach außen, Kantenradius)
def schale(teile, W, S_, m=WEISS, d=0., rund=.0030, dicke=.010, k=.006, raster=.0050, loecher=()):
    """W, S_: Bereich in Winkel und Weg; loecher = [(x, y, Radius, Kantenradius)] von vorn"""
    from skimage.measure import find_contours; from mathutils.geometry import delaunay_2d_cdt
    gw, gs = np.arange(W[0], W[1], .0075), np.arange(S_[0], S_[1], .0011); U = np.stack(np.meshgrid(gw, gs, indexing='ij'), -1).reshape(-1, 2); G = rand(U, teile, k)[0].reshape(len(gw), len(gs)); G = np.pad(G, 1, constant_values=.05); zuege, dicht, nah = [], [], []
    for c in find_contours(G, -rund):   # Umriss: gleichmäßig verteilt, dann genau auf die Linie gezogen
        if len(c) < 40: continue
        u = np.stack([np.interp(c[:, 0] - 1, np.arange(len(gw)), gw), np.interp(c[:, 1] - 1, np.arange(len(gs)), gs)], 1); l = bogen(haut(u[:, 0], u[:, 1])); n_ = max(24, int(l[-1] / .0030)); u = np.stack([np.interp(np.arange(n_) * l[-1] / n_, l, u[:, j]) for j in (0, 1)], 1)
        for _ in range(5): v, T, pw, ps, *_r = rand(u, teile, k); u = u - zurueck(T * np.clip(v + rund, -.002, .002)[:, None], pw, ps)
        zuege.append((u, rund))
        for tief, jede in ((.0024, 1), (.0068, 2)): v, T, pw, ps, *_r = rand(u, teile, k); q = u - zurueck(T * tief, pw, ps); v = rand(q, teile, k)[0]; q = q[abs(v + rund + tief) < tief * .25][::jede]; dicht.append(q)
    M_ = []
    for x, y, R, r in loecher:   # runde Löcher mit feinen Ringen: dort liegt der Kontaktschatten
        w = math.atan2(x, .11); w_, s_ = w, y
        for _ in range(60): p = haut(w_, s_); w_, s_ = w_ + (x - p[0]) / .12, s_ + (y - p[1]) * 1.1
        c = np.array([[w_, s_]]); _, pw, ps, n, _ = ableitung(c[:, 0], c[:, 1]); C, t1 = haut(w_, s_), nrm(pw[0]); t2 = np.cross(n[0], t1); M_.append((C, n[0], R + r))
        def kreis(ro, n_, ph=0.):
            a = np.arange(n_) * 2 * math.pi / n_ + ph; e = ro * (np.cos(a)[:, None] * t1 + np.sin(a)[:, None] * t2); u = np.repeat(c, n_, 0)
            for _ in range(6): P_, pw, ps, nn, _ = ableitung(u[:, 0], u[:, 1]); q = P_[0] - C; f = e - ((q @ t1)[:, None] * t1 + (q @ t2)[:, None] * t2); u = u + zurueck(f, pw, ps)
            return u
        n_ = max(20, int((R + r) * 2 * math.pi / .0011)); zuege.append((kreis(R + r, n_), r)); q = R + r; g = .0008
        for j in range(5 if R > .006 else 4): q += g; dicht.append(kreis(q, max(14, int(n_ * (.8 ** (j + 1)))), .3 * j)); g *= 1.6
        nah.append((C, q))
    gr, sp = [], np.arange(S_[0], S_[1], raster * .866)
    for i, s in enumerate(sp):
        w = np.linspace(W[0], W[1], 600); l = bogen(haut(w, np.full(600, s))); x = np.arange((.5 if i % 2 else 0.) * raster, l[-1], raster); gr.append(np.stack([np.interp(x, l, w), np.full(len(x), s)], 1))
    gr = np.concatenate(gr); gr = gr[rand(gr, teile, k)[0] < -rund - .0068 - raster * .45]; dicht = np.concatenate(dicht); P1, P2 = haut(gr[:, 0], gr[:, 1]), haut(dicht[:, 0], dicht[:, 1])
    for C, q in nah: gr, P1 = (lambda j: (gr[j], P1[j]))(np.linalg.norm(P1 - C, axis=1) > q + raster * .45)
    v2 = rand(dicht, teile, k)[0] < -rund - .0009; dicht = dicht[v2]; mass = np.array([.13, 1.]); X = np.concatenate([z[0] for z in zuege] + [dicht, gr]); kanten, o = [], 0
    for z, _ in zuege: kanten += [(o + i, o + (i + 1) % len(z)) for i in range(len(z))]; o += len(z)
    v, _, f, ov, _, _ = delaunay_2d_cdt([Vector(p) for p in (X * mass).tolist()], kanten, [], 0, 1e-7, True); v = np.array([tuple(p) for p in v]) / mass; nr = [min(x) if len(x) else -1 for x in ov]; assert min(nr) >= 0, 'Kanten kreuzen sich'
    f = np.array([x for x in f if len(x) == 3], int); c = v[f].mean(1); innen = rand(c, teile, k)[0] < -rund; Pc = haut(c[:, 0], c[:, 1])
    for C, n, R in M_: q = Pc - C; q = q - (q @ n)[:, None] * n; innen &= ~((np.linalg.norm(q, axis=1) < R) & (np.linalg.norm(Pc - C, axis=1) < R * 1.5))
    f = np.array(nr)[f[innen]]; _, pw, ps, N_, _ = ableitung(X[:, 0], X[:, 1]); P_ = haut(X[:, 0], X[:, 1]) + N_ * d; pts, no, fl = [P_], [N_], f.tolist(); o, basis = 0, len(X)
    for i, (z, r) in enumerate(zuege):   # Rand: rund nach innen
        k_ = len(z); p, n = P_[o:o + k_], N_[o:o + k_]; j = i - (len(zuege) - len(M_))
        if j < 0: T = rand(z, teile, k)[1]
        else: C, nc, _ = M_[j]; T = C + nc * d - p; T = T - (T * n).sum(1)[:, None] * n; T /= np.linalg.norm(T, axis=1)[:, None]
        if j < 0: RAENDER.append((p, n, T, r))
        vor = np.arange(o, o + k_); tief = dicke if j < 0 else min(dicke, .0065)
        for a, u in [(math.radians(a), 0.) for a in ((22, 45, 68, 90) if r > .002 else (45, 90))] + [(math.pi / 2, .0030), (math.pi / 2, tief - r)]:
            pts.append(p + T * r * math.sin(a) - n * (r * (1 - math.cos(a)) + u)); no.append(n * math.cos(a) + T * math.sin(a)); jetzt = np.arange(basis, basis + k_); basis += k_
            for q in range(k_): e = (q + 1) % k_; fl += [[vor[q], vor[e], jetzt[e]], [vor[q], jetzt[e], jetzt[q]]]
            vor = jetzt
        o += k_
    v, no, f = np.concatenate(pts), np.concatenate(no), np.array(fl); q = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); dreh_um = (q * no[f].sum(1)).sum(1) < 0; f[dreh_um] = f[dreh_um][:, ::-1]
    return Netz(v, f.tolist(), m, None, no), M_
bu_ = np.vectorize(brust_unten); fk_ = lambda x: np.interp(x, FK[:, 0], FK[:, 1])
SL = np.array([abs(SCHULTER[0]), SCHULTER[1], SCHULTER[2]]); RA = .0565; NA = nrm((.994, .089, .068))   # Armöffnung: rund um eine Achse durch die Schulter, so gekippt, dass der Rand möglichst eben liegt
def zur_achse(p): q = p * [1, 1, 1]; q[:, 0] = abs(q[:, 0]); q = q - SL; return np.linalg.norm(q - (q @ NA)[:, None] * NA, axis=1), q @ NA
unten_ = lambda p: bu_(abs(p[:, 0])) - p[:, 1]; oben_ = lambda p: p[:, 1] - fk_(abs(p[:, 0])) + SPALT; arm_ = lambda p: RA - zur_achse(p)[0]
SCHRAUBEN = [(sx * x, y, R, r) for sx in (1, -1) for x, y, R, r in ((.0500, .5745, .0098, .0014), (.1330, .4560, .0040, .0008), (.0265, .4500, .0032, .0007), (.1430, .5180, .0032, .0007))]
schale_o, LOCH = schale([unten_, oben_, arm_, lambda p: -.055 - p[:, 2]], (-2.62, 2.62), (.385, OBEN), WEISS, 0., .0030, .016, .006, .0062, SCHRAUBEN)
print('Brust', len(schale_o.v), 'Punkte', len(schale_o.f), 'Dreiecke')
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
# Schrauben sitzen versenkt in ihren Löchern
rt = []
def senk(R):   # Senkkopf mit Ring und Innensechskant, Oberkante knapp unter der Schale
    return dreh([(R * 1.06, -.0052, SCHWARZ), (R * 1.02, -.0030, SCHWARZ), (R * .93, -.0024), (R * .90, -.0013), (R * .84, -.0009), (R * .70, -.0009), (R * .66, -.0013), (R * .64, -.0022, SCHWARZ), (R * .58, -.0022, SCHWARZ), (R * .55, -.0012, STAHL), (R * .50, -.0008, STAHL), (R * .36, -.0008, STAHL)], 40, METALL, 1, False) + dreh([(R * .36, -.0008), (R * .345, -.0030), (0, -.0034)], 6, GLANZ, 1, False)
for (C, n, _), (x, y, R, r) in zip(LOCH, SCHRAUBEN): rt.append(an(senk(R) if R > .006 else dreh([(R * 1.05, -.0040, SCHWARZ), (R * .96, -.0012), (R * .86, -.0007), (R * .52, -.0007), (R * .48, -.0018, GLANZ), (0, -.0018, GLANZ)], 26, STAHL, 1, False), C, n))
# Gelenkpfannen: ein Flansch aus dunklem Metall, der genau dem Rand der Armöffnung folgt, mit Stahllippe und Bolzen; dahinter die Gummischale der Kugel
def pfanne(p, n, T, r):
    s = np.sign(p[:, 0].mean()); c, ax = SL * [s, 1, 1], NA * [s, 1, 1]; q = p - c; h = q @ ax; hoch = float(np.quantile(h, .04)); q = q - h[:, None] * ax; e = q / np.linalg.norm(q, axis=1)[:, None]; k = len(p); R = []
    for t, u, m in ((-.0008, .0056, SCHWARZ), (.0005, .0050, SCHWARZ), (.0009, .0038, METALL), (.0015, .0031, METALL), (.0068, .0031, METALL), (.0072, .0026, STAHL), (.0079, .0019, STAHL), (.0091, .0019, STAHL), (.0098, .0027, STAHL), (.0102, .0062, SCHWARZ)): R.append((p + T * (r + t) - n * (r + u), m))
    l = R[-1][0]
    for b, ra, u in ((.30, .0455, -.0125), (.62, .0425, -.0195), (.88, .0360, -.0262), (1, .0230, -.0312), (1, .0085, -.0334)): R.append((l * (1 - b) + b * (c + ax * (hoch + u) + e * ra), GUMMI))
    v = np.concatenate([x for x, _ in R] + [(c + ax * (hoch - .0336))[None]]); f, m = [], []
    for j in range(1, len(R)):
        for i in range(k): g = (i + 1) % k; f.append([(j - 1) * k + i, (j - 1) * k + g, j * k + g, j * k + i]); m.append(R[j][1])
    f += [[(len(R) - 1) * k + i, (len(R) - 1) * k + (i + 1) % k, len(v) - 1] for i in range(k)]; m += [GUMMI] * k
    a = v[f[4 * k]]; 
    if np.cross(a[1] - a[0], a[2] - a[0]) @ n[0] < 0: f = [x[::-1] for x in f]
    bo = [an(inbus(.0018, .0010), p[i] + T[i] * (r + .0042) - n[i] * (r + .0032), n[i]) for i in np.round(np.linspace(0, k, 14, False)).astype(int)]
    return Netz(v, f, m) + summe(bo)
rt += [pfanne(*x) for x in RAENDER if abs(x[0][:, 0]).min() > .09]; print('Pfannen', len(RAENDER) - 1)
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
