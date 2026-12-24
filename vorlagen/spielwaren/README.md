# Vorlage „Spielzeugladen“

Startseite für Spielzeugläden, dazu Impressum und Datenschutz.
Fantasie-Marke „Spielzeugladen Purzelbaum“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Segelwagen aus Holz im Vollbild |
| 2 | Geschenk finden | Alter antippen, dazu ein Foto und drei Geschenkideen mit Preis |
| 3 | Im Laden | fünf Leistungen neben Foto |
| 4 | Geburtstagskiste | Ablauf vor Foto im Vollbild |
| 5 | Bestellen | Formular, Alter wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Kiste bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Spielzeugladen Purzelbaum“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Geschenkideen, Altersangaben und Preise stehen in main.js (ID). Die Altersfreigabe jedes Spielzeugs prüft der Laden, vor allem kleine Teile unter drei Jahren. Umtauschfrist, Reparaturen und Preise klären. Die Fotos zeigen fremdes Spielzeug.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `k_ringe` | Tomáš Petz | https://images.unsplash.com/photo-1618842676088-c4d48a6a7c9d |
| `k_autos` | Kamran Abdullayev | https://images.unsplash.com/photo-1532330393533-443990a51d10 |
| `k_zahlen` | Susan Holt Simpson | https://images.unsplash.com/photo-1568828668638-b1b4014d91a2 |
| `k_turm` | La-Rel Easter | https://images.unsplash.com/photo-1541692641319-981cc79ee10a |
| `k_brett` | Nik Korba | https://images.unsplash.com/photo-1629760946220-5693ee4c46ac |
| `segel` | Baby Natur | https://images.unsplash.com/photo-1560859251-d563a49c5e4a |
| `autos` | Eric Prouzet | https://images.unsplash.com/photo-1725297952113-36be1c7cefb4 |
| `korb` | Jason Leung | https://images.unsplash.com/photo-1777351396220-9a3801de44df |

## Schriften

Averia Serif Libre, Heebo, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
