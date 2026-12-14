// Vorführmodi des Präsentationsstudios (klein, im Hauptbundle).
export const tours = {
  kurz: {
    title: 'Kurzvorstellung',
    time: '≈ 3 Min.',
    text: 'Acht Stationen vom Fund der Fahrt bis zum Abschluss. Ideal als Einstieg.',
    stops: [0, 1, 3, 6, 9, 12, 15, 16, 19],
  },
  standard: {
    title: 'Standardvorstellung',
    time: '≈ 10 Min.',
    text: 'Der vollständige Ablauf in 20 Schritten mit Panne, Leitstelle und Prognose.',
    stops: Array.from({ length: 20 }, (_, i) => i),
  },
  voll: {
    title: 'Ausführliche Vorführung',
    time: '≈ 30 Min.',
    text: 'Standardablauf, danach alle Vertiefungen nacheinander mit eigenem Startzustand.',
    stops: Array.from({ length: 20 }, (_, i) => i),
  },
} as const
export type TourMode = keyof typeof tours
