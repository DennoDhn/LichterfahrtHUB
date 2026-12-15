import { ask, Empty } from './Signature'
import { useState, useEffect, type KeyboardEvent } from 'react'
import { VehicleIcon } from './Brand'
import { VehicleProfile } from './Profiles'
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  UsersRound,
  Printer,
  Download,
  Pencil,
  CheckCheck,
  Flag,
  Clock,
  Search,
} from 'lucide-react'
import { type Entry, types } from './model'
import { available, checkIn } from './participation'
import { driver, numberOf, placed, reorder, avatar, vehicleLength } from './organization'
import { convoyLength } from './ops'
import { CheckIn } from './CheckIn'
import { type Work, carName, csv, data, switchPerson } from './work'
import { Metrics } from './Office'

const states = [
  'Eingereicht',
  'In Prüfung',
  'Warteliste',
  'Bestätigt',
  'Abgelehnt',
  'Eingecheckt',
  'Teilgenommen',
  'Storniert',
]
export function Roster({ w }: { w: Work }) {
  const { e, db, save, go } = w
  const [q, Q] = useState(''),
    [status, S] = useState(''),
    [sort, O] = useState('Startnummer'),
    [tab, T] = useState('Teilnehmer'),
    [picked, P] = useState<string[]>([]),
    [edit, E] = useState(''),
    [group, G] = useState(''),
    [focus, F] = useState('')
  const wide = useWide()
  const rows = e.entries
    .filter(
      (a) =>
        (!group || a.group === group) &&
        (!status || status === a.state) &&
        [driver(a), carName(db, a), numberOf(a), a.type, a.group]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'Name'
        ? driver(a).localeCompare(driver(b))
        : sort === 'Gruppe'
          ? a.group.localeCompare(b.group)
          : numberOf(a) - numberOf(b),
    )
  const selection = rows.filter((a) => picked.includes(a.id))
  async function batch(state: string) {
    const verb = {
      Bestätigt: 'bestätigen',
      Warteliste: 'auf die Warteliste setzen',
      Abgelehnt: 'ablehnen',
      Eingecheckt: 'einchecken',
    }[state]
    if (
      !(await ask({
        title: selection.length + ' ausgewählte Anmeldungen ' + verb + '?',
        text: 'Die Änderung gilt für alle markierten Anmeldungen. Bereits eingecheckte, abgeschlossene oder stornierte Anmeldungen bleiben unverändert.',
        confirm: 'Anmeldungen ' + verb,
        tone: state === 'Abgelehnt' ? 'danger' : 'default',
        icon: state === 'Abgelehnt' ? 'alert' : 'info',
      }))
    )
      return
    let count = 0
    for (const a of selection) {
      if (state === 'Eingecheckt') {
        if (checkIn(a)) count++
      } else if (!['Eingecheckt', 'Teilgenommen', 'Storniert'].includes(a.state)) {
        a.state = state
        count++
      }
    }
    P([])
    save(count + ' von ' + selection.length + ' geändert')
  }
  function pass(a: Entry) {
    e.selectedPass = a.id
    switchPerson(db, a.user ?? 0)
    go('pass')
  }
  const checked = e.entries.filter((a) => a.state === 'Eingecheckt').length
  const current = e.entries.find((a) => a.id === focus) || (wide ? rows[0] : undefined)
  function quick(a: Entry, state: string) {
    if (state === 'Eingecheckt') checkIn(a)
    else a.state = state
    save(driver(a) + ': ' + state)
  }
  const detail = (a: Entry) => (
    <div className="entry-detail" role="region" aria-label={'Details ' + driver(a)}>
      <div className="entry-head">
        <span className="glyph">
          <VehicleIcon type={a.type || 'Sonstige'} size={34} />
        </span>
        <div>
          <small>
            Startnummer #{numberOf(a)} · Gruppe {a.group}
          </small>
          <b>{driver(a)}</b>
          <span>{carName(db, a)}</span>
        </div>
        <span className={'state st' + states.indexOf(a.state)}>{a.state}</span>
      </div>
      <dl className="entry-facts">
        <div>
          <dt>Fahrzeugart</dt>
          <dd>{a.type || 'Sonstige'}</dd>
        </div>
        <div>
          <dt>Länge</dt>
          <dd>
            {vehicleLength(a)} m <small>{a.length != null ? 'angegeben' : 'geschätzt'}</small>
          </dd>
        </div>
        <div>
          <dt>Anhänger</dt>
          <dd>{a.trailer}</dd>
        </div>
        <div>
          <dt>Begleitung</dt>
          <dd>{a.people} Personen</dd>
        </div>
        <div>
          <dt>Angemeldet</dt>
          <dd>{a.date || 'Altbestand'}</dd>
        </div>
        <div>
          <dt>Herkunft</dt>
          <dd>{a.guest ? 'Beispieldatensatz' : 'Plattformkonto'}</dd>
        </div>
      </dl>
      <div className="entry-actions">
        {['Eingereicht', 'In Prüfung', 'Warteliste'].includes(a.state) && (
          <button className="gold" onClick={() => quick(a, 'Bestätigt')}>
            <CheckCheck /> Zulassen
          </button>
        )}
        {['Eingereicht', 'In Prüfung'].includes(a.state) && (
          <button onClick={() => quick(a, 'Warteliste')}>
            <Clock /> Warteliste
          </button>
        )}
        {a.state === 'Bestätigt' && !e.off.includes('Check-in') && (
          <button className="gold" onClick={() => quick(a, 'Eingecheckt')}>
            <Flag /> Anwesend melden
          </button>
        )}
        <button
          aria-label={'Eintrag bearbeiten ' + driver(a)}
          onClick={() => E(edit === a.id ? '' : a.id)}
        >
          <Pencil /> Bearbeiten
        </button>
        {!a.guest && <button onClick={() => pass(a)}>Pass öffnen</button>}
      </div>
    </div>
  )
  const attendance = e.groups.map((g) => {
    const list = placed(e).filter((a) => a.group === g.name)
    const here = list.filter((a) => ['Eingecheckt', 'Teilgenommen'].includes(a.state)).length
    return { g: g.name, total: list.length, here }
  })
  return (
    <>
      <div className="between">
        <h2>Teilnehmerverwaltung</h2>
        <div className="row">
          <button
            onClick={() =>
              csv([
                ['Start', 'Fahrer', 'Fahrzeug', 'Gruppe', 'Status', 'Begleitung', 'Anhänger'],
                ...rows.map((a) => [
                  String(numberOf(a)),
                  driver(a),
                  carName(db, a),
                  a.group,
                  a.state,
                  a.people,
                  a.trailer,
                ]),
              ])
            }
          >
            <Download /> CSV
          </button>
          <button onClick={() => window.print()}>
            <Printer /> Drucken
          </button>
        </div>
      </div>
      <Metrics
        items={[
          ['Anmeldungen', e.entries.length, UsersRound],
          ['Bestätigt', placed(e).length, CheckCheck],
          ['Anwesend', checked, Flag],
          ['Warteliste', e.entries.filter((a) => a.state === 'Warteliste').length, Clock],
        ]}
      />
      <section className="attendance" aria-label="Anwesenheit nach Gruppen">
        {attendance.map(({ g, total, here }) => (
          <div key={g}>
            <small>Gruppe {g}</small>
            <b>
              {here}/{total}
            </b>
            <progress value={here} max={total || 1} aria-label={'Anwesenheit Gruppe ' + g} />
            <span>{total ? Math.round((here / total) * 100) : 0} % anwesend</span>
          </div>
        ))}
      </section>
      <div className={'registry-split' + (wide && current ? ' has-detail' : '')}>
        <div className="panel registry">
          <div className="switches">
            {['Teilnehmer', 'Fahrer', 'Fahrzeuge', 'Check-in'].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  T(t)
                  S('')
                  P([])
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="row searchbar">
            <label>
              <Search />
              <input
                aria-label="Teilnehmer suchen"
                type="search"
                placeholder="Name, Nummer, Fahrzeug"
                value={q}
                onChange={(x) => Q(x.target.value)}
              />
            </label>
            <select aria-label="Status filtern" value={status} onChange={(x) => S(x.target.value)}>
              <option value="">Alle Status</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select aria-label="Gruppe filtern" value={group} onChange={(x) => G(x.target.value)}>
              <option value="">Alle Gruppen</option>
              {e.groups.map((g) => (
                <option key={g.name}>{g.name}</option>
              ))}
            </select>
            <select aria-label="Sortieren" value={sort} onChange={(x) => O(x.target.value)}>
              {['Startnummer', 'Name', 'Gruppe'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="row bulk">
            <label>
              <input
                type="checkbox"
                aria-label="Alle sichtbaren auswählen"
                checked={!!rows.length && selection.length === rows.length}
                onChange={(x) => P(x.target.checked ? rows.map((a) => a.id) : [])}
              />
              {selection.length} / {rows.length}
            </label>
            {selection.length > 0 && (
              <>
                {[
                  'Bestätigt',
                  'Warteliste',
                  'Abgelehnt',
                  ...(!e.off.includes('Check-in') ? ['Eingecheckt'] : []),
                ].map((s, i) => (
                  <button key={s} onClick={() => batch(s)}>
                    {['Bestätigen', 'Warteliste', 'Ablehnen', 'Einchecken'][i]}
                  </button>
                ))}
                <select
                  disabled={e.status === 1}
                  aria-label="Gruppe zuweisen"
                  value=""
                  onChange={async (x) => {
                    const group = x.target.value
                    if (
                      !(await ask({
                        title: selection.length + ' Anmeldungen in Gruppe ' + group + ' verschieben?',
                        text: 'Startnummern bleiben erhalten. Die Aufstellung im Konvoi-Designer passt sich an.',
                        confirm: 'In Gruppe ' + group + ' verschieben',
                      }))
                    )
                      return
                    selection.forEach((a) => (a.group = group))
                    P([])
                    save('Gruppe zugewiesen')
                  }}
                >
                  <option value="" disabled>
                    Gruppe zuweisen
                  </option>
                  {e.groups.map((g) => (
                    <option key={g.name}>{g.name}</option>
                  ))}
                </select>
              </>
            )}
          </div>
          {!rows.length && (
            <Empty
              art="check"
              title="Keine passenden Anmeldungen"
              text="Suche oder Filter schließen alle Anmeldungen aus."
            />
          )}
          {rows.map((a) => (
            <section className={'person' + (current?.id === a.id ? ' focused' : '')} key={a.id}>
              <div
                onClick={(x) =>
                  !(x.target as HTMLElement).closest('button,input,select') &&
                  F(current?.id === a.id && !wide ? '' : a.id)
                }
              >
                <input
                  aria-label={'Auswahl ' + driver(a)}
                  type="checkbox"
                  checked={picked.includes(a.id)}
                  onChange={() =>
                    P(picked.includes(a.id) ? picked.filter((v) => v !== a.id) : [...picked, a.id])
                  }
                />
                <b>#{numberOf(a)}</b>
                <span className="initials">{avatar(driver(a))}</span>
                <div>
                  <strong>{tab === 'Fahrzeuge' ? carName(db, a) : driver(a)}</strong>
                  <small>
                    {tab === 'Fahrzeuge' ? driver(a) + ' · ' + vehicleLength(a) + ' m' : carName(db, a)}
                    {tab === 'Fahrer' ? ' · ' + a.people + ' Begleitpersonen' : ''}
                  </small>
                </div>
                <small>Gr. {a.group}</small>
                <span className={'state st' + states.indexOf(a.state)}>{a.state}</span>
                {tab === 'Check-in' && a.state === 'Bestätigt' && !e.off.includes('Check-in') ? (
                  <button
                    onClick={() => {
                      checkIn(a)
                      save('Eingecheckt')
                    }}
                  >
                    Einchecken
                  </button>
                ) : (
                  <button
                    aria-label={'Bearbeiten ' + driver(a)}
                    onClick={() => E(edit === a.id ? '' : a.id)}
                  >
                    <Pencil />
                  </button>
                )}
              </div>
              {!wide && focus === a.id && detail(a)}
              {edit === a.id && (
                <div className="editrow">
                  <form
                    className="formgrid"
                    onSubmit={(x) => {
                      x.preventDefault()
                      const v = data(x.currentTarget)
                      if (e.entries.some((b) => a !== b && numberOf(b) === +v.number))
                        return save('Startnummer bereits vergeben')
                      if (
                        e.status === 1 &&
                        e.elapsed > 0 &&
                        (v.group !== a.group || v.car !== a.car || v.trailer !== a.trailer)
                      )
                        return save('Die Aufstellung ist während der Fahrt gesperrt')
                      if (v.car !== a.car && !available(e, v.car))
                        return save('Fahrzeug bereits vergeben')
                      const car = db.cars.find((c) => c.id === v.car)
                      Object.assign(a, v, {
                        number: +v.number,
                        length: car ? parseFloat(car.size) || 5 : +v.length,
                        type: car?.type || v.type,
                      })
                      E('')
                      save('Eintrag gespeichert')
                    }}
                  >
                    <label>
                      Fahrer
                      <input name="driver" required defaultValue={driver(a)} />
                    </label>
                    <label>
                      Startnummer
                      <input
                        name="number"
                        required
                        type="number"
                        min="1"
                        max="9999"
                        defaultValue={numberOf(a)}
                      />
                    </label>
                    <label>
                      Fahrzeug
                      {a.guest ? (
                        <input name="car" required defaultValue={a.car} />
                      ) : (
                        <select name="car" defaultValue={a.car}>
                          {db.cars
                            .filter(
                              (c) => c.owner === (a.user ?? 0) && (a.car === c.id || available(e, c.id)),
                            )
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                      )}
                    </label>
                    {a.guest && (
                      <>
                        <label>
                          Fahrzeugart
                          <select name="type" defaultValue={a.type}>
                            {types.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Länge (m)
                          <input
                            name="length"
                            type="number"
                            min="1"
                            max="35"
                            step=".1"
                            defaultValue={a.length || 5}
                          />
                        </label>
                      </>
                    )}
                    <label>
                      Status
                      <select name="state" defaultValue={a.state}>
                        {states
                          .filter(
                            (v) =>
                              v !== 'Eingecheckt' ||
                              a.state === 'Eingecheckt' ||
                              (a.state === 'Bestätigt' && !e.off.includes('Check-in')),
                          )
                          .map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                      </select>
                    </label>
                    <label>
                      Gruppe
                      <select name="group" defaultValue={a.group}>
                        {e.groups.map((g) => (
                          <option key={g.name}>{g.name}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Begleitung
                      <input type="number" min="0" max="9" name="people" defaultValue={a.people} />
                    </label>
                    <label>
                      Anhänger
                      <select name="trailer" defaultValue={a.trailer}>
                        <option>Nein</option>
                        <option>Ja</option>
                      </select>
                    </label>
                    <button className="gold">Speichern</button>
                  </form>
                  {!a.guest && <button onClick={() => pass(a)}>Pass anzeigen</button>}
                  {a.state === 'Bestätigt' && !e.off.includes('Check-in') && (
                    <CheckIn
                      code={a.id}
                      confirm={() => {
                        checkIn(a)
                        save('Eingecheckt')
                      }}
                    />
                  )}
                </div>
              )}
            </section>
          ))}
        </div>
        {wide && current && <div className="detail-pane">{detail(current)}</div>}
      </div>
    </>
  )
}
function useWide() {
  const query = '(min-width: 1101px)'
  const [wide, set] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const q = matchMedia(query)
    const f = () => set(q.matches)
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [])
  return wide
}
export function Lineup({ w }: { w: Work }) {
  const { e, save } = w,
    [drag, D] = useState('')
  const rows = placed(e),
    locked = e.status === 1 && e.elapsed > 0
  const move = (a: Entry, b: Entry) => {
    if (!locked && a && b && a !== b) {
      a.group = b.group
      reorder(e.entries, e.entries.indexOf(a), e.entries.indexOf(b))
      save('Aufstellung aktualisiert')
    }
  }
  const ordered = e.groups.flatMap((g) => rows.filter((a) => a.group === g.name))
  return (
    <>
      <div className="between">
        <h2>Fahrzeugaufstellung</h2>
        <button onClick={() => w.go('registry')}>Teilnehmerliste</button>
      </div>
      <ConvoyStrip w={w} ordered={ordered} locked={locked} move={move} />
      <p>
        {locked
          ? 'Die Aufstellung bleibt nach dem Start für die laufende Fahrt gesperrt.'
          : 'Ziehen oder mit den Pfeiltasten-Schaltflächen verschieben. Anhänger werden mit 5 m angesetzt.'}
      </p>
      <form
        className="row"
        onSubmit={(x) => {
          x.preventDefault()
          const name = data(x.currentTarget).name.trim()
          if (!name || e.groups.some((g) => g.name === name)) return save('Anderen Gruppennamen wählen')
          e.groups.push({ name, leader: '', speed: e.pace, area: 'Platz ' + (e.groups.length + 1) })
          x.currentTarget.reset()
          save('Gruppe erstellt')
        }}
      >
        <input required name="name" placeholder="Neue Gruppe" maxLength={14} />
        <button disabled={locked}>Gruppe erstellen</button>
      </form>
      {e.groups.map((g, i) => {
        const team = ordered.filter((a) => a.group === g.name)
        return (
          <section className="panel lane" id={'lane' + i} key={g.name}>
            <div className="between">
              <h3>
                Gruppe {g.name} · {team.length}
              </h3>
              <div className="row">
                {[-1, 1].map((n) => (
                  <button
                    key={n}
                    disabled={locked || !e.groups[i + n]}
                    aria-label={'Gruppe ' + g.name + (n < 0 ? ' hoch' : ' runter')}
                    onClick={() => {
                      reorder(e.groups, i, i + n)
                      save()
                    }}
                  >
                    {n < 0 ? <ArrowUp /> : <ArrowDown />}
                  </button>
                ))}
              </div>
            </div>
            <div className="row">
              <label>
                Gruppenleitung
                <select
                  value={team.some((a) => a.id === g.leader) ? g.leader : ''}
                  onChange={(x) => {
                    g.leader = x.target.value
                    save()
                  }}
                >
                  <option value="">Offen</option>
                  {team.map((a) => (
                    <option key={a.id} value={a.id}>
                      {driver(a)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Aufstellbereich
                <input
                  value={g.area}
                  onChange={(x) => {
                    g.area = x.target.value
                    save()
                  }}
                />
              </label>
              <label>
                Max. km/h
                <input
                  type="number"
                  min="2"
                  max="25"
                  disabled={locked}
                  defaultValue={g.speed}
                  onBlur={(x) => {
                    g.speed = Math.min(25, Math.max(2, +x.target.value))
                    save()
                  }}
                />
              </label>
            </div>
            {team.map((a) => {
              const j = ordered.indexOf(a)
              return (
                <div
                  key={a.id}
                  className="convoy-row"
                  draggable={!locked}
                  onDragStart={(x) => {
                    D(a.id)
                    x.dataTransfer.setData('text/plain', a.id)
                  }}
                  onDragOver={(x) => x.preventDefault()}
                  onDrop={(x) => {
                    x.preventDefault()
                    const from = ordered.find((b) => b.id === drag)
                    if (from) move(from, a)
                    D('')
                  }}
                >
                  <GripVertical />
                  <b>#{numberOf(a)}</b>
                  <VehicleIcon type={a.type} />
                  <div>
                    <strong>{carName(w.db, a)}</strong>
                    <small>
                      {!j
                        ? 'Führung'
                        : j === ordered.length - 1
                          ? 'Schluss'
                          : g.leader === a.id
                            ? 'Gruppenleitung'
                            : a.type === 'Pkw'
                              ? 'Begleitung'
                              : a.type}{' '}
                      · {driver(a)} · {vehicleLength(a)} m {a.trailer === 'Ja' ? 'inkl. Anhänger' : ''}
                    </small>
                  </div>
                  {[-1, 1].map((n) => (
                    <button
                      key={n}
                      aria-label={'Fahrzeug ' + numberOf(a) + (n < 0 ? ' vor' : ' zurück')}
                      disabled={locked || !ordered[j + n]}
                      onClick={() => move(a, ordered[j + n])}
                    >
                      {n < 0 ? <ArrowUp /> : <ArrowDown />}
                    </button>
                  ))}
                </div>
              )
            })}
            {!team.length && <p>Fahrzeuge über die Teilnehmerliste zuweisen.</p>}
          </section>
        )
      })}
    </>
  )
}

/** Visuelle Konvoikette: maßstäblich nach Länge, mit Abständen, Gruppen und Tastatursteuerung. */
function ConvoyStrip({
  w,
  ordered,
  locked,
  move,
}: {
  w: Work
  ordered: Entry[]
  locked: boolean
  move: (a: Entry, b: Entry) => void
}) {
  const { e, save } = w
  const [sel, setSel] = useState('')
  const [drag, setDrag] = useState('')
  const [said, say] = useState('')
  const c = convoyLength(e)
  const scale = 12 // Pixel je Meter im Detailstreifen
  // Gemeinsamer Plan für Übersicht und Detailstreifen: Position jedes Fahrzeugs in Metern ab Spitze.
  const plan = ordered.map((a, j) => ({
    a,
    first: j === 0 || ordered[j - 1].group !== a.group,
    gap: j === 0 ? 0 : ordered[j - 1].group !== a.group ? e.groupGap : e.gap,
    len: vehicleLength(a),
  }))
  let at = 0
  const placedAt = plan.map((x) => {
    at += x.gap
    const from = at
    at += x.len
    return { ...x, from }
  })
  const total = Math.max(1, at)
  const bands = e.groups
    .map((g) => {
      const rows = placedAt.filter((x) => x.a.group === g.name)
      return rows.length
        ? {
            g,
            from: rows[0].from,
            to: rows[rows.length - 1].from + rows[rows.length - 1].len,
            n: rows.length,
          }
        : null
    })
    .filter((x) => x != null)
  const tick = total > 400 ? 100 : total > 150 ? 50 : 10
  const reveal = (id: string) =>
    document
      .getElementById('car-' + id)
      ?.scrollIntoView({ inline: 'start', block: 'nearest', behavior: 'smooth' })
  const key = (a: Entry, x: KeyboardEvent) => {
    const j = ordered.indexOf(a)
    const n = x.key === 'ArrowLeft' ? -1 : x.key === 'ArrowRight' ? 1 : 0
    if (!n) return
    x.preventDefault()
    if (x.shiftKey && !locked && ordered[j + n]) {
      move(a, ordered[j + n])
      say('Fahrzeug ' + numberOf(a) + ' jetzt an Position ' + (j + n + 1) + ' von ' + ordered.length)
      requestAnimationFrame(() => document.getElementById('car-' + a.id)?.focus())
    } else document.getElementById('car-' + ordered[j + n]?.id)?.focus()
  }
  const picked = ordered.find((a) => a.id === sel)
  return (
    <section className="convoy-studio" aria-labelledby="convoy-title">
      <div className="convoy-stats">
        <h3 id="convoy-title">Konvoi-Designer</h3>
        <dl>
          <div>
            <dt>Fahrzeuge</dt>
            <dd>{c.vehicles}</dd>
          </div>
          <div>
            <dt>Gesamtlänge</dt>
            <dd>{Math.round(c.meters)} m</dd>
          </div>
          <div>
            <dt>Davon Abstände</dt>
            <dd>{Math.round(c.gaps)} m</dd>
          </div>
          <div>
            <dt>Längenangaben</dt>
            <dd>
              {c.known} angegeben · {c.estimated} geschätzt
            </dd>
          </div>
          <div>
            <dt>Durchfahrt eines Punktes</dt>
            <dd>≈ {c.passing.toFixed(1).replace('.', ',')} Min.</dd>
          </div>
        </dl>
        <div className="convoy-gaps">
          <label>
            Abstand Fahrzeuge (m)
            <input
              type="number"
              disabled={locked}
              value={e.gap}
              min="0"
              max="100"
              onChange={(x) => {
                e.gap = Math.min(100, Math.max(0, +x.target.value))
                save()
              }}
            />
          </label>
          <label>
            Abstand Gruppen (m)
            <input
              type="number"
              disabled={locked}
              value={e.groupGap}
              min="0"
              max="300"
              onChange={(x) => {
                e.groupGap = Math.min(300, Math.max(0, +x.target.value))
                save()
              }}
            />
          </label>
        </div>
      </div>
      <p className="convoy-help" id="convoy-help">
        Fahrtrichtung nach links. Fahrzeuge ziehen oder auswählen und mit Umschalt + Pfeiltaste
        verschieben. Streifen und Abstände sind maßstäblich (Anhänger + 5 m, fehlende Angaben 5 m,
        gestrichelt). Die Seitenansichten sind schematisch je Fahrzeugklasse. Alles sind Planwerte, keine
        Messung.
      </p>
      {ordered.length > 0 && (
        <figure
          className="convoy-overview"
          aria-label={'Übersicht: ' + Math.round(total) + ' Meter, ' + bands.length + ' Gruppen'}
        >
          <div className="ov-groups">
            {bands.map(({ g, from, to, n }) => (
              <button
                key={g.name}
                className={from / total > 0.8 ? 'end' : ''}
                style={
                  from / total > 0.8
                    ? { right: 0, minWidth: ((to - from) / total) * 100 + '%' }
                    : { left: (from / total) * 100 + '%', width: ((to - from) / total) * 100 + '%' }
                }
                onClick={() => reveal(placedAt.find((x) => x.a.group === g.name)!.a.id)}
                title={'Zu Gruppe ' + g.name + ' springen'}
              >
                <b>Gruppe {g.name}</b>
                <small>
                  {n} Fz. · {Math.round(to - from)} m{g.area ? ' · ' + g.area : ''}
                </small>
              </button>
            ))}
          </div>
          <svg viewBox={`0 0 ${total} 12`} preserveAspectRatio="none" aria-hidden="true">
            <rect className="ov-road" x="0" y="3" width={total} height="6" />
            {placedAt.map((x) => (
              <rect
                key={x.a.id}
                className={'ov-car' + (x.a.id === sel ? ' on' : '') + (x.a.length == null ? ' est' : '')}
                x={x.from}
                y="4"
                width={x.len}
                height="4"
              />
            ))}
          </svg>
          <div className="ov-scale" aria-hidden="true">
            {Array.from({ length: Math.floor(total / tick) + 1 }, (_, i) => (
              <span key={i} style={{ left: ((i * tick) / total) * 100 + '%' }}>
                {i * tick} m
              </span>
            ))}
          </div>
          <figcaption>
            <span>
              <i className="ov-key head" /> Spitze #{numberOf(ordered[0])}
            </span>
            <span>
              Schluss #{numberOf(ordered[ordered.length - 1])} <i className="ov-key tail" />
            </span>
          </figcaption>
        </figure>
      )}
      <div className="convoy-track" role="list" aria-describedby="convoy-help">
        <span className="dir" aria-hidden="true">
          Fahrtrichtung ←
        </span>
        {placedAt.map(({ a, first, gap, len }, j) => {
          const g = e.groups.find((x) => x.name === a.group)
          const role =
            j === 0
              ? 'Spitze'
              : j === ordered.length - 1
                ? 'Schluss'
                : g?.leader === a.id
                  ? 'Leitung'
                  : ''
          return (
            <div key={a.id} role="listitem" className="slot" style={{ marginLeft: gap * scale }}>
              {first && (
                <span className="group-tag">
                  Gruppe {a.group}
                  {g?.area ? ' · ' + g.area : ''}
                </span>
              )}
              {j > 0 && (
                <span className="gap-mark" style={{ width: gap * scale }} aria-hidden="true">
                  {gap} m
                </span>
              )}
              <button
                id={'car-' + a.id}
                className={
                  'car' +
                  (sel === a.id ? ' on' : '') +
                  (a.length == null ? ' est' : '') +
                  (g?.leader === a.id ? ' lead' : '')
                }
                style={{ width: Math.max(44, len * scale) }}
                draggable={!locked}
                aria-pressed={sel === a.id}
                aria-label={
                  (role ? role + ' ' : 'Nummer ') +
                  numberOf(a) +
                  ', Position ' +
                  (j + 1) +
                  ', ' +
                  (a.type || 'Fahrzeug') +
                  ', ' +
                  len +
                  ' Meter' +
                  (a.length == null ? ' geschätzt' : '') +
                  ', Gruppe ' +
                  a.group +
                  (g?.leader === a.id ? ', leitet die Gruppe' : '')
                }
                onClick={() => setSel(sel === a.id ? '' : a.id)}
                onKeyDown={(x) => key(a, x)}
                onDragStart={(x) => {
                  setDrag(a.id)
                  x.dataTransfer.setData('text/plain', a.id)
                }}
                onDragOver={(x) => x.preventDefault()}
                onDrop={(x) => {
                  x.preventDefault()
                  const from = ordered.find((b) => b.id === drag)
                  if (from) move(from, a)
                  setDrag('')
                }}
              >
                {role && <span className={'car-role ' + role.toLowerCase()}>{role}</span>}
                {role && ' '}
                <VehicleProfile
                  type={a.type}
                  length={a.length || 5}
                  withTrailer={a.trailer === 'Ja'}
                  scale={scale}
                />
                <b className="plate">{numberOf(a)}</b>
              </button>
            </div>
          )
        })}
        {!ordered.length && <p>Bestätigte Fahrzeuge erscheinen hier.</p>}
      </div>
      <div className="convoy-ruler" aria-hidden="true">
        Maßstab <i style={{ width: 10 * scale }} /> 10 m
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      {picked && (
        <div className="convoy-pick">
          <b>
            #{numberOf(picked)} · {carName(w.db, picked)}
          </b>
          <span>
            {driver(picked)} · Gruppe {picked.group} · {vehicleLength(picked)} m
            {picked.length == null ? ' (geschätzt)' : ''}
          </span>
          <div className="row">
            {[-1, 1].map((n) => {
              const j = ordered.indexOf(picked)
              return (
                <button
                  key={n}
                  disabled={locked || !ordered[j + n]}
                  onClick={() => move(picked, ordered[j + n])}
                >
                  {n < 0 ? 'Nach vorn' : 'Nach hinten'}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
