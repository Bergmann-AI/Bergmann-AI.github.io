#!/bin/sh
# Baut den Roboter neu: Formen -> Licht -> verpacken. Aufruf im Projektordner: sh assets/3d/roboter/bau/baue.sh [Pfad zu python]
# Rund vier Minuten auf vier Kernen. GROB=1 davor rechnet das Licht gröber (zum Probieren).
set -e
P=${1:-python3}; cd "$(dirname "$0")"
$P koerper.py & k=$!; $P arm.py & a=$!
wait $k; wait $a   # bricht ab, wenn eines von beiden scheitert
$P backen.py
$P tisch.py    # Schatten für die Armhaltungen am Schreibtisch; ändert sich dort der Ablauf, vorher haltungen.cjs laufen lassen
$P packen.py ..
