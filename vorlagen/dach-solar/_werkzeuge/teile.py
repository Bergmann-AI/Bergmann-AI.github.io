"""Alle Bauteile des Hauses. Jede Funktion baut ein Teil an seinem Platz (feste Teile) oder am Ursprung (Teile, die oft vorkommen)."""
from helfer import *

FARBEN = dict(holz=(214, 176, 128), holz_dunkel=(170, 128, 86), eiche=(150, 108, 68), stein=(226, 219, 207), putz=(236, 231, 222), ziegel=(172, 74, 46), zink=(146, 152, 157), zink_dunkel=(84, 90, 96), kantblech=(120, 132, 142), daemmung=(178, 146, 98), bahn=(74, 82, 92),
              rahmen=(38, 38, 40), glas=(12, 15, 19), modulrahmen=(18, 19, 22), pv=(10, 13, 22), beton=(176, 172, 165), schornstein=(150, 82, 58), erde=(104, 82, 62), rinde=(66, 56, 48), feder=(16, 16, 18), schnabel=(238, 152, 28), dunkel=(10, 10, 11))
def materialien():
    for n, f in FARBEN.items():
        if n not in M: mat(n, f, metal={'zink': .85, 'zink_dunkel': .7, 'kantblech': .8}.get(n, 0.), rough={'zink': .42, 'zink_dunkel': .5, 'kantblech': .4, 'glas': .04, 'pv': .08, 'modulrahmen': .35, 'rahmen': .4, 'feder': .45, 'schnabel': .4, 'ziegel': .72}.get(n, .8))

# ---------------------------------------------------------------- Dachziegel (Hohlfalzziegel)
def pchip(x, y, xi):
    x, y, xi = np.array(x, float), np.array(y, float), np.atleast_1d(np.array(xi, float)); h = np.diff(x); d = np.diff(y)/h; m = np.zeros(len(x)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x)-1):
        if d[i-1]*d[i] > 0: w1, w2 = 2*h[i]+h[i-1], h[i]+2*h[i-1]; m[i] = (w1+w2)/(w1/d[i-1]+w2/d[i])
    k = np.clip(np.searchsorted(x, xi, side='right')-1, 0, len(x)-2); t = (xi-x[k])/h[k]
    return (1+2*t)*(1-t)**2*y[k]+t*(1-t)**2*h[k]*m[k]+t*t*(3-2*t)*y[k+1]+t*t*(t-1)*h[k]*m[k+1]
PU = [0, .005, .018, .040, .062, .082, .102, .130, .170, .205, .225, .238, .250]
PH = [.014, .026, .040, .048, .040, .022, .007, .0005, -.001, .0, .001, .008, .016]
ZD, ZL, KIPP = .014, .42, .017                             # Dicke, Länge, Anhebung vorn (liegt auf der Reihe darunter)
def zh(u): return pchip(PU, PH, u)
def ziegel(U, V=(0., ZL), rundung=True, hero=False, name='ziegel', kante=None):
    """U: Stützstellen quer, V: längs. kante: 'l'/'r' = Ortgangziegel mit Seitenlappen"""
    bm = bmesh.new(); U = np.array(U); H = zh(U); kip = lambda v: KIPP*(1-v/DS); r = .005
    def rippen(u, v):
        if not hero: return 0.
        z = 0.
        for c in (.352, .378): z += .0045*math.exp(-((v-c)/.0055)**2)*(1 if .012 < u < .232 else 0)
        for c in (.231, .243): z += .0035*math.exp(-((u-c)/.0032)**2)*(1 if v > .02 else 0)
        return z
    zeilen = ([(0., -r), (.0009, -r*.45), (.0022, -r*.16), (r, 0.)] if rundung else [(0., 0.)])+[(v, 0.) for v in V[1:]]
    oben = [[bm.verts.new((u, v, h+ZD+kip(v)+dz+rippen(u, v))) for u, h in zip(U, H)] for v, dz in zeilen]
    hinten = len(zeilen)-1; UV = [zeilen[0][0], ZL] if not hero else [0., .02, .1, .2, .3, .36, .40, ZL]
    unten = [[bm.verts.new((u, v, h+kip(v))) for u, h in zip(U, H)] for v in UV]
    n = len(U)
    for a, b in zip(oben[:-1], oben[1:]):
        for i in range(n-1): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    for a, b in zip(unten[:-1], unten[1:]):
        for i in range(n-1): bm.faces.new((a[i], b[i], b[i+1], a[i+1]))
    for i in range(n-1): bm.faces.new((unten[0][i], unten[0][i+1], oben[0][i+1], oben[0][i])); bm.faces.new((oben[-1][i], oben[-1][i+1], unten[-1][i+1], unten[-1][i]))
    for i, s in ((0, 1), (n-1, -1)):                       # Seiten
        ring = [r_[i] for r_ in oben]+[r_[i] for r_ in unten[::-1]]; bm.faces.new(ring if s > 0 else ring[::-1])      # zeigen nach außen, sonst scheinen die Latten durch die Fugen
    w = 38 if rundung or hero else 62; o = neu(name, bm, 'ziegel', w); P = [o]      # wenige Stützstellen: Scheitel trotzdem rund
    if hero:                                               # Nasen zum Einhängen, Nagelloch
        for x in (.060, .165): P.append(kiste(x, x+.034, .372, .392, float(zh(x+.017)[0])-.024+kip(.38), float(zh(x+.017)[0])+.004+kip(.38), 'ziegel', .004, 2))
        z = float(zh(.150)[0])+ZD+kip(.398); P.append(zyl((.150, .398, z-.004), (.150, .398, z+.0006), .0032, 'dunkel', 20))
    if kante:                                              # Lappen am Giebel
        x0, x1 = (-.018, .001) if kante == 'l' else (.2245, .2435); zt = .034 if kante == 'l' else .020
        pts = [(.0, -.088), (ZL-.03, -.088), (ZL-.03, zt-.012), (.0, zt+KIPP)]; q = prisma([(a, b) for a, b in pts], 'yz', x0, x1, 'ziegel', .004, 2); P.append(q)
    if len(P) > 1: o = fuege(P, name); fein(o, w)
    return uv_meter(o, (0, 1, 0))
