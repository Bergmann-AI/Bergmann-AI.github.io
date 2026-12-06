#!/bin/sh
# Rendert die Speicher-Bilder der Vorlage „Solar“ in voller Größe (Rohbilder mit Transparenz) nach $ROH.
# Alle anderen Bilder der Seite sind seit Dezember 2026 ChatGPT-Bilder (_werkzeuge/fotos_vorbereiten.py); ihre Renders
# stehen unten auskommentiert und im Verlauf (Commit 8f06561).
# Aufruf im Repo-Ordner mit dem Python, in dem bpy installiert ist:
#   PY=/pfad/zu/python sh vorlagen/solar/_werkzeuge/blender/alle.sh
# Danach: python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py "$ROH"
# Dauer auf 4 Kernen: etwa 30 Minuten.
set -e
PY=${PY:-python3}
HIER=$(dirname "$0")
ROH=${ROH:-$HIER/../roh}
mkdir -p "$ROH"
R() { "$PY" "$HIER/produkte.py" "$@"; }
# R hero         --out "$ROH/hero.png"        --size 2880 --samples 128   # Einstieg: Hausmodell im Abendlicht
# R haus         --out "$ROH/haus.png"        --size 2560 --samples 160   # Anfrage: Hausmodell bei Tag
# R module       --out "$ROH/module.png"      --size 2400 --samples 160   # Photovoltaik: drei Module
# R modul        --out "$ROH/modul.png"       --size 2400 --samples 128   # Highlight: Nahaufnahme Modulecke
R speicher     --out "$ROH/speicher.png"    --size 1800 --samples 160   # Highlight: Speicher
R speicherwahl --module 2 --out "$ROH/speicher-2.png" --size 1800 --samples 128   # Größenwahl, gleiche Kamera
R speicherwahl --module 3 --out "$ROH/speicher-3.png" --size 1800 --samples 128
R speicherwahl --module 4 --out "$ROH/speicher-4.png" --size 1800 --samples 128
# R wallbox      --out "$ROH/wallbox.png"     --size 1800 --samples 160   # Highlight: Wallbox
# R wallbox2     --out "$ROH/wallbox2.png"    --size 1800 --samples 128   # Abschnitt Wallbox: von links vorn
# R waermepumpe  --out "$ROH/waermepumpe.png" --size 2000 --samples 160   # Abschnitt Wärmepumpe
# R luefter2     --out "$ROH/luefter2.png"    --size 2000 --samples 128   # Highlight: Wärmepumpe nah
# Die Szene „Ein Tag mit Ihrer Anlage“ zeigt seit Dezember 2026 fünf Fotos (_werkzeuge/tag_fotos.py), nicht mehr diese Bildfolge.
# Die alte Blender-Fassung (48 Bilder, 16:9) steht im Verlauf, Commit f1dff46. Nur zusammen mit STUNDEN und BREITEN in main.js zurückholen.
# R tag --stunden 6.5,6.8667,7.2333,7.6,7.9667,8.3333,8.7,9.0667,9.4333,9.8,10.1667,10.5333,10.9,11.2667,11.6333,12,12.3571,12.7143,13.0714,13.4286,13.7857,14.1429,14.5,14.8571,15.2143,15.5714,15.9286,16.2857,16.6429,17,17.25,17.5,17.75,18,18.25,18.5,18.75,19,19.25,19.5,19.75,20,20.25,20.5,20.75,21,21.25,21.5 --out "$ROH/tag.png" --size 2560 --samples 36
