# Vorlage „Solar“

Website für einen Elektro- und Heizungsbetrieb (Photovoltaik, Stromspeicher, Wallbox, Wärmepumpe), gestaltet nach dem
Vorbild der Produktseiten von Apple (z. B. der Seite eines Pro-iPhones): schwarze Bühne, riesige Produktbilder,
große Kennzahlen, Highlights zum Wischen, eine Szene, die beim Scrollen einen Tag am Haus zeigt, und ein Wähler, der
das Bild wechselt. Übernommen sind nur Aufbau und Gestaltungsprinzipien, keine Texte, Bilder, Schriften oder Code von Apple.

Wunsch des Inhabers vom 02.12.2026 („2 gute Websites von großen Unternehmen wie Apple“, anders als die bisherigen
Vorlagen). Erste Fassung mit hellen Kacheln am 03.12.2026 vom Inhaber verworfen („sieht sehr langweilig und leer aus,
das kann nicht von Apple inspiriert sein“); seitdem dieser Aufbau.

Reines HTML, CSS und JavaScript. Kein Build-Schritt, keine fremden Server (Schrift und Bilder liegen im Ordner).

**Ansehen:** im Repo-Ordner `python3 -m http.server` starten und `http://localhost:8000/vorlagen/solar/` öffnen.

## Aufbau der Seite

| Abschnitt | Was passiert |
|---|---|
| Einstieg | Das Haus im Abendlicht über die ganze Breite; am Laptop liegt die Überschrift unten links auf dem Teil des Fotos, der ins Schwarz ausläuft (am Handy steht sie unter dem Foto), rechts eine Leiste „Festpreis nach dem Termin“ mit Knopf |
| Die Highlights | fünf große dunkle Karten zum Wischen (Module, Speicher, Wallbox, Wärmepumpe, App), mit Pfeilknöpfen und Pfeiltasten |
| Aussage | „Ein Dach. Vier Bausteine. Ein Betrieb.“ mit drei großen Zahlen |
| Ein Tag mit Ihrer Anlage | Das Bild füllt die ganze Breite und bleibt stehen, beim Scrollen läuft die Uhr von 6:30 bis 21:30: Licht und Himmel wechseln, abends gehen die Lichter an. Fünf schwarze Karten mit Uhrzeit und Erklärung laufen links über das Bild |
| Photovoltaik | große Überschrift, Foto vom Dach mit den Modulen, drei Kennzahlen (typische Werte) |
| Speicher | Wähler 5 / 7,5 / 10 kWh: das Bild wechselt auf 2, 3 oder 4 Module, dazu die Karte „Notstrom auf Wunsch“ |
| Wallbox | großes Bild, zwei Kennzahlen (11 kW, Typ 2) |
| Wärmepumpe | großes Bild, drei Punkte mit Symbol |
| Nach der Montage | zwei große Karten: Anmeldungen (Liste) und Ansprechpartner |
| Vergleich | drei Ausstattungen nebeneinander mit Bild (Modul, Modul mit Speicher, das ganze Haus): Solar, Solar und Speicher, Komplett |
| Heller Schluss | Ablauf in vier Schritten, Fragen und Antworten, Formular „Beratung anfragen“ mit dem Haus bei Tag |

Am Handy steht alles untereinander; in der Tag-Szene bleibt ein Ausschnitt um das Haus oben stehen, die Karten laufen darunter.
Ohne JavaScript zeigt die Szene das Mittagsbild und alle Texte.

## Für einen Kunden anpassen

1. **Name und Ort:** in `index.html`, `impressum.html` und `datenschutz.html` überall „Firstwerk“, „Musterstraße“ und
   „Musterstadt“ ersetzen, `<title>` und Beschreibung anpassen. Das Zeichen (Dachfirst mit Sonne) steht als `<symbol>`
   oben in jeder Seite (hell für die dunkle Kopfzeile, dunkel für den hellen Schluss) und als `assets/img/zeichen.svg`.
   Durch das Logo des Kunden ersetzen, am besten als SVG.
