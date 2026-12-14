import { useState } from 'react'
import { Handshake, Files, ChartNoAxesCombined } from 'lucide-react'
import type { Ride } from './model'
export function Report({ ride }: { ride: Ride }) {
  const rows = [
    ['Anmeldungen', ride.entries.length],
    ['Vorfälle', ride.issues.length],
    ['Meldungen', ride.messages.length],
    ['Aufgaben', ride.tasks.length],
  ] as const
  const max = Math.max(1, ...rows.map((a) => a[1]))
  return (
    <div className="box">
      <h3>
        <ChartNoAxesCombined /> Aktivität
      </h3>
      {rows.map(([name, value]) => (
        <div key={name}>
          <small>
            {name} · {value}
          </small>
          <progress max={max} value={value} />
        </div>
      ))}
    </div>
  )
}
export function Materials({ ride, save }: { ride: Ride; save: () => void }) {
  const [type, setType] = useState('Dokument')
  return (
    <div className="box">
      <h3>
        <Files /> Unterlagen & Medien
      </h3>
      <small>Lokales Verzeichnis ohne Datei-Upload oder amtliche Freigabe</small>
      {ride.materials.map((a, i) => (
        <div className="line" key={i}>
          <span>
            {a.name}
            <small>
              {a.type} · {a.status}
            </small>
          </span>
          <button
            onClick={() => {
              ride.materials.splice(i, 1)
              save()
            }}
          >
            Entfernen
          </button>
        </div>
      ))}
      <form
        className="stack"
        onSubmit={(x) => {
          x.preventDefault()
          const f = new FormData(x.currentTarget)
          ride.materials.push({ type, name: String(f.get('name')), status: String(f.get('status')) })
          x.currentTarget.reset()
          save()
        }}
      >
        <select aria-label="Material" value={type} onChange={(x) => setType(x.target.value)}>
          {['Dokument', 'Genehmigungsantrag', 'Medienhinweis', 'Einsatzplan'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <input name="name" required maxLength={70} aria-label="Bezeichnung" placeholder="Bezeichnung" />
        <select name="status" aria-label="Dokumentstatus">
          <option>Entwurf</option>
          <option>In Abstimmung</option>
          <option>Archiviert</option>
        </select>
        <button>Eintrag hinzufügen</button>
      </form>
    </div>
  )
}
export function Partners({ events }: { events: Ride[] }) {
  return (
    <section>
      <h2>
        <Handshake /> Unterstützer im Überblick
      </h2>
      <p>Fiktive Beispiele aus dem Demo-Netzwerk</p>
      <div className="cards">
        {events
          .filter((r) => !r.off.includes('Sponsoren'))
          .slice(0, 3)
          .map((r) => (
            <a href={'#ride/' + r.id} className="box" key={r.id}>
              <b>{r.sponsor}</b>
              <small>Lichttechnik · {r.city}</small>
            </a>
          ))}
      </div>
    </section>
  )
}