U_NAH = [0, .005, .013, .024, .040, .056, .070, .085, .102, .125, .165, .205, .225, .238, .250]
U_FERN = [0, .012, .026, .040, .054, .070, .102, .165, .228]
U_RAND = [0, .012, .026, .040, .054, .070, .102, .165, .205, .225, .238, .250]   # Ortgangziegel links: reicht unter den Nachbarn, damit kein Schlitz bleibt
def firstziegel(name='firstziegel', n=7, ende=False):
    """Firstziegel, lokal: x am First entlang (0 bis .43), Scheitel bei z = 0"""
    P0 = [Vector((-.128, -.128*TT-.004)), Vector((0, .012)), Vector((.128, -.128*TT-.004))]; r = .075; a, b = (P0[0]-P0[1]).normalized(), (P0[2]-P0[1]).normalized(); p, q = P0[1]+a*r, P0[1]+b*r
    prof = [P0[0]]+[(1-t)**2*p+2*t*(1-t)*P0[1]+t*t*q for t in [i/n for i in range(n+1)]]+[P0[2]]; mitte = Vector((0, -.09)); bm = bmesh.new()
    lagen = [(0., 1.055), (.004, 1.095), (.012, 1.11), (.040, 1.11), (.050, 1.09), (.058, 1.02), (.43, .955)]
    aus = [[bm.verts.new((x, *(mitte+(v-mitte)*k))) for v in prof] for x, k in lagen]; dn = .012/.1; inn = [[bm.verts.new((x, *(mitte+(v-mitte)*(k-dn)))) for v in prof] for x, k in (lagen[0], lagen[-1])]; N = len(prof)
    for A, B in zip(aus[:-1], aus[1:]):
        for i in range(N-1): bm.faces.new((A[i], A[i+1], B[i+1], B[i]))
    for i in range(N-1): bm.faces.new((aus[0][i], inn[0][i], inn[0][i+1], aus[0][i+1])); bm.faces.new((inn[0][i], inn[1][i], inn[1][i+1], inn[0][i+1])); bm.faces.new((aus[-1][i], aus[-1][i+1], inn[1][i+1], inn[1][i]))
    for i in (0, N-1): bm.faces.new([A[i] for A in aus]+[inn[1][i], inn[0][i]])
    if ende: bm.faces.new([inn[0][i] for i in range(N)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return uv_meter(neu(name, bm, 'ziegel', 34), (1, 0, 0))

# ---------------------------------------------------------------- Dachstuhl
SPB, SPH = .08, .20                                        # Sparren 8 x 20 cm
ZK = 5.20                                                  # Mitte des Kehlbalkens (Querstrich des A)
def sparrenpaar(name='sparren', bev=.004):
    P = []
    for s in (1, -1):
        zo = lambda y: ZR-abs(y)*TT; zu = lambda y: zo(y)-SPH/CT; pts = [(-.002, zu(0)), (-.002, zo(0)), (YE, zo(YE)), (YE, zo(YE)-.15), (YE-.10, zu(YE-.10)+.0)]
        o = prisma([(-s*y, z) for y, z in pts], 'yz', -SPB/2, SPB/2, 'holz', bev, 1); P.append(uv_meter(o, (0, s*CT, ST), (s*1.7, .3*s)))
    for x0, x1 in ((-.085, -.0405), (.0405, .085)):        # Kehlbalken als Zange, zwei Bohlen
        yk = lambda z: (ZR-z)/TT; z0, z1 = ZK-.09, ZK+.09; o = prisma([(-yk(z0)+.06, z0), (yk(z0)-.06, z0), (yk(z1)-.06, z1), (-yk(z1)+.06, z1)], 'yz', x0, x1, 'holz', bev, 1); P.append(uv_meter(o, (0, 1, 0), (.9+x0*9, 2.1)))
        for y in (-1, 1): yb = y*(yk(ZK)-.12); P.append(zyl((x0-.012 if x0 < 0 else x1, yb, ZK), (x0 if x0 < 0 else x1+.012, yb, ZK), .020, 'zink', 6))
    return fuege(P, name)
def dachstuhl_fest():
    P = []
    for s in (1, -1): P.append(lege(balken(LX-.02, .14, .14), Matrix.Translation((-LX/2+.01, s*3.62, ZR-SPH/CT-3.62*TT+.055))))     # Fußpfette
    P.append(lege(balken(DL-.1, .04, .24), Matrix.Translation((-DL/2+.05, 0, ZR-.10))))
    return fuege(P, 'pfetten')
def daemmplatte():
    b, l, h = SA-SPB-.004, 1.20, .175; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=6, y_segments=8, size=.5); g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); 
    for v in [e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.z = 1
    from mathutils import noise
    for v in bm.verts:
        o = v.co.z > .5; x, y = v.co.x*b, v.co.y*(l-.004); r = max(abs(v.co.x), abs(v.co.y))*2; z = 0 if o else -h
        if o: z += -.012*max(0, r-.8)/.2+.006*noise.noise(Vector((x*7, y*7, 3)))
        v.co = Vector((x, y+l/2, z))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return uv_meter(neu('daemmung', bm, 'daemmung', 60), (0, 1, 0))
def latten():
    k = lege(balken(SL-.05, .06, .04), Matrix.Rotation(pi/2, 4, 'Z')); k.name = k.data.name = 'konter'                                       # Konterlatte: y = die Schräge hinauf
    l = lege(balken(DL, .06, .04), Matrix.Translation((-DL/2, 0, 0))); l.name = l.data.name = 'latte'; return k, l
def schalung():
    """Sichtbretter an Traufe und Giebel (von unten zu sehen)"""
    P = []
    for seite in (1, -1):
        for i in range(5): o = kiste(-DL/2, DL/2, 0, .126, -.018, 0, 'holz', .003, 1); uv_meter(o, (1, 0, 0), (i*1.3, i*.21)); P.append(lege(o, dachmatrix(0, .004+i*.13, .019, seite)))
        for e in (-1, 1):
            for i in range(3): o = kiste(0, .15, .66, SL-.02, -.018, 0, 'holz', .003, 1); uv_meter(o, (0, 1, 0), (i*.17, e*.9+i)); P.append(lege(o, dachmatrix(0, 0, .019, seite) @ Matrix.Translation(((LX/2-.012+i*.15) if e > 0 else -(LX/2-.012+i*.15)-.15, 0, 0))))
    return fuege(P, 'schalung')

# ---------------------------------------------------------------- Wände, Fenster, Türen
OEFF = [  # Wand, Mitte, Breite, unten, oben, Art, Felder
    ('w', -1.15, 3.60, .04, 2.32, 'fenster', 2), ('s', -3.45, 1.60, .04, 2.26, 'fenster', 2), ('s', .20, 2.20, 1.00, 2.26, 'fenster', 3), ('s', 3.45, .92, .40, 2.26, 'fenster', 1),
    ('o', .90, 1.06, .04, 2.20, 'tuer', 1), ('o', 1.72, .34, .04, 2.20, 'fenster', 1), ('o', -1.75, 1.10, 1.00, 2.26, 'fenster', 1), ('n', -2.6, 1.10, 1.00, 2.26, 'fenster', 1), ('n', 2.4, 1.10, 1.00, 2.26, 'fenster', 1)]
OEFF_GIEBEL = [('w', 0., 2.10, 3.22, 4.92, 'fenster', 2), ('o', 0., 1.40, 3.30, 4.92, 'fenster', 1)]
GLASNAMEN = {'fenster': ['w', 's1', 's2', 's3', None, 'o', 'o2', 'n1', 'n2'], 'fenster_giebel': ['g', 'go']}
def wandmatrix(w, mitte, z0):
    X, Z, p = {'w': ((0, -1, 0), (-1, 0, 0), (-LX/2, mitte, z0)), 's': ((1, 0, 0), (0, -1, 0), (mitte, -WY/2, z0)), 'o': ((0, 1, 0), (1, 0, 0), (LX/2, mitte, z0)), 'n': ((-1, 0, 0), (0, 1, 0), (mitte, WY/2, z0))}[w]
    return Matrix(((X[0], 0, Z[0], p[0]), (X[1], 0, Z[1], p[1]), (X[2], 1, Z[2], p[2]), (0, 0, 0, 1)))
def schnitt(o, oeff, tief=.5):
    for w, m, b, z0, z1, *_ in oeff: c = kiste(-b/2, b/2, 0, z1-z0, -tief, .1, 'stein', 0); lege(c, wandmatrix(w, m, z0)); boole(o, c)
    return o
def nur_flaechen(o, test):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not test(f)], context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def waende():
    a = kiste(-LX/2, LX/2, -WY/2, WY/2, 0, 3.10, 'stein', 0); b = kiste(-LX/2+WAND, LX/2-WAND, -WY/2+WAND, WY/2-WAND, -1, 4, 'stein', 0); boole(a, b); schnitt(a, OEFF); a.name = a.data.name = 'wand'
    innen = lambda f: (abs(abs(f.calc_center_median().x)-(LX/2-WAND)) < .003 and abs(f.normal.x) > .9 and abs(f.calc_center_median().y) < WY/2-WAND+.01) or (abs(abs(f.calc_center_median().y)-(WY/2-WAND)) < .003 and abs(f.normal.y) > .9 and abs(f.calc_center_median().x) < LX/2-WAND+.01)
    nur_flaechen(a, lambda f: not innen(f) and not (f.normal.z < -.9 and f.calc_center_median().z < .01)); G = []
    for w, e in (('w', -1), ('o', 1)):
        zo = lambda y: ZR-abs(y)*TT-.025; x0, x1 = (-LX/2, -LX/2+WAND) if e < 0 else (LX/2-WAND, LX/2); g = prisma([(-WY/2, 3.10), (WY/2, 3.10), (WY/2, zo(WY/2)), (0, zo(0)), (-WY/2, zo(WY/2))], 'yz', x0, x1, 'stein')
        schnitt(g, [o for o in OEFF_GIEBEL if o[0] == w]); g.name = g.data.name = 'giebel_'+w; uv_meter(g); G.append(g)
    for o in [a]+G: o.data.shade_flat()
    decke = kiste(-LX/2+WAND-.02, LX/2-WAND+.02, -WY/2+WAND-.02, WY/2-WAND+.02, 2.72, 2.92, 'beton', 0); decke.name = decke.data.name = 'decke'; uv_meter(decke)
    return [uv_meter(a)]+G+[decke]
