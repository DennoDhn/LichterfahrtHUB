# Release 0.6.2 · Christmas Signature Edition

Stand 15.12.2026. Branch `develop/0.6.2` auf Basis von 0.6.1 (`b35bd31`). Feature Freeze: kein neues Fachmodul, alle Funktionen von 0.6.1 bleiben erhalten (Veranstaltungen, Organisationen, Teilnehmer, Routen, Konvoi-Designer, Leitstelle, Vorfälle, Posten, Crew, Zuschauer-Radar, Studio, 17 Szenarien, Demo-Zeit, Wiederanlauf, Willkommen, Installation, Versionierung, Updates, Offline). Überarbeitet wurden Marke, Atmosphäre, Bewegung, Lade-, Leer- und Fehlerzustände sowie die Dialoge.

Weitere Dokumente: [Changelog](../CHANGELOG.md) · [Signature-Design](Signature-Design.md) · [Motion-System](Motion-System.md) · [Polish-Matrix mit allen 80 Maßnahmen](Polish-Matrix.md)

## Was sich ändert

| Bereich | 0.6.1 | 0.6.2 |
|---|---|---|
| Rückfragen | 12 Browserdialoge (`confirm`, `alert`, `prompt`) | eigenes Dialogsystem, destruktive Aktionen rot, Fokus auf „Abbrechen“, mobil Bottom Sheet |
| Start | leere Seite bis zum ersten Rendern | Startbild im HTML (Konvoi, Logo, Goldspur), ohne Mindestdauer, nach 10 s „Neu laden“, offline eigener Hinweis |
| Atmosphäre | Hero-Foto mit Verlauf | Lichtdunst, Bokeh, Schnee, nasse Straße, Lichterkette; nur in der Markenwelt |
| Effekte | fest | Stufen Automatisch, Cinematic, Ausgewogen, Leistung, Reduzierte Bewegung; Saison Christmas oder Klassisch |
| Klang, Haptik | – | optional, standardmäßig aus, zentral in „Darstellung“ |
| Fahrtseite | gleicher Kopf in jeder Phase | Stimmung nach Status (vorbereitet, bald, live, unterbrochen, beendet), Abschluss „Danke für dieses Lichtermeer.“ |
| Leerzustände | Text | Illustration, Erklärung, nächster Schritt |
| App-Icon | Traktor auf Blau | neues Icon, maskierbar, Apple-Touch-Icon, SVG-Favicon |
| Navigation | Scrollposition blieb beim Seitenwechsel stehen | neue Seite oben, Zurück stellt die Position wieder her |
| Typografie | Versalien mit Sperrung, Beschriftungen ab 10 px | normale Schreibung, Beschriftungen mindestens 12 px |
| Zahlen | „13.8 km“ | „13,8 km“ (deutsches Dezimalkomma an zehn Stellen für km und Minuten) |

## Ersetzte Browserdialoge

| Ort | Vorher | Jetzt |
|---|---|---|
| Administration: Organisation ausblenden | `confirm` | Dialog, destruktiv |
| Teilnehmer: Sammelaktion | `confirm` | Dialog mit Anzahl, Ablehnen destruktiv |
| Teilnehmer: Gruppenwechsel | `confirm` | Dialog mit Anzahl und Zielgruppe |
| Tourenplanung: Entwurf zurücksetzen | `confirm` | Dialog, destruktiv |
| Tourenplanung: Punkt entfernen | `confirm` | Dialog, destruktiv |
| Assistent: Entwurf löschen | `confirm` | Dialog, destruktiv |
| Assistent: Veröffentlichen | `confirm` | Dialog |
| Garage: Fahrzeug entfernen | `confirm` | Dialog, destruktiv |
| Garage: doppeltes Demo-Kennzeichen | `alert` | Hinweisdialog |
| Teilen ohne Zwischenablage | `prompt` | Dialog mit markiertem Link |
| Demo zurücksetzen | `confirm` | Dialog, destruktiv |
| Szenario starten | `confirm` | Dialog |

