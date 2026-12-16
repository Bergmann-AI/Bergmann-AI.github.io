# Vorlage „Makler“

Website für ein Immobilienbüro, Beispiel „Immobilien Mustermann“ in Halle (Westf.) und Umgebung. Der Name ist erfunden, der Ort ist echt. Gebaut am 13.12.2026 nach dem Konzept aus `STRATEGIE.md` (adaptive Seite wie bei Solar) und nach dem Textvergleich mit echten Makler-Websites in `TEXTVERGLEICH.md`.

Look (seit 16.12.2026 „Dunkel zu Hell“): Die Seite beginnt dunkel und edel und wird beim Scrollen hell. Oben Nachtblau `#101820` und `#26343d`, Akzent Gold `#c5a46d`, Schrift Creme `#f5f3ef`. Die Mitte ist cremefarben (`#f5f3ef`, Flächen `#e8e4dc`), Text `#18252a`. Die Fußzeile ist wieder dunkel. Überschriften in Cormorant Garamond, Fließtext in Archivo, beide selbst gehostet. Kein Glow, kein Glas.

So entsteht der Übergang ohne Sprung: weiche Farbverläufe zwischen den Abschnitten (Nachtblau → `#26343d` → `#e5e1d8` → Creme), die Navigation wechselt beim Scrollen zwischen dunkel und hell, und das Startbild blendet beim Wegscrollen sanft ab (reines CSS, nur in Browsern, die das können, und nicht bei „Bewegung reduzieren“).

## Aufbau der Seite

1. **Startbild:** das Bild mit Schrift des Betreibers, über die ganze Breite (am Desktop ganzer Bildschirm), Logo und Navigation liegen darauf. Am Handy zeigt es den linken Ausschnitt mit der Schrift, damit sie lesbar bleibt.
2. **Was führt Sie zu uns?** Acht Karten: Verkaufen, Wert erfahren, Kaufen, Mieten, Vermieten, Erbe/Trennung/Umzug, Kapitalanlage, Erst informieren. Dazu „Ganze Seite ansehen“.
3. **Geöffneter Bereich:** Überschrift und Text passen sich dem Anliegen an, dann folgen nur die passenden Abschnitte. Der Rest steht unter „Weitere Themen“.

Abschnitte (Bausteine), jeder mit eigener Aufgabe:

| Baustein | Aufgabe |
|---|---|
| Leistungen | alles, was das Büro macht, auf einen Blick |
| Wert-Check | fünf Fragen, dann Telefon oder Termin vor Ort; bewusst ohne geratenen Preis |
| Ablauf beim Verkauf | fünf Schritte, je Schritt „Sie“ und „Wir“ |
| Unterlagen-Liste | zwölf Unterlagen zum Abhaken, mit Druckknopf |
| Kosten | Verkäufer, Käufer, Vermieter: wer was zahlt (BGB, WoVermittG) |
| Erbe, Trennung, Umzug | die häufigsten echten Gründe für einen Verkauf |
| Angebote | drei Beispiel-Objekte, deutlich als Beispiel markiert |
| Suchauftrag | Formular für Käufer und Mieter |
| Ablauf beim Kauf | fünf Schritte bis zum Schlüssel |
| Nebenkosten-Rechner | Grunderwerbsteuer NRW, Notar und Grundbuch, Provision laut Exposé |
| Mieten | was Mieter wissen müssen (Bestellerprinzip, Kaution) |
| Vermieten | fünf Schritte für Vermieter |
| Kapitalanlage | Rendite-Rechner (brutto) und Kaufpreisfaktor |
| Gebiet | Orte mit echten Namen, Links zu BORIS-NRW |
| Team | Platzhalter, bis echte Fotos und Namen da sind |
| Kundenstimmen | Platzhalter, bis echte Bewertungen da sind |
| Fragen und Antworten | 15 Fragen in vier Gruppen |
| Rückruf und Anfrage | Formular, Anliegen schon passend angekreuzt |

Dazu der Chat (feste Antworten, keine KI ohne `endpoint`).

## Was der Kunde liefern muss

Ohne diese Angaben bleibt die Vorlage eine Vorlage. Nichts davon wird erfunden.

