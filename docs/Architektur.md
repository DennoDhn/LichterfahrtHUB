# Architektur · 0.6.2 Christmas Signature Edition

## Datenfluss

Der statische Vite-Build startet React mit dem Hash-Pfad und einem lokalen Store. Die Kennung hinter dem Schrägstrich identifiziert die Veranstaltung. `#registry/0` zeigt etwa die Teilnehmer des Piloten. Das Feld `org` verweist auf eine Organisation ohne Abhängigkeit von Postleitzahl oder Bundesland. Ein neuer Termin kann bei gleichem Ort einem anderen Träger zugeordnet werden.

| Datei | Aufgabe |
|---|---|
| `src/model.ts` | Typen, Ereignisse, Startzustand, Migration, Simulationsuhr |
| `src/organization.ts` | Fiktive Identitäten, Organisationen, Mitgliedschaften, Gruppen, Stationen und Planlängen |
| `src/work.ts` | Arbeitskontext, Profilwechsel, Bereichsfilter, lokaler Versand und CSV |
| `src/main.tsx` | Hash-Navigation, Aktionshandler, öffentliche und persönliche Ansichten, Dialoge |
| `src/Office.tsx`, `src/Roster.tsx` | Organisation, Planung, Mitglieder, Listen und Kolonne |
| `src/participation.ts`, `src/CheckIn.tsx` | Einreichung, ID, Startnummer, Prüfung und Check-in |
| `src/Tours.tsx`, `src/geometry.ts` | Tourkopien, Freigaben, Punktfolgen, Import, Distanz und Zeitplan |
| `src/convoy.ts`, `src/Map.tsx`, `src/Dispatch.tsx` | Bewegungen, Leaflet, Meldungen, Schichten und Leitstelle |
| `src/Guide.tsx`, `src/Scenes.tsx` | Erläuterungen, Problemhinweise und vorbereitete Rollenfolgen |
| `src/Home.tsx`, `src/Studio.tsx` | Öffentliche Startseite und Präsentationsstudio mit Vorführmodi |
| `src/Brand.tsx`, `src/germany.json` | Fahrzeugsymbole, Deutschlandkarte, Projektion |
| `src/signature.css` | Designsystem 2.0: Tokens und Signature-Komponenten |
| `src/clock.ts`, `src/TimeControl.tsx` | Demo-Zeitbasis: Anker, Fortschreibung, Formatierung, Steuerung im Studio |
| `src/ops.ts`, `src/Command.tsx` | Handlungsbedarf, Schichtüberschneidungen, unbesetzte Posten, Konvoilänge |
| `src/drafts.ts`, `src/Wizard.tsx` | Assistent: Schritte, Pflichtfelder, Veröffentlichung (Logik) und Oberfläche |
| `src/OfficePages.tsx` | Dashboard, Mitglieder, Kalender, Unterstützer (nachgeladen) |
| `src/Control.tsx` | Leitstelle mit Ansichtsmodi (nachgeladen) |
| `src/Crew.tsx` | Schichtplan (nachgeladen) |
| `src/Platform.tsx` | Plattformadministration (nachgeladen) |
| `src/tours.ts` | Vorführmodi des Studios |
| `src/basemap.json` | Offline-Grundkarte aus Natural Earth (nachgeladen, nur ohne Kacheln) |
| `src/RouteStudio.tsx` | Tourenplanung (Werkzeugleiste, Karte, Wegpunkte, Punkteditor), nachgeladen |
| `src/Profiles.tsx` | Maßstäbliche Seitenansichten der Fahrzeugklassen für den Konvoi-Designer |
| `src/ops.css` | Komponenten der Operations Edition, nur Tokens aus `signature.css` |

Die Garage gehört einem Profil. Ein Eintrag verbindet eine Fahrt mit Fahrzeug und Fahrer. Die Ausweis-ID bleibt bei einer Änderung der Startnummer erhalten. Fiktive Listenfahrer werden direkt in den Einträgen verwaltet. Die Reihenfolge folgt zunächst der Gruppenreihenfolge und dann den Einträgen der jeweiligen Gruppe. Das Verschieben in eine andere Gruppe ändert die Gruppenzuordnung. Die Tabelle kann unabhängig davon sortiert werden.

Jedes Profil hat eigene Einstellungen, Favoriten und Radarziele. Der Nachrichtenverlauf unterscheidet Veranstaltungs- und Organisationskontext. Die öffentliche Detailseite zeigt ausschließlich öffentliche Meldungen. Bei der Vorfallbearbeitung öffnet die Veröffentlichung einen getrennten Textentwurf ohne Übernahme interner Kommentare. Der Rollenwechsel im Studio ist frei. Die zusätzliche Rollenvorschau prüft die Mitgliedschaft für Veranstalterseiten und Leitstelle. Die Leitung kann alle Bereiche der Organisation öffnen, weitere Rollen erhalten entsprechend ihrer Aufgabe Teilbereiche. Die gesamte Datenbank bleibt für den Browser einsehbar.

## Demo-Zeit

