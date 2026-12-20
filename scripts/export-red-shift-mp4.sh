#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v ffmpeg >/dev/null; then
  echo "ffmpeg is required" >&2
  exit 1
fi

if [[ ! -f public/brand-assets/red-shift-racing/red-shift-logo-animated.svg ]]; then
  echo "Missing animated SVG in public/brand-assets/red-shift-racing/" >&2
  exit 1
fi

export PUPPETEER_EXECUTABLE_PATH="${PUPPETEER_EXECUTABLE_PATH:-/usr/local/bin/google-chrome}"

if ! node -e "import('puppeteer-core')" 2>/dev/null; then
  npm install --no-save puppeteer-core@24.36.1
fi

run_export() {
  local loops="$1"
  local output="$2"
  echo "Rendering ${output} (${loops}×3s)…"
  RSR_LOOPS="$loops" RSR_OUTPUT="$output" node scripts/export-red-shift-mp4.mjs
}

run_export 1 "red-shift-logo-animation.mp4"
run_export 3 "red-shift-logo-animation-looped.mp4"