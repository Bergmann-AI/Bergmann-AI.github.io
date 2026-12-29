# Vorlage „Uhrenmarke“ (in Arbeit, Stand 29.12.2026)

Website für eine Uhrenmarke mit Scroll-Film und 3D-Uhr, nachgebaut nach einem Referenzvideo, ohne dessen Markennamen, Texte und Bilder.
Eigene Uhr, eigener Name (Bergmann AI, wie bei der Parfum-Vorlage), erfundene Stadt statt eines echten Wahrzeichens.

## Geplanter Ablauf der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Mann mit Uhr halb unter Wasser. Beim Scrollen laufen Film und Zeiger rückwärts, bis er trocken am Beckenrand steht |
| 2 | Der Blick zur Uhr | Kamera fährt ans Handgelenk. An der Krone drehen macht aus Abend Nacht |
| 3 | Kollektion | drei Uhren, Preise als Beispiel markiert |
| 4 | Konfigurator | 3D-Uhr drehen und zerlegen, Zifferblatt und Größe wählen, Gravur, Größen-Check am Handgelenk |
| 5 | Warenkorb | Uhr in der Schatulle, endet in einer Anfrage (kein echter Verkauf) |

## Wer macht was

- **Bilder und Clips:** der Inhaber mit ChatGPT und Grok, Prompts in `_werkzeuge/prompts/prompts.py`. `python seite.py ordner/` baut daraus eine Seite mit Kopier-Knöpfen.
- **Uhr:** eigenes 3D-Modell aus Code, `_werkzeuge/blender/uhr.py` (1 Einheit = 1 mm). Rendern:
  `python uhr.py --blick vorne --blatt petrol --out uhr.png` mit einem Python, in dem Blender als Modul installiert ist (`pip install bpy numpy pillow shapely`).
  Blicke: `vorne`, `schraeg`, `seite`, `nah`. Blätter: `petrol`, `champagner`, `anthrazit`.
- **Film:** Clip 2 (Sturz) läuft auf der Seite rückwärts. Clip 2 und Clip 3 starten vom selben Bild, dadurch passen sie ohne Sprung aneinander.

## Noch offen

Uhrwerk und zerlegte Ansicht, 3D-Datei fürs Web, die Seite selbst, KI-Hinweis an den Filmbildern, Impressum und Datenschutz.

Schrift auf dem Zifferblatt: Cinzel, SIL Open Font License (Lizenztext in `_werkzeuge/blender`).
