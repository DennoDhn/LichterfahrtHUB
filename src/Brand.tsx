// Signature brand elements: custom vehicle iconography and the Germany silhouette.
// All drawings are original SVG work for LichterfahrtHUB. The country outline is
// derived from Natural Earth 1:50m (public domain).
import type { SVGProps } from 'react'
import outline from './germany.json'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const frame = ({ size = 24, ...rest }: IconProps) => ({
  width: size,
  height: size,
  viewBox: '0 0 32 32',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...rest,
})

/** Small light points along a vehicle body. Rendered in the accent colour. */
const Lights = ({ d }: { d: [number, number][] }) => (
  <g fill="currentColor" stroke="none" opacity=".9">
    {d.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r=".9" />
    ))}
  </g>
)

export const TractorGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <circle cx="10" cy="22" r="6" />
    <circle cx="10" cy="22" r="2" />
    <circle cx="25" cy="24" r="4" />
    <path d="M6 15V7h9l2 8h9.5a1.5 1.5 0 0 1 1.5 1.5V21M16 22h5M9 7V4" />
    <Lights
      d={[
        [6, 5],
        [12, 5],
        [18, 13],
        [22, 13],
        [26, 13],
      ]}
    />
  </svg>
)
export const TruckGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M3 22V8h16v14M19 12h5l4 5v5h-2M3 22h2M13 22h7" />
    <circle cx="9" cy="23" r="2.6" />
    <circle cx="23" cy="23" r="2.6" />
    <Lights
      d={[
        [5, 6],
        [9, 6],
        [13, 6],
        [17, 6],
        [24, 10],
      ]}
    />
  </svg>
)
export const CarGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M3 21v-4l3-1 4-5h10l5 5 4 1v4h-2M8 21h12M6 16h21" />
    <circle cx="8.5" cy="21.5" r="2.6" />
    <circle cx="23" cy="21.5" r="2.6" />
    <Lights
      d={[
        [11, 9],
        [15, 9],
        [19, 9],
      ]}
    />
  </svg>
)
export const ClassicGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M2 20c0-3 2-4 5-4l3-5h9l3 5c4 0 7 1 8 4M2 20h2M13 20h7M28 20h2M10 11v5M19 11v5" />
    <circle cx="8" cy="21" r="3" />
    <circle cx="24" cy="21" r="3" />
    <Lights
      d={[
        [12, 8.5],
        [15, 8.5],
        [18, 8.5],
        [30, 17],
      ]}
    />
  </svg>
)
export const VanGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M3 22V9a2 2 0 0 1 2-2h15l5 6 4 2v7h-2M3 22h2M13 22h7M20 7v8h8" />
    <circle cx="9" cy="23" r="2.6" />
    <circle cx="23.5" cy="23" r="2.6" />
    <Lights
      d={[
        [6, 5],
        [10, 5],
        [14, 5],
        [18, 5],
      ]}
    />
  </svg>
)
export const UtilityGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M3 21v-6h6l2-6h7v6h8l3 3v3h-2M9 21h7M24 21h1" />
    <circle cx="6.5" cy="21.5" r="3.2" />
    <circle cx="20" cy="21.5" r="3.2" />
    <path d="M18 9h4" />
    <Lights
      d={[
        [12, 7],
        [16, 7],
        [26, 13],
      ]}
    />
  </svg>
)
export const QuadGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M5 19l3-5h8l3-3h4l3 3 2 5M12 14l-1-4h4M16 19h-4" />
    <circle cx="8" cy="21" r="3.5" />
    <circle cx="24" cy="21" r="3.5" />
    <Lights
      d={[
        [10, 8],
        [14, 8],
      ]}
    />
  </svg>
)
export const StarGlyph = (p: IconProps) => (
  <svg {...frame(p)}>
    <path d="M16 3l2.6 8.2H27l-6.8 5 2.6 8.2L16 19.4l-6.8 5 2.6-8.2-6.8-5h8.4z" />
  </svg>
)

const glyphs: Record<string, (p: IconProps) => React.JSX.Element> = {
  Traktor: TractorGlyph,
  Lkw: TruckGlyph,
  Pkw: CarGlyph,
  Oldtimer: ClassicGlyph,
  Transporter: VanGlyph,
  Nutzfahrzeug: UtilityGlyph,
  Quad: QuadGlyph,
}
/** Vehicle icon by vehicle class, with a festive star as fallback. */
export function VehicleIcon({ type = '', ...p }: IconProps & { type?: string }) {
  const G = glyphs[type] || StarGlyph
  return <G {...p} />
}

/** Projects lat/lng into the 0..1000 × 0..1200 viewBox of the Germany silhouette. */
export const project = (lat: number, lng: number) => {
  const x = ((lng - 5.7) / (15.2 - 5.7)) * 1000
  const y = ((55.15 - lat) / (55.15 - 47.2)) * 1200
  return [Math.round(x), Math.round(y)] as const
}
const silhouette = (outline as number[][][])
  .map((ring) => 'M' + ring.map(([lat, lng]) => project(lat, lng).join(',')).join('L') + 'Z')
  .join('')

export type MapDot = { id: number; lat: number; lng: number; live: boolean; label: string }

/** Lightweight, offline Germany map with light points for every published event. */
export function GermanyMap({
  dots,
  active,
  onPick,
  onHover,
}: {
  dots: MapDot[]
  active?: number
  onPick: (id: number) => void
  onHover?: (id: number) => void
}) {
  return (
    <svg
      className="de-map"
      viewBox="-40 -20 1080 1240"
      role="group"
      aria-label="Deutschlandkarte mit Lichterfahrten"
    >
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#f5c45a" stopOpacity=".55" />
          <stop offset="1" stopColor="#f5c45a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2c40" />
          <stop offset="1" stopColor="#101b2b" />
        </linearGradient>
      </defs>
      <path d={silhouette} className="de-land" />
      {dots.map((d) => {
        const [x, y] = project(d.lat, d.lng)
        return (
          <g
            key={d.id}
            className={'de-dot' + (d.live ? ' live' : '') + (active === d.id ? ' on' : '')}
            transform={`translate(${x} ${y})`}
            tabIndex={0}
            role="button"
            aria-label={d.label}
            onClick={() => onPick(d.id)}
            onMouseEnter={() => onHover?.(d.id)}
            onFocus={() => onHover?.(d.id)}
            onKeyDown={(k) => {
              if (k.key === 'Enter' || k.key === ' ') {
                k.preventDefault()
                onPick(d.id)
              }
            }}
          >
            <circle r="58" fill="url(#glow)" />
            <circle r="13" className="de-core" />
            {d.live && <circle r="22" className="de-ring" />}
          </g>
        )
      })}
    </svg>
  )
}
