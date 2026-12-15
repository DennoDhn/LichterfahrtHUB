import { test, expect } from 'vitest'
import { resolveFx, fxLabels, fxDefaults, type FxMode } from '../src/effects'

const strong = { reducedMotion: false, cores: 8, memory: 8 }

test('Standard: automatisch, Christmas Signature, Klang und Haptik aus', () => {
  expect(fxDefaults).toEqual({
    mode: 'auto',
    season: 'christmas',
    sound: false,
    volume: 0.5,
    haptics: false,
  })
})

test('Systemvorgabe „Bewegung reduzieren“ gilt immer, auch bei gewählter Stufe', () => {
  for (const m of Object.keys(fxLabels) as FxMode[])
    expect(resolveFx(m, { ...strong, reducedMotion: true })).toBe('reduced')
})

test('Gewählte Stufe gilt ohne Systemvorgabe unverändert', () => {
  expect(resolveFx('cinematic', { reducedMotion: false, cores: 2, saveData: true })).toBe('cinematic')
  expect(resolveFx('performance', strong)).toBe('performance')
  expect(resolveFx('balanced', strong)).toBe('balanced')
  expect(resolveFx('reduced', strong)).toBe('reduced')
})

test('Automatisch: Datensparmodus oder schwache Bildrate → Leistung', () => {
  expect(resolveFx('auto', { ...strong, saveData: true })).toBe('performance')
  expect(resolveFx('auto', { ...strong, slowFrames: true })).toBe('performance')
})

test('Automatisch: wenige Kerne oder wenig Speicher → Ausgewogen', () => {
  expect(resolveFx('auto', { reducedMotion: false, cores: 4, memory: 8 })).toBe('balanced')
  expect(resolveFx('auto', { reducedMotion: false, cores: 8, memory: 2 })).toBe('balanced')
})

test('Automatisch: kräftiges Gerät oder unbekannte Signale → Cinematic', () => {
  expect(resolveFx('auto', strong)).toBe('cinematic')
  // Fehlende Signale (z. B. Safari ohne deviceMemory) gelten als unbekannt, nicht als schwach.
  expect(resolveFx('auto', { reducedMotion: false })).toBe('cinematic')
})

test('Alle fünf Stufen haben deutsche Bezeichnungen', () => {
  expect(Object.values(fxLabels)).toEqual([
    'Automatisch',
    'Cinematic',
    'Ausgewogen',
    'Leistung',
    'Reduzierte Bewegung',
  ])
})
