// Fachlogik für Handlungsbedarf, Schichtplanung und Postenbesetzung.
// Reine Funktionen ohne UI, damit sie in Unit-Tests geprüft werden können.
import { mode, type Ride, type Store } from './model'
import { placed, vehicleLength } from './organization'
import { nowMs, startOf } from './clock'

export type Need = {
  id: string
  level: 'bad' | 'warn' | 'info' | 'ok'
  area: string
  title: string
  detail: string
  page: string
  action: string
}

const minutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}
/** Überschneidende Einsätze derselben Person innerhalb einer Veranstaltung. */
export function overlaps(e: Ride) {
  const out: [number, number][] = []
  e.posts.forEach((a, i) =>
    e.posts.forEach((b, j) => {
      if (j <= i || a.user !== b.user) return
      if (minutes(a.start) < minutes(b.end) && minutes(b.start) < minutes(a.end)) out.push([i, j])
    }),
  )
  return out
}
/** Posten ohne verfügbare Besetzung. */
export const unstaffed = (e: Ride) =>
  e.posts
    .map((p, i) => [p, i] as const)
    .filter(([p]) => !p.available || p.state === 'Unterstützung erforderlich')

export function attention(db: Store, e: Ride): Need[] {
  const list: Need[] = []
  const pending = e.entries.filter((a) => ['Eingereicht', 'In Prüfung'].includes(a.state))
  const waiting = e.entries.filter((a) => a.state === 'Warteliste')
  const routeMode = mode(e.route)
  const draftChanged = JSON.stringify(e.draft) !== JSON.stringify(e.route)
  const leaderless = e.groups.filter((g) => !g.leader && placed(e).some((a) => a.group === g.name))
  const open = e.issues.filter((a) => !['Gelöst', 'Abgeschlossen'].includes(a.status))
  const tasks = e.tasks.filter((t) => !t.startsWith('✓'))
  const staff = unstaffed(e)
  const clash = overlaps(e)
  const hours = (startOf(e) - nowMs()) / 3600000
  if (open.length)
    list.push({
      id: 'issues',
      level: open.some((a) => ['Dringend', 'Kritisch'].includes(a.priority)) ? 'bad' : 'warn',
      area: 'Leitstelle',
      title: open.length + ' offene Vorfälle',
      detail: open.map((a) => a.category).join(', '),
      page: 'control',
      action: 'Vorfälle öffnen',
    })
  if (staff.length)
    list.push({
      id: 'posts',
      level: hours < 24 ? 'bad' : 'warn',
      area: 'Helfer & Posten',
      title: staff.length + ' Posten ohne Besetzung',
      detail: staff.map(([p]) => e.route[p.point]?.name).join(', '),
      page: 'crew',
      action: 'Besetzung planen',
    })
  if (clash.length)
    list.push({
      id: 'shifts',
      level: 'warn',
      area: 'Helfer & Posten',
      title: clash.length + ' Schichtüberschneidungen',
      detail: 'Eine Person ist zeitgleich an mehreren Posten eingeteilt.',
      page: 'crew',
      action: 'Schichten prüfen',
    })
  if (pending.length)
    list.push({
      id: 'entries',
      level: hours < 48 ? 'warn' : 'info',
      area: 'Teilnehmer',
      title: pending.length + ' Anmeldungen warten auf Prüfung',
      detail: waiting.length ? waiting.length + ' weitere auf der Warteliste' : 'Keine Warteliste',
      page: 'registry',
      action: 'Anmeldungen prüfen',
    })
  if (routeMode !== 'Straßenverlauf')
    list.push({
      id: 'route',
      level: 'warn',
      area: 'Tourenplanung',
      title: 'Route nicht vollständig straßengenau',
      detail: routeMode + ' · Abschnitte ohne Straßenabgleich werden als Luftlinie gekennzeichnet.',
      page: 'editor',
      action: 'Route prüfen',
    })
  if (draftChanged)
    list.push({
      id: 'draft',
      level: 'info',
      area: 'Tourenplanung',
      title: 'Unveröffentlichter Routenentwurf',
      detail: 'Änderungen im Editor sind noch nicht aktiv.',
      page: 'editor',
      action: 'Entwurf ansehen',
    })
  if (!e.approved)
    list.push({
      id: 'approval',
      level: 'info',
      area: 'Tourenplanung',
      title: 'Route intern nicht freigegeben',
      detail: 'Interne Freigabe der Organisation, keine behördliche Genehmigung.',
      page: 'editor',
      action: 'Freigabe vorbereiten',
    })
  if (leaderless.length)
    list.push({
      id: 'leaders',
      level: 'info',
      area: 'Aufstellung',
      title: 'Gruppen ohne Gruppenführung',
      detail: leaderless.map((g) => 'Gruppe ' + g.name).join(', '),
      page: 'convoy',
      action: 'Aufstellung öffnen',
    })
  if (tasks.length)
    list.push({
      id: 'tasks',
      level: 'info',
      area: 'Aufgaben',
      title: tasks.length + ' offene Aufgaben',
      detail: tasks.slice(0, 3).join(', '),
      page: 'crew',
      action: 'Aufgaben ansehen',
    })
  if (!e.materials.length)
    list.push({
      id: 'files',
      level: 'info',
      area: 'Dokumente',
      title: 'Keine Unterlagen hinterlegt',
      detail: 'Zum Beispiel Lageplan, Briefing oder Teilnahmebedingungen.',
      page: 'files',
      action: 'Unterlagen anlegen',
    })
  const drafts = db.drafts.filter((d) => !d.published)
  if (drafts.length)
    list.push({
      id: 'wizard',
      level: 'info',
      area: 'Veranstaltungen',
      title: drafts.length + ' Veranstaltungsentwürfe',
      detail: drafts.map((d) => d.values.name || 'Ohne Titel').join(', '),
      page: 'create',
      action: 'Entwurf fortsetzen',
    })
  const order = { bad: 0, warn: 1, info: 2, ok: 3 }
  return list.sort((a, b) => order[a.level] - order[b.level])
}

/** Konvoilänge: angegebene vs. geschätzte Fahrzeuglängen, Abstände und Gruppenabstände. */
export function convoyLength(e: Ride) {
  const rows = placed(e)
  const known = rows.filter((a) => a.length != null)
  const used = e.groups.filter((g) => rows.some((a) => a.group === g.name)).length
  const gaps = Math.max(0, rows.length - used) * e.gap + Math.max(0, used - 1) * e.groupGap
  const vehicles = rows.reduce((v, a) => v + vehicleLength(a), 0)
  const speed = Math.min(e.pace, ...e.groups.map((g) => g.speed))
  return {
    vehicles: rows.length,
    known: known.length,
    estimated: rows.length - known.length,
    vehicleMeters: vehicles,
    gaps,
    meters: vehicles + gaps,
    /** Zeit in Minuten, bis der gesamte Konvoi einen Punkt passiert hat. */
    passing: (vehicles + gaps) / ((speed * 1000) / 60),
  }
}
