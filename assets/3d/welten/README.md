# 3D-Welten hinter den Bereichen

Hinter jedem Bereich der Startseite steht eine eigene 3D-Welt (Wunsch des Inhabers, 30.12.2026: „zu jedem Bereich ein passender Hintergrund, es soll sehr anspruchsvoll aussehen, gerne mehr 3D-Figuren“ und „hier und da mal ein paar 3D-Funktionen, die Seite soll die Kunden umhauen, aber schnell laden und flüssig laufen“). Seit dem 31.12.2026 sind sie noch einmal feiner gebaut (Wunsch: „Die ganzen 3D-Objekte sollen in einer höheren Qualität sein“). Alle Figuren sind selbst konstruiert, ohne fremde Modelle, Marken oder KI-Bilder.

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

- `<name>.bin` (gzip, 0,3 bis 1 MB) und `<name>.json`: das fertige Modell mit vorausberechnetem Licht. Jede Welt lädt erst, kurz bevor man sie sieht.
- `<name>-feld.webp`: ein grobes Raster um die Figur, in dem steht, wie weit es bis zur nächsten Fläche ist. Damit spiegeln sich benachbarte Teile richtig ineinander (Zahnrad im Messing, Kugel in der Schiene).
- `<name>-licht.webp` (Büro, Kugelbahn): Schatten auf großen ebenen Flächen als Bild, damit ihre Kanten scharf sind.
- `holz.webp`: Maserung von echtem, eingescanntem Nussholz. Wie hell es ist, steht je Figur als `maserung` in `welten-katalog.js` (1 = sehr dunkel, 2.4 = Schreibtisch). `zimmer.webp`: ein echtes Zimmer, das sich schwach in Metall und Lack spiegelt.
- `bild/`: Standbilder der Welten, nur für Geräte ohne 3D, mit Datensparmodus oder wenn eine Welt nicht lädt. Quer für Laptop, hoch für Handy, `-wolken` für die Ansicht „Website“. Aufgenommen ohne Text und ohne die Abdunklung dahinter; ändert sich eine Welt sichtbar, neu aufnehmen.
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
| `film/wort.py` | zeichnet den Schriftzug des Einstiegs aus der echten Schrift neu |

## Regeln, damit es flüssig und lesbar bleibt

- Ein einziges Bildfeld für die ganze Seite, höchstens zwei Welten gleichzeitig, je Welt drei bis fünf Zeichenaufrufe. Schatten und zurückgeworfenes Licht sind vorausberechnet.
- Kommen Bilder zu spät, sinkt nur, was man nicht sieht: die Auflösung des unscharfen Hintergrunds, dann fällt das Spiegelbild im Boden weg (`sparen` in `welten.js`, spart fast die Hälfte der Punkte). Die Figur behält die volle Schärfe des Bildschirms. Bringt das Herunterschalten nichts, geht alles zurück auf voll (`governor` in `scene.js`).
- Zum Nachsehen am Gerät: `/?fps`. „Figur“ muss mindestens so groß sein wie „Bildschirm“ (auf 3x-Handys mindestens 2.25x). „Rechnen“ ist die Zeit des Prozessors je Bild.
- Keine Muster auf den Figuren, die kleiner als ein paar Pixel werden, und kein Zufall in den Spiegelungen: Beides sieht am Handy aus wie grobe Pixel.
- Lesen geht vor: Neben oder über der Überschrift hat die Figur freien Platz, danach läuft der Text darüber und das Licht wird kleiner. Auf Text, Knöpfen und Links greift das Anfassen nicht, hoch und runter wischen scrollt immer.
- „Weniger Bewegung“ am Gerät eingestellt: Alles steht still, nichts zum Anfassen.

## Woran man die Qualität sieht (und was man nicht wieder kaputt machen sollte)

- **Ruhiger Glanz:** Die Breite einer Glanzstelle kommt aus der Krümmung der Fläche, genau berechnet statt geschätzt. Dünne Stangen und Goldkanten flimmern dadurch nicht.
- **Ränder ohne Zacken:** `randreihen()` in `form.py` legt gleichmäßige Punktreihen an den Rand großer Platten, `dicht()` teilt lange Bögen fein auf.
- **Kein Grau in Ecken:** Punkte, die unter einem anderen Teil liegen, bekommen das Licht ihrer sichtbaren Nachbarn (`_unter` und `fuelle` in `welt.py`), nicht die Dunkelheit darunter.
- **Boden ohne Kästen:** Das Licht am Boden läuft vor der Figur weich aus (`pool` in `welten-katalog.js`), denn dort beginnt der Text. Ist der Boden an dieser Stelle hell, sieht man um jede Textzeile einen dunklen Hof. Die großen Studiolampen spiegeln sich im Boden kaum und nur nah an der Figur (`fern()` in `welt-material.js`), sonst stehen beim Drehen helle Vierecke am Bildrand.
- **Weniger Dreiecke, gleiches Bild:** `schlank.py` nimmt heraus, was kleiner als ein Bildpunkt ist. `GROB=0` vor dem Aufruf schaltet das zum Vergleichen ab.

## Quellen

- Formen, Lampen und Schliffe: selbst konstruiert, in `bau/`.
- `holz.webp`: „Wood027“ von ambientCG, Lizenz CC0. Aufbereitet mit `bau/holz.py`.
- `zimmer.webp`: „Hotel Room“ von Poly Haven (Greg Zaal), Lizenz CC0. Aufbereitet mit `bau/zimmer.py`.
- Eine Nennung ist bei CC0 nicht nötig.

## Neu bauen

Braucht Python 3.13 mit `bpy` (Blender als Paket), `numpy`, `scipy`, `embreex`, `numba`, `pillow` und `zopfli`. Ein Modell dauert ein bis drei Minuten.

```
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy numpy scipy embreex numba pillow zopfli
sh assets/3d/welten/bau/baue.sh /tmp/bl/bin/python            # alle
sh assets/3d/welten/bau/baue.sh /tmp/bl/bin/python tresor     # nur eine
```

`form.py` enthält die Bausteine (Drehkörper, Platten, Rohre, Ketten, Zahnräder, Schrauben), `welt.py` das Licht und das Verpacken, `<name>.py` die jeweilige Welt, `brief.py` den Briefumschlag. `RUNDEN=15` vor dem Aufruf verpackt gründlicher (1 bis 4 % kleiner, dauert länger).

Neuer Bereich mit eigener Welt: `data-welt="name"` an den Abschnitt in `index.html`, Eintrag in `welten-katalog.js`, Modell nach dem Muster einer vorhandenen Datei in `bau/`.

Nach einer Änderung an einer 3D-Datei die Zahl hinter `?v=` überall gleich erhöhen (in den Dateien unter `assets/3d/` und in `index.html`), sonst zeigt der Browser noch die alte Fassung.
