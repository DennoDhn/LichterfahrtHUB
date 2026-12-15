# Polish-Matrix 0.6.2 · Christmas Signature Edition

Stand 15.12.2026, Branch `develop/0.6.2`. Jede der 80 Maßnahmen aus dem Auftrag ist einem Status zugeordnet. Die Spalte „Nachweis“ nennt Datei, Test oder Messung. Die Zahl umgesetzter Effekte ist kein Qualitätsmerkmal: Was Bedienung, Lesbarkeit oder Ladezeit verschlechtert hat, wurde reduziert und begründet.

Status: **Implementiert** (neu in 0.6.2) · **Verbessert** (vorhanden, in 0.6.2 überarbeitet) · **Vorhanden, geprüft** (unverändert übernommen, in 0.6.2 geprüft) · **Bewusst reduziert** · **Nicht sinnvoll** · **Technisch blockiert**

Übersicht: 46 implementiert · 17 verbessert · 12 vorhanden und geprüft · 5 bewusst reduziert · 0 nicht sinnvoll · 0 technisch blockiert (Summe 80).

## Markenidentität

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 1 | Signature-Logo-System | Verbessert | Bildmarke (Traktor, Lichtsterne, Straße) unverändert für die Wiedererkennung. Neu: Intro-Wortmarke mit „DEUTSCHLAND“ und Claim (`src/intro.svg`), SVG-Favicon, App-Icon-Familie (`brand/`). Kein separates Monogramm, weil die Bildmarke schon bei 16 px trägt. |
| 2 | Hochwertiges App-Icon | Implementiert | `brand/icon.svg` → `public/192.png`, `512.png`, `apple-touch-icon.png` (180 px), `maskable-512.png` (Schutzzone 80 %). Tiefer Midnight-Verlauf, Goldverlauf, Lichterkette auf dem Kabinendach, ein Rubinpunkt. Manifest um `maskable` und SVG ergänzt. |
| 3 | Midnight Gold und Christmas Ruby | Implementiert | Tokens `--mg-champagne-light`, `--xm-ruby`, `--xm-burgundy`, `--xm-festive`, `--xm-ivory` (`src/signature.css`). Rubin nur dekorativ, getrennt vom funktionalen Warnrot; Grün nur für Status. |
| 4 | Individuelle Fahrzeugillustrationen | Verbessert | Neue Intro-Konvoi-Zeichnung (Pkw, Lkw mit Stern, Anhänger, Traktor mit Scheinwerferkegel). Glyphen und Seitenansichten aus 0.4.0/0.6.0 geprüft und beibehalten. |
| 5 | Eigene grafische Markenelemente | Implementiert | Lichterkette (`src/Atmosphere.tsx`), fünf Leerzustands-Illustrationen (`src/Signature.tsx`: Konvoi, Stern, Karte, Glocke, Haken), Intro-Grafik. |
| 6 | Thematische Icon-Familie | Bewusst reduziert | Bedienelemente nutzen weiter Lucide: bekannte Formen sind schneller erfassbar. Eigene Zeichnungen nur für Marke, Fahrzeuge, Leerzustände. |
| 7 | Typografie und Zahlenoptik | Verbessert | 20 Regeln ohne Versalien und Sperrung, kleine Beschriftungen auf mindestens 12 px angehoben, tabellarische Ziffern in Countdown, Abschluss und Lautstärke. |
| 8 | Saisonale Bildsprache | Vorhanden, geprüft | Nachtaufnahmen geschmückter Fahrzeuge bleiben. Keine neuen Fotos, kein Clipart. |

