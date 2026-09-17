import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { hideSplashScreen, loadWebFonts, prepareNativeShell } from './game/native'
import './styles.css'

loadWebFonts()

prepareNativeShell().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode><App /></StrictMode>,
  )
  requestAnimationFrame(() => hideSplashScreen())
})
