"""Modell verpacken: zwischen/*.pkl -> roboter.bin + roboter.json. Was niemand sieht, fällt weg; Nachbarn stehen beieinander (packt besser, zeichnet schneller)."""
import json, gzip, pickle, sys, os, time, math, numpy as np
t0 = time.time(); GROB = 'GROB' in os.environ
K = pickle.load(open('zwischen/koerper.pkl', 'rb')); A = pickle.load(open('zwischen/arm.pkl', 'rb')); KN = {**K['knoten'], **A['knoten'], '_': {**K['knoten']['_'], **A['knoten']['_'], 'sgn': -1}}; L = pickle.load(open('zwischen/licht_grob.pkl' if GROB else 'zwischen/licht.pkl', 'rb'))
KNOCHEN = {'koerper': ['rumpf', 'hals', 'kopf', 'auge_r', 'auge_l'], 'arm': ['oberarm', 'ellbogen', 'unterarm', 'hand'] + ['f%d%d' % (i, k) for i in (1, 2, 3, 4, 5) for k in (1, 2, 3)]}
WEISS, SCHWARZ, METALL, GUMMI, ROT, AUGE, STAHL, GLANZ = range(8); LIDMASS = .04; KP = np.array(KN['kopf']['p']); AUG = np.array(KN['auge']['p']); GRENZE = 4.
L.setdefault('beuge', [1.393, 1.701]); TISCH = pickle.load(open('zwischen/tisch.pkl', 'rb'))   # Schatten auf den Armen am Schreibtisch (tisch.py), rechter und linker Arm
def ruhig(a, t, runden):   # über die Nachbarn mitteln
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); z = np.bincount(e[:, 0], minlength=len(a))[:, None]
    for _ in range(runden): a = np.where(z > 0, .5 * a + .5 * np.stack([np.bincount(e[:, 0], a[e[:, 1], k], minlength=len(a)) for k in range(a.shape[1])], 1) / np.maximum(z, 1), a)
    return a
def okta(n, k=2047): e = n / np.abs(n).sum(1)[:, None]; u = np.where(e[:, 2:] < 0, (1 - np.abs(e[:, [1, 0]])) * np.where(e[:, :2] >= 0, 1, -1), e[:, :2]); return np.round(u * k).astype(int)
def ordne(t, n):
    """Reihenfolge der Dreiecke für den Grafikspeicher (Tipsify): Nachbarn stehen beieinander, das zeichnet schneller und packt besser"""
    ab = np.zeros(n + 1, int); np.add.at(ab, t.ravel() + 1, 1); ab = np.cumsum(ab); an = np.argsort(t.ravel(), kind='stable') // 3; ab, an, T = ab.tolist(), an.tolist(), t.tolist(); L = [ab[i + 1] - ab[i] for i in range(n)]; C = [0] * n; D = []; E = [False] * len(T); O = []; f, s, i, g = 0, 17, 1, 16
    while f >= 0:
        N = []
        for x in an[ab[f]:ab[f + 1]]:
            if E[x]: continue
            E[x] = True; O.append(x)
            for v in T[x]:
                D.append(v); N.append(v); L[v] -= 1
                if s - C[v] > g: C[v] = s; s += 1
        b, best = -1, -1
        for v in N:
            if L[v] > 0:
                p = s - C[v] if s - C[v] + 2 * L[v] <= g else 0
                if p > best: best, b = p, v
        if b < 0:
            while D:
                d = D.pop()
                if L[d] > 0: b = d; break
            else:
                while i < n and L[i] <= 0: i += 1
                b = i if i < n else -1
        f = b
    return t[O]
s8 = lambda x: np.clip(np.round(np.asarray(x) / GRENZE * 127), -127, 127).astype(int)   # Schwellen -4..4
PS, R2, BS = 40e-6, 2, 4   # Stufen: Orte auf 0,04 mm, Umgebungslicht nach zwei Runden Glätten in 64 Stufen
stufig = lambda x, s=BS, m=255: np.clip(np.round(np.asarray(x) * m / s) * s, 0, m - m % s).astype(int)
w8 = lambda x, g: stufig(np.sqrt(np.clip(np.asarray(x) / g, 0, 1)))   # Wurzel: genauer im Dunkeln
def buendel(teile, wer):   # Teile aneinanderhängen: Knochen, Punkte …, Nummer des ersten Punkts
    o = 0; r = []
    for name, (kn, p, n, m, a, t, d) in teile.items():
        if wer(name, kn): r.append((name, kn, p, n, m, a, t, d, slice(o, o + len(p))))
        o += len(p)
    return r
