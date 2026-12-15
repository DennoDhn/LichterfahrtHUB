# Release 0.6.0 · Platinum Presentation Edition

Stand 15.12.2026. Branch `develop/0.6.0`. Feature Freeze: Der Umfang der 0.5.0 bleibt, überarbeitet wurden Qualität, Bedienung, Robustheit und Präsentation. Details im [Changelog](../CHANGELOG.md), Gesprächsunterlagen im [Präsentationspaket](Praesentation.md).

## Vorgehen

1. Bestandsaufnahme: alle 30 Ansichten und 5 Dialoge der 0.5.0 bei 390 und 1440 px als Bilder aufgenommen und durchgesehen. Zusätzlich gezielte Grenzfälle (leere Teilnehmerliste, nur beendete Fahrten, leere Garage, zerstörte gespeicherte Daten).
2. Mängelliste nach Priorität (unten), danach Behebung und erneute Prüfung.
3. Abschluss: Bildlauf in acht Breiten (280 Aufnahmen), vier Browser-Testläufe lokal und unter dem Pages-Unterpfad, Lighthouse im Vergleich zur 0.5.0.

## Mängelliste und Ergebnis

| Prio | Befund in 0.5.0 | Ergebnis in 0.6.0 |
|---|---|---|
| P0 | Unlesbare gespeicherte Daten wurden stillschweigend durch Beispieldaten ersetzt | Kopie unter `lichterhub-v3-unlesbar`, sichtbarer Hinweis, getestet |
| P0 | Startseite „Veranstaltungen 14“, Administration „16“: widersprüchlich wirkende Kennzahl | Startseite benennt sie als „Geplant & live“ |
| P1 | Reiter der Administration überlagerten sich mobil zu unlesbarem Text | Reiter behalten ihre Breite und scrollen (betrifft alle Segmentleisten) |
| P1 | Konvoi-Designer: kleine Symbolkarten, Abstände in anderem Maßstab als Fahrzeuge | Gesamtübersicht und Fahrstreifen mit Seitenansichten, ein Maßstab für Fahrzeuge und Abstände |
| P1 | Kartenmarker als Textzeichen (▲, ●, Ziffern), Schlussmarker an feste Position gebunden | Eigene Marker Spitze/Gruppe/Schluss, Signalverlust sichtbar, Vorfallmarker |
| P1 | Legende als Fließtext, unterschied nicht alle Datenarten | Legende mit Symbolen für Straßenverlauf, Import, schematisch, simulierte Position, Posten, Vorfall |
| P1 | Einleitungstext auf dem Foto mobil schwer lesbar | Kontrast im ungünstigsten Bereich 2,6:1 → 7,2:1 (Messung unten) |
| P2 | Assistent mit 15 Schritten, teils mit nur einem Feld | Sieben Schritte, alle Felder erhalten, alte Entwürfe migriert |
| P2 | Ankunftszeit für Zuschauer minutengenau | Zeitfenster auf fünf Minuten gerundet mit Hinweis auf die Schätzung |
| P2 | Vorfall: Bearbeitungsstand und Auswirkung nur indirekt erkennbar | Stufenanzeige, Priorität, Auswirkung, Marker auf der Karte |
| P2 | Leitstelle: Gruppenabstände und Signalqualität fehlten in den Fahrzeugkacheln | Abstand zur Gruppe davor, „Signal fehlt“ |
| P2 | Mobile Tabellen brachen Wörter mitten im Wort um | Gestapelte Karten mit Beschriftung |
| P2 | Nächste Fahrt auf der Startseite abgeschnitten | Bis zu zweizeilig |
| P3 | Leere Zustände: Ausweis-Seite nur mit einer Taste, Live-Liste „Keine passenden Fahrten“ | Eigene Zustände mit Erklärung und nächster Aktion |
| P3 | Nach versehentlichem Neuladen kein Hinweis, ob die Führung weiterläuft | Hinweis, Fortsetzung am selben Schritt, automatisch getestet |
| P3 | Studio erklärte Funktionen, aber keine zusammenhängende Geschichte | 13 Kapitel mit Perspektive und Fundstelle, Systemüberblick |
| P4 | `main.tsx` groß, Tourenplanung im Hauptbundle | Ausgelagert und nachgeladen |
| P4 | Ungenutzte CSS-Regeln aus älteren Schichten | 95 Regeln entfernt |

## Tatsächlich implementiert

