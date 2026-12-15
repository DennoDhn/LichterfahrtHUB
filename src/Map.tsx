import { useEffect, useRef, useState } from 'react'
import { fxLevel } from './effects'
import L from 'leaflet'
import outline from './germany.json'
import 'leaflet/dist/leaflet.css'
import { fleet } from './convoy'
import { pathOf, sections, type Ride, type Point } from './model'
import { Maximize, Minimize, Layers, LocateFixed } from 'lucide-react'
const icon = (html: string, cls = '') => L.divIcon({ className: 'pin ' + cls, html, iconSize: [28, 28] })
// Eigene Marker für simulierte Konvoipositionen: Spitze mit Traktorsilhouette, Gruppen, Schluss.
const tractor =
  '<svg viewBox="0 0 32 32" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="22" r="6"/><circle cx="25" cy="24" r="4"/><path d="M6 15V7h9l2 8h9.5a1.5 1.5 0 0 1 1.5 1.5V21M16 22h5M9 7V4"/></svg>'
const tag = (html: string, cls: string) =>
  L.divIcon({
    className: 'mk-anchor',
    html: '<span class="mk ' + cls + '">' + html + '</span>',
    iconSize: [0, 0],
  })
const carIcon = (title: string, i: number, last: number, stale: boolean) =>
  tag(
    i === 0
      ? tractor + '<b>Spitze</b>'
      : i === last
        ? '<i></i><b>Schluss</b>'
        : '<b>' + title.replace('Gruppe ', '') + '</b>',
    (i === 0 ? 'head' : i === last ? 'tail' : 'grp') + (stale ? ' stale' : ''),
  )
const closed = ['Gelöst', 'Abgeschlossen']

