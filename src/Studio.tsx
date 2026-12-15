// Presentation studio: a product demo system for non-technical audiences.
import { useState, type ReactNode } from 'react'
import {
  Play,
  Timer,
  Presentation,
  Compass,
  ChevronRight,
  RotateCcw,
  Eye,
  Building2,
  Radio,
  Flag,
  Globe,
  Download,
  ShieldAlert,
} from 'lucide-react'
import { TractorGlyph, StarGlyph } from './Brand'
import { scenes } from './Scenes'
import { roles } from './model'
import { tours, type TourMode } from './tours'
import { IntroArt } from './Signature'
import { fxLevel } from './effects'

const roleInfo = [
  [Eye, 'Fahrten finden, Zuschauerbereich wählen, Ankunft live verfolgen.'],
  [TractorGlyph, 'Garage, Anmeldung, digitaler Pass und Check-in.'],
  [Building2, 'Organisation, Teilnehmer, Aufstellung, Touren und Team.'],
  [Radio, 'Live-Karte, Vorfälle, Kommunikation und Prognosen.'],
  [Flag, 'Ein Posten, eine Aufgabe, große Statustasten.'],
  [Globe, 'Organisationen und Veranstaltungen deutschlandweit.'],
] as const

const benefits = [
  [
    'Veranstalter',
    'Anmeldungen per Mail, Listen in Tabellen, Absprachen per Messenger.',
    'Ein Arbeitsbereich für Anmeldung, Aufstellung, Route, Helfer und Leitstelle.',
  ],
  [
    'Teilnehmer',
    'Jedes Jahr dieselben Formulare und unklare Sammelpunkte.',
    'Fahrzeug einmal anlegen, in drei Schritten anmelden, Pass mit QR vorzeigen.',
  ],
  [
    'Zuschauer',
    'Lange Wartezeiten in der Kälte ohne Information über Verspätungen.',
    'Ankunftsprognose am gewählten Punkt und freigegebene Hinweise in Echtzeit.',
  ],
] as const

// Produktgeschichte: Perspektive, Kapitel, Fundstelle in der Demo (Standardschritt oder Szenario).
const story: [string, string, string][] = [
  ['Familie', 'Entdeckt die Lichterfahrt in ihrer Region', 'Schritt 1–2'],
  ['Fahrzeughalter', 'Meldet den geschmückten Traktor an', 'Schritt 3–4'],
  ['Veranstalter', 'Prüft und bestätigt die Anmeldung', 'Schritt 5–6'],
  ['Fahrzeughalter', 'Erhält den Teilnehmerausweis mit QR-Code', 'Digitaler Teilnehmerausweis'],
  ['Veranstalter', 'Teilt die Fahrzeuge in Gruppen ein', 'Konvoi-Designer'],
  ['Veranstalter', 'Bereitet die Route vor und prüft sie', 'Routenplanung mit Prüfstatus'],
  ['Einsatzleitung', 'Weist Streckenposten zu', 'Einsatzplanung'],
  ['Alle', 'Die Lichterfahrt startet', 'Schritt 8–11'],
  ['Teilnehmer', 'Eine Fahrzeugpanne wird gemeldet', 'Schritt 12'],
  ['Leitstelle', 'Übernimmt und koordiniert den Vorfall', 'Schritt 13–15'],
  ['Zuschauer', 'Sehen die aktualisierte Ankunft', 'Schritt 16–17'],
  ['Leitstelle', 'Gibt die Strecke frei, die Fahrt geht weiter', 'Schritt 18–19'],
  ['Alle', 'Die Veranstaltung endet erfolgreich', 'Schritt 20'],
]
const system: [string, string][] = [
  [
    'Website',
    'Öffentliche Termine, Karte, Live-Verfolgung und Zuschauerhinweise. Ohne Anmeldung nutzbar.',
  ],
  [
    'App für Teilnehmende und Helfer',
    'Garage, Anmeldung, Teilnehmerausweis, Check-in und Streckenposten. Heute als installierbare Web-App (PWA).',
  ],
  [
    'Organisationsplattform',
    'Assistent, Teilnehmerverwaltung, Konvoi, Route, Einsatzplanung und Leitstelle. Mehrere Organisationen getrennt.',
  ],
  [
    'Warum deutschlandweit gemeinsam',
    'Zuschauer finden alle Fahrten an einem Ort, Teilnehmende pflegen ihr Fahrzeug einmal, Veranstalter nutzen dieselben Werkzeuge statt eigener Listen.',
  ],
]

