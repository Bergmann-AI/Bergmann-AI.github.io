# Vorlage „Schlüsseldienst“

Startseite für Schlüsseldienste und Sicherheitstechnik, dazu Impressum und Datenschutz.
Fantasie-Marke „Schlüsseldienst Türauf“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Schlüsselbund im Vollbild, Hauptknopf ruft an |
| 2 | Festpreis | Zustand der Tür, Tag und Uhrzeit ergeben den Preis, der Grund wird Abend und Nacht |
| 3 | So geht Ihre Tür auf | drei Lagen im Vollbild mit kurzer Erklärung |
| 4 | Bis wir da sind | vier Hinweise vor Foto im Vollbild |
| 5 | Anfrage | Formular für Zylinder, Einbruchschutz und Schließanlagen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Festpreis ansehen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schlüsseldienst Türauf“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise und Zuschläge (Knöpfe data-wert und js/main.js), Umkreis, Zahlungsarten.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `l_zu` | Jaye Haych | https://images.unsplash.com/photo-1585914641050-fa9883c4e21c |
| `l_ab` | Katja Ano | https://images.unsplash.com/photo-1681833375133-3cf8a514d6b3 |
| `l_bruch` | Derek Nelson | https://images.unsplash.com/photo-1759452003649-552896c8ed63 |
| `bund` | Filip Szalbot | https://images.unsplash.com/photo-1643804926339-e94f0a655185 |
| `tuer` | Jakub Żerdzicki | https://images.unsplash.com/photo-1733244766159-f58f4184fd38 |
| `haufen` | Nicolae Valera | https://images.unsplash.com/photo-1604445415362-2a9840bd5ff6 |

## Schriften

Khand, Mukta, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
