import { presets, timeline, type Point } from './geometry'
export * from './geometry'
export const regions = `Schwanewede|Niedersachsen|28790|53.23|8.59
Hamburg|Hamburg|20095|53.55|10
München|Bayern|80331|48.14|11.58
Dresden|Sachsen|01067|51.05|13.74
Bremen-Nord|Bremen|28757|53.17|8.63
Kiel|Schleswig-Holstein|24103|54.32|10.14
Köln|Nordrhein-Westfalen|50667|50.94|6.96
Stuttgart|Baden-Württemberg|70173|48.78|9.18
Berlin|Berlin|10115|52.52|13.4
Potsdam|Brandenburg|14467|52.4|13.06
Erfurt|Thüringen|99084|50.98|11.03
Rostock|Mecklenburg-Vorpommern|18055|54.09|12.14
Kassel|Hessen|34117|51.31|9.49
Mainz|Rheinland-Pfalz|55116|50|8.27
Magdeburg|Sachsen-Anhalt|39104|52.13|11.62
Saarbrücken|Saarland|66111|49.24|6.99`
  .split('\n')
  .map((s) => s.split('|'))
export const types = 'Traktor Lkw Pkw Oldtimer Transporter Nutzfahrzeug Quad Sonstige'.split(' ')
export const roles = [
  'Zuschauer',
  'Teilnehmer',
  'Veranstalter',
  'Einsatzleitung',
  'Streckenposten',
  'Plattformadmin',
]
export const modules = [
  'Anmeldung',
  'Tracking',
  'Gruppen',
  'Check-in',
  'Helfer',
  'Posten',
  'Meldungen',
  'Sponsoren',
  'Spenden',
  'Galerie',
  'Radar',
]
export const statuses = ['Geplant', 'Live', 'Beendet', 'Entwurf']
export const road = [
  'Start',
  'Durchfahrt',
  'Halt',
  'Sammelpunkt',
  'Gefahrenstelle',
  'Engstelle',
  'Streckenposten',
  'Zuschauerbereich',
  'Parkplatz',
  'Rettungsweg',
  'Ziel',
]
export type Issue = {
  id: number
  category: string
  note: string
  place: string
  priority: string
  owner: string
  status: string
  history: string[]
}
export type Entry = {
  guest?: string
  id: string
  car: string
  state: string
  group: string
  people: string
  trailer: string
}
export type Message = { body: string; to: string; time: string; read: boolean; urgent: boolean }
export function create(i: number, id = i) {
  const [city, state, zip, y, x] = regions[i]
  const route = [
    [0, 0],
    [0.009, 0.023],
    [0.025, 0.032],
    [0.019, 0.068],
    [-0.006, 0.076],
    [-0.016, 0.043],
    [-0.011, 0.012],
  ].map(([dy, dx], j) => ({
    lat: +y + dy,
    lng: +x + dx,
    name: (i === 0
      ? ['Festplatz', 'Mühlenweg', 'Markt', 'Kirchplatz', 'Am Wald', 'Dorfstraße', 'Festwiese']
      : ['Festplatz ' + city, 'Ringstraße', 'Rathaus', 'Stadtpark', 'Allee', 'Markt', 'Zielwiese'])[j],
    kind: road[[0, 1, 6, 2, 7, 1, 10][j]],
    stop: j === 3 ? 3 : 0,
  }))
  if (presets[i]) route.forEach((v, j) => Object.assign(v, presets[i][j]))
  const status = id !== i ? 3 : i > 13 ? 2 : i > 0 && i < 4 ? 1 : 0
  return {
    id,
    city,
    state,
    zip,
    org: i,
    name:
      [
        'Lichterfahrt Schwanewede',
        'Hamburger Lichterfahrt',
        'Münchner Lichterzauber',
        'Lichterfahrt Dresden',
      ][i] || 'Lichterfahrt ' + city,
    date: '2026-12-' + String(status === 1 ? 14 : status === 2 ? 6 : i ? 11 + i : 15).padStart(2, '0'),
    start: '17:00',
    photo: i % 4,
    status,
    types: [types[i % 4], types[(i + 1) % 4]],
    fav: false,
    off: [] as string[],
    route,
    draft: structuredClone(route),
    alt: [] as Point[],
    terms: 'Beleuchtung sichern und Rettungswege freihalten.',
    selectedPass: '',
    entries: (status === 1 || status === 2
      ? Array.from({ length: 6 + i }, (_, j) => ({
          id: 'LH-' + id + '-' + String(j + 1).padStart(2, '0'),
          guest: 'Demo-Team ' + (j + 1),
          car: types[(i + (j % 2)) % 4] + ' · DEMO ' + (j + 10),
          people: String(j % 3),
          trailer: 'Nein',
          state: status === 1 ? 'Eingecheckt' : 'Teilgenommen',
          group: j % 2 ? 'B' : 'A',
        }))
      : []) as Entry[],
    issues: [] as Issue[],
    messages: [] as Message[],
    post: 'Eingeteilt',
    materials: [] as { type: string; name: string; status: string }[],
    tasks: ['Absperrungen prüfen'],
    crew: 'Team Nord',
    docs: 'Streckencheck – in Vorbereitung',
    purpose: 'Winterkleidung für Familien',
    collection: 'am Start',
    donation: 'Winterhilfe ' + city,
    sponsor: 'Lichtwerk ' + city,
    elapsed: status === 1 ? 5 + i * 4 : 0,
    delay: 0,
    waited: 0,
    paused: false,
    lost: false,
    speed: 20,
    watch: 3,
    alarm: false,
  }
}
export type Ride = ReturnType<typeof create>
export function seed() {
  return {
    version: 2,
    role: 0,
    user: false,
    selected: 0,
    step: -1,
    hints: true,
    verified: [] as number[],
    settings: [] as string[],
    events: regions.map((_, i) => create(i)),
    cars: [
      {
        id: 'D1',
        type: 'Traktor',
        name: 'Fendt 724 Vario',
        plate: 'DEMO 01',
        size: '5 × 2,5 × 3 m',
        decor: 'Goldene Sterne',
        people: '1',
        trailer: 'Nein',
        status: 'Bereit',
      },
    ],
  }
}
export const key = 'lichterhub-v2'
export function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(key) || 'null') as ReturnType<typeof seed>
    if (
      d?.version === 2 &&
      d.events?.length &&
      d.events.every(
        (e) => e.route.length >= 2 && e.entries && e.messages && e.draft && e.off && e.materials,
      ) &&
      d.cars &&
      d.events.some((e) => e.id === d.selected)
    ) {
      for (const r of d.events) {
        r.waited ??= 0
        r.selectedPass ??= ''
        if (
          r.id < 4 &&
          r.route.length === 7 &&
          r.route[1].lng === +regions[r.id][4] + 0.023 &&
          r.route.every(
            (p, i) =>
              p.lat === +regions[r.id][3] + [0, 0.009, 0.025, 0.019, -0.006, -0.016, -0.011][i] &&
              p.lng === +regions[r.id][4] + [0, 0.023, 0.032, 0.068, 0.076, 0.043, 0.012][i],
          )
        ) {
          const isOriginal = JSON.stringify(r.draft) === JSON.stringify(r.route)
          const preset = create(r.id)
          if (
            r.route.every(
              (p, i) =>
                p.stop === (i === 3 ? 3 : 0) &&
                p.kind === preset.route[i].kind &&
                p.name ===
                  (r.id === 0
                    ? [
                        'Festplatz',
                        'Mühlenweg',
                        'Markt',
                        'Kirchplatz',
                        'Am Wald',
                        'Dorfstraße',
                        'Festwiese',
                      ]
                    : [
                        'Festplatz ' + r.city,
                        'Ringstraße',
                        'Rathaus',
                        'Stadtpark',
                        'Allee',
                        'Markt',
                        'Zielwiese',
                      ])[i],
            )
          ) {
            r.route = preset.route
            if (isOriginal) r.draft = preset.draft
          }
        }
      }
      return d
    }
  } catch {
    console.warn('Lokale Daten nicht lesbar')
  }
  return seed()
}
export function tick(e: Ride, seconds: number) {
  if (e.status !== 1 || e.paused || e.lost) return
  let dt = (seconds * e.speed) / 60
  const wait = Math.min(dt, e.delay)
  e.waited = (e.waited || 0) + wait
  e.delay -= wait
  dt -= wait
  e.elapsed = Math.min(e.elapsed + dt, timeline(e.route).at(-1)!.min + 4)
}
