"""Dreiecke sparen, die niemand sieht (pip install numba).
Die Figuren werden fein gebaut: runde Kanten, jeder Schatten steht je Punkt im Netz. Viele Dreiecke sind am Bildschirm aber kleiner als ein
Bildpunkt; sie kosten Ladezeit und Bilder pro Sekunde und bringen nichts. Hier wandert ein Punkt nach dem anderen in einen Nachbarn, solange
man den Unterschied nicht sieht. Jeder Punkt, der verschwindet, bleibt als Zeuge auf der neuen Fläche liegen: Bei jedem weiteren Schritt wird an
allen Zeugen nachgemessen, ob Form, Glanzrichtung, Schatten und Helligkeit noch stimmen. Kanten zwischen zwei Materialien und offene Ränder
behalten ihre Linie. Es entstehen keine neuen Punkte, darum bleibt das vorausberechnete Licht gültig."""
import math, heapq, numpy as np
from numba import njit

MAXS = 160   # so viele Dreiecke darf ein Punkt höchstens um sich haben

@njit(cache=True, inline='always')
def _nah(x, y, z, ax, ay, az, bx, by, bz, cx, cy, cz):
    """nächster Punkt im Dreieck abc: Abstand im Quadrat und die Anteile der drei Ecken"""
    ex, ey, ez, fx, fy, fz, gx, gy, gz = bx - ax, by - ay, bz - az, cx - ax, cy - ay, cz - az, x - ax, y - ay, z - az; d1 = ex * gx + ey * gy + ez * gz; d2 = fx * gx + fy * gy + fz * gz
    if d1 <= 0 and d2 <= 0: return gx * gx + gy * gy + gz * gz, 1., 0., 0.
    hx, hy, hz = x - bx, y - by, z - bz; d3 = ex * hx + ey * hy + ez * hz; d4 = fx * hx + fy * hy + fz * hz
    if d3 >= 0 and d4 <= d3: return hx * hx + hy * hy + hz * hz, 0., 1., 0.
    vc = d1 * d4 - d3 * d2
    if vc <= 0 and d1 >= 0 and d3 <= 0 and d1 - d3 > 0: v = d1 / (d1 - d3); return (gx - v * ex) ** 2 + (gy - v * ey) ** 2 + (gz - v * ez) ** 2, 1. - v, v, 0.
    ix, iy, iz = x - cx, y - cy, z - cz; d5 = ex * ix + ey * iy + ez * iz; d6 = fx * ix + fy * iy + fz * iz
    if d6 >= 0 and d5 <= d6: return ix * ix + iy * iy + iz * iz, 0., 0., 1.
    vb = d5 * d2 - d1 * d6
    if vb <= 0 and d2 >= 0 and d6 <= 0 and d2 - d6 > 0: w = d2 / (d2 - d6); return (gx - w * fx) ** 2 + (gy - w * fy) ** 2 + (gz - w * fz) ** 2, 1. - w, 0., w
    va = d3 * d6 - d5 * d4
    if va <= 0 and d4 - d3 >= 0 and d5 - d6 >= 0 and (d4 - d3) + (d5 - d6) > 0: w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return (hx - w * (cx - bx)) ** 2 + (hy - w * (cy - by)) ** 2 + (hz - w * (cz - bz)) ** 2, 0., 1. - w, w
    s = va + vb + vc
    if s <= 0: return gx * gx + gy * gy + gz * gz, 1., 0., 0.
    v, w = vb / s, vc / s; return (gx - v * ex - w * fx) ** 2 + (gy - v * ey - w * fy) ** 2 + (gz - v * ez - w * fz) ** 2, 1. - v - w, v, w

@njit(cache=True, inline='always')
def _lang(pos, a, b): return math.sqrt((pos[a, 0] - pos[b, 0]) ** 2 + (pos[a, 1] - pos[b, 1]) ** 2 + (pos[a, 2] - pos[b, 2]) ** 2)

