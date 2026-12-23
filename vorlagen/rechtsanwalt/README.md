# Vorlage „Rechtsanwalt“

Startseite für Kanzleien, hier Arbeitsrecht, dazu Impressum und Datenschutz.
Fantasie-Marke „Kanzlei Randnotiz“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Bibliothek mit Büsten im Vollbild, Textmarker zieht über das Rechtsgebiet |
| 2 | Frist | Datum eingeben, Abreißkalender läuft bis zum letzten Tag der Klagefrist |
| 3 | Ablauf | vier Schritte vor Foto im Vollbild |
| 4 | Kosten | vier Zeilen mit Preis und Erklärung |
| 5 | Fall schildern | Formular, Datum wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Fall schildern“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kanzlei Randnotiz“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Rechtsaussagen und den Fristenrechner prüft die Kanzlei vor dem Einsatz (§ 4 KSchG, §§ 187, 188, 193 BGB, § 34 RVG, § 12a ArbGG). Feiertage sind für NRW eingetragen. Berufsangaben im Impressum (Kammer, Berufshaftpflicht) ergänzen. Fachanwalt nur schreiben, wenn der Titel vorliegt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `busten` | Giammarco Boscaro | https://images.unsplash.com/photo-1505664194779-8beaceb93744 |
| `flur` | Nastuh Abootalebi | https://images.unsplash.com/photo-1497366754035-f200968a6e72 |
| `buecher` | Clarisse Meyer | https://images.unsplash.com/photo-1479142506502-19b3a3b7ff33 |

## Schriften

STIX Two Text, Be Vietnam Pro, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
