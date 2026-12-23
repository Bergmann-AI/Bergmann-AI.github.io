# Vorlage „Weinhandlung“

Startseite für Weinhandlungen, dazu Impressum und Datenschutz.
Fantasie-Marke „Weinhandlung Kellerlicht“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Weinkeller im Vollbild |
| 2 | Was gibt es heute? | sechs Gerichte, passender Wein wird eingeschenkt |
| 3 | Kiste packen | sechs Flaschen mit Mengen und Summe |
| 4 | Weinprobe | Ablauf und Preis vor Kellerfoto |
| 5 | Anfrage | Formular, die Kiste wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probe buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Weinhandlung Kellerlicht“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Weine, Preise, Jahrgänge, Trinktemperaturen, Zeiten. Alkohol nur an Erwachsene, beim Versand Altersprüfung. Allergene (Sulfite) an der Flasche angeben. Das Glas ist gezeichnet.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `faesser` | Wojciech Wyszkowski | https://images.unsplash.com/photo-1783443799512-c9aeb557496f |
| `keller` | Wojciech Wyszkowski | https://images.unsplash.com/photo-1783443799503-e1587f423bd0 |
| `gewoelbe` | Paolo Chiabrando | https://images.unsplash.com/photo-1789389635433-aaab33733c2d |
| `zapf` | Kristina Kutleša | https://images.unsplash.com/photo-1701596061179-9c54d9a9eaa5 |

## Schriften

Yrsa, Assistant, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