def richtung8(d): e = okta(np.where(np.linalg.norm(d, axis=1)[:, None] > .5, d, [[0, 0, 1.]]), 32767) + 32768; return np.where(np.linalg.norm(d, axis=1)[:, None] > .5, e, 0)   # Drehrichtung (gebürstetes Metall), 0 = keine
def presse(b):   # gzip, das jeder Browser auspackt; mit zopfli (pip install zopfli) noch etwas kleiner
    try: import zopfli.gzip as z; return z.compress(b, numiterations=int(os.environ.get('RUNDEN', 5)), blocksplittingmax=40)
    except ImportError: return gzip.compress(b, 9, mtime=0)
# ------------------------------------------------------------------ Was sieht man überhaupt? Sehstrahlen aus allen Richtungen, aus denen eine Kamera auf der Seite schauen kann (Erde, Büro, Drehen mit der Maus)
def strahlen(p, t, start, richtung):
    """welche Dreiecke zeigen einem Strahl zuerst ihre Vorderseite (Rückseiten zeichnet der Browser nicht, da geht der Blick hindurch)"""
    from embreex.rtcore_scene import EmbreeScene; from embreex.mesh_construction import TriangleMesh
    e = EmbreeScene(); TriangleMesh(e, p[t].astype('f4')); ng = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); da = np.zeros(len(t), bool)
    for s, d in zip(start, richtung):
        for _ in range(8):
            h = e.run(s.astype('f4'), d.astype('f4'), output=True); i = h['primID'].astype(int); j = i >= 0; s, d, i, w = s[j], d[j], i[j], h['tfar'][j]; vorn = (ng[i] * d).sum(1) < 0; da[i[vorn]] = True; j = ~vorn
            if not j.any(): break
            s = s[j] + d[j] * (w[j][:, None] + 2e-5); d = d[j]
    return da
def weiten(t, da, n):   # Nachbarn dazu: Strahlen treffen nicht jedes kleine Dreieck
    q = np.zeros(n, bool); q[t[da].ravel()] = True; return q[t].any(1)
def koerper_gesehen():
    from backen import stelle_koerper; from licht import nrm
    da = None; gx, gy = np.meshgrid(np.linspace(-1, 1, 520), np.linspace(-1, 1, 620)); zz = np.random.default_rng(1)
    for a, haltung in enumerate([(-.70, .08), (0, .15), (.70, .30), (-.3, .72), (.4, -.25)]):
        T = stelle_koerper(*haltung); o = np.cumsum([0] + [len(x[0]) for x in T]); p = np.concatenate([x[0] for x in T]); t = np.concatenate([x[2] + k for x, k in zip(T, o)]); S_, R_ = [], []
        for w in range(-80, 60, 20):
            for h in (-6, 7, 20):
                w_, h_ = math.radians(w + 4 * a - 8), math.radians(h + a - 2); d = np.array([math.sin(w_) * math.cos(h_), math.sin(h_), math.cos(w_) * math.cos(h_)]); u = nrm(np.cross((0, 1, 0), d)); v = np.cross(d, u); s = np.array([0, .60, 0]) + d * 1.7
                q = -d + ((gx + zz.uniform(-1, 1, gx.shape) / 520) * .20)[..., None] * u + ((gy + zz.uniform(-1, 1, gy.shape) / 620) * .27)[..., None] * v; q = q.reshape(-1, 3); R_.append(q / np.linalg.norm(q, axis=1)[:, None]); S_.append(np.broadcast_to(s, q.shape).copy())
        x = strahlen(p, t, S_, R_); da = x if da is None else da | x
    aus, k = {}, 0
    for name, (kn, p, n, m, a, t, d) in K['teile'].items(): aus[name] = weiten(t, da[k:k + len(t)], len(p)); k += len(t)
    return aus
