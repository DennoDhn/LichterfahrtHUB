import { AlertOctagon, AlertTriangle, Info, CheckCircle2, ChevronRight } from 'lucide-react'
import { attention } from './ops'
import type { Work } from './work'

const icons = { bad: AlertOctagon, warn: AlertTriangle, info: Info, ok: CheckCircle2 }
const labels = { bad: 'Dringend', warn: 'Bald erledigen', info: 'Hinweis', ok: 'Erledigt' }

/** Organizer Command Center: alle offenen Punkte einer Veranstaltung, nach Dringlichkeit. */
export function NeedsPanel({ w }: { w: Work }) {
  const needs = attention(w.db, w.e)
  const count = (l: string) => needs.filter((n) => n.level === l).length
  return (
    <section className="needs" aria-labelledby="needs-title">
      <div className="needs-head">
        <h3 id="needs-title">Handlungsbedarf</h3>
        <div className="needs-sum" aria-label="Zusammenfassung">
          <span className="lv-bad">{count('bad')} dringend</span>
          <span className="lv-warn">{count('warn')} bald</span>
          <span className="lv-info">{count('info')} Hinweise</span>
        </div>
      </div>
      {needs.length ? (
        <ul>
          {needs.map((n) => {
            const Icon = icons[n.level]
            return (
              <li key={n.id} className={'need lv-' + n.level}>
                <Icon aria-hidden="true" />
                <div>
                  <small>
                    {labels[n.level]} · {n.area}
                  </small>
                  <b>{n.title}</b>
                  <span>{n.detail}</span>
                </div>
                <button
                  onClick={() => (n.page === 'control' ? w.go('control') : w.go(n.page))}
                  aria-label={n.action + ': ' + n.title}
                >
                  {n.action} <ChevronRight />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="need lv-ok">
          <CheckCircle2 /> Alles vorbereitet. Es gibt aktuell keinen offenen Handlungsbedarf.
        </p>
      )}
    </section>
  )
}
