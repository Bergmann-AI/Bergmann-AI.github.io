"""Eine Welt zusammensetzen, ausleuchten und verpacken: Teile sammeln, Licht mit Strahlen vorausberechnen (Embree), Netz dort verfeinern,
wo ein Schatten verläuft, dann klein packen: <name>.bin (gzip) und <name>.json.
Vier Lichtgruppen wie am Filmset. Je Punkt steht darin: wie viel von jeder Gruppe ankommt (weiche Schatten), wie viel Licht die Nachbarn
zurückwerfen, wie eng es dort ist. Drehende Teile werden in mehreren Stellungen gerechnet und gemittelt."""
import json, gzip, os, pickle, re, sys, time, math, numpy as np, multiprocessing as mp
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from form import *

# Rückstrahlung je Material (Helligkeit), für das zurückgeworfene Licht
ALBEDO = np.array([.72, .02, .08, .025, .42, .50, .34, .01, .74, .10, .05, .45, .0, .03, .20, .62, .10, .70, .05, .08, .07, .03])
def _tafel():   # Farbe und Rückstrahlung je Material stehen einmal in welt-material.js
    j = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'welt-material.js')).read(); a = re.sub(r'//.*', '', re.search(r'const STOFFE = \[(.*?)\n\];', j, re.S).group(1)); a = eval('[' + a + ']'); return np.array([x[0] for x in a], float), np.array([x[2] for x in a], float)
