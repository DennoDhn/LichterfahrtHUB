# Changelog

## 0.6.2 · Christmas Signature Edition · 15.12.2026

Kein neues Fachmodul. Überarbeitet wurden Marke, Atmosphäre, Bewegung, Lade-, Leer- und Fehlerzustände sowie die Dialoge. Details, Messwerte und Grenzen in [docs/Release-0.6.2.md](docs/Release-0.6.2.md), Gestaltungsregeln in [docs/Signature-Design.md](docs/Signature-Design.md), Bewegung in [docs/Motion-System.md](docs/Motion-System.md), alle 80 Maßnahmen in [docs/Polish-Matrix.md](docs/Polish-Matrix.md).

### Neu
* **Dialogsystem** (`src/Signature.tsx`): alle 12 Browserdialoge (`confirm`, `alert`, `prompt`) durch eigene, zugängliche Dialoge ersetzt. Destruktive Aktionen rot mit Fokus auf „Abbrechen“, Escape bricht ab, Fokus kehrt zurück, immer nur ein Dialog, mobil als Bottom Sheet. Alle bisherigen Rückfragen bleiben.
* **Effekt-Engine** (`src/effects.ts`): Stufen Automatisch, Cinematic, Ausgewogen, Leistung, Reduzierte Bewegung. Automatisch aus Systemvorgabe, Datensparmodus, Kernen, Gerätespeicher und gemessener Bildrate, ohne User-Agent. Pausen bei verborgenem Tab und außerhalb des Bildes. Saison „Christmas Signature“ oder „Klassisches Midnight Gold“.
* **Darstellung** im Systembereich: Effekte, Saison, optionale Klänge mit Lautstärke und Probe, Haptik, „Intro ansehen“. Gespeichert in `lichterhub-fx`, bleibt über Neuladen und Updates.
* **Startbild** direkt im HTML: ruhende Konvoi-Grafik mit Goldspur, keine Mindestdauer, erscheint erst nach 350 ms, verschwindet mit dem ersten Rendern, nach 10 s „Neu laden“.
* **Intro-Sequenz** (`src/intro.svg`): Lichtpunkte, Lichtspur, Konvoi aus Pkw, Lkw, Anhänger und Traktor, Spiegelung, Logo, „DEUTSCHLAND“, Claim. Im Studio und unter „Intro ansehen“.
* **Atmosphäre** (`src/Atmosphere.tsx`, `src/christmas.css`): Lichtdunst, Bokeh, Schnee (nur Cinematic), nasse Straße, Lichterketten; im Leerlauf nach dem ersten Zeichnen.
* **Ereignisstimmung** am Fahrt-Banner nach Status und Demo-Zeit; Abschluss „Danke für dieses Lichtermeer.“ mit Werten aus den Fahrtdaten.
* **Signature-Momente**: Update übernommen, Pass ausgestellt (einmaliger Glanz, nie über dem QR-Code), Teilnahme bestätigt, Check-in, Fahrtstart, Fahrtende, Präsentationsende.
* **Optionale Klänge** (`src/sound.ts`, Web Audio, keine Dateien) und **Haptik** (`navigator.vibrate` mit Feature-Erkennung). Standardmäßig aus.
* **Leerzustände** mit eigener Illustration und nächstem Schritt; **Fehlergrenze** je Seite; **Karten-Platzhalter** in Kartenhöhe.
* **App-Icons**: neues Icon, maskierbares Icon, Apple-Touch-Icon (180 px), SVG-Favicon (`brand/`).
* Scrollposition: neue Seiten oben, Zurück stellt die Position wieder her. Meldung „Wieder online“. Live-Puls an der Konvoispitze (nicht bei Signalverlust). Sanfter Kartenfokus.

### Geändert
* Beschriftungen ohne Versalien und Sperrung (20 Regeln), kleine Beschriftungen mindestens 12 px, Radius großer Flächen 24 → 20 px. Neue Tokens für Rubin und Bewegung.
* Studio-Einstieg mit Intro und Produktgeschichte. Countdown mit Lichterkette und ruhigen Sekunden.
* Zählwerk der Kennzahlen läuft in Leistung und reduzierter Bewegung nicht.

