"""Der Briefumschlag mit Wachssiegel: liegt im Büro und kommt nach dem Freigeben aus dem Tresor geflogen."""
from form import *
BB, BH = .186, .128                                                            # Breite und Höhe
F = rx(90)
def umschlag(b=BB, h=BH, m=PAPIER, bauch=.0014, t=.0016, x=.9, nx=9, ny=7):
    u, v = np.linspace(-1, 1, nx), np.linspace(-1, 1, ny); X, Y = [a.ravel() for a in np.meshgrid(u, v, indexing='ij')]; w = (1 - X ** 4) * (1 - Y ** 4); i, j = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1), indexing='ij'); q = np.stack([i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1], -1).reshape(-1, 4)
    vo = np.stack([X * b / 2, Y * h / 2, t / 2 + bauch * w], 1); n = Netz(vo, viereck(q), m) + Netz(vo * [1, 1, -1], viereck(q)[:, ::-1], m)
    r = [k * ny for k in range(nx)] + [(nx - 1) * ny + k for k in range(1, ny)] + [k * ny + ny - 1 for k in range(nx - 2, -1, -1)] + [k for k in range(ny - 2, 0, -1)]; r = np.array(r); r2 = np.roll(r, -1); o = nx * ny
    n = n + Netz(np.vstack([vo[r], (vo * [1, 1, -1])[r]]), viereck(np.stack([np.arange(len(r)) + len(r), np.roll(np.arange(len(r)), -1) + len(r), np.roll(np.arange(len(r)), -1), np.arange(len(r))], 1)), m); return n.wert(x)
siegel = dreh([(0, 0), (.0098, 0), (.0102, .0012, .0008), (.0094, .0030, .0010), (.0074, .0032, .0006), (.0066, .0020, .0005), (0, .0020)], 22, RUBIN, n=2).biege(lambda v: v * [1.02, 1, .98] + np.stack([.0005 * np.sin(v[:, 2] * 700), 0 * v[:, 0], .0005 * np.sin(v[:, 0] * 640 + 1)], 1) * (np.hypot(v[:, 0], v[:, 2]) > .007)[:, None]).an((0, -.0040, .0020), F)
brief = umschlag() + siegel