export default function Atlas({
  ride,
  events,
  open,
  staff,
  edit,
  change,
  focus = -1,
}: {
  ride?: Ride
  events?: Ride[]
  open?: (e: Ride) => void
  staff?: boolean
  edit?: boolean
  change?: () => void
  focus?: number
}) {
  const ref = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    cars = useRef<L.Marker[]>([]),
    lastView = useRef<{ center: L.LatLng; zoom: number } | undefined>(undefined)
  const [tiles, setTiles] = useState(navigator.onLine && !!ride),
    [full, setFull] = useState(false),
    [follow, track] = useState(-1)
  const tracking = ride && ride.status === 1 && !edit && !ride.off.includes('Tracking')
  const slots = ride ? fleet(ride) : []
  const labels = slots.map((a) => a.title)
  const route = ride && (edit ? ride.draft : ride.route)
  const signature = JSON.stringify(
    route?.map((p) => [p.lat, p.lng, p.name, p.from, p.via?.length]) ||
      events?.map((e) => [e.id, e.status]),
  )
  const pts = route || events!.map((e) => e.route[0])
  const bounds = L.latLngBounds(route ? pathOf(route) : pts)
  function fit() {
    track(-1)
    map.current?.fitBounds(bounds, { padding: [42, 72], maxZoom: 14, animate: false })
  }
  useEffect(() => {
    const offline = () => setTiles(false)
    const esc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setFull(false)
    }
    window.addEventListener('offline', offline)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('offline', offline)
      window.removeEventListener('keydown', esc)
    }
  }, [])
  useEffect(() => {
    const m = (map.current = L.map(ref.current!, {
      attributionControl: false,
      scrollWheelZoom: false,
      zoomAnimation: false,
      markerZoomAnimation: false,
      fadeAnimation: false,
      zoomSnap: 0.25,
      maxZoom: 18,
      minZoom: 4,
    }))
    if (edit && lastView.current && bounds.pad(0.4).contains(lastView.current.center))
      m.setView(lastView.current.center, lastView.current.zoom)
    else fit()
    if (tiles) {
      const layer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        keepBuffer: 1,
      }).addTo(m)
      layer.on('tileerror', () => {
        if (map.current === m) setTiles(false)
      })
    }
    const dropBasemap = tiles ? () => {} : drawBasemap(m)
    if (route && ride) {
      // Straßengenaue Abschnitte durchgezogen, Luftlinien und Importe gestrichelt (ungeprüft).
      sections(route).forEach(({ path, kind }) => {
        L.polyline(path, { color: '#030812', opacity: 0.87, weight: 8, interactive: false }).addTo(m)
        if (kind === 'Straße')
          L.polyline(path, { color: '#f5c45a', opacity: 0.22, weight: 12, interactive: false }).addTo(m)
        L.polyline(path, {
          color: kind === 'Straße' ? '#ffd276' : kind === 'Import' ? '#60a5fa' : '#cbd5e1',
          weight: kind === 'Straße' ? 4 : 3,
          dashArray: kind === 'Straße' ? undefined : '6 8',
          interactive: false,
        })
          .bindTooltip(
            kind === 'Straße' ? 'Straßenverlauf (lokal)' : kind + ' · ungeprüft, keine Straßenführung',
          )
          .addTo(m)
      })
      if (edit)
        m.on('click', (ev) => {
          route.splice(route.length - 1, 0, {
            ...ev.latlng,
            name: 'Punkt ' + (route.length + 1),
            kind: 'Durchfahrt',
            stop: 0,
          })
          change!()
        })
    }
    pts.forEach((p: Point, i) => {
      const tag = document.createElement('span')
      tag.textContent = route ? p.name : events![i].city
      const symbol = !route ? '◆' : i === 0 ? 'S' : i === pts.length - 1 ? 'Z' : String(i + 1)
      const marker = L.marker(p, {
        icon: icon(symbol, events?.[i].status === 1 ? 'active' : focus === i ? 'focus' : ''),
        draggable: edit,
        title: tag.textContent,
      })
        .addTo(m)
        .bindTooltip(tag, {
          permanent: !!route && (i === 0 || i === pts.length - 1 || i === focus),
          direction: i === 0 ? 'bottom' : 'top',
        })
      if (edit)
        marker.on('dragend', () => {
          Object.assign(p, marker.getLatLng())
          change!()
        })
      if (events) marker.on('click', () => open!(events[i]))
    })
    if (staff && ride && !ride.off.includes('Posten'))
      ride.posts.forEach((post, i) => {
        const point = pts[post.point]
        if (!point) return
        const tag = document.createElement('span')
        tag.textContent = post.team + ' · ' + post.state
        L.marker(point, {
          icon: L.divIcon({
            className: 'stationpin',
            html: 'P' + (i + 1),
            iconSize: [30, 21],
            iconAnchor: [-12, 31],
          }),
          title: 'Posten ' + (i + 1),
        })
          .bindTooltip(tag)
          .addTo(m)
      })
    if (staff && ride && route)
      ride.issues
        .filter((a) => !closed.includes(a.status) && a.point != null && route[a.point])
        .forEach((a) =>
          L.marker(route[a.point!], {
            icon: tag('!', 'inc' + (['Dringend', 'Kritisch'].includes(a.priority) ? ' hot' : '')),
            zIndexOffset: 1200,
            title: 'Vorfall: ' + a.category,
          })
            .bindTooltip(
              Object.assign(document.createElement('span'), {
                textContent:
                  a.category + ' · ' + a.status + (a.vehicle ? ' · Fahrzeug #' + a.vehicle : ''),
              }),
            )
            .addTo(m),
        )
    cars.current = tracking
      ? labels.map((s, i) =>
          L.marker(slots[i].pos, {
            icon: carIcon(s, i, slots.length - 1, !!ride.lost),
            zIndexOffset: 1000 - i,
            title: s + ' · simulierte Position' + (ride.lost ? ', Signal unterbrochen' : ''),
          })
            .bindTooltip(
              Object.assign(document.createElement('span'), {
                textContent: s + (ride.lost ? ' · letzte bekannte Position' : ' · simuliert'),
              }),
            )
            .on('click', () => track(i))
            .addTo(m),
        )
      : []
    m.on('dragstart', () => track(-1))
    const declutter = () => {
      const spots: L.Point[] = []
      for (const i of [0, slots.length - 1, ...slots.slice(1, -1).map((_, i) => i + 1)]) {
        const car = cars.current[i]
        if (!car) continue
        const point = m.latLngToLayerPoint(car.getLatLng())
        const overlap = spots.some((other) => other.distanceTo(point) < 30)
        car.setOpacity(overlap ? 0 : 1)
        if (car.getElement()) car.getElement()!.style.pointerEvents = overlap ? 'none' : 'auto'
        if (!overlap) spots.push(point)
      }
    }
    m.on('zoomend layoutcars', declutter)
    const ro = new ResizeObserver(() => {
      if (map.current === m) m.invalidateSize({ animate: false })
    })
    ro.observe(ref.current!)
    return () => {
      lastView.current = { center: m.getCenter(), zoom: m.getZoom() }
      ro.disconnect()
      m.stop()
      dropBasemap()
      m.remove()
      map.current = null
    }
  }, [
    signature,
    ride?.status,
    edit,
    ride?.id,
    ride?.off.join(),
    labels.join(),
    staff ? JSON.stringify(ride?.posts) : null,
    staff ? JSON.stringify(ride?.issues.map((a) => [a.id, a.status, a.point, a.priority])) : null,
    ride?.lost,
    tiles,
  ])
  useEffect(() => {
    if (route)
      cars.current.forEach((c, i) => {
        const pos = slots[i].pos
        c.setLatLng(pos)
        if (i === follow)
          map.current?.setView(pos, Math.max(map.current.getZoom(), 15), { animate: false })
      })
    map.current?.fire('layoutcars')
  })
  useEffect(() => {
    if (focus <= -2) track(-2 - focus)
    else if (route && route[focus]) {
      track(-1)
      map.current?.setView(route[focus], 15, {
        // Sanfter Fokuswechsel, außer bei reduzierter Bewegung oder Leistungsstufe.
        animate: !['reduced', 'performance'].includes(fxLevel()),
        duration: 0.45,
      })
    }
  }, [focus, tiles])
  return (
    <section className={'atlas ' + (full ? 'full ' : '') + (tiles ? 'geo' : 'gridmap')}>
      <div ref={ref} className="map" />
      <div className="tools">
        <button title="Gesamte Strecke" aria-label="Gesamte Strecke" onClick={fit}>
          <LocateFixed />
        </button>
        <button
          aria-label="Straßenkarte"
          disabled={!navigator.onLine}
          aria-pressed={tiles}
          title="Straßenkarte"
          onClick={() => setTiles(!tiles && navigator.onLine)}
        >
          <Layers />
        </button>
        <button aria-label="Karten-Vollbild" onClick={() => setFull(!full)}>
          {full ? <Minimize /> : <Maximize />}
        </button>
      </div>
      {follow >= 0 && (
        <button className="follow" onClick={fit}>
          {labels[follow]} · Folgen beenden
        </button>
      )}
      <div className="legend">
        <ul>
          {!route && (
            <li>
              <i className="sw dot live" /> Live (Demo)
            </li>
          )}
          {route &&
            legendKinds(route).map((k) => (
              <li key={k}>
                <i className={'sw line ' + k} />
                {k === 'Straße'
                  ? 'Vorberechneter Straßenverlauf'
                  : k === 'Import'
                    ? 'Import, ungeprüft'
                    : 'Schematisch'}
              </li>
            ))}
          {tracking && (
            <li>
              <i className={'sw dot gps' + (ride.lost ? ' stale' : '')} />
              {ride.lost ? 'Signal unterbrochen: letzte Position' : 'Simulierte GPS-Position'}
            </li>
          )}
          {staff && ride && !ride.off.includes('Posten') && ride.posts.length > 0 && (
            <li>
              <i className="sw post">P</i> Posten
            </li>
          )}
          {staff && ride?.issues.some((x) => !closed.includes(x.status) && x.point != null) && (
            <li>
              <i className="sw inc">!</i> Vorfall
            </li>
          )}
        </ul>
        {tiles ? (
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap-Mitwirkende
          </a>
        ) : (
          <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">
            Offline-Grundkarte: Natural Earth (gemeinfrei, generalisiert)
            {route ? ' · Route: OSRM auf OSM-Basis (ODbL)' : ''}
          </a>
        )}
      </div>
    </section>
  )
}