def arm_gesehen():   # der Arm bewegt sich frei: jedes Teil für sich, aus allen Richtungen
    from licht import kugelrichtungen, nrm
    aus = {}; g = np.linspace(-1, 1, 230); gx, gy = [x.ravel()[:, None] for x in np.meshgrid(g, g)]
    for name, (kn, p, n, m, a, t, d) in A['teile'].items():
        c = (p.min(0) + p.max(0)) / 2; ra = np.linalg.norm(p - c, axis=1).max() * 1.01; S_, R_ = [], []
        for d_ in kugelrichtungen(26).astype(float): u = nrm(np.cross(d_, (0, 1, 0) if abs(d_[1]) < .9 else (1, 0, 0))); v = np.cross(d_, u); S_.append(c + d_ * ra * 1.5 + gx * ra * u + gy * ra * v); R_.append(np.broadcast_to(-d_, (len(gx), 3)).copy())
        aus[name] = weiten(t, strahlen(p, t, S_, R_), len(p))
    return aus
import multiprocessing as mp
with mp.get_context('fork').Pool(2) as pool: a_, b_ = pool.apply_async(koerper_gesehen), pool.apply_async(arm_gesehen); SEH = {**a_.get(), **b_.get()}
print('Sehstrahlen', round(time.time() - t0, 1), 's')
gruppen = []; X = []
# ------------------------------------------------------------------ Körper: K, S, B je drei Schwellen, F und T fest, Umgebung, zurückgeworfenes Licht
k = L['koerper']; bk = float(np.quantile(k['BK'], .9995)); br = float(np.quantile(k['BR'], .9995))
for name, kn, p, n, m, a, t, d, i in buendel(K['teile'], lambda n, k: True):
    auge = kn.startswith('auge'); g = lambda x, r: x[i] if auge else ruhig(x[i].reshape(len(p), -1), t, r)
    if auge: p = p - AUG * [1 if kn == 'auge_r' else -1, 1, 1]
    elif kn == 'kopf': p = p - KP
    lid = kn == 'kopf' and name == 'kopf'; uv = np.round((a[:, :2] / LIDMASS + .5) * 65535) if lid else np.where((m == GUMMI)[:, None], np.round(a[:, :2] * 64), richtung8(d))
    v = dict(name=name, p=p, n=n, t=t, e=np.stack([w8(k['C'][i], 1), m + 8 * KNOCHEN['koerper'].index(kn), np.round(np.clip(a[:, 2], 0, 1) * 255), stufig(np.clip(k['H'][i], 0, 1))], 1), uv=uv,
             l=np.concatenate([s8(np.column_stack([k['K'][i], 0 * k['F'][i]])), s8(np.column_stack([k['S'][i], 0 * k['F'][i]])), s8(np.column_stack([k['B'][i], 0 * k['F'][i]]))], 1), b=np.column_stack([w8(k['BK'][i], bk), w8(k['BR'][i], br)]))
    v['l'][:, 3] = np.round(k['F'][i] * 127); v['l'][:, 7] = np.round(k['T'][i] * 127)
    if not auge: weg = n[:, 2] < (-.80 if kn == 'kopf' else -.42); v['t'] = t[~weg[t].all(1) & SEH[name]]   # Rückseiten und Verdecktes sieht niemand
    X.append(v)
gruppen.append(('koerper', X, {'bk': bk, 'br': br}))
# ------------------------------------------------------------------ Arm: Freiheit nach Richtung, für rechts und links, offen und zeigend
fa = L['arm']; X = []
for name, kn, p, n, m, a, t, d, i in buendel(A['teile'], lambda n, k: True):
    (r0, l0, h0, c0), (r1, l1, h1, c1) = ([x[i] for x in f] for f in fa); uv = np.where((m == GUMMI)[:, None], np.round(a[:, :2] * 64), richtung8(d)); weg = np.maximum.reduce([h0, h1, TISCH['frei'][i]]) < .012
    X.append(dict(name=name, p=p, n=n, t=t[~weg[t].all(1) & SEH[name]], e=np.stack([stufig(ruhig(np.clip(h0, 0, 1)[:, None], t, R2)[:, 0]), m + 8 * KNOCHEN['arm'].index(kn), np.round(np.clip(a[:, 2], 0, 1) * 255), stufig(ruhig(np.clip(h1, 0, 1)[:, None], t, R2)[:, 0])], 1), uv=uv, l=np.column_stack([r0, r1, l0, l1]).astype(int), z=np.column_stack([*[x[i] for x in TISCH['licht']], stufig(ruhig(np.clip(TISCH['himmel'][i][:, None], 0, 1), t, R2))]), b=w8(ruhig(np.minimum(c0, c1)[:, None], t, R2)[:, 0], 1)[:, None]))
