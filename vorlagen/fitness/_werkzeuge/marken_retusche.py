"""Entfernt kleine fremde Markenzeichen aus den Platzhalter-Fotos (Schuhlogos, Schrift auf Hantelscheiben).
Der Schriftrest auf dem Ärmel im Foto band.jpg liegt außerhalb des Ausschnitts auf der Seite.

  python marken_retusche.py <ordner-mit-fotos> <zielordner>

Die Fotos stammen von Wikimedia Commons (CC BY 2.0, siehe bildnachweis.html); die Lizenz erlaubt Bearbeitungen,
sie sind im Bildnachweis als „bearbeitet“ vermerkt. Koordinaten gelten für die 3840 px breiten Fassungen.
Braucht opencv-python-headless und numpy.
"""
import os, sys
import cv2
import numpy as np

# (Datei, Art, Bereich x0, y0, x1, y1, Zusatz)
#   farbe:  nur Pixel in diesem Farbbereich (HSV, OpenCV-Skala) werden ersetzt
#   dunkel: nur Pixel, die deutlich dunkler sind als ihre Umgebung (Schrift auf hellem Stoff)
#   relief: der ganze (gedrehte) Bereich wird ersetzt (erhabene Schrift auf Gummi), Körnung wird nachgebildet
STELLEN = [
    ('hero.jpg', 'farbe', 1400, 1970, 1525, 2022, ((0, 80, 90), (24, 255, 255))),        # Schuh: Schriftzug
    ('hero.jpg', 'relief', 3030, 1615, 3200, 1870, -66),                                  # rechte Scheibe
    ('hero.jpg', 'relief', 505, 1380, 750, 1665, 60),                                     # linke Scheibe
    ('karte2.jpg', 'farbe', 1500, 2350, 1720, 2470, ((0, 60, 80), (12, 255, 255))),      # linker Schuh: Logo
    ('karte2.jpg', 'farbe', 1500, 2350, 1720, 2470, ((165, 60, 80), (180, 255, 255))),
    ('karte2.jpg', 'farbe', 2800, 2370, 2960, 2490, ((0, 60, 80), (12, 255, 255))),      # rechter Schuh: Logo
    ('karte2.jpg', 'farbe', 2800, 2370, 2960, 2490, ((165, 60, 80), (180, 255, 255))),
    ('studio1.jpg', 'farbe', 760, 1610, 900, 1700, ((0, 60, 80), (12, 255, 255))),       # Schuh: Logo
    ('studio1.jpg', 'farbe', 760, 1610, 900, 1700, ((165, 60, 80), (180, 255, 255))),
]


def maske_farbe(img, box, bereich):
    x0, y0, x1, y1 = box
    hsv = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, np.array(bereich[0]), np.array(bereich[1]))
    return m


def maske_dunkel(img, box, abstand):
    x0, y0, x1, y1 = box
    g = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.int16)
    hintergrund = cv2.medianBlur(g.astype(np.uint8), 41).astype(np.int16)
    return ((hintergrund - g) > abstand).astype(np.uint8) * 255


def maske_relief(box, winkel):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    m = np.zeros((h, w), np.uint8)
    achsen = (int(w * 0.52), int(h * 0.44)) if abs(winkel) < 45 else (int(h * 0.56), int(w * 0.46))
    cv2.ellipse(m, (w // 2, h // 2), achsen, winkel, 0, 360, 255, -1)
    return m


def main():
    quelle, ziel = sys.argv[1], sys.argv[2]
    os.makedirs(ziel, exist_ok=True)
    bilder = {}
    for datei, art, x0, y0, x1, y1, extra in STELLEN:
        img = bilder.get(datei)
        if img is None:
            img = bilder[datei] = cv2.imread(os.path.join(quelle, datei), cv2.IMREAD_COLOR)
        box = (x0, y0, x1, y1)
        if art == 'farbe':
            m = maske_farbe(img, box, extra)
        elif art == 'dunkel':
            m = maske_dunkel(img, box, extra)
        else:
            m = maske_relief(box, extra)
        m = cv2.dilate(m, np.ones((9, 9), np.uint8), iterations=1)
        voll = np.zeros(img.shape[:2], np.uint8)
        voll[y0:y1, x0:x1] = m
        if art == 'relief':
            # großflächig: weicher Übergang und Gummi-Körnung aus der Umgebung
            gefuellt = cv2.inpaint(img, voll, 9, cv2.INPAINT_TELEA)
            # Körnung wie auf dem Gummi rundherum: Streuung im Ring um die Stelle messen, als feines Rauschen zufügen
            ring = cv2.dilate(voll, np.ones((41, 41), np.uint8)) & ~cv2.dilate(voll, np.ones((9, 9), np.uint8))
            fein = img.astype(np.float32) - cv2.GaussianBlur(img, (0, 0), 2).astype(np.float32)
            sigma = float(fein[ring > 0].std())
            rng = np.random.default_rng(7)
            rauschen = cv2.GaussianBlur(rng.normal(0, sigma, img.shape[:2]).astype(np.float32), (0, 0), 0.6)[..., None]
            gefuellt = np.clip(cv2.GaussianBlur(gefuellt, (0, 0), 2).astype(np.float32) + rauschen, 0, 255).astype(np.uint8)
            weich = cv2.GaussianBlur(voll.astype(np.float32) / 255, (0, 0), 6)[..., None]
            img[:] = (img * (1 - weich) + gefuellt * weich).astype(np.uint8)
        else:
            img[:] = cv2.inpaint(img, voll, 5, cv2.INPAINT_TELEA)
        print(datei, art, box, int(m.astype(bool).sum()), 'Pixel ersetzt')
    for datei, img in bilder.items():
        cv2.imwrite(os.path.join(ziel, datei), img, [cv2.IMWRITE_JPEG_QUALITY, 96])
    for datei in os.listdir(quelle):
        if datei.endswith('.jpg') and datei not in bilder:
            cv2.imwrite(os.path.join(ziel, datei), cv2.imread(os.path.join(quelle, datei)), [cv2.IMWRITE_JPEG_QUALITY, 96])


if __name__ == '__main__':
    main()