## Atmosphäre und Effekte

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 9 | Cinematic Hero-Komposition | Verbessert | Atmosphäre-Ebene zwischen Bild und Text, im Leerlauf nach dem ersten Zeichnen eingeblendet (`HeroAtmosphere`). Kontrast mobil gemessen (siehe Release-Bericht). |
| 10 | Goldene Bokeh-Partikel | Implementiert | 9 weiche Lichtpunkte (Cinematic), 4 (Ausgewogen), keine (Leistung, reduziert). Nur `transform`/`opacity`. |
| 11 | Schneepartikel im Hero | Implementiert | Nur Stufe Cinematic, eine Hintergrundebene mit Punkten, verschoben per `transform`; mobil auf den Bildbereich maskiert. |
| 12 | Lichtdunst | Implementiert | Statische Verläufe (`.atmo-haze`). |
| 13 | Parallax-Tiefe | Bewusst reduziert | Nicht umgesetzt. Scrollgebundene Bewegung auf dem LCP-Bild kostet Renderzeit, und mobil liegt der Text unter dem Bild. Die Tiefe entsteht aus Ebenen ohne Scrollkopplung. |
| 14 | Goldene Lichtspuren | Implementiert | Lichtspur im Live-Banner, Goldspur im Startbild, Spur im Intro. |
| 15 | Warme Reflexionen | Implementiert | Nasse Straße am Hero-Rand (statisch), Spiegelung des Konvois im Intro. |
| 16 | Wandernde Lichtakzente | Implementiert | Bokeh-Drift über 24 s, `alternate`, kein Blinken. |
| 17 | Rote Lichtdetails | Implementiert | Rubin-Glühbirnen, Rubin-Bokeh, Rubinschein in Abschluss und Studio. |
| 18 | Saisonale Hintergründe | Implementiert | Abschluss, Studio, Countdown; Saison „Klassisches Midnight Gold“ blendet alle Weihnachtsdetails aus (Test 9 in `signature062.js`). |

## Laden und Start

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 19 | Signature-Loader | Implementiert | Startbild direkt im HTML (`app.html`, Vite-Plugin `launch`), `Loader` (Spur, Mini-Konvoi) für nachgeladene Bereiche, nach 12 s Fehlerzustand. |
| 20 | Beleuchteter Konvoi als Intro | Implementiert | Volle Sequenz in „Intro ansehen“ (Systembereich) und im Studio. Im Startbild ruhend: Die animierte Fassung verschob messbar den Start (siehe Bewusst reduziert in Release-Bericht). |
| 21 | Animierter Logo-Aufbau | Implementiert | Im Intro (Spur zieht zum Logo, Wortmarke, „DEUTSCHLAND“, Claim). |
| 22 | Goldene Ladelinie | Implementiert | Unbestimmte Goldspur im Startbild; bewusst ohne Prozentzahl, weil es keinen echten Fortschrittswert gibt. |
| 23 | Übergang zur Startseite | Implementiert | Keine Mindestdauer. Das Startbild erscheint erst nach 350 ms (bei schnellem Start gar nicht), blendet beim ersten Rendern in 0,26 s aus und wird entfernt (Tests 1 und 2). |
| 24 | Skeleton-Loader | Implementiert | Karten-Platzhalter in exakter Kartenhöhe (`.atlas.skel`), die Seite wartet nicht mehr auf Leaflet. |
| 25 | Modul-Ladeanimationen | Implementiert | `Suspense`-Fallbacks mit `Loader`, umschlossen von `Boundary` (Fehler blockiert nicht die ganze App). |
| 26 | Offline-Startansicht | Implementiert | Startbild nennt „Offline · gespeicherte Version wird geöffnet“; Meldung „Wieder online“. Offline-Zeile aus 0.6.1 bleibt. |

## Bewegung

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 27 | Seitenübergänge | Implementiert | Einblenden nach der ersten Navigation (`html.navigated`), keine Verzögerung der Navigation. Scrollposition: neue Seite oben, Zurück stellt die Position wieder her (Test 15). |
| 28 | Tab-Indikator | Implementiert | Goldene Linie unter `[aria-selected=true]` in Segmenten. |
| 29 | Button-Interaktionen | Implementiert | Druck 100 ms (`scale(.97)`), Hover 160 ms. |
| 30 | Bottom-Sheet-Animationen | Verbessert | Vorhanden seit 0.6.1. Fehler behoben: Modale Dialoge saßen auf gescrollten Seiten außerhalb des Bildschirms (`dialog { position: relative }`); jetzt `dialog:modal { position: fixed }` (Test 12). |
| 31 | Gestaffelte Einblendungen | Implementiert | Karten in Rastern mit 45 ms Versatz, nur nach Navigation. |
| 32 | Animierte Kennzahlen | Verbessert | Zählwerk aus 0.6.0 läuft in Leistung und reduzierter Bewegung nicht mehr. |
| 33 | Fortschrittsanzeigen | Implementiert | Balkenbreite mit Übergang. |
| 34 | Hover-Lichtkanten | Implementiert | Goldene Kante an Schaltflächen und Karten. |
| 35 | Dialoganimationen | Implementiert | Eigenes Dialogsystem ersetzt alle 12 Browserdialoge (Liste im Release-Bericht). |
| 36 | Reduzierte Bewegung | Implementiert | Stufe „Reduzierte Bewegung“; Systemvorgabe gewinnt immer (Test 5, `effects.test.ts`). |

