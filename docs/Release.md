# Presentation Edition 0.2.0

Die Aufnahmen zeigen links die veröffentlichte Version 0.1.0 und rechts den geprüften Produktionsbuild von 0.2.0. Playwright hat die Seiten mit frischen Chromium-Profilen unter dem Projektpfad geöffnet. Die Fotos sind generierte Symbolbilder. Alle Veranstaltungsangaben sind fiktiv.

## Startseite

![Smartphone vor und nach dem Update](vergleich/home390.jpg)

Das neue Signet ist als Vektor und als PWA-Icon verfügbar. Das Startbild hat einen mobilen Zuschnitt. Die Live-Fahrten lassen sich horizontal durchblättern. Die reduzierten Bewegungen des Betriebssystems werden berücksichtigt.

![Desktopvergleich](vergleich/home1440.jpg)

## Veranstaltungen und Teilnahme

![Entdecken](vergleich/events390.jpg)
![Anmeldung](vergleich/join390.jpg)
![Ausweis](vergleich/pass390.jpg)

Der Filterbereich ist auf dem Smartphone zunächst geschlossen. Der Kalender zeigt dort eine ergänzende Tagesliste. Fahrzeugauswahl, Begleitpersonen, Anhänger und Startnummer bleiben der jeweiligen Anmeldung zugeordnet. Ein weiteres Fahrzeug erhält einen eigenen Ausweis. Die Freigabe und der Check-in wirken nur auf den gewählten Eintrag. Neue Beispieldaten enthalten bei laufenden und vergangenen Veranstaltungen fiktive Teams.

## Organisation und Einsatz

![Veranstalter auf dem Tablet](vergleich/portal820.jpg)
![Tourenplanung](vergleich/editor1440.jpg)
![Live-Ansicht für Zuschauer](vergleich/ride390.jpg)
![Leitstelle](vergleich/control1440.jpg)

Die Arbeitsnavigation verbindet Portal, Routenplanung, Leitstelle und Posten. Die öffentliche Live-Ansicht priorisiert Karte und Prognose. Die Fallbearbeitung bleibt intern. Statusänderungen am Posten erscheinen bei aktivierten Meldungen im Teamkanal. Die Wartezeit verschiebt auch nach Wiederanfahrt die erwartete Uhrzeit.

Vier Musterstrecken nutzen Straßenverläufe. Dieselben Koordinaten bestimmen Fahrtzeiten, Export und Markerbewegung. Ein Klick auf eine Konvoigruppe fokussiert deren Position. Beim Bearbeiten einer Verbindung schaltet nur der betroffene Abschnitt auf Luftlinie um. Start und Ziel bleiben beim Einfügen eines Zwischenpunkts erhalten. Der zuletzt veröffentlichte Stand kann als Entwurf zurückgeholt werden.

## Prüfung und Grenzen

19 Ansichten pro Größe bei 390, 820 und 1440 Pixeln. In der ersten Runde fielen enge Kennzahlen, überlappende Marker und unübersichtliche Filter auf. Die zweite Runde führte zur Korrektur langer Kartenbeschriftungen und zur Nachprüfung der Karten. Zusätzliche Breiten von 320 bis 1920 Pixeln sind Teil des E2E-Laufs. Die Aufnahmen sind Stichproben des sichtbaren Bereichs. Sie ersetzen keine Prüfung mit realen Geräten.

Das Manifest bleibt am Projektstamm. Der lokale Cache umfasst das Anwendungsprogramm und die Weggeometrie. Online-Karten werden beim Ausfall durch die lokale Ansicht ersetzt. Bereits bearbeitete Strecken sollen beim Umstieg bestehen bleiben. Ein unveränderter alter Musterverlauf wird durch die passende neue Route ersetzt. Die Präsentation setzt nach Bestätigung das gesamte Demo-Profil zurück.

[Offene Punkte und Funktionsmatrix](Matrix.md) · [Vorführung](Vorfuehrung.md)
