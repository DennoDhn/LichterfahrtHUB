// Public brand world: the first contact with LichterfahrtHUB.
import { ChainDivider, HeroAtmosphere, LightChain } from './Atmosphere'
import { fxLevel } from './effects'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { nowMs, startOf, countdownText } from './clock'
import {
  ArrowRight,
  ArrowUpRight,
  Radio,
  MapPin,
  Navigation,
  Route,
  TicketCheck,
  Siren,
  Flag,
  Sparkles,
  Eye,
  Building2,
  Play,
  ShieldCheck,
  Clock3,
  Heart,
  CalendarDays,
} from 'lucide-react'
import { GermanyMap, VehicleIcon, TractorGlyph, StarGlyph } from './Brand'
import { clock } from './convoy'
import { accepted } from './participation'
import { position, timeline, type Ride, type Store } from './model'

const photo = (i: number) => './' + i + '.webp'
export const zones: Record<string, string[]> = {
  Norden: ['Niedersachsen', 'Bremen', 'Hamburg', 'Schleswig-Holstein', 'Mecklenburg-Vorpommern'],
  Osten: ['Berlin', 'Brandenburg', 'Sachsen', 'Sachsen-Anhalt', 'Thüringen'],
  Westen: ['Nordrhein-Westfalen', 'Hessen', 'Rheinland-Pfalz', 'Saarland'],
  Süden: ['Bayern', 'Baden-Württemberg'],
}
const day = (r: Ride) => new Date(r.date + 'T12:00')
const startsAt = startOf

/** Live state of one convoy, derived from the shared simulation model. */
export function liveOf(r: Ride) {
  const line = timeline(r.route, r.pace)
  const end = line.at(-1)!
  const head = position(r.route, r.elapsed, r.pace)
  const shift = Math.ceil((r.waited || 0) + r.delay)
  return {
    progress: Math.min(100, Math.round((head.km / (end.km || 1)) * 100)),
    head: head.name,
    arrival: clock(r.start, end.min + shift),
    shift,
    lost: r.lost,
    paused: r.paused || r.delay > 0,
    km: end.km,
    vehicles: r.entries.filter((a) => accepted.includes(a.state)).length,
  }
}

