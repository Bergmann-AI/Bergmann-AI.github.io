# Vorlage „Töpferei“

Startseite für Töpfereien und Keramikwerkstätten mit Kursen, dazu Impressum und Datenschutz.
Fantasie-Marke „Töpferei Rundherum“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände an der Drehscheibe im Vollbild |
| 2 | Was drehen Sie zuerst | vier Formen mit Foto, dazu Höhe, Inhalt und ein ehrlicher Satz |
| 3 | Kurse | vier Kurse vor Foto im Vollbild |
| 4 | Anmeldung | Formular, die Form ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platz anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Töpferei Rundherum“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Kurse, Preise, Zeiten, Abholfrist. Höhe und Inhalt je Form sind Beispielwerte (js/main.js, scheibe). Die Gefäße auf den Fotos sind Beispiele, eigene Stücke fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `g_becher` | Annie Spratt | https://images.unsplash.com/photo-1495100497150-fe209c585f50 |
| `g_schale` | Viviane Okubo | https://images.unsplash.com/photo-1552740844-4f8a8206c68d |
| `g_vase` | Anton Sukhinov | https://images.unsplash.com/photo-1613424777445-f93a2a48e285 |
| `g_flasche` | Tom Crew | https://images.unsplash.com/photo-1523263889714-d345f8119047 |
| `haende` | SwapnIl Dwivedi | https://images.unsplash.com/photo-1493106641515-6b5631de4bb9 |
| `tasse` | Earl Wilcox | https://images.unsplash.com/photo-1607556671927-78a6605e290b |
| `schale` | Laura Tommasina | https://images.unsplash.com/photo-1764507768797-5b7de6eedcb7 |

## Schriften

Bagel Fat One, Livvic, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
