# Vorlage „Fitness“

Website für ein Fitnessstudio, gestaltet nach dem Vorbild großer Sportmarken-Seiten von Nike: Weiß und Schwarz, große
Fotos ohne Rahmen, riesige schmale Großbuchstaben, runde schwarze Knöpfe. Übernommen sind nur Aufbau und
Gestaltungsprinzipien, keine Texte, Bilder, Schriften oder Code von Nike. Wunsch des Inhabers vom 02.12.2026
(„2 gute Websites von großen Unternehmen wie Apple“, anders als die bisherigen Vorlagen). Ansprache: du (wie in der Branche üblich).

Reines HTML, CSS und JavaScript. Kein Build-Schritt, keine fremden Server (Schrift und Fotos liegen im Ordner).

**Ansehen:** im Repo-Ordner `python3 -m http.server` starten und `http://localhost:8000/vorlagen/fitness/` öffnen.

## Aufbau der Seite

| Abschnitt | Was zu sehen ist |
|---|---|
| Leiste oben | „Jetzt geöffnet, heute bis 23 Uhr“ (rechnet die Seite aus den Öffnungszeiten, Zeitzone Berlin) |
| Einstieg | großes Foto über die ganze Breite, darunter „FITNESSSTUDIO IN MUSTERSTADT“, zwei Knöpfe |
| Training | zwei große Bildkarten: Freihantelbereich und Geräte, Kurse |
| Personal Training | schwarze Fläche mit riesiger Schrift, daneben ein großes Foto |
| Kursplan | die ganze Woche, sieben Spalten (am Handy untereinander) |
| Preise | drei Mitgliedschaften, die mittlere schwarz hervorgehoben |
| Das Studio | drei Fotos, Adresse, Öffnungszeiten (der heutige Tag fett) |
| Fragen | sechs Fragen, alle Antworten offen |
| Probetraining | Formular, öffnet das E-Mail-Programm mit der fertigen Nachricht |

Am Handy sitzt unten eine Leiste mit „Probetraining buchen“. Sie erscheint erst, wenn die Knöpfe im Einstieg aus dem Bild sind.

## Für einen Kunden anpassen

1. **Name und Ort:** in `index.html`, `impressum.html`, `datenschutz.html` und `bildnachweis.html` überall „Supersatz“,
   „Musterstraße“ und „Musterstadt“ ersetzen, `<title>` und Beschreibung anpassen. Der Name steht als Schrift in der Kopfzeile;
   ein Logo als SVG dort einsetzen. Browser-Symbol: `assets/img/zeichen.svg`.
2. **Farben und Schrift:** nur im `:root`-Block oben in `assets/css/style.css`. Schwarz und Weiß, die Farbe kommt aus den Fotos.
   Hat das Studio eine Markenfarbe, wird sie `--btn` (Knopffläche, dann `--btn-ink` prüfen).
3. **Beispielwerte, die der Kunde liefern muss:** Öffnungszeiten (Mo–Fr 6–23, Sa–So 8–21 Uhr; stehen in der Leiste oben,
   im Einstieg, in der Beschreibung und unter „Das Studio“, außerdem rechnet `assets/js/main.js` mit den Zeiten im HTML),
   Kursplan, Preise (44,90 €, 34,90 €, 27,90 €), „keine Aufnahmegebühr“, „Probetraining kostenlos“, „zwei Stunden Personal Training
   im Jahr“, „Parkplätze vor dem Studio“, „Kurse ohne Anmeldung, 45 Minuten“, „abends ab 17 Uhr am meisten los“. Nichts davon ist echt.
   Preise immer als Endpreis mit Mehrwertsteuer und mit Laufzeit angeben.
4. **Fotos:** zurzeit freie Fotos als Platzhalter (siehe unten). Eigene Fotos des Studios unter denselben Namen
   (`hero.jpg`, `karte1.jpg`, `karte2.jpg`, `band.jpg`, `studio1.jpg`, `studio2.jpg`, `studio3.jpg`) in einen Ordner legen und
   `python3 vorlagen/fitness/_werkzeuge/bilder_einsetzen.py <ordner>` starten: erzeugt AVIF und WebP in allen Größen (Skript
   `bilder.py` aus dem Skill website-bilder) samt Handy-Ausschnitt für den Einstieg und setzt die Bausteine ein. Die Bildausschnitte
   (`--fokus`) stehen oben im Skript. Danach `bildnachweis.html` anpassen oder löschen (und den Link in der Fußzeile).
   Beste Fotos: Trainingsfläche vom Eingang, Freihantelbereich, Kursraum mit Kurs, Trainer mit Mitglied, Details (Hände, Hanteln);
   Tageslicht, ohne Blitz, Hoch- und Querformat.
