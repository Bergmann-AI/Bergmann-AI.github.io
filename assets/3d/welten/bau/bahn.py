"""n8n-Ansicht: eine Präzisions-Kugelbahn. Eine Messingschnecke hebt Kugeln hoch, oben rollen sie über polierte Schienen zu einer Weiche:
Stahlkugeln nach rechts in die Wendel, goldene nach links in den Trichter. Unten kommen beide zusammen und zurück zur Schnecke.
Ein Ablauf, der von selbst läuft und dabei sortiert. Jede Kugel rollt nach den Gesetzen der Physik: Die Zeiten rechnet dieses Skript aus
(Gefälle, Rollreibung), JavaScript liest sie nur ab. Maße in Metern, die Anlage ist rund 1 m hoch."""
from welt import *
W_ = Welt('bahn', [
    dict(o=(-1.45, 1.95, 1.55), z=(.05, .50, 0), b=.75, h=.75, w=56, g=0),     # Führungslicht, vorn links oben
    dict(o=(1.35, 1.30, -1.00), z=(.05, .50, 0), b=.30, h=1.2, w=92, g=1),     # warme Kante hinten rechts
    dict(o=(-1.35, .95, -1.05), z=(.05, .50, 0), b=.30, h=1.3, w=46, g=2),     # kühle Kante hinten links
    dict(o=(.05, 2.3, .10), z=(.05, .4, 0), b=1.3, h=.40, w=15, g=3),          # weiches Licht von oben
    dict(o=(1.20, .50, 3.2), z=(.05, .5, 0), b=2.2, h=1.4, w=5.0, g=3)],       # Aufheller vorn: ihn spiegeln Kugeln und Schienen
    farben=[(.98, .97, .95), (1, .80, .56), (.52, .74, 1), (.93, .97, 1)], himmel=(.010, .012, .016), boden=0., rueckton=(.94, .95, 1))
F = rx(90); g_ = 9.81
RB, RS, HALB = .0165, .0029, .0108                                             # Kugel, Schiene, halbe Spurweite
HUB = math.sqrt((RB + RS) ** 2 - HALB ** 2)                                    # so hoch liegt die Kugelmitte über den Schienenachsen
TX, TZ, RHO, P = -.400, -.050, .036, .0830                                     # Turm: Ort; Abstand der Kugeln von der Achse; Steigung der Schnecke
Y0, Y1, SOCKEL = .128, .918, .040                                              # Kugelmitte unten und dort, wo sie über die Kante kippt; Höhe der Grundplatte
N = 16                                                                         # Kugeln, abwechselnd Stahl und Gold
AX, AZ, AR = .300, .000, .098                                                  # Wendel (rechts)
BX, BZ, B0, B1 = -.105, .000, .150, .056                                       # Trichter (links): Mitte, Halbmesser oben und unten
# ------------------------------------------------------------------ Wege der Kugelmitte
def gleich(C, ds=.004):   # in gleiche Schritte teilen
    C = np.asarray(C, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); n = max(2, int(round(s[-1] / ds)) + 1); q = np.linspace(0, s[-1], n); return np.stack([np.interp(q, s, C[:, i]) for i in range(C.shape[1])], 1)
def glatt(C, sigma, ds=.004, fest=True):   # Kurve glätten, Enden bleiben stehen
    k = np.exp(-.5 * (np.arange(-60, 61) * ds / sigma) ** 2); k /= k.sum(); a, b = C[:1], C[-1:]; L = np.vstack([2 * a - C[60:0:-1], C, 2 * b - C[-2:-62:-1]]); return np.stack([np.convolve(L[:, i], k, 'valid') for i in range(C.shape[1])], 1)
def faden(p0, d0, p1, d1, k=1., n=60):   # weiche Verbindung (Hermite): Ort und Richtung an beiden Enden
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float); L = np.linalg.norm(p1 - p0) * k; d0, d1 = nrm(d0) * L, nrm(d1) * L; u = np.linspace(0, 1, n)[:, None]; return (2 * u ** 3 - 3 * u ** 2 + 1) * p0 + (u ** 3 - 2 * u ** 2 + u) * d0 + (3 * u ** 2 - 2 * u ** 3) * p1 + (u ** 3 - u ** 2) * d1
def hoch(plan, y0, y1, anfang=None, ende=None):   # Grundriss (x, z) -> Raumkurve mit gleichmäßigem Gefälle; anfang/ende: Gefälle an den Enden
    q = gleich(np.asarray(plan, float)); L = (len(q) - 1) * .004; u = np.linspace(0, 1, len(q)); m = (y1 - y0); a = m if anfang is None else -anfang * L; b = m if ende is None else -ende * L; y = (2 * u ** 3 - 3 * u ** 2 + 1) * y0 + (u ** 3 - 2 * u ** 2 + u) * a + (3 * u ** 2 - 2 * u ** 3) * y1 + (u ** 3 - u ** 2) * b; return np.column_stack([q[:, 0], y, q[:, 1]])
