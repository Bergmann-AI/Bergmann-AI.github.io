# Vorlage „Notariat“

Startseite für Notariate, dazu Impressum und Datenschutz.
Fantasie-Marke „Notariat am Neustadtmarkt“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | versiegelter Brief im Vollbild |
| 2 | Gebühren | Rechner nach Tabelle B für fünf Vorgänge, je mit Foto im Vollbild |
| 3 | Unterlagen | Liste je Vorgang neben Foto |
| 4 | Der Termin | drei Schritte vor Foto im Vollbild |
| 5 | Termin anfragen | Formular, der Vorgang wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Notariat am Neustadtmarkt“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Notare dürfen nur sachlich über ihr Amt informieren (§ 29 BNotO), bitte Texte und Aufmachung mit der Notarkammer abstimmen. Gebührensätze, Geschäftswerte und Tabelle B vor dem Start mit dem aktuellen GNotKG vergleichen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `v_haus` | Tierra Mallorca | https://images.unsplash.com/photo-1560518883-ce09059eeffa |
| `v_testament` | Thomas Griggs | https://images.unsplash.com/photo-1773234005378-ceebf3c877b9 |
| `v_ehe` | Nani Chavez | https://images.unsplash.com/photo-1586324304780-c9a5031a3599 |
| `v_vorsorge` | Alexas_Fotos | https://images.unsplash.com/photo-1627752885954-e6956866dcbf |
| `v_firma` | Vitaly Gariev | https://images.unsplash.com/photo-1758520144427-ddb02ac74e9d |
| `siegel` | mk. s | https://images.unsplash.com/photo-1641477176034-1a3e10c343a8 |
| `urkunde` | Lewis Keegan | https://images.unsplash.com/photo-1589330694653-ded6df03f754 |
| `wachs` | Olha Vilkha | https://images.unsplash.com/photo-1642069525937-ce9e8b24413a |

## Schriften

EB Garamond, Gudea, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
