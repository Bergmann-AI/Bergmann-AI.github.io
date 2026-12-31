"""Schwellen finden: V(x) = S(a + b·x), S = weiche Stufe von 0 bis 1. Ein Schatten, der über einen Punkt wandert, ist genau so eine Schwelle."""
import numpy as np, multiprocessing as mp
def S(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def passe(V, W, X, runden=60, grenze=8., zug=0., um=None):
    """V, W: (Punkte, Proben), X: (Proben, k) für alle gleich oder (Punkte, Proben, k). Gewichtete kleinste Quadrate (Levenberg-Marquardt), Ergebnis (Punkte, k + 1). zug: zieht b zur Null, wo die Proben es nicht festlegen (glatter, packt kleiner);
    um (Punkte, k + 1): stattdessen zu diesen Werten ziehen, z. B. zum Mittel der Nachbarn"""
    n, m = V.shape; X = np.broadcast_to(X, (n, m, X.shape[-1])); J0 = np.concatenate([np.ones((n, m, 1)), X], 2).astype('f4'); k = J0.shape[2]; W = (W / np.maximum(W.max(1, keepdims=True), 1e-6)).astype('f4') + 1e-3; V = V.astype('f4')
    T = .5 + (V - .5) * .75; H = np.einsum('nm,nmi,nmj->nij', W, J0, J0) + np.eye(k, dtype='f4') * 1e-3; p = np.linalg.solve(H, np.einsum('nm,nmi,nm->ni', W, J0, T)[..., None])[..., 0]
    Z = np.r_[0 if um is None else zug, np.full(k - 1, zug)].astype('f4'); p = p if um is None else um.astype('f4'); um = 0 if um is None else um.astype('f4'); fehler = lambda p: (W * (S(np.einsum('nmi,ni->nm', J0, p)) - V) ** 2).sum(1) + (Z * (p - um) ** 2).sum(1); e = fehler(p); lam = np.full(n, 1e-2, 'f4')
    for _ in range(runden):
        t = np.einsum('nmi,ni->nm', J0, p); r = V - S(t); u = np.clip(t, 0, 1); g = 6 * u * (1 - u); g = np.maximum(g, .30 * np.exp(-np.maximum(0, np.abs(t - .5) - .5) * 2)); g = np.where(((t > 1) & (r > -1e-3)) | ((t < 0) & (r < 1e-3)), 0, g)   # draußen zieht nur, was falsch liegt
        J = J0 * g[..., None]; H = np.einsum('nm,nmi,nmj->nij', W, J, J); b = np.einsum('nm,nmi,nm->ni', W, J, r) - Z * (p - um); H = H + np.diag(Z) + np.eye(k, dtype='f4') * (lam[:, None, None] * (np.trace(H, axis1=1, axis2=2)[:, None, None] / k + 1e-4) + 1e-6); q = np.clip(p + np.linalg.solve(H, b[..., None])[..., 0], -grenze, grenze)
        f = fehler(q); ok = f < e; p = np.where(ok[:, None], q, p); e = np.where(ok, f, e); lam = np.where(ok, np.maximum(lam * .4, 1e-4), np.minimum(lam * 4, 1e4))
    return p
def ruhig(a, t, runden):   # Mittel der Nachbarn
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); z = np.maximum(np.bincount(e[:, 0], minlength=len(a)), 1)
    for _ in range(runden): a = .5 * a + .5 * np.stack([np.bincount(e[:, 0], a[e[:, 1], k], minlength=len(a)) for k in range(a.shape[1])], 1) / z[:, None]
    return a
def _stueck(x): i, um, zug, runden = x; X, V, W = _P; return passe(V[i], W[i], X[i], runden, 4., zug, um)
def passe_ruhig(X, V, W, teile, zug=.01, ruhe=(.1, .2, .4, .6)):
    """Wie passe, aber Nachbarn halten zusammen: erst jeder Punkt für sich, dann im Wechsel Nachbarn mitteln und noch einmal anpassen (ruhe: wie fest).
    So bekommt eine Schattenkante eine ruhige Linie statt Flecken. teile = [(Punkte von bis, Dreiecke)], rechnet auf vier Kernen"""
    global _P; _P = X, V, W; stuecke = np.array_split(np.arange(len(V)), 32)
    with mp.get_context('fork').Pool(4) as pool:
        rechne = lambda um, z, r: np.concatenate(pool.map(_stueck, [(i, None if um is None else um[i], z, r) for i in stuecke], chunksize=1)); p = rechne(None, zug, 40)
        for z in ruhe: p = rechne(np.concatenate([ruhig(p[i], t, 3) for i, t in teile]), z, 12)
    return p.astype('f4')
def abweichung(p, X, V, W): return ((S(p[:, :1] + np.einsum('nmi,ni->nm', X, p[:, 1:])) - V) ** 2 * W).sum(1), W.sum(1)
FEIN = np.array([.007, .24, .08, .24, .13, .02, .10, .08])   # so viel darf das Licht an einem Punkt daneben liegen, je Material (WEISS, SCHWARZ, METALL, GUMMI, ROT, AUGE, STAHL, GLANZ)
def runde(p, X, W, fein, grenze=4.):
    """In Stufen von grenze/127 runden, je Punkt so grob, wie man es nicht sieht. Wo eine Lampe ganz frei oder ganz verdeckt ist, reichen grobe
    Zahlen (packt viel kleiner), nur im Halbschatten braucht es feine; zu grob gibt Wolken auf glatten Flächen. fein: erlaubter Fehler je Punkt"""
    q = np.clip(p / grenze * 127, -127, 127); w = W / (W.max(1, keepdims=True) + .02 * np.quantile(W.max(1), .98)); t = p[:, :1] + np.einsum('nmi,ni->nm', X, p[:, 1:]); V = S(t); u = np.clip(t, 0, 1); g = (w * 6 * u * (1 - u)) ** 2 + 1e-6; g /= g.sum(1, keepdims=True); aus = np.round(q); offen = np.arange(len(p)); grob = lambda x, s: np.clip(np.round(x / s) * s, -(127 // s) * s, 127 // s * s)
    for sb, sa in ((64, 32), (32, 32), (32, 16), (16, 16), (16, 8), (8, 8), (8, 4), (4, 4), (4, 2), (2, 2), (2, 1)):
        Xi = X[offen]; b = grob(q[offen, 1:], sb); a = grob(q[offen, :1] + (g[offen] * np.einsum('nmi,ni->nm', Xi, q[offen, 1:] - b)).sum(1, keepdims=True), sa)   # was beim Runden der Richtung verloren geht, gleicht die erste Zahl aus
        ok = (np.abs(S((a + np.einsum('nmi,ni->nm', Xi, b)) * grenze / 127) - V[offen]) * w[offen]).max(1) < fein[offen]; aus[offen[ok]] = np.concatenate([a, b], 1)[ok]; offen = offen[~ok]
    return aus.astype('i1')
