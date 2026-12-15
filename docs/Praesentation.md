# LichterfahrtHUB · Präsentationspaket

Für Gespräche mit Veranstaltungsverantwortlichen. Stand: 0.6.0 Platinum Presentation Edition.

> **Wichtig für jedes Gespräch:** LichterfahrtHUB ist heute ein funktionsfähiger Prototyp. Alle Daten sind fiktiv. Positionen sind simuliert, Rechte werden nur im Browser nachgestellt, und es gibt keinen Server. Die Demo zeigt, wie die Abläufe aussehen können. Für echte Teilnehmerdaten, Live-Einsätze oder behördliche Routenplanung ist sie nicht freigegeben.

## 1 · Produktvision

Eine gemeinsame Plattform für Lichterfahrten in ganz Deutschland. Sie bündelt Zuschauerinformation, Fahrzeuganmeldung, Organisation und den Ablauf am Fahrtabend.

* Zuschauer finden Termine, Strecke und eine verständliche Ankunftszeit.
* Teilnehmende pflegen ihr Fahrzeug einmal und melden es für mehrere Fahrten an.
* Veranstalter planen mit denselben Werkzeugen statt mit Listen, Messenger-Gruppen und Ausdrucken.

## 2 · Deutschlandweites Konzept

* Jede Organisation bleibt eigenständig: eigene Veranstaltungen, Mitglieder, Rollen und Entscheidungen.
* Die Plattform verbindet nur, was öffentlich sein soll: Termine, Strecke, Live-Status, Hinweise.
* Die Demo enthält 16 fiktive Fahrten in 16 Bundesländern und 6 fiktive Organisationen. Das sind Musterdaten, keine Partner.

## 3 · Zielgruppen

| Gruppe | Nutzen in der Demo |
|---|---|
| Familien und Zuschauer | Karte, Termine, Live-Verfolgung, Ankunftszeitfenster, Zuschauerbereiche |
| Fahrzeughalter | Garage, Anmeldung, Teilnehmerausweis mit QR-Code, Check-in |
| Veranstalter | Assistent, Teilnehmerverwaltung, Konvoi-Designer, Tourenplanung, Handlungsbedarf |
| Helfer und Streckenposten | Schichtplan, große Statustasten, Problemmeldung |
| Einsatzleitung | Leitstelle mit Karte, Vorfällen, Posten und Funk-Ticker |
| Plattformbetrieb | Moderation, Organisationen, Module, Diagnose (getrennt vom Veranstalterportal) |

## 4 · Organisatorischer Nutzen (in der Demo gezeigt)

* **Anmeldungen an einem Ort:** Status, Warteliste, Sammelaktionen mit Rückfrage, Anwesenheit je Gruppe.
* **Konvoi mit nachvollziehbarer Länge:** Fahrzeuglängen, Anhänger und Abstände ergeben die Gesamtlänge und die Durchfahrtsdauer an einem Punkt. Fehlende Angaben werden als geschätzt markiert.
* **Route mit Prüfstatus:** Straßengenaue Abschnitte, Importe und Luftlinien sind sichtbar unterschieden. Ungeprüftes wird nie als Straßenführung ausgegeben.
* **Einsatzplanung:** Doppelbelegungen und unbesetzte Posten werden erkannt und erscheinen als Handlungsbedarf.
* **Am Fahrtabend:** Eine Panne wird gemeldet, von der Leitstelle übernommen, die Prognose verschiebt sich, Zuschauer sehen den Hinweis. Jede Stufe ändert denselben Datenbestand.

Es gibt keine Angaben zu eingesparter Zeit oder Kosten. Solche Zahlen müsste ein Pilotbetrieb erst erheben.

## 5 · Funktionsübersicht

