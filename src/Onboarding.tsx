// Erster Besuch, App-Installation, Update-Hinweis und Systeminformationen.
// Eigene, zugängliche Dialoge (<dialog> mit showModal) statt Browserdialogen.
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  AppWindow,
  CircleCheck,
  Compass,
  Database,
  Dock,
  Download,
  EllipsisVertical,
  ExternalLink,
  Info,
  MonitorDown,
  Play,
  RefreshCw,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  SquarePlus,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import {
  env,
  justInstalled,
  method,
  onInstall,
  prefs,
  runPrompt,
  setPrefs,
  DAY,
  type Env,
} from './install'
import { app, applyUpdate, blockers, checkForUpdate, onUpdate, updateState, workerMode } from './release'
import { IntroArt, Modal } from './Signature'
import {
  fxLabels,
  fxSnapshot,
  hapticsSupported,
  buzz,
  onFx,
  setFx,
  signals,
  type FxMode,
} from './effects'
import { play, soundSupported } from './sound'

const useInstallEnv = () => {
  const [, tick] = useState(0)
  useEffect(() => onInstall(() => tick((n) => n + 1)), [])
  return env()
}
const useUpdate = () => useSyncExternalStore(onUpdate, updateState)
const useOnline = () =>
  useSyncExternalStore(
    (l) => {
      addEventListener('online', l)
      addEventListener('offline', l)
      return () => {
        removeEventListener('online', l)
        removeEventListener('offline', l)
      }
    },
    () => navigator.onLine,
  )

// ---------- Willkommen ----------

export function Welcome({
  hadData,
  onClose,
  onTour,
}: {
  /** Vor diesem Besuch lagen bereits Demodaten im Browser. */
  hadData: boolean
  onClose: () => void
  /** Startet die Standardvorstellung; reset=true lädt vorher die Beispieldaten. */
  onTour: (reset: boolean) => void
}) {
  const [never, setNever] = useState(false)
  const [ask, setAsk] = useState(false)
  const close = () => {
    if (never) setPrefs({ welcomeNever: true })
    onClose()
  }
  return (
    <Modal label="Willkommen bei LichterfahrtHUB" className="sheet welcome" onClose={close}>
      <button className="sheet-close" aria-label="Fenster schließen" onClick={close}>
        <X />
      </button>
      <div className="welcome-brand">
        <img src="./mark.svg" alt="" width="44" height="44" />
        <span>
          <b>
            Lichterfahrt<em>HUB</em>
          </b>
          <small>{app.edition}</small>
        </span>
      </div>
      {!ask ? (
        <>
          <h2>Willkommen</h2>
          <p className="welcome-lead">
            Die Plattform für Lichterfahrten in Deutschland: Termine finden, Fahrzeuge anmelden, Konvois
            planen und live verfolgen.
          </p>
          <ul className="welcome-facts">
            <li>
              <ShieldCheck /> <span>Sofort ausprobieren. Keine Registrierung nötig.</span>
            </li>
            <li>
              <Database />{' '}
              <span>Vollständig vorbereitete Beispieldaten: 16 fiktive Fahrten, 6 Organisationen.</span>
            </li>
            <li>
              <Info />{' '}
              <span>Alles läuft lokal in diesem Browser. Positionen und Abläufe sind simuliert.</span>
            </li>
          </ul>
          <div className="welcome-actions">
            <button
              className="gold"
              onClick={() => {
                if (never) setPrefs({ welcomeNever: true })
                if (hadData) setAsk(true)
                else onTour(false)
              }}
            >
              <Play /> Geführte Präsentation starten
              <small>Standardvorstellung, etwa 10 Minuten</small>
            </button>
            <button onClick={close}>
              <Compass /> Selbst erkunden
            </button>
          </div>
          <label className="welcome-never">
            <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} />
            Nicht erneut anzeigen
          </label>
        </>
      ) : (
        <>
          <h2>Vorhandene Demodaten</h2>
          <p className="welcome-lead">
            In diesem Browser liegen bereits Demodaten, eventuell mit eigenen Änderungen. Die
            Präsentation startet mit den vorbereiteten Beispieldaten und ersetzt dabei die aktuellen
            lokalen Daten.
          </p>
          <div className="welcome-actions">
            <button className="gold" onClick={() => onTour(true)}>
              <Play /> Beispieldaten laden und starten
            </button>
            <button onClick={() => setAsk(false)}>Zurück</button>
          </div>
        </>
      )}
    </Modal>
  )
}

