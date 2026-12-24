# Vorlage „Schwimmschule“

Startseite für Schwimmschulen, dazu Impressum und Datenschutz.
Fantasie-Marke „Schwimmschule Wasserfloh“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Unterwasserfoto im Vollbild |
| 2 | Zwölf Stunden | Regler für zwölf Stunden, Übung und Foto wechseln |
| 3 | Kurse | fünf Angebote neben Foto |
| 4 | Gut zu wissen | drei Antworten vor Foto im Vollbild |
| 5 | Platz anfragen | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platz anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schwimmschule Wasserfloh“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Kursaufbau, Gruppengröße, Preise und Regeln für das Nachholen. Die Seite verspricht kein Abzeichen, sie zeigt den üblichen Weg. Prüfungsteile des Seepferdchens bestätigt die Schule. Die Fotos zeigen andere Schwimmkurse, das Abzeichen im letzten Bild ist nicht das Seepferdchen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `c_rand` | Skytech Aviation | https://images.unsplash.com/photo-1778145214610-9f3a5efd5760 |
| `c_ring` | jason hu | https://images.unsplash.com/photo-1776571661798-c33f6369df85 |
| `c_brett` | Kevin Paes | https://images.unsplash.com/photo-1651614158095-b98b6c1da74b |
| `c_lehrer` | Skytech Aviation | https://images.unsplash.com/photo-1778141580411-b651578c5acf |
| `c_atmen` | David Cayeros | https://images.unsplash.com/photo-1797343106741-92ec77bd5b7e |
| `c_tauchen` | piratedea | https://images.unsplash.com/photo-1627540458907-47a427507e20 |
| `c_bahn` | David Cayeros | https://images.unsplash.com/photo-1796334440082-4a5d35303aaa |
| `c_abzeichen` | Kevin Paes | https://images.unsplash.com/photo-1651614158114-4dfb3eeec05c |
| `sprung` | Michael Pointner | https://images.unsplash.com/photo-1790292012338-1784c86526dc |
| `kacheln` | Roy Wen | https://images.unsplash.com/photo-1788587382509-849c39a5a15b |
| `zug` | ㅈㅇㅁ | https://images.unsplash.com/photo-1768576544627-c0a7149d0c5b |

## Schriften

Fredoka, Istok Web, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
