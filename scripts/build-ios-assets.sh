#!/bin/sh
# Regenerates the iOS app icon and launch image from the start-screen key art.
# Requires macOS (sips) and network access for @capacitor/assets on first run.
set -eu
cd "$(dirname "$0")/.."
KEY_ART=artwork/backgrounds/start-screen-key-art-v1.png
SPLASH_DIR=ios/App/App/Assets.xcassets/Splash.imageset
SCRATCH=$(mktemp -d)

mkdir -p assets
# Icon: a tight square around Ren and Hana, upscaled to the 1024px source size.
sips -c 720 720 --cropOffset 440 304 "$KEY_ART" --out "$SCRATCH/icon.png" >/dev/null
sips -z 1024 1024 "$SCRATCH/icon.png" --out assets/icon-only.png >/dev/null
# Launch image: the portrait strip that a phone shows, centred on the app background.
sips -c 1536 724 --cropOffset 0 300 "$KEY_ART" --out "$SCRATCH/strip.png" >/dev/null
sips -z 2732 1288 "$SCRATCH/strip.png" --out "$SCRATCH/tall.png" >/dev/null
sips -p 2732 2732 --padColor faf8f3 "$SCRATCH/tall.png" --out assets/splash.png >/dev/null

npx --yes @capacitor/assets@3 generate --ios --iconBackgroundColor '#faf8f3' --splashBackgroundColor '#faf8f3' --splashBackgroundColorDark '#faf8f3'

# The generator writes six 7 MB PNGs; one compressed JPEG covers every scale and appearance.
sips -s format jpeg -s formatOptions 88 "$SPLASH_DIR/Default@1x~universal~anyany.png" --out "$SPLASH_DIR/Splash.jpg" >/dev/null
rm -f "$SPLASH_DIR"/Default@*.png "$SPLASH_DIR"/splash-2732x2732*.png
cat > "$SPLASH_DIR/Contents.json" <<'JSON'
{
  "images" : [
    {
      "filename" : "Splash.jpg",
      "idiom" : "universal",
      "scale" : "1x"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
JSON
rm -rf "$SCRATCH"
echo "iOS icon and launch image updated."
