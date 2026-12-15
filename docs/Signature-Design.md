# Signature-Design · Midnight Gold × Christmas Ruby

LichterfahrtHUB soll wie das Produkt einer Marke wirken: dunkel, warm, ruhig, mit Gold als Licht und Rubin als festlichem Akzent. Diese Seite beschreibt die Regeln, nach denen 0.6.2 gestaltet ist. Bewegung und Effektstufen: [Motion-System](Motion-System.md). Stand der 80 Maßnahmen: [Polish-Matrix](Polish-Matrix.md).

## Farben

| Rolle | Token | Wert |
|---|---|---|
| Nachtschwarz (Grund) | `--mg-black` | #050A12 |
| Navy | `--mg-navy` | #080F1C |
| Tiefe Fläche | `--mg-deep` | #101B2B |
| Fläche | `--mg-surface` | #142338 |
| Erhöhte Fläche | `--mg-elevated` | #1C2C40 |
| Champagner | `--mg-champagne` | #EAC775 |
| Gold | `--mg-gold` | #F5C45A |
| Tiefgold | `--mg-gold-dark` | #A98136 |
| Champagne Light | `--mg-champagne-light` | #FFE8B0 |
| Christmas Ruby | `--xm-ruby` | #8C1935 |
| Deep Burgundy | `--xm-burgundy` | #4A1020 |
| Festive Red | `--xm-festive` | #B52D45 |
| Warm Ivory | `--xm-ivory` | #FFF5E3 |
| Weiß | `--mg-white` | #F8FAFC |
| Silber | `--mg-silver` | #94A3B8 |

Regeln:

* **Gold führt.** Primäre Aktionen, aktive Zustände, Marke.
* **Rubin schmückt.** Lichterketten, Bokeh, Schein in Abschluss und Studio. Rubin trägt nie eine Information. Funktionales Rot (Vorfall, Fehler, Schlussfahrzeug, Löschen) bleibt ein eigenes, helleres Rot.
* **Grün nur für Status** (bestätigt, online, live).
* Saison „Klassisches Midnight Gold“ entfernt alle Weihnachtsdetails über `html[data-season='classic'] .xmas`.

## Marke

* **Bildmarke:** Traktor mit Lichtsternen auf einer Straße (`public/mark.svg`), seit 0.3.0 unverändert, damit sie wiedererkannt wird.
* **App-Icon** (`brand/icon.svg`): Bildmarke mit Goldverlauf auf tiefem Midnight-Verlauf, Lichterkette auf dem Kabinendach (Gold und Rubin im Wechsel), ein Rubinpunkt neben den Sternen. Daraus entstehen `192.png`, `512.png`, `apple-touch-icon.png` (180 px) und `maskable-512.png` (Inhalt in der 80-%-Schutzzone). `favicon.svg` mit abgerundeter Fläche.
* **Wortmarke:** „Lichterfahrt“ in Weiß, „HUB“ in Gold, darunter „DEUTSCHLAND“ gesperrt. Gesperrte Versalien nur hier und im Pass-Kennzeichen „Demo“.
* **Claim:** „Wir bringen Deutschland zum Leuchten.“
* Keine Emojis, kein Clipart, keine Weihnachtsmänner oder Tannenbaum-Symbole.

PNG-Icons neu erzeugen: `brand/*.svg` ändern, `node brand/render-icons.cjs` ausführen und die PNGs auf 256 Farben reduzieren (sonst rund 260 KB statt 16 KB je 512-px-Icon).

## Typografie

* Manrope Variable für alles. Überschriften 700–800, Fließtext 400–500.
* Keine Versalien mit großer Sperrung für Beschriftungen (in 0.6.2 aus 20 Regeln entfernt). Kleine Beschriftungen mindestens 12 px.
* Tabellarische Ziffern (`font-variant-numeric: tabular-nums`) überall, wo Zahlen sich ändern: Countdown, Uhrzeiten, Kennzahlen, Abschluss, Lautstärke.
* Keine Marketingfloskeln: Texte nennen, was passiert, und sagen ausdrücklich, wo Daten simuliert sind.

## Material

| Fläche | Einsatz |
|---|---|
| Nachtschwarz mit Goldkante | Marke, Pass, Studio, Abschluss |
| Navy-Verlauf mit feiner Linie | Karten, Panels in der öffentlichen Welt |
| Ruhige, flache Flächen | Portal, Teilnehmer, Routenplanung, Leitstelle |
| Weiß | ausschließlich QR-Code (Kontrast, Ruhezone) |

Glas (Unschärfe) nur dort, wo Inhalt dahinter liegt: Suchfeld im Hero, Kopfzeile. Radien: 16 px (`--r-md`) für Karten und Felder, 20 px (`--r-lg`) für große Flächen (in 0.6.2 von 24 px gesenkt).

## Atmosphäre

Ebenen in der Hero-Bühne, von hinten nach vorn: Foto, Abdunklung, Lichtdunst, Bokeh, Schnee (nur Cinematic), nasse Straße, Lichterkette, Text. Alle Deko-Ebenen sind `aria-hidden`, `pointer-events: none` und erscheinen erst nach dem ersten Zeichnen. Mobil liegen sie nur im Bildbereich oberhalb des Textes. Gemessener Kontrast des Hero-Texts mobil (98. Perzentil des Hintergrunds): Zeile über der Überschrift 8,0:1, Überschrift 7,8:1, Einleitung 6,6:1 (0.6.1: 7,4 / 7,7 / 6,5).

## Ereignisstimmung

Die Stimmung des Fahrt-Banners folgt dem Status und der zentralen Demo-Uhr:

| Phase | Darstellung |
|---|---|
| Vorbereitung | Lichterkette |
| Bald (unter 24 h) | Lichterkette, goldene Unterlinie |
| Live | Lichterkette, wandernde Lichtspur |
| Unterbrechung | keine Lichterkette, Bernsteinlinie |
| Beendet | Lichterkette, Abschluss „Danke für dieses Lichtermeer.“ mit Werten aus den Fahrtdaten |
| Entwurf | keine Deko |

## Leerzustände

Jeder Leerzustand hat eine eigene Linienillustration (Konvoi, Stern, Karte, Glocke, Haken), eine Überschrift, die den Zustand nennt, einen Satz mit Grund und, wo möglich, den nächsten Schritt als Schaltfläche. Kein Konfetti.

## Dialoge

Eigene Dialoge statt `confirm()`, `alert()` und `prompt()`: Symbol, Titel, Erklärung, Hauptaktion rechts (mobil oben, volle Breite). Destruktive Aktionen sind rot, der Fokus liegt zuerst auf „Abbrechen“. Escape und Klick auf den Hintergrund brechen ab, der Fokus kehrt zum auslösenden Element zurück. Immer nur ein Dialog gleichzeitig (Warteschlange). Systemdialoge für Installation, Kamera und Berechtigungen bleiben die des Browsers.
