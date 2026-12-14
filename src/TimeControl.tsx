import { Clock3, RotateCcw, FastForward } from 'lucide-react'
import { ANCHOR, clockStamp, nowMs, type Clock } from './clock'

/** Steuerung der Demo-Zeit: fester Vorführzeitpunkt, verstellbar, nie mit der Systemzeit gemischt. */
export function TimeControl({ clock, save }: { clock: Clock; save: (m?: string) => void }) {
  const shift = (min: number) => {
    clock.mode = 'demo'
    clock.at += min * 60000
    save('Demo-Zeit: ' + clockStamp(clock.at))
  }
  return (
    <div className="time-control" aria-labelledby="time-title">
      <h3 id="time-title">
        <Clock3 /> Demo-Zeit
      </h3>
      <p className="time-now" aria-live="polite">
        <b>{clockStamp(nowMs())}</b>
        <small>{clock.mode === 'demo' ? 'Simulierte Vorführzeit' : 'Systemzeit dieses Geräts'}</small>
      </p>
      <div className="seg" role="group" aria-label="Zeitquelle">
        <button
          aria-pressed={clock.mode === 'demo'}
          onClick={() => {
            clock.mode = 'demo'
            save('Simulierte Vorführzeit aktiv')
          }}
        >
          Vorführzeit
        </button>
        <button
          aria-pressed={clock.mode === 'system'}
          onClick={() => {
            clock.mode = 'system'
            save('Systemzeit aktiv – Countdowns nutzen die Gerätezeit')
          }}
        >
          Systemzeit
        </button>
      </div>
      <div className="row">
        {[
          [15, '+15 Min.'],
          [60, '+1 Std.'],
          [1440, '+1 Tag'],
        ].map(([m, l]) => (
          <button key={l} onClick={() => shift(+m)}>
            <FastForward /> {l}
          </button>
        ))}
        <button
          onClick={() => {
            clock.mode = 'demo'
            clock.at = ANCHOR
            save('Vorführzeit auf 14.12.2026, 17:10 Uhr gesetzt')
          }}
        >
          <RotateCcw /> Ankerzeit
        </button>
      </div>
      <small>
        Countdowns, Fristen und Zeitstempel nutzen diese Uhr. Sie startet bei jedem Zurücksetzen am
        14.12.2026 um 17:10 Uhr und läuft danach in Echtzeit weiter. So bleibt die Vorführung auch in
        Monaten reproduzierbar.
      </small>
    </div>
  )
}
