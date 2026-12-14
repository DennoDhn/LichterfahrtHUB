import { position, timeline, type Ride } from './model'
import { placed, vehicleLength } from './organization'
export function fleet(e: Ride) {
  const rows = placed(e)
  let offset = 0,
    limit = e.pace
  const slots = [{ title: 'Spitze', offset, speed: limit, items: 0 }]
  if (e.off.includes('Gruppen'))
    offset = (rows.reduce((v, a) => v + vehicleLength(a) + e.gap, 0) * 0.06) / limit
  else
    for (const g of e.groups) {
      const group = rows.filter((a) => a.group === g.name)
      if (!group.length) continue
      limit = Math.min(limit, g.speed)
      offset += 0.3
      slots.push({ title: 'Gruppe ' + g.name, offset, speed: limit, items: group.length })
      offset += (group.reduce((v, a) => v + vehicleLength(a) + e.gap, 0) * 0.06) / limit
    }
  slots.push({ title: 'Schluss', offset: offset + 0.3, speed: limit, items: 0 })
  return slots.map((s) => {
    const t = e.elapsed - s.offset
    const pos = position(e.route, t, s.speed)
    const moving =
      t >= 0 &&
      !e.paused &&
      !e.lost &&
      !e.delay &&
      e.status === 1 &&
      t >= pos.min + pos.stop &&
      t < timeline(e.route, s.speed).at(-1)!.min
    return { ...s, pos, velocity: moving ? s.speed : 0 }
  })
}
export function clock(start: string, delta: number) {
  return new Date(Date.parse('2026-01-01T' + start + ':00Z') + Math.round(delta) * 60000)
    .toISOString()
    .slice(11, 16)
}