## Karten und Live-Tracking

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 37 | Animierte Konvoimarker | Verbessert | Ruhiger Puls an der Spitze. |
| 38 | Flüssige Fahrzeugbewegung | Bewusst reduziert | Positionen kommen in 250-ms-Schritten aus der Simulation. Keine Interpolation, damit die Karte keine Genauigkeit vortäuscht. |
| 39 | Goldene Routenanimation | Vorhanden, geprüft | Goldener Schein auf Straßenabschnitten (0.6.0). Keine Laufanimation der Route: Sie würde mit der Fahrzeugposition verwechselt. |
| 40 | Streckenfortschritt | Verbessert | Fortschrittsbalken im Zuschauer-Radar mit weichem Übergang. |
| 41 | GPS-Ausfall | Verbessert | Bei Signalverlust kein Puls, grauer gestrichelter Marker, „letzte bekannte Position“ (seit 0.6.0). Keine Scheinbewegung. |
| 42 | Vorfallmarker | Vorhanden, geprüft | Rautenmarker aus 0.6.0. |
| 43 | Kartenfokus | Verbessert | Klick auf eine Station schwenkt die Karte in 0,45 s (ohne Animation in Leistung und reduzierter Bewegung). |
| 44 | Animierte Ankunftsprognosen | Bewusst reduziert | Prognosen ändern sich ohne Zahlenanimation, damit kein Zwischenwert als Prognose gelesen wird. |
| 45 | Kartenlegenden | Vorhanden, geprüft | Legende aus 0.6.0 nennt nur Sichtbares und trennt Geodaten, vorberechnet, Import, schematisch, simuliert. |
| 46 | Spitze und Schluss | Verbessert | Spitze mit Live-Puls, Schluss mit rotem Licht (0.6.0). |

## Arbeitsoberflächen

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 47 | Event-Pass | Verbessert | Größere Beschriftungen, einmaliger Glanz. Alle Felder bleiben. |
| 48 | Prägung und Glanz | Implementiert | Glanz einmal je Pass und Sitzung, nur über dem Kopfbild. QR-Code ohne Animation, kontrastreich, mit Ruhezone. |
| 49 | Fahrzeuggarage | Verbessert | Entfernen mit eigener Rückfrage, Fokus auf „Abbrechen“ (Test 11). |
| 50 | Fahrzeugprofile | Vorhanden, geprüft | |
| 51 | Konvoivisualisierung | Vorhanden, geprüft | Maßstäblicher Designer aus 0.6.0. Bewusst keine zusätzliche Lichtdeko, damit nichts als Fahrzeugmaß gelesen wird. |
| 52 | Leitstellen-Statusanzeigen | Vorhanden, geprüft | Ruhig, ohne festliche Ebenen. Kritische Meldungen unverändert. |
| 53 | Ereigniszeitleisten | Vorhanden, geprüft | |
| 54 | Diagramme | Vorhanden, geprüft | Werte aus dem gemeinsamen Datenmodell. |
| 55 | Empty States | Implementiert | Keine Fahrten, keine Live-Fahrt, kein Pass, keine Meldungen, keine Anmeldungen: Erklärung, Illustration, nächster Schritt (Test 14). |
| 56 | Fehlerzustände | Implementiert | `Boundary` je Seite, `Failure` mit „Neu laden“, Startbild-Hinweis nach 10 s (Test 3). |

