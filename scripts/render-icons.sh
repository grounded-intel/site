#!/usr/bin/env sh
# Renders favicons and the social preview image from public/logo.svg.
# Needs rsvg-convert (librsvg) and ImageMagick.
set -eu
cd "$(dirname "$0")/../public"
for size in 16 32 180 192 512; do
  rsvg-convert -w "$size" -h "$size" logo.svg -o "favicon/icon-$size.png"
done
mv favicon/icon-180.png favicon/apple-touch-icon.png
magick favicon/icon-16.png favicon/icon-32.png favicon/favicon.ico
cp favicon/icon-512.png logo.png
