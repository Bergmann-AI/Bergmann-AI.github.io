# Vorlage „Bestattungshaus“

Startseite für Bestattungshäuser, dazu Impressum und Datenschutz.
Fantasie-Marke „Bestattungshaus Stillwasser“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kerzen am Fenster im Vollbild, Anrufen zuerst |
| 2 | Was jetzt zu tun ist | vier Lagen, je vier Schritte in Ruhe |
| 3 | Kerze | eine Kerze anzünden, Name bleibt auf dem Gerät |
| 4 | Kosten | fünf Bestattungsarten mit Ab-Preis |
| 5 | Vorsorge | drei Punkte vor Foto im Vollbild |
| 6 | Nachricht | kurzes Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Nachricht schreiben“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Bestattungshaus Stillwasser“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, was darin enthalten ist, Rufbereitschaft. Die Fristen (36 Stunden, drei Werktage) gelten nach unserem Stand für Nordrhein-Westfalen und müssen vom Betrieb bestätigt werden. Ton und Wortwahl bitte mit dem Betrieb abstimmen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `kerze` | MARIOLA GROBELSKA | https://images.unsplash.com/photo-1759766409687-7f624d6dc59e |
| `fenster` | Sixteen Miles Out | https://images.unsplash.com/photo-1601479604588-68d9e6d386b5 |
| `lichter` | Sies Kranen | https://images.unsplash.com/photo-1744918712163-64993d95d6be |

## Schriften

Newsreader, Proza Libre, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