## Weihnachtliche Details

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 57 | Lichterketten | Implementiert | Hero, Countdown, Fahrt-Banner, Abschluss, Trenner. Ruhiges Glühen (3,2 s), kein Blinken. |
| 58 | Sternenmotive | Vorhanden, geprüft | Sterne der Bildmarke, Stern-Illustration im Leerzustand. |
| 59 | Festliche Trennlinien | Implementiert | `ChainDivider` auf der Startseite. |
| 60 | Gold-rote Akzente | Implementiert | Abschluss, Studio, Lichterketten. |
| 61 | Weihnachtlicher Countdown | Implementiert | Lichterkette, ruhige Sekunden, tabellarische Ziffern, zentrale Demo-Uhr. |
| 62 | Startsequenz einer Fahrt | Implementiert | Phase „live“: Lichtspur am Banner, optionaler Klang. |
| 63 | Veranstaltungsabschluss | Implementiert | „Danke für dieses Lichtermeer.“ mit Teilnehmern, Strecke, Stationen, Posten aus den Fahrtdaten (Test 13). |
| 64 | Bereich für den guten Zweck | Verbessert | Hinweis im Abschluss: Spenden extern, der HUB kennt keine Beträge. |

## Klang und Haptik

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 65 | Startsound | Implementiert | Signatur-Klang beim Einschalten, nach Update, bei ausgestelltem Pass; nur wenn eingeschaltet. |
| 66 | Bestätigungsklang | Implementiert | Bei Bestätigungen und Check-in. |
| 67 | Ankunftshinweis | Bewusst reduziert | Klang beim Fahrtstart vorhanden. Kein Ton bei der Annäherung an den Zuschauerort: der Hinweis bleibt sichtbar, ein Ton könnte als Warnsignal missverstanden werden. |
| 68 | Haptik | Implementiert | `navigator.vibrate` nur mit Feature-Erkennung und Einwilligung. Ohne Unterstützung abgeschaltet und so beschriftet. |
| 69 | Zentrale Einstellungen | Implementiert | „Darstellung“ im Systembereich: Effekte, Saison, Klänge mit Lautstärke und Probe, Haptik, Intro. |
| 70 | Keine automatische Tonwiedergabe | Implementiert | Standard aus; kein `AudioContext` ohne Einschalten (Test 10). Klänge synthetisiert, keine Dateien, kein Netz. |

## Executive Experience

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 71 | Präsentationseinstieg | Implementiert | Studio mit Intro-Sequenz und „Intro erneut abspielen“. |
| 72 | Produktgeschichte | Verbessert | „Eine Region. Ein gemeinsames Ziel. Hunderte Lichter. Eine Plattform, die alles verbindet.“ über den 13 Kapiteln. |
| 73 | Kapitelübergänge | Verbessert | Seitenübergänge gelten auch für Führungen; keine doppelte Ausführung (Wiederanlauf aus 0.6.0). |
| 74 | Rollenwechsel | Vorhanden, geprüft | |
| 75 | Präsentationsabschluss | Verbessert | Optionaler Abschlussklang. |
| 76 | Highlight-Sequenz | Vorhanden, geprüft | Kurzvorstellung (≈ 3 Min.) reproduzierbar aus frischen Beispieldaten. |

## Technik

| # | Maßnahme | Status | Umsetzung und Nachweis |
|---|---|---|---|
| 77 | Adaptive Effektqualität | Implementiert | `src/effects.ts`: Stufe aus Systemvorgabe, Datensparmodus, Kernen, Gerätespeicher, gemessener Bildrate. Kein User-Agent. 7 Unit-Tests. |
| 78 | Ältere Smartphones | Implementiert | Automatisch „Ausgewogen“ bei ≤ 4 Kernen oder ≤ 4 GB, „Leistung“ bei Datensparmodus oder Median über 34 ms je Bild. |
| 79 | Sichtbarkeitsabhängige Animationen | Implementiert | `IntersectionObserver` pausiert Deko außerhalb des Bildes, verborgener Tab pausiert alles (Test 7). |
| 80 | Energiesparmodus | Implementiert | Stufe „Leistung“: keine dekorativen Dauerbewegungen, funktionale Anzeigen bleiben. |
