
# ================================================================== Knochen (Drehpunkte, Ruhelage)
def quat(R): q = Matrix(np.asarray(R).tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
KN = {'rumpf': dict(p=[0, 0, 0]), 'hals': dict(p=[0, 0, 0]), 'kopf': dict(p=KOPF.tolist()), 'auge': dict(p=aug.tolist(), r=float(ar)),
      'oberarm': dict(p=SCHULTER.tolist(), q=quat(R_OA), l=L_OA), 'unterarm': dict(p=ELLB.tolist(), q=quat(R_UA), l=L_UA), 'hand': dict(p=HAND.tolist(), q=quat(R_H))}
for i in (2, 3, 4, 5): KN['f%d1' % i] = dict(p=GRUND[i].tolist(), spreiz=float(-(GRUND[i][0] - GRUND[3][0]) * 2.6))
KN['f11'] = dict(p=D1.tolist())
for i, (Ls, a) in FI.items():
    for k in range(1, len(Ls)): KN['f%d%d' % (i, k + 1)] = dict(p=[0, Ls[k - 1], 0])
    KN['f%d%d' % (i, len(Ls))]['spitze'] = Ls[-1]
# Lidrand oben (aus der Wimpernlinie des Grundmodells) als Kurve y(|x|) in Kopf-Koordinaten; der Shader zieht daran den dunklen Lidstrich
wi_ = V[sorted({i for f, g in zip(F, G) if g == 'helper-r-eyelashes-2' for i in f})]; wx = -wi_[:, 0]; lx, ly = [], []
for b in np.arange(.0175, .0440, .0019):
    q = (wx >= b) & (wx < b + .0019)
    if q.any(): j = np.argmin(np.where(q, wi_[:, 1], 9)); lx.append(wx[j]); ly.append(wi_[j, 1] - KOPF[1])
ende = (max(lx) + .0040, ly[int(np.argmax(lx))] - .0016); lx_, ly_ = np.array(lx + [ende[0], ende[0], .0160]), np.array(ly + [ende[1], ende[1], ly[int(np.argmin(lx))] - .0012]); lc = np.polyfit((lx_ - .030) / .015, ly_, 4)
print('Lid', np.round(np.c_[lx_, ly_, np.polyval(lc, (lx_ - .030) / .015)], 4).tolist())
KN['_'] = dict(sgn=sgn, lidx=[.030, 1 / .015], lida=[lc[3], lc[2], lc[1], lc[0]], lidb=[lc[4], min(lx), max(lx), ende[0]], handmitte=tf((-.0035, .0600, .1), (0, 0, -1))[0].tolist())
KNOCHEN = {'koerper': ['rumpf', 'hals', 'kopf', 'auge_r', 'auge_l'], 'arm': ['oberarm', 'unterarm', 'hand'] + ['f%d%d' % (i, k) for i in (1, 2, 3, 4, 5) for k in (1, 2, 3)]}
KNOCHEN['arm_x'] = KNOCHEN['arm']; LIDMASS = .04

# ================================================================== Ausgabe
def fertig(name, n, winkel):
    """Dreiecke, Normalen mit Kantenwinkel, Gitter über die Naht hinweg; je Ecke ein Punkt, gleiche zusammengelegt"""
    o = zu_obj(n); me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    if winkel < 180: me.set_sharp_from_angle(angle=math.radians(winkel))
    for p in me.polygons: p.use_smooth = True
    me.update(); nv, nl, nf = len(me.vertices), len(me.loops), len(me.polygons)
    co = np.zeros(nv * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); at = np.zeros(nv * 4, 'f4'); me.attributes['g'].data.foreach_get('color', at); at = at.reshape(-1, 4).astype(float)
    li = np.zeros(nl, int); me.loops.foreach_get('vertex_index', li); no = np.zeros(nl * 3); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
    mi = np.zeros(nf, int); me.polygons.foreach_get('material_index', mi); st = np.zeros(nf, int); me.polygons.foreach_get('loop_start', st); ls = st[:, None] + np.arange(3)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    em = np.zeros(nl, int); em[ls.ravel()] = np.repeat(mi, 3); U = at[li[ls], 0]; Pd = at[li[ls], 3].max(1)
    if name != 'kopf' and Pd.max() > 0:
        pol = U < -900; U_ = np.where(pol, np.nan, U)
        with np.errstate(all='ignore'):
            um = (np.nanmax(U_, 1) - np.nanmin(U_, 1) > Pd / 2) & (Pd > 0); U_ = np.where(um[:, None] & (U_ < Pd[:, None] / 2), U_ + Pd[:, None], U_); mw = np.nanmean(U_, 1); U = np.where(np.isnan(U_), np.nan_to_num(mw)[:, None], U_)
    eu = np.zeros(nl); eu[ls.ravel()] = U.ravel()
    if name == 'kopf':   # Normalen der ganz feinen Fassung
        kd = KDTree(len(kopf_fein.v)); [kd.insert(v, i) for i, v in enumerate(kopf_fein.v)]; kd.balance(); q = zu_obj(kopf_fein); fn = np.zeros(len(kopf_fein.v) * 3); q.data.vertices.foreach_get('normal', fn); fn = fn.reshape(-1, 3); md = q.data; bpy.data.objects.remove(q); bpy.data.meshes.remove(md)
        no = np.array([fn[kd.find(v)[1]] for v in co])[li]
    key = np.column_stack([li, np.round(no * 60).astype(int), em, np.round(eu * 64).astype(int)]); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); a = at[li[first]]; a[:, 0] = eu[first]
    return co[li[first]], no[first], em[first], a, inv[ls]
