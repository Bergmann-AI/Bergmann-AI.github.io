# Vorlage „Teeladen“

Startseite für Teeläden, Kaffee- und Gewürzgeschäfte, dazu Impressum und Datenschutz.
Fantasie-Marke „Teekontor Ziehzeit“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Teezeremonie im Vollbild |
| 2 | Ziehzeit | vier Sorten mit Foto, Regler für die Minuten, Urteil und Angaben zu Wasser und Menge |
| 3 | Preise | fünf Tees neben Foto |
| 4 | Teeprobe | drei Fakten vor Foto im Vollbild |
| 5 | Platz oder Tee sichern | Formular, der Tee wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Teeprobe buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Teekontor Ziehzeit“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Ziehzeit, Wassertemperatur und Menge je Sorte bitte mit den eigenen Tees abgleichen. Anzahl der Sorten, Preise, Termine und Zusage „eine Woche zurückgelegt“ sind Beispiele. Früchte- und Kräutertee immer mit sprudelnd kochendem Wasser aufgießen (Hinweis auf der Packung), bei Kamille entsprechend anpassen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `t_assam` | Drew Jemmett | https://images.unsplash.com/photo-1571934811356-5cc061b6821f |
| `t_sencha` | Na visky | https://images.unsplash.com/photo-1606377695906-236fdfcef767 |
| `t_hagebutte` | Gabi Miranda | https://images.unsplash.com/photo-1563636680-28d36aeb83a4 |
| `t_kamille` | Irene Ivantsova | https://images.unsplash.com/photo-1602603412313-ab713536e288 |
| `giessen` | 五玄土 ORIENTO | https://images.unsplash.com/photo-1531877038798-51499a9eedf0 |
| `laden` | Pix Tresa | https://images.unsplash.com/photo-1778493074639-2fa7a1557e0a |
| `kannen` | Tamara Malaniy | https://images.unsplash.com/photo-1616103425322-91736a8724a9 |

## Schriften

Cormorant, Almarai, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
