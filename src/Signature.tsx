// 0.6.2 Signature-Bausteine: Dialogsystem (ersetzt Browserdialoge), Lade-, Fehler- und
// Leerzustände sowie die Intro-Grafik. Alles klein und ohne Abhängigkeiten, weil es im
// Einstiegsbundle liegt.
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  CircleAlert,
  Copy,
  Info,
  Link2,
  RefreshCw,
  RotateCcw,
  Route,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import introSvg from './intro.svg?raw'
import { TractorGlyph, TruckGlyph, CarGlyph } from './Brand'
import { play } from './sound'
import { buzz } from './effects'

/** Modaler Dialog: showModal, Escape schließt, Klick auf den Hintergrund schließt, Fokus kehrt zurück. */
export function Modal({
  label,
  className,
  onClose,
  children,
  initialFocus,
}: {
  label: string
  className: string
  onClose: () => void
  children: ReactNode
  /** CSS-Selektor des Elements, das beim Öffnen den Fokus erhält. */
  initialFocus?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    const back = document.activeElement as HTMLElement | null
    if (d && !d.open) d.showModal()
    if (initialFocus) d?.querySelector<HTMLElement>(initialFocus)?.focus()
    return () => back?.focus?.()
  }, [initialFocus])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="sheet-body">{children}</div>
    </dialog>
  )
}

// ---------- Dialogsystem ----------

const icons = {
  trash: Trash2,
  reset: RotateCcw,
  publish: Send,
  route: Route,
  info: Info,
  link: Link2,
  alert: CircleAlert,
}
export type AskOptions = {
  title: string
  text?: ReactNode
  /** Beschriftung der Hauptaktion; bei reinen Hinweisen „Verstanden“. */
  confirm?: string
  cancel?: string
  /** danger: Hauptaktion löscht oder ersetzt Daten (rote Taste, Fokus zuerst auf „Abbrechen“). */
  tone?: 'danger' | 'default'
  icon?: keyof typeof icons
  /** Nur Hinweis, ohne Abbrechen. */
  notice?: boolean
  /** Text zum Kopieren (ersetzt prompt()). */
  copy?: string
}
type Pending = AskOptions & { id: number; done: (ok: boolean) => void }
let queue: Pending[] = []
let seq = 0
const askListeners = new Set<() => void>()
const emit = () => askListeners.forEach((l) => l())

/** Eigener, zugänglicher Bestätigungsdialog. Liefert true, wenn die Hauptaktion gewählt wurde. */
export function ask(o: AskOptions): Promise<boolean> {
  return new Promise((done) => {
    queue = [...queue, { ...o, id: ++seq, done }]
    emit()
  })
}
const useQueue = () =>
  useSyncExternalStore(
    (l) => {
      askListeners.add(l)
      return () => {
        askListeners.delete(l)
      }
    },
    () => queue,
  )

/** Einmal in der App rendern. Zeigt Bestätigungen nacheinander, nie mehrere gleichzeitig. */
export function AskHost() {
  const current = useQueue()[0]
  if (!current) return null
  const Icon = icons[current.icon || (current.tone === 'danger' ? 'trash' : 'info')]
  const finish = (ok: boolean) => {
    queue = queue.slice(1)
    emit()
    if (ok && !current.notice && current.tone !== 'danger') {
      play('confirm')
      buzz('confirm')
    }
    current.done(ok)
  }
  return (
    <Modal
      key={current.id}
      label={current.title}
      className={'sheet ask' + (current.tone === 'danger' ? ' danger' : '')}
      onClose={() => finish(false)}
      initialFocus={current.tone === 'danger' ? '.ask-cancel' : '.ask-ok'}
    >
      <button className="sheet-close" aria-label="Fenster schließen" onClick={() => finish(false)}>
        <X />
      </button>
      <div className="ask-head">
        <span className="glyph" aria-hidden="true">
          <Icon />
        </span>
        <div>
          <h2>{current.title}</h2>
          {current.text && <p>{current.text}</p>}
        </div>
      </div>
      {current.copy && <CopyField value={current.copy} />}
      <div className="ask-actions">
        {!current.notice && (
          <button className="ask-cancel" onClick={() => finish(false)}>
            {current.cancel || 'Abbrechen'}
          </button>
        )}
        <button
          className={'ask-ok ' + (current.tone === 'danger' ? 'danger' : 'gold')}
          onClick={() => finish(true)}
        >
          {current.confirm || (current.notice ? 'Verstanden' : 'Bestätigen')}
        </button>
      </div>
    </Modal>
  )
}

function CopyField({ value }: { value: string }) {
  const [state, setState] = useState('')
  return (
    <div className="ask-field">
      <label>
        Adresse
        <input
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          aria-describedby="ask-copy-state"
        />
      </label>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            setState('Kopiert.')
          } catch {
            setState('Kopieren nicht erlaubt. Adresse markieren und manuell kopieren.')
          }
        }}
      >
        <Copy /> Kopieren
      </button>
      <small id="ask-copy-state" role="status">
        {state}
      </small>
    </div>
  )
}

// ---------- Lade- und Fehlerzustände ----------