### Behoben
* Modale Dialoge saßen auf gescrollten Seiten außerhalb des sichtbaren Bereichs (ältere Regel `dialog { position: relative }` in `style.css`). Jetzt `dialog:modal { position: fixed }`.
* Kilometer und Minuten mit Dezimalpunkt („13.8 km“) zeigen jetzt das deutsche Komma („13,8 km“), an zehn Stellen.

### Tests
* `tests/effects.test.ts` (7 Tests) und `tests/signature062.js` (17 Abläufe) neu. `tests/pwa.js` prüft die Update-Meldung. Alle Suiten nutzen statt Browserdialogen den Helfer `tests/ask.js`; `tests/workflows.js` scheitert, sobald ein Browserdialog erscheint.

## 0.6.1 · Onboarding, PWA-Installation und Updates · 15.12.2026

Kein neues Fachmodul. Details, Testprotokoll und Grenzen in [docs/Release-0.6.1.md](docs/Release-0.6.1.md).

### Neu
* **Willkommensfenster** für Erstbesucher: Marke, Kurzbeschreibung, Hinweise auf Beispieldaten, lokale Simulation und „keine Registrierung“, Start der geführten Präsentation oder freie Erkundung, „Nicht erneut anzeigen“. Bei vorhandenen Demodaten fragt ein eigenes Fenster vor dem Zurücksetzen.
* **Installationsanleitung** je Gerät und Browser (`src/install.ts`, `src/Onboarding.tsx`): Systemdialog über `beforeinstallprompt` nach Klick, Teilen-Menü auf iPhone und iPad (auch iPadOS mit Desktop-Kennung), Browsermenü auf Android, Dock in Safari am Mac, Adressleiste am Desktop, Öffnen im Systembrowser bei In-App-Browsern. Status über `display-mode`, `navigator.standalone` und `appinstalled`.
* **Anzeigeregeln**: automatischer Hinweis höchstens einmal je Sitzung nach etwas Nutzung, nie während einer Vorführung oder neben anderen Fenstern; „Vielleicht später“ 7 Tage, abgelehnter Systemdialog 30 Tage, „Nicht mehr vorschlagen“ dauerhaft. Dauerhafter Eintrag „App installieren“ im Menü, in der Fußzeile, in Profil und Einstellungen.
* **Versionserkennung**: Build-ID zur Buildzeit (`version.json`, `__APP_INFO__`), Hinweis „Neue Version verfügbar“ mit aktueller und neuer Version, „Jetzt aktualisieren“ und „Später“.
* **Systembereich „App und System“** in Profil und Einstellungen: Anwendung, Edition, Version, Build-ID, Browser- oder App-Modus, Online/Offline, Service Worker, „Auf Updates prüfen“, „App installieren“.

### Geändert
* **Service Worker** (`sw.template.js`, `cache.js`, `src/release.ts`): Ein neuer Build wartet, bis die Seite ihn übernimmt, und lädt beim Installieren am HTTP-Cache vorbei. Seiten mischen keine Dateien zweier Builds mehr. Genau ein Neuladen nach der Übernahme, keine Übernahme während einer Präsentation oder bei geöffnetem Eingabefenster. Der Demo-Zustand wird unmittelbar davor gespeichert. Gelöscht werden nur ältere Caches mit Präfix `lh-`.
* Führungsstart aus dem Willkommensfenster ohne Browserdialog.
* Manifest mit `id`, Beschreibung und Sprache; Apple-Touch-Icon und Web-App-Titel.
* Version in Fußzeile und Administration kommt aus dem Build statt aus festen Zeichenketten.

### Tests
* `tests/install.test.ts` (6 Tests) und `tests/pwa.js` (16 Abläufe mit zwei echten Builds) neu.
* `tests/signature.js`: Gleitkommavergleich mit Toleranz (sporadischer Fehlschlag). `tests/pages.js`: 17 statt 7 Szenarien.

