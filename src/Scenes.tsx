import {
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  X,
  Compass,
  TicketCheck,
  Building2,
  Route,
  Flag,
  Radio,
  Globe,
} from 'lucide-react'
export const scenes = [
  {
    title: 'Zuschauer & Live-Tracking',
    icon: Compass,
    id: 1,
    pages: ['ride', 'live', 'map'],
    role: 0,
    help: [
      'Am gewählten Punkt aktualisiert sich die Ankunft der Spitze.',
      'Familien sehen die parallel laufenden Fahrten.',
      'Die Karte verbindet die Regionen.',
    ],
  },
  {
    title: 'Teilnahme & Garage',
    icon: TicketCheck,
    id: 0,
    pages: ['garage', 'join', 'pass'],
    role: 1,
    help: [
      'Fahrzeuge bleiben für weitere Fahrten verfügbar.',
      'Im nächsten Schritt wird der Demowagen angemeldet und freigegeben.',
      'Der QR-Code enthält nur die zugehörige Demo-ID.',
    ],
  },
  {
    title: 'Veranstaltungsorganisation',
    icon: Building2,
    id: 0,
    pages: ['portal', 'registry', 'convoy', 'organization'],
    role: 2,
    help: [
      'Die Übersicht zeigt den Stand der Vorbereitung.',
      'Mit der Mehrfachauswahl lässt sich eine ganze Gruppe freigeben.',
      'Die Reihenfolge der Fahrzeuge bestimmt die Aufstellung.',
      'Die Organisation kann mehrere regionale Fahrten betreuen.',
    ],
  },
  {
    title: 'Tourenplanung',
    icon: Route,
    id: 0,
    pages: ['editor', 'editor', 'ride'],
    role: 2,
    help: [
      'Die Entwurfszeiten richten sich nach dem Plantempo.',
      'Der Entwurf enthält jetzt eine längere Pause. Weiter veröffentlicht den Plan intern.',
      'Die Durchfahrtszeiten verwenden den neuen Plan.',
    ],
  },
  {
    title: 'Helfer & Streckenposten',
    icon: Flag,
    id: 1,
    pages: ['crew', 'post', 'control'],
    role: 2,
    help: [
      'Schichten und Material lassen sich für jeden Posten zuordnen.',
      'Alex kann die Einsatzbereitschaft direkt melden.',
      'Der erste Posten ist jetzt bereit. Die Rückmeldung erscheint im Postenbereich.',
    ],
  },
  {
    title: 'Vorfall & Leitstelle',
    icon: Radio,
    id: 1,
    pages: ['control', 'control', 'ride'],
    role: 3,
    help: [
      'Eine Panne ist intern erfasst.',
      'Das Team übernimmt den Fall. Weiter informiert die Zuschauer ohne vertrauliche Details.',
      'Die öffentliche Ankunftsprognose berücksichtigt den Halt.',
    ],
  },
  {
    title: 'Plattformadministration',
    icon: Globe,
    id: 0,
    pages: ['admin', 'admin'],
    role: 5,
    help: [
      'Der deutschlandweite Überblick bündelt alle Organisationen.',
      'Die erste Organisation ist im Demo-Modell verifiziert.',
    ],
  },
]
export function SceneBar({
  id,
  step,
  frozen,
  pause,
  restart,
  close,
  next,
}: {
  id: number
  step: number
  frozen: boolean
  pause: () => void
  restart: () => void
  close: () => void
  next: () => void
}) {
  const s = scenes[id]
  return (
    <section className="scene">
      <div>
        <small>
          {s.title} · {step + 1}/{s.pages.length}
        </small>
        {s.help[step]}
      </div>
      <button aria-label="Szenario pausieren" onClick={pause}>
        {frozen ? <Play /> : <Pause />}
      </button>
      <button aria-label="Szenario neu starten" onClick={restart}>
        <RotateCcw />
      </button>
      <button className="gold" disabled={frozen} onClick={next}>
        {step === s.pages.length - 1 ? 'Fertig' : 'Weiter'}
        <ArrowRight />
      </button>
      <button aria-label="Frei erkunden" onClick={close}>
        <X />
      </button>
      <progress value={step + 1} max={s.pages.length} />
    </section>
  )
}
