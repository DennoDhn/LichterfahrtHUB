import { useEffect, useRef, useState } from 'react'
import { ScanLine } from 'lucide-react'
type Detector = { detect(video: HTMLVideoElement): Promise<{ rawValue: string }[]> }
const Reader = (window as Window & { BarcodeDetector?: new (o: { formats: string[] }) => Detector })
  .BarcodeDetector
export function CheckIn({ code, confirm }: { code: string; confirm: () => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false),
    [error, setError] = useState('')
  useEffect(() => {
    if (!active || !Reader) return
    let stopped = false,
      stream: MediaStream | undefined,
      timer = 0
    const ReaderClass = Reader
    async function run() {
      try {
        const detector = new ReaderClass({ formats: ['qr_code'] })
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = ref.current!
        video.srcObject = stream
        await video.play()
        while (!stopped) {
          const items = await detector.detect(video)
          if (stopped) return
          if (items.some((i) => i.rawValue === code)) {
            confirm()
            return
          }
          if (items.length) setError('Dieser Code gehört nicht zur bestätigten Anmeldung.')
          await new Promise((resolve) => {
            timer = window.setTimeout(resolve, 450)
          })
        }
      } catch {
        if (!stopped) {
          setActive(false)
          setError('Kamera oder QR-Leser nicht verfügbar. Bitte den Demo-Check-in im Pass nutzen.')
        }
      }
    }
    run()
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [active, code])
  return (
    <section>
      <p>Nur Demo-Ausweise · Kamera lokal und ohne Aufzeichnung</p>
      {Reader && navigator.mediaDevices && (
        <button onClick={() => setActive(!active)}>
          <ScanLine />
          {active ? 'Scan beenden' : 'QR-Code scannen'}
        </button>
      )}
      {active && <video ref={ref} muted playsInline style={{ width: '100%' }} />}
      <form
        className="row"
        onSubmit={(x) => {
          x.preventDefault()
          if (new FormData(x.currentTarget).get('code') === code) confirm()
          else setError('Ungültige Demo-ID')
        }}
      >
        <input required name="code" placeholder="Demo-ID aus dem Pass" aria-label="Demo-ID" />
        <button>ID prüfen</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
