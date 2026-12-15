// Seitenansichten der Fahrzeugklassen für den Konvoi-Designer.
// Eigene Zeichnungen für LichterfahrtHUB. Fahrtrichtung links.
// Koordinaten in Dezimetern; Breite und Höhe entsprechen typischen Maßen der Klasse,
// damit die Darstellung bei gleichem Maßstab nur leicht gestreckt wird.

type Shape = {
  /** Zeichenbreite in Dezimetern. */
  w: number
  /** Typische Höhe in Metern, nur für die Darstellung. */
  h: number
  body: string
  glass?: string
  wheels: [number, number, number][]
  /** Lichterkette als Linienzug entlang der Kontur. */
  lights: [number, number, number, number][]
}

const shapes: Record<string, Shape> = {
  Traktor: {
    w: 50,
    h: 3,
    body: 'M2 19V13q0-1 1-1h19l2-10h20l2 10 2 1v6z M17 12V5h2v7',
    glass: 'M26 4h16l1.5 7H25z',
    wheels: [
      [9, 24.5, 5],
      [36, 21.5, 8.5],
    ],
    lights: [
      [24, 1.2, 44, 1.2],
      [3, 11.2, 21, 11.2],
    ],
  },
  Lkw: {
    w: 100,
    h: 3.5,
    body: 'M2 28V12q0-6 6-6h16v22z M26 2h72v26H26z',
    glass: 'M4 10h12v7H3z',
    wheels: [
      [14, 30, 5],
      [72, 30, 5],
      [84, 30, 5],
    ],
    lights: [
      [27, 1.2, 97, 1.2],
      [8, 5.2, 23, 5.2],
    ],
  },
  Pkw: {
    w: 45,
    h: 1.5,
    body: 'M1 12V10q0-2.5 4-3l7-1 5-5h15l6 5 5 1q1 .5 1 3v2z',
    glass: 'M14 6l4-4h6v4z M26 2h5l5 4H26z',
    wheels: [
      [10, 12, 3],
      [35, 12, 3],
    ],
    lights: [[17, 0.6, 32, 0.6]],
  },
  Oldtimer: {
    w: 46,
    h: 1.6,
    body: 'M1 13q0-4 5-4l5-1 5-7h12l5 7 6 1q5 1 5 4z',
    glass: 'M17 7l3-5h3v5z M25 2h2l4 5h-6z',
    wheels: [
      [10, 13, 3.2],
      [36, 13, 3.2],
    ],
    lights: [[16, 0.4, 28, 0.4]],
  },
  Transporter: {
    w: 60,
    h: 2.5,
    body: 'M2 22V12l8-8q2-2 5-2h43v20z',
    glass: 'M6 11l6-6h5v6z',
    wheels: [
      [12, 22, 4],
      [48, 22, 4],
    ],
    lights: [[14, 1, 57, 1]],
  },
  Nutzfahrzeug: {
    w: 60,
    h: 2.8,
    body: 'M2 24V14l6-10h14v20z M24 10h34v14H24z',
    glass: 'M5 13l4-7h8v7z',
    wheels: [
      [11, 25, 4],
      [44, 25, 4],
    ],
    lights: [
      [25, 9, 57, 9],
      [9, 3, 21, 3],
    ],
  },
  Quad: {
    w: 20,
    h: 1.2,
    body: 'M2 8l3-3h5l2-3h4l2 3h2v3z',
    wheels: [
      [5, 9.5, 2.5],
      [15, 9.5, 2.5],
    ],
    lights: [[6, 4, 14, 4]],
  },
}
const trailer: Shape = {
  w: 50,
  h: 2.5,
  body: 'M0 18h5 M5 2h45v18H5z',
  wheels: [
    [30, 21, 4],
    [39, 21, 4],
  ],
  lights: [[6, 1, 49, 1]],
}
const fallback = shapes.Transporter

function Draw({ s, w, scale }: { s: Shape; w: number; scale: number }) {
  const vbH = Math.max(s.h * 10, ...s.wheels.map(([, y, r]) => y + r)) + 0.5
  const dots: [number, number][] = []
  for (const [x1, y1, x2, y2] of s.lights)
    for (let x = x1; x <= x2; x += 2.6) dots.push([x, y1 + ((y2 - y1) * (x - x1)) / (x2 - x1 || 1)])
  return (
    <svg
      viewBox={`0 0 ${s.w} ${vbH}`}
      width={w}
      height={Math.max(14, (vbH / 10) * scale)}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="profile"
    >
      <path className="pf-body" d={s.body} vectorEffect="non-scaling-stroke" />
      {s.glass && <path className="pf-glass" d={s.glass} />}
      {s.wheels.map(([x, y, r]) => (
        <ellipse
          key={x}
          className="pf-wheel"
          cx={x}
          cy={y}
          rx={r}
          ry={r}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <g className="pf-lights">
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r=".75" />
        ))}
      </g>
    </svg>
  )
}

/** Maßstäbliche Seitenansicht: Breite = Planlänge × Maßstab, Höhe = typische Klassenhöhe. */
export function VehicleProfile({
  type = '',
  length,
  withTrailer,
  scale,
}: {
  type?: string
  length: number
  withTrailer: boolean
  scale: number
}) {
  const s = shapes[type] || fallback
  return (
    <span className="profile-set">
      <Draw s={s} w={length * scale} scale={scale} />
      {withTrailer && <Draw s={trailer} w={5 * scale} scale={scale} />}
    </span>
  )
}
