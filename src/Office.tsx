import { type ReactNode } from 'react'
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
  UserCircle,
  FilePlus2,
} from 'lucide-react'
import { profiles } from './organization'
import { type Work, memberPages } from './work'
const links = [
  ['portal', 'Übersicht', LayoutDashboard],
  ['create', 'Erstellen', FilePlus2],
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
