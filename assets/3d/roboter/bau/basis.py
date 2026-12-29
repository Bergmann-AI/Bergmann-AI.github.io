"""Grundform laden (MakeHuman base mesh, CC0) + Ziele anwenden. Einheit: Meter, Y oben, Z nach vorn."""
import json, os, urllib.request
import numpy as np
Q = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quelle', '')   # wird beim ersten Lauf geladen, nicht im Repo
def hole(name, pfad):
    if not os.path.exists(D + name):
        os.makedirs(D, exist_ok=True); neu = f'{D}{name}.{os.getpid()}'; urllib.request.urlretrieve(Q + pfad, neu); os.replace(neu, D + name)   # erst ganz laden, dann hinlegen
    return open(D + name)
def lade():
    V, F, G, g = [], [], [], None
    for l in hole('base.obj', '3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '): F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]]); G.append(g)
    return np.array(V), F, np.array(G)
def delta(name, n):
    """Verschiebung je Punkt aus einem Formziel (Dezimeter wie im Grundmodell)"""
    R = np.zeros((n, 3))
    for l in hole(name + '.target', 'targets/' + name.replace('_', '/') + '.target'):
        if l[0] in '#\n': continue
        a = l.split(); R[int(a[0])] += [float(x) for x in a[1:4]]
    return R
def mensch():
    V, F, G = lade(); n = len(V); ziel = lambda name, k: V.__iadd__(k * delta(name, n))
    ziel('macrodetails_caucasian-male-young', .55); ziel('macrodetails_asian-male-young', .25); ziel('macrodetails_african-male-young', .2)
    ziel('macrodetails_universal-male-young-maxmuscle-averageweight', .55)
    ziel('macrodetails_universal-male-young-averagemuscle-minweight', .25)
    ziel('macrodetails_proportions_male-young-averagemuscle-averageweight-idealproportions', .8)
    # ruhiges Gesicht: Mundwinkel kaum angehoben, Augen etwas offener, Nase schmaler
    ziel('mouth_mouth-angles-up', .22); ziel('nose_nose-width1-decr', .35)
    for sd in 'rl': ziel('eyes_%s-eye-height2-incr' % sd, .55); ziel('eyes_%s-eye-scale-incr' % sd, .30); ziel('cheek_%s-cheek-bones-incr' % sd, .25)
    V = V * 0.1
    # Kopfform: Schädel etwas breiter und flacher, Schläfen gefüllt; Lippen geschlossen (die Fuge bleibt als Schatten)
    st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    x, y, z = V[:, 0].copy(), V[:, 1].copy(), V[:, 2].copy(); kopf = st(.715, .80, y)
    V[:, 0] = x * (1 + .065 * kopf) + np.sign(x) * st(.045, .065, abs(x)) * (.0046 * np.exp(-((y - .828) / .020) ** 2) + .0030 * np.exp(-((y - .875) / .018) ** 2)) * st(-.06, -.02, z) * (1 - st(.075, .115, z))
    V[:, 1] = np.where(y > .84, .84 + (y - .84) * .935, y)
    # Schädeldach: über den Brauen geht der Kopf weich in eine glatte, runde Kuppel über (Superellipse)
    W0, HALB, N_ = np.array([0, .815, .0515]), np.array([.0764, .0885, .1005]), 2.25
    q = V - W0; l = np.linalg.norm(q, axis=1); v_ = st(.055, .105, V[:, 2]); k = st(.792 + .034 * v_, .838 + .028 * v_, V[:, 1]) * (abs(V[:, 0]) < .12)   # an den Schläfen beginnt sie tiefer als im Gesicht
    r_ = (np.abs(q / np.maximum(l, 1e-9)[:, None] / HALB) ** N_).sum(1) ** (-1 / N_); V = V + (q * (r_ / np.maximum(l, 1e-9))[:, None] - q) * k[:, None]
    d = np.hypot(y - .7331, (z - (.1535 - 14 * x * x)) * .8); fern = np.exp(-(d / .0042) ** 2) * (1 - st(.019, .024, abs(x))) * (z > .12)
    V[:, 1] -= .00072 * fern * np.tanh((y - .7331) / .0002)
    J = {}
    for g in set(G):
        if g.startswith('joint-'):
            idx = sorted({i for f, gg in zip(F, G) if gg == g for i in f}); J[g[6:]] = V[idx].mean(0)
    # Lidschlag (Oberlid und Unterlid schließen sich) und Lippen, je Punkt
    lid = .1 * (delta('expression_units_caucasian_eye-left-closure', n) + delta('expression_units_caucasian_eye-right-closure', n))
    li = [np.linalg.norm(delta('mouth_mouth-%slip-volume-incr' % s, n), axis=1) for s in ('upper', 'lower')]
    lippe = np.clip(sum(x / x.max() for x in li) * 1.5, 0, 1)
    return V, F, G, J, lid, lippe