@njit(cache=True, inline='always')
def _norm(pos, a, b, c):   # Flächennormale (Länge = doppelte Fläche)
    ex, ey, ez, fx, fy, fz = pos[b, 0] - pos[a, 0], pos[b, 1] - pos[a, 1], pos[b, 2] - pos[a, 2], pos[c, 0] - pos[a, 0], pos[c, 1] - pos[a, 1], pos[c, 2] - pos[a, 2]; x, y, z = ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx; return x, y, z, math.sqrt(x * x + y * y + z * z)

@njit(cache=True)
def _anders(N, H, S, G, z1, z2, a, b, c, u, v, w, ln, ll, tol):
    """wie stark weicht die neue Fläche am Zeugen (Mittel aus z1 und z2) ab? 1 = gerade noch nicht zu sehen"""
    nx, ny, nz = N[z1, 0] + N[z2, 0], N[z1, 1] + N[z2, 1], N[z1, 2] + N[z2, 2]; ax, ay, az = [u * N[a, i] + v * N[b, i] + w * N[c, i] for i in range(3)]; l = math.sqrt((nx * nx + ny * ny + nz * nz) * (ax * ax + ay * ay + az * az)); co = (nx * ax + ny * ay + nz * az) / l if l > 1e-9 else 0.; f = math.sqrt(max(2 - 2 * co, 0.)) / (tol[1] * G[z1] * ln)
    if f > 1: return f
    for i in range(4): f = max(f, abs(u * H[a, i] + v * H[b, i] + w * H[c, i] - .5 * (H[z1, i] + H[z2, i])) * H[z1, 10 + i] / (tol[2] * ll))
    f = max(f, abs(u * H[a, 4] + v * H[b, 4] + w * H[c, 4] - .5 * (H[z1, 4] + H[z2, 4])) * .5 * (S[z1] + S[z2]) / (tol[3] * ll)); f = max(f, abs(u * H[a, 5] + v * H[b, 5] + w * H[c, 5] - .5 * (H[z1, 5] + H[z2, 5])) / (tol[2] * ll)); f = max(f, abs(u * H[a, 6] + v * H[b, 6] + w * H[c, 6] - .5 * (H[z1, 6] + H[z2, 6])) / .008)
    dx, dy, dz = [H[z1, i] + H[z2, i] for i in range(7, 10)]; q = dx * dx + dy * dy + dz * dz
    if q > .01:
        ax, ay, az = [u * H[a, i] + v * H[b, i] + w * H[c, i] for i in range(7, 10)]; l = math.sqrt(q * (ax * ax + ay * ay + az * az)); co = (dx * ax + dy * ay + dz * az) / l if l > 1e-9 else 0.; f = max(f, math.sqrt(max(2 - 2 * abs(co), 0.)) / (tol[4] * ln))
    return f

@njit(cache=True, inline='always')
def _neben(pos, p, q, r):   # so weit liegt p neben der Strecke von q nach r
    ex, ey, ez, gx, gy, gz = pos[r, 0] - pos[q, 0], pos[r, 1] - pos[q, 1], pos[r, 2] - pos[q, 2], pos[p, 0] - pos[q, 0], pos[p, 1] - pos[q, 1], pos[p, 2] - pos[q, 2]; l = ex * ex + ey * ey + ez * ez; u = min(max((ex * gx + ey * gy + ez * gz) / l, 0.), 1.) if l > 0 else 0.; return math.sqrt((gx - u * ex) ** 2 + (gy - u * ey) ** 2 + (gz - u * ez) ** 2)

@njit(cache=True)
def _stern(p, ST, tri, pid, kopf, nxt, lebt):   # alle Dreiecke um den Punkt: Nummer, eigene Ecke, die beiden anderen; tote Einträge fallen aus der Liste
    k, c, vor = 0, kopf[p], -1
    while c >= 0:
        t = c // 3; w = nxt[c]
        if not lebt[t]:
            if vor < 0: kopf[p] = w
            else: nxt[vor] = w
            c = w; continue
        if k >= MAXS: return -1
        i = c - 3 * t; ST[k, 0], ST[k, 1], ST[k, 2], ST[k, 3], ST[k, 4], ST[k, 5] = t, tri[t, i], tri[t, (i + 1) % 3], tri[t, (i + 2) % 3], -1, 0; k += 1; vor = c; c = w
    return k