// ---------- Installation ----------

type Step = { icon: ReactNode; title: string; text: string }
function steps(e: Env): Step[] {
  const m = method(e)
  const ipad = e.platform === 'ipados'
  if (m === 'ios-teilen') {
    const share =
      e.browser === 'safari'
        ? ipad
          ? 'Oben rechts auf das Teilen-Symbol tippen.'
          : 'Auf das Teilen-Symbol tippen. In neueren iOS-Versionen liegt es im Menü (•••) neben der Adresse.'
        : e.browser === 'chrome'
          ? 'In Chrome oben rechts in der Adressleiste auf das Teilen-Symbol tippen.'
          : 'Das Browsermenü öffnen und „Teilen“ wählen.'
    return [
      { icon: <Share />, title: 'Teilen-Menü öffnen', text: share },
      {
        icon: <SquarePlus />,
        title: 'Zum Home-Bildschirm',
        text: 'In der Liste „Zum Home-Bildschirm“ wählen. Gegebenenfalls nach unten wischen.',
      },
      {
        icon: <AppWindow />,
        title: 'Als Web-App öffnen',
        text: 'Falls der Schalter angezeigt wird, eingeschaltet lassen. Ältere Versionen zeigen ihn nicht.',
      },
      { icon: <CircleCheck />, title: 'Hinzufügen', text: 'Oben rechts auf „Hinzufügen“ tippen.' },
    ]
  }
  if (m === 'android-menü') {
    const samsung = e.browser === 'samsung'
    return [
      {
        icon: <EllipsisVertical />,
        title: 'Browsermenü öffnen',
        text: samsung
          ? 'Unten rechts auf das Menü (drei Striche) tippen.'
          : 'Oben rechts auf das Menü (drei Punkte) tippen.',
      },
      {
        icon: <Download />,
        title: samsung ? 'Seite hinzufügen zu' : 'App installieren',
        text: samsung
          ? '„Seite hinzufügen zu“ und dann „Startbildschirm“ wählen.'
          : '„App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.',
      },
      {
        icon: <CircleCheck />,
        title: 'Bestätigen',
        text: 'Im folgenden Fenster „Installieren“ tippen.',
      },
    ]
  }
  if (m === 'desktop-menü')
    return [
      {
        icon: <MonitorDown />,
        title: 'Symbol in der Adressleiste',
        text: 'Rechts in der Adressleiste auf das Installationssymbol klicken, falls es angezeigt wird.',
      },
      {
        icon: <EllipsisVertical />,
        title: 'Oder über das Menü',
        text:
          e.browser === 'edge'
            ? 'Menü (•••) → „Apps“ → „Diese Website als App installieren“.'
            : 'Menü (⋮) → „Streamen, speichern und teilen“ → „Seite als App installieren“.',
      },
    ]
  if (m === 'safari-dock')
    return [
      {
        icon: <Dock />,
        title: 'Zum Dock hinzufügen',
        text: 'In der Menüleiste „Ablage“ → „Zum Dock hinzufügen“ wählen.',
      },
      { icon: <CircleCheck />, title: 'Bestätigen', text: 'Namen prüfen und „Hinzufügen“ klicken.' },
    ]
  return []
}