Öffentlich: Startseite, Suche und Filter, Karte, Kalender, Veranstaltungsseite, Live-Ansicht mit Zuschauer-Radar, Nachrichten.
Teilnahme: Garage, Anmeldung, Teilnehmerausweis, Check-in, Meine Anmeldungen.
Organisation: Handlungsbedarf, Assistent in sieben Schritten mit Entwürfen, Teilnehmerverwaltung, Konvoi-Designer, Tourenplanung mit Versionen und GPX/GeoJSON, Schichtplan, Kalender, Aufgaben, Dokumente, Material, Unterstützer, externe Spendeninformation.
Einsatz: Leitstelle mit sechs Ansichten, Vorfälle mit Bearbeitungsstand und Chronik, Streckenposten.
Plattform: Administration, Moderation, Module, Diagnose.

## 6 · Präsentationsablauf

1. Präsentationsstudio öffnen (`#studio/0`). Das Intro läuft beim Öffnen einmal ab (Lichterkonvoi, Logo, Claim); „Intro erneut abspielen“ startet es noch einmal. Dazu die Produktgeschichte vorlesen: „Eine Region. Ein gemeinsames Ziel. Hunderte Lichter. Eine Plattform, die alles verbindet.“ Danach den Abschnitt „Eine Lichterfahrt in 13 Kapiteln“ kurz zeigen.
2. **Standardvorstellung** starten (≈ 10 Min., 20 Schritte). Die Führung wechselt Rollen und Ansichten selbst.
3. Bei Fragen „Pause“ drücken. Nach einem versehentlichen Neuladen läuft die Führung an derselben Stelle weiter; nichts wird doppelt ausgeführt.
4. Vertiefung nach Interesse: Szenarien „Konvoi-Designer“, „Routenplanung mit Prüfstatus“, „Einsatzplanung“, „Leitstellenansichten“.
5. Zum Abschluss eine beendete Fahrt öffnen (z. B. `#ride/14`): „Danke für dieses Lichtermeer.“ mit Teilnehmern, Strecke, Stationen und Posten aus den Fahrtdaten.
6. Zum Schluss die Abgrenzung (Abschnitt 8) ausdrücklich ansprechen.

**Darstellung vor der Präsentation prüfen** (Profil → App und System → Darstellung): Auf älteren Beamer-PCs „Ausgewogen“ oder „Leistung“ wählen. Klänge sind aus und sollten nur bei passender Raumtechnik eingeschaltet werden. Für einen sachlichen Termin außerhalb der Weihnachtszeit die Saison „Klassisches Midnight Gold“ wählen.

Kurzvorstellung (≈ 3 Min.) für den Einstieg, Ausführliche Vorführung (≈ 30 Min.) für Workshops. Vorbereitung siehe [Vorführung](Vorfuehrung.md).

## 7 · Technische Grundlagen

* Web-App (React, TypeScript), installierbar als PWA, offline nutzbar nach dem ersten Laden.
* Alle Daten im Browser (localStorage), Versionierung und Migration der gespeicherten Daten.
* Karten: Leaflet; online OpenStreetMap-Kacheln, offline eine eigene Grundkarte aus Natural Earth. Straßengenaue Routenabschnitte stammen aus vorberechneten OSRM-Verläufen auf OSM-Basis (ODbL).
* Automatisierte Tests: Unit-Tests, sieben Browser-Testläufe (darunter PWA-Aktualisierung mit zwei Builds und die 0.6.2-Darstellung), Barrierefreiheit mit axe-core.
* Effekte passen sich dem Gerät an (fünf Stufen, Systemvorgabe „Bewegung reduzieren“ gilt immer); eigene Dialoge statt Browserdialoge.

## 8 · Abgrenzung: Demo und späteres Produktivsystem

| Thema | Heute (Demo) | Für den Echtbetrieb nötig |
|---|---|---|
| Daten | Fiktiv, nur im Browser | Server mit Datenbank, Sicherung, Löschkonzept |
| Anmeldung und Rechte | Rollenwechsel im Demo-Menü | Echte Konten, serverseitige Rechteprüfung |
| Ortung | Simulierte Positionen | GPS-Geräte oder App mit Einwilligung |
| Nachrichten | Lokal, keine Push-Benachrichtigungen | Benachrichtigungsdienst |
| Route | Vorberechnete Beispielverläufe | Prüfung durch Veranstalter und Behörden |
| Spenden | Nur externe Information | Unverändert: keine Zahlungsabwicklung durch die Plattform |
| Leitstelle | Vorführung | Kein Ersatz für Polizei, Rettungsdienst oder behördliche Einsatzleitung |