gruppen.append(('arm', X, {}))
# ------------------------------------------------------------------ Ausgabe
def b16(x): x = (np.diff(np.asarray(x).astype(int), prepend=0) & 65535).astype('<u2').view('u1').reshape(-1, 2); return x[:, 0].tobytes() + x[:, 1].tobytes()
b8 = lambda x: (np.diff(np.asarray(x).astype(int), prepend=0) & 255).astype('u1').tobytes()
buf, info, summe = b'', [], [0, 0]; sp = {}
for name, X, zusatz in gruppen:
    Y, o = [], 0
    for v in X:
        t = v['t']; nm = v.pop('name', None)
        if nm and 'TEILE' in os.environ: print('  %-18s %6d %6d' % (nm, len(np.unique(t)), len(t)))
        if len(t) == 0: continue
        us, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); v = {k: w[us] for k, w in v.items() if k != 't'}
        t = ordne(t, len(us)); _, first = np.unique(t.ravel(), return_index=True); ordn = t.ravel()[np.sort(first)]; neu = np.empty(len(us), int); neu[ordn] = np.arange(len(us)); v = {k: w[ordn] for k, w in v.items()}; v['t'] = neu[t] + o; o += len(us); Y.append(v)
    v = {k: np.concatenate([y[k] for y in Y]) for k in Y[0]}; t = v['t']; p = v['p']; lo, hi = p.min(0), p.max(0); mass = hi - lo; je = np.ceil(mass / PS); mal = 2 ** np.floor(np.log2(65535 / je)); q = (np.round((p - lo) / mass * je) * mal).astype(int); n = okta(v['n']); hoch = np.maximum.accumulate(np.concatenate([[-1], t.ravel()[:-1]])) + 1; ab = hoch - t.ravel(); assert ab.min() >= 0 and ab.max() < 65536 and v['uv'].min() >= 0 and v['uv'].max() < 65536
    st = [('Punkte', b''.join(b16(q[:, j]) for j in range(3))), ('Normalen', b''.join(b16(n[:, j]) for j in range(2))), ('Merkmale', b''.join(b8(v['e'][:, j]) if j != 1 else v['e'][:, 1].astype('u1').tobytes() for j in range(4))), ('Gitter', b''.join(b16(v['uv'][:, j]) for j in range(2))), ('Licht', b''.join(b8(v['l'][:, j]) for j in range(v['l'].shape[1]))), ('Rest', b''.join(b8(v['b'][:, j]) for j in range(v['b'].shape[1])))]
    if 'z' in v: tisch = b''.join(b8(v['z'][:, j]) for j in range(9))
    ix = np.zeros(t.size, int); ix[:] = ab; x = ix.astype('<u2').view('u1').reshape(-1, 2); st.append(('Dreiecke', x[:, 0].tobytes() + x[:, 1].tobytes())); buf += b''.join(s for _, s in st); sp[name] = {k: len(gzip.compress(s, 6)) // 1000 for k, s in st}
    info.append(dict(name=name, n=len(p), i=int(t.size), l=int(v['l'].shape[1]), b=int(v['b'].shape[1]), lo=np.round(lo, 6).tolist(), g=np.round(mass * 65535 / (je * mal), 7).tolist(), knochen=KNOCHEN[name], **zusatz)); summe[0] += len(p); summe[1] += len(t); print(name, len(p), 'Punkte', len(t), 'Dreiecke', sp[name], 'KB')
aus = sys.argv[1]; json.dump(dict(knoten=KN, lid=LIDMASS, beuge=L['beuge'], grenze=GRENZE, gruppen=info), open(aus + '/roboter.json', 'w'), separators=(',', ':'), default=float)
gz = presse(tisch); open(aus + '/roboter-tisch.bin', 'wb').write(gz); print('Schreibtisch', len(tisch), 'gz', len(gz))   # je Punkt des Arms neun Zahlen (Schatten rechts vier, links vier, freier Himmel) in derselben Reihenfolge wie in roboter.bin; lädt erst mit dem Bereich Büro
gz = presse(buf); open(aus + '/roboter.bin', 'wb').write(gz); print('Punkte', summe[0], 'Dreiecke', summe[1], 'Bytes', len(buf), 'gz', len(gz), round(time.time() - t0, 1), 's')
