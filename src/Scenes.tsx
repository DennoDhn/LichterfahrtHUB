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
  QrCode,
  Clock3,
  FilePlus2,
  UsersRound,
  Truck,
  Waypoints,
  CalendarClock,
  RadioTower,
  LayoutGrid,
  Map as MapGlyph,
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
  {
    title: 'Digitaler Teilnehmerausweis',
    icon: QrCode,
    id: 0,
    pages: ['pass', 'pass', 'registry'],
    role: 1,
    help: [
      'Startnummer, Gruppe, Aufstellbereich und Sammelpunkt stehen auf einem Pass.',
      'Der QR-Code wurde am Sammelpunkt geprüft. Der Status lautet jetzt Eingecheckt.',
      'Das Check-in-Team sieht den neuen Status sofort in der Teilnehmerliste.',
    ],
  },
  {
    title: 'Ankunftsprognose für Zuschauer',
    icon: Clock3,
    id: 1,
    pages: ['ride', 'control', 'ride'],
    role: 0,
    help: [
      'Eine Familie wählt ihren Streckenpunkt und sieht die erwartete Ankunft der Spitze.',
      'Die Leitstelle meldet einen Halt von zehn Minuten und informiert die Öffentlichkeit.',
      'Die Prognose am gewählten Punkt verschiebt sich, der Hinweis erscheint im Ticker.',
    ],
  },
  {
    title: 'Veranstaltung erstellen',
    icon: FilePlus2,
    id: 0,
    pages: ['create', 'create', 'events'],
    role: 2,
    help: [
      'Der Assistent führt in sieben Schritten durch die Planung (zusammengehörige Angaben gebündelt). Jeder Schritt wird als Entwurf gesichert.',
      'Die Prüfung zeigt Vorschau und fehlende Pflichtangaben. Weiter veröffentlicht die Fahrt lokal.',
      'Die neue Fahrt erscheint in der öffentlichen Liste.',
    ],
  },
  {
    title: 'Teilnehmerverwaltung',
    icon: UsersRound,
    id: 0,
    pages: ['registry', 'registry'],
    role: 2,
    help: [
      'Tabelle, Detailbereich und Anwesenheit je Gruppe auf einen Blick.',
      'Alle eingereichten Anmeldungen wurden geprüft und zugelassen.',
    ],
  },
  {
    title: 'Konvoi-Designer',
    icon: Truck,
    id: 0,
    pages: ['convoy', 'convoy'],
    role: 2,
    help: [
      'Die Kette zeigt jedes Fahrzeug maßstäblich nach Länge, mit Gruppen und Abständen.',
      'Größere Abstände verlängern den Konvoi und die Durchfahrtszeit an jedem Punkt.',
    ],
  },
  {
    title: 'Routenplanung mit Prüfstatus',
    icon: Waypoints,
    id: 0,
    pages: ['editor', 'editor'],
    role: 2,
    help: [
      'Straßengenaue Abschnitte stammen aus lokal gespeicherten OSRM-Verläufen.',
      'Ein neuer Punkt ohne Straßenabgleich wird gestrichelt als ungeprüfte Luftlinie gezeigt.',
    ],
  },
  {
    title: 'Einsatzplanung',
    icon: CalendarClock,
    id: 0,
    pages: ['crew', 'crew', 'portal'],
    role: 2,
    help: [
      'Der Schichtplan zeigt Meldezeiten, Schichten und Besetzung aller Posten.',
      'Eine Doppelbelegung und ein unbesetzter Posten werden sofort markiert.',
      'Die Übersicht führt beides als Handlungsbedarf.',
    ],
  },
  {
    title: 'Postenkoordination',
    icon: RadioTower,
    id: 1,
    pages: ['post', 'control'],
    role: 4,
    help: [
      'Der Posten meldet seinen Status mit großen Tasten, auch mit Handschuhen.',
      'Die Leitstelle sieht die Rückmeldung „Konvoi passiert“ im Postenbereich.',
    ],
  },
  {
    title: 'Leitstellenansichten',
    icon: LayoutGrid,
    id: 1,
    pages: ['control', 'control'],
    role: 3,
    help: [
      'Die Kartenansicht gibt der Lage den ganzen Bildschirm.',
      'Die Vorfallansicht stellt Chronik, Fahrzeug und Gruppe in den Mittelpunkt.',
    ],
  },
  {
    title: 'Deutschlandweite Struktur',
    icon: MapGlyph,
    id: 0,
    pages: ['map', 'admin'],
    role: 5,
    help: [
      'Unabhängige Veranstalter in allen Bundesländern nutzen dieselbe Plattform.',
      'Die Administration zeigt Anmeldungen je Bundesland und den Status aller Fahrten.',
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
