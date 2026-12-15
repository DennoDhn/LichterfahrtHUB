# Release 0.6.1 · Onboarding, PWA-Installation und Updates

Stand 15.12.2026. Branch `develop/0.6.1` auf Basis von 0.6.0 (`70b238b`). Kein neues Fachmodul. Neu sind der Einstieg für Erstbesucher, eine geräteabhängige Installationsanleitung, eine kontrollierte Aktualisierung und ein Systembereich. Details im [Changelog](../CHANGELOG.md).

## Was sich ändert

| Bereich | 0.6.0 | 0.6.1 |
|---|---|---|
| Erster Besuch | Startseite ohne Einordnung | Willkommensfenster: Kurzbeschreibung, Beispieldaten, lokale Simulation, keine Registrierung, „Geführte Präsentation starten“, „Selbst erkunden“, „Nicht erneut anzeigen“ |
| Vorhandene Demodaten | Führungsstart über das Studio mit Browserdialog `confirm()` | Rückfrage im eigenen Fenster, „Zurück“ ändert nichts |
| Installation | Hinweis im README, sonst Browsermenü | Anleitung je Gerät und Browser, Systemdialog wo vorhanden, Menüeintrag, Profil, Einstellungen, Fußzeile |
| Service Worker | `skipWaiting` und `clients.claim` sofort: eine geöffnete Seite konnte Dateien zweier Builds mischen | Neuer Build wartet, Übernahme nur auf Wunsch, genau ein Neuladen |
| Version | von Hand in `Platform.tsx` und Fußzeile | zur Buildzeit erzeugt: Version, Edition, Build-ID (Version, Commit, Zeitpunkt) |
| Systeminformationen | Version im Admin-Bereich | Abschnitt „App und System“ in Profil und Einstellungen |

## Umsetzung

* **`vite.config.js`** erzeugt `__APP_INFO__` (Name, Edition, Version aus `package.json`, Build-ID `Version-Commit-JJJJMMTTHHMM`, Zeitpunkt) und schreibt `version.json`. `APP_VERSION` und `BUILD_ID` können für Testbuilds gesetzt werden.
* **`sw.template.js` / `cache.js`**: Ein Service Worker gehört zu genau einem Build (Cache `lh-<Build-ID>`). Er lädt beim Installieren alle Dateien am HTTP-Cache vorbei (`cache: 'reload'`), damit kein älteres `index.html` in den neuen Cache gerät. Er aktiviert sich erst nach der Nachricht `activate-update`. Beim Aktivieren löscht er nur andere Caches mit dem Präfix `lh-`. Seitenaufrufe erhalten das `index.html` des eigenen Builds; `version.json` kommt immer aus dem Netz.
* **`src/release.ts`**: Registrierung, Erkennung eines wartenden Builds, Prüfung alle 30 Minuten und auf Knopfdruck, Übernahme. Vor der Übernahme wird der Demo-Zustand sofort gespeichert. Das Neuladen nach `controllerchange` ist über `sessionStorage` auf einmal begrenzt. Sperren: laufende Präsentation oder Szenario, geöffnetes Eingabefenster.
* **`src/install.ts`**: reine, getestete Erkennung (`detect`, `method`, `mayNudge`) plus Laufzeit (`beforeinstallprompt` früh abfangen, `appinstalled`, `display-mode`). Vorrang haben Merkmale: vorhandenes Ereignis, `display-mode: standalone`, `navigator.standalone`, Touch-Punkte (iPadOS meldet sich als Mac). Der User-Agent dient nur für Plattformname und In-App-Browser.
* **`src/Onboarding.tsx`** (nachgeladen, 14,5 KB / 5,1 KB gzip): Willkommen, Installationsanleitung, Update-Hinweis, Systembereich. Alle Fenster sind `<dialog>` mit `showModal`: Fokus bleibt im Fenster, Escape schließt, der Fokus kehrt zurück. Auf dem Smartphone erscheinen sie als Bottom Sheet mit Safe-Area-Abstand, ab 700 px als zentriertes Fenster. Schaltflächen sind mindestens 44 px hoch. Die Schritt-Symbole sind SVG (Lucide), es gibt keine Emojis. Bei reduzierter Bewegung entfallen die Animationen.
* **Anzeigeregeln** (`lichterhub-ui`, getrennt von den Demodaten): Das Willkommensfenster erscheint ohne „Nicht erneut anzeigen“ einmal je Sitzung, nie während einer Vorführung. Der Installationshinweis erscheint automatisch höchstens einmal je Sitzung, erst nach drei Seitenwechseln oder 45 Sekunden, nie zusammen mit dem Willkommensfenster, einem anderen Dialog oder während einer Vorführung. Er erscheint auch nicht, wenn die App installiert ist, der Browser keine Installation kennt oder am Desktop ohne Systemdialog nur das Browsermenü bleibt. „Vielleicht später“ setzt ihn sieben Tage aus, ein abgelehnter Systemdialog 30 Tage, „Nicht mehr vorschlagen“ dauerhaft. Im Systembereich lässt sich das zurücknehmen.

