# Kotodō — The Way of Words

A mobile-first Japanese vocabulary slash game built with React, TypeScript, Phaser, and Vite. Story Mode follows Ren and Hana across eleven chapters; Dojo Mode is a two-minute score run. Decks cover JLPT N5–N1 (see `src/data/jlpt/README.md` for the data sources and license).

## Run locally

```bash
npm install
npm run dev
```

`npm run build` validates the vocabulary content, type-checks, and writes a production build to `docs/`, which GitHub Pages serves.

## iPhone app

The iOS app is a Capacitor wrapper around the same build, so the game code is shared and `docs/` doubles as the app's web bundle. Requires Xcode. The Xcode project resolves the Capacitor packages from `node_modules`, so on a fresh clone run `npm install` first, then:

```bash
npm run ios:sync    # build the web app and copy it into ios/App
npm run ios:open    # open the Xcode project, then run on a simulator or device
```

The app icon and launch image are generated from the start-screen key art with `npm run ios:assets` (writes into `ios/App/App/Assets.xcassets`). Saved progress uses Capacitor Preferences on device and localStorage on the web; taps use Taptic feedback on device.
