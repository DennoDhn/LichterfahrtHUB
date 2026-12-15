# Motion-System · 0.6.2

Bewegung erklärt Zustände und gibt Rückmeldung. Sie verzögert keine Navigation, verdeckt keine Bedienelemente und meldet nie einen Erfolg vor dem Ergebnis. Alles läuft über `transform` und `opacity`, mit drei Ausnahmen: Bokeh nutzt `will-change: transform`, die Lichterkette ändert die Deckkraft von SVG-Kreisen, das Intro animiert SVG-Striche (`stroke-dashoffset`) und läuft deshalb nur auf Wunsch (Studio, „Intro ansehen“).

## Dateien und Zuständigkeit

| Datei | Zuständig für |
|---|---|
| `src/signature.css` | Tokens (Farben, Abstände, Radien, Bewegung) |
| `src/motion.css` | Mikrointeraktionen, Seitenübergang, Lade-, Leer-, Fehlerzustände, Dialogsystem, Effektstufen |
| `src/christmas.css` | Saison- und Atmosphäre-Ebene: Lichterketten, Hero-Atmosphäre, Ereignisstimmung, Abschluss, Rubinakzente |
| `src/effects.ts` | Effektstufe, Saison, Sichtbarkeit, Haptik, Einstellungen |
| `src/sound.ts` | Optionale synthetisierte Klänge |
| `src/Atmosphere.tsx` | `LightChain`, `HeroAtmosphere`, `ChainDivider` |
| `src/Signature.tsx` | `Modal`, `ask`/`AskHost`, `Loader`, `Failure`, `Boundary`, `Empty`, `IntroArt` |
| `src/intro.svg` | Intro-Grafik mit eigener, auf `.intro` begrenzter Animation |

Die Stylesheets werden in dieser Reihenfolge geladen: `style.css`, `premium.css`, `edition.css`, `signature.css`, `ops.css`, `motion.css`, `christmas.css`. Spätere Dateien überschreiben nur, was in ihrer Zuständigkeit liegt.

## Tokens

| Token | Wert | Verwendung |
|---|---|---|
| `--d-press` | 100 ms | Druckfeedback |
| `--d-hover` | 160 ms | Hover, Fokus, Farbwechsel |
| `--d-comp` | 220 ms | Komponenten (Tab-Indikator, Badges, Balken) |
| `--d-sheet` | 300 ms | Dialoge und Bottom Sheets |
| `--d-page` | 260 ms | Seitenübergang |
| `--d-atmo` | 24 s | Langsame Atmosphäre (Bokeh) |
| `--stagger` | 45 ms | Versatz gestaffelter Karten |
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | Einblenden |
| `--ease-std` | `cubic-bezier(.3, .7, .3, 1)` | Standard |
| `--ease-in` | `cubic-bezier(.5, 0, .75, 0)` | Ausblenden |
| `--lift` / `--rise` | −2 px / 8 px | Anheben, Einblendweg |

Die Kurven überschwingen nicht. Kein Element springt über sein Ziel hinaus.

## Effektstufen

`html[data-fx]` trägt die aktive Stufe, `html[data-season]` die Saison.

| Stufe | Atmosphäre | Funktionale Animationen | Wann automatisch |
|---|---|---|---|
| Cinematic | Bokeh (9), Schnee, Lichterketten, Lichtspuren | ja | mehr als 4 Kerne und mehr als 4 GB bzw. unbekannt |
| Ausgewogen | Bokeh (4), Lichterketten, kein Schnee | ja | höchstens 4 Kerne oder höchstens 4 GB |
| Leistung | statische Ebenen, keine Dauerbewegung | ja | Datensparmodus oder Median über 34 ms je Bild |
| Reduzierte Bewegung | keine Deko-Bewegung, Übergänge 1 ms | Zustandswechsel ohne Bewegung | Systemvorgabe `prefers-reduced-motion` (gilt immer) |

