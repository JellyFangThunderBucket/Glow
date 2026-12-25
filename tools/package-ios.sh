#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 2 || ! -f $1 ]]; then
  printf 'Usage: %s ExportOptions.plist development-team-id\n' "$0" >&2
  exit 2
fi
export_options="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
team="$2"
cd "$(dirname "$0")/.."

node tools/build.mjs
mkdir -p build
output="$(mktemp -d "$PWD/build/ios-export.XXXXXX")"
archive="$output/Glow.xcarchive"

xcodebuild -project iOS/Glow.xcodeproj -scheme Glow -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$archive" \
  DEVELOPMENT_TEAM="$team" archive

app="$archive/Products/Applications/Glow.app"
extension="$app/PlugIns/GlowExtension.appex"
test -f "$extension/manifest.json"
cmp build/safari/glow.js "$extension/glow.js"
test "$(plutil -extract NSExtension.NSExtensionPointIdentifier raw "$extension/Info.plist")" = com.apple.Safari.web-extension
codesign --verify --strict "$extension"
codesign --verify --strict "$app"

xcodebuild -exportArchive -archivePath "$archive" -exportOptionsPlist "$export_options" -exportPath "$output"
shopt -s nullglob
files=("$output/"*.ipa)
[[ ${#files[@]} = 1 ]]
inspection="$output/verification"
ditto -x -k "${files[0]}" "$inspection"
apps=("$inspection/Payload/"*.app)
[[ ${#apps[@]} = 1 ]]
exported_extension="${apps[0]}/PlugIns/GlowExtension.appex"
cmp build/safari/glow.js "$exported_extension/glow.js"
codesign --verify --strict "$exported_extension"
codesign --verify --strict "${apps[0]}"
shasum -a 256 "${files[0]}"
