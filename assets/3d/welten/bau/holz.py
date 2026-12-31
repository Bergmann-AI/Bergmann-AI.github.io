"""Eingescanntes Nussholz für Schreibtisch und Sockel: gleichmäßig hell, Maserung etwas kräftiger, längs der Faser leicht geglättet (packt viel kleiner), Wurzel statt linear.
Benutzt ist „Wood027“ von ambientCG (CC0), Datei Wood027_2K_Color.jpg. Aufruf: python holz.py Wood027_2K_Color.jpg ../holz.webp 1024 3 1.6 40
(Kante in Bildpunkten, Glättung längs der Faser, Kraft der Maserung, WebP-Güte)"""
import sys, numpy as np, os; from PIL import Image; from scipy.ndimage import gaussian_filter, gaussian_filter1d
q, ziel, n, sig, kraft, guete = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
x = np.asarray(Image.open(q).convert('RGB').resize((n, n), Image.LANCZOS)).astype(float) / 255; l = np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4) + 2e-4; g = np.log(l / l.mean((0, 1)))
gross = np.stack([gaussian_filter(g[..., i], n / 7, mode='wrap') for i in range(3)], -1); g = g - .6 * gross; y = g.mean(2, keepdims=True); c = np.stack([gaussian_filter((g - y)[..., i], 3, mode='wrap') for i in range(3)], -1)
y = gaussian_filter1d(y, sig, axis=1, mode='wrap'); f = np.exp(y * kraft + c * .8); f /= f.mean((0, 1)); b = np.clip(np.sqrt(f / 3.2), 0, 1); Image.fromarray(np.uint8(np.round(b * 255))).save(ziel, quality=guete, method=6); print(os.path.basename(ziel), os.path.getsize(ziel) // 1000, 'KB, hell bis', round(float(f.max()), 2), 'Streuung', np.round(f.std((0, 1)), 2))