KX = TX + RHO; RK = .010 + HUB                                                 # x der Kugeln im Turm; Bogen über die Kante
heber = np.column_stack([np.full(80, KX), np.linspace(Y0, Y1, 80), np.full(80, TZ)])
w = np.radians(np.linspace(0, 90, 24)); kante = np.column_stack([KX + RK * (1 - np.cos(w)), Y1 + RK * np.sin(w), np.full(24, TZ)])
# M: oben vorn nach rechts, um die Kurve, hinten zurück bis zur Weiche
MY0 = Y1 + RK; WX, WZ = .108, -.128                                            # Drehpunkt der Weiche
mp = rund([(KX + RK, TZ), (-.285, TZ, .10), (-.205, .185, .12), (.505, .185, .155), (.505, -.225, .155), (WX, -.225, .085), (WX, WZ)], 0, 40)
M = hoch(mp, MY0, .842, .035, .075)
WL, WW = .076, 13.                                                             # Weiche: Länge, Ausschlag
def zweig(s): a = math.radians(WW); d = np.array([s * math.sin(a), math.cos(a)]); return np.array([WX, WZ]) + d * WL, d
YW0, YW1 = .834, .826                                                          # Kugelmitte auf der Weiche: vorn, hinten
def auf_weiche(s): p, d = zweig(s); u = np.linspace(0, 1, 20)[:, None]; q = (1 - u) * np.array([WX, WZ]) + u * p; return np.column_stack([q[:, 0], .842 + (YW0 - .842) * sst(0, .28, u[:, 0]) + (YW1 - YW0) * u[:, 0], q[:, 1]])
# A: Wendel rechts, 4 1/2 Umläufe, dann hinten entlang nach links, vor die Bahn und nach rechts
pa, da = zweig(1); w0 = 52.; wend = lambda w: np.array([AX - AR * math.cos(math.radians(w)), AZ + AR * math.sin(math.radians(w))]); zu_ = lambda w: (math.sin(math.radians(w)), math.cos(math.radians(w)))
A_plan1 = np.vstack([faden(pa, da, wend(w0), zu_(w0), 1.05), [wend(x) for x in np.arange(w0 + 3, 360 * 4 + 270, 3)]])
A_plan2 = np.array(rund([tuple(wend(270)), (-.075, AZ - AR), (-.120, -.165, .10), (-.255, -.165, .13), (-.255, .190, .15), (.215, .190)], .10, 40))
MERK = (.215, .190); YM = .292                                                 # hier treffen sich beide Zweige
YA = .404; A1 = hoch(A_plan1, YW1 - .004, YA, .10, .10); A2 = hoch(A_plan2, YA, YM + .006, .10, .060)
# B: Trichter links, der Halbmesser wird Umlauf für Umlauf kleiner
pb, db = zweig(-1); ub = 4.0; e0, e1 = 50., 360 * ub + 180
def trich(w): u = np.clip((w - e0) / (e1 - e0), 0, 1); r = B0 + (B1 - B0) * (u + .08 * np.sin(2 * math.pi * u) * 0); a = math.radians(w); return np.array([BX + r * math.cos(a), BZ + r * math.sin(a)])
B_plan1 = np.vstack([faden(pb, db, trich(e0), trich(e0 + 1) - trich(e0), 1.05), [trich(x) for x in np.arange(e0 + 3, e1 + .1, 3)]])
YB = .520; Bk1 = hoch(B_plan1, YW1 - .004, YB, .09, .11)
B_plan2 = np.vstack([faden(trich(e1), trich(e1) - trich(e1 - 1), (.060, .060), (.62, .78), 1.2), faden((.060, .060), (.62, .78), MERK, (1, 0), 1.0)[1:]])
B2 = hoch(B_plan2, YB, YM + .012, .22, .20)
# C: gemeinsam rechts herum, hinten zurück und von hinten an die Schnecke
cp = rund([MERK, (.505, .190, .16), (.505, -.215, .16), (KX, -.215, .095), (KX, TZ)], 0, 40)
C_ = hoch(cp, YM, Y0, .070, .030)
def fuege(*k): return glatt(gleich(np.vstack([k[0]] + [x[1:] for x in k[1:]])), .012)
wegM = fuege(kante, M); wegA = fuege(auf_weiche(1), A1, A2); wegB = fuege(auf_weiche(-1), Bk1, B2); wegC = glatt(C_, .012)
# ------------------------------------------------------------------ Physik: rollende Kugel, Reibung wächst mit dem Tempo
def fahrt(C, v0, c, vmin=.05):
    ds = np.linalg.norm(np.diff(C, axis=0), axis=1); gef = -np.diff(C[:, 1]) / ds; w2 = v0 * v0; v = [v0]
    for d, s in zip(ds, gef): w2 = max(w2 + (2 * 5 / 7 * g_ * s - 2 * c * w2) * d, vmin ** 2); v.append(math.sqrt(w2))
    v = np.array(v); t = np.concatenate([[0], np.cumsum(2 * ds / (v[1:] + v[:-1]))]); return t, v
