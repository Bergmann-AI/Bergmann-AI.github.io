"""Malt die Beschriftung der Containerseite (assets/3d/seite.webp).  python -I beschriftung.py <archivo.ttf> <aus.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
W, H = 4096, 1758; TTF = sys.argv[1]; S = 2
def schrift(g, w=900, b=125): f = ImageFont.truetype(TTF, g); f.set_variation_by_axes([w, b]); return f
O, WEISS, GRAU = (255, 84, 4), (240, 241, 243), (150, 155, 162)
im = Image.new('RGB', (W, H), (29, 31, 35)); d = ImageDraw.Draw(im)
k = 1.12*.62                                                     # Steigung wie am Fahrerhaus
def band(u, b, f): d.polygon([(u, H), (u+b, H), (u+b+H*k*.78, 0), (u+H*k*.78, 0)], fill=f)
band(90, 330, O); band(520, 120, O)
def traeger(x, y, h, f):                                          # I als Stahlträger
    b, s, fl, r = h*.667, h*.23, h*.21, h*.062
    d.rectangle((x, y, x+b, y+fl), fill=f); d.rectangle((x, y+h-fl, x+b, y+h), fill=f); m = x+b/2; d.rectangle((m-s/2, y, m+s/2, y+h), fill=f)
    for sx in (-1, 1):
        for oben in (0, 1):
            cx = m+sx*(s/2+r); cy = y+fl+r if not oben else y+h-fl-r; ex = m+sx*s/2; ey = y+fl if not oben else y+h-fl
            d.rectangle((min(ex, cx), min(ey, cy), max(ex, cx), max(ey, cy)), fill=f); d.ellipse((cx-r, cy-r, cx+r, cy+r), fill=(29, 31, 35))
    return b
def logo(x, y, h, f1, f2):
    f = schrift(1000); cap = -f.getbbox('H', anchor='ls')[1]; f = schrift(int(1000*h/cap)); p = h*.075
    for t in ('KRAN', 'I', 'CH'):
        if t == 'I': x += traeger(x, y, h, f2)+p
        else:
            for c in t:
                b = f.getbbox(c, anchor='ls'); d.text((x-b[0], y+h), c, font=f, fill=f1, anchor='ls'); x += b[2]-b[0]+p*(.55 if c in 'A' else .8)
    return x
def breite(h): 
    global d; a = d; d = ImageDraw.Draw(Image.new('RGB', (W, H))); x = logo(0, 0, h, WEISS, O); d = a; return x
x0 = 1560; h = 330; h = int(h*2240/breite(h)); logo(x0, 560, h, WEISS, O)
f = schrift(150, 640, 118); t = 'BAUUNTERNEHMUNG'; bb = sum(f.getlength(c) for c in t); sp = (2215-bb)/(len(t)-1); x = x0+8
for c in t: d.text((x, 560+h+230), c, font=f, fill=WEISS, anchor='ls'); x += f.getlength(c)+sp
f = schrift(74, 560, 100); d.text((x0+8, 1380), 'Rohbau', font=f, fill=O, anchor='ls'); d.text((x0+420, 1380), 'Stahlbau', font=f, fill=O, anchor='ls'); d.text((x0+880, 1380), 'Tiefbau', font=f, fill=O, anchor='ls')
f = schrift(60, 600, 100); d.text((W-130, 190), 'KRNU 300 187 4', font=f, fill=GRAU, anchor='rs'); d.text((W-130, 262), '22G1', font=f, fill=GRAU, anchor='rs')
a = np.asarray(im).astype(np.float32); r = np.random.default_rng(3); n = r.standard_normal((H//8, W//8)); n = np.asarray(Image.fromarray((n*40+128).clip(0, 255).astype(np.uint8)).resize((W, H), 3).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)-128
a = np.clip(a*(1+n[..., None]/900), 0, 255).astype(np.uint8); Image.fromarray(a).resize((W//2, H//2), 1).save(sys.argv[2])