5. **Formular:** schickt an `probetraining@example.com` (oben in `assets/js/main.js`, `EMPFAENGER`). Für einen echten Kunden die
   Adresse eintragen oder das Formular an seinen Dienst senden (z. B. n8n-Webhook). Telefonnummer in der Handy-Leiste („Anrufen“, `tel:+490000000000`) durch die echte ersetzen.
6. **Impressum und Datenschutz** mit den echten Angaben füllen.
7. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live gehen soll.
8. **Fußzeile:** den Satz „Vorlage: … sind Beispiele“ löschen, sobald echte Angaben und Fotos drin sind.

## Woher die Fotos kommen

Sieben Fotos von Wikimedia Commons, Lizenz CC BY 2.0 (Namensnennung): fünf von Nenad Stojkovic und zwei Details von Shixart1985
(Liste mit Links in `bildnachweis.html`). Sie zeigen ein echtes Studio, aber nicht dieses: Für einen Kunden immer durch eigene
Fotos ersetzen. Bearbeitet: zugeschnitten; kleine fremde Markenzeichen (Schriftzug auf Hantelscheiben, Schuh-Logos) mit
`_werkzeuge/marken_retusche.py` entfernt, damit die Vorlage nicht nach Werbung für andere Marken aussieht.
Die Originale lädt man in 3840 px Breite von den Commons-Seiten (Links im Bildnachweis); `_werkzeuge/quellen/` ist dafür vorgesehen
und nicht im Repo.

- **Schrift:** Archivo, eine Datei mit Breiten- und Stärkeachse (schmal und fett für Überschriften, normal für Text),
  SIL Open Font License (`assets/fonts/Archivo-OFL.txt`).
- **Symbole:** Lucide, ISC-Lizenz.

## Technik in Kürze

- Kopfzeile fest oben, deckend. Fokusring überall sichtbar, `scroll-padding-top` hält Sprungziele frei.
- Keine Einblende-Effekte beim Scrollen. Fotos in den Bildkarten zoomen beim Darüberfahren leicht, Preiskarten heben sich 2 px,
  Knöpfe geben beim Drücken nach. Mit „Bewegung reduzieren“ fällt das weg.
- Einstiegsfoto mit eigenem quadratischem Ausschnitt fürs Handy (`<source media="(max-width: 640px)">`), lädt sofort
  (`fetchpriority="high"`), alle anderen Fotos erst beim Scrollen.

## Neu: Ziel wählen und Chat (11.12.2026)

Unten rechts sitzt der Chat-Knopf „Frage stellen“ (Supersatz-Assistent, in der Du-Form). Am Handy sitzt er über der Leiste
„Probetraining buchen“ und hat einen weißen Rand, damit er auch auf dem schwarzen Band sichtbar bleibt.

- **Formular:** neue Felder „Dein Ziel“, „Mitgliedschaft“ und „Nachricht“ (alle freiwillig). Sie gehen mit in die E-Mail.
- **Ziel:** Wählt der Besucher ein Ziel (im Formular oder im Chat), markiert der Kursplan die passenden Kurse. Unter dem Feld
  stehen sie mit Tag und Uhrzeit, und die Tageszeit wird passend vorgewählt. Welche Kurse zu welchem Ziel gehören, steht in
  `assets/js/main.js` (`ZIELE`); die Zeiten liest das Skript aus dem Kursplan.
- **Mitgliedschaft:** Die Knöpfe unter den Preisen und der Chat (z. B. „Ich bin Schüler oder Student“) wählen den Tarif vor.
- Per Link: `?ziel=Rücken%20stärken&tarif=12%20Monate`.
- **Offene Fragen** übernimmt der Chat ins Nachrichtenfeld. Feiertage stehen nicht auf der Seite, darauf antwortet er ehrlich.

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
