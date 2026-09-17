import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'

export const isNativeApp = Capacitor.isNativePlatform()

/** Dark status-bar text over the app's light background. No-op on the web. */
export async function prepareNativeShell() {
  if (!isNativeApp) return
  await StatusBar.setStyle({ style: Style.Light }).catch(() => { /* Unavailable on this device. */ })
}

/** The launch image stays up until the first screen has real content behind it. */
export function hideSplashScreen() {
  if (!isNativeApp) return
  SplashScreen.hide().catch(() => { /* Already hidden. */ })
}

/**
 * The web build pulls Noto Sans/Serif JP from Google Fonts. The app skips that
 * request entirely (it must work offline and shouldn't call out on launch) and
 * uses the Hiragino fallbacks declared in the stylesheet instead.
 */
export function loadWebFonts() {
  if (isNativeApp) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;600;800&family=Noto+Serif+JP:wght@500;600;700&display=swap'
  document.head.appendChild(link)
}