`tests/workflows.js` und `tests/signature062.js` brechen ab, sobald ein Browserdialog erscheint. Im Quelltext ruft keine Stelle mehr `window.confirm`, `alert` oder `prompt` auf; verbleibende Treffer einer Textsuche sind die lokale Funktion `confirm()` im Check-in und `prompt()` des Installationsereignisses `beforeinstallprompt`.

## Effektübersicht

| Effekt | Wo | Stufen | Kosten und Schutz |
|---|---|---|---|
| Lichtdunst | Startseite, Fahrt | alle außer Reduziert (dort statisch) | CSS-Verlauf, keine Dauerbewegung |
| Bokeh | Startseite | Cinematic 9, Ausgewogen 4, Leistung statisch | `transform`/`opacity`, pausiert verborgen und außerhalb des Bildes |
| Schnee | Startseite | nur Cinematic, nur Saison Christmas | wie oben |
| Nasse Straße, Reflexion | Startseite | alle | statisch |
| Lichterketten | Hero, Countdown, Banner, Abschluss, Trenner | Glühen nur Cinematic/Ausgewogen | SVG, Halo als Kreis statt Filter |
| Lichtspur am Live-Banner | Fahrt (live) | Cinematic, Ausgewogen | Compositor |
| Live-Puls Konvoispitze | Karte | nicht in Leistung/Reduziert, nie bei Signalverlust | Compositor |
| Pass-Glanz | Pass-Kopf | einmal nach Ausstellung, nie über dem QR-Code | 1,6 s, einmal je Sitzung |
| Intro-Sequenz | Studio, „Intro ansehen“ | Reduziert: Endbild | CSS-Animation im SVG, kein Skript |
| Startbild | vor dem ersten Rendern | ruhend, Goldspur im Compositor | erscheint erst nach 350 ms |
| Klänge | Momente laut Motion-System | nur wenn eingeschaltet | Web Audio, keine Dateien, kein Autoplay |
| Haptik | Pass, Check-in | nur wenn eingeschaltet und unterstützt | `navigator.vibrate` mit Feature-Erkennung |

Operative Bereiche (Portal, Teilnehmer, Routenplanung, Leitstelle, Posten) erhalten keine festliche Bewegung. Bei Vorfällen, Warnungen und Unterbrechungen gibt es keinen Signature-Moment und keinen Klang. Details: [Motion-System](Motion-System.md).

## Tests

### Automatisiert, Chromium headless (alle tatsächlich ausgeführt)

Der Komplettlauf (`final.sh`: Lint, Prettier, Typecheck, Vitest, alle Browser-Suiten lokal und unter `/LichterfahrtHUB/`, Pages, PWA, Bildlauf) wurde auf dem Stand `13718de` und erneut nach der Zahlenformat-Korrektur auf dem Stand `d5ef28e` ausgeführt. Ergebnisse des letzten Laufs:

| Prüfung | Ergebnis |
|---|---|
| `eslint src`, `prettier --check src tests`, strikter Typecheck | ohne Befund |
| `vitest` | 30/30, davon 7 neu in `tests/effects.test.ts` (Stufenauflösung aus Systemvorgabe, Datensparmodus, Kernen, Speicher, Bildrate; kaputte und unbekannte Einstellungen; Saison) |
| `tests/browser.js` | OK, lokal und Unterpfad |
| `tests/organization.js` | 17 Szenarien OK, lokal und Unterpfad |
| `tests/signature.js` | OK, lokal und Unterpfad |
| `tests/workflows.js` | 23 Abläufe, axe-core ohne Befund, Version 0.6.2, kein Browserdialog, lokal und Unterpfad |
| `tests/signature062.js` (neu) | 17 Abläufe OK, lokal und Unterpfad |
| `tests/pages.js` | OK gegen den lokalen Unterpfad |
| `tests/pwa.js` | 16 Abläufe OK, inklusive Meldung „Aktualisiert auf Version …“ nach dem Update mit zwei echten Builds |
| Bildlauf `tests/visual.js` | 8 Breiten (320, 375, 390, 430, 768, 1024, 1440, 1920), 280 Aufnahmen, kein Überlauf, keine Laufzeitfehler |

Abläufe in `tests/signature062.js`:

1. Startbild steht im ausgelieferten HTML, ist für Hilfstechnik verborgen und fängt keine Eingaben ab.
2. Schneller Start: Startbild wird nach dem ersten Rendern entfernt, keine Mindestdauer.
3. Start, der nicht fertig wird: nach 10 s Hinweis und „Neu laden“.
4. Effektstufe wählen, bleibt nach Neuladen.
5. Systemvorgabe reduzierte Bewegung setzt die Stufe, ohne die Wahl zu überschreiben.
6. Kaputte gespeicherte Einstellungen fallen auf Standardwerte zurück.
7. Verborgener Tab setzt die Pause.
8. Dekorative Ebenen fangen keine Klicks ab.
9. Leistung und Saison Klassisch blenden Schnee und Festliches aus.
10. Klang und Haptik sind ab Werk aus.
11. Destruktiver Dialog: Fokus auf „Abbrechen“, Escape bricht ab und ändert nichts, Fokus kehrt zurück, Bestätigen wirkt genau einmal.
12. Mobil: Dialog als Bottom Sheet auch auf gescrollter Seite im Bild.
13. Ereignisphasen und Abschluss mit Werten aus den Fahrtdaten.
14. Leerzustand mit Illustration und nächstem Schritt.
15. Scrollposition: neue Seite oben, Zurück stellt wieder her.
16. „Intro ansehen“ öffnet und schließt die Sequenz.
17. Version 0.6.2 in Fußzeile und Systembereich.

### Nicht durchgeführt

* **Physische Geräte**: kein iPhone, iPad, Android-Gerät, kein Desktop-Safari in dieser Umgebung. Klang und Vibration wurden nur über die Schnittstellen geprüft, nicht gehört oder gespürt.
* **Firefox, WebKit**: keine automatisierten Läufe (nur Chromium im Container).

## Leistung

### Bundles (gzip -9)

| Datei | 0.6.1 | 0.6.2 |
|---|---|---|
| `index.html` (mit Startbild) | 852 B / 422 B | 9 557 B / 3 083 B |
| Einstieg JS | 433 515 B / 140 546 B | 455 580 B / 148 477 B |
| Einstieg CSS | 124 840 B / 29 043 B | 140 151 B / 32 333 B |
| Onboarding (nachgeladen, mit „Darstellung“) | 14 559 B / 5 159 B | 17 335 B / 6 091 B |
| Studio (nachgeladen) | 8 527 B / 3 272 B | 8 936 B / 3 374 B |

Der Zuwachs beim Start beträgt rund 14 KB gzip (Dialogsystem, Effekt-Engine, Atmosphäre, Startbild).

### Lighthouse 12

Lokal, Chromium, Startseite unter `/LichterfahrtHUB/`, gzip-Server, Standarddrosselung. 0.6.1 und 0.6.2 wurden abwechselnd im selben Durchgang gemessen:

| | 0.6.1 | 0.6.2 |
|---|---|---|
| Mobil Performance | 95 / 95 / 95 / 94 | 94 / 95 / 94 / 93 |
| Mobil FCP | 1,9–2,0 s | 2,2 s |
| Mobil LCP | 2,3–2,4 s | 2,4–2,5 s |
| Mobil TBT | 140–190 ms | 110–180 ms |
| Mobil CLS | 0,01 | 0 |
| Desktop Performance | 100 / 100 | 100 / 100 / 100 |
| Desktop LCP / TBT / CLS | 0,5 s / 10–20 ms / 0,015 | 0,6 s / 10 ms / 0,003 |
| Barrierefreiheit / Best Practices | 100 / 100 | 100 / 100 |

Live-Seite nach dem Deployment (gleiche Einstellungen, über den Proxy dieser Umgebung; eine Live-Messung von 0.6.1 im selben Durchgang war nicht mehr möglich):

| | Live 0.6.2 |
|---|---|
| Mobil Performance | 90 / 90 / 90 |
| Mobil FCP / LCP / TBT / CLS | 2,1 s / 2,6–2,7 s / 230–260 ms / 0 |
| Desktop Performance | 100 / 100 |
| Desktop LCP / TBT / CLS | 0,7 s / 10 ms / 0,003 |
| Barrierefreiheit / Best Practices | 100 / 100 |

