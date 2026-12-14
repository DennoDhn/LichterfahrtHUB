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
// What a presenter can say before showing the solution.
const problem = [
  'Lichterfahrten sind über Vereinsseiten und soziale Netzwerke verstreut.',
  'Familien suchen Termin, Strecke und Parkmöglichkeiten an vielen Stellen.',
  'Teilnehmer füllen jedes Jahr dieselben Formulare aus.',
  'Anmeldungen kommen per Mail, Telefon und Messenger.',
  'Das Team überträgt Fahrzeugdaten von Hand in Tabellen.',
  'Ohne klare Freigabe wissen Fahrer nicht, ob sie dabei sind.',
  'Startnummern und Sammelpunkte stehen auf Zetteln.',
  'Am Sammelpunkt fehlt der Überblick, wer schon da ist.',
  'Streckenpläne und Zeitpläne passen oft nicht zusammen.',
  'Nach dem Start weiß niemand genau, wo der Konvoi ist.',
  'Lücken zwischen Gruppen fallen erst spät auf.',
  'Pannen werden zuerst per Zuruf weitergegeben.',
  'Meldungen gehen im Funkverkehr unter.',
  'Unklar bleibt, wer sich kümmert.',
  'Ein Halt verschiebt alle Zeiten, ohne dass es jemand erfährt.',
  'Zuschauer warten in der Kälte ohne Information.',
  'Familien wissen nicht, wann der Konvoi bei ihnen ist.',
  'Nach dem Einsatz fehlt eine nachvollziehbare Dokumentation.',
  'Nach einer Störung muss die Weiterfahrt koordiniert werden.',
  'Nach der Fahrt verschwinden Bilder und Erfahrungen.',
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
  index,
  total,
  mode,
}: {
  index: number
  total: number
  mode: string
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
          {mode} · {index + 1} / {total} · {role} · {title}
        </small>
        {!hide && (
          <>
            <em className="problem">Bisher: {problem[step]}</em>
            <span>{value[step]}</span>
          </>
        )}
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
      <progress value={index + 1} max={total} />
    </section>
  )
}