Alle Punkte der Tabelle oben. Dazu Produktgeschichte und Systemüberblick im Studio, das Präsentationspaket mit Gesprächsleitfaden (`docs/Praesentation.md`) sowie aktualisierte Dokumentation.

## Vollständig getestet (Chromium 1243, headless)

| Prüfung | Ergebnis |
|---|---|
| `npm run lint`, `prettier --check src`, strikter Typecheck im Build | ohne Befund |
| `vitest` | 17/17 |
| `tests/browser.js` | E2E OK, lokal und unter `/LichterfahrtHUB/` |
| `tests/organization.js` | Organisation, Disposition und 17 Szenarien OK, lokal und Unterpfad |
| `tests/signature.js` | OK, lokal und Unterpfad |
| `tests/workflows.js` | 23 Abläufe, Mobilbreiten 320/375/390 ohne Überlauf, axe-core in 11 Ansichten ohne Befund, lokal und Unterpfad |
| Bildlauf `tests/visual.js` | 8 Breiten × (30 Ansichten + 5 Dialoge) = 280 Aufnahmen, kein Überlauf, keine Laufzeitfehler |
| Grenzfälle (Skript, nicht im Repository) | leere Teilnehmerliste, nur beendete Fahrten, leere Garage, zerstörte Daten: keine Laufzeitfehler, Kopie der Daten angelegt |

Ein Test ohne axe-Befunde ist kein vollständiger Nachweis der Barrierefreiheit.

### Kontrast Text auf Fahrzeugfoto (Startseite)

Gemessen: Hintergrund ohne Text aufgenommen, 95. Perzentil der Leuchtdichte in der Textfläche gegen die Textfarbe.

| Element | 0.5.0 390 px | 0.6.0 390 px | 0.5.0 1440 px | 0.6.0 1440 px |
|---|---|---|---|---|
| Überzeile | 6,9:1 | 9,0:1 | 11,3:1 | 11,3:1 |
| Überschrift | 3,3:1 | 8,8:1 | 17,8:1 | 17,8:1 |
| Einleitungstext | 2,6:1 | 7,2:1 | 11,8:1 | 11,8:1 |

### Leistung

Bundle mit `gzip -9`:

| Datei | 0.5.0 | 0.6.0 |
|---|---|---|
| Einstieg JS | 427 189 B / 138 287 B | 426 017 B / 138 329 B |
| Einstieg CSS | 114 389 B / 26 993 B | 118 587 B / 27 819 B |
| Leaflet-Chunk | 156 886 B / 46 145 B | 158 751 B / 46 845 B |
| Offline-Grundkarte | 148 893 B / 44 408 B | unverändert |
| Tourenplanung | im Einstieg | eigener Chunk 4,7 KB / 2,2 KB |

Das Einstiegsbundle bleibt trotz Konvoi-Profilen, Markern und Studio-Inhalten gleich groß, weil die Tourenplanung ausgelagert wurde und die neuen Teile in nachgeladenen Chunks liegen. Das CSS wächst um 0,8 KB gzip.

Lighthouse 12 (lokal, Chromium, Startseite unter `/LichterfahrtHUB/`, Server mit gzip wie GitHub Pages, Standarddrosselung):

| | 0.5.0 | 0.6.0 |
|---|---|---|
| Mobil Performance (2 Läufe) | 98 / 99 | 98 / 97 |
| Mobil FCP / LCP | 1,7 s / 1,8–1,9 s | 1,7 s / 1,9–2,1 s |
| Mobil TBT / CLS | 90–120 ms / 0,001 | 110–130 ms / 0,01 |
| Desktop Performance | 98 | 100 |
| Barrierefreiheit / Best Practices | 100 / 100 | 100 / 100 |

Ohne Komprimierung (einfacher Python-Server) liegt Mobil bei 79 (0.5.0) und 80 (0.6.0); die Werte mit gzip entsprechen eher der Auslieferung über GitHub Pages, sind aber keine Messung der Live-Seite.

## Lokal simuliert

Alle Daten, Rollen, Positionen, Nachrichten und Benachrichtigungen. Die Leitstelle ist keine echte Einsatzleitstelle. Es gibt keine Zahlungs- oder Spendenabwicklung. Die Konvoi-Seitenansichten sind schematisch, Längen sind Planwerte.

## Teilweise umgesetzt

