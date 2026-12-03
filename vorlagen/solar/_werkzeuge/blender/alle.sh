#!/bin/sh
# Rendert alle Produktbilder der Vorlage in voller Größe (Rohbilder mit Transparenz).
# Aufruf im Repo-Ordner mit dem Python, in dem bpy installiert ist:  PY=/pfad/zu/python sh vorlagen/solar/_werkzeuge/blender/alle.sh
set -e
PY=${PY:-python3}
HIER=$(dirname "$0")
ROH=${ROH:-$HIER/../roh}
mkdir -p "$ROH"
"$PY" "$HIER/produkte.py" haus        --out "$ROH/haus.png"        --size 2560 --samples 160
"$PY" "$HIER/produkte.py" module      --out "$ROH/module.png"      --size 2400 --samples 160
"$PY" "$HIER/produkte.py" waermepumpe --out "$ROH/waermepumpe.png" --size 2000 --samples 160
"$PY" "$HIER/produkte.py" speicher    --out "$ROH/speicher.png"    --size 1800 --samples 160
"$PY" "$HIER/produkte.py" wallbox     --out "$ROH/wallbox.png"     --size 1800 --samples 160