@njit(cache=True)
def _linien(k, ST, pid, LN):
    """Liegt der Punkt auf einer Kante zwischen zwei Materialien oder an einem offenen Rand? Ergebnis: Zahl der Nachbarn auf dieser Linie (steht in LN), -1 = festhalten"""
    n = 0; rand = 0
    for i in range(k):
        for s in (2, 3):   # jede Kante vom Punkt weg: einmal als erste, einmal als zweite Ecke eines Dreiecks
            x = pid[ST[i, s]]; g = 0; naht = False
            for j in range(k):
                if j != i and pid[ST[j, 5 - s]] == x: g += 1; naht = naht or ST[j, 1] != ST[i, 1] or ST[j, 5 - s] != ST[i, s]
                if j != i and pid[ST[j, s]] == x: return -1   # mehr als zwei Flächen an einer Kante
            if g > 1: return -1
            if g == 0: rand += 1; naht = True
            if naht and (s == 2 or g == 0):
                if n < 4: LN[n] = x
                n += 1
    if n not in (0, 2) or rand not in (0, 2): return -1
    return n

@njit(cache=True)
def _pruefe(p, q, k, ST, FL, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, linie, ZL):
    """Darf Punkt p nach q wandern? Ergebnis: Abweichung (0 bis 1, größer = nein) und ersparte Zeichenarbeit; ZL: welcher Zeuge danach auf welchem Dreieck liegt"""
    ma, mb, nm, ne = [-1, -1, -1, -1], [-1, -1, -1, -1], 0, 0; NEIN = (9., 0., 0)
    for i in range(k):
        ST[i, 5] = 0
        for s in (2, 3):
            if pid[ST[i, s]] == q:
                ne += 1; ST[i, 5] = 1; w, z = ST[i, 1], ST[i, s]; da = False
                for j in range(nm):
                    if ma[j] == w:
                        if mb[j] != z: return NEIN
                        da = True
                if not da:
                    if nm > 3: return NEIN
                    ma[nm], mb[nm] = w, z; nm += 1
    if ne == 0 or ne > 2 or ne == k: return NEIN
    tk[0] += 2; T = tk[0]; an = 0   # die beiden dürfen nur die gemeinsamen Nachbarn an ihrer Kante haben, sonst faltet sich das Netz
    for i in range(k): marke[pid[ST[i, 2]]] = T; marke[pid[ST[i, 3]]] = T
    c = kopf[q]
    while c >= 0:
        t = c // 3
        if lebt[t]:
            for s in (1, 2):
                x = pid[tri[t, (c + s) % 3 if c % 3 + s < 3 else (c % 3 + s) - 3]]
                if marke[x] == T: marke[x] = T + 1; an += 1
        c = nxt[c]
    if an != ne: return NEIN
    alt, neu = 0., 0.
    for i in range(k):
        a, b = pid[ST[i, 2]], pid[ST[i, 3]]; la = _lang(pos, a, b); alt += .785 * (la + _lang(pos, p, a) + _lang(pos, p, b)) / px + 1.5
        if ST[i, 5]: continue
        w = -1
        for j in range(nm):
            if ma[j] == ST[i, 1]: w = mb[j]
        if w < 0: return NEIN
        ST[i, 4] = w; x, y, z, l = _norm(pos, q, a, b); x0, y0, z0, l0 = _norm(pos, p, a, b); l1, l2 = _lang(pos, q, a), _lang(pos, q, b); gr = max(la, l1, l2); h = l / max(gr, 1e-12)
        if h < 2e-6: return NEIN
        if l0 > 1e-3 * la * la and x * x0 + y * y0 + z * z0 < .5 * l * l0: return NEIN
        for e in (w, ST[i, 2], ST[i, 3]):
            if x * N[e, 0] + y * N[e, 1] + z * N[e, 2] < .15 * l: return NEIN
        neu += .785 * (la + l1 + l2) / px + 1.5; h /= px; FL[i, 0] = min(1 + 14 / (h * h), 60.); FL[i, 1] = min(1 + 2 / (h * h), 8.)
    spart = alt - neu + tol[5]
    if spart < .5: return NEIN
    f = linie; n = 0
    if f > 1: return NEIN
    for i in range(k):   # Zeugen: die Punkte selbst, die Mitten der alten Kanten und alle, die schon früher verschwunden sind
        w0 = ST[i, 1]; erst = True
        for j in range(i):
            if ST[j, 1] == w0: erst = False
        z = zk[ST[i, 0]]; stufe = 0 if erst else 1
        while True:
            if stufe == 0: z1 = z2 = w0; x, y, zz = pos[p, 0], pos[p, 1], pos[p, 2]
            elif stufe == 1: z1, z2 = w0, ST[i, 2]; a = pid[z2]; x, y, zz = .5 * (pos[p, 0] + pos[a, 0]), .5 * (pos[p, 1] + pos[a, 1]), .5 * (pos[p, 2] + pos[a, 2])
            else:
                if z < 0: break
                z1 = z2 = z; a = pid[z]; x, y, zz = pos[a, 0], pos[a, 1], pos[a, 2]; z = zn[z]
            best, bj, bu, bv, bw = 1e9, -1, 0., 0., 0.
            for j in range(k):
                if ST[j, 5] or ST[j, 1] != w0: continue
                a, b = pid[ST[j, 2]], pid[ST[j, 3]]; d, u, v, w = _nah(x, y, zz, pos[q, 0], pos[q, 1], pos[q, 2], pos[a, 0], pos[a, 1], pos[a, 2], pos[b, 0], pos[b, 1], pos[b, 2])
                if d < best: best, bj, bu, bv, bw = d, j, u, v, w
            if bj < 0: return NEIN
            f = max(f, math.sqrt(best) / tol[0])
            if f > 1: return NEIN
            f = max(f, _anders(N, H, S, G, z1, z2, ST[bj, 4], ST[bj, 2], ST[bj, 3], bu, bv, bw, FL[bj, 0], FL[bj, 1], tol))
            if f > 1: return NEIN
            if stufe != 1:
                if n >= len(ZL): return NEIN
                ZL[n, 0], ZL[n, 1] = z1, ST[bj, 0]; n += 1
            stufe += 1 if stufe < 2 else 0
    return f, spart, n