- **Firmenname, Adresse mit Hausnummer, Telefon, E-Mail.** E-Mail in `<main data-empfaenger="…">`, Telefon in Kontakt, Fußzeile und Impressum.
- **Telefon für Kopf und Handy-Leiste:** in `<main data-telefon="05201 123456">` (so, wie die Nummer angezeigt werden soll). Dann erscheinen die Nummer im Kopf (Computer) und „Anrufen“ in der Leiste unten (Handy). Ohne Nummer bleiben beide weg. Auf `impressum.html` und `datenschutz.html` den Anrufen-Knopf aus dem Kommentar über der Leiste einsetzen. Nie eine erfundene Nummer eintragen.
- **Logo** (am besten SVG). Bis dahin steht das Haus-Zeichen der Vorlage in `assets/img/zeichen.svg`.
- **Provision:** Satz für Verkäufer und Käufer. Im Rechner als `"provision": 3.57` in `data-nebenkosten` eintragen, sonst bleibt das Feld leer.
- **Ist das erste Gespräch kostenlos?** Und die Wertermittlung? Die Vorlage sagt „Das erste Gespräch kostet Sie nichts“. Nur so stehen lassen, wenn der Kunde das bestätigt.
- **Echte Objekte** mit Fotos und den Pflichtangaben zum Energieausweis (§ 87 GEG: Art des Ausweises, Kennwert, Energieträger, Baujahr, Effizienzklasse). Die drei Beispiel-Objekte samt Preisen sind erfunden und müssen raus.
- **Team:** Fotos und Namen der Menschen, die beraten. Bis dahin sichtbare Platzhalter.
- **Bewertungen:** nur echte, mit Quelle (z. B. Google-Profil). Bis dahin ein ehrlicher Platzhalter.
- **Ortsteile:** zu jedem Ort zwei Sätze aus eigener Erfahrung.
- **Erlaubnis nach § 34c GewO** und die Behörde, die sie erteilt hat (Impressum).
- **Objekte:** echte Fotos und Angaben zu den Angeboten. Die Häuser auf der Vorlage sind Beispiele.

## Für einen Kunden anpassen

- **Farben und Schrift:** nur im `:root`-Block oben in `assets/css/style.css`.
- **Texte je Anliegen:** Überschrift und Text des geöffneten Bereichs stehen als `data-weg-text` direkt im HTML.
- **Welche Abschnitte zu welchem Anliegen gehören:** im Block `<script id="adaptiv-daten">` unten in `index.html` (`wege`, `bausteine`, `cta`).
- **Chat-Antworten:** im Block `<script id="berater-daten">`.
- **Formulare:** öffnen vorerst das E-Mail-Programm mit fertiger Nachricht. Später an einen eigenen Dienst (n8n) senden.
- **Rechner:** Sätze in `data-nebenkosten` am Abschnitt `#nebenkosten`. Grunderwerbsteuer NRW 6,5 % (Stand 2026); in anderen Bundesländern anpassen.

## Film

Der Film steht jetzt im Abschnitt „Verfügbare Immobilien“ als Rundgang über den Angeboten. Er lädt erst, wenn der Abschnitt in Sicht kommt, läuft einmal stumm und bleibt auf dem letzten Bild stehen. Bei „Bewegung reduzieren“ startet er nicht von selbst. Den Film tauschen: die Dateien `buehne-film-1080.mp4`, `buehne-film-480.mp4` und `buehne-film-poster.webp` ersetzen.

## Bilder

| Datei | Quelle | Lizenz |
|---|---|---|
| `assets/img/buehne-film-*` | Animation des Betreibers (seit 16.12.2026 bei „Verfügbare Immobilien“) | eigene |
| `assets/img/start-*` | Startbild mit Schrift, vom Betreiber geliefert (Original 1671 px breit) | eigene |
| `assets/img/haus-*`, `wohnhaus-*`, `reihenendhaus-*`, `mehrfamilienhaus-*` | Hausfotos des Betreibers | eigene |
| `assets/img/innen-*`, `blick-stadt-*`, `himmel-*` | „Einblicke“, aus einem Bildschirmfoto des Betreibers ausgeschnitten (nur rund 410 px breit) | eigene |
| `assets/img/buehne-*.avif/.webp` (zurzeit nicht genutzt) | „Halle (Westf.) - Bergkamp 1“ von DeFra290185, Wikimedia Commons | CC BY-SA 4.0, zugeschnitten |

