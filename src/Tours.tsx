import { clockStamp } from './clock'
import { useState } from 'react'
import { History, Upload, Route, Milestone } from 'lucide-react'
import { type Work, data } from './work'
import { matchRoad, importedPoints, timeline, distance, mode, type Point } from './geometry'
import type { Ride } from './model'
export function activate(e: Ride, points: Point[], title: string, speed = e.draftSpeed) {
  if (
    points.length < 2 ||
    timeline(points, speed).at(-1)!.km < 0.01 ||
    points.some((p) => !p.name.trim())
  )
    return 'Ungültige Route'
  if (e.status === 1 && !e.paused) return 'Bitte zuerst die Fahrt pausieren.'
  if (e.status === 1 && e.elapsed > 0) {
    const passed = timeline(e.route, e.pace).findIndex((p) => p.min > e.elapsed)
    const shape = (route: Point[]) =>
      JSON.stringify(route.slice(0, passed + 1).map((p) => [p.lat, p.lng, p.stop, p.via, p.from]))
    if (passed < 0 || speed !== e.pace || shape(points) !== shape(e.route))
      return 'Wechsel nur hinter dem nächsten Punkt und bei gleichem Tempo möglich.'
  }
  const remap = (idx: number) => {
    const old = e.route[idx]
    if (!old) return 0
    return points.reduce((best, p, i) => (distance(p, old) < distance(points[best], old) ? i : best), 0)
  }
  const watch = remap(e.watch)
  if (distance(e.route[e.watch] || points[0], points[watch]) > 0.05) e.alarm = false
  e.watch = watch
  for (const p of e.posts) {
    const next = remap(p.point)
    if (distance(e.route[p.point], points[next]) > 0.05) {
      p.done = false
      p.state = 'Ort prüfen'
      p.available = false
    }
    p.point = next
  }
  e.post = e.posts[0].state
  e.versions.unshift({
    name: e.activeTour,
    points: structuredClone(e.route),
    kind: String(e.pace),
    at: clockStamp(),
  })
  e.versions = e.versions.slice(0, 8)
  e.route = structuredClone(points)
  e.draft = structuredClone(points)
  e.activeTour = title
  e.pace = speed
  e.draftSpeed = speed
  e.approved = true
  return 'Route veröffentlicht'
}
export function Tours({ w }: { w: Work }) {
  const { e, save } = w,
    [show, toggle] = useState(false)
  async function load(file: File) {
    try {
      if (file.size > 700000) throw Error()
      const raw = await file.text()
      let coords: number[][] = []
      if (raw.trim().startsWith('<')) {
        const doc = new DOMParser().parseFromString(raw, 'application/xml')
        if (doc.querySelector('parsererror')) throw Error()
        coords = Array.from(doc.querySelectorAll('trkpt,rtept')).map((p) => [
          parseFloat(p.getAttribute('lon') || ''),
          parseFloat(p.getAttribute('lat') || ''),
        ])
      } else {
        const obj = JSON.parse(raw),
          line = obj.type === 'Feature' ? obj.geometry : obj
        if (line.type !== 'LineString') throw Error()
        coords = line.coordinates
      }
      e.draft = importedPoints(coords)
      save('Ungeprüften Entwurf geladen')
    } catch {
      save('Import fehlgeschlagen · GPX oder GeoJSON LineString bis 5000 Punkte und 700 KB erforderlich')
    }
  }
  return (
    <div className="panel routes">
      <div className="between">
        <div>
          <small>Aktiv · {e.approved ? 'intern freigegeben' : 'ungeprüft'}</small>
          <h3>{e.activeTour}</h3>
        </div>
        <div className="row">
          <button onClick={() => toggle(!show)} aria-expanded={show}>
            <Route />
            {e.tours.length} Touren <History />
            {e.versions.length}
          </button>
          <label className="upload">
            <Upload /> Import
            <input
              type="file"
              accept=".gpx,.geojson,.json"
              aria-label="Route importieren"
              onChange={(x) => {
                const f = x.target.files?.[0]
                if (f) load(f)
                x.target.value = ''
              }}
            />
          </label>
        </div>
      </div>
      <div className="row">
        <label>
          Plantempo (km/h)
          <input
            type="number"
            min="2"
            max="25"
            key={e.draftSpeed}
            defaultValue={e.draftSpeed}
            onBlur={(x) => {
              e.draftSpeed = Math.min(25, Math.max(2, +x.target.value))
              save()
            }}
          />
        </label>
        <button
          onClick={() => {
            const route = matchRoad(e.draft)
            if (!route) return save('Kein passender lokaler Straßenverlauf. Entwurf bleibt ungeprüft.')
            e.draft = route
            save('Auf lokalen OSRM-Verlauf gelegt')
          }}
        >
          <Milestone /> Straße anpassen
        </button>
      </div>
      {show && (
        <>
          <form
            className="row"
            onSubmit={(x) => {
              x.preventDefault()
              const f = data(x.currentTarget)
              if (e.tours.some((t) => t.name === f.title)) return save('Name bereits vergeben')
              e.tours.push({
                name: f.title,
                speed: e.draftSpeed,
                points: structuredClone(e.draft),
                kind: f.kind,
                at: clockStamp(),
              })
              save('Tour gesichert')
              x.currentTarget.reset()
            }}
          >
            <input name="title" placeholder="Tourname" required />
            <select name="kind" aria-label="Tourtyp">
              <option>Variante</option>
              <option>Hauptstrecke</option>
              <option>Alternative</option>
            </select>
            <button>Entwurf als Tour speichern</button>
          </form>
          {e.tours.map((t, i) => (
            <div className="line" key={i}>
              <span>
                {t.name}
                <small>
                  {t.kind} · {t.points.length} Punkte
                </small>
              </span>
              <div className="row">
                <button
                  onClick={() => {
                    e.draft = structuredClone(t.points)
                    e.draftSpeed = t.speed ?? e.pace
                    save('Tour als Entwurf geladen')
                  }}
                >
                  Laden
                </button>
                <button onClick={() => save(activate(e, t.points, t.name, t.speed ?? e.pace))}>
                  Aktivieren
                </button>
              </div>
            </div>
          ))}
          <h3>Versionsverlauf</h3>
          <small>Bis zu acht frühere Freigaben bleiben erhalten.</small>
          {!e.versions.length && <small>Keine früheren Freigaben</small>}
          {e.versions.map((v, i) => (
            <button
              className="line"
              key={i}
              onClick={() => {
                e.draftSpeed = +v.kind
                e.draft = structuredClone(v.points)
                save('Als Entwurf wiederhergestellt')
              }}
            >
              <span>
                {v.name} · {v.at}
                <small>
                  {v.points.length} Punkte ·{' '}
                  {timeline(v.points, +v.kind || 12)
                    .at(-1)!
                    .km.toFixed(2)
                    .replace('.', ',')}{' '}
                  km · {mode(v.points)} · als Entwurf laden
                </small>
              </span>
              <History />
            </button>
          ))}
        </>
      )}
      <small>Vier lokale OSRM-Korridore · maximal 250 m zum Wegpunkt. Keine behördliche Freigabe.</small>
    </div>
  )
}
