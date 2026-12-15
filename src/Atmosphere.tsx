// Atmosphäre-System (0.6.2): rein dekorative Ebenen für die öffentliche Markenwelt.
// Alles aria-hidden, pointer-events: none, nur transform/opacity-Animationen.
// Welche Ebene läuft, entscheidet CSS an html[data-fx] und html[data-season] (christmas.css).
import { useEffect, useState } from 'react'
import { whenVisible } from './effects'

/** Lichterkette als Bogen: Glühbirnen in Gold und Rubin, ruhiges Funkeln, kein Blinken. */
export function LightChain({ bulbs = 22, className = '' }: { bulbs?: number; className?: string }) {
  const pts = Array.from({ length: bulbs }, (_, i) => {
    const t = (i + 0.5) / bulbs
    // Zwei Durchhänge über die Breite
    const y = 6 + 14 * Math.abs(Math.sin(t * Math.PI * 2))
    return [t * 1000, y] as const
  })
  return (
    <svg
      className={'light-chain xmas deco ' + className}
      viewBox="0 0 1000 32"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 6Q250 40 500 6T1000 6" fill="none" stroke="#a9813666" strokeWidth="1.2" />
      {pts.map(([x, y], i) => (
        // Glühbirne mit weichem Hof (zweiter Kreis statt Filter: günstiger zu zeichnen)
        <g
          key={i}
          className={i % 3 === 1 ? 'bulb ruby' : 'bulb'}
          style={{ animationDelay: ((i * 0.37) % 3).toFixed(2) + 's' }}
        >
          <circle cx={x} cy={y + 2} r={7} className="halo" />
          <circle cx={x} cy={y + 2} r={2.6} />
        </g>
      ))}
    </svg>
  )
}

/** Hero-Atmosphäre: Lichtschleier, Bokeh, Rubinpunkte, feiner Schnee, nasse Straße. */
export function HeroAtmosphere() {
  // Erst nach dem ersten Zeichnen im Leerlauf einblenden: belastet den Start nicht.
  const [on, setOn] = useState(false)
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setOn(true), { timeout: 2500 })
      return () => w.cancelIdleCallback?.(id)
    }
    const t = setTimeout(() => setOn(true), 1200)
    return () => clearTimeout(t)
  }, [])
  if (!on) return null
  return (
    <div className="atmo deco" aria-hidden="true" ref={whenVisible}>
      <div className="atmo-haze" />
      <div className="atmo-bokeh deco-motion">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} className={i % 4 === 3 ? 'xmas ruby' : undefined} />
        ))}
      </div>
      <div className="atmo-snow fx-cinematic xmas deco-motion" />
      <div className="atmo-road" />
      <LightChain className="atmo-chain" />
    </div>
  )
}

/** Schmaler Trenner mit Lichterkette zwischen Abschnitten der öffentlichen Seiten. */
export function ChainDivider() {
  return (
    <div className="chain-divider" aria-hidden="true">
      <LightChain bulbs={14} />
    </div>
  )
}
