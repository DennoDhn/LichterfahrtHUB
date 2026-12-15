import { test, expect } from 'vitest'
import { detect, method, mayNudge, DAY } from '../src/install'

// Echte User-Agent-Zeichenketten (gekürzt auf die relevanten Merkmale).
const UA = {
  iphoneSafari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iphoneChrome:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
  // iPadOS meldet sich standardmäßig wie ein Mac.
  ipadDesktop:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  androidChrome:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  samsung:
    'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101',
  facebookAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.0;]',
  webview:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36',
  winEdge:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  winFirefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
  macChrome:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
}

test('iPhone und iPad, auch iPadOS mit Desktop-Kennung', () => {
  const s = detect({ ua: UA.iphoneSafari, platform: 'iPhone', maxTouchPoints: 5 })
  expect([s.platform, s.browser, method(s)]).toEqual(['ios', 'safari', 'ios-teilen'])
  expect(detect({ ua: UA.iphoneChrome }).browser).toBe('chrome')
  expect(method(detect({ ua: UA.iphoneChrome }))).toBe('ios-teilen')
  // Merkmal schlägt Kennung: MacIntel mit Touch ist ein iPad, ohne Touch ein Mac.
  const ipad = detect({ ua: UA.ipadDesktop, platform: 'MacIntel', maxTouchPoints: 5 })
  expect([ipad.platform, method(ipad)]).toEqual(['ipados', 'ios-teilen'])
  const mac = detect({ ua: UA.ipadDesktop, platform: 'MacIntel', maxTouchPoints: 0 })
  expect([mac.platform, method(mac)]).toEqual(['macos', 'safari-dock'])
})

test('Android: Systemdialog hat Vorrang, sonst Menüanleitung', () => {
  expect(method(detect({ ua: UA.androidChrome, prompt: true }))).toBe('systemdialog')
  expect(method(detect({ ua: UA.androidChrome }))).toBe('android-menü')
  const sam = detect({ ua: UA.samsung })
  expect([sam.browser, method(sam)]).toEqual(['samsung', 'android-menü'])
})

test('In-App-Browser werden erkannt und zum Systembrowser geleitet', () => {
  const ig = detect({ ua: UA.instagram })
  expect([ig.browser, ig.inApp, method(ig)]).toEqual(['inapp', 'Instagram', 'inapp-öffnen'])
  expect(detect({ ua: UA.facebookAndroid }).inApp).toBe('Facebook')
  expect(detect({ ua: UA.webview }).inApp).toBe('App-Ansicht')
  // Auch ein (theoretisches) Ereignis ändert nichts: In-App bleibt In-App.
  expect(method(detect({ ua: UA.instagram, prompt: true }))).toBe('inapp-öffnen')
})

test('Desktop-Browser', () => {
  expect(method(detect({ ua: UA.winEdge, prompt: true }))).toBe('systemdialog')
  expect(method(detect({ ua: UA.winEdge }))).toBe('desktop-menü')
  expect(method(detect({ ua: UA.macChrome }))).toBe('desktop-menü')
  expect(method(detect({ ua: UA.winFirefox }))).toBe('nicht-unterstützt')
})

test('Bereits installiert: display-mode, navigator.standalone, Android-Referrer', () => {
  expect(method(detect({ ua: UA.androidChrome, standaloneMedia: true, prompt: true }))).toBe(
    'installiert',
  )
  expect(method(detect({ ua: UA.iphoneSafari, navigatorStandalone: true }))).toBe('installiert')
  expect(method(detect({ ua: UA.androidChrome, referrer: 'android-app://com.example' }))).toBe(
    'installiert',
  )
})

test('Anzeigeregeln für den automatischen Hinweis', () => {
  const now = 1_800_000_000_000
  const ok = { now, presenting: false, welcomeOpen: false, engaged: true }
  const phone = detect({ ua: UA.iphoneSafari })
  expect(mayNudge(phone, {}, ok)).toBe(true)
  expect(mayNudge(phone, {}, { ...ok, engaged: false })).toBe(false)
  expect(mayNudge(phone, {}, { ...ok, presenting: true })).toBe(false)
  expect(mayNudge(phone, {}, { ...ok, welcomeOpen: true })).toBe(false)
  expect(mayNudge(phone, { installNever: true }, ok)).toBe(false)
  expect(mayNudge(phone, { installSnooze: now + DAY }, ok)).toBe(false)
  expect(mayNudge(phone, { installSnooze: now - 1 }, ok)).toBe(true)
  expect(mayNudge(phone, { installed: now - DAY }, ok)).toBe(false)
  // Installiert, nicht unterstützt oder Desktop ohne Systemdialog: kein automatischer Hinweis.
  expect(mayNudge(detect({ ua: UA.iphoneSafari, navigatorStandalone: true }), {}, ok)).toBe(false)
  expect(mayNudge(detect({ ua: UA.winFirefox }), {}, ok)).toBe(false)
  expect(mayNudge(detect({ ua: UA.winEdge }), {}, ok)).toBe(false)
  expect(mayNudge(detect({ ua: UA.winEdge, prompt: true }), {}, ok)).toBe(true)
  // In-App-Browser: Hinweis zum Öffnen im Systembrowser ist erlaubt.
  expect(mayNudge(detect({ ua: UA.instagram }), {}, ok)).toBe(true)
})