Das Wikimedia-Foto steht nicht mehr auf der Seite. Kommt es zurück, muss der Bildnachweis in Fußzeile und Impressum dazu.

Team und Stimmen tragen noch gestaltete Platzhalter. Für einen Kunden: eigene Fotos von Objekten, Büro und Team. Die „Einblicke“ bitte als Originaldateien nachliefern, dann werden sie schärfer.

## Rechtliche Grundlagen der Texte

Hinweise aus der Praxis, keine Rechtsberatung.

- § 652 BGB: Provision nur bei Erfolg.
- §§ 656a–656d BGB: Maklervertrag in Textform; bei Wohnung und Einfamilienhaus zahlt der Käufer höchstens die Hälfte.
- § 2 Abs. 1a WoVermittG: Bestellerprinzip bei Mietwohnungen.
- § 551 BGB: Kaution höchstens drei Nettokaltmieten, zahlbar in drei Raten.
- § 87 GEG: Pflichtangaben zum Energieausweis in Anzeigen; § 79 Abs. 4 GEG: Ausnahme für Baudenkmäler.
- § 23 EStG: Spekulationsfrist zehn Jahre, Ausnahme bei Eigennutzung.
- § 311b BGB: Kauf erst beim Notar verbindlich; § 17 Abs. 2a BeurkG: Entwurf in der Regel zwei Wochen vorher.
- GNotKG KV 14110: Grundbuch nach Erbfall innerhalb von zwei Jahren gebührenfrei berichtigen.
- § 2040 BGB: Erbengemeinschaft entscheidet gemeinsam.
- § 34c GewO: Erlaubnis und Weiterbildungspflicht.
- BORIS-NRW (www.boris.nrw.de): Bodenrichtwerte und Grundstücksmarktberichte, Gutachterausschuss im Kreis Gütersloh.

## Technik in Kürze

- Statische Seite ohne Build. Läuft auf jedem Webserver.
- `assets/js/adaptiv.js` und `assets/css/adaptiv.css`: adaptive Seite (gleich wie Solar).
- `assets/js/berater.js` und `assets/css/berater.css`: Chat (gleich wie Solar).
- `assets/js/main.js`: Menü, Navigation hell/dunkel, Film, Anliegen vormerken, Formulare.
- `assets/js/bausteine.js`: Wert-Check, Unterlagen-Liste, Nebenkosten- und Rendite-Rechner.
- Keine Cookies, nichts von fremden Servern. Ansicht und Haken bleiben nur für den Besuch im Browser (sessionStorage).

## Hausregeln (16.12.2026)

Die Seite folgt den Hausregeln H1 bis H10 aus website-regie:
- **Klick (H1):** Knöpfe, Karten, Auswahl-Chips, Menü- und Ton-Knopf geben beim Drücken nach und federn zurück (`--t-druck`, `--t-los`, `--feder` im `:root`).
- **Knöpfe (H2):** in Ruhe blass in der eigenen Farbe, bei Hover und Tastatur-Fokus voll. Am Handy steht der Haupt-Knopf gleich voll. Deaktiviert: grau.
- **Gleiten (H3):** Umschalter „Kaufen oder mieten?“ mit gleitender Pille, Fragen klappen weich auf, Sprünge im Menü scrollen weich.
- **Nacheinander (H4):** Teile kommen beim Laden und Scrollen einmal gestaffelt. Überschrift und Film stehen sofort. Mit `?statisch` in der Adresse (und in Prüf-Browsern) steht alles sofort da.
- **Formulare (H5):** Haken bei richtiger Eingabe, freundlicher Satz bei Fehlern, Vorschlag bei Tippfehlern in der E-Mail (gmial.com → gmail.com).
- **Ende (H6):** Die Seite endet mit „Rückruf anfordern“. Nach dem Absenden steht eine Bestätigung mit dem nächsten Schritt.
- **Menü (H9):** höchstens fünf Punkte, der aktuelle Abschnitt ist markiert.
- **Handy-Leiste (H10):** bis 768 px unten fest, mit „Anrufen“ (nur mit echter Nummer) und „Termin vereinbaren“ (führt zum Formular). Chat-Knopf und Hinweise sitzen darüber, beim Tippen in ein Feld gleitet die Leiste weg.