rs = np.random.RandomState(1); n_ao = int(os.environ.get('AO', 160)); u1, u2 = (np.arange(n_ao) + .5) / n_ao, (np.arange(n_ao) * .618034) % 1
HS = np.stack([np.sqrt(u1) * np.cos(2 * np.pi * u2), np.sqrt(u1) * np.sin(2 * np.pi * u2), np.sqrt(1 - u1)], 1)
BV = {}
def ao(arg):   # Umgebungsschatten: Anteil freier Himmel über jedem Punkt
    g, p, n, d = arg; bvh = BV[g]; r = np.zeros(len(p))
    for i in range(len(p)):
        z = n[i]; x = nrm(np.cross(z, [1, 0, 0] if abs(z[0]) < .8 else [0, 1, 0])); y = np.cross(z, x); o = Vector(p[i] + z * 5e-4); s = 0
        for h in HS @ np.stack([x, y, z]):
            t = bvh.ray_cast(o, Vector(h), d)[3]; s += 1 if t is None else (t / d) * .85
        r[i] = s / len(HS)
    return r
def ruhig(a, t, runden):   # über die Nachbarn mitteln, damit auf dem Weiß keine Flecken stehen
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); z = np.bincount(e[:, 0], minlength=len(a))
    for _ in range(runden): a = np.where(z > 0, .5 * a + .5 * np.bincount(e[:, 0], a[e[:, 1]], minlength=len(a)) / np.maximum(z, 1), a)
    return a
