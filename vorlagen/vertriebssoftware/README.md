# Vorlage „Vertriebssoftware“

Software-Landingpage für eine ausgedachte Vertriebssoftware „Zuruf“, komplett auf Deutsch. Reines HTML, CSS und JavaScript, kein Build-Schritt. Schrift, Bilder und Skripte liegen im Ordner, nichts lädt von fremden Servern.

**Ansehen:** über einen Server öffnen, z. B. `python3 -m http.server` im Repo-Ordner und dann `http://localhost:8000/vorlagen/vertriebssoftware/`.

## Aufbau

| Nr. | Abschnitt | Inhalt |
|---|---|---|
| 1 | Einstieg | Foto der Erde bei Nacht als Vollbild (NASA), Überschrift, zwei Knöpfe |
| 2 | Ausprobieren | Tafel mit Anfragen: Ein Tipp auf den Knopf einer Karte schiebt sie in die nächste Spalte. „Von vorn“ stellt alles zurück |
| 3 | Funktionen | sechs Aufgaben, die die Software abnimmt |
| 4 | Zeit rechnen | zwei Regler (Anfragen pro Woche, Minuten je Anfrage), das Ergebnis wird mit 4,33 Wochen je Monat gerechnet |
| 5 | Fragen | vier Antworten zum Aufklappen |
| 6 | Vorführung | Formular mit sanfter Prüfung, öffnet eine fertige E-Mail |

## Vor einem echten Einsatz

- Name „Zuruf“, Funktionen und Beispieldaten ersetzen. Alle Zahlen auf der Seite sind Beispiele und so gekennzeichnet.
- E-Mail-Adresse (`.example`), Telefonnummer (`tel:+490000000000`), Impressum und Datenschutz eintragen.
- `<meta name="robots" content="noindex, nofollow">` entfernen, wenn die Seite gefunden werden soll.

## Fotos

NASA, Annie Spratt und ActionVance über Unsplash (Unsplash-Lizenz). Der Nachweis steht in der Fußzeile.

## Chat

Der Knopf „Frage stellen“ beantwortet Fragen mit Angaben der Seite und sagt, dass er keine KI ist. Was er sagt, steht im Block `<script type="application/json" id="berater-daten">` in `index.html`. Mit einem Feld `"endpoint"` (z. B. n8n-Webhook) kann er eine KI fragen. Mehr dazu: `vorlagen/luxus-scroll/README.md`, Abschnitt „Neu: Chat „Concierge““. Öffnen per Link: `#berater` oder `?berater`.