@njit(cache=True)
def _bester(p, ST, FL, LN, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL):
    """der beste Weg für Punkt p: Rang (klein = zuerst), Ziel"""
    k = _stern(p, ST, tri, pid, kopf, nxt, lebt)
    if k < 1: return 1e9, -1
    n = _linien(k, ST, pid, LN)
    if n < 0: return 1e9, -1
    best, bq = 1e9, -1
    for i in range(n if n else k):
        q = LN[i] if n else pid[ST[i, 2]]; li = 0.
        if n: li = (_neben(pos, p, q, LN[1 - i]) + lin[p]) / tol[0]   # auf einer Linie: so weit weicht sie seitlich ab
        f, s, _ = _pruefe(p, q, k, ST, FL, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, li, ZL)
        if f <= 1:
            r = (f + .05) / s
            if r < best: best, bq = r, q
    return best, bq

@njit(cache=True)
def _kippe(ST, FL, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, ZL):
    """Zwei Dreiecke teilen sich eine Kante; ist die andere Diagonale kürzer und sieht gleich aus, wird sie genommen: rundere Dreiecke, weniger Zeichenarbeit"""
    zahl = 0; W = np.zeros((2, 3), np.int64)
    for t in range(len(tri)):
        if not lebt[t]: continue
        for i in range(3):
            x, y, a = tri[t, i], tri[t, (i + 1) % 3], tri[t, (i + 2) % 3]; px_, py, pa = pid[x], pid[y], pid[a]; lx = _lang(pos, px_, py)
            if lx < _lang(pos, px_, pa) or lx < _lang(pos, py, pa): continue   # nur die längste Seite lohnt
            t2, b, g, c = -1, -1, 0, kopf[px_]
            while c >= 0:
                u = c // 3
                if lebt[u] and u != t:
                    j = c - 3 * u
                    if pid[tri[u, (j + 2) % 3]] == py:
                        g += 1
                        if tri[u, j] == x and tri[u, (j + 2) % 3] == y: t2, b = u, tri[u, (j + 1) % 3]
                    if pid[tri[u, (j + 1) % 3]] == py: g += 5
                c = nxt[c]
            if t2 < 0 or g != 1: continue
            pb = pid[b]
            if pb == pa: continue
            ln = _lang(pos, pa, pb)
            if ln > lx - .4 * px: continue
            da = False; c = kopf[pa]
            while c >= 0:
                u = c // 3
                if lebt[u]:
                    j = c - 3 * u
                    if pid[tri[u, (j + 1) % 3]] == pb or pid[tri[u, (j + 2) % 3]] == pb: da = True
                c = nxt[c]
            if da: continue
            W[0, 0], W[0, 1], W[0, 2], W[1, 0], W[1, 1], W[1, 2] = a, x, b, b, y, a; o1, o2, o3, l = _norm(pos, px_, py, pa); r1, r2, r3, k = _norm(pos, py, px_, pb); o1, o2, o3 = o1 + r1, o2 + r2, o3 + r3; l = math.sqrt(o1 * o1 + o2 * o2 + o3 * o3); gut = True
            for j in range(2):
                n1, n2, n3, k = _norm(pos, pid[W[j, 0]], pid[W[j, 1]], pid[W[j, 2]]); gr = max(ln, _lang(pos, pid[W[j, 0]], pid[W[j, 1]]), _lang(pos, pid[W[j, 1]], pid[W[j, 2]])); h = k / max(gr, 1e-12)
                if h < 2e-6 or n1 * o1 + n2 * o2 + n3 * o3 < .6 * k * l: gut = False; break
                for e in range(3):
                    if n1 * N[W[j, e], 0] + n2 * N[W[j, e], 1] + n3 * N[W[j, e], 2] < .15 * k: gut = False
                h /= px; FL[j, 0] = min(1 + 14 / (h * h), 60.); FL[j, 1] = min(1 + 2 / (h * h), 8.)
            if not gut: continue
            n, z, stufe = 0, zk[t], 0
            while gut:
                if stufe == 0: z1, z2 = x, y; q0, q1, q2 = .5 * (pos[px_, 0] + pos[py, 0]), .5 * (pos[px_, 1] + pos[py, 1]), .5 * (pos[px_, 2] + pos[py, 2])
                else:
                    if z < 0 and stufe == 1: z = zk[t2]; stufe = 2
                    if z < 0: break
                    z1 = z2 = z; q = pid[z]; q0, q1, q2 = pos[q, 0], pos[q, 1], pos[q, 2]; z = zn[z]
                best, bj, bu, bv, bw = 1e9, 0, 0., 0., 0.
                for j in range(2):
                    A, B, C = pid[W[j, 0]], pid[W[j, 1]], pid[W[j, 2]]; d, u, v, w = _nah(q0, q1, q2, pos[A, 0], pos[A, 1], pos[A, 2], pos[B, 0], pos[B, 1], pos[B, 2], pos[C, 0], pos[C, 1], pos[C, 2])
                    if d < best: best, bj, bu, bv, bw = d, j, u, v, w
                if math.sqrt(best) > tol[0] or _anders(N, H, S, G, z1, z2, W[bj, 0], W[bj, 1], W[bj, 2], bu, bv, bw, FL[bj, 0], FL[bj, 1], tol) > 1 or n >= len(ZL): gut = False; break
                if stufe: ZL[n, 0], ZL[n, 1] = z1, bj; n += 1
                else: stufe = 1
            if not gut: continue
            for u in (t, t2):   # aus den Listen der alten Ecken austragen
                for j in range(3):
                    p = pid[tri[u, j]]; c, vor = kopf[p], -1
                    while c != 3 * u + j: vor = c; c = nxt[c]
                    if vor < 0: kopf[p] = nxt[c]
                    else: nxt[vor] = nxt[c]
            for j in range(2):
                u = t2 if j else t; zk[u] = -1
                for e in range(3): tri[u, e] = W[j, e]; p = pid[W[j, e]]; nxt[3 * u + e] = kopf[p]; kopf[p] = 3 * u + e
            for j in range(n): z, u = ZL[j, 0], t2 if ZL[j, 1] else t; zn[z] = zk[u]; zk[u] = z
            zahl += 1; break
    return zahl

