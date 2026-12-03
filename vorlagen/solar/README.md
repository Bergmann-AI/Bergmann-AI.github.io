# Vorlage „Solar“

Website für einen Elektro- und Heizungsbetrieb (Photovoltaik, Stromspeicher, Wallbox, Wärmepumpe), gestaltet nach dem
Vorbild großer Produktseiten von Apple: helle Kacheln mit schmalen weißen Fugen, ein Produkt pro Kachel, große ruhige
Überschriften, zwei runde Knöpfe. Übernommen sind nur Aufbau und Gestaltungsprinzipien, keine Texte, Bilder, Schriften
oder Code von Apple. Wunsch des Inhabers vom 02.12.2026 („2 gute Websites von großen Unternehmen wie Apple“, anders als
die bisherigen Vorlagen).

Reines HTML, CSS und JavaScript. Kein Build-Schritt, keine fremden Server (Schrift und Bilder liegen im Ordner).

**Ansehen:** im Repo-Ordner `python3 -m http.server` starten und `http://localhost:8000/vorlagen/solar/` öffnen.

## Aufbau der Seite

| Abschnitt | Grund | Bild |
|---|---|---|
| Hinweiszeile „Schon eine Solaranlage auf dem Dach?“ | Weiß | – |
| Einstieg „Solaranlage und Wärmepumpe für Ihr Haus.“ | Hellgrau | Hausmodell mit Solardach, Wärmepumpe, Wallbox |
| Photovoltaik | Weiß | drei vollschwarze Module |
| Stromspeicher / Wallbox (nebeneinander) | Hellgrau / Schwarz | Speicher / Wallbox mit Kabel |
| Wärmepumpe | Hellgrau | Außeneinheit |
| Anmeldung und Förderung / Ihre Anlage in der App | Hellgrau / helles Sonnengelb | Liste der Anmeldungen / Handy mit App (beides echtes HTML) |
| Ablauf in vier Schritten | Weiß | – |
| Technik im Überblick | Hellgrau | Linien-Symbole |
| Fragen und Antworten | Weiß | – |
| Beratung anfragen (Formular) | Hellgrau | – |
| Fußzeile | Hellgrau | – |

Am Handy stehen die Kacheln untereinander, das Menü öffnet sich als ganze Seite.

## Für einen Kunden anpassen

1. **Name und Ort:** in `index.html`, `impressum.html` und `datenschutz.html` überall „Firstwerk“, „Musterstraße“ und
   „Musterstadt“ ersetzen, `<title>` und Beschreibung anpassen. Das Zeichen (Dachfirst mit Sonne) steht als `<symbol id="zeichen">`
   oben in jeder Seite und als `assets/img/zeichen.svg` (Browser-Symbol): durch das Logo des Kunden ersetzen, am besten als SVG.
2. **Farben und Schrift:** nur im `:root`-Block oben in `assets/css/style.css`. Die Markenfarbe ist Sonnengelb `#f2b01e`
   als Knopffläche mit dunkler Schrift (8,9 : 1). Gelb hat zum weißen Grund nur 1,9 : 1; das ist erlaubt, weil die Schrift
   den Knopf erkennbar macht und der Fokusring eine eigene Farbe hat (`--focus`). Eine dunkle Kundenfarbe kann direkt `--accent` werden,
   dann `--accent-ink` auf Weiß stellen.
3. **Texte:** direkt in `index.html`. Alle Sätze sind Beispieltexte. **Vom Kunden bestätigen lassen:** „Angebot mit Festpreis“,
   „Beratung bei Ihnen zu Hause“, „Wir melden die Anlage an … helfen beim Förderantrag“, „bis 11 kW Ladeleistung“,
   „Notstrom auf Wunsch“, „später erweiterbar“, die Zahlen in der App (Beispielanlage). Nichts davon ist echt.
4. **Formular:** öffnet das E-Mail-Programm mit der fertigen Nachricht an `anfrage@example.com` (oben in `assets/js/main.js`,
   `EMPFAENGER`). Für einen echten Kunden die Adresse eintragen oder das Formular an seinen Dienst senden (z. B. n8n-Webhook).
   Telefonnummer gibt es auf der Seite noch nicht: die echte Nummer in die Liste neben dem Formular und ins Impressum.
5. **Impressum und Datenschutz:** `impressum.html` und `datenschutz.html` mit den echten Angaben füllen.
6. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live gehen soll.
7. **Fußzeile:** den Satz „Vorlage: … sind Beispiele“ löschen, sobald echte Angaben drinstehen.

## Woher die Bilder kommen

- **Alle Produktbilder** (Hausmodell, Module, Speicher, Wallbox, Wärmepumpe) sind eigene 3D-Modelle, mit Blender Cycles
  gerendert: `_werkzeuge/blender/produkte.py`. Frei erfundene Geräte ohne Herstellerzeichen, keine Fotos, keine KI-Bilder.
  Für einen echten Betrieb besser echte Fotos seiner Arbeit (Dächer, Montage, eingebaute Geräte) oder Bilder der Hersteller,
  die er verbaut (Nutzungsrechte klären).
- **Neu rendern:** mit einem Python, in dem Blender als Modul installiert ist (`pip install bpy numpy pillow`, getestet mit bpy 5.3):
  `PY=/pfad/zu/python sh vorlagen/solar/_werkzeuge/blender/alle.sh` (alle fünf, zusammen etwa 30 Minuten auf 4 Kernen; Rohbilder
  landen in `_werkzeuge/roh/`, nicht im Repo). Danach `python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <ordner-mit-rohbildern>`:
  Das schneidet den durchsichtigen Rand ab, entfernt den feinen Schleier aus dem Schattenfänger, erzeugt AVIF und WebP in allen
  Größen (Skript `bilder.py` aus dem Skill website-bilder) und setzt die `<picture>`-Bausteine in `index.html` ein.
- **Schrift:** Hanken Grotesk, SIL Open Font License (`assets/fonts/HankenGrotesk-OFL.txt`).
- **Symbole:** Lucide, ISC-Lizenz.

## Technik in Kürze

- Die Bilder haben einen durchsichtigen Hintergrund mit weichem Schatten; sie stehen auf jeder hellen Kachelfarbe.
- Kopfzeile fest oben, deckend (kein Glas-Effekt). Fokusring überall sichtbar, `scroll-padding-top` hält Sprungziele frei.
- Keine Einblende-Effekte beim Scrollen; Knöpfe geben beim Drücken nach, Menü und Formular reagieren kurz und ruhig.
  Mit „Bewegung reduzieren“ im Betriebssystem fällt auch das weg.
- Gewicht beim ersten Laden am Laptop: Schrift 34 KB, Einstiegsbild als AVIF 30 bis 45 KB.