def okta(n): e = n / np.abs(n).sum(1)[:, None]; u = np.where(e[:, 2:] < 0, (1 - np.abs(e[:, [1, 0]])) * np.where(e[:, :2] >= 0, 1, -1), e[:, :2]); return np.round(u * 2047).astype(int)
if __name__ == '__main__':
    import multiprocessing as mp, time; t0 = time.time()
    fert = {k: fertig(k, w[0], w[3]) for k, w in TEILE.items()}; print('Netze', round(time.time() - t0, 1), 's'); fam = {}
    for k in fert: kn = TEILE[k][1]; fam.setdefault('fest' if TEILE[k][4] == 'koerper' else TEILE[k][4] + kn, []).append(k)
    for g, ks in fam.items():
        vs, fs, o = [], [], 0
        for k in ks: p, t = fert[k][0], fert[k][4]; vs.append(p); fs.append(t + o); o += len(p)
        BV[g] = BVHTree.FromPolygons(np.vstack(vs).tolist(), np.vstack(fs).tolist())
    auf, wo = [], []
    for g, ks in fam.items():
        for k in ks:
            if TEILE[k][4] == 'arm_x': continue
            p, n = fert[k][:2]
            for s in range(0, len(p), 1500): auf.append((g, p[s:s + 1500], n[s:s + 1500], TEILE[k][2])); wo.append((k, s))
    AO = {k: np.ones(len(fert[k][0])) for k in fert}
    with mp.get_context('fork').Pool(4) as pool:
        for (k, s), r in zip(wo, pool.map(ao, auf, chunksize=2)): AO[k][s:s + len(r)] = r
    print('Schatten', round(time.time() - t0, 1), 's')
    aus_, buf, summe_ = [], b'', [0, 0]
    zz = lambda d: np.where(d < 0, -2 * d - 1, 2 * d); dl = lambda x: zz(np.diff(x, prepend=0))   # Unterschiede zum vorigen Wert, Zickzack
    def b16(x): x = np.asarray(x).astype('<u2').view('u1').reshape(-1, 2); return x[:, 0].tobytes() + x[:, 1].tobytes()
    b8 = lambda x: (np.diff(np.asarray(x).astype(int), prepend=0) & 255).astype('u1').tobytes()
    for grp in ('koerper', 'arm', 'arm_x'):
        L, o = [], 0
        for k, (_, kn, d_, w_, g_) in TEILE.items():
            if g_ != grp: continue
            p, n, m, a, t = fert[k]; s = ruhig(AO[k], t, 0 if kn.startswith('auge') else 3)
            def behalte(maske):
                global p, n, m, a, t, s
                t = t[maske]; us = np.unique(t); mp_ = np.full(len(p), -1); mp_[us] = np.arange(len(us)); p, n, m, a, s, t = p[us], n[us], m[us], a[us], s[us], mp_[t]
            if grp == 'koerper' and not kn.startswith('auge'): behalte(s[t].max(1) > .03); behalte(n[t][:, :, 2].max(1) > (-.80 if kn == 'kopf' else -.42))   # Rückseiten sieht niemand
            fl_, first = np.unique(t.ravel(), return_index=True); ordn = fl_[np.argsort(first)]; mp_ = np.empty(len(p), int); mp_[ordn] = np.arange(len(ordn)); p, n, m, a, s, t = p[ordn], n[ordn], m[ordn], a[ordn], s[ordn], mp_[t]   # Zeichenreihenfolge
            if kn in ('kopf', 'auge_r', 'auge_l'): p = p - (KOPF if kn == 'kopf' else aug * [1 if kn == 'auge_r' else -1, 1, 1])
            uv = np.round((a[:, :2] / LIDMASS + .5) * 65535) if k == 'kopf' else np.round(a[:, :2] * 64); assert uv.min() >= 0 and uv.max() < 65536, k
            L.append((p, okta(n), m, np.clip(np.round(s * 63), 0, 63) * 4, np.full(len(p), KNOCHEN[grp].index(kn)), np.round(np.clip(a[:, 2], 0, 1) * 255), uv, t + o)); print('%-18s %6d %6d  AO %.2f' % (k, len(p), len(t), s.mean())); o += len(p)
        p, n, m, s, kn, x, uv = (np.concatenate([l[i] for l in L]) for i in range(7)); t = np.vstack([l[7] for l in L]); lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / (hi - lo) * 65535).astype(int)
        hoch = np.maximum.accumulate(np.concatenate([[-1], t.ravel()[:-1]])) + 1; ab_ = hoch - t.ravel(); assert ab_.min() >= 0 and ab_.max() < 65536   # höchster bisheriger Index + 1
        buf += b''.join(b16(dl(q[:, j]) & 65535 if False else (np.diff(q[:, j], prepend=0) & 65535)) for j in range(3)) + b''.join(b16(np.diff(n[:, j], prepend=0) & 65535) for j in range(2)) + b8(s / 4) + m.astype('u1').tobytes() + kn.astype('u1').tobytes() + b8(x) + b''.join(b16(np.diff(uv[:, j].astype(int), prepend=0) & 65535) for j in range(2)) + b16(ab_)
        aus_.append(dict(name=grp, n=len(p), i=int(t.size), lo=np.round(lo, 6).tolist(), g=np.round(hi - lo, 6).tolist(), knochen=KNOCHEN[grp])); summe_[0] += len(p); summe_[1] += len(t)
    aus = sys.argv[1]; json.dump(dict(knoten=KN, lid=LIDMASS, gruppen=aus_), open(aus + '/roboter.json', 'w'), separators=(',', ':'), default=float)
    gz = gzip.compress(buf, 9, mtime=0); open(aus + '/roboter.bin', 'wb').write(gz); print('Punkte', summe_[0], 'Dreiecke', summe_[1], 'Bytes', len(buf), 'gz', len(gz), round(time.time() - t0, 1), 's')
