# Vorlage „SERPENT“ (Schmuck)

Nachbau einer Schmuck-Seite aus einem Video von nordicdesigns.co („Interactive 3D website for a jewelry brand“). Ziel war, dass es so gleich wie möglich aussieht.

**Vor dem Einsatz für einen Kunden:** Der Entwurf stammt aus dem Video einer anderen Agentur. Name, Farben, Texte und Bilder vorher ändern, damit eine eigene Seite daraus wird.

## Ansehen

Die Seite braucht einen Webserver, ein Doppelklick auf `index.html` reicht nicht.

```
python3 -m http.server 8000
```

Danach `http://localhost:8000/vorlagen/serpent/` öffnen.

| Zusatz an der Adresse | Wirkung |
| --- | --- |
| `?no3d` | Standbilder statt 3D, so sehen es Geräte ohne 3D |
| `?statisch` | ohne Nachlauf beim Scrollen, gut für Bildschirmfotos |

## Was auf der Seite passiert

| Abschnitt | Inhalt |
| --- | --- |
| Einstieg | Schwarze Schlange schaut zur Maus, Goldschimmer auf den Schuppen, Zunge ab und zu, Augenfarbe wählbar |
| Verwandlung | Beim Scrollen dreht sich der Kopf und wird zu Gold, dann liegt der Reif am Handgelenk |
| Weg zur Ansicht | Die Schlange löst sich vom Arm, kriecht herüber und legt sich als Reif zusammen |
| Ansicht | Reif in 3D drehen, vier Blickwinkel, Zoom, große Ansicht, Metall, Stein und Größe |
| Kollektion | Drei Stücke mit Reitern und Filter |
| Tasche und Kasse | Vorschau. Es wird nichts bestellt und nichts gesendet |

## Dateien

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Aufbau und Texte |
| `assets/css/style.css` | Gestaltung, Farben oben in `:root` |
| `assets/js/main.js` | Bedienung: Scrollen, Auswahl, Tasche, Kasse |
| `assets/3d/szene.js` | Ablauf der 3D-Szene, Zeitplan in `ZEIT`, Farben in `METALLE` und `STEINE` |
| `assets/3d/reif.js` | Form des Reifs und Muster der Schuppen |
| `_werkzeuge/` | Programme, mit denen Bilder und Form entstanden sind. Für die fertige Seite nicht nötig |

## Für einen neuen Kunden anpassen

1. Name: in `index.html` überall „SERPENT“ ersetzen. Das große Wort ist eine Zeichnung (`<svg>` in `.wort`) und muss neu gesetzt werden. Die Logo-Schrift enthält nur die Buchstaben von SERPENT und Ziffern.
2. Preise, Größen und Texte: in `index.html`, dazu die Werte für Tasche und Kasse in `main.js` (`RING` und `4800`).
3. Bilder: in `assets/img/` durch echte Fotos des Kunden ersetzen.
4. Gravur im Reif („SERPENT 750“): in `szene.js`.
5. `impressum.html` und `datenschutz.html` mit den echten Angaben füllen.
6. `noindex` erst entfernen, wenn alles stimmt.

Alle Preise und Angaben sind Beispielwerte aus dem Video.

## Woher Bilder und Schriften kommen

- **KI-Bilder:** die schwarze Schlange im Einstieg und die Hand mit Arm. Beide wurden danach stark nachbearbeitet.
- **Selbst berechnet:** Reif, Ringe, Edelsteine, Tasche, Satin und Ärmel. Es sind keine Fotos echter Ware.
- **Schriften:** Tinos, Instrument Serif, Instrument Sans und Libre Caslon Display (alle SIL Open Font License). Die Lizenztexte liegen in `assets/fonts/`.
- **3D-Programm:** three.js (MIT), liegt mit Lizenz in `assets/3d/`.

## Technik in Kürze

- Kein Baukasten, kein Bauschritt, keine fremden Server, keine Cookies.
- Die Szene zeichnet nur, wenn sich etwas bewegt, und pausiert außerhalb des Bildes.
- Bei „Bewegung reduzieren“ entfällt der Nachlauf. Ohne 3D erscheinen Standbilder.
- Alles lässt sich mit der Tastatur bedienen, der Reif dreht mit den Pfeiltasten.
