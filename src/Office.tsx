import { useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  UsersRound,
  Truck,
  Route,
  Flag,
  FolderOpen,
  MessagesSquare,
  Settings,
  Building2,
  Handshake,
  Radio,
  ArrowUpRight,
  Plus,
  Clock3,
  Check,
  ChevronRight,
  ClipboardCheck,
  Tractor,
  MapPin,
  UserCircle,
  CalendarClock,
  ListChecks,
  ShieldCheck,
} from 'lucide-react'
import { statuses, timeline } from './model'
import { profiles, teamRoles, placed } from './organization'
import { shortDate, data, type Work, memberPages } from './work'
import Calendar from './Calendar'
const links = [
  ['portal', 'Übersicht', LayoutDashboard],
  ['registry', 'Teilnehmer', UsersRound],
  ['convoy', 'Aufstellung', Truck],
  ['editor', 'Tourenplanung', Route],
  ['crew', 'Helfer & Posten', Flag],
  ['schedule', 'Kalender', CalendarDays],
  ['inbox', 'Nachrichten', MessagesSquare],
  ['files', 'Dokumente', FolderOpen],
  ['partners', 'Unterstützer', Handshake],
  ['organization', 'Organisation', Building2],
  ['settings', 'Einstellungen', Settings],
] as const
export const officePages: string[] = links.map((x) => x[0])
export function Office({ w, page, children }: { w: Work; page: string; children: ReactNode }) {
  const { e, db, go, open } = w,
    o = db.orgs[e.org]
  const events = db.events.filter((r) => r.org === o.id),
    rights = memberPages(db, e)
  return (
    <div className="office">
      <div
        className="rail"
        ref={(el) => {
          if (el && innerWidth <= 1000) {
            const active = el.querySelector<HTMLElement>('[aria-current]')
            if (
              active &&
              (active.offsetLeft < el.scrollLeft ||
                active.offsetLeft + active.offsetWidth > el.scrollLeft + el.clientWidth)
            )
              el.scrollLeft = active.offsetLeft - 16
          }
        }}
      >
        <div className="label">Veranstalter</div>
        {links.map(([p, title, Icon]) => (
          <button key={p} aria-current={page === p ? 'page' : undefined} onClick={() => go(p)}>
            <Icon />
            {title}
            {p === 'registry' && <small>{e.entries.length}</small>}
          </button>
        ))}
        <button className="air" onClick={() => go('control')}>
          <Radio />
          Leitstelle
          <ArrowUpRight />
        </button>
        <button onClick={() => open('Demo')}>
          <UserCircle />
          {profiles[db.person]}
        </button>
      </div>
      <div className="desk">
        <div className="context">
          <img width="40" height="40" src={'./badge' + o.logo + '.svg'} alt="" />
          <label>
            Organisation
            <select
              aria-label="Organisation"
              value={o.id}
              onChange={(x) =>
                go(
                  page,
                  db.events.find((r) => r.org === +x.target.value),
                )
              }
            >
              {db.orgs
                .filter((org) => db.events.some((r) => r.org === org.id))
                .map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Veranstaltung
            <select
              aria-label="Veranstaltung wechseln"
              value={e.id}
              onChange={(x) =>
                go(
                  page,
                  events.find((r) => r.id === +x.target.value),
                )
              }
            >
              {events.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · #{r.id + 1}
                </option>
              ))}
            </select>
          </label>
          <button disabled={!!rights} onClick={() => open('Neu')} aria-label="Neue Veranstaltung">
            <Plus />
            <span>Neue Veranstaltung</span>
          </button>
        </div>
        {rights && (
          <small>
            Rollenvorschau · {profiles[db.person]} ·{' '}
            {o.members.find((m) => m.user === db.person)?.role || 'Keine Mitgliedschaft'}
          </small>
        )}
        {children}
      </div>
    </div>
  )
}
export function Metrics({ items }: { items: [string, string | number, typeof Truck][] }) {
  return (
    <div className="kpis">
      {items.map(([l, v, Icon]) => (
        <div key={l}>
          <Icon />
          <div>
            <small>{l}</small>
            <strong>{v}</strong>
          </div>
        </div>
      ))}
    </div>
  )
}
export function Dashboard({
  w,
  actions,
  requests,
  tasks,
}: {
  w: Work
  actions: ReactNode
  requests: ReactNode
  tasks: ReactNode
}) {
  const { db, e, go } = w,
    o = db.orgs[e.org],
    n = e.entries.length,
    approved = placed(e)
  const recent = e.messages.filter(
    (m) => !m.to.startsWith('An ') || m.to === 'An ' + profiles[db.person] || m.author === db.person,
  )
  const done = e.tasks.filter((a) => a.startsWith('✓')).length,
    open = e.tasks.length - done
  const checks = [
    e.approved,
    e.posts.length > 0 && e.posts.every((a) => a.available),
    !!e.materials.length,
    e.status !== 3,
    !open,
    !e.entries.some((a) => ['In Prüfung', 'Eingereicht'].includes(a.state)),
  ]
  const percent = Math.round((checks.filter(Boolean).length / checks.length) * 100)
  const days = Array.from(new Set(e.entries.map((a) => a.date || 'Altbestand')))
    .sort()
    .slice(-7)
  const counts = days.map((d) => e.entries.filter((a) => (a.date || 'Altbestand') === d).length)
  const max = Math.max(1, ...counts)
  const points = counts.map((c, i) => [(i * 360) / Math.max(1, days.length - 1), 97 - (85 * c) / max])
  const start = Date.parse(e.date + 'T' + e.start)
  const berlin = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Berlin',
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date())
  const remaining = Math.ceil((start - Date.parse(berlin.replace(' ', 'T'))) / 60000)
  const duration = timeline(e.route, e.pace).at(-1)!
  return (
    <>
      <section className="office-title">
        <div>
          <small>
            <CalendarClock /> {shortDate(e)} · {e.start} Uhr{' '}
            <span className={'badge s' + e.status}>{statuses[e.status]}</span>
          </small>
          <h2>{e.name}</h2>
          <p>
            <MapPin /> {e.city} · {e.state}
          </p>
        </div>
        <div className="countdown">
          <Clock3 />
          {e.status === 1
            ? 'Im Einsatz'
            : e.status === 2
              ? 'Abgeschlossen'
              : remaining <= 0
                ? 'Starttermin verstrichen'
                : 'Start in ' +
                  (remaining >= 1440 ? Math.floor(remaining / 1440) + ' Tg. ' : '') +
                  Math.floor((remaining % 1440) / 60) +
                  ' Std. ' +
                  (remaining % 60) +
                  ' Min.'}
        </div>
      </section>
      <Metrics
        items={[
          ['Anmeldungen', n, UsersRound],
          ['Fahrzeuge bestätigt', approved.length, Tractor],
          ['Strecke', duration.km.toFixed(1) + ' km', Route],
          ['Offene Aufgaben', open, ListChecks],
        ]}
      />
      {actions}
      <div className="board">
        <div>
          {requests}
          <section className="panel trend">
            <div className="between">
              <h3>Anmeldeentwicklung</h3>
              <button className="text" onClick={() => go('registry')}>
                Teilnehmer <ArrowUpRight />
              </button>
            </div>
            {days.length ? (
              <>
                <small>Eingänge nach Anmeldetag · letzte {days.length} aktive Tage</small>
                <svg
                  role="img"
                  aria-label={days.map((d, i) => d + ' ' + counts[i]).join(', ')}
                  viewBox="-12 -10 384 119"
                >
                  <defs>
                    <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="#f4c664" stopOpacity=".28" />
                      <stop offset="100%" stopColor="#f4c664" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[10, 40, 70, 100].map((y) => (
                    <path key={y} d={'M0 ' + y + 'h360'} stroke="#293b50" strokeDasharray="3 4" />
                  ))}
                  <polygon points={'0,101 ' + points.join(' ') + ' 360,101'} fill="url(#fill)" />
                  <polyline points={points.join(' ')} fill="none" stroke="#efc673" strokeWidth="2" />
                  {points.map(([x, y], i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r="3" fill="#ffdc90" />
                      <text x={x} y={y - 7} fill="#fff" textAnchor="middle" fontSize="10">
                        {counts[i]}
                      </text>
                    </g>
                  ))}
                </svg>
                <div className="between">
                  {days.map((d) => (
                    <small key={d}>{d.includes('-') ? d.slice(-2) + '.' + d.slice(5, 7) : 'Alt'}</small>
                  ))}
                </div>
              </>
            ) : (
              <p>Die ersten Eingänge erscheinen nach der Anmeldung.</p>
            )}
          </section>
          <div className="panel">
            <div className="between">
              <h3>Termine der Organisation</h3>
              <button className="text" onClick={() => go('schedule')}>
                <CalendarDays /> Kalender
              </button>
            </div>
            {db.events
              .filter((r) => r.org === o.id)
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((r) => (
                <button className="line" key={r.id} onClick={() => go('portal', r)}>
                  {r.name}
                  <small>
                    {shortDate(r)} · {r.start}
                  </small>
                </button>
              ))}
          </div>
          <div className="panel">
            <div className="between">
              <h3>Fahrzeugmix</h3>
              <button className="text" onClick={() => go('convoy')}>
                Aufstellung <ArrowUpRight />
              </button>
            </div>
            <small>
              {approved.length} bestätigte Fahrzeuge ·{' '}
              {approved.filter((a) => a.trailer === 'Ja').length} mit Anhänger
            </small>
            <div className="mix">
              {[...new Set(approved.map((a) => a.type || 'Sonstige'))].map((type) => {
                const amount = approved.filter((a) => (a.type || 'Sonstige') === type).length
                return (
                  <span key={type}>
                    {type}
                    <b>{amount}</b>
                    <progress value={amount} max={approved.length} />
                  </span>
                )
              })}
            </div>
          </div>
          {tasks}
        </div>
        <div>
          <div className="panel">
            <div className="between">
              <h3>Vorbereitung</h3>
              <strong>{percent} %</strong>
            </div>
            <progress value={percent} max="100" />
            {[
              'Route intern freigegeben',
              'Posten verfügbar',
              'Unterlagen erfasst',
              'Veröffentlicht',
              'Aufgaben erledigt',
              'Anmeldungen geprüft',
            ].map((l, i) => (
              <button
                key={l}
                className={'checkline ' + (checks[i] ? 'isdone' : '')}
                onClick={() =>
                  i === 4 && !e.off.includes('Helfer')
                    ? document.querySelector('.worktasks')?.scrollIntoView()
                    : go(['editor', 'crew', 'files', 'settings', 'crew', 'registry'][i])
                }
              >
                <span>{checks[i] ? <Check /> : i + 1}</span>
                {l}
                <ChevronRight />
              </button>
            ))}
          </div>
          <div className="panel">
            <h3>Aktuelles</h3>
            {[
              ['crew', 'Streckenposten', e.posts.length],
              ['organization', 'Mitglieder', o.members.length],
              ['files', 'Unterlagen', e.materials.length],
              ['partners', 'Unterstützer', 1 + e.partners.length],
              ['inbox', 'Meldungen', recent.length],
            ].map(([p, l, v]) => (
              <button className="line" key={p} onClick={() => go(String(p))}>
                {l}
                <b>{v}</b>
              </button>
            ))}
            {recent[0] && <p>{recent[0].body}</p>}
            <small>Spendenziel · {e.donation}</small>
          </div>
        </div>
      </div>
    </>
  )
}
export function Members({ w }: { w: Work }) {
  const { db, e, save } = w,
    o = db.orgs[e.org]
  return (
    <>
      <h2>Organisation & Team</h2>
      <div className="board">
        <div className="panel">
          <h3>
            {o.name} · #{o.id + 1}
          </h3>
          {profiles.map((person, i) => {
            const m = o.members.find((a) => a.user === i)
            return (
              <div className="member" key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={!!m}
                    onChange={() => {
                      if (m) {
                        o.members = o.members.filter((a) => a !== m)
                        db.events
                          .filter((r) => r.org === o.id)
                          .forEach((r) => (r.eventMembers = r.eventMembers.filter((u) => u !== i)))
                      } else o.members.push({ user: i, role: teamRoles[4], job: 'Team' })
                      save()
                    }}
                  />
                  {person}
                </label>
                {m && (
                  <>
                    <select
                      aria-label={'Rolle ' + person}
                      value={m.role}
                      onChange={(x) => {
                        m.role = x.target.value
                        save()
                      }}
                    >
                      {teamRoles.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                    <input
                      aria-label={'Zuständigkeit ' + person}
                      value={m.job}
                      onChange={(x) => {
                        m.job = x.target.value
                        save()
                      }}
                    />
                    <label>
                      <input
                        type="checkbox"
                        checked={e.eventMembers.includes(i)}
                        onChange={() => {
                          e.eventMembers = e.eventMembers.includes(i)
                            ? e.eventMembers.filter((n) => n !== i)
                            : [...e.eventMembers, i]
                          save()
                        }}
                      />{' '}
                      Bei dieser Fahrt
                    </label>
                  </>
                )}
              </div>
            )
          })}
          <small>Rollen und Zuordnungen sind lokal simuliert. Keine Zugriffssicherheit.</small>
        </div>
        <form
          className="panel stack"
          onSubmit={(x) => {
            x.preventDefault()
            const f = data(x.currentTarget)
            Object.assign(o, f, { logo: +f.logo, allowJoin: !!f.allowJoin })
            save('Profil gespeichert')
          }}
        >
          <h3>Organisationsprofil</h3>
          <label>
            Name
            <input name="name" required defaultValue={o.name} />
          </label>
          <label>
            Kontakt
            <select name="contact" defaultValue={o.contact}>
              {profiles.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Logo
            <select name="logo" defaultValue={o.logo}>
              {['Stern', 'Berge', 'Lichter', 'Welle'].map((l, i) => (
                <option key={i} value={i}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Teaminformation
            <input name="notice" defaultValue={o.notice} />
          </label>
          <label>
            <input name="allowJoin" type="checkbox" defaultChecked={o.allowJoin} /> Anmeldung bei neuen
            Fahrten öffnen
          </label>
          <button className="gold">Speichern</button>
        </form>
      </div>
    </>
  )
}
export function PartnersPanel({ w }: { w: Work }) {
  const { db, e, save } = w
  return (
    <>
      <h2>Unterstützung</h2>
      <div className="board">
        <div className="panel">
          <h3>Sponsoren · {e.city}</h3>
          {[{ logo: 0, name: e.sponsor, category: 'Lichttechnik' }, ...e.partners].map((a, i) => (
            <div key={i} className="sponsor">
              <img src={'./badge' + a.logo + '.svg'} width="42" alt="" />
              <div>
                {a.name}
                <small>{a.category}</small>
              </div>
              {i > 0 && (
                <button
                  onClick={() => {
                    e.partners.splice(i - 1, 1)
                    save()
                  }}
                >
                  Entfernen
                </button>
              )}
            </div>
          ))}
          <form
            className="stack"
            onSubmit={(x) => {
              x.preventDefault()
              const f = data(x.currentTarget)
              for (const r of db.events.filter((r) => new FormData(x.currentTarget).has('event' + r.id)))
                if (!r.partners.some((a) => a.name === f.name))
                  r.partners.push({ name: f.name, category: f.category, logo: +f.logo })
              save('Zuordnungen gespeichert')
            }}
          >
            <label>
              Partnername
              <input name="name" required />
            </label>
            <label>
              Kategorie
              <input name="category" required defaultValue="Technik" />
            </label>
            <label>
              Demo-Logo
              <select name="logo">
                {['Stern', 'Berge', 'Lichter', 'Welle'].map((l, i) => (
                  <option key={i} value={i}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            {db.events
              .filter((r) => r.org === e.org)
              .map((r) => (
                <label key={r.id}>
                  <input
                    type="checkbox"
                    name={'event' + r.id}
                    defaultChecked={r === e}
                    required={r === e}
                  />
                  {r.name}
                </label>
              ))}
            <button>Partner zuordnen</button>
          </form>
        </div>
        <form
          className="panel stack"
          onSubmit={(x) => {
            x.preventDefault()
            Object.assign(e, data(x.currentTarget))
            save('Musterinformationen gespeichert')
          }}
        >
          <h3>Externe Spenden · Demo</h3>
          {(
            [
              ['donation', 'Begünstigte'],
              ['recipient', 'Empfänger'],
              ['purpose', 'Zweck'],
              ['collection', 'Sammelstelle'],
              ['portal', 'Musterportal (.invalid)'],
              ['bank', 'Ungültiges Muster (DE00 DEMO)'],
            ] as const
          ).map(([k, l]) => (
            <label key={k}>
              {l}
              <input
                name={k}
                required
                pattern={
                  k === 'bank' ? 'DE00 DEMO.*' : k === 'portal' ? '[a-zA-Z0-9.]+[.]invalid' : undefined
                }
                defaultValue={e[k]}
              />
            </label>
          ))}
          <button className="gold">Speichern</button>
          <small>Keine Zahlungen oder echten Kontodaten.</small>
        </form>
      </div>
    </>
  )
}
export function Admin({ w, children }: { w: Work; children: ReactNode }) {
  const { db, go } = w
  const [q, Q] = useState('')
  return (
    <>
      <div className="between">
        <div>
          <small>
            <ShieldCheck /> Plattformadministration · Demo
          </small>
          <h2>Deutschland im Überblick</h2>
        </div>
        {children}
      </div>
      <Metrics
        items={[
          ['Organisationen', db.orgs.length, Building2],
          ['Veranstaltungen', db.events.length, CalendarDays],
          ['Live', db.events.filter((r) => r.status === 1).length, Radio],
          ['Bestätigt', db.events.reduce((n, r) => n + placed(r).length, 0), ClipboardCheck],
        ]}
      />
      <div className="board">
        <div className="panel">
          <input
            type="search"
            aria-label="Verwaltung durchsuchen"
            placeholder="Region oder Fahrt suchen"
            value={q}
            onChange={(x) => Q(x.target.value)}
          />
          {db.events
            .filter((r) =>
              (r.name + r.state + db.orgs[r.org].name).toLowerCase().includes(q.toLowerCase()),
            )
            .map((r) => (
              <div className="line" key={r.id}>
                <div>
                  {r.name}
                  <small>
                    {r.state} · {statuses[r.status]} · {r.entries.length} Anmeldungen
                    {r.hidden ? ' · Ausgeblendet' : ''}
                  </small>
                </div>
                <div className="row">
                  <button onClick={() => go('portal', r)}>Verwalten</button>
                  <button
                    disabled={r.status === 3}
                    onClick={() => {
                      r.hidden = !r.hidden
                      w.save(r.hidden ? 'Öffentlich ausgeblendet' : 'Öffentlich sichtbar')
                    }}
                  >
                    {r.status === 3 ? 'Entwurf' : r.hidden ? 'Freigeben' : 'Ausblenden'}
                  </button>
                </div>
              </div>
            ))}
        </div>
        <div className="panel">
          <h3>Organisationsprüfung</h3>
          {db.orgs.map((o) => (
            <div key={o.id} className="line">
              <div>
                {o.name}
                <small>{o.members.length} Mitglieder</small>
              </div>
              <button
                disabled={db.verified.includes(o.id)}
                onClick={() => {
                  db.verified.push(o.id)
                  w.save()
                }}
              >
                {db.verified.includes(o.id) ? 'Verifiziert' : 'Verifizieren'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
export function Schedule({ w }: { w: Work }) {
  return (
    <>
      <h2>Organisationskalender</h2>
      <Calendar events={w.db.events.filter((r) => r.org === w.e.org)} go={(r) => w.go('portal', r)} />
    </>
  )
}