def fensterteile(oeff, name):
    R, G = [], []; ALLE = {}
    for (w, m, b, z0, z1, art, n), kennung in zip(oeff, GLASNAMEN.get(name, ['x']*len(oeff))):
        h = z1-z0; G = []; mx = wandmatrix(w, m, z0); P = []; k = lambda x0, x1, y0, y1, a, c, ma='rahmen', bv=.004: P.append(kiste(x0, x1, y0, y1, a, c, ma, bv, 1))
        for x0, x1, y0, y1 in ((-b/2, -b/2+.045, 0, h), (b/2-.045, b/2, 0, h), (-b/2, b/2, 0, .045), (-b/2, b/2, h-.045, h)): k(x0, x1, y0, y1, -.19, -.11)
        if art == 'fenster':
            f = (b-.07)/n
            for i in range(n):
                x0, x1, vor = -b/2+.035+i*f, -b/2+.035+(i+1)*f, (-.012 if (n == 2 and i == 1 and b > 2) else 0.); s = .052
                for q in ((x0, x0+s, .03, h-.03), (x1-s, x1, .03, h-.03), (x0+s, x1-s, .03, .03+s), (x0+s, x1-s, h-.03-s, h-.03)): k(*q, -.175+vor*3, -.095+vor*3)
                bm = bmesh.new(); V = [bm.verts.new(p) for p in ((x0+s-.004, .03+s-.004, -.13+vor*3), (x1-s+.004, .03+s-.004, -.13+vor*3), (x1-s+.004, h-.03-s+.004, -.13+vor*3), (x0+s-.004, h-.03-s+.004, -.13+vor*3))]; bm.faces.new(V); G.append(lege(neu('g', bm, 'glas'), mx))
                if b/n < 1.3 and z0 > .3 or n == 2 and b < 2.2: k(x1-s*.62-.008, x1-s*.62+.008, h*.45, h*.45+.12, -.095, -.055, 'zink', .003) if i == 0 else None
            P.append(prisma([(-.115, .0), (.050, -.022), (.050, -.050), (.046, -.050), (.046, -.026), (-.115, -.004)], 'yz', -b/2-.03 if z0 > .3 else -b/2, b/2+.03 if z0 > .3 else b/2, 'zink')); P[-1].data.transform(Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))); P[-1].data.flip_normals()
        else:
            nb = 7; bb = (b-.10)/nb
            for i in range(nb): q = kiste(-b/2+.05+i*bb+.002, -b/2+.05+(i+1)*bb-.002, .02, h-.05, -.165, -.115, 'eiche', .003, 1); uv_meter(q, (0, 1, 0), (i*.7, i*.33)); P.append(q)
            P.append(rohr([(b/2-.16, .75, -.055), (b/2-.16, 1.55, -.055)], .014, 'zink', 14)); P += [zyl((b/2-.16, y, -.115), (b/2-.16, y, -.055), .009, 'zink', 12) for y in (.85, 1.45)]
        R += [lege(q, mx) for q in P]
        if G: ALLE[kennung] = fuege(G, 'glas_'+kennung)
    return fuege(R, name), ALLE

