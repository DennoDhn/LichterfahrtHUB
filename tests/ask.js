// Testhilfe für das eigene Dialogsystem (ersetzt seit 0.6.2 window.confirm/alert/prompt).
// Wie früher page.on('dialog', accept) bestätigt sie jede Rückfrage automatisch;
// window.__askAnswer = false wählt stattdessen „Abbrechen“. __askCount zählt beantwortete Rückfragen.
export function autoAsk() {
  window.__askAnswer = true
  window.__askCount = 0
  new MutationObserver(() => {
    const d = document.querySelector('dialog.ask[open]:not([data-auto])')
    if (!d) return
    d.dataset.auto = '1'
    setTimeout(() => {
      d.querySelector(window.__askAnswer ? '.ask-ok' : '.ask-cancel')?.click()
      window.__askCount++
    }, 20)
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
}
/** Führt eine Aktion aus, die eine Rückfrage öffnet, und wartet, bis sie beantwortet ist. */
export async function answered(p, action, yes = true) {
  const before = await p.evaluate((v) => ((window.__askAnswer = v), window.__askCount), yes)
  await action()
  await p.waitForFunction((n) => window.__askCount > n, before, { timeout: 4000 })
  await p.evaluate(() => (window.__askAnswer = true))
}
