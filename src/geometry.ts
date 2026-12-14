import roads from './roads.json'
export type Coord = { lat: number; lng: number }
export type Point = Coord & {
  name: string
  stop: number
  kind: string
  restriction?: string
  via?: Coord[]
  from?: string
  imported?: boolean
}
export function distance(a: Coord, b: Coord) {
  return (
    111.195 * Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos(((a.lat + b.lat) * Math.PI) / 360))
  )
}
const key = (a: Coord, b: Coord) => [a.lat, a.lng, b.lat, b.lng].join('/')
function measure(coords: Coord[]) {
  let km = 0
  return coords.map((v, i) => {
    if (i) km += distance(coords[i - 1], v)
    return { ...v, km }
  })
}
const legs = new Map<string, ReturnType<typeof measure>>()
export const presets = roads.map(({ names, legs: parts }) => {
  const points = parts.map((part) => {
    const path = measure(part.map(([lng, lat]) => ({ lng, lat })))
    legs.set(key(path[0], path.at(-1)!), path)
    return path[0]
  })
  const [lng, lat] = parts.at(-1)!.at(-1)!
  return [...points, { lng, lat }].map(({ lat, lng }, i) => ({ lat, lng, name: names[i] }))
})
function segment(a: Coord, b: Point) {
  if (b.via && b.from === key(a, b)) return measure([a, ...b.via, b])
  return legs.get(key(a, b)) || measure([a, b])
}
export function pathOf(route: Point[]) {
  return route.slice(1).flatMap((b, i) => segment(route[i], b))
}
export function mode(route: Point[]) {
  if (route.some((p) => p.imported)) return 'Import · ungeprüft'
  const n = route
    .slice(1)
    .filter((b, i) => legs.has(key(route[i], b)) || (b.via && b.from === key(route[i], b))).length
  return n === 0 ? 'Luftlinie' : n === route.length - 1 ? 'Straßenverlauf' : 'Straße + Luftlinie'
}
export function timeline(route: Point[], speed = 12) {
  let km = 0,
    min = 0
  return route.map((p, i) => {
    if (i) {
      const d = segment(route[i - 1], p).at(-1)!.km
      km += d
      min += (d * 60) / speed + route[i - 1].stop
    }
    return { ...p, km, min }
  })
}
export function position(route: Point[], t: number, speed = 12) {
  const list = timeline(route, speed)
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1],
      b = list[i]
    if (t >= b.min) continue
    const path = segment(a, b),
      km = Math.max(0, ((t - a.min - a.stop) * speed) / 60)
    const j = path.findIndex((v) => v.km > km)
    if (j < 1) return a
    const u = path[j - 1],
      v = path[j],
      f = (km - u.km) / (v.km - u.km)
    return { ...a, lat: u.lat + (v.lat - u.lat) * f, lng: u.lng + (v.lng - u.lng) * f, km: a.km + km }
  }
  return list.at(-1)!
}

// Match ordered waypoints to a continuous, locally stored OSRM corridor.
export function matchRoad(points: Point[]) {
  for (const corridor of presets) {
    const full = pathOf(corridor.map((p) => ({ ...p, kind: 'Durchfahrt', stop: 0 })))
    const indices = points.map((p) => {
      let best = 0.25,
        index = -1
      full.forEach((v, i) => {
        const d = distance(v, p)
        if (d < best) {
          best = d
          index = i
        }
      })
      return index
    })
    if (indices.some((n, i) => n < 0 || (i > 0 && n <= indices[i - 1]))) continue
    const snapped = points.map(
      (p, i) =>
        ({
          ...p,
          lat: full[indices[i]].lat,
          lng: full[indices[i]].lng,
          via: undefined,
          imported: false,
        }) as Point,
    )
    snapped.forEach((p, i) => {
      if (i) {
        p.via = full.slice(indices[i - 1] + 1, indices[i]).map(({ lat, lng }) => ({ lat, lng }))
        p.from = key(snapped[i - 1], p)
      }
    })
    return snapped
  }
}
export function importedPoints(coords: number[][]): Point[] {
  if (
    coords.length < 2 ||
    coords.length > 5000 ||
    coords.some(
      (c) =>
        !Array.isArray(c) ||
        !Number.isFinite(c[0]) ||
        !Number.isFinite(c[1]) ||
        Math.abs(c[1]) > 85 ||
        Math.abs(c[0]) > 180,
    )
  )
    throw Error('2 bis 5000 gültige Punkte erforderlich')
  const stride = Math.ceil(coords.length / 30)
  const points: Point[] = []
  for (let i = 0; i < coords.length; i++) {
    if (i % stride && i !== coords.length - 1) continue
    const [lng, lat] = coords[i],
      p: Point = {
        lat,
        lng,
        kind: !i ? 'Start' : i === coords.length - 1 ? 'Ziel' : 'Durchfahrt',
        name: 'Import ' + (i + 1),
        stop: 0,
        imported: true,
      }
    if (i) {
      p.via = coords
        .slice(Math.floor((i - 1) / stride) * stride + 1, i)
        .map(([lng, lat]) => ({ lat, lng }))
      p.from = key(points.at(-1)!, p)
    }
    points.push(p)
  }
  return points
}
/** Abschnitte mit Herkunft: straßengenau (lokaler OSRM-Verlauf) oder Luftlinie/Import (ungeprüft). */
export function sections(route: Point[]) {
  return route.slice(1).map((b, i) => {
    const a = route[i]
    const matched = legs.has(key(a, b)) || (!!b.via && b.from === key(a, b))
    return {
      from: i,
      to: i + 1,
      path: segment(a, b),
      kind: matched ? 'Straße' : b.imported || a.imported ? 'Import' : 'Luftlinie',
    } as const
  })
}