/**
 * Ladeanzeige eines nachgeladenen Bereichs. Spiegelt einen echten Zustand (Suspense):
 * Nach zwölf Sekunden ohne Ergebnis zeigt sie einen Hinweis mit Neuladen statt endlos zu laufen.
 */
export function Loader({
  label = 'Bereich wird geladen',
  kind = 'trail',
}: {
  label?: string
  kind?: 'trail' | 'convoy'
}) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 12000)
    return () => clearTimeout(t)
  }, [])
  if (late)
    return (
      <Failure
        title="Das dauert ungewöhnlich lange"
        text={
          navigator.onLine
            ? 'Der Bereich wurde noch nicht geladen. Die Verbindung ist eventuell langsam.'
            : 'Offline: Dieser Bereich liegt noch nicht im Offline-Speicher.'
        }
      />
    )
  return (
    <div className="loader" role="status" aria-live="polite">
      {kind === 'convoy' ? (
        <span className="loader-convoy" aria-hidden="true">
          <TractorGlyph />
          <TruckGlyph />
          <CarGlyph />
        </span>
      ) : (
        <span className="loader-trail" aria-hidden="true" />
      )}
      <span>{label} …</span>
    </div>
  )
}

export function Failure({ title, text }: { title: string; text: string }) {
  return (
    <div className="loader-error" role="alert">
      <span className="glyph" aria-hidden="true">
        <CircleAlert />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      <button className="gold" onClick={() => location.reload()}>
        <RefreshCw /> Neu laden
      </button>
    </div>
  )
}

/** Fängt Fehler beim Nachladen eines Bereichs ab, statt die ganze Anwendung zu leeren. */
export class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <Failure
        title="Bereich nicht verfügbar"
        text={
          navigator.onLine
            ? 'Beim Laden ist ein Fehler aufgetreten. Nach dem Neuladen steht der Bereich normalerweise wieder bereit. Lokale Daten bleiben erhalten.'
            : 'Offline und noch nicht im Offline-Speicher. Mit Verbindung erneut versuchen. Lokale Daten bleiben erhalten.'
        }
      />
    ) : (
      this.props.children
    )
  }
}

// ---------- Leerzustände ----------

const arts = {
  convoy: (
    <>
      <path d="M6 50Q60 44 114 49" opacity=".5" />
      <path d="M14 44v-8h22v8M36 40h6l3 4M64 44q1-7 9-7t9 7M86 44h6l-1-6-12-2-2-9H72l-1 9" />
      <circle cx="19" cy="46" r="3" />
      <circle cx="33" cy="46" r="3" />
      <circle cx="73" cy="44" r="6" />
      <circle cx="91" cy="46" r="3.5" />
      <g className="empty-bulbs" fill="currentColor" stroke="none">
        <circle cx="16" cy="33" r="1.3" />
        <circle cx="25" cy="33" r="1.3" />
        <circle cx="34" cy="33" r="1.3" />
        <circle cx="72" cy="24" r="1.3" />
        <circle cx="79" cy="24" r="1.3" />
      </g>
    </>
  ),
  star: (
    <>
      <path d="M60 8l5 14h15l-12 9 5 15-13-9-13 9 5-15-12-9h15z" />
      <path d="M20 54Q60 46 100 54" opacity=".5" />
      <g fill="currentColor" stroke="none">
        <circle cx="24" cy="20" r="1.5" />
        <circle cx="98" cy="16" r="1.2" />
        <circle cx="90" cy="34" r="1" />
      </g>
    </>
  ),
  map: (
    <>
      <path d="M22 14l24-6 28 8 24-6v42l-24 6-28-8-24 6z" />
      <path d="M46 8v42M74 16v42" opacity=".6" />
      <path d="M30 40q14-14 26-4t30-14" strokeDasharray="3 4" />
    </>
  ),
  bell: (
    <>
      <path d="M44 44V30a16 16 0 0 1 32 0v14l5 6H39zM54 54a6 6 0 0 0 12 0" />
      <path d="M20 22h8M92 22h8M24 36h6M90 36h6" opacity=".5" />
    </>
  ),
  check: (
    <>
      <circle cx="60" cy="32" r="22" />
      <path d="M50 32l7 7 14-14" />
    </>
  ),
}
export function Empty({
  art = 'star',
  title,
  text,
  children,
}: {
  art?: keyof typeof arts
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <div className="empty">
      <svg
        className="empty-art"
        viewBox="0 0 120 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {arts[art]}
      </svg>
      <h3>{title}</h3>
      <p>{text}</p>
      {children && <div className="row">{children}</div>}
    </div>
  )
}

// ---------- Intro ----------

/** Der Lichterkonvoi als Grafik. replay: neu abspielen; still: Endzustand ohne Bewegung. */
export function IntroArt({ replay = 0, still = false }: { replay?: number; still?: boolean }) {
  return (
    <div
      key={replay}
      className="intro-art"
      dangerouslySetInnerHTML={{
        __html: still ? introSvg.replace('class="intro"', 'class="intro still"') : introSvg,
      }}
    />
  )
}