Bewertung: Desktop erreicht das Ziel (98–100), lokal und live. Lokal liegt LCP mit 2,4–2,5 s gerade innerhalb von 2,5 s, CLS und TBT innerhalb der Ziele. **Das mobile Ziel von mindestens 95 wird nicht zuverlässig erreicht**: Der Median liegt bei 94, einen Punkt unter 0.6.1, im Bereich der Streuung. Ursache ist vor allem die simulierte FCP (+0,2 s) durch das größere render-blockierende CSS und das Startbild im HTML. **Live liegt der mobile Wert bei 90, LCP mit 2,6–2,7 s über dem Ziel von 2,5 s und TBT über 200 ms.** Lighthouse meldet live wie lokal dasselbe LCP-Element (Hero-Bild) und denselben Hauptthread-Aufwand (2,6–2,7 s); die längste Aufgabe war live 310 ms statt 250 ms. Ob der Abstand zur lokalen Messung an der Auslieferung oder an der Messumgebung liegt, ist ohne Vergleichsmessung von 0.6.1 live nicht belegt. Naheliegende nächste Schritte: CSS der Markenwelt (Atmosphäre, Dialoge, Effektstufen) aus dem render-blockierenden Einstiegs-CSS herauslösen und den App-Start in kleinere Aufgaben teilen.

### Was gemessen und verworfen wurde

* **Hero-Preload** im HTML: mobil 88–92, LCP 3,0–3,2 s, weil das Bild mit dem App-JS um Bandbreite konkurriert. Entfernt.
* **Animiertes Startbild**: TBT 200–250 ms, weil der früh sichtbare Inhalt den App-Start in das Messfenster verschob. Jetzt ruhend, erst nach 350 ms sichtbar, statische Stilregeln statt Universalselektoren (TBT 100–160 ms).
* **Atmosphäre beim ersten Rendern**: rund 60–80 ms zusätzliche TBT. Jetzt im Leerlauf nach dem ersten Zeichnen, Halo als zweiter Kreis statt `drop-shadow`.

### Hero-Kontrast

98. Perzentil des Hintergrunds hinter dem Text, Cinematic, mobil 390 px:

| | 0.6.1 | 0.6.2 |
|---|---|---|
| Eyebrow | 7,4:1 | 8,0:1 |
| Überschrift | 7,7:1 | 7,8:1 |
| Einleitung | 6,5:1 | 6,6:1 |

Desktop überall mindestens 11:1. Die Einleitung bleibt knapp unter dem Richtwert von etwa 7:1 aus dem Auftrag, aber über WCAG AA (4,5:1) und AAA für großen Text.

## Ansichten

Vorher-Nachher aus dem Bildlauf, links 0.6.1, rechts 0.6.2:

| Startseite 390 px | Pass 390 px | Fahrt 390 px |
|---|---|---|
| ![Startseite](vergleich062/home-390.jpg) | ![Pass](vergleich062/pass-390.jpg) | ![Fahrt](vergleich062/ride-390.jpg) |

| Veranstaltungen 390 px | Garage 390 px | Einstellungen 390 px |
|---|---|---|
| ![Veranstaltungen](vergleich062/events-390.jpg) | ![Garage](vergleich062/garage-390.jpg) | ![Einstellungen](vergleich062/settings-390.jpg) |

Desktop 1440 px: [Startseite](vergleich062/home-1440.jpg) · [Live-Karte](vergleich062/live-1440.jpg) · [Leitstelle](vergleich062/control-1440.jpg) · [Konvoi](vergleich062/convoy-1440.jpg) · [Studio](vergleich062/studio-1440.jpg)

Neue Zustände in 0.6.2:

| Startbild | Live-Fahrt | Abschluss | Darstellung | Intro |
|---|---|---|---|---|
| ![Startbild](vergleich062/startbild-390.jpg) | ![Live](vergleich062/fahrt-live-390.jpg) | ![Abschluss](vergleich062/finale-390.jpg) | ![Darstellung](vergleich062/darstellung-390.jpg) | ![Intro](vergleich062/intro.jpg) |

## Bewusst reduziert