`src/clock.ts` liefert mit `nowMs()` die einzige Zeitquelle der Anwendung. Im Modus `demo` steht die Uhr nach jedem Zurücksetzen auf dem Anker 14.12.2026, 17:10 Uhr MEZ. Der Zeitgeber der Simulation schreibt sie mit der real vergangenen Zeit fort, solange die Vorführung nicht pausiert ist. Im Modus `system` gilt die Gerätezeit. Countdowns, Anmeldefristen im Assistenten, Zeitstempel von Meldungen, Vorfällen, Freigaben und Entwürfen lesen ausschließlich diese Quelle. Die Fahrtsimulation selbst rechnet weiterhin in Minuten ab Startzeit der Fahrt und ist davon unabhängig.

## Gespeicherte Daten

`restore()` liest `lichterhub-v3` (oder `-v2`) und prüft die Struktur. Ist sie unlesbar oder unvollständig, wird eine unveränderte Kopie unter `lichterhub-v3-unlesbar` abgelegt, die Beispieldaten werden geladen und `recovered` zeigt einen Hinweis. `wizardSteps` merkt sich die Schrittzahl des Assistenten; Entwürfe der 0.5.0 (15 Schritte) werden beim Laden auf die sieben Schritte abgebildet. Führungsschritt, Szenario und Szene sind Teil des gespeicherten Zustands, deshalb läuft eine Vorführung nach dem Neuladen an derselben Stelle weiter.

## Nachladen

`main.tsx` lädt Veranstalter-Unterseiten, Teilnehmer und Konvoi, Assistent, Schichtplan, Leitstelle, Administration, Studio, QR-Generator und Leaflet über `React.lazy`. Das Veranstalterportal hat eine eigene Suspense-Grenze, damit die Seitenleiste beim Nachladen stehen bleibt. Der Service Worker speichert alle Chunks für den Offline-Betrieb.

**Versionen und Aktualisierung (0.6.1).** `vite.config.js` legt zur Buildzeit Name, Edition, Version und Build-ID fest (`__APP_INFO__`, `version.json`). `cache.js` füllt `sw.template.js` mit der Build-ID und der Dateiliste: ein Cache `lh-<Build-ID>` je Build. Der neue Service Worker wartet nach der Installation; `src/release.ts` erkennt ihn, zeigt den Hinweis und schickt erst nach „Jetzt aktualisieren“ `activate-update`. Danach genau ein Neuladen (Sperre in `sessionStorage`). Vorher wird der Demo-Zustand gespeichert. Präsentation und offene Dialoge sperren die Übernahme. `src/install.ts` kapselt Erkennung und Anzeigeregeln (rein und unit-getestet), `src/Onboarding.tsx` die nachgeladenen Oberflächen. Hinweis-Einstellungen liegen unter `lichterhub-ui`, getrennt von `lichterhub-v3`.

**Darstellungssysteme (0.6.2).** Getrennte Bausteine mit klarer Zuständigkeit:

| System | Dateien | Aufgabe |
|---|---|---|
| Marke | `public/mark.svg`, `brand/`, `public/*.png`, `public/favicon.svg` | Bildmarke, App-Icons, Favicon |
| Startbild | `app.html`, Vite-Plugin `launch` in `vite.config.js` | Intro-Grafik ruhend im HTML, Goldspur, Freigabe beim ersten Rendern (`releaseLaunch` in `main.tsx`), Hinweis nach 10 s |
| Intro | `src/intro.svg`, `IntroArt` in `src/Signature.tsx` | Animierte Sequenz für Studio und „Intro ansehen“ |
| Effekte und Saison | `src/effects.ts` | Stufe (`html[data-fx]`), Saison (`html[data-season]`), Sichtbarkeit, Haptik, Einstellungen in `lichterhub-fx` |
| Klang | `src/sound.ts` | Web-Audio-Synthese, nur nach Einschalten |
| Atmosphäre | `src/Atmosphere.tsx`, `src/christmas.css` | Hero-Ebenen, Lichterketten, Ereignisstimmung, Abschluss |
| Bewegung | `src/motion.css`, Tokens in `src/signature.css` | Mikrointeraktionen, Seitenübergang, Stufenregeln |
| Dialoge, Laden, Leer, Fehler | `src/Signature.tsx` | `ask`/`AskHost`, `Modal`, `Loader`, `Failure`, `Boundary`, `Empty` |

`ask()` gibt ein Promise zurück und reiht Anfragen ein; `AskHost` zeigt genau einen Dialog. Jede Seite steht in einer `Boundary` mit eigener `Suspense`-Grenze, die Karte zusätzlich in `MapView` mit Platzhalter in Kartenhöhe. Die Atmosphäre wird im Leerlauf nach dem ersten Zeichnen eingehängt, damit sie den Start nicht belastet. Effekt-Einstellungen sind wie die Hinweis-Einstellungen von den Demodaten getrennt; ein Zurücksetzen der Demo ändert sie nicht.

## Simulation

Ein Zeitgeber aktualisiert jede aktive Fahrt separat. Ein Zeitschritt multipliziert Sekunden mit dem Zeitfaktor und rechnet in Minuten um. Verzögerungen verbrauchen zuerst Wartezeit. Die Prognose enthält bereits abgewartete und noch ausstehende Verzögerung. Pause und GPS-Ausfall halten den Modellzustand fest. Bei Signalverlust wird die Prognose ausgesetzt. Die Studio-Pause hält alle Simulationen an.

