import { clockStamp, clockTime, nowMs } from './clock'
import { VehicleIcon } from './Brand'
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
  Send,
  MapPinned,
  Headset,
} from 'lucide-react'
import { roles, timeline, type Message, type Issue } from './model'
import { profiles, dutyStates, placed, station, driver, numberOf } from './organization'
import { clock, fleet } from './convoy'
import { mail, data, type Work, switchPerson, carName } from './work'
import { activate } from './Tours'
const Atlas = lazy(() => import('./Map'))
export function Posts({ w, dispatch = false }: { w: Work; dispatch?: boolean }) {
  const { db, e, save, go } = w
  const line = timeline(e.route, e.pace)
  return (
    <div className="panel posts">
      <div className="between">
        <h3>
          <Flag /> Streckenposten · {e.posts.length}
        </h3>
        {!dispatch && (
          <button
            onClick={() => {
              e.posts.push(station(e.posts.length, 0))
              save('Posten hinzugefügt')
            }}
          >
            Posten hinzufügen
          </button>
        )}
      </div>
      {e.posts.map((a, i) => (
        <details key={i}>
          <summary>
            <b>P{String(i + 1).padStart(2, '0')}</b>
            <span>
              {line[a.point].name}
              <small>
                {profiles[a.user]} · {a.team}
              </small>
            </span>
            <strong>{a.state}</strong>
          </summary>
          {!dispatch && (
            <form
              className="formgrid"
              onSubmit={(x) => {
                x.preventDefault()
                const f = data(x.currentTarget)
                Object.assign(a, f, { user: +f.user, point: +f.point, available: !!f.available })
                if (a.state === 'Ort prüfen') a.state = 'Eingeteilt'
                if (!i) e.post = a.state
                save('Schicht gespeichert')
              }}
            >
              <label>
                Helfer
                <select name="user" defaultValue={a.user}>
                  {profiles.map((v, j) => (
                    <option key={v} value={j}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Einsatzort
                <select name="point" defaultValue={a.point}>
                  {line.map((v, j) => (
                    <option key={j} value={j}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
              {(
                [
                  ['team', 'Einsatzgruppe'],
                  ['contact', 'Ansprechpartner'],
                  ['report', 'Meldezeit'],
                  ['start', 'Schichtbeginn'],
                  ['end', 'Schichtende'],
                  ['material', 'Material'],
                  ['task', 'Aufgabe'],
                  ['note', 'Hinweis'],
                ] as const
              ).map(([k, l]) => (
                <label key={k}>
                  {l}
                  <input
                    name={k}
                    required
                    type={['start', 'end', 'report'].includes(k) ? 'time' : 'text'}
                    defaultValue={a[k]}
                  />
                </label>
              ))}
              <label>
                <input name="available" type="checkbox" defaultChecked={a.available} /> Verfügbar
              </label>
              <button className="gold">Schicht speichern</button>
            </form>
          )}
          <p>
            {a.start}–{a.end} Uhr · {a.task} {a.done ? '✓' : ''}
          </p>
          <button
            onClick={() => {
              e.selectedPost = i
              switchPerson(db, a.user)
              go('post')
            }}
          >
            Einsatz öffnen
          </button>
        </details>
      ))}
    </div>
  )
}
export function Field({ w, report, children }: { w: Work; report: () => void; children: ReactNode }) {
  const { db, e, save } = w,
    p = e.posts[e.selectedPost],
    line = timeline(e.route, e.pace),
    point = line[p.point]
  function mark(v: string) {
    p.state = v
    if (e.selectedPost === 0) e.post = v
    if (e.off.includes('Meldungen')) save('Status gespeichert')
    else
      mail(
        w,
        'Posten ' + (e.selectedPost + 1) + ' · ' + point.name + ' · ' + v,
        'Team',
        v === 'Unterstützung erforderlich',
      )
  }
  return (
    <div className="field">
      <section className="panel">
        <div className="between">
          <small>
            <Headset /> {e.name}
          </small>
          <select
            aria-label="Mein Einsatz"
            value={e.selectedPost}
            onChange={(x) => {
              e.selectedPost = +x.target.value
              switchPerson(db, e.posts[e.selectedPost].user)
              save()
            }}
          >
            {e.posts.map((a, i) => (
              <option key={i} value={i}>
                P{i + 1} · {profiles[a.user]}
              </option>
            ))}
          </select>
        </div>
        <h2>{point.name}</h2>
        <p>
          {p.team} · {p.start}–{p.end} Uhr · Meldung {p.report} Uhr
        </p>
        <div className="instrument">
          <span>
            <Clock />
            {e.lost ? 'Signal fehlt' : 'Durchfahrt ' + clock(e.start, point.min + e.waited + e.delay)}
          </span>
          <span>{p.state}</span>
        </div>
        <div className="duty">
          {dutyStates.slice(1).map((s) => {
            const nextState =
              dutyStates[Math.min(dutyStates.indexOf(p.state) + 1, 5)] === s &&
              p.state !== 'Unterstützung erforderlich'
            return (
              <button
                key={s}
                className={nextState ? 'gold next-state' : ''}
                aria-pressed={p.state === s}
                aria-describedby={nextState ? 'next-hint' : undefined}
                onClick={() => mark(s)}
              >
                {s}
              </button>
            )
          })}
          <span id="next-hint" className="sr-only">
            Nächster vorgesehener Schritt
          </span>
          <button className="danger" onClick={report}>
            <Siren /> Problem melden
          </button>
        </div>
        <label>
          Postenstatus
          <select aria-label="Postenstatus" value={p.state} onChange={(x) => mark(x.target.value)}>
            {dutyStates.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={p.done}
            onChange={() => {
              p.done = !p.done
              save()
            }}
          />{' '}
          {p.task}
        </label>
        <p>{p.note}</p>
        <small>
          Kontakt · {p.contact} · Material · {p.material}
        </small>
        <p>Keine Befugnis zur Verkehrsregelung. Vorgaben der zuständigen Stellen beachten.</p>
      </section>
      <div>
        <Atlas ride={e} focus={p.point} staff />
        {children}
      </div>
    </div>
  )
}
export function Messages({ w, publicOnly = false }: { w: Work; publicOnly?: boolean }) {
  const { db, e, save } = w,
    [filter, F] = useState('Alle')
  const privileged = [2, 3, 5].includes(db.role)
  const targets = [
    'Team',
    'Einsatzleitung',
    'Streckenposten',
    'Teilnehmer',
    ...e.groups.map((g) => 'Gruppe ' + g.name),
    'Organisation',
    'Öffentlich',
    ...profiles.map((p) => 'An ' + p),
  ]
  const personal = 'An ' + profiles[db.person]
  const mine = e.entries.filter(
    (a) => a.user === db.person && !a.guest && !['Storniert', 'Abgelehnt'].includes(a.state),
  )
  const allowed = publicOnly
    ? ['Öffentlich']
    : privileged
      ? targets
      : [
          'Öffentlich',
          personal,
          ...(db.role === 4 ? ['Team', 'Streckenposten'] : []),
          ...(mine.length ? ['Teilnehmer', ...mine.map((a) => 'Gruppe ' + a.group)] : []),
        ]
  const read = (m: Message) => m.seen?.includes(db.person) || (!m.seen && m.read)
  const items = [...e.messages, ...db.orgMail.filter((m) => m.org === e.org)]
    .filter(
      (m) =>
        (allowed.includes(m.to) &&
          (!m.to.startsWith('An ') || m.to === personal || m.author === db.person)) ||
        (!publicOnly && m.author === db.person),
    )
    .sort((a, b) => (b.at || 0) - (a.at || 0))
  const rows = items.filter(
    (m) => filter === 'Alle' || filter === m.to || (filter === 'Ungelesen' && !read(m)),
  )
  return (
    <div className="panel ticker">
      <div className="between">
        <h3>
          <MessageSquare />
          {publicOnly ? 'Live-Ticker' : 'Nachrichten · ' + items.filter((m) => !read(m)).length + ' neu'}
        </h3>
        {!publicOnly && (
          <select aria-label="Nachrichtenfilter" value={filter} onChange={(x) => F(x.target.value)}>
            {['Alle', 'Ungelesen', ...new Set([...allowed, ...items.map((m) => m.to)])].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
      </div>
      {!publicOnly && (
        <small>
          {profiles[db.person]} · {roles[db.role]} · {e.city}
        </small>
      )}
      {!publicOnly && db.role !== 0 && (
        <form
          className="compose"
          onSubmit={(x) => {
            x.preventDefault()
            const f = data(x.currentTarget)
            mail(w, f.body, f.to, !!f.urgent)
            F('Alle')
            x.currentTarget.reset()
          }}
        >
          <select name="to" aria-label="Ziel">
            {targets
              .filter(
                (a) =>
                  privileged ||
                  a === 'Einsatzleitung' ||
                  (db.role === 4 && a === 'Team') ||
                  a.startsWith('An '),
              )
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
          <input
            name="body"
            placeholder="Mitteilung schreiben"
            aria-label="Mitteilung"
            maxLength={300}
            required
          />
          <label>
            <input type="checkbox" name="urgent" /> Wichtig
          </label>
          <button className="gold" aria-label="Nachricht senden">
            <Send /> Senden
          </button>
          <button
            type="button"
            onClick={() => mail(w, 'Funkprobe · ' + profiles[db.person], 'Einsatzleitung')}
          >
            <Radio /> Demo-Funk
          </button>
        </form>
      )}
      {!rows.length && <p>Noch keine Meldungen in diesem Kanal.</p>}
      {rows.map((m, i) => (
        <div className={'note ' + (m.urgent ? 'priority' : '')} key={i}>
          <small>
            {m.time} · {m.to} · {m.author === undefined ? 'Leitung' : profiles[m.author]}
          </small>
          {m.urgent && <b>Wichtig · </b>}
          {m.body}
          {!publicOnly && (
            <div className="between">
              <small>Gelesen von {m.seen?.map((u) => profiles[u]).join(', ') || '–'}</small>
              {!read(m) && (
                <button
                  onClick={() => {
                    ;(m.seen ??= []).push(db.person)
                    save()
                  }}
                >
                  Gelesen
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
export function CaseExtras({ a, w, locate }: { a: Issue; w: Work; locate?: (group: string) => void }) {
  const car = w.e.entries.find((x) => x.id === a.vehicle)
  const minutes = Math.floor(((a.closed ?? nowMs()) - (a.opened ?? nowMs())) / 60000)
  return (
    <div className="case-detail">
      <dl className="case-facts">
        <div>
          <dt>Eröffnet</dt>
          <dd>{a.opened ? clockStamp(a.opened) : 'Altbestand'}</dd>
        </div>
        <div>
          <dt>{a.closed ? 'Dauer' : 'Offen seit'}</dt>
          <dd>{minutes} min</dd>
        </div>
        <div>
          <dt>Bearbeitung</dt>
          <dd>{a.owner}</dd>
        </div>
        <div>
          <dt>Ort</dt>
          <dd>{a.place}</dd>
        </div>
      </dl>
      <div className="case-vehicle">
        {car ? (
          <>
            <VehicleIcon type={car.type} size={28} />
            <span>
              <b>
                #{numberOf(car)} · {carName(w.db, car)}
              </b>
              <small>
                {driver(car)} · Gruppe {car.group}
                {w.e.groups.find((g) => g.name === car.group)?.leader === car.id
                  ? ' · Gruppenleitung'
                  : ''}
              </small>
            </span>
            {locate && <button onClick={() => locate(car.group)}>Gruppe auf Karte</button>}
          </>
        ) : (
          <small>Kein Fahrzeug zugeordnet</small>
        )}
        <label>
          Fahrzeug zuordnen
          <select
            value={a.vehicle || ''}
            onChange={(x) => {
              a.vehicle = x.target.value || undefined
              const c = w.e.entries.find((y) => y.id === a.vehicle)
              a.history.push(
                clockTime() +
                  ' · ' +
                  (c
                    ? 'Fahrzeug #' + numberOf(c) + ' (Gruppe ' + c.group + ') zugeordnet'
                    : 'Fahrzeugzuordnung entfernt'),
              )
              w.save()
            }}
          >
            <option value="">Kein Fahrzeug</option>
            {placed(w.e).map((c) => (
              <option key={c.id} value={c.id}>
                #{numberOf(c)} · {driver(c)} · Gruppe {c.group}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Team
        <select
          value={a.team || ''}
          onChange={(x) => {
            a.team = x.target.value
            a.history.push(clockTime() + ' · Team ' + a.team)
            w.save()
          }}
        >
          {['', ...new Set(w.e.posts.map((p) => p.team))].map((v) => (
            <option value={v} key={v}>
              {v || 'Offen'}
            </option>
          ))}
        </select>
      </label>
      {a.image && <img src={a.image} className="attachment" alt="Lokaler Demo-Anhang" />}
      <h4>Chronik</h4>
      <ol className="case-timeline">
        {a.history.map((s, j) => {
          const [time, ...rest] = s.split(' · ')
          return (
            <li key={j} className={j === a.history.length - 1 ? 'latest' : ''}>
              <time>{time}</time>
              <span>{rest.join(' · ') || 'Erfasst'}</span>
            </li>
          )
        })}
      </ol>
      <form
        className="stack"
        onSubmit={(x) => {
          x.preventDefault()
          const v = data(x.currentTarget)
          if (v.kind === 'Abschlussbericht') a.resolution = v.note
          a.history.push(clockTime() + ' · ' + profiles[w.db.person] + ' · ' + v.kind + ' · ' + v.note)
          x.currentTarget.reset()
          w.save('Intern gesichert')
        }}
      >
        <select name="kind" aria-label="Eintrag">
          <option>Interner Kommentar</option>
          <option>Abschlussbericht</option>
        </select>
        <input name="note" required maxLength={400} placeholder="Interne Notiz" />
        <button>Dokumentieren</button>
      </form>
      {a.resolution && <p>Abschluss · {a.resolution}</p>}
    </div>
  )
}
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
    if (v === 'Vorfall') show(0)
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
                  <small>{a.pos.km.toFixed(2)} km</small>
                </span>
                <b>{a.velocity} km/h</b>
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
                      <dd>{focusSlot.pos.km.toFixed(2)} km ab Start</dd>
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
