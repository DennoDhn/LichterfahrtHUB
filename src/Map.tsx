import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { position, type Ride, type Point } from './model'
import { Maximize, Layers } from 'lucide-react'
const icon = (n: string, cls = '') => L.divIcon({ className: 'pin ' + cls, html: n, iconSize: [26, 26] })
export default function Atlas({
  ride,
  events,
  open,
  edit,
  change,
  focus = -1,
}: {
  ride?: Ride
  events?: Ride[]
  open?: (e: Ride) => void
  edit?: boolean
  change?: () => void
  focus?: number
}) {
  const ref = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    cars = useRef<L.Marker[]>([])
  const route = ride && (edit ? ride.draft : ride.route)
  const signature = JSON.stringify(route || events?.map((e) => e.id))
  useEffect(() => {
    const m = (map.current = L.map(ref.current!, {
      attributionControl: false,
      scrollWheelZoom: false,
      zoomAnimation: false,
      markerZoomAnimation: false,
      fadeAnimation: false,
      zoomSnap: 0.25,
    }))
    const pts = route || events!.map((e) => e.route[0])
    m.fitBounds(L.latLngBounds(pts), { padding: [48, 65], maxZoom: 14 })
    if (!ride)
      L.polygon(
        [
          [54.9, 8.5],
          [54.8, 9.9],
          [54, 11],
          [54.6, 13.5],
          [53.5, 14.4],
          [52, 14.7],
          [51, 15],
          [50.3, 12.3],
          [48.7, 13.8],
          [48.1, 12.8],
          [47.5, 13],
          [47.7, 10],
          [47.5, 7.6],
          [49, 8.1],
          [49.5, 6.4],
          [51, 6],
          [52.3, 7],
          [53.5, 7],
          [53.7, 8.7],
        ],
        { color: '#6387aa', weight: 2 },
      ).addTo(m)
    if (route && ride) {
      const center = m.latLngToLayerPoint(pts[0])
      for (let i = 0; i < 38; i++) {
        const x = Math.cos(i * 13) * 430,
          y = Math.sin(i * 31) * 360
        L.polygon(
          [
            [x, y],
            [x + 40, y - 19],
            [x + 85, y + 39],
            [x - 11, y + 42],
          ].map((v) => m.layerPointToLatLng(center.add([v[0], v[1]]))),
          { interactive: false, stroke: false, fillColor: '#28415a', fillOpacity: 0.35 },
        ).addTo(m)
      }
      L.polyline(
        Array.from({ length: 50 }, (_, j) =>
          m.layerPointToLatLng(center.add([(j - 25) * 36, 100 + Math.cos(j * 0.4) * 58])),
        ),
        { interactive: false, color: '#204568', weight: 15 },
      ).addTo(m)
      for (let i = -16; i <= 16; i++)
        for (const axis of [0, 1]) {
          const path = Array.from({ length: 35 }, (_, j) => {
            const a = (j - 17) * 57,
              b = i * 46 + Math.sin(j * 0.6 + i) * 22
            return m.layerPointToLatLng(center.add(axis ? [a, b + a * 0.22] : [b - a * 0.16, a]))
          })
          L.polyline(path, {
            interactive: false,
            color: i % 5 ? '#253950' : '#385069',
            weight: i % 5 ? 2 : 5,
          }).addTo(m)
        }
      L.polyline(route, { color: '#060e18', weight: 9 }).addTo(m)
      L.polyline(route, { color: '#eac775', weight: 4 }).addTo(m)
      if (edit)
        m.on('click', (ev) => {
          route.push({ ...ev.latlng, name: 'Punkt ' + (route.length + 1), kind: 'Durchfahrt', stop: 0 })
          change!()
        })
    }
    pts.forEach((p: Point, i) => {
      const tag = document.createElement('span')
      tag.textContent = route ? p.name : events![i].city
      const marker = L.marker(p, {
        icon: icon(route ? String(i + 1) : '◆', events?.[i].status === 1 ? 'active' : ''),
        draggable: edit,
        title: tag.textContent,
      })
        .addTo(m)
        .bindTooltip(tag, { permanent: !!route && i % 2 === 0, direction: 'top' })
      if (edit)
        marker.on('dragend', () => {
          Object.assign(p, marker.getLatLng())
          change!()
        })
      if (events) marker.on('click', () => open!(events[i]))
    })
    cars.current =
      ride && ride.status === 1 && !edit && !ride.off.includes('Tracking')
        ? ['S', 'A', 'B', 'Z'].map((s, i) =>
            L.marker(position(pts, ride.elapsed - i), {
              icon: icon(s, 'car'),
              zIndexOffset: 1000,
              title: ['Spitze', 'Gruppe A', 'Gruppe B', 'Schluss'][i],
            }).addTo(m),
          )
        : []
    const ro = new ResizeObserver(() => {
      if (map.current === m) m.invalidateSize({ animate: false })
    })
    ro.observe(ref.current!)
    return () => {
      ro.disconnect()
      m.stop()
      m.remove()
      map.current = null
    }
  }, [signature, ride?.status, edit, ride?.id, ride?.off.join()])
  useEffect(() => {
    if (route) cars.current.forEach((c, i) => c.setLatLng(position(route, ride!.elapsed - i)))
  })
  useEffect(() => {
    if (route && route[focus]) map.current?.setView(route[focus], 14, { animate: false })
  }, [focus])
  return (
    <section className="atlas">
      <div ref={ref} className="map" />
      <div className="tools">
        <button aria-label="Kartenebene" onClick={() => ref.current!.classList.toggle('simple')}>
          <Layers />
        </button>
        <button
          aria-label="Vollbild"
          onClick={() => ref.current!.parentElement!.classList.toggle('full')}
        >
          <Maximize />
        </button>
      </div>
      <small>
        Demo · schematisch {ride ? '· keine Genehmigung · S Spitze / Z Schluss' : '· grün = live'}
      </small>
    </section>
  )
}
