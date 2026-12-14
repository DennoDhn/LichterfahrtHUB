// Event Creation Studio: 15 Schritte, Entwürfe, Pflichtfeldprüfung, Vorschau, Veröffentlichung.
import { useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Trash2,
  Eye,
  Send,
  Save,
  AlertTriangle,
} from 'lucide-react'
import { create, regions, modules, types, mode, type Draft } from './model'
import { clockStamp, nowMs, startOf } from './clock'
import type { Work } from './work'

type Field = {
  key: string
  label: string
  type?: 'text' | 'date' | 'time' | 'number' | 'area' | 'select' | 'multi'
  options?: string[]
  required?: boolean
  hint?: string
}
export const wizardSteps: { title: string; text: string; fields: Field[] }[] = [
  {
    title: 'Grunddaten',
    text: 'Name und kurze Beschreibung für die öffentliche Seite.',
    fields: [
      { key: 'name', label: 'Name der Veranstaltung', required: true },
      { key: 'teaser', label: 'Kurzbeschreibung', type: 'area' },
    ],
  },
  {
    title: 'Organisation',
    text: 'Wer veranstaltet und trägt die Verantwortung?',
    fields: [
      { key: 'org', label: 'Veranstaltende Organisation', type: 'select', required: true },
      {
        key: 'contact',
        label: 'Ansprechperson (öffentlich)',
        hint: 'Nur Rolle oder Funktionsadresse, keine privaten Daten.',
      },
    ],
  },
  {
    title: 'Ort und Region',
    text: 'Die Region bestimmt Karte, Suche und Startpunkt.',
    fields: [
      {
        key: 'region',
        label: 'Region',
        type: 'select',
        required: true,
        options: regions.map((r) => r[0]),
      },
      { key: 'meeting', label: 'Aufstellplatz', required: true },
    ],
  },
  {
    title: 'Termin',
    text: 'Datum und Startzeit der Fahrt.',
    fields: [
      { key: 'date', label: 'Datum', type: 'date', required: true },
      { key: 'start', label: 'Startzeit', type: 'time', required: true },
      { key: 'lineup', label: 'Aufstellung ab', type: 'time' },
    ],
  },
  {
    title: 'Anmeldung',
    text: 'Fristen und Kapazität für Fahrzeuganmeldungen.',
    fields: [
      { key: 'deadline', label: 'Anmeldeschluss', type: 'date', required: true },
      { key: 'capacity', label: 'Maximale Fahrzeuganzahl', type: 'number', required: true },
    ],
  },
  {
    title: 'Fahrzeugklassen',
    text: 'Welche Fahrzeuge dürfen teilnehmen?',
    fields: [
      {
        key: 'types',
        label: 'Zugelassene Klassen',
        type: 'multi',
        options: types.slice(0, 7),
        required: true,
      },
    ],
  },
  {
    title: 'Konvoi',
    text: 'Grundwerte für Aufstellung und Zeitplanung.',
    fields: [
      { key: 'gap', label: 'Abstand zwischen Fahrzeugen (m)', type: 'number', required: true },
      { key: 'pace', label: 'Planungsgeschwindigkeit (km/h)', type: 'number', required: true },
    ],
  },
  {
    title: 'Route',
    text: 'Startroute aus der Region. Die Feinplanung erfolgt in der Tourenplanung.',
    fields: [
      {
        key: 'route',
        label: 'Routenvorlage',
        type: 'select',
        options: ['Beispielroute der Region', 'Später planen'],
        required: true,
      },
    ],
  },
  {
    title: 'Ablauf',
    text: 'Was Teilnehmende und Zuschauer wissen sollten.',
    fields: [
      { key: 'schedule', label: 'Ablauf in Stichpunkten', type: 'area' },
      { key: 'finish', label: 'Ziel / Abschluss' },
    ],
  },
  {
    title: 'Helfer und Posten',
    text: 'Grobe Planung, Details später unter Helfer & Posten.',
    fields: [
      { key: 'posts', label: 'Geplante Streckenposten', type: 'number', required: true },
      { key: 'crew', label: 'Teamname' },
    ],
  },
  {
    title: 'Sicherheit',
    text: 'Teilnahmebedingungen und Sicherheitshinweise.',
    fields: [
      { key: 'terms', label: 'Teilnahmebedingungen', type: 'area', required: true },
      { key: 'safety', label: 'Rettungswege und Hinweise', type: 'area' },
    ],
  },
  {
    title: 'Module',
    text: 'Funktionen, die diese Veranstaltung nutzt.',
    fields: [{ key: 'modules', label: 'Aktive Module', type: 'multi', options: modules }],
  },
  {
    title: 'Spendeninformation',
    text: 'Nur externe Information. LichterfahrtHUB nimmt keine Spenden entgegen.',
    fields: [
      { key: 'donation', label: 'Begünstigte Organisation' },
      { key: 'purpose', label: 'Verwendungszweck' },
    ],
  },
  {
    title: 'Kommunikation',
    text: 'Öffentlicher Hinweis zum Start der Veröffentlichung.',
    fields: [{ key: 'notice', label: 'Öffentlicher Hinweis', type: 'area' }],
  },
  {
    title: 'Prüfen und veröffentlichen',
    text: 'Vorschau, fehlende Angaben und Veröffentlichung.',
    fields: [],
  },
]
const required = wizardSteps.flatMap((s, i) =>
  s.fields.filter((f) => f.required).map((f) => [f, i] as const),
)
export function missing(v: Record<string, string>) {
  const list = required
    .filter(([f]) => !(v[f.key] || '').trim())
    .map(([f, i]) => ({ label: f.label, step: i }))
  if (v.date && v.deadline && v.deadline > v.date)
    list.push({ label: 'Anmeldeschluss liegt nach dem Termin', step: 4 })
  if (v.date && v.start && startOf({ date: v.date, start: v.start }) < nowMs())
    list.push({ label: 'Termin liegt in der Vergangenheit (Demo-Zeit)', step: 3 })
  return list
}
const defaults = (org: number): Record<string, string> => ({
  org: String(org),
  start: '17:00',
  lineup: '16:00',
  gap: '8',
  pace: '12',
  capacity: '40',
  posts: '4',
  route: 'Beispielroute der Region',
  modules: modules.filter((m) => m !== 'Spenden').join('|'),
  terms: 'Beleuchtung sichern und Rettungswege freihalten.',
})

