# Release 0.5.0 · Professional Operations Edition

Stand 14.12.2026 · Branch `develop/0.5.0` · Basis: 0.4.0 (`bfa49df`)

0.5.0 macht aus den Arbeitsbereichen für Veranstalter, Leitstelle, Helfer und Administration durchgängige Betriebswerkzeuge. Grundlage ist eine reproduzierbare Demo-Zeit, damit Countdowns, Fristen und Zeitstempel in jeder Vorführung gleich aussehen, auch Monate nach der Veröffentlichung.

## Vorher und nachher

| Bereich | 0.4.0 → 0.5.0 |
|---|---|
| Veranstalter-Übersicht mit Handlungsbedarf | ![Portal](vergleich05/portal1440.jpg) |
| Teilnehmerverwaltung mit Detailbereich und Anwesenheit | ![Teilnehmer](vergleich05/registry1440.jpg) |
| Konvoi-Designer | ![Aufstellung](vergleich05/convoy1440.jpg) |
| Tourenplanung mit Werkzeugleiste, Seiteneditor und Offline-Grundkarte | ![Tourenplanung](vergleich05/editor1440.jpg) |
| Helfer & Posten mit Schichtplan | ![Crew](vergleich05/crew1440.jpg) |
| Leitstelle mit Ansichtsmodi und Offline-Grundkarte | ![Leitstelle](vergleich05/control1440.jpg) |
| Plattformadministration als eigener Bereich | ![Administration](vergleich05/admin1440.jpg) |
| Startseite mobil, 390 px | ![Startseite mobil](vergleich05/home390.jpg) |

Alle 280 Aufnahmen (35 Ansichten und 5 Dialoge bei 320, 375, 390, 430, 768, 1024, 1440 und 1920 px) entstehen mit `WIDTHS=320,375,390,430,768,1024,1440,1920 node tests/visual.js after05`.

## Tatsächlich implementiert

* **Demo-Zeitbasis**: Anker 14.12.2026, 17:10 Uhr MEZ. Die Uhr läuft danach in Echtzeit weiter, lässt sich im Studio vorstellen oder zurücksetzen und optional auf die Systemzeit umschalten. Eine Mischung beider Quellen gibt es nicht: Alle Zeitangaben laufen über `nowMs()`.
* **Organizer Command Center**: Handlungsbedarf mit elf Regeln in drei Dringlichkeitsstufen und Direktsprung in den passenden Bereich.
* **Event Creation Studio**: 15 Schritte, automatisches Speichern, Fortsetzen, Pflichtfelder je Schritt, Prüfung von Anmeldeschluss und Termin, Vorschau, Veröffentlichung, Löschen mit Rückfrage.
* **Teilnehmerverwaltung**: Detailbereich, Schnellaktionen, Anwesenheit je Gruppe, Rückfragen bei Sammelaktionen, kompakte mobile Darstellung.
* **Convoy Design Studio**: maßstäbliche Kette, Fahrzeugsymbole, Gruppen- und Fahrzeugabstand, Ziehen und Tastatur, angegebene und geschätzte Längen, Durchfahrtszeit.
* **Route Planning Studio**: Werkzeugleiste, Seiteneditor, Abschnittsstatus, gestrichelte ungeprüfte Linien, Versionsverlauf, GPX- und GeoJSON-Export.
* **Geographic Experience 2.0**: Offline-Grundkarte aus Natural Earth (gemeinfrei), mit regionalem Gewässernetz für Schwanewede und Bremen-Nord. Keine Kachel-Massendownloads, keine erfundenen Geodaten.
* **Leitstelle**: Modi Gesamt, Karte, Fahrzeug, Vorfall, Posten und Vollbild. Die Pannenkette (neun Schritte) und der getrennte Simulator bleiben erhalten.
* **Incident Response**: Detail mit Chronik, Fahrzeug- und Gruppenbezug, protokollierter Zuordnung und Kartensprung.
* **Crew**: Schichtplan, Überschneidungsprüfung, Erkennung unbesetzter Posten, hervorgehobener nächster Status in der Postenansicht.
* **Plattformadministration**: eigener Bereich mit Übersicht, Moderation, Organisationen, Nutzer und Mitgliedschaften, Modulnutzung, Support-Ansicht, Diagnose, Version und Export.
* **Mobile Startseite**: kompakter Hero mit Suche und Hinweis auf die nächste Fahrt im ersten Bildschirm.
* **Präsentationsstudio**: acht neue Szenen, insgesamt 17. Die 3-, 10- und 30-Minuten-Modi und die freie Erkundung bleiben erhalten.