## 0.6.0 · Platinum Presentation Edition · 15.12.2026

Feature Freeze: keine neuen Module. Überarbeitet wurden Darstellung, Bedienung, Robustheit und Präsentation des vorhandenen Umfangs.

### Überarbeitet
* **Konvoi-Designer**: maßstäbliche Gesamtübersicht über den ganzen Konvoi (Gruppenbänder mit Fahrzeugzahl, Länge und Aufstellbereich, Meterskala, Spitze und Schluss), darunter ein Fahrstreifen mit eigenen beleuchteten Seitenansichten je Fahrzeugklasse (Traktor, Lkw, Pkw, Oldtimer, Transporter, Nutzfahrzeug, Quad, Anhänger) bei 12 px je Meter. Fahrzeuge und Abstände nutzen denselben Maßstab, Abstände sind beschriftet, Startnummer als Kennzeichen, Rollen Spitze, Schluss und Gruppenleitung. Klick auf ein Gruppenband springt zur Gruppe. Ziehen und Umschalt + Pfeiltaste bleiben erhalten (`src/Profiles.tsx`).
* **Karten**: eigene Marker für Spitze (Traktorsilhouette), Gruppen und Schluss; bei Signalverlust grau und gestrichelt als „letzte bekannte Position“. Offene Vorfälle mit Streckenpunkt erscheinen für Veranstalter als Rautenmarker (dringend rot). Straßenabschnitte mit goldenem Schein. Neue Legende nennt nur, was sichtbar ist: vorberechneter Straßenverlauf, Import (ungeprüft), schematische Verbindung, simulierte GPS-Position, Posten, Vorfall, dazu Datenquellen und ODbL-Hinweis.
* **Leitstelle**: Fahrzeugkacheln zeigen den Abstand zur Gruppe davor und bei Signalverlust „Signal fehlt“. Karte in der Gesamtansicht höher. Vorfalldetail mit Bearbeitungsstand in sechs Stufen, Priorität und zeitlicher Auswirkung.
* **Assistent**: sieben statt 15 Schritte. Zusammengehörige Angaben sind gebündelt (Grunddaten und Organisation; Ort und Termin; Anmeldung und Fahrzeugklassen; Konvoi und Route; Ablauf, Helfer und Sicherheit; Module und Kommunikation; Prüfen). Kein Feld entfällt. Gespeicherte Entwürfe der 0.5.0 werden auf die neuen Schritte abgebildet.
* **Zuschauer**: Ankunft als Zeitfenster auf fünf Minuten gerundet („ca. 17:20–17:35 Uhr“), Spanne wächst mit der Entfernung, Hinweis auf die Schätzung aus simulierten Positionen.
* **Präsentationsstudio**: Produktgeschichte „Eine Lichterfahrt in 13 Kapiteln“ mit Perspektive und Fundstelle (Schritt der Standardvorstellung oder startbares Szenario) und Systemüberblick Website, App, Organisationsplattform. Nach einem Neuladen läuft eine Führung an derselben Stelle weiter, mit Hinweis; nichts wird erneut ausgeführt.
* **Startseite**: stärkere Abdunklung und Textschatten über dem Foto (schlechtester gemessener Kontrast des Einleitungstextes mobil 2,6:1 → 7,2:1), Live-Zugang mobil zuerst in einer wischbaren Chip-Zeile, nächste Fahrt bis zu zweizeilig statt abgeschnitten, Kennzahl „Geplant & live“ statt missverständlich „Veranstaltungen“.
* **Mobil**: Tabellen der Administration als gestapelte Karten, Reiterleisten scrollen statt sich zu überlagern, Vorfallstand kompakt.
* **Leere Zustände**: keine Live-Fahrt, keine Treffer (mit Filter zurücksetzen), noch kein Teilnehmerausweis.