export function Studio({
  startTour,
  startScene,
  role,
  activeRole,
  reset,
  exportData,
  profile,
  time,
}: {
  startTour: (m: TourMode) => void
  startScene: (i: number) => void
  role: (i: number) => void
  activeRole: number
  reset: () => void
  exportData: () => void
  profile: ReactNode
  time: ReactNode
}) {
  const [intro, setIntro] = useState(0)
  return (
    <div className="studio">
      <section className="studio-hero">
        <div>
          <span className="kicker">
            <Presentation /> Präsentationsstudio
          </span>
          <h1>LichterfahrtHUB in Aktion zeigen</h1>
          <p className="studio-claim">
            <span>Eine Region.</span> <span>Ein gemeinsames Ziel.</span> <span>Hunderte Lichter.</span>{' '}
            <span>Eine Plattform, die alles verbindet.</span>
          </p>
          <p className="lead">
            Unabhängige Veranstalter planen ihre Konvois, Teilnehmer melden Fahrzeuge an und Zuschauer
            verfolgen die Fahrt live. Diese Vorführung nutzt ausschließlich fiktive Daten und eine lokale
            Simulation.
          </p>
        </div>
        <div className="studio-intro">
          <IntroArt replay={intro} still={fxLevel() === 'reduced'} />
          {fxLevel() !== 'reduced' && (
            <button className="text" onClick={() => setIntro((n) => n + 1)}>
              <RotateCcw /> Intro erneut abspielen
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="modes-title">
        <h2 id="modes-title">Vorführung wählen</h2>
        <div className="studio-modes">
          {(Object.keys(tours) as TourMode[]).map((m, i) => (
            <button key={m} className={'mode' + (i === 1 ? ' main' : '')} onClick={() => startTour(m)}>
              <span className="time">
                <Timer /> {tours[m].time}
              </span>
              <b>{tours[m].title}</b>
              <small>{tours[m].text}</small>
              <span className="go">
                <Play /> Starten
              </span>
            </button>
          ))}
          <button className="mode" onClick={() => role(0)}>
            <span className="time">
              <Compass /> Offen
            </span>
            <b>Freie Erkundung</b>
            <small>
              Ohne Führung durch alle Bereiche. Die Perspektive lässt sich jederzeit wechseln.
            </small>
            <span className="go">
              Erkunden <ChevronRight />
            </span>
          </button>
        </div>
        <p className="hint">
          <ShieldAlert /> Jeder Start setzt die Beispieldaten in diesem Browser zurück. So beginnt jede
          Vorführung mit demselben, reproduzierbaren Stand.
        </p>
      </section>

      <section aria-labelledby="story-title">
        <h2 id="story-title">Eine Lichterfahrt in 13 Kapiteln</h2>
        <p className="studio-lead">
          Die Standardvorstellung erzählt eine zusammenhängende Fahrt aus mehreren Perspektiven. Jedes
          Kapitel zeigt eine Funktion, die in der Demo tatsächlich ausgeführt wird.
        </p>
        <ol className="studio-story">
          {story.map(([who, text, where], i) => {
            const scene = scenes.findIndex((x) => x.title === where)
            return (
              <li key={text}>
                <span className="no">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <small>{who}</small>
                  <b>{text}</b>
                </span>
                {scene >= 0 ? (
                  <button className="text" onClick={() => startScene(scene)}>
                    Szenario „{where}“ <ChevronRight />
                  </button>
                ) : (
                  <em>{where}</em>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="system-title">
        <h2 id="system-title">Ein System für alle Beteiligten</h2>
        <div className="studio-system">
          {system.map(([title, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p className="hint">
          <ShieldAlert /> Alles läuft in dieser Demo lokal im Browser mit fiktiven Daten und simulierten
          Positionen. Für einen echten Einsatz fehlen Server, Anmeldung, echte Ortung und
          Betriebskonzept.
        </p>
      </section>

      <section aria-labelledby="value-title">
        <h2 id="value-title">Welche Probleme gelöst werden</h2>
        <div className="studio-value">
          {benefits.map(([who, before, after]) => (
            <article key={who}>
              <h3>{who}</h3>
              <p className="before">
                <small>Bisher</small>
                {before}
              </p>
              <p className="after">
                <small>Mit dem HUB</small>
                {after}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="scenes-title">
        <h2 id="scenes-title">Szenarien zur Vertiefung</h2>
        <ol className="studio-scenes">
          {scenes.map(({ title, icon: Icon, pages, help }, i) => (
            <li key={title}>
              <button onClick={() => startScene(i)}>
                <span className="glyph">
                  <Icon />
                </span>
                <span>
                  <b>{title}</b>
                  <small>{help[0]}</small>
                </span>
                <small className="len">{pages.length} Schritte</small>
                <ChevronRight />
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="roles-title">
        <h2 id="roles-title">Sechs Perspektiven, eine Plattform</h2>
        <div className="studio-roles">
          {roles.map((r, i) => {
            const [Icon, text] = roleInfo[i]
            return (
              <button key={r} aria-pressed={activeRole === i} onClick={() => role(i)}>
                <Icon size={22} />
                <b>{r}</b>
                <small>{text}</small>
              </button>
            )
          })}
        </div>
      </section>

      <section className="studio-tools" aria-labelledby="tools-title">
        <h2 id="tools-title">
          <StarGlyph size={20} /> Vorbereitung
        </h2>
        <div className="studio-tools-grid">
          <div>{profile}</div>
          {time}
          <ul className="checklist">
            <li>Seite einmal online laden, dann funktioniert die Vorführung auch offline.</li>
            <li>Ein eigenes Browserprofil für Vorführungen verwenden.</li>
            <li>Im selben Tab bleiben. Die Simulation läuft je Tab.</li>
            <li>Mit der Pause-Taste in der Führung Zeit für Fragen schaffen.</li>
          </ul>
          <div className="row">
            <button onClick={reset}>
              <RotateCcw /> Beispieldaten wiederherstellen
            </button>
            <button onClick={exportData}>
              <Download /> Datenexport
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