## Vollständig getestet (automatisiert, Chromium 1243 headless)

| Lauf | Ergebnis |
|---|---|
| `npm run lint` | 0 Fehler |
| `npm test` (Vitest) | 17 von 17 Tests bestanden |
| `npm run build` | strikter Typecheck und Build erfolgreich |
| `npm run e2e` (`tests/browser.js`) | E2E OK |
| `npm run e2e:org` (`tests/organization.js`) | „Organisation, Disposition und 17 Szenarien OK“ |
| `npm run e2e:signature` | Startseite, Region, Kurzvorstellung, Pannenkette, Pass, Garage OK |
| `npm run e2e:workflows` | 22 Abläufe, Mobilbreiten 320/375/390 auf acht Arbeitsseiten ohne Überlauf, axe-core WCAG 2.1 A/AA auf elf Ansichten: 0 schwere, 0 leichte Befunde |
| axe-core Farbkontrast (separat) | 0 Verstöße auf elf Ansichten. Von axe als „unvollständig“ markierte Elemente über Bildern wurden nicht manuell nachgemessen. |
| Bildlauf 8 Breiten | 280 Aufnahmen, kein horizontaler Überlauf, keine Seitenfehler |
| Pages-Unterpfad | Build unter `/LichterfahrtHUB/` ausgeliefert, `signature.js`, `browser.js` und `workflows.js` gegen diesen Pfad bestanden |

Die 22 Abläufe in `tests/workflows.js`:

1. Demo-Zeit startet am Ankerpunkt.
2. Demo-Zeit lässt sich verstellen.
3. Handlungsbedarf führt zum Bereich.
4. Ein Entwurf wird angelegt.
5. Der Entwurf übersteht einen Reload.
6. Veröffentlichen erst bei vollständigen Angaben.
7. Löschen nur nach Bestätigung.
8. Detailbereich und Zulassung.
9. Sammelaktion mit Rückfrage.
10. Anwesenheit je Gruppe.
11. Konvoi per Tastatur.
12. Gruppenabstand und Gesamtlänge.
13. Luftlinie gekennzeichnet.
14. Routenversion angelegt.
15. GPX- und GeoJSON-Export.
16. Leitstellenmodi.
17. Vorfall mit Fahrzeug und Chronik.
18. Fahrzeugzuordnung protokolliert.
19. Schichtüberschneidung erkannt.
20. Unbesetzter Posten dringend gemeldet.
21. Administration mit Diagnose und Moderation.
22. Die Studio-Szene veröffentlicht genau einmal.

## Lokal simuliert

* Fahrtverlauf, Positionen von Spitze, Gruppen und Schluss, GPS-Ausfall, Pannenkette, Postenmeldungen, Nachrichten und Lesebestätigungen.
* Profile, Rollen, Mitgliedschaften, Support-Ansicht und Rollenvorschau sind clientseitig und keine Zugriffssicherheit.
* „Verifiziert“ in der Administration ist eine Demo-Markierung.
* Diagnose zeigt ausschließlich Werte dieses Browsers. Es gibt keine Serverüberwachung.
* Spenden: nur externe Information mit gekennzeichneten Musterdaten (`DE00 DEMO`, `.invalid`). Keine Zahlungsabwicklung.

## Teilweise umgesetzt

* **Architektur**: Leitstelle, Administration, Assistent, Schichtplan, Veranstalter-Unterseiten und Studio sind ausgelagert und werden nachgeladen. `main.tsx` ist mit rund 2 700 Zeilen weiterhin die zentrale Steuerung für Navigation, Mutationen und öffentliche Ansichten. Eine vollständige Zerlegung in Dienste wurde ohne zwingenden technischen Grund nicht vorgenommen.
* **CSS**: Neue Komponenten liegen in `ops.css` und nutzen die Tokens. Die älteren Schichten `style.css`, `premium.css` und `edition.css` überlagern sich weiterhin. Sie wurden nicht konsolidiert, um Regressionen zu vermeiden.
* **Offline-Karte**: Natural Earth 1:10 Mio. ist für die Deutschland- und Regionsansicht geeignet, für Straßenebene aber stark generalisiert (Abweichungen von mehreren hundert Metern sind möglich). Straßengenau sind nur die vier vorberechneten OSRM-Korridore.
* **Schichtprüfung**: nur innerhalb einer Veranstaltung, nicht über mehrere Fahrten hinweg.
* **Tastaturbedienung**: Der Konvoi-Designer wird automatisch getestet. Eine vollständige Tastaturprüfung aller Ansichten erfolgte nicht.