### Installationswege

| Erkannt | Anzeige |
|---|---|
| Läuft als installierte App | „Läuft bereits als installierte App“, kein Hinweis |
| In-App-Browser (Instagram, Facebook, Messenger, WhatsApp, LINE, TikTok, LinkedIn, Snapchat, Pinterest, X, Google-App, Android-WebView) | Im Systembrowser öffnen, „Link kopieren“ |
| `beforeinstallprompt` vorhanden (Chrome, Edge, Samsung Internet, Opera) | „App jetzt installieren“ öffnet den Systemdialog nach dem Klick; Ergebnis wird angezeigt |
| iPhone, iPad (auch mit Desktop-Kennung) | Teilen-Menü → Zum Home-Bildschirm → Als Web-App öffnen (falls angezeigt) → Hinzufügen; Text je Safari, Chrome, anderer Browser und iPad |
| Android ohne Ereignis | Browsermenü → App installieren bzw. Samsung „Seite hinzufügen zu“ |
| Safari auf dem Mac | Ablage → Zum Dock hinzufügen |
| Chrome, Edge am Desktop ohne Ereignis | Symbol in der Adressleiste oder Menü |
| Sonst (z. B. Firefox Desktop) | Hinweis, dass dieser Browser keine Installation anbietet |

Es gibt keine vorgetäuschte automatische Installation. Auf iPhone und iPad kann ein normaler Browser-Tab nicht erkennen, ob die App schon auf dem Home-Bildschirm liegt. Der Systembereich sagt das.

## Tests

### Automatisiert, Chromium 1243 headless (alle tatsächlich ausgeführt)

| Prüfung | Ergebnis |
|---|---|
| `npm run lint`, `prettier --check src tests`, strikter Typecheck | ohne Befund |
| `vitest` | 23/23, davon 6 neu in `tests/install.test.ts`: iPhone Safari/Chrome, iPadOS als MacIntel mit Touch (und ohne Touch als Mac), Android mit und ohne Systemdialog, Samsung, In-App (Instagram, Facebook, WebView), Desktop Edge/Chrome/Firefox, Installationsstatus über `display-mode`, `navigator.standalone` und Android-Referrer, alle Anzeigeregeln |
| `tests/pwa.js` (neu) | 16 Abläufe unter `/LichterfahrtHUB/`, siehe unten |
| `tests/browser.js` | OK, lokal und Unterpfad |
| `tests/organization.js` | 17 Szenarien OK, lokal und Unterpfad |
| `tests/signature.js` | OK, lokal und Unterpfad |
| `tests/workflows.js` | 23 Abläufe, axe-core ohne Befund, Versionsprüfung 0.6.1, lokal und Unterpfad |
| `tests/pages.js` | OK gegen den lokalen Unterpfad (Build, Service Worker, Scope, Offline, 17 Szenarien) |
| Bildlauf `tests/visual.js` | siehe Abschnitt Bildlauf |

Abläufe in `tests/pwa.js`:

1. Erster Besuch: Willkommensfenster mit allen Hinweisen, Escape schließt, nicht erneut in derselben Sitzung, wieder im neuen Tab. axe-core ohne Befund.
2. „Nicht erneut anzeigen“ bleibt dauerhaft.
3. Präsentation aus dem Fenster; nach Neuladen läuft sie weiter, ohne Willkommensfenster. Mit eigenen Daten: Rückfrage, „Zurück“ ändert nichts, danach Beispieldaten und Start.
4. iPhone (Geräteprofil iPhone 13): vier Schritte über das Teilen-Menü, kein Systemdialog-Knopf, Bottom Sheet am unteren Rand, iOS-Hinweis im Systembereich, axe-core ohne Befund.
5. iPad mit Mac-Kennung, `platform = MacIntel`, fünf Touch-Punkte: als iPad erkannt.
6. Automatischer Hinweis nicht sofort, nach Nutzung ja; „Vielleicht später“ setzt ihn mindestens sechs Tage aus, auch im neuen Tab.
7. „Nicht mehr vorschlagen“ bleibt und lässt sich zurücknehmen; während einer Präsentation kein Hinweis.
8. Android (Pixel 7) mit nachgebildetem `beforeinstallprompt`: Systemdialog erst nach Klick, Ergebnis, `appinstalled` setzt den Status, danach kein Installationsknopf.
9. Abgelehnter Systemdialog: 30 Tage ausgesetzt.
10. Android ohne Ereignis: Anleitung über das Browsermenü.
11. `display-mode: standalone`: „Installierte App“, kein Knopf, kein automatischer Hinweis.
12. Instagram-In-App-Browser: Anleitung zum Öffnen im Browser, „Link kopieren“.
13. Menüeintrag mobil schließt das Menü und öffnet das Sheet; Fußzeile am Desktop.
14. Systembereich zeigt Name, Edition, Version und Build-ID aus `version.json`, Modus, Online, „Offline-Speicher aktiv“. Scope endet auf `/LichterfahrtHUB/`. „Diese Version ist aktuell.“ Offline: Neuladen, Seitenwechsel und Aufruf mit Suchparameter aus dem Cache; Prüfung meldet „Offline“.
15. Zwei Builds: Der Test baut zusätzlich `0.6.2-test` mit anderer Build-ID und liefert ihn nach Build A aus. Ergebnis: Hinweis mit beiden Versionen, Seite läuft weiter mit Build A. Während einer Präsentation kein Hinweis, Übernahme gesperrt mit Begründung. Danach „Jetzt aktualisieren“: genau ein Neuladen, Fußzeile zeigt Build B, alle geladenen Skripte und Stile stammen aus Build B, nur noch der Cache `lh-<Build B>`, Demodaten (geänderter Name, Favorit, zusätzliches Fahrzeug) und Hinweis-Einstellungen unverändert. Ein weiteres Neuladen löst keine Schleife aus. axe-core für Update-Hinweis und Systembereich ohne Befund.
16. „Später“ blendet den Hinweis für die Sitzung aus; die Seite bleibt bei Build A.

Während aller Abläufe gab es keinen Laufzeitfehler und keinen Browserdialog (`alert`, `confirm`): Der Test bricht bei jedem ab.

### Simulation, nicht Gerät

Die Geräteabläufe 4 bis 12 laufen in **Chromium** mit fremdem User-Agent, Viewport, Touch-Merkmalen und nachgebildeten Ereignissen. Sie prüfen die Erkennung und die Oberfläche, nicht das Verhalten von Safari oder des echten Installationsdialogs. Safari kennt kein `beforeinstallprompt`; das stimmt mit der Simulation überein, ist aber nicht auf einem Gerät gemessen.

### Physische Geräte

**Nicht durchgeführt.** In dieser Umgebung gibt es kein iPhone, iPad, Android-Gerät und keinen Desktop-Safari. Daher ist keine echte Installation als bestanden dokumentiert.

### Korrekturen an bestehenden Tests

