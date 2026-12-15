# english-learning-app

Cheerio! – eine Web-App zum Englisch-Lernen (britisches Englisch, mit Humor).
Sie läuft komplett im Browser: kein Server, keine Anmeldung. Der Lernfortschritt
liegt in `localStorage` und gilt nur für den jeweiligen Browser. Über die Seite
„Statistik“ lässt er sich als JSON-Datei sichern und auf einem anderen Gerät wieder laden.

Aufgebaut wie die Schwester-App [spanish-learning-app](https://github.com/carlplagens/spanish-learning-app)
(¡Vamos!): gleiche Seiten, gleiche Lernlogik, eigener Look in den Farben des Union Jack –
und statt des wackelnden Kaktus ein Wachsoldat, der eigentlich stillstehen müsste.

## Inhalt

- **Karten üben**: 1052 Lernkarten in 28 Themen (von „Restaurant“ bis „Auf dem Klo“),
  je Niveau A1–C2, mit Beispielsatz, Sprachausgabe (en-GB) und Ausspracheprüfung
- **Vokabeltest** mit Leitner-Boxen (Box 0–5, Wiederholung nach 1, 2, 4, 7, 30 Tagen)
- **Wortlisten**: rund 2250 Wörter in 10 Wortarten, mit Plural, Verbformen
  (Simple Present, Simple Past, Present Perfect, will-Future), Steigerung und Adverb
- **Übungen**: Auswahl, Schreiben, Lückensatz, Hören und Verbformen
- **Statistik**: Tagesziel, Serie, Boxen, Kalender, schwierige Wörter, Export/Import

Antworten werden freundlich geprüft: „the“, „a“ und „to“ am Anfang dürfen fehlen,
britische und amerikanische Schreibweise zählen beide („colour / color“),
ein fehlender Apostroph gibt nur einen Hinweis, ein einzelner Tippfehler zählt als „fast“.

## Ausprobieren und testen

- `npm start`: kleiner Entwicklungsserver auf http://localhost:3002 (keine Abhängigkeiten)
- `npm test`: Tests für Lernlogik, Lernkonto, Wortlisten und Grammatik (`test/`)
- `npm run pages`: baut die Seite für GitHub Pages nach `_site/`

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/app/` | die Web-App: Seiten, Oberfläche, Service Worker, Grammatik (Verbformen, Plural, Steigerung) |
| `src/app/lernen/` | Lernlogik (Leitner-Boxen, Antworten prüfen), Lernkonto und Speicher, Wortlisten der Karten |
| `test/` | Tests mit `node:test` |
| `scripts/` | Build für GitHub Pages und Entwicklungsserver |
| `vendor/` | Zählskript von GoatCounter (ISC-Lizenz) |

## Veröffentlichen

Der Workflow `.github/workflows/pages.yml` testet, baut und veröffentlicht bei
jedem Push auf `main` (einmalig unter *Settings → Pages → Source* „GitHub Actions“ wählen).

Die App ist installierbar (PWA): Manifest, Icons für Android/Chrome/Edge
(auch „maskable“), Apple-Touch-Icon für iOS und ein Service Worker für den
Offline-Start. Alle Schlüssel in `localStorage` und die Caches beginnen mit
`cheerio-`, damit sich die App nicht mit ¡Vamos! in die Quere kommt, wenn beide
unter derselben Adresse (`carlplagens.github.io`) laufen.

## Besucherstatistik (GoatCounter)

GitHub Pages zählt selbst keine Besucher. Die App kann Besuche mit
[GoatCounter](https://www.goatcounter.com) zählen: ohne Cookies, ohne
gespeicherte IP-Adressen, kostenlos für nicht kommerzielle Projekte.

1. Auf goatcounter.com ein Konto anlegen und einen Code wählen, z. B. `cheerio-englisch`
   (die Statistik liegt dann unter https://cheerio-englisch.goatcounter.com).
2. Im Repository unter *Settings → Secrets and variables → Actions → Variables*
   die Variable `GOATCOUNTER_CODE` mit diesem Code anlegen.
3. Workflow neu laufen lassen. Ohne Variable wird nichts gezählt.

GoatCounter zählt „Besuche“: Wiederholte Aufrufe derselben Seite durch dieselbe
Person innerhalb von 8 Stunden zählen einmal. Eine genaue Zahl verschiedener Personen
über Tage hinweg gibt es ohne Cookies nicht. Aufrufe von `localhost` zählen nicht.
