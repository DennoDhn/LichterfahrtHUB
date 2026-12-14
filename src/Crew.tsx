// Schichtplan: Zeitleiste je Posten, Überschneidungen und unbesetzte Posten.
import { AlertTriangle, CalendarClock, CheckCircle2 } from 'lucide-react'
import { timeline } from './model'
import { profiles } from './organization'
import { overlaps, unstaffed } from './ops'
import type { Work } from './work'

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}
export function ShiftPlan({ w }: { w: Work }) {
  const { e, save } = w
  const line = timeline(e.route, e.pace)
  const clash = overlaps(e)
  const empty = unstaffed(e).map(([, i]) => i)
  const conflict = new Set(clash.flat())
  const all = e.posts.flatMap((p) => [toMin(p.report || p.start), toMin(p.end)])
  const from = Math.floor((Math.min(toMin(e.start) - 60, ...all) - 15) / 60) * 60
  const to = Math.ceil((Math.max(toMin(e.start) + 180, ...all) + 15) / 60) * 60
  const pct = (m: number) => ((m - from) / (to - from)) * 100
  const hours = Array.from({ length: (to - from) / 60 + 1 }, (_, i) => from + i * 60)
  const hhmm = (m: number) =>
    String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
  return (
    <section className="shiftplan" aria-labelledby="shift-title">
      <div className="between">
        <h3 id="shift-title">
          <CalendarClock /> Schichtplan
        </h3>
        <div className="needs-sum">
          <span className={clash.length ? 'lv-warn' : 'lv-ok'}>{clash.length} Überschneidungen</span>
          <span className={empty.length ? 'lv-bad' : 'lv-ok'}>{empty.length} unbesetzt</span>
        </div>
      </div>
      <div className="shift-scale" aria-hidden="true">
        {hours.map((h) => (
          <span key={h} style={{ left: pct(h) + '%' }}>
            {hhmm(h)}
          </span>
        ))}
        <i className="start-mark" style={{ left: pct(toMin(e.start)) + '%' }}>
          Start
        </i>
      </div>
      <ol className="shift-rows">
        {e.posts.map((p, i) => {
          const s = toMin(p.start),
            end = toMin(p.end),
            rep = toMin(p.report || p.start)
          const bad = empty.includes(i),
            warn = conflict.has(i)
          return (
            <li key={i} className={bad ? 'lv-bad' : warn ? 'lv-warn' : 'lv-ok'}>
              <div className="shift-who">
                <b>
                  P{i + 1} · {line[p.point]?.name}
                </b>
                <label>
                  <span className="sr-only">Besetzung Posten {i + 1}</span>
                  <select
                    value={p.available ? p.user : -1}
                    onChange={(x) => {
                      const v = +x.target.value
                      if (v < 0) p.available = false
                      else {
                        p.user = v
                        p.available = true
                        if (p.state === 'Ort prüfen') p.state = 'Eingeteilt'
                      }
                      save('Besetzung P' + (i + 1) + ' geändert')
                    }}
                  >
                    <option value={-1}>Unbesetzt</option>
                    {profiles.map((n, j) => (
                      <option key={j} value={j}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="shift-track">
                <span className="rep" style={{ left: pct(rep) + '%', width: pct(s) - pct(rep) + '%' }} />
                <span
                  className="bar"
                  style={{ left: pct(s) + '%', width: Math.max(1, pct(end) - pct(s)) + '%' }}
                  title={hhmm(s) + '–' + hhmm(end)}
                >
                  {p.start}–{p.end}
                </span>
              </div>
              <div className="shift-time">
                <label>
                  <span className="sr-only">Beginn Posten {i + 1}</span>
                  <input
                    type="time"
                    value={p.start}
                    onChange={(x) => {
                      p.start = x.target.value
                      save()
                    }}
                  />
                </label>
                <label>
                  <span className="sr-only">Ende Posten {i + 1}</span>
                  <input
                    type="time"
                    value={p.end}
                    onChange={(x) => {
                      p.end = x.target.value
                      save()
                    }}
                  />
                </label>
              </div>
              <small className="shift-flag">
                {bad ? (
                  <>
                    <AlertTriangle /> Unbesetzt
                  </>
                ) : warn ? (
                  <>
                    <AlertTriangle /> Überschneidung mit{' '}
                    {clash
                      .filter((c) => c.includes(i))
                      .map((c) => 'P' + ((c[0] === i ? c[1] : c[0]) + 1))
                      .join(', ')}
                  </>
                ) : (
                  <>
                    <CheckCircle2 /> Besetzt · Meldung {p.report}
                  </>
                )}
              </small>
            </li>
          )
        })}
      </ol>
      <small>
        Heller Balken: Meldezeit bis Schichtbeginn. Personen sind fiktive Demo-Profile. Keine Weitergabe
        an externe Dienste.
      </small>
    </section>
  )
}
