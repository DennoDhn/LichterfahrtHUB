import { Office, officePages } from './Office'
import { Field, Messages, Posts, CaseExtras } from './Dispatch'
import { scenes, SceneBar } from './Scenes'
import { profiles, driver, numberOf, placed } from './organization'
import { activate } from './Tours'
import { mail, switchPerson, memberPages } from './work'
import { available, accepted, admit, checkIn } from './participation'
import { Guide } from './Guide'
import { Home, zones } from './Home'
import { VehicleIcon } from './Brand'
import { tours, type TourMode } from './tours'

import {
  UsersRound,
  LayoutDashboard,
  Flag,
  SlidersHorizontal,
  TicketCheck,
  ShieldCheck,
  Siren,
  Clock3,
  ChevronRight,
  CircleCheck,
  TriangleAlert,
} from 'lucide-react'
import Calendar from './Calendar'
import { Report, Materials } from './Extras'
import { CheckIn } from './CheckIn'
import {
  lazy,
  Suspense,
  useReducer,
  useState,
  useEffect,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { captureInstall, env as installEnv, mayNudge, prefs } from './install'
import { ask, AskHost, Boundary, Empty, Loader } from './Signature'
import { buzz, startEffects } from './effects'
import { play } from './sound'
import {
  app,
  onBeforeUpdate,
  onUpdate,
  startRelease,
  takeUpdated,
  updateState as releaseState,
} from './release'
import { createRoot } from 'react-dom/client'
import {
  Tractor,
  Download,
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
  Clock,
} from 'lucide-react'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import './premium.css'
import './edition.css'
import './signature.css'
import './ops.css'
import './motion.css'
import './christmas.css'
import { TimeControl } from './TimeControl'
import { publishDraft, lastStep } from './drafts'
import { fleet } from './convoy'
import { bindClock, advance as advanceClock, clockTime, clockStamp, nowMs, startOf } from './clock'
import { LightChain } from './Atmosphere'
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
/** Karte mit eigenem Platzhalter in exakt der Kartenhöhe (.atlas): Die Seite wartet nicht auf Leaflet. */
const MapView = (props: ComponentProps<typeof Atlas>) => (
  <Suspense
    fallback={
      <section className="atlas skel skel-map" role="status">
        Karte wird geladen …
      </section>
    }
  >
    <Atlas {...props} />
  </Suspense>
)
const QRCodeSVG = lazy(() => import('qrcode.react').then((m) => ({ default: m.QRCodeSVG })))
const Dashboard = lazy(() => import('./OfficePages').then((m) => ({ default: m.Dashboard })))
const Members = lazy(() => import('./OfficePages').then((m) => ({ default: m.Members })))
const Schedule = lazy(() => import('./OfficePages').then((m) => ({ default: m.Schedule })))
const PartnersPanel = lazy(() => import('./OfficePages').then((m) => ({ default: m.PartnersPanel })))
const Studio = lazy(() => import('./Studio').then((m) => ({ default: m.Studio })))
// Arbeitsbereiche für Veranstalter, Leitstelle und Administration werden erst bei Bedarf geladen.
const Roster = lazy(() => import('./Roster').then((m) => ({ default: m.Roster })))
const Lineup = lazy(() => import('./Roster').then((m) => ({ default: m.Lineup })))
const Wizard = lazy(() => import('./Wizard').then((m) => ({ default: m.Wizard })))
const ShiftPlan = lazy(() => import('./Crew').then((m) => ({ default: m.ShiftPlan })))
const Admin = lazy(() => import('./Platform').then((m) => ({ default: m.Admin })))
const Dispatch = lazy(() => import('./Control').then((m) => ({ default: m.Dispatch })))
const RouteStudio = lazy(() => import('./RouteStudio').then((m) => ({ default: m.RouteStudio })))
// Willkommen, Installation, Update und Systembereich werden erst bei Bedarf geladen.
const Welcome = lazy(() => import('./Onboarding').then((m) => ({ default: m.Welcome })))
const InstallSheet = lazy(() => import('./Onboarding').then((m) => ({ default: m.InstallSheet })))
const UpdateNotice = lazy(() => import('./Onboarding').then((m) => ({ default: m.UpdateNotice })))
const SystemPanel = lazy(() => import('./Onboarding').then((m) => ({ default: m.SystemPanel })))
captureInstall()
startEffects()
// Lagen vor diesem Besuch schon Demodaten vor? Dann fragt der Präsentationsstart vor dem Zurücksetzen.
const hadData = (() => {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
})()
// Willkommen höchstens einmal pro Sitzung, Installationshinweis höchstens einmal pro Sitzung.
const SEEN = 'lichterhub-session-ui'
const seen = (k: string) => (sessionStorage.getItem(SEEN) || '').split(',').includes(k)
const markSeen = (k: string) =>
  sessionStorage.setItem(SEEN, [...(sessionStorage.getItem(SEEN) || '').split(','), k].join(','))
let db = restore()
// Vor einer Aktualisierung sofort speichern, damit keine Sekunde Demo-Zustand verloren geht.
onBeforeUpdate(() => {
  try {
    localStorage.setItem(key, JSON.stringify(db))
  } catch {
    /* Speicher voll oder gesperrt: der letzte periodische Stand bleibt erhalten. */
  }
})
bindClock(() => db.clock)
const pages = [
  ...officePages,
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
  'studio',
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
const now = () => clockTime()
const org = (e: Ride) => db.orgs[e.org].name
const date = (e: Ride) =>
  new Date(e.date + 'T12:00').toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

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
// Scrollpositionen je Adresse für Zurück/Vorwärts (nur in dieser Sitzung).
const scrolls: Record<string, number> = {}
let forward = false
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
let scrollQueued = false
addEventListener(
  'scroll',
  () => {
    if (scrollQueued) return
    scrollQueued = true
    requestAnimationFrame(() => {
      scrolls[location.hash] = scrollY
      scrollQueued = false
    })
  },
  { passive: true },
)
// Pass-Glanz: einmal je Pass und Sitzung, nur über dem Kopfbild (nie über dem QR-Code).
const sheens = new Map<string, number>()
function sheen(id: string) {
  const key = 'lh-sheen-' + id
  let t = sheens.get(id)
  if (t === undefined) {
    t = sessionStorage.getItem(key) ? 0 : Date.now()
    sessionStorage.setItem(key, '1')
    sheens.set(id, t)
  }
  return Date.now() - t < 1600
}
/** Gibt die App frei, sobald sie zum ersten Mal gezeichnet ist: Startbild blendet kurz aus. */
function releaseLaunch() {
  const l = document.getElementById('launch')
  if (!l) return
  l.classList.add('done')
  setTimeout(() => l.remove(), 400)
}
function App() {
  useEffect(releaseLaunch, [])
  const [resetId, remount] = useReducer((x) => x + 1, 0)
  const [, refresh] = useReducer((x) => x + 1, 0)
  const [filters, showFilters] = useState(false)
  const [online, connect] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => {
      connect(navigator.onLine)
      if (navigator.onLine) msg('Wieder online · deine Daten liegen weiter lokal')
    }
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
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
    [zone, Z] = useState(''),
    [sort, S] = useState('Datum'),
    [stage, J] = useState(0),
    [car, C] = useState('D1'),
    [editCar, E] = useState(''),
    [people, P] = useState('1'),
    [trailer, T] = useState('Nein'),
    [focus, H] = useState(-1),
    [issue, I] = useState(0)
  function save(message = '') {
    e.groups.forEach((g) => {
      if (
        g.leader &&
        !e.entries.some((a) => a.id === g.leader && a.group === g.name && accepted.includes(a.state))
      )
        g.leader = ''
    })
    try {
      localStorage.setItem(key, JSON.stringify(db))
    } catch {
      message = 'Lokaler Speicher nicht verfügbar'
    }
    refresh()
    if (message) msg(message)
  }
  useEffect(() => {
    if (officePages.includes(p)) db.role = 2
    else if (p === 'control') db.role = 3
    else if (p === 'post') db.role = 4
    else if (p === 'admin') db.role = 5
    else if (['join', 'pass', 'garage'].includes(p)) db.role = 1
    db.selected = e.id
    if (p === 'post' && db.person !== e.posts[e.selectedPost].user)
      switchPerson(db, e.posts[e.selectedPost].user)
    refresh()
  }, [p, e.id])
  function go(to: string, r = e) {
    if (officePages.includes(to)) db.role = 2
    if (to === 'join' || to === 'pass') db.role = 1
    if (to === 'control') db.role = 3
    if (to === 'post') db.role = 4
    if (to === 'editor') db.role = 2
    if (to === 'join') {
      const c =
        garageCars.find((c) => c.id === car && available(r, c.id)) ||
        garageCars.find((c) => available(r, c.id))
      if (c) {
        C(c.id)
        P(c.people)
        T(c.trailer)
      }
    }
    if (to === 'control') I(0)
    db.selected = r.id
    setModal('')
    H(-1)
    J(0)

    forward = true
    location.hash = to + '/' + r.id
    window.scrollTo(0, 0)
    save()
  }
  const w = { db, e, go, save, open: setModal }
  const allowed = memberPages(db, e)
  const limited = allowed && !allowed.includes(p) && (p === 'control' || officePages.includes(p))
  const restriction = (
    <div className="panel">
      <h3>
        <ShieldCheck /> Rollenvorschau
      </h3>
      <p>
        {profiles[db.person]} · {org(e)} ·{' '}
        {db.orgs[e.org].members.find((m) => m.user === db.person)?.role || 'Keine Mitgliedschaft'}
      </p>
      <p>
        Dieser Bereich ist für die aktuelle Zuordnung gesperrt. Wähle im Demo-Menü ein anderes Profil
        oder beende die Rollenvorschau.
      </p>
      <button className="gold" onClick={() => setModal('Demo')}>
        Profil wechseln
      </button>
    </div>
  )
  function role(n: number) {
    db.role = n
    if (n === 1) db.user = true
    go(rolePages[n])
  }
  useEffect(() => {
    window.onhashchange = () => {
      // Seitenübergänge erst nach der ersten Navigation (nicht beim Start).
      document.documentElement.classList.add('navigated')
      refresh()
      setModal('')
      // Neue Seite oben; Zurück/Vorwärts stellt die gemerkte Position wieder her.
      const y = forward ? 0 : scrolls[location.hash] || 0
      forward = false
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)))
    }
    let last = performance.now(),
      n = 0
    const timer = setInterval(() => {
      const t = performance.now()
      if (!db.frozen) advanceClock(db.clock, Math.min(1, (t - last) / 1000))
      if (!db.frozen)
        db.events.forEach((r) => {
          tick(r, Math.min(1, (t - last) / 1000))
          if (r.id === 0 && db.step >= 9 && db.step <= 13) r.elapsed = Math.min(r.elapsed, 12)
        })
      last = t
      if (++n % 20 === 0) save()
      else if (live && ['ride', 'post', 'control'].includes(p)) refresh()
    }, 250)
    return () => clearInterval(timer)
  }, [p, e.status, e.id, resetId])
  useEffect(() => {
    const t = setTimeout(() => msg(''), 3200)
    return () => clearTimeout(t)
  }, [toast])
  const presenting = db.step >= 0 || db.scenario >= 0
  const [welcome, setWelcome] = useState(
    () => !prefs().welcomeNever && !seen('welcome') && db.step < 0 && db.scenario < 0,
  )
  const [install, setInstall] = useState<'' | 'auto' | 'manual'>('')
  const ready = useSyncExternalStore(onUpdate, () => releaseState().ready)
  // Installationshinweis erst nach Nutzung (drei Seitenwechsel oder 45 Sekunden), nie während einer Vorführung.
  const [visits, countVisit] = useReducer((x) => x + 1, 0)
  const [timeUp, setTimeUp] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setTimeUp(true), 45000)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => countVisit(), [p])
  useEffect(() => {
    if (install || seen('install')) return
    const engaged = timeUp || visits > 3
    if (
      mayNudge(installEnv(), prefs(), {
        now: Date.now(),
        presenting,
        welcomeOpen: welcome || !!modal,
        engaged,
      })
    ) {
      markSeen('install')
      setInstall('auto')
    }
  }, [timeUp, visits, presenting, welcome, modal, install])
  const closeWelcome = () => {
    markSeen('welcome')
    setWelcome(false)
  }
  useEffect(() => {
    // Wiederanlauf: Führung und Szenario stehen im gespeicherten Zustand; nichts wird erneut ausgeführt.
    if (db.step >= 0) msg('Vorführung nach dem Neuladen fortgesetzt · ' + steps[db.step])
    else if (db.scenario >= 0) msg('Szenario nach dem Neuladen fortgesetzt')
    else if (takeUpdated()) {
      // Signature-Moment: erfolgreiches Update (Daten blieben erhalten).
      msg('Aktualisiert auf Version ' + app.version + ' · deine Daten sind erhalten')
      play('signature')
    }
  }, [])
  const on = (i: number) => !e.off.includes(modules[i])
  const live = e.status === 1
  const garageCars = db.cars.filter((c) => c.owner === db.person)
  const chosen = garageCars.find((c) => c.id === car) || garageCars[0]
  const vehicle = (id: string) => db.cars.find((c) => c.id === id)?.name || id
  const own = e.entries.filter((a) => !a.guest && (a.user ?? 0) === db.person)
  const entry = own.find((a) => a.id === e.selectedPass) || own[0]
  function passOf(r: Ride, id: string) {
    r.selectedPass = id
    go('pass', r)
  }
  const line = timeline(e.route, e.pace),
    end = line.at(-1)!,
    current = position(e.route, e.elapsed, e.pace),
    point = line[e.watch] || end
  const eta = Math.ceil(point.min - e.elapsed + e.delay)
  const time = (min: number) => new Date('2026-01-01T' + e.start + ':00Z').getTime() + min * 60000
  const hm = (min: number) => new Date(time(Math.round(min))).toISOString().slice(11, 16)
  const shift = Math.ceil((e.waited || 0) + e.delay)
  const listed = (r: Ride) => r.status !== 3 && !r.hidden
  const vehicleClasses = (r: Ride) => [
    ...new Set([
      ...r.types,
      ...r.entries.filter((a) => accepted.includes(a.state) && a.type).map((a) => a.type!),
    ]),
  ]
  const visible = db.events.filter(listed)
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
    ) : p === 'live' && !db.events.some((r) => r.status === 1) ? (
      <Empty
        art="convoy"
        title="Gerade ist keine Lichterfahrt unterwegs"
        text="Sobald ein Konvoi startet, erscheint er hier mit Karte und Ankunftszeit."
      >
        {link('Kommende Termine', 'events')}
      </Empty>
    ) : (
      <Empty
        art="map"
        title="Keine passenden Fahrten"
        text="Suche oder Filter schließen alle Termine aus."
      >
        {button('Filter zurücksetzen', resetFilters)}
      </Empty>
    )
  }
  function resetFilters() {
    Q('')
    R('')
    F('')
    K('')
    D('')
    U('')
    Z('')
  }
  function discover(to: string, area = '') {
    resetFilters()
    if (zones[area]) Z(area)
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
  const home = p === 'home' && (
    <Home
      db={db}
      events={visible}
      search={search}
      open={(r, to = 'ride') => go(to, r)}
      go={(to) => (to === 'control' ? role(3) : go(to))}
      discover={discover}
      toggleFav={(r) => {
        r.fav = !r.fav
        save(r.fav ? 'Als Favorit gespeichert' : 'Favorit entfernt')
      }}
    />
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
        (!zone || zones[zone].includes(r.state)) &&
        (!kind || vehicleClasses(r).includes(kind)) &&
        (!day || r.date === day) &&
        (!filter ||
          (filter === 'Anmeldung offen'
            ? !r.status && !r.off.includes('Anmeldung')
            : statuses[r.status] === filter)) &&
        (radius && origin
          ? distance(r.route[0], origin.route[0]) <= +radius
          : (r.city + r.zip + r.name + r.state).toLowerCase().includes(q)),
    )
    .sort((a, b) =>
      sort === 'Datum'
        ? Number(a.status === 2) - Number(b.status === 2) || a.date.localeCompare(b.date)
        : a.city.localeCompare(b.city),
    )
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
      <button className="filter-toggle" aria-expanded={filters} onClick={() => showFilters(!filters)}>
        <SlidersHorizontal /> Filter & Sortierung{' '}
        <b>{[region, kind, filter, radius, day, zone].filter(Boolean).length || ''}</b>
        <ChevronDown />
      </button>
      <div className={'row filters ' + (filters ? 'shown' : '')}>
        {chooser('Bundesland', region, regions.map((r) => r[1]).sort(), R)}
        {chooser('Fahrzeug', kind, types, K)}
        {chooser('Status', filter, [...statuses.slice(0, 3), 'Anmeldung offen'], F)}
        {chooser('Umkreis (km)', radius, ['25', '50', '100', '250'], U)}
        <input aria-label="Datum" type="date" value={day} onChange={(x) => D(x.target.value)} />
        {select('Sortieren', sort, ['Datum', 'Ort'], S)}
        {button('Zurücksetzen', resetFilters)}
      </div>
      {zone && (
        <button className="chip on" onClick={() => Z('')} aria-label={'Region ' + zone + ' entfernen'}>
          <MapPin /> Region {zone} <X />
        </button>
      )}
      {radius && !origin && (
        <p>Für den Umkreis bitte einen vollständigen Demo-Ort oder eine Demo-PLZ eingeben.</p>
      )}
      <div className="between">
        <h3>
          {results.length} {results.length === 1 ? 'Fahrt' : 'Fahrten'}
        </h3>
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
        <MapView events={results} open={(r) => go('ride', r)} />
      ) : (
        cards(results)
      )}
    </>
  )
  function register() {
    if (!chosen) return
    const a = admit(e, chosen.id, people, trailer, db.person)
    if (!a) return
    a.type = chosen.type
    a.length = parseFloat(chosen.size) || 5
    db.role = 1
    play('signature')
    buzz('success')
    go('pass')
  }
  function updateState(state: string, a = entry) {
    if (state === 'Eingecheckt') {
      if (!checkIn(a)) {
        msg('Bitte zuerst die Teilnahme bestätigen.')
        return
      }
      // Signature-Moment erst nach erfolgreichem Check-in, nie vorher.
      play('checkin')
      buzz('success')
    } else {
      a.state = state
      if (state === 'Bestätigt') play('confirm')
    }
    save(state)
  }
  const join = (
    <div className="box narrow wizard">
      <div
        className="cover"
        style={{
          backgroundImage: 'linear-gradient(0deg,#101b2b,transparent),url(' + photo(e.photo) + ')',
        }}
      >
        <TicketCheck /> Teilnahme
      </div>
      <small>
        {e.name} · Schritt {stage + 1} von 4
      </small>
      <progress max="4" value={stage + 1} />
      <h2>
        {['Fahrzeug auswählen', 'Angaben prüfen', 'Teilnahmebedingungen', 'Zusammenfassung'][stage]}
      </h2>
      {stage === 0 && !garageCars.some((c) => available(e, c.id)) && (
        <p>Füge ein weiteres Fahrzeug hinzu, um es hier anzumelden.</p>
      )}
      {stage === 0 ? (
        <>
          {garageCars.map((c) => (
            <button
              key={c.id}
              disabled={!available(e, c.id)}
              aria-pressed={chosen?.id === c.id}
              className={'pick ' + (chosen?.id === c.id ? 'accent' : '')}
              onClick={() => {
                C(c.id)
                P(c.people)
                T(c.trailer)
              }}
            >
              <Tractor />
              <span>
                {c.name}
                <small>
                  {c.type} · {c.plate}
                </small>
              </span>
              {chosen?.id === c.id && <CircleCheck />}
            </button>
          ))}
          {button('Fahrzeug hinzufügen', () => {
            E('')
            setModal('Fahrzeug')
          })}
        </>
      ) : (
        <p>
          {profiles[db.person]} · {chosen?.name} · {e.city}
        </p>
      )}
      {stage === 1 ? (
        <>
          <label>Anhänger{select('Anhänger', trailer, ['Nein', 'Ja'], T)}</label>
          <label>
            Begleitpersonen
            <input type="number" min="0" max="9" value={people} onChange={(x) => P(x.target.value)} />
          </label>
        </>
      ) : stage === 2 ? (
        <p>
          <ShieldCheck /> {e.terms}
        </p>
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
            !available(e, chosen.id) ||
            !!e.status,
        )}
      </div>
    </div>
  )
  const passField = (label: string, value: ReactNode) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
  const pass =
    p !== 'pass' ? null : entry ? (
      <div className="pass-page">
        <article className="event-pass" aria-label="Digitaler Teilnehmerpass">
          <div
            className={'pass-head' + (sheen(entry.id) ? ' moment' : '')}
            style={{ backgroundImage: 'url(' + photo(e.photo) + ')' }}
          >
            <div className="pass-brand">
              <img src="./mark.svg" width="44" height="32" alt="" />
              <span>
                Lichterfahrt<b>HUB</b>
              </span>
              <em>Demo</em>
            </div>
            <small>
              <TicketCheck /> Teilnehmerpass · {entry.id}
            </small>
            <h2>{e.name}</h2>
            <p>
              {date(e)} · {e.start} Uhr · {e.city}
            </p>
          </div>
          {own.length > 1 && (
            <select
              className="pass-switch"
              aria-label="Pass wechseln"
              value={entry.id}
              onChange={(x) => passOf(e, x.target.value)}
            >
              {own.map((a) => (
                <option key={a.id} value={a.id}>
                  {vehicle(a.car)} · {a.state}
                </option>
              ))}
            </select>
          )}
          <div className="pass-identity">
            <div className="pass-number">
              <small>Start</small>
              <b>{String(numberOf(entry)).padStart(3, '0')}</b>
            </div>
            <div className="pass-driver">
              <b>{driver(entry)}</b>
              <span>
                <VehicleIcon type={entry.type} size={18} /> {vehicle(entry.car)}
              </span>
              <span className={'pass-state st-' + entry.state.replace(/\s/g, '')}>{entry.state}</span>
            </div>
            <img
              className="pass-car"
              src={photo(Math.max(0, Math.min(types.indexOf(entry.type || 'Traktor'), 3)))}
              alt=""
            />
          </div>
          <div className="perforation" aria-hidden="true" />
          {accepted.includes(entry.state) ? (
            <div className="pass-body">
              <dl className="pass-fields">
                {on(2) && passField('Fahrzeuggruppe', 'Gruppe ' + entry.group)}
                {on(2) &&
                  passField(
                    'Aufstellbereich',
                    e.groups.find((g) => g.name === entry.group)?.area || '—',
                  )}
                {passField('Check-in', hm(-60) + ' Uhr')}
                {passField('Sammelpunkt', line[0].name)}
                {passField('Fahrzeugtyp', entry.type || '—')}
                {passField('Ansprechpartner', db.orgs[e.org].contact + ' · ' + org(e))}
              </dl>
              {on(3) && (
                <div className="pass-code">
                  <QRCodeSVG
                    value={entry.id}
                    size={156}
                    marginSize={3}
                    title={'Check-in-Code ' + entry.id}
                  />
                  <small>Am Sammelpunkt vorzeigen</small>
                </div>
              )}
            </div>
          ) : (
            <p className="pass-pending">
              <Clock3 /> Die Anmeldung wird vom Veranstalter geprüft. Startnummer, Gruppe und QR-Code
              erscheinen nach der Freigabe.
            </p>
          )}
          <div className="pass-foot">
            <span>{org(e)}</span>
            <span>Fiktive Demodaten · kein gültiges Ticket</span>
          </div>
        </article>
        <div className="pass-actions">
          {entry.state === 'Bestätigt' &&
            on(3) &&
            button('Demo-Check-in', () => updateState('Eingecheckt'), 'gold')}
          {!accepted.includes(entry.state) &&
            entry.state !== 'Storniert' &&
            entry.state !== 'Abgelehnt' &&
            button('Stornieren', () => updateState('Storniert'))}
          {!e.status && on(0) && link('Weiteres Fahrzeug anmelden', 'join')}
          {button('Zum Veranstalter', () => role(2))}
          {button('Problem melden', () => setModal('Vorfall'))}
          {link('Meine Nachrichten', 'news')}
        </div>
      </div>
    ) : (
      <Empty
        art="star"
        title="Noch kein Teilnehmerausweis"
        text="Der Ausweis entsteht, sobald der Veranstalter deine Anmeldung bestätigt. Er enthält Startnummer, Gruppe, Aufstellbereich und den QR-Code für den Check-in."
      >
        {!e.status && on(0) && link('Für ' + e.name + ' anmelden', 'join', 'gold')}
        {link('Veranstaltungen ansehen', 'events')}
      </Empty>
    )
  const history = (id: string) =>
    db.events.flatMap((r) => r.entries.filter((a) => a.car === id && !a.guest).map((a) => ({ r, a })))
  const garage = p === 'garage' && (
    <div className="garage">
      <div className="sig-head">
        <div>
          <span className="kicker">Digitale Garage · {profiles[db.person]}</span>
          <h2>
            Meine Fahrzeuge <sup>{garageCars.length}</sup>
          </h2>
        </div>
        <div className="row">
          {link('Fahrt auswählen', 'events')}
          {button(
            'Fahrzeug hinzufügen',
            () => {
              E('')
              setModal('Fahrzeug')
            },
            'gold',
          )}
        </div>
      </div>
      {!garageCars.length && (
        <div className="sig-empty">
          <VehicleIcon type="Traktor" size={44} />
          <h3>Deine Garage ist noch leer</h3>
          <p>Lege dein erstes Demo-Fahrzeug an. Bei jeder Anmeldung übernimmst du es mit einem Tipp.</p>
        </div>
      )}
      {garageCars.map((c) => {
        const runs = history(c.id)
        const len = (parseFloat(c.size) || 5) + (c.trailer === 'Ja' ? 5 : 0)
        return (
          <section className="vehicle-profile" key={c.id} aria-label={c.name}>
            <div className="vehicle-photo">
              <img
                src={photo(Math.max(0, Math.min(types.indexOf(c.type), 3)))}
                alt={'Symbolbild ' + c.type}
              />
              <span className="plate" aria-label="Fiktives Kennzeichen">
                {c.plate}
              </span>
            </div>
            <div className="vehicle-data">
              <small className="vehicle-type">
                <VehicleIcon type={c.type} size={20} /> {c.type}
                <span className={'pill' + (c.status === 'Bereit' ? ' ok' : '')}>{c.status}</span>
              </small>
              <h3>{c.name}</h3>
              <p className="decor">
                <Sparkles /> {c.decor}
              </p>
              <dl className="spec">
                <div>
                  <dt>Maße L × B × H</dt>
                  <dd>{c.size}</dd>
                </div>
                <div>
                  <dt>Länge im Konvoi</dt>
                  <dd>{len.toLocaleString('de-DE')} m</dd>
                </div>
                <div>
                  <dt>Anhänger</dt>
                  <dd>{c.trailer}</dd>
                </div>
                <div>
                  <dt>Begleitung</dt>
                  <dd>{c.people} Pers.</dd>
                </div>
              </dl>
              <div className="history">
                <b>Einsatzhistorie</b>
                {runs.length ? (
                  <ul>
                    {runs.map(({ r, a }) => (
                      <li key={a.id}>
                        <button onClick={() => passOf(r, a.id)}>
                          <span>
                            {r.name}
                            <small>
                              {date(r)} · Nr. {numberOf(a)}
                            </small>
                          </span>
                          <em className={'pass-state st-' + a.state.replace(/\s/g, '')}>{a.state}</em>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <small>Noch keine Teilnahme. Wähle eine Fahrt und melde das Fahrzeug an.</small>
                )}
              </div>
              <div className="row">
                {button('Bearbeiten', () => {
                  E(c.id)
                  setModal('Fahrzeug')
                })}
                {button(
                  'Entfernen',
                  async () => {
                    if (
                      await ask({
                        title: '„' + c.name + '“ aus der Garage entfernen?',
                        text: 'Das Fahrzeug wird aus diesem Profil gelöscht. Fahrzeuge mit Anmeldungen lassen sich nicht entfernen.',
                        confirm: 'Fahrzeug entfernen',
                        tone: 'danger',
                      })
                    ) {
                      db.cars = db.cars.filter((v) => v !== c)
                      save('Fahrzeug entfernt')
                    }
                  },
                  '',
                  db.events.some((r) => r.entries.some((a) => a.car === c.id)),
                )}
              </div>
            </div>
          </section>
        )
      })}
    </div>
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
      {field(
        'Fiktives Kennzeichen',
        'plate',
        model?.plate || 'DEMO ' + String(db.cars.length + 1).padStart(2, '0'),
      )}
      {field('Maße', 'size', model?.size || '5 × 2 × 3 m')}
      {field('Dekoration', 'decor', model?.decor || 'Lichterkette')}
      <label>
        Begleitpersonen
        <input
          name="people"
          type="number"
          required
          min={0}
          max={9}
          defaultValue={model?.people || '0'}
        />
      </label>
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
      if (
        db.cars.some((a) => a !== model && a.plate.trim().toUpperCase() === v.plate.trim().toUpperCase())
      ) {
        void ask({
          title: 'Kennzeichen bereits vergeben',
          text:
            'Das Demo-Kennzeichen „' +
            v.plate.trim() +
            '“ gehört schon zu einem anderen Fahrzeug. Bitte ein anderes eintragen.',
          notice: true,
          icon: 'alert',
        })
        return
      }
      const c = Object.assign(model || { id: crypto.randomUUID(), owner: db.person }, v) as typeof chosen
      if (!model) db.cars.push(c)
      db.events.forEach((r) =>
        r.entries
          .filter((a) => a.car === c.id)
          .forEach((a) => {
            a.type = c.type
            a.length = parseFloat(c.size) || 5
          }),
      )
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
  // Ereignisstimmung: aus Status und zentraler Demo-Zeit abgeleitet, rein dekorativ.
  const phase =
    e.status === 3
      ? 'draft'
      : e.status === 2
        ? 'finish'
        : live
          ? e.lost || e.paused
            ? 'interrupted'
            : 'live'
          : startOf(e) - nowMs() < 86400000
            ? 'soon'
            : 'prep'
  const banner = (
    <div
      className={'banner phase-' + phase}
      style={{
        backgroundImage:
          'linear-gradient(90deg,#050a12 5%,#050a12dd 38%,transparent),url(' + photo(e.photo) + ')',
      }}
    >
      {phase !== 'interrupted' && phase !== 'draft' && <LightChain className="banner-chain" />}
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
              void ask({
                title: 'Link zu dieser Fahrt',
                text: 'Der Browser erlaubt kein automatisches Kopieren. Adresse markieren und kopieren.',
                notice: true,
                icon: 'link',
                copy: location.href,
              })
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
        [end.km.toFixed(1).replace('.', ',') + ' km', 'Strecke'],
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
    <div className="box schedule">
      <h3>
        <Clock3 /> {live ? 'Durchfahrt · Prognose' : 'Durchfahrt · Plan'}
      </h3>
      {line.map((a, i) => (
        <button
          key={i}
          className="line"
          onClick={() => {
            H(i)
            document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
          }}
        >
          {i + 1}. {a.name}
          <small>
            {a.stop ? '+' + a.stop + ' min ' : ''}
            {live && a.min > e.elapsed && e.lost
              ? 'GPS fehlt'
              : hm(a.min + (live && a.min > e.elapsed ? shift : 0))}
          </small>
        </button>
      ))}
    </div>
  )
  const progress = Math.round((current.km / (end.km || 1)) * 100)
  const radar = live && on(1) && (
    <div className="box radar">
      <div className="between">
        <h3>
          <Radio /> {on(10) ? 'Zuschauer-Radar' : 'Konvoi'}
        </h3>
        <b>{progress}%</b>
      </div>
      <progress value={progress} max="100" />
      <div className="radar-stats">
        <div>
          <small>Zuletzt passiert</small>
          <strong>{current.name}</strong>
        </div>
        <div>
          <small>
            {e.lost
              ? 'GPS unterbrochen · Daten veraltet'
              : (e.paused ? 'Pausiert' : 'GPS-Simulation') + ' · +' + shift + ' min'}
          </small>
          <strong>
            {e.lost
              ? 'Prognose ausgesetzt'
              : point.min <= e.elapsed
                ? 'Spitze angekommen'
                : (() => {
                    // Zeitfenster statt Minutengenauigkeit: Unsicherheit wächst mit der Entfernung.
                    const spread = Math.max(2, Math.round(eta * 0.15))
                    const step5 = (m: number, up: boolean) =>
                      (up ? Math.ceil(m / 5) : Math.floor(m / 5)) * 5
                    return (
                      'ca. ' +
                      hm(step5(point.min + shift - spread, false)) +
                      '–' +
                      hm(step5(point.min + shift + spread, true)) +
                      ' Uhr'
                    )
                  })()}
          </strong>
          {!e.lost && point.min > e.elapsed && (
            <small className="eta-note">
              Spitze in etwa {eta} Min. · Schätzung aus simulierten Positionen
            </small>
          )}
        </div>
      </div>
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
          {line.map(
            (a, i) =>
              a.kind === road[7] && (
                <button
                  key={i}
                  className="safety"
                  onClick={() => {
                    e.watch = i
                    H(i)
                    save()
                    document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
                  }}
                >
                  <ShieldCheck /> Zuschauerbereich · {a.name}
                  <ChevronRight />
                </button>
              ),
          )}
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
    mail(w, body, to, urgent)
    save(db.settings.includes('Nachrichtenvorschau') ? body : 'Lokal veröffentlicht')
  }
  function feed(publicOnly = false) {
    return on(6) && <Messages w={w} publicOnly={publicOnly} />
  }
  const info = (
    <div className="box">
      <h3>Gut zu wissen</h3>
      <p>
        Geschmückte Fahrzeuge ziehen vom {line[0].name} bis zum Ziel {end.name} durch {e.city}. Mit dabei
        sind {new Intl.ListFormat('de-DE').format(vehicleClasses(e))}.
      </p>
      <h4>Teilnahme</h4>
      {e.terms}
      <h4>Für Familien</h4>Am {line.find((a) => a.kind === road[7])?.name || end.name} hinter den
      Absperrungen bleiben. Parkflächen am Start nutzen.
      {on(7) && (
        <>
          <h4>Unterstützer · Demo</h4>
          <Sparkles /> {e.sponsor} · Lichttechnik
          {e.partners.map((a, i) => (
            <div className="sponsor" key={i}>
              <img src={'./badge' + a.logo + '.svg'} width="36" alt="" />
              {a.name} · {a.category}
            </div>
          ))}
        </>
      )}
      {on(8) && (
        <>
          <h4>Externe Spenden · Muster</h4>
          {e.donation} · {e.purpose}. Sammelstelle {e.collection}. Musterportal {e.portal} · Empfänger{' '}
          {e.recipient}. Keine Zahlung über den HUB.<p>Ungültiges Muster {e.bank} · kein Zahlungsziel</p>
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
          <section className="finale moment" aria-labelledby="finale-title">
            <LightChain className="finale-chain" bulbs={26} />
            <h2 id="finale-title">Danke für dieses Lichtermeer.</h2>
            <p>{e.name} ist beendet. Die Bilanz stammt aus den Daten dieser Demo-Fahrt.</p>
            <dl>
              {[
                [e.entries.filter((a) => a.state === 'Teilgenommen').length, 'Fahrzeuge dabei'],
                [end.km.toFixed(1).replace('.', ',') + ' km', 'Strecke'],
                [line.length, 'Stationen'],
                [e.posts.length, 'Posten eingeplant'],
              ].map(([a, b]) => (
                <div key={b}>
                  <dd>{a}</dd>
                  <dt>{b}</dt>
                </div>
              ))}
            </dl>
            {on(8) && (
              <p className="finale-note">
                Spenden wurden extern gesammelt ({e.purpose}). Der HUB nimmt keine Spenden an und kennt
                keine Beträge.
              </p>
            )}
          </section>
          <h2>Rückblick</h2>
          {gallery}
        </>
      )}
      {!live && metrics}
      <div className="split live-layout">
        <div>
          <MapView ride={e} focus={focus} />
          {live ? (
            <>
              {radar}
              {feed(true)}
            </>
          ) : (
            info
          )}
        </div>
        <div>
          {live && metrics}
          {schedule}
        </div>
      </div>
      {live ? info : feed(true)}
      {e.status !== 2 && gallery}
    </>
  )
  function statusChange(n: number) {
    if (n === 1 && e.status !== 1)
      Object.assign(e, { elapsed: 0, delay: 0, waited: 0, paused: false, lost: false })
    if (n === 1 && e.status !== 1) play('arrival')
    if (n === 2 && e.status !== 2) play('finale')
    e.status = n
    if (n === 2)
      e.entries.forEach((a) => {
        if (a.state === 'Eingecheckt') a.state = 'Teilgenommen'
      })
    save(statuses[n])
  }
  function start() {
    Object.assign(e, { elapsed: 0, paused: false, lost: false, delay: 0, waited: 0 })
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
    image = '',
    pointIndex = e.route.findIndex((p) => p.name === place),
    vehicle = '',
  ) {
    e.issues.unshift({
      vehicle: vehicle || undefined,
      id: e.issues.length + 1,
      opened: nowMs(),
      image,
      point: pointIndex,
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
    a.closed = states.indexOf(state) >= 4 ? nowMs() : undefined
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
      <label>
        Ort (fiktiv)
        <select
          name="place"
          defaultValue={
            p === 'post' ? e.posts[e.selectedPost].point : line.findIndex((a) => a.name === current.name)
          }
        >
          {line.map((l, i) => (
            <option value={i} key={i}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Demo-Bild (optional)
        <select name="image">
          <option value="">Ohne Bild</option>
          {['Traktor', 'Lkw', 'Konvoi', 'Oldtimer'].map((l, i) => (
            <option key={i} value={photo(i)}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label>
        Fahrzeug (optional)
        <select name="vehicle" defaultValue="">
          <option value="">Kein Fahrzeug</option>
          {placed(e).map((a) => (
            <option key={a.id} value={a.id}>
              #{numberOf(a)} · {driver(a)} · Gruppe {a.group}
            </option>
          ))}
        </select>
      </label>
      {field('Beschreibung', 'note', 'Motor ausgefallen')}
    </>,
    'Intern melden',
    (v) => report(v.category, v.note, line[+v.place].name, v.priority, v.image, +v.place, v.vehicle),
  )
  const incidents = (
    <div className="box cases">
      <div className="between">
        <h3>
          <Siren /> Vorfälle · {e.issues.filter((a) => states.indexOf(a.status) < 4).length} offen
        </h3>
        {button('Melden', () => setModal('Vorfall'))}
      </div>
      {!e.issues.length && (
        <small>
          <CircleCheck /> Keine Vorfälle gemeldet
        </small>
      )}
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
                  [...new Set(['Nicht zugewiesen', 'Einsatzleitung', e.crew, ...profiles])],
                  (v) => assign(a, states[2], v),
                )}
                {select('Bearbeitungsstatus', a.status, states, (v) => assign(a, v))}
                {button('Übernehmen', () => assign(a, states[3], 'Einsatzleitung'))}
                {on(6) && button('Öffentlich informieren', () => setModal('Hinweis'))}
              </div>
              {a.point !== undefined &&
                button('Ort auf Karte', () => {
                  H(a.point!)
                  document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
                })}
              <CaseExtras
                a={a}
                w={w}
                locate={
                  e.status === 1
                    ? (g) => {
                        H(
                          -2 -
                            Math.max(
                              0,
                              fleet(e).findIndex((s) => s.title === 'Gruppe ' + g),
                            ),
                        )
                        document.querySelector('.atlas')?.scrollIntoView({ block: 'center' })
                      }
                    : undefined
                }
              />
            </>
          )}
        </section>
      ))}
    </div>
  )
  const tasks = on(4) && (
    <div className="box worktasks">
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
      {['portal', 'crew'].includes(p) &&
        form(field('Aufgabe', 'task'), 'Zuweisen', (v) => {
          e.tasks.push(v.task)
          save()
        })}
    </div>
  )
  const post =
    p === 'post' &&
    (on(5) ? (
      <Field w={w} report={() => setModal('Vorfall')}>
        {tasks}
        {warning}
        {feed()}
      </Field>
    ) : (
      <p>Streckenposten sind deaktiviert.</p>
    ))
  // A reproducible incident chain: every step changes the shared model, nothing is random.
  const chainSteps = [
    ['Panne gemeldet', 'Ein Fahrer meldet über die App einen Motorausfall.'],
    ['Leitstelle quittiert', 'Die Meldung ist mit Ort und Priorität eingegangen.'],
    ['Bearbeiter übernimmt', 'Die Einsatzleitung ist für den Vorgang zuständig.'],
    ['Gruppe hält an', 'Der Konvoi wartet sechs Minuten, bis die Strecke frei ist.'],
    ['Prognose aktualisiert', 'Alle Durchfahrtszeiten verschieben sich automatisch.'],
    ['Info freigegeben', 'Ein neutraler Hinweis ohne interne Details wird veröffentlicht.'],
    ['Zuschauer informiert', 'Familien sehen Hinweis und neue Ankunftszeit.'],
    ['Vorfall abgeschlossen', 'Lösung und Verlauf bleiben dokumentiert.'],
    ['Fahrt fortgesetzt', 'Der Konvoi fährt weiter, die Wartezeit bleibt eingerechnet.'],
  ] as const
  function chainStep() {
    const k = e.chain + 1
    const a = e.issues.find((x) => x.category === 'Fahrzeugpanne' && states.indexOf(x.status) < 4)
    if (k === 0) {
      Object.assign(e, { paused: false, lost: false })
      report(
        'Fahrzeugpanne',
        'Motor ausgefallen · Fahrzeug steht am Fahrbahnrand',
        current.name,
        'Dringend',
        '',
        e.route.findIndex((p) => p.name === current.name),
        placed(e).find((x) => x.group === 'B')?.id,
      )
    }
    if (k === 1 && a) assign(a, 'Wahrgenommen')
    if (k === 2 && a) assign(a, 'In Bearbeitung', 'Einsatzleitung')
    if (k === 3) e.delay += 6
    if (k === 5)
      mail(
        w,
        'Kurzer Halt wegen einer Fahrzeugpanne · Ankunft rund sechs Minuten später',
        'Öffentlich',
        true,
      )
    if (k === 7 && a) {
      a.resolution = 'Fahrzeug an den Rand gezogen, Gruppe schließt auf'
      assign(a, 'Gelöst')
      assign(a, 'Abgeschlossen')
    }
    if (k === 8) e.paused = false
    e.chain = k >= chainSteps.length ? -1 : k
    save(k < chainSteps.length ? chainSteps[k][0] : 'Pannenkette abgeschlossen')
  }
  const chain = (
    <div className="chain">
      <h4>Szenario · Fahrzeugpanne</h4>
      <ol>
        {chainSteps.map(([t, d], i) => (
          <li key={t} className={i <= e.chain ? 'done' : i === e.chain + 1 ? 'next' : ''}>
            <b>{t}</b>
            {i === e.chain && <small>{d}</small>}
          </li>
        ))}
      </ol>
      {e.chain >= 3 && (
        <p className="chain-eta">
          Ankunft Ziel {hm(end.min + shift)} Uhr <em>+{shift} min</em>
        </p>
      )}
      <div className="row">
        {button(
          e.chain < 0
            ? 'Pannenkette starten'
            : e.chain === chainSteps.length - 1
              ? 'Szenario abschließen'
              : 'Weiter: ' + chainSteps[e.chain + 1][0],
          chainStep,
          'gold',
          !live,
        )}
        {e.chain === 5 && link('Zuschaueransicht', 'ride')}
      </div>
      {!live && <small>Zuerst die Fahrt live starten.</small>}
    </div>
  )
  const control = p === 'control' && (
    <Dispatch
      w={w}
      controls={controls}
      picker={picker}
      cases={incidents}
      feed={feed()}
      focus={focus}
      setFocus={H}
      trigger={() => report()}
      chain={chain}
    />
  )

  const editor = p === 'editor' && <RouteStudio w={w} focus={focus} H={H} msg={msg} />
  const eventForm = form(
    <>
      {field('Titel', 'name', modal === 'Neu' ? '' : e.name)}
      {modal === 'Neu' && (
        <label>
          Region
          <select name="region" defaultValue={e.city}>
            {options(regions.map((a) => a[0]))}
          </select>
        </label>
      )}
      <label>
        Organisation
        <select name="org" defaultValue={e.org}>
          {db.orgs.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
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
      const changedOrg = r.org !== +v.org
      Object.assign(r, v, { photo: +photo, org: +v.org })
      if (changedOrg || region) r.eventMembers = db.orgs[r.org].members.map((m) => m.user)
      if (region && !db.orgs[r.org].allowJoin) r.off.push('Anmeldung')
      if (region) db.events.push(r)
      go('portal', r)
    },
  )
  const actions = (
    <div className="row quick">
      {button('Bearbeiten', () => setModal('Bearbeiten'))}
      {button('Duplizieren', () => {
        const r = {
          ...structuredClone(e),
          id: db.events.length,
          name: e.name + ' Kopie',
          status: 3,
          hidden: false,
          entries: [],
          issues: [],
          messages: [],
          post: 'Eingeteilt',
          fav: false,
          elapsed: 0,
          delay: 0,
          waited: 0,
          paused: false,
          lost: false,
        }
        r.groups.forEach((g) => (g.leader = ''))
        r.posts.forEach((p) => {
          p.state = 'Eingeteilt'
          p.done = false
        })
        r.selectedPost = 0
        r.selectedPass = ''
        r.alarm = false
        r.approved = false
        db.events.push(r)
        go('portal', r)
      })}
      {e.status === 3 ? (
        button('Veröffentlichen', () => statusChange(0), 'gold')
      ) : e.hidden ? (
        <small>Öffentlich ausgeblendet</small>
      ) : (
        link('Öffentliche Ansicht', 'ride')
      )}
      {link(
        <>
          <Route /> Tourenplanung
        </>,
        'editor',
      )}
      {button(
        <>
          <Radio /> Leitstelle
        </>,
        () => role(3),
        'gold',
      )}
    </div>
  )
  const requests = !!own.length && (
    <div className="panel">
      <h3>Anmeldungen · {profiles[db.person]}</h3>
      {own.map((a) => (
        <div className="roster" key={a.id}>
          <small>
            № {numberOf(a)} · {driver(a)}
          </small>
          <p>
            {' '}
            {vehicle(a.car)} · {a.people} Begleitpersonen · Anhänger {a.trailer}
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
              (v) => updateState(v, a),
            )}
            {on(2) &&
              select(
                'Gruppe',
                a.group,
                e.groups.map((g) => g.name),
                (v) => {
                  a.group = v
                  save()
                },
              )}
            {!accepted.includes(a.state) &&
              a.state !== 'Storniert' &&
              button('Bestätigen', () => updateState('Bestätigt', a), 'gold')}
            {!a.guest && button('Pass anzeigen', () => passOf(e, a.id))}
          </div>
          {on(3) && a.state === 'Bestätigt' && (
            <CheckIn key={a.id} code={a.id} confirm={() => updateState('Eingecheckt', a)} />
          )}
        </div>
      ))}
    </div>
  )
  const portal = p === 'portal' && (
    <Dashboard w={w} actions={actions} requests={requests} tasks={tasks} />
  )
  const system = (
    <Suspense fallback={null}>
      <SystemPanel presenting={presenting} openInstall={() => setInstall('manual')} />
    </Suspense>
  )
  const settings = (
    <>
      <h2>Einstellungen</h2>
      {actions}
      <div className="panel">
        {select('Veranstaltungsstatus', statuses[e.status], statuses, (v) =>
          statusChange(statuses.indexOf(v)),
        )}
        <h3>Module</h3>
        {modules.map((m) => (
          <label key={m} className="line">
            {m}
            <input type="checkbox" checked={!e.off.includes(m)} onChange={() => toggle(e.off, m)} />
          </label>
        ))}
      </div>
      {system}
    </>
  )
  const admin = p === 'admin' && (
    <Admin w={w}>{button('Datenexport', () => download('demo.json', JSON.stringify(db)))}</Admin>
  )
  const profile = p === 'profile' && (
    <>
      <div className="profile-art">
        <small>Mein Bereich</small>
        <h2>{db.user ? 'Hallo, ' + profiles[db.person].split(' ')[0] : 'Willkommen'}</h2>
        <p>
          {garageCars.length} Fahrzeuge · {db.events.filter((r) => r.fav).length} Favoriten
        </p>
      </div>
      <div className="box">
        <h3>
          <img className="avatar" src={photo(0)} alt="" /> {db.user ? profiles[db.person] : 'Gast'} ·{' '}
          {roles[db.role]}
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
          {link(
            <>
              <Bell /> Nachrichten <ChevronRight />
            </>,
            'news',
          )}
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
      {db.events.flatMap((r) =>
        r.entries
          .filter((a) => !a.guest && (a.user ?? 0) === db.person)
          .map((a) => (
            <button key={a.id} className="line" onClick={() => passOf(r, a.id)}>
              <span>
                {r.name}
                <small>
                  {vehicle(a.car)} · {a.state}
                </small>
              </span>
              <ArrowRight />
            </button>
          )),
      )}
      {link('Fahrt auswählen', 'events')}
      {system}
    </>
  )
  function reset(guide = false, mode: TourMode = 'standard', asked = false) {
    if (!asked) {
      void ask({
        title: guide ? 'Vorführung mit Beispieldaten starten?' : 'Beispieldaten wiederherstellen?',
        text: 'Alle lokalen Änderungen in diesem Browser werden durch die vorbereiteten Beispieldaten ersetzt. Ein Export ist vorher unter Plattformadministration möglich.',
        confirm: guide ? 'Daten ersetzen und starten' : 'Daten ersetzen',
        tone: 'danger',
        icon: 'reset',
      }).then((ok) => ok && reset(guide, mode, true))
      return
    }
    db = seed()
    db.tour = mode
    remount()
    resetFilters()
    C('D1')
    P('1')
    T('Nein')
    if (guide) db.step = 0
    go('home', db.events[0])
  }
  const stops = tours[(db.tour as TourMode) in tours ? (db.tour as TourMode) : 'standard']
    .stops as readonly number[]
  function advance() {
    // Short tours run the intermediate steps silently, so every state stays consistent.
    while (db.step >= 0 && db.step + 1 < 20 && !stops.includes(db.step + 1)) next(true)
    next()
  }
  const upcomingStop = stops.find((x) => x > db.step) ?? 20
  function finishTour() {
    if (db.tour === 'voll') scene(0, 0, true)
    else {
      // Signature-Moment: Abschluss der Präsentation (Klang nur, wenn eingeschaltet).
      play('finale')
      save('Vorführung abgeschlossen')
    }
  }
  function next(quiet = false) {
    const r = db.events[0],
      s = ++db.step,
      a = r.entries.find((a) => !a.guest),
      b = r.issues[0]
    if (s === 3 && !a) {
      const item = admit(r, chosen?.id || 'D1', people, trailer)
      if (item) item.type = chosen?.type || 'Traktor'
    }
    if (s === 5 && a) a.state = 'Bestätigt'
    if (s === 7 && a) checkIn(a)
    if (s === 9) Object.assign(r, { status: 1, elapsed: 5, speed: 20, paused: false })
    if (s === 10) r.elapsed = Math.max(9, r.elapsed)
    if (s === 11) {
      r.elapsed = 12
      r.issues.unshift({
        id: r.issues.length + 1,
        opened: nowMs(),
        category: 'Fahrzeugpanne',
        note: 'Motor ausgefallen',
        place: position(r.route, r.elapsed).name,
        vehicle: placed(r).find((x) => x.group === 'B')?.id,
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
      setTimeout(() => document.querySelector('.ticker')?.scrollIntoView({ block: 'center' }), 300)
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
      r.waited = (r.waited || 0) + r.delay
      r.delay = 0
    }
    if (s === 19) {
      r.elapsed = timeline(r.route).at(-1)!.min + 4
      r.status = 2
      r.entries.forEach((a) => {
        if (a.state === 'Eingecheckt') a.state = 'Teilgenommen'
      })
    }
    if (s >= 20) {
      db.step = -1
      save()
      finishTour()
      return
    }
    if (quiet) return
    db.role = [0, 0, 1, 1, 2, 2, 1, 1, 2, 3, 3, 1, 3, 3, 3, 3, 0, 3, 3, 0][s]
    if ([12, 13, 17].includes(s))
      setTimeout(() => document.querySelector('.cases')?.scrollIntoView({ block: 'center' }), 300)
    if ([14, 16, 18].includes(s))
      setTimeout(() => document.querySelector('.radar')?.scrollIntoView({ block: 'center' }), 300)
    if ([4, 5].includes(s))
      setTimeout(() => document.querySelector('.roster')?.scrollIntoView({ block: 'center' }), 300)
    go(
      'home ride join pass portal portal pass pass editor control control pass control control control control ride control control ride'.split(
        ' ',
      )[s],
      r,
    )
  }
  function scene(id: number, slide = 0, chained = false, asked = false) {
    if (!slide) {
      if (!chained && !asked) {
        void ask({
          title: 'Szenario „' + scenes[id].title + '“ starten?',
          text: 'Das Szenario beginnt mit frischen Beispieldaten. Lokale Änderungen in diesem Browser werden ersetzt.',
          confirm: 'Daten ersetzen und starten',
          tone: 'danger',
          icon: 'reset',
        }).then((ok) => ok && scene(id, 0, false, true))
        return
      }
      const mode = chained ? 'voll' : 'standard'
      db = seed()
      db.tour = mode
      remount()
      resetFilters()
      C('D1')
      P('1')
      T('Nein')
    }
    const s = scenes[id],
      r = db.events[s.id]
    if (slide >= s.pages.length) {
      db.scenario = -1
      db.frozen = false
      if (db.tour === 'voll' && id + 1 < scenes.length) return scene(id + 1, 0, true)
      save(db.tour === 'voll' ? 'Ausführliche Vorführung abgeschlossen' : '')
      return
    }
    db.scenario = id
    db.slide = slide
    db.role = s.role
    db.user = true
    if (id === 1 && slide === 2) {
      let a = r.entries.find((a) => !a.guest)
      if (!a) a = admit(r, 'D1', '1', 'Nein')
      if (a) {
        a.state = 'Bestätigt'
        a.type = 'Traktor'
      }
    }
    if (id === 3 && slide === 1 && r.draft[3]) r.draft[3].stop += 5
    if (id === 3 && slide === 2) activate(r, r.draft, 'Vorführroute')
    if (id === 4 && slide === 2) {
      r.posts[0].state = 'Einsatzbereit'
      r.post = r.posts[0].state
    }
    if (id === 5) {
      if (!slide)
        r.issues.unshift({
          id: 1,
          category: 'Fahrzeugpanne',
          note: 'Motor ausgefallen',
          priority: 'Dringend',
          owner: 'Nicht zugewiesen',
          place: r.route[1].name,
          vehicle: placed(r).find((x) => x.group === 'B')?.id,
          status: 'Offen',
          opened: nowMs(),
          history: [now() + ' · Teilnehmer'],
        })
      if (slide === 1) {
        assign(r.issues[0], states[3], 'Einsatzleitung')
        r.paused = true
        r.delay = 5
      }
      if (slide === 2) {
        r.messages.unshift({
          body: 'Kurzer Halt · fünf Minuten Wartezeit',
          time: now(),
          to: 'Öffentlich',
          urgent: true,
          read: false,
        })
        r.paused = false
      }
    }
    if (id === 6 && slide === 1) db.verified = [0]
    if (id === 7) {
      let a = r.entries.find((a) => !a.guest)
      if (!a) a = admit(r, 'D1', '1', 'Nein')
      if (a) {
        a.type = 'Traktor'
        if (slide === 0) a.state = 'Bestätigt'
        else checkIn(a)
        r.selectedPass = a.id
      }
    }
    if (id === 8) {
      r.watch = Math.max(
        0,
        timeline(r.route, r.pace).findIndex((a) => a.min > r.elapsed + 4),
      )
      if (slide === 1) {
        r.delay = 10
        r.issues.unshift({
          id: r.issues.length + 1,
          category: 'Verzögerung',
          note: 'Halt an der Kreuzung, Querverkehr wird abgeleitet',
          priority: 'Normal',
          owner: 'Einsatzleitung',
          place: position(r.route, r.elapsed, r.pace).name,
          status: 'In Bearbeitung',
          opened: nowMs(),
          history: [now() + ' · Einsatzleitung'],
        })
        r.messages.unshift({
          body: 'Kurzer Halt · rund zehn Minuten später',
          time: now(),
          to: 'Öffentlich',
          urgent: true,
          read: false,
        })
      }
    }
    if (id === 9) {
      if (!db.drafts.length)
        db.drafts.push({
          id: 'E-Demo',
          step: 3,
          updated: nowMs(),
          values: {
            name: 'Lichterfahrt am Deich',
            teaser: 'Beispielveranstaltung aus der Vorführung',
            org: '0',
            region: 'Schwanewede',
            meeting: 'Festplatz',
            date: '2026-12-19',
            start: '17:30',
            lineup: '16:30',
            deadline: '2026-12-17',
            capacity: '30',
            types: 'Traktor|Lkw|Oldtimer',
            gap: '8',
            pace: '12',
            route: 'Beispielroute der Region',
            posts: '3',
            terms: 'Beleuchtung sichern und Rettungswege freihalten.',
            modules: modules.filter((m) => m !== 'Spenden').join('|'),
          },
        })
      const d = db.drafts[0]
      if (slide === 1) d.step = lastStep
      if (slide === 2 && d.published === undefined) publishDraft(w, d)
    }
    if (id === 10 && slide === 1)
      r.entries.forEach((a) => {
        if (['Eingereicht', 'In Prüfung'].includes(a.state)) a.state = 'Bestätigt'
      })
    if (id === 11 && slide === 1) {
      r.gap = 12
      r.groupGap = 40
    }
    if (id === 12 && slide === 1 && r.draft.length === r.route.length)
      r.draft.splice(r.draft.length - 1, 0, {
        lat: (r.draft.at(-2)!.lat + r.draft.at(-1)!.lat) / 2 + 0.004,
        lng: (r.draft.at(-2)!.lng + r.draft.at(-1)!.lng) / 2 + 0.004,
        name: 'Neuer Punkt (ungeprüft)',
        kind: 'Durchfahrt',
        stop: 0,
      })
    if (id === 13 && slide >= 1) {
      r.posts[2].user = r.posts[0].user
      r.posts[3].available = false
    }
    if (id === 14 && slide === 1) {
      r.posts[0].state = 'Konvoi passiert'
      r.post = r.posts[0].state
    }
    if (id === 15 && slide === 1 && !r.issues.length)
      r.issues.unshift({
        id: 1,
        category: 'Fahrzeugpanne',
        note: 'Beleuchtung ausgefallen, Fahrzeug fährt am Ende der Gruppe weiter',
        priority: 'Normal',
        owner: 'Einsatzleitung',
        place: position(r.route, r.elapsed, r.pace).name,
        vehicle: placed(r).find((x) => x.group === 'A')?.id,
        status: 'In Bearbeitung',
        opened: nowMs(),
        history: [now() + ' · Teilnehmer', now() + ' · Einsatzleitung · In Bearbeitung'],
      })
    go(s.pages[slide], r)
  }
  const pause = () => {
    db.frozen = !db.frozen
    save()
  }
  const profilePicker = (
    <div className="stack">
      <label>
        Demo-Profil
        <select
          aria-label="Demo-Profil"
          value={db.person}
          onChange={(x) => {
            switchPerson(db, +x.target.value)
            C('')
            save()
          }}
        >
          {profiles.map((a, i) => (
            <option key={i} value={i}>
              {a}
            </option>
          ))}
        </select>
      </label>
      <small>
        {db.orgs
          .filter((o) => o.members.some((m) => m.user === db.person))
          .map((o) => o.name + ' · ' + o.members.find((m) => m.user === db.person)!.role)
          .join(' / ') || 'Kein Organisationsteam'}
      </small>
      <label>
        <input
          type="checkbox"
          checked={!!db.scopePreview}
          onChange={() => {
            db.scopePreview = !db.scopePreview
            save()
          }}
        />{' '}
        Rollen im Veranstalterportal simulieren
      </label>
      <small>Lokale Vorschau ohne Zugriffsschutz</small>
    </div>
  )
  const demo = (
    <>
      <button className="studio-link" onClick={() => go('studio')}>
        <Play />
        <span>
          Präsentationsstudio öffnen
          <small>Vorführmodi, Szenarien und Rollen im Überblick</small>
        </span>
        <ChevronRight />
      </button>
      {profilePicker}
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
        () => reset(true, 'standard'),
        'gold',
      )}
      {db.step >= 0 &&
        button('Führung beenden', () => {
          db.step = -1
          db.frozen = false
          setModal('')
          save()
        })}
      <div className="scenarios">
        {scenes.map(({ title, icon: Icon }, i) => (
          <button key={i} onClick={() => scene(i)}>
            <Icon />
            {title}
            <ChevronRight />
          </button>
        ))}
      </div>
      {button('Beispieldaten wiederherstellen', () => reset())}
      <p>Nur fiktive Angaben verwenden. Alle Änderungen bleiben in diesem Browser.</p>
      {picker}
      {controls}
      {document.fullscreenEnabled &&
        button('Vollbild umschalten', async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen()
            else await document.documentElement.requestFullscreen()
            setModal('')
          } catch {
            save('Vollbild in diesem Browser nicht verfügbar')
          }
        })}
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
      zurücksetzen. Der Browser speichert App-Dateien offline.
      <h3>Woher kommen die Karten?</h3>Die Detailkarten laden online Kartenkacheln von{' '}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        OpenStreetMap
      </a>
      . Dabei erhält der Dienst die IP-Adresse und den angefragten Kartenausschnitt. Der HUB fragt keinen
      Gerätestandort ab. Vier Beispielrouten wurden mit OSRM berechnet. Änderungen können Luftlinien
      enthalten. Keine Strecke ist als genehmigt ausgewiesen. {warning}
    </div>
  )
  const auth = (
    <>
      <div className="profile-art signin">
        <small>Mein Bereich · Demo</small>
        <h2>
          {modal === 'Registrieren'
            ? 'Konto einrichten'
            : modal === 'Anmelden'
              ? 'Willkommen'
              : 'Zugangshilfe'}
        </h2>
      </div>
      {modal !== 'Passwort vergessen' && (
        <label>
          Beispielprofil
          <select
            value={db.person}
            onChange={(x) => {
              switchPerson(db, +x.target.value)
              save()
            }}
          >
            {profiles.map((a, i) => (
              <option value={i} key={i}>
                {a}
              </option>
            ))}
          </select>
        </label>
      )}
      {modal === 'Passwort vergessen' ? (
        <p>Demo-Link simuliert. Es wird keine E-Mail verschickt.</p>
      ) : (
        <p>
          {profiles[db.person]} · demo{db.person + 1}@example.invalid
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
      {link('Veranstaltungsarchiv', 'archive')}
      {link('Kalender', 'calendar')}
      {link('Präsentationsstudio', 'studio', 'gold')}
      {button(
        <>
          <Download /> App installieren
        </>,
        () => {
          setModal('')
          setInstall('manual')
        },
      )}
    </>
  )
  const views: Record<string, ReactNode> = {
    registry: <Roster w={w} />,
    create: <Wizard w={w} />,
    convoy: on(2) ? <Lineup w={w} /> : <p>Gruppen sind deaktiviert.</p>,
    organization: <Members w={w} />,
    settings,
    schedule: <Schedule w={w} />,
    partners: <PartnersPanel w={w} />,
    crew: (
      <>
        <h2>Helfer & Streckenposten</h2>
        {on(5) && <ShiftPlan w={w} />}
        <div className="board">
          <div>
            {on(5) ? <Posts w={w} /> : <p>Posten deaktiviert</p>}
            {tasks}
          </div>
          <MapView ride={e} staff />
        </div>
      </>
    ),
    files: (
      <>
        <h2>Unterlagen & Berichte</h2>
        <div className="board">
          <Materials ride={e} save={save} />
          <div>
            <Report ride={e} />
            {e.docs}
            <p>Keine behördliche Freigabe.</p>
            {button('Bericht exportieren', () => download('bericht.json', JSON.stringify(e, null, 2)))}
          </div>
        </div>
      </>
    ),
    inbox: (
      <>
        <h2>Kommunikation</h2>
        <p>{db.orgs[e.org].notice}</p>
        {feed() || <p>Meldungen deaktiviert</p>}
      </>
    ),

    profile,
    studio: (
      <Studio
        startTour={(m) => reset(true, m)}
        startScene={(i) => scene(i)}
        role={role}
        activeRole={db.role}
        reset={() => reset()}
        exportData={() => download('demo.json', JSON.stringify(db))}
        profile={profilePicker}
        time={<TimeControl clock={db.clock} save={save} />}
      />
    ),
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
        <h2>
          <Bell /> Nachrichten
        </h2>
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
      <img src="./mark.svg" alt="" width="62" height="48" />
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
            {button('Für Veranstalter', () => role(2), officePages.includes(p) ? 'current' : '')}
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
      {!online && <center>Offline · lokale Demo</center>}
      {db.scenario >= 0 && (
        <SceneBar
          id={db.scenario}
          step={db.slide}
          frozen={db.frozen}
          pause={pause}
          next={() => scene(db.scenario, db.slide + 1)}
          restart={() => scene(db.scenario)}
          close={() => {
            db.scenario = -1
            db.frozen = false
            save()
          }}
        />
      )}
      {db.step >= 0 && (
        <Guide
          frozen={db.frozen}
          pause={pause}
          role={roles[db.role]}
          title={steps[db.step]}
          step={db.step}
          index={Math.max(0, stops.indexOf(db.step))}
          total={stops.length}
          mode={tours[(db.tour as TourMode) in tours ? (db.tour as TourMode) : 'standard'].title}
          next={upcomingStop >= 20 ? 'Fertig' : steps[upcomingStop]}
          hide={db.settings.includes('Demo-Hinweise ausblenden')}
          advance={advance}
          close={() => {
            db.step = -1
            db.frozen = false
            save()
          }}
        />
      )}
      {db.recovered && (
        <div className="recovery" role="alert">
          <TriangleAlert aria-hidden="true" />
          <p>
            <b>Gespeicherte Daten waren unvollständig.</b> Die Anwendung hat die Beispieldaten geladen.
            Eine unveränderte Kopie liegt im Browser unter „lichterhub-v3-unlesbar“.
          </p>
          <button
            onClick={() => {
              db.recovered = false
              save()
            }}
          >
            Verstanden
          </button>
        </div>
      )}
      <main
        data-view={p}
        key={resetId + p + e.id}
        className={
          officePages.includes(p) || p === 'control'
            ? 'workspace'
            : p === 'home'
              ? ''
              : p === 'studio'
                ? 'wrap block studio-main'
                : 'wrap block'
        }
      >
        <Boundary key={p}>
          <Suspense fallback={<Loader kind="convoy" />}>
            {officePages.includes(p) ? (
              <Office w={w} page={p}>
                <Suspense fallback={<Loader />}>{limited ? restriction : views[p]}</Suspense>
              </Office>
            ) : limited ? (
              restriction
            ) : !listed(e) && ['ride', 'join'].includes(p) ? (
              <div className="panel">
                <h2>Fahrt nicht veröffentlicht</h2>
                <p>Diese Veranstaltung ist derzeit nicht öffentlich verfügbar.</p>
                {link('Veranstaltungen entdecken', 'events', 'gold')}
              </div>
            ) : p === 'home' ? (
              home
            ) : (
              views[p] || listing
            )}
          </Suspense>
        </Boundary>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-brand">
            {mark}
            <p>Eine Plattform. Viele Regionen. Tausende Lichter.</p>
          </div>
          <nav aria-label="Fußzeile">
            <div>
              <b>Entdecken</b>
              {button('Veranstaltungen', () => discover('events'), 'text')}
              {button('Live-Fahrten', () => discover('live'), 'text')}
              {button('Deutschlandkarte', () => discover('map'), 'text')}
              {button('Archiv', () => discover('archive'), 'text')}
            </div>
            <div>
              <b>Mitmachen</b>
              {link('Meine Garage', 'garage', 'text')}
              {link('Mein Bereich', 'profile', 'text')}
              {link('Nachrichten', 'news', 'text')}
            </div>
            <div>
              <b>Veranstalter</b>
              {button('Veranstalterportal', () => role(2), 'text')}
              {button('Leitstelle', () => role(3), 'text')}
              {link('Präsentationsstudio', 'studio', 'text')}
            </div>
            <div>
              <b>Plattform</b>
              {link('Hilfe & Datenschutz', 'help', 'text')}
              {button('App installieren', () => setInstall('manual'), 'text')}
              {button('Administration', () => role(5), 'text')}
            </div>
          </nav>
          <small className="foot-legal">
            {app.edition} {app.version} · Build {app.build} · Demo-Zeit {clockStamp()}
            {db.clock.mode === 'system' ? ' (Systemzeit)' : ' (simuliert)'} · Vorführanwendung mit
            fiktiven Daten und lokaler Simulation. Keine Zahlungsabwicklung, keine behördlichen
            Genehmigungen, kein Ersatz für den Notruf. Karten © OpenStreetMap-Mitwirkende, Landesumriss
            Natural Earth.
          </small>
        </div>
      </footer>
      <div className="bottom">
        {officePages.includes(p) || p === 'control'
          ? (
              [
                ['portal', 'Übersicht', LayoutDashboard],
                ['registry', 'Teilnehmer', UsersRound],
                ['editor', 'Touren', Route],
                ['crew', 'Posten', Flag],
                ['control', 'Leitstelle', Radio],
              ] as const
            ).map(([v, title, Icon]) => (
              <button key={v} onClick={() => go(v)} className={p === v ? 'accent' : ''}>
                <Icon />
                {title}
              </button>
            ))
          : ['Start', 'Events', 'Karte', 'News', 'Profil'].map((a, i) => {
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
      <AskHost />
      <Suspense fallback={null}>
        {welcome && (
          <Welcome
            hadData={hadData}
            onClose={closeWelcome}
            onTour={() => {
              // Ohne Vordaten ist der Bestand ohnehin der Ausgangszustand; mit Vordaten hat das Fenster gefragt.
              closeWelcome()
              reset(true, 'standard', true)
            }}
          />
        )}
        {install && !welcome && (
          <InstallSheet auto={install === 'auto'} onClose={() => setInstall('')} />
        )}
        {ready && <UpdateNotice presenting={presenting} />}
      </Suspense>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
startRelease()
