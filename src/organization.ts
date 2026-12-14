import type { Entry, Ride, Point } from './model'
export const profiles = [
  'Alex Demo',
  'Nele Beispiel',
  'Mika Muster',
  'Jo Winter',
  'Robin Licht',
  'Lena Nord',
  'Jan Feld',
  'Kim Stern',
]
export const teamRoles = [
  'Leitung',
  'Disposition',
  'Check-in',
  'Streckenplanung',
  'Helferteam',
  'Beobachtung',
]
export const orgNames = [
  'Nordlicht Gemeinschaft',
  'Elblichter',
  'Winterkorso Süd',
  'Sternfahrt Mitte',
  'Lichtbrücke West',
  'Hafenlichter',
]
export function organizations() {
  return orgNames.map((name, id) => ({
    id,
    name,
    logo: id % 4,
    contact: profiles[id],
    notice: 'Funkprobe vor dem Start',
    allowJoin: true,
    members: Array.from({ length: 5 }, (_, i) => ({
      user: (id + i) % profiles.length,
      role: teamRoles[i],
      job: ['Koordination', 'Touren', 'Anmeldung', 'Einsatzplan', 'Material'][i],
    })),
  }))
}
export type Group = { name: string; leader: string; speed: number; area: string }
export type Tour = { speed?: number; name: string; kind: string; points: Point[]; at: string }
export const dutyStates = [
  'Eingeteilt',
  'Position bezogen',
  'Einsatzbereit',
  'Konvoi nähert sich',
  'Konvoi passiert',
  'Strecke frei',
  'Unterstützung erforderlich',
  'Einsatz abgeschlossen',
]
export function station(i: number, point: number) {
  return {
    user: i % profiles.length,
    point,
    team: ['West', 'Mitte', 'Ost'][i % 3],
    contact: profiles[0],
    start: '16:00',
    end: '20:00',
    report: '15:45',
    available: true,
    material: 'Funkgerät ' + (i + 1),
    task: ['Treffpunkt markieren', 'Durchfahrt melden', 'Zuschauer informieren', 'Abbau koordinieren'][
      i % 4
    ],
    note: 'Änderungen an die Leitstelle melden',
    state: dutyStates[0],
    done: false,
  }
}
export const vehicleTypes = [
  'Traktor',
  'Lkw',
  'Pkw',
  'Oldtimer',
  'Transporter',
  'Nutzfahrzeug',
  'Quad',
  'Sonstige',
]
const models = [
  'Fendt 724',
  'MAN TGX',
  'VW Golf',
  'Deutz D40',
  'Ford Transit',
  'Unimog U 400',
  'Polaris Sportsman',
  'Lichterwagen',
]
const first =
  'Mia Jona Hannah Finn Leon Maya Lina Theo Emil Pia Jonas Ada Paul Ella Nils Lea Emma Kai'.split(' ')
const last = 'Stern Winter Morgen Nebel Licht Feld'.split(' ')
export function roster(id: number, status: number): Entry[] {
  if (id > 15) return []
  const n = id === 0 ? 48 : 18 + ((id * 11) % 38)
  // The pilot covers all vehicle classes, regional events have different mixes.
  const mix = [
    [0, 7, 3, 2, 1, 5, 6, 4],
    [1, 4, 5, 2],
    [0, 3, 2, 6],
    [3, 2, 4],
    [0, 1, 5],
  ][id % 5]
  return Array.from({ length: n }, (_, j) => {
    const k = mix[(j + id) % mix.length]
    return {
      id: 'LH-' + id + '-D' + (j + 1),
      number: j + 11,
      guest: first[j % first.length] + ' ' + last[Math.floor(j / first.length)],
      car: models[k] + ' · D-' + (100 + j),
      type: vehicleTypes[k],
      length: [5, 9, 4, 4, 6, 6, 2, 5][k],
      people: String(j % 3),
      trailer: k === 0 && j % 2 === 0 ? 'Ja' : 'Nein',
      group: ['A', 'B', 'C'][Math.floor((j * 3) / n)],
      state:
        status === 1
          ? 'Eingecheckt'
          : status === 2
            ? 'Teilgenommen'
            : j < n * 0.7
              ? 'Bestätigt'
              : ['Eingereicht', 'In Prüfung', 'Warteliste'][j % 3],
      date:
        '2026-12-' +
        String(
          (status === 2 ? 0 : 8) +
            Math.floor(Math.sqrt(j / n) * (status === 2 ? 6 : 7)) +
            (status === 2 ? 1 : 0),
        ).padStart(2, '0'),
    }
  })
}
export function equipment(route: Point[], id: number, status: number) {
  const entries = roster(id, status)
  const groups: Group[] = ['A', 'B', 'C'].map((name, i) => ({
    name,
    leader:
      entries.find(
        (a) => a.group === name && ['Bestätigt', 'Eingecheckt', 'Teilgenommen'].includes(a.state),
      )?.id || '',
    speed: 12 - i,
    area: 'Platz ' + (i + 1),
  }))
  const posts = [2, 3, 4, 5].map((p, i) => station(i, Math.min(p, route.length - 1)))
  const tours: Tour[] = [
    { name: 'Hauptstrecke', kind: 'Hauptstrecke', points: structuredClone(route), at: 'Ausgangsstand' },
  ]
  if (id < 16)
    tours.push({
      name: 'Kurze Runde',
      kind: 'Alternative',
      points: structuredClone(route.filter((_, i) => i !== 4)),
      at: 'Ausgangsstand',
    })
  return {
    entries,
    groups,
    posts,
    tours,
    versions: [] as Tour[],
    activeTour: 'Hauptstrecke',
    gap: 8,
    selectedPost: 0,
    approved: false,
    recipient: 'Winterhilfe',
    bank: 'DE00 DEMO',
    portal: 'spenden.example.invalid',
    partners: [{ name: 'Sternmobil', category: 'Mobilität', logo: 1 }],
    draftSpeed: 12,
    pace: 12,
  }
}
export function numberOf(a: Entry) {
  return a.number ?? Number(a.id.split('-').at(-1))
}
export function driver(a: Entry) {
  return a.driver || a.guest || profiles[a.user ?? 0]
}
export function placed(e: Ride) {
  return e.entries.filter((a) => ['Bestätigt', 'Eingecheckt', 'Teilgenommen'].includes(a.state))
}
export function vehicleLength(a: Entry) {
  return (a.length || 5) + (a.trailer === 'Ja' ? 5 : 0)
}
export function planLength(e: Ride) {
  const rows = placed(e)
  return rows.reduce((v, a) => v + vehicleLength(a), 0) + Math.max(0, rows.length - 1) * e.gap
}
export function reorder<T>(rows: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= rows.length || to >= rows.length) return
  rows.splice(to, 0, rows.splice(from, 1)[0])
}
export const avatar = (name: string) =>
  name
    .split(' ')
    .map((a) => a[0])
    .join('')
    .slice(0, 2)