Gemessen wird einmal, 1,5 s nach dem Start im Leerlauf, rund 90 Bilder lang und nur bei sichtbarem Tab. Ein User-Agent wird nicht ausgewertet. Die Wahl in „Darstellung“ gilt über Neuladen und Updates hinweg (`lichterhub-fx`). Ungültige gespeicherte Werte fallen auf die Standardwerte zurück.

Pausen: Ein verborgener Tab setzt `html[data-hidden]`, Ebenen außerhalb des Bildes erhalten `.offscreen` (`IntersectionObserver`). Beides hält Animationen an.

## Wo was läuft

| Bereich | Bewegung |
|---|---|
| Öffentliche Markenwelt (Startseite, Fahrt, Studio) | Atmosphäre, Lichterketten, Lichtspur bei Live-Fahrten |
| Portal, Teilnehmer, Routenplanung, Leitstelle, Posten | keine festliche Bewegung; nur Rückmeldungen, Tab-Indikator, Live-Puls auf der Karte |
| Unterbrechung (Signalverlust, Pause) | keine Lichterkette, sachliche Bernsteinlinie; Marker ohne Puls |
| Vorfälle, Warnungen, medizinische Lagen | kein Signature-Moment, kein Klang |

## Mikrointeraktionen

Druck (`scale(.97)`, 100 ms), goldene Hover-Kante, Fokusring in Gold, animierter Haken in Checkboxen, kurzes Nachfedern ungültiger Felder (`aria-invalid`), Tab-Indikator, weiche Badge- und Balkenwechsel, Meldungen gleiten von unten ein. Navigation wartet nie auf eine Animation.

## Seitenübergang

Beim Start keine Einblendung (kein Verzögern des ersten Inhalts). Ab der ersten Navigation blendet `main` in 260 ms ein, Karten folgen gestaffelt. Neue Seiten beginnen oben; Zurück und Vorwärts stellen die gemerkte Position wieder her (`history.scrollRestoration = 'manual'`, Positionen je Adresse in dieser Sitzung). Die View Transitions API wird nicht verwendet: `main` wird je Seite neu aufgebaut, und die Einblendung per CSS reicht ohne Browserweiche.

## Signature-Momente

| Moment | Rückmeldung |
|---|---|
| Update übernommen | Meldung „Aktualisiert auf Version …“, Signatur-Klang |
| Pass ausgestellt | Signatur-Klang, Haptik, einmaliger Glanz am Passkopf |
| Teilnahme bestätigt | Bestätigungsklang |
| Check-in | Klang und Haptik erst nach erfolgreichem Check-in |
| Fahrtstart | Lichtspur am Banner, optionaler Klang |
| Fahrtende | Abschluss „Danke für dieses Lichtermeer.“, optionaler Klang |
| Präsentation beendet | optionaler Klang |

Klänge und Haptik sind standardmäßig aus und erfordern das Einschalten in „Darstellung“. Jede Information bleibt ohne Ton, Vibration und Bewegung sichtbar.

## Startbild

Das Startbild steht im HTML, damit es ohne JavaScript erscheint. Es blendet erst nach 350 ms ein; startet die App schneller, ist es nie zu sehen. Beim ersten Rendern blendet es in 0,26 s aus und wird entfernt. Es fängt keine Eingaben ab und ist für Hilfstechnik verborgen. Nach 10 s ohne App zeigt es „Der Start dauert länger als üblich.“ und „Neu laden“.

Messung (Lighthouse, mobil simuliert): Mit animiertem Startbild stieg die Total Blocking Time von rund 130 auf 200–250 ms, weil der früh sichtbare Inhalt den App-Start in das Messfenster verschob und die SVG-Animationen im Haupt-Thread liefen. Deshalb ruht die Grafik im Startbild; nur die Goldspur bewegt sich, und zwar im Compositor. Die volle Sequenz bleibt für das Studio und „Intro ansehen“.
