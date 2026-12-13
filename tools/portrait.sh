#!/usr/bin/env bash
# Run from the site folder with the path to an upright, privacy-checked portrait.
set -euo pipefail
if [[ $# != 1 || ! -f $1 || ! -f tools/portrait.sh ]]; then
  echo 'Usage from the site folder: bash tools/portrait.sh "C:/path/to/portrait.jpg"' >&2
  exit 1
fi
command -v ffmpeg >/dev/null || { echo 'Install FFmpeg first, then reopen Git Bash.' >&2; exit 1; }
mkdir -p assets/photos
for width in 400 800 1200; do
  height=$((width * 5 / 4))
  # Decode and re-encode pixels only. Use the centre horizontally and keep the top.
  filter="scale=$width:$height:force_original_aspect_ratio=increase:flags=lanczos,crop=$width:$height:(iw-ow)/2:0"
  for ext in webp jpg; do
    codec=(-c:v libwebp -quality 83)
    if [[ $ext == jpg ]]; then codec=(-c:v mjpeg -q:v 3); fi
    ffmpeg -hide_banner -loglevel error -y -i "$1" -map 0:v:0 -map_metadata -1 -frames:v 1 \
      -vf "$filter,sidedata=mode=delete" "${codec[@]}" -flags:v +bitexact -update 1 "assets/photos/luca-$width.$ext"
  done
done
echo 'Review the new images in assets/photos and check the photo instructions in README.md for Home, About and the social card.'
