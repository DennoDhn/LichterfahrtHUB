# LichterfahrtHUB 0.4.0
## Signature Edition

Der Schwerpunkt liegt auf der öffentlichen Markenwelt, der Vorführung vor Veranstaltungsverantwortlichen und einem durchgängigen Ablauf vom Pass bis zur Leitstelle. Die bestehende Architektur, das Datenmodell `lichterhub-v3` und alle Arbeitsbereiche aus 0.3.0 bleiben erhalten. Lokale Daten aus 0.3.0 werden übernommen.

[Anwendung](https://dennodhn.github.io/LichterfahrtHUB/) · [Präsentationsstudio](https://dennodhn.github.io/LichterfahrtHUB/#studio/0) · [Änderungsprotokoll](../CHANGELOG.md) · [Funktionsmatrix](Matrix.md) · [Vorführleitfaden](Vorfuehrung.md)

## Vorher und nachher

Links 0.3.0, rechts 0.4.0. Playwright-Aufnahmen der Produktionsbuilds in Chromium. Kartenkacheln waren in der Testumgebung nicht erreichbar, deshalb zeigen Karten das lokale Raster.

| 0.3.0 | 0.4.0 |
|---|---|
| ![Startseite 0.3.0](vergleich04/v3-home1440.jpg) | ![Startseite 0.4.0](vergleich04/home1440.jpg) |
| ![Startseite mobil 0.3.0](vergleich04/v3-home390.jpg) | ![Startseite mobil 0.4.0](vergleich04/home390.jpg) |
| ![Pass 0.3.0](vergleich04/v3-pass390.jpg) | ![Pass 0.4.0](vergleich04/pass390.jpg) |
| ![Garage 0.3.0](vergleich04/v3-garage1440.jpg) | ![Garage 0.4.0](vergleich04/garage1440.jpg) |
| ![Leitstelle 0.3.0](vergleich04/v3-control1440.jpg) | ![Leitstelle 0.4.0](vergleich04/control1440.jpg) |
| ![Demo-Menü 0.3.0](vergleich04/v3-studio1440.jpg) | ![Präsentationsstudio 0.4.0](vergleich04/studio1440.jpg) |

## Bestandsaufnahme vor der Überarbeitung

Geprüft wurden Quellcode, Build, alle bestehenden Tests und 99 Aufnahmen (33 Ansichten bei 390, 820 und 1440 px). Lint, Unit-Tests, Build und beide E2E-Läufe waren grün. Gefundene Schwächen:

1. Die Startseite bestand aus drei identischen Kartenrastern. Es gab keinen Rolleneinstieg, keinen Countdown, keine Kennzahlen, und die Deutschlandkarte war ein Polygon mit 19 Punkten.
2. Die Garage zeigte ein einzelnes Fahrzeug als übergroße Karte ohne Historie und mit viel Leerfläche.
3. Der Pass hatte keine Felder für Sammelpunkt und Ansprechpartner. Vor der Freigabe blieb er weitgehend leer.
4. Das Präsentationsstudio war ein überfüllter Dialog ohne Vorführmodi.
5. Simulationsknöpfe lagen direkt unter der Lagekarte in der Leitstelle.
6. Der Countdown zeigte „0 T 20 Std 33 Min bis Start“.
7. `tests/visual.js` ignorierte die Variable `CHROME`.

## Visuelle Durchgänge

1. **Erster Durchgang:** Das Live-Panel überlagerte den Hero-Text. Ursache war eine globale `aside`-Regel des Toasts. In der Bento-Übersicht blieb eine Kachel allein in einer Zeile, und die Countdown-Beschriftungen brachen auf dem Smartphone um. Behoben durch eigene Elemente, gekürzte Beschriftungen und ein geschlossenes Kachelraster.
2. **Zweiter Durchgang:** Das Signet im Pass wurde durch globale `header`-Regeln riesig, und die Feldbezeichnungen brachen am Desktop. Der Pass ist jetzt einspaltig mit QR oben und zweispaltigen Feldern.
3. **Dritter Durchgang:** Breiten 320, 768, 1024, 1440 und 1920 px geprüft. Kein horizontaler Überlauf, das automatisiert für Startseite, Studio, Garage, Pass und Leitstelle.

## Performance

| | 0.3.0 | 0.4.0 |
|---|---|---|
| App-JavaScript (gzip) | 136 KB | 149 KB |
| App-CSS (gzip) | 17,6 KB | 23,8 KB |
| Karte (Leaflet, nachgeladen) | 45,9 KB | 45,9 KB |
| Landesumriss | – | 8,6 KB, im Bundle |

Die Startseite lädt Leaflet nicht mehr. Die neue Deutschlandkarte ist ein Inline-SVG. Das Hero-Bild wird auf Smartphones in der kleineren Fassung `night-mobile.webp` geladen und mit `fetchpriority=high` priorisiert. Animationen nutzen nur `transform`, `opacity` und `width` der Fortschrittsbalken und entfallen bei reduzierter Bewegung.

## Prüfungen

| Prüfung | Ergebnis |
|---|---|
| `npm run lint` | bestanden |
| `npm test` (Vitest, 13 Tests) | bestanden |
| `npm run build` (strikter Typecheck und Vite) | bestanden |
| `npm run e2e` | bestanden |
| `npm run e2e:org` (9 Szenarien) | bestanden |
| `npm run e2e:signature` | bestanden |

Nicht geprüft: Firefox und WebKit (in der Prüfumgebung nicht installiert), physische Geräte, Kamerascan, PWA-Installation, formelles WCAG-Audit, Kartenkacheln von OpenStreetMap (in der Prüfumgebung gesperrt, die Offline-Darstellung wurde geprüft).

## Rückkehr

Der Tag `v0.3.0` sichert den vorherigen Stand `e3abaf0`. Die Rückkehr erfolgt wie in der README beschrieben mit `git restore --source=v0.3.0` in einem separaten Checkout und einem neuen Commit auf `main`.
