# LichterfahrtHUB 0.3.0
## Professional Experience & Organization Edition

Der Schwerpunkt liegt auf dem Weg von der Anmeldung zur Aufstellung und zur Einsatzkoordination. Die öffentliche Oberfläche behält Nachtbilder, Manrope, das goldene Signet und die dunklen Karten von 0.2.0. Das Veranstalterportal, die Leitstelle und der Einsatz eines einzelnen Postens erhalten eigene Arbeitsbereiche.

**Vor einer Vorführung** auf einem bereits verwendeten Gerät zuerst den bestehenden Stand exportieren. Version 0.3.0 übernimmt den lokalen Bestand von 0.2.0. Die 48 Musteranmeldungen des Piloten erscheinen in einem frischen Profil oder nach dem bestätigten Neustart unter Demo. Ein Neustart ersetzt die aktuellen lokalen Daten.

[Anwendung](https://dennodhn.github.io/LichterfahrtHUB/) · [Vorführleitfaden](Vorfuehrung.md) · [Architektur](Architektur.md) · [Funktionsmatrix und Grenzen](Matrix.md) · [Änderungen in 0.2.0](Release-0.2.md)

## Organisation und Aufstellung

| 0.2.0 | 0.3.0 |
|---|---|
| ![Früheres Portal](vergleich03/v2-portal1440.jpg) | ![Arbeitsnavigation und Kennzahlen](vergleich03/portal1440.jpg) |
| ![Portal auf dem Smartphone](vergleich03/v2-portal390.jpg) | ![Neue mobile Arbeitsnavigation](vergleich03/portal390.jpg) |
| ![Bisherige Tourenplanung](vergleich03/v2-editor820.jpg) | ![Tourenverwaltung auf dem Tablet](vergleich03/editor820.jpg) |

Der Veranstaltungswechsel ist auf die ausgewählte Organisation begrenzt. Die Organisation wird unabhängig von der Region gespeichert. Der Kalender und der Organisationskanal können mehrere Veranstaltungen verbinden. Der Vorbereitungsstand prüft interne Route, Postenverfügbarkeit, Unterlagen, Veröffentlichung, Aufgaben und Anmeldeprüfung.

| Neue Teilnehmerverwaltung | Neue Aufstellung |
|---|---|
| ![Liste und Sammelaktionen](vergleich03/registry1440.jpg) | ![Kolonne und Gruppen](vergleich03/convoy1440.jpg) |

Ein Team kann Anträge filtern, gesammelt bearbeiten und die Aufstellung ändern. Bei der Übernahme in die Leitstelle bleiben Fahrer, Fahrzeug, Gruppe und Startnummer nachvollziehbar. Die neue Tourenverwaltung ergänzt Varianten, Importe, Export, interne Freigaben und Versionen.

## Teilnahme und Einsatz

| 0.2.0 | 0.3.0 |
|---|---|
| ![Alter Teilnehmerpass](vergleich03/v2-pass390.jpg) | ![Startnummer und QR](vergleich03/pass390.jpg) |
| ![Alte Profilansicht](vergleich03/v2-profile390.jpg) | ![Persönlicher Bereich](vergleich03/profile390.jpg) |
| ![Frühere Postenansicht](vergleich03/v2-post390.jpg) | ![Einzelner Einsatz mit Schicht und Status](vergleich03/post390.jpg) |
| ![Frühere Live-Ansicht](vergleich03/v2-ride390.jpg) | ![Zuschauer-Radar und Streckenpunkt](vergleich03/ride390.jpg) |
| ![Frühere Leitstelle](vergleich03/v2-control1440.jpg) | ![Einsatzkonsole mit Karte und Status je Posten](vergleich03/control1440.jpg) |

Bei der Fahrt laufen Zeit, Halte, Abstand, Gruppentempo und Positionsfortschritt zusammen. Die Leitstelle kann eine Störung erfassen und dem Team zuweisen. Die interne Dokumentation und der öffentliche Text sind getrennt. Bei unterbrochenem Signal setzt die Zuschaueransicht die Prognose aus. Im Präsentationsstudio stehen zusätzlich zur 20-Schritte-Führung sieben einzelne Themen zur Wahl.

| Studio | Mobile Leitstelle |
|---|---|
| ![Szenarien](vergleich03/demo820.jpg) | ![Leitstelle Smartphone](vergleich03/control390.jpg) |

## Visuelle Abnahme

Die Vergleiche verwenden Playwright-Aufnahmen der Produktionsbuilds unter dem Unterpfad /LichterfahrtHUB/. Ein Klick auf eine Aufnahme öffnet das Original. Tageszeit, Simulationsfortschritt und geladene Kartenkacheln können zwischen den Bildern variieren. Die Fotos sind generierte Symbolbilder.

1. Der erste Durchgang zeigte in der mobilen Veranstalteransicht eine teilweise verdeckte aktive Navigation und zu viel Höhe vor der Karte. Die Arbeitsnavigation scrollt nun zum aktiven Bereich. Veranstalter erhalten am unteren Bildschirmrand ihre wichtigsten Ziele. Der Ausweis hebt die Startnummer hervor, und das Radar stellt Position und Zeit nebeneinander.
2. Beim zweiten Durchgang fielen der Umbruch der Gruppenleiste auf dem Tablet und die fehlende Gesamtansicht der Kolonne auf. Die Leitstelle nutzt jetzt fünf kompakte Spalten und zeigt die einzelnen Posten direkt neben der Karte. In der Aufstellung springt die grafische Gruppenübersicht zum jeweiligen Abschnitt.
3. Der erweiterte Bildlauf erfasst 28 Seiten und fünf Dialoge je Größe bei 390, 820 und 1440 Pixeln. Weitere Breiten von 320 bis 1920 Pixeln gehören zum Browserlauf. Die Tests laufen in Chromium mit simulierten Viewports. Physische Geräte, Kamerascan, PWA-Installation und eine formelle WCAG-Prüfung stehen aus.

## Freigabe und Rückkehr

Der Entwicklungsbranch heißt develop/0.3.0. Der Git-Tag v0.2.0 sichert cda5f9c. Der Build wird für GitHub Pages im Hauptverzeichnis auf main veröffentlicht. Der Prüfung nach dem Deployment dient `node tests/pages.js` im Verzeichnis des passenden Builds mit nicht gesetzter URL-Umgebungsvariable. Sie vergleicht den ausgelieferten Skriptnamen mit dem lokalen Build, prüft das Manifest, die Service-Worker-Steuerung, Suche, Teilnehmer, Leitstelle und einen Offline-Reload.

Für die Rückkehr zum vorherigen Programmstand die [Anleitung in der README](../README.md#visuelle-tests-und-rückkehr-zu-020) verwenden. Der frühere v2-Speicher bleibt getrennt. Eine Rückübertragung von v3-Änderungen nach v2 ist nicht vorgesehen.