2. **Farben und Schrift:** nur im `:root`-Block oben in `assets/css/style.css`. Markenfarbe ist Sonnengelb `#ffd21f` als
   Knopffläche mit dunkler Schrift (11,8 : 1); auf Schwarz dient es auch als Fokusring (14,5 : 1). Textlinks im hellen Teil
   nehmen das dunkle Senfgelb `#715c00` (6,5 : 1), weil Gelb auf Weiß als Schrift nicht lesbar ist.
3. **Texte:** direkt in `index.html`. Alle Sätze sind Beispieltexte. **Vom Kunden bestätigen lassen:** „Festpreis nach dem
   Termin“, „Beratung bei Ihnen zu Hause“, Anmeldung und Förderantrag, die Kennzahlen (um 430 W je Modul, 6–15 kWp,
   2,5 kWh je Speichermodul, 11 kW, Typ 2), „Notstrom auf Wunsch“, die Zahlen in der App (Beispielanlage). Nichts davon ist echt.
4. **Formular:** öffnet das E-Mail-Programm mit der fertigen Nachricht an `anfrage@example.com` (oben in `assets/js/main.js`,
   `EMPFAENGER`). Für einen echten Kunden die Adresse eintragen oder an seinen Dienst senden (z. B. n8n-Webhook).
5. **Impressum und Datenschutz** mit den echten Angaben füllen.
6. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live gehen soll.
7. **Fußzeile:** den Satz „Vorlage: … sind Beispiele“ löschen, sobald echte Angaben drinstehen.

## Bilder

- **KI-Bilder aus ChatGPT, auf Wunsch:** Haus (überall dasselbe, aus der Tag-Szene), Dach, Modul, Wallbox und Wärmepumpe.
  Quellen in `_werkzeuge/tag_fotos/` und `_werkzeuge/fotos/`, so wie geliefert. `python3 vorlagen/solar/_werkzeuge/fotos_vorbereiten.py <ordner>`
  schneidet sie für die einzelnen Plätze zu; beim Modul fallen die Maßlinien weg (die Maße hat die KI erfunden) und das
  Hand-Symbol wird übermalt. Die Bilder sind klein (Wallbox 736 px, Wärmepumpe 810 px, Modul 389 px, Haus 1536 px breit):
  auf scharfen Bildschirmen etwas weich. Bessere Fassung: in ChatGPT über „Herunterladen“ speichern statt Screenshot.
  Für einen echten Betrieb besser echte Fotos seiner Arbeit oder Bilder der Hersteller, die er verbaut (Nutzungsrechte klären).
- **Speicher:** eigenes 3D-Modell, mit Blender Cycles gerendert (`_werkzeuge/blender/produkte.py`), ohne Herstellerzeichen.
  Neu rendern: `PY=/pfad/zu/python sh vorlagen/solar/_werkzeuge/blender/alle.sh` (Python mit `pip install bpy numpy pillow`,
  getestet mit bpy 5.3). Die drei Speicherbilder bekommen denselben Ausschnitt, damit der Speicher beim Umschalten sichtbar wächst.
- **Einsetzen:** `python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <ordner>` erzeugt AVIF und WebP in allen Größen
  (Skript `bilder.py` aus dem Skill website-bilder) und setzt die `<picture>`-Bausteine ein. Die Bilder im Vergleich stehen
  von Hand im HTML (Modul, Speicher, Haus in kleiner Größe).
- **Tag-Szene:** 5 KI-Bilder aus ChatGPT, auf Wunsch eingesetzt (Uhrzeiten 6:30, 12, 17, 19:30, 21:30; alle mit gleichem
  Ausschnitt). Die Quellen liegen in `_werkzeuge/tag_fotos/`. `python3 vorlagen/solar/_werkzeuge/tag_fotos.py <ordner> <5 Bilder>`
  legt abends einen hellen Vorhang in die Fenster (das Innere wirkte unruhig), danach `bilder_einsetzen.py <ordner> tag`.
  Format 3:2, `assets/img/tag/tag-00 … 04`, je 960 und 1536 px breit (größer sind die Quellen nicht), AVIF und WebP.
  Die Uhrzeiten stehen als `STUNDEN` in `assets/js/main.js`. Die alte Blender-Bildfolge (48 Bilder) steht im Verlauf (Commit f1dff46). Die Seite lädt nur eine Größe, passend zu Bildschirm und Pixeldichte (bei
  „Datensparen“ die kleinste), erst wenn die Szene näher kommt, und blendet beim Scrollen zwischen zwei Nachbarbildern über.
