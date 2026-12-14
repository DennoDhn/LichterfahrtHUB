# Changelog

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