export function publishDraft(w: Work, d: Draft) {
  const { db } = w,
    v = d.values
  const region = Math.max(
    0,
    regions.findIndex((r) => r[0] === v.region),
  )
  const r = create(region, db.events.length)
  const org = +v.org
  Object.assign(r, {
    name: v.name.trim(),
    org,
    date: v.date,
    start: v.start,
    status: 0,
    types: v.types.split('|').filter(Boolean),
    terms: v.terms,
    gap: +v.gap || 8,
    pace: +v.pace || 12,
    draftSpeed: +v.pace || 12,
    crew: v.crew || r.crew,
    donation: v.donation || '',
    purpose: v.purpose || '',
    off: modules.filter((m) => !(v.modules || '').split('|').includes(m)),
    eventMembers: db.orgs[org].members.map((m) => m.user),
    approved: false,
  })
  r.posts = r.posts.slice(0, Math.max(1, Math.min(r.posts.length, +v.posts || 1)))
  if (v.notice)
    r.messages.push({
      body: v.notice,
      to: 'Öffentlich',
      time: clockStamp(),
      read: false,
      urgent: false,
      at: nowMs(),
    })
  db.events.push(r)
  d.published = r.id
  w.go('portal', r)
}

export function Wizard({ w }: { w: Work }) {
  const { db, save, e } = w
  const [active, setActive] = useState(() => db.drafts.find((d) => !d.published)?.id || '')
  const d = db.drafts.find((x) => x.id === active)
  const open = db.drafts.filter((x) => !x.published)
  function fresh() {
    const n: Draft = {
      id: 'E' + (db.drafts.length + 1) + '-' + (nowMs() % 100000),
      step: 0,
      updated: nowMs(),
      values: defaults(e.org),
    }
    db.drafts.push(n)
    setActive(n.id)
    save('Neuer Entwurf angelegt')
  }
  const list = (
    <div className="drafts" aria-label="Entwürfe">
      <button className="gold" onClick={fresh}>
        <FilePlus2 /> Neuer Entwurf
      </button>
      {open.map((x) => (
        <div key={x.id} className={'draft-chip' + (x.id === active ? ' on' : '')}>
          <button onClick={() => setActive(x.id)} aria-pressed={x.id === active}>
            <b>{x.values.name || 'Ohne Titel'}</b>
            <small>
              Schritt {x.step + 1}/15 · {missing(x.values).length} offen · {clockStamp(x.updated)}
            </small>
          </button>
          <button
            className="icon"
            aria-label={'Entwurf löschen: ' + (x.values.name || 'Ohne Titel')}
            onClick={() => {
              if (!confirm('Entwurf „' + (x.values.name || 'Ohne Titel') + '“ endgültig löschen?'))
                return
              db.drafts.splice(db.drafts.indexOf(x), 1)
              if (x.id === active) setActive('')
              save('Entwurf gelöscht')
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </div>
  )
  if (!d)
    return (
      <div className="creator">
        <h2>Veranstaltung erstellen</h2>
        <p className="lead">
          Der Assistent führt in 15 Schritten zur fertigen Veranstaltung. Jeder Schritt wird als Entwurf
          gespeichert und kann später fortgesetzt werden.
        </p>
        {list}
      </div>
    )
  const v = d.values,
    step = wizardSteps[d.step],
    gaps = missing(v)
  const set = (k: string, value: string) => {
    v[k] = value
    d.updated = nowMs()
    save()
  }
  const goStep = (i: number) => {
    d.step = Math.max(0, Math.min(14, i))
    save()
  }
  const input = (f: Field) => {
    const id = 'wz-' + f.key
    const value = v[f.key] || ''
    const empty = f.required && !value.trim()
    if (f.type === 'multi') {
      const chosen = value.split('|').filter(Boolean)
      return (
        <fieldset key={f.key} className="multi">
          <legend>
            {f.label}
            {f.required && <em> · Pflicht</em>}
          </legend>
          {f.options!.map((o) => (
            <label key={o}>
              <input
                type="checkbox"
                checked={chosen.includes(o)}
                onChange={() =>
                  set(
                    f.key,
                    (chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o]).join('|'),
                  )
                }
              />
              {o}
            </label>
          ))}
        </fieldset>
      )
    }
    const options =
      f.key === 'org' ? db.orgs.map((o) => [String(o.id), o.name]) : (f.options || []).map((o) => [o, o])
    return (
      <label key={f.key} htmlFor={id} className={empty ? 'is-missing' : ''}>
        <span>
          {f.label}
          {f.required && <em> · Pflicht</em>}
        </span>
        {f.type === 'area' ? (
          <textarea id={id} value={value} onChange={(x) => set(f.key, x.target.value)} />
        ) : f.type === 'select' ? (
          <select id={id} value={value} onChange={(x) => set(f.key, x.target.value)}>
            <option value="">Bitte wählen</option>
            {options.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type={f.type || 'text'}
            value={value}
            min={f.type === 'number' ? 0 : undefined}
            onChange={(x) => set(f.key, x.target.value)}
          />
        )}
        {f.hint && <small>{f.hint}</small>}
      </label>
    )
  }
  const done =
    required.length -
    gaps.filter((g) => g.step < 14 && required.some(([f]) => f.label === g.label)).length
  const region = regions.find((r) => r[0] === v.region)
  const preview = create(
    Math.max(
      0,
      regions.findIndex((r) => r[0] === v.region),
    ),
    99,
  )
  return (
    <div className="creator">
      <div className="between">
        <h2>Veranstaltung erstellen</h2>
        <small className="saved">
          <Save /> Entwurf gespeichert · {clockStamp(d.updated)}
        </small>
      </div>
      {list}
      <div className="creator-grid">
        <div className="creator-steps" role="navigation" aria-label="Schritte">
          <ol>
            {wizardSteps.map((s, i) => {
              const open = gaps.filter((g) => g.step === i).length
              return (
                <li key={s.title}>
                  <button aria-current={i === d.step ? 'step' : undefined} onClick={() => goStep(i)}>
                    <span className={'dot' + (open ? ' miss' : i < d.step ? ' done' : '')}>
                      {open ? '!' : i < d.step ? <Check /> : i + 1}
                    </span>
                    {s.title}
                    {!!open && <span className="sr-only"> · {open} Pflichtangaben fehlen</span>}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <section className="creator-form" aria-labelledby="wz-title">
          <small>Schritt {d.step + 1} von 15</small>
          <h3 id="wz-title">{step.title}</h3>
          <p>{step.text}</p>
          <progress value={d.step + 1} max={15} aria-label="Fortschritt" />
          {d.step === 7 && (
            <p className="note">
              Die Beispielroute stammt aus dem lokalen Datensatz der Region. Ohne Straßenabgleich werden
              Abschnitte als Luftlinie markiert und nie als tatsächliche Straßenführung ausgegeben.
            </p>
          )}
          {d.step === 12 && (
            <p className="note">
              Spenden werden ausschließlich extern über die begünstigte Organisation abgewickelt. Die
              Plattform zeigt nur Informationen an.
            </p>
          )}
          <div className="fields">{step.fields.map(input)}</div>
          {d.step === 14 && (
            <div className="creator-review">
              <div className="preview-card">
                <img src={'./' + (preview.photo % 4) + '.webp'} alt="" />
                <div>
                  <small>Vorschau · öffentliche Karte</small>
                  <b>{v.name || 'Ohne Titel'}</b>
                  <span>
                    {v.date || 'Datum offen'} · {v.start || '--:--'} Uhr ·{' '}
                    {region ? region[0] + ', ' + region[1] : 'Region offen'}
                  </span>
                  <span>
                    {(v.types || '').split('|').filter(Boolean).join(', ') || 'Keine Fahrzeugklassen'} ·
                    max. {v.capacity || '–'} Fahrzeuge
                  </span>
                  <span>
                    Route: {v.route === 'Später planen' || !region ? 'noch offen' : mode(preview.route)}
                  </span>
                </div>
              </div>
              {gaps.length ? (
                <div className="missing" role="status">
                  <h4>
                    <AlertTriangle /> {gaps.length} Angaben fehlen
                  </h4>
                  <ul>
                    {gaps.map((g) => (
                      <li key={g.label}>
                        <button className="text" onClick={() => goStep(g.step)}>
                          {g.label} · Schritt {g.step + 1}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="complete">
                  <Check /> Alle Pflichtangaben sind vollständig.
                </p>
              )}
            </div>
          )}
          <div className="creator-nav">
            <button disabled={!d.step} onClick={() => goStep(d.step - 1)}>
              <ChevronLeft /> Zurück
            </button>
            {d.step < 14 ? (
              <button className="gold" onClick={() => goStep(d.step + 1)}>
                Weiter <ChevronRight />
              </button>
            ) : (
              <button
                className="gold"
                disabled={!!gaps.length}
                onClick={() => {
                  if (!confirm('Veranstaltung „' + v.name + '“ jetzt veröffentlichen?')) return
                  publishDraft(w, d)
                }}
              >
                <Send /> Veröffentlichen
              </button>
            )}
          </div>
        </section>
        <div className="creator-side" role="complementary" aria-label="Status des Entwurfs">
          <h4>
            <Eye /> Stand
          </h4>
          <p>
            {done} von {required.length} Pflichtangaben
          </p>
          <progress value={done} max={required.length} aria-label="Pflichtangaben" />
          {gaps.slice(0, 6).map((g) => (
            <button key={g.label} className="text miss" onClick={() => goStep(g.step)}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
