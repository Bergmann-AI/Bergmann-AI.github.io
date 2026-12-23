# Vorlage „Modeboutique“

Startseite für Modeboutiquen und Bekleidungsgeschäfte, dazu Impressum und Datenschutz.
Fantasie-Marke „Boutique Seitennaht“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Laden im Vollbild |
| 2 | Kleiderstange | 30 Teile schwingen einzeln, sechs Farben holen passende Teile nach vorn, am Handy wischbar |
| 3 | Preise | vier Warengruppen und Änderung neben Foto |
| 4 | Abendanprobe | vier Schritte vor Foto im Vollbild |
| 5 | Termin | Formular mit Größe, gewählte Farbe wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Anprobe buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Boutique Seitennaht“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Größen, Zeiten, Dauer der Änderung, Abendtermine. Das Foto der Stange stammt nicht aus dem Laden: für den Kunden ein eigenes Foto aufnehmen, dann müssen die Schnittkanten in script.js neu gesetzt werden.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `laden` | Clark Street Mercantile | https://images.unsplash.com/photo-1441984904996-e0b6ba687e04 |
| `stange` | Fujiphilm | https://images.unsplash.com/photo-1540221652346-e5dd6b50f3e7 |
| `blusen` | Aviv Rachmadian | https://images.unsplash.com/photo-1612423284934-2850a4ea6b0f |
| `jacken` | Amanda Vick | https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3 |

## Schriften

Rufina, Varta, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