## 9 · Perspektive native Apps

Die PWA deckt die Abläufe heute ab. Native Apps (iOS, Android) würden zuverlässigere Hintergrundortung, Push-Benachrichtigungen und Kamera-Check-in bringen. Eine Veröffentlichung in App-Stores gibt es bisher nicht.

## 10 · Perspektive echtes GPS-Tracking

Nötig wären: Ortung nur für die Fahrzeuge an Spitze, Gruppen und Schluss; Einwilligung und Abschaltung nach Fahrtende; Umgang mit Funklöchern (die Demo zeigt bereits „Signal unterbrochen“ und setzt die Prognose aus); Datensparsamkeit (keine Bewegungsprofile nach der Fahrt).

## 11 · Spätere Backend-Anbindung

Das Datenmodell ist bereits nach Organisationen, Veranstaltungen, Anmeldungen, Gruppen, Posten und Vorfällen gegliedert. Ein Server würde diese Struktur übernehmen. Lokale Offline-Nutzung bliebe für Helfer an der Strecke wichtig.

## 12 · Datenschutz und Sicherheit

* Nur nötige Daten erheben, öffentliche Kontakte als Rolle oder Funktionsadresse.
* Klare Trennung zwischen öffentlichen Informationen und internen Daten der Organisation.
* Für den Echtbetrieb: Auftragsverarbeitung, Löschfristen, Rechte- und Protokollkonzept, Hosting in der EU. Das ist alles noch zu erarbeiten.

## 13 · Möglicher regionaler Pilotbetrieb

Vorschlag für den Einstieg, keine Zusage:

1. Eine Region (zum Beispiel Schwanewede/Bremen-Nord) mit einem Veranstalter.
2. Zunächst nur öffentliche Information und Anmeldung, ohne Live-Ortung.
3. Auswertung mit dem Veranstalter: Aufwand, Verständlichkeit, offene Punkte.
4. Danach entscheiden, ob Ortung und Leitstelle erprobt werden.

## Gesprächsleitfaden (≈ 20 Minuten)

| Minute | Inhalt | Satz zum Einstieg |
|---|---|---|
| 0–3 | Ausgangslage erfragen | „Wie läuft bei Ihnen heute die Anmeldung und die Abstimmung am Fahrtabend?“ |
| 3–5 | Idee | „Eine Plattform, auf der Zuschauer, Teilnehmende und Veranstalter dieselben Informationen sehen.“ |
| 5–15 | Standardvorstellung | Führung laufen lassen, an den Stellen Anmeldung, Konvoi, Panne und Zuschauer kurz anhalten. |
| 15–18 | Abgrenzung | „Was Sie sehen, ist eine Simulation. Für den Echtbetrieb fehlen Server, Konten und Ortung.“ |
| 18–20 | Nächster Schritt | „Wäre ein kleiner Pilot mit öffentlicher Information und Anmeldung für Ihre Fahrt denkbar?“ |

**Häufige Fragen**

* *Ist das schon im Einsatz?* Nein. Es ist ein Prototyp mit fiktiven Daten.
* *Woher kommen die Positionen?* Aus einer Simulation. Echte Ortung wäre ein eigener Schritt.
* *Wickelt die Plattform Spenden ab?* Nein. Sie zeigt nur Informationen zu externen Spendenwegen.
* *Ersetzt die Leitstelle Polizei oder Rettungsdienst?* Nein. Sie dient nur der internen Abstimmung des Veranstalters.
* *Gibt es Nutzerzahlen oder Partner?* Nein. Alle Organisationen und Personen in der Demo sind erfunden.
