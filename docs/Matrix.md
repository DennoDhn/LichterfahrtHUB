# Funktionsmatrix 0.2.0

| Bereich | In der Demo bedienbar | Grenzen und noch offene Arbeit |
|---|---|---|
| Entdecken | 16 Länder, PLZ, Radius ab Demo-Ort, Filter, Liste, Karte, Kalender, Archiv, Favoriten | Kein vollständiges PLZ-Verzeichnis, keine Markercluster. Deutschlandübersicht startet lokal, Straßenkarte über Ebenen zuschaltbar |
| Konto | Gast, lokaler Demo-Zugang, Registrierungs- und Reset-Simulation, Einstellungen | Ein fiktives Profil, keine individuellen Kontodaten oder persistenten Rollen je Mitgliedschaft |
| Teilnahme | Garage, vier Formularschritte nach Eventauswahl, Freigabe, Status, Gruppen, Ausweis, QR und ID | Mehrere Fahrzeuge pro Demo-Profil möglich. Keine getrennten echten Fahrerprofile oder persistente Anmeldungsentwürfe, keine Bild-Uploads oder automatische Fahrzeugprüfung |
| Organisation | Auswahl, Neuanlage, Kopie, Module, Veröffentlichung, Aufgaben, Dokumentenregister, Bildauswahl, JSON-Bericht | Keine komplexe Aufstellreihenfolge, Schichtplanung oder Dateiablage. Region bestimmt die Organisation. |
| Route | Klick, Ziehen, Reihenfolge, Typen, Halte, Alternative, Freigabe, GPX und GeoJSON | Eine Tour je Fahrt. Vier lokal vorberechnete Straßenverläufe. Die anderen zwölf sowie neue Verbindungen sind Luftlinien. Keine automatische Neuberechnung. |
| Leitstelle | Vier Konvoimarker, Tempo, Ausfall, Pause, Verzögerung, Fokus, interne Vorfälle, Verlauf und Ticker | Keine lückenlose Einzeltelemetrie, keine Vorfallfotos, keine automatische Einsatzdisposition. Konvoipositionen sind simuliert. Dicht beieinanderliegende Gruppenmarker werden bei geringer Zoomstufe ausgeblendet. |
| Helfer | Ein Posten, Team, Aufgaben, Status und interne Teammeldung je Statuswechsel bei aktivierten Meldungen | Keine individuelle Dienstplanung für mehrere Helfer |
| Kommunikation | Zielgruppen, lokale Lesemarkierung und simulierter Funkstatus, Radarhinweis bei geöffneter Ansicht | Kein echtes Push, Audio oder individuelles Zustellprotokoll. Lesestatus wird lokal geteilt. |
| Spenden und Partner | Begünstigte, Zweck, Sammelstelle, ungültiges Beispiel, Unterstützer | Keine echten Zahlungsziele. Kein Logo-Upload, keine manuelle Spendenstatistik. |
| Administration | Verifizierung, Übersicht, Moderation und Export | Kein Ticket-Backend, keine detaillierte Systemüberwachung oder organisationsübergreifende Rechteprüfung |
| Präsentation | 20 Schritte mit Rollen- und Nutzenhinweisen, Zurücksetzen, Rollen, Geschwindigkeit, Pause und Vollbild je nach Browser | Skript mit festem Pilotereignis, keine transaktionale Wiederaufnahme beliebiger manueller Abzweigungen |
| Qualität | Lokaler Cache, strikter Build, Browser- und Modelltests | Kein formelles WCAG-Audit, keine vollständige Browsermatrix, kein Nachweis nativer Installation. Validierung lokaler Daten ist partiell. |

Die Edition ist eine Vorführung mit offenen Ausbaustufen. Sie eignet sich weder als echte Einsatzleitstelle noch zur Verwaltung personenbezogener Daten.
