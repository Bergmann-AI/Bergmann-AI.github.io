# Vorlage „Baumpflege“

Startseite für Baumpfleger und Baumkletterer, dazu Impressum und Datenschutz.
Fantasie-Marke „Baumpflege Kronenwerk“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kletterer in der Kiefer im Vollbild |
| 2 | Krone schneiden | Anteil und Monat wählbar, Preis und Schutzzeit, das Foto wechselt mit der Jahreszeit |
| 3 | Leistungen | fünf Angebote neben Foto |
| 4 | Ablauf | drei Schritte vor Foto im Vollbild |
| 5 | Baum anschauen lassen | Formular, Umfang und Monat werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Baum anschauen lassen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Baumpflege Kronenwerk“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Schnittmengen, Schonzeit und örtliche Baumschutzsatzung (Bundesnaturschutzgesetz § 39, Ausnahmen für Gärten), Preise und Nachweise des Betriebs. Der Anteil im Regler ist ein Richtwert und ersetzt keine Prüfung am Baum.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `j_winter` | Krists Luhaers | https://images.unsplash.com/photo-1671538856590-564ae61456dd |
| `j_fruehling` | WANG Tianfang | https://images.unsplash.com/photo-1714383522864-84a1c6590ff9 |
| `j_sommer` | Dominik Van Opdenbosch | https://images.unsplash.com/photo-1549886607-9375fb7b6911 |
| `j_herbst` | Alex Gherman | https://images.unsplash.com/photo-1634843291482-09c266fb6016 |
| `kiefer` | Jimmy Nilsson Masth | https://images.unsplash.com/photo-1644308852777-c129f2182388 |
| `krone` | Dmytro Glazunov | https://images.unsplash.com/photo-1765064520254-229dbf995bcb |
| `schnitt` | Dmytro Glazunov | https://images.unsplash.com/photo-1765064519883-651c506ec70d |

## Schriften

Domine, Niramit, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