Die Fahrzeit eines Abschnitts ergibt sich aus Kilometern geteilt durch km/h mal 60, zuzüglich Halt am vorigen Punkt. Die Position wird innerhalb einer Polylinie nach zurückgelegter Länge interpoliert. Jede nachfolgende Gruppe fährt maximal so schnell wie die langsamste Gruppe vor ihr. Geplante Abstände, Fahrzeuglängen und 18 Sekunden Puffer je Gruppenübergang versetzen die Gruppen zeitlich. Bei identischer Ausgangslage und gleichen Schritten ist die Bewegung reproduzierbar. Die Anzeige zeigt den simulierten Abstand zwischen Spitze und Schluss, die Aufstellung die statische Planlänge. Die aktuelle Geschwindigkeit ist bei einem Halt null. Es handelt sich um ein Gruppenmodell ohne Fahrzeugdynamik, Rückstau oder Echtzeit-GPS.

Die letzte intern veröffentlichte Strecke bleibt während der Bearbeitung aktiv. Beim Wechsel nach Fahrtbeginn muss die Simulation pausiert sein. Tempo und Geometrie einschließlich der Halte bis zum nächsten Streckenpunkt müssen übereinstimmen. Sonst bleibt der alte Stand erhalten. Posten werden dem räumlich nächsten Wegpunkt zugeordnet. Bei mehr als 50 Metern Versatz verlangt die Planung eine erneute Prüfung. Der Versionsspeicher hält die letzten acht abgelösten Freigaben als Kopien vor.

## Straßenverlauf und Offline-Betrieb

Die vier vorberechneten OSRM-Verläufe in `src/roads.json` sind lokale OSM-Auszüge. „Straße anpassen“ sucht für alle Punkte desselben Korridors in aufsteigender Reihenfolge den jeweils nächsten Stützpunkt im Umkreis von 250 Metern. Ohne Treffer bleibt der Entwurf unverändert. Imports behalten die Zwischengeometrie in Stützpunkten. Direkte Verbindungen und geänderte Abschnitte sind Luftlinien. Einschränkungen sind Hinweise, keine automatische Durchfahrtsprüfung oder Genehmigung.

Für automatisches freies Routing wurde der öffentliche [OSRM-Dienst](https://routing.openstreetmap.de/about.html) geprüft. Die [Bedingungen des FOSSGIS](https://www.fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen/) verlangen unter anderem einen erreichbaren Betreiberkontakt und höchstens eine Anfrage pro Sekunde. Für diese öffentliche Demo ist kein solcher Kontakt hinterlegt. Ein dauerhafter Betrieb ist nicht garantiert. Die Edition sendet deshalb keine Touren an diesen Dienst. Es entstehen keine Routing-API-Gebühren. Für einen späteren Dienst sind Betriebskosten, Lastgrenzen, Datenschutz und Lastwagenprofile vor der Auswahl zu prüfen.

Der Service Worker speichert nur eigene Dateien einschließlich lokaler Kartenlogik und der Offline-Grundkarte. Externe Kacheln werden bei Bedarf online in Leaflet angezeigt und nie vorab geladen. Ohne Kacheln zeichnet `Map.tsx` eine Grundkarte aus Natural Earth (Grenze, Flüsse, Seen, Siedlungsflächen, Fernstraßen, Orte). Sie ist grob generalisiert und dient nur der Orientierung. Straßengenau sind ausschließlich die OSRM-Korridore. Andere Abschnitte erscheinen gestrichelt als ungeprüfte Luftlinie oder Import. Es gibt keine automatische Nachlieferung von Offline-Änderungen an andere Geräte.

## Persistenz und Ausbau

`lichterhub-v3` speichert den Zustand als JSON, nach Aktionen und etwa alle fünf Sekunden. Ist noch kein v3 vorhanden, wird das alte v2-Schema übernommen. Der alte Schlüssel bleibt für die Rückkehr erhalten. Bestehende Anmeldungen werden übernommen. Um alle neuen Musterfahrer zu sehen, nach einem Export im Präsentationsstudio die Ausgangsdaten wiederherstellen. Kein automatischer Import des gesamten JSON-Exports. Bei erschöpftem localStorage erscheint ein Hinweis, weitere Änderungen bleiben gegebenenfalls nur im Speicher des Tabs.

Für einen Produktivbetrieb müssen Schreiboperationen und Zugriffskontrolle auf einen Server umziehen. Sinnvoll sind Postgres und PostGIS mit Organisations- und Veranstaltungskennungen, serverseitig kontrollierte Mitgliedschaften, transaktionale Teilnahme- und Check-in-Operationen sowie versionierte Ereignisse für WebSockets. Die öffentliche Projektion darf nur ausdrücklich freigegebene Inhalte und aggregierte Positionsdaten liefern. Eine Datenschutzprüfung und ein eigenes Sicherheitskonzept bleiben Voraussetzung.
