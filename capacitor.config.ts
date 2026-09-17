import type { CapacitorConfig } from '@capacitor/cli'

// The iOS app wraps the same production build that GitHub Pages serves, so
// `npm run build` must run before `npx cap sync`.
const config: CapacitorConfig = {
  appId: 'com.poporetto.samuright',
  appName: 'Samuright',
  webDir: 'docs',
  backgroundColor: '#faf8f3',
  ios: {
    contentInset: 'never',
    allowsLinkPreview: false,
    backgroundColor: '#faf8f3',
  },
  plugins: {
    SplashScreen: {
      // Hidden from main.tsx once saved progress has been restored.
      launchAutoHide: false,
      launchFadeOutDuration: 240,
      backgroundColor: '#faf8f3',
      showSpinner: false,
    },
  },
}

export default config