@njit(cache=True)
def _ziehe(ST, FL, pos, pid, tri, N, H, S, G, fest, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL):
    """Punkte zusammenziehen, der beste zuerst"""
    np_ = len(pos); ver = np.zeros(np_, np.int64); LN = np.zeros(4, np.int64); nb = np.zeros(2 * MAXS, np.int64); heap = [(0., 0, 0)]; heap.pop(); zahl = 0
    for p in range(np_):
        if fest[p]: continue
        r, q = _bester(p, ST, FL, LN, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL)
        if q >= 0: heap.append((r, p, 0))
    heapq.heapify(heap)
    while len(heap):
        r, p, w = heapq.heappop(heap)
        if w != ver[p]: continue
        r2, q = _bester(p, ST, FL, LN, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL)   # noch einmal nachsehen: ringsum kann sich etwas geändert haben
        if q < 0: continue
        if r2 > r * 1.001 + 1e-9: ver[p] += 1; heapq.heappush(heap, (r2, p, ver[p])); continue
        k = _stern(p, ST, tri, pid, kopf, nxt, lebt); n = _linien(k, ST, pid, LN); li = 0.
        if n: j = LN[1] if LN[0] == q else LN[0]; li = _neben(pos, p, q, j) + lin[p]
        f, s, z = _pruefe(p, q, k, ST, FL, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, li / tol[0], ZL)
        if f > 1: continue
        if n: lin[q] = max(lin[q], li); lin[j] = max(lin[j], li)
        an = 0
        for i in range(k):
            t = ST[i, 0]; zk[t] = -1; nb[an] = pid[ST[i, 2]]; nb[an + 1] = pid[ST[i, 3]]; an += 2
            if ST[i, 5]: lebt[t] = False; continue
            for j in range(3):
                if tri[t, j] == ST[i, 1]: tri[t, j] = ST[i, 4]; c = 3 * t + j; nxt[c] = kopf[q]; kopf[q] = c; break
        for i in range(z): w, t = ZL[i, 0], ZL[i, 1]; zn[w] = zk[t]; zk[t] = w
        kopf[p] = -1; ver[p] += 1; zahl += 1; tk[0] += 2; T = tk[0]
        for i in range(an):
            y = nb[i]
            if marke[y] == -T or fest[y]: continue
            r, q = _bester(y, ST, FL, LN, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL); marke[y] = -T; ver[y] += 1
            if q >= 0: heapq.heappush(heap, (r, y, ver[y]))
    return zahl

