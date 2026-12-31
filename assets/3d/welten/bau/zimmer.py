"""Spiegelbild eines echten Zimmers für alle Figuren: 360-Grad-Foto mit vollem Lichtumfang -> kleines WebP (Wurzel aus dem Licht, Mittelwert 1).
Benutzt ist „Hotel Room“ von Poly Haven (Greg Zaal, CC0), es liegt dem Python-Paket bpy bei: bpy/5.x/datafiles/studiolights/world/interior.exr
Aufruf: python zimmer.py <quelle.exr oder .hdr> ../zimmer.webp [drehung 0..1] [deckel] [breite]"""
import sys, numpy as np, bpy; from PIL import Image
f, aus = sys.argv[1:3]; dreh = float(sys.argv[3]) if len(sys.argv) > 3 else 0; M = float(sys.argv[4]) if len(sys.argv) > 4 else 24; B = int(sys.argv[5]) if len(sys.argv) > 5 else 512
im = bpy.data.images.load(f); im.colorspace_settings.name = 'Linear Rec.709'; w, h = im.size; a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); a = np.maximum(a.reshape(h, w, 4)[::-1, :, :3], 0)
k = w // B; a = a.reshape(h // k, k, w // k, k, 3).mean((1, 3)) if k > 1 else a; g = np.sin((np.arange(a.shape[0]) + .5) / a.shape[0] * np.pi)[:, None]; L = np.minimum(a, np.quantile(a, .999) * 3) @ [.2126, .7152, .0722]; m = (L * g).sum() / (g.sum() * a.shape[1]); a = np.roll(a / m, int(dreh * a.shape[1]), 1)
x = np.sqrt(np.clip(a / M, 0, 1)); Image.fromarray(np.round(x * 255).astype('u1')).save(aus, quality=82, method=6); import os; print(aus, os.path.getsize(aus), 'Bytes, Deckel', M)
