"""Schwellen finden: V(x) = S(a + b·x), S = weiche Stufe von 0 bis 1. Ein Schatten, der über einen Punkt wandert, ist genau so eine Schwelle."""
import numpy as np
def S(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def passe(V, W, X, runden=60, grenze=8.):
    """V, W: (Punkte, Proben), X: (Proben, k) für alle gleich oder (Punkte, Proben, k). Gewichtete kleinste Quadrate (Levenberg-Marquardt), Ergebnis (Punkte, k + 1)"""
    n, m = V.shape; X = np.broadcast_to(X, (n, m, X.shape[-1])); J0 = np.concatenate([np.ones((n, m, 1)), X], 2).astype('f4'); k = J0.shape[2]; W = (W / np.maximum(W.max(1, keepdims=True), 1e-6)).astype('f4') + 1e-3; V = V.astype('f4')
    T = .5 + (V - .5) * .75; H = np.einsum('nm,nmi,nmj->nij', W, J0, J0) + np.eye(k, dtype='f4') * 1e-3; p = np.linalg.solve(H, np.einsum('nm,nmi,nm->ni', W, J0, T)[..., None])[..., 0]
    fehler = lambda p: (W * (S(np.einsum('nmi,ni->nm', J0, p)) - V) ** 2).sum(1); e = fehler(p); lam = np.full(n, 1e-2, 'f4')
    for _ in range(runden):
        t = np.einsum('nmi,ni->nm', J0, p); r = V - S(t); u = np.clip(t, 0, 1); g = 6 * u * (1 - u); g = np.maximum(g, .30 * np.exp(-np.maximum(0, np.abs(t - .5) - .5) * 2)); g = np.where(((t > 1) & (r > -1e-3)) | ((t < 0) & (r < 1e-3)), 0, g)   # draußen zieht nur, was falsch liegt
        J = J0 * g[..., None]; H = np.einsum('nm,nmi,nmj->nij', W, J, J); b = np.einsum('nm,nmi,nm->ni', W, J, r); H = H + np.eye(k, dtype='f4') * (lam[:, None, None] * (np.trace(H, axis1=1, axis2=2)[:, None, None] / k + 1e-4) + 1e-6); q = np.clip(p + np.linalg.solve(H, b[..., None])[..., 0], -grenze, grenze)
        f = fehler(q); ok = f < e; p = np.where(ok[:, None], q, p); e = np.where(ok, f, e); lam = np.where(ok, np.maximum(lam * .4, 1e-4), np.minimum(lam * 4, 1e4))
    return p