@njit(cache=True)
def _lauf(pos, pid, tri, N, H, S, G, fest, tol, px, runden):
    m, np_ = len(tri), len(pos); lebt = np.ones(m, np.bool_); kopf = np.full(np_, -1); nxt = np.full(3 * m, -1); zk = np.full(m, -1); zn = np.full(len(pid), -1); marke = np.zeros(np_, np.int64); tk = np.zeros(1, np.int64); lin = np.zeros(np_); ST = np.zeros((MAXS, 6), np.int64); FL = np.zeros((MAXS, 2)); ZL = np.zeros((20000, 2), np.int64)
    for t in range(m):
        for i in range(3): p = pid[tri[t, i]]; nxt[3 * t + i] = kopf[p]; kopf[p] = 3 * t + i
    for r in range(runden):
        for i in range(6):
            if _kippe(ST, FL, pos, pid, tri, N, H, S, G, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, ZL) < 20: break
        if r < runden - 1: _ziehe(ST, FL, pos, pid, tri, N, H, S, G, fest, kopf, nxt, lebt, zk, zn, marke, tk, tol, px, lin, ZL)
    return tri[lebt]

@njit(cache=True)
def _kleben(start, ordn, N, X, m, co):   # gleiche Stelle, gleiches Material, fast gleiche Richtung: ein Punkt genügt
    neu = np.arange(len(N))
    for i in range(len(start) - 1):
        for a in range(start[i], start[i + 1]):
            for b in range(start[i], a):
                p, q = ordn[a], ordn[b]
                if neu[q] == q and m[p] == m[q] and N[p, 0] * N[q, 0] + N[p, 1] * N[q, 1] + N[p, 2] * N[q, 2] > co and np.abs(X[p] - X[q]).max() < .06: neu[p] = q; break
    return neu

