# LichterfahrtHUB Deutschland

**0.2.0 · Presentation Edition** — Entdecken. Teilnehmen. Organisieren. Live erleben.

Eine lokale Vorführanwendung für Lichterfahrten in allen 16 Bundesländern. Veranstalter können den Weg vom ersten Interesse bis zur Einsatzleitung aus sechs Perspektiven zeigen. Alle Personen, Termine und Unterstützer sind Beispiele. Für die Vorführung ausschließlich fiktive Angaben eingeben.

[Website](https://dennodhn.github.io/LichterfahrtHUB/) · [Vorführung](docs/Vorfuehrung.md) · [Änderungen und Bildvergleich](docs/Release.md) · [Plan](docs/Plan.md) · [Umfang und offene Punkte](docs/Matrix.md)

## Start mit Node 24 und npm

```sh
npm ci
npm run dev
```

Der Vite-Einstieg ist `/app.html`. Die fertige Seite verwendet `index.html`. Hash-Links wie `#ride/0` überstehen den Reload. Ein geteilter Link überträgt keine lokalen Änderungen.

## Qualität und Build

```sh
npm run lint
npm test
npm run build
python3 -m http.server 4173 -d dist
```

In einem zweiten Terminal `npm run e2e` ausführen. Playwright verwendet Chromium unter /usr/bin/chromium, alternativ die Umgebungsvariable CHROME setzen. URL überschreibt den Testserver. Ein frischer Browserkontext verarbeitet nur Testdaten. Screenshots landen in /tmp. Der Build ruft den strikten Typecheck vor Vite auf. Vitest prüft Trennung, Bewegungsberechnung, Halt und Signalverlust. Der Browserlauf prüft acht Startseitenbreiten, weitere Ansichten bei vier Breiten, Suche, Favorit, Garage, Freigabe, Pass, Check-in, Route, Posten, Panne, Freitextmeldung, neue Veranstaltung, Offline-Reload und die Führung. Die QR-Kamera und die Installation müssen separat auf Zielgeräten getestet werden.

## Veröffentlichung

Unter Settings → Pages → Deploy from a branch → main → / (root) speichern. Für diesen Modus erzeugt `npm run pages` den Build und kopiert die Ausgabe in die Repository-Wurzel. Die generierten Dateien einschließlich assets, sw.js und index.html gemeinsam mit dem Quellcode committen. Alte gehashte Assets bei späteren Releases prüfen. Die Wurzel wird öffentlich ausgeliefert, daher keine Geheimnisse oder privaten Daten einchecken.

Der Workflow prüft bei Push und Pull Request Lint, Tests und Build und bereitet ein Pages-Artefakt vor. Alternativ unter Settings → Pages auf GitHub Actions umstellen und den Workflow manuell auf main starten. So wird ausschließlich dist veröffentlicht. Relative URLs sorgen für den Projektpfad. Nach dem Deployment im privaten Browserfenster Startseite, #ride/0 und die Offline-Funktion prüfen.

## Aufbau und Daten

* React und TypeScript, Vite, Lucide, QRCodeSVG und dynamisch geladenes Leaflet. Die Schrift Manrope liegt lokal, Lizenz in public/Manrope.txt. Die Fahrzeugbilder sind KI-generierte Symbolbilder, für die Website lokal in WebP aufbereitet.
* src/style.css und src/premium.css definieren Midnight Black, Navy, Surface, Gold und typografische Regeln. Flex- und Grid-Layouts mit mobiler Navigation, Dialogen, Fokusindikatoren und reduzierter Bewegung.
* src/model.ts hält Ausgangszustand, lokale Datenübernahme und Zeitschritt. src/participation.ts vergibt Ausweisnummern je Veranstaltung und prüft Check-ins. src/geometry.ts berechnet Zeit und Position entlang der Strecken. Organisationen leiten sich aus der Region ab. Jede Fahrt hält Routenkopie, Entwurf, Alternative, Meldungen, Aufgaben, Module, Teilnahme und Simulationsdaten. Mehrere Anmeldungen im selben Profil haben jeweils eine eigene Nummer und einen eigenen Status. Die Garage wird über eine Fahrzeug-ID verknüpft.
* src/main.tsx enthält Navigation, Ansichten, Rollenwechsel und Präsentationssteuerung. Calendar, Map, CheckIn und Extras kapseln Spezialansichten. Ein gemeinsamer Zustand steuert alle Ansichten im Tab. LocalStorage unter lichterhub-v2 speichert Änderungen sowie periodisch den Fortschritt. Bei nicht lesbarem Speicher wird ein Ausgangszustand geladen. Keine Synchronisation zwischen Tabs oder Geräten.
* Vier Routen nutzen lokal gespeicherte Straßenabschnitte. Weitere und frei geänderte Abschnitte verbinden Koordinaten direkt. Die Entfernung folgt einer lokalen equirektangulären Näherung in Kilometern. Ein Abschnitt dauert fünf Minuten je Kilometer plus Halt. Vier versetzte Marker zeigen den Konvoi. Demo-Verzögerungen verbrauchen Simulationszeit vor der Weiterfahrt. Nur für Vorführungen, ohne Verkehrsregelung, Navigation oder behördliche Freigabe.
* cache.js erstellt einen versionierten Service Worker für den relativen Scope. Nach dem ersten vollständigen Laden und Aktivieren stehen Dateien lokal zur Verfügung. Updates laden einen neuen Cache und entfernen frühere HUB-Caches. Bei einer neuen Version die Seite neu öffnen. Installation über das Browsermenü bei unterstütztem HTTPS-Browser.
* Zurücksetzen unter Demo ersetzt auch eigene Beispiele und Anmeldungen. Datenexport über Plattformadmin. Der Browser speichert alle manuell eingegebenen Freitexte, deshalb keine echten Namen, Kennzeichen, Bankdaten oder Notfälle eingeben. Keine Passworteingabe. Kamerabilder werden nur während eines freiwillig gestarteten Scans lokal verarbeitet.

## Karten und Datenschutz

Die Detailkarten laden bei verfügbarer Verbindung Standardkarten von tile.openstreetmap.org in Leaflet und färben sie lokal dunkel. Dabei werden IP-Adresse, Referrer und der angefragte Kartenausschnitt an den Kartenanbieter übertragen. Keine Geräteortung. Der Ebenenschalter wechselt zur lokalen Ansicht. Der Service Worker lädt ausschließlich eigene Dateien vor. Die Kartenkacheln werden weder vorab heruntergeladen noch in den Offlinebestand kopiert. Für größere Veranstaltungen einen passenden Kartenanbieter oder eine eigene Infrastruktur einplanen.

Kartendaten und Streckenauszüge © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Datei src/roads.json enthält vier verarbeitete Auszüge unter ODbL. Berechnung einmalig mit [OSRM](https://project-osrm.org/), Profil driving. Keine Eignungsprüfung für Konvois oder Großfahrzeuge. [Kachelrichtlinie](https://operations.osmfoundation.org/policies/tiles/).

## Visuelle Tests und Rückkehr zu 0.1.0

Für den Bildlauf URL auf die zu prüfende Instanz mit abschließendem Schrägstrich setzen und `node tests/visual.js bilder` ausführen. Die Aufnahmen stehen unter /tmp/bilder. Für den lokalen Vergleich die Ausgabe dist unter /LichterfahrtHUB/ ausliefern. Ein neuer Browserkontext schützt die eigenen Beispieldaten.

Der Tag v0.1.0 verweist auf 46b0ca1. Bei Bedarf einen neuen Branch auf dem aktuellen main anlegen, mit `git restore --source=v0.1.0 --staged --worktree -- .` in einem **sauberen, separaten Checkout** den Stand übernehmen, prüfen und als neuen Commit über main ausliefern. Die Historie bleibt erhalten. Das betrifft den Code. Vor einem Versionswechsel die Demo-Daten separat exportieren. Für die ältere Version ein sauberes Browserprofil verwenden. Der Browser kann beim ersten Aufruf noch eine bereits installierte PWA-Version zeigen. Nach dem Update erneut laden.

## Ausbau zum Produkt

Zuerst die in main.tsx gebündelten Mutationen hinter typisierten Repository-Schnittstellen und Anwendungsdiensten trennen. PostgreSQL und PostGIS können Organisationen, Mitgliedschaften, Geometrien und ereignisbezogene Berechtigungen abbilden. Für echte Konten sind serverseitige Autorisierung, sichere Sitzungen, Audit-Protokolle, Eingabeprüfung und Schutz vor unzulässigen Mandantenzugriffen erforderlich. Den Simulator später gegen authentifizierte Tracker-Ereignisse über WebSockets austauschen. Redis kann kurzlebige Zustände puffern.

Vor einem Pilotbetrieb Rechtsgrundlagen, Einwilligungen, Datenminimierung, Aufbewahrung, Löschprozesse, Zugriffsprotokolle und Datenschutzfolgen einer Standortverarbeitung klären. Öffentliche Ansichten sollten ausschließlich aggregierte Konvoipositionen erhalten. Für native Apps die Datenverträge und Simulation teilen, Hintergrundbetrieb und Push getrennt für iOS und Android prüfen.