### Robustheit
* Unlesbare oder unvollständige gespeicherte Daten werden nicht mehr stillschweigend ersetzt: Die Anwendung lädt die Beispieldaten, legt eine unveränderte Kopie unter `lichterhub-v3-unlesbar` ab und zeigt einen Hinweis.
* Geprüft mit leerer Teilnehmerliste, nur beendeten Fahrten, leerer Garage und zerstörten Daten: keine Laufzeitfehler.

### Architektur und Leistung
* Tourenplanung aus `main.tsx` in `src/RouteStudio.tsx` ausgelagert und nachgeladen. `main.tsx` 2757 → 2638 Zeilen.
* 95 CSS-Regeln entfernt, deren Klassen nirgends mehr vorkommen (statische Analyse mit postcss, dynamische Klassenpräfixe ausgenommen).
* Einstiegsbundle 427 189 B / 138 287 B gzip (0.5.0) → 426 017 B / 138 329 B gzip. CSS 114 389 B / 26 993 B → 118 587 B / 27 819 B gzip.

### Tests
* `tests/workflows.js`: 23 Abläufe (neu: Wiederanlauf der Standardvorstellung nach Neuladen ohne Doppelausführung; Assistent mit sieben Schritten).

## 0.5.0 · Professional Operations Edition · 14.12.2026

### Neu
* **Demo-Zeitbasis** (`src/clock.ts`, `src/TimeControl.tsx`): Alle Countdowns, Fristen und Zeitstempel lesen eine gemeinsame Uhr. Sie startet nach jedem Zurücksetzen am 14.12.2026 um 17:10 Uhr (MEZ), läuft in Echtzeit weiter, lässt sich im Studio um 15 Min., 1 Std. oder 1 Tag vorstellen und auf den Anker zurücksetzen. Optional kann die Systemzeit gewählt werden; beide Quellen werden nie gemischt. Die Vorführung bleibt dadurch auch Monate später reproduzierbar.
* **Handlungsbedarf** (`src/ops.ts`, `src/Command.tsx`): Das Veranstalter-Dashboard sammelt offene Vorfälle, unbesetzte Posten, Schichtüberschneidungen, ungeprüfte Anmeldungen, Luftlinienabschnitte, unveröffentlichte Routenentwürfe, fehlende interne Freigabe, Gruppen ohne Leitung, offene Aufgaben, fehlende Unterlagen und offene Entwürfe. Sortiert nach dringend, bald und Hinweis, jeweils mit direktem Sprung.
* **Veranstaltung erstellen** (`#create/0`, `src/Wizard.tsx`, `src/drafts.ts`): Assistent in 15 Schritten mit automatisch gespeicherten Entwürfen, Fortsetzen nach Reload, Pflichtfeldanzeige je Schritt, Fristprüfung gegen Termin und Demo-Zeit, Vorschau und Veröffentlichung in den lokalen Datenbestand. Entwürfe lassen sich nach Rückfrage löschen.
* **Konvoi-Designer**: maßstäbliche Fahrzeugkette mit eigenen Fahrzeugsymbolen, Gruppenmarken, Abständen und Gruppenabständen, Ziehen und Umschalt + Pfeiltaste, Ansage für Screenreader. Kennzahlen trennen angegebene von geschätzten Längen und nennen die Durchfahrtszeit an einem Punkt.
* **Offline-Grundkarte** aus Natural Earth 1:10 Mio. (gemeinfrei): Landesgrenze, Flüsse, Seen, Siedlungsflächen, Fernstraßen und Orte mit deutschen Namen, 149 KB, nur bei Bedarf geladen. Für Schwanewede und Bremen-Nord zusätzlich die kleineren Flüsse der Region. Keine Kacheln werden vorab geladen.
* **Leitstellenmodi** Gesamt, Karte, Fahrzeug, Vorfall, Posten und Vollbild.
* **Vorfall-Detail** mit Kennzahlen, Fahrzeug- und Gruppenbezug, Zuordnung mit Protokolleintrag, Sprung zur Gruppe auf der Karte und chronologischer Zeitleiste.
* **Schichtplan** für Helfer & Posten: Zeitleiste mit Meldezeit und Schicht, Besetzung je Posten, automatische Erkennung von Überschneidungen und unbesetzten Posten.
* **Plattformadministration** als eigener Bereich mit Übersicht, Moderation, Organisationen, Nutzer und Mitgliedschaften, Modulnutzung, Support-Ansicht und lokaler Diagnose.
* **Acht neue Studio-Szenen**: Veranstaltung erstellen, Teilnehmerverwaltung, Konvoi-Designer, Routenplanung mit Prüfstatus, Einsatzplanung, Postenkoordination, Leitstellenansichten, Deutschlandweite Struktur. Jede Szene stellt ihren Startzustand her; nicht idempotente Schritte sind abgesichert (z. B. wird die Beispielfahrt genau einmal veröffentlicht).