# ---------------------------------------------------------------- Blech: Rinne, Fallrohr, Schornstein, Dachfenster
RY, RZ, RR = YE+.082, 2.855, .0765
def runde(pts, r, n=8):
    """Ecken einer 3D-Linie abrunden"""
    P = [Vector(p) for p in pts]; out = [P[0]]
    for i in range(1, len(P)-1):
        a, b = P[i-1]-P[i], P[i+1]-P[i]; w = a.angle(b)/2; l = min(r/math.tan(w), a.length*.49, b.length*.49); a, b = P[i]+a.normalized()*l, P[i]+b.normalized()*l
        for k in range(n+1): t = k/n; out.append((1-t)**2*a+2*t*(1-t)*P[i]+t*t*b)
    return out+[P[-1]]
def rinne():
    P = []
    for s in (1, -1):
        y0 = -s*RY; a = [(y0+RR*cos(t), RZ+RR*sin(t)) for t in np.linspace(pi, 2*pi, 15)]; b = [(y0+(RR-.003)*cos(t), RZ+(RR-.003)*sin(t)) for t in np.linspace(2*pi, pi, 15)]; P.append(prisma(a+b, 'yz', -DL/2-.03, DL/2+.03, 'zink', glatt=40))
        P.append(rohr([(-DL/2-.03, y0-s*RR, RZ+.004), (DL/2+.03, y0-s*RR, RZ+.004)], .0095, 'zink', 12))
        for e in (-1, 1): P.append(prisma([(y0+RR*cos(t), RZ+RR*sin(t)) for t in np.linspace(pi, 2*pi, 15)], 'yz', e*(DL/2+.03)-.003, e*(DL/2+.03)+.003, 'zink'))
        for i in range(14):
            x = -DL/2+.2+i*(DL-.4)/13; r2 = RR+.005; P.append(prisma([(y0+r2*cos(t), RZ+r2*sin(t)) for t in np.linspace(pi*.98, 2*pi, 13)]+[(y0+(RR+.001)*cos(t), RZ+(RR+.001)*sin(t)) for t in np.linspace(2*pi, pi*.98, 13)], 'yz', x-.013, x+.013, 'zink'))
        t = kiste(-DL/2, DL/2, -.045, .22, -.002, .0, 'zink', 0); P.append(lege(t, dachmatrix(0, 0, D_LATTE+.004, s)))                          # Traufblech
        for x in (-4.98, 4.98):
            r = .05; yw = -s*(WY/2+.085); L = runde([(x, y0, RZ-RR+.01), (x, y0, 2.60), (x, yw, 2.27), (x, yw, .10)], .16, 10); P.append(rohr(L, r, 'zink', 28)); ring = lambda p, q, k=.0055: P.append(zyl(p, q, r+k, 'zink', 28, .002))
            ring((x, y0, RZ-RR+.012), (x, y0, RZ-RR-.05), .009); ring((x, y0, 2.66), (x, y0, 2.70)); d = (Vector((x, yw, 2.27))-Vector((x, y0, 2.60))).normalized(); m = (Vector((x, yw, 2.27))+Vector((x, y0, 2.60)))/2; ring(m-d*.022, m+d*.022); ring((x, yw, 2.10), (x, yw, 2.15)); ring((x, yw, .50), (x, yw, .55), .009); P.append(zyl((x, yw, 0), (x, yw, .5), r+.007, 'zink_dunkel', 28))
            for z in (1.86, .78): ring((x, yw, z-.012), (x, yw, z+.012), .004); P.append(zyl((x, yw, z), (x, -s*WY/2, z), .006, 'zink', 10))
    return fuege(P, 'rinne')