## Nicht umgesetzt

* Server, echte Konten, Synchronisation zwischen Geräten und Push-Benachrichtigungen.
* Freies Routing über einen externen Dienst (siehe Architektur, Nutzungsbedingungen).
* Detaillierte Offline-Straßenkarte für ganz Deutschland. Das wäre nur mit großen OSM-Extrakten oder Kachelpaketen machbar und wurde bewusst nicht heruntergeladen.

## Technisch blockiert

* **Remote-Tag `v0.4.0`**: Lokal ist er vorhanden (annotiert, auf dem veröffentlichten Commit `bfa49df`). `git push origin refs/tags/v0.4.0` scheitert in dieser Umgebung mit HTTP 403 am Proxy. Das Anlegen über die GitHub-API wurde nicht ausgeführt. Er kann mit `git push origin v0.4.0` von einem anderen Rechner nachgereicht werden. `v0.5.0` liegt lokal annotiert auf dem Commit, der als main veröffentlicht ist. Der Push beider Tags (`git push origin v0.4.0 v0.5.0`) scheiterte am 14.12.2026 erneut mit HTTP 403. Die Branches `main` und `develop/0.5.0` wurden dagegen regulär (Fast-Forward von `bfa49df`) übertragen.
* **Live-Prüfung** von `dennodhn.github.io`: Der Host ist aus dieser Umgebung nicht erreichbar. Auch den Status des Pages-Builds lässt der Proxy über die GitHub-API nicht abfragen (HTTP 403). Geprüft wurde der identische Build lokal unter `/LichterfahrtHUB/`. Ob GitHub Pages den Stand ausgeliefert hat, ist deshalb noch manuell zu bestätigen.
* **Firefox und WebKit**: In der Umgebung ist nur Chromium installiert. Eine Nachinstallation war nicht vorgesehen. Die Browsermatrix ist deshalb nur für Chromium automatisiert.
* **OSM-Kacheln** (`tile.openstreetmap.org`) sind blockiert. Alle Bilder und Tests zeigen daher die Offline-Grundkarte.

## Noch manuell zu prüfen

* Live-Seite nach dem Deployment im privaten Fenster: Startseite, `#studio/0`, `#portal/0`, `#control/1`, Offline-Reload.
* Physische Smartphones (iOS Safari, Android Chrome), Kamera-Check-in mit BarcodeDetector, tatsächliche PWA-Installation. Nichts davon wurde durchgeführt.
* Firefox und Safari am Desktop.
* Screenreader (NVDA, VoiceOver) für Konvoi-Designer, Assistent und Leitstellenmodi.
* Farbkontrast der von axe als unvollständig markierten Texte über Fotos.

## Leistung

Messung mit `gzip -9` auf den Build-Ausgaben.

| Datei | 0.4.0 | 0.5.0 |
|---|---|---|
| Einstieg JS (`app-*.js`) | 463 111 B / 148 387 B gz | 427 189 B / 138 287 B gz |
| Einstieg CSS | 94 755 B / 23 697 B gz | 114 389 B / 26 993 B gz |
| Leaflet-Chunk (`Map-*.js`) | 155 233 B / 45 489 B gz | 156 886 B / 46 145 B gz |
| Offline-Grundkarte (`basemap-*.js`, nur offline geladen) | – | 148 893 B / 44 408 B gz |
| Nachgeladene Arbeitsbereiche (Roster, OfficePages, Control, Platform, Wizard, Crew, Studio, QR) | im Einstieg | je 3–19 KB, zusammen rund 30 KB gz |

Der Einstieg ist trotz neuer Funktionen um 10 KB gz kleiner, weil Veranstalter-, Leitstellen-, Administrations- und Studio-Code sowie der QR-Generator erst beim Öffnen der jeweiligen Bereiche geladen werden.

## Datenmigration

Bestehende v3-Daten erhalten beim Laden `clock` (Ankerzeit), `drafts` (leer) und je Fahrt `groupGap` (25 m). Der Schlüssel `lichterhub-v3` bleibt unverändert.

## Daten und Lizenzen

* Natural Earth 1:10 Mio. (Flüsse, Seen, Siedlungsflächen, Straßen, Orte) und 1:50 Mio. (Landesgrenze), gemeinfrei, bezogen aus `nvkelso/natural-earth-vector`, auf Deutschland zugeschnitten und vereinfacht (`src/basemap.json`, `src/germany.json`).
* Straßenkorridore: OpenStreetMap-Mitwirkende, ODbL, berechnet mit OSRM (`src/roads.json`, unverändert).
