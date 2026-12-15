// Event Creation Studio: sieben Schritte, Entwürfe, Pflichtfeldprüfung, Vorschau, Veröffentlichung.
import { ask } from './Signature'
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
import { create, regions, mode, type Draft } from './model'
import { wizardSteps, missing, defaults, required, publishDraft, lastStep, type Field } from './drafts'
import { clockStamp, nowMs } from './clock'
import type { Work } from './work'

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
              Schritt {x.step + 1}/{lastStep + 1} · {missing(x.values).length} offen ·{' '}
              {clockStamp(x.updated)}
            </small>
          </button>
          <button
            className="icon"
            aria-label={'Entwurf löschen: ' + (x.values.name || 'Ohne Titel')}
            onClick={async () => {
              if (
                !(await ask({
                  title: 'Entwurf „' + (x.values.name || 'Ohne Titel') + '“ löschen?',
                  text: 'Der Entwurf wird endgültig gelöscht. Das lässt sich nicht rückgängig machen.',
                  confirm: 'Endgültig löschen',
                  tone: 'danger',
                }))
              )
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
          Der Assistent führt in sieben Schritten zur fertigen Veranstaltung. Jeder Schritt wird als
          Entwurf gespeichert und kann später fortgesetzt werden.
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
    d.step = Math.max(0, Math.min(lastStep, i))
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
      <div key={f.key} className={'field' + (empty ? ' is-missing' : '')}>
        <label htmlFor={id}>
          {f.label}
          {f.required && <em> · Pflicht</em>}
        </label>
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
      </div>
    )
  }
  const done =
    required.length -
    gaps.filter((g) => g.step < lastStep && required.some(([f]) => f.label === g.label)).length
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
          <small>
            Schritt {d.step + 1} von {lastStep + 1}
          </small>
          <h3 id="wz-title">{step.title}</h3>
          <p>{step.text}</p>
          <progress value={d.step + 1} max={lastStep + 1} aria-label="Fortschritt" />
          {d.step === 3 && (
            <p className="note">
              Die Beispielroute stammt aus dem lokalen Datensatz der Region. Ohne Straßenabgleich werden
              Abschnitte als Luftlinie markiert und nie als tatsächliche Straßenführung ausgegeben.
            </p>
          )}
          {d.step === 5 && (
            <p className="note">
              Spenden werden ausschließlich extern über die begünstigte Organisation abgewickelt. Die
              Plattform zeigt nur Informationen an.
            </p>
          )}
          <div className="fields">{step.fields.map(input)}</div>
          {d.step === lastStep && (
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
            {d.step < lastStep ? (
              <button className="gold" onClick={() => goStep(d.step + 1)}>
                Weiter <ChevronRight />
              </button>
            ) : (
              <button
                className="gold"
                disabled={!!gaps.length}
                onClick={async () => {
                  if (
                    !(await ask({
                      title: '„' + v.name + '“ veröffentlichen?',
                      text: 'Die Veranstaltung erscheint danach in Suche, Karte und Kalender dieser Demo. Keine behördliche Genehmigung, nur der lokale Datenbestand.',
                      confirm: 'Jetzt veröffentlichen',
                      icon: 'publish',
                    }))
                  )
                    return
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
