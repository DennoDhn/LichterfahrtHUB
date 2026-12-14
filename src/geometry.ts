import roads from './roads.json'
export type Coord = { lat: number; lng: number }
export type Point = Coord & { name: string; stop: number; kind: string }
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
function segment(a: Coord, b: Coord) {
  return legs.get(key(a, b)) || measure([a, b])
}
export function pathOf(route: Coord[]) {
  return route.slice(1).flatMap((b, i) => segment(route[i], b))
}
export function mode(route: Coord[]) {
  const n = route.slice(1).filter((b, i) => legs.has(key(route[i], b))).length
  return n === 0 ? 'Luftlinie' : n === route.length - 1 ? 'Straßenverlauf' : 'Straße + Luftlinie'
}
export function timeline(route: Point[]) {
  let km = 0,
    min = 0
  return route.map((p, i) => {
    if (i) {
      const d = segment(route[i - 1], p).at(-1)!.km
      km += d
      min += d * 5 + route[i - 1].stop
    }
    return { ...p, km, min }
  })
}
export function position(route: Point[], t: number) {
  const list = timeline(route)
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1],
      b = list[i]
    if (t >= b.min) continue
    const path = segment(a, b),
      km = Math.max(0, (t - a.min - a.stop) / 5)
    const j = path.findIndex((v) => v.km > km)
    if (j < 1) return a
    const u = path[j - 1],
      v = path[j],
      f = (km - u.km) / (v.km - u.km)
    return { ...a, lat: u.lat + (v.lat - u.lat) * f, lng: u.lng + (v.lng - u.lng) * f, km: a.km + km }
  }
  return list.at(-1)!
}
