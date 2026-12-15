// Optionale Klänge: im Browser synthetisiert (Web Audio), keine Audiodateien, kein Netzwerk.
// Standardmäßig aus. Weiche Glockentöne mit kurzer Hüllkurve, bewusst leise und ohne
// Ähnlichkeit zu Sirenen oder Warnsignalen. Jede Information ist auch ohne Ton sichtbar.
import { fx } from './effects'

type Note = [freq: number, at: number, len: number]
const cues: Record<string, Note[]> = {
  // G5 · D6 · G6: kurze aufsteigende Signatur
  signature: [
    [784, 0, 1.1],
    [1175, 0.14, 1.1],
    [1568, 0.28, 1.4],
  ],
  confirm: [
    [1319, 0, 0.5],
    [1976, 0.09, 0.7],
  ],
  checkin: [
    [1047, 0, 0.8],
    [1319, 0.1, 0.8],
    [1568, 0.2, 1.1],
  ],
  arrival: [
    [880, 0, 1.2],
    [1109, 0.3, 1.4],
  ],
  finale: [
    [1568, 0, 0.9],
    [1319, 0.16, 0.9],
    [1175, 0.32, 0.9],
    [1568, 0.52, 1.6],
  ],
}
export type Cue = keyof typeof cues

let ctx: AudioContext | undefined
export const soundSupported = () => 'AudioContext' in window

/** Spielt einen Klang, wenn Klänge eingeschaltet sind. force: Probeklang in den Einstellungen. */
export function play(cue: Cue, force = false) {
  const s = fx()
  if ((!s.sound && !force) || !soundSupported() || s.volume <= 0) return false
  try {
    ctx ||= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const t0 = ctx.currentTime + 0.02
    const master = ctx.createGain()
    master.gain.value = 0.16 * s.volume
    master.connect(ctx.destination)
    for (const [f, at, len] of cues[cue]) {
      for (const [mult, amp] of [
        [1, 1],
        [2.01, 0.18],
      ]) {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = 'sine'
        o.frequency.value = f * mult
        g.gain.setValueAtTime(0, t0 + at)
        g.gain.linearRampToValueAtTime(amp, t0 + at + 0.012)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len)
        o.connect(g).connect(master)
        o.start(t0 + at)
        o.stop(t0 + at + len + 0.05)
      }
    }
    return true
  } catch {
    return false
  }
}
