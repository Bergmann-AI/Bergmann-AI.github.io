# Roboter: Modell, Licht, Quellen, Neubau

Der Roboter vor der Erde und hinter der Auswahl „Was führt Sie zu mir?“ (Wunsch des Inhabers, 27.12.2026). Seit dem 29.12.2026 sieht er aus wie ein Roboter im Kinofilm: weißer Lack, an den Gelenken dunkles Metall, Stahl, Schrauben und Kabel, keine blauen Teile (Wunsch des Inhabers). Ein Video und ein Bild des Inhabers gaben die Richtung vor; Modell, Aufbau und Texte sind eigene, ohne fremde Marke.

## Dateien

- `roboter.bin` (1,32 MB, gzip) und `roboter.json`: das fertige Modell, rund 107.000 Punkte und 160.000 Dreiecke. Je Punkt steht darin auch, wie weit die Schatten der Filmlampen reichen.
- `../roboter.js`: Auftritt, Bewegung, Tippen. `../roboter-material.js`: Lack, Metall, Augen, Lampen, Spiegelungen. `../roboter-wahl.js`: Verbindung zur Seite (wann er steht, wohin er zeigt, Klick auf ein Anliegen, Textmaske). `../bloom.js`: setzt Roboter und Erde zusammen (Schärfe wie bei einer Filmkamera, Filmkorn, Abdunkeln hinter Texten).
- `bau/`: baut Modell und Licht neu.

| Datei in `bau/` | Aufgabe |
|---|---|
| `basis.py` | Kopf und Körper aus MakeHuman, Gesicht |
| `feld.py`, `werkzeug.py` | Formen mit runden Kanten, Schrauben, Kabel, Netze |
| `koerper.py`, `arm.py` | Rumpf, Hals, Kopf; Schulter, Arm, Hand |
| `licht.py`, `passen.py`, `backen.py` | fünf Lampen wie am Filmset, Schatten und zurückgeworfenes Licht mit Strahlen vorausberechnet |
| `packen.py` | wirft Unsichtbares weg, ordnet und verpackt |

Die Lampen stehen zweimal: in `bau/licht.py` (für die Schatten) und oben in `../roboter-material.js` (für Glanz und Spiegelung). Wer eine Lampe ändert, ändert beide Stellen und baut neu.

## Quellen

- Kopf- und Körperform: Grundmodell und Formziele von MakeHuman (github.com/makehumancommunity/makehuman, Ordner `makehuman/data`), Lizenz CC0 1.0. Eine Nennung ist nicht nötig.
- Alles Mechanische (Schalen, Hals, Schultern, Arme, Hände, Augen, Ohrscheiben) ist in den Bauskripten selbst konstruiert.

## Neu bauen

Braucht Python 3.13 mit `bpy` (Blender als Paket), `numpy`, `scikit-image`, `fast-simplification` und `embreex`. Beim ersten Lauf lädt `basis.py` die MakeHuman-Dateien nach `bau/quelle/` (nicht im Repo, wie auch `bau/zwischen/`).

```
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy numpy scikit-image fast-simplification embreex zopfli
sh assets/3d/roboter/bau/baue.sh /tmp/bl/bin/python
```

Gesichtsausdruck: in `basis.py`, `mensch()`. Größe und Platz auf der Seite: `messe()` in `roboter-wahl.js`. Ablauf des Auftritts: `update()` in `roboter.js`.
