# 3D-Welten hinter den Bereichen

Hinter jedem Bereich der Startseite steht eine eigene 3D-Welt (Wunsch des Inhabers, 30.12.2026: „zu jedem Bereich ein passender Hintergrund, es soll sehr anspruchsvoll aussehen, gerne mehr 3D-Figuren“ und „hier und da mal ein paar 3D-Funktionen, die Seite soll die Kunden umhauen, aber schnell laden und flüssig laufen“). Alle Figuren sind selbst konstruiert, ohne fremde Modelle, Marken oder KI-Bilder.

| Bereich | Welt | Was man sieht | Ziehen oder wischen | Klicken oder tippen |
|---|---|---|---|---|
| Worauf Sie sich verlassen können | `tresor` | Tresortür mit Riegelwerk, dahinter Schließfächer | man schaut seitlich an der Tür vorbei hinein | die Tür schwingt weit auf, ein Brief fliegt heraus; genauso beim Knopf „Freigeben“, „Ändern“ schließt sie |
| Was die Büro-Automatisierung heute kann | `buero` | der Roboter sortiert Post an einem Schreibtisch | man geht um den Tisch | auf die Lampe: aus und an; sonst schaut er auf und nickt |
| derselbe Bereich, Ansicht „n8n“ | `bahn` | Kugelbahn mit Heber, Weiche und Klappen | man geht um die Bahn | eine rote Kugel fällt hinein, läuft mit und rollt am Ende auf den Besucher zu |
| Häufige Fragen | `helfer` | kleiner Roboter auf einem Rad, dreht sein Schild von „?“ auf Haken | man geht um ihn herum | er freut sich oder winkt, das Schild dreht sich, Fragen im Hintergrund werden zu Haken (beim Lesen auch von selbst) |
| Angebote und Preise | `waage` | Balkenwaage mit Gewichten und Krone | man geht um sie herum | die angeklickte Schale senkt sich, die Gewichte hüpfen, die Krone dreht sich in der Luft |
| Abschluss | `uhr` | Uhrwerk mit der Erde darin, zeigt die echte Uhrzeit | die Zeit läuft mit der Hand vor und zurück | das Räderwerk schnurrt los, die Erde dreht sich mit |

Im Einstieg lässt sich die Erde selbst mit Maus oder Finger drehen (`hand` in `scene.js`). Der Bereich Websites behält die Wolken-Bühne des Inhabers. In der Ansicht „Website“ stehen die Figuren vor seinen lila Abendwolken.

## Dateien

- `<name>.bin` (gzip, 0,6 bis 0,9 MB) und `<name>.json`: das fertige Modell mit vorausberechnetem Licht. Jede Welt lädt erst, kurz bevor man sie sieht.
- `bild/`: Standbilder der Welten, nur für Geräte ohne 3D, mit Datensparmodus oder wenn eine Welt nicht lädt. Quer für Laptop, hoch für Handy, `-wolken` für die Ansicht „Website“.
- `wolken-quer.webp`, `wolken-hoch.webp`: die Abendwolken klein, nur zum Spiegeln in Metall und Boden.
- `bau/`: baut die Modelle neu.

| Datei in `assets/3d/` | Aufgabe |
|---|---|
| `welten.js` | welcher Bereich zeigt welche Welt, wann lädt sie, Kamera beim Scrollen |
| `welten-katalog.js` | je Welt: Ausschnitt, Bewegung, was beim Antippen passiert |
| `griff.js` | Figuren mit Maus oder Finger drehen und antippen, Hinweis beim ersten Mal |
| `welt.js` | ein Modell laden und zeichnen |
| `welt-material.js`, `filmlicht.js` | Messing, Stahl, Lack, Holz, Papier; Lampen, Spiegelungen, Filmkurve |
| `roboter-buero.js` | der große Roboter am Schreibtisch |
| `textmaske.js` | hält das Bild hinter Buchstaben dunkel, damit Text lesbar bleibt: in den Welten, hinter dem Roboter und vor der Erde allein, solange er noch lädt |
| `bloom.js` | setzt alles zusammen: Figur scharf, Raum dahinter weich, Filmkorn |
| `karten.py` | verpackt Erdkarten und Schriftzug als AVIF |

## Regeln, damit es flüssig und lesbar bleibt

- Ein einziges Bildfeld für die ganze Seite, höchstens zwei Welten gleichzeitig, je Welt drei bis fünf Zeichenaufrufe. Schatten und zurückgeworfenes Licht sind vorausberechnet.
- Kommen Bilder zu spät, sinkt zuerst die Auflösung des Hintergrunds, dann die der Figur (`governor` in `scene.js`). Auf den zwei niedrigsten Stufen fällt auch ihr Spiegelbild im Boden weg (`sparen` in `welten.js`): Das spart fast die Hälfte der Punkte. Zum Nachsehen am Gerät: `/?fps`.
- Lesen geht vor: Neben oder über der Überschrift hat die Figur freien Platz, danach läuft der Text darüber und das Licht wird kleiner. Auf Text, Knöpfen und Links greift das Anfassen nicht, hoch und runter wischen scrollt immer.
- „Weniger Bewegung“ am Gerät eingestellt: Alles steht still, nichts zum Anfassen.

## Neu bauen

Braucht Python 3.13 mit `bpy` (Blender als Paket), `numpy`, `scipy`, `embreex` und `zopfli`. Ein Modell dauert ein bis drei Minuten.

```
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy numpy scipy embreex zopfli
sh assets/3d/welten/bau/baue.sh /tmp/bl/bin/python            # alle
sh assets/3d/welten/bau/baue.sh /tmp/bl/bin/python tresor     # nur eine
```

`form.py` enthält die Bausteine (Drehkörper, Platten, Rohre, Ketten, Zahnräder, Schrauben), `welt.py` das Licht und das Verpacken, `<name>.py` die jeweilige Welt, `brief.py` den Briefumschlag. `RUNDEN=15` vor dem Aufruf verpackt gründlicher (1 bis 4 % kleiner, dauert länger).

Neuer Bereich mit eigener Welt: `data-welt="name"` an den Abschnitt in `index.html`, Eintrag in `welten-katalog.js`, Modell nach dem Muster einer vorhandenen Datei in `bau/`.

Nach einer Änderung an einer 3D-Datei die Zahl hinter `?v=` überall gleich erhöhen (in den Dateien unter `assets/3d/` und in `index.html`), sonst zeigt der Browser noch die alte Fassung.