- **Schrift:** Hanken Grotesk, SIL Open Font License (`assets/fonts/HankenGrotesk-OFL.txt`). **Symbole:** Lucide, ISC-Lizenz.

## Technik in Kürze

- Kopfzeile fest oben, deckend dunkel (kein Glas-Effekt). Fokusring überall sichtbar, `scroll-padding-top` hält Sprungziele frei.
- Highlights: echte waagerechte Scrollfläche mit Einrasten, Pfeilknöpfe und Pfeiltasten; die Scrollleiste ist ausgeblendet.
  Die Bilder der Leiste stehen als „lazy“ im HTML; das Skript holt sie nach dem Laden der Seite im Hintergrund,
  damit beim Wischen keine Karte kurz leer ist.
- Speicher-Wähler: Radiogruppe mit Pfeiltasten, die drei Bilder liegen übereinander und werden überblendet.
- Tag-Szene: Jede Karte trägt ihre Uhrzeit (`data-stunde`). Liegt die Kartenmitte auf der Leselinie, zeigt das Bild genau
  diese Uhrzeit, dazwischen wird weitergezählt. Gemessen wird nur beim Laden und wenn sich die Seite ändert, nicht beim Scrollen.
- Mit „Bewegung reduzieren“ im Betriebssystem fallen Übergänge weg; die Szene folgt weiter dem Scrollen, weil sie nur auf
  die eigene Bewegung reagiert.

## Neu: Ausstattung wählen und Chat (11.12.2026)

Unten rechts sitzt der Chat-Knopf „Frage stellen“ (Firstwerk-Assistent).

- **Er arbeitet mit der Seite:** „Was brauche ich?“ fragt, was der Besucher vorhat (erst einmal Solar, Strom am Abend, Strom, Auto
  und Heizung, nur eine neue Heizung, E-Auto). Er kreuzt die Bausteine in der Anfrage an, und das passende Paket unter
  „Welche Ausstattung passt zu Ihnen?“ zeigt „Ihre Auswahl“.
- **Paket-Knöpfe** kreuzen jetzt alle Bausteine des Pakets an (vorher nur einen). Die Wahl bleibt beim Neuladen erhalten
  (sessionStorage) und geht auch per Link: `?interesse=Photovoltaik,Speicher`.
- **Offene Fragen:** Was nicht auf der Seite steht, übernimmt der Chat auf Knopfdruck ins Nachrichtenfeld der Anfrage.
- Keine Preise im Chat: Er verweist auf das Angebot mit Festpreis nach der Beratung, wie die Seite.

Code: `assets/js/berater.js` und `assets/css/berater.css`. Beide Dateien sind in allen Vorlagen gleich. Die Farben kommen aus
den Variablen `--berater-*` (hier im `:root` von `assets/css/style.css`). Was der Chat sagt, steht nur in `index.html` im Block
`<script type="application/json" id="berater-daten">`. Aufbau, Stichworte, KI-Betrieb und Datenschutz sind wie beim Privatjet
beschrieben (`vorlagen/luxus-scroll/README.md`, Abschnitt „Neu: Chat „Concierge““).

- **Ohne KI (jetzt):** `"endpoint": ""`. Er antwortet nur mit Angaben von der Seite und sagt in der Begrüßung, dass er keine KI ist.
  Nichts verlässt den Browser.
- **Mit KI (später):** In `"endpoint"` die Adresse einer Zwischenstelle eintragen (n8n-Webhook oder Cloudflare Worker, Antwort
  `{"antwort": "…"}`). Dann sagt die Begrüßung, dass es eine KI ist (Pflicht seit 2. August 2026). Der KI-Dienst gehört dann in den
  Datenschutz.
- Öffnen per Link: `#berater` oder `?berater`.
