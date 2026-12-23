# Vorlage „Augenoptiker“

Startseite für einen Augenoptiker, dazu Impressum und Datenschutz.
Fantasie-Marke „Nahpunkt Optik“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Brille in der Hand, Sehtafel dahinter, Foto im Vollbild |
| 2 | Sehprobe | Tafel verschwimmt je nach Dioptrien, eine Brille zeigt den scharfen Ausschnitt |
| 3 | Gläser und Preise | drei Glasarten |
| 4 | Auswahl | Reihen von Fassungen im Vollbild |
| 5 | Sehtest | Ablauf mit Rot-Grün-Test |
| 6 | Werkstatt | Reparaturen mit Preis und Dauer |
| 7 | Termin | Formular und Zeiten |

Am Handy steht unten immer die Leiste „Anrufen“ und „Sehtest buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Nahpunkt Optik“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Auf der Brille im Titelbild steht ein Markenname: durch ein eigenes Foto ersetzen. Preise, Dauer, Verträglichkeitszusage für Gleitsicht (Bedingungen nennen), Mitnahme von Fassungen, Meisterbetrieb und Zulassung bei Krankenkassen. Der Sehprobe-Text ist kein Heilversprechen und kein medizinischer Test, der Hinweis dazu muss stehen bleiben.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Adolfo Félix | https://images.unsplash.com/photo-1577410114274-ef015b5b6d29 |
| `reihen` | CHUTTERSNAP | https://images.unsplash.com/photo-1534078477103-9f6a18b3a5e2 |
| `jacke` | IVAN CRUZ | https://images.unsplash.com/photo-1604781099561-c70393a38a6d |
| `halter` | Harpreet Singh | https://images.unsplash.com/photo-1615468822882-4828d2602857 |

## Schriften

Epilogue, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
