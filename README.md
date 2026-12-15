# LichterfahrtHUB Deutschland

**0.6.2 · Christmas Signature Edition** — Entdecken. Teilnehmen. Organisieren. Live erleben.

Eine lokale Vorführanwendung für Lichterfahrten in allen 16 Bundesländern. Veranstalter können den Weg vom ersten Interesse bis zur Einsatzleitung aus sechs Perspektiven zeigen. Alle Personen, Termine und Unterstützer sind Beispiele. Für die Vorführung ausschließlich fiktive Angaben eingeben.

[Website](https://dennodhn.github.io/LichterfahrtHUB/) · [Präsentationsstudio](https://dennodhn.github.io/LichterfahrtHUB/#studio/0) · [Vorführung](docs/Vorfuehrung.md) · [Release 0.6.2: Christmas Signature Edition](docs/Release-0.6.2.md) · [Signature-Design](docs/Signature-Design.md) · [Motion-System](docs/Motion-System.md) · [Polish-Matrix](docs/Polish-Matrix.md) · [Release 0.6.1: Willkommen, Installation, Updates](docs/Release-0.6.1.md) · [Release 0.6.0 mit Vorher-Nachher und Testbericht](docs/Release-0.6.md) · [Präsentationspaket und Gesprächsleitfaden](docs/Praesentation.md) · [Release 0.5.0](docs/Release-0.5.md) · [Release 0.4.0](docs/Release-0.4.md) · [Changelog](CHANGELOG.md) · [Release 0.3.0](docs/Release.md) · [Architektur](docs/Architektur.md) · [Umfang und offene Punkte](docs/Matrix.md)

## Einstieg für die Vorführung

Das **Präsentationsstudio** (`#studio/0`, auch über Demo oder den Footer erreichbar) bietet vier Modi: Kurzvorstellung (≈ 3 Min., 9 Stationen), Standardvorstellung (≈ 10 Min., 20 Schritte), Ausführliche Vorführung (≈ 30 Min., Standard plus alle Vertiefungen) und Freie Erkundung. Dazu kommen 17 einzeln startbare Szenarien. Die Demo-Zeit beginnt nach jedem Zurücksetzen am 14.12.2026 um 17:10 Uhr und lässt sich im Studio verstellen. In der Leitstelle spielt der Simulator zusätzlich eine neunstufige Pannenkette ab. Jeder bestätigte Neustart ersetzt die aktuellen lokalen Daten. Ein separates Browserprofil ist für die Vorführung sinnvoll.

* [Veranstalterportal](https://dennodhn.github.io/LichterfahrtHUB/#portal/0) mit Handlungsbedarf, Veranstaltungswechsel, Vorbereitung und Schnellzugriffen
* [Veranstaltung erstellen](https://dennodhn.github.io/LichterfahrtHUB/#create/0) in sieben Schritten mit Entwürfen
* [Plattformadministration](https://dennodhn.github.io/LichterfahrtHUB/#admin/0)
* [Teilnehmerliste](https://dennodhn.github.io/LichterfahrtHUB/#registry/0) und [Aufstellung](https://dennodhn.github.io/LichterfahrtHUB/#convoy/0) für Schwanewede
* [Leitstelle Hamburg](https://dennodhn.github.io/LichterfahrtHUB/#control/1) mit [Zuschaueransicht](https://dennodhn.github.io/LichterfahrtHUB/#ride/1)

Die Simulation läuft in einem Tab. Beim Öffnen in einem zweiten Tab wird kein gemeinsamer Live-Zustand synchronisiert. Für belastbare Vorführungen Perspektiven im selben Tab wechseln.

## Erster Besuch, Installation und Updates

* **Willkommen**: Beim ersten Besuch erklärt ein Fenster kurz die Anwendung, die vorbereiteten Beispieldaten und die lokale Simulation (keine Registrierung). Von dort startet die geführte Standardvorstellung oder die freie Erkundung. Liegen bereits Demodaten im Browser, fragt das Fenster vor dem Zurücksetzen. „Nicht erneut anzeigen“ blendet es dauerhaft aus. Während einer laufenden Vorführung erscheint es nicht.
* **App installieren**: dauerhaft im mobilen Menü, in der Fußzeile sowie unter Profil und Einstellungen (Abschnitt „App und System“). Die Anleitung richtet sich nach Gerät und Browser: Systemdialog, wo der Browser ihn anbietet (Chrome, Edge, Samsung Internet), Teilen-Menü auf iPhone und iPad, Browsermenü auf Android ohne Systemdialog, „Zum Dock hinzufügen“ in Safari auf dem Mac, Hinweis zum Öffnen im Systembrowser in In-App-Browsern (Instagram, Facebook …). Ein automatischer Hinweis erscheint höchstens einmal je Sitzung, erst nach etwas Nutzung, nie während einer Vorführung oder neben dem Willkommensfenster. „Vielleicht später“ stellt ihn sieben Tage zurück, „Nicht mehr vorschlagen“ dauerhaft.
* **Updates**: Jeder Build trägt eine eindeutige Build-ID (Version, Commit, Zeitpunkt; `version.json`). Eine neue Version wird im Hintergrund geladen und wartet. Der Hinweis „Neue Version verfügbar“ zeigt aktuelle und neue Version. Erst „Jetzt aktualisieren“ übernimmt sie, die Seite lädt genau einmal neu. Während einer Vorführung oder bei geöffnetem Eingabefenster wird nicht übernommen. Demodaten, Einstellungen, Fahrzeuge, Anmeldungen und Entwürfe bleiben erhalten. Entfernt werden nur ältere Caches dieser Anwendung (Präfix `lh-`).
* Einstellungen für Hinweise liegen getrennt von den Demodaten unter `lichterhub-ui`.

## Darstellung, Effekte und Klang

Unter Profil oder Einstellungen → „App und System“ → **Darstellung**:

* **Effekte**: Automatisch (Standard), Cinematic, Ausgewogen, Leistung, Reduzierte Bewegung. Automatisch wählt nach Systemvorgabe, Datensparmodus, Prozessorkernen, Gerätespeicher und gemessener Bildrate. Die Systemeinstellung „Bewegung reduzieren“ gilt immer.
* **Saison**: Christmas Signature (Lichterketten, Rubinakzente, Winterlicht) oder Klassisches Midnight Gold. Unabhängig vom Kalenderdatum.
* **Klänge** (Standard aus) mit Lautstärke und Probe; leise, im Browser erzeugte Glockentöne, keine Audiodateien, kein Netzwerk. **Haptik** (Standard aus) nur auf Geräten mit Vibrationsunterstützung.
* **Intro ansehen**: die Startsequenz mit dem Lichterkonvoi. Das Startbild beim Öffnen hat keine Mindestdauer und erscheint nur, wenn der Start länger als 350 ms dauert.

Gespeichert unter `lichterhub-fx`, getrennt von den Demodaten. Alle Bestätigungen laufen über eigene Dialoge; die Anwendung öffnet keine Browserdialoge (`confirm`, `alert`, `prompt`) mehr.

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

In einem zweiten Terminal ausführen.

```sh
export URL=http://localhost:4173/
npm run e2e
npm run e2e:org
npm run e2e:signature
npm run e2e:workflows
npm run e2e:pwa
npm run e2e:062
npm run visual
```

Der zweite Lauf prüft im Offline-Modus unter anderem Organisations- und Profilwechsel, Mehrfachauswahl, Sortierung der Kolonne per Drag-and-drop und Taste, Schicht, Lesebestätigung, Rollenvorschau, GPX und GeoJSON, Radar, GPS, Vorfall und sieben Szenarien. Der Bildlauf schreibt nach /tmp/hub-screens und verwendet /usr/bin/chromium.

Für die beiden E2E-Läufe lässt sich der Pfad zu Chromium über die Umgebungsvariable CHROME einstellen. URL überschreibt den Testserver. Ein frischer Browserkontext verarbeitet nur Testdaten. Screenshots landen in /tmp. Der Build ruft den strikten Typecheck vor Vite auf. Vitest prüft Trennung, Bewegungsberechnung, Halt und Signalverlust. Der Browserlauf prüft acht Startseitenbreiten, weitere Ansichten bei vier Breiten, Suche, Favorit, Garage, Freigabe, Pass, Check-in, Route, Posten, Panne, Freitextmeldung, neue Veranstaltung, Offline-Reload und die Führung. `e2e:workflows` prüft 23 Arbeitsabläufe, Mobilbreiten und Barrierefreiheit mit axe-core. `e2e:pwa` baut zusätzlich einen zweiten Build, liefert beide nacheinander unter `/LichterfahrtHUB/` aus und prüft Willkommen, Installationshinweise für simulierte Geräte, Offlinebetrieb und die Aktualisierung (16 Abläufe, braucht keinen separaten Server). `e2e:062` prüft Startbild, Effektstufen, Saison, Klang und Haptik, Dialogsystem, Ereignisphasen, Leerzustände und Scrollposition (17 Abläufe, Standard-URL `http://localhost:4174/LichterfahrtHUB/`). Für alle acht Breiten im Bildlauf `WIDTHS=320,375,390,430,768,1024,1440,1920` setzen. Die QR-Kamera und die tatsächliche Installation müssen separat auf Zielgeräten getestet werden; die Gerätetests in `e2e:pwa` sind Simulationen in Chromium.

## Veröffentlichung

Unter Settings → Pages → Deploy from a branch → main → / (root) speichern. Für diesen Modus erzeugt `npm run pages` den Build und kopiert die Ausgabe in die Repository-Wurzel. Die generierten Dateien einschließlich assets, sw.js und index.html gemeinsam mit dem Quellcode committen. Alte gehashte Assets bei späteren Releases prüfen. Die Wurzel wird öffentlich ausgeliefert, daher keine Geheimnisse oder privaten Daten einchecken.

Der Workflow prüft bei Push und Pull Request Lint, Tests und Build und bereitet ein Pages-Artefakt vor. Alternativ unter Settings → Pages auf GitHub Actions umstellen und den Workflow manuell auf main starten. So wird ausschließlich dist veröffentlicht. Relative URLs sorgen für den Projektpfad. Nach dem Deployment im privaten Browserfenster Startseite, #ride/0 und die Offline-Funktion prüfen.

## Aufbau und Daten

* React und TypeScript, Vite, Lucide, QRCodeSVG und dynamisch geladenes Leaflet. Die Schrift Manrope liegt lokal, Lizenz in public/Manrope.txt. Die Fahrzeugbilder sind KI-generierte Symbolbilder, für die Website lokal in WebP aufbereitet.
* src/style.css sowie src/premium.css und src/edition.css definieren Midnight Black, Navy, Surface, Gold und typografische Regeln. Flex- und Grid-Layouts mit mobiler Navigation, Dialogen, Fokusindikatoren und reduzierter Bewegung.
* src/model.ts hält Ausgangszustand, lokale Datenübernahme und Zeitschritt. src/participation.ts vergibt Ausweisnummern je Veranstaltung und prüft Check-ins. src/geometry.ts berechnet Zeit und Position entlang der Strecken. Sechs Organisationen mit Mitgliedschaften verwalten Veranstaltungen unabhängig vom Veranstaltungsort. Jede Fahrt hält Routenkopie, Entwurf, Alternative, Meldungen, Aufgaben, Module, Teilnahme und Simulationsdaten. Mehrere Anmeldungen im selben Profil haben jeweils eine eigene Nummer und einen eigenen Status. Die Garage wird über eine Fahrzeug-ID verknüpft.
* src/Home.tsx ist die öffentliche Startseite, src/Studio.tsx das Präsentationsstudio, src/Brand.tsx enthält die eigenen SVG-Fahrzeugsymbole und die Offline-Deutschlandkarte (Umriss: Natural Earth 1:50m, gemeinfrei, src/germany.json). src/signature.css ist das Designsystem 2.0 und wird zuletzt geladen.
* src/main.tsx enthält Navigation, Ansichten, Rollenwechsel und Präsentationssteuerung. Calendar, Map, CheckIn und Extras kapseln Spezialansichten. Ein gemeinsamer Zustand steuert alle Ansichten im Tab. LocalStorage unter lichterhub-v3 speichert Änderungen sowie periodisch den Fortschritt. Bei nicht lesbarem Speicher wird ein Ausgangszustand geladen. Keine Synchronisation zwischen Tabs oder Geräten.
* Vier Routen nutzen lokal gespeicherte Straßenabschnitte. Weitere und frei geänderte Abschnitte verbinden Koordinaten direkt. Die Entfernung folgt einer lokalen equirektangulären Näherung in Kilometern. Fahrzeit und Positionen richten sich nach Entfernung, Plantempo, Halten und Gruppenlimits. Die Leitstelle zeigt Spitze, Gruppen und Schluss. Demo-Verzögerungen verbrauchen Simulationszeit vor der Weiterfahrt. Nur für Vorführungen, ohne Verkehrsregelung, Navigation oder behördliche Freigabe.
* vite.config.js erzeugt zur Buildzeit Name, Edition, Version und Build-ID (`__APP_INFO__`, `version.json`). cache.js erstellt aus sw.template.js einen Service Worker für genau diesen Build und den relativen Scope. Er wartet nach der Installation, bis die Seite ihn übernimmt (src/release.ts), und liefert nur Dateien seines eigenen Caches. src/install.ts erkennt Plattform, Browser, In-App-Browser und Installationsstatus, src/Onboarding.tsx enthält Willkommen, Installationsanleitung, Update-Hinweis und Systembereich (nachgeladen).
* Zurücksetzen unter Demo ersetzt auch eigene Beispiele und Anmeldungen. Datenexport über Plattformadmin. Der Browser speichert alle manuell eingegebenen Freitexte, deshalb keine echten Namen, Kennzeichen, Bankdaten oder Notfälle eingeben. Keine Passworteingabe. Kamerabilder werden nur während eines freiwillig gestarteten Scans lokal verarbeitet.

## Karten und Datenschutz

Die Detailkarten laden bei verfügbarer Verbindung Standardkarten von tile.openstreetmap.org in Leaflet und färben sie lokal dunkel. Dabei werden IP-Adresse, Referrer und der angefragte Kartenausschnitt an den Kartenanbieter übertragen. Keine Geräteortung. Der Ebenenschalter wechselt zur Offline-Grundkarte aus [Natural Earth](https://www.naturalearthdata.com/) (gemeinfrei, 1:10 Mio., src/basemap.json): Grenze, Flüsse, Seen, Siedlungsflächen, Fernstraßen und Orte. Sie ist grob generalisiert und ersetzt keine Straßenkarte. Der Service Worker lädt ausschließlich eigene Dateien vor. Die Kartenkacheln werden weder vorab heruntergeladen noch in den Offlinebestand kopiert. Für größere Veranstaltungen einen passenden Kartenanbieter oder eine eigene Infrastruktur einplanen.

Kartendaten und Streckenauszüge © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Datei src/roads.json enthält vier verarbeitete Auszüge unter ODbL. Berechnung einmalig mit [OSRM](https://project-osrm.org/), Profil driving. Keine Eignungsprüfung für Konvois oder Großfahrzeuge. [Kachelrichtlinie](https://operations.osmfoundation.org/policies/tiles/).

## Visuelle Tests und Rückkehr zu einer früheren Version

Für den Bildlauf URL auf die zu prüfende Instanz mit abschließendem Schrägstrich setzen und `node tests/visual.js bilder` ausführen. Die Aufnahmen stehen unter /tmp/bilder. Für den lokalen Vergleich die Ausgabe dist unter /LichterfahrtHUB/ ausliefern. Ein neuer Browserkontext schützt die eigenen Beispieldaten.

Der Tag v0.3.0 verweist auf e3abaf0, v0.2.0 auf cda5f9c. v0.4.0 gehört zu bfa49df, v0.5.0 zu 4a18a0c, v0.6.0 zu 70b238b, v0.6.1 zu edd902b, v0.6.2 zum Veröffentlichungscommit in docs/Release-0.6.2.md. Diese Tags liegen bisher nur lokal vor und müssen noch übertragen werden (siehe Release 0.6.0). Bei Bedarf einen neuen Branch auf dem aktuellen main anlegen, mit `git restore --source=v0.3.0 --staged --worktree -- .` (oder v0.2.0) in einem **sauberen, separaten Checkout** den Stand übernehmen, prüfen und als neuen Commit über main ausliefern. Die Historie bleibt erhalten. Das betrifft den Code. Vor einem Versionswechsel die Demo-Daten separat exportieren. Für die ältere Version ein sauberes Browserprofil verwenden. Der Browser kann beim ersten Aufruf noch eine bereits installierte PWA-Version zeigen. Nach dem Update erneut laden.

## Ausbau zum Produkt

Zuerst die in main.tsx gebündelten Mutationen hinter typisierten Repository-Schnittstellen und Anwendungsdiensten trennen. PostgreSQL und PostGIS können Organisationen, Mitgliedschaften, Geometrien und ereignisbezogene Berechtigungen abbilden. Für echte Konten sind serverseitige Autorisierung, sichere Sitzungen, Audit-Protokolle, Eingabeprüfung und Schutz vor unzulässigen Mandantenzugriffen erforderlich. Den Simulator später gegen authentifizierte Tracker-Ereignisse über WebSockets austauschen. Redis kann kurzlebige Zustände puffern.

Vor einem Pilotbetrieb Rechtsgrundlagen, Einwilligungen, Datenminimierung, Aufbewahrung, Löschprozesse, Zugriffsprotokolle und Datenschutzfolgen einer Standortverarbeitung klären. Öffentliche Ansichten sollten ausschließlich aggregierte Konvoipositionen erhalten. Für native Apps die Datenverträge und Simulation teilen, Hintergrundbetrieb und Push getrennt für iOS und Android prüfen.