def quat(R):
    w = math.sqrt(max(0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 1e-4: return [(R[2, 1] - R[1, 2]) / (4 * w), (R[0, 2] - R[2, 0]) / (4 * w), (R[1, 0] - R[0, 1]) / (4 * w), w]
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = math.sqrt(max(0, 1 + R[i, i] - R[j, j] - R[k, k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s; return q
def richtungen(M): i = np.arange(M) + .5; z = 1 - 2 * i / M; w = i * math.pi * (3 - math.sqrt(5)); r = np.sqrt(1 - z * z); return (np.stack([r * np.cos(w), z, r * np.sin(w)], 1) @ rx(21).T @ rz(46).T).astype('f4')   # gleichmäßig über die Kugel

SZ = {}   # je Stellung: Embree-Szene (jeder Kern baut seine eigene)
class Welt:
    def __init__(s, name, lampen, farben, himmel=(.01, .014, .024), boden=None, rueckton=(1, 1, 1), **mehr):
        """lampen: dict(o Ort, z Ziel, b Breite, h Höhe, w Watt, g Gruppe 0..3[, je = Stützpunkte]); farben: Farbe je Gruppe; boden: Höhe der spiegelnden Fläche"""
        s.name, s.farben, s.himmel, s.boden, s.mehr = name, farben, himmel, boden, dict(mehr, rueckton=rueckton); s.kn = {'welt': (None, np.zeros(3), np.eye(3))}; s.teile = []; s.stellungen = [{}]; s.L = []
        for l in lampen:
            o, z = np.array(l['o'], float), np.array(l['z'], float); d = nrm(z - o); u = nrm(np.cross(d, (0, 1, 0) if abs(d[1]) < .95 else (0, 0, -1))); je = l.get('je') or (max(3, min(8, round(l['b'] * 7))), max(3, min(8, round(l['h'] * 7)))); s.L.append(dict(o=o, d=d, u=u, v=np.cross(u, d), b=l['b'], h=l['h'], g=l['g'], je=je, L=l['w'] / (math.pi * l['b'] * l['h'])))
    def knoten(s, name, p=(0, 0, 0), eltern='welt', R=None): s.kn[name] = (eltern, np.asarray(p, float), np.eye(3) if R is None else np.asarray(R, float)); return name
    def dazu(s, netz, knoten='welt', winkel=35., fein=.05, eng=None, ebene='vorn', schatten=True):
        """fein: längste Kante, eng: so klein darf das Netz an Schattenrändern werden; ebene: vorn (scharf), hinten (unscharf, hinter der Figur) oder schatten (wirft nur Schatten, wird nicht mit verpackt)"""
        s.teile.append((netz, knoten, winkel, fein, fein / 8 if eng is None else eng, ebene, schatten))
    K = None; glatt = ()   # glatt: Materialien, deren Schattenränder geglättet werden. Auf hellem, rundem Lack zacken sie sonst mit dem Netz
    def karte(s, x, z, y, texel=.002):
        """Lichtbild für eine große waagerechte Fläche (Tischplatte, Sockel): x, z, y = von/bis; dort stehen die Schatten nicht je Punkt im Netz, sondern millimeterfein in einem Bild"""
        s.K = dict(x=x, z=z, y=y, n=[int(round((b - a) / texel / 2)) * 2 for a, b in (x, z)]); return s
    def lage(s, k, st):   # Knoten -> Welt in dieser Stellung
        R, t = np.eye(3), np.zeros(3); kette_ = []
        while k: kette_.append(k); k = s.kn[k][0]
        for n in kette_[::-1]: _, p, Q = s.kn[n]; t = t + R @ p; R = R @ Q @ st.get(n, np.eye(3))
        return R, t
    # ---------------------------------------------------------------- Netz
    def sammle(s):
        A = [[] for _ in range(10)]; T = []; o = 0; s.kname = list(s.kn)
        for netz, kn, w, fein, eng, eb, sch in s.teile:
            v, n, m, d, x, t = normalen(netz, w); k = len(v)
            for l, a in zip(A, (v, n, m, d, x, np.full(k, s.kname.index(kn)), np.full(k, fein), np.full(k, eng), np.full(k, {'vorn': 1, 'hinten': 0, 'schatten': 2}[eb]), np.full(k, sch))): l.append(a)
            T.append(t + o); o += k
        s.v, s.n, s.m, s.d, s.x, s.k, s.fein, s.eng, s.vorn, s.wirft = [np.concatenate(a) for a in A]; s.t = np.vstack(T); s.x0 = s.x.copy()
        if 'TEILE' in os.environ: s.x = np.concatenate([np.full(len(a), i) for i, a in enumerate(A[0])]).astype(float)   # Zählen: welches Teil braucht wie viele Punkte
        s.lang()
        if 'TEILE' in os.environ:
            c = np.bincount(np.round(s.x).astype(int), minlength=len(s.teile))
            for i in np.argsort(-c)[:12]: n = s.teile[i]; print('%4d %6d (roh %6d) fein %.3f Material %s Knoten %s Höhe %.2f' % (i, c[i], len(A[0][i]), n[3], sorted(set(n[0].m.tolist())), n[1], n[0].v[:, 1].mean()))
            gr = {}
            for i, a in enumerate(c): n = s.teile[i]; k = (n[1], tuple(sorted(set(n[0].m.tolist()))), len(A[0][i])); g = gr.setdefault(k, [0, 0]); g[0] += 1; g[1] += a
            print('--- gleiche Teile zusammen'); [print('%6d  %3d x %5d  %s %s' % (g[1], g[0], k[2], k[0], k[1])) for k, g in sorted(gr.items(), key=lambda x: -x[1][1])[:24]]
            print('Summe', c.sum()); sys.exit()
    def kanten(s):
        q = np.round(s.v / 2e-6).astype(np.int64); q = np.column_stack([q, s.k]); _, pid = np.unique(q, axis=0, return_inverse=True); pid = pid.ravel(); e = s.t[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2); pe = np.sort(pid[e], 1); _, erst, inv = np.unique(pe[:, 0] * (pid.max() + 1) + pe[:, 1], return_index=True, return_inverse=True); return e, e[erst], inv.ravel()   # alle Kanten der Dreiecke; eine je Ort; Zuordnung
    def teile_kanten(s, e, inv, an):
        """alle markierten Kanten halbieren (an = je Ort); gibt die neuen Punkte zurück"""
        fl = an[inv]; ee = np.sort(e[fl], 1); u, ui = np.unique(ee[:, 0] * len(s.v) + ee[:, 1], return_inverse=True); a, b = u // len(s.v), u % len(s.v); n0 = len(s.v); neu = np.full(len(e), -1); neu[fl] = n0 + ui.ravel()
        N = s.n[a] + s.n[b]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; D = s.d[a] + s.d[b]; l = np.linalg.norm(D, axis=1); D = np.where(l[:, None] > .1, D / np.maximum(l, 1e-9)[:, None], 0)
        for k, x in dict(v=(s.v[a] + s.v[b]) / 2, n=N, m=s.m[a], d=D, x=(s.x[a] + s.x[b]) / 2, k=s.k[a], fein=s.fein[a], eng=s.eng[a], vorn=s.vorn[a], wirft=s.wirft[a]).items(): setattr(s, k, np.concatenate([getattr(s, k), x]))
        q = neu.reshape(-1, 3); z = (q >= 0).sum(1); T = [s.t[z == 0]]
        for r in range(3):   # drehen, bis das Muster passt
            t, c = np.roll(s.t, -r, 1), np.roll(q, -r, 1); i = (z == 1) & (c[:, 0] >= 0); A, B, C, M_ = t[i, 0], t[i, 1], t[i, 2], c[i, 0]; T += [np.stack([A, M_, C], 1), np.stack([M_, B, C], 1)]
            i = (z == 2) & (c[:, 2] < 0); A, B, C, P, Q = t[i, 0], t[i, 1], t[i, 2], c[i, 0], c[i, 1]; k = np.linalg.norm(s.v[A] - s.v[Q], axis=1) < np.linalg.norm(s.v[P] - s.v[C], axis=1); T += [np.stack([P, B, Q], 1), np.where(k[:, None], np.stack([A, P, Q], 1), np.stack([A, P, C], 1)), np.where(k[:, None], np.stack([A, Q, C], 1), np.stack([P, Q, C], 1))]
        i = z == 3; A, B, C = s.t[i].T; P, Q, R = q[i].T; T += [np.stack([A, P, R], 1), np.stack([P, B, Q], 1), np.stack([R, Q, C], 1), np.stack([P, Q, R], 1)]; s.t = np.vstack(T); return np.arange(n0, len(s.v)), ui
    def lang(s):   # zu lange Kanten halbieren
        for _ in range(12):
            e, u, inv = s.kanten(); an = np.linalg.norm(s.v[u[:, 0]] - s.v[u[:, 1]], axis=1) > s.fein[u].min(1)
            if not an.any(): break
            s.teile_kanten(e, inv, an)
    # ---------------------------------------------------------------- Licht
    def stelle(s, st, wer=slice(None)):
        v, n, k = s.v[wer], s.n[wer], s.k[wer]; P, N = np.empty_like(v), np.empty_like(n)
        for i, name in enumerate(s.kname):
            g = k == i
            if g.any():
                R, t = s.lage(name, st); a, b = v[g], n[g]
                if name in st.get('formt', {}): a, b = st['formt'][name](a, b)   # Teile, die erst der Shader bewegt
                P[g] = a @ R.T + t; N[g] = b @ R.T
        return P, N
    def rechne(s, was, wer, st=0, **kw):   # auf alle Kerne verteilen
        global W; W = s; SZ.clear(); teile = np.array_split(np.asarray(wer), 16)
        with mp.get_context('fork').Pool(4) as pool: r = pool.starmap(_arbeite, [(was, x, st, kw) for x in teile if len(x)], chunksize=1)
        return [np.concatenate(a) for a in zip(*r)]
    def helligkeit(s, V, p, n, m):   # so hell sieht man den Punkt später ungefähr
        E = sum(V[:, l['g']] * lampe(l, p, n) * np.dot(s.farben[l['g']], (.2126, .7152, .0722)) for l in s.L); return (np.maximum(ALBEDO[m], .10) * E * .32 + .002) ** .4545
    def verfeinere(s, budget, stufen=4, tol=.022):
        P, N = s.stelle({}); V, = s.rechne('direkt', np.arange(len(s.v)))
        for r in range(stufen):
            e, u, inv = s.kanten(); lg = np.linalg.norm(s.v[u[:, 0]] - s.v[u[:, 1]], axis=1); H = s.helligkeit(V, P, N, s.m); ab = np.abs(H[u[:, 0]] - H[u[:, 1]]); c = np.flatnonzero((lg > s.eng[u].min(1) * 2) & ((ab > tol * .6) | (r == 0)))
            if not len(c): break
            a, b = u[c].T; M_, R = (P[a] + P[b]) / 2, N[a] + N[b]; R /= np.maximum(np.linalg.norm(R, axis=1), 1e-9)[:, None]; Vm, = s.rechne('punkte', np.arange(len(c)), pn=(M_, R)); f = np.abs(s.helligkeit(Vm, M_, R, s.m[a]) - (H[a] + H[b]) / 2); frei = budget - len(s.v); o = np.argsort(-f); o = o[(f[o] > tol)][:max(0, int(frei / 1.6))]
            if not len(o): break
            an = np.zeros(len(u), bool); an[c[o]] = True; neu, _ = s.teile_kanten(e, inv, an); P, N = s.stelle({}); Vn, = s.rechne('direkt', neu); V = np.concatenate([V, Vn]); print('  verfeinert', r, len(s.v), 'Punkte', flush=True)
            if len(s.v) > budget * .97: break
        s.V = V
    def backe(s, budget=90000, M=256, weit=.4, stufen=4, tol=.022):
        t0 = time.time(); zw = os.environ.get('ZWISCHEN'); zw = zw and f'{zw}/{s.name}.pkl'
        if zw and os.path.exists(zw): s.kname = list(s.kn); s.__dict__.update(pickle.load(open(zw, 'rb'))); return s   # nur neu verpacken: das Licht vom letzten Mal nehmen
        s.sammle(); print(s.name, 'Netz', len(s.v), 'Punkte', len(s.t), 'Dreiecke', flush=True); s.verfeinere(budget, stufen, tol); alle = np.arange(len(s.v))
        if len(s.stellungen) > 1:   # drehende Teile: über die Stellungen mitteln
            E, U = s.rechne('direkt_roh', alle, 0)
            for i in range(1, len(s.stellungen)): e, u = s.rechne('direkt_roh', alle, i); E, U = E + e, U + u
            s.V = np.where(U > 1e-6, E / np.maximum(U, 1e-6), s.V)
        P, N = s.stelle(s.stellungen[0]); s.E = np.zeros((len(P), 4))
        for l in s.L: s.E[:, l['g']] += s.V[:, l['g']] * lampe(l, P, N)
        s.E[s.m == LEUCHTE] = 0; r1, = s.rechne('zurueck', alle, M=M // 2); s.E += r1; s.B, s.ao, s.nah = s.rechne('zurueck_ao', alle, M=M, weit=weit); print('  Licht', round(time.time() - t0, 1), 's', flush=True)
        if s.K:
            t0 = time.time(); a, b = [np.linspace(q[0], q[1], n, endpoint=False) + (q[1] - q[0]) / n / 2 for q, n in zip((s.K['x'], s.K['z']), s.K['n'])]; X, Z = np.meshgrid(a, b); p = np.stack([X.ravel(), np.full(X.size, s.K['y'][1]), Z.ravel()], 1); v, o, u = s.rechne('karte', np.arange(len(p)), p=p, M=640, weit=weit * .5); i = tuple(distance_transform_edt(u.reshape(X.shape), return_indices=True)[1]); s.LB = v.reshape(*X.shape, 4)[i], o.reshape(X.shape)[i];   # unter Gegenständen zählt der nächste sichtbare Punkt, sonst franst ihr Rand dunkel aus
            print('  Lichtbild', s.K['n'], round(time.time() - t0, 1), 's', flush=True)
        if zw: pickle.dump({k: getattr(s, k) for k in 'v n m d x k fein eng vorn wirft t V E B ao nah LB'.split()}, open(zw, 'wb'))
        return s
    LB = None
    def lichtpunkte(s):   # die Punkte im Netz, über denen das Lichtbild liegt
        P, N = s.stelle({}); q = s.K; return (s.vorn == 1) & (N[:, 1] > .9) & np.all([(P[:, i] > a - 1e-6) & (P[:, i] < b + 1e-6) for i, (a, b) in zip((0, 1, 2), (q['x'], q['y'], q['z']))], 0)
    def fuelle(s, x, loch, n=60):   # unter Gegenständen ist es schwarz: von den Nachbarn her füllen, sonst laufen dunkle Zacken ins Freie
        e = s.t[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2); e = np.concatenate([e, e[:, ::-1]]); a, b = e[loch[e[:, 0]] & ((s.n[e[:, 0]] * s.n[e[:, 1]]).sum(1) > .99)].T; x = x.copy(); ok = ~loch
        for _ in range(n):
            w = ok[b].astype(float); su = np.bincount(a, w, minlength=len(x)); j = loch & (su > 0)
            for k in range(x.shape[1]): x[j, k] = (np.bincount(a, w * x[b, k], minlength=len(x)) / np.maximum(su, 1e-9))[j]
            ok = ok | j
        return x
    def glaette(s, x, n, ab=0):   # das Rauschen der Lichtstrahlen glätten, nur zwischen Nachbarn mit fast gleicher Richtung; ab: erst ab dieser Kantenlänge
        e = s.t[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2); a, b = np.concatenate([e, e[:, ::-1]]).T; w = np.clip(((s.n[a] * s.n[b]).sum(1) - .9) / .1, 0, 1); w *= np.clip(np.linalg.norm(s.v[a] - s.v[b], axis=1) / ab - 1, 0, 1) if ab else 1; su = np.bincount(a, w, minlength=len(s.v)) + 1.; x = x.reshape(len(s.v), -1)
        for _ in range(n): x = np.stack([(x[:, k] + np.bincount(a, w * x[b, k], minlength=len(s.v))) / su for k in range(x.shape[1])], 1)
        return x
    # ---------------------------------------------------------------- Abstandsfeld: ein räumliches Bild der Figur in ihrer Ruhestellung, damit Metall und Lack ihre Nachbarteile spiegeln
    def feld(s, zellen=700000, lo=None, hi=None, ohne=(), hoechst=150):
        """je Zelle der Abstand zur nächsten Fläche (8 Bit, reicht 8 Zellen weit), dazu in halber Auflösung, wie hell und in welcher Farbe diese Fläche leuchtet"""
        P, N = s.stelle(s.stellungen[0]); E = s.B.copy(); F, F0 = _tafel(); weg = np.isin(s.k, [i for i, k in enumerate(s.kname) if k.startswith(tuple(ohne) or '?')]) | (s.m == BODEN)
        for l in s.L: E[:, l['g']] += s.V[:, l['g']] * lampe(l, P, N)
        C = (E @ np.array(s.farben) * 1. + np.outer(s.ao, s.himmel)) / math.pi * (F[s.m] + F0[s.m]); C[s.m == LEUCHTE] = np.array([1., .72, .42]) * s.x[s.m == LEUCHTE][:, None] * .9
        ja = s.wirft & ~weg; T = s.t[ja[s.t[:, 0]]]; lo = np.asarray(P[T][(s.vorn[T[:, 0]] > 0)].reshape(-1, 3).min(0) if lo is None else lo, float); hi = np.asarray(P[T][(s.vorn[T[:, 0]] > 0)].reshape(-1, 3).max(0) if hi is None else hi, float)
        z = max((np.prod(hi - lo) / zellen) ** (1 / 3), (hi - lo).max() / hoechst); lo, hi = lo - 1.6 * z, hi + 1.6 * z; n = 2 * np.ceil((hi - lo) / z / 2).astype(int); A, U, V_ = P[T[:, 0]], P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]
        nah = ((P[T].min(1) < hi) & (P[T].max(1) > lo)).all(1); T, A, U, V_ = T[nah], A[nah], U[nah], V_[nah]; fl = np.linalg.norm(np.cross(U, V_), axis=1) / 2; rng = np.random.default_rng(1); je = np.maximum(1, np.ceil(fl / (.36 * z) ** 2)).astype(int); i = np.repeat(np.arange(len(T)), je); a, b = rng.random((2, len(i))); k = a + b > 1; a[k], b[k] = 1 - a[k], 1 - b[k]
        q = A[i] + a[:, None] * U[i] + b[:, None] * V_[i]; c = C[T[i, 0]] * (1 - a - b)[:, None] + C[T[i, 1]] * a[:, None] + C[T[i, 2]] * b[:, None]; ec = np.unique(T); q, c = np.vstack([q, P[ec]]), np.vstack([c, C[ec]]); baum = cKDTree(q)
        g = lambda m, w: np.stack(np.meshgrid(*[lo[j] + (np.arange(m[j]) + .5) * w for j in range(3)], indexing='ij'), -1).reshape(-1, 3); x = g(n, z); d, _ = baum.query(x, distance_upper_bound=8 * z, workers=4); d = np.minimum(d, 8 * z); nah = np.flatnonzero(d < 1.35 * z); fern = d >= 1.35 * z; d[fern] = np.where(d[fern] >= 7.9 * z, 8 * z, d[fern] - .30 * z)
        e = np.array([(i, j, k) for i in (-.25, .25) for j in (-.25, .25) for k in (-.25, .25)]) * z; d[nah] = np.min([baum.query(x[nah] + o, workers=4)[0] for o in e], 0)   # nah an einer Fläche zählt der kleinste Abstand in der Zelle: dünne Stäbe bleiben ganz und zerfallen nicht in Perlen
        m = n // 2; dd, jj = baum.query(g(m, 2 * z), k=16, workers=4); w = 1 / (dd + .25 * z) ** 2; K = (c[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]; top = max(np.quantile(K, .999), 1e-4); bild = np.clip(np.round(np.sqrt(np.clip(K / top, 0, 1)) * 255), 0, 255).astype('u1')
        ord_ = lambda x, m: np.moveaxis(x.reshape(*m, -1), (0, 1, 2), (2, 1, 0))   # x läuft am schnellsten, dann y, dann z
        s.F = dict(n=n.tolist(), z=round(float(z), 6), lo=np.round(lo, 5).tolist(), top=round(float(top), 5)), ord_(np.round(d / (8 * z) * 255).astype('u1'), n)[..., 0], ord_(bild, m); print('  Feld', n.tolist(), 'Zelle %.1f mm' % (z * 1000), len(q), 'Proben', 'hell bis %.3f' % top, flush=True); return s
    F = None
    # ---------------------------------------------------------------- Dreiecke sparen, die niemand sieht (schlank.py)
    def duenn(s, t, scharf):
        import schlank; P, N = s.stelle(s.stellungen[0]); w = np.array([.2126, .7152, .0722]); E = np.zeros((len(P), 4))
        for l in s.L: E[:, l['g']] += lampe(l, P, N)
        j = s.lichtpunkte()[:, None] if s.K else np.zeros((len(P), 1), bool)   # unter dem Lichtbild zählen die Schatten im Netz nicht, dafür das ganze Lampenlicht
        L = ((E * np.where(j, 1, s.V) + s.B) @ np.array(s.farben)) @ w + s.ao * (np.array(s.himmel) @ w); a = np.maximum(ALBEDO[s.m], .10) * .32; S = .4545 * (a * L + .002) ** -.5455 * a; glanz = np.where(np.isin(s.m, [GUMMI, PAPIER, WAND, WARMWAND, BETON]), 2.5, 1.)
        px, tol = (s.px, (s.px * s.grob, .6, .09, .018, 5.)) if scharf else (s.px * 3.5, (s.px * s.grob * 3, 2., .09, .015, 9.)); W_ = np.where(j, 0, np.clip(E / np.maximum(np.quantile(E, .98, axis=0) * .25, 1e-9), .25, 1)); r = schlank.schlank(s.v, s.n, s.m, s.k, s.d, s.x, s.V, W_, L, S, s.ao, t, glanz, px, tol); print('  schlank', len(t), '->', len(r), 'Dreiecke, Zeichenarbeit %.2fx -> %.2fx' % tuple(np.divide(*schlank.arbeit(s.v, q[s.m[q[:, 0]] != BODEN], px)[::-1]) for q in (t, r)), flush=True); return r
    px, grob = .00062, float(os.environ.get('GROB', .25))   # so breit ist ein Bildpunkt auf der Figur (m), so viel davon darf die Form abweichen
    # ---------------------------------------------------------------- Verpacken
    def packe(s, aus):
        info = []; buf = b''; weg = s.nah < .012; ges = [0, 0]; x = s.fuelle(np.column_stack([s.V, s.B, s.ao]), s.rechne('unter', np.arange(len(s.v)))[0] & ~np.isin(s.m, (BODEN, WAND, WARMWAND, BETON))); s.V, s.B, s.ao = x[:, :4], x[:, 4:8], x[:, 8]   # was unter einem Schraubenkopf oder Zierrand liegt, sieht niemand; sein Schwarz zöge aber über lange Dreiecke ins Sichtbare. Nur an Boden und Wand ist das gut: Dort sieht es aus wie der weiche Schatten der Figur
        s.V, s.B, s.ao = np.where(np.isin(s.m, s.glatt)[:, None], s.glaette(s.V, 2, .003), s.V), s.glaette(s.B, 3), s.glaette(s.ao, 1)[:, 0]
        if s.K:
            j = s.lichtpunkte(); x = s.fuelle(np.column_stack([s.B, s.ao]), j & (s.nah < .75)); s.B, s.ao = np.where(j[:, None], s.glaette(x, 6)[:, :4], s.B), np.where(j, s.glaette(x, 6)[:, 4], s.ao); weg &= ~j; V, A = s.LB; h, b = A.shape
            from PIL import Image; bild = np.vstack([np.round(np.sqrt(np.clip(V[..., i], 0, 1)) * 255) for i in range(4)] + [np.round(np.clip(A, 0, 1) * 255)]).astype('u1'); z = f'{aus}/{s.name}-licht.webp'; Image.fromarray(bild).convert('RGB').save(z, quality=int(os.environ.get('LICHTGUETE', 82)), method=6); print('  Lichtbild', b, 'x', h, os.path.getsize(z) // 1000, 'KB', flush=True); s.mehr['karte'] = dict(n=s.K['n'], x=s.K['x'], z=s.K['z'], y=s.K['y'])
        for name, an in (('vorn', 1), ('hinten', 0)):
            t = s.t[(s.vorn[s.t[:, 0]] == an) & ~(weg[s.t].all(1) & (np.linalg.norm(s.v[s.t] - s.v[s.t[:, [1, 2, 0]]], axis=2).max(1) < .006))]   # lange Dreiecke bleiben: Ihre Ecken können verdeckt sein, die Mitte nicht
            if not len(t): continue
            if s.grob: t = s.duenn(t, an)
            us, t = np.unique(t, return_inverse=True); t = ordne(t.reshape(-1, 3), len(us)); _, first = np.unique(t.ravel(), return_index=True); o = t.ravel()[np.sort(first)]; neu = np.empty(len(us), int); neu[o] = np.arange(len(us)); us = us[o]; t = neu[t]
            v = s.v[us]; lo, hi = v.min(0), v.max(0); q = np.round((v - lo) / np.maximum(hi - lo, 1e-9) * 16383).astype(int) * 4; n = okta(s.n[us], 2047); kn = sorted(set(s.k[us])); bone = np.array([kn.index(k) if k in kn else 0 for k in range(len(s.kname))]); D = s.d[us]; l = np.linalg.norm(D, axis=1) > .5; g = np.where(l[:, None], okta(np.where(l[:, None], D, [[0, 0, 1.]]), 511) * 64 + 32768, 0)
            bs = np.maximum(np.quantile(s.B[us], .9995, axis=0), 1e-6); w8 = lambda x, k=255, f=1: np.clip(np.round(x * k), 0, k).astype(int) * f; st = []   # weniger Stufen: gepackt ein Drittel kleiner, zu sehen ist davon nichts
            st += [b16(q[:, i]) for i in range(3)] + [b16(n[:, i]) for i in range(2)] + [b8(w8(s.ao[us], 85, 3)), (s.m[us] + 0).astype('u1').tobytes(), b8(w8(s.x[us])), bone[s.k[us]].astype('u1').tobytes()] + [b8(w8(s.V[us, i], 127, 2)) for i in range(4)] + [b8(w8(np.sqrt(np.clip(s.B[us, i] / bs[i], 0, 1)), 63, 4)) for i in range(4)] + [b16(g[:, i]) for i in range(2)]
            hoch = np.maximum.accumulate(np.concatenate([[-1], t.ravel()[:-1]])) + 1; ix = (hoch - t.ravel()).astype('<u4').view('u1').reshape(-1, 4); st += [ix[:, i].tobytes() for i in range(3)]; buf += b''.join(st); ges[0] += len(us); ges[1] += len(t)
            info.append(dict(name=name, n=len(us), i=int(t.size), lo=np.round(lo, 6).tolist(), g=np.round((hi - lo) * 65535 / 65532, 6).tolist(), bs=np.round(bs * (255 / 252) ** 2, 6).tolist(), kn=[int(k) for k in kn]))
        kn = [dict(n=n, e=s.kname.index(e) if e else -1, p=np.round(p, 6).tolist(), **({} if np.allclose(R, np.eye(3)) else dict(q=np.round(quat(R), 6).tolist()))) for n, (e, p, R) in s.kn.items()]
        lampen = [dict(o=np.round(l['o'], 5).tolist(), d=np.round(l['d'], 6).tolist(), u=np.round(l['u'], 6).tolist(), v=np.round(l['v'], 6).tolist(), b=l['b'], h=l['h'], g=l['g'], L=round(l['L'], 5)) for l in s.L]
        if s.F is not None:
            f, D, K = s.F; s.mehr['feld'] = f; st = s.stellungen[0]
            for a, k in zip(kn, s.kn): R, p = s.lage(k, st); a['r'] = np.round(np.concatenate([p, quat(R)]), 5).tolist()   # Lage in der Ruhestellung
            if os.environ.get('ZWISCHEN'): pickle.dump((D, K), open(os.environ['ZWISCHEN'] + f'/feld-{s.name}.pkl', 'wb'))
            f['bild'] = feldbild(f'{aus}/{s.name}-feld.webp', D, K)
        json.dump(dict(knoten=kn, lampen=lampen, farben=[list(f) for f in s.farben], himmel=list(s.himmel), boden=s.boden, gruppen=info, **s.mehr), open(f'{aus}/{s.name}.json', 'w'), separators=(',', ':'), default=float); gz = presse(buf); open(f'{aus}/{s.name}.bin', 'wb').write(gz); print(s.name, ges[0], 'Punkte', ges[1], 'Dreiecke', len(gz) // 1000, 'KB', {i['name']: i['i'] // 3 for i in info}, flush=True)

def feldbild(ziel, D, K, guete=int(os.environ.get('GUETE', 80))):
    """Das räumliche Bild als flaches: alle Schichten nebeneinander wie Briefmarken, oben die Abstände (grau), darunter die Farben. So wird es ein Achtel so groß wie als Datei; der Browser legt die Schichten auf der Grafikkarte wieder aufeinander (welt.js)"""
    from PIL import Image; from scipy.ndimage import gaussian_filter
    x = K.astype(float); L = x.mean(3, keepdims=True); K = np.clip(np.round(L + np.stack([gaussian_filter((x - L)[..., i], 1.) for i in range(3)], -1)), 0, 255).astype('u1')   # Farbtöne weich: sonst rauschen sie nach dem Packen
    (c, b, a), (c2, b2, a2, _) = D.shape, K.shape; sp = max(1, round(math.sqrt(c * b / a))); sp = min(sp, 4096 // a); z = -(-c // sp); s2 = sp * a // a2; z2 = -(-c2 // s2); B = np.full((z * b + z2 * b2, sp * a, 3), 255, 'u1'); B[z * b:] = 0
    for i in range(c): y, x = i // sp * b, i % sp * a; B[y:y + b, x:x + a] = D[i][..., None]
    for i in range(c2): y, x = z * b + i // s2 * b2, i % s2 * a2; B[y:y + b2, x:x + a2] = K[i]
    Image.fromarray(B).save(ziel, quality=guete, method=6); R = np.asarray(Image.open(ziel).convert('RGB')).astype(int)[:z * b] - B[:z * b]; print('  Feldbild', B.shape[1], 'x', B.shape[0], os.path.getsize(ziel) // 1000, 'KB, Abweichung %.2f Zellen' % (R.std() / 255 * 8), flush=True); return [sp, z * b, s2]
def presse(b):   # gzip, das jeder Browser auspackt; mit zopfli (pip install zopfli) noch etwas kleiner
    try: import zopfli.gzip as z; return z.compress(b, numiterations=int(os.environ.get('RUNDEN', 5)), blocksplittingmax=40)
    except ImportError: return gzip.compress(b, 9, mtime=0)
def lampe(l, p, n):   # Bestrahlung ohne Hindernisse, dieselbe Formel wie im Shader
    r = l['o'] - p; d = np.linalg.norm(r, axis=1); r = r / d[:, None]; a = math.sqrt(l['b'] * l['h']) * .52 / d; c = (r * n).sum(1); c = np.where(c > a, c, np.where(c < -a, 0, (c + a) ** 2 / (4 * a))); return c * np.maximum(-(r @ l['d']), 0) * l['L'] * l['b'] * l['h'] / d ** 2
def _szene(st):
    if st not in SZ:
        P, N = W.stelle(W.stellungen[st]); T = W.t[W.wirft[W.t[:, 0]]]; e = EmbreeScene(); TriangleMesh(e, P[T].astype('f4')); SZ[st] = (e, P, N, T)
    return SZ[st]
def _direkt(e, p, n, dicht=0):
    E, U = np.zeros((len(p), 4)), np.zeros((len(p), 4)); og = (p + n * 5e-4).astype('f4'); nf = n.astype('f4')
    for l in W.L:
        a, b = l['je']; gx, gy = np.meshgrid((np.arange(a) + .5) / a - .5, (np.arange(b) + .5) / b - .5)
        if dicht: i = np.arange(dicht) + 1; gx, gy = (.5 + i * .7548776662466927) % 1 - .5, (.5 + i * .5698402909980532) % 1 - .5   # viele, gleichmäßig verstreute Punkte auf der Lampe: weiche Schatten ohne Stufen
        G = l['o'] + gx.ravel()[:, None] * l['b'] * l['u'] + gy.ravel()[:, None] * l['h'] * l['v']; k = l['L'] * l['b'] * l['h'] / len(G)
        for q in G.astype('f4'):
            r = q - og; d = np.sqrt((r * r).sum(1)); r /= d[:, None]; cn = (r * nf).sum(1); cl = -(r @ l['d'].astype('f4')); i = np.flatnonzero((cn > 0) & (cl > 0))
            if len(i): hit = e.run(og[i], r[i], query='OCCLUDED', dists=(d[i] * .999).astype('f4')); f = cn[i] * cl[i] / d[i] ** 2 * k; U[i, l['g']] += f; E[i, l['g']] += np.where(hit < 0, f, 0)
    return E, U
def _unter(e, P, T, p, n):
    """steckt der Punkt in einem anderen Teil, oder liegt eins direkt auf ihm? Senkrecht und rundum schräg nachsehen: Kein Strahl darf ins Freie, mindestens zwei müssen gleich von innen an eine Wand stoßen.
    Ein offener Spalt zählt nicht: Der soll dunkel bleiben"""
    a = np.cross(n, np.where(np.abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]])); a /= np.maximum(np.linalg.norm(a, axis=1), 1e-9)[:, None]; b = np.cross(n, a); zu, nah = np.ones(len(p), bool), np.zeros(len(p), int); og = (p + n * 1e-4).astype('f4'); F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for d in [n] + [n * .87 + (a * math.cos(w) + b * math.sin(w)) * .5 for w in np.arange(6) * math.pi / 3]: q = e.run(og, d.astype('f4'), output=True); g = q['primID'] >= 0; innen = (F[q['primID']] * d).sum(1) > 0; t = q['tfar']; k = g & (t < .0015); zu &= g & (innen | k | ((t > .03) & (t < .4))); nah += k | (g & innen & (t < .03))
    return zu & (nah > 1)
def _arbeite(was, wer, st, kw):
    e, P, N, T = _szene(st)
    if was == 'karte':   # Lichtbild: von oben auf die Fläche schauen, dann wie bei den Punkten
        p = kw['p'][wer]; q = e.run(p.astype('f4'), np.broadcast_to(np.array([0, -1, 0], 'f4'), p.shape).copy(), output=True); p = p.copy(); p[:, 1] -= np.where(q['primID'] >= 0, q['tfar'], 0); n = np.broadcast_to([0, 1., 0], p.shape); E, U = _direkt(e, p, n, 160); D = richtungen(kw['M']); D = D[D[:, 1] > .02]; o = np.zeros(len(p)); og = (p + n * 5e-4).astype('f4')
        for d in D: h = e.run(og, np.broadcast_to(d, og.shape).copy(), query='DISTANCE'); o += d[1] * np.minimum(np.minimum(h, 99) / kw['weit'], 1) ** 1.5
        return np.where(U > 1e-7, E / np.maximum(U, 1e-7), 0), o / D[:, 1].sum(), _unter(e, P, T, p, n)
    if was == 'unter': return (_unter(e, P, T, P[wer], N[wer]),)
    if was in ('direkt', 'direkt_roh', 'punkte'):
        p, n = (kw['pn'][0][wer], kw['pn'][1][wer]) if was == 'punkte' else (P[wer], N[wer]); E, U = _direkt(e, p, n)
        return (E, U) if was == 'direkt_roh' else (np.where(U > 1e-7, E / np.maximum(U, 1e-7), 0),)
    p, n = P[wer], N[wer]; D = richtungen(kw['M']); C = n.astype('f4') @ D.T; i, j = np.nonzero(C > 0); w = C[i, j]; q = e.run((p + n * 5e-4).astype('f4')[i], D[j], output=True); g = q['primID'] >= 0; s_ = np.bincount(i, w, minlength=len(p)); t = T[q['primID'][g]]; u, v = q['u'][g], q['v'][g]; A = W.E * ALBEDO[W.m][:, None]; r = np.zeros((len(p), 4))
    for k in range(4): r[:, k] = np.bincount(i[g], w[g] * (A[t[:, 0], k] * (1 - u - v) + A[t[:, 1], k] * u + A[t[:, 2], k] * v), minlength=len(p)) / s_
    if was == 'zurueck': return (r,)
    ab = np.where(g, q['tfar'], 99.); return r, np.bincount(i, w * np.minimum(ab / kw['weit'], 1) ** 1.5, minlength=len(p)) / s_, np.bincount(i, w * (ab > .012), minlength=len(p)) / s_
def okta(n, k): e = n / np.abs(n).sum(1)[:, None]; u = np.where(e[:, 2:] < 0, (1 - np.abs(e[:, [1, 0]])) * np.where(e[:, :2] >= 0, 1, -1), e[:, :2]); return np.round(u * k).astype(int)
def b16(x): x = (np.diff(np.asarray(x).astype(int), prepend=0) & 65535).astype('<u2').view('u1').reshape(-1, 2); return x[:, 0].tobytes() + x[:, 1].tobytes()
def b8(x): return (np.diff(np.asarray(x).astype(int), prepend=0) & 255).astype('u1').tobytes()
def ordne(t, n, g=16):
    """Reihenfolge der Dreiecke für den Grafikspeicher (Tipsify): Nachbarn stehen beieinander, das zeichnet schneller und packt besser"""
    ab = np.zeros(n + 1, int); np.add.at(ab, t.ravel() + 1, 1); ab = np.cumsum(ab); an = np.argsort(t.ravel(), kind='stable') // 3; ab, an, T = ab.tolist(), an.tolist(), t.tolist(); L = [ab[i + 1] - ab[i] for i in range(n)]; C = [0] * n; D = []; E = [False] * len(T); O = []; f, s, i = 0, g + 1, 0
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