* `tests/signature.js`: `waited + delay >= 6` verglich eine Summe zweier Gleitkommazahlen exakt. In etwa jedem dritten Lauf ergab sie 5,9999… Jetzt mit Toleranz 1e-6. Die Ursache liegt im Test, die Werte der Anwendung sind unverändert.
* `tests/pages.js` erwartete noch 7 Szenarien (Stand 0.4.0), seit 0.5.0 sind es 17.
* Bestehende Browser-Tests setzen über `addInitScript` die Hinweis-Einstellungen, damit Willkommen und Installation die alten Abläufe nicht überdecken. Beide sind in `tests/pwa.js` abgedeckt.

### Bildlauf

`tests/visual.js` in acht Breiten (320, 360, 390, 430, 768, 1024, 1280, 1440) unter `/LichterfahrtHUB/`: 280 Aufnahmen (30 Ansichten und 5 Dialoge je Breite), kein Überlauf, keine Laufzeitfehler. Willkommen, Installationsanleitungen (iPhone, Android, In-App, Desktop), Update-Hinweis und Systembereich wurden zusätzlich aus `tests/pwa.js` aufgenommen (`SHOTS=Ordner`) und durchgesehen. Dabei fielen drei Mängel auf, die behoben und erneut geprüft wurden: Der Update-Hinweis war mobil durch eine ältere `aside`-Regel nach links verschoben. Der Untertitel im goldenen Knopf hatte zu wenig Kontrast. Der Kopf der Installationsanleitung brauchte Abstand zum Text.

### Leistung

| Datei (gzip -9) | 0.6.0 | 0.6.1 |
|---|---|---|
| Einstieg JS | 426 017 B / 138 329 B | 433 496 B / 140 540 B |
| Einstieg CSS | 118 587 B / 27 819 B | 124 840 B / 29 043 B |
| Onboarding (nachgeladen) | – | 14 480 B / 5 134 B |

Das Einstiegsbundle wächst um 2,2 KB gzip: Erkennung, Update-Steuerung und Anzeigeregeln müssen beim Start laufen, damit kein `beforeinstallprompt` verloren geht. Die Oberflächen liegen im nachgeladenen Chunk.

Lighthouse 12 (lokal, Chromium, Startseite unter `/LichterfahrtHUB/`, gzip-Server, Standarddrosselung). 0.6.0 und 0.6.1 wurden abwechselnd im selben Durchgang gemessen:

| | 0.6.0 | 0.6.1 |
|---|---|---|
| Mobil Performance | 93 / 98 | 91 / 93 / 97 / 92 |
| Mobil FCP | 1,7 s | 1,9–2,1 s |
| Mobil LCP | 1,8–1,9 s | 2,2–3,0 s |
| Desktop Performance | – | 100 |
| Barrierefreiheit / Best Practices | 100 / 100 | 100 / 100 |

Die mobile Bewertung liegt im Mittel etwa vier Punkte niedriger. Lighthouse startet mit leerem Profil und misst daher den Erstbesuch mit Willkommensfenster, dessen Chunk nachgeladen wird. Dazu kommen 3,4 KB gzip mehr JS und CSS beim Start. Die Streuung zwischen Läufen ist ähnlich groß wie der Unterschied. Eine Messung der Live-Seite war nicht möglich.

## Ansichten

Aufnahmen aus `tests/pwa.js` (Chromium, simulierte Geräte):

| Willkommen 390 px | iPhone | Android mit Systemdialog | In-App-Browser |
|---|---|---|---|
| ![Willkommen](vergleich061/willkommen-390.jpg) | ![iPhone](vergleich061/install-iphone.jpg) | ![Android](vergleich061/install-android.jpg) | ![In-App](vergleich061/install-inapp.jpg) |

| Update-Hinweis | Systembereich | Desktop |
|---|---|---|
| ![Update](vergleich061/update-hinweis.jpg) | ![System](vergleich061/systembereich.jpg) | ![Desktop](vergleich061/install-desktop.jpg) |

## Bekannte Grenzen

