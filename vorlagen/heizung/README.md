# Vorlage „Heizungsbau“

Startseite für Heizungsbau, Sanitär und Notdienst, dazu Impressum und Datenschutz.
Fantasie-Marke „Heizungsbau Vorlauf“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Katze auf dem Heizkörper im Vollbild, Wärmebild-Linse folgt der Maus und zeigt die Temperatur |
| 2 | Heizung kalt? | vier Prüfschritte vor Foto im Vollbild, Knopf ruft an |
| 3 | Heizkosten | Wohnfläche und Zustand, vier Heizungen als Kupferrohre |
| 4 | Termin | Formular für Wartung, Störung und neue Heizung |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Heizungsbau Vorlauf“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Energiepreise, Wirkungsgrade und Arbeitszahlen (js/main.js), Einbaukosten, Zuschuss (seit 21.07.2026 mindestens 30 %, vor Veröffentlichung bei der KfW prüfen). Das Wärmebild ist aus dem Foto gerechnet und keine echte Messung.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `katze` | he gong | https://images.unsplash.com/photo-1575199529471-12f5d98b24d3 |
| `waerme` | he gong | https://images.unsplash.com/photo-1575199529471-12f5d98b24d3 |
| `rohre` | Zach M | https://images.unsplash.com/photo-1769376695235-d3253548a5d7 |
| `ventil` | Yuanzheng Xiang | https://images.unsplash.com/photo-1788469161958-60a29310c780 |

## Schriften

M PLUS Rounded 1c, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
