// Fachlogik des Veranstaltungsassistenten (ohne UI): Schritte, Pflichtfelder, Veröffentlichung.
import { create, regions, modules, types, type Draft } from './model'
import { clockStamp, nowMs, startOf } from './clock'
import type { Work } from './work'

export type Field = {
  key: string
  label: string
  type?: 'text' | 'date' | 'time' | 'number' | 'area' | 'select' | 'multi'
  options?: string[]
  required?: boolean
  hint?: string
}
export const wizardSteps: { title: string; text: string; fields: Field[] }[] = [
  {
    title: 'Grunddaten',
    text: 'Name und kurze Beschreibung für die öffentliche Seite.',
    fields: [
      { key: 'name', label: 'Name der Veranstaltung', required: true },
      { key: 'teaser', label: 'Kurzbeschreibung', type: 'area' },
    ],
  },
  {
    title: 'Organisation',
    text: 'Wer veranstaltet und trägt die Verantwortung?',
    fields: [
      { key: 'org', label: 'Veranstaltende Organisation', type: 'select', required: true },
      {
        key: 'contact',
        label: 'Ansprechperson (öffentlich)',
        hint: 'Nur Rolle oder Funktionsadresse, keine privaten Daten.',
      },
    ],
  },
  {
    title: 'Ort und Region',
    text: 'Die Region bestimmt Karte, Suche und Startpunkt.',
    fields: [
      {
        key: 'region',
        label: 'Region',
        type: 'select',
        required: true,
        options: regions.map((r) => r[0]),
      },
      { key: 'meeting', label: 'Aufstellplatz', required: true },
    ],
  },
  {
    title: 'Termin',
    text: 'Datum und Startzeit der Fahrt.',
    fields: [
      { key: 'date', label: 'Datum', type: 'date', required: true },
      { key: 'start', label: 'Startzeit', type: 'time', required: true },
      { key: 'lineup', label: 'Aufstellung ab', type: 'time' },
    ],
  },
  {
    title: 'Anmeldung',
    text: 'Fristen und Kapazität für Fahrzeuganmeldungen.',
    fields: [
      { key: 'deadline', label: 'Anmeldeschluss', type: 'date', required: true },
      { key: 'capacity', label: 'Maximale Fahrzeuganzahl', type: 'number', required: true },
    ],
  },
  {
    title: 'Fahrzeugklassen',
    text: 'Welche Fahrzeuge dürfen teilnehmen?',
    fields: [
      {
        key: 'types',
        label: 'Zugelassene Klassen',
        type: 'multi',
        options: types.slice(0, 7),
        required: true,
      },
    ],
  },
  {
    title: 'Konvoi',
    text: 'Grundwerte für Aufstellung und Zeitplanung.',
    fields: [
      { key: 'gap', label: 'Abstand zwischen Fahrzeugen (m)', type: 'number', required: true },
      { key: 'pace', label: 'Planungsgeschwindigkeit (km/h)', type: 'number', required: true },
    ],
  },
  {
    title: 'Route',
    text: 'Startroute aus der Region. Die Feinplanung erfolgt in der Tourenplanung.',
    fields: [
      {
        key: 'route',
        label: 'Routenvorlage',
        type: 'select',
        options: ['Beispielroute der Region', 'Später planen'],
        required: true,
      },
    ],
  },
  {
    title: 'Ablauf',
    text: 'Was Teilnehmende und Zuschauer wissen sollten.',
    fields: [
      { key: 'schedule', label: 'Ablauf in Stichpunkten', type: 'area' },
      { key: 'finish', label: 'Ziel / Abschluss' },
    ],
  },
  {
    title: 'Helfer und Posten',
    text: 'Grobe Planung, Details später unter Helfer & Posten.',
    fields: [
      { key: 'posts', label: 'Geplante Streckenposten', type: 'number', required: true },
      { key: 'crew', label: 'Teamname' },
    ],
  },
  {
    title: 'Sicherheit',
    text: 'Teilnahmebedingungen und Sicherheitshinweise.',
    fields: [
      { key: 'terms', label: 'Teilnahmebedingungen', type: 'area', required: true },
      { key: 'safety', label: 'Rettungswege und Hinweise', type: 'area' },
    ],
  },
  {
    title: 'Module',
    text: 'Funktionen, die diese Veranstaltung nutzt.',
    fields: [{ key: 'modules', label: 'Aktive Module', type: 'multi', options: modules }],
  },
  {
    title: 'Spendeninformation',
    text: 'Nur externe Information. LichterfahrtHUB nimmt keine Spenden entgegen.',
    fields: [
      { key: 'donation', label: 'Begünstigte Organisation' },
      { key: 'purpose', label: 'Verwendungszweck' },
    ],
  },
  {
    title: 'Kommunikation',
    text: 'Öffentlicher Hinweis zum Start der Veröffentlichung.',
    fields: [{ key: 'notice', label: 'Öffentlicher Hinweis', type: 'area' }],
  },
  {
    title: 'Prüfen und veröffentlichen',
    text: 'Vorschau, fehlende Angaben und Veröffentlichung.',
    fields: [],
  },
]
export const required = wizardSteps.flatMap((s, i) =>
  s.fields.filter((f) => f.required).map((f) => [f, i] as const),
)
export function missing(v: Record<string, string>) {
  const list = required
    .filter(([f]) => !(v[f.key] || '').trim())
    .map(([f, i]) => ({ label: f.label, step: i }))
  if (v.date && v.deadline && v.deadline > v.date)
    list.push({ label: 'Anmeldeschluss liegt nach dem Termin', step: 4 })
  if (v.date && v.start && startOf({ date: v.date, start: v.start }) < nowMs())
    list.push({ label: 'Termin liegt in der Vergangenheit (Demo-Zeit)', step: 3 })
  return list
}
export const defaults = (org: number): Record<string, string> => ({
  org: String(org),
  start: '17:00',
  lineup: '16:00',
  gap: '8',
  pace: '12',
  capacity: '40',
  posts: '4',
  route: 'Beispielroute der Region',
  modules: modules.filter((m) => m !== 'Spenden').join('|'),
  terms: 'Beleuchtung sichern und Rettungswege freihalten.',
})

export function publishDraft(w: Work, d: Draft) {
  const { db } = w,
    v = d.values
  const region = Math.max(
    0,
    regions.findIndex((r) => r[0] === v.region),
  )
  const r = create(region, db.events.length)
  const org = +v.org
  Object.assign(r, {
    name: v.name.trim(),
    org,
    date: v.date,
    start: v.start,
    status: 0,
    types: v.types.split('|').filter(Boolean),
    terms: v.terms,
    gap: +v.gap || 8,
    pace: +v.pace || 12,
    draftSpeed: +v.pace || 12,
    crew: v.crew || r.crew,
    donation: v.donation || '',
    purpose: v.purpose || '',
    off: modules.filter((m) => !(v.modules || '').split('|').includes(m)),
    eventMembers: db.orgs[org].members.map((m) => m.user),
    approved: false,
  })
  r.posts = r.posts.slice(0, Math.max(1, Math.min(r.posts.length, +v.posts || 1)))
  if (v.notice)
    r.messages.push({
      body: v.notice,
      to: 'Öffentlich',
      time: clockStamp(),
      read: false,
      urgent: false,
      at: nowMs(),
    })
  db.events.push(r)
  d.published = r.id
  w.go('portal', r)
}
