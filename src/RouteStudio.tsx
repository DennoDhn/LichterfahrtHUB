// Tourenplanung: Werkzeugleiste, Karte im Bearbeitungsmodus, Wegpunktliste und Punkteditor.
// Aus main.tsx ausgelagert und nachgeladen; Verhalten unverändert.
import { ask } from './Signature'
import { lazy, type ReactNode } from 'react'
import { Route } from 'lucide-react'
import { Tours, activate } from './Tours'
import { mode, pathOf } from './geometry'
import { road, timeline, sections } from './model'
import type { Work } from './work'
const Atlas = lazy(() => import('./Map'))

function download(name: string, data: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data]))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
const button = (title: ReactNode, action: () => void, cls = '', disabled = false) => (
  <button className={cls} disabled={disabled} onClick={action}>
    {title}
  </button>
)
const select = (label: string, value: string, list: string[], fn: (v: string) => void) => (
  <select aria-label={label} value={value} onChange={(x) => fn(x.target.value)}>
    {list.map((v) => (
      <option key={v}>{v}</option>
    ))}
  </select>
)

export function RouteStudio({
  w,
  focus,
  H,
  msg,
}: {
  w: Work
  focus: number
  H: (i: number) => void
  msg: (text: string) => void
}) {
  const { e, save } = w
  const time = (min: number) => new Date('2026-01-01T' + e.start + ':00Z').getTime() + min * 60000
  const hm = (min: number) => new Date(time(Math.round(min))).toISOString().slice(11, 16)
  const draft = timeline(e.draft, e.draftSpeed)
  function publish() {
    if (draft.at(-1)!.km < 0.01 || draft.some((a) => !a.name.trim())) {
      msg('Strecke und Punktnamen prüfen')
      return
    }
    save(activate(e, e.draft, 'Arbeitsroute'))
  }
  const sel = focus >= 0 && focus < draft.length ? focus : 0
  const pt = draft[sel],
    ptRaw = e.draft[sel]
  const legs = sections(e.draft)
  return (
    <>
      <h2>
        <Route /> Tourenplanung
      </h2>
      <div className="route-toolbar" role="toolbar" aria-label="Routenwerkzeuge">
        <span className={'route-state ' + (mode(draft) === 'Straßenverlauf' ? 'lv-ok' : 'lv-warn')}>
          {mode(draft)}
        </span>
        <span className="route-sum">
          {draft.at(-1)!.km.toFixed(2).replace('.', ',')} km · {Math.ceil(draft.at(-1)!.min)} min ·{' '}
          {draft.length} Punkte · {e.draftSpeed} km/h
        </span>
        <span className="route-tools">
          {button('Route veröffentlichen', publish, 'gold')}
          {button('Entwurf zurücksetzen', async () => {
            if (
              await ask({
                title: 'Letzten veröffentlichten Stand laden?',
                text: 'Alle Änderungen am Routenentwurf seit der letzten Veröffentlichung gehen verloren.',
                confirm: 'Entwurf zurücksetzen',
                tone: 'danger',
                icon: 'reset',
              })
            ) {
              e.draftSpeed = e.pace
              e.draft = structuredClone(e.route)
              H(-1)
              save('Entwurf zurückgesetzt')
            }
          })}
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
                pathOf(draft)
                  .map((a) => '<trkpt lat="' + a.lat + '" lon="' + a.lng + '"/>')
                  .join('') +
                '</trkseg></trk></gpx>',
            ),
          )}
          {button('GeoJSON', () =>
            download(
              'route.geojson',
              JSON.stringify({
                type: 'LineString',
                coordinates: pathOf(draft).map((a) => [a.lng, a.lat]),
              }),
            ),
          )}
        </span>
      </div>
      <Tours w={w} />
      <div className="route-studio">
        <div className="route-map">
          <Atlas ride={e} staff edit change={() => save()} focus={focus} />
          <p className="route-hint">
            Karte antippen fügt vor dem Ziel einen Punkt hinzu, Marker ziehen verschiebt ihn.
            Gestrichelte Abschnitte sind Luftlinien oder Importe: ungeprüft und keine tatsächliche
            Straßenführung. Der Entwurf wird lokal gespeichert und ist erst nach „Route veröffentlichen“
            aktiv.
          </p>
        </div>
        <div className="route-side">
          <ol className="route-points" aria-label="Wegpunkte">
            {draft.map((a, i) => (
              <li key={i}>
                <button aria-current={i === sel ? 'true' : undefined} onClick={() => H(i)}>
                  <span className="n">{i === 0 ? 'S' : i === draft.length - 1 ? 'Z' : i + 1}</span>
                  <span>
                    <b>{a.name || 'Ohne Namen'}</b>
                    <small>
                      {hm(a.min)} · {a.km.toFixed(2).replace('.', ',')} km · {a.kind}
                      {a.stop ? ' · Halt ' + a.stop + ' min' : ''}
                    </small>
                  </span>
                </button>
                {i < legs.length && (
                  <span className={'leg leg-' + legs[i].kind}>
                    {legs[i].kind === 'Straße' ? 'Straße' : legs[i].kind + ' · ungeprüft'}
                  </span>
                )}
              </li>
            ))}
          </ol>
          {pt && (
            <div className="point-editor" role="group" aria-label={'Punkt ' + (sel + 1) + ' bearbeiten'}>
              <h3>
                Punkt {sel + 1} · {hm(pt.min)}
              </h3>
              <label>
                Name
                <input
                  aria-label="Punktname"
                  value={pt.name}
                  onChange={(x) => {
                    ptRaw.name = x.target.value
                    save()
                  }}
                />
              </label>
              <div className="row">
                {select('Punktart', pt.kind, road, (v) => {
                  ptRaw.kind = v
                  save()
                })}
                <label>
                  Halt (min)
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={pt.stop}
                    onChange={(x) => {
                      ptRaw.stop = Math.min(120, Math.max(0, +x.target.value))
                      save()
                    }}
                  />
                </label>
              </div>
              <input
                placeholder="Fahrzeugbeschränkung"
                aria-label="Fahrzeugbeschränkung"
                value={pt.restriction || ''}
                onChange={(x) => {
                  ptRaw.restriction = x.target.value
                  save()
                }}
              />
              <small>
                {pt.lat.toFixed(5)}, {pt.lng.toFixed(5)} · Koordinaten aus dem Entwurf
              </small>
              <div className="row">
                {button(
                  'Nach vorn',
                  () => {
                    e.draft.splice(sel - 1, 0, ...e.draft.splice(sel, 1))
                    H(sel - 1)
                    save()
                  },
                  '',
                  !sel,
                )}
                {button(
                  'Nach hinten',
                  () => {
                    e.draft.splice(sel + 1, 0, ...e.draft.splice(sel, 1))
                    H(sel + 1)
                    save()
                  },
                  '',
                  sel === draft.length - 1,
                )}
                {button(
                  'Entfernen',
                  async () => {
                    if (
                      !(await ask({
                        title: 'Punkt „' + pt.name + '“ entfernen?',
                        text: 'Der Punkt wird nur aus dem Entwurf entfernt. Die veröffentlichte Route bleibt unverändert.',
                        confirm: 'Punkt entfernen',
                        tone: 'danger',
                        icon: 'route',
                      }))
                    )
                      return
                    e.draft.splice(sel, 1)
                    H(-1)
                    save()
                  },
                  '',
                  draft.length <= 2,
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