KX, KY, KB, KT = -4.28, -.52, .54, .66                      # Schornstein: Mitte x, y, Breite (x), Tiefe (y)
def schornstein():
    z1 = ZR+.92; P = []; x0, x1, y0, y1 = KX-KB/2, KX+KB/2, KY-KT/2, KY+KT/2; P.append(kiste(x0, x1, y0, y1, 6.6, z1, 'zink_dunkel', .006, 2))
    for i in range(1, 3): x = x0+i*KB/3; P += [kiste(x-.003, x+.003, y0-.026, y0, 6.6, z1-.02, 'zink_dunkel', .0015, 1), kiste(x-.003, x+.003, y1, y1+.026, 6.6, z1-.02, 'zink_dunkel', .0015, 1)]
    for i in range(1, 3): y = y0+i*KT/3; P += [kiste(x0-.026, x0, y-.003, y+.003, 6.6, z1-.02, 'zink_dunkel', .0015, 1), kiste(x1, x1+.026, y-.003, y+.003, 6.6, z1-.02, 'zink_dunkel', .0015, 1)]
    P.append(kiste(x0-.07, x1+.07, y0-.07, y1+.07, z1-.005, z1+.045, 'zink_dunkel', .008, 2)); P.append(zyl((KX, KY-.12, z1), (KX, KY-.12, z1+.17), .085, 'ziegel', 36, .006)); P.append(zyl((KX, KY+.14, z1), (KX, KY+.14, z1+.13), .065, 'ziegel', 36, .006))
    # Haube auf Stützen
    for x in (x0+.04, x1-.04):
        for y in (y0+.05, y1-.05): P.append(kiste(x-.01, x+.01, y-.01, y+.01, z1+.04, z1+.30, 'zink_dunkel', .002, 1))
    n = 14; a = [(x0-.09+(KB+.18)*i/n, z1+.29+.055*(1-(2*i/n-1)**2)) for i in range(n+1)]; P.append(prisma(a+[(x, z-.006) for x, z in a[::-1]], 'xz', y0-.10, y1+.10, 'zink_dunkel', glatt=50))
    d = D_LATTE+.078; su, so = (YE-abs(y0))/CT+d*TT, (YE-abs(y1))/CT+d*TT                                                      # Einfassung
    for a, b, c, e in ((KX-.50, KX+.50, su-.22, su+.02), (KX-.50, x0+.01, su+.02, 6.98), (x1-.01, KX+.50, su+.02, 6.98), (x0-.02, x1+.02, so-.03, 6.98)): P.append(lege(kiste(a, b, c, e, d-.003, d, 'zink_dunkel', 0), dachmatrix(0, 0, 0)))
    for a, b in ((KX-.50, KX-.49), (KX+.49, KX+.50)): P.append(lege(kiste(a, b, su-.22, 6.98, d, d+.02, 'zink_dunkel', .002, 1), dachmatrix(0, 0, 0)))
    for x in (x0, x1): e = -1 if x == x0 else 1; P.append(prisma([(y0-.004, ZR-abs(y0)*TT+(d)/CT), (y1, ZR-abs(y1)*TT+d/CT), (y1, ZR-abs(y1)*TT+d/CT+.17), (y0-.004, ZR-abs(y0)*TT+d/CT+.17)], 'yz', min(x+e*.028, x+e*.032), max(x+e*.028, x+e*.032), 'zink_dunkel'))
    P.append(kiste(x0-.032, x1+.032, y0-.032, y0-.028, ZR-abs(y0)*TT+d/CT-.05, ZR-abs(y0)*TT+d/CT+.16, 'zink_dunkel', 0)); o = fuege(P, 'schornstein'); return uv_meter(o)
FX, FS, FB, FH = (-1.55, 2.15), .98, .78, 1.18             # Dachfenster: Mitten x, Unterkante s, Breite, Höhe
def dachfenster():
    P, G = [], []
    for fx in FX:
        mx = dachmatrix(fx, FS, 0); d0, d1 = .06, .205; b, h = FB, FH; Q = []
        for a, c, e, f in ((-b/2, -b/2+.055, 0, h), (b/2-.055, b/2, 0, h), (-b/2, b/2, 0, .075), (-b/2, b/2, h-.10, h)): Q.append(kiste(a, c, e, f, d0, d1, 'rahmen', .008, 2))
        Q.append(kiste(-b/2-.008, b/2+.008, h-.12, h+.03, d1-.02, d1+.014, 'rahmen', .008, 2)); Q.append(kiste(-.20, .20, h-.105, h-.085, d1+.012, d1+.022, 'zink', .003, 1)); dd = D_LATTE+.084           # knapp über den Ziegelrücken
        for a, c, e, f in ((-b/2-.13, -b/2, -.05, h+.12), (b/2, b/2+.13, -.05, h+.12), (-b/2-.13, b/2+.13, h, h+.14)): Q.append(kiste(a, c, e, f, dd-.003, dd, 'rahmen', 0))
        for a, c in ((-b/2-.13, -b/2-.12), (b/2+.12, b/2+.13)): Q.append(kiste(a, c, -.05, h+.14, dd-.034, dd+.014, 'rahmen', .002, 1))   # Abkantung, die bis auf die Ziegel reicht
        Q.append(kiste(-b/2-.13, b/2+.13, -.26, .01, dd-.004, dd+.003, 'zink_dunkel', .003, 1)); P += [lege(q, mx) for q in Q]
        bm = bmesh.new(); V = [bm.verts.new(p) for p in ((-b/2+.05, .07, d1-.022), (b/2-.05, .07, d1-.022), (b/2-.05, h-.10, d1-.022), (-b/2+.05, h-.10, d1-.022))]; bm.faces.new(V); G.append(lege(neu('g', bm, 'glas'), mx))
        bm = bmesh.new(); V = [bm.verts.new(p) for p in ((-b/2+.05, .07, d0), (b/2-.05, .07, d0), (b/2-.05, h-.10, d0), (-b/2+.05, h-.10, d0))]; bm.faces.new(V); P.append(lege(neu('g', bm, 'dunkel'), mx))
    for q, nn in zip(G, ('d1', 'd2')): q.name = q.data.name = 'glas_'+nn
    return fuege(P, 'dachfenster'), dict(zip(('d1', 'd2'), G))

# ---------------------------------------------------------------- Solar
MB, MH, MD, MLUFT = 1.134, 1.762, .030, .020               # Modul 1,134 x 1,762 m
MSP, MRE, MX0, MS0, D_MODUL = 7, 2, -3.46, 2.52, .245      # Spalten, Reihen, linke Kante, Unterkante auf der Schräge, Unterseite über Sparren
def modul(name='modul', b=MB, h=MH):
    P = []; r = .012
    for x0, x1, y0, y1 in ((0, r, 0, h), (b-r, b, 0, h), (r, b-r, 0, r), (r, b-r, h-r, h)): P.append(kiste(x0, x1, y0, y1, 0, MD, 'modulrahmen', .0012, 1))
    def platte(z, ma, oben):
        bm = bmesh.new(); V = [bm.verts.new(p) for p in ((r-.002, r-.002, z), (b-r+.002, r-.002, z), (b-r+.002, h-r+.002, z), (r-.002, h-r+.002, z))]; bm.faces.new(V if oben else V[::-1]); o = neu('p', bm, ma); uv = o.data.uv_layers.new(name='UVMap')
        for f in o.data.polygons:
            for li in f.loop_indices: p = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = (p.x, p.y)
        return o
    P += [platte(MD-.0015, 'pv', True), platte(.006, 'modulrahmen', False)]
    for x in (.25, .567, .884): P.append(kiste(x-.03, x+.03, h/2-.05, h/2+.05, -.012, .006, 'dunkel', .004, 1))
    return fuege(P, name)
