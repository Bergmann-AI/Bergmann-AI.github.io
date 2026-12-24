# Vorlage „Limonade“

Startseite für Getränkemarken, Saftereien und kleine Hersteller mit Hofverkauf, dazu Impressum und Datenschutz.
Fantasie-Marke „Kribbel Limonaden“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Limonadenglas im Vollbild |
| 2 | Sorten | vier Fotos wischen übereinander, der Grund nimmt die Farbe der Limonade an |
| 3 | Herstellung | drei Schritte vor Zitronenkisten im Vollbild |
| 4 | Kiste mischen | zwölf runde Plätze füllen sich, Summe rechnet mit |
| 5 | Preise | vier Angebote neben Foto |
| 6 | Bestellen | Formular, die Mischung wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Kiste bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kribbel Limonaden“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Sorten, Zutaten, Zuckergehalt, Preise, Grundpreise je Liter, Pfand, Liefergebiet und Liefertag. Pflichtangaben für Lebensmittel (Zutatenliste, Nährwerte, Allergene) ergänzt der Hersteller, bevor über die Seite verkauft wird.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Chat

Unten rechts sitzt „Frage stellen“. Der Assistent antwortet mit festen Sätzen aus dem Block `<script type="application/json" id="berater-daten">` in `index.html` und bedient die Seite mit (Auswahl, Sprung zum Abschnitt, Frage ins Formular). Ohne `"endpoint"` sagt er, dass er keine KI ist. Mit `"endpoint"` (n8n-Webhook oder Cloudflare Worker) fragt er eine KI, dann die Datenschutzerklärung anpassen. Öffnen per Link: `?berater`.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `glas` | Francesca Hotchin | https://images.unsplash.com/photo-1507281549113-040fcfef650e |
| `s_himbeere` | Karolin Baitinger | https://images.unsplash.com/photo-1623227314867-33230da9b493 |
| `s_erdbeere` | Boba Jaglicic | https://images.unsplash.com/photo-1573500883614-165177fc96ab |
| `s_limette` | Keesha’s Kitchen | https://images.unsplash.com/photo-1665582295782-eecc2e25b74f |
| `s_orange` | Anil Sharma | https://images.unsplash.com/photo-1642821372092-d01d24f8847e |
| `k_himbeere` | Karolin Baitinger | https://images.unsplash.com/photo-1623227314867-33230da9b493 |
| `k_erdbeere` | Boba Jaglicic | https://images.unsplash.com/photo-1573500883614-165177fc96ab |
| `k_limette` | Keesha’s Kitchen | https://images.unsplash.com/photo-1665582295782-eecc2e25b74f |
| `k_orange` | Anil Sharma | https://images.unsplash.com/photo-1642821372092-d01d24f8847e |
| `zitronen` | Natallia Strok | https://images.unsplash.com/photo-1781616543064-74dddc775fa0 |
| `flaschen` | Andrew Seaman | https://images.unsplash.com/photo-1520090377527-6090c8a99dad |

## Schriften

Jost, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
