# Vorlage „IT-Service“

Startseite für IT-Dienstleister und Computerservice, dazu Impressum und Datenschutz.
Fantasie-Marke „IT-Service Feierabend“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Serverschrank im Vollbild |
| 2 | Aufräumen | Kabelsalat und aufgeräumter Schrank als Foto, Wechsel per Klick |
| 3 | Was wäre wenn | Dateien werden gesperrt, je nach letzter Sicherung kommt mehr oder weniger zurück |
| 4 | Preise | Rechner nach Arbeitsplätzen und Umfang |
| 5 | Erster Monat | vier Schritte vor Foto im Vollbild |
| 6 | Termin | Formular, die Rechnung wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „IT-Service Feierabend“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise (netto), Antwortzeit, Kündigungsfrist, Zeiten. Die Kabelfotos sind Beispiele, am besten eigene Vorher-Nachher-Fotos zeigen. Die Dateien sind gezeichnet, die Verluste sind Beispiele.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `k_chaos` | Kit | https://images.unsplash.com/photo-1581558775369-0fe7925f0035 |
| `k_ordnung` | U. Storsberg | https://images.unsplash.com/photo-1663932210347-164a05ed0ccd |
| `blau` | Scott Rodgerson | https://images.unsplash.com/photo-1683322499436-f4383dd59f5a |
| `dosen` | Jordan Harrison | https://images.unsplash.com/photo-1544197150-b99a580bb7a8 |

## Schriften

Recursive, Spline Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
