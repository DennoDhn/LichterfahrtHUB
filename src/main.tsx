import Calendar from './Calendar'
import { Report, Materials, Partners } from './Extras'
import { CheckIn } from './CheckIn'
import { lazy, Suspense, useReducer, useState, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { QRCodeSVG } from 'qrcode.react'
import {
  Tractor,
  Sparkles,
  Radio,
  Search,
  CalendarDays,
  ArrowRight,
  MapPin,
  UserRound,
  Heart,
  Compass,
  Map as MapIcon,
  Bell,
  ChevronDown,
  Play,
  Route,
  Share2,
  X,
  Menu,
  Plus,
  Clock,
  Maximize,
} from 'lucide-react'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import {
  restore,
  seed,
  key,
  types,
  roles,
  regions,
  statuses,
  modules,
  road,
  create,
  timeline,
  position,
  distance,
  tick,
  type Ride,
  type Issue,
} from './model'
const Atlas = lazy(() => import('./Map'))
let db = restore()
const pages = [
  'home',
  'events',
  'map',
  'profile',
  'portal',
  'control',
  'post',
  'admin',
  'ride',
  'join',
  'garage',
  'pass',
  'editor',
  'news',
  'help',
  'live',
  'favorites',
  'archive',
  'calendar',
]
const rolePages = ['home', 'profile', 'portal', 'control', 'post', 'admin']
const steps = [
  'Startseite',
  'Schwanewede entdecken',
  'Fahrzeug auswählen',
  'Anmeldung einreichen',
  'Veranstalter öffnen',
  'Anmeldung bestätigen',
  'Pass anzeigen',
  'Einchecken',
  'Route prüfen',
  'Live starten',
  'Konvoi verfolgen',
  'Panne melden',
  'Leitstelle öffnen',
  'Vorgang übernehmen',
  '5 Minuten Verzögerung',
  'Hinweis veröffentlichen',
  'Radar prüfen',
  'Panne lösen',
  'Fortsetzen',
  'Fahrt abschließen',
]
const now = () => new Date().toLocaleTimeString('de-DE')
const org = (e: Ride) => 'Lichterteam ' + regions[e.org][0]
const date = (e: Ride) =>
  new Date(e.date + 'T12:00').toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
const accepted = ['Bestätigt', 'Eingecheckt', 'Teilgenommen']
const count = (e: Ride) => e.entries.filter((a) => accepted.includes(a.state)).length
const photo = (i: number) => './' + i + '.webp'
const options = (a: string[]) => a.map((v) => <option key={v}>{v}</option>)
function download(name: string, data: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data]))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
function App() {
  const [, refresh] = useReducer((x) => x + 1, 0)
  const [page, id] = location.hash.slice(1).split('/')
  const p = pages.includes(page) ? page : 'home'
  const e = db.events.find((a) => a.id === Number(id)) || db.events.find((a) => a.id === db.selected)!
  const [modal, setModal] = useState(''),
    [toast, msg] = useState(''),
    [query, Q] = useState(''),
    [region, R] = useState(''),
    [filter, F] = useState(''),
    [kind, K] = useState(''),
    [day, D] = useState(''),
    [radius, U] = useState(''),
    [sort, S] = useState('Datum'),
    [stage, J] = useState(0),
    [car, C] = useState('D1'),
    [editCar, E] = useState(''),
    [people, P] = useState('1'),
    [trailer, T] = useState('Nein'),
    [focus, H] = useState(-1),
    [target, B] = useState('Alle'),
    [issue, I] = useState(0)
  function save(message = '') {
    try {
      localStorage.setItem(key, JSON.stringify(db))
    } catch {
      message = 'Lokaler Speicher nicht verfügbar'
    }
    refresh()
    if (message) msg(message)
  }
  function go(to: string, r = e) {
    if (to === 'portal') db.role = 2
    if (to === 'join' || to === 'pass') db.role = 1
    if (to === 'control') db.role = 3
    if (to === 'post') db.role = 4
    db.selected = r.id
    setModal('')
    H(-1)
    J(0)
    B('Alle')
    location.hash = to + '/' + r.id
    window.scrollTo(0, 0)
    save()
  }
  function role(n: number) {
    db.role = n
    if (n === 1) db.user = true
    go(rolePages[n])
  }
  useEffect(() => {
    window.onhashchange = () => {
      refresh()
      setModal('')
      window.scrollTo(0, 0)
    }
    let last = performance.now(),
      n = 0
    const timer = setInterval(() => {
      const t = performance.now()
      db.events.forEach((r) => tick(r, Math.min(1, (t - last) / 1000)))
      last = t
      if (++n % 20 === 0) save()
      else if (live && ['ride', 'post', 'control'].includes(p)) refresh()
    }, 250)
    return () => clearInterval(timer)
  }, [p, e.status])
  useEffect(() => {
    const t = setTimeout(() => msg(''), 3200)
    return () => clearTimeout(t)
  }, [toast])
  const on = (i: number) => !e.off.includes(modules[i])
  const live = e.status === 1
  const chosen = db.cars.find((c) => c.id === car) || db.cars[0]
  const vehicle = (id: string) => db.cars.find((c) => c.id === id)?.name || id
  const entry = e.entries[0]
  const line = timeline(e.route),
    end = line.at(-1)!,
    current = position(e.route, e.elapsed),
    point = line[e.watch] || end
  const eta = Math.ceil(point.min - e.elapsed + e.delay)
  const time = (min: number) => new Date('2026-01-01T' + e.start + ':00Z').getTime() + min * 60000
  const hm = (min: number) => new Date(time(min)).toISOString().slice(11, 16)
  const visible = db.events.filter((r) => r.status !== 3)
  const running = visible.filter((r) => r.status === 1)
  const button = (title: ReactNode, action: () => void, cls = '', disabled = false) => (
    <button className={cls} disabled={disabled} onClick={action}>
      {title}
    </button>
  )
  const link = (text: ReactNode, to: string, cls = '', r = e) => button(text, () => go(to, r), cls)
  function toggle(a: string[], v: string) {
    if (a.includes(v)) a.splice(a.indexOf(v), 1)
    else a.push(v)
    save()
  }
  const select = (label: string, value: string, list: string[], fn: (v: string) => void) => (
    <select aria-label={label} value={value} onChange={(x) => fn(x.target.value)}>
      {options(list)}
    </select>
  )
  const field = (label: string, name: string, value = '', type = 'text') => (
    <label>
      {label}
      <input required maxLength={120} name={name} defaultValue={value} type={type} />
    </label>
  )
  const form = (children: ReactNode, submit: string, fn: (v: Record<string, string>) => void) => (
    <form
      className="stack"
      onSubmit={(x) => {
        x.preventDefault()
        fn(Object.fromEntries(new FormData(x.currentTarget)) as Record<string, string>)
      }}
    >
      {children}
      <button className="gold">{submit}</button>
    </form>
  )
  const status = (r: Ride) => <span className={'badge s' + r.status}>{statuses[r.status]}</span>
  const fav = (r: Ride) =>
    button(
      <Heart fill={r.fav ? 'currentColor' : 'none'} aria-label="Favorit" />,
      () => {
        r.fav = !r.fav
        save(r.fav ? 'Als Favorit gespeichert' : 'Favorit entfernt')
      },
      'fav ' + (r.fav ? 'accent' : ''),
    )
  function cards(list: Ride[]) {
    return list.length ? (
      <div className="cards">
        {list.map((r) => (
          <article key={r.id}>
            <a
              href={'#ride/' + r.id}
              onClick={() => {
                db.selected = r.id
                save()
              }}
            >
              <img loading="lazy" src={photo(r.photo)} alt="Festlich beleuchteter Konvoi" />
              {status(r)}
              <section>
                <small>
                  <MapPin />
                  {r.city === r.state ? r.city : r.city + ' · ' + r.state}
                </small>
                <h3>{r.name}</h3>
                <span className="meta">
                  <CalendarDays />
                  {date(r)} <Clock />
                  {r.start} Uhr
                </span>
                <strong>
                  {['Details ansehen', 'Live verfolgen', 'Rückblick', 'Entwurf'][r.status]}{' '}
                  <ArrowRight />
                </strong>
              </section>
            </a>
            {fav(r)}
          </article>
        ))}
      </div>
    ) : (
      <p className="box">Keine passenden Fahrten gefunden.</p>
    )
  }
  function resetFilters() {
    Q('')
    R('')
    F('')
    K('')
    D('')
    U('')
  }
  function discover(to: string) {
    resetFilters()
    go(to)
  }
  const search = (
    <form
      className="search"
      onSubmit={(x) => {
        x.preventDefault()
        go('events')
      }}
    >
      <MapPin />
      <input
        type="search"
        aria-label="Veranstaltung suchen"
        placeholder="Ort, PLZ oder Veranstaltung"
        value={query}
        onChange={(x) => Q(x.target.value)}
      />
      <button className="gold">
        <Search />
        Suchen
      </button>
    </form>
  )
  const heading = (title: ReactNode, to: string) => (
    <div className="between">
      <h2>{title}</h2>
      {button(
        <>
          Alle anzeigen <ArrowRight />
        </>,
        () => discover(to),
        'text',
      )}
    </div>
  )
  const home = p === 'home' && (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="eyebrow">Lichterfahrten in ganz Deutschland</div>
          <h1>
            Wir bringen Deutschland
            <br />
            <em>zum Leuchten.</em>
          </h1>
          <p>Entdecken. Teilnehmen. Organisieren. Live erleben.</p>
          {search}
          <div className="row">
            {button(
              <>
                <Radio /> Live-Fahrten
              </>,
              () => discover('live'),
              'ghost',
            )}
            {link(
              <>
                <Plus /> Eigene Fahrt planen
              </>,
              'portal',
              'ghost',
            )}
          </div>
        </div>
      </div>
      <div className="wrap block">
        {heading(
          <>
            <Radio /> Jetzt live <sup>{running.length}</sup>
          </>,
          'live',
        )}
        {cards(running.slice(0, 3))}
        {heading('Kommende Lichterfahrten', 'events')}
        {cards(
          visible
            .filter((r) => !r.status)
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 3),
        )}
        {heading('Deutschland entdecken', 'map')}
        <Atlas events={visible} open={(r) => go('ride', r)} />
        <div className="cards">
          {[
            ['Mitfahren', 'Fahrzeug auswählen und anmelden', 'garage'],
            ['Organisieren', 'Route und Einsätze planen', 'portal'],
            ['Rückblicke', 'Bilder vergangener Fahrten', 'archive'],
          ].map(([a, b, c], i) => (
            <button key={c} className="box" onClick={() => go(c)}>
              {[<Tractor />, <Route />, <CalendarDays />][i]}
              <span>
                {a}
                <small>{b}</small>
              </span>
              <ArrowRight />
            </button>
          ))}
        </div>
        <Partners events={visible} />
      </div>
    </>
  )
  const q = query.trim().toLowerCase(),
    origin = visible.find((r) => [r.city.toLowerCase(), r.zip].includes(q))
  const results = visible
    .filter(
      (r) =>
        (p !== 'live' || r.status === 1) &&
        (p !== 'archive' || r.status === 2) &&
        (p !== 'favorites' || r.fav) &&
        (!region || r.state === region) &&
        (!kind || r.types.includes(kind)) &&
        (!day || r.date === day) &&
        (!filter ||
          (filter === 'Anmeldung offen'
            ? !r.status && !r.off.includes('Anmeldung')
            : statuses[r.status] === filter)) &&
        (radius && origin
          ? distance(r.route[0], origin.route[0]) <= +radius
          : (r.city + r.zip + r.name + r.state).toLowerCase().includes(q)),
    )
    .sort((a, b) => (sort === 'Datum' ? a.date.localeCompare(b.date) : a.city.localeCompare(b.city)))
  function chooser(label: string, v: string, arr: string[], fn: (s: string) => void) {
    return (
      <select aria-label={label} value={v} onChange={(x) => fn(x.target.value)}>
        <option value="">{label}</option>
        {options(arr)}
      </select>
    )
  }
  const listing = ['events', 'archive', 'map', 'favorites', 'live', 'calendar'].includes(p) && (
    <>
      <h2>
        {p === 'live'
          ? 'Jetzt live'
          : p === 'archive'
            ? 'Archiv'
            : p === 'favorites'
              ? 'Favoriten'
              : 'Veranstaltungen'}
      </h2>
      {search}
      <div className="row filters">
        {chooser('Bundesland', region, regions.map((r) => r[1]).sort(), R)}
        {chooser('Fahrzeug', kind, types, K)}
        {chooser('Status', filter, [...statuses.slice(0, 3), 'Anmeldung offen'], F)}
        {chooser('Umkreis (km)', radius, ['25', '50', '100', '250'], U)}
        <input aria-label="Datum" type="date" value={day} onChange={(x) => D(x.target.value)} />
        {select('Sortieren', sort, ['Datum', 'Ort'], S)}
        {button('Zurücksetzen', resetFilters)}
      </div>
      {radius && !origin && (
        <p>Für den Umkreis bitte einen vollständigen Demo-Ort oder eine Demo-PLZ eingeben.</p>
      )}
      <div className="between">
        <h3>{results.length} Fahrten</h3>
        <div className="row">
          {p !== 'events' && link('Liste', 'events')}
          {p !== 'map' &&
            link(
              <>
                <MapIcon /> Karte
              </>,
              'map',
            )}
          {p !== 'calendar' &&
            link(
              <>
                <CalendarDays /> Kalender
              </>,
              'calendar',
            )}
        </div>
      </div>
      {p === 'calendar' ? (
        <Calendar events={results} go={(r) => go('ride', r)} />
      ) : p === 'map' && results.length ? (
        <Atlas events={results} open={(r) => go('ride', r)} />
      ) : (
        cards(results)
      )}
    </>
  )
  function register() {
    if (!chosen || e.status || !on(0) || entry) return
    e.entries.push({
      id: 'LH-' + e.id + '-01',
      car: chosen.id,
      state: 'Eingereicht',
      group: 'A',
      people,
      trailer,
    })
    db.role = 1
    go('pass')
  }
  function updateState(state: string) {
    entry.state = state
    save(state)
  }
  const join = (
    <div className="box narrow">
      <small>
        {e.name} · Schritt {stage + 1} von 4
      </small>
      <progress max="4" value={stage + 1} />
      <h2>
        {['Fahrzeug auswählen', 'Angaben prüfen', 'Teilnahmebedingungen', 'Zusammenfassung'][stage]}
      </h2>
      {stage === 0 ? (
        <>
          {db.cars.map((c) => (
            <button
              key={c.id}
              className={chosen?.id === c.id ? 'accent' : ''}
              onClick={() => {
                C(c.id)
                P(c.people)
                T(c.trailer)
              }}
            >
              <Tractor />
              {c.name} · {c.plate}
            </button>
          ))}
          {button('Fahrzeug hinzufügen', () => {
            E('')
            setModal('Fahrzeug')
          })}
        </>
      ) : (
        <p>
          Alex Demo · {chosen?.name} · {e.city}
        </p>
      )}
      {stage === 1 ? (
        <>
          {select('Anhänger', trailer, ['Nein', 'Ja'], T)}
          <label>
            Begleitpersonen
            <input type="number" min="0" max="9" value={people} onChange={(x) => P(x.target.value)} />
          </label>
        </>
      ) : stage === 2 ? (
        <p>{e.terms}</p>
      ) : stage === 3 ? (
        <p>
          {date(e)} · {e.start} Uhr
          <br />
          Anhänger {trailer} · {people} Begleitpersonen · Bedingungen bestätigt
        </p>
      ) : null}
      <div className="row">
        {stage > 0 && button('Zurück', () => J(stage - 1))}
        {button(
          ['Weiter', 'Weiter', 'Akzeptieren', 'Anmeldung absenden'][stage],
          () => (stage === 3 ? register() : J(stage + 1)),
          'gold',
          !chosen ||
            !people ||
            !Number.isInteger(+people) ||
            +people < 0 ||
            +people > 9 ||
            !on(0) ||
            !!entry ||
            !!e.status,
        )}
      </div>
    </div>
  )
  const pass =
    p !== 'pass' ? null : entry ? (
      <div className="box narrow ticket">
        <img src={photo(e.photo)} alt="" />
        <small>DEMO · {entry.id}</small>
        <h2>{e.name}</h2>
        <h3>№ 01 · Alex Demo</h3>
        {vehicle(entry.car)} · {entry.state}
        {accepted.includes(entry.state) && (
          <>
            {on(3) && <QRCodeSVG value={entry.id} size={160} marginSize={4} />}
            <p>
              {on(2) && 'Gruppe ' + entry.group + ' · '}Bereich 1 · {line[0].name}
              <br />
              Check-in {hm(-60)} Uhr · {org(e)}
            </p>
            {entry.state === 'Bestätigt' &&
              on(3) &&
              button('Demo-Check-in', () => updateState('Eingecheckt'), 'gold')}
          </>
        )}
        {!accepted.includes(entry.state) &&
          entry.state !== 'Storniert' &&
          button('Stornieren', () => updateState('Storniert'))}
        {button('Zum Veranstalter', () => role(2))}
        {button('Problem melden', () => setModal('Vorfall'))}
        {link('Meine Nachrichten', 'news')}
      </div>
    ) : (
      link('Veranstaltung suchen', 'events')
    )
  const garage = p === 'garage' && (
    <>
      <div className="between">
        <h2>Meine Garage</h2>
        {button(
          'Fahrzeug hinzufügen',
          () => {
            E('')
            setModal('Fahrzeug')
          },
          'gold',
        )}
      </div>
      <div className="cards">
        {db.cars.map((c) => (
          <article key={c.id}>
            <img src={photo(Math.min(types.indexOf(c.type), 3))} alt="Symbolfoto" />
            <section>
              <small>
                {c.type} · {c.status}
              </small>
              <h3>{c.name}</h3>
              {c.plate} · {c.size}
              <p>{c.decor}</p>
              <div className="row">
                {button('Bearbeiten', () => {
                  E(c.id)
                  setModal('Fahrzeug')
                })}
                {button(
                  'Entfernen',
                  () => {
                    if (confirm('Fahrzeug entfernen?')) {
                      db.cars = db.cars.filter((v) => v !== c)
                      save()
                    }
                  },
                  '',
                  db.events.some((r) => r.entries.some((a) => a.car === c.id)),
                )}
              </div>
            </section>
          </article>
        ))}
      </div>
      {link('Fahrt auswählen', 'events', 'gold')}
    </>
  )
  const model = db.cars.find((c) => c.id === editCar)
  const carForm = form(
    <>
      <label>
        Fahrzeugart
        <select name="type" defaultValue={model?.type}>
          {options(types)}
        </select>
      </label>
      {field('Hersteller und Modell', 'name', model?.name)}
      {field('Fiktives Kennzeichen', 'plate', model?.plate || 'DEMO 02')}
      {field('Maße', 'size', model?.size || '5 × 2 × 3 m')}
      {field('Dekoration', 'decor', model?.decor || 'Lichterkette')}
      {field('Begleitpersonen', 'people', model?.people || '0', 'number')}
      <label>
        Anhänger
        <select name="trailer" defaultValue={model?.trailer}>
          {options(['Nein', 'Ja'])}
        </select>
      </label>
      {field('Status', 'status', model?.status || 'Bereit')}
    </>,
    'Speichern',
    (v) => {
      const c = Object.assign(model || { id: crypto.randomUUID() }, v) as typeof chosen
      if (!model) db.cars.push(c)
      C(c.id)
      P(c.people)
      T(c.trailer)
      setModal('')
      save('Fahrzeug gespeichert')
    },
  )
  const picker = (
    <select
      aria-label="Veranstaltung wechseln"
      value={e.id}
      onChange={(x) =>
        go(
          p,
          db.events.find((a) => a.id === +x.target.value)!,
        )
      }
    >
      {db.events.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name} · #{r.id + 1}
        </option>
      ))}
    </select>
  )
  const banner = (
    <div
      className="banner"
      style={{
        backgroundImage:
          'linear-gradient(90deg,#050a12 5%,#050a12dd 38%,transparent),url(' + photo(e.photo) + ')',
      }}
    >
      {status(e)}
      <h2>{e.name}</h2>
      <p>
        {date(e)} · {e.start} Uhr
        <br />
        {e.state} · {org(e)}
      </p>
      <div className="row">
        {fav(e)}
        {button(
          <>
            <Share2 /> Teilen
          </>,
          async () => {
            try {
              await navigator.clipboard.writeText(location.href)
              msg('Link kopiert')
            } catch {
              prompt('Link', location.href)
            }
          },
        )}
        {entry
          ? link('Mein Pass', 'pass', 'gold')
          : !e.status && on(0) && link('Jetzt anmelden', 'join', 'gold')}
      </div>
    </div>
  )
  const metrics = (
    <div className="metrics">
      {[
        [end.km.toFixed(1) + ' km', 'Strecke'],
        [Math.ceil(end.min) + ' min', 'Fahrzeit'],
        [count(e), 'Bestätigt'],
        [e.entries.filter((a) => a.state === 'Eingecheckt').length, 'Check-in'],
      ].map(([a, b]) => (
        <div key={b}>
          <strong>{a}</strong>
          <small>{b}</small>
        </div>
      ))}
    </div>
  )
  const schedule = (
    <div className="box">
      <h3>Durchfahrt · Plan</h3>
      {line.map((a, i) => (
        <button key={i} className="line" onClick={() => H(i)}>
          {i + 1}. {a.name}
          <small>
            {a.stop ? '+' + a.stop + ' min ' : ''}
            {hm(a.min)}
          </small>
        </button>
      ))}
    </div>
  )
  const progress = Math.round((current.km / (end.km || 1)) * 100)
  const radar = live && on(1) && (
    <div className="box">
      <div className="between">
        <h3>
          <Radio /> {on(10) ? 'Zuschauer-Radar' : 'Konvoi'}
        </h3>
        <b>{progress}%</b>
      </div>
      <progress value={progress} max="100" />
      <p>
        {e.lost
          ? 'GPS unterbrochen · Daten veraltet'
          : e.paused
            ? 'Simulation pausiert'
            : 'GPS-Simulation · verbunden'}{' '}
        · +{Math.ceil(e.delay)} min
      </p>
      {on(10) && (
        <>
          <select
            aria-label="Streckenpunkt"
            value={e.watch}
            onChange={(x) => {
              e.watch = +x.target.value
              H(e.watch)
              save()
            }}
          >
            {line.map((a, i) => (
              <option value={i} key={i}>
                {a.name}
              </option>
            ))}
          </select>
          <h3>
            {e.lost
              ? 'Prognose ausgesetzt'
              : point.min <= e.elapsed
                ? 'Spitze angekommen'
                : 'Ankunft in ca. ' + eta + ' Minuten'}
          </h3>
          {button(
            <>
              <Bell />
              {e.alarm ? 'Hinweis aktiv' : 'Bei Annäherung erinnern'}
            </>,
            () => {
              e.alarm = !e.alarm
              save()
            },
          )}
          {e.alarm && eta <= 5 && !e.lost && eta > 0 && <p role="alert">Der Konvoi nähert sich!</p>}
        </>
      )}
    </div>
  )
  function send(body: string, to = 'Öffentlich', urgent = false) {
    e.messages.unshift({ body, to, urgent, time: now(), read: false })
    save(db.settings.includes('Nachrichtenvorschau') ? body : 'Lokal veröffentlicht')
  }
  const recipients = ['Öffentlich', 'Team', 'Teilnehmer', 'Gruppe A', 'Gruppe B', 'Streckenposten']
  function feed(publicOnly = false) {
    const allowed = publicOnly
      ? recipients.slice(0, 1)
      : [2, 3, 5].includes(db.role)
        ? recipients
        : db.role === 4
          ? [recipients[0], recipients[1], recipients[5]]
          : db.role === 1
            ? [recipients[0], recipients[2], 'Gruppe ' + entry?.group]
            : [recipients[0]]
    const items = e.messages.filter(
      (m) => allowed.includes(m.to) && (publicOnly || target === 'Alle' || target === m.to),
    )
    return (
      on(6) && (
        <div className="box">
          <h3>
            {publicOnly
              ? 'Live-Ticker'
              : 'Nachrichten · ' + items.filter((m) => !m.read).length + ' ungelesen'}
          </h3>
          {!publicOnly && select('Empfänger', target, ['Alle', ...allowed], B)}
          {items.length === 0 && <p>Keine neuen Meldungen.</p>}
          {items.map((m, i) => (
            <div className="line" key={i}>
              <div>
                <small>
                  {m.time} · {m.to}
                </small>
                {m.urgent && <b>Wichtig · </b>}
                {m.body}
              </div>
              {!publicOnly &&
                (!m.read ? (
                  button('Gelesen', () => {
                    m.read = true
                    save()
                  })
                ) : (
                  <small>Gelesen</small>
                ))}
            </div>
          ))}
          {!publicOnly && [2, 3, 4].includes(db.role) && (
            <>
              {form(
                <>
                  <select name="to" aria-label="Ziel">
                    {options(db.role === 4 ? ['Team'] : recipients)}
                  </select>
                  {field('Mitteilung', 'body')}
                  <label>
                    <input name="urgent" type="checkbox" /> Wichtig
                  </label>
                </>,
                'Nachricht senden',
                (v) => send(v.body, v.to, !!v.urgent),
              )}
              {button('Demo-Funk · Status senden', () => send('Funkprobe · ' + roles[db.role], 'Team'))}
            </>
          )}
        </div>
      )
    )
  }
  const info = (
    <div className="box">
      <h3>Gut zu wissen</h3>
      <p>
        Geschmückte Fahrzeuge ziehen vom {line[0].name} bis zum Ziel {end.name} durch {e.city}. Mit dabei
        sind {e.types.join(' und ')}.
      </p>
      <h4>Teilnahme</h4>
      {e.terms}
      <h4>Für Familien</h4>Am {line.find((a) => a.kind === road[7])?.name || end.name} hinter den
      Absperrungen bleiben. Parkflächen am Start nutzen.
      {on(7) && (
        <>
          <h4>Unterstützer · Demo</h4>
          <Sparkles /> {e.sponsor} · Lichttechnik
        </>
      )}
      {on(8) && (
        <>
          <h4>Externe Spenden · Muster</h4>
          {e.donation} · {e.purpose}. Sammelstelle {e.collection}. Musterportal spenden.example.invalid.
          Keine Zahlung über den HUB.<p>Ungültige IBAN DE00 DEMO · kein Zahlungsziel</p>
        </>
      )}
    </div>
  )
  const gallery = on(9) && (
    <div className="box">
      <h3>Galerie · Symbolbilder</h3>
      <div className="row">
        {[e.photo, (e.photo + 1) % 4, (e.photo + 2) % 4].map((i) => (
          <img key={i} src={photo(i)} alt="Lichterfahrt" loading="lazy" />
        ))}
      </div>
    </div>
  )
  const ride = p === 'ride' && (
    <>
      {banner}
      {e.status === 2 && (
        <>
          <h2>Rückblick</h2>
          {gallery}
        </>
      )}
      {metrics}
      <div className="split">
        <div>
          <Atlas ride={e} focus={focus} />
          {live ? feed(true) : info}
        </div>
        <div>
          {radar}
          {schedule}
        </div>
      </div>
      {live ? info : feed(true)}
      {e.status !== 2 && gallery}
    </>
  )
  function statusChange(n: number) {
    e.status = n
    if (n === 2)
      e.entries.forEach((a) => {
        if (a.state === 'Eingecheckt') a.state = 'Teilgenommen'
      })
    save(statuses[n])
  }
  function start() {
    Object.assign(e, { elapsed: 0, paused: false, lost: false, delay: 0 })
    statusChange(1)
  }
  const controls = (
    <div className="row">
      {!live ? (
        button('Live starten', start, 'gold')
      ) : (
        <>
          {button(
            e.paused ? 'Fortsetzen' : 'Pause',
            () => {
              e.paused = !e.paused
              save()
            },
            'gold',
          )}
          {button('Neustart', start)}
          {button(e.lost ? 'GPS verbinden' : 'GPS trennen', () => {
            e.lost = !e.lost
            save()
          })}
          {button('+5 min', () => {
            e.delay += 5
            save()
          })}
          {button('Beenden', () => statusChange(2))}
        </>
      )}
      {select('Geschwindigkeit', e.speed + '×', ['1×', '5×', '10×', '20×', '60×'], (v) => {
        e.speed = parseInt(v)
        save()
      })}
    </div>
  )
  const categories =
    'Fahrzeugpanne|Technisches Problem|Beleuchtungsproblem|Unfall|Verkehrsbehinderung|Streckenhindernis|Zuschauerproblem|Medizinischer Vorfall|Verzögerung|Organisationsproblem|Sonstiges'.split(
      '|',
    )
  const states = ['Offen', 'Wahrgenommen', 'Zugewiesen', 'In Bearbeitung', 'Gelöst', 'Abgeschlossen']
  function report(
    category = categories[0],
    note = 'Motor ausgefallen',
    place = current.name,
    priority = 'Dringend',
  ) {
    e.issues.unshift({
      id: e.issues.length + 1,
      category,
      note,
      place,
      priority,
      status: states[0],
      owner: 'Nicht zugewiesen',
      history: [now() + ' · ' + roles[db.role]],
    })
    I(0)
    setModal('')
    save('Intern in der Demo-Leitstelle erfasst')
  }
  function assign(a: Issue, state: string, owner = a.owner) {
    a.status = state
    a.owner = owner
    a.history.push(now() + ' · ' + owner + ' · ' + state)
    save()
  }
  const warning = (
    <p>
      Keine echte Übermittlung. Kein Ersatz für den Notruf. Bedienung nur durch Beifahrer oder im
      sicheren Stillstand.
    </p>
  )
  const reportForm = form(
    <>
      {warning}
      <select name="category" aria-label="Kategorie">
        {options(categories)}
      </select>
      <select name="priority" aria-label="Priorität">
        {options(['Information', 'Normal', 'Dringend', 'Kritisch'])}
      </select>
      {field('Ort (fiktiv)', 'place', current.name)}
      {field('Beschreibung', 'note', 'Motor ausgefallen')}
    </>,
    'Intern melden',
    (v) => report(v.category, v.note, v.place, v.priority),
  )
  const incidents = (
    <div className="box">
      <div className="between">
        <h3>Vorfälle · {e.issues.filter((a) => states.indexOf(a.status) < 4).length} offen</h3>
        {button('Melden', () => setModal('Vorfall'))}
      </div>
      {e.issues.map((a, i) => (
        <section key={a.id}>
          <button className="line" onClick={() => I(i)}>
            #{a.id} {a.category} · {a.status}
          </button>
          {i === issue && (
            <>
              <b>
                {a.priority} · {a.place}
              </b>
              <p>{a.note}</p>
              <div className="row">
                {select(
                  'Bearbeiter',
                  a.owner,
                  [...new Set(['Nicht zugewiesen', 'Einsatzleitung', e.crew])],
                  (v) => assign(a, states[2], v),
                )}
                {select('Bearbeitungsstatus', a.status, states, (v) => assign(a, v))}
                {button('Übernehmen', () => assign(a, states[3], 'Einsatzleitung'))}
                {on(6) && button('Öffentlich informieren', () => setModal('Hinweis'))}
              </div>
              {a.history.map((s, j) => (
                <small key={j}>{s}</small>
              ))}
            </>
          )}
        </section>
      ))}
    </div>
  )
  const postIndex = Math.max(
    0,
    line.findIndex((a) => a.kind === road[6]),
  )
  const postInfo = on(5) && (
    <div className="box">
      <h3>Posten #01 · {line[postIndex].name}</h3>
      <p>
        {e.crew} · Meldezeit {hm(-45)} · Durchfahrt {hm(line[postIndex].min)} · Kontakt {org(e)}
      </p>
      {select(
        'Postenstatus',
        e.post,
        [
          'Eingeteilt',
          'Position bezogen',
          'Einsatzbereit',
          'Konvoi nähert sich',
          'Konvoi passiert',
          'Strecke frei',
          'Unterstützung erforderlich',
          'Einsatz abgeschlossen',
        ],
        (v) => {
          e.post = v
          save()
        },
      )}
      <p>Keine Befugnis zur Verkehrsregelung.</p>
    </div>
  )
  const tasks = on(4) && (
    <div className="box">
      <h3>Aufgaben · {e.crew}</h3>
      {e.tasks.map((t, i) => (
        <label key={i}>
          <input
            type="checkbox"
            checked={t.startsWith('✓')}
            onChange={() => {
              e.tasks[i] = t.startsWith('✓') ? t.slice(1) : '✓' + t
              save()
            }}
          />
          {t.replace('✓', '')}
        </label>
      ))}
      {p === 'portal' &&
        form(field('Aufgabe', 'task'), 'Zuweisen', (v) => {
          e.tasks.push(v.task)
          save()
        })}
    </div>
  )
  const post = p === 'post' && (
    <>
      <h2>Einsatz & Aufgaben</h2>
      {picker}
      <div className="split">
        <div>
          <Atlas ride={e} focus={postIndex} />
          {postInfo}
          {tasks}
        </div>
        <div>
          {button('Problem melden', () => setModal('Vorfall'), 'gold')}
          {warning}
          {feed()}
        </div>
      </div>
    </>
  )
  const control = p === 'control' && (
    <>
      <div className="between">
        <h2>
          <Radio /> Leitstelle
        </h2>
        {picker}
        {button(<Maximize aria-label="Vollbild" />, () =>
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen?.(),
        )}
      </div>
      {controls}
      <div className="split">
        <div>
          <Atlas ride={e} focus={focus} />
          {radar}
          {live && on(1) && (
            <div className="box">
              <h3>
                Konvoi · {e.paused || e.lost || e.delay ? 'Halt' : 'bis 12 km/h'} ·{' '}
                {(current.km - position(e.route, e.elapsed - 3).km).toFixed(2)} km
              </h3>
              {['Spitze', 'Gruppe A', 'Gruppe B', 'Schluss'].map((a, i) => {
                const pos = position(e.route, e.elapsed - i)
                return (
                  <button
                    key={a}
                    className="line"
                    onClick={() => H(line.findIndex((l) => l.name === pos.name))}
                  >
                    {a} · {pos.name}{' '}
                    <small>
                      {pos.km.toFixed(2)} km ·{' '}
                      {i
                        ? Math.round((position(e.route, e.elapsed - i + 1).km - pos.km) * 1000) +
                          ' m Abstand'
                        : '→ ' + (line.find((l) => l.min > e.elapsed)?.name || 'Ziel')}
                    </small>
                  </button>
                )
              })}
            </div>
          )}
          {postInfo}
        </div>
        <div>
          {incidents}
          {feed()}
          {link('Route bearbeiten', 'editor')}
          {e.alt.length > 1 &&
            button('Ausweichroute aktivieren', () => {
              e.draft = structuredClone(e.alt)
              e.alt = structuredClone(e.route)
              publish()
            })}
        </div>
      </div>
    </>
  )
  const draft = timeline(e.draft)
  function publish() {
    e.route = structuredClone(e.draft)
    e.watch = Math.min(e.watch, e.route.length - 1)
    save('Route veröffentlicht')
  }
  const editor = p === 'editor' && (
    <>
      <h2>Tourenplanung</h2>
      {picker}
      <p>
        Karte antippen, um Punkte hinzuzufügen. Marker ziehen, um sie zu verschieben. Luftlinien · 12
        km/h · Entwurf lokal gespeichert.
      </p>
      <div className="split">
        <div>
          <Atlas ride={e} edit change={() => save()} focus={focus} />
          <h3>
            {draft.at(-1)!.km.toFixed(2)} km · {Math.ceil(draft.at(-1)!.min)} min
          </h3>
          <div className="row">
            {button('Route veröffentlichen', publish, 'gold')}
            {button('Alternative speichern', () => {
              e.alt = structuredClone(e.draft)
              save('Alternative gesichert')
            })}
            {e.alt.length > 0 &&
              button('Alternative tauschen', () => {
                ;[e.alt, e.draft] = [e.draft, e.alt]
                save()
              })}
            {button('GPX', () =>
              download(
                'route.gpx',
                '<gpx version="1.1" creator="HUB" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>' +
                  draft.map((a) => '<trkpt lat="' + a.lat + '" lon="' + a.lng + '"/>').join('') +
                  '</trkseg></trk></gpx>',
              ),
            )}
            {button('GeoJSON', () =>
              download(
                'route.geojson',
                JSON.stringify({ type: 'LineString', coordinates: draft.map((a) => [a.lng, a.lat]) }),
              ),
            )}
          </div>
        </div>
        <div className="points">
          {draft.map((a, i) => {
            const b = e.draft[i]
            return (
              <div key={i} className="box">
                <div className="between">
                  {button('#' + (i + 1) + ' · ' + hm(a.min), () => H(i))}
                  {button(
                    '↑',
                    () => {
                      e.draft.splice(i - 1, 0, ...e.draft.splice(i, 1))
                      save()
                    },
                    '',
                    !i,
                  )}
                  {button(
                    '↓',
                    () => {
                      e.draft.splice(i + 1, 0, ...e.draft.splice(i, 1))
                      save()
                    },
                    '',
                    i === draft.length - 1,
                  )}
                  {button(
                    'Entfernen',
                    () => {
                      e.draft.splice(i, 1)
                      save()
                    },
                    '',
                    draft.length <= 2,
                  )}
                </div>
                <input
                  aria-label="Punktname"
                  value={a.name}
                  onChange={(x) => {
                    b.name = x.target.value
                    save()
                  }}
                />
                <div className="row">
                  {select('Punktart', a.kind, road, (v) => {
                    b.kind = v
                    save()
                  })}
                  <label>
                    Halt (min)
                    <input
                      type="number"
                      min="0"
                      max="120"
                      value={a.stop}
                      onChange={(x) => {
                        b.stop = Math.min(120, Math.max(0, +x.target.value))
                        save()
                      }}
                    />
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
  const eventForm = form(
    <>
      {field('Titel', 'name', modal === 'Neu' ? '' : e.name)}
      {modal === 'Neu' && (
        <label>
          Region und Organisation<select name="region">{options(regions.map((a) => a[0]))}</select>
        </label>
      )}
      {field('Datum', 'date', e.date, 'date')}
      {field('Start', 'start', e.start, 'time')}
      {field('Teilnahmebedingungen', 'terms', e.terms)}
      {field('Team', 'crew', e.crew)}
      {field('Dokumentstatus', 'docs', e.docs)}
      {field('Sponsor', 'sponsor', e.sponsor)}
      {field('Begünstigte Organisation', 'donation', e.donation)}
      {field('Verwendungszweck', 'purpose', e.purpose)}
      {field('Sammelstelle', 'collection', e.collection)}
      <label>
        Titelbild
        <select name="photo" defaultValue={e.photo}>
          {['Traktor', 'Lkw', 'Alpen', 'Oldtimer'].map((a, i) => (
            <option key={i} value={i}>
              {a}
            </option>
          ))}
        </select>
      </label>
    </>,
    'Speichern',
    ({ region, photo, ...v }) => {
      const r = region
        ? create(
            regions.findIndex((a) => a[0] === region),
            db.events.length,
          )
        : e
      Object.assign(r, v, { photo: +photo })
      if (region) db.events.push(r)
      go('portal', r)
    },
  )
  const portal = p === 'portal' && (
    <>
      <div className="between">
        <h2>Veranstalterportal</h2>
        {button(
          <>
            <Plus /> Neue Veranstaltung
          </>,
          () => setModal('Neu'),
          'gold',
        )}
      </div>
      <div className="row">
        {select(
          'Organisation',
          org(e),
          regions.map((a) => 'Lichterteam ' + a[0]),
          (v) =>
            go(
              'portal',
              db.events.find((a) => org(a) === v)!,
            ),
        )}
        {picker}
        {select('Veranstaltungsstatus', statuses[e.status], statuses, (v) =>
          statusChange(statuses.indexOf(v)),
        )}
      </div>
      {metrics}
      <div className="row">
        {button('Bearbeiten', () => setModal('Bearbeiten'))}
        {button('Duplizieren', () => {
          const r = {
            ...structuredClone(e),
            id: db.events.length,
            name: e.name + ' Kopie',
            status: 3,
            entries: [],
            issues: [],
            messages: [],
            post: 'Eingeteilt',
            fav: false,
            elapsed: 0,
            delay: 0,
            paused: false,
            lost: false,
          }
          db.events.push(r)
          go('portal', r)
        })}
        {e.status === 3
          ? button('Veröffentlichen', () => statusChange(0), 'gold')
          : link('Öffentliche Ansicht', 'ride')}
        {link('Tourenplanung', 'editor')}
        {button('Leitstelle', () => role(3), 'gold')}
      </div>
      <div className="split">
        <div>
          <div className="box">
            <h3>Anmeldungen · {e.entries.length}</h3>
            {!entry && <p>Noch keine Anmeldung. {link('Zur Veranstaltung', 'ride', 'text')}</p>}
            {e.entries.map((a) => (
              <div key={a.id}>
                <p>
                  Alex Demo · {vehicle(a.car)} · {a.people} Begleitpersonen · Anhänger {a.trailer}
                </p>
                <div className="row">
                  {select(
                    'Anmeldestatus',
                    a.state,
                    [
                      'Eingereicht',
                      'In Prüfung',
                      'Warteliste',
                      'Bestätigt',
                      'Abgelehnt',
                      ...(on(3) ? ['Eingecheckt'] : []),
                      'Teilgenommen',
                      'Storniert',
                    ],
                    updateState,
                  )}
                  {on(2) &&
                    select('Gruppe', a.group, ['A', 'B'], (v) => {
                      a.group = v
                      save()
                    })}
                  {!accepted.includes(a.state) &&
                    button('Bestätigen', () => updateState('Bestätigt'), 'gold')}
                  {link('Pass anzeigen', 'pass')}
                </div>
                {on(3) && a.state === 'Bestätigt' && (
                  <CheckIn key={a.id} code={a.id} confirm={() => updateState('Eingecheckt')} />
                )}
              </div>
            ))}
          </div>
          {postInfo}
          {tasks}
          {feed()}
        </div>
        <div>
          <div className="box">
            <h3>Module</h3>
            {modules.map((m) => (
              <label key={m} className="line">
                {m}
                <input type="checkbox" checked={!e.off.includes(m)} onChange={() => toggle(e.off, m)} />
              </label>
            ))}
          </div>
          <Report ride={e} />
          <Materials ride={e} save={() => save()} />
          <div className="box">
            <h3>Dokumentstatus</h3>
            {e.docs}
            <p>Keine behördliche Freigabe.</p>
            {button('Bericht exportieren', () => download('bericht.json', JSON.stringify(e, null, 2)))}
          </div>
        </div>
      </div>
    </>
  )
  const admin = p === 'admin' && (
    <>
      <h2>Plattformverwaltung</h2>
      <p>
        {regions.length} Organisationen · {running.length} live · {db.events.length} Veranstaltungen ·{' '}
        {db.events.reduce((n, r) => n + count(r), 0)} bestätigte Fahrzeuge
      </p>
      {button('Datenexport', () => download('demo.json', JSON.stringify(db)))}
      {db.events.map((r) => (
        <div className="line" key={r.id}>
          <div>
            {org(r)} · {r.state}
            <small>
              {r.name} · {statuses[r.status]}
            </small>
          </div>
          <div className="row">
            {button(
              db.verified.includes(r.org) ? 'Verifiziert' : 'Verifizieren',
              () => {
                db.verified.push(r.org)
                save()
              },
              '',
              db.verified.includes(r.org),
            )}
            {link('Verwalten', 'portal', '', r)}
            {button(r.status === 3 ? 'Freigeben' : 'Ausblenden', () => {
              r.status = r.status === 3 ? 0 : 3
              save()
            })}
          </div>
        </div>
      ))}
    </>
  )
  const profile = p === 'profile' && (
    <>
      <h2>Mein Bereich</h2>
      <div className="box">
        <h3>
          {db.user ? 'Alex Demo' : 'Gast'} · {roles[db.role]}
        </h3>
        <div className="row">
          {db.user
            ? button('Abmelden', () => {
                db.user = false
                role(0)
              })
            : button('Anmelden', () => setModal('Anmelden'), 'gold')}
          {link(
            <>
              <Tractor /> Meine Garage
            </>,
            'garage',
          )}
          {button(
            <>
              <Heart /> Favoriten
            </>,
            () => discover('favorites'),
          )}
          {link('Nachrichten', 'news')}
          {link('Hilfe & Datenschutz', 'help')}
        </div>
        {['Nachrichtenvorschau', 'Demo-Hinweise ausblenden'].map((a) => (
          <label key={a}>
            <input
              type="checkbox"
              checked={db.settings.includes(a)}
              onChange={() => toggle(db.settings, a)}
            />
            {a}
          </label>
        ))}
      </div>
      <h3>Meine Anmeldungen</h3>
      {db.events
        .filter((r) => r.entries.length)
        .map((r) => (
          <button key={r.id} className="line" onClick={() => go('pass', r)}>
            {r.name} · {r.entries[0].state}
            <ArrowRight />
          </button>
        ))}
      {link('Fahrt auswählen', 'events')}
    </>
  )
  function reset(guide = false) {
    if (!confirm('Alle lokalen Änderungen durch die Beispieldaten ersetzen?')) return
    db = seed()
    resetFilters()
    C('D1')
    P('1')
    T('Nein')
    if (guide) db.step = 0
    go('home', db.events[0])
  }
  function next() {
    const r = db.events[0],
      s = ++db.step,
      a = r.entries[0],
      b = r.issues[0]
    if (s === 3 && !a)
      r.entries.push({
        id: 'LH-0-01',
        car: chosen?.id || 'D1',
        state: 'Eingereicht',
        group: 'A',
        people,
        trailer,
      })
    if (s === 5 && a) a.state = 'Bestätigt'
    if (s === 7 && a) a.state = 'Eingecheckt'
    if (s === 9) Object.assign(r, { status: 1, elapsed: 5, speed: 20, paused: false })
    if (s === 10) r.elapsed = Math.max(9, r.elapsed)
    if (s === 11) {
      r.issues.unshift({
        id: r.issues.length + 1,
        category: 'Fahrzeugpanne',
        note: 'Motor ausgefallen',
        place: position(r.route, r.elapsed).name,
        priority: 'Dringend',
        status: 'Offen',
        owner: 'Nicht zugewiesen',
        history: [now() + ' · Teilnehmer'],
      })
      I(0)
    }
    if (s === 13 && b) assign(b, states[3], 'Einsatzleitung')
    if (s === 14) {
      r.watch = Math.max(
        0,
        timeline(r.route).findIndex((a) => a.min > r.elapsed + 3),
      )
      r.delay = 5
      r.paused = true
    }
    if (s === 15)
      r.messages.unshift({
        time: now(),
        to: 'Öffentlich',
        body: 'Kurzer Halt · rund fünf Minuten später',
        urgent: true,
        read: false,
      })
    if (s === 17 && b) assign(b, states[4])
    if (s === 18) {
      r.paused = false
      r.delay = 0
    }
    if (s === 19) {
      r.status = 2
      if (a) a.state = 'Teilgenommen'
    }
    if (s >= 20) {
      db.step = -1
      save()
      return
    }
    db.role = [0, 0, 1, 1, 2, 2, 1, 1, 2, 3, 3, 1, 3, 3, 3, 3, 0, 3, 3, 0][s]
    go(
      'home ride join pass portal portal pass pass editor control control pass control control control control ride control control ride'.split(
        ' ',
      )[s],
      r,
    )
  }
  const demo = (
    <>
      <small>Lokale Simulation · Perspektive wechseln</small>
      <div className="roles">
        {roles.map((a, i) => (
          <button key={a} className={db.role === i ? 'accent' : ''} onClick={() => role(i)}>
            {a}
          </button>
        ))}
      </div>
      {button(
        <>
          <Play /> Präsentation {db.step < 0 ? 'starten' : 'neu starten'}
        </>,
        () => reset(true),
        'gold',
      )}
      {db.step >= 0 &&
        button('Führung beenden', () => {
          db.step = -1
          setModal('')
          save()
        })}
      {button('Beispieldaten wiederherstellen', () => reset())}
      <p>Nur fiktive Angaben verwenden. Alle Änderungen bleiben in diesem Browser.</p>
      {picker}
      {controls}
      {button('Vollbild umschalten', () =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.(),
      )}
    </>
  )
  const help = (
    <div className="box narrow">
      <h2>Hilfe & Datenschutz</h2>
      <h3>Wie kann ich mitfahren?</h3>Eine geplante Fahrt öffnen, „Jetzt anmelden“ wählen und den
      Demowagen bestätigen. Unter Demo zum Veranstalter wechseln und die Anmeldung freigeben.
      <h3>Wie funktioniert die Vorführung?</h3>Demo öffnen und Präsentation starten. Jeder Schritt führt
      die nächste Aktion mit Beispieldaten aus.<h3>Was wird gespeichert?</h3>Lokale Demo · keine echten
      Konten, Standorte oder Zahlungen. Nur fiktive Angaben verwenden. Unter Demo lassen sich die Daten
      zurücksetzen. Der Browser speichert App-Dateien offline.{warning}
    </div>
  )
  const auth = (
    <>
      {modal === 'Passwort vergessen' ? (
        <p>Demo-Link simuliert. Es wird keine E-Mail verschickt.</p>
      ) : (
        <p>
          Alex Demo · alex@example.invalid
          <br />
          Zugang ohne Passwort · nur lokal
        </p>
      )}
      {button(
        modal === 'Registrieren' ? 'Demokonto erstellen' : 'Demo-Zugang',
        () => {
          db.user = true
          role(1)
        },
        'gold',
      )}
      {modal === 'Anmelden' && (
        <>
          {button('Registrieren', () => setModal('Registrieren'))}
          {button('Passwort vergessen', () => setModal('Passwort vergessen'))}
        </>
      )}
    </>
  )
  const menu = (
    <>
      {button('Entdecken', () => discover('events'))}
      {button('Live-Fahrten', () => discover('live'))}
      {button('Favoriten', () => discover('favorites'))}
      {link('Veranstalter', 'portal')}
      {link('Garage', 'garage')}
      {link('Hilfe', 'help')}
    </>
  )
  const views: Record<string, ReactNode> = {
    profile,
    garage,
    ride,
    portal,
    post,
    control,
    admin,
    join,
    pass,
    editor,
    help,
    news: (
      <>
        <h2>Nachrichten</h2>
        {picker}
        {feed() || <p>Meldungen sind deaktiviert.</p>}
      </>
    ),
  }
  const dialogs: Record<string, ReactNode> = {
    Demo: demo,
    Menü: menu,
    Fahrzeug: carForm,
    Neu: eventForm,
    Bearbeiten: eventForm,
    Vorfall: reportForm,
    Hinweis: form(
      field('Öffentlicher Hinweis', 'text', 'Bitte etwas mehr Wartezeit einplanen.'),
      'Veröffentlichen',
      (v) => {
        send(v.text)
        setModal('')
      },
    ),
  }
  const mark = (
    <a className="brand" href="#home">
      <span>
        <Tractor />
        <Sparkles />
      </span>
      <div>
        Lichterfahrt<b>HUB</b>
        <small>Deutschland</small>
      </div>
    </a>
  )
  return (
    <>
      <header>
        <div className="wrap between">
          {mark}
          <nav>
            {link('Startseite', 'home', p === 'home' ? 'current' : '')}
            {button('Veranstaltungen', () => discover('events'), p === 'events' ? 'current' : '')}
            {button(
              <>
                <Radio /> Live
              </>,
              () => discover('live'),
              p === 'live' ? 'current' : '',
            )}
            {button('Für Veranstalter', () => role(2), p === 'portal' ? 'current' : '')}
          </nav>
          <div className="row">
            {button(
              <>
                Demo <ChevronDown />
              </>,
              () => setModal('Demo'),
              'demo',
            )}
            {button(
              <>
                <UserRound />
                {db.user ? 'Profil' : 'Anmelden'}
              </>,
              () => (db.user ? go('profile') : setModal('Anmelden')),
              'gold desktop',
            )}
            {button(<Menu aria-label="Menü" />, () => setModal('Menü'), 'mobile')}
          </div>
        </div>
      </header>
      {!navigator.onLine && <center>Offline · lokale Demo</center>}
      {db.step >= 0 && (
        <div className="guide">
          <span>
            {db.step + 1}/20 {!db.settings.includes('Demo-Hinweise ausblenden') && steps[db.step]}
          </span>
          {button(db.step === 19 ? 'Fertig' : steps[db.step + 1] + ' →', next, 'gold')}
          {button('×', () => {
            db.step = -1
            save()
          })}
        </div>
      )}
      <main key={p + e.id} className={p === 'home' ? '' : 'wrap block'}>
        <Suspense fallback={<div className="box">Karte wird geladen …</div>}>
          {p === 'home' ? home : views[p] || listing}
        </Suspense>
      </main>
      <footer className="wrap between">
        {mark}
        <small>Presentation Edition 0.1.0 · Alle Daten simuliert</small>
        {link('Hilfe & Datenschutz', 'help')}
      </footer>
      <div className="bottom">
        {['Start', 'Events', 'Karte', 'News', 'Profil'].map((a, i) => {
          const to = ['home', 'events', 'map', 'news', 'profile'][i]
          return (
            <button key={a} className={p === to ? 'accent' : ''} onClick={() => discover(to)}>
              {[<Compass />, <CalendarDays />, <MapIcon />, <Bell />, <UserRound />][i]}
              {a}
            </button>
          )
        })}
      </div>
      {modal && (
        <dialog
          key={modal}
          ref={(node) => {
            if (node && !node.open) node.showModal()
          }}
          onCancel={() => setModal('')}
        >
          <div className="between">
            <h3>{modal}</h3>
            {button(<X aria-label="Schließen" />, () => setModal(''))}
          </div>
          <small>Demo · Nur fiktive Daten eingeben</small>
          {dialogs[modal] || auth}
        </dialog>
      )}
      {toast && <aside role="status">{toast}</aside>}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
if (
  'serviceWorker' in navigator &&
  (location.pathname.endsWith('/') || location.pathname.endsWith('index.html'))
)
  navigator.serviceWorker?.register('./sw.js')