def schlank(v, n, m, k, d, x, V, W, L, S, ao, t, glanz, px=.00062, tol=(.00012, 1.2, .08, .016, 5.), fest=None, runden=4):
    """v Punkte, n Normalen, m Material, k Knoten, d Bürstung, x Zusatzwert, V Schatten je Lichtgruppe, W wie viel er dort zählt, L Helligkeit, S wie stark man L sieht, ao Enge, t Dreiecke;
    glanz: je Punkt 1 = spiegelt, größer = matt, die Richtung darf mehr abweichen; px: so breit ist ein Bildpunkt auf der Figur (m)
    tol: Form (m), Glanzrichtung (Grad), Schatten, Helligkeit am Bildschirm (0..1), Bürstung (Grad)"""
    us, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); v, n, m, k, d, x, V, W, L, S, ao, glanz = [np.asarray(a)[us] for a in (v, n, m, k, d, x, V, W, L, S, ao, glanz)]
    _, erst, pid = np.unique(np.column_stack([np.round(v / 2e-6).astype(np.int64), k]), axis=0, return_index=True, return_inverse=True); pid = pid.ravel(); o = np.argsort(pid, kind='stable'); start = np.concatenate([[0], np.cumsum(np.bincount(pid))])
    neu = _kleben(start, o, n.astype(float), np.column_stack([x * 8, d]).astype(float), m.astype(np.int64), math.cos(math.radians(3))); t = neu[t]; p = pid[t]; t = t[(p[:, 0] != p[:, 1]) & (p[:, 1] != p[:, 2]) & (p[:, 0] != p[:, 2])]
    H = np.column_stack([V, L, ao, x, d, W]).astype(float); fe = np.zeros(len(erst), bool) if fest is None else np.isin(np.arange(len(erst)), pid[fest[us]])
    r = _lauf(v[erst].astype(float), pid.astype(np.int64), t.astype(np.int64), n.astype(float), H, S.astype(float), glanz.astype(float), fe, np.array([tol[0], math.radians(tol[1]), tol[2], tol[3], math.radians(tol[4]), tol[5] if len(tol) > 5 else 3.]), px, runden); return us[r]
def arbeit(v, t, px=.00062):   # geschätzte Bildpunkte, die für diese Dreiecke gerechnet werden (die Grafikkarte rechnet immer in Vierergruppen)
    e = v[t]; l = sum(np.linalg.norm(e[:, i] - e[:, (i + 1) % 3], axis=1) for i in range(3)); f = np.linalg.norm(np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]), axis=1) / 2; return (f.sum() / px ** 2, (f / px ** 2 + .785 * l / px + 1.5).sum())
