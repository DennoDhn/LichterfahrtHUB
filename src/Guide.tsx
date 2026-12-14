import { ChevronRight, X } from 'lucide-react'
const value = [
  'Eine Suche bündelt Fahrten aus allen Bundesländern.',
  'Termin, Strecke und Teilnahmebedingungen stehen an einem Ort.',
  'Ein Fahrzeug aus der Garage spart erneute Eingaben.',
  'Die Anmeldung liegt jetzt dem Organisationsteam vor.',
  'Das Team sieht Fahrzeug und Begleitpersonen.',
  'Die Freigabe schaltet den Teilnehmerpass frei.',
  'Startnummer, Sammelpunkt und QR-Code sind griffbereit.',
  'Die Einfahrt ist jetzt in der Teilnehmerliste erfasst.',
  'Die Karte und die Durchfahrtszeiten nutzen dieselbe Strecke.',
  'Die Leitstelle sieht die Spitze und den Schluss des Konvois.',
  'Die Abstände der Gruppen verändern sich entlang der Strecke.',
  'Eine Panne wurde intern gemeldet. Zuschauer sehen keine Details.',
  'Die Meldung ist mit Ort und Priorität in der Leitstelle eingegangen.',
  'Die Einsatzleitung ist jetzt für den Vorgang zuständig.',
  'Fünf Minuten Halt verschieben die Ankunft der Spitze.',
  'Der öffentliche Ticker nennt die Wartezeit ohne interne Details.',
  'Familien sehen die spätere Ankunft am gewählten Punkt.',
  'Die Lösung bleibt im Verlauf der Meldung nachvollziehbar.',
  'Der Konvoi fährt weiter. Die Verspätung bleibt berücksichtigt.',
  'Die Fahrt ist beendet und im Archiv verfügbar.',
]
export function Guide({
  frozen,
  pause,
  step,
  role,
  title,
  next,
  hide,
  advance,
  close,
}: {
  frozen: boolean
  pause: () => void
  step: number
  role: string
  title: string
  next: string
  hide: boolean
  advance: () => void
  close: () => void
}) {
  return (
    <section className="guide" aria-label="Präsentation">
      <div aria-live="polite">
        <small>
          {step + 1} / 20 · {role} · {title}
        </small>
        {!hide && <span>{value[step]}</span>}
      </div>
      <button className="freeze" onClick={pause}>
        {frozen ? 'Fortsetzen' : 'Pause'}
      </button>
      <button className="gold" disabled={frozen} onClick={advance}>
        {next}
        <ChevronRight />
      </button>
      <button className="exit" aria-label="Führung beenden" onClick={close}>
        <X />
      </button>
      <progress value={step + 1} max={20} />
    </section>
  )
}
