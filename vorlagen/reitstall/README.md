# Vorlage „Reitstall und Reitschule“

Startseite für Reitschule und Pensionsstall, dazu Impressum und Datenschutz.
Fantasie-Marke „Reitstall Nachtweide“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Pferd in der Stallgasse, Foto im Vollbild |
| 2 | Gangarten | Schritt, Trab, Galopp: vier Hufe schlagen im echten Takt, mit Ton |
| 3 | Unterricht | Preise und Dauer |
| 4 | Erste Stunde | Ablauf und Kleidung |
| 5 | Pferd einstellen | drei Haltungsformen mit Preis |
| 6 | Anfrage | Formular mit Größe und Erfahrung |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probestunde anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Reitstall Nachtweide“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Gruppengröße, Mindestalter, Boxengrößen, Zeiten, Gewichtsgrenze der Schulpferde. Erlaubnis nach § 11 Tierschutzgesetz und Haftpflicht für Reitlehrer bestätigen lassen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Levi Arnold | https://images.unsplash.com/photo-1682636109994-4f2bbee2fd72 |
| `halle` | Levi Arnold | https://images.unsplash.com/photo-1682353213492-8433d437855a |
| `satteln` | Unamari | https://images.unsplash.com/photo-1796819642832-3e8f51584c52 |
| `haflinger` | Levi Arnold | https://images.unsplash.com/photo-1682636111034-4c1be44c1f8e |
| `platz` | Elisa Rautavala | https://images.unsplash.com/photo-1688328409920-e3210c160200 |

## Schriften

Petrona, Host Grotesk, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
