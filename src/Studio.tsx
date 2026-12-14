// Presentation studio: a product demo system for non-technical audiences.
import type { ReactNode } from 'react'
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

export const tours = {
  kurz: {
    title: 'Kurzvorstellung',
    time: '≈ 3 Min.',
    text: 'Acht Stationen vom Fund der Fahrt bis zum Abschluss. Ideal als Einstieg.',
    stops: [0, 1, 3, 6, 9, 12, 15, 16, 19],
  },
  standard: {
    title: 'Standardvorstellung',
    time: '≈ 10 Min.',
    text: 'Der vollständige Ablauf in 20 Schritten mit Panne, Leitstelle und Prognose.',
    stops: Array.from({ length: 20 }, (_, i) => i),
  },
  voll: {
    title: 'Ausführliche Vorführung',
    time: '≈ 30 Min.',
    text: 'Standardablauf, danach alle Vertiefungen nacheinander mit eigenem Startzustand.',
    stops: Array.from({ length: 20 }, (_, i) => i),
  },
} as const
export type TourMode = keyof typeof tours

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
  return (
    <div className="studio">
      <section className="studio-hero">
        <div>
          <span className="kicker">
            <Presentation /> Präsentationsstudio
          </span>
          <h1>LichterfahrtHUB in Aktion zeigen</h1>
          <p className="lead">
            Eine Plattform für Lichterfahrten in ganz Deutschland. Unabhängige Veranstalter planen ihre
            Konvois, Teilnehmer melden Fahrzeuge an und Zuschauer verfolgen die Fahrt live. Diese
            Vorführung nutzt ausschließlich fiktive Daten und eine lokale Simulation.
          </p>
        </div>
        <img src="./mark.svg" alt="" width="180" height="128" />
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