* Parallax: scrollgebundene Bewegung über dem LCP-Bild kostet Renderzeit; Tiefe entsteht aus Ebenen.
* Fahrzeugbewegung auf der Karte ohne Interpolation, damit keine Genauigkeit vorgetäuscht wird.
* Ankunftsprognosen ohne Zahlenanimation.
* Kein Annäherungston für Zuschauer: könnte als Warnsignal missverstanden werden.
* Bedien-Icons bleiben Lucide; eigene Zeichnungen nur für Marke, Fahrzeuge und Leerzustände.
* Startbild ruhend (siehe Leistung).

## Bekannte Einschränkungen

* Mobiler Lighthouse-Wert lokal im Median 94, live 90; Ziel 95 nicht erreicht. LCP live 2,6–2,7 s, TBT live 230–260 ms (siehe Leistung).
* Automatische Effektstufe stützt sich auf `hardwareConcurrency`, `deviceMemory` (nur Chromium) und eine einmalige Bildratenmessung. Safari meldet keinen Gerätespeicher; dort entscheiden Kerne und Bildrate.
* Klänge entstehen per Web Audio. Auf iPhones mit eingeschaltetem Stummschalter können sie stumm bleiben; nicht auf einem Gerät geprüft.
* Haptik nur, wo `navigator.vibrate` existiert (nicht in Safari auf iOS). Der Schalter ist dort deaktiviert und erklärt das.
* Das Startbild erscheint erst, wenn das render-blockierende CSS geladen ist. Bei sehr langsamer Verbindung bleibt bis dahin der dunkle Hintergrund aus dem HTML sichtbar.
* Nur Chromium automatisiert geprüft, keine physischen Geräte.

## Veröffentlichung

| Schritt | Stand |
|---|---|
| Entwicklung | `develop/0.6.2`, Commits `06fc21e` bis `18f1c34` |
| Abnahme | Komplettlauf auf `d5ef28e` (Code identisch mit `18f1c34`, danach nur Dokumentation) grün |
| Veröffentlichungscommit | `7929004`: Build `0.6.2-18f1c34-202612150803` in der Repository-Wurzel, 17 veraltete gehashte Dateien der 0.6.1 und sechs versehentlich mitcommittete Arbeitsaufnahmen (`ph-*.png`, aus `14231eb`) entfernt |
| Lokal geprüft | Inhalt von `7929004` per `git archive` unter `/LichterfahrtHUB/` ausgeliefert: `signature062.js`, `browser.js`, `signature.js`, `workflows.js`, `pages.js` OK. Alle 44 Einträge der Precache-Liste existieren. |
| Push | `develop/0.6.2` und `main` per Fast-Forward `b35bd31` → `7929004`, erfolgreich. Keine Umschreibung der Historie. |
| Live-Deployment | **Verifiziert.** Für diese Prüfung wurde die Umgebung um den Host `dennodhn.github.io` erweitert (mit Zustimmung). `https://dennodhn.github.io/LichterfahrtHUB/version.json` liefert `0.6.2-18f1c34-202612150803`; alle gehashten Dateien antworten mit 200; `signature062.js` (17 Abläufe), `browser.js`, `signature.js` und `pages.js` liefen gegen die Live-Adresse OK. Kartenkacheln von `tile.openstreetmap.org` bleiben aus dieser Umgebung gesperrt; die Tests nutzen die Offline-Grundkarte. |
| Tag | `v0.6.2` annotiert lokal auf `7929004`. Ein einzelner Push-Versuch brach mit „the remote end hung up unexpectedly“ ab, wie bei `v0.4.0` bis `v0.6.1`. Keine weiteren Versuche. Nachholen von einem anderen Rechner: `git push origin v0.4.0 v0.5.0 v0.6.0 v0.6.1 v0.6.2`. |

## Noch manuell zu prüfen

* iPhone (Safari) und Android (Chrome): Startbild bei langsamer Verbindung, Bottom-Sheet-Dialoge, Klang nach Einschalten, Haptik auf Android, Effektstufe „Automatisch“ auf einem älteren Gerät.
* Installierte App: Update von 0.6.1 auf 0.6.2 mit der Meldung „Aktualisiert auf Version 0.6.2“.
* Safari und Firefox am Desktop: Dialoge, Lichterketten, Intro.
