import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Ride } from './model'
export default function Calendar({ events, go }: { events: Ride[]; go: (r: Ride) => void }) {
  const [month, setMonth] = useState(
    new Date((events[0]?.date || '2026-12-01').slice(0, 7) + '-01T12:00'),
  )
  const year = month.getFullYear(),
    m = month.getMonth()
  const days = new Date(year, m + 1, 0).getDate(),
    offset = (month.getDay() + 6) % 7
  return (
    <div className="box">
      <div className="between">
        <button aria-label="Vormonat" onClick={() => setMonth(new Date(year, m - 1, 1))}>
          <ChevronLeft />
        </button>
        <h3>{month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h3>
        <button aria-label="Folgemonat" onClick={() => setMonth(new Date(year, m + 1, 1))}>
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((s) => (
          <small key={s}>{s}</small>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const items = events.filter(
            (r) =>
              r.date ===
              [year, String(m + 1).padStart(2, '0'), String(i + 1).padStart(2, '0')].join('-'),
          )
          return (
            <section key={i} style={{ gridColumn: i ? undefined : offset + 1 }}>
              {i + 1}
              {items.map((r) => (
                <button key={r.id} onClick={() => go(r)} title={r.name} aria-label={r.name}>
                  <span>{r.city}</span>
                  <b aria-hidden="true">•</b>
                </button>
              ))}
            </section>
          )
        })}
      </div>
      <div className="agenda">
        {events
          .filter((r) => r.date.startsWith(year + '-' + String(m + 1).padStart(2, '0')))
          .map((r) => (
            <button key={r.id} className="line" onClick={() => go(r)}>
              {r.date.slice(-2)}. {r.city}
              <small>{r.start} Uhr</small>
            </button>
          ))}
      </div>
    </div>
  )
}