const legendKinds = (route: Point[]) => [...new Set(sections(route).map((x) => x.kind))]

type Basemap = {
  rivers: [number, number][][]
  lakes: [number, number][][]
  urban: [number, number][][]
  roads: { t: number; p: [number, number][] }[]
  places: [number, number, string, number][]
}
/**
 * Offline-Grundkarte aus Natural Earth (gemeinfrei, Maßstab 1:10 Mio.): Landesgrenze, Flüsse, Seen,
 * Siedlungsflächen, Fernstraßen und Orte. Grob generalisiert, dient nur der Orientierung, wenn keine
 * Kartenkacheln verfügbar sind. Es werden keine Kacheln vorab geladen.
 */
function drawBasemap(m: L.Map) {
  const renderer = L.svg({ padding: 0.2 })
  const group = L.layerGroup().addTo(m)
  let gone = false
  ;(outline as [number, number][][]).forEach((ring) =>
    L.polygon(ring, {
      renderer,
      color: '#6387aa',
      weight: 1.5,
      fillColor: '#0d1a2b',
      fillOpacity: 0.55,
      interactive: false,
    }).addTo(group),
  )
  import('./basemap.json').then(({ default: raw }) => {
    if (gone) return
    const d = raw as unknown as Basemap
    const line = (p: [number, number][], color: string, weight: number, opacity = 1) =>
      L.polyline(p, { renderer, color, weight, opacity, interactive: false }).addTo(group)
    d.urban.forEach((r) =>
      L.polygon(r, {
        renderer,
        stroke: false,
        fillColor: '#2a3a52',
        fillOpacity: 0.7,
        interactive: false,
      }).addTo(group),
    )
    d.lakes.forEach((r) =>
      L.polygon(r, {
        renderer,
        color: '#2f5f8a',
        weight: 1,
        fillColor: '#1d3b5c',
        fillOpacity: 0.9,
        interactive: false,
      }).addTo(group),
    )
    d.rivers.forEach((r) => line(r, '#3b6f9e', 1.6))
    d.roads.forEach(({ t, p }) => line(p, t === 1 ? '#7d8ca3' : '#55657d', t === 1 ? 1.6 : 1, 0.8))
    ;(outline as [number, number][][]).forEach((ring) =>
      L.polygon(ring, {
        renderer,
        color: '#8fb0d4',
        weight: 1.6,
        fill: false,
        interactive: false,
      }).addTo(group),
    )
    const labels = L.layerGroup().addTo(group)
    const place = () => {
      labels.clearLayers()
      const z = m.getZoom()
      d.places
        .filter(([, , , rank]) => rank <= (z < 7 ? 2 : z < 9 ? 5 : 10))
        .forEach(([lat, lng, name]) =>
          L.marker([lat, lng], {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: 'basemap-place',
              html: '<span>' + name + '</span>',
              iconSize: [0, 0],
            }),
          }).addTo(labels),
        )
    }
    place()
    m.on('zoomend', place)
  })
  // Ebenen und eigenen SVG-Renderer geordnet entfernen, bevor die Karte selbst abgebaut wird.
  return () => {
    gone = true
    m.off('zoomend')
    group.clearLayers()
    group.remove()
    renderer.remove()
  }
}