export function InstallSheet({ onClose, auto }: { onClose: () => void; auto: boolean }) {
  const e = useInstallEnv()
  const m = method(e)
  const [result, setResult] = useState('')
  const later = () => {
    if (auto) setPrefs({ installSnooze: Date.now() + 7 * DAY })
    onClose()
  }
  const list = steps(e)
  return (
    <Modal label="App installieren" className="sheet install" onClose={later}>
      <button className="sheet-close" aria-label="Fenster schließen" onClick={later}>
        <X />
      </button>
      <div className="install-head">
        <img src="./192.png" alt="" width="56" height="56" />
        <span>
          <b>LichterfahrtHUB als App</b>
          <small>Eigenes Symbol, Vollbild, nach dem ersten Laden auch offline nutzbar.</small>
        </span>
      </div>
      {m === 'installiert' && (
        <p className="install-state ok">
          <CircleCheck /> LichterfahrtHUB ist installiert. Die App startet über ihr Symbol auf dem Gerät.
        </p>
      )}
      {m === 'systemdialog' && (
        <>
          <p>
            Der Browser bietet eine direkte Installation an. Das Systemfenster fragt noch einmal nach.
          </p>
          <button
            className="gold install-go"
            onClick={async () => {
              const r = await runPrompt()
              setResult(
                r === 'accepted'
                  ? 'Installation gestartet. Die App erscheint gleich auf dem Gerät.'
                  : r === 'dismissed'
                    ? 'Installation abgebrochen. Sie ist später über das Menü möglich.'
                    : 'Der Systemdialog ist nicht mehr verfügbar. Bitte über das Browsermenü installieren.',
              )
            }}
          >
            <Download /> App jetzt installieren
          </button>
        </>
      )}
      {m === 'inapp-öffnen' && (
        <>
          <p>
            Diese Seite ist in {e.inApp === 'App-Ansicht' ? 'einer App-Ansicht' : 'der App ' + e.inApp}{' '}
            geöffnet. Dort lässt sich LichterfahrtHUB nicht installieren.
          </p>
          <ol className="install-steps">
            <li>
              <span className="glyph">
                <EllipsisVertical />
              </span>
              <span>
                <b>Menü der App öffnen</b>
                <small>Meist oben rechts (••• oder ⋮).</small>
              </span>
            </li>
            <li>
              <span className="glyph">
                <ExternalLink />
              </span>
              <span>
                <b>Im Browser öffnen</b>
                <small>
                  {e.platform === 'ios' || e.platform === 'ipados'
                    ? '„In Safari öffnen“ oder „Im Browser öffnen“ wählen.'
                    : '„Im Browser öffnen“ oder „In Chrome öffnen“ wählen.'}
                </small>
              </span>
            </li>
          </ol>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href)
                setResult('Link kopiert. Im Browser einfügen und öffnen.')
              } catch {
                setResult('Kopieren nicht möglich. Bitte die Adresse manuell übernehmen.')
              }
            }}
          >
            Link kopieren
          </button>
        </>
      )}
      {list.length > 0 && (
        <>
          {m === 'ios-teilen' && (
            <p>
              {e.platform === 'ipados' ? 'Auf dem iPad' : 'Auf dem iPhone'} installiert man Web-Apps über
              das Teilen-Menü. Eine automatische Installation gibt es dort nicht.
            </p>
          )}
          <ol className="install-steps">
            {list.map((s, i) => (
              <li key={s.title}>
                <span className="glyph" aria-hidden="true">
                  {s.icon}
                  <i>{i + 1}</i>
                </span>
                <span>
                  <b>{s.title}</b>
                  <small>{s.text}</small>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
      {m === 'nicht-unterstützt' && (
        <p>
          Dieser Browser bietet keine Installation von Web-Apps an. LichterfahrtHUB funktioniert hier
          vollständig im Browser. Zum Installieren Chrome, Edge oder Safari verwenden.
        </p>
      )}
      {result && (
        <p className="install-state" role="status">
          {result}
        </p>
      )}
      <div className="install-foot">
        {m !== 'installiert' && auto && (
          <button
            className="text"
            onClick={() => {
              setPrefs({ installNever: true })
              onClose()
            }}
          >
            Nicht mehr vorschlagen
          </button>
        )}
        <button onClick={later}>{m === 'installiert' ? 'Schließen' : 'Vielleicht später'}</button>
      </div>
    </Modal>
  )
}

// ---------- Update ----------

const DEFER = 'lichterhub-update-later'
export function UpdateNotice({ presenting }: { presenting: boolean }) {
  const u = useUpdate()
  const [later, setLater] = useState(() => sessionStorage.getItem(DEFER) === (u.remote?.build || '?'))
  const [reasons, setReasons] = useState<string[]>([])
  if (!u.ready || presenting || later) return null
  return (
    <aside className="update-notice" role="region" aria-label="Neue Version verfügbar">
      <RefreshCw aria-hidden="true" />
      <div>
        <b>Neue Version verfügbar</b>
        <small>
          {app.version} → {u.remote?.version || 'neu'}
          {u.remote?.build ? ' · Build ' + u.remote.build : ''}. Lokale Daten bleiben erhalten.
        </small>
        {reasons.map((r) => (
          <small key={r} className="update-block">
            {r}
          </small>
        ))}
      </div>
      <span className="row">
        <button
          className="gold"
          onClick={() => {
            const r = blockers(presenting)
            setReasons(r)
            if (!r.length) applyUpdate()
          }}
        >
          Jetzt aktualisieren
        </button>
        <button
          onClick={() => {
            sessionStorage.setItem(DEFER, u.remote?.build || '?')
            setLater(true)
          }}
        >
          Später
        </button>
      </span>
    </aside>
  )
}

// ---------- Systembereich ----------

export function SystemPanel({
  openInstall,
  presenting,
}: {
  openInstall: () => void
  presenting: boolean
}) {
  const u = useUpdate()
  const online = useOnline()
  const e = useInstallEnv()
  const m = method(e)
  const [reasons, setReasons] = useState<string[]>([])
  const rows: [string, ReactNode][] = [
    ['Anwendung', app.name],
    ['Edition', app.edition],
    ['Version', app.version],
    ['Build-ID', <code key="b">{app.build}</code>],
    [
      'Modus',
      justInstalled()
        ? 'Browser (App wurde installiert)'
        : e.standalone
          ? 'Installierte App'
          : 'Browser',
    ],
    [
      'Verbindung',
      online ? (
        <span key="o" className="sys-ok">
          <Wifi /> Online
        </span>
      ) : (
        <span key="o" className="sys-warn">
          <WifiOff /> Offline
        </span>
      ),
    ],
    ['Service Worker', workerMode()],
    [
      'Update',
      u.ready
        ? 'Version ' + (u.remote?.version || '') + ' bereit'
        : u.lastCheck
          ? 'Geprüft'
          : 'Noch nicht geprüft',
    ],
  ]
  return (
    <section className="box system-panel" aria-labelledby="sys-title">
      <h3 id="sys-title">
        <Smartphone /> App und System
      </h3>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="row">
        <button onClick={() => void checkForUpdate()} disabled={u.checking}>
          <RefreshCw /> {u.checking ? 'Prüfe …' : 'Auf Updates prüfen'}
        </button>
        {u.ready && (
          <button
            className="gold"
            onClick={() => {
              const r = blockers(presenting)
              setReasons(r)
              if (!r.length) applyUpdate()
            }}
          >
            Jetzt aktualisieren
          </button>
        )}
        {m !== 'installiert' && m !== 'nicht-unterstützt' && (
          <button onClick={openInstall}>
            <Download /> App installieren
          </button>
        )}
      </div>
      {(u.message || reasons.length > 0) && (
        <p className="sys-message" role="status">
          {[u.message, ...reasons].filter(Boolean).join(' ')}
        </p>
      )}
      {(e.platform === 'ios' || e.platform === 'ipados') && !e.standalone && (
        <p className="sys-note">
          Hinweis: Auf iPhone und iPad erkennt ein Browser-Tab nicht, ob die App bereits auf dem
          Home-Bildschirm liegt.
        </p>
      )}
      {prefs().installNever && (
        <button className="text" onClick={() => setPrefs({ installNever: false, installSnooze: 0 })}>
          Installationshinweise wieder zulassen
        </button>
      )}
      <Appearance />
    </section>
  )
}

const modeHelp: Record<FxMode, string> = {
  auto: 'Richtet sich nach Gerät, Datensparmodus und Systemeinstellung.',
  cinematic: 'Alle Lichteffekte, Schnee und Tiefenebenen in der öffentlichen Markenwelt.',
  balanced: 'Ruhiges Licht ohne Schnee und Partikel.',
  performance: 'Keine laufenden Dekoanimationen. Funktionale Anzeigen bleiben.',
  reduced: 'Keine Bewegung außer notwendigen Zustandswechseln.',
}

/** Darstellung: Effektstufe, Saison, Klang, Haptik. Alles lokal gespeichert. */
function Appearance() {
  const s = useSyncExternalStore(onFx, fxSnapshot)
  const [intro, setIntro] = useState(0)
  const system = signals().reducedMotion
  return (
    <div className="appearance" role="group" aria-labelledby="fx-title">
      <h4 id="fx-title">
        <Sparkles /> Darstellung
      </h4>
      <fieldset className="fx-modes">
        <legend>Effekte</legend>
        {(Object.keys(fxLabels) as FxMode[]).map((m) => (
          <label key={m} className={s.mode === m ? 'on' : ''}>
            <input
              type="radio"
              name="fx-mode"
              value={m}
              checked={s.mode === m}
              onChange={() => setFx({ mode: m })}
            />
            <span>
              <b>
                {fxLabels[m]}
                {m === 'auto' && s.mode === 'auto' && ' · aktuell ' + fxLabels[s.level]}
              </b>
              <small>{modeHelp[m]}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {system && (
        <p className="sys-note">
          Dein System verlangt reduzierte Bewegung. Diese Vorgabe gilt unabhängig von der Auswahl.
        </p>
      )}
      <fieldset className="fx-season">
        <legend>Saison</legend>
        {(
          [
            ['christmas', 'Christmas Signature', 'Lichterketten, Rubinakzente, Winterlicht'],
            ['classic', 'Klassisches Midnight Gold', 'Ohne weihnachtliche Details'],
          ] as const
        ).map(([v, t, d]) => (
          <label key={v} className={s.season === v ? 'on' : ''}>
            <input
              type="radio"
              name="fx-season"
              checked={s.season === v}
              onChange={() => setFx({ season: v })}
            />
            <span>
              <b>{t}</b>
              <small>{d}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="fx-switches">
        <label className="line">
          <span>
            Klänge <small>Leise Glockentöne bei besonderen Momenten. Standard: aus.</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={s.sound}
            disabled={!soundSupported()}
            onChange={(e) => {
              setFx({ sound: e.target.checked })
              if (e.target.checked) play('signature')
            }}
          />
        </label>
        {s.sound && (
          <div className="fx-volume">
            <label htmlFor="fx-vol">Lautstärke</label>
            <input
              id="fx-vol"
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(s.volume * 100)}
              onChange={(e) => setFx({ volume: Number(e.target.value) / 100 })}
            />
            <output htmlFor="fx-vol">{Math.round(s.volume * 100)} %</output>
            <button type="button" onClick={() => play('confirm', true)}>
              Probe
            </button>
          </div>
        )}
        <label className="line">
          <span>
            Haptik{' '}
            <small>
              {hapticsSupported()
                ? 'Kurzes Vibrieren bei Bestätigungen.'
                : 'Dieses Gerät oder dieser Browser unterstützt keine Vibration.'}
            </small>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={s.haptics}
            disabled={!hapticsSupported()}
            onChange={(e) => {
              setFx({ haptics: e.target.checked })
              if (e.target.checked) buzz('tap')
            }}
          />
        </label>
      </div>
      <div className="row">
        <button type="button" onClick={() => setIntro((n) => n + 1)}>
          <Play /> Intro ansehen
        </button>
      </div>
      {intro > 0 && (
        <Modal
          label="Intro"
          className="sheet intro-sheet"
          onClose={() => setIntro(0)}
          initialFocus=".intro-close"
        >
          <IntroArt replay={intro} still={s.level === 'reduced'} />
          <div className="row">
            <button className="gold intro-close" onClick={() => setIntro(0)}>
              Schließen
            </button>
            {s.level !== 'reduced' && (
              <button onClick={() => setIntro((n) => n + 1)}>
                <RefreshCw /> Noch einmal
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