* **iOS/iPadOS**: Installation nur manuell über das Teilen-Menü. Ein Browser-Tab erkennt eine vorhandene Installation nicht; der Hinweis kann daher im Browser weiter erscheinen, bis er zurückgestellt oder abgelehnt wird. Die Lage des Teilen-Symbols wechselt zwischen iOS-Versionen; die Texte nennen beide üblichen Orte.
* **In-App-Browser** werden über Kennungen erkannt. Neue oder unbekannte Apps erscheinen als normaler Browser.
* **Übergang von 0.6.0**: Eine geöffnete 0.6.0-Seite kennt den neuen Update-Hinweis noch nicht. Der neue Service Worker wartet dort, bis alle Tabs der Seite geschlossen sind, und übernimmt dann beim nächsten Öffnen. Ab 0.6.1 läuft jede weitere Aktualisierung über den Hinweis.
* **Mehrere Tabs**: „Jetzt aktualisieren“ in einem Tab übernimmt für alle Tabs. Die anderen Tabs laden ebenfalls einmal neu, ihr letzter Stand bis zur periodischen Speicherung (alle 5 Sekunden) kann fehlen. Die Simulation war schon bisher nicht für mehrere Tabs ausgelegt.
* **Firefox, WebKit**: keine automatisierten Läufe (nur Chromium im Container).
* **Browserdialoge an anderer Stelle**: Alle neuen Fenster sind eigene Dialoge. Bestehende Sicherheitsabfragen in Assistent, Teilnehmerliste, Tourenplanung, Garage, Administration und beim Neustart über Studio oder Demo nutzen weiterhin Browserdialoge (zehn `confirm()`, ein `alert()` beim doppelten Demo-Kennzeichen, ein `prompt()` beim Teilen ohne Zwischenablage). Sie umzustellen hätte zwölf Stellen in fünf Modulen und vier Testsuiten betroffen und wurde für diesen Patch nicht vorgenommen.

## Veröffentlichung

* `develop/0.6.1` übertragen. `main` per Fast-Forward von `70b238b` auf `edd902b` (Veröffentlichungscommit mit Build `0.6.1-29f0100-202612150600` in der Repository-Wurzel). Keine Umschreibung der Historie.
* Vor dem Push wurde genau der Inhalt dieses Commits (`git archive`) unter `/LichterfahrtHUB/` ausgeliefert und mit `signature.js`, `browser.js` und `pages.js` geprüft: alle OK. Alle 42 Einträge der Precache-Liste des Service Workers existieren. Veraltete gehashte Dateien der 0.6.0 sind entfernt.
* Tag `v0.6.1` liegt annotiert lokal auf `edd902b`. Ein einzelner Push-Versuch (`git push origin v0.6.1`) brach mit „unexpected disconnect while reading sideband packet“ ab, wie zuvor bei `v0.4.0` bis `v0.6.0`. Danach keine weiteren Versuche. Nachholen von einem anderen Rechner: `git push origin v0.4.0 v0.5.0 v0.6.0 v0.6.1`.
* `dennodhn.github.io` ist aus dieser Umgebung nicht erreichbar. Push erfolgreich, Build lokal geprüft, Live-Deployment **nicht verifiziert**.

## Noch manuell zu prüfen

* iPhone mit Safari (iOS 17 und 18): Willkommen, Anleitung, tatsächliches „Zum Home-Bildschirm“, Start als App ohne Installationshinweis, Offline-Start.
* iPad mit Safari (Desktop-Kennung): Erkennung als iPad.
* Android mit Chrome: echter Systemdialog, `appinstalled`, Start aus dem Startbildschirm. Samsung Internet.
* Instagram- oder WhatsApp-Link auf einem Smartphone: Hinweis zum Öffnen im Browser.
* Desktop Chrome/Edge: Installationssymbol, installierte App. Safari auf dem Mac: „Zum Dock hinzufügen“.
* Live-Seite nach dem Deployment: Fußzeile mit 0.6.1 und Build-ID; anschließend ein weiteres Deployment, um den Update-Hinweis auf echten Geräten zu sehen.
