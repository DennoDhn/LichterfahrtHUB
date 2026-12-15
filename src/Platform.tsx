// Plattformadministration (Demo): getrennt vom Veranstalterportal. Alle Werte stammen aus dem
// lokalen Speicher dieses Browsers. Keine Serverüberwachung, keine echte Zugriffskontrolle.
import { ask } from './Signature'
import { useState, type ReactNode } from 'react'
import {
  ShieldCheck,
  Building2,
  CalendarDays,
  Radio,
  ClipboardCheck,
  UsersRound,
  Info,
} from 'lucide-react'
import { statuses, modules, regions, key } from './model'
import { profiles, teamRoles, placed } from './organization'
import { clockStamp } from './clock'
import { switchPerson, type Work } from './work'
import { Metrics } from './Office'

export const version = __APP_INFO__.version
const tabs = [
  'Übersicht',
  'Moderation',
  'Organisationen',
  'Nutzer',
  'Module',
  'Support',
  'Diagnose',
] as const

export function Admin({ w, children }: { w: Work; children: ReactNode }) {
  const { db, go } = w
  const [tab, setTab] = useState<(typeof tabs)[number]>('Übersicht')
  const [q, Q] = useState('')
  const states = [...new Set(regions.map((r) => r[1]))]
  const byState = states
    .map((s) => ({
      s,
      n: db.events.filter((r) => r.state === s).reduce((v, r) => v + r.entries.length, 0),
    }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n)
  const max = Math.max(1, ...byState.map((x) => x.n))
  const bytes = (() => {
    try {
      return (localStorage.getItem(key) || '').length
    } catch {
      return 0
    }
  })()
  const memberships = db.orgs.flatMap((o) => o.members.map((m) => ({ o, m })))
  return (
    <div className="platform">
      <div className="between">
        <div>
          <small className="platform-kicker">
            <ShieldCheck /> Plattformadministration · Demo · getrennt vom Veranstalterportal
          </small>
          <h2>Deutschland im Überblick</h2>
        </div>
        {children}
      </div>
      <div className="seg platform-tabs" role="tablist" aria-label="Verwaltungsbereiche">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Übersicht' && (
        <>
          <Metrics
            items={[
              ['Organisationen', db.orgs.length, Building2],
              ['Veranstaltungen', db.events.length, CalendarDays],
              ['Live', db.events.filter((r) => r.status === 1).length, Radio],
              [
                'Bestätigte Fahrzeuge',
                db.events.reduce((n, r) => n + placed(r).length, 0),
                ClipboardCheck,
              ],
            ]}
          />
          <div className="board">
            <section className="panel">
              <h3>Fahrzeuganmeldungen nach Bundesland</h3>
              <ul className="bars">
                {byState.map(({ s, n }) => (
                  <li key={s}>
                    <span>{s}</span>
                    <i style={{ width: (n / max) * 100 + '%' }} />
                    <b>{n}</b>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel">
              <h3>Status</h3>
              <ul className="bars">
                {statuses.map((s, i) => {
                  const n = db.events.filter((r) => r.status === i).length
                  return (
                    <li key={s}>
                      <span>{s}</span>
                      <i style={{ width: (n / db.events.length) * 100 + '%' }} />
                      <b>{n}</b>
                    </li>
                  )
                })}
              </ul>
              <p className="muted">
                {db.events.filter((r) => r.hidden).length} öffentlich ausgeblendet ·{' '}
                {db.drafts.filter((d) => !d.published).length} Entwürfe im Assistenten
              </p>
            </section>
          </div>
        </>
      )}
      {tab === 'Moderation' && (
        <section className="panel">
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
                    {db.orgs[r.org].name} · {r.state} · {statuses[r.status]} · {r.entries.length}{' '}
                    Anmeldungen
                    {r.hidden ? ' · Ausgeblendet' : ''}
                  </small>
                </div>
                <div className="row">
                  <button onClick={() => go('portal', r)}>Verwalten</button>
                  <button
                    disabled={r.status === 3}
                    onClick={async () => {
                      if (
                        !r.hidden &&
                        !(await ask({
                          title: '„' + r.name + '“ öffentlich ausblenden?',
                          text: 'Die Veranstaltung verschwindet aus Suche, Karte und Startseite. Daten und Anmeldungen bleiben erhalten; „Freigeben“ macht sie wieder sichtbar.',
                          confirm: 'Ausblenden',
                          icon: 'alert',
                        }))
                      )
                        return
                      r.hidden = !r.hidden
                      w.save(r.hidden ? 'Öffentlich ausgeblendet' : 'Öffentlich sichtbar')
                    }}
                  >
                    {r.status === 3 ? 'Entwurf' : r.hidden ? 'Freigeben' : 'Ausblenden'}
                  </button>
                </div>
              </div>
            ))}
        </section>
      )}
      {tab === 'Organisationen' && (
        <section className="panel">
          <h3>Organisationsprüfung</h3>
          {db.orgs.map((o) => (
            <div key={o.id} className="line">
              <div>
                {o.name}
                <small>
                  {o.members.length} Mitglieder · {db.events.filter((r) => r.org === o.id).length}{' '}
                  Veranstaltungen
                </small>
              </div>
              <button
                disabled={db.verified.includes(o.id)}
                onClick={() => {
                  db.verified.push(o.id)
                  w.save('Organisation als geprüft markiert (Demo)')
                }}
              >
                {db.verified.includes(o.id) ? 'Verifiziert' : 'Verifizieren'}
              </button>
            </div>
          ))}
          <p className="muted">
            „Verifiziert“ ist eine Demo-Markierung und ersetzt keine Identitäts- oder Vereinsprüfung.
          </p>
        </section>
      )}
      {tab === 'Nutzer' && (
        <section className="panel">
          <h3>
            <UsersRound /> Nutzer und Mitgliedschaften
          </h3>
          <div className="table-scroll">
            <table className="data-table">
              <caption className="sr-only">Mitgliedschaften aller Demo-Profile</caption>
              <thead>
                <tr>
                  <th scope="col">Profil</th>
                  {teamRoles.map((r) => (
                    <th scope="col" key={r}>
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles.map((p, i) => (
                  <tr key={p}>
                    <th scope="row">{p}</th>
                    {teamRoles.map((r) => (
                      <td key={r} data-label={r}>
                        {memberships
                          .filter(({ m }) => m.user === i && m.role === r)
                          .map(({ o }) => o.name)
                          .join(', ') || '–'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">Fiktive Profile. Rollen werden nur im Browser simuliert.</p>
        </section>
      )}
      {tab === 'Module' && (
        <section className="panel">
          <h3>Modulnutzung</h3>
          <ul className="bars">
            {modules.map((m) => {
              const n = db.events.filter((r) => !r.off.includes(m)).length
              return (
                <li key={m}>
                  <span>{m}</span>
                  <i style={{ width: (n / db.events.length) * 100 + '%' }} />
                  <b>
                    {n}/{db.events.length}
                  </b>
                </li>
              )
            })}
          </ul>
          <p className="muted">Module schalten Veranstalter je Fahrt unter Einstellungen.</p>
        </section>
      )}
      {tab === 'Support' && (
        <section className="panel">
          <h3>Support-Ansicht (Demo)</h3>
          <p>
            Wechselt in diesem Browser in die Sicht eines Demo-Profils, um Fragen nachzuvollziehen. In
            einer echten Plattform wäre dafür eine Zustimmung und Protokollierung nötig.
          </p>
          <div className="row">
            {profiles.map((p, i) => (
              <button
                key={p}
                aria-pressed={db.person === i}
                onClick={() => {
                  switchPerson(db, i)
                  w.save('Ansicht als ' + p)
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </section>
      )}
      {tab === 'Diagnose' && (
        <section className="panel">
          <h3>
            <Info /> Lokale Diagnose
          </h3>
          <dl className="case-facts diag">
            <div>
              <dt>Version</dt>
              <dd>{version}</dd>
            </div>
            <div>
              <dt>Datenformat</dt>
              <dd>v{db.version}</dd>
            </div>
            <div>
              <dt>Lokaler Speicher</dt>
              <dd>{(bytes / 1024).toFixed(0)} KB</dd>
            </div>
            <div>
              <dt>Zeitquelle</dt>
              <dd>{db.clock.mode === 'demo' ? 'Vorführzeit' : 'Systemzeit'}</dd>
            </div>
            <div>
              <dt>Aktuelle Zeit</dt>
              <dd>{clockStamp()}</dd>
            </div>
            <div>
              <dt>Netz</dt>
              <dd>{navigator.onLine ? 'online' : 'offline'}</dd>
            </div>
            <div>
              <dt>Offline-Cache</dt>
              <dd>
                {'serviceWorker' in navigator && navigator.serviceWorker.controller
                  ? 'aktiv'
                  : 'nicht aktiv'}
              </dd>
            </div>
            <div>
              <dt>Veranstaltungen</dt>
              <dd>{db.events.length}</dd>
            </div>
          </dl>
          <p className="muted">
            Nur Werte aus diesem Browser. Es gibt keine Serverüberwachung und keine echte
            Zugriffskontrolle.
          </p>
        </section>
      )}
    </div>
  )
}
