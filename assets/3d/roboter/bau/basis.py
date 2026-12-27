"""Grundform laden (MakeHuman base mesh, CC0) + Ziele anwenden. Einheit: Meter, Y oben, Z nach vorn."""
import json, os, urllib.request
import numpy as np
Q = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quelle', '')   # wird beim ersten Lauf geladen, nicht im Repo
def hole(name, pfad):
    if not os.path.exists(D + name):
        os.makedirs(D, exist_ok=True); urllib.request.urlretrieve(Q + pfad, D + name)
    return open(D + name)
def lade():
    V, F, G, g = [], [], [], None
    for l in hole('base.obj', '3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '): F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]]); G.append(g)
    return np.array(V), F, np.array(G)
def ziel(V, name, k):
    for l in hole(name + '.target', 'targets/' + name.replace('_', '/') + '.target'):
        if l[0] in '#\n': continue
        a = l.split(); V[int(a[0])] += k * np.array([float(x) for x in a[1:4]])
def mensch():
    V, F, G = lade()
    ziel(V, 'macrodetails_caucasian-male-young', .55); ziel(V, 'macrodetails_asian-male-young', .25); ziel(V, 'macrodetails_african-male-young', .2)
    ziel(V, 'macrodetails_universal-male-young-maxmuscle-averageweight', .55)
    ziel(V, 'macrodetails_universal-male-young-averagemuscle-minweight', .25)
    ziel(V, 'macrodetails_proportions_male-young-averagemuscle-averageweight-idealproportions', .8)
    # freundlicher Ausdruck: Mundwinkel leicht oben, Augen etwas offener
    ziel(V, 'mouth_mouth-angles-up', .55); ziel(V, 'expression_units_caucasian_mouth-corner-puller', .22)
    for sd in 'rl': ziel(V, 'eyes_%s-eye-height2-incr' % sd, .55); ziel(V, 'eyes_%s-eye-scale-incr' % sd, .25)
    V = V * 0.1
    J = {}
    for n in set(G):
        if n.startswith('joint-'):
            idx = sorted({i for f, gg in zip(F, G) if gg == n for i in f}); J[n[6:]] = V[idx].mean(0)
    return V, F, G, J
def gewichte():
    return json.load(hole('default_weights.mhw', 'rigs/default_weights.mhw'))['weights']
