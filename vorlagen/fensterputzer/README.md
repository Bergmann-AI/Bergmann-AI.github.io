# Vorlage „Fensterputzer und Gebäudereinigung“

Startseite für Fensterputzer und Gebäudereinigung, dazu Impressum und Datenschutz.
Fantasie-Marke „Durchblick Glasreinigung“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Glasfassade im Vollbild unter einer Staubschicht: der Abzieher putzt beim Laden zwei Drittel, den Rest wischt man selbst |
| 2 | Preis | Fenster zählen, Takt wählen, Summe |
| 3 | Vorher, nachher | ein Wohnzimmer im Vollbild, staubig und sauber, mit Schieber |
| 4 | Leistungen | zu Hause, Büro, Fassade |
| 5 | Fragen | Ablauf, Regen, Steuer |
| 6 | Anfrage | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Durchblick Glasreinigung“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Mindestpreis, Rabatte, Arbeitshöhen, Rückmeldefrist. Beim Vorher-Nachher ist der Staub ins Foto gerechnet: für den Betrieb durch zwei echte Fotos vom selben Platz ersetzen (gleiche Größe, Stativ). Steuerhinweis (§ 35a EStG) von der Steuerberatung bestätigen lassen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Jim Luo | https://images.unsplash.com/photo-1795059405816-e3bdea965ab6 |
| `sauber` | Franco Debartolo | https://images.unsplash.com/photo-1758315417336-38777d626815 |
| `staubig` | Franco Debartolo | https://images.unsplash.com/photo-1758315417336-38777d626815 |
| `stange` | Heng Chiu | https://images.unsplash.com/photo-1786550765700-0e901866b135 |
| `innen` | Georgi Kalaydzhiev | https://images.unsplash.com/photo-1775654063422-54e0a71578ad |
| `buero` | Adolfo Félix | https://images.unsplash.com/photo-1577412647305-991150c7d163 |

## Schriften

Anek Latin, Finger, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