### Überarbeitet
* **Teilnehmerverwaltung**: Detailbereich neben der Liste (Desktop) bzw. unter der gewählten Zeile (mobil), Schnellaktionen Zulassen, Warteliste, Anwesend melden, Pass öffnen. Anwesenheit je Gruppe. Sammelaktionen und Gruppenwechsel verlangen eine Bestätigung.
* **Tourenplanung**: Werkzeugleiste mit Status, Strecke und Aktionen, Kartenfläche mit Seiteneditor (Wegpunktliste und ausgewählter Punkt) statt langer Kartenliste. Jeder Abschnitt ist als Straße, Luftlinie oder Import gekennzeichnet. Luftlinien und Importe erscheinen auf der Karte gestrichelt und gelten als ungeprüft. Versionsverlauf mit Punktzahl, Länge und Prüfstatus.
* **Startseite mobil**: kompakter Hero; Suche und ein Hinweis auf die nächste Fahrt mit Countdown liegen im ersten Bildschirm.
* **Postenansicht**: Der nächste vorgesehene Status ist hervorgehoben.
* Fußzeile nennt Version und aktuelle Demo-Zeit.

### Architektur und Leistung
* Veranstalter-Unterseiten, Teilnehmer und Konvoi, Assistent, Schichtplan, Leitstelle, Administration, Studio und QR-Code werden erst bei Bedarf geladen. Einstiegsbundle 463 KB / 148,4 KB gzip (0.4.0) → 427 KB / 138,3 KB gzip (gzip -9), trotz neuer Funktionen.
* Fachlogik ohne UI in `src/ops.ts`, `src/drafts.ts`, `src/clock.ts`, `src/tours.ts`; `main.tsx` gibt Leitstelle und Administration ab.
* Neue Komponenten verwenden ausschließlich die Tokens aus `signature.css` und liegen gesammelt in `src/ops.css`.
* Datenmigration: `clock`, `drafts` und `groupGap` werden für vorhandene v3-Daten ergänzt.

### Behoben
* Leaflet-Neuzeichnen nach dem Abbau der Karte konnte einen Fehler auslösen; Ebenen und Renderer werden jetzt geordnet entfernt.
* ARIA: Fortschrittsbalken der Live-Fahrt als `progressbar`, Deutschlandkarte als Gruppe statt Bild mit verschachtelten Schaltflächen.

### Tests
* `npm run e2e:workflows` (`tests/workflows.js`): 22 Arbeitsabläufe, kein Überlauf bei 320/375/390 px auf acht Arbeitsseiten, axe-core (WCAG 2.1 A/AA) auf elf Ansichten ohne schwere Befunde.
* `tests/ops.test.ts`: Demo-Zeit, Handlungsbedarf, Schichtprüfung, Konvoilänge, Pflichtfelder.
* `tests/organization.js` läuft über alle 17 Szenen.

## 0.4.0 · Signature Edition · 14.12.2026

