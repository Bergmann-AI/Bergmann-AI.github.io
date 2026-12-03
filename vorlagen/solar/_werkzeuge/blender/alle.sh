#!/bin/sh
# Rendert alle Bilder der Vorlage „Solar“ in voller Größe (Rohbilder, meist mit Transparenz) nach $ROH.
# Aufruf im Repo-Ordner mit dem Python, in dem bpy installiert ist:
#   PY=/pfad/zu/python sh vorlagen/solar/_werkzeuge/blender/alle.sh
# Danach: python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py "$ROH"
# Dauer auf 4 Kernen: etwa 2 Stunden (die Bildfolge „tag“ allein etwa 45 Minuten).
set -e
PY=${PY:-python3}
HIER=$(dirname "$0")
ROH=${ROH:-$HIER/../roh}
mkdir -p "$ROH"
R() { "$PY" "$HIER/produkte.py" "$@"; }
R hero         --out "$ROH/hero.png"        --size 2880 --samples 128   # Einstieg: Hausmodell im Abendlicht
R haus         --out "$ROH/haus.png"        --size 2560 --samples 160   # Anfrage: Hausmodell bei Tag
R module       --out "$ROH/module.png"      --size 2400 --samples 160   # Photovoltaik: drei Module
R modul        --out "$ROH/modul.png"       --size 2400 --samples 128   # Highlight: Nahaufnahme Modulecke
R speicher     --out "$ROH/speicher.png"    --size 1800 --samples 160   # Highlight: Speicher
R speicherwahl --module 2 --out "$ROH/speicher-2.png" --size 1800 --samples 128   # Größenwahl, gleiche Kamera
R speicherwahl --module 3 --out "$ROH/speicher-3.png" --size 1800 --samples 128
R speicherwahl --module 4 --out "$ROH/speicher-4.png" --size 1800 --samples 128
R wallbox      --out "$ROH/wallbox.png"     --size 1800 --samples 160   # Highlight: Wallbox
R wallbox2     --out "$ROH/wallbox2.png"    --size 1800 --samples 128   # Abschnitt Wallbox: von links vorn
R waermepumpe  --out "$ROH/waermepumpe.png" --size 2000 --samples 160   # Abschnitt Wärmepumpe
R luefter2     --out "$ROH/luefter2.png"    --size 2000 --samples 128   # Highlight: Wärmepumpe nah
# Bildfolge für die Szene „Ein Tag mit Ihrer Anlage“ (16:9, über die ganze Breite): 16 Uhrzeiten, muss zu STUNDEN in assets/js/main.js passen
R tag --stunden 6.5,7.5,8.5,10,11.5,13,14.5,16,17,18,18.75,19.25,19.75,20.25,20.75,21.5 --out "$ROH/tag.png" --size 2560 --samples 36
