# Vorlage „Raumausstatter und Gardinen“

Startseite für Raumausstatter, Gardinen und Polsterei, dazu Impressum und Datenschutz.
Fantasie-Marke „Faltenwurf Raumausstattung“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Wohnzimmer im Vollbild: der Vorhang geht beim Laden auf, lässt sich ziehen, fünf Stoffe, draußen wird es Abend |
| 2 | Vorhang rechnen | Breite, Höhe und Falten ergeben Stoffmenge und Preis, das Foto zeigt den Faltenwurf |
| 3 | Ablauf | vier Schritte vor raumhohem Vorhang |
| 4 | Polstern | Arbeitspreise |
| 5 | Anfrage | Formular, Maße und Stoff sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Aufmaß anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Faltenwurf Raumausstattung“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Preise (Meterpreise und Näharbeit stehen im Skript bei „rechnen“), Orte mit kostenlosem Aufmaß, Nähdauer. Der Vorhangstoff im Einstieg ist aus dem Foto nachgebaut und umgefärbt: echte Stoffe des Betriebs einsetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `v_normal` | J Shim | https://images.unsplash.com/photo-1588840908083-3b854a29ee5f |
| `v_glatt` | eduard | https://images.unsplash.com/photo-1473252812967-d565c3607e28 |
| `v_ueppig` | Reanimated Man X | https://images.unsplash.com/photo-1693661717365-003d725e7269 |
| `zimmer` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `leinen` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `salbei` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `tinte` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `rost` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `senf` | Ariel Domenden | https://images.unsplash.com/photo-1704040686510-b747ff423ebb |
| `falten` | EZcurtain Life | https://images.unsplash.com/photo-1754611380518-61a923cc47ca |
| `ruhe` | Deconovo | https://images.unsplash.com/photo-1617596225496-1d9da33a144b |

## Schriften

Marcellus, Literata, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