CR = 2.35; tM, vM_ = fahrt(wegM, .055, CR, .055); tA, vA = fahrt(wegA, vM_[-1], CR)
lo, hi = .3, 9.                                                                # die Reibung im Trichter so, dass beide Zweige gleich lang dauern
for _ in range(50): mi = (lo + hi) / 2; tB, vB = fahrt(wegB, vM_[-1], mi); lo, hi = (mi, hi) if tB[-1] < tA[-1] else (lo, mi)
tC, vC = fahrt(wegC, vA[-1], CR); bremse = sst(tC[-1] - .5, tC[-1], tC)       # am Ende läuft die Kugel gegen die Schnecke und wartet
HT = (Y1 - Y0) / P; WART = .30; TAU = (tM[-1] + tA[-1] + tC[-1] + WART) / (N - HT)
print(f'  Wege {len(wegM) * .004:.2f} {len(wegA) * .004:.2f} {len(wegB) * .004:.2f} {len(wegC) * .004:.2f} m, Zeiten {tM[-1]:.2f} {tA[-1]:.2f} {tB[-1]:.2f} {tC[-1]:.2f} s, Tempo {vM_.max():.2f} {vA.max():.2f} {vB.max():.2f} {vC.max():.2f}, Reibung im Trichter {mi:.2f}, Takt {TAU:.3f} s')
JE = 40; takt = lambda C, t: np.stack([np.interp(np.arange(0, t[-1] + .5 / JE, 1 / JE), t, C[:, i]) for i in range(3)], 1)
# ------------------------------------------------------------------ Prüfen: kommt sich etwas zu nahe?
alle = [('heber', heber), ('M', wegM), ('A', wegA), ('B', wegB), ('C', wegC)]; pt = np.vstack([c for _, c in alle]); wer = np.concatenate([[i] * len(c) for i, (_, c) in enumerate(alle)]); lauf = np.concatenate([np.arange(len(c)) * .004 for _, c in alle])
from scipy.spatial import cKDTree
paare = cKDTree(pt).query_pairs(2 * RB + .012, output_type='ndarray'); d = pt[paare[:, 1]] - pt[paare[:, 0]]; i, j = wer[paare[:, 0]], wer[paare[:, 1]]; weit = (np.abs(lauf[paare[:, 0]] - lauf[paare[:, 1]]) > .09) | (i != j); d_ = np.linalg.norm(d, axis=1); ends = lambda q: np.minimum.reduce([np.linalg.norm(q - e, axis=1) for e in ((KX, Y0, TZ), (KX, Y1, TZ), wegM[-1], wegA[-1], wegB[-1])]) < .20
eng = weit & ~(ends(pt[paare[:, 0]]))
for k in np.flatnonzero(eng)[:: max(1, eng.sum() // 12)]: print('  eng:', alle[i[k]][0], alle[j[k]][0], np.round(pt[paare[k, 0]], 3), np.round(d[k], 3))
def frei(a, b, r=.004, ausser=()):   # Strebe von a nach b: Abstand zu allen Kugelbahnen
    a, b = np.asarray(a, float), np.asarray(b, float); q = a + (b - a) * np.linspace(0, 1, 60)[:, None]; dd, ii = cKDTree(pt).query(q); return float(dd.min() - RB - r), pt[ii[dd.argmin()]]
# ------------------------------------------------------------------ Schienen und Schwellen
def rahm(C, v):   # Fahrtrichtung, Lot auf die Schienen (Kurven sind so überhöht, dass die Kugel hineingedrückt wird), Querachse
    T = np.gradient(C, axis=0); ds = np.linalg.norm(T, axis=1)[:, None]; T = T / ds; K = np.gradient(T, axis=0) / ds; n = np.array([0, g_, 0]) + K * (v ** 2)[:, None]; n = glatt(n, .022); n -= T * (n * T).sum(1)[:, None]; n /= np.linalg.norm(n, axis=1)[:, None]; return T, n, np.cross(T, n)
def duenne(C, winkel=6.5, hoechst=.030):   # nur so viele Stützpunkte, wie die Biegung braucht
    T = np.diff(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; w = np.degrees(np.arccos(np.clip((T[1:] * T[:-1]).sum(1), -1, 1))); s = np.linalg.norm(np.diff(C, axis=0), axis=1); m = np.concatenate([[0], np.cumsum(np.maximum(np.concatenate([[0], w]) / winkel, s / hoechst))]); n = int(math.ceil(m[-1])) + 1; return np.unique(np.searchsorted(m, np.linspace(0, m[-1] - 1e-9, n)))
def schienen(C, n, b, von=0, bis=None, m=STAHL, r=RS, seg=8):
    bis = len(C) if bis is None else bis; L = [(C - n * HUB + s * b * HALB)[von:bis] for s in (-1, 1)]; return sum(rohr(l[duenne(l)], r, seg, m) for l in L)
U = np.array(rund([(-HALB, 0), (-HALB, -.0095), (HALB, -.0095), (HALB, 0)], .0062, 3))
def schwelle(C, n, b, i, r=.0017): return rohr(C[i] - n[i] * HUB + U[:, :1] * b[i] + U[:, 1:] * n[i], r, 6, STAHL, kappe=False)
def unten(C, n, i, t=.0095): return C[i] - n[i] * (HUB + t)
def bei(C, x=None, z=None, y=None, welche=0):   # Stelle auf einem Weg finden
    f = (C[:, 0] - x if x is not None else C[:, 2] - z); k = np.flatnonzero(np.sign(f[1:]) != np.sign(f[:-1])); k = k if y is None else sorted(k, key=lambda q: abs(C[q, 1] - y)); return int(k[welche])
teil = dict(fein=.05, eng=.010, winkel=60)
RM, RA, RBt, RC = [rahm(c, v) for c, v in ((wegM, vM_), (wegA, vA), (wegB, vB), (wegC, vC))]
nk = len(gleich(kante)); T, nM, bM = RM; w = np.clip(np.arange(len(wegM)) / (nk + 12), 0, 1); T0 = np.gradient(wegM, axis=0); T0 /= np.linalg.norm(T0, axis=1)[:, None]; quer = np.array([0, 0, 1.]); nk_ = np.cross(np.broadcast_to(quer, T0.shape), T0); nM = nM * sst(.7, 1, w)[:, None] + nk_ * (1 - sst(.7, 1, w))[:, None]; nM /= np.linalg.norm(nM, axis=1)[:, None]; bM = np.cross(T0, nM)   # über die Kante liegen die Schienen außen
heb = gleich(heber[heber[:, 1] > Y0 + .030]); HC = np.vstack([heb[:-1], wegM]); Hn = np.vstack([np.broadcast_to([-1., 0, 0], (len(heb) - 1, 3)), nM]); Hb = np.vstack([np.broadcast_to([0, 0, 1.], (len(heb) - 1, 3)), bM])
W_.dazu(schienen(HC, Hn, Hb), **teil)
nw = int(round(WL / .004)); eA, eB = len(wegA), len(wegB)
W_.dazu(schienen(wegA, RA[1], RA[2], nw + 1), **teil); W_.dazu(schienen(wegB, RBt[1], RBt[2], nw + 1, eB - 4), **teil); W_.dazu(schienen(wegC, RC[1], RC[2], 0), **teil)
for C, (T, n, b), a, e, ab in ((wegM, (T0, nM, bM), 30, len(wegM) - 2, .125), (wegA, RA, nw + 3, eA - 6, .106), (wegB, RBt, nw + 3, eB - 8, .106), (wegC, RC, 6, len(wegC) - 4, .125)):
    k = np.linspace(a, e, int(round((e - a) * .004 / ab)) + 1).round().astype(int); W_.dazu(sum(schwelle(C, n, b, q) for q in k), fein=.05, eng=.02, winkel=70)
# ------------------------------------------------------------------ Turm mit der Schnecke
for a in (90, 180, 270): W_.dazu(dreh([(0, SOCKEL), (.0034, SOCKEL), (.0034, .992), (0, .992)], 12, METALL).an((TX + .054 * math.cos(math.radians(a)), 0, TZ + .054 * math.sin(math.radians(a)))), fein=.06, winkel=50)
for y in (.165, .315, .465, .615, .765, .905): W_.dazu(ring(.0582, .0026, 44, 7, MESSING).an((TX, y, TZ)), fein=.05, winkel=70)
W_.dazu(dreh([(0, SOCKEL), (.0720, SOCKEL, .002), (.0720, .0520, .003), (.0660, .0545, .002), (.0640, .0545)], 72, SCHWARZ, n=3).an((TX, 0, TZ)) + dreh([(.0650, .0530), (.0668, .0545, .001), (.0660, .0585, .0015), (.0600, .0590, .001), (0, .0590)], 72, MESSING, n=2).an((TX, 0, TZ)), fein=.05, winkel=40)
W_.dazu(dreh([(0, .984), (.0600, .984, .0015), (.0635, .9865, .0015), (.0635, .9935, .002), (.0560, .9965, .003), (.0240, .9985, .006), (.0130, 1.0060, .004), (.0110, 1.0120, .002), (.0145, 1.0170, .004), (.0145, 1.0235, .004), (0, 1.0320)], 60, MESSING, n=4).an((TX, 0, TZ)), fein=.05, winkel=40)
DEL = RB / math.cos(math.atan(P / (2 * math.pi * RHO))) + .0014                # Kugelmitte über der Mitte des Schneckengangs
W_.knoten('schnecke', (TX, 0, TZ))
def gang(y0, y1, ri=.0085, ra=.0400, t=.0014, je=30):
    w = np.linspace(2 * math.pi * (y0 - Y0 + DEL) / P, 2 * math.pi * (y1 - Y0 + DEL) / P, int(round((y1 - y0) / P * je)) + 1); y = Y0 - DEL + P * w / (2 * math.pi); pr = [(ri, t), (.0250, t), (ra - .0006, t), (ra, t * .45), (ra, -t * .45), (ra - .0006, -t), (.0250, -t), (ri, -t)]; k = len(pr); auf = sst(0, 1.2, w - w[0]) * sst(0, .9, w[-1] - w)
    v = np.stack([np.stack([(ri + (r - ri) * (.25 + .75 * auf)) * np.cos(w), y + h, -(ri + (r - ri) * (.25 + .75 * auf)) * np.sin(w)], 1) for r, h in pr], 1); i, j = np.meshgrid(np.arange(len(w) - 1), np.arange(k - 1), indexing='ij'); q = np.stack([i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j], -1).reshape(-1, 4); d = np.stack([-np.sin(w), 0 * w + P / (2 * math.pi * RHO), -np.cos(w)], 1); return Netz(v.reshape(-1, 3), viereck(q), MESSING, np.repeat(d, k, 0))
W_.dazu(gang(.084, Y1 + .022), 'schnecke', fein=.05, eng=.012, winkel=40)
W_.dazu(dreh([(0, .058), (.0100, .058), (.0100, .086, .002), (.0088, .090), (.0088, .946), (.0100, .950, .002), (.0100, .984), (0, .984)], 24, METALL), 'schnecke', fein=.06, winkel=40)
W_.dazu(zahnrad(34, .0034, .0062, GOLD, .008, 5, .0070, .0060, .0150, .0008, n=0).an((0, .0635, 0), rx(-90)), 'schnecke', fein=.05, winkel=35)
RX, RZ = TX - (17 + 5.5) * .0034 * math.cos(math.radians(28)), TZ + (17 + 5.5) * .0034 * math.sin(math.radians(28))
W_.knoten('ritzel', (RX, 0, RZ)); W_.dazu(zahnrad(11, .0034, .0082, STAHL, .0025, 0, n=0).an((0, .0625, 0), rx(-90)) + dreh([(0, .052), (.0032, .052), (.0032, .0780, .001), (0, .0790)], 16, STAHL), 'ritzel', fein=.05, winkel=35)
W_.dazu(dreh([(0, SOCKEL), (.0230, SOCKEL), (.0230, .0560, .003), (.0170, .0590, .002), (0, .0590)], 40, SCHWARZ, n=3).an((RX, 0, RZ)) + dreh([(.0222, .0445), (.0242, .0455, .0005), (.0242, .0485, .0005), (.0222, .0495)], 40, MESSING, n=2).an((RX, 0, RZ)), fein=.05, winkel=40)
# ------------------------------------------------------------------ Weiche: ein kurzes Stück Schiene auf einem Drehteller
W_.knoten('weiche', (WX, 0, WZ)); u = np.linspace(-.004, WL - .003, 14); wc = np.column_stack([0 * u, YW0 + (YW1 - YW0) * np.clip(u / WL, 0, 1), u]); wn, wb = np.broadcast_to(nrm((0, 1, .105)), wc.shape), np.broadcast_to([-1., 0, 0], wc.shape)
W_.dazu(sum(rohr(wc - wn * HUB + s * wb * HALB, RS, 10, GOLD) for s in (-1, 1)) + sum(schwelle(wc, wn, wb, i, .0020).stoff(MESSING) for i in (3, 7, 11)), 'weiche', fein=.03, winkel=60)
W_.dazu(dreh([(0, -.0085), (.0120, -.0085, .001), (.0120, -.0040, .0015), (.0045, -.0020, .001), (.0045, .0030)], 30, MESSING, n=3).an((0, YW0 - HUB - .0095, 0)) + rohr([(0, YW0 - HUB - .0135, 0), (0, YW1 - HUB - .0125, WL * .62)], .0026, 8, MESSING) + kugel(.0052, 16, GOLD).an((0, YW1 - HUB - .0125, WL * .66)), 'weiche', fein=.04, winkel=50)
# ------------------------------------------------------------------ Pfosten und Arme
def pfosten(x, z, y, r=.0037, kopf=True):
    a, wo = frei((x, SOCKEL, z), (x, y, z), r)
    if a < .001: print('  Pfosten', x, z, 'zu nah', round(a, 4), np.round(wo, 3))
    pr = [(0, SOCKEL - .001), (.0170, SOCKEL - .001), (.0170, SOCKEL + .0030, .0012), (.0105, SOCKEL + .0050, .0015), (.0072, SOCKEL + .0140, .004), (r, SOCKEL + .0185)]; W_.dazu(dreh(pr, 28, MESSING, n=2).an((x, 0, z)), fein=.05, winkel=40)
    W_.dazu(dreh([(r, SOCKEL + .016), (r, y)] + ([] if kopf else [(0, y)]), 14, METALL).an((x, 0, z)), fein=.07, winkel=40)
    if kopf: W_.dazu(dreh([(r, y - .002), (r * 1.55, y - .001, .0008), (r * 1.55, y + .0035, .001), (r * .9, y + .0045, .0008), (r * 1.25, y + .0085, .002), (0, y + .0125)], 18, MESSING, n=3).an((x, 0, z)), fein=.05, winkel=45)
def arm(x, z, C, n, i, r=.0021, schelle=True, rp=.0037):   # vom Pfosten unter beide Schienen, sie liegen darauf auf
    T = nrm(C[min(i + 1, len(C) - 1)] - C[i - 1]); b = np.cross(T, n[i]); L = [C[i] - n[i] * (HUB + RS + r * .8) + s_ * b * HALB for s_ in (-1, 1)]; L.sort(key=lambda q: math.hypot(q[0] - x, q[2] - z)); nah, fern = L; u = nrm((fern - nah) * [1, 0, 1]); st = (fern[1] - nah[1]) / max(1e-6, math.hypot(*(fern - nah)[[0, 2]])); d = math.hypot(nah[0] - x, nah[2] - z); a = np.array([x, nah[1] - np.clip(st, -.35, .35) * d, z]); e = fern + (fern - nah) * .16
    W_.dazu(rohr([a, nah, e], r, 7, STAHL, kappe=False) + kugel(r, 8, STAHL).an(e), fein=.05, eng=.02, winkel=60)
    if schelle: W_.dazu(dreh([(rp, -.0044), (rp * 1.85, -.0044, .0010), (rp * 1.85, .0044, .0010), (rp, .0044)], 16, MESSING, n=2).an(a), fein=.05, winkel=45)
pfosten(AX, AZ, .800); pfosten(BX, BZ, .800)
for C, n, x, z, von, bis, st, ver in ((wegA, RA[1], AX, AZ, nw + 40, int(len(gleich(A1)) + nw), 120., 20), (wegB, RBt[1], BX, BZ, nw + 40, int(len(gleich(Bk1)) + nw), 120., 80)):   # Arme zu jedem Umlauf, wie bei einer Wendeltreppe
    a = np.unwrap(np.arctan2(C[von:bis, 2] - z, C[von:bis, 0] - x)); s = np.sign(a[-1] - a[0]); k = (a - a[0]) * s / math.radians(st) + ver / st; q = np.flatnonzero(np.floor(k[1:]) > np.floor(k[:-1])) + von
    for i in q: arm(x, z, C, n, int(i), schelle=True)
VO, HI = .185 + .040, -.225 - .036
def traeger(x, z, *an):   # ein Pfosten trägt mehrere Bahnen: an = (Weg, Lot, Stelle)
    y = max(C[i][1] for C, n, i in an); pfosten(x, z, y - .010)
    for C, n, i in an: arm(x, z, C, n, i)
iM = lambda **k: bei(wegM, **k); iA = lambda **k: bei(wegA, **k); iC = lambda **k: bei(wegC, **k)
traeger(-.120, VO, (wegM, nM, iM(x=-.120, y=.94)), (wegA, RA[1], iA(x=-.120, y=.33)))
traeger(.345, VO, (wegM, nM, iM(x=.345, y=.90)), (wegC, RC[1], iC(x=.345, y=.28)))
traeger(.545, -.020, (wegM, nM, iM(z=-.020, y=.88)), (wegC, RC[1], iC(z=-.020, y=.24)))
traeger(.300, HI, (wegM, nM, iM(x=.300, y=.85)), (wegC, RC[1], iC(x=.300, y=.21)))
traeger(-.180, -.250, (wegC, RC[1], iC(x=-.180, y=.15)))
traeger(-.292, .010, (wegA, RA[1], iA(z=.010, y=.35)), (wegM, nM, iM(x=-.262, y=.95)))
traeger(.030, -.174, (wegA, RA[1], iA(x=.030, y=.38)))
pfosten(WX, WZ, YW0 - HUB - .0185, .0050, False)
# ------------------------------------------------------------------ Stationen: Ringe aus Messing, durch die jede Kugel rollt; eine Klappe schwingt mit
tore = []
def station(name, weg, C, n, T, t, i):
    p, ty = C[i], T[i] - np.array([0, 1, 0]) * T[i][1]; ty = nrm(ty); R = np.stack([np.cross([0, 1, 0], ty), [0, 1, 0], ty], 1); tore.append(dict(n=name, w=weg, t=round(float(t[i]), 4)))   # z = Fahrtrichtung
    W_.dazu((dreh([(.0290, -.0062), (.0300, -.0072, .0006), (.0395, -.0072, .0016), (.0412, -.0050, .001), (.0412, .0050, .001), (.0395, .0072, .0016), (.0300, .0072, .0006), (.0290, .0062)], 56, MESSING, n=2) + dreh([(.0290, .0063), (.0290, -.0063)], 40, SCHWARZ)).an(R=F).an(p, R), fein=.05, eng=.010, winkel=40)
    for s in (1, -1): W_.dazu(dreh([(.0325, .0070), (.0378, .0070), (.0378, .0077, .0003), (.0325, .0077, .0003), (.0325, .0070)][::-1] if False else [(.0378, .0070), (.0378, .0077, .0003), (.0325, .0077, .0003), (.0325, .0070)], 56, SCHWARZ, n=1).an(R=rx(90 * s)).an(p, R), fein=.05, winkel=40)
    W_.dazu(dreh([(0, -.0125), (.0021, -.0125), (.0021, .0125), (0, .0125)], 12, STAHL).an(R=rz(90)).an(p + [0, .0262, 0], R) + sum(dreh([(.0024, -.0300), (.0024, -HUB - RS + .0006)], 10, MESSING).an((s_ * HALB, 0, 0)).an(p, R) for s_ in (-1, 1)) + dreh([(0, .0262), (.0024, .0262), (.0024, .0305)], 10, STAHL).an(p, R), fein=.05, winkel=50)
    W_.knoten(name, p + np.array([0, .0262, 0]), R=R); bl = np.array(rund([(-.0085, .0015), (-.0085, -.0190, .006), (0, -.0265, .006), (.0085, -.0190, .006), (.0085, .0015)], .001, 4, True)); W_.dazu(platte(bl, (), .0014, .0004, EMAIL, 1).an((0, 0, -.0007)), name, fein=.05, winkel=40, schatten=False)
    return p
station('tor1', 'M', wegM, nM, T0, tM, iM(x=.110, y=.92)); station('tor2', 'M', wegM, nM, T0, tM, iM(x=.330, y=.86)); station('tor3', 'C', wegC, RC[1], RC[0], tC, iC(x=.110, y=.18)); station('tor4', 'A', wegA, RA[1], RA[0], tA, iA(x=.030, y=.31))
# ------------------------------------------------------------------ Kugeln
for k in range(5): W_.knoten(f'x{k}', (0, -1 - N - k, 0)); W_.dazu(kugel(RB, 26, RUBIN).wert(1.), f'x{k}', fein=.5, schatten=False)   # die losgeschickten Kugeln des Besuchers
for k in range(N): W_.knoten(f'b{k}', (0, -1 - k, 0)); W_.dazu(kugel(RB, 26, GOLD if k % 2 else CHROM).wert(1.), f'b{k}', fein=.5, schatten=False)
# ------------------------------------------------------------------ Grundplatte, Boden, Wand
W_.dazu(platte(rechteck(1.200, .620, .075, 10, (.040, .010)), [rechteck(1.12, .54, .03, 3, (.040, .010))], .0140, .0030, SCHWARZ, 3, hinten=False).an((0, 0, 0), rx(-90)), fein=.10, eng=.02, winkel=40)
W_.dazu(platte(rechteck(1.170, .590, .062, 14, (.040, .010)), [rechteck(1.060, .480, .02, 3, (.040, .010))], SOCKEL - .0135, .0050, HOLZ, 4, hinten=False).an((0, .0135, 0), rx(-90)), fein=.12, eng=.02, winkel=40)
def gitter(b, t, nx, nz, m): u, v = np.linspace(-b / 2, b / 2, nx), np.linspace(-t / 2, t / 2, nz); X, Z = [a.ravel() for a in np.meshgrid(u, v, indexing='ij')]; i, j = np.meshgrid(np.arange(nx - 1), np.arange(nz - 1), indexing='ij'); return Netz(np.stack([X, 0 * X, Z], 1), viereck(np.stack([i * nz + j, i * nz + j + 1, (i + 1) * nz + j + 1, (i + 1) * nz + j], -1).reshape(-1, 4)), m)
W_.dazu(gitter(1.068, .488, 78, 36, HOLZ).an((.040, SOCKEL - .0001, -.010)), fein=.06, eng=.06, winkel=40); W_.karte((-.545, .625), (-.305, .285), (SOCKEL - .0005, SOCKEL + .0012))      # Schatten der Bahn auf dem Holz: ein eigenes Lichtbild
W_.dazu(platte(rechteck(1.0680, .4880, .024, 6, (.040, .010)), [rechteck(1.0590, .4790, .0195, 6, (.040, .010))], .0007, .0002, MESSING, 1, hinten=False).an((0, SOCKEL - .0001, 0), rx(-90)), fein=.10, eng=.03, winkel=40)
W_.dazu(dreh([(r, -.0005) for r in (2.6, 1.5, .95, .62, .42, .28, .18, .10, .05, 0)], 56, BODEN).an((.04, 0, 0)), winkel=20, fein=.40, eng=.014)
W_.dazu(gitter(3.6, 2.4, 25, 17, BETON).an((.05, 1.19, -1.25), F), fein=.20, eng=.030, ebene='hinten')
W_.stellungen = [{}] + [{'schnecke': ry(a)} for a in (90, 180, 270)]
r4 = lambda C, t: np.round(takt(C, t), 4).ravel().tolist()
W_.mehr.update(n=N, takt=round(TAU, 5), je=JE, rb=RB, heber=[KX, TZ, Y0, Y1], hebezeit=round(HT * TAU, 4), wart=WART, wege=dict(M=r4(wegM, tM), A=r4(wegA, tA), B=r4(wegB, tB), C=r4(wegC, tC)), zeiten=[round(float(t[-1]), 4) for t in (tM, tA, tB, tC)], weiche=dict(w=WW, t=[round(float(tM[-1]), 4), round(float(np.interp(WL, np.arange(len(wegA)) * .004, tA)), 4)]), tore=tore)
if __name__ == '__main__': W_.backe(int(os.environ.get('PUNKTE', 112000)), weit=.12, M=192).feld(900000, ohne=('b', 'x')).packe(sys.argv[1])