function useNow(ms = 1000) {
  const [now, set] = useState(nowMs())
  useEffect(() => {
    const t = setInterval(() => set(nowMs()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

/** Counts up once when shown; static with reduced motion or the performance level. */
function Count({ to }: { to: number }) {
  const still = ['reduced', 'performance'].includes(fxLevel())
  const [v, set] = useState(still ? to : 0)
  useEffect(() => {
    if (still) return set(to)
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 900)
      set(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, still])
  return <>{v.toLocaleString('de-DE')}</>
}

function Countdown({ target }: { target: number }) {
  const now = useNow()
  const left = Math.max(0, target - now)
  const parts = [
    [Math.floor(left / 86400000), 'Tage'],
    [Math.floor(left / 3600000) % 24, 'Std.'],
    [Math.floor(left / 60000) % 60, 'Min.'],
    [Math.floor(left / 1000) % 60, 'Sek.'],
  ] as const
  return (
    <div className="countdown-digits" role="timer" aria-label="Zeit bis zum Start">
      {parts.map(([n, label]) => (
        <div key={label}>
          <b>{String(n).padStart(2, '0')}</b>
          <small>{label}</small>
        </div>
      ))}
    </div>
  )
}

export function Home({
  db,
  events,
  search,
  open,
  go,
  discover,
  toggleFav,
}: {
  db: Store
  events: Ride[]
  search: ReactNode
  open: (r: Ride, page?: string) => void
  go: (page: string) => void
  discover: (page: string, region?: string) => void
  toggleFav: (r: Ride) => void
}) {
  const live = events.filter((r) => r.status === 1)
  const upcoming = events.filter((r) => r.status === 0).sort((a, b) => a.date.localeCompare(b.date))
  const [zone, setZone] = useState('Norden')
  const [hover, setHover] = useState<number | undefined>(live[0]?.id ?? events[0]?.id)
  const [feature, setFeature] = useState(0)
  const featured = live[feature] || live[0]
  const next = upcoming[0]
  const stats = useMemo(
    () => [
      [new Set(events.map((r) => r.state)).size, 'Bundesländer'],
      [events.filter((r) => r.status < 2).length, 'Geplant & live'],
      [
        events.reduce((n, r) => n + r.entries.filter((a) => accepted.includes(a.state)).length, 0),
        'Fahrzeuge bestätigt',
      ],
      [new Set(events.map((r) => r.org)).size, 'Veranstalter'],
    ],
    [events],
  )
  const regional = upcoming.filter((r) => zones[zone].includes(r.state))
  const focused = events.find((r) => r.id === hover)
  const byState = Object.entries(
    events.reduce<Record<string, Ride[]>>((m, r) => ((m[r.state] ||= []).push(r), m), {}),
  ).sort((a, b) => a[0].localeCompare(b[0]))

  return (
    <div className="home">
      {/* 1 · Cinematic hero */}
      <section className="sig-hero">
        <picture>
          <source media="(max-width: 700px)" srcSet="./night-mobile.webp" />
          <img src="./hero.webp" alt="" fetchPriority="high" />
        </picture>
        <div className="sig-hero-shade" />
        <HeroAtmosphere />
        <div className="wrap sig-hero-grid">
          <div className="sig-hero-copy">
            <div className="eyebrow">
              <StarGlyph size={16} /> Die Plattform für Lichterfahrten in Deutschland
            </div>
            <h1>
              Wir bringen Deutschland <em>zum Leuchten.</em>
            </h1>
            <p className="lead">
              Finde Lichterfahrten in deiner Nähe, melde dein geschmücktes Fahrzeug an oder organisiere
              deinen eigenen Konvoi
              <span className="lead-more">
                : mit Tourenplanung, Teilnehmerpässen und Live-Leitstelle
              </span>
              .
            </p>
            {search}
            {next && (
              <button className="hero-next" onClick={() => open(next)}>
                <CalendarDays />
                <span>
                  <small>Als Nächstes</small>
                  <b>{next.name}</b>
                </span>
                <em>
                  {countdownText(startsAt(next)) ? 'in ' + countdownText(startsAt(next)) : 'heute'}
                </em>
              </button>
            )}
            <div className="chips" aria-label="Regionen">
              {Object.keys(zones).map((z) => (
                <button key={z} className="chip" onClick={() => discover('events', z)}>
                  <MapPin /> {z}
                </button>
              ))}
              {live.length > 0 && (
                <button className="chip live" onClick={() => discover('live')}>
                  <span className="pulse" /> {live.length} live
                </button>
              )}
            </div>
          </div>
          {live.length > 0 && (
            <div className="sig-radar" role="region" aria-label="Laufende Lichterfahrten">
              <header>
                <Radio /> Live auf der Strecke
                <small>Simulation</small>
              </header>
              {live.map((r) => {
                const s = liveOf(r)
                return (
                  <button key={r.id} className="sig-radar-row" onClick={() => open(r)}>
                    <span className="glyph">
                      <VehicleIcon type={r.types[0]} size={22} />
                    </span>
                    <span>
                      <b>{r.city}</b>
                      <small>{s.lost ? 'GPS unterbrochen' : 'Spitze · ' + s.head}</small>
                      <i className="bar">
                        <i style={{ width: s.progress + '%' }} />
                      </i>
                    </span>
                    <span className="eta">
                      <small>Ziel</small>
                      {s.lost ? '—' : s.arrival}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
        <div className="wrap">
          <dl className="sig-stats">
            {stats.map(([n, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <Count to={+n} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="wrap home-flow">
        {/* 2 · Live now, featured */}
        <section className="sig-section" aria-labelledby="live-title">
          <header className="sig-head">
            <div>
              <span className="kicker">
                <span className="pulse" /> Jetzt live
              </span>
              <h2 id="live-title">Konvois, die gerade leuchten</h2>
            </div>
            <button className="text" onClick={() => discover('live')}>
              Alle Live-Fahrten <ArrowRight />
            </button>
          </header>
          {featured ? (
            <div className="sig-live">
              <article className="sig-live-hero">
                <img src={photo(featured.photo)} alt={'Beleuchteter Konvoi in ' + featured.city} />
                <div className="sig-live-info">
                  <span className="badge s1">Live · Demo</span>
                  <h3>{featured.name}</h3>
                  <p>
                    <MapPin /> {featured.city} · {featured.state} · {db.orgs[featured.org].name}
                  </p>
                  {(() => {
                    const s = liveOf(featured)
                    return (
                      <>
                        <div
                          className="sig-progress"
                          role="progressbar"
                          aria-valuenow={s.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label="Fortschritt der Fahrt"
                        >
                          <i style={{ width: s.progress + '%' }} />
                          <span style={{ left: s.progress + '%' }}>
                            <TractorGlyph size={18} />
                          </span>
                        </div>
                        <dl className="sig-live-facts">
                          <div>
                            <dt>Spitze</dt>
                            <dd>{s.lost ? 'Signal fehlt' : s.head}</dd>
                          </div>
                          <div>
                            <dt>Ankunft Ziel</dt>
                            <dd>
                              {s.lost ? 'ausgesetzt' : s.arrival + ' Uhr'}
                              {s.shift > 0 && !s.lost && <em> +{s.shift} min</em>}
                            </dd>
                          </div>
                          <div>
                            <dt>Fahrzeuge</dt>
                            <dd>{s.vehicles}</dd>
                          </div>
                          <div>
                            <dt>Strecke</dt>
                            <dd>{s.km.toFixed(1).replace('.', ',')} km</dd>
                          </div>
                        </dl>
                      </>
                    )
                  })()}
                  <div className="row">
                    <button className="gold" onClick={() => open(featured)}>
                      <Navigation /> Live verfolgen
                    </button>
                    <button
                      className={'ghost' + (featured.fav ? ' accent' : '')}
                      aria-pressed={featured.fav}
                      onClick={() => toggleFav(featured)}
                    >
                      <Heart fill={featured.fav ? 'currentColor' : 'none'} /> Merken
                    </button>
                  </div>
                </div>
              </article>
              <ol className="sig-live-list">
                {live.map((r, i) => {
                  const s = liveOf(r)
                  return (
                    <li key={r.id}>
                      <button aria-current={i === feature} onClick={() => setFeature(i)}>
                        <img src={photo(r.photo)} alt="" loading="lazy" />
                        <span>
                          <b>{r.name}</b>
                          <small>
                            {s.progress}% · Ziel {s.lost ? '—' : s.arrival}
                          </small>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          ) : (
            <div className="sig-empty">
              <StarGlyph size={40} />
              <h3>Gerade ist kein Konvoi unterwegs</h3>
              <p>
                Die nächste Lichterfahrt startet bald. Merke dir eine Fahrt, um sie nicht zu verpassen.
              </p>
            </div>
          )}
        </section>

        {/* 3 · Countdown to the next ride */}
        {next && (
          <section className="sig-countdown" aria-label="Nächste Lichterfahrt">
            <LightChain className="countdown-chain" bulbs={18} />
            <div>
              <span className="kicker">Nächste Lichterfahrt</span>
              <h2>{next.name}</h2>
              <p>
                {day(next).toLocaleDateString('de-DE', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}{' '}
                · {next.start} Uhr · {next.city}
              </p>
            </div>
            <Countdown target={startsAt(next)} />
            <button className="gold" onClick={() => open(next)}>
              Details <ArrowRight />
            </button>
          </section>
        )}

        {/* 4 · Upcoming, regional */}
        <section className="sig-section" aria-labelledby="next-title">
          <header className="sig-head">
            <div>
              <span className="kicker">Kommende Termine</span>
              <h2 id="next-title">Lichterfahrten in deiner Region</h2>
            </div>
            <div className="seg" role="tablist" aria-label="Region">
              {Object.keys(zones).map((z) => (
                <button key={z} role="tab" aria-selected={zone === z} onClick={() => setZone(z)}>
                  {z}
                </button>
              ))}
            </div>
          </header>
          <ul className="sig-agenda">
            {(regional.length ? regional : upcoming.slice(0, 4)).slice(0, 6).map((r) => {
              const d = day(r)
              const n = r.entries.filter((a) => accepted.includes(a.state)).length
              const open_ = !r.off.includes('Anmeldung')
              return (
                <li key={r.id}>
                  <button onClick={() => open(r)}>
                    <time dateTime={r.date}>
                      <small>{d.toLocaleDateString('de-DE', { month: 'short' }).replace('.', '')}</small>
                      <b>{d.getDate()}</b>
                      <small>
                        {d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')}
                      </small>
                    </time>
                    <span className="sig-agenda-main">
                      <b>{r.name}</b>
                      <small>
                        <MapPin /> {r.city} · {r.state} · {r.start} Uhr
                      </small>
                      <small className="who">{db.orgs[r.org].name}</small>
                    </span>
                    <span className="sig-agenda-fleet" aria-label={'Fahrzeuge: ' + r.types.join(', ')}>
                      {r.types.slice(0, 4).map((t) => (
                        <VehicleIcon key={t} type={t} size={22} />
                      ))}
                      <small>{n} Fahrzeuge</small>
                    </span>
                    <span className={'sig-agenda-state' + (open_ ? ' ok' : '')}>
                      {open_ ? 'Anmeldung offen' : 'Nur Zuschauen'}
                    </span>
                    <ArrowRight className="go" />
                  </button>
                </li>
              )
            })}
          </ul>
          {!regional.length && (
            <p className="hint">
              Im {zone} sind aktuell keine weiteren Termine geplant. Hier siehst du die nächsten Fahrten
              bundesweit.
            </p>
          )}
        </section>

        {/* 5 · Three ways in */}
        <section className="sig-section" aria-labelledby="ways-title">
          <header className="sig-head">
            <div>
              <span className="kicker">So funktioniert der HUB</span>
              <h2 id="ways-title">Drei Wege zum Leuchten</h2>
            </div>
          </header>
          <div className="sig-ways">
            {(
              [
                [
                  Eye,
                  'Zuschauen',
                  'Für Familien und Besucher',
                  ['Fahrt in der Nähe finden', 'Zuschauerbereich wählen', 'Ankunft live verfolgen'],
                  'Fahrten entdecken',
                  () => discover('events'),
                ],
                [
                  TractorGlyph,
                  'Mitfahren',
                  'Für Fahrerinnen und Fahrer',
                  [
                    'Fahrzeug in der Garage anlegen',
                    'Anmeldung in drei Schritten',
                    'Digitalen Pass vorzeigen',
                  ],
                  'Meine Garage',
                  () => go('garage'),
                ],
                [
                  Building2,
                  'Organisieren',
                  'Für Vereine und Veranstalter',
                  [
                    'Route planen und freigeben',
                    'Teilnehmer und Helfer koordinieren',
                    'Live leiten und informieren',
                  ],
                  'Zum Veranstalterportal',
                  () => go('portal'),
                ],
              ] as const
            ).map(([Icon, title, who, list, cta, act]) => (
              <article key={title}>
                <span className="glyph">
                  <Icon size={28} />
                </span>
                <h3>{title}</h3>
                <small>{who}</small>
                <ol>
                  {list.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <button className="text" onClick={act}>
                  {cta} <ArrowRight />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* 6 · Product capabilities */}
        <section className="sig-section" aria-labelledby="features-title">
          <header className="sig-head">
            <div>
              <span className="kicker">Für Veranstalter gebaut</span>
              <h2 id="features-title">Alles, was ein Konvoi braucht</h2>
            </div>
            <button className="text" onClick={() => go('studio')}>
              <Play /> Produkt vorführen
            </button>
          </header>
          <div className="sig-bento">
            <button className="tile wide" onClick={() => go('control')}>
              <img src="./night.webp" alt="" />
              <span>
                <Siren /> <b>Live-Leitstelle</b>
                <small>
                  Spitze, Gruppen und Schluss auf einer Karte. Vorfälle priorisieren, Teams zuweisen und
                  Zuschauer gezielt informieren.
                </small>
              </span>
            </button>
            {(
              [
                [
                  Route,
                  'Tourenplanung',
                  'Straßengeführte Routen, Halte, Zeitplan und interne Freigaben.',
                  'editor',
                ],
                [
                  TicketCheck,
                  'Teilnehmerpass',
                  'Startnummer, Gruppe, Sammelpunkt und QR-Check-in.',
                  'garage',
                ],
                [Radio, 'Zuschauer-Radar', 'Ankunftsprognose für den gewählten Streckenpunkt.', 'live'],
                [Flag, 'Helfer & Posten', 'Schichten, Material und Statusmeldungen je Posten.', 'crew'],
              ] as const
            ).map(([Icon, title, text, to]) => (
              <button
                key={title}
                className="tile"
                onClick={() => (to === 'live' ? discover('live') : go(to))}
              >
                <Icon />
                <b>{title}</b>
                <small>{text}</small>
                <ArrowUpRight className="go" />
              </button>
            ))}
          </div>
        </section>

        {/* 7 · Germany */}
        <section className="sig-section sig-germany" aria-labelledby="map-title">
          <div className="sig-germany-map">
            <GermanyMap
              active={hover}
              onHover={setHover}
              onPick={(id) => open(events.find((r) => r.id === id)!)}
              dots={events.map((r) => ({
                id: r.id,
                lat: r.route[0].lat,
                lng: r.route[0].lng,
                live: r.status === 1,
                label: r.name + ', ' + (r.status === 1 ? 'live' : r.date),
              }))}
            />
          </div>
          <div className="sig-germany-side">
            <span className="kicker">Deutschlandweit</span>
            <h2 id="map-title">Eine Plattform. Viele Regionen. Tausende Lichter.</h2>
            <p>
              Unabhängige Veranstalter organisieren ihre Fahrten selbst, von Kiel bis München. Mehrere
              Konvois können gleichzeitig unterwegs sein.
            </p>
            {focused && (
              <button className="sig-focus" onClick={() => open(focused)}>
                <img src={photo(focused.photo)} alt="" loading="lazy" />
                <span>
                  <small>
                    {focused.status === 1 ? (
                      <>
                        <span className="pulse" /> Live
                      </>
                    ) : (
                      day(focused).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })
                    )}{' '}
                    · {focused.state}
                  </small>
                  <b>{focused.name}</b>
                </span>
                <ArrowRight />
              </button>
            )}
            <ul className="sig-states">
              {byState.map(([state, list]) => (
                <li key={state}>
                  <button
                    onClick={() => setHover(list[0].id)}
                    aria-pressed={list.some((r) => r.id === hover)}
                  >
                    {state}
                    <small>{list.length}</small>
                  </button>
                </li>
              ))}
            </ul>
            <button className="ghost" onClick={() => discover('map')}>
              <MapPin /> Interaktive Karte öffnen
            </button>
          </div>
        </section>

        {/* 8 · Supporters and the donation rule */}
        <section className="sig-partners" aria-label="Unterstützer">
          <div>
            <span className="kicker">Unterstützer · fiktive Beispiele</span>
            <ul>
              {events
                .filter((r) => !r.off.includes('Sponsoren'))
                .slice(0, 6)
                .map((r) => (
                  <li key={r.id}>
                    <img src={'./badge' + (r.id % 4) + '.svg'} alt="" width="30" height="30" />
                    {r.sponsor}
                  </li>
                ))}
            </ul>
          </div>
          <p>
            <ShieldCheck /> Spenden gehen direkt an die jeweiligen Begünstigten. LichterfahrtHUB nimmt
            keine Gelder entgegen.
          </p>
        </section>

        <ChainDivider />

        {/* 9 · Organizer call to action */}
        <section className="sig-cta">
          <div>
            <span className="kicker">
              <Sparkles /> Für Veranstalter
            </span>
            <h2>Deine Lichterfahrt. Professionell organisiert.</h2>
            <p>
              Von der ersten Route bis zur letzten Durchfahrt in einer Oberfläche, auch auf dem
              Smartphone.
            </p>
          </div>
          <div className="row">
            <button className="gold" onClick={() => go('portal')}>
              Veranstaltung planen <ArrowRight />
            </button>
            <button className="ghost" onClick={() => go('studio')}>
              <Clock3 /> 3-Minuten-Vorführung
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