def schienen():
    P = []; x0, x1 = MX0-.06, MX0+MSP*(MB+MLUFT)+.04
    for r in range(MRE):
        for t in (.22, .78): s = MS0+r*(MH+MLUFT)+t*MH; P.append(lege(kiste(x0, x1, s-.02, s+.02, D_MODUL-.042, D_MODUL-.001, 'zink', .002, 1), dachmatrix(0, 0, 0)))
    return fuege(P, 'schienen')

# ---------------------------------------------------------------- Buchstaben (lokal: x rechts, z hoch, vorn = -y, Grundlinie z = 0)
def kantblech(A0, B0, B1, A1, y, t=.005, m='kantblech'):
    """Blechstreifen wie ein Firstblech: Knick in der Mitte, Ränder umgelegt. A0-A1 und B0-B1 sind die langen Kanten (x, z), y ist die Rückseite."""
    PR = [(0, 0), (0, -.015), (.060, -.015), (.082, -.004), (.5, -.036), (.918, -.004), (.940, -.015), (1, -.015), (1, 0)]; zw = lambda p, q, k: (p[0]+(q[0]-p[0])*k, p[1]+(q[1]-p[1])*k)
    bm = bmesh.new(); E = [[bm.verts.new((u, y+d, v)) for (u, v), d in ((zw(p, q, k), d) for k, d in PR)] for p, q in ((A0, B0), (A1, B1))]; n = len(PR)
    for i in range(n): j = (i+1) % n; bm.faces.new((E[0][i], E[0][j], E[1][j], E[1][i]))
    bm.faces.new(E[0]); bm.faces.new(E[1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu('kantblech', bm, m, 24, .0012, 1)
def buchstabe_m(H=1.1, breit=1.24, staerke=.205):
    w, B = staerke*H, breit*H; a = .5
    for _ in range(60): f = lambda a: ((H-w*tan(a/2))*tan(a)+w+H*tan(a))/2-B/2; a -= f(a)/((f(a+1e-4)-f(a))/1e-4)
    zl = H-w*tan(a/2); x1, x2 = zl*tan(a), w+H*tan(a); t, dl = .005, .046; P = []
    leg, dia = ((0, 0), (w, 0), (w, H), (0, zl)), ((x1, 0), (x2, 0), (w, H), (0, zl)); sp = lambda q: tuple((B-x, z) for x, z in (q[1], q[0], q[3], q[2]))
    for q, y in ((leg, 0.), (dia, -dl), (sp(dia), 0.), (sp(leg), -dl)): P.append(kantblech(*q, y+t/2))
    def falz(p, q, aus):                                     # halbrunde Falzkante zwischen den Lagen
        p, q = Vector((p[0], 0, p[1])), Vector((q[0], 0, q[1])); A = Vector((aus[0], 0, aus[1])).normalized(); ra, ri = dl/2+t/2, dl/2-t/2; bm = bmesh.new(); m = Vector((0, -dl/2, 0)); n = 10; R = []
        for k in range(n+1): th = -pi/2+pi*k/n; R.append([bm.verts.new(e+m+A*(r*cos(th))+Vector((0, r*sin(th), 0))) for e in (p, q) for r in (ra, ri)])
        for u, v in zip(R[:-1], R[1:]): bm.faces.new((u[0], v[0], v[2], u[2])); bm.faces.new((u[1], u[3], v[3], v[1])); bm.faces.new((u[0], u[1], v[1], v[0])); bm.faces.new((u[2], v[2], v[3], u[3]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); P.append(neu('falz', bm, 'kantblech', 50))
    nr = (-sin(a/2), cos(a/2)); falz((0, zl), (w, H), nr); falz((B-w, H), (B, zl), (-nr[0], nr[1])); falz((x1, 0), (x2, 0), (0, -1)); o = fuege(P, 'buchstabe_m'); return uv_meter(o, (0, 0, 1)), B
def buchstabe_s(H=.62, d=.128, breit=.96):
    B = breit*H; q = (H-d)/4; xl, xr = d/2+q, B-d/2-q; z1, z2, z3 = d/2, H/2, H-d/2; L = [(B-.02, 0, z3), (xl, 0, z3)]+[(xl-q*sin(t), 0, z2+q+q*cos(t)) for t in np.linspace(0, pi, 25)][1:]+[(xr, 0, z2)]+[(xr+q*sin(t), 0, z1+q+q*cos(t)) for t in np.linspace(0, pi, 25)][1:]+[(.02, 0, z1)]
    P = [rohr(L, d/2, 'zink', 40, voll=False), rohr([(x, y, z) for x, y, z in L], d/2-.004, 'zink_dunkel', 28, voll=False)]; P[1].data.flip_normals(); r = d/2
    def muffe(p, a, b=.045, k=.005): p, a = Vector(p), Vector(a); P.append(rohr([p-a*b/2, p-a*(b/2-.004), p+a*(b/2-.004), p+a*b/2], lambda t: r+(k if .01 < t < .99 else .0005), 'zink', 40, voll=False))
    for p in ((B-.04, 0, z3), (xl+.02, 0, z3), (xl+.02, 0, z2), (xr-.02, 0, z2), (xr-.02, 0, z1), (.04, 0, z1)): muffe(p, (1, 0, 0))
    o = fuege(P, 'buchstabe_s'); fein(o, 50); return uv_meter(o, (1, 0, 0)), B
def buchstabe_l(z=.186, nh=10, nb=8, st=2):
    r = .012; a, h, b = st*z+2*r, nh*z+2*r, nb*z+2*r; P = []; aus = [(0, 0), (b, 0), (b, a), (a, a), (a, h), (0, h)]; inn = [(r, r), (b-r, r), (b-r, a-r), (a-r, a-r), (a-r, h-r), (r, h-r)]; bm = bmesh.new(); t = .035
    va, vi, ha, hi = [[bm.verts.new((x, y, zz)) for x, zz in pts] for pts, y in ((aus, -t), (inn, -t), (aus, 0), (inn, -t+.004))]; n = 6
    for i in range(n): j = (i+1) % n; bm.faces.new((va[i], va[j], vi[j], vi[i])); bm.faces.new((va[i], ha[i], ha[j], va[j])); bm.faces.new((vi[i], vi[j], hi[j], hi[i]))
    bm.faces.new(ha); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); P.append(neu('r', bm, 'modulrahmen', 30, .0015, 1)); bm = bmesh.new(); V = [bm.verts.new((x, -t+.0035, zz)) for x, zz in inn]; f = bm.faces.new(V); g = neu('g', bm, 'pv')
    if g.data.polygons[0].normal.y > 0: g.data.flip_normals()
    uv = g.data.uv_layers.new(name='UVMap')
    for li, l in enumerate(g.data.loops): p = g.data.vertices[l.vertex_index].co; uv.data[li].uv = (p.x-r, p.z-r)
    P.append(g); return fuege(P, 'buchstabe_l'), b
E_FELD = [(r, c) for r in range(5) for c in (range(7) if r % 2 == 0 else range(2))]                                   # E aus 25 Ziegeln
def e_latten():
    P = []
    for r in range(5): n = 7 if r % 2 == 0 else 2; o = lege(balken(n*DX-.06, .06, .04), Matrix.Translation((.03, .0, r*DS+.40)) @ Matrix.Rotation(-pi/2, 4, 'X') @ Matrix.Translation((0, 0, .0))); P.append(o)
    for x in (.09, .36): P.append(lege(balken(1.74, .06, .04), Matrix.Translation((x, .04, .03)) @ Matrix.Rotation(-pi/2, 4, 'Y') @ Matrix.Rotation(pi/2, 4, 'X')))
    return fuege(P, 'e_latten')
# ---------------------------------------------------------------- die Amsel
# Umriss von der Seite (mm): oben x z, unten x z, halbe Breite. Von der Schwanzwurzel bis zum Schnabelansatz.
AMSEL = np.array([(-80, 67.5, -79, 58.5, 7), (-61, 79, -62, 52.5, 15.5), (-38, 95, -42, 46.5, 26), (-12, 112.5, -14, 43.5, 34), (12, 127.5, 14, 47, 37.5), (30, 140.5, 39, 60, 37), (42, 151, 56.5, 82, 33), (51, 160, 65.5, 105, 27.5), (61, 166.5, 72, 124, 24), (72, 168, 78.5, 135.5, 21.5), (82, 162.5, 85.5, 140, 16), (89.5, 154.5, 90.5, 142, 7.5)])/1000
def spline(P, t):
    """Weiche Kurve durch die Zeilen von P (natürlicher kubischer Spline), t von 0 bis len(P)-1"""
    n = len(P); A = np.eye(n)*4; A[0, 0] = A[-1, -1] = 2
    for i in range(n-1): A[i, i+1] = A[i+1, i] = 1
    b = np.zeros_like(P); b[1:-1] = 3*(P[2:]-P[:-2]); b[0] = 3*(P[1]-P[0]); b[-1] = 3*(P[-1]-P[-2]); D = np.linalg.solve(A, b); i = int(min(max(math.floor(t), 0), n-2)); u = t-i
    return P[i]*(1+2*u)*(1-u)**2+D[i]*u*(1-u)**2+P[i+1]*u*u*(3-2*u)+D[i+1]*u*u*(u-1)
def haut(t, phi, ab=0.):
    """Punkt auf der Amsel: t = Station (0 Schwanz bis 11 Schnabel), phi = 0 Seite, 90 oben, -90 unten (Grad)"""
    f = lambda t, ph: (lambda q: Vector(((q[0]+q[2])/2+(q[0]-q[2])/2*sin(ph), q[4]*(abs(cos(ph))**.92)*(1 if cos(ph) >= 0 else -1)*(1-.06*sin(ph)), (q[1]+q[3])/2+(q[1]-q[3])/2*sin(ph))))(spline(AMSEL, t))
    ph = rad(phi); p = f(t, ph); a = f(min(t+.02, 11), ph)-f(max(t-.02, 0), ph); b = f(t, ph+.02)-f(t, ph-.02); n = a.cross(b).normalized(); m = Vector(((spline(AMSEL, t)[0]+spline(AMSEL, t)[2])/2, 0, (spline(AMSEL, t)[1]+spline(AMSEL, t)[3])/2))
    if n.dot(p-m) < 0: n = -n
    return p+n*ab, n, -a.normalized()
def feder(l, b, m='feder', spitze=.35, dick=.0011, n=7, wölb=.12, stumpf=.55):
    """Feder: Kiel entlang x, Breite entlang y"""
    bm = bmesh.new(); O, U = [], []
    for i in range(n+1):
        t = i/n; w = b/2*min(1., (1-t)/spitze)**stumpf*(.6+.4*min(1., t/.18)) if t < 1 else .0004
        for k, L in ((1, O), (-1, U)): L.append([bm.verts.new((t*l, y*w, wölb*b*(1-y*y)+k*dick/2*(1-.6*abs(y)))) for y in (-1, -.45, .45, 1)])
    for i in range(n):
        for j in range(3): bm.faces.new((O[i][j], O[i+1][j], O[i+1][j+1], O[i][j+1])); bm.faces.new((U[i][j], U[i][j+1], U[i+1][j+1], U[i+1][j]))
        bm.faces.new((O[i][0], U[i][0], U[i+1][0], O[i+1][0])); bm.faces.new((O[i][3], O[i+1][3], U[i+1][3], U[i][3]))
    bm.faces.new(O[0][::1]+U[0][::-1]); bm.faces.new(O[n][::-1]+U[n][::1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu('feder', bm, m, 60)
def lagex(p, richtung, oben, rollen=0.):
    x = Vector(richtung).normalized(); z = Vector(oben); y = z.cross(x).normalized(); z = x.cross(y); return Matrix(((x.x, y.x, z.x, p[0]), (x.y, y.y, z.y, p[1]), (x.z, y.z, z.z, p[2]), (0, 0, 0, 1))) @ Matrix.Rotation(rad(rollen), 4, 'X')
def amsel_rumpf(flug=False):
    P = []; bm = bmesh.new(); R = []; n, m = 46, 26
    for i in range(n+1): t = 11*i/n; R.append([bm.verts.new(haut(t, 360*k/m)[0]) for k in range(m)])
    for a, b in zip(R[:-1], R[1:]):
        for k in range(m): bm.faces.new((a[k], a[(k+1) % m], b[(k+1) % m], b[k]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); P.append(neu('rumpf', bm, 'feder', 180))
    for i in range(9): k = i-4; f = 2.4 if flug else 1.; P.append(lege(feder(.100-.0025*abs(k), .0165, 'feder', .14), lagex((-.066, k*.0021, .0655-.0011*abs(k)), (-1, k*.022*f, -.40 if not flug else -.36), (0, 0, 1), k*4)))
    for s in (1, -1):
        for k in range(3): p, nn, d = haut(1.6-.3*k, s and (62-25*k if s > 0 else 118+25*k), .0004); P.append(lege(feder(.040, .020, 'feder', .5), lagex(p, d+nn*-.02, nn)))
    def schnabel(z, h, l, runter, b=.0044):
        n = 12; bm = bmesh.new(); R = []
        for i in range(11): t = i/10; r_ = (1-t)**.72; R.append([bm.verts.new((.0885+t*l, b*r_*cos(a), z+h*r_*sin(a)-runter*t*t)) for a in [2*pi*k/n for k in range(n)]])
        for a, b_ in zip(R[:-1], R[1:]):
            for k in range(n): bm.faces.new((a[k], a[(k+1) % n], b_[(k+1) % n], b_[k]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return neu('schnabel', bm, 'schnabel', 80)
    P += [schnabel(.1492, .0044, .0245, .0034), schnabel(.1458, .0030, .0215, .0006, .0036)]
    for s in (1, -1):
        c, n_, _ = haut(9.15, 17 if s > 0 else 163); P.append(zyl(c-n_*.003, c+n_*.0007, .0041, 'schnabel', 24, .0006)); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=.0034); bm.transform(Matrix.Translation(c-n_*.0006)); P.append(neu('auge', bm, 'glas', 180))
    return P
def amsel():
    """Amselhahn, sitzend: Blick nach +x, Füße bei z = 0"""
    P = amsel_rumpf()
    for s in (1, -1):
        w = lambda ph: ph if s > 0 else 180-ph
        for n, t0, t1, ph0, ph1, l0, l1, b, ab, ab1 in ((8, 6.15, 2.35, -6, 24, .062, .104, .017, .0012, .0030), (7, 6.25, 3.5, 12, 38, .040, .050, .021, .0026, .0040), (6, 6.3, 4.3, 30, 52, .026, .034, .021, .0030, .0036)):
            for i in range(n): u = i/(n-1); p, nn, d = haut(t0+(t1-t0)*u, w(ph0+(ph1-ph0)*u), ab+(ab1-ab)*u); P.append(lege(feder(l0+(l1-l0)*u, b, 'feder', .32), lagex(p, d+nn*.03+Vector((0, 0, .05)), nn)))
        f = Vector((.006, s*.016, 0)); P.append(rohr([(.004, s*.015, .058), (-.006, s*.0155, .046), (-.013, s*.016, .036)], lambda t: .0085*(1-t)**.7+.0017, 'feder', 10)); P.append(rohr([(-.0125, s*.016, .0375), (-.0115, s*.016, .0335), f+Vector((-.001, 0, .0055)), f+Vector((0, 0, .003))], .0016, 'rinde', 8))
        for a, l in ((-20, .021), (4, .025), (28, .021), (184, .016)): v = Vector((cos(rad(a)), sin(rad(a)), 0)); P.append(rohr([f+Vector((0, 0, .0032)), f+v*l*.5+Vector((0, 0, .0034)), f+v*l+Vector((0, 0, .0018)), f+v*(l+.005)+Vector((0, 0, .0004))], lambda t: .0015*(1-.6*t), 'rinde', 8))
    return fuege(P, 'amsel')
def amsel_flug():
    """Fliegend: Rumpf waagerecht und zwei Flügel, die sich um die Schulter drehen (Drehachse x, Ursprung = Schulter)"""
    r = fuege(amsel_rumpf(True), 'amsel_rumpf'); s0 = Vector((.022, 0, .108)); r.data.transform(Matrix.Rotation(rad(27), 4, 'Y') @ Matrix.Translation(-s0)); F = []
    for v in r.data.vertices:                              # Kopf im Flug waagerecht halten
        k = min(max((v.co.x-.022)/.040, 0), 1); k = k*k*(3-2*k)
        if k > 0: c = Vector((.030, 0, -.004)); v.co = c+Matrix.Rotation(-rad(25)*k, 3, 'Y') @ (v.co-c)
    arm = lambda y: float(np.interp(y, (.012, .045, .090, .122), (.012, .020, .027, .018)))
    for s in (1, -1):
        P = []
        for i in range(9): u = i/8; a = rad(8+62*u); y = .098+.020*u; P.append(lege(feder(.100-.018*(1-u)-.030*(u > .93), .021, 'feder', .30), lagex((arm(y)-.008, s*y, .0008*i), (-cos(a), s*sin(a), 0), (0, 0, 1))))       # Handschwingen
        for i in range(8): u = i/7; y = .022+.076*u; P.append(lege(feder(.078, .021, 'feder', .35), lagex((arm(y)-.010, s*y, .0006*i), (-1, s*(.02+.10*u), 0), (0, 0, 1))))                                                         # Armschwingen
        for i in range(9): u = i/8; y = .018+.098*u; P.append(lege(feder(.044, .024, 'feder', .5), lagex((arm(y)+.002, s*y, .0042), (-1, s*(.02+.25*u), -.04), (0, 0, 1))))
        P.append(rohr([(.012, s*.012, .001), (.020, s*.045, .002), (.027, s*.090, .002), (.018, s*.122, .001)], lambda t: .0085*(1-.62*t), 'feder', 12)); o = fuege(P, 'amsel_fluegel_'+('l' if s > 0 else 'r')); F.append(o)
    return [r]+F