### Neu
* **Signature-Startseite** (`src/Home.tsx`): Hero mit Live-Panel der laufenden Konvois, animierte Plattformkennzahlen, hervorgehobene Live-Fahrt mit Fortschritt und Ankunftsprognose, Countdown zur nächsten Fahrt, regionale Terminliste (Norden, Osten, Westen, Süden), „Drei Wege zum Leuchten“ für Zuschauer, Teilnehmer und Veranstalter, Funktionsübersicht, Deutschlandkarte mit echtem Landesumriss, Unterstützerleiste mit Spendenregel, Veranstalter-Aufruf und neuer Footer.
* **Brand-System** (`src/Brand.tsx`): eigene SVG-Fahrzeugsymbole für Traktor, Lkw, Pkw, Oldtimer, Transporter, Nutzfahrzeug und Quad mit Lichtpunkten. Offline-Deutschlandkarte auf Basis von Natural Earth 1:50m (gemeinfrei), 8,6 KB.
* **Präsentationsstudio** als eigene Seite `#studio`: Produkteinstieg, gelöste Probleme je Zielgruppe, vier Modi (Kurzvorstellung ≈ 3 Min., Standard ≈ 10 Min., Ausführlich ≈ 30 Min., Freie Erkundung), neun Szenarien, sechs Perspektiven und eine Checkliste zur Vorbereitung.
* Die Führung zeigt zu jedem Schritt das bisherige Problem („Bisher: …“) neben dem Nutzen. Die Kurzvorstellung führt die Zwischenschritte unsichtbar aus, damit der Datenstand stimmig bleibt. Im ausführlichen Modus folgen alle Vertiefungen nacheinander, jeweils mit eigenem Startzustand.
* Zwei neue Szenarien: **Digitaler Teilnehmerausweis** und **Ankunftsprognose für Zuschauer**.
* **Pannenkette in der Leitstelle**: neun reproduzierbare Schritte vom gemeldeten Motorausfall über Übernahme, Halt, aktualisierte Prognose und öffentliche Freigabe bis zur Weiterfahrt. Jeder Schritt verändert das gemeinsame Datenmodell und ist in Vorfall, Ticker und Zuschaueransicht sichtbar.
* Regionsfilter (Zone) in der Veranstaltungsliste als entfernbarer Chip.

### Überarbeitet
* **Teilnehmerpass** als Event-Pass mit Veranstaltungsbild, Startnummer, Fahrzeugbild, Perforation, QR-Code und Feldern für Gruppe, Aufstellbereich, Check-in, Sammelpunkt, Fahrzeugtyp und Ansprechpartner. Vor der Freigabe erscheint ein klarer Prüfhinweis statt leerer Felder.
* **Garage** als Fahrzeugprofil mit Kennzeichen, Statuskennzeichnung, Maßen, Konvoilänge einschließlich Anhänger, Begleitung, Dekoration und Einsatzhistorie mit Sprung zum jeweiligen Pass.
* **Leitstelle**: Die Simulation liegt jetzt in einem eigenen, gestrichelt abgesetzten Simulator-Bereich unter der Arbeitsfläche. Der operative Bereich zeigt nur noch echte Lageinformationen.
* Countdown im Veranstalterportal: „Start in 20 Std. 19 Min.“ statt „0 T 20 Std 33 Min bis Start“.
* Demo-Menü verweist auf das Studio und ist kürzer.
* Designsystem 2.0 (`src/signature.css`): verbindliche Midnight-Gold-Farbwerte, Typo- und Abstandsskala auf 4-px-Raster, Radien, Ebenen, Bewegungskurven, Statusfarben nur funktional, `prefers-reduced-motion` für alle neuen Animationen.

### Behoben
* `tests/visual.js` verwendet wie die übrigen Läufe die Umgebungsvariable `CHROME`.
* Globale Regeln für `aside` und `header` überlagerten neue Komponenten. Die neuen Bereiche nutzen eigene Elemente.

### Tests
* Neuer Lauf `npm run e2e:signature` (`tests/signature.js`): Startseite, Regionsfilter, Kurzvorstellung bis zum Ende, Pannenkette mit allen neun Schritten, Pass-Felder, Garage-Historie und kein horizontaler Überlauf bei 320, 375 und 390 px.
* `tests/organization.js` prüft alle neun Szenarien.
