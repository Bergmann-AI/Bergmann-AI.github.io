# Vorlage „Kosmetikstudio“

Startseite für ein Kosmetikstudio, dazu Impressum und Datenschutz.
Fantasie-Marke „Salzblüte Kosmetik“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Porträt im Vollbild |
| 2 | Zeit | Reiter nach Dauer: 30, 60, 90, 120 Minuten mit Foto, Ablauf und Preis |
| 3 | Räume | Foto im Vollbild |
| 4 | Gutschein | Betrag und Name erscheinen sofort auf der Karte |
| 5 | Studio | Foto, Zeiten, Absageregel |
| 6 | Termin | Anfrage auf dunklem Grund |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Salzblüte Kosmetik“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Behandlungen, Dauer und Preise, Extras, Absagefrist, Versand und Gültigkeit der Gutscheine, Pausen zwischen Terminen. Keine Heil- oder Wirkversprechen ergänzen (Heilmittelwerbegesetz, Kosmetikverordnung). Medizinische Fußpflege nur mit Zulassung als Podologin oder Podologe so nennen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Velizar Ivanov | https://images.unsplash.com/photo-1516815989420-9cb5ef0fce78 |
| `halb` | engin akyurt | https://images.unsplash.com/photo-1616394584738-fc6e612e71b9 |
| `stunde` | Rosa Rafael | https://images.unsplash.com/photo-1570172619644-dfd03ed5d881 |
| `neunzig` | Ionela Mat | https://images.unsplash.com/photo-1741934023052-26baf5535088 |
| `zwei` | engin akyurt | https://images.unsplash.com/photo-1600334129128-685c5582fd35 |
| `raum1` | Andreas Andreas Conrad | https://images.unsplash.com/photo-1797119993453-26e226f67a91 |
| `raum2` | Andreas Andreas Conrad | https://images.unsplash.com/photo-1797675443204-d0a2869afe89 |
| `tulpen` | Camille Brodard | https://images.unsplash.com/photo-1540555700478-4be289fbecef |

## Schriften

Tenor Sans, Karla, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
