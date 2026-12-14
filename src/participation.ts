import type { Ride, Entry } from './model'
export const accepted = ['Bestätigt', 'Eingecheckt', 'Teilgenommen']
export function available(event: Ride, id: string) {
  return !event.entries.some((a) => a.car === id && !['Storniert', 'Abgelehnt'].includes(a.state))
}
export function admit(event: Ride, car: string, people: string, trailer: string) {
  if (
    event.status !== 0 ||
    event.off.includes('Anmeldung') ||
    !available(event, car) ||
    !car ||
    !/^\d$/.test(people)
  )
    return
  const number = String(event.entries.length + 1).padStart(2, '0')
  const a: Entry = {
    id: 'LH-' + event.id + '-' + number,
    car,
    state: 'Eingereicht',
    group: 'A',
    people,
    trailer,
  }
  event.entries.push(a)
  event.selectedPass = a.id
  return a
}
export function checkIn(a: Entry) {
  if (a.state !== 'Bestätigt') return false
  a.state = 'Eingecheckt'
  return true
}
