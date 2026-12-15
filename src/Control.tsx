// Leitstelle (wird bei Bedarf nachgeladen).
import { useEffect, useState, lazy, type ReactNode } from 'react'
import {
  Radio,
  Flag,
  Clock,
  Maximize,
  Minimize,
  TriangleAlert,
  Route,
  UsersRound,
  Truck,
  MessageSquare,
  Settings2,
  Siren,
  Navigation,
  CheckCircle2,
  MapPinned,
} from 'lucide-react'
import { timeline } from './model'
import { profiles, placed, driver, numberOf } from './organization'
import { clock, fleet } from './convoy'
import { type Work, carName } from './work'
import { activate } from './Tours'
import { Posts } from './Dispatch'
const Atlas = lazy(() => import('./Map'))
export function Dispatch({
  w,
  controls,
  picker,
  cases,
  feed,
  focus,
  setFocus,
  trigger,
  chain,
}: {
  chain: ReactNode
  w: Work
  controls: ReactNode
  picker: ReactNode
  cases: ReactNode
  feed: ReactNode
  focus: number
  setFocus: (n: number) => void
  trigger: () => void
}) {
  const { db, e, go, save } = w,
    [tab, show] = useState(0),
    [full, zoom] = useState(false),
    [view, setView] = useState('Gesamt')
  const line = timeline(e.route, e.pace),
    slots = fleet(e),
    head = slots[0],
    tail = slots.at(-1)!,
    next = line.find((a) => a.min > e.elapsed)
  const open = e.issues.filter((a) => !['Gelöst', 'Abgeschlossen'].includes(a.status)).length
  const progress = Math.round((head.pos.km / (line.at(-1)!.km || 1)) * 100)
  const checked = placed(e).filter((a) => a.state === 'Eingecheckt')
  const tabs = ['Vorfälle', 'Funk & Ticker', 'Posten', 'Fahrzeuge']
  useEffect(() => {
    show(db.scenario === 4 || db.scenario === 14 ? 2 : db.step === 15 ? 1 : 0)
    if (db.scenario === 15) setView(db.slide ? 'Vorfall' : 'Karte')
  }, [db.step, db.scenario, db.slide])
  useEffect(() => {
    const exit = () => {
      if (!document.fullscreenElement) zoom(false)
    }
    document.addEventListener('fullscreenchange', exit)
    return () => document.removeEventListener('fullscreenchange', exit)
  }, [])
  const current = tab
  function fullscreen() {
    zoom(!full)
    if (document.fullscreenElement) document.exitFullscreen()
    else if (!full) document.documentElement.requestFullscreen?.().catch(() => {})
  }
  const views = ['Gesamt', 'Karte', 'Fahrzeug', 'Vorfall', 'Posten', 'Vollbild'] as const
  function pickView(v: (typeof views)[number]) {
    if (v === 'Vollbild') return fullscreen()
    setView(v)
    if (v === 'Vorfall' || v === 'Gesamt' || v === 'Karte') show(0)
    if (v === 'Posten') show(2)
    if (v === 'Fahrzeug') show(3)
  }
  const focusSlot = focus <= -2 ? slots[-2 - focus] : undefined
  return (
    <section className={'dispatch view-' + view.toLowerCase() + (full ? ' expanded' : '')}>
      <div className="commandbar">
        <h2>
          <Radio /> Leitstelle
        </h2>
        {picker}
        <span className={'signal ' + (e.lost ? 'bad' : '')}>
          {e.status !== 1
            ? 'Bereitschaft'
            : e.lost
              ? 'GPS unterbrochen'
              : e.paused
                ? 'Pausiert'
                : 'GPS verbunden'}{' '}
          · Demo
        </span>
        <button onClick={() => go('portal')}>Portal</button>
        <button aria-label="Leitstelle Vollbild" onClick={fullscreen}>
          {full ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <div className="seg view-switch" role="group" aria-label="Ansicht der Leitstelle">
        {views.map((v) => (
          <button
            key={v}
            aria-pressed={v === 'Vollbild' ? full : view === v}
            onClick={() => pickView(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="telemetry">
        {[
          [Navigation, 'Fortschritt', progress + ' %'],
          [Truck, 'Eingecheckt', checked.length],
          [Route, 'Konvoi', Math.round((head.pos.km - tail.pos.km) * 1000) + ' m'],
          [Radio, 'Spitze', head.velocity + ' km/h'],
          [Clock, 'Verzögerung', '+' + Math.ceil(e.waited + e.delay) + ' min'],
          [TriangleAlert, 'Offen', open],
        ].map(([Icon, l, v]) => {
          const Glyph = Icon as typeof Truck
          return (
            <div key={String(l)}>
              <Glyph />
              <span>
                <small>{String(l)}</small>
                {String(v)}
              </span>
            </div>
          )
        })}
      </div>
      <div className="field-actions">
        <button
          onClick={() => {
            show(0)
            document.querySelector('.console')?.scrollIntoView()
          }}
        >
          <TriangleAlert /> Vorfälle · {open}
        </button>
        <button
          onClick={() => {
            show(1)
            document.querySelector('.console')?.scrollIntoView()
          }}
        >
          <MessageSquare /> Funk
        </button>
        <button onClick={() => w.open('Vorfall')}>
          <Siren /> Melden
        </button>
      </div>
      <div className="commandgrid">
        <section>
          <div className="mapcaption">
            <small>
              <MapPinned /> {e.activeTour} · {e.city}
            </small>
            <b>
              {e.lost
                ? 'Position veraltet'
                : next
                  ? next.name + ' · ' + clock(e.start, next.min + e.delay + e.waited)
                  : 'Ziel erreicht'}
            </b>
          </div>
          {!e.off.includes('Tracking') ? (
            <Atlas ride={e} focus={focus} staff />
          ) : (
            <p>Tracking deaktiviert</p>
          )}
          <div className="tracks">
            {slots.map((a, i) => (
              <button
                key={i}
                aria-pressed={focus === -2 - i}
                disabled={e.status !== 1 || e.off.includes('Tracking')}
                onClick={() => setFocus(-2 - i)}
              >
                <span>
                  {a.title}
                  {a.items ? ' · ' + a.items : ''}
                  <small>
                    {a.pos.km.toFixed(2).replace('.', ',')} km
                    {i > 0 &&
                      ' · ' +
                        Math.max(0, Math.round((slots[i - 1].pos.km - a.pos.km) * 1000)) +
                        ' m dahinter'}
                  </small>
                </span>
                <b>{e.lost ? 'Signal fehlt' : a.velocity + ' km/h'}</b>
              </button>
            ))}
          </div>
          {view === 'Fahrzeug' && (
            <div className="panel slot-detail" role="region" aria-label="Fahrzeugdetail">
              {focusSlot ? (
                <>
                  <h3>{focusSlot.title}</h3>
                  <dl className="case-facts">
                    <div>
                      <dt>Position</dt>
                      <dd>{focusSlot.pos.km.toFixed(2).replace('.', ',')} km ab Start</dd>
                    </div>
                    <div>
                      <dt>Tempo</dt>
                      <dd>{focusSlot.velocity} km/h</dd>
                    </div>
                    <div>
                      <dt>Fahrzeuge</dt>
                      <dd>{focusSlot.items || '–'}</dd>
                    </div>
                    <div>
                      <dt>Datenquelle</dt>
                      <dd>Simulation</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p>Spitze, Gruppe oder Schluss oben auswählen, um die Position zu verfolgen.</p>
              )}
            </div>
          )}
        </section>
        <section className="console">
          <div className="switches">
            {tabs.map((l, i) => (
              <button key={l} aria-pressed={current === i} onClick={() => show(i)}>
                {l}
              </button>
            ))}
          </div>
          {current === 0 ? (
            <>
              {cases}
              <div className="panel">
                <h3>
                  <Flag /> Nächste Durchfahrten
                </h3>
                {line
                  .filter((a) => a.min > e.elapsed)
                  .slice(0, 3)
                  .map((a, i) => (
                    <div className="line" key={i}>
                      {a.name}
                      <b>{e.lost ? '–' : clock(e.start, a.min + e.waited + e.delay)}</b>
                    </div>
                  ))}
                {!e.off.includes('Posten') && (
                  <>
                    <button className="line" onClick={() => show(2)}>
                      <CheckCircle2 />
                      {e.posts.filter((a) => a.state === 'Einsatzbereit').length} / {e.posts.length}{' '}
                      Posten bereit
                    </button>
                    {e.posts.map((post, i) => (
                      <button
                        className="line post-link"
                        key={i}
                        onClick={() => {
                          setFocus(post.point)
                          document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
                        }}
                      >
                        <span>
                          P{i + 1} · {line[post.point].name}
                          <small>
                            {profiles[post.user]} · {post.team}
                          </small>
                        </span>
                        <strong>{post.state}</strong>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </>
          ) : current === 1 ? (
            feed || <p>Meldungen deaktiviert</p>
          ) : current === 2 ? (
            e.off.includes('Posten') ? (
              <p>Posten deaktiviert</p>
            ) : (
              <Posts w={w} dispatch />
            )
          ) : (
            <div className="panel">
              <h3>
                <UsersRound /> Aufstellung · {placed(e).length}
              </h3>
              {e.groups
                .flatMap((g) => placed(e).filter((a) => a.group === g.name))
                .map((a) => (
                  <button
                    className="line"
                    key={a.id}
                    disabled={e.status !== 1 || e.off.includes('Tracking')}
                    onClick={() => {
                      const idx = slots.findIndex((s) => s.title === 'Gruppe ' + a.group)
                      setFocus(-2 - Math.max(0, idx))
                      document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
                    }}
                  >
                    <span>
                      #{numberOf(a)} · {driver(a)}
                      <small>
                        {carName(db, a)} · {a.state}
                      </small>
                    </span>
                    {!e.off.includes('Gruppen') && a.group}
                  </button>
                ))}
            </div>
          )}
        </section>
      </div>
      <details open className="simulator sim-dock">
        <summary>
          <Settings2 /> Simulator
          <small>Nur Vorführung · keine echten Fahrzeugdaten</small>
        </summary>
        <div className="sim-grid">
          <div>
            <h4>Fahrtsteuerung</h4>
            {controls}
            <div className="row">
              <button
                onClick={() => {
                  show(0)
                  trigger()
                  document.querySelector('.console')?.scrollIntoView({ block: 'nearest' })
                }}
              >
                <Siren /> Panne auslösen
              </button>
              <button onClick={() => go('editor')}>Route bearbeiten</button>
              {e.tours
                .filter((t) => t.kind === 'Alternative')
                .map((t) => (
                  <button
                    key={t.name}
                    onClick={() => save(activate(e, t.points, t.name, t.speed ?? e.pace))}
                  >
                    {t.name} aktivieren
                  </button>
                ))}
              {e.alt.length > 1 && (
                <button onClick={() => save(activate(e, e.alt, 'Ausweichroute', e.pace))}>
                  Ausweichroute aktivieren
                </button>
              )}
            </div>
          </div>
          {chain}
        </div>
      </details>
    </section>
  )
}