* **Karten**: Die Offline-Grundkarte bleibt Natural Earth (generalisiert). Für eine straßengenaue lokale Vektorkarte von Schwanewede und Bremen-Nord wäre ein OpenStreetMap-Auszug nötig (z. B. Geofabrik, Overpass). Diese Quellen sind in dieser Umgebung nicht erreichbar; Kacheln massenhaft zu laden ist ausgeschlossen. Ein späterer Auszug muss unter ODbL mit Quellenangabe „© OpenStreetMap-Mitwirkende“ eingebunden werden.
* **CSS-Schichten**: ungenutzte Regeln entfernt, die fünf Dateien aber nicht zusammengeführt. Das wäre ein großer Umbau ohne sichtbaren Nutzen und mit hohem Risiko für Regressionen.
* **main.tsx**: weiterhin 2638 Zeilen. Weitere Auslagerungen (Teilnahme, Garage, Leitstellensteuerung) sind möglich, aber eng mit dem App-Zustand verbunden.

## Nicht umgesetzt

Neue Module (Feature Freeze). Server, echte Konten, echte Ortung, Push-Benachrichtigungen, native Apps.

## Technisch blockiert

* **Firefox und WebKit**: Playwright benötigt eigene Browser-Builds. Im Container ist nur Chromium vorhanden, und das Nachinstallieren der Builds ist hier nicht vorgesehen. Daher keine automatisierten Läufe in Firefox oder Safari/WebKit.
* **Remote-Tags**: `v0.4.0` (Commit `bfa49df0fcc1`) und `v0.5.0` (Commit `4a18a0cd4cf0`) liegen lokal annotiert vor, auf dem Server fehlen sie weiterhin. Frühere Push-Versuche endeten mit HTTP 403. Ein einzelner Kontrollversuch am 15.12.2026 (`git push origin v0.4.0 v0.5.0 v0.6.0`) brach erneut ab; danach keine weiteren Versuche. `v0.6.0` liegt ebenfalls nur lokal, auf dem als main veröffentlichten Commit. Nachholen von einem anderen Rechner: `git push origin v0.4.0 v0.5.0` (und nach Veröffentlichung `v0.6.0`).
* **Live-Prüfung** von `dennodhn.github.io`: Der Host ist aus dieser Umgebung nicht erreichbar. Geprüft ist der identische Build unter `/LichterfahrtHUB/` auf einem lokalen Server.
* **OpenStreetMap-Kacheln** sind blockiert; alle Aufnahmen zeigen die Offline-Grundkarte.

## Veröffentlichung

* `develop/0.6.0` und `main` regulär übertragen (Fast-Forward von `4a18a0c`, keine Umschreibung der Historie).
* Vor dem Push wurde genau der Inhalt des main-Commits (Repository-Wurzel, wie GitHub Pages ihn ausliefert) unter `/LichterfahrtHUB/` mit `signature.js` und `browser.js` geprüft: beide OK.
* Ob GitHub Pages den neuen Stand ausliefert, ließ sich von hier nicht prüfen (siehe oben). Push erfolgreich, Build lokal geprüft, Live-Deployment **nicht verifiziert**.

## Noch manuell zu prüfen

* Live-Seite nach dem Deployment: Fußzeile „Platinum Presentation Edition 0.6.0“, `#studio/0`, `#convoy/0`, `#control/1`, Offline-Neuladen.
* Echte Smartphones (iOS Safari, Android Chrome), Kamera-Check-in, PWA-Installation: nicht durchgeführt, daher nicht als bestanden dokumentiert.
* Firefox und Safari am Desktop.
* Screenreader (VoiceOver, NVDA) im Konvoi-Designer und in der Leitstelle.

## Vorher und nachher

| Ansicht | Bild |
|---|---|
| Konvoi-Designer 1440 px | ![Konvoi](vergleich06/convoy1440.jpg) |
| Leitstelle 1440 px | ![Leitstelle](vergleich06/control1440.jpg) |
| Präsentationsstudio 1440 px | ![Studio](vergleich06/studio1440.jpg) |
| Assistent 1440 px | ![Assistent](vergleich06/create1440.jpg) |
| Startseite 390 px | ![Startseite](vergleich06/home390.jpg) |
| Administration 390 px | ![Administration](vergleich06/admin390.jpg) |
| Live-Ansicht 390 px | ![Live](vergleich06/ride390.jpg) |

## Datenmigration

Vorhandene v3-Daten bleiben erhalten. Neu sind `wizardSteps` (Entwürfe werden von 15 auf 7 Schritte abgebildet) und `recovered`. Für 0.5.0 zurück: Demo-Daten vorher exportieren; ein in 0.6.0 gespeicherter Entwurf steht in 0.5.0 auf einem früheren Schritt.
