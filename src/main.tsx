import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { hideSplashScreen, loadWebFonts, prepareNativeShell } from './game/native'
import { hydrateStorage } from './game/storage'
import './styles.css'

loadWebFonts()

// Saved progress must be in memory before the first render reads it.
Promise.all([hydrateStorage(), prepareNativeShell()]).finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode><App /></StrictMode>,
  )
  requestAnimationFrame(() => hideSplashScreen())
})
