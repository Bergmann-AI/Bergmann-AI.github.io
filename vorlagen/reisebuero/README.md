# Vorlage „Reisebüro“

Startseite für Reisebüros und Reiseberatung, dazu Impressum und Datenschutz.
Fantasie-Marke „Reisebüro Fensterplatz“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Inseldorf von oben im Vollbild |
| 2 | Ziele | Flugzeugfenster, Blende zuziehen und wieder öffnen zeigt das nächste Ziel |
| 3 | Reisezeit | Monat schieben, Temperatur und Rat für vier Ziele |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Anfrage | Formular, Ziel ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Reise planen lassen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Reisebüro Fensterplatz“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Reisen, Preise, Flugzeiten, Zeiten. Temperaturen sind gerundete Mittelwerte und sollten mit einer Klimatabelle abgeglichen werden. Reisehinweise und Sicherungsschein nach geltendem Recht.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `insel` | Danny Rienecker | https://images.unsplash.com/photo-1781444554216-60fa5ac34903 |
| `lissabon` | André Lergier | https://images.unsplash.com/photo-1599069158346-684fee0e414a |
| `lofoten` | Benoît Deschasaux | https://images.unsplash.com/photo-1663428520845-056989f8a664 |
| `griechenland` | David Tip | https://images.unsplash.com/photo-1565588514814-6a9e7bcd7657 |
| `marokko` | mathieu gauzy | https://images.unsplash.com/photo-1760727748992-86c169567f6f |
| `fluegel` | Eleni Afiontzi | https://images.unsplash.com/photo-1729350038150-495c628bd695 |
| `kamele` | Carlos Leret | https://images.unsplash.com/photo-1559586616-361e18714958 |

## Schriften

Geologica, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
