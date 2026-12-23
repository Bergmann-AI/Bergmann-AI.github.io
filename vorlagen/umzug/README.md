# Vorlage „Umzugsfirma“

Startseite für eine Umzugsfirma, dazu Impressum und Datenschutz.
Fantasie-Marke „Treppenhaus Umzüge“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kartonberg vor der Backsteinhalle, Foto im Vollbild |
| 2 | Laderaum | Möbel wählen, der passende Wagen wird beladen, Kubikmeter und Preis |
| 3 | Leistungen | drei Wege mit Foto und Preis |
| 4 | Zeitplan | acht Wochen bis zum Umzugstag im Vollbild |
| 5 | Fragen | Haftung, Festpreis, Klavier, Kostenübernahme |
| 6 | Anfrage | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Umzug anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Treppenhaus Umzüge“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Kubikmeter und Stunde, Wagengrößen, Gebühren fürs Halteverbot (macht die Stadt), Lagerpreise. Haftung und Fristen (§ 451e und § 451f HGB) vom Kunden oder dessen Beratung bestätigen lassen. Auf zwei Fotos sind ausländische Kennzeichen zu sehen: durch eigene Bilder ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `v_transporter` | Mathias Reding | https://images.unsplash.com/photo-1641199788912-9a7385a35c82 |
| `v_koffer` | JavyGo | https://images.unsplash.com/photo-1614976523626-d598aafd4fda |
| `v_lkw` | Maxim Tolchinskiy | https://images.unsplash.com/photo-1601467995997-ac1ae9a8fff4 |
| `held` | Tasha Kostyuk | https://images.unsplash.com/photo-1794230751709-bec47921710d |
| `karre` | Richard Stachmann | https://images.unsplash.com/photo-1694715669993-ea0022b470f7 |
| `wagen` | Infinity Movers Cape Coral | https://images.unsplash.com/photo-1707407087163-7ab35bca9ffc |
| `lieferwagen` | Matthew LeJune | https://images.unsplash.com/photo-1558803116-b443d28fa878 |
| `strasse` | Egor Ivlev | https://images.unsplash.com/photo-1698917414969-feade59e3343 |

## Schriften

Saira Stencil One, Gantari, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
