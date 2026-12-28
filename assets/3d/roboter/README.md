# Roboter: Modell, Quellen, Neubau

Der Roboter vor der Erde und hinter der Auswahl „Was führt Sie zu mir?“ (Wunsch des Inhabers, 27.12.2026). Das Vorbild war ein Video, das der Inhaber geschickt hat. Daraus stammt nur die Idee (Roboter vor der Scheibe, Schlag, Hand folgt der Maus). Modell, Farben und Texte sind eigene.

## Dateien

- `roboter.bin` (797 KB, gzip) und `roboter.json`: das fertige Modell, rund 96.600 Punkte und 145.500 Dreiecke.
- `bau/basis.py`, `bau/bau.py`: bauen beide Dateien neu.
- `../roboter.js`: Material, Licht, Auftritt, Bewegung, Tippen. `../roboter-wahl.js`: Verbindung zur Seite (wann er steht, wohin er zeigt, Klick auf ein Anliegen, Textmaske).

## Quellen

- Kopf- und Körperform: Grundmodell und Formziele von MakeHuman (github.com/makehumancommunity/makehuman, Ordner `makehuman/data`), Lizenz CC0 1.0. Eine Nennung ist nicht nötig.
- Alles Mechanische (Panzer, Hals, Schultern, Arme, Hände, Augen, Ohrringe) ist im Bauskript selbst konstruiert.

## Neu bauen

Braucht Python 3.13 mit `bpy` (Blender als Paket) und `numpy`. Beim ersten Lauf lädt `basis.py` die MakeHuman-Dateien nach `bau/quelle/` (nicht ins Repo legen).

```
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy numpy
/tmp/bl/bin/python assets/3d/roboter/bau/bau.py assets/3d/roboter
```

Gesichtsausdruck: in `basis.py`, `mensch()`. Größe und Platz auf der Seite: `messe()` in `roboter-wahl.js`. Ablauf des Auftritts: `update()` in `roboter.js`.
